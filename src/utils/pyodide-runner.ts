interface PyodideHandle {
  runPythonAsync(code: string): Promise<unknown>;
  globals: { set(key: string, value: unknown): void };
}

declare global {
  interface Window {
    loadPyodide(opts: { indexURL: string }): Promise<PyodideHandle>;
  }
}

const CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/';
let _py: PyodideHandle | null = null;
let _loading: Promise<PyodideHandle> | null = null;

function addScript(src: string): Promise<void> {
  return new Promise((ok, fail) => {
    if (document.querySelector(`script[src="${src}"]`)) { ok(); return; }
    const el = Object.assign(document.createElement('script'), {
      src,
      onload: ok,
      onerror: () => fail(new Error(`Échec du chargement de ${src}`)),
    });
    document.head.append(el);
  });
}

export function isReady(): boolean { return _py !== null; }

export function preload(): Promise<PyodideHandle> {
  if (_py) return Promise.resolve(_py);
  if (!_loading) {
    _loading = addScript(CDN + 'pyodide.js')
      .then(() => window.loadPyodide({ indexURL: CDN }))
      .then(py => { _py = py; return py; })
      .catch(err => { _loading = null; throw err; });
  }
  return _loading;
}

export async function executePython(
  code: string,
  stdin: string,
): Promise<{ stdout: string; stderr: string }> {
  const py = await preload();

  py.globals.set('_user_stdin', stdin ?? '');

  // Reset stdio and inject fake stdin each run
  const bootstrap = `
import sys, io
_out = io.StringIO()
_err = io.StringIO()
sys.stdout = _out
sys.stderr = _err
class _FakeStdin:
    def __init__(self, s): self._b = io.StringIO(s)
    def readline(self): return self._b.readline()
    def read(self): return self._b.read()
sys.stdin = _FakeStdin(_user_stdin)
`;

  try {
    await py.runPythonAsync(bootstrap);
    await py.runPythonAsync(code);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    try {
      await py.runPythonAsync(`_err.write(${JSON.stringify(msg + '\n')})`);
    } catch { /* ignore */ }
  }

  let stdout = '';
  let stderr = '';
  try {
    stdout = String(await py.runPythonAsync('_out.getvalue()'));
    stderr = String(await py.runPythonAsync('_err.getvalue()'));
    await py.runPythonAsync('sys.stdout = sys.__stdout__; sys.stderr = sys.__stderr__');
  } catch { /* ignore */ }

  return { stdout: stdout.trimEnd(), stderr: stderr.trimEnd() };
}
