import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  createSession,
  startSession,
  endSession,
  getSessionAnalytics
} from '../services/api';
import EmotionDistributionChart from '../components/EmotionDistributionChart';
import EngagementTrendChart from '../components/EngagementTrendChart';
import ConfusionLevelChart from '../components/ConfusionLevelChart';
import StatCard from '../components/StatCard';

const POLL_INTERVAL_MS = 5000;

const TeacherDashboard = () => {
  const { user } = useAuth();

  const [sessionName, setSessionName] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  const refreshAnalytics = async () => {
    if (!sessionId) return;
    try {
      const data = await getSessionAnalytics(sessionId);
      setAnalytics(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch analytics');
    }
  };

  const handleCreate = async () => {
    if (!sessionName.trim()) return;
    setError('');
    setStatus('');
    try {
      const data = await createSession(sessionName.trim());
      setSessionId(data._id);
      setIsActive(data.isActive || false);
      setStatus('Session created');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create session');
    }
  };

  const handleStart = async () => {
    if (!sessionId) return;
    setError('');
    setStatus('');
    try {
      await startSession(sessionId);
      setIsActive(true);
      setStatus('Session started');
      refreshAnalytics();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start session');
    }
  };

  const handleEnd = async () => {
    if (!sessionId) return;
    setError('');
    setStatus('');
    try {
      const sessionData = await endSession(sessionId);
      setIsActive(false);
      setStatus('Session ended');

      const snapshot = await getSessionAnalytics(sessionId);
      setHistory((prev) => [
        {
          id: sessionId,
          name: sessionName || sessionData.sessionName || 'Session',
          endedAt: sessionData.endTime || new Date().toISOString(),
          analytics: snapshot
        },
        ...prev
      ]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to end session');
    }
  };

  useEffect(() => {
    if (!sessionId || !isActive) return undefined;

    refreshAnalytics();
    const id = setInterval(refreshAnalytics, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [sessionId, isActive]);

  const distribution = analytics?.distribution || null;
  const distributionCounts = analytics?.distributionCounts || {};
  const timeline = analytics?.timeline || [];

  const confusionPercent = analytics?.confusionPercent ?? 0;
  const engagementScore = analytics?.engagementScore ?? 0;

  const confusionAlert = useMemo(
    () => (confusionPercent >= 35 ? `Confusion alert: ${confusionPercent}%` : ''),
    [confusionPercent]
  );

  return (
    <div className="grid">
      <div className="card">
        <h2 className="section-title">Teacher Dashboard</h2>
        <p className="badge">Logged in as {user?.name || 'Teacher'}</p>
        <div className="form">
          <div>
            <label>Session Name</label>
            <input
              className="input"
              value={sessionName}
              onChange={(e) => setSessionName(e.target.value)}
              placeholder="Morning Science"
            />
          </div>
          <button className="button" onClick={handleCreate}>
            Create Session
          </button>
          {sessionId && (
            <div>
              <label>Session ID</label>
              <div className="badge">{sessionId}</div>
            </div>
          )}
          <div className="grid">
            <button className="button" onClick={handleStart} disabled={!sessionId || isActive}>
              Start Session
            </button>
            <button className="button secondary" onClick={handleEnd} disabled={!sessionId || !isActive}>
              End Session
            </button>
          </div>
          <button className="button secondary" onClick={refreshAnalytics} disabled={!sessionId}>
            Refresh Analytics
          </button>
          {status && <div className="status-chip">{status}</div>}
          {error && <div className="alert">{error}</div>}
          {confusionAlert && <div className="alert">{confusionAlert}</div>}
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Live Snapshot</h3>
        <div className="stat-grid">
          <StatCard label="Total Samples" value={analytics?.totalSamples ?? '-'} />
          <StatCard label="Engagement Score" value={`${engagementScore}%`} />
          <StatCard label="Confusion Level" value={`${confusionPercent}%`} />
        </div>
        <div className="stat-grid" style={{ marginTop: '16px' }}>
          <StatCard label="Engaged" value={distributionCounts.engaged ?? 0} />
          <StatCard label="Confused" value={distributionCounts.confused ?? 0} />
          <StatCard label="Bored" value={distributionCounts.bored ?? 0} />
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Mood Distribution</h3>
        <EmotionDistributionChart distribution={distribution} />
      </div>

      <div className="card">
        <h3 className="section-title">Engagement Trend</h3>
        <EngagementTrendChart timeline={timeline} />
      </div>

      <div className="card">
        <h3 className="section-title">Confusion Level</h3>
        <ConfusionLevelChart confusionPercent={confusionPercent} />
      </div>

      <div className="card">
        <h3 className="section-title">Previous Sessions</h3>
        {history.length === 0 && <p>No previous sessions yet.</p>}
        <div className="grid">
          {history.map((session) => (
            <div className="card" key={session.id}>
              <h4>{session.name}</h4>
              <p className="badge">Ended: {new Date(session.endedAt).toLocaleString()}</p>
              <EmotionDistributionChart distribution={session.analytics?.distribution} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
