import { Router, Request, Response } from 'express';
import { AddressError, clientIp, limiter, quote } from '../lib/munich';
import { fullAirportAddress } from '../lib/airportAddress';

/** POST /api/price-quote { von, nach } -> Festpreise je Fahrzeug, siehe lib/munich.ts */
const router = Router();
const zuViele = limiter(10 * 60_000, 40);

router.post('/', async (req: Request, res: Response) => {
  const von = fullAirportAddress(String(req.body?.von || '').trim().slice(0, 200));
  const nach = fullAirportAddress(String(req.body?.nach || '').trim().slice(0, 200));
  if (von.length < 3 || nach.length < 3) return res.status(400).json({ error: 'Bitte Abholort und Zielort angeben.' });
  const ip = clientIp(req);
  if (zuViele(ip)) return res.status(429).json({ error: 'Zu viele Anfragen. Bitte versuchen Sie es in einigen Minuten erneut.' });
  try {
    const { km_exact, ...q } = await quote(von, nach, ip);
    return res.json(q);
  } catch (e) {
    if (e instanceof AddressError) return res.status(404).json({ error: 'Adresse nicht gefunden.' });
    console.error('price-quote failed:', e);
    return res.status(502).json({ error: 'Preis konnte nicht berechnet werden.' });
  }
});

export default router;
