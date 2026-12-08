/**
 * pythonRunner.ts
 * Real WebAssembly Python Runner manager with 5-second timeout,
 * deterministic automated test runner, and offline safety.
 */

import { translatePythonError, FriendlyCodeError } from './ctErrorExplainer';

export interface PythonRunResult {
  success: boolean;
  stdout: string;
  stderr: string;
  timedOut?: boolean;
  friendlyError?: FriendlyCodeError;
  durationMs: number;
}

export interface TestCaseResult {
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  description: string;
}

export interface ExerciseEvaluationResult {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  testResults: TestCaseResult[];
  error?: FriendlyCodeError;
}

class PythonRunnerService {
  private worker: Worker | null = null;
  private isReady = false;
  private isStarting = false;
  private statusListeners: ((status: string) => void)[] = [];

  constructor() {
    this.initWorker();
  }

  private initWorker() {
    if (typeof window === 'undefined') return;

    try {
      if (this.worker) {
        this.worker.terminate();
      }

      this.worker = new Worker(new URL('../workers/pyodideWorker.ts', import.meta.url), {
        type: 'module',
      });

      this.worker.onmessage = (event) => {
        const { type, message } = event.data;
        if (type === 'status') {
          this.notifyStatus(message);
        } else if (type === 'ready') {
          this.isReady = true;
          this.isStarting = false;
          this.notifyStatus('Python Ready');
        }
      };

      this.worker.onerror = (err) => {
        console.warn('[PythonRunner] Worker error:', err);
      };

      this.worker.postMessage({ type: 'init' });
    } catch (err) {
      console.warn('[PythonRunner] Worker initialization failed, will run in offline mode:', err);
    }
  }

  public onStatusChange(callback: (status: string) => void) {
    this.statusListeners.push(callback);
    return () => {
      this.statusListeners = this.statusListeners.filter((cb) => cb !== callback);
    };
  }

  private notifyStatus(status: string) {
    this.statusListeners.forEach((cb) => cb(status));
  }

  /**
   * Run Python code with a strict 5000ms timeout watchdog
   */
  public async runCode(code: string, inputs: string[] = []): Promise<PythonRunResult> {
    const startTime = Date.now();
    const requestId = `req_${Math.random().toString(36).substring(2, 9)}`;

    if (!this.worker) {
      this.initWorker();
    }

    return new Promise<PythonRunResult>((resolve) => {
      let timeoutId: NodeJS.Timeout | null = null;

      const handler = (event: MessageEvent) => {
        const data = event.data;
        if (data.id === requestId && data.type === 'result') {
          if (timeoutId) clearTimeout(timeoutId);
          if (this.worker) this.worker.removeEventListener('message', handler);

          const durationMs = Date.now() - startTime;
          const success = data.success && !data.error;
          const stderr = data.stderr || data.error || '';
          const friendlyError = stderr ? translatePythonError(stderr, code) : undefined;

          resolve({
            success,
            stdout: data.stdout || '',
            stderr,
            friendlyError,
            durationMs,
          });
        }
      };

      if (this.worker) {
        this.worker.addEventListener('message', handler);
        this.worker.postMessage({ id: requestId, type: 'run', code, inputs });
      }

      // 5-second watchdog
      timeoutId = setTimeout(() => {
        if (this.worker) {
          this.worker.removeEventListener('message', handler);
          this.worker.terminate();
          this.worker = null;
        }

        // Recreate worker for future requests
        this.initWorker();

        const durationMs = Date.now() - startTime;
        const friendlyError = translatePythonError('ExecutionTimeout: Program exceeded 5000ms execution limit', code);

        resolve({
          success: false,
          stdout: '',
          stderr: 'ExecutionTimeout: Your program took longer than 5 seconds to run. Check for a loop that never ends.',
          timedOut: true,
          friendlyError,
          durationMs,
        });
      }, 5000);
    });
  }

  /**
   * Deterministic test runner: executes code against testCases array
   */
  public async runExerciseTests(
    code: string,
    testCases: { input: string; expected: string; description: string }[]
  ): Promise<ExerciseEvaluationResult> {
    if (!testCases || testCases.length === 0) {
      const basicRun = await this.runCode(code);
      return {
        allPassed: basicRun.success,
        passedCount: basicRun.success ? 1 : 0,
        totalCount: 1,
        testResults: [
          {
            input: '',
            expected: 'No errors',
            actual: basicRun.stdout || (basicRun.success ? 'Success' : basicRun.stderr),
            passed: basicRun.success,
            description: 'Run without runtime errors',
          },
        ],
        error: basicRun.friendlyError,
      };
    }

    const testResults: TestCaseResult[] = [];
    let passedCount = 0;
    let firstError: FriendlyCodeError | undefined;

    for (const tc of testCases) {
      // Check if code defines a function that matches the test case input
      const funcMatch = code.match(/def\s+([a-zA-Z_]\w*)\s*\(/);
      let augmentedCode = code;

      if (funcMatch && tc.input && !code.includes(`print(${funcMatch[1]}(`)) {
        const funcName = funcMatch[1];
        // If input contains comma, e.g. "10, 5", call funcName(10, 5)
        augmentedCode = `${code}\n\n# Auto Test Harness\ntry:\n    print(${funcName}(${tc.input}))\nexcept Exception as __e:\n    print(f"HarnessError: {__e}")\n`;
      }

      // Split inputs by newline if standard input() is used
      const inputQueue = tc.input ? tc.input.split('\n').map((s) => s.trim()) : [];
      const runResult = await this.runCode(augmentedCode, inputQueue);

      if (!runResult.success && !firstError) {
        firstError = runResult.friendlyError;
      }

      const expectedClean = tc.expected.trim().toLowerCase();
      const actualClean = (runResult.stdout || '').trim().toLowerCase();

      // Check if actual output equals or contains the expected result (flexible for extra spaces/prompts)
      const passed = runResult.success && (actualClean === expectedClean || actualClean.includes(expectedClean));

      if (passed) passedCount++;

      testResults.push({
        input: tc.input,
        expected: tc.expected.trim(),
        actual: runResult.stdout.trim() || (runResult.stderr ? `Error: ${runResult.stderr}` : '(empty output)'),
        passed,
        description: tc.description,
      });
    }

    return {
      allPassed: passedCount === testCases.length,
      passedCount,
      totalCount: testCases.length,
      testResults,
      error: firstError,
    };
  }
}

export const pythonRunner = new PythonRunnerService();
