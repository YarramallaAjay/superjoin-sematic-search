import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDatabase } from './connection';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Initialize database connection
let dbInitialized = false;

async function initializeDB() {
  if (!dbInitialized) {
    try {
      await connectDatabase();
      dbInitialized = true;
      console.log('✅ Database connection initialized');
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
    }
  }
}

// Health check endpoint
app.get('/health', async (req, res) => {
  await initializeDB();
  res.json({ status: 'OK', message: 'Backend server is running' });
});

// API routes
app.use('/api/search', async (req, res, next) => {
  await initializeDB();
  next();
}, require('./routes/search'));

app.use('/api/workbooks', async (req, res, next) => {
  await initializeDB();
  next();
}, require('./routes/workbooks'));

app.use('/api/upload', async (req, res, next) => {
  await initializeDB();
  next();
}, require('./routes/upload'));

// Catch all handler
app.get('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

export default app;