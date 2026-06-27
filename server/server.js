import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import taskRoutes from './routes/taskRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

// Load env vars
dotenv.config();

// Connect to Database (or activate mock DB fallback)
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/tasks', taskRoutes);

// Root route check
app.get('/', (req, res) => {
  res.json({
    message: "Task Tracker API is running...",
    mode: global.isMockDatabase ? "Mock In-Memory DB" : "MongoDB Production DB"
  });
});

// Error handling middlewares
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`Database state: ${global.isMockDatabase ? 'Mock database array active' : 'Connected to MongoDB'}`);
});
