import { useState } from 'react';
import type { Phase, StudentProgress, AlgorithmExercise, ErrorRecord } from '../../types';
import { C, sCard, sTextarea, sBtn, sBtnSm } from '../../styles/theme';
import { GuideModal } from '../shared';
import { mergeErrors } from '../../utils/analytics';

interface Props {
  phase: Phase;
  progress: StudentProgress;
  updateProgress: (p: StudentProgress) => void;
  onBack: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

interface LocalFeedback {
  correct: boolean;
  score: number;
  feedback: string;
  missing: string[];
}

const ENCOURAGEMENTS = [
  "Ne te décourage pas, l'algorithmique s'apprend avec de la pratique ! 💪",
  "Chaque erreur est une leçon. Relis bien l'énoncé et réessaie 🌟",
  "Tu peux y arriver ! Consulte le cours pour revoir les structures de base 🚀",
];

const PHASES_WITH_GUIDE = [1, 2, 3];

export default function AlgorithmPhase({ phase, progress, updateProgress, onBack, showToast }: Props) {
  const exercises   = (phase.exercises ?? []) as AlgorithmExercise[];
  const [exIdx,     setExIdx]    = useState(0);
  const [code,      setCode]     = useState('');
  const [feedback,  setFeedback] = useState<LocalFeedback | null>(null);
  const [showHint,  setShowHint] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [failCount, setFailCount] = useState(0);

  const ex          = exercises[exIdx];
  const showGuidBtn = PHASES_WITH_GUIDE.includes(phase.id);

  function checkAnswer() {
    if (!code.trim()) { showToast("Écrivez votre algorithme d'abord", 'error'); return; }

    const keywords  = ex.keywords ?? [];
    const lowerCode = code.toLowerCase();
    const found     = keywords.filter(k => lowerCode.includes(k.toLowerCase()));
    const missing   = keywords.filter(k => !lowerCode.includes(k.toLowerCase()));
    const score     = keywords.length > 0 ? Math.round((found.length / keywords.length) * 100) : 70;
    const correct   = found.length >= 4;

    const existing = progress.phases?.[String(phase.id)];
    const newErrors: ErrorRecord[] = missing.map(k => ({
      type: 'algo_keyword', detail: k, count: 1, lastSeen: new Date().toISOString(),
    }));
    const mergedErrors = mergeErrors((existing?.errors ?? []) as ErrorRecord[], newErrors);

    if (correct) {
      const xp = Math.round(score / 2) + 20;
      updateProgress({
        ...progress,
        xp: (progress.xp ?? 0) + xp,
        phases: {
          ...(progress.phases ?? {}),
          [String(phase.id)]: {
            completed: true,
            score,
            attempts: (existing?.attempts ?? 0) + 1,
            firstAttemptAt: existing?.firstAttemptAt ?? new Date().toISOString(),
            completedAt: new Date().toISOString(),
            errors: mergedErrors,
          },
        },
      });
    } else {
      setFailCount(c => c + 1);
      updateProgress({
        ...progress,
        phases: {
          ...(progress.phases ?? {}),
          [String(phase.id)]: {
            completed: false,
            score: existing?.score ?? 0,
            attempts: (existing?.attempts ?? 0) + 1,
            firstAttemptAt: existing?.firstAttemptAt ?? new Date().toISOString(),
            errors: mergedErrors,
          },
        },
      });
    }

    setFeedback({
      correct,
      score,
      feedback: correct
        ? "Vous avez utilisé les mots-clés ! Comparez avec la réponse correcte pour identifier s'il y a des lacunes."
        : `Il vous manque des mots-clés essentiels (${found.length}/4 minimum trouvés). Intégrez-les dans votre algorithme.`,
      missing,
    });
  }

  const encouragement = ENCOURAGEMENTS[failCount % ENCOURAGEMENTS.length];

  return (
    <div style={{ padding: 24, maxWidth: 700, margin: '0 auto' }}>

      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <button onClick={onBack} style={{ ...sBtnSm('rgba(255,255,255,0.08)'), color: C.muted }}>← Retour</button>
        {showGuidBtn && (
          <button onClick={() => setShowGuide(true)}
            style={{ ...sBtnSm('rgba(168,85,247,0.15)'), color: '#a855f7', border: '1px solid rgba(168,85,247,0.35)' }}>
            ⚡ Cours de révision
          </button>
        )}
      </div>

      <h2 style={{ color: phase.color, fontWeight: 800, marginBottom: 20 }}>
        {phase.icon} {phase.name} — Exercice {exIdx + 1}/{exercises.length}
      </h2>

      <div style={{ ...sCard(phase.color + '30'), marginBottom: 20 }}>
        <p style={{ fontSize: 15, fontWeight: 600, color: C.text, lineHeight: 1.7, whiteSpace: 'pre-line', marginBottom: 16 }}>{ex?.question}</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setShowHint(!showHint)} style={{ ...sBtnSm(`${C.gold}20`), color: C.gold, border: `1px solid ${C.gold}40` }}>💡 Indice</button>
        </div>
        {showHint && <div style={{ marginTop: 12, background: `${C.gold}15`, border: `1px solid ${C.gold}30`, borderRadius: 8, padding: 12, fontSize: 13, color: C.gold }}>{ex?.hint}</div>}
      </div>

      <div style={sCard()}>
        <label style={{ fontSize: 13, color: C.muted, display: 'block', marginBottom: 8 }}>✏️ Votre algorithme :</label>
        <textarea
          style={{ ...sTextarea(), minHeight: 200 }}
          placeholder={`ALGORITHME MonAlgorithme(parametres)\nVARIABLES\n  ...\nDEBUT\n  ...\nFIN`}
          value={code}
          onChange={e => setCode(e.target.value)}
        />
        <button onClick={checkAnswer}
          style={{ ...sBtn(`linear-gradient(135deg,${phase.color}80,${phase.color})`), marginTop: 14, width: '100%' }}>
          ✅ Valider
        </button>
      </div>

      {feedback && (
        <div style={{ ...sCard(feedback.correct ? `${C.green}40` : `${C.red}30`), marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontWeight: 800, fontSize: 16, color: feedback.correct ? C.green : C.orange }}>
              {feedback.correct ? '✅ Bravo !' : '⚠️ Mots-clés manquants'}
            </span>
            <div style={{ ...sCard(), padding: '6px 16px', fontSize: 20, fontWeight: 800, color: feedback.correct ? C.green : C.orange }}>
              {feedback.score}/100
            </div>
          </div>

          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.6, marginBottom: 12 }}>{feedback.feedback}</p>

          {feedback.missing.length > 0 && (
            <ul style={{ padding: '0 0 0 16px', margin: '0 0 12px 0' }}>
              {feedback.missing.map((k, i) => (
                <li key={i} style={{ color: C.red, fontSize: 13, marginBottom: 4 }}>Mot-clé manquant : « {k} »</li>
              ))}
            </ul>
          )}

          {/* Correct answer — always shown after validation */}
          {ex.correctAnswer && (
            <div style={{ marginBottom: 12, background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.green}40`, borderRadius: 10, padding: 14 }}>
              <div style={{ fontSize: 12, color: C.green, fontWeight: 700, marginBottom: 8 }}>📋 Réponse correcte :</div>
              <pre style={{ margin: 0, fontSize: 13, color: C.text, whiteSpace: 'pre-wrap', fontFamily: 'monospace', lineHeight: 1.6 }}>{ex.correctAnswer}</pre>
            </div>
          )}

          {/* Encouragement on failure */}
          {!feedback.correct && (
            <div style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.25)', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
              <div>
                <div style={{ fontWeight: 700, color: '#a855f7', fontSize: 13, marginBottom: showGuidBtn ? 4 : 0 }}>
                  💜 {encouragement}
                </div>
                {showGuidBtn && (
                  <div style={{ fontSize: 12, color: C.muted }}>
                    Le cours Algo Quest explique les variables, opérations et conditions — parfait pour réviser !
                  </div>
                )}
              </div>
              {showGuidBtn && (
                <button onClick={() => setShowGuide(true)}
                  style={{ ...sBtnSm('rgba(168,85,247,0.2)'), color: '#a855f7', border: '1px solid rgba(168,85,247,0.4)', flexShrink: 0 }}>
                  ⚡ Voir le cours
                </button>
              )}
            </div>
          )}

          {exIdx < exercises.length - 1 && (
            <button onClick={() => { setExIdx(i => i + 1); setCode(''); setFeedback(null); setShowHint(false); }}
              style={{ ...sBtn(`linear-gradient(135deg,${C.green},#16a34a)`), marginTop: 4 }}>
              Exercice suivant →
            </button>
          )}
        </div>
      )}

      {showGuide && <GuideModal src="/algo_quest.html" title="⚡ Algo Quest — Cours de révision" onClose={() => setShowGuide(false)} />}
    </div>
  );
}
