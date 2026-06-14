import type { AppDB, StudentProgress } from '../../types';
import { C, sCard } from '../../styles/theme';
import { TROPHIES_DEF } from '../../data/levels';
import { getLevel, getLevelProgress } from '../../utils/gamification';
import { XPBar, StatCard, Badge } from '../shared';

interface Props {
  progress: StudentProgress;
  db: AppDB;
  username: string;
}

export default function StudentHome({ progress, db, username }: Props) {
  const lv  = getLevel(progress.xp);
  const { } = getLevelProgress(progress.xp);

  const phasesCompleted = Object.keys(progress.phases ?? {}).filter(k => progress.phases[k].completed).length;

  const ranked = [...db.students].sort((a, b) =>
    ((db.progress[b.username]?.xp) ?? 0) - ((db.progress[a.username]?.xp) ?? 0)
  );
  const myRank = ranked.findIndex(s => s.username === username) + 1;

  return (
    <div style={{ padding: 24, maxWidth: 700, margin: '0 auto' }}>
      {/* Hero card */}
      <div style={{ ...sCard(`${lv.color}50`), textAlign: 'center', marginBottom: 24, padding: 32, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -30, right: -30, fontSize: 120, opacity: 0.06 }}>{lv.icon}</div>
        <div style={{ fontSize: 64, marginBottom: 12 }}>{lv.icon}</div>
        <div style={{ fontSize: 24, fontWeight: 900, color: lv.color }}>{lv.name}</div>
        <div style={{ color: C.muted, marginBottom: 20 }}>{progress.xp} XP total</div>
        <div style={{ maxWidth: 300, margin: '0 auto' }}><XPBar xp={progress.xp} /></div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
        <StatCard icon="⚡" value={progress.xp}           label="Points XP"          color={C.primary} />
        <StatCard icon="🔥" value={progress.streak}       label="Jours consécutifs"  color={C.orange}  />
        <StatCard icon="✅" value={`${phasesCompleted}/7`} label="Phases"             color={C.green}   />
        <StatCard icon="🏆" value={`#${myRank}`}           label="Classement"         color={C.gold}    />
      </div>

      {/* Trophies */}
      <div style={{ ...sCard(), marginBottom: 24 }}>
        <h3 style={{ color: C.text, fontWeight: 700, marginBottom: 16 }}>🏆 Trophées ({(progress.trophies ?? []).length}/{TROPHIES_DEF.length})</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {TROPHIES_DEF.map(t => {
            const has = (progress.trophies ?? []).includes(t.id);
            return (
              <div key={t.id} title={t.desc} style={{
                textAlign: 'center', padding: '10px 14px',
                background: has ? 'rgba(255,215,0,0.1)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${has ? C.gold : 'rgba(255,255,255,0.1)'}`,
                borderRadius: 12, opacity: has ? 1 : 0.4, transition: 'all 0.2s',
              }}>
                <div style={{ fontSize: 28 }}>{has ? t.icon : '🔒'}</div>
                <div style={{ fontSize: 10, color: has ? C.gold : C.muted, marginTop: 4, maxWidth: 70 }}>{t.name}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress overview */}
      <div style={sCard()}>
        <h3 style={{ color: C.text, fontWeight: 700, marginBottom: 16 }}>📈 Ma progression</h3>
        {Object.values(db.phases).map(p => {
          const ph   = (progress.phases ?? {})[String(p.id)];
          const done  = ph?.completed;
          const score = ph?.score ?? 0;
          return (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: 24 }}>{p.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: p.color, fontSize: 13 }}>{p.name}</div>
                <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 4, height: 5, marginTop: 4, overflow: 'hidden' }}>
                  <div style={{ width: done ? `${score}%` : '0%', height: '100%', background: p.color, borderRadius: 4, transition: 'width 0.8s' }} />
                </div>
              </div>
              {done
                ? <Badge icon="✅" label={`${score}%`} color={C.green} />
                : <span style={{ fontSize: 11, color: C.muted }}>Non commencé</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
