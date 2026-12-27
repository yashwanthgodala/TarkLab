const PYODIDE_BASE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/';

let pyodide = null;
let initPromise = null;
let stdoutBuffer = [];
let stderrBuffer = [];

async function ensurePyodide() {
  if (pyodide) return pyodide;

  if (!initPromise) {
    initPromise = (async () => {
      const { loadPyodide } = await import(
        /* @vite-ignore */ `${PYODIDE_BASE_URL}pyodide.mjs`
      );

      const instance = await loadPyodide({
        indexURL: PYODIDE_BASE_URL,
      });

      instance.setStdout({
        batched: (text) => stdoutBuffer.push(text),
      });

      instance.setStderr({
        batched: (text) => stderrBuffer.push(text),
      });

      pyodide = instance;
      return instance;
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }

  return initPromise;
}

self.onmessage = async (event) => {
  const data = event.data || {};

  // Background pre-loading requested right after page render
  if (data.type === 'INIT') {
    try {
      await ensurePyodide();
      self.postMessage({ type: 'STATUS', status: 'ready', error: null });
    } catch (err) {
      self.postMessage({
        type: 'STATUS',
        status: 'error',
        error: err instanceof Error ? err.message : String(err),
      });
    }
    return;
  }

  // Execute Python code submitted by the learner
  const { id, code } = data;
  if (typeof code !== 'string') return;

  stdoutBuffer = [];
  stderrBuffer = [];

  try {
    const instance = await ensurePyodide();
    await instance.runPythonAsync(code);

    const output = stdoutBuffer.join('\n');
    const stderrText = stderrBuffer.join('\n');

    self.postMessage({
      id,
      output,
      error: stderrText || null,
      status: stderrText ? 'error' : 'ready',
    });
  } catch (err) {
    const output = stdoutBuffer.join('\n');
    const stderrText = stderrBuffer.join('\n');
    const message = err instanceof Error ? err.message : String(err);
    const error = stderrText ? `${stderrText}\n${message}` : message;

    self.postMessage({
      id,
      output,
      error,
      status: 'error',
    });
  }
};
