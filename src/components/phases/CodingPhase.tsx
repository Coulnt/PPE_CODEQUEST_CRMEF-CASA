import { useState, useEffect } from 'react';
import type { Phase, StudentProgress, CodingExercise, ErrorRecord } from '../../types';
import { C, sCard, sBtn, sBtnSm } from '../../styles/theme';
import { GuideModal } from '../shared';
import { preload, executePython, isReady } from '../../utils/pyodide-runner';
import { mergeErrors, extractPythonErrorType } from '../../utils/analytics';

const MONO: React.CSSProperties = { fontFamily: "'Courier New', Consolas, monospace" };

interface Props {
  phase: Phase;
  progress: StudentProgress;
  updateProgress: (p: StudentProgress) => void;
  onBack: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const ENCOURAGEMENTS = [
  "Ne te décourage pas, chaque erreur Python t'apprend quelque chose ! 💪",
  "C'est normal de se tromper en codant — les pros aussi déboguent 🐛",
  "Relis bien le message d'erreur, il indique exactement où regarder 🔍",
];

const PHASES_WITH_GUIDE = [5, 6];

export default function CodingPhase({ phase, progress, updateProgress, onBack, showToast }: Props) {
  const exercises   = (phase.exercises ?? []) as CodingExercise[];
  const [exIdx,     setExIdx]    = useState(0);
  const [code,      setCode]     = useState('');
  const [stdin,     setStdin]    = useState('');
  const [output,    setOutput]   = useState<string | null>(null);
  const [loading,   setLoading]  = useState(false);
  const [showHint,  setShowHint] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [runCount,   setRunCount]   = useState(0);
  const [pyReady,    setPyReady]    = useState(isReady());

  useEffect(() => {
    if (!isReady()) preload().then(() => setPyReady(true)).catch(console.error);
  }, []);

  const ex          = exercises[exIdx];
  const showGuidBtn = PHASES_WITH_GUIDE.includes(phase.id);
  const needsInput  = /\binput\s*\(/.test(code);
  const hasError    = output !== null &&
    (output.toLowerCase().includes('error') || output.toLowerCase().includes('traceback') || output.toLowerCase().includes('erreur'));

  async function runCode() {
    if (!code.trim()) { showToast("Écrivez du code d'abord", 'error'); return; }
    setLoading(true);
    setOutput(null);
    const { stdout, stderr } = await executePython(code, stdin);
    const res = stdout || stderr || '(aucune sortie)';
    const hasErr = res.toLowerCase().includes('error') || res.toLowerCase().includes('traceback') || res.toLowerCase().includes('erreur');

    const existing = progress.phases?.[String(phase.id)];
    const newErrors: ErrorRecord[] = hasErr ? [{
      type: 'python_error',
      detail: extractPythonErrorType(res),
      count: 1,
      lastSeen: new Date().toISOString(),
    }] : [];

    updateProgress({
      ...progress,
      xp: (progress.xp ?? 0) + 20,
      phases: {
        ...(progress.phases ?? {}),
        [String(phase.id)]: {
          completed: true,
          score: 80,
          attempts: (existing?.attempts ?? 0) + 1,
          firstAttemptAt: existing?.firstAttemptAt ?? new Date().toISOString(),
          completedAt: existing?.completedAt ?? new Date().toISOString(),
          errors: mergeErrors((existing?.errors ?? []) as ErrorRecord[], newErrors),
        },
      },
    });
    setOutput(res);
    setRunCount(c => c + 1);
    setLoading(false);
  }

  function nextEx() {
    setExIdx(i => i + 1);
    setCode(''); setStdin(''); setOutput(null); setShowHint(false);
  }

  const encouragement = ENCOURAGEMENTS[runCount % ENCOURAGEMENTS.length];

  return (
    <div style={{ padding: '16px 20px', maxWidth: 860, margin: '0 auto' }}>

      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <button onClick={onBack} style={{ ...sBtnSm('rgba(255,255,255,0.08)'), color: C.muted }}>← Retour</button>
        <span style={{ color: C.muted, fontSize: 13 }}>
          {phase.icon} {phase.name} — <span style={{ color: phase.color, fontWeight: 700 }}>Exercice {exIdx + 1}/{exercises.length}</span>
        </span>
        {showGuidBtn
          ? <button onClick={() => setShowGuide(true)} style={{ ...sBtnSm('rgba(59,130,246,0.15)'), color: '#3b82f6', border: '1px solid rgba(59,130,246,0.35)' }}>🐍 Python Quest</button>
          : <div style={{ width: 80 }} />}
      </div>

      {/* Énoncé */}
      <div style={{ ...sCard(phase.color + '22'), marginBottom: 14, padding: '14px 18px' }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: C.text, lineHeight: 1.8, whiteSpace: 'pre-line', margin: 0 }}>{ex?.question}</p>
        {ex?.example && (
          <pre style={{ ...MONO, background: 'rgba(0,0,0,0.35)', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#94a3b8', margin: '12px 0 0 0', lineHeight: 1.6 }}>
            {'Exemple :\n'}{ex.example}
          </pre>
        )}
        <div style={{ marginTop: 10 }}>
          <button onClick={() => setShowHint(!showHint)} style={{ ...sBtnSm(`${C.gold}20`), color: C.gold, border: `1px solid ${C.gold}40` }}>
            💡 {showHint ? 'Masquer l\'indice' : 'Indice'}
          </button>
          {showHint && (
            <div style={{ marginTop: 8, background: `${C.gold}15`, border: `1px solid ${C.gold}30`, borderRadius: 8, padding: '10px 14px', fontSize: 13, color: C.gold }}>
              {ex?.hint}
            </div>
          )}
        </div>
      </div>

      {/* IDE */}
      <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', marginBottom: 14 }}>

        {/* Editor title bar */}
        <div style={{ background: 'rgba(0,0,0,0.5)', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: C.gold }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: C.green }} />
          <span style={{ ...MONO, fontSize: 12, color: C.muted, marginLeft: 8 }}>main.py</span>
          <button
            onClick={runCode}
            disabled={loading || !pyReady}
            style={{ marginLeft: 'auto', background: (loading || !pyReady) ? 'rgba(255,255,255,0.08)' : `linear-gradient(135deg,${phase.color}cc,${phase.color})`, color: (loading || !pyReady) ? C.muted : 'white', border: 'none', borderRadius: 6, padding: '5px 16px', fontSize: 12, fontWeight: 700, cursor: (loading || !pyReady) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
            {!pyReady ? '⏳ Chargement Python...' : loading ? '⏳ Exécution...' : '▶ Exécuter'}
          </button>
        </div>

        {/* Code editor */}
        <div style={{ display: 'flex', background: 'rgba(0,0,0,0.45)' }}>
          {/* Line numbers */}
          <div style={{ ...MONO, padding: '14px 10px', fontSize: 13, color: 'rgba(255,255,255,0.2)', lineHeight: '24px', userSelect: 'none', minWidth: 40, textAlign: 'right', borderRight: '1px solid rgba(255,255,255,0.07)' }}>
            {(code || ' ').split('\n').map((_, i) => <div key={i}>{i + 1}</div>)}
          </div>
          <textarea
            spellCheck={false}
            style={{ ...MONO, flex: 1, background: 'transparent', border: 'none', outline: 'none', color: C.text, fontSize: 13, lineHeight: '24px', padding: '14px 16px', minHeight: 220, resize: 'vertical', caretColor: phase.color }}
            placeholder={'# Écrivez votre code Python ici\n\n'}
            value={code}
            onChange={e => setCode(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Tab') {
                e.preventDefault();
                const s = e.currentTarget;
                const start = s.selectionStart;
                const end = s.selectionEnd;
                const next = code.substring(0, start) + '    ' + code.substring(end);
                setCode(next);
                requestAnimationFrame(() => { s.selectionStart = s.selectionEnd = start + 4; });
              }
            }}
          />
        </div>

        {/* Stdin — appears only when input() is detected */}
        {needsInput && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.35)' }}>
            <div style={{ padding: '6px 16px', fontSize: 11, color: C.muted, borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ color: C.gold }}>⌨️</span> Entrées du programme <span style={{ color: 'rgba(255,255,255,0.3)' }}>(une valeur par ligne, dans l'ordre des input())</span>
            </div>
            <textarea
              spellCheck={false}
              style={{ ...MONO, width: '100%', boxSizing: 'border-box', background: 'transparent', border: 'none', outline: 'none', color: C.gold, fontSize: 13, lineHeight: '22px', padding: '10px 16px', minHeight: 70, resize: 'vertical' }}
              placeholder={'42\nBonjour\n...'}
              value={stdin}
              onChange={e => setStdin(e.target.value)}
            />
          </div>
        )}

        {/* Output panel */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.55)' }}>
          <div style={{ padding: '6px 16px', fontSize: 11, color: hasError ? C.red : C.green, borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>{hasError ? '❌' : '▶'}</span>
            <span>{loading ? 'Exécution en cours...' : hasError ? 'Erreur' : output !== null ? 'Sortie du programme' : 'Résultat'}</span>
          </div>
          <pre style={{ ...MONO, margin: 0, padding: '12px 16px', fontSize: 13, lineHeight: 1.7, color: loading ? C.muted : hasError ? '#f87171' : output !== null ? '#86efac' : 'rgba(255,255,255,0.2)', minHeight: 60, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {loading ? '...' : output ?? ''}
          </pre>
        </div>
      </div>

      {/* Post-run: encouragement + next button */}
      {output !== null && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {hasError && (
            <div style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.25)', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 700, color: '#3b82f6', fontSize: 13, marginBottom: showGuidBtn ? 4 : 0 }}>💙 {encouragement}</div>
                {showGuidBtn && <div style={{ fontSize: 12, color: C.muted }}>Python Quest explique les SyntaxError, TypeError, IndentationError et plus encore.</div>}
              </div>
              {showGuidBtn && (
                <button onClick={() => setShowGuide(true)} style={{ ...sBtnSm('rgba(59,130,246,0.2)'), color: '#3b82f6', border: '1px solid rgba(59,130,246,0.4)', flexShrink: 0 }}>🐍 Voir le cours</button>
              )}
            </div>
          )}
          {exIdx < exercises.length - 1 && (
            <button onClick={nextEx} style={{ ...sBtn(`linear-gradient(135deg,${C.green},#16a34a)`) }}>
              Exercice suivant →
            </button>
          )}
        </div>
      )}

      {showGuide && <GuideModal src="/python_quest.html" title="🐍 Python Quest — Cours de révision" onClose={() => setShowGuide(false)} />}
    </div>
  );
}
