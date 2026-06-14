import { useState, useRef, useEffect } from 'react';
import type { AppDB, CurrentUser } from '../../types';
import { C, sCard, sInput, sTextarea, sBtn, sBtnSm } from '../../styles/theme';
import { callAI } from '../../utils/ai';

const CHALLENGE = {
  question: "Écrivez une fonction Python somme_paires(lst) qui retourne la somme de tous les nombres pairs d'une liste.\nEx: somme_paires([1,2,3,4,5,6]) → 12",
  hint:     "Utilisez une boucle for et vérifiez si chaque élément est pair avec %2",
};

type Mode = 'menu' | 'create' | 'battle' | 'result';

interface Props {
  db: AppDB;
  updateDB: (db: AppDB) => void;
  username: string;
  currentUser: CurrentUser & { type: 'student' };
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function BattleMode({ db, updateDB, username, currentUser, showToast }: Props) {
  const [mode,      setMode]      = useState<Mode>('menu');
  const [roomCode,  setRoomCode]  = useState('');
  const [joinCode,  setJoinCode]  = useState('');
  const [code,      setCode]      = useState('');
  const [timeLeft,  setTimeLeft]  = useState(300);
  const [output,    setOutput]    = useState<string | null>(null);
  const [loading,   setLoading]   = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval>>();
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  function startTimer() {
    setTimeLeft(300);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current); return 0; } return t - 1; });
    }, 1000);
  }

  function createRoom() {
    const code = Math.random().toString(36).substring(2, 7).toUpperCase();
    const room = {
      code, creator: username, creatorName: currentUser.data.name,
      challenger: null, challenge: CHALLENGE,
      createdAt: Date.now(), status: 'waiting' as const,
    };
    updateDB({ ...db, battleRooms: { ...db.battleRooms, [code]: room } });
    setRoomCode(code);
    setMode('create');
    showToast(`Salle créée : ${code}`);
  }

  function joinRoom() {
    const room = db.battleRooms[joinCode.toUpperCase()];
    if (!room)                  { showToast('Code de salle invalide', 'error'); return; }
    if (room.status !== 'waiting') { showToast('La salle est déjà pleine', 'error'); return; }
    if (room.creator === username) { showToast('Tu ne peux pas rejoindre ta propre salle', 'error'); return; }
    const updated = { ...room, challenger: username, challengerName: currentUser.data.name, status: 'active' as const, startedAt: Date.now() };
    updateDB({ ...db, battleRooms: { ...db.battleRooms, [joinCode.toUpperCase()]: updated } });
    setMode('battle');
    startTimer();
  }

  async function submitBattle() {
    if (!code.trim()) { showToast('Écrivez du code d\'abord', 'error'); return; }
    setLoading(true);
    clearInterval(timerRef.current);
    const res = await callAI(`Exécute ce code Python:\n\`\`\`python\n${code}\n\`\`\`\nRéponds uniquement avec la sortie.`);
    setOutput(res);
    const winner = { name: currentUser.data.name, username, date: new Date().toISOString() };
    const newDB  = {
      ...db,
      wallOfFame: [winner, ...(db.wallOfFame ?? []).slice(0, 9)],
      progress: {
        ...db.progress,
        [username]: {
          ...(db.progress[username] ?? {}),
          xp:      ((db.progress[username]?.xp) ?? 0) + 30,
          trophies: [...((db.progress[username]?.trophies) ?? []).filter(t => t !== 'battle_win'), 'battle_win'],
        },
      },
    };
    updateDB(newDB);
    setMode('result');
    setLoading(false);
    showToast('🎉 Bravo ! Tu es sur le Mur de la Gloire !');
  }

  // Poll until opponent joins
  useEffect(() => {
    if (mode !== 'create') return;
    pollRef.current = setInterval(() => {
      const room = db.battleRooms[roomCode];
      if (room?.status === 'active') { clearInterval(pollRef.current); setMode('battle'); startTimer(); }
    }, 2000);
    return () => clearInterval(pollRef.current);
  }, [mode, roomCode, db]);

  useEffect(() => () => { clearInterval(timerRef.current); clearInterval(pollRef.current); }, []);

  // ── Result ──────────────────────────────────────────────────────────────────
  if (mode === 'result') return (
    <div style={{ padding: 24, maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
      <div style={{ ...sCard(C.gold + '50'), padding: 40 }}>
        <div style={{ fontSize: 80 }}>🏆</div>
        <div style={{ fontSize: 26, fontWeight: 900, color: C.gold, margin: '12px 0' }}>Duel terminé !</div>
        <div style={{ color: C.text, marginBottom: 16 }}>Tu as soumis ta réponse !</div>
        {output && <pre style={{ background: 'rgba(0,0,0,0.5)', borderRadius: 8, padding: 12, color: C.green, fontSize: 12, textAlign: 'left' }}>{output}</pre>}
        <button onClick={() => setMode('menu')} style={{ ...sBtn(`linear-gradient(135deg,${C.purple},${C.primary})`), marginTop: 20 }}>Retour au menu</button>
      </div>
    </div>
  );

  // ── Battle arena ────────────────────────────────────────────────────────────
  if (mode === 'battle') return (
    <div style={{ padding: 24, maxWidth: 700, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ color: C.red, fontWeight: 900 }}>⚔️ DUEL EN COURS</h2>
        <div style={{ fontSize: 24, fontWeight: 900, color: timeLeft < 60 ? C.red : C.gold, animation: timeLeft < 60 ? 'pulse 1s infinite' : 'none' }}>
          ⏱ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
        </div>
      </div>
      <div style={{ ...sCard(C.red + '30'), marginBottom: 20 }}>
        <p style={{ color: C.text, fontWeight: 600, fontSize: 15, whiteSpace: 'pre-line', lineHeight: 1.7 }}>{CHALLENGE.question}</p>
      </div>
      <div style={sCard()}>
        <textarea style={{ ...sTextarea(), minHeight: 200 }} placeholder="# Votre code Python ici..." value={code} onChange={e => setCode(e.target.value)} />
        <button onClick={submitBattle} disabled={loading}
          style={{ ...sBtn(`linear-gradient(135deg,${C.gold},${C.orange})`), marginTop: 14, width: '100%', fontSize: 15 }}>
          {loading ? '⏳...' : '⚔️ Soumettre ma réponse !'}
        </button>
      </div>
    </div>
  );

  // ── Waiting for opponent ──────────────────────────────────────────────────
  if (mode === 'create') return (
    <div style={{ padding: 24, maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
      <div style={{ ...sCard(C.purple + '40'), padding: 40 }}>
        <div style={{ fontSize: 64 }}>⚔️</div>
        <h2 style={{ color: C.purple, marginTop: 12 }}>Salle créée !</h2>
        <div style={{ fontSize: 14, color: C.muted, marginBottom: 20 }}>Partage ce code avec ton adversaire :</div>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.primary, letterSpacing: 8, marginBottom: 20 }}>{roomCode}</div>
        <div style={{ color: C.muted, fontSize: 13, animation: 'pulse 2s infinite' }}>En attente d'un adversaire...</div>
        <button onClick={() => setMode('menu')} style={{ ...sBtnSm('rgba(255,255,255,0.08)'), color: C.muted, marginTop: 20 }}>Annuler</button>
      </div>
    </div>
  );

  // ── Menu ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ padding: 24, maxWidth: 500, margin: '0 auto' }}>
      <h1 style={{ color: C.red, fontSize: 26, fontWeight: 900, marginBottom: 8 }}>⚔️ Mode Duel</h1>
      <p style={{ color: C.muted, marginBottom: 28 }}>Affrontez vos camarades en temps réel ! Le premier à soumettre une bonne réponse gagne.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <button onClick={createRoom} style={{ ...sCard(C.purple + '40'), border: `1px solid ${C.purple}`, cursor: 'pointer', textAlign: 'center', padding: 30 } as React.CSSProperties}>
          <div style={{ fontSize: 48 }}>🛡️</div>
          <div style={{ fontWeight: 800, color: C.purple, fontSize: 18, marginTop: 10 }}>Créer une salle</div>
          <div style={{ color: C.muted, fontSize: 13 }}>Génère un code et attends un adversaire</div>
        </button>
        <div style={{ ...sCard(), padding: 24 }}>
          <div style={{ fontWeight: 800, color: C.primary, fontSize: 18, marginBottom: 14 }}>⚔️ Rejoindre une salle</div>
          <input style={sInput()} placeholder="Code de la salle (ex: A7K3X)" value={joinCode} onChange={e => setJoinCode(e.target.value)} />
          <button onClick={joinRoom} style={{ ...sBtn(`linear-gradient(135deg,${C.primary},${C.purple})`), width: '100%', marginTop: 12 }}>
            Rejoindre le duel !
          </button>
        </div>
      </div>
    </div>
  );
}
