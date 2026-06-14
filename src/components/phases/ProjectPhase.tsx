import { useState } from 'react';
import type { Phase, Project, StudentProgress, AppDB } from '../../types';
import { C, sCard, sTextarea, sBtn, sBtnSm } from '../../styles/theme';

interface Props {
  phase: Phase;
  username: string;
  db: AppDB;
  progress: StudentProgress;
  updateProgress: (p: StudentProgress) => void;
  onBack: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function ProjectPhase({ phase, username, db, progress, updateProgress, onBack, showToast }: Props) {
  const [selProject, setSelProject] = useState<Project | null>(null);
  const [selStep,    setSelStep]    = useState(0);
  const [code,       setCode]       = useState('');
  const [submitted,  setSubmitted]  = useState(false);

  const projects = phase.projects ?? [];

  function submitProject() {
    if (!code.trim()) { showToast('Écrivez votre code avant de soumettre', 'error'); return; }
    const projKey = selProject!.id;
    const xp = 60;
    updateProgress({
      ...progress,
      xp: (progress.xp ?? 0) + xp,
      phases: {
        ...(progress.phases ?? {}),
        [String(phase.id)]: {
          completed: true, score: 90,
          [projKey]: { submission: code, submittedAt: new Date().toISOString() },
        },
      },
    });
    setSubmitted(true);
    showToast(`✅ Projet soumis ! +${xp} XP !`);
  }

  // ── Project detail ──────────────────────────────────────────────────────────
  if (selProject) {
    const steps = selProject.steps ?? [];
    const step  = steps[selStep];
    return (
      <div style={{ padding: 24, maxWidth: 700, margin: '0 auto' }}>
        <button onClick={() => setSelProject(null)} style={{ ...sBtnSm('rgba(255,255,255,0.08)'), color: C.muted, marginBottom: 16 }}>← Projets</button>

        <div style={{ ...sCard(C.orange + '30'), marginBottom: 20, padding: 20 }}>
          <h2 style={{ color: phase.color, fontWeight: 800 }}>{selProject.name}</h2>
          <div style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>Phase 7 — {steps.length} étapes guidées</div>
        </div>

        {/* Step indicators */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 24, flexWrap: 'wrap' }}>
          {steps.map((s, i) => (
            <button key={i} onClick={() => setSelStep(i)}
              style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: i < selStep ? C.green : i === selStep ? phase.color : 'rgba(255,255,255,0.1)', color: 'white', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
              {i + 1}
            </button>
          ))}
        </div>

        {step && (
          <div style={sCard()}>
            <div style={{ color: phase.color, fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Étape {step.step}/{steps.length}</div>
            <h3 style={{ color: C.text, fontWeight: 800, marginBottom: 12 }}>{step.title}</h3>
            <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>{step.description}</p>
            {step.code_example && (
              <pre style={{ background: 'rgba(0,0,0,0.5)', borderRadius: 8, padding: 14, color: C.green, fontSize: 12, overflow: 'auto', fontFamily: "'Courier New', monospace", marginBottom: 16 }}>
                {step.code_example}
              </pre>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              {selStep > 0 && <button onClick={() => setSelStep(i => i - 1)} style={{ ...sBtnSm('rgba(255,255,255,0.08)'), color: C.muted }}>← Précédent</button>}
              {selStep < steps.length - 1 && <button onClick={() => setSelStep(i => i + 1)} style={{ ...sBtn(phase.color + '60'), flex: 1 }}>Étape suivante →</button>}
              {selStep === steps.length - 1 && <span style={{ fontSize: 13, color: C.green }}>✅ Dernière étape — soumettez votre travail !</span>}
            </div>
          </div>
        )}

        {/* Submit */}
        <div style={{ ...sCard(), marginTop: 20 }}>
          <h3 style={{ color: C.text, fontWeight: 700, marginBottom: 12 }}>📤 Soumettez votre travail final</h3>
          <textarea style={{ ...sTextarea(), minHeight: 200 }} placeholder="# Collez ici votre code Python final complet..." value={code} onChange={e => setCode(e.target.value)} />
          {submitted ? (
            <div style={{ marginTop: 12, background: `${C.green}20`, borderRadius: 10, padding: 14, color: C.green, fontWeight: 700, textAlign: 'center' }}>
              ✅ Projet soumis avec succès ! Le professeur peut voir votre travail.
            </div>
          ) : (
            <button onClick={submitProject} style={{ ...sBtn(`linear-gradient(135deg,${C.green},#16a34a)`), marginTop: 12, width: '100%' }}>
              📤 Soumettre le projet au professeur
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── Project list ────────────────────────────────────────────────────────────
  return (
    <div style={{ padding: 24, maxWidth: 700, margin: '0 auto' }}>
      <button onClick={onBack} style={{ ...sBtnSm('rgba(255,255,255,0.08)'), color: C.muted, marginBottom: 16 }}>← Retour</button>
      <h2 style={{ color: phase.color, fontWeight: 800, marginBottom: 8 }}>{phase.icon} {phase.name}</h2>
      <p style={{ color: C.muted, marginBottom: 24 }}>Des projets guidés étape par étape pour construire des applications réelles.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {projects.map(p => (
          <div key={p.id} onClick={() => { setSelProject(p); setSelStep(0); setCode(''); setSubmitted(false); }}
            style={{ ...sCard(phase.color + '40'), cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'none'; }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>{p.name.split(' ')[0]}</div>
            <div style={{ fontWeight: 700, color: phase.color, marginBottom: 6 }}>{p.name}</div>
            <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.5 }}>{p.description}</div>
            <div style={{ marginTop: 12, fontSize: 12, color: C.text }}>{'⭐'.repeat(p.difficulty)} · {p.steps?.length} étapes</div>
          </div>
        ))}
      </div>
    </div>
  );
}
