export const LESSON_MANIFEST = [
  {
    id: '01-variables',
    order: 1,
    title: 'Variables & Print',
    teaser: 'Master name binding and clean output formatting.',
  },
  {
    id: '02-conditionals',
    order: 2,
    title: 'If / Else Logic',
    teaser: 'Write crash-proof boundary guards with O(1) branching.',
  },
  {
    id: '03-loops',
    order: 3,
    title: 'For Loops',
    teaser: 'Compute aggregates in a single O(n) pass with O(1) space.',
  },
  {
    id: '04-lists-indexing',
    order: 4,
    title: 'Lists, Indexing & Slicing',
    teaser: 'Scan arrays in O(n) time and catch empty/negative edge cases.',
  },
  {
    id: '05-functions-returns',
    order: 5,
    title: 'Functions & Return Values',
    teaser: 'Compose modular helpers and dodge the print-vs-return trap.',
  },
  {
    id: '06-dictionaries-hashmaps',
    order: 6,
    title: 'Dictionaries & Frequency Maps',
    teaser: 'Turn slow searches into O(1) average HashMap lookups.',
  },
  {
    id: '07-strings-two-pointers',
    order: 7,
    title: 'Strings & Two Pointers',
    teaser: 'Compare from both ends in O(n) time with O(1) extra space.',
  },
  {
    id: '08-nested-loops-complexity',
    order: 8,
    title: 'Nested Loops & Big-O Tradeoffs',
    teaser: 'Crush O(n²) loops down to O(n) — the #1 LeetCode pattern.',
  },
];

const LESSON_LOADERS = {
  '01-variables': () => import('./01-variables.json'),
  '02-conditionals': () => import('./02-conditionals.json'),
  '03-loops': () => import('./03-loops.json'),
  '04-lists-indexing': () => import('./04-lists-indexing.json'),
  '05-functions-returns': () => import('./05-functions-returns.json'),
  '06-dictionaries-hashmaps': () => import('./06-dictionaries-hashmaps.json'),
  '07-strings-two-pointers': () => import('./07-strings-two-pointers.json'),
  '08-nested-loops-complexity': () => import('./08-nested-loops-complexity.json'),
};

export async function loadLesson(lessonId) {
  const loader = LESSON_LOADERS[lessonId];
  if (!loader) {
    throw new Error(`Unknown lesson: ${lessonId}`);
  }
  const mod = await loader();
  return mod.default;
}
