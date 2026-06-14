import type { Phase, PhaseProgress } from '../../types';
import { C, sCard } from '../../styles/theme';

interface Props {
  phase: Phase;
  progress?: PhaseProgress;
  onClick: () => void;
  locked: boolean;
}

export default function PhaseCard({ phase, progress, onClick, locked }: Props) {
  const done  = progress?.completed;
  const score = progress?.score ?? 0;

  return (
    <div
      onClick={!locked ? onClick : undefined}
      style={{
        ...sCard(phase.color + (locked ? '20' : '40')),
        cursor:    locked ? 'not-allowed' : 'pointer',
        opacity:   locked ? 0.5 : 1,
        transition: 'all 0.2s',
        userSelect: 'none',
        position:  'relative',
        overflow:  'hidden',
      }}
      onMouseEnter={e => { if (!locked) (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'; }}
    >
      {done   && <div style={{ position: 'absolute', top: 10, right: 10, background: C.green,  borderRadius: '50%', width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>✅</div>}
      {locked && <div style={{ position: 'absolute', top: 10, right: 10, fontSize: 16 }}>🔒</div>}

      <div style={{ fontSize: 36, marginBottom: 10 }}>{phase.icon}</div>
      <div style={{ fontWeight: 700, fontSize: 14, color: phase.color }}>{phase.name}</div>

      {done && (
        <div style={{ marginTop: 8 }}>
          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 6, height: 6, overflow: 'hidden' }}>
            <div style={{ width: `${score}%`, height: '100%', background: phase.color, borderRadius: 6 }} />
          </div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>{score}% réussite</div>
        </div>
      )}
      {!done && !locked && <div style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>Cliquer pour commencer</div>}
    </div>
  );
}
