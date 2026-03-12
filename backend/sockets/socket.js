const { Server } = require('socket.io');
const { env } = require('../config/env');

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN,
      methods: ['GET', 'POST'],
      credentials: env.CORS_ORIGIN !== '*'
    }
  });

  io.on('connection', (socket) => {
    socket.on('join_session', ({ sessionId }) => {
      if (sessionId) {
        socket.join(sessionId);
      }
    });

    socket.on('leave_session', ({ sessionId }) => {
      if (sessionId) {
        socket.leave(sessionId);
      }
    });

    socket.on('disconnect', () => {
      // No-op for now
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

module.exports = { initSocket, getIO };
