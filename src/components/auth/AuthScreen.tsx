import { useState } from 'react';
import type { AppDB, CurrentUser } from '../../types';
import { C, sCard, sInput, sBtn } from '../../styles/theme';
import { Stars } from '../shared';
import { useTheme } from '../../styles/ThemeContext';

interface Props {
  db: AppDB;
  onLogin: (user: CurrentUser) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function AuthScreen({ db, onLogin, showToast }: Props) {
  const { isDark } = useTheme();
  const [role,     setRole]     = useState<'student' | 'teacher'>('student');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [err,      setErr]      = useState('');
  const [loading,  setLoading]  = useState(false);

  function login() {
    setErr('');
    setLoading(true);
    setTimeout(() => {
      if (role === 'teacher') {
        const t = db.teachers.find(t => t.email === email && t.password === password);
        if (t) { onLogin({ type: 'teacher', data: t }); }
        else   { setErr('Email ou mot de passe incorrect.'); }
      } else {
        const s = db.students.find(s => s.username === username && s.password === password);
        if (s) { onLogin({ type: 'student', data: s }); }
        else   { setErr("Nom d'utilisateur ou mot de passe incorrect."); }
      }
      setLoading(false);
    }, 600);
  }

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, position: 'relative' }}>
      {isDark && <Stars />}

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 440 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 64, animation: 'float 3s ease-in-out infinite', display: 'block', marginBottom: 16 }}>⚡</div>
          <div style={{ fontSize: 38, fontWeight: 900, background: `linear-gradient(90deg,${C.primary},${C.purple})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: 2 }}>
            CODEQUEST
          </div>
          <div style={{ color: C.muted, fontSize: 14, marginTop: 6, letterSpacing: 1 }}>
            Maîtrisez l'algorithmique et Python
          </div>
        </div>

        {/* Role selector */}
        <div style={{ display: 'flex', background: C.glass, borderRadius: 12, padding: 4, marginBottom: 28, border: `1px solid ${C.glassB}` }}>
          {(['student', 'teacher'] as const).map(r => (
            <button key={r} onClick={() => { setRole(r); setErr(''); }}
              style={{ flex: 1, padding: '10px 0', borderRadius: 10, border: 'none', fontWeight: 700, fontSize: 14, cursor: 'pointer', transition: 'all 0.2s',
                background: role === r ? `linear-gradient(135deg,${C.purple},${C.primary})` : 'transparent',
                color: role === r ? 'white' : C.muted,
              }}>
              {r === 'student' ? '🎓 Étudiant' : '👩‍🏫 Professeur'}
            </button>
          ))}
        </div>

        {/* Form */}
        <div style={{ ...sCard(C.cardB), padding: 28 }}>
          {role === 'teacher' ? (
            <>
              <input style={sInput()} placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} type="email" onKeyDown={e => e.key === 'Enter' && login()} />
              <input style={{ ...sInput(), marginTop: 12 }} placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} type="password" onKeyDown={e => e.key === 'Enter' && login()} />
            </>
          ) : (
            <>
              <input style={sInput()} placeholder="Nom d'utilisateur" value={username} onChange={e => setUsername(e.target.value)} onKeyDown={e => e.key === 'Enter' && login()} />
              <input style={{ ...sInput(), marginTop: 12 }} placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} type="password" onKeyDown={e => e.key === 'Enter' && login()} />
            </>
          )}

          {err && (
            <div style={{ color: C.red, fontSize: 13, marginTop: 10, padding: '8px 12px', background: `${C.red}18`, borderRadius: 8 }}>
              ⚠️ {err}
            </div>
          )}

          <button onClick={login} disabled={loading}
            style={{ ...sBtn(`linear-gradient(135deg,${C.purple},${C.primary})`), width: '100%', marginTop: 18, fontSize: 15, padding: '13px 0' }}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </div>

        {role === 'student' && (
          <div style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: C.muted }}>
           <span style={{ color: C.primary }}> Contacter votre enseignant pour s'authentifier </span>
          </div>
        )}
      </div>
    </div>
  );
}
