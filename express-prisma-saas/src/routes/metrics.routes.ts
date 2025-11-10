import { Router } from 'express';
import { metrics } from '../utils/metrics';

const router = Router();

router.get('/metrics', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send(`
# HELP http_requests_total Total HTTP requests
# TYPE http_requests_total counter
http_requests_total ${metrics.httpRequests}

# HELP http_errors_total Total HTTP errors
# TYPE http_errors_total counter
http_errors_total ${metrics.httpErrors}

# HELP active_connections Current active connections
# TYPE active_connections gauge
active_connections ${metrics.activeConnections}
  `);
});

export default router;
