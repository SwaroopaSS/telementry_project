import express, { Request, Response } from 'express';
import cors from 'cors';
import { getLatestSnapshot } from './simulator';

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors());
app.use(express.json());

// Simple request logger
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.get('/api/dashboard', (_req: Request, res: Response) => {
  try {
    const snapshot = getLatestSnapshot();
    res.json(snapshot);
  } catch (err) {
    console.error('Failed to build dashboard snapshot', err);
    res.status(500).json({ message: 'Internal server error while generating telemetry snapshot' });
  }
});

app.listen(PORT, () => {
  console.log(`Telemetry backend listening on http://localhost:${PORT}`);
  console.log(`Dashboard endpoint: http://localhost:${PORT}/api/dashboard`);
});
