const PYODIDE_BASE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/';
const METRICS_PREFIX = '__TARKLAB_METRICS__';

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

function buildBenchmarkScript(benchmark) {
  const payload = JSON.stringify({
    userCode: benchmark.userCode || '',
    optimalComplexity: benchmark.optimalComplexity || 'O(n)',
    complexityNote: benchmark.complexityNote || '',
    smallN: benchmark.smallN || 0,
    largeN: benchmark.largeN || 0,
    iters: benchmark.iters || 3,
    smallExpr: benchmark.smallExpr || '',
    largeExpr: benchmark.largeExpr || '',
  });

  return `
import ast as _tk_ast, json as _tk_json, time as _tk_time

def _tk_analyze():
    cfg = _tk_json.loads(${JSON.stringify(payload)})
    code = cfg["userCode"]
    optimal = cfg["optimalComplexity"]
    note = cfg["complexityNote"]
    ns = globals().get("_tarklab_ns", globals())

    max_loop = 0
    uses_sort = False
    uses_hash = False
    uses_count_in_loop = False

    try:
        tree = _tk_ast.parse(code)
        def walk(node, depth):
            nonlocal max_loop, uses_sort, uses_hash, uses_count_in_loop
            is_loop = isinstance(node, (_tk_ast.For, _tk_ast.While, _tk_ast.AsyncFor))
            next_depth = depth + 1 if is_loop else depth
            if next_depth > max_loop:
                max_loop = next_depth
            if isinstance(node, (_tk_ast.Dict, _tk_ast.Set, _tk_ast.DictComp, _tk_ast.SetComp)):
                uses_hash = True
            if isinstance(node, _tk_ast.Call):
                if isinstance(node.func, _tk_ast.Name):
                    if node.func.id == "sorted":
                        uses_sort = True
                    elif node.func.id in ("dict", "set"):
                        uses_hash = True
                elif isinstance(node.func, _tk_ast.Attribute):
                    if node.func.attr == "sort":
                        uses_sort = True
                    elif node.func.attr == "get":
                        uses_hash = True
                    elif node.func.attr == "count" and depth >= 1:
                        uses_count_in_loop = True
            for child in _tk_ast.iter_child_nodes(node):
                walk(child, next_depth)
        walk(tree, 0)
    except Exception:
        pass

    small_ms = None
    large_ms = None
    ratio = None
    small_n = cfg["smallN"]
    large_n = cfg["largeN"]

    if cfg["smallExpr"] and cfg["largeExpr"] and small_n > 0 and large_n > small_n:
        try:
            sc = compile(cfg["smallExpr"], "<bench_small>", "eval")
            lc = compile(cfg["largeExpr"], "<bench_large>", "eval")
            iters = max(1, min(int(cfg["iters"]), 10))
            eval(sc, ns)
            t0 = _tk_time.perf_counter()
            for _ in range(iters):
                eval(sc, ns)
            small_ms = ((_tk_time.perf_counter() - t0) * 1000.0) / iters

            eval(lc, ns)
            t1 = _tk_time.perf_counter()
            for _ in range(iters):
                eval(lc, ns)
            large_ms = ((_tk_time.perf_counter() - t1) * 1000.0) / iters

            ratio = round(large_ms / max(small_ms, 0.001), 1)
            small_ms = round(small_ms, 3)
            large_ms = round(large_ms, 3)
        except Exception:
            small_ms = None
            large_ms = None
            ratio = None

    scale = (large_n / small_n) if (small_n > 0 and large_n > small_n) else 10
    empirical_quad = (
        ratio is not None
        and large_ms is not None
        and large_ms > 1.0
        and ratio > (scale * 4.5)
    )

    if max_loop >= 2 or uses_count_in_loop or empirical_quad:
        estimated = "O(n²)"
    elif uses_sort:
        estimated = "O(n log n)"
    elif max_loop == 1:
        estimated = "O(n)"
    else:
        estimated = "O(1)"

    ranks = {"O(1)": 0, "O(n)": 1, "O(n log n)": 2, "O(n²)": 3}
    est_rank = ranks.get(estimated, 1)
    opt_rank = ranks.get(optimal, 1)
    is_optimal = est_rank <= opt_rank

    if uses_count_in_loop:
        why = "Calling .count() inside a loop re-scans the input on every step, turning it into O(n²)."
        scale_tip = "Counting once into a dict before looping drops this from O(n²) down to O(n)."
    elif max_loop >= 2 or (empirical_quad and est_rank > opt_rank):
        why = "A loop inside a loop repeats work for every element."
        scale_tip = "Storing seen values in a dict or set avoids the inner loop and drops this to O(n)."
    elif uses_sort and est_rank > opt_rank:
        why = "Sorting dominates runtime with O(n log n) comparisons."
        scale_tip = "Tracking values in a single pass skips sorting and keeps time at O(n)."
    elif estimated == "O(n)" and uses_hash:
        why = "Your loop visits each item once using fast O(1) dict/set lookups."
        scale_tip = "Nice scaling — replacing the dict with a nested loop would jump this to O(n²)."
    elif estimated == "O(n)":
        why = "Your loop visits each item once as input size grows."
        scale_tip = "Putting a second loop or list scan inside it would jump this to O(n²)."
    else:
        why = "No loops or growing scans — runs a fixed number of lines regardless of input size."
        scale_tip = "Adding a loop over an input list would move this to O(n)."

    print("${METRICS_PREFIX}" + _tk_json.dumps({
        "estimated": estimated,
        "optimal": optimal,
        "isOptimal": is_optimal,
        "smallN": small_n,
        "largeN": large_n,
        "smallMs": small_ms,
        "largeMs": large_ms,
        "ratio": ratio,
        "reason": why,
        "why": why,
        "scaleTip": scale_tip,
        "note": note,
        "nestedLoops": max_loop >= 2,
    }))

_tk_analyze()
`;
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
  const { id, code, benchmark } = data;
  if (typeof code !== 'string') return;

  stdoutBuffer = [];
  stderrBuffer = [];

  try {
    const instance = await ensurePyodide();
    await instance.runPythonAsync(code);

    let metrics = null;
    if (benchmark && stderrBuffer.length === 0) {
      const benchStdoutStart = stdoutBuffer.length;
      try {
        await instance.runPythonAsync(buildBenchmarkScript(benchmark));
      } catch {
        // Benchmarking should never fail a correct submission
      }
      const newLines = stdoutBuffer.splice(benchStdoutStart);
      for (const line of newLines) {
        if (line.startsWith(METRICS_PREFIX)) {
          try {
            metrics = JSON.parse(line.slice(METRICS_PREFIX.length));
          } catch {
            metrics = null;
          }
        }
      }
    }

    const output = stdoutBuffer.join('\n');
    const stderrText = stderrBuffer.join('\n');

    self.postMessage({
      id,
      output,
      error: stderrText || null,
      status: stderrText ? 'error' : 'ready',
      metrics,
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
      metrics: null,
    });
  }
};
