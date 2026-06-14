import { sCard } from '../../styles/theme';
import { C } from '../../styles/theme';

interface Props { icon: string; value: string | number; label: string; color: string; }

export default function StatCard({ icon, value, label, color }: Props) {
  return (
    <div style={{ ...sCard(color + '40'), textAlign: 'center', padding: 16, flex: 1 }}>
      <div style={{ fontSize: 28 }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color, marginTop: 4 }}>{value}</div>
      <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{label}</div>
    </div>
  );
}
