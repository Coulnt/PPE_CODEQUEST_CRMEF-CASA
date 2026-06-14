import type { AppDB, Phase, StudentProgress } from '../../types';
import { C } from '../../styles/theme';
import { PhaseCard } from '../shared';

interface Props {
  db: AppDB;
  progress: StudentProgress;
  onSelectPhase: (phase: Phase) => void;
}

export default function PhaseMap({ db, progress, onSelectPhase }: Props) {
  const phases    = Object.values(db.phases).sort((a, b) => a.id - b.id);
  const phaseProg = progress.phases ?? {};

  function isLocked(phase: Phase): boolean {
    if (phase.id === 1) return false;
    return !phaseProg[String(phase.id - 1)]?.completed;
  }

  return (
    <div style={{ padding: 24, maxWidth: 700, margin: '0 auto' }}>
      <h1 style={{ color: C.primary, fontSize: 24, fontWeight: 900, marginBottom: 8 }}>🗺️ Carte des Phases</h1>
      <p style={{ color: C.muted, marginBottom: 24 }}>Terminez chaque phase pour débloquer la suivante.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {phases.map(phase => (
          <PhaseCard
            key={phase.id}
            phase={phase}
            progress={phaseProg[String(phase.id)]}
            onClick={() => onSelectPhase(phase)}
            locked={isLocked(phase)}
          />
        ))}
      </div>
    </div>
  );
}
