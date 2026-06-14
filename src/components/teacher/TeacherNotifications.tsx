import { useState } from 'react';
import type { AppDB } from '../../types';
import { C, sCard, sInput, sTextarea, sBtn } from '../../styles/theme';

interface Props {
  db: AppDB;
  updateDB: (db: AppDB) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function TeacherNotifications({ db, updateDB, showToast }: Props) {
  const [msg,    setMsg]    = useState('');
  const [target, setTarget] = useState('all');

  function sendNotif() {
    if (!msg.trim()) { showToast('Message vide', 'error'); return; }
    const targets = target === 'all' ? db.students.map(s => s.username) : [target];
    const newNotifications = { ...(db.notifications ?? {}) };
    targets.forEach(u => {
      newNotifications[u] = [
        { id: Date.now(), msg: msg.trim(), date: new Date().toISOString(), read: false },
        ...((db.notifications ?? {})[u] ?? []),
      ];
    });
    updateDB({ ...db, notifications: newNotifications });
    setMsg('');
    showToast(`✅ Notification envoyée à ${target === 'all' ? 'tous les étudiants' : target} !`);
  }

  return (
    <div>
      <h1 style={{ color: C.primary, fontSize: 26, fontWeight: 900, marginBottom: 24 }}>🔔 Notifications</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

        {/* Send form */}
        <div style={sCard()}>
          <h3 style={{ color: C.text, fontWeight: 700, marginBottom: 18 }}>📨 Envoyer une notification</h3>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: C.muted, display: 'block', marginBottom: 6 }}>Destinataire</label>
            <select style={{ ...sInput() }} value={target} onChange={e => setTarget(e.target.value)}>
              <option value="all">Tous les étudiants</option>
              {db.students.map(s => <option key={s.username} value={s.username}>{s.name} (@{s.username})</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: C.muted, display: 'block', marginBottom: 6 }}>Message</label>
            <textarea style={{ ...sTextarea(), minHeight: 100 }} placeholder="Écrivez votre message..." value={msg} onChange={e => setMsg(e.target.value)} />
          </div>
          <button onClick={sendNotif} style={{ ...sBtn(`linear-gradient(135deg,${C.primary},${C.purple})`), width: '100%' }}>
            📤 Envoyer
          </button>
        </div>

        {/* History */}
        <div style={sCard()}>
          <h3 style={{ color: C.text, fontWeight: 700, marginBottom: 18 }}>💬 Historique</h3>
          {Object.entries(db.notifications ?? {}).flatMap(([username, notifs]) =>
            notifs.slice(0, 3).map((n, i) => (
              <div key={`${username}-${i}`} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: 12, marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ color: C.primary, fontWeight: 600, fontSize: 12 }}>→ @{username}</span>
                  <span style={{ fontSize: 11, color: C.muted }}>{new Date(n.date).toLocaleDateString('fr-FR')}</span>
                </div>
                <div style={{ fontSize: 13, color: C.text }}>{n.msg}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
