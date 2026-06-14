import type { AppDB } from '../../types';
import { C, sCard, sBtnSm } from '../../styles/theme';

interface Props {
  db: AppDB;
  updateDB: (db: AppDB) => void;
  username: string;
}

export default function StudentNotifications({ db, updateDB, username }: Props) {
  const notifs = (db.notifications ?? {})[username] ?? [];

  function markRead() {
    updateDB({
      ...db,
      notifications: {
        ...(db.notifications ?? {}),
        [username]: notifs.map(n => ({ ...n, read: true })),
      },
    });
  }

  return (
    <div style={{ padding: 24, maxWidth: 500, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ color: C.primary, fontSize: 24, fontWeight: 900 }}>🔔 Notifications</h1>
        {notifs.some(n => !n.read) && (
          <button onClick={markRead} style={{ ...sBtnSm('rgba(255,255,255,0.08)'), color: C.muted }}>Tout lire</button>
        )}
      </div>

      {notifs.length === 0
        ? <div style={{ textAlign: 'center', padding: 40, color: C.muted }}>Aucune notification</div>
        : notifs.map((n, i) => (
          <div key={i} style={{ ...sCard(n.read ? undefined : C.primary + '25'), marginBottom: 10, padding: '14px 18px', borderLeft: n.read ? '3px solid transparent' : `3px solid ${C.primary}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontWeight: n.read ? 400 : 700, color: n.read ? C.text : C.primary, fontSize: 14 }}>{n.msg}</span>
              {!n.read && <span style={{ width: 8, height: 8, borderRadius: '50%', background: C.primary, display: 'block', marginTop: 4 }} />}
            </div>
            <div style={{ fontSize: 11, color: C.muted }}>
              {new Date(n.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
    </div>
  );
}
