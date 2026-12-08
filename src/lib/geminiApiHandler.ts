/**
 * ============================================================================
 * INFINITY STUDY AI - GLOBAL API HANDLER & RESILIENCE ENGINE
 * ============================================================================
 * Enterprise-grade client-side API handler for Gemini AI integration:
 * 1. Exponential Backoff & Jitter: Automatically retries on 429, 503, 504.
 * 2. Strict Interception: Fails fast on 400, 401, 403 without wasting network calls.
 * 3. Generation Blocked & Safety Filter Safeguards: Graceful user recovery messages.
 * 4. Structured JSON Output Sanitizer: Strips rogue markdown fences.
 * 5. Role Sanitizer: Guarantees strictly alternating 'user' and 'model' history roles.
 * 6. Full AbortSignal & Cancellation Support: Prevents memory leaks on tab switches.
 * 7. Canonical Error Logging & Telemetry.
 */

export interface ApiCallOptions {
  signal?: AbortSignal;
  maxRetries?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  timeoutMs?: number;
  onRetry?: (attempt: number, delayMs: number, error: Error) => void;
}

export interface ChatHistoryEntry {
  sender?: 'user' | 'ai' | 'model';
  role?: 'user' | 'model';
  text?: string;
  parts?: Array<{ text: string }>;
  [key: string]: unknown;
}

export interface SanitizedHistoryMessage {
  role: 'user' | 'model';
  parts: [{ text: string }];
}

export interface GeminiApiResponse<T = Record<string, unknown>> {
  success: boolean;
  data?: T;
  reply?: string;
  text?: string;
  error?: string;
  errorCode?: string;
  status?: number;
  isBlocked?: boolean;
  degraded?: boolean;
}

/**
 * Approximate token estimator (Rule of thumb: ~4 characters per token for English & STEM text)
 */
export function estimateTokenCount(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / 3.8);
}

/**
 * Sanitizes and formats chat history into strictly alternating 'user' and 'model' roles.
 * Merges consecutive messages of the same role and removes empty messages.
 */
export function sanitizeChatHistory(
  history: ChatHistoryEntry[]
): SanitizedHistoryMessage[] {
  if (!Array.isArray(history) || history.length === 0) return [];

  const rawMessages: Array<{ role: 'user' | 'model'; text: string }> = [];

  for (const item of history) {
    const rawRole = item.role || (item.sender === 'user' ? 'user' : 'model');
    const role: 'user' | 'model' = rawRole === 'user' ? 'user' : 'model';

    let text = '';
    if (typeof item.text === 'string') {
      text = item.text.trim();
    } else if (Array.isArray(item.parts)) {
      text = item.parts.map((p) => p.text || '').join(' ').trim();
    }

    if (text.length > 0) {
      rawMessages.push({ role, text });
    }
  }

  if (rawMessages.length === 0) return [];

  // Merge consecutive messages with the same role to strictly satisfy API requirements
  const merged: Array<{ role: 'user' | 'model'; text: string }> = [];

  for (const msg of rawMessages) {
    if (merged.length > 0 && merged[merged.length - 1].role === msg.role) {
      merged[merged.length - 1].text += `\n\n${msg.text}`;
    } else {
      merged.push({ ...msg });
    }
  }

  // Ensure history starts with a 'user' role
  while (merged.length > 0 && merged[0].role !== 'user') {
    merged.shift();
  }

  return merged.map((m) => ({
    role: m.role,
    parts: [{ text: m.text }],
  }));
}

/**
 * Safely parses JSON strings produced by the model, stripping potential markdown blocks (`json ... `)
 */
