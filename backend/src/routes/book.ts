import { Router, Request, Response } from 'express';
import { AddressError, Quote, Vehicle, clientIp, config, limiter, munichPost, quote } from '../lib/munich';
import { fullAirportAddress } from '../lib/airportAddress';

/**
 * POST /api/book: Buchung von taxifreising.de.
 *
 * Gespeichert wird im System von flughafen-muenchen.taxi (Admin „Buchungen“, Mails, Kalender,
 * Fahrer). Die Notiz beginnt mit "[taxifreising.de]": daran erkennt es die Herkunft und
 * verschickt alle Kundenmails im Aussehen von TaxiFreising (services/mailBrand.ts dort).
 * Bezahlt wird im Fahrzeug (payment_method 'cash'), Karte/Firmenrechnung steht als Wunsch in der Notiz.
 */
const SOURCE_TAG = '[taxifreising.de]';
const TEL = '0151 4162 0000';
const router = Router();
const zuViele = limiter(60 * 60_000, 6);

const str = (v: unknown, max = 200) => String(v ?? '').trim().slice(0, max);
const int = (v: unknown, min: number, max: number) => Math.min(max, Math.max(min, parseInt(String(v), 10) || 0));
const DATUM = /^\d{4}-\d{2}-\d{2}$/, ZEIT = /^\d{2}:\d{2}$/;

