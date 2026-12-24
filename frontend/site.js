/* taxifreising.de: Buchung, Preisrechner, Adressvorschläge. Quelle: tools/site.js, gebaut mit tools/build.py */
(() => {
'use strict';
const D = {"fs":{"bf":[0.7,2],"wst":[1.6,4],"kli":[1.3,4],"muc":[11.0,15],"t1":[12.9,17],"hbm":[11.8,17],"neu":[14.9,18],"ech":[19.5,19],"moo":[18.2,20],"erd":[25.1,26],"gar":[18.9,21],"ush":[23.7,22],"are":[30.9,25],"mes":[46.7,34],"hbf":[40.0,37],"mar":[39.9,39],"dac":[33.2,30],"lan":[39.5,32]},"bf":{"fs":[1.7,4],"wst":[1.8,3],"kli":[2.1,4],"muc":[10.4,13],"t1":[12.3,16],"hbm":[11.2,15],"neu":[14.3,17],"ech":[18.9,17],"moo":[18.1,19],"erd":[29.5,25],"gar":[18.3,19],"ush":[23.1,20],"are":[30.3,24],"mes":[46.1,32],"hbf":[39.4,35],"mar":[39.3,37],"dac":[32.6,28],"lan":[41.4,30]},"wst":{"fs":[2.3,5],"bf":[1.8,4],"kli":[2.7,6],"muc":[12.0,16],"t1":[13.8,18],"hbm":[12.7,18],"neu":[13.9,19],"ech":[20.4,20],"moo":[19.6,22],"erd":[26.5,27],"gar":[19.8,22],"ush":[24.6,23],"are":[31.8,26],"mes":[47.7,35],"hbf":[40.9,38],"mar":[40.8,40],"dac":[34.1,30],"lan":[43.0,33]},"kli":{"fs":[1.2,3],"bf":[1.8,4],"wst":[2.4,4],"muc":[12.0,16],"t1":[16.3,18],"hbm":[12.7,18],"neu":[15.9,19],"ech":[20.5,20],"moo":[18.5,20],"erd":[25.4,26],"gar":[19.8,22],"ush":[24.6,23],"are":[31.8,27],"mes":[47.7,35],"hbf":[41.0,38],"mar":[40.8,40],"dac":[34.2,31],"lan":[39.8,32]},"muc":{"fs":[12.0,16],"bf":[10.6,13],"wst":[12.1,16],"kli":[12.4,17],"t1":[3.1,5],"hbm":[10.4,14],"neu":[14.0,16],"ech":[18.5,16],"moo":[25.4,24],"erd":[17.8,17],"gar":[17.9,18],"ush":[22.7,20],"are":[29.9,23],"mes":[45.8,32],"hbf":[39.0,35],"mar":[38.9,36],"dac":[32.3,27],"lan":[39.2,31]},"t1":{"fs":[11.9,16],"bf":[10.5,13],"wst":[12.0,16],"kli":[12.3,17],"muc":[0.7,1],"hbm":[10.2,14],"neu":[13.8,16],"ech":[18.4,16],"moo":[25.0,23],"erd":[17.4,16],"gar":[17.8,18],"ush":[22.6,19],"are":[29.8,23],"mes":[45.7,31],"hbf":[38.9,34],"mar":[38.8,36],"dac":[32.1,27],"lan":[38.8,30]},"hbm":{"fs":[12.6,18],"bf":[11.2,15],"wst":[12.7,18],"kli":[13.0,19],"muc":[10.2,13],"t1":[12.7,14],"neu":[8.7,13],"ech":[11.4,18],"moo":[31.5,28],"erd":[15.3,18],"gar":[11.8,15],"ush":[23.6,23],"are":[22.7,23],"mes":[27.5,28],"hbf":[31.9,35],"mar":[31.8,36],"dac":[33.2,30],"lan":[45.3,35]},"neu":{"fs":[15.8,20],"bf":[14.4,17],"wst":[13.9,19],"kli":[16.2,21],"muc":[13.5,15],"t1":[15.3,18],"hbm":[8.7,13],"ech":[7.0,11],"moo":[34.3,28],"erd":[22.1,28],"gar":[10.3,13],"ush":[13.5,19],"are":[18.7,19],"mes":[34.6,28],"hbf":[27.8,31],"mar":[27.7,32],"dac":[24.5,26],"lan":[48.1,36]},"ech":{"fs":[20.8,21],"bf":[19.4,18],"wst":[20.9,20],"kli":[21.2,21],"muc":[18.5,16],"t1":[20.3,18],"hbm":[11.4,18],"neu":[7.0,11],"moo":[39.3,29],"erd":[34.9,31],"gar":[7.9,9],"ush":[8.0,11],"are":[14.4,13],"mes":[30.2,22],"hbf":[23.5,25],"mar":[23.4,27],"dac":[21.9,22],"lan":[53.1,36]},"moo":{"fs":[18.3,20],"bf":[17.7,18],"wst":[19.4,21],"kli":[17.4,18],"muc":[24.6,22],"t1":[23.9,21],"hbm":[31.2,28],"neu":[34.3,28],"ech":[38.9,28],"erd":[31.3,27],"gar":[38.3,30],"ush":[43.0,32],"are":[50.3,35],"mes":[66.1,44],"hbf":[59.4,47],"mar":[59.3,49],"dac":[52.6,39],"lan":[20.4,20]},"erd":{"fs":[24.4,27],"bf":[27.2,25],"wst":[28.8,28],"kli":[23.5,25],"muc":[16.1,17],"t1":[15.4,16],"hbm":[15.3,19],"neu":[22.0,29],"ech":[33.2,30],"moo":[29.4,27],"gar":[26.8,28],"ush":[37.3,34],"are":[29.6,31],"mes":[32.5,26],"hbf":[41.9,37],"mar":[41.0,36],"dac":[46.9,41],"lan":[43.2,34]},"gar":{"fs":[25.4,22],"bf":[23.9,19],"wst":[25.5,21],"kli":[25.8,22],"muc":[23.0,17],"t1":[24.9,20],"hbm":[11.8,15],"neu":[10.3,13],"ech":[8.1,9],"moo":[43.8,30],"erd":[27.6,29],"ush":[11.8,15],"are":[11.5,11],"mes":[27.4,20],"hbf":[20.6,23],"mar":[20.5,25],"dac":[25.3,21],"lan":[57.7,38]},"ush":{"fs":[24.8,24],"bf":[23.4,21],"wst":[24.9,23],"kli":[25.3,24],"muc":[22.5,19],"t1":[24.3,22],"hbm":[23.2,22],"neu":[15.3,19],"ech":[8.0,12],"moo":[43.3,32],"erd":[38.9,34],"gar":[11.8,15],"are":[12.4,14],"mes":[31.8,26],"hbf":[18.0,28],"mar":[18.9,31],"dac":[12.1,18],"lan":[57.1,40]},"are":{"fs":[32.6,28],"bf":[31.2,25],"wst":[32.7,27],"kli":[33.0,28],"muc":[30.3,23],"t1":[32.1,26],"hbm":[22.5,23],"neu":[19.1,19],"ech":[15.4,15],"moo":[51.1,36],"erd":[29.2,31],"gar":[11.6,11],"ush":[11.9,15],"mes":[23.9,20],"hbf":[13.4,21],"mar":[13.3,22],"dac":[18.8,19],"lan":[64.9,44]},"mes":{"fs":[47.7,35],"bf":[46.2,33],"wst":[47.8,35],"kli":[48.1,36],"muc":[45.3,31],"t1":[47.2,33],"hbm":[30.7,27],"neu":[34.2,27],"ech":[30.4,22],"moo":[66.1,44],"erd":[31.6,25],"gar":[26.6,19],"ush":[30.8,25],"are":[24.2,20],"hbf":[12.4,18],"mar":[11.5,17],"dac":[37.7,29],"lan":[80.0,51]},"hbf":{"fs":[40.4,37],"bf":[39.0,34],"wst":[40.5,37],"kli":[40.8,38],"muc":[38.1,33],"t1":[39.9,35],"hbm":[30.3,32],"neu":[26.9,29],"ech":[23.2,24],"moo":[58.9,46],"erd":[42.0,36],"gar":[19.4,21],"ush":[17.1,27],"are":[12.8,19],"mes":[12.1,17],"mar":[2.2,5],"dac":[16.5,23],"lan":[72.7,53]},"mar":{"fs":[41.3,39],"bf":[39.9,36],"wst":[41.4,39],"kli":[41.8,40],"muc":[39.0,35],"t1":[40.8,37],"hbm":[31.2,34],"neu":[27.8,30],"ech":[24.1,26],"moo":[59.8,47],"erd":[40.8,36],"gar":[20.3,22],"ush":[24.6,29],"are":[13.8,21],"mes":[10.9,16],"hbf":[2.3,4],"dac":[18.5,27],"lan":[73.6,55]},"dac":{"fs":[34.6,31],"bf":[33.1,28],"wst":[34.7,31],"kli":[35.0,32],"muc":[32.2,27],"t1":[34.1,29],"hbm":[32.9,30],"neu":[25.0,27],"ech":[20.8,21],"moo":[53.0,40],"erd":[48.6,41],"gar":[25.9,22],"ush":[12.1,18],"are":[18.9,18],"mes":[38.2,29],"hbf":[18.6,27],"mar":[19.5,29],"lan":[66.8,47]},"lan":{"fs":[40.9,32],"bf":[41.3,30],"wst":[42.8,32],"kli":[40.0,30],"muc":[39.1,30],"t1":[38.5,29],"hbm":[45.8,35],"neu":[48.9,36],"ech":[53.5,36],"moo":[20.6,20],"erd":[45.9,34],"gar":[52.9,38],"ush":[57.6,40],"are":[64.9,43],"mes":[80.7,51],"hbf":[74.0,54],"mar":[73.9,56],"dac":[67.2,47]}};
const WEGE = {"fs":{"neu":38,"are":77.5,"muc":37.5,"moo":50,"erd":66,"hbm":37.5,"mes":116.5,"hbf":99.5},"muc":{"fs":37.5,"hbm":37.5,"neu":38.5,"moo":67.5,"erd":50,"are":76.5,"hbf":96,"mes":90}}; /* Beispielpreise für die Karte, aus tools/preise.json */
/* Nur die echte Domain spricht mit dem Live-Server. Überall sonst (localhost) antwortet die lokale Vorschau. */
const API = /^(www\.)?taxifreising\.de$/.test(location.hostname) ? 'https://taxifreising.de/api' : '/api';
const TEL = '0151 4162 0000';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const hm = m => { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
const mins = t => { const a = (t || '0:0').split(':'); return +a[0] * 60 + +a[1]; };
const isoTag = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const text = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
const zeige = (el, an) => { if (el) el.hidden = !an; };

/* ── Orte ──────────────────────────────────────────────────────────────
   id, Name, Zusatz, Adresse für die Streckenberechnung, ortsgenau (0 = nur Ort, Straße fehlt noch) */
const ORTE = [
  ['fsx', 'Freising', 'Stadtgebiet', 'Marienplatz, 85354 Freising', 0],
  ['bf', 'Freising, Bahnhof', 'S1 und Regionalbahn', 'Bahnhof Freising, 85354 Freising', 1],
  ['muc', 'Flughafen München, Terminal 2', 'Lufthansa und Partner', 'Flughafen München Terminal 2, 85356 München-Flughafen', 1],
  ['t1', 'Flughafen München, Terminal 1', 'Bereiche A bis F', 'Flughafen München Terminal 1, 85356 München-Flughafen', 1],
  ['fs', 'Freising, Marienplatz', 'Innenstadt', 'Marienplatz, 85354 Freising', 1],
  ['wst', 'Weihenstephan', 'Campus und Brauerei, Freising', 'Weihenstephaner Berg, 85354 Freising', 0],
  ['kli', 'Klinikum Freising', 'Alois-Steinecker-Straße', 'Klinikum Freising, Alois-Steinecker-Straße 18, 85354 Freising', 1],
  ['hbm', 'Hallbergmoos', 'Landkreis Freising', '85399 Hallbergmoos', 0],
  ['neu', 'Neufahrn bei Freising', 'Landkreis Freising', '85375 Neufahrn bei Freising', 0],
  ['ech', 'Eching', 'Landkreis Freising', '85386 Eching', 0],
  ['moo', 'Moosburg an der Isar', 'Landkreis Freising', '85368 Moosburg an der Isar', 0],
  ['erd', 'Therme Erding', 'Landkreis Erding', 'Therme Erding, Thermenallee 1, 85435 Erding', 1],
  ['gar', 'Garching, Forschungszentrum', 'Landkreis München', 'Garching Forschungszentrum, 85748 Garching', 0],
  ['ush', 'Unterschleißheim', 'Landkreis München', '85716 Unterschleißheim', 0],
  ['are', 'Allianz Arena', 'München', 'Allianz Arena, 80939 München', 1],
  ['mes', 'Messe München', 'Riem', 'Messe München, 81829 München', 1],
  ['hbf', 'München Hauptbahnhof', 'Zentrum', 'München Hauptbahnhof, 80335 München', 1],
  ['mar', 'München Marienplatz', 'Altstadt', 'Marienplatz, 80331 München', 1],
  ['dac', 'Dachau, Bahnhof', 'Landkreis Dachau', 'Bahnhof Dachau, 85221 Dachau', 1],
  ['lan', 'Landshut Hauptbahnhof', 'Niederbayern', 'Landshut Hauptbahnhof, 84032 Landshut', 1]
].map(o => ({ id: o[0], label: o[1], sub: o[2], addr: o[3], genau: !!o[4] }));
const ort = id => ORTE.find(o => o.id === id);

/* ── Preis und Strecke: kommen fertig vom Server, derselbe Preis steht später in der Buchung ── */
const flughafen = p => p.id === 'muc' || p.id === 't1' || /flughafen münchen|münchen[- ]flughafen|munich airport/i.test(p.addr);
const wagenart = (pax, wunsch) => pax > 7 ? 'grossraumtaxi' : pax > 4 || wunsch === 'Van' ? 'van' : 'kombi';
const euro = p => p == null ? '' : p.toLocaleString('de-DE', { minimumFractionDigits: p % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
const angebote = new Map();
/* Festpreise für zwei Adressen. null = nicht gefunden oder Server nicht erreichbar */
async function angebot(von, nach) {
  const k = von + '|' + nach;
  if (!angebote.has(k)) {
    try {
      const r = await fetch(API + '/price-quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ von, nach }) });
      if (!r.ok) return null;
      angebote.set(k, await r.json());
    } catch (e) { return null; }
  }
  return angebote.get(k);
}
const streckentext = q => q.km.toLocaleString('de-DE', { maximumFractionDigits: q.km < 20 ? 1 : 0 }) + ' km' + (q.min ? ', etwa ' + q.min + ' Min.' : '');
/* Vorlauf für Online-Buchungen, wie im Admin eingestellt */
let vorlauf = 1.5;
if ($('#karte') || $('#anfrageForm')) fetch(API + '/book/config').then(r => r.json()).then(c => { if (c.min_stunden > 0) vorlauf = c.min_stunden; }).catch(() => { /* Standard bleibt */ });

/* ── Adressfeld mit Vorschlägen (Orte aus der Liste, danach Google über unseren Server) ── */
const neuesToken = () => 'tf' + Math.random().toString(36).slice(2) + Date.now().toString(36);
const kurzAdresse = s => String(s || '').replace(/, (Deutschland|Germany)$/i, '');
let feldNr = 0;
function adressfeld(input, { anderer, setze }) {
  const drop = document.createElement('div'), id = 'vorschlag' + (++feldNr);
  drop.className = 'drop'; drop.id = id; drop.hidden = true; drop.setAttribute('role', 'listbox');
  input.parentNode.appendChild(drop);
  input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', id); input.setAttribute('aria-expanded', 'false');
  let liste = [], aktiv = -1, lauf = 0, uhr = null, token = neuesToken(), wert = null, getippt = false;

  const zu = () => { drop.hidden = true; aktiv = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const markiere = i => {
    aktiv = i;
    $$('button', drop).forEach((b, n) => { b.classList.toggle('on', n === i); b.setAttribute('aria-selected', n === i); if (n === i) { b.scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', b.id); } });
  };
  const male = (google, hinweis) => {
    drop.textContent = '';
    liste.forEach((o, i) => {
      const b = document.createElement('button'), s = document.createElement('span'), k = document.createElement('small');
      b.type = 'button'; b.tabIndex = -1; b.id = id + '-' + i; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', 'false');
      s.textContent = o.label; k.textContent = o.sub || ''; b.append(s, k);
      b.addEventListener('mousedown', e => { e.preventDefault(); waehle(o); input.blur(); });
      drop.appendChild(b);
    });
    if (hinweis) { const p = document.createElement('p'); p.textContent = hinweis; drop.appendChild(p); }
    if (google) { const p = document.createElement('p'); p.className = 'quelle'; p.textContent = 'Adressen von Google'; drop.appendChild(p); }
    drop.hidden = !drop.childNodes.length; aktiv = -1;
    input.setAttribute('aria-expanded', String(!drop.hidden));
  };
  const suche = () => {
    const q = getippt ? input.value.trim() : '', ql = q.toLowerCase(), a = anderer && anderer(), nr = ++lauf;
    clearTimeout(uhr);
    const eigene = ORTE.filter(o => !(a && a.id === o.id) && (!q || (o.label + ' ' + o.sub).toLowerCase().includes(ql))).slice(0, q ? 4 : 9);
    liste = eigene; male(false, '');
    if (q.length < 3) return;
    uhr = setTimeout(async () => {
      let g = null;
      try { const r = await fetch(API + '/maps/autocomplete?input=' + encodeURIComponent(q) + '&sessiontoken=' + token); if (r.ok) g = (await r.json()).predictions || []; } catch (e) { /* unten behandelt */ }
      if (nr !== lauf || document.activeElement !== input) return;
      const neu = (g || []).map(p => ({ label: p.main, sub: kurzAdresse(p.secondary), addr: kurzAdresse(p.description), place: p.place_id }));
      liste = eigene.concat(neu.slice(0, eigene.length ? 5 : 6));
      male(neu.length > 0, liste.length ? '' : 'Kein Vorschlag gefunden. Sie können die Adresse trotzdem so stehen lassen.');
    }, 260);
  };
  const setzeWert = p => { wert = p; getippt = false; input.value = p ? p.label : ''; input.removeAttribute('aria-invalid'); };
  async function waehle(o) {
    lauf++; clearTimeout(uhr); zu();
    if (!o.place) { setzeWert(o); setze(o); return; }
    const p = { label: o.addr, addr: o.addr, genau: false }, t = token;
    setzeWert(p); setze(p, true); token = neuesToken();
    try {
      const r = await fetch(API + '/maps/place-details?place_id=' + encodeURIComponent(o.place) + '&sessiontoken=' + t);
      if (r.ok) { const d = await r.json(); p.addr = p.label = kurzAdresse(d.address) || p.addr; p.genau = !!d.is_specific; }
    } catch (e) { /* Adresse aus dem Vorschlag bleibt stehen */ }
    if (wert !== p) return;
    if (!getippt) input.value = p.label;
    setze(p);
  }
  input.addEventListener('focus', () => { getippt = false; input.select(); suche(); });
  input.addEventListener('input', () => { getippt = true; suche(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (drop.hidden) { suche(); return; } e.preventDefault(); if (liste.length) markiere((aktiv + (e.key === 'ArrowDown' ? 1 : aktiv < 0 ? 0 : -1) + liste.length) % liste.length); }
    else if (e.key === 'Enter') { e.preventDefault(); const o = liste[aktiv < 0 && getippt ? 0 : aktiv]; if (!drop.hidden && o) waehle(o); input.blur(); }
    else if (e.key === 'Escape') { zu(); }
  });
  input.addEventListener('blur', () => {
    lauf++; clearTimeout(uhr); zu();
    if (!getippt) return;
    const v = input.value.trim(), g = ORTE.find(o => o.label.toLowerCase() === v.toLowerCase());
    if (wert && wert.label === v) { getippt = false; return; }
    const p = g || (v.length >= 3 ? { label: v, addr: v, genau: /\d/.test(v) } : null);
    setzeWert(p); setze(p);
  });
  return setzeWert;
}

/* ── Kleine Bausteine ── */
function wahl(gruppe, cb) {
  const el = typeof gruppe === 'string' ? $(gruppe) : gruppe; if (!el) return () => {};
  const b = $$('button', el), setz = v => b.forEach(x => { const an = x.dataset.v === String(v); x.classList.toggle('on', an); x.setAttribute('aria-pressed', an); });
  b.forEach(x => x.addEventListener('click', () => { setz(x.dataset.v); cb(x.dataset.v); }));
  return setz;
}
function zaehler(el, min, max, start, cb) {
  const [m, p] = $$('button', el), b = $('b', el); let v = start;
  const setz = n => { v = Math.max(min, Math.min(max, n)); text(b, String(v)); m.disabled = v <= min; p.disabled = v >= max; };
  m.addEventListener('click', () => { setz(v - 1); cb(v); }); p.addEventListener('click', () => { setz(v + 1); cb(v); });
  setz(start); return setz;
}
const fehler = (input, msg) => {
  const f = input.closest('.f'); let e = $('.err', f);
  if (!msg) { if (e) e.remove(); input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); return; }
  if (!e) { e = document.createElement('span'); e.className = 'err'; e.id = input.id + '-fehler'; e.setAttribute('role', 'alert'); f.appendChild(e); }
  text(e, msg); input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', e.id);
};
const mailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const telOk = v => v.replace(/\D/g, '').length >= 6;
const personen = n => n + (n > 1 ? ' Personen' : ' Person');
const teile = n => { const t = n.trim().split(/\s+/); return t.length > 1 ? [t.slice(0, -1).join(' '), t[t.length - 1]] : ['', t[0]]; };
/* Bucht die Fahrt. Antwort: { buchungsnummer, preis, nacht } oder { neuerPreis } */
async function sende(daten) {
  const r = await fetch(API + '/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(daten) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 409 && j.preis) { angebote.clear(); return { neuerPreis: j.preis }; }
  if (!r.ok || !j.success) { const e = new Error('buchung'); e.text = j.error; throw e; }
  return j;
}
const zeitfehler = (dat, zeit) => {
  const t = new Date(dat + 'T' + zeit).getTime();
  return t < Date.now() ? 'Diese Uhrzeit ist schon vorbei.' : t < Date.now() + vorlauf * 36e5 ? 'Online buchen Sie mindestens ' + String(vorlauf).replace('.', ',') + ' Stunden vorher. Schneller geht es am Telefon: ' + TEL + '.' : '';
};
const NICHT_GESENDET = 'Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder rufen Sie uns an: ' + TEL + '.';
const NEUER_PREIS = p => 'Für diese Angaben kostet die Fahrt ' + euro(p) + '. Wenn das für Sie passt, tippen Sie noch einmal auf „Jetzt buchen“.';

/* ── Menü auf Tablet und Telefon ── */
const menue = $('.nav .mn');
if (menue) {
  const nav = $('.nav'), setz = an => { nav.classList.toggle('offen', an); menue.setAttribute('aria-expanded', an); };
  menue.addEventListener('click', () => setz(!nav.classList.contains('offen')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('offen')) { setz(false); menue.focus(); } });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) setz(false); });
  $$('nav a', nav).forEach(a => a.addEventListener('click', () => setz(false)));
}

/* ── Buchungskarte auf der Startseite ── */
let buche = null, paxAussen = null;
/* Strecke in die Buchungskarte übernehmen. Auf Unterseiten führt der Weg zur Startseite. */
const fahre = (e, von, nach, zeit) => {
  if (buche) { buche.fahrt(von, nach, zeit); return; }
  e.preventDefault();
  location.href = 'index.html?' + new URLSearchParams(Object.assign({ von, nach }, zeit ? { zeit } : {})) + '#buchen';
};
const karte = $('#karte');
if (karte) {
  const S = { von: null, nach: null, vor: true, pax: 2, kind: 0, zahl: 'Bar', q: null, stand: 'leer' };
  const vonI = $('#von'), nachI = $('#nach'), dat = $('#dat'), zeit = $('#zeit'), hinweis = $('#hinweis');
  const schritte = $$('[data-schritt]', karte);
  const morgen = new Date(Date.now() + 864e5);
  dat.value = isoTag(morgen); dat.min = isoTag(new Date()); if (!zeit.value) zeit.value = '08:00';
  let nr = 0, preis = null;

  const wann = () => dat.value.split('-').reverse().join('.') + ', ' + zeit.value + ' Uhr';
  const kurz = () => S.von.label + ' nach ' + S.nach.label;
  const gleich = () => S.von && S.nach && S.von.addr === S.nach.addr;

  function male() {
    let a = 'Abholort und Zielort eingeben', b = 'Der Preis erscheint sofort.';
    preis = null;
    if (gleich()) { a = 'Bitte zwei verschiedene Orte wählen'; b = ''; }
    else if (S.von && S.nach) {
      if (S.stand === 'laedt') { a = 'Preis wird berechnet'; b = 'Einen Moment bitte.'; }
      else if (S.q) { preis = S.q.preise[wagenart(S.pax)]; a = streckentext(S.q); b = 'Festpreis für die ganze Fahrt, inkl. MwSt.'; }
      else { a = 'Preis gerade nicht verfügbar'; b = 'Bitte prüfen Sie die Adresse oder rufen Sie uns an.'; }
    }
    const p = euro(preis);
    text($('#strecke'), a); text($('#preisinfo'), b); text($('#preis'), p); zeige($('#preis'), !!p);
    $$('[data-vor]', karte).forEach(e => zeige(e, S.vor)); $$('[data-sofort]', karte).forEach(e => zeige(e, !S.vor));
    const wt = 'Hallo, ich brauche ein Taxi' + (S.von ? ' von ' + S.von.label : '') + (S.nach ? ' nach ' + S.nach.label : '') + ', jetzt sofort, ' + personen(S.pax) + '.';
    $('#wa').href = 'https://wa.me/4915141620000?text=' + encodeURIComponent(wt);
  }
  async function rechne() {
    const m = ++nr; S.q = null; zeige(hinweis, false);
    if (!S.von || !S.nach || gleich()) { S.stand = 'leer'; male(); return; }
    S.stand = 'laedt';
    const warte = setTimeout(() => { if (m === nr) male(); }, 60);
    const q = await angebot(S.von.addr, S.nach.addr);
    clearTimeout(warte); if (m !== nr) return;
    S.q = q; S.stand = 'fertig'; male();
  }
  const setzVon = adressfeld(vonI, { anderer: () => S.nach, setze: (p, warte) => { S.von = p; if (warte) { S.stand = 'laedt'; nr++; male(); } else rechne(); } });
  const setzNach = adressfeld(nachI, { anderer: () => S.von, setze: (p, warte) => { S.nach = p; if (warte) { S.stand = 'laedt'; nr++; male(); } else rechne(); } });
  $('#tausch').addEventListener('click', () => { [S.von, S.nach] = [S.nach, S.von]; setzVon(S.von); setzNach(S.nach); rechne(); });
  const setzWann = wahl('#wann', v => { S.vor = v === 'vor'; zeige(hinweis, false); male(); });
  const setzPax = zaehler($('#pax'), 1, 8, S.pax, v => { S.pax = v; male(); if (paxAussen) paxAussen(v); });
  buche = { pax: v => { S.pax = v; setzPax(v); male(); } };
  [dat, zeit].forEach(e => e.addEventListener('change', () => zeige(hinweis, false)));

  function schritt(n, fokus) {
    schritte.forEach(e => zeige(e, +e.dataset.schritt === n));
    if (fokus) { const z = $('[data-schritt="' + n + '"] [data-fokus]', karte); if (z) z.focus({ preventScroll: true }); if (karte.getBoundingClientRect().top < 70) karte.scrollIntoView({ block: 'start' }); }
  }
  const sag = m => { hinweis.textContent = m; zeige(hinweis, true); };
  $('#weiter').addEventListener('click', () => {
    if (!S.von) { sag('Bitte geben Sie an, wo wir Sie abholen.'); vonI.setAttribute('aria-invalid', 'true'); vonI.focus(); return; }
    if (!S.nach) { sag('Bitte geben Sie Ihr Ziel an.'); nachI.setAttribute('aria-invalid', 'true'); nachI.focus(); return; }
    if (gleich()) { sag('Bitte wählen Sie zwei verschiedene Orte.'); return; }
    if (!dat.value || !zeit.value) { sag('Bitte geben Sie Datum und Uhrzeit an.'); return; }
    const zf = zeitfehler(dat.value, zeit.value); if (zf) { sag(zf); return; }
    if (S.stand === 'laedt') { sag('Einen Moment bitte, der Preis wird noch berechnet.'); return; }
    if (preis == null) { sag('Für diese Strecke finden wir keinen Preis. Bitte prüfen Sie die Adressen oder rufen Sie uns an: ' + TEL + '.'); return; }
    text($('#z-kurz'), kurz()); zusammen();
    zeige($('#f-genau-von'), !S.von.genau); zeige($('#f-genau-nach'), !S.nach.genau);
    zeige($('#f-flug'), flughafen(S.von) || flughafen(S.nach));
    const q = new URLSearchParams({ abholort: S.von.addr, zielort: S.nach.addr, datetime: dat.value + 'T' + zeit.value, fahrgaeste: S.pax });
    $('#lang').href = 'anfrage.html?' + q;
    schritt(1, true);
  });
  $('#zurueck').addEventListener('click', () => { schritt(0); rechne(); });
  /* Genaue Adresse: Straße aus Schritt 2 vor PLZ und Ort setzen */
  const adresse = (p, i) => p.genau ? p.addr : i.value.trim().length > 2 ? i.value.trim() + ', ' + p.addr.replace(/^.*?,\s*(?=\d{5} )/, '') : p.addr;
  const zusammen = () => text($('#z-wann'), [wann(), personen(S.pax), euro(preis)].join(', '));
  /* Preis für die genauen Adressen. true = unverändert */
  async function pruefe() {
    const q = await angebot(adresse(S.von, gv), adresse(S.nach, gn)); if (!q) return null;
    const vorher = preis; S.q = q; preis = q.preise[wagenart(S.pax)]; zusammen(); return preis === vorher;
  }
  zaehler($('#kind'), 0, 3, 0, v => { S.kind = v; zeige($('#f-alter'), v > 0); });
  wahl('#zahl', v => { S.zahl = v; });

  const nm = $('#nm'), em = $('#em'), tl = $('#tl'), gv = $('#gv'), gn = $('#gn'), fl = $('#fl'), al = $('#al'), knopf = $('#senden'), nein = $('#nein');
  [nm, em, tl, gv].forEach(i => i.addEventListener('input', () => fehler(i, '')));
  [gv, gn].forEach(i => i.addEventListener('change', () => { zeige(nein, false); pruefe(); }));
  $('#daten').addEventListener('submit', async e => {
    e.preventDefault(); zeige(nein, false);
    fehler(nm, nm.value.trim().length < 2 ? 'Bitte geben Sie Ihren Namen an.' : '');
    fehler(em, !mailOk(em.value) ? 'An diese Adresse schicken wir die Bestätigung.' : '');
    fehler(tl, !telOk(tl.value) ? 'Wir brauchen eine Nummer für Rückfragen.' : '');
    fehler(gv, !S.von.genau && gv.value.trim().length < 3 ? 'Bitte geben Sie die Straße an.' : '');
    const erstes = $('[aria-invalid="true"]', e.currentTarget); if (erstes) { erstes.focus(); return; }
    const [vorname, nachname] = teile(nm.value), melde = m => { nein.textContent = m; zeige(nein, true); };
    knopf.disabled = true; text(knopf, 'Wird gesendet');
    try {
      const gleichgeblieben = await pruefe();
      if (gleichgeblieben === null) melde('Diese Adresse finden wir nicht. Bitte prüfen Sie Straße und Hausnummer oder rufen Sie uns an: ' + TEL + '.');
      else if (!gleichgeblieben) melde(NEUER_PREIS(preis));
      else {
        const j = await sende({ vorname, nachname, email: em.value.trim(), phone: tl.value.trim(), abholort: adresse(S.von, gv), zielort: adresse(S.nach, gn), abholdatum: dat.value, abholzeit: zeit.value, fahrgaeste: S.pax, preis, zahlung: S.zahl, kindersitz_kinder: S.kind, kinder_alter: S.kind ? al.value.trim() : '', flugnummer: $('#f-flug').hidden ? '' : fl.value.trim() });
        if (j.neuerPreis) { preis = j.neuerPreis; zusammen(); melde(NEUER_PREIS(preis)); }
        else {
          text($('#d-name'), 'Danke, ' + nm.value.trim() + '. Ihre Buchung ist eingegangen.'); text($('#d-kurz'), kurz()); text($('#d-wann'), [wann(), personen(S.pax), euro(j.preis)].join(', ')); text($('#d-nr'), j.buchungsnummer); text($('#d-mail'), em.value.trim()); zeige($('#d-nacht'), j.nacht);
          schritt(2, true);
        }
      }
    } catch (err) { melde(err.text || NICHT_GESENDET); }
    knopf.disabled = false; text(knopf, 'Jetzt buchen');
  });
  $('#neu').addEventListener('click', () => { S.von = S.nach = null; setzVon(null); setzNach(null); fl.value = gv.value = gn.value = ''; rechne(); schritt(0); vonI.focus(); });

  buche.fahrt = (v, n, z) => { S.von = ort(v); if (n) S.nach = ort(n); setzVon(S.von); setzNach(S.nach); if (z) zeit.value = z; S.vor = true; setzWann('vor'); schritt(0); rechne(); };
  /* Einstieg von Unterseiten: index.html?von=fsx&nach=muc#buchen */
  const q = new URLSearchParams(location.search), v0 = ort(q.get('von')), n0 = ort(q.get('nach'));
  if (v0) { S.von = v0; setzVon(v0); } if (n0) { S.nach = n0; setzNach(n0); }
  if (/^\d\d:\d\d$/.test(q.get('zeit') || '')) zeit.value = q.get('zeit');
  rechne();
}

/* ── Preisrechner mit Karte ── */
const wege = $('#wege');
if (wege) {
  let ab = wege.dataset.ab || 'fs', ziel = ab === 'fs' ? 'muc' : 'fs';
  const KN = { muc: 'Flughafen', fs: 'Freising', hbm: 'Hallbergmoos', neu: 'Neufahrn', moo: 'Moosburg', erd: 'Therme Erding', are: 'Allianz Arena', hbf: 'München Hbf', mes: 'Messe München' };
  const male = () => {
    const l = ab === 'fs' ? ['muc', 'hbm', 'neu', 'moo', 'erd', 'are', 'hbf', 'mes'] : ['fs', 'neu', 'erd', 'moo', 'are', 'hbf', 'mes'];
    wege.textContent = '';
    l.forEach(z => {
      const [km] = D[ab][z], b = document.createElement('button');
      b.type = 'button'; b.className = 'way' + (z === ziel ? ' on' : ''); b.setAttribute('aria-pressed', z === ziel);
      [['span', KN[z]], ['i', Math.round(km) + ' km'], ['b', euro(WEGE[ab][z])]].forEach(([t, v]) => { const e = document.createElement(t); e.textContent = v; b.appendChild(e); });
      b.addEventListener('click', () => { const i = l.indexOf(z); ziel = z; male(); wege.children[i].focus({ preventScroll: true }); });
      wege.appendChild(b);
    });
    $$('.map [data-w]').forEach(p => p.classList.toggle('on', p.dataset.w === ab + '-' + ziel));
    $$('.map [data-o]').forEach(g => { g.classList.toggle('on', g.dataset.o === ab || g.dataset.o === ziel); g.classList.toggle('org', g.dataset.o === ab); });
  };
  wahl('#ab', v => { ab = v; if (ziel === ab || (ab === 'muc' && ziel === 'hbm')) ziel = ab === 'fs' ? 'muc' : 'fs'; male(); });
  $('#wegbuchen').addEventListener('click', e => fahre(e, ab === 'fs' ? 'fsx' : ab, ziel === 'fs' ? 'fsx' : ziel));
  male();
}

/* ── Fernziele suchen ── */
const fern = $('#fern');
if (fern) {
  const liste = $('#fernliste'), l = $$('.bab', liste), leer = $('#fernleer'), knopf = $('#fernalle'); let alle = false;
  const f = () => { const q = fern.value.trim().toLowerCase(); let n = 0; l.forEach(e => { const an = q ? e.dataset.n.includes(q) : alle || !e.hasAttribute('data-mehr'); e.hidden = !an; if (an) n++; }); liste.classList.toggle('top', !q && !alle); zeige(leer, !n); if (knopf) zeige(knopf, !q && !alle); };
  fern.addEventListener('input', f);
  if (knopf) knopf.addEventListener('click', () => { alle = true; l.slice().sort((a, b) => a.dataset.n.localeCompare(b.dataset.n, 'de')).forEach(e => liste.appendChild(e)); f(); });
  f();
}

/* ── Abflug und Ankunft ── */
const luft = $('#luft');
if (luft) {
  let art = 'ab', wo = 'fs', puffer = 2; const fz = $('#fz');
  const plan = () => {
    const t = mins(fz.value || '10:30'), dr = D[wo].muc[1], term = t - puffer * 60, los = Math.floor((term - dr) / 5) * 5, a = art === 'ab';
    const z = a ? [[hm(los), 'Abholung' + (los < 0 ? ' am Vortag' : ''), 1], [hm(term), 'Am Terminal' + (term < 0 ? ' am Vortag' : '') + ', ' + dr + ' Min. Fahrt', 0], [hm(t), 'Abflug', 0]]
      : [[hm(t), 'Landung', 0], ['60 Min.', 'Wartezeit kostenlos', 0], [hm(t + 60), 'So lange warten wir ohne Aufpreis', 1]];
    $$('#stops > div').forEach((d, i) => { d.className = z[i][2] ? 'hot' : ''; text($('b', d), z[i][0]); text($('span', d), z[i][1]); });
    text($('#luft-h'), a ? 'Wann muss ich los?' : 'Wir warten auf Sie'); text($('#fz-l'), a ? 'Abflug um' : 'Landung um');
    text($('#luft-p'), a ? 'Die Abholzeit ist auf 5 Minuten abgerundet. Bei viel Verkehr planen Sie bitte mehr ein.' : 'Ihr Fahrer steht mit Namensschild am Ausgang der Gepäckausgabe. Mit Ihrer Flugnummer sehen wir, wenn sich die Landung verschiebt.');
    $$('[data-abflug]', luft).forEach(e => zeige(e, a));
    $$('.pic img', luft).forEach(i => i.classList.toggle('on', i.dataset.v === art));
    return a ? hm(los) : hm(t);
  };
  wahl('#luftart', v => { art = v; plan(); }); wahl('#luftort', v => { wo = v; plan(); }); wahl('#puffer', v => { puffer = +v; plan(); });
  fz.addEventListener('input', plan);
  $('#luftbuchen').addEventListener('click', e => { const z = plan(); art === 'ab' ? fahre(e, wo === 'fs' ? 'fsx' : wo, 'muc', z) : fahre(e, 'muc', 'fsx', z); });
  plan();
}

/* ── Fahrzeugwahl ── */
const wagen = $('#wagen');
if (wagen) {
  let pax = 2, gep = 'viel', innen = false;
  const T = { limo: ['Limousine', 'Bis zu 4 Personen mit leichtem Gepäck. Passt gut zu Terminen und Fahrten in die Stadt.'], kombi: ['Kombi', 'Bis zu 4 Personen und großer Kofferraum. Unsere erste Wahl für den Urlaub.'], van: ['Großraumtaxi', 'Bis zu 8 Personen mit Gepäck. Den Preis für Ihre Gruppe sehen Sie sofort im Buchungsfeld.'] };
  const male = () => {
    const a = pax > 4 ? 'van' : gep === 'viel' ? 'kombi' : 'limo', in2 = innen && a !== 'limo', bild = in2 ? (a === 'van' ? 'innen' : 'koffer') : a;
    text($('#w-name'), T[a][0]); text($('#w-text'), T[a][1]); zeige($('#w-innen').parentNode, a !== 'limo');
    text($('#w-innen'), in2 ? 'Außenansicht zeigen' : a === 'van' ? 'Innenraum zeigen' : 'Kofferraum zeigen');
    $$('.pic img', wagen).forEach(i => i.classList.toggle('on', i.dataset.v === bild));
  };
  const setz = zaehler($('#w-pax'), 1, 8, pax, v => { pax = v; male(); if (buche) buche.pax(v); });
  paxAussen = v => { pax = v; setz(v); male(); };
  wahl('#w-gep', v => { gep = v; innen = false; male(); });
  $('#w-innen').addEventListener('click', () => { innen = !innen; male(); });
  male();
}

/* ── Ausführliches Formular (anfrage.html) ── */
const lang = $('#anfrageForm');
if (lang) {
  const F = n => lang.elements[n], q = new URLSearchParams(location.search), W = { pax: 1, gep: 0, baby: 0, kinder: 0, sitz: 0, anrede: '', fahrzeug: '', zahlung: 'Bar' };
  const orte = {}, pb = $('#a-preis'); let preis = null, gezeigt = null, nr = 0;
  const addr = n => orte[n] && orte[n].label === F(n).value.trim() ? orte[n].addr : F(n).value.trim();
  const rueck = () => !!(F('rueckfahrt_datum').value && F('rueckfahrt_zeit').value);
  async function rechne() {
    const m = ++nr, v = addr('abholort'), n = addr('zielort'); preis = null;
    if (v.length < 3 || n.length < 3 || v === n) { text($('b', pb), ''); text($('span', pb), 'Der Preis erscheint, sobald Abholort und Zielort eingetragen sind.'); return; }
    text($('span', pb), 'Preis wird berechnet');
    const q = await angebot(v, n); if (m !== nr) return;
    if (!q) { text($('b', pb), ''); text($('span', pb), 'Für diese Strecke finden wir keinen Preis. Bitte prüfen Sie die Adressen oder rufen Sie uns an: ' + TEL + '.'); return; }
    const a = wagenart(W.pax, W.fahrzeug), r = q.hinrueck[a]; preis = gezeigt = rueck() ? r.preis : q.preise[a];
    text($('b', pb), euro(preis)); text($('span', pb), (rueck() ? 'Festpreis für Hin- und Rückfahrt' + (r.rabatt ? ', ' + r.rabatt + ' % Rabatt abgezogen' : '') : 'Festpreis für die ganze Fahrt') + ', inkl. MwSt. Strecke: ' + streckentext(q));
  }
  ['abholort', 'zielort'].forEach(n => { const setz = adressfeld(F(n), { anderer: () => orte[n === 'abholort' ? 'zielort' : 'abholort'], setze: (p, warte) => { orte[n] = p; if (p) fehler(F(n), ''); if (!warte) rechne(); } }); if (q.get(n)) { orte[n] = { label: q.get(n), addr: q.get(n), genau: true }; setz(orte[n]); } });
  const heute = isoTag(new Date()); F('abholdatum').min = heute; F('rueckfahrt_datum').min = heute;
  const dt = q.get('datetime') || ''; if (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(dt)) { F('abholdatum').value = dt.slice(0, 10); F('abholzeit').value = dt.slice(11, 16); }
  const p0 = Math.max(1, Math.min(8, parseInt(q.get('fahrgaeste'), 10) || 1)); W.pax = p0;
  $$('[data-z]', lang).forEach(e => { const k = e.dataset.z; zaehler(e, k === 'pax' ? 1 : 0, { pax: 8, gep: 12 }[k] || 4, k === 'pax' ? p0 : 0, v => { W[k] = v; if (k === 'pax') rechne(); }); });
  $$('[data-wahl]', lang).forEach(e => wahl(e, v => { W[e.dataset.wahl] = v; if (e.dataset.wahl === 'fahrzeug') rechne(); }));
  ['rueckfahrt_datum', 'rueckfahrt_zeit'].forEach(n => F(n).addEventListener('change', rechne));
  rechne();
  const PF = { vorname: 'Bitte geben Sie Ihren Vornamen an.', nachname: 'Bitte geben Sie Ihren Nachnamen an.', email: 'An diese Adresse schicken wir die Bestätigung.', phone: 'Wir brauchen eine Nummer für Rückfragen.', abholort: 'Bitte geben Sie an, wo wir Sie abholen.', zielort: 'Bitte geben Sie Ihr Ziel an.', abholdatum: 'Bitte wählen Sie ein Datum.', abholzeit: 'Bitte wählen Sie eine Uhrzeit.' };
  Object.keys(PF).forEach(n => F(n).addEventListener('input', () => fehler(F(n), '')));
  lang.addEventListener('submit', async e => {
    e.preventDefault(); const nein = $('#nein'), knopf = $('#senden'); zeige(nein, false);
    Object.keys(PF).forEach(n => { const v = F(n).value.trim(); fehler(F(n), !v || (n === 'email' && !mailOk(v)) || (n === 'phone' && !telOk(v)) ? PF[n] : ''); });
    if (F('abholdatum').value && F('abholzeit').value) fehler(F('abholzeit'), zeitfehler(F('abholdatum').value, F('abholzeit').value));
    const rd = F('rueckfahrt_datum').value, rz = F('rueckfahrt_zeit').value; fehler(F('rueckfahrt_zeit'), rd && !rz ? 'Bitte geben Sie die Uhrzeit der Rückfahrt an.' : '');
    fehler(F('rueckfahrt_datum'), rz && !rd ? 'Bitte geben Sie das Datum der Rückfahrt an.' : rd && rz && F('abholdatum').value && rd + rz <= F('abholdatum').value + F('abholzeit').value ? 'Die Rückfahrt muss nach der Hinfahrt liegen.' : '');
    const erstes = $('[aria-invalid="true"]', lang); if (erstes) { erstes.focus(); return; }
    const w = n => F(n).value.trim(), melde = m => { nein.textContent = m; zeige(nein, true); };
    knopf.disabled = true; text(knopf, 'Wird gesendet');
    try {
      const vorher = gezeigt; await rechne();
      if (preis == null) melde('Für diese Strecke finden wir keinen Preis. Bitte prüfen Sie die Adressen oder rufen Sie uns an: ' + TEL + '.');
      else if (preis !== vorher) melde(NEUER_PREIS(preis));
      else {
        const j = await sende({ anrede: W.anrede, vorname: w('vorname'), nachname: w('nachname'), email: w('email'), phone: w('phone'), abholort: addr('abholort'), zielort: addr('zielort'), abholdatum: w('abholdatum'), abholzeit: w('abholzeit'), fahrgaeste: W.pax, gepaeck: W.gep, fahrzeug: W.fahrzeug, preis, zahlung: W.zahlung, rueckfahrt_datum: rd, rueckfahrt_zeit: rz, kindersitz_baby: W.baby, kindersitz_kinder: W.kinder, kindersitz_sitz: W.sitz, flugnummer: w('flugnummer'), anmerkungen: w('anmerkungen') });
        if (j.neuerPreis) { await rechne(); melde(NEUER_PREIS(preis || j.neuerPreis)); }
        else { zeige(lang, false); const d = $('#fertig'); text($('#d-nr'), j.buchungsnummer); text($('#d-preis'), euro(j.preis)); text($('#d-mail'), w('email')); zeige($('#d-nacht'), j.nacht); zeige(d, true); d.focus(); window.scrollTo(0, 0); }
      }
    } catch (err) { melde(err.text || NICHT_GESENDET); }
    knopf.disabled = false; text(knopf, 'Jetzt buchen');
  });
}

window.TF = { API, $, zeige, text };
})();
