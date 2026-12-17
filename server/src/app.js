import express from 'express';
import cors from 'cors';
import subscriptionRoutes from './routes/subscriptionRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  app.use(cors({ origin: allowedOrigin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'subtrack-api' });
  });

  app.use('/api/subscriptions', subscriptionRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
