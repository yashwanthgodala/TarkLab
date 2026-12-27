import { useCallback, useEffect, useRef, useState } from 'react';

export function usePyodide() {
  const [status, setStatus] = useState('loading');
  const [output, setOutput] = useState('');
  const [error, setError] = useState(null);

  const workerRef = useRef(null);
  const nextIdRef = useRef(1);
  const activeIdRef = useRef(null);
  const isReadyRef = useRef(false);

  const spawnWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }

    isReadyRef.current = false;
    activeIdRef.current = null;
    setStatus('loading');

    const worker = new Worker(
      new URL('../workers/pyodideWorker.js', import.meta.url),
      { type: 'module' }
    );

    worker.onmessage = (event) => {
      // Ignore messages from any previously terminated worker
      if (workerRef.current !== worker) return;

      const msg = event.data || {};

      if (msg.type === 'STATUS') {
        if (msg.status === 'ready') {
          isReadyRef.current = true;
          setStatus('ready');
        } else {
          isReadyRef.current = false;
          setError(msg.error || 'Failed to load Python runtime.');
          setStatus('error');
        }
        return;
      }

      // Ignore stale responses if the user stopped/restarted execution
      if (msg.id !== activeIdRef.current) return;

      activeIdRef.current = null;
      isReadyRef.current = true;
      setOutput(msg.output ?? '');
      setError(msg.error ?? null);
      setStatus(msg.status === 'error' ? 'error' : 'ready');
    };

    worker.onerror = (event) => {
      if (workerRef.current !== worker) return;

      activeIdRef.current = null;
      setError(event.message || 'Python worker encountered an unexpected error.');
      setStatus('error');
    };

    workerRef.current = worker;
    worker.postMessage({ type: 'INIT' });
  }, []);

  useEffect(() => {
    spawnWorker();

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, [spawnWorker]);

  const runCode = useCallback(
    (code) => {
      if (!workerRef.current || status === 'loading' || status === 'running') {
        return;
      }

      const id = nextIdRef.current++;
      activeIdRef.current = id;
      setOutput('');
      setError(null);
      setStatus('running');

      workerRef.current.postMessage({ id, code });
    },
    [status]
  );

  const clearOutput = useCallback(() => {
    setOutput('');
    setError(null);
    if (isReadyRef.current) {
      setStatus('ready');
    }
  }, []);

  const stopAndReset = useCallback(() => {
    setOutput('');
    setError(null);
    spawnWorker();
  }, [spawnWorker]);

  return {
    status,
    output,
    error,
    runCode,
    clearOutput,
    stopAndReset,
  };
}
