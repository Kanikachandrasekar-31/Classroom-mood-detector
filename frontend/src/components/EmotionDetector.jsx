import { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';

const DETECT_INTERVAL_MS = 2000;

const EmotionDetector = () => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);

  const [emotion, setEmotion] = useState('Detecting...');
  const [status, setStatus] = useState('Loading models...');
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const startCamera = async () => {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    };

    const loadModels = async () => {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceExpressionNet.loadFromUri('/models')
      ]);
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
    };

    const init = async () => {
      try {
        setError('');
        setStatus('Loading models...');
        await loadModels();
        if (!isMounted) return;
        setStatus('Starting camera...');
        await startCamera();
        if (!isMounted) return;
        setStatus('Detecting emotion');

        intervalRef.current = setInterval(detectEmotion, DETECT_INTERVAL_MS);
      } catch (err) {
        setError('Failed to start. Check camera permissions and model files.');
        setStatus('Error');
      }
    };

    init();

    return () => {
      isMounted = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  return (
    <div className="card">
      <h3 className="section-title">Live Emotion Capture</h3>
      <video ref={videoRef} className="video" muted playsInline />
      <h2 className="section-title" style={{ marginTop: '16px' }}>
        Detected Emotion: {emotion}
      </h2>
      <div className="status-chip">{status}</div>
      {error && <div className="alert">{error}</div>}
    </div>
  );
};

export default EmotionDetector;
