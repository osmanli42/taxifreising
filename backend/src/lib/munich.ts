import type { Request } from 'express';
import { distanceAddress } from './airportAddress';

/**
 * Preise und Buchungen kommen aus dem System von flughafen-muenchen.taxi (Server zu Server):
 * Entfernung über Google, Festpreisrouten, Pflichtfahrgebiet, PLZ-Zuschlag, Rückfahrtrabatt.
 * Der hier gezeigte Preis ist deshalb derselbe, der später in der Buchung steht.
 */
export const MUNICH_API = (process.env.MUNICH_API_URL || 'https://flughafen-muenchen.taxi/api').replace(/\/$/, '');
export const VEHICLES = ['kombi', 'van', 'grossraumtaxi'] as const;
export type Vehicle = (typeof VEHICLES)[number];
export interface Quote {
  km: number; km_exact: number; min: number | null; fest: boolean;
  preise: Record<Vehicle, number>;                                   // einfache Fahrt
  hinrueck: Record<Vehicle, { preis: number; rabatt: number }>;      // Hin- und Rückfahrt zusammen
}
export class AddressError extends Error {}

export function clientIp(req: Request): string {
  const xff = String(req.headers['x-forwarded-for'] || '');
  return xff.split(',')[0].trim() || req.socket.remoteAddress || '';
}

/** Höchstens `max` Aufrufe je Schlüssel im Zeitfenster. true = zu viele */
export function limiter(windowMs: number, max: number): (key: string) => boolean {
  const hits = new Map<string, number[]>();
  return (key) => {
    const now = Date.now();
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
    list.push(now);
    hits.set(key, list);
    if (hits.size > 5000) hits.delete(hits.keys().next().value as string);
    return list.length > max;
  };
}

const PRIVATE = /^(127\.|::1$|::ffff:127\.|10\.|192\.168\.)/;
export async function munichPost(path: string, body: unknown, ip: string, timeout = 15000): Promise<{ ok: boolean; status: number; data: any }> {
  const r = await fetch(`${MUNICH_API}${path}`, {
    method: 'POST',
    // Besucher-IP weiterreichen (die Tariflogik dort hängt davon ab). Ohne echte IP eine private angeben,
    // sonst zählt dort der Standort unseres Servers.
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': !ip || PRIVATE.test(ip) ? '10.0.0.1' : ip },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeout),
  });
  return { ok: r.ok, status: r.status, data: await r.json().catch(() => null) };
}
async function getJson(path: string): Promise<any> {
  const r = await fetch(`${MUNICH_API}${path}`, { signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
}

// Einstellungen aus dem Admin von flughafen-muenchen.taxi, 10 Minuten gemerkt
interface Config { minHours: number; plz: Map<string, number>; discount: Record<string, number>; pgDiscount: boolean }
let cfg: { ts: number; data: Config } | null = null;
export async function config(): Promise<Config> {
  if (cfg && Date.now() - cfg.ts < 10 * 60_000) return cfg.data;
  try {
    const [s, rows, prices, pg] = await Promise.all([getJson('/settings'), getJson('/plz-surcharges'), getJson('/prices'), getJson('/pflichtgebiet')]);
    const h = parseFloat(String(s?.min_advance_hours ?? '').replace(',', '.'));
    const p = pg?.config ?? pg;
    cfg = {
      ts: Date.now(),
      data: {
        minHours: h > 0 ? h : 1.5,
        plz: new Map(s?.plz_surcharge_enabled === '1' && Array.isArray(rows) ? rows.map((x: any) => [String(x.plz), Number(x.surcharge) || 0]) : []),
        discount: Object.fromEntries((Array.isArray(prices) ? prices : []).map((x: any) => [x.vehicle_type, Number(x.roundtrip_discount) || 0])),
        pgDiscount: p?.roundtrip_discount_enabled === undefined ? true : !!Number(p.roundtrip_discount_enabled),
      },
    };
  } catch (e) {
    // Ohne je geladene Werte lieber kein Preis als ein zu niedriger
    if (!cfg) throw e;
    console.error('munich config refresh failed:', e);
  }
  return cfg!.data;
}

const up = (n: number) => Math.ceil(n * 2 - 1e-9) / 2; // dort wird auf 0,50 € aufgerundet
const cache = new Map<string, { ts: number; data: Quote }>();
/** Festpreis für eine Strecke. AddressError, wenn die Strecke nicht gefunden wird. */
export async function quote(von: string, nach: string, ip: string): Promise<Quote> {
  const key = `${ip}|${von}|${nach}`.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.ts < 30 * 60_000) return hit.data;
  const [c, dist] = await Promise.all([
    config(),
    munichPost('/maps/distance', { origin: distanceAddress(von), destination: distanceAddress(nach) }, ip),
  ]);
  const km = dist.data?.distance_km;
  if (dist.status >= 500 && !dist.data?.error) throw new Error(`distance ${dist.status}`);
  if (!dist.ok || typeof km !== 'number' || !(km > 0)) throw new AddressError('not found');
  const q = await Promise.all(VEHICLES.map((v) => munichPost('/bookings/calculate-price',
    { vehicle_type: v, distance_km: km, pickup_address: von, dropoff_address: nach, price_only: true }, ip)));
  const bad = q.find((x) => !x.ok || typeof x.data?.total_price !== 'number');
  if (bad) throw new Error(`calculate-price ${bad.status}`);
  const plus = c.plz.get(von.match(/\b(\d{5})\b/)?.[1] || '') || 0;
  const preise = {} as Quote['preise'], hinrueck = {} as Quote['hinrueck'];
  VEHICLES.forEach((v, i) => {
    const d = q[i].data, one = d.total_price + plus;
    const rabatt = d.pflichtgebiet && !d.fixed_route && !c.pgDiscount ? 0 : c.discount[v] || 0;
    preise[v] = up(one);
    hinrueck[v] = { preis: up(one * 2 * (1 - rabatt / 100)), rabatt };
  });
  const data: Quote = { km: Math.round(km * 10) / 10, km_exact: km, min: dist.data.duration_minutes == null ? null : Math.round(dist.data.duration_minutes), fest: !!q[0].data.fixed_route, preise, hinrueck };
  if (cache.size >= 2000) cache.delete(cache.keys().next().value as string);
  cache.set(key, { ts: Date.now(), data });
  return data;
}
