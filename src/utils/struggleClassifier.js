const STAGE2_CONCEPTS = {
  '01-variables':
    'Variable binding — reassigning one name never retroactively changes another variable that copied its old value.',
  '02-conditionals':
    'Short-circuit guards — check empty/boundary conditions first before indexing or comparing.',
  '03-loops':
    'Range boundaries — range(start, stop) excludes stop and runs 0 times when empty.',
  '04-lists-indexing':
    'Indexing vs. slicing — out-of-range indexing raises IndexError, while slicing safely returns [].',
  '05-functions-returns':
    'Return vs. Print — print() outputs text and returns None; return sends a value back and exits immediately.',
  '06-dictionaries-hashmaps':
    'HashMap safety — use .get(key, default) for O(1) lookups without triggering KeyError.',
  '07-strings-two-pointers':
    'Two-pointer bounds — keep left < right checked and remember strings are immutable.',
  '08-nested-loops-complexity':
    'Big-O scaling — avoid linear list scans inside loops; use dict/set for O(1) lookups.',
};

const BONUS_STAGE2_CONCEPTS = {
  '01-variables':
    'Swapping values — overwriting a variable before saving it loses the old value (use tuple swap a, b = b, a).',
  '02-conditionals':
    'Truthiness — integer 0 is falsy, whereas non-empty strings like "0" are truthy.',
  '03-loops':
    'Negative step ranges — range(start, stop, -step) counts down and still stops before stop.',
  '04-lists-indexing':
    'Shallow copy vs. alias — b = a[:] creates a separate copy, while b = a shares the same list.',
  '05-functions-returns':
    'Early return — returning inside a loop exits both the loop and function on the first match.',
  '06-dictionaries-hashmaps':
    'Unique keys — assigning to an existing dict key overwrites its value without changing length.',
  '07-strings-two-pointers':
    'String immutability — methods like .upper() return a new string and never modify the original.',
  '08-nested-loops-complexity':
    'Hidden nested loops — checking `x in list` inside a loop is O(n × m); use a set for O(n + m).',
};

function normalizeForFormatCheck(value) {
  return String(value).replace(/\s+/g, '').toLowerCase();
}

export function isWhitespaceOrCaseOnlyMismatch(errorText) {
  if (!errorText || typeof errorText !== 'string') return false;

  const expectedFirst = errorText.match(
    /expected\s+(['"])([^'"]*)\1.*?(?:got|received)\s+(['"])([^'"]*)\3/i
  );
  if (expectedFirst) {
    const expected = expectedFirst[2];
    const actual = expectedFirst[4];
    return (
      expected !== actual &&
      normalizeForFormatCheck(expected) === normalizeForFormatCheck(actual)
    );
  }

  const gotFirst = errorText.match(
    /(?:got|received)\s+(['"])([^'"]*)\1.*?expected\s+(['"])([^'"]*)\3/i
  );
  if (gotFirst) {
    const actual = gotFirst[2];
    const expected = gotFirst[4];
    return (
      expected !== actual &&
      normalizeForFormatCheck(expected) === normalizeForFormatCheck(actual)
    );
  }

  return false;
}

export function classifyErrorToTheoryNote(errorText) {
  if (!errorText || typeof errorText !== 'string') return null;

  // Never log one-off whitespace or capitalization diffs as conceptual watch-outs
  if (isWhitespaceOrCaseOnlyMismatch(errorText)) {
    return null;
  }

  if (errorText.includes('ZeroDivisionError')) {
    return 'Guard clauses — check if a divisor is 0 before dividing.';
  }
  if (errorText.includes('IndexError')) {
    return 'Off-by-one / bounds — verify loop ranges and check list length before indexing.';
  }
  if (errorText.includes('KeyError')) {
    return 'Safe dict lookup — check membership or use .get() before reading a key.';
  }
  if (errorText.includes('TypeError') || errorText.includes('NoneType')) {
    return 'Return vs. Print — make sure functions return the expected type instead of printing (which returns None).';
  }
  if (errorText.includes('NameError')) {
    return 'Scope & naming — define variables and functions before using them and match spelling exactly.';
  }
  if (errorText.includes('ValueError')) {
    return 'Input validation — check value format and types before converting or unpacking.';
  }
  if (errorText.includes('RecursionError')) {
    return 'Base cases — ensure every recursive path moves toward a stopping condition.';
  }
  if (
    errorText.includes('SyntaxError') ||
    errorText.includes('IndentationError')
  ) {
    return 'Block structure — double-check colons (:), matching quotes/brackets, and 4-space indentation.';
  }
  if (errorText.includes('AssertionError')) {
    const lower = errorText.toLowerCase();
    if (
      lower.includes('distinct') ||
      lower.includes('twice') ||
      lower.includes('reuse')
    ) {
      return 'Distinct elements — check before storing so an item is never paired with itself.';
    }
    if (lower.includes('mutate')) {
      return 'Immutability — return a copy when a function should not modify the caller list.';
    }
    if (lower.includes('bool')) {
      return 'Type nuance — in Python, bool is a subclass of int, so check `not isinstance(x, bool)` when needed.';
    }
    return 'Edge cases — trace empty, zero, negative, and boundary inputs before submitting.';
  }

  return null;
}

export function classifyStage2Concept(lessonId, { isBonus = false } = {}) {
  const source = isBonus ? BONUS_STAGE2_CONCEPTS : STAGE2_CONCEPTS;
  return source[lessonId] || STAGE2_CONCEPTS[lessonId] || null;
}

export function classifyHintConcept(lessonId) {
  return STAGE2_CONCEPTS[lessonId] || null;
}

export function sanitizeStoredStruggles(rawMap) {
  if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return {};
  const cleaned = {};
  for (const [lessonId, list] of Object.entries(rawMap)) {
    if (!Array.isArray(list)) continue;
    const filtered = list.filter((item) => {
      if (typeof item !== 'string') return false;
      // Drop legacy noisy raw-assertion / raw-question entries
      if (item.startsWith('Missed check:')) return false;
      if (item.startsWith('Stage 2 logic slip:')) return false;
      if (item.startsWith('Bonus logic slip:')) return false;
      if (item.startsWith('Used Hint ')) return false;
      return item.trim().length > 0;
    });
    if (filtered.length > 0) {
      cleaned[lessonId] = [...new Set(filtered)].slice(-6);
    }
  }
  return cleaned;
}
