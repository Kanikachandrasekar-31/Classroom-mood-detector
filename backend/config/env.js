const dotenv = require('dotenv');

dotenv.config();

const env = {
  PORT: parseInt(process.env.PORT, 10) || 5000,
  MONGO_URI: process.env.MONGO_URI || 'mongodb+srv://24104107_db_user:jnkTi1SxywSsP7H2@cluster4.zb9nid0.mongodb.net/?appName=Cluster4',
  JWT_SECRET: process.env.JWT_SECRET || 'dev_secret_change_me',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  CONFUSION_THRESHOLD: parseFloat(process.env.CONFUSION_THRESHOLD || '35'),
  ANALYTICS_WINDOW_MINUTES: parseInt(process.env.ANALYTICS_WINDOW_MINUTES || '30', 10)
};

module.exports = { env };
