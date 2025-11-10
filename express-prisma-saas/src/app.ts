import express from 'express';
import cors from 'cors';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';
import morgan from 'morgan';

import apiRoutes from './routes';
import { errorHandler } from './middleware/errorHandler';
import { metricsMiddleware } from './middleware/metricsMiddleware';
import { securityHeaders, preventParamPollution, limiter } from './middleware/securityMiddleware';
import { swaggerSpec } from './config/swagger';

const app = express();

app.use(metricsMiddleware);
app.use(securityHeaders);
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(compression());
app.use(preventParamPollution);
app.use('/api/', limiter);

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
  },
  customCss: '.swagger-ui .topbar { display: none }',
}));

// Alternative Swagger documentation
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

// API Routes
app.use('/api', apiRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found',
    path: req.path,
  });
});

// Error handler
app.use(errorHandler);

export default app;
