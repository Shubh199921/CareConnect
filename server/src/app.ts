import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import { ENV } from './config/env';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimiter';

export const createApp = () => {
  const app = express();

  // Trust Render / reverse proxy for accurate client IP rate limiting
  app.set('trust proxy', 1);

  // Security Headers with CSP configured for Leaflet, OpenStreetMap tiles, Google Fonts & PDF canvas
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://unpkg.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https://*.tile.openstreetmap.org', 'https://unpkg.com'],
          connectSrc: ["'self'", 'https:'],
        },
      },
    })
  );

  // CORS Configuration
  app.use(
    cors({
      origin: [ENV.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  if (ENV.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // API Rate Limiting & Routes
  app.use('/api', apiLimiter);
  app.use('/api', routes);

  // Explicit 404 JSON for unmatched /api/* endpoints
  app.use('/api', (req, res) => {
    res.status(404).json({
      success: false,
      message: `API endpoint ${req.method} ${req.originalUrl} does not exist`,
    });
  });

  // Serve built React frontend (client/dist) when available (single-service Render deployment)
  const clientDistPath = path.resolve(__dirname, '../../client/dist');
  const clientIndexHtml = path.join(clientDistPath, 'index.html');
  if (ENV.NODE_ENV !== 'test' && fs.existsSync(clientIndexHtml)) {
    app.use(express.static(clientDistPath));
    app.get('*', (_req, res) => {
      res.sendFile(clientIndexHtml);
    });
  } else {
    app.use((req, res) => {
      res.status(404).json({
        success: false,
        message: `Endpoint ${req.method} ${req.url} does not exist`,
      });
    });
  }

  // Centralized Error Handling Middleware
  app.use(errorHandler);

  return app;
};
