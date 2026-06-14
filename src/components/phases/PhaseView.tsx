import type { Phase, StudentProgress, AppDB } from '../../types';
import QCMPhase       from './QCMPhase';
import AlgorithmPhase from './AlgorithmPhase';
import CodingPhase    from './CodingPhase';
import ProjectPhase   from './ProjectPhase';

interface Props {
  phase: Phase;
  db: AppDB;
  username: string;
  progress: StudentProgress;
  updateProgress: (p: StudentProgress) => void;
  onBack: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function PhaseView({ phase, db, username, progress, updateProgress, onBack, showToast }: Props) {
  const shared = { phase, progress, updateProgress, onBack, showToast };
  switch (phase.type) {
    case 'qcm':       return <QCMPhase       {...shared} />;
    case 'algorithm': return <AlgorithmPhase {...shared} />;
    case 'coding':    return <CodingPhase    {...shared} />;
    case 'project':   return <ProjectPhase   {...shared} db={db} username={username} />;
    default:          return null;
  }
}
