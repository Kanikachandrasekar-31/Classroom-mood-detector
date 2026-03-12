import { useState } from 'react';
import EmotionDetector from '../components/EmotionDetector';
import { useAuth } from '../hooks/useAuth';

const StudentPage = () => {
  const { user } = useAuth();
  const [sessionInput, setSessionInput] = useState('');
  const [sessionId, setSessionId] = useState('');

  const handleJoin = (event) => {
    event.preventDefault();
    if (!sessionInput.trim()) return;
    setSessionId(sessionInput.trim());
  };

  return (
    <div className="grid">
      <div className="card">
        <h2 className="section-title">Student Session</h2>
        <p className="badge">Logged in as {user?.name || 'Student'}</p>
        <form className="form" onSubmit={handleJoin}>
          <div>
            <label>Session ID</label>
            <input
              className="input"
              value={sessionInput}
              onChange={(e) => setSessionInput(e.target.value)}
              placeholder="Paste session ID"
              required
            />
          </div>
          <button className="button" type="submit">
            Join Session
          </button>
        </form>
        {sessionId && <p>Joined session: {sessionId}</p>}
      </div>

      <EmotionDetector sessionId={sessionId} />
    </div>
  );
};

export default StudentPage;
