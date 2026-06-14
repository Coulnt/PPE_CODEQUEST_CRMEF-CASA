import { useState, useEffect } from 'react';
import type { AppDB, CurrentUser, ToastData } from './types';
import { loadDB, saveDB }   from './utils/db';
import { Stars, Toast }     from './components/shared';
import AuthScreen           from './components/auth/AuthScreen';
import TeacherScreen        from './components/teacher/TeacherScreen';
import StudentScreen        from './components/student/StudentScreen';
import { C }               from './styles/theme';
import { useTheme }        from './styles/ThemeContext';

export default function App() {
  const { isDark } = useTheme();
  const [db,          setDb]          = useState<AppDB | null>(null);
  const [loading,     setLoading]     = useState(true);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [toast,       setToast]       = useState<ToastData | null>(null);

  useEffect(() => {
    loadDB().then(stored => {
      setDb(stored);
      setLoading(false);
    });
  }, []);

  function updateDB(newDb: AppDB) {
    setDb(newDb);
    saveDB(newDb);
  }

  function showToast(msg: string, type: ToastData['type'] = 'success') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }

  if (loading || !db) return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20 }}>
      {isDark && <Stars />}
      <div style={{ fontSize: 64, zIndex: 1 }}>⚡</div>
      <div style={{ color: C.primary, fontSize: 20, fontWeight: 800, zIndex: 1 }}>Chargement de CodeQuest...</div>
    </div>
  );

  return (
    <>
      {toast && <Toast msg={toast.msg} type={toast.type} />}

      {!currentUser && (
        <AuthScreen db={db} onLogin={user => setCurrentUser(user)} showToast={showToast} />
      )}

      {currentUser?.type === 'teacher' && (
        <TeacherScreen
          db={db}
          updateDB={updateDB}
          currentUser={currentUser}
          onLogout={() => setCurrentUser(null)}
          showToast={showToast}
        />
      )}

      {currentUser?.type === 'student' && (
        <StudentScreen
          db={db}
          updateDB={updateDB}
          currentUser={currentUser}
          onLogout={() => setCurrentUser(null)}
          showToast={showToast}
        />
      )}
    </>
  );
}
