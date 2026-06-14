import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { AppDB, ErrorRecord, PhaseProgress } from '../../types';
import { C, sCard } from '../../styles/theme';
import { getLevel } from '../../utils/gamification';
import { Badge, StatCard } from '../shared';

// ─── constants ────────────────────────────────────────────────────────────────

const ERROR_LABELS: Record<string, string> = {
  qcm_wrong:    'Réponse QCM incorrecte',
  algo_keyword: 'Mot-clé algo manquant',
  python_error: 'Erreur Python',
};

const ERROR_ICONS: Record<string, string> = {
  qcm_wrong:    '❌',
  algo_keyword: '🔑',
  python_error: '🐛',
};

type PhaseStatus = 'not_started' | 'struggling' | 'stuck' | 'completed';

const STATUS_CONFIG: Record<PhaseStatus, { label: string; color: string; icon: string; bg: string }> = {
  completed:   { label: 'Complété',      color: C.green, icon: '✅', bg: `${C.green}18` },
  stuck:       { label: 'Bloqué',        color: C.red,   icon: '🚫', bg: `${C.red}18`   },
  struggling:  { label: 'En difficulté', color: C.gold,  icon: '⚠️', bg: `${C.gold}18`  },
  not_started: { label: 'Non commencé',  color: C.muted, icon: '○',  bg: 'rgba(255,255,255,0.04)' },
};

// ─── helpers ──────────────────────────────────────────────────────────────────

function getPhaseStatus(ph: PhaseProgress | undefined): PhaseStatus {
  if (!ph || (ph.attempts ?? 0) === 0) return 'not_started';
  if (ph.completed) return 'completed';
  return (ph.attempts ?? 0) >= 3 ? 'stuck' : 'struggling';
}

