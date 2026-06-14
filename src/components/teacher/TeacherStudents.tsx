import { useState } from 'react';
import type { AppDB } from '../../types';
import { C, sCard, sInput, sBtn, sBtnSm } from '../../styles/theme';

interface Props {
  db: AppDB;
  updateDB: (db: AppDB) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function TeacherStudents({ db, updateDB, showToast }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name,     setName]     = useState('');

  function addStudent() {
    if (!username.trim() || !password.trim() || !name.trim()) { showToast('Remplissez tous les champs', 'error'); return; }
    if (db.students.find(s => s.username === username)) { showToast("Nom d'utilisateur déjà pris", 'error'); return; }
    updateDB({ ...db, students: [...db.students, { username: username.trim(), password: password.trim(), name: name.trim() }] });
    setUsername(''); setPassword(''); setName('');
    showToast(`✅ Étudiant ${name} ajouté avec succès !`);
  }

  function removeStudent(u: string) {
    if (!confirm(`Supprimer l'étudiant ${u} ?`)) return;
    updateDB({ ...db, students: db.students.filter(s => s.username !== u) });
    showToast('Étudiant supprimé');
  }

  return (
    <div>
      <h1 style={{ color: C.primary, fontSize: 26, fontWeight: 900, marginBottom: 24 }}>👥 Gestion des Étudiants</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

        {/* Add form */}
        <div style={sCard()}>
          <h3 style={{ color: C.text, fontWeight: 700, marginBottom: 18 }}>➕ Ajouter un étudiant</h3>
          <input style={sInput()} placeholder="Nom complet"       value={name}     onChange={e => setName(e.target.value)} /><br /><br />
          <input style={sInput()} placeholder="Nom d'utilisateur" value={username} onChange={e => setUsername(e.target.value)} /><br /><br />
          <input style={sInput()} placeholder="Mot de passe" type="password" value={password} onChange={e => setPassword(e.target.value)} /><br /><br />
          <button onClick={addStudent} style={{ ...sBtn(`linear-gradient(135deg,${C.green},#16a34a)`), width: '100%' }}>✅ Ajouter l'étudiant</button>
        </div>

        {/* Students list */}
        <div style={sCard()}>
          <h3 style={{ color: C.text, fontWeight: 700, marginBottom: 18 }}>📋 Liste des étudiants ({db.students.length})</h3>
          {db.students.length === 0
            ? <div style={{ color: C.muted, textAlign: 'center', padding: 30 }}>Aucun étudiant inscrit</div>
            : db.students.map((s, i) => {
              const p = db.progress[s.username] ?? {};
              const phases = Object.keys(p.phases ?? {}).filter(k => p.phases[k].completed).length;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: C.text, fontSize: 14 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: C.muted }}>@{s.username} · {p.xp ?? 0} XP · {phases}/7 phases</div>
                  </div>
                  <button onClick={() => removeStudent(s.username)} style={{ ...sBtnSm(`${C.red}20`), color: C.red, border: `1px solid ${C.red}40` }}>🗑</button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
