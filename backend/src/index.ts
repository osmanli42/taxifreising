import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'crypto';
import { initializeDatabase, query, run } from './db';
import inquiriesRouter from './routes/inquiries';
import mapsRouter from './routes/maps';
import priceQuoteRouter from './routes/priceQuote';
import bookRouter from './routes/book';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4002;

app.use(cors({
  origin: function(origin, callback) {
    if (!origin) return callback(null, true);
    if (origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
      return callback(null, true);
    }
    const allowed = [
      'https://taxifreising.de',
      'https://www.taxifreising.de',
    ];
    if (allowed.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', async (req, res) => {
  try {
    const stuck = await query<{ n: number }>(
      `SELECT COUNT(*) AS n FROM tf_inquiries WHERE status='new' AND dismissed_at IS NULL AND created_at <= NOW() - INTERVAL 2 HOUR`
    );
    res.json({ status: 'ok', db: true, stuck_inquiries: stuck[0].n, timestamp: new Date().toISOString() });
  } catch (err: any) {
    res.status(500).json({ status: 'fail', db: false, error: err.message, timestamp: new Date().toISOString() });
  }
});

// Admin (flughafen-muenchen.taxi → System tab, "Sıfırla") hides inquiries that were
// deliberately left unanswered from the health warning — without deleting them or
// changing their status. This backend has no admin login, so it is protected by a shared
// secret; with no secret configured the endpoint is off (never "undefined === undefined").
app.post('/api/admin/inquiries/dismiss-stuck', async (req, res) => {
  try {
    const secret = process.env.ADMIN_DISMISS_SECRET || '';
    const given = String(req.headers['x-admin-secret'] || '');
    const ok = secret.length >= 16 && given.length === secret.length
      && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(secret));
    if (!ok) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const result = await run(
      `UPDATE tf_inquiries SET dismissed_at = NOW() WHERE status='new' AND dismissed_at IS NULL AND created_at <= NOW() - INTERVAL 2 HOUR`
    );
    res.json({ success: true, dismissed: result.affectedRows });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/admin/quote/:token', (req, res) => {
  const siteUrl = process.env.SITE_URL || 'http://localhost:4002';
  res.redirect(`${siteUrl}/admin-quote.html?token=${req.params.token}`);
});

app.use('/api/inquiries', inquiriesRouter);
app.use('/api/maps', mapsRouter);
app.use('/api/price-quote', priceQuoteRouter);
app.use('/api/book', bookRouter);

app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Taxi Freising API running on port ${PORT}`);
  initializeDatabase()
    .then(() => console.log('Database ready.'))
    .catch((err) => console.error('Database init warning:', err.message));
});

export default app;