function aggregateGlobalErrors(db: AppDB) {
  const map = new Map<string, { type: string; detail: string; count: number; students: Set<string> }>();
  db.students.forEach(s => {
    const prog = db.progress[s.username];
    if (!prog) return;
    Object.values(prog.phases ?? {}).forEach(ph => {
      ((ph.errors ?? []) as ErrorRecord[]).forEach(err => {
        const key = `${err.type}|${err.detail}`;
        if (!map.has(key)) map.set(key, { type: err.type, detail: err.detail, count: 0, students: new Set() });
        const e = map.get(key)!;
        e.count += err.count;
        e.students.add(s.username);
      });
    });
  });
  return Array.from(map.values())
    .map(e => ({ ...e, affectedStudents: e.students.size }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
}

// ─── StudentDetail ────────────────────────────────────────────────────────────

function StudentDetail({ username, db }: { username: string; db: AppDB }) {
  const prog = db.progress[username];
  if (!prog) return <div style={{ color: C.muted, padding: '12px 0' }}>Aucune activité enregistrée pour cet étudiant.</div>;

  const phaseStatuses = Array.from({ length: 7 }, (_, i) => {
    const id = String(i + 1);
    const phaseData = (prog.phases ?? {})[id] as PhaseProgress | undefined;
    const phase = db.phases[id];
    return {
      id,
      name: phase?.name ?? `Phase ${i + 1}`,
      icon: phase?.icon ?? '📚',
      status: getPhaseStatus(phaseData),
      score: phaseData?.score ?? 0,
      attempts: phaseData?.attempts ?? 0,
      errors: (phaseData?.errors ?? []) as ErrorRecord[],
    };
  });

  // Aggregate student errors
  const errorMap = new Map<string, ErrorRecord>();
  phaseStatuses.forEach(ph => {
    ph.errors.forEach(err => {
      const key = `${err.type}|${err.detail}`;
      const cur = errorMap.get(key);
      if (cur) errorMap.set(key, { ...cur, count: cur.count + err.count });
      else errorMap.set(key, { ...err });
    });
  });
  const topErrors = Array.from(errorMap.values()).sort((a, b) => b.count - a.count).slice(0, 5);

  // Recommendations
  const recs: { icon: string; text: string; color: string }[] = [];
  const stuck = phaseStatuses.filter(p => p.status === 'stuck');
  const struggling = phaseStatuses.filter(p => p.status === 'struggling');

  if (stuck.length > 0)
    recs.push({ icon: '🚨', color: C.red, text: `Bloqué sur : ${stuck.map(p => `${p.name} (${p.attempts} essais)`).join(', ')}. Intervention individuelle recommandée.` });
  if (struggling.length > 0)
    recs.push({ icon: '⚠️', color: C.gold, text: `En difficulté sur : ${struggling.map(p => p.name).join(', ')}.` });
  const kwErrors = topErrors.filter(e => e.type === 'algo_keyword');
  if (kwErrors.length > 0)
    recs.push({ icon: '🔑', color: C.purple, text: `Mots-clés algo manquants : ${kwErrors.slice(0, 3).map(e => `"${e.detail}"`).join(', ')}.` });
  const pyErrors = topErrors.filter(e => e.type === 'python_error');
  if (pyErrors.length > 0)
    recs.push({ icon: '🐛', color: C.orange, text: `Erreurs Python récurrentes : ${pyErrors.slice(0, 3).map(e => `${e.detail} ×${e.count}`).join(', ')}.` });
  if ((prog.streak ?? 0) === 0)
    recs.push({ icon: '💤', color: C.muted, text: 'Aucune connexion récente. Encourager à reprendre l\'activité.' });
  if (recs.length === 0)
    recs.push({ icon: '✅', color: C.green, text: 'Progression satisfaisante. Continuer à encourager !' });

  return (
    <div style={{ padding: '16px 4px 20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>

      {/* Phase progression grid */}
      <div style={{ fontSize: 12, color: C.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 10 }}>PROGRESSION PAR PHASE</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 20 }}>
        {phaseStatuses.map(ph => {
          const cfg = STATUS_CONFIG[ph.status];
          return (
            <div key={ph.id} style={{ background: cfg.bg, border: `1px solid ${cfg.color}40`, borderRadius: 10, padding: '10px 6px', textAlign: 'center' }}>
              <div style={{ fontSize: 20 }}>{ph.icon}</div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>P{ph.id}</div>
              <div style={{ fontSize: 16, margin: '4px 0' }}>{cfg.icon}</div>
              {ph.status !== 'not_started' && ph.attempts > 0 && (
                <div style={{ fontSize: 10, color: C.muted }}>{ph.attempts} essai{ph.attempts > 1 ? 's' : ''}</div>
              )}
              {ph.status === 'completed' && ph.score > 0 && (
                <div style={{ fontSize: 10, color: C.green, fontWeight: 700 }}>{ph.score}%</div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Errors */}
        <div>
          <div style={{ fontSize: 12, color: C.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>ERREURS FRÉQUENTES</div>
          {topErrors.length === 0 ? (
            <div style={{ fontSize: 13, color: C.muted }}>Aucune erreur enregistrée</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {topErrors.map((err, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '8px 10px' }}>
                  <span style={{ fontSize: 14, minWidth: 20 }}>{ERROR_ICONS[err.type] ?? '⚠️'}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: C.muted }}>{ERROR_LABELS[err.type] ?? err.type}</div>
                    <div style={{ fontSize: 12, color: C.text, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{err.detail}</div>
                  </div>
                  <span style={{ fontSize: 12, color: C.red, fontWeight: 800, flexShrink: 0 }}>×{err.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recommendations */}
        <div>
          <div style={{ fontSize: 12, color: C.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>RECOMMANDATIONS</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {recs.map((rec, i) => (
              <div key={i} style={{ background: `${rec.color}10`, border: `1px solid ${rec.color}30`, borderRadius: 8, padding: '8px 12px', fontSize: 12, color: C.text, lineHeight: 1.5 }}>
                {rec.icon} {rec.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function TeacherDashboard({ db }: { db: AppDB }) {
  const { students, progress } = db;
  const [expandedStudent, setExpandedStudent] = useState<string | null>(null);

  const studentsData = students.map(s => {
    const p = progress[s.username] as typeof progress[string] | undefined;
    const phases = p?.phases ?? {};
    const phasesCompleted = Object.values(phases).filter(ph => ph.completed).length;
    const stuckCount = Object.values(phases).filter(ph => !ph.completed && ((ph.attempts ?? 0) as number) >= 3).length;
    return { ...s, xp: p?.xp ?? 0, streak: p?.streak ?? 0, phases: phasesCompleted, trophies: (p?.trophies ?? []).length, stuckCount };
  });

  const avgXP          = studentsData.length ? Math.round(studentsData.reduce((a, b) => a + b.xp, 0) / studentsData.length) : 0;
  const totalTrophies  = studentsData.reduce((a, b) => a + b.trophies, 0);
  const stuckStudents  = studentsData.filter(s => s.stuckCount > 0).length;

  const phaseDistrib = Array.from({ length: 7 }, (_, i) => ({
    name: `P${i + 1}`,
    count: students.filter(s => progress[s.username]?.phases?.[String(i + 1)]?.completed).length,
  }));

  const xpData = studentsData.map(s => ({ name: s.name.split(' ')[0], xp: s.xp }));

  const globalErrors = aggregateGlobalErrors(db);
  const errorChartData = globalErrors.slice(0, 6).map(e => ({
    name: e.detail.length > 22 ? e.detail.slice(0, 22) + '…' : e.detail,
    count: e.count,
    type: e.type,
  }));

  const stuckAlerts = students.flatMap(s => {
    const prog = progress[s.username];
    if (!prog) return [];
    return Object.entries(prog.phases ?? {})
      .filter(([, ph]) => !ph.completed && ((ph.attempts ?? 0) as number) >= 3)
      .map(([phId]) => ({
        studentName: s.name,
        username: s.username,
        phaseName: db.phases[phId]?.name ?? `Phase ${phId}`,
        attempts: (prog.phases[phId].attempts ?? 0) as number,
      }));
  });

  const submissions: { student: string; project: string; work: string; date: string }[] = [];
  students.forEach(s => {
    const p = progress[s.username];
    const ph7 = p?.phases?.['7'];
    if (ph7) {
      Object.entries(ph7).forEach(([k, v]) => {
        if (k.startsWith('proj') && typeof v === 'object' && v !== null && 'submission' in v) {
          submissions.push({ student: s.name, project: k, work: (v as { submission: string }).submission, date: (v as { submittedAt?: string }).submittedAt ?? '' });
        }
      });
    }
  });

  const ttStyle = { background: '#0d0520', border: `1px solid ${C.purple}`, borderRadius: 8, color: C.text };

  return (
    <div>
      <h1 style={{ color: C.primary, fontSize: 26, fontWeight: 900, marginBottom: 8 }}>📊 Tableau de Bord</h1>
      <p style={{ color: C.muted, marginBottom: 28 }}>Suivi de la progression et des erreurs de vos étudiants en temps réel</p>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard icon="👥" value={students.length}   label="Étudiants inscrits"  color={C.primary} />
        <StatCard icon="⚡" value={avgXP}             label="XP moyen"            color={C.purple}  />
        <StatCard icon="🏆" value={totalTrophies}     label="Trophées gagnés"     color={C.gold}    />
        <StatCard icon="🚫" value={stuckStudents}     label="Étudiants bloqués"   color={C.red}     />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div style={sCard()}>
          <h3 style={{ color: C.text, fontWeight: 700, marginBottom: 16 }}>XP par étudiant</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={xpData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke={C.muted} fontSize={12} />
              <YAxis stroke={C.muted} fontSize={12} />
              <Tooltip contentStyle={ttStyle} />
              <Bar dataKey="xp" fill={C.primary} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={sCard()}>
          <h3 style={{ color: C.text, fontWeight: 700, marginBottom: 16 }}>Phases complétées</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={phaseDistrib}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke={C.muted} fontSize={12} />
              <YAxis stroke={C.muted} fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={ttStyle} />
              <Bar dataKey="count" fill={C.purple} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stuck alerts */}
      {stuckAlerts.length > 0 && (
        <div style={{ ...sCard(`${C.red}50`), marginBottom: 24 }}>
          <h3 style={{ color: C.red, fontWeight: 700, marginBottom: 12 }}>🚨 Alertes — Étudiants bloqués</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {stuckAlerts.map((a, i) => (
              <div key={i} style={{ background: `${C.red}15`, border: `1px solid ${C.red}35`, borderRadius: 10, padding: '7px 14px', fontSize: 13 }}>
                <span style={{ fontWeight: 700, color: C.text }}>{a.studentName}</span>
                <span style={{ color: C.muted }}> · </span>
                <span style={{ color: C.red }}>{a.phaseName}</span>
                <span style={{ color: C.muted, fontSize: 12 }}> · {a.attempts} tentatives</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Global error frequency */}
      {globalErrors.length > 0 && (
        <div style={{ ...sCard(), marginBottom: 24 }}>
          <h3 style={{ color: C.text, fontWeight: 700, marginBottom: 16 }}>🔍 Erreurs les plus fréquentes (global)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>

            {/* Bar chart */}
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={errorChartData} layout="vertical" margin={{ left: 8, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" stroke={C.muted} fontSize={11} />
                <YAxis type="category" dataKey="name" stroke={C.muted} fontSize={11} width={110} />
                <Tooltip contentStyle={ttStyle} />
                <Bar dataKey="count" fill={C.orange} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>

            {/* Error list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {globalErrors.slice(0, 6).map((e, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '8px 12px' }}>
                  <span style={{ fontSize: 18, minWidth: 24 }}>{ERROR_ICONS[e.type] ?? '⚠️'}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: C.muted }}>{ERROR_LABELS[e.type] ?? e.type}</div>
                    <div style={{ fontSize: 12, color: C.text, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.detail}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: C.orange }}>×{e.count}</div>
                    <div style={{ fontSize: 10, color: C.muted }}>{e.affectedStudents} étud.</div>
                  </div>
                </div>
              ))}
              {globalErrors.length === 0 && (
                <div style={{ color: C.muted, fontSize: 13, textAlign: 'center', padding: 16 }}>Aucune erreur enregistrée pour le moment.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Per-student analysis */}
      <div style={sCard()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ color: C.text, fontWeight: 700 }}>Analyse par étudiant</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            {Object.entries(STATUS_CONFIG).map(([status, cfg]) => (
              <span key={status} style={{ fontSize: 11, color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}40`, borderRadius: 20, padding: '3px 10px' }}>
                {cfg.icon} {cfg.label}
              </span>
            ))}
          </div>
        </div>

        {studentsData.length === 0 ? (
          <div style={{ color: C.muted, textAlign: 'center', padding: 20 }}>Aucun étudiant inscrit</div>
        ) : studentsData.map((s, i) => {
          const lv = getLevel(s.xp);
          const isExpanded = expandedStudent === s.username;
          return (
            <div key={s.username} style={{ borderBottom: i < studentsData.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
              <div
                onClick={() => setExpandedStudent(isExpanded ? null : s.username)}
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', cursor: 'pointer', userSelect: 'none' }}
              >
                <div style={{ width: 42, height: 42, borderRadius: '50%', background: `linear-gradient(135deg,${C.purple},${C.primary})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                  {lv.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: C.text, fontSize: 14 }}>{s.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 4, height: 6, width: 100, overflow: 'hidden', flexShrink: 0 }}>
                      <div style={{ width: `${Math.min((s.xp / 1000) * 100, 100)}%`, height: '100%', background: lv.color, borderRadius: 4 }} />
                    </div>
                    {s.stuckCount > 0 && (
                      <span style={{ fontSize: 11, color: C.red, fontWeight: 700, background: `${C.red}15`, padding: '2px 8px', borderRadius: 20, flexShrink: 0 }}>
                        🚫 {s.stuckCount} bloqué{s.stuckCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
                <Badge icon="⚡" label={`${s.xp} XP`}    color={C.primary} />
                <Badge icon="🔥" label={`${s.streak}j`}  color={C.orange}  />
                <Badge icon="✅" label={`${s.phases}/7`} color={C.green}   />
                <Badge icon="🏆" label={`${s.trophies}`} color={C.gold}    />
                <span style={{ fontSize: 14, color: C.muted, marginLeft: 4, flexShrink: 0 }}>{isExpanded ? '▲' : '▼'}</span>
              </div>
              {isExpanded && <StudentDetail username={s.username} db={db} />}
            </div>
          );
        })}
      </div>

      {/* Project submissions */}
      {submissions.length > 0 && (
        <div style={{ ...sCard(), marginTop: 20 }}>
          <h3 style={{ color: C.text, fontWeight: 700, marginBottom: 16 }}>📬 Soumissions de projets</h3>
          {submissions.map((sub, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 14, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontWeight: 700, color: C.primary }}>{sub.student}</span>
                <span style={{ fontSize: 12, color: C.muted }}>{sub.project} · {sub.date ? new Date(sub.date).toLocaleDateString('fr-FR') : ''}</span>
              </div>
              <pre style={{ background: 'rgba(0,0,0,0.4)', borderRadius: 8, padding: 10, color: C.text, fontSize: 12, overflow: 'auto', margin: 0, fontFamily: "'Courier New', monospace" }}>{sub.work}</pre>
            </div>
          ))}
        </div>
      )}

      {/* Wall of Fame */}
      {db.wallOfFame.length > 0 && (
        <div style={{ ...sCard(C.gold + '30'), marginTop: 20 }}>
          <h3 style={{ color: C.gold, fontWeight: 700, marginBottom: 12 }}>🌟 Mur de la Gloire</h3>
          {db.wallOfFame.slice(0, 3).map((w, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0' }}>
              <span style={{ fontSize: 20 }}>{['🥇', '🥈', '🥉'][i] ?? '🏅'}</span>
              <span style={{ fontWeight: 700, color: C.text }}>{w.name}</span>
              <span style={{ color: C.muted, fontSize: 12 }}>Duel gagné le {new Date(w.date).toLocaleDateString('fr-FR')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
