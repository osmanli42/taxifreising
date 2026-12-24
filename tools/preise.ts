/* Holt die Beispielpreise für Karte, Tabelle und Fernziele aus dem Preissystem von
   flughafen-muenchen.taxi und schreibt tools/preise.json. Danach: python3 tools/build.py
   Neu ausführen, wenn im Admin Preise geändert wurden:  bun tools/preise.ts */
import { readFileSync, writeFileSync } from 'fs';
import { quote } from '../backend/src/lib/munich';
import { AIRPORT_ADDRESS } from '../backend/src/lib/airportAddress';
const da = (f: string) => new URL(f, import.meta.url).pathname;
const A: Record<string, string> = { fs: 'Marienplatz, 85354 Freising', muc: AIRPORT_ADDRESS, hbm: 'Rathausplatz 1, 85399 Hallbergmoos', neu: 'Bahnhofstraße, 85375 Neufahrn bei Freising', moo: 'Stadtplatz, 85368 Moosburg an der Isar', erd: 'Therme Erding, Thermenallee 1, 85435 Erding', are: 'Allianz Arena, 80939 München', hbf: 'München Hauptbahnhof, 80335 München', mes: 'Messe München, 81829 München' };
const wege: Record<string, Record<string, number>> = { fs: {}, muc: {} }, fern: [string, number][] = [], fehlt: string[] = [];
const jobs: (() => Promise<void>)[] = [];
for (const ab of ['fs', 'muc']) for (const z of Object.keys(A)) if (z !== ab) jobs.push(async () => { wege[ab][z] = (await quote(A[ab], A[z], '')).preise.kombi; });
const ziel = (n: string) => n === 'Zürich' ? 'Zürich, Schweiz' : n === 'Günzburg, Legoland' ? 'Legoland Deutschland, 89312 Günzburg'
  : n + (/^(Innsbruck|Ischgl|Kaprun|Kitzbühel|Kufstein|Lech am|Linz|Mayrhofen|Salzburg|Seefeld|Wien|Zell am)/.test(n) ? ', Österreich' : ', Deutschland');
const alt = JSON.parse(readFileSync(da('preise.json'), 'utf8')).fern as [string, number][];
for (const [n] of alt) jobs.push(async () => { try { const q = await quote(AIRPORT_ADDRESS, ziel(n), ''); fern.push([n, q.preise.kombi]); console.log(n, q.km, 'km', q.preise.kombi, '(bisher', alt.find((x) => x[0] === n)![1] + ')'); } catch (e) { fehlt.push(n + ' ' + e); } });
await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = jobs.shift());) await j(); }));
writeFileSync(da('preise.json'), JSON.stringify({ stand: new Date().toISOString().slice(0, 10), wege, fern: fern.sort((a, b) => a[0].localeCompare(b[0], 'de')) }, null, 1));
console.log(JSON.stringify(wege), 'fehlt:', fehlt);
