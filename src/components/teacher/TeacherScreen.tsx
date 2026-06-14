import { useState } from 'react';
import type { AppDB, CurrentUser } from '../../types';
import { C, sBtnSm } from '../../styles/theme';
import { Stars } from '../shared';
import { useTheme } from '../../styles/ThemeContext';
import TeacherDashboard      from './TeacherDashboard';
import TeacherStudents       from './TeacherStudents';
import TeacherExercises      from './TeacherExercises';
import TeacherNotifications  from './TeacherNotifications';

type Tab = 'dashboard' | 'students' | 'exercises' | 'notifications';

interface Props {
  db: AppDB;
  updateDB: (db: AppDB) => void;
  currentUser: CurrentUser & { type: 'teacher' };
  onLogout: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const NAV_ITEMS: { id: Tab; icon: string; label: string }[] = [
  { id: 'dashboard',     icon: '📊', label: 'Tableau de bord' },
  { id: 'students',      icon: '👥', label: 'Étudiants'       },
  { id: 'exercises',     icon: '📝', label: 'Exercices'       },
  { id: 'notifications', icon: '🔔', label: 'Notifications'   },
];

export default function TeacherScreen({ db, updateDB, currentUser, onLogout, showToast }: Props) {
  const { isDark, toggleTheme } = useTheme();
  const [tab, setTab] = useState<Tab>('dashboard');

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', position: 'relative' }}>
      {isDark && <Stars />}

      {/* Sidebar */}
      <div style={{ width: 230, background: C.nav, borderRight: `1px solid ${C.navBorder}`, padding: '24px 16px', display: 'flex', flexDirection: 'column', position: 'fixed', height: '100vh', zIndex: 10 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 32 }}>👩‍🏫</div>
          <div style={{ fontWeight: 800, color: C.primary, fontSize: 14, marginTop: 6 }}>{currentUser.data.name}</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>Professeur</div>
        </div>

        {NAV_ITEMS.map(n => (
          <button key={n.id} onClick={() => setTab(n.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '12px 14px', borderRadius: 10, border: 'none',
              background: tab === n.id ? `linear-gradient(135deg,${C.purple}40,${C.primary}20)` : 'transparent',
              color:   tab === n.id ? C.primary : C.muted,
              cursor: 'pointer', marginBottom: 6,
              fontWeight: tab === n.id ? 700 : 400, fontSize: 14, textAlign: 'left',
              borderLeft: tab === n.id ? `3px solid ${C.primary}` : '3px solid transparent',
            }}>
            <span>{n.icon}</span>{n.label}
          </button>
        ))}

        <button onClick={toggleTheme}
          style={{ marginTop: 'auto', ...sBtnSm(C.glass), color: C.muted, width: '100%', border: `1px solid ${C.glassB}`, marginBottom: 8 }}>
          {isDark ? '☀️ Mode clair' : '🌙 Mode sombre'}
        </button>
        <button onClick={onLogout}
          style={{ ...sBtnSm('rgba(239,68,68,0.2)'), color: C.red, width: '100%', border: `1px solid rgba(239,68,68,0.3)` }}>
          🚪 Déconnexion
        </button>
      </div>

      {/* Main content */}
      <div style={{ marginLeft: 230, flex: 1, padding: 32, position: 'relative', zIndex: 1, overflowY: 'auto' }}>
        {tab === 'dashboard'     && <TeacherDashboard     db={db} />}
        {tab === 'students'      && <TeacherStudents      db={db} updateDB={updateDB} showToast={showToast} />}
        {tab === 'exercises'     && <TeacherExercises     db={db} updateDB={updateDB} showToast={showToast} />}
        {tab === 'notifications' && <TeacherNotifications db={db} updateDB={updateDB} showToast={showToast} />}
      </div>
    </div>
  );
}
