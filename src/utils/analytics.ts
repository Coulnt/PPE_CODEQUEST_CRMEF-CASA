import type { ErrorRecord } from '../types';

export function mergeErrors(existing: ErrorRecord[], newOnes: ErrorRecord[]): ErrorRecord[] {
  const map = new Map<string, ErrorRecord>();
  for (const e of [...existing, ...newOnes]) {
    const key = `${e.type}|${e.detail}`;
    const cur = map.get(key);
    if (cur) {
      map.set(key, { ...cur, count: cur.count + e.count, lastSeen: e.lastSeen > cur.lastSeen ? e.lastSeen : cur.lastSeen });
    } else {
      map.set(key, { ...e });
    }
  }
  return Array.from(map.values());
}

const PYTHON_ERROR_TYPES = [
  'SyntaxError', 'IndentationError', 'TypeError', 'NameError', 'ValueError',
  'IndexError', 'KeyError', 'AttributeError', 'ZeroDivisionError', 'ImportError',
  'RuntimeError', 'RecursionError', 'StopIteration', 'OverflowError',
];

export function extractPythonErrorType(output: string): string {
  for (const t of PYTHON_ERROR_TYPES) {
    if (output.includes(t)) return t;
  }
  return 'Erreur générale';
}
