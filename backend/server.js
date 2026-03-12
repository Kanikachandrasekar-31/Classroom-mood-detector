
require('dotenv').config();

const mongoose = require('mongoose');
const http = require('http');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { env } = require('./config/env');
const errorHandler = require('./middleware/errorHandler');
const { initSocket } = require('./sockets/socket');

const authRoutes = require('./routes/authRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const emotionRoutes = require('./routes/emotionRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();

const corsOptions = {
  origin: [
    "http://localhost:3000",
    "http://localhost:5174"
  ],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/session', sessionRoutes);
app.use('/api/emotion', emotionRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use(errorHandler);



const server = http.createServer(app);
initSocket(server);

const connectMongo = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

const startServer = async () => {
  await connectMongo();
  server.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
};


startServer();