/** Münchner Ortszeit -> UTC-Millisekunden (Sommer- und Winterzeit) */
function berlin(datum: string, zeit: string): number {
  const guess = Date.parse(`${datum}T${zeit}:00Z`);
  if (Number.isNaN(guess)) return NaN;
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date(guess)).map((x) => [x.type, x.value]));
  return guess - (Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`) - guess);
}

router.get('/config', async (_req: Request, res: Response) => {
  const c = await config().catch(() => null);
  res.json({ min_stunden: c?.minHours ?? 1.5 });
});

router.post('/', async (req: Request, res: Response) => {
  const b = req.body || {};
  const nein = (status: number, error: string, mehr = {}) => res.status(status).json({ success: false, error, ...mehr });
  const vorname = str(b.vorname, 80), nachname = str(b.nachname, 80), email = str(b.email, 160), phone = str(b.phone, 40);
  const von = fullAirportAddress(str(b.abholort)), nach = fullAirportAddress(str(b.zielort));
  const datum = str(b.abholdatum, 10), zeit = str(b.abholzeit, 5), rDatum = str(b.rueckfahrt_datum, 10), rZeit = str(b.rueckfahrt_zeit, 5);
  const personen = int(b.fahrgaeste, 1, 8);

  if (!(vorname || nachname) || !email || phone.replace(/\D/g, '').length < 6 || von.length < 3 || nach.length < 3) return nein(400, 'Bitte füllen Sie alle Pflichtfelder aus.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return nein(400, 'Bitte geben Sie eine gültige E-Mail-Adresse an.');
  if (!DATUM.test(datum) || !ZEIT.test(zeit)) return nein(400, 'Bitte wählen Sie Datum und Uhrzeit.');
  const start = berlin(datum, zeit);
  if (!(start > Date.now())) return nein(400, 'Diese Uhrzeit ist schon vorbei.');
  const hinrueck = !!(rDatum || rZeit);
  if (hinrueck && (!DATUM.test(rDatum) || !ZEIT.test(rZeit) || !(berlin(rDatum, rZeit) > start))) return nein(400, 'Die Rückfahrt muss nach der Hinfahrt liegen.');

  const ip = clientIp(req);
  try {
    const { minHours } = await config();
    if (start < Date.now() + minHours * 3600_000) {
      return nein(400, `Online buchen Sie mindestens ${String(minHours).replace('.', ',')} Stunden vorher. Für kurzfristige Fahrten rufen Sie uns bitte an: ${TEL}`);
    }
    let q: Quote;
    try { q = await quote(von, nach, ip); } catch (e) {
      if (e instanceof AddressError) return nein(400, 'Die Adresse wurde nicht gefunden. Bitte prüfen Sie Straße, Hausnummer und Ort.');
      throw e;
    }
    // 8 Personen passen nur ins Großraumtaxi, 5 bis 7 in den Van
    const vehicle: Vehicle = personen > 7 ? 'grossraumtaxi' : personen > 4 || str(b.fahrzeug, 10) === 'Van' ? 'van' : 'kombi';
    const preis = hinrueck ? q.hinrueck[vehicle].preis : q.preise[vehicle];
    // Gebucht wird nur zu dem Preis, den der Kunde gesehen hat (z. B. genaue Straße erst im zweiten Schritt)
    if (Math.abs(Number(b.preis) - preis) > 0.01 || b.preis == null) return nein(409, 'Der Preis hat sich geändert.', { preis });
    if (zuViele(ip)) return nein(429, `Zu viele Buchungen in kurzer Zeit. Bitte rufen Sie uns an: ${TEL}`);

    const sitze = ([['kindersitz_baby', 'Babyschale'], ['kindersitz_kinder', 'Kindersitz'], ['kindersitz_sitz', 'Sitzerhöhung']] as const)
      .map(([k, t]) => [int(b[k], 0, 4), t] as const).filter(([n]) => n).map(([n, t]) => `${n}× ${t}`);
    if (sitze.length && str(b.kinder_alter, 80)) sitze.push(`Alter: ${str(b.kinder_alter, 80)}`);
    const zahlung = str(b.zahlung, 30);
    const notiz = [SOURCE_TAG,
      str(b.anrede, 10) && `Anrede: ${str(b.anrede, 10)}`,
      zahlung === 'Karte' ? 'Zahlung: Karte im Fahrzeug gewünscht' : zahlung.startsWith('Rechnung') ? 'Zahlung: Rechnung (Firma) gewünscht' : '',
      str(b.anmerkungen, 1000)].filter(Boolean).join(' · ');

    const r = await munichPost('/bookings', {
      pickup_address: von, dropoff_address: nach,
      pickup_datetime: `${datum}T${zeit}:00`,
      vehicle_type: vehicle, passengers: personen,
      name: [vorname, nachname].filter(Boolean).join(' '), phone, email,
      flight_number: str(b.flugnummer, 20) || undefined,
      child_seat: sitze.length > 0, child_seat_details: sitze.length ? sitze.join(', ') : undefined,
      luggage_count: int(b.gepaeck, 0, 20),
      notes: notiz,
      distance_km: q.km_exact, duration_minutes: q.min,
      payment_method: 'cash', language: 'de',
      trip_type: hinrueck ? 'roundtrip' : 'oneway',
      return_datetime: hinrueck ? `${rDatum}T${rZeit}:00` : undefined,
    }, ip, 40_000).catch((e) => { console.error('book: keine Antwort von munich:', e); return null; });
    // Ohne Antwort kann die Buchung trotzdem gespeichert sein: nicht zum zweiten Versuch einladen
    if (!r) return nein(504, `Wir haben keine Rückmeldung vom Buchungssystem bekommen. Ihre Buchung ist vielleicht schon angekommen. Bitte buchen Sie nicht noch einmal, sondern rufen Sie uns kurz an: ${TEL}`);
    if (!r.ok || !r.data?.booking_number) {
      console.error('book: munich rejected', r.status, r.data);
      return nein(502, `Die Buchung konnte nicht gespeichert werden. Bitte rufen Sie uns an: ${TEL}`);
    }
    const bk = r.data.booking || {};
    return res.status(201).json({ success: true, buchungsnummer: r.data.booking_number, preis: bk.price ?? bk.total_price ?? preis, nacht: !!r.data.night_confirm });
  } catch (e) {
    console.error('book failed:', e);
    return nein(502, `Die Buchung konnte nicht gespeichert werden. Bitte rufen Sie uns an: ${TEL}`);
  }
});

export default router;
