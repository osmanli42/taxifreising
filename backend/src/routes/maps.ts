import { Router, Request, Response } from 'express';

/**
 * Adressvorschläge für taxifreising.de über die Maps-Endpunkte von
 * flughafen-muenchen.taxi (Server zu Server). Der Browser spricht nie direkt mit Google,
 * im Frontend liegt kein API-Schlüssel und es ist keine Cookie-Einwilligung nötig.
 *
 *   GET  /api/maps/autocomplete?input=...&sessiontoken=...
 *   GET  /api/maps/place-details?place_id=...&sessiontoken=...
 */
const MUNICH_API = (process.env.MUNICH_API_URL || 'https://flughafen-muenchen.taxi/api').replace(/\/$/, '');
const router = Router();

const WINDOW_MS = 10 * 60_000;
const hits = new Map<string, number[]>();
function limited(req: Request, kind: string, max: number): boolean {
  const xff = String(req.headers['x-forwarded-for'] || '');
  const key = `${kind}|${xff.split(',')[0].trim() || req.socket.remoteAddress || ''}`;
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.delete(hits.keys().next().value as string);
  return list.length > max;
}
function token(v: unknown): string | null {
  return typeof v === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(v) ? v : null;
}
async function get(path: string, params: Record<string, string>): Promise<{ ok: boolean; data: any }> {
  const url = new URL(`${MUNICH_API}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const r = await fetch(url.toString(), { signal: AbortSignal.timeout(6000) });
  return { ok: r.ok, data: await r.json().catch(() => null) };
}

router.get('/autocomplete', async (req: Request, res: Response) => {
  const input = String(req.query.input || '').trim().slice(0, 120);
  if (input.length < 3) return res.json({ predictions: [] });
  if (limited(req, 'ac', 150)) return res.status(429).json({ predictions: [] });
  const params: Record<string, string> = { input, language: 'de' };
  const t = token(req.query.sessiontoken);
  if (t) params.sessiontoken = t;
  try {
    const r = await get('/maps/autocomplete', params);
    const preds = Array.isArray(r.data?.predictions) ? r.data.predictions : [];
    return res.json({
      predictions: preds.slice(0, 6).map((p: any) => ({
        place_id: p.place_id,
        description: p.description,
        main: p.structured_formatting?.main_text || p.description,
        secondary: p.structured_formatting?.secondary_text || '',
      })),
    });
  } catch {
    return res.json({ predictions: [] });
  }
});

router.get('/place-details', async (req: Request, res: Response) => {
  const placeId = String(req.query.place_id || '');
  if (!/^[A-Za-z0-9_-]{10,600}$/.test(placeId)) return res.status(400).json({ error: 'place_id required' });
  if (limited(req, 'pd', 60)) return res.status(429).json({ error: 'rate' });
  const params: Record<string, string> = { place_id: placeId, language: 'de' };
  const t = token(req.query.sessiontoken);
  if (t) params.sessiontoken = t;
  try {
    const { ok, data: d } = await get('/maps/place-details', params);
    if (!ok || !d?.formatted_address) return res.status(404).json({ error: 'not found' });
    // Betriebe (Hotel, Terminal ...): Namen voranstellen, damit der Fahrer ihn sieht
    let address: string = d.formatted_address;
    if (d.is_establishment && d.name && !address.toLowerCase().includes(String(d.name).toLowerCase())) {
      address = `${d.name}, ${address}`;
    }
    return res.json({ address, is_specific: !!d.is_specific });
  } catch {
    return res.status(502).json({ error: 'failed' });
  }
});

export default router;
