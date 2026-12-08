/**
 * ctErrorExplainer.ts
 * Friendly error translator for student Python code.
 * Maps raw Python Tracebacks to plain, encouraging explanations with line numbers and fix hints.
 */

export interface FriendlyCodeError {
  isError: boolean;
  errorType: string;
  lineNumber?: number;
  plainMessage: string;
  fixHint: string;
  originalRawTrace: string;
}

export function translatePythonError(rawTrace: string, userCode?: string): FriendlyCodeError {
  if (!rawTrace || !rawTrace.includes('Error')) {
    return {
      isError: false,
      errorType: 'None',
      plainMessage: 'Your code ran smoothly with no errors!',
      fixHint: 'Great job! Try adding another test case or experimenting with values.',
      originalRawTrace: rawTrace || '',
    };
  }

  // Extract line number if present: File "<exec>", line X or File "main.py", line X
  const lineMatch = rawTrace.match(/line\s+(\d+)/i);
  const lineNumber = lineMatch ? parseInt(lineMatch[1], 10) : undefined;

  // Extract problematic line code if available
  const codeLines = userCode ? userCode.split('\n') : [];
  const faultyLineText = lineNumber && codeLines[lineNumber - 1] ? codeLines[lineNumber - 1].trim() : '';

  // 1. SyntaxError
  if (rawTrace.includes('SyntaxError')) {
    let hint = 'Check for a missing colon (:) at the end of an if/for/def line, unmatched parentheses (), or unclosed quotes (" ").';
    if (faultyLineText.includes('if ') || faultyLineText.includes('for ') || faultyLineText.includes('def ') || faultyLineText.includes('while ')) {
      if (!faultyLineText.endsWith(':')) {
        hint = `Did you forget a colon (:) at the end of line ${lineNumber || ''}? In Python, lines starting with if, for, while, or def must end with a colon.`;
      }
    }
    return {
      isError: true,
      errorType: 'SyntaxError',
      lineNumber,
      plainMessage: lineNumber
        ? `Line ${lineNumber}: Python got confused by how this sentence is written.`
        : 'Python got confused by the structure of your code.',
      fixHint: hint,
      originalRawTrace: rawTrace,
    };
  }

  // 2. IndentationError
  if (rawTrace.includes('IndentationError')) {
    return {
      isError: true,
      errorType: 'IndentationError',
      lineNumber,
      plainMessage: lineNumber
        ? `Line ${lineNumber}: The spacing or indent is slightly off.`
        : 'The spacing or indent is slightly off.',
      fixHint: 'In Python, code inside a loop, if-block, or function must be indented with 2 or 4 spaces. Press Space or Tab to align your lines neatly.',
      originalRawTrace: rawTrace,
    };
  }

  // 3. NameError
  if (rawTrace.includes('NameError')) {
    const nameMatch = rawTrace.match(/name '(\w+)' is not defined/i);
    const varName = nameMatch ? nameMatch[1] : 'a variable';
    return {
      isError: true,
      errorType: 'NameError',
      lineNumber,
      plainMessage: lineNumber
        ? `Line ${lineNumber}: Python found a name "${varName}" it does not recognize.`
        : `Python found a name "${varName}" it does not recognize.`,
      fixHint: `Check your spelling! Did you create or define "${varName}" earlier in your program, or is there a small typo?`,
      originalRawTrace: rawTrace,
    };
  }

  // 4. TypeError
  if (rawTrace.includes('TypeError')) {
    return {
      isError: true,
      errorType: 'TypeError',
      lineNumber,
      plainMessage: lineNumber
        ? `Line ${lineNumber}: You are trying to combine two items of different types.`
        : 'You are trying to combine two items of different types.',
      fixHint: 'For example, you cannot directly add a word (string) and a number without converting: use str(num) to make a number into text, or int(text) to turn text into an integer.',
      originalRawTrace: rawTrace,
    };
  }

  // 5. ZeroDivisionError
  if (rawTrace.includes('ZeroDivisionError')) {
    return {
      isError: true,
      errorType: 'ZeroDivisionError',
      lineNumber,
      plainMessage: lineNumber
        ? `Line ${lineNumber}: Attempted division by zero.`
        : 'Attempted division by zero.',
      fixHint: 'In mathematics and Python, dividing a number by 0 is impossible. Check your denominator variable to make sure it is not 0.',
      originalRawTrace: rawTrace,
    };
  }

  // 6. IndexError
  if (rawTrace.includes('IndexError')) {
    return {
      isError: true,
      errorType: 'IndexError',
      lineNumber,
      plainMessage: lineNumber
        ? `Line ${lineNumber}: You tried to grab an item from a list that does not exist.`
        : 'You tried to grab an item from a list that does not exist.',
      fixHint: 'Remember that Python lists start counting at index 0. If a list has 3 items, the available positions are 0, 1, and 2.',
      originalRawTrace: rawTrace,
    };
  }

  // 7. KeyError
  if (rawTrace.includes('KeyError')) {
    const keyMatch = rawTrace.match(/KeyError:\s*['"]?([^'"\n]+)['"]?/i);
    const keyName = keyMatch ? keyMatch[1] : 'key';
    return {
      isError: true,
      errorType: 'KeyError',
      lineNumber,
      plainMessage: lineNumber
        ? `Line ${lineNumber}: The dictionary does not have a key named "${keyName}".`
        : `The dictionary does not have a key named "${keyName}".`,
      fixHint: `Make sure "${keyName}" is spelled correctly and was added to the dictionary. You can use dictionary.get("${keyName}") to prevent this error.`,
      originalRawTrace: rawTrace,
    };
  }

  // 8. ValueError
  if (rawTrace.includes('ValueError')) {
    return {
      isError: true,
      errorType: 'ValueError',
      lineNumber,
      plainMessage: lineNumber
        ? `Line ${lineNumber}: The value given is not valid for this operation.`
        : 'The value given is not valid for this operation.',
      fixHint: 'For instance, int("apple") fails because the letters cannot be turned into a number. Ensure the input matches what your function expects.',
      originalRawTrace: rawTrace,
    };
  }

  // 9. Timeout / Infinite loop
  if (rawTrace.toLowerCase().includes('timeout') || rawTrace.toLowerCase().includes('too long')) {
    return {
      isError: true,
      errorType: 'ExecutionTimeout',
      plainMessage: 'Your program ran for more than 5 seconds without finishing.',
      fixHint: 'Check your while loop or for loop to make sure the loop condition eventually changes and ends!',
      originalRawTrace: rawTrace,
    };
  }

  // Generic fallback
  return {
    isError: true,
    errorType: 'RuntimeError',
    lineNumber,
    plainMessage: lineNumber
      ? `Line ${lineNumber}: Python ran into an unexpected issue while executing.`
      : 'Python ran into an unexpected issue while executing.',
    fixHint: 'Review your recent changes or tap "Explain with AI Mentor" for a step-by-step breakdown.',
    originalRawTrace: rawTrace,
  };
}
