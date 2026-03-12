import { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { submitEmotion } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const DETECT_INTERVAL_MS = 2500;

const StudentDashboard = () => {
  const { user } = useAuth();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const sessionRef = useRef('');

  const [sessionInput, setSessionInput] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [modelsReady, setModelsReady] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [emotion, setEmotion] = useState('Detecting...');
  const [status, setStatus] = useState('Load models to begin');
  const [error, setError] = useState('');

  useEffect(() => {
    sessionRef.current = sessionId;
  }, [sessionId]);

  useEffect(() => {
    let active = true;

    const loadModels = async () => {
      try {
        setStatus('Loading models...');
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceExpressionNet.loadFromUri('/models')
        ]);
        if (!active) return;
        setModelsReady(true);
        setStatus('Models ready');
      } catch (err) {
        setError('Model load failed. Ensure /public/models has the weights.');
        setStatus('Model load failed');
      }
    };

    loadModels();

    return () => {
      active = false;
      stopCamera(true);
    };
  }, []);

  const startCamera = async () => {
    if (!modelsReady) {
      setError('Models are not loaded yet.');
      return;
    }

    try {
      setError('');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
      setStatus('Camera running');
      startDetectionLoop();
    } catch (err) {
      setError('Camera access denied. Check browser permissions.');
      setStatus('Camera error');
    }
  };

  const stopCamera = (silent = false) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (!silent) {
      setCameraOn(false);
      setStatus('Camera stopped');
    }
  };

  const detectEmotion = async () => {
    if (!videoRef.current || videoRef.current.readyState < 2) return;

    const detection = await faceapi
      .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
      .withFaceExpressions();

    if (!detection || !detection.expressions) {
      setEmotion('No face detected');
      return;
    }

    const expressions = detection.expressions;
    const detectedEmotion = Object.keys(expressions).reduce((a, b) =>
      expressions[a] > expressions[b] ? a : b
    );

    setEmotion(detectedEmotion);

    const activeSessionId = sessionRef.current;
    if (activeSessionId) {
      try {
        await submitEmotion({
          sessionId: activeSessionId,
          studentId: user?.id,
          emotion: detectedEmotion
        });
        setStatus('Emotion sent');
      } catch (err) {
        setStatus('Failed to send emotion');
      }
    }
  };

  const startDetectionLoop = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(detectEmotion, DETECT_INTERVAL_MS);
  };

  const handleJoin = (event) => {
    event.preventDefault();
    if (!sessionInput.trim()) return;
    setSessionId(sessionInput.trim());
  };

  return (
    <div className="grid">
      <div className="card">
        <h2 className="section-title">Student Dashboard</h2>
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
        <div className="grid" style={{ marginTop: '16px' }}>
          <button className="button" onClick={startCamera} disabled={cameraOn}>
            Start Camera
          </button>
          <button className="button secondary" onClick={() => stopCamera(false)} disabled={!cameraOn}>
            Stop Camera
          </button>
        </div>
        <div style={{ marginTop: '16px' }}>
          <div className="status-chip">{status}</div>
          {error && <div className="alert">{error}</div>}
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Live Camera Feed</h3>
        <video ref={videoRef} className="video" muted playsInline />
        <h2 className="section-title" style={{ marginTop: '16px' }}>
          Detected Emotion: {emotion}
        </h2>
        <p className="badge">{cameraOn ? 'Camera Running' : 'Camera Stopped'}</p>
      </div>
    </div>
  );
};

export default StudentDashboard;
