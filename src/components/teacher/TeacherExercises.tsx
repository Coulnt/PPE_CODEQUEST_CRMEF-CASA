import { useState } from 'react';
import type { AppDB, Exercise, QCMExercise, AlgorithmExercise, CodingExercise } from '../../types';
import { C, sCard, sInput, sTextarea, sBtn, sBtnSm } from '../../styles/theme';

interface Props {
  db: AppDB;
  updateDB: (db: AppDB) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

function exToForm(ex: Exercise): Record<string, string> {
  const base = { question: (ex as QCMExercise).question };
  if ('options' in ex) {
    return { ...base, opt1: ex.options[0], opt2: ex.options[1], opt3: ex.options[2], opt4: ex.options[3], correct: String(ex.correct), explanation: ex.explanation };
  }
  if ('correctAnswer' in ex) {
    return { ...base, hint: ex.hint, correctAnswer: ex.correctAnswer, keywords: (ex.keywords ?? []).join(', ') };
  }
  return { ...base, hint: (ex as CodingExercise).hint, example: (ex as CodingExercise).example ?? '' };
}

export default function TeacherExercises({ db, updateDB, showToast }: Props) {
  const [selectedPhase, setSelectedPhase] = useState('1');
  const [form,          setForm]          = useState<Record<string, string>>({});
  const [jsonMode,      setJsonMode]      = useState(false);
  const [jsonInput,     setJsonInput]     = useState('');
  const [newPhaseJson,  setNewPhaseJson]  = useState('');
  const [showNewPhase,  setShowNewPhase]  = useState(false);
  const [editingIndex,  setEditingIndex]  = useState<number | null>(null);

  const phase     = db.phases[selectedPhase];
  const phaseType = phase?.type;

  function buildExercise(keepId?: string): Exercise | null {
    if (jsonMode) {
      return JSON.parse(jsonInput) as Exercise;
    }
    const id = keepId ?? `p${selectedPhase}${phaseType === 'qcm' ? 'q' : phaseType === 'algorithm' ? 'a' : 'c'}${Date.now()}`;
    if (phaseType === 'qcm') {
      return { id, question: form.question, options: [form.opt1, form.opt2, form.opt3, form.opt4], correct: parseInt(form.correct ?? '0'), explanation: form.explanation } as QCMExercise;
    }
    if (phaseType === 'algorithm') {
      const keywords = (form.keywords ?? '').split(',').map(k => k.trim()).filter(Boolean);
      return { id, question: form.question, hint: form.hint, correctAnswer: form.correctAnswer, keywords } as AlgorithmExercise;
    }
    if (phaseType === 'coding') {
      return { id, question: form.question, hint: form.hint, example: form.example } as CodingExercise;
    }
    return null;
  }

  function resetForm() {
    setForm({}); setJsonInput(''); setEditingIndex(null);
  }

  function addExercise() {
    try {
      if (phaseType === 'project') { showToast('Ajoutez des projets via le mode JSON', 'info'); return; }
      const exercise = buildExercise();
      if (!exercise) return;
      const newDB = { ...db, phases: { ...db.phases, [selectedPhase]: { ...phase, exercises: [...(phase.exercises ?? []), exercise] } } };
      updateDB(newDB);
      resetForm();
      showToast('✅ Exercice ajouté !');
    } catch (e) { showToast('JSON invalide : ' + (e as Error).message, 'error'); }
  }

  function saveEdit() {
    if (editingIndex === null) return;
    try {
      const exercises = [...(phase.exercises ?? [])];
      const originalId = (exercises[editingIndex] as { id: string }).id;
      const updated = buildExercise(originalId);
      if (!updated) return;
      exercises[editingIndex] = updated;
      updateDB({ ...db, phases: { ...db.phases, [selectedPhase]: { ...phase, exercises } } });
      resetForm();
      showToast('✅ Exercice modifié !');
    } catch (e) { showToast('JSON invalide : ' + (e as Error).message, 'error'); }
  }

  function startEdit(index: number) {
    const ex = phase.exercises![index];
    setEditingIndex(index);
    setJsonMode(false);
    setForm(exToForm(ex));
    setJsonInput(JSON.stringify(ex, null, 2));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteExercise(index: number) {
    const exercises = (phase.exercises ?? []).filter((_, i) => i !== index);
    updateDB({ ...db, phases: { ...db.phases, [selectedPhase]: { ...phase, exercises } } });
    if (editingIndex === index) resetForm();
    showToast('🗑️ Exercice supprimé');
  }

  function addPhase() {
    try {
      const p = JSON.parse(newPhaseJson);
      if (!p.id || !p.name || !p.type) { showToast('Le JSON doit contenir id, name, type', 'error'); return; }
      updateDB({ ...db, phases: { ...db.phases, [String(p.id)]: p } });
      setNewPhaseJson(''); setShowNewPhase(false);
      showToast(`✅ Phase "${p.name}" ajoutée !`);
    } catch (e) { showToast('JSON invalide : ' + (e as Error).message, 'error'); }
  }

  const exCount = phaseType === 'project' ? (phase?.projects?.length ?? 0) : (phase?.exercises?.length ?? 0);
  const isEditing = editingIndex !== null;

  return (
    <div>
      <h1 style={{ color: C.primary, fontSize: 26, fontWeight: 900, marginBottom: 8 }}>📝 Gestion des Exercices</h1>
      <p style={{ color: C.muted, marginBottom: 24 }}>Ajoutez, modifiez ou supprimez des exercices dans chaque phase.</p>

      {/* Phase tabs */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {Object.values(db.phases).map(p => (
          <button key={p.id} onClick={() => { setSelectedPhase(String(p.id)); resetForm(); }}
            style={{ ...sBtnSm(selectedPhase === String(p.id) ? p.color + '40' : 'rgba(255,255,255,0.05)'), color: selectedPhase === String(p.id) ? p.color : C.muted, border: `1px solid ${selectedPhase === String(p.id) ? p.color : 'rgba(255,255,255,0.1)'}` }}>
            {p.icon} {p.name}
          </button>
        ))}
        <button onClick={() => setShowNewPhase(!showNewPhase)}
          style={{ ...sBtnSm(`linear-gradient(135deg,${C.gold}40,${C.orange}40)`), color: C.gold, border: `1px solid ${C.gold}50` }}>
          + Nouvelle Phase
        </button>
      </div>

      {/* New phase panel */}
      {showNewPhase && (
        <div style={{ ...sCard(C.gold + '30'), marginBottom: 24 }}>
          <h3 style={{ color: C.gold, fontWeight: 700, marginBottom: 12 }}>➕ Ajouter une nouvelle phase (JSON)</h3>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 10, fontFamily: 'monospace', background: 'rgba(0,0,0,0.4)', padding: 12, borderRadius: 8 }}>
            {'{ "id": 8, "name": "Nom", "type": "qcm|algorithm|coding|project", "icon": "🎯", "color": "#hex", "exercises": [] }'}
          </div>
          <textarea style={{ ...sTextarea(), minHeight: 100 }} placeholder="Collez le JSON de la phase ici..." value={newPhaseJson} onChange={e => setNewPhaseJson(e.target.value)} />
          <button onClick={addPhase} style={{ ...sBtn(`linear-gradient(135deg,${C.gold},${C.orange})`), marginTop: 10 }}>✅ Ajouter la phase</button>
        </div>
      )}

      {/* Exercise editor */}
      <div style={sCard()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ color: phase?.color ?? C.text, fontWeight: 700 }}>
            {phase?.icon} {phase?.name} – {exCount} exercice(s)
            {isEditing && <span style={{ color: C.orange, fontWeight: 400, fontSize: 13, marginLeft: 10 }}>✏️ Modification #{editingIndex! + 1}</span>}
          </h3>
          <button onClick={() => setJsonMode(!jsonMode)}
            style={{ ...sBtnSm(jsonMode ? `${C.orange}30` : 'rgba(255,255,255,0.08)'), color: jsonMode ? C.orange : C.muted }}>
            {jsonMode ? '📋 Formulaire' : '🔣 JSON'}
          </button>
        </div>

        {phaseType === 'project' ? (
          <div style={{ color: C.muted, textAlign: 'center', padding: 20 }}>
            Pour cette phase, ajoutez une phase complète via le bouton "Nouvelle Phase" avec le JSON complet incluant les projets.
          </div>
        ) : jsonMode ? (
          <>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 10 }}>
              {phaseType === 'qcm'       && '{ "id": "unique", "question": "...", "options": ["a","b","c","d"], "correct": 0, "explanation": "..." }'}
              {phaseType === 'algorithm' && '{ "id": "unique", "question": "...", "hint": "...", "correctAnswer": "...", "keywords": ["MOT1","MOT2"] }'}
              {phaseType === 'coding'    && '{ "id": "unique", "question": "...", "hint": "...", "example": "..." }'}
            </div>
            <textarea style={{ ...sTextarea(), minHeight: 120 }} placeholder="Collez le JSON de l'exercice..." value={jsonInput} onChange={e => setJsonInput(e.target.value)} />
          </>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ gridColumn: '1/-1' }}>
              <label style={{ fontSize: 12, color: C.muted, display: 'block', marginBottom: 4 }}>Question / Énoncé *</label>
              <textarea style={{ ...sTextarea(), minHeight: 80 }} placeholder="Écrivez l'énoncé..." value={form.question ?? ''} onChange={e => setForm({ ...form, question: e.target.value })} />
            </div>
            {phaseType === 'qcm' && (
              <>
                {[1, 2, 3, 4].map(n => (
                  <div key={n}>
                    <label style={{ fontSize: 12, color: C.muted, display: 'block', marginBottom: 4 }}>Option {n}</label>
                    <input style={sInput()} value={form[`opt${n}`] ?? ''} onChange={e => setForm({ ...form, [`opt${n}`]: e.target.value })} placeholder={`Choix ${n}`} />
                  </div>
                ))}
                <div>
                  <label style={{ fontSize: 12, color: C.muted, display: 'block', marginBottom: 4 }}>Index réponse correcte (0-3)</label>
                  <input style={sInput()} type="number" min="0" max="3" value={form.correct ?? '0'} onChange={e => setForm({ ...form, correct: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: C.muted, display: 'block', marginBottom: 4 }}>Explication</label>
                  <textarea style={{ ...sTextarea(), minHeight: 60 }} value={form.explanation ?? ''} onChange={e => setForm({ ...form, explanation: e.target.value })} />
                </div>
              </>
            )}
            {(phaseType === 'algorithm' || phaseType === 'coding') && (
              <>
                <div>
                  <label style={{ fontSize: 12, color: C.muted, display: 'block', marginBottom: 4 }}>Indice</label>
                  <textarea style={{ ...sTextarea(), minHeight: 60 }} value={form.hint ?? ''} onChange={e => setForm({ ...form, hint: e.target.value })} />
                </div>
                {phaseType === 'algorithm' ? (
                  <>
                    <div>
                      <label style={{ fontSize: 12, color: C.muted, display: 'block', marginBottom: 4 }}>Réponse correcte (algorithme)</label>
                      <textarea style={{ ...sTextarea(), minHeight: 100 }} value={form.correctAnswer ?? ''} onChange={e => setForm({ ...form, correctAnswer: e.target.value })} />
                    </div>
                    <div style={{ gridColumn: '1/-1' }}>
                      <label style={{ fontSize: 12, color: C.muted, display: 'block', marginBottom: 4 }}>Mots-clés requis (séparés par des virgules)</label>
                      <input style={sInput()} value={form.keywords ?? ''} onChange={e => setForm({ ...form, keywords: e.target.value })} placeholder="ex: VARIABLES,DEBUT,LIRE, FIN, Ecrire, SI, ALORS" />
                      <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>La réponse de l'étudiant doit contenir tous ces mots-clés pour être validée.</div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label style={{ fontSize: 12, color: C.muted, display: 'block', marginBottom: 4 }}>Exemple de sortie attendue</label>
                    <textarea style={{ ...sTextarea(), minHeight: 60 }} value={form.example ?? ''} onChange={e => setForm({ ...form, example: e.target.value })} />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          {isEditing ? (
            <>
              <button onClick={saveEdit} style={sBtn(`linear-gradient(135deg,${C.orange},${C.gold})`)}>💾 Sauvegarder les modifications</button>
              <button onClick={resetForm} style={sBtn('rgba(255,255,255,0.08)', C.muted)}>✕ Annuler</button>
            </>
          ) : (
            phaseType !== 'project' && (
              <button onClick={addExercise} style={sBtn(`linear-gradient(135deg,${C.primary},${C.purple})`)}>✅ Ajouter l'exercice</button>
            )
          )}
        </div>

        {/* Exercise list */}
        {(phase?.exercises ?? []).length > 0 && (
          <div style={{ marginTop: 20, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 16 }}>
            <div style={{ fontSize: 13, color: C.muted, marginBottom: 10 }}>Exercices existants ({phase!.exercises!.length})</div>
            {phase!.exercises!.map((ex, i) => {
              const q = (ex as { question?: string }).question ?? '';
              const isActive = editingIndex === i;
              return (
                <div key={i} style={{
                  background: isActive ? `rgba(249,115,22,0.10)` : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isActive ? C.orange + '60' : 'transparent'}`,
                  borderRadius: 8,
                  padding: '10px 14px',
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}>
                  <div style={{ flex: 1, fontSize: 13, color: C.text }}>
                    <span style={{ color: C.muted, marginRight: 6 }}>{i + 1}.</span>
                    {q.slice(0, 90)}{q.length > 90 ? '…' : ''}
                  </div>
                  <button
                    onClick={() => startEdit(i)}
                    style={{ ...sBtnSm(`rgba(249,115,22,0.15)`), color: C.orange, border: `1px solid ${C.orange}40`, flexShrink: 0 }}>
                    ✏️ Modifier
                  </button>
                  <button
                    onClick={() => deleteExercise(i)}
                    style={{ ...sBtnSm(`rgba(239,68,68,0.15)`), color: C.red, border: `1px solid ${C.red}40`, flexShrink: 0 }}>
                    🗑️ Supprimer
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
