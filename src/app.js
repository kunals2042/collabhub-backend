import express from 'express';
import cors from 'cors';
import uploadRoutes from './routes/upload.routes.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import creatorRoutes from './routes/creator.routes.js';
import businessRoutes from './routes/business.routes.js';

import {
  errorMiddleware,
} from './middleware/error.middleware.js';

const app = express();

app.use(cors());

app.use(express.json());

app.use('/api/v1/health', healthRoutes);

app.use('/api/v1/auth', authRoutes);

app.use('/api/v1/users', userRoutes);

app.use('/api/v1/creators', creatorRoutes);

app.use('/api/v1/businesses', businessRoutes);
app.use('/api/v1/uploads', uploadRoutes);
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use(errorMiddleware);

export default app;