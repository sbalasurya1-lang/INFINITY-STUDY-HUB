/**
 * friendlyOutput.ts
 * Shared human-friendly text sanitizer, error translator, and student formatting helper
 * for Infinity Study Hub.
 * 
 * Rules:
 * 1. Never show raw JSON, stack traces, undefined, null, [object Object], code fences,
 *    or raw markdown symbols (#, **, __) in plain reading mode.
 * 2. Convert technical errors (429, 500, network, etc.) into encouraging, human sentences
 *    with a clear next step.
 * 3. Support grade-band voice adaptations (Classes 3-5, 6-8, 9-10, 11-12).
 */

export interface FriendlyErrorResult {
  title: string;
  message: string;
  action: string;
  isRetryable: boolean;
  code?: string | number;
}

/**
 * Strips raw code fences, JSON braces, markdown tokens, and invalid text tokens
 * from strings meant to be read by students.
 */
export function sanitizeHumanText(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'object') {
    // If it's an object or error, extract a message if present
    if ('message' in (raw as Record<string, unknown>)) {
      return sanitizeHumanText((raw as Record<string, unknown>).message);
    }
    return '';
  }

  let text = String(raw);

  // Eliminate literal string representations of null/undefined/[object Object]
  text = text.replace(/\[object Object\]/gi, '');
  text = text.replace(/\bundefined\b/gi, '');
  text = text.replace(/\bnull\b/gi, '');

  // Strip code fences (```json ... ``` or ```python ... ```) if wrapped around whole text
  text = text.replace(/```(?:json|python|javascript|typescript|markdown|html)?\s*([\s\S]*?)```/g, '$1');

  // Remove stray JSON braces if the entire string appears to be a raw JSON dump
  const trimmed = text.trim();
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed === 'string') {
        text = parsed;
      } else if (parsed && typeof parsed === 'object') {
        if ('response' in parsed) text = String(parsed.response);
        else if ('text' in parsed) text = String(parsed.text);
        else if ('explanation' in parsed) text = String(parsed.explanation);
        else if ('answer' in parsed) text = String(parsed.answer);
        else if ('content' in parsed) text = String(parsed.content);
        else if ('summary' in parsed) text = String(parsed.summary);
      }
    } catch {
      // Not strictly valid JSON, strip outer braces
      text = text.replace(/^[\{\[]\s*/, '').replace(/\s*[\}\]]$/, '');
    }
  }

  // Clean trailing technical artifacts
  text = text.replace(/\bNaN\b/g, '');
  text = text.replace(/\\n/g, '\n');
  text = text.replace(/\\"/g, '"');

  return text.trim();
}

/**
 * Strips markdown symbols like #, ##, **, __, *, for components that render plain text
 */
