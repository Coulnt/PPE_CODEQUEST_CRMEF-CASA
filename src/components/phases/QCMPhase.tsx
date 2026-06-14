import { useState } from 'react';
import type { Phase, StudentProgress, QCMExercise, ErrorRecord } from '../../types';
import { C, sCard, sBtn, sBtnSm } from '../../styles/theme';
import { Badge, GuideModal } from '../shared';
import { mergeErrors } from '../../utils/analytics';

interface Props {
  phase: Phase;
  progress: StudentProgress;
  updateProgress: (p: StudentProgress) => void;
  onBack: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const ENCOURAGEMENTS = [
  "Pas de panique, les erreurs font partie de l'apprentissage ! 💪",
  "Continue, tu vas y arriver ! Chaque essai te rapproche de la réussite 🚀",
  "C'est en se trompant qu'on apprend le mieux ! Ne baisse pas les bras 🌟",
];

const PHASES_WITH_GUIDE = [1, 2, 3, 4];

function guideFor(phaseId: number) {
  return phaseId <= 3
    ? { src: '/algo_quest.html',   title: '⚡ Algo Quest — Cours de révision' }
    : { src: '/python_quest.html', title: '🐍 Python Quest — Cours de révision' };
}

export default function QCMPhase({ phase, progress, updateProgress, onBack }: Props) {
  const exercises  = (phase.exercises ?? []) as QCMExercise[];
  const [qIdx,     setQIdx]     = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score,    setScore]    = useState(0);
  const [done,     setDone]     = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [showGuide, setShowGuide] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [wrongQuestions, setWrongQuestions] = useState<string[]>([]);

  const q           = exercises[qIdx];
  const showGuidBtn = PHASES_WITH_GUIDE.includes(phase.id);
  const guide       = guideFor(phase.id);

