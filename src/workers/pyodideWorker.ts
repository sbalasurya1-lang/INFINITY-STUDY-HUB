/**
 * pyodideWorker.ts
 * Web Worker for running real Python via Pyodide WebAssembly.
 * Fully isolated from the main thread with 5-second watchdog capability.
 */

/* eslint-disable no-restricted-globals */

declare function importScripts(...urls: string[]): void;
declare function loadPyodide(config: any): Promise<any>;

let pyodideInstance: any = null;
let isLoading = false;

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';

async function initPyodide() {
  if (pyodideInstance) return pyodideInstance;
  if (isLoading) {
    while (isLoading) {
      await new Promise((r) => setTimeout(r, 100));
    }
    return pyodideInstance;
  }

  isLoading = true;
  self.postMessage({ type: 'status', message: 'Starting Python runtime (first time takes a few seconds)...' });

  try {
    // Import Pyodide script
    importScripts(PYODIDE_CDN);

    // loadPyodide is globally provided by the script
    // @ts-ignore
    pyodideInstance = await loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
    });

    self.postMessage({ type: 'ready' });
    return pyodideInstance;
  } catch (err: any) {
    self.postMessage({
      type: 'error',
      error: `Failed to load Pyodide runtime: ${err?.message || 'Network unavailable'}. You can still read the plain-English recipe and code.`,
    });
    throw err;
  } finally {
    isLoading = false;
  }
}

self.onmessage = async (event: MessageEvent) => {
  const { id, type, code, inputs } = event.data;

  if (type === 'init') {
    try {
      await initPyodide();
    } catch {
      // already reported
    }
    return;
  }

  if (type === 'run') {
    try {
      const pyodide = await initPyodide();

      // Block malicious or dangerous module imports
      const forbiddenModules = ['os', 'subprocess', 'socket', 'urllib', 'requests', 'shutil', 'pty'];
      for (const mod of forbiddenModules) {
        const regex = new RegExp(`(^|\\n)\\s*(import\\s+${mod}|from\\s+${mod}\\s+import)`, 'm');
        if (regex.test(code)) {
          self.postMessage({
            id,
            type: 'result',
            success: false,
            stdout: '',
            stderr: `SecurityNotice: Module '${mod}' is disabled in the Infinity Academic Sandbox. Please use standard math, random, loops, and functions.`,
            error: `SecurityNotice: Module '${mod}' is disabled in the Infinity Academic Sandbox.`,
          });
          return;
        }
      }

      // Setup custom stdout/stderr and input interception
      const inputQueue = Array.isArray(inputs) ? [...inputs] : [];
      let stdoutBuffer = '';
      let stderrBuffer = '';

      pyodide.setStdout({
        batched: (text: string) => {
          stdoutBuffer += text + '\n';
        },
      });

      pyodide.setStderr({
        batched: (text: string) => {
          stderrBuffer += text + '\n';
        },
      });

      // Provide simulated input() using queued inputs or default string
      // Pass inputs queue to Python namespace
      pyodide.globals.set('__sys_input_queue__', inputQueue);
      await pyodide.runPythonAsync(`
import sys
def __infinity_mock_input__(prompt=""):
    if prompt:
        print(prompt, end="")
    if len(__sys_input_queue__) > 0:
        return str(__sys_input_queue__.pop(0))
    return ""
__builtins__.input = __infinity_mock_input__
`);

      // Run user code
      await pyodide.runPythonAsync(code);

      self.postMessage({
        id,
        type: 'result',
        success: true,
        stdout: stdoutBuffer.trimEnd(),
        stderr: stderrBuffer.trimEnd(),
      });
    } catch (err: any) {
      self.postMessage({
        id,
        type: 'result',
        success: false,
        stdout: '',
        stderr: err?.message || 'Execution error',
        error: err?.message || 'Execution error',
      });
    }
  }
};