export function parseSafeJson<T = any>(rawText: string, fallbackValue: T): T {
  if (!rawText || typeof rawText !== 'string') return fallbackValue;

  try {
    let clean = rawText.trim();
    // Remove markdown code fences
    clean = clean.replace(/^```json\s*/i, '');
    clean = clean.replace(/^```\s*/i, '');
    clean = clean.replace(/\s*```$/i, '');
    clean = clean.trim();

    return JSON.parse(clean) as T;
  } catch (err) {
    console.warn('[Infinity AI] JSON parsing issue, returning fallback:', err);
    return fallbackValue;
  }
}

/**
 * Core Request Dispatcher with Exponential Backoff, Jitter, and Abort Handling
 */
export async function callGeminiApi<T = any>(
  endpoint: string,
  payload: Record<string, any>,
  options: ApiCallOptions = {}
): Promise<GeminiApiResponse<T>> {
  const {
    signal,
    maxRetries = 3,
    baseDelayMs = 1000,
    maxDelayMs = 8000,
    timeoutMs = 60000,
    onRetry,
  } = options;

  let attempt = 0;

  // Sanitize history if present in payload
  const finalPayload = { ...payload };
  if (Array.isArray(finalPayload.history)) {
    finalPayload.history = sanitizeChatHistory(finalPayload.history);
  }

  while (attempt <= maxRetries) {
    // Check if user already aborted before making network attempt
    if (signal?.aborted) {
      return {
        success: false,
        error: 'Request was cancelled.',
        errorCode: 'ABORTED',
      };
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    // Chain caller's abort signal
    const abortHandler = () => controller.abort();
    if (signal) {
      signal.addEventListener('abort', abortHandler, { once: true });
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(finalPayload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (signal) signal.removeEventListener('abort', abortHandler);

      // Handle successful response
      if (response.ok) {
        const data = await response.json();
        return {
          success: !data.error,
          data,
          reply: data.reply || data.text || data.response || '',
          text: data.reply || data.text || data.response || '',
          error: data.error,
          degraded: !!data.degraded,
          status: response.status,
        };
      }

      // Handle HTTP status codes
      const status = response.status;
      let errorBody: Record<string, unknown> = {};
      try {
        errorBody = await response.json();
      } catch {
        errorBody = { error: response.statusText };
      }

      const errorMessage =
        (typeof errorBody.error === 'string' ? errorBody.error : '') ||
        (typeof errorBody.message === 'string' ? errorBody.message : '') ||
        `API call failed with status ${status}`;

      // 1. Permanent Client Errors -> DO NOT RETRY
      if (status === 400) {
        console.error(`[Infinity AI Client Error 400] Invalid Argument:`, errorMessage);
        return {
          success: false,
          error: errorMessage || 'Invalid request parameters provided.',
          errorCode: 'INVALID_ARGUMENT',
          status,
        };
      }

      if (status === 401 || status === 403) {
        console.error(`[Infinity AI Auth Error ${status}] Permission Denied:`, errorMessage);
        return {
          success: false,
          error: 'Authentication or access permission required.',
          errorCode: 'PERMISSION_DENIED',
          status,
        };
      }

      // 2. Safety filter / Recitation Block
      if (
        errorMessage.toLowerCase().includes('safety') ||
        errorMessage.toLowerCase().includes('blocked') ||
        errorMessage.toLowerCase().includes('recitation')
      ) {
        console.warn(`[Infinity AI Safety Notice]: Prompt filtered by safety settings.`);
        return {
          success: false,
          error: 'The AI could not generate a response for this specific prompt. Please rephrase your question.',
          errorCode: 'GENERATION_BLOCKED',
          isBlocked: true,
          status,
        };
      }

      // 3. Transient / Rate Limit Errors (429, 503, 504) -> RETRY WITH EXPONENTIAL BACKOFF
      const isTransient = status === 429 || status === 503 || status === 504;

      if (isTransient && attempt < maxRetries) {
        attempt++;
        // Calculate delay with exponential backoff and random jitter (±20%)
        const backoff = Math.min(baseDelayMs * Math.pow(2, attempt - 1), maxDelayMs);
        const jitter = backoff * (0.8 + Math.random() * 0.4);
        const delay = Math.round(jitter);

        console.warn(
          `[Infinity AI Retry ${attempt}/${maxRetries}] Status ${status} (${errorMessage}). Retrying in ${delay}ms...`
        );

        if (onRetry) {
          onRetry(attempt, delay, new Error(errorMessage));
        }

        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }

      // If exhausted retries or other 5xx
      return {
        success: false,
        error: errorMessage,
        errorCode: status === 429 ? 'RESOURCE_EXHAUSTED' : 'SERVER_ERROR',
        status,
      };
    } catch (networkError: unknown) {
      clearTimeout(timeoutId);
      if (signal) signal.removeEventListener('abort', abortHandler);

      const err = networkError instanceof Error ? networkError : new Error(String(networkError));

      if (err.name === 'AbortError' || signal?.aborted) {
        return {
          success: false,
          error: 'Request was cancelled.',
          errorCode: 'ABORTED',
        };
      }

      // Network disconnect or connection reset -> Retry if attempts remain
      if (attempt < maxRetries) {
        attempt++;
        const backoff = Math.min(baseDelayMs * Math.pow(2, attempt - 1), maxDelayMs);
        const delay = Math.round(backoff * (0.8 + Math.random() * 0.4));

        console.warn(
          `[Infinity AI Network Retry ${attempt}/${maxRetries}] ${err.message}. Retrying in ${delay}ms...`
        );

        if (onRetry) {
          onRetry(attempt, delay, err);
        }

        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }

      console.error('[Infinity AI Network Exception]:', err);
      return {
        success: false,
        error: err.message || 'Network connection error. Please check your internet connection.',
        errorCode: 'NETWORK_ERROR',
      };
    }
  }

  return {
    success: false,
    error: 'Maximum retry attempts exceeded. Please try again in a few moments.',
    errorCode: 'MAX_RETRIES_EXCEEDED',
  };
}

export interface StreamCallbacks {
  onChunk: (chunk: string, accumulated: string) => void;
  onDone?: (fullText: string) => void;
  onError?: (error: Error) => void;
}

/**
 * Enterprise SSE Streaming API Handler for Gemini Chat
 */
export async function callGeminiApiStream(
  endpoint: string,
  payload: Record<string, unknown>,
  callbacks: StreamCallbacks,
  options: ApiCallOptions = {}
): Promise<{ success: boolean; text?: string; error?: string }> {
  const { signal, timeoutMs = 60000 } = options;

  if (signal?.aborted) {
    return { success: false, error: 'Request was cancelled.' };
  }

  // Sanitize history if present
  const finalPayload = { ...payload };
  if (Array.isArray(finalPayload.history)) {
    finalPayload.history = sanitizeChatHistory(finalPayload.history as ChatHistoryEntry[]);
  }

  const controller = new AbortController();
  const overallTimeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const abortHandler = () => controller.abort();
  if (signal) {
    signal.addEventListener('abort', abortHandler, { once: true });
  }

  let fullAccumulatedText = '';
  let isDone = false;
  let inactivityTimer: NodeJS.Timeout | null = null;

  // 12-second chunk inactivity safeguard
  const resetInactivityTimer = () => {
    if (inactivityTimer) clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
      console.warn('[Infinity AI Stream] 12-second chunk inactivity timeout triggered');
      controller.abort();
    }, 12000);
  };

  try {
    resetInactivityTimer();

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
      },
      body: JSON.stringify(finalPayload),
      signal: controller.signal,
    });

    clearTimeout(overallTimeoutId);
    resetInactivityTimer();

    if (!response.ok) {
      let errMsg = `Stream failed with status ${response.status}`;
      try {
        const errJson = await response.json();
        errMsg = errJson.error || errMsg;
      } catch {}
      throw new Error(errMsg);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (!isDone) {
      if (signal?.aborted) {
        try {
          await reader.cancel();
        } catch {}
        return { success: false, error: 'Stream cancelled by user.' };
      }

      const { done, value } = await reader.read();
      if (done) {
        isDone = true;
        break;
      }

      resetInactivityTimer();
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n\n');
      buffer = lines.pop() || '';

      for (const block of lines) {
        const trimmed = block.trim();
        if (!trimmed) continue;

        if (trimmed === 'data: [DONE]' || trimmed === '[DONE]') {
          isDone = true;
          break;
        }

        if (!trimmed.startsWith('data:')) continue;
        const jsonStr = trimmed.replace(/^data:\s*/, '').trim();
        if (jsonStr === '[DONE]') {
          isDone = true;
          break;
        }

        try {
          const parsed = JSON.parse(jsonStr);
          if (parsed.error) {
            throw new Error(parsed.error);
          }
          if (parsed.text) {
            fullAccumulatedText += parsed.text;
            callbacks.onChunk(parsed.text, fullAccumulatedText);
          }
          if (parsed.fullText && !fullAccumulatedText) {
            fullAccumulatedText = parsed.fullText;
            callbacks.onChunk(parsed.fullText, fullAccumulatedText);
          }
          if (parsed.done) {
            isDone = true;
            break;
          }
        } catch (e: unknown) {
          const err = e instanceof Error ? e : new Error(String(e));
          if (err.message && err.message !== 'Unexpected end of JSON input') {
            console.warn('[Stream Parse Warning]', err.message);
          }
        }
      }
    }

    if (inactivityTimer) clearTimeout(inactivityTimer);
    if (signal) signal.removeEventListener('abort', abortHandler);

    if (callbacks.onDone) {
      callbacks.onDone(fullAccumulatedText);
    }

    return {
      success: true,
      text: fullAccumulatedText,
    };
  } catch (error: unknown) {
    if (inactivityTimer) clearTimeout(inactivityTimer);
    clearTimeout(overallTimeoutId);
    if (signal) signal.removeEventListener('abort', abortHandler);

    const err = error instanceof Error ? error : new Error(String(error));
    if (callbacks.onError) {
      callbacks.onError(err);
    }

    if (err.name === 'AbortError' || signal?.aborted) {
      return { success: false, error: 'Stream was cancelled.' };
    }

    console.error('[Infinity AI Stream Exception]:', err);
    return {
      success: false,
      error: err.message || 'Streaming connection lost. Please try again.',
    };
  }
}

/**
 * Returns dynamic temporal grounding string with real-time ISO, locale date & time.
 */
export function getCurrentTemporalGrounding(): string {
  const now = new Date();
  const dateStrUS = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const dateStrIN = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  return `Real-Time Temporal Grounding:
- Current Real-World Timestamp: ${now.toISOString()}
- Today's Date: ${dateStrIN} / ${dateStrUS}
- Day of the Week: ${now.toLocaleDateString('en-US', { weekday: 'long' })}
- Current Local Time: ${timeStr}
CRITICAL TEMPORAL INSTRUCTION: Use this exact current date and time as your temporal baseline to accurately answer questions about today, yesterday, tomorrow, and current calendar events.`;
}