  function answer(idx: number) {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === q.correct) {
      setScore(s => s + 1);
    } else {
      setWrongCount(c => c + 1);
      setWrongQuestions(wq => [...wq, q.question.slice(0, 80)]);
    }
  }

  function next() {
    if (qIdx < exercises.length - 1) {
      setQIdx(i => i + 1); setSelected(null); setAnswered(false);
    } else {
      const isLastWrong = selected !== null && selected !== q.correct;
      const finalScore = Math.round(((score + (selected === q.correct ? 1 : 0)) / exercises.length) * 100);
      const xp = Math.round((finalScore / 100) * 50 + 10);

      const allWrong = isLastWrong ? [...wrongQuestions, q.question.slice(0, 80)] : wrongQuestions;
      const errorMap: Record<string, number> = {};
      allWrong.forEach(qText => { errorMap[qText] = (errorMap[qText] ?? 0) + 1; });
      const newErrors: ErrorRecord[] = Object.entries(errorMap).map(([detail, count]) => ({
        type: 'qcm_wrong', detail, count, lastSeen: new Date().toISOString(),
      }));

      const existing = progress.phases?.[String(phase.id)];
      updateProgress({
        ...progress,
        xp: (progress.xp ?? 0) + xp,
        phases: {
          ...(progress.phases ?? {}),
          [String(phase.id)]: {
            completed: true,
            score: finalScore,
            attempts: (existing?.attempts ?? 0) + 1,
            firstAttemptAt: existing?.firstAttemptAt ?? new Date().toISOString(),
            completedAt: new Date().toISOString(),
            errors: mergeErrors((existing?.errors ?? []) as ErrorRecord[], newErrors),
          },
        },
      });
      setXpEarned(xp); setDone(true);
    }
  }

  if (done) {
    const finalScore = Math.round((score / exercises.length) * 100);
    return (
      <div style={{ padding: 24, maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ ...sCard(finalScore >= 70 ? `${C.green}50` : `${C.orange}50`), padding: 40 }}>
          <div style={{ fontSize: 80 }}>{finalScore >= 70 ? '🎉' : '💪'}</div>
          <div style={{ fontSize: 26, fontWeight: 900, color: finalScore >= 70 ? C.green : C.orange, marginTop: 12 }}>
            {finalScore >= 70 ? 'Excellent !' : 'Pas mal !'}
          </div>
          <div style={{ fontSize: 20, color: C.text, margin: '12px 0' }}>{score}/{exercises.length} bonnes réponses</div>
          <Badge icon="⚡" label={`+${xpEarned} XP gagnés !`} color={C.primary} />
          {finalScore < 70 && showGuidBtn && (
            <div style={{ marginTop: 20, background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.3)', borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 14, color: C.text, marginBottom: 10 }}>
                📚 Révise les bases pour progresser !
              </div>
              <button onClick={() => setShowGuide(true)} style={{ ...sBtn(`linear-gradient(135deg,#a855f7,#7c3aed)`), width: '100%' }}>
                {phase.id <= 3 ? '⚡ Consulter Algo Quest' : '🐍 Consulter Python Quest'}
              </button>
            </div>
          )}
          <button onClick={onBack} style={{ ...sBtn(`linear-gradient(135deg,${C.purple},${C.primary})`), marginTop: 16, width: '100%' }}>← Retour aux phases</button>
        </div>
        {showGuide && <GuideModal src={guide.src} title={guide.title} onClose={() => setShowGuide(false)} />}
      </div>
    );
  }

  const isWrong = answered && selected !== null && selected !== q.correct;
  const encouragement = ENCOURAGEMENTS[wrongCount % ENCOURAGEMENTS.length];

  return (
    <div style={{ padding: 24, maxWidth: 600, margin: '0 auto' }}>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <button onClick={onBack} style={{ ...sBtnSm('rgba(255,255,255,0.08)'), color: C.muted }}>← Retour</button>
        {showGuidBtn && (
          <button onClick={() => setShowGuide(true)}
            style={{ ...sBtnSm('rgba(168,85,247,0.15)'), color: '#a855f7', border: '1px solid rgba(168,85,247,0.35)' }}>
            {phase.id <= 3 ? '⚡ Algo Quest' : '🐍 Python Quest'}
          </button>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ color: phase.color, fontWeight: 800 }}>{phase.icon} {phase.name}</h2>
        <div style={{ fontSize: 13, color: C.muted }}>Question {qIdx + 1}/{exercises.length}</div>
      </div>

      {/* Progress bar */}
      <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 6, height: 6, marginBottom: 24, overflow: 'hidden' }}>
        <div style={{ width: `${(qIdx / exercises.length) * 100}%`, height: '100%', background: phase.color, borderRadius: 6, transition: 'width 0.4s' }} />
      </div>

      <div style={sCard(phase.color + '30')}>
        <p style={{ fontSize: 16, fontWeight: 600, color: C.text, lineHeight: 1.6, marginBottom: 24, whiteSpace: 'pre-line' }}>{q?.question}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(q?.options ?? []).map((opt, i) => {
            let bg     = 'rgba(255,255,255,0.06)';
            let border = 'rgba(255,255,255,0.1)';
            let color  = C.text;
            if (answered) {
              if (i === q.correct)             { bg = `${C.green}25`; border = C.green; color = C.green; }
              else if (i === selected)         { bg = `${C.red}20`;   border = C.red;   color = C.red; }
            } else if (selected === i) { bg = `${phase.color}20`; border = phase.color; color = phase.color; }
            return (
              <button key={i} onClick={() => answer(i)} disabled={answered}
                style={{ background: bg, border: `1px solid ${border}`, borderRadius: 10, padding: '12px 16px', textAlign: 'left', cursor: answered ? 'default' : 'pointer', color, fontWeight: 600, fontSize: 14, transition: 'all 0.2s' }}>
                <span style={{ marginRight: 10, opacity: 0.6 }}>{['A', 'B', 'C', 'D'][i]}.</span>{opt}
                {answered && i === q.correct && <span style={{ float: 'right' }}>✅</span>}
                {answered && i === selected && selected !== q.correct && <span style={{ float: 'right' }}>❌</span>}
              </button>
            );
          })}
        </div>

        {/* Encouragement on wrong answer */}
        {isWrong && (
          <div style={{ marginTop: 16, background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.25)', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontWeight: 700, color: '#a855f7', fontSize: 13, marginBottom: 4 }}>💜 {encouragement}</div>
              {showGuidBtn && (
                <div style={{ fontSize: 12, color: C.muted }}>Consulte le cours pour revoir les notions de base.</div>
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

        {answered && q?.explanation && (
          <div style={{ marginTop: 14, background: `rgba(0,212,255,0.08)`, border: `1px solid ${C.primary}30`, borderRadius: 10, padding: 16 }}>
            <div style={{ fontWeight: 700, color: C.primary, marginBottom: 6 }}>💡 Explication</div>
            <div style={{ color: C.text, fontSize: 14, lineHeight: 1.6 }}>{q.explanation}</div>
          </div>
        )}

        {answered && (
          <button onClick={next} style={{ ...sBtn(`linear-gradient(135deg,${C.purple},${C.primary})`), marginTop: 16, width: '100%' }}>
            {qIdx < exercises.length - 1 ? 'Question suivante →' : 'Voir les résultats 🎯'}
          </button>
        )}
      </div>

      {showGuide && <GuideModal src={guide.src} title={guide.title} onClose={() => setShowGuide(false)} />}
    </div>
  );
}
