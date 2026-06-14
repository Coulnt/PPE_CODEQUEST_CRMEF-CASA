import type { ToastData } from '../../types';

const BG: Record<string, string> = {
  error:   '#ef4444',
  info:    '#3b82f6',
  success: '#22c55e',
};

export default function Toast({ msg, type }: ToastData) {
  const bg = BG[type] ?? BG.success;
  return (
    <div style={{
      position:  'fixed', top: 24, right: 24, zIndex: 9999,
      background: bg, color: 'white',
      padding: '12px 20px', borderRadius: 12,
      fontWeight: 600, fontSize: 14,
      boxShadow: `0 4px 24px ${bg}80`,
      animation: 'slideIn 0.3s ease',
    }}>
      {msg}
    </div>
  );
}
