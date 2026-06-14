import { useState, useEffect, useRef } from 'react';
import type { AppDB, CurrentUser, Phase, StudentProgress, Trophy } from '../../types';
import { C, sCard, sBtnSm } from '../../styles/theme';
import { useTheme } from '../../styles/ThemeContext';
import { TROPHIES_DEF } from '../../data/levels';
import { checkNewTrophies } from '../../utils/gamification';
import { Stars, Badge } from '../shared';
import StudentHome          from './StudentHome';
import PhaseMap             from './PhaseMap';
import Leaderboard          from './Leaderboard';
import BattleMode           from './BattleMode';
import WallOfFame           from './WallOfFame';
import StudentNotifications from './StudentNotifications';
import PhaseView            from '../phases/PhaseView';

type Tab = 'home' | 'phases' | 'leaderboard' | 'battle' | 'wall' | 'notifications';

interface Props {
  db: AppDB;
  updateDB: (db: AppDB) => void;
  currentUser: CurrentUser & { type: 'student' };
  onLogout: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function StudentScreen({ db, updateDB, currentUser, onLogout, showToast }: Props) {
  const { isDark, toggleTheme } = useTheme();
  const [tab,          setTab]         = useState<Tab>('home');
  const [activePhase,  setActivePhase] = useState<Phase | null>(null);
  const [trophyAlert,  setTrophyAlert] = useState<Trophy | null>(null);

  const username = currentUser.data.username;
  const progress: StudentProgress = db.progress[username] ?? { xp: 0, streak: 0, lastLogin: null, trophies: [], phases: {} };

  const dbRef = useRef(db);
  useEffect(() => { dbRef.current = db; }, [db]);

  function updateProgress(newProg: StudentProgress) {
    const currentDB = dbRef.current;
    const newDB = { ...currentDB, progress: { ...currentDB.progress, [username]: newProg } };
    updateDB(newDB);
    const newTrophies = checkNewTrophies(newProg);
    if (newTrophies.length > 0) {
      const updated = { ...newProg, trophies: [...(newProg.trophies ?? []), ...newTrophies] };
      updateDB({ ...newDB, progress: { ...newDB.progress, [username]: updated } });

      const trophy = TROPHIES_DEF.find(t => t.id === newTrophies[0]);
      if (trophy) setTrophyAlert(trophy);
    }
  }

  // Streak + daily reminder
  useEffect(() => {
    const last      = progress.lastLogin ? new Date(progress.lastLogin) : null;
    const hoursDiff = last ? (Date.now() - last.getTime()) / 3_600_000 : 999;
    let newStreak   = progress.streak ?? 0;
    if      (hoursDiff > 47)              newStreak = 1;
    else if (hoursDiff > 23)              newStreak = (progress.streak ?? 0) + 1;
    if (!last || hoursDiff > 20) {
      updateProgress({ ...progress, lastLogin: new Date().toISOString(), streak: newStreak });
    }
    if (hoursDiff > 24) showToast('🔥 Content de te revoir ! Continue ta série !', 'info');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const notifCount = ((db.notifications ?? {})[username] ?? []).filter(n => !n.read).length;

  const NAV_ITEMS: { id: Tab; icon: string; label: string }[] = [
    { id: 'home',          icon: '🏠',  label: 'Accueil'         },
    { id: 'phases',        icon: '🗺️',  label: 'Phases'          },
    { id: 'leaderboard',   icon: '🏆',  label: 'Classement'      },
    { id: 'battle',        icon: '⚔️',  label: 'Duel'            },
    { id: 'wall',          icon: '🌟',  label: 'Gloire'          },
    { id: 'notifications', icon: '🔔',  label: notifCount > 0 ? `🔔(${notifCount})` : '🔔' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {isDark && <Stars />}

      {/* Trophy modal */}
      {trophyAlert && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 999, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setTrophyAlert(null)}>
          <div style={{ ...sCard(C.gold + '60'), textAlign: 'center', padding: 40, maxWidth: 320, animation: 'trophyIn 0.5s ease' }}>
            <div style={{ fontSize: 80, marginBottom: 16, animation: 'pulse 1s ease infinite' }}>{trophyAlert.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: C.gold, marginBottom: 8 }}>Nouveau Trophée !</div>
            <div style={{ fontSize: 18, color: C.text, fontWeight: 700 }}>{trophyAlert.name}</div>
            <div style={{ fontSize: 14, color: C.muted, marginTop: 6 }}>{trophyAlert.desc}</div>
            <button style={{ ...{ background: `linear-gradient(135deg,${C.gold},${C.orange})`, color: 'white', border: 'none', padding: '11px 22px', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 14 }, marginTop: 20 }} onClick={() => setTrophyAlert(null)}>🎉 Super !</button>
          </div>
        </div>
      )}

      {/* Top bar */}
      <div style={{ background: C.nav, borderBottom: `1px solid ${C.navBorder}`, padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ fontWeight: 900, fontSize: 18, background: `linear-gradient(90deg,${C.primary},${C.purple})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>⚡ CODEQUEST</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Badge icon="⚡" label={`${progress.xp} XP`}   color={C.primary} />
          <Badge icon="🔥" label={`${progress.streak}j`} color={C.orange} />
          <span style={{ color: C.text, fontSize: 14, fontWeight: 600 }}>{currentUser.data.name}</span>
          <button onClick={toggleTheme} style={{ ...sBtnSm(C.glass), color: C.muted, border: `1px solid ${C.glassB}` }}>{isDark ? '☀️' : '🌙'}</button>
          <button onClick={onLogout}   style={{ ...sBtnSm('rgba(239,68,68,0.2)'), color: C.red, border: `1px solid ${C.red}40` }}>✕</button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, position: 'relative', zIndex: 1, overflowY: 'auto' }}>
        {activePhase && tab === 'phases' ? (
          <PhaseView
            phase={activePhase}
            db={db}
            username={username}
            progress={progress}
            updateProgress={updateProgress}
            onBack={() => setActivePhase(null)}
            showToast={showToast}
          />
        ) : (
          <>
            {tab === 'home'          && <StudentHome          progress={progress} db={db} username={username} />}
            {tab === 'phases'        && <PhaseMap             db={db} progress={progress} onSelectPhase={setActivePhase} />}
            {tab === 'leaderboard'   && <Leaderboard          db={db} username={username} />}
            {tab === 'battle'        && <BattleMode           db={db} updateDB={updateDB} username={username} currentUser={currentUser} showToast={showToast} />}
            {tab === 'wall'          && <WallOfFame           db={db} />}
            {tab === 'notifications' && <StudentNotifications db={db} updateDB={updateDB} username={username} />}
          </>
        )}
      </div>

      {/* Bottom nav */}
      <div style={{ background: C.nav, borderTop: `1px solid ${C.navBorder}`, display: 'flex', position: 'sticky', bottom: 0, zIndex: 100 }}>
        {NAV_ITEMS.map(n => (
          <button key={n.id} onClick={() => { setTab(n.id); if (n.id !== 'phases') setActivePhase(null); }}
            style={{ flex: 1, padding: '10px 4px 8px', border: 'none', background: tab === n.id ? 'rgba(168,85,247,0.2)' : 'transparent', cursor: 'pointer', transition: 'all 0.2s', borderTop: tab === n.id ? `2px solid ${C.purple}` : '2px solid transparent' }}>
            <div style={{ fontSize: 18 }}>{n.icon}</div>
            <div style={{ fontSize: 9, color: tab === n.id ? C.purple : C.muted, marginTop: 2, fontWeight: tab === n.id ? 700 : 400 }}>{n.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
