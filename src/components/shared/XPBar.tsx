import { C } from '../../styles/theme';
import { getLevel, getLevelProgress } from '../../utils/gamification';

export default function XPBar({ xp }: { xp: number }) {
  const lv = getLevel(xp);
  const { pct, curr, total } = getLevelProgress(xp);

  return (
    <div style={{ marginBottom: 4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: C.muted, marginBottom: 6 }}>
        <span style={{ color: lv.color, fontWeight: 700 }}>{lv.icon} Niv.{lv.level} – {lv.name}</span>
        <span>{curr} / {total} XP</span>
      </div>
      <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 8, height: 10, overflow: 'hidden' }}>
        <div style={{
          width: `${pct}%`, height: '100%',
          background: `linear-gradient(90deg,${C.purple},${C.primary})`,
          borderRadius: 8, transition: 'width 0.8s ease',
          boxShadow: `0 0 10px ${C.primary}60`,
        }} />
      </div>
    </div>
  );
}
