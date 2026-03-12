import { useEffect, useState } from 'react';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import { useAuth } from './hooks/useAuth';

const App = () => {
  const { user, logout } = useAuth();
  const [view, setView] = useState('login');

  useEffect(() => {
    if (user?.role === 'teacher') {
      setView('teacher');
    } else if (user?.role === 'student') {
      setView('student');
    }
  }, [user]);

  return (
    <div className="app">
      <header>
        <div className="brand">
          <h1>AI Classroom Mood Detector</h1>
          <span>Real-time engagement intelligence for modern classrooms</span>
        </div>
        <nav className="nav">
          <button className={view === 'login' ? 'active' : ''} onClick={() => setView('login')}>
            Login
          </button>
          <button className={view === 'register' ? 'active' : ''} onClick={() => setView('register')}>
            Register
          </button>
          <button className={view === 'student' ? 'active' : ''} onClick={() => setView('student')}>
            Student
          </button>
          <button className={view === 'teacher' ? 'active' : ''} onClick={() => setView('teacher')}>
            Teacher
          </button>
          {user && (
            <button className="button secondary" onClick={logout}>
              Logout
            </button>
          )}
        </nav>
      </header>

      <main>
        {view === 'login' && <LoginPage onSuccess={(authUser) => setView(authUser?.role || 'student')} />}
        {view === 'register' && <RegisterPage onSuccess={(authUser) => setView(authUser?.role || 'student')} />}
        {view === 'student' && <StudentDashboard />}
        {view === 'teacher' && <TeacherDashboard />}
      </main>
    </div>
  );
};

export default App;
