# AI Classroom Mood Detector Backend

Backend API for collecting emotion data, aggregating classroom mood analytics, and sending real-time updates to the teacher dashboard.

## Quick Start

1. Create `.env` from `.env.example` and update values as needed.
2. Install dependencies:

```bash
npm install
```

3. Run in development mode:

```bash
npm run dev
```

## Socket.io Events

- `join_session` (client -> server): `{ sessionId }`
- `emotion_update` (server -> client): `{ sessionId, analytics }`
- `confusion_alert` (server -> client): `{ sessionId, confusionPercent, threshold, message }`

## Health Check

`GET /health`
