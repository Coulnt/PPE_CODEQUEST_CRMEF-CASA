import type { AppDB } from '../../types';
import { C, sCard } from '../../styles/theme';
import { Badge } from '../shared';

const WEEK_MS = 7 * 24 * 3_600_000;

export default function WallOfFame({ db }: { db: AppDB }) {
  const winners = (db.wallOfFame ?? []).filter(
    w => new Date(w.date).getTime() > Date.now() - WEEK_MS
  );

  return (
    <div style={{ padding: 24, maxWidth: 600, margin: '0 auto' }}>
      <h1 style={{ color: C.gold, fontSize: 26, fontWeight: 900, marginBottom: 8 }}>🌟 Mur de la Gloire</h1>
      <p style={{ color: C.muted, marginBottom: 24 }}>Les vainqueurs des duels des 7 derniers jours</p>

      {winners.length === 0 ? (
        <div style={{ ...sCard(C.gold + '20'), textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 64 }}>🏆</div>
          <div style={{ color: C.muted, marginTop: 16 }}>Aucun vainqueur cette semaine.</div>
          <div style={{ color: C.gold, fontWeight: 700, marginTop: 8 }}>Soyez le premier ! ⚔️</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {winners.map((w, i) => (
            <div key={i} style={{ ...sCard(C.gold + '30'), display: 'flex', alignItems: 'center', gap: 20, padding: '20px 24px' }}>
              <div style={{ fontSize: 40 }}>{['🥇', '🥈', '🥉'][i] ?? '🏅'}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, color: C.gold, fontSize: 18 }}>{w.name}</div>
                <div style={{ color: C.muted, fontSize: 12 }}>
                  Duel gagné le {new Date(w.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </div>
              </div>
              <Badge icon="⚔️" label="Champion" color={C.gold} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
