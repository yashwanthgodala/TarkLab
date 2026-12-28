import { useCallback, useEffect, useRef, useState } from 'react';

export function usePyodide() {
  const [status, setStatus] = useState('loading');
  const [output, setOutput] = useState('');
  const [error, setError] = useState(null);

  const workerRef = useRef(null);
  const nextIdRef = useRef(1);
  const activeIdRef = useRef(null);
  const pendingResolveRef = useRef(null);
  const isReadyRef = useRef(false);

  const resolvePending = useCallback((value) => {
    if (pendingResolveRef.current) {
      const resolve = pendingResolveRef.current;
      pendingResolveRef.current = null;
      resolve(value);
    }
  }, []);

  const spawnWorker = useCallback(() => {
    resolvePending(null);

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

      const nextOutput = msg.output ?? '';
      const nextError = msg.error ?? null;
      const nextStatus = msg.status === 'error' ? 'error' : 'ready';
      const nextMetrics = msg.metrics ?? null;

      setOutput(nextOutput);
      setError(nextError);
      setStatus(nextStatus);
      resolvePending({
        output: nextOutput,
        error: nextError,
        status: nextStatus,
        metrics: nextMetrics,
      });
    };

    worker.onerror = (event) => {
      if (workerRef.current !== worker) return;

      const message =
        event.message || 'Python worker encountered an unexpected error.';
      activeIdRef.current = null;
      setError(message);
      setStatus('error');
      resolvePending({ output: '', error: message, status: 'error' });
    };

    workerRef.current = worker;
    worker.postMessage({ type: 'INIT' });
  }, [resolvePending]);

  useEffect(() => {
    spawnWorker();

    return () => {
      resolvePending(null);
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, [spawnWorker, resolvePending]);

  const runCode = useCallback(
    (code, benchmark = null) => {
      if (!workerRef.current || status === 'loading' || status === 'running') {
        return Promise.resolve(null);
      }

      resolvePending(null);

      const id = nextIdRef.current++;
      activeIdRef.current = id;
      setOutput('');
      setError(null);
      setStatus('running');

      return new Promise((resolve) => {
        pendingResolveRef.current = resolve;
        workerRef.current.postMessage({ id, code, benchmark });
      });
    },
    [status, resolvePending]
  );

  const clearOutput = useCallback(() => {
    // Invalidate any in-flight run so late output from a previous lesson cannot leak in
    activeIdRef.current = null;
    resolvePending(null);
    setOutput('');
    setError(null);
    if (isReadyRef.current) {
      setStatus('ready');
    }
  }, [resolvePending]);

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
