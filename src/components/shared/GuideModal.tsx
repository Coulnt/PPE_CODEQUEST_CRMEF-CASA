import { C } from '../../styles/theme';

interface Props {
  src: string;
  title: string;
  onClose: () => void;
}

export default function GuideModal({ src, title, onClose }: Props) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.75)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 900, height: '85vh',
          background: '#07071a',
          borderRadius: 20,
          border: '1px solid rgba(168,85,247,0.35)',
          boxShadow: '0 0 60px rgba(168,85,247,0.2)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          background: 'rgba(168,85,247,0.08)',
          flexShrink: 0,
        }}>
          <span style={{ fontWeight: 800, color: C.text, fontSize: 15 }}>{title}</span>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 8, padding: '5px 14px', color: C.muted,
              cursor: 'pointer', fontSize: 13, fontWeight: 700,
            }}
          >
            ✕ Fermer
          </button>
        </div>
        <iframe
          src={src}
          style={{ flex: 1, border: 'none', width: '100%' }}
          title={title}
        />
      </div>
    </div>
  );
}