export function stripMarkdownSymbols(text: string): string {
  if (!text) return '';
  return text
    .replace(/^#{1,6}\s+/gm, '') // headings
    .replace(/\*\*(.*?)\*\*/g, '$1') // bold
    .replace(/__(.*?)__/g, '$1')
    .replace(/\*(.*?)\*/g, '$1') // italics
    .replace(/_(.*?)_/g, '$1')
    .replace(/`([^`]+)`/g, '$1') // inline code
    .replace(/^\s*[-*+]\s+/gm, '• ') // bullet points into clean bullet
    .trim();
}

/**
 * Translates any technical error or HTTP status into a calm, human-friendly message
 * with a concrete next step for students and parents.
 */
export function toFriendlyError(error: unknown, fallbackMessage?: string): FriendlyErrorResult {
  const rawMsg = error instanceof Error ? error.message : typeof error === 'string' ? error : JSON.stringify(error || '');

  // 1. Quota / Rate limit (429 or ResourceExhausted)
  if (rawMsg.includes('429') || rawMsg.toLowerCase().includes('quota') || rawMsg.toLowerCase().includes('resource_exhausted')) {
    return {
      title: 'Our AI Helper is Taking a Breath',
      message: 'Many scholars are asking questions right now! Our AI mentor will be ready again in just a few seconds.',
      action: 'Please wait a moment and tap Try Again.',
      isRetryable: true,
      code: 429,
    };
  }

  // 2. Network / Offline
  if (
    rawMsg.toLowerCase().includes('network') ||
    rawMsg.toLowerCase().includes('offline') ||
    rawMsg.toLowerCase().includes('failed to fetch') ||
    rawMsg.toLowerCase().includes('econnrefused')
  ) {
    return {
      title: 'Connection Paused',
      message: 'We could not reach the study server. Your notes and previous responses are safe on this device.',
      action: 'Check your internet connection or tap Reconnect.',
      isRetryable: true,
      code: 'OFFLINE',
    };
  }

  // 3. Timeout / Server busy
  if (rawMsg.toLowerCase().includes('timeout') || rawMsg.toLowerCase().includes('timed out') || rawMsg.toLowerCase().includes('504')) {
    return {
      title: 'Taking a Little Longer',
      message: 'This question needed deeper research and took longer than expected to prepare.',
      action: 'Tap Try Again for a fresh answer.',
      isRetryable: true,
      code: 504,
    };
  }

  // 4. API Key / Server configuration
  if (rawMsg.toLowerCase().includes('config_missing') || rawMsg.toLowerCase().includes('api_key') || rawMsg.toLowerCase().includes('unauthorized')) {
    return {
      title: 'AI Study Assistant Offline',
      message: 'The AI study service is currently undergoing routine maintenance.',
      action: 'You can continue reading textbook summaries, notes, and local simulations.',
      isRetryable: false,
      code: 401,
    };
  }

  // 5. Parent Lock / PIN errors
  if (rawMsg.toLowerCase().includes('pin') || rawMsg.toLowerCase().includes('cooldown') || rawMsg.toLowerCase().includes('locked')) {
    return {
      title: 'Security Verification Notice',
      message: rawMsg.includes('cooldown')
        ? 'Too many incorrect PIN attempts. For security, please wait 5 minutes before trying again.'
        : 'The entered parent PIN did not match our records.',
      action: 'Please re-enter the 4-digit Parent PIN set during family pairing.',
      isRetryable: !rawMsg.includes('cooldown'),
      code: 'AUTH_LOCK',
    };
  }

  // Default friendly fallback
  return {
    title: 'Something Paused Our Study Hub',
    message: fallbackMessage || 'We ran into a small hiccup while loading this lesson.',
    action: 'Tap Try Again or refresh to continue studying.',
    isRetryable: true,
    code: 'UNKNOWN',
  };
}

/**
 * Returns a grade-appropriate tone descriptor for AI prompts and interface hints.
 */
export function getGradeToneInstructions(gradeStr?: string): string {
  const g = (gradeStr || '').toLowerCase();
  if (g.includes('class 3') || g.includes('class 4') || g.includes('class 5')) {
    return 'Speak in a playful, encouraging, very simple voice. Use 1-2 sentence explanations, fun analogies like animals, games, or toys. No complex jargon.';
  }
  if (g.includes('class 6') || g.includes('class 7') || g.includes('class 8')) {
    return 'Speak in a friendly, guided, and curious mentor voice. Connect concepts to everyday Indian school scenarios (lunchboxes, cricket, bicycle gears). Always explain new terms in one simple sentence.';
  }
  if (g.includes('class 9') || g.includes('class 10')) {
    return 'Speak in an exam-focused, clear, and inspiring voice. Emphasize CBSE board exam marking points, keywords, diagrams, and NCERT textbook connections.';
  }
  // Class 11-12
  return 'Speak in a concise, rigorous, and conceptually deep voice. Cover JEE/NEET/Board fundamental principles accurately while remaining clear and approachable.';
}

/**
 * Standard HUMAN_STYLE_RULES appended to all AI system instructions
 */
export const HUMAN_STYLE_RULES = `
HUMAN-FRIENDLY RESPONSE MANDATE:
1. Short, conversational sentences. Avoid dense walls of text.
2. Grade-appropriate vocabulary.
3. Use real-life Indian examples (e.g. school assembly, metro trains, monsoon rains, cricket scoreboards).
4. Headings in clean plain text. Never output raw JSON, stack traces, markdown symbols (#, **), or code fences unless specifically in a designated Code View.
5. If introducing a technical term, explain it immediately in one simple line.
6. Always end with an encouraging 1-line "Try this:" practice question or thought experiment.
7. If unsure of an official CBSE date or detail, state "I am not sure of the official notice yet" instead of guessing.
`.trim();
