/* Lokale Vorschau: liefert frontend/ aus und beantwortet /api.
   Adressen und Strecken sind echt (nur Lesen), Anfragen werden NICHT verschickt und nicht gespeichert.
   Start: bun tools/vorschau.ts */
import express from '../backend/node_modules/express';
import mapsRouter from '../backend/src/routes/maps';
import priceQuoteRouter from '../backend/src/routes/priceQuote';
import bookRouter from '../backend/src/routes/book';

const app = express();
let letzte: any = null;
app.use(express.json());
app.use((_q: any, r: any, n: any) => { r.set('Cache-Control', 'no-cache'); n(); });
app.use('/api/maps', mapsRouter);
app.use('/api/price-quote', priceQuoteRouter);
/* Buchen: nur wenn MUNICH_API_URL auf ein lokales Testsystem zeigt, läuft die echte Kette. Sonst simuliert. */
const testsystem = /^http:\/\/(localhost|127\.0\.0\.1)/.test(process.env.MUNICH_API_URL || '');
if (!testsystem) app.post('/api/book', (req: any, res: any) => {
  letzte = req.body;
  if (req.body.nachname === 'Fehlertest') return res.status(502).json({ success: false, error: 'Die Buchung konnte nicht gespeichert werden. Bitte rufen Sie uns an: 0151 4162 0000' });
  if (req.body.nachname === 'Preistest' && req.body.preis !== 99) return res.status(409).json({ success: false, error: 'Preis', preis: 99 });
  console.log('Test-Buchung (nicht verschickt):', JSON.stringify(req.body));
  setTimeout(() => res.status(201).json({ success: true, buchungsnummer: 'TEST-0000', preis: req.body.preis, nacht: req.body.nachname === 'Nachttest' }), 400);
});
app.use('/api/book', bookRouter);

const probe = { anrede: 'Frau', vorname: 'Katrin', nachname: 'Beispiel', email: 'katrin@example.com', phone: '0151 0000000', abholort: 'Obere Hauptstraße 2, 85354 Freising', zielort: 'Flughafen München, Terminal 2', abholdatum: '2027-01-15', abholzeit: '08:00', fahrgaeste: 2, gepaeck: 2, fahrzeug: 'Kombi', flugnummer: 'LH 1234', anmerkungen: 'Zahlung: Karte', kindersitz_kinder: 1, status: 'new', quoted_price: '45.00' };
app.post('/api/inquiries', (req: any, res: any) => {
  letzte = req.body;
  if (req.body.nachname === 'Fehlertest') return res.status(500).json({ success: false, error: 'Test' });
  console.log('Test-Anfrage (nicht verschickt):', JSON.stringify(req.body));
  setTimeout(() => res.json({ success: true, test: true }), 400);
});
app.get('/api/vorschau/letzte', (_q: any, r: any) => r.json(letzte));
const mitToken = (r: any, t: string, extra = {}) => (t === 'test' ? r.json({ ...probe, ...extra }) : r.status(404).json({ error: 'not found' }));
app.get('/api/inquiries/quote/:t', (q: any, r: any) => mitToken(r, q.params.t));
app.get('/api/inquiries/quote-data/:t', (q: any, r: any) => mitToken(r, q.params.t, { status: 'quoted' }));
app.post('/api/inquiries/quote/:t', (_q: any, r: any) => r.json({ success: true }));
app.post('/api/inquiries/confirm/:t', (_q: any, r: any) => r.json({ success: true }));
app.use('/api', (_q: any, r: any) => r.status(404).json({ error: 'not found' }));
app.use(express.static(new URL('../frontend', import.meta.url).pathname));

const port = Number(process.env.PORT) || 3180;
app.listen(port, '127.0.0.1', () => console.log(`Vorschau: http://localhost:${port}`));
