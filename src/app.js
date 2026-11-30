import express from 'express';
import cors from 'cors';

import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';

import {
  errorMiddleware,
} from './middleware/error.middleware.js';

const app = express();

app.use(cors());

app.use(express.json());

app.use('/api/v1/health', healthRoutes);

app.use('/api/v1/auth', authRoutes);

app.use('/api/v1/users', userRoutes);

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use(errorMiddleware);

export default app;