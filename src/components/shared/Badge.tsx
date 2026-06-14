interface Props { icon?: string; label: string; color: string; }

export default function Badge({ icon, label, color }: Props) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      background: `${color}18`, border: `1px solid ${color}40`,
      borderRadius: 20, padding: '4px 12px',
      fontSize: 12, color, fontWeight: 600,
    }}>
      {icon && <span>{icon}</span>}
      <span>{label}</span>
    </div>
  );
}
