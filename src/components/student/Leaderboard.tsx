import type { AppDB } from '../../types';
import { C, sCard } from '../../styles/theme';
import { getLevel } from '../../utils/gamification';
import { Badge } from '../shared';

interface Props { db: AppDB; username: string; }

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard({ db, username }: Props) {
  const { students, progress } = db;
  const ranked = [...students].sort((a, b) =>
    ((progress[b.username]?.xp) ?? 0) - ((progress[a.username]?.xp) ?? 0)
  );

  return (
    <div style={{ padding: 24, maxWidth: 600, margin: '0 auto' }}>
      <h1 style={{ color: C.gold, fontSize: 26, fontWeight: 900, marginBottom: 24 }}>🏆 Classement Général</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {ranked.map((s, i) => {
          const p    = progress[s.username] ?? {};
          const lv   = getLevel(p.xp ?? 0);
          const isMe = s.username === username;
          return (
            <div key={s.username} style={{ ...sCard(isMe ? `${C.primary}40` : undefined), display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px', border: isMe ? `1px solid ${C.primary}` : undefined }}>
              <div style={{ width: 40, textAlign: 'center', fontSize: i < 3 ? 28 : 18, fontWeight: 800, color: i < 3 ? C.gold : C.muted }}>
                {i < 3 ? MEDALS[i] : `#${i + 1}`}
              </div>
              <div style={{ width: 42, height: 42, borderRadius: '50%', background: `linear-gradient(135deg,${C.purple},${C.primary})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                {lv.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: isMe ? C.primary : C.text, fontSize: 15 }}>
                  {s.name} {isMe && <span style={{ fontSize: 11, color: C.primary }}>(vous)</span>}
                </div>
                <div style={{ fontSize: 12, color: C.muted }}>
                  Niv.{lv.level} {lv.name} · {Object.keys(p.phases ?? {}).filter(k => p.phases[k].completed).length}/7 phases
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                <Badge icon="⚡" label={`${p.xp ?? 0} XP`}   color={C.primary} />
                <Badge icon="🔥" label={`${p.streak ?? 0}j`} color={C.orange} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
