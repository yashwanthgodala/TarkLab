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
];

const LESSON_LOADERS = {
  '01-variables': () => import('./01-variables.json'),
  '02-conditionals': () => import('./02-conditionals.json'),
  '03-loops': () => import('./03-loops.json'),
};

export async function loadLesson(lessonId) {
  const loader = LESSON_LOADERS[lessonId];
  if (!loader) {
    throw new Error(`Unknown lesson: ${lessonId}`);
  }
  const mod = await loader();
  return mod.default;
}
