/* Holt die Beispielpreise für Karte, Tabelle und Fernziele aus dem Preissystem von
   flughafen-muenchen.taxi und schreibt tools/preise.json. Danach: python3 tools/build.py
   Neu ausführen, wenn im Admin Preise geändert wurden:  bun tools/preise.ts  (nur Karte: bun tools/preise.ts karte) */
import { readFileSync, writeFileSync } from 'fs';
import { quote } from '../backend/src/lib/munich';
import { AIRPORT_ADDRESS } from '../backend/src/lib/airportAddress';
const da = (f: string) => new URL(f, import.meta.url).pathname;
/* Kartenziele: Gemeinden aus landkreis.json (Adresse wie in ORTE, site.js), dazu Flughafen und Ziele außerhalb */
const LK = JSON.parse(readFileSync(da('landkreis.json'), 'utf8'));
const A: Record<string, string> = { fs: 'Marienplatz, 85354 Freising', muc: 'Flughafen München Terminal 2, 85356 München-Flughafen', erd: 'Therme Erding, Thermenallee 1, 85435 Erding', are: 'Allianz Arena, 80939 München', hbf: 'München Hauptbahnhof, 80335 München', mes: 'Messe München, 81829 München' };
for (const z of LK.ziele) if (z.adr) A[z.id] = z.adr;
const bisher = JSON.parse(readFileSync(da('preise.json'), 'utf8'));
const nurKarte = process.argv.includes('karte'); // nur die Karte, Fernziele unverändert lassen
const wege: Record<string, Record<string, [number, number, number]>> = { fs: {}, muc: {} }, fern: [string, number][] = nurKarte ? bisher.fern : [], fehlt: string[] = [];
const jobs: (() => Promise<void>)[] = [];
for (const ab of ['fs', 'muc']) for (const z of Object.keys(A)) if (z !== ab) jobs.push(async () => {
  const q = await quote(A[ab], A[z], ''), o = LK.osrm[ab + '-' + z];
  wege[ab][z] = [q.preise.kombi, q.km, q.min];
  if (Math.abs(q.km - o) > Math.max(3, o * .25)) console.log('PRÜFEN', ab, A[z], 'Preissystem', q.km, 'km, Karte', o, 'km');
});
const ziel = (n: string) => n === 'Zürich' ? 'Zürich, Schweiz' : n === 'Günzburg, Legoland' ? 'Legoland Deutschland, 89312 Günzburg'
  : n + (/^(Innsbruck|Ischgl|Kaprun|Kitzbühel|Kufstein|Lech am|Linz|Mayrhofen|Salzburg|Seefeld|Wien|Zell am)/.test(n) ? ', Österreich' : ', Deutschland');
const alt = bisher.fern as [string, number][];
if (!nurKarte) for (const [n] of alt) jobs.push(async () => { try { const q = await quote(AIRPORT_ADDRESS, ziel(n), ''); fern.push([n, q.preise.kombi]); console.log(n, q.km, 'km', q.preise.kombi, '(bisher', alt.find((x) => x[0] === n)![1] + ')'); } catch (e) { fehlt.push(n + ' ' + e); } });
await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = jobs.shift());) await j(); }));
writeFileSync(da('preise.json'), JSON.stringify({ stand: new Date().toISOString().slice(0, 10), wege, fern: fern.sort((a, b) => a[0].localeCompare(b[0], 'de')) }, null, 1));
for (const ab in wege) console.log(ab, Object.entries(wege[ab]).map(([z, w]) => `${z} ${w[0]}€ ${w[1]}km ${w[2]}min`).join(' | ')); console.log('fehlt:', fehlt);
