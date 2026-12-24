#!/usr/bin/env python3
"""Baut die Seiten in frontend/ aus einer Quelle (Kopf, Fuß, Karte, Preise nur einmal gepflegt).
Aufruf: python3 tools/build.py    Danach frontend/ wie bisher ausliefern."""
import hashlib, html, json, os, re, subprocess

T = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(T, '..', 'frontend')
lies = lambda *p: open(os.path.join(T, *p), encoding='utf-8').read()
SITE = 'https://taxifreising.de/'
TEL, TELN = '0151 4162 0000', 'tel:+4915141620000'
WA = 'https://wa.me/4915141620000'
G = json.loads(lies('karte.json'))  # Fahrzeiten für den Abflugrechner
LK = json.loads(lies('landkreis.json'))  # Landkreiskarte, gebaut mit tools/karte.py
PREISE = json.loads(lies('preise.json'))  # Beispielpreise, neu holen mit: bun tools/preise.ts
FERN = sorted(map(tuple, PREISE['fern']))
euro = lambda p: f'{p:.2f}'.replace('.', ',') + ' €' if p % 1 else f'{int(p)} €'
TOP = ['Salzburg', 'Innsbruck', 'Augsburg', 'Nürnberg', 'Kitzbühel', 'Regensburg', 'Ingolstadt', 'Garmisch-Partenkirchen']


def ico(n, k=20, cls=''):
    d = re.search(r'<path d="([^"]+)"', lies('icons', n + '.svg'))[1]
    return f'<svg{cls} aria-hidden="true" width="{k}" height="{k}" viewBox="0 0 256 256" fill="currentColor"><path d="{d}"/></svg>'


# ── Stil und Skript ──────────────────────────────────────────────
css = lies('zusatz.css').replace('/*BASIS*/', lies('basis.css'))
open(os.path.join(F, 'styles.css'), 'w', encoding='utf-8').write(css)
schon = set(re.findall(r"\['(\w+)', '", lies('site.js')))
neu = [z for z in LK['ziele'] if z['adr'] and z['id'] not in schon]
js = lies('site.js').replace('@GEMEINDEN@', '\n'.join(f"  ['{z['id']}', '{z['name']}', 'Landkreis Freising', '{z['adr']}', 0]," for z in neu)).replace('@D@', json.dumps(G['D'], separators=(',', ':')))
open(os.path.join(F, 'site.js'), 'w', encoding='utf-8').write(js)
kjs = 'window.LK=' + json.dumps(dict(LK, osrm=None, preis=PREISE['wege'], flugzeug=re.search(r'<path d="([^"]+)"', lies('icons', 'airplane-fill.svg'))[1], ziele=[{k: v for k, v in z.items() if k != 'adr'} for z in LK['ziele']]), ensure_ascii=False, separators=(',', ':')) + ';'
open(os.path.join(F, 'karte.js'), 'w', encoding='utf-8').write(kjs)
V = hashlib.sha1((css + js + kjs).encode()).hexdigest()[:8]

# ── Bausteine ────────────────────────────────────────────────────
NAV = [('flughafentransfer.html', 'Flughafentransfer'), ('preise.html', 'Tarife'), ('fuhrpark.html', 'Fahrzeuge'), ('leistungen.html', 'Leistungen'), ('kontakt.html', 'Kontakt')]
anruf = lambda c='k', t=TEL: f'<a class="btn {c}" href="{TELN}">{ico("phone")}{t}</a>'
chat = lambda t='WhatsApp', c='o': f'<a class="btn {c}" href="{WA}" target="_blank" rel="noopener">{ico("whatsapp-logo")}{t}</a>'
buchen = lambda q='', t='Fahrt buchen': f'<a class="btn y" href="index.html{q}#buchen">{t}</a>'


def stp(i, label, extra=''):
    return f'<div class="stp" id="{i}"{extra}><button type="button" aria-label="{label} weniger">{ico("minus")}</button><b aria-live="polite">1</b><button type="button" aria-label="{label} mehr">{ico("plus")}</button></div>'


def seg(attr, label, opts, an=0, cls='seg'):
    b = ''.join(f'<button type="button" data-v="{v}" class="{"on" if n == an else ""}" aria-pressed="{"true" if n == an else "false"}">{t}</button>' for n, (v, t) in enumerate(opts))
    return f'<div class="{cls}" {attr} role="group" aria-label="{label}">{b}</div>'


def feld(i, label, attrs='', cls='f', name=None, wert=''):
    return f'<div class="{cls}"><label for="{i}">{label}</label><input class="in" id="{i}" name="{name or i}" {attrs}{wert}></div>'


def rechner(ab='fs'):
    """Karte mit allen Gemeinden im Landkreis, Ergebnis und Liste. Preise stehen fertig im HTML, Skript in site.js"""
    n = {z['id']: z for z in LK['ziele']}; andere = 'muc' if ab == 'fs' else 'fs'; w = PREISE['wege'][ab]
    gem = sorted((z['id'] for z in LK['ziele'] if z['lk'] and z['id'] != 'fs'), key=lambda i: n[i]['name'].replace('ö', 'o'))
    kurz = {'hbm', 'neu', 'moo', 'ech', 'hbf'}
    def zeile(i):
        p = w.get(i)
        return f'<li{"" if i in kurz or i in ("fs", "muc") else " data-mehr"}{"" if p else " hidden"}><button type="button" class="way{" on" if i == andere else ""}" data-z="{i}" aria-pressed="{"true" if i == andere else "false"}"><span>{"München Hbf" if i == "hbf" else n[i]["name"]}</span><i>{round(p[1]) if p else ""} km</i><b>{euro(p[0]) if p else ""}</b></button></li>'
    p = w[andere]
    return f'''<div class="duo">
<div class="plan" id="landkarte"><svg class="map" role="img" aria-label="Karte des Landkreises Freising mit allen 24 Gemeinden und dem Flughafen München. Alle Ziele stehen auch in der Liste."></svg>
<div class="kz2"><button type="button" id="kplus" aria-label="Karte vergrößern">{ico("plus")}</button><button type="button" id="kminus" aria-label="Karte verkleinern">{ico("minus")}</button></div>
<button type="button" class="kganz" id="kganz" hidden>Ganzer Landkreis</button><small class="osm">© OpenStreetMap</small></div>
<div class="liste">
{seg('id="ab" style="background:#DCE5EA"', 'Startpunkt', [('fs', 'Ab Freising'), ('muc', 'Ab Flughafen')], 0 if ab == 'fs' else 1)}
<div class="erg" aria-live="polite"><p><b id="kw">{n[ab]["name"]} nach {n[andere]["name"]}</b><span id="kk">{str(p[1]).replace(".", ",")} km, etwa {p[2]} Min.</span></p><strong id="kp">{euro(p[0])}</strong></div>
<a class="btn k" id="wegbuchen" href="index.html#buchen">Diese Strecke buchen</a>
<ul id="wege" data-ab="{ab}">{"".join(map(zeile, ["muc", "fs"] + gem + ["erd", "are", "mes", "hbf"]))}</ul>
<button type="button" class="btn o" id="wegemehr">Alle Gemeinden zeigen</button>
</div></div>'''


TARIF = '''<dl class="tar">
<div><dt>Mindestfahrpreis</dt><dd>5,90 €</dd></div><div><dt>je km bis 7 km</dt><dd>2,70 €</dd></div><div><dt>je km ab 7 km</dt><dd>2,50 €</dd></div><div><dt>Wartezeit je Stunde</dt><dd>39,00 €</dd></div><div><dt>einmalig ab 5 Personen</dt><dd>10,00 €</dd></div><div><dt>Fahrräder, pauschal</dt><dd>7,50 €</dd></div>
</dl>'''


def fernziele(h='h3', alle=False):
    d = dict(map(tuple, FERN))
    zeile = lambda n, mehr: f'<div class="bab" data-n="{html.escape(n.lower())}"{" data-mehr" if mehr else ""}><span>{n}</span><b>{euro(d[n])}</b></div>'
    l = ''.join(zeile(n, False) for n in TOP) + ''.join(zeile(n, True) for n, _ in FERN if n not in TOP)
    knopf = f'<button type="button" class="btn o" id="fernalle">Alle {len(FERN)} Ziele zeigen</button>' if alle else ''
    return f'''<div class="fkopf"><{h}{' style="font-size:34px"' if h == 'h3' else ''}>Weiter weg ab Flughafen München</{h}>
<div class="f"><label for="fern">Ziel suchen</label><input class="in" id="fern" placeholder="z. B. Passau oder Tegernsee" autocomplete="off"></div></div>
<div class="far top" id="fernliste">{l}</div>
<p id="fernleer" hidden style="margin-top:4px">Dieses Ziel steht nicht in der Liste. Rufen Sie uns an, wir nennen Ihnen den Preis: <a href="{TELN}"><b>{TEL}</b></a></p>
<p class="klein" style="margin-top:16px">Preisbeispiele für bis zu 4 Personen, einfache Fahrt ab Flughafen bis Ortsmitte. Den genauen Festpreis sehen Sie bei der Buchung.</p>
{f'<div style="margin-top:20px">{knopf}</div>' if knopf else ''}'''


LUFT = f'''<div class="air" id="luft">
<div class="pic"><img class="on" data-v="ab" src="images/abflug.webp" alt="Reisender mit Koffer in einer Flughafenhalle" loading="lazy"><img data-v="an" src="images/ankunft.webp" alt="Fahrer im Anzug hält ein Schild mit der Aufschrift Herzlich Willkommen" loading="lazy"></div>
<div class="pan">
<h2 id="luft-h">Wann muss ich los?</h2>
{seg('id="luftart" style="max-width:360px"', 'Abflug oder Ankunft', [('ab', 'Ich fliege ab'), ('an', 'Ich lande')])}
<div class="f" data-abflug><span>Abholung in</span>{seg('id="luftort"', 'Abholung in', [('fs', 'Freising'), ('wst', 'Weihenstephan'), ('neu', 'Neufahrn'), ('moo', 'Moosburg'), ('erd', 'Erding')], 0, 'chips')}</div>
<div style="display:flex;flex-wrap:wrap;gap:20px"><div class="f" style="width:150px"><label for="fz" id="fz-l">Abflug um</label><input class="in" id="fz" type="time" value="10:30"></div>
<div class="f" data-abflug><span>Am Terminal sein</span>{seg('id="puffer"', 'Am Terminal sein', [('2', '2 Std. vorher'), ('3', '3 Std. vorher')], 0, 'chips')}</div></div>
<div class="line" id="stops" aria-live="polite"><div class="hot"><b></b><span></span></div><div><b></b><span></span></div><div><b></b><span></span></div></div>
<p id="luft-p" style="color:#445766"></p>
<div><a class="btn y" id="luftbuchen" href="index.html#buchen">Mit dieser Zeit buchen</a></div>
</div></div>'''

LD = {'@context': 'https://schema.org', '@type': 'TaxiService', '@id': SITE + '#taxi', 'name': 'Taxi Freising', 'legalName': 'N & N Taxi GbR', 'url': SITE, 'logo': SITE + 'images/logo.png', 'image': SITE + 'images/teilen.jpg', 'telephone': '+4915141620000', 'email': 'osman@taxifreising.de',
      'address': {'@type': 'PostalAddress', 'streetAddress': 'Eisvogelweg 2', 'postalCode': '85356', 'addressLocality': 'Freising', 'addressCountry': 'DE'},
      'areaServed': ['Freising', 'Flughafen München', 'Landkreis Freising', 'Landkreis Erding', 'München'],
      'hoursAvailable': {'@type': 'OpeningHoursSpecification', 'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], 'opens': '00:00', 'closes': '23:59'}}


def seite(datei, titel, beschr, inhalt, start=False, bar=True, index=True, skript='', vorab=''):
    url = SITE + ('' if start else datei)
    nav = ''.join(f'<a href="{h}"{" aria-current=page" if h == datei else ""}>{t}</a>' for h, t in NAV)
    kopf = f'''<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:locale" content="de_DE"><meta property="og:site_name" content="Taxi Freising"><meta property="og:title" content="{html.escape(titel)}"><meta property="og:description" content="{html.escape(beschr)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}images/teilen.jpg"><meta name="twitter:card" content="summary_large_image">''' if index else '<meta name="robots" content="noindex">'
    hier = '#buchen' if start else 'index.html#buchen'
    s = f'''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(titel, quote=False)}</title>
{f'<meta name="description" content="{html.escape(beschr)}">' if beschr else ''}
{kopf}
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="favicon.ico" sizes="any"><link rel="apple-touch-icon" href="images/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/barlow-semi-condensed-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
{vorab}<link rel="stylesheet" href="styles.css?v={V}">
{f'<script type="application/ld+json">{json.dumps(LD, ensure_ascii=False)}</script>' if start or datei == 'kontakt.html' else ''}
</head>
<body>
<!-- Erzeugt mit tools/build.py, Änderungen bitte dort -->
<div class="tf" id="top">
<a class="skip" href="#inhalt">Zum Inhalt</a>
<header class="nav"><div class="wrap">
<a href="{'#top' if start else 'index.html'}" aria-label="Taxi Freising, Startseite" style="display:block;flex:none"><img src="images/logo.webp" alt="Freising Taxi Logo" width="163" height="200" style="height:62px;width:auto"></a>
<nav id="menue" aria-label="Hauptnavigation">{nav}</nav>
{anruf('o tel')}
<a class="btn y" href="{hier}">Fahrt buchen</a>
<button type="button" class="mn" aria-label="Menü" aria-expanded="false" aria-controls="menue">{ico('list', 24, ' class="auf"')}{ico('x', 24, ' class="zu"')}</button>
</div></header>
<main id="inhalt">
{inhalt}
</main>
<footer class="foot"><div class="wrap">
<div style="background:#fff;border-radius:14px;padding:12px 16px;width:max-content;height:max-content"><img src="images/logo.webp" alt="Freising Taxi" width="163" height="200" style="height:92px;width:auto" loading="lazy"></div>
<ul><li><a href="flughafentransfer.html">Flughafentransfer</a></li><li><a href="preise.html">Tarife</a></li><li><a href="fuhrpark.html">Fahrzeuge</a></li><li><a href="leistungen.html">Leistungen</a></li></ul>
<ul><li><a href="kontakt.html">Kontakt</a></li><li><a href="impressum.html">Impressum</a></li><li><a href="datenschutz.html">Datenschutz</a></li><li><a href="agb.html">AGB</a></li></ul>
<p style="font-size:15px;line-height:1.55">N &amp; N Taxi GbR<br>Eisvogelweg 2, 85356 Freising<br><br>{'Foto Domberg: vuxi (CC BY 3.0), Wikimedia Commons, zugeschnitten. ' if 'domberg' in inhalt else ''}{'Strecken: © OpenStreetMap-Mitwirkende.' if 'id="landkarte"' in inhalt else ''}{'<br><br>' if 'domberg' in inhalt or 'id="landkarte"' in inhalt else ''}© 2026 N &amp; N Taxi GbR</p>
</div></footer>
{f'<div class="bar">{anruf("o", "Anruf")}{chat("Chat")}<a class="btn y" href="{hier}">Fahrt buchen</a></div>' if bar else ''}
</div>
{f'<script src="karte.js?v={V}"></script>' if 'id="landkarte"' in inhalt else ''}<script src="site.js?v={V}"></script>
{f'<script>{skript}</script>' if skript else ''}
</body>
</html>
'''
    s = re.sub(r'\n{2,}', '\n', s)
    if start:
        s = s.replace('href="index.html#buchen"', 'href="#buchen"')
    sicht = re.sub(r'(?s)<script.*?</script>|<title>.*?</title>|<!--.*?-->|content="[^"]*"', '', s)
    assert not re.search('[—–]', sicht), (datei, re.findall('.{30}[—–].{10}', sicht))
    open(os.path.join(F, datei), 'w', encoding='utf-8').write(s)
    print(f'{datei:24}{len(s)//1024:4} KB')


def kopf(h1, lead='', bild='', alt='', mehr=''):
    t = f'<h1>{h1}</h1>' + (f'<p class="lead">{lead}</p>' if lead else '') + (f'<div class="reihe">{mehr}</div>' if mehr else '')
    if bild:
        return f'<section class="kopf bild"><div class="wrap"><div>{t}</div><img src="images/{bild}" alt="{alt}" width="1200" height="896"></div></section>'
    return f'<section class="kopf"><div class="wrap">{t}</div></section>'


sec = lambda i, s='', a='': '<section class="sec"' + (' id="' + a + '"' if a else '') + s + '><div class="wrap">' + i + '</div></section>'
ink = lambda *l: '<ul class="ink">' + ''.join(f'<li>{ico("check", 22)}{x}</li>' for x in l) + '</ul>'
adr = 'autocomplete="off" placeholder="Straße, Ort oder Flughafen"'

# ── Startseite ───────────────────────────────────────────────────
ZAHL = [('Bar', 'Bar'), ('Karte', 'Karte')]
WAGEN = [('Kombi', 'Kombi'), ('Van', 'Großraum (Bus)')]
start = f'''<section class="hero fahrt" id="buchen">
<div class="bg"><img src="images/fahrt.webp" alt="Hellelfenbeinfarbenes Taxi auf der Landstraße, am Horizont die Alpen" width="1920" height="1072" fetchpriority="high"></div>
<div class="wrap">
<div class="hd"><h1><span style="color:#FFCC00">Taxi</span>Freising.de</h1><p>Ihr Taxi in Freising: Flughafen, Stadt und Umland. Tag und Nacht.</p></div>
<div class="card" id="karte">
<div data-schritt="0">
<div class="r1">
<div class="weg">
<div class="f"><label for="von">Abholort</label><input class="in" id="von" {adr}></div>
<button type="button" class="sw" id="tausch" aria-label="Abholort und Zielort tauschen">{ico('arrows-down-up')}</button>
<div class="f"><label for="nach">Zielort</label><input class="in" id="nach" {adr}></div>
</div>
<div class="r1b"><div class="f" data-vor><label for="dat">Datum</label><input class="in" id="dat" type="date" style="padding:0 8px"></div><div class="f" data-vor><label for="zeit">Uhrzeit</label><input class="in" id="zeit" type="time" value="08:00"></div><div class="f"><span>Personen</span>{stp('pax', 'Eine Person')}</div></div>
</div>
<div class="r2">
{seg('id="wann"', 'Wann möchten Sie fahren?', [('vor', 'Vorbestellen'), ('sofort', 'Jetzt sofort')])}
<div class="str" aria-live="polite"><div id="strecke" style="font-weight:600">Abholort und Zielort eingeben</div><div id="preisinfo" style="font-size:15px;color:#445766">Der Preis erscheint sofort.</div></div>
<div class="pr" id="preis" aria-live="polite" hidden></div>
<div class="go"><button type="button" class="btn y" id="weiter" data-vor>Weiter{ico('arrow-right')}</button><a class="btn y" href="{TELN}" data-sofort hidden>{ico('phone')}Anrufen</a><a class="btn o" id="wa" href="{WA}" target="_blank" rel="noopener" data-sofort hidden>{ico('whatsapp-logo')}WhatsApp</a></div>
</div>
<p class="meld" id="hinweis" role="alert" hidden></p>
</div>
<div data-schritt="1" hidden>
<div class="kz"><div><b id="z-kurz"></b><small id="z-wann"></small></div><button type="button" class="txt" id="zurueck">Ändern</button></div>
<form class="dt" id="daten" novalidate>
{feld('nm', 'Name', 'autocomplete="name" data-fokus')}
{feld('em', 'E-Mail', 'type="email" autocomplete="email" inputmode="email"')}
{feld('tl', 'Telefon oder WhatsApp', 'type="tel" autocomplete="tel"')}
{feld('gv', 'Straße und Hausnummer der Abholung', 'autocomplete="off"').replace('class="f"', 'class="f" id="f-genau-von"')}
{feld('gn', 'Zieladresse genau (optional)', 'autocomplete="off"').replace('class="f"', 'class="f" id="f-genau-nach"')}
{feld('fl', 'Flugnummer (optional)', 'placeholder="LH 1234" autocomplete="off"').replace('class="f"', 'class="f" id="f-flug"')}
<div class="f"><span>Kindersitze, kostenlos</span>{stp('kind', 'Ein Kindersitz')}</div>
{feld('al', 'Alter der Kinder', 'placeholder="z. B. 2 und 6 Jahre" autocomplete="off"').replace('class="f"', 'class="f" id="f-alter" hidden')}
<div class="f"><span>Fahrzeug</span>{seg('id="fz"', 'Fahrzeug', WAGEN)}</div>
<div class="f"><span>Bezahlen</span>{seg('id="zahl"', 'Bezahlen', ZAHL)}</div>
{feld('an', 'Anmerkung (optional)', 'maxlength="500" placeholder="z. B. viel Gepäck" autocomplete="off"', 'f anm')}
<button type="submit" class="btn y" id="senden">Jetzt buchen</button>
<p class="klein w">Mit der Buchung gelten unsere <a href="agb.html">AGB</a>. Hinweise zum <a href="datenschutz.html">Datenschutz</a>.</p>
</form>
<p class="meld" id="nein" role="alert" hidden></p>
<p class="lang">Auch die Rückfahrt buchen? <a id="lang" href="anfrage.html">Zum ausführlichen Formular</a></p>
</div>
<div class="fertig" data-schritt="2" hidden>
<div><h3 id="d-name" tabindex="-1" data-fokus></h3><p><b id="d-kurz"></b><br><span id="d-wann"></span></p><p style="margin-top:8px">Buchungsnummer: <b id="d-nr"></b></p><p style="color:#445766">Eine E-Mail mit allen Angaben ist unterwegs an <b id="d-mail"></b>. Wir prüfen die Fahrt und schicken Ihnen dann die verbindliche Bestätigung. Fragen? <a href="{TELN}">{TEL}</a></p><p id="d-nacht" hidden style="margin-top:10px"><b>Ihre Fahrt liegt in der Nacht.</b> Bitte rufen Sie uns zur Sicherheit zusätzlich kurz an.</p></div>
<button type="button" class="btn o" id="neu">Neue Fahrt</button>
</div>
</div>
</div>
</section>

{sec(f"""<h2>Was kostet die Fahrt?</h2>
<p class="lead" style="margin-top:14px">Gemeinde auf der Karte oder in der Liste antippen. Die Preise gelten bis zur Ortsmitte, für bis zu 4 Personen und eine einfache Fahrt.</p>
{rechner()}
{TARIF}
<p style="margin-top:22px;color:#445766;font-size:16px;max-width:86ch">Wenn Sie online buchen, sehen Sie den Festpreis für Ihre genaue Adresse vorher. Ohne Vorbestellung gilt der Taxitarif des Landkreises Freising (oben, Stand Juni 2026).</p>
<div style="margin-top:72px">{fernziele()}</div>""", '', 'tarife')}

{sec(LUFT, '', 'flughafen')}

<section class="sec" id="fahrzeuge"><div class="wrap cars" id="wagen">
<div class="pic"><img data-v="limo" src="images/limo.webp" alt="Cremefarbene Mercedes Limousine als Taxi" loading="lazy"><img class="on" data-v="kombi" src="images/kombi.webp" alt="Cremefarbener Mercedes Kombi als Taxi" loading="lazy"><img data-v="van" src="images/van.webp" alt="Cremefarbenes Mercedes Großraumtaxi" loading="lazy"><img data-v="koffer" src="images/kofferraum.webp" alt="Offener Kofferraum des Kombis mit mehreren Koffern" loading="lazy"><img data-v="innen" src="images/innen.webp" alt="Innenraum des Großraumtaxis mit gegenüberliegenden Ledersitzen" loading="lazy"></div>
<div style="display:flex;flex-direction:column;gap:22px">
<h2>Welches Taxi passt?</h2>
<div class="f"><span>Personen</span>{stp('w-pax', 'Eine Person', ' style="max-width:220px"')}</div>
<div class="f"><span>Gepäck</span>{seg('id="w-gep"', 'Gepäck', [('wenig', 'Wenig'), ('viel', 'Viel')], 1, 'chips')}</div>
<div aria-live="polite" style="border-top:1px solid #C9D5DC;padding-top:20px"><h3 id="w-name" style="font-size:32px">Kombi</h3><p id="w-text" style="margin-top:6px;color:#445766">Bis zu 4 Personen und großer Kofferraum. Unsere erste Wahl für den Urlaub.</p></div>
<div><button type="button" class="btn o" id="w-innen">Kofferraum zeigen</button></div>
</div>
</div></section>

{sec(f"""<span id="vorteile"></span><h2 style="max-width:18ch">Mehr als nur zum Flughafen</h2>
<div class="srv" style="margin-top:36px">
<div class="big"><img src="images/kindersitz.webp" alt="Kindersitz mit Teddybär auf der Rückbank" loading="lazy"><div style="padding:26px 28px 28px"><h3>Kindersitze kostenlos</h3><p style="margin-top:8px">Babyschale, Kindersitz oder Sitzerhöhung. Bei der Buchung angeben, dann ist der Sitz eingebaut, wenn wir kommen.</p></div></div>
<div class="foto"><img src="images/krankenfahrt-klinik.webp" alt="Taxifahrer hilft einer älteren Dame vor der Klinik beim Einsteigen" loading="lazy"><h3>Krankenfahrten</h3><p>Zu Klinik, Arzt, Dialyse oder Reha, mit Hilfe beim Ein- und Aussteigen.</p></div>
<div class="foto"><img src="images/stadion.webp" alt="Fahrgäste steigen vor der beleuchteten Allianz Arena in ein Großraumtaxi" loading="lazy"><h3>Stadion und Konzerte</h3><p>Hin- und Rückfahrt vorab gebucht, mit festem Treffpunkt nach dem Abpfiff.</p></div>
<div style="background:#FFCC00"><h3>Kurierfahrten</h3><p style="color:#2B3A45">Dokumente, Ersatzteile oder vergessenes Gepäck. Direkt gefahren, noch am selben Tag.</p></div>
<div style="background:#DCE7ED"><h3>Firmen fahren auf Rechnung</h3><p>Für Mitarbeiter, Gäste und Geschäftspartner, auf Wunsch mit Namensschild.</p></div>
</div>
<p style="margin-top:24px"><a href="leistungen.html"><b>Alle Leistungen ansehen</b></a></p>""", '', 'leistungen')}

<section class="dom" style="margin-top:112px"><img src="images/domberg.webp" srcset="images/domberg-900.webp 900w, images/domberg.webp 1920w" sizes="100vw" width="1920" height="993" alt="Der Freisinger Domberg von Süden, davor eine Wiese" loading="lazy"><div class="wrap"><div class="box">
<h2>Den Koffer trug hier schon ein Bär</h2>
<p style="margin-top:14px;font-size:20px;max-width:58ch">Der Legende nach schleppte er dem heiligen Korbinian das Gepäck bis nach Rom. Heute steht der Bär im Freisinger Stadtwappen. Um Ihre Koffer kümmern sich unsere Fahrer, mit über 20 Jahren Erfahrung.</p>
</div></div></section>

<section class="sec" id="kontakt"><div class="wrap end">
<div><h2 style="margin-bottom:22px">Häufige Fragen</h2>
{''.join(f'<details{" open" if n == 0 else ""}><summary>{q}{ico("plus")}</summary><p>{a}</p></details>' for n, (q, a) in enumerate([
    ('Wie lange warten Sie am Flughafen?', 'Bis zu 60 Minuten nach der Landung warten wir kostenlos. Verspätungen sehen wir über Ihre Flugnummer.'),
    ('Kann ich kostenlos stornieren?', 'Ja, bis 3 Stunden vor der Abholung.'),
    ('Wie kann ich bezahlen?', 'Bar oder mit Karte: Visa, Mastercard, American Express, Diners Club und Maestro. Firmenkunden zahlen auf Wunsch per Rechnung.'),
    ('Ich brauche sofort ein Taxi. Was tun?', f'Rufen Sie uns an, das geht am schnellsten: {TEL}. Wir sind rund um die Uhr erreichbar.')]))}
</div>
<div style="display:flex;flex-direction:column;gap:20px">
<h2>Lieber persönlich?</h2>
<p class="lead">Rufen Sie an oder schreiben Sie uns. Wir sind rund um die Uhr erreichbar.</p>
<div class="reihe">{anruf()}{chat()}</div>
<p style="color:#445766">N &amp; N Taxi GbR, Eisvogelweg 2, 85356 Freising<br><a href="mailto:osman@taxifreising.de">osman@taxifreising.de</a></p>
</div>
</div></section>'''
seite('index.html', 'Taxi Freising – 24/7 Taxiservice & Flughafentransfer München', 'Taxi Freising: Ihr zuverlässiger Transfer-Service zum/vom Flughafen München. 24/7 erreichbar. Festpreise. Tel: 0151 4162 0000', start, start=True,
      vorab='<link rel="preload" href="images/fahrt.webp" as="image" type="image/webp">\n')

# ── Flughafentransfer ────────────────────────────────────────────
seite('flughafentransfer.html', 'Flughafentransfer – Taxi Freising', 'Flughafentransfer Freising: Transfer zum/vom Flughafen München. Festpreise für alle Strecken. Tel: 0151 4162 0000',
      kopf('Zum Flughafen München', 'Wir holen Sie zu Hause ab und bringen Sie direkt zu Ihrem Terminal. Ihr Auto bleibt in der Garage, das Gepäck tragen wir.', 'ankunft.webp', 'Fahrer im Anzug hält am Ausgang ein Schild mit der Aufschrift Herzlich Willkommen', buchen('?von=fsx&amp;nach=muc') + anruf('o'))
      + sec(LUFT)
      + sec(f'''<h2>Vom Flughafen in den Landkreis und nach München</h2>
<p class="lead" style="margin-top:14px">Preise bis zur Ortsmitte, für bis zu 4 Personen, einfache Fahrt. Zur Messe und zum Hauptbahnhof gilt ein amtlicher Festpreis.</p>{rechner('muc')}''')
      + sec(fernziele('h2', True), '', 'fernziele')
      + sec('''<div class="zwei">
<div><h2>Abholung mit Namensschild</h2><p>Unser Fahrer steht mit einem Namensschild direkt vor dem Ausgang an der Gepäckausgabe. Sie können Messegäste, Geschäftspartner, Eltern oder Kinder nicht selbst abholen? Rufen Sie uns an. Wir sind in der Nähe des Flughafens und übernehmen das gern.</p></div>
<div><h2>Gepäckservice</h2><p>Unser Fahrer trägt Ihr Gepäck von zu Hause bis zum Schalter am Flughafen. Kindersitze sind kostenlos, geben Sie den Bedarf einfach bei der Buchung an.</p></div>
<div><h2>Bequem bezahlen</h2><p>Bar oder mit Karte im Taxi: Visa, Mastercard, American Express, Diners Club und Maestro. Firmenkunden und Agenturen können auf Rechnung bezahlen.</p></div>
<div><h2>Bestellen per E-Mail</h2><p>Schreiben Sie an <a href="mailto:osman@taxifreising.de">osman@taxifreising.de</a>. Eine Bestellung per E-Mail gilt erst, wenn wir Sie zurückgerufen haben. Kommt innerhalb von 30 Minuten kein Rückruf, bestellen Sie bitte telefonisch.</p></div>
</div>'''))

# ── Tarife ───────────────────────────────────────────────────────
seite('preise.html', 'Tarife – Taxi Freising', 'Taxitarife Freising: Grundpreise und Festpreise. Mindestfahrpreis 5,90 €, Kilometerpreis ab 2,50 €.',
      kopf('Unsere Tarife', 'Bei Vorbestellung nennen wir Ihnen vorher einen Festpreis. Für Fahrten ohne Vorbestellung gilt der Taxitarif des Landkreises Freising.')
      + f'<div class="wrap">{TARIF}<p class="klein" style="margin-top:22px;max-width:86ch">Stand Juni 2026, Taxitarifordnung des Landkreises Freising. Die Wartezeit gilt auch im Stau.</p></div>'
      + sec('''<h2>Feste Preise</h2><p class="lead" style="margin-top:14px">Diese drei Strecken kosten in beide Richtungen immer gleich viel.</p>
<div class="fest"><div class="bab"><span>Flughafen und Messe</span><b>90 €</b></div><div class="bab"><span>Flughafen und Hauptbahnhof</span><b>96 €</b></div><div class="bab"><span>Messe und Hauptbahnhof</span><b>41 €</b></div></div>
<p class="klein" style="margin-top:16px">Ab der fünften Person kommen einmalig 10 € dazu.</p>''')
      + sec(f'<h2>Andere Strecken ausrechnen</h2>{rechner()}<p style="margin-top:22px;color:#445766;font-size:16px;max-width:86ch">Preise bis zur Ortsmitte, für bis zu 4 Personen, einfache Fahrt. Den Festpreis für Ihre genaue Adresse sehen Sie bei der Buchung. Weitere Ziele wie Salzburg oder Augsburg stehen unter <a href="flughafentransfer.html#fernziele">Fernfahrten</a>.</p>')
      + sec('<h2>Immer inklusive</h2>' + ink('Kindersitze', 'Gepäckservice', '60 Minuten Wartezeit am Flughafen', 'Namensschild bei der Abholung')))

# ── Leistungen ───────────────────────────────────────────────────
seite('leistungen.html', 'Leistungen – Taxi Freising', 'Unsere Leistungen: Flughafentransfer, Krankenfahrten, Ausflüge, Stadion und Konzerte, Messe, Gruppen, Ski-Transfer und Kurierfahrten.',
      kopf('Was wir für Sie tun', 'Zum Terminal, in die Klinik, ins Stadion oder in die Berge. Rund um die Uhr.')
      + sec(f'''<div class="dienst">
<article class="a" id="flughafentransfer"><img src="images/abflug.webp" alt="Reisender mit Koffer in einer Flughafenhalle"><div><h2>Flughafentransfer</h2><p>Keine Parkplatzsuche, kein Kofferschleppen, kein Umsteigen. Wir holen Sie zu Hause ab und bringen Sie bequem zum Flughafen. Gepäckservice und Kindersitze gehören dazu.</p><a href="flughafentransfer.html">Mehr zum Flughafentransfer</a></div></article>
<article class="b" id="krankenfahrten"><img src="images/krankenfahrt.webp" alt="Fahrer schiebt eine Dame im Rollstuhl zum Großraumtaxi"><div><h2>Krankenfahrten</h2><p>Sitzend zu Klinik, Arzt, Dialyse oder Reha. Der Faltrollstuhl fährt mit. Mit Berufsgenossenschaften und privaten Versicherungen rechnen wir direkt ab, sonst bekommen Sie eine Quittung.</p></div></article>
<article class="b" id="ausfluege"><img src="images/ausflug.webp" alt="Taxi an einem Bergsee, eine Familie macht einen Ausflug" loading="lazy"><div><h2>Ausflüge</h2><p>Neuschwanstein, Königssee, Chiemsee oder Salzburg. Ihr Fahrer wartet vor Ort und bringt Sie zurück, zum vorher vereinbarten Preis.</p></div></article>
<article class="a" id="stadion"><img src="images/stadion.webp" alt="Fahrgäste steigen vor der beleuchteten Allianz Arena in ein Großraumtaxi" loading="lazy"><div><h2>Stadion und Konzerte</h2><p>Allianz Arena, Olympiapark oder SAP Garden: Hin- und Rückfahrt vorab gebucht, mit festem Treffpunkt nach dem Ende. Kein Warten am überfüllten Taxistand.</p></div></article>
<article class="a" id="messe"><img src="images/messe.webp" alt="Drei Taxis vor dem Eingang der Messe München" loading="lazy"><div><h2>Messe und Business</h2><p>Vom Terminal direkt zum Messeeingang, für Teams auch mit mehreren Fahrzeugen. Ihre Gäste holen wir mit Namensschild ab, die Rechnung geht an die Firma.</p></div></article>
<article class="b" id="gruppen"><img src="images/feier.webp" alt="Gäste einer Feier steigen vor einem Hotel in ein Großraumtaxi" loading="lazy"><div><h2>Gruppen und Feiern</h2><p>Hochzeit, Firmenfeier oder Verein: bis zu 8 Personen pro Großraumtaxi, bei Bedarf mehrere Wagen zur gleichen Zeit.</p></div></article>
<article class="c gelb" id="ski"><div><h2>Ski-Transfer</h2><p>Kitzbühel, Ischgl oder Sölden: vom Flughafen direkt vor Ihr Hotel, mit Platz für Ski und Snowboard.</p></div></article>
<article class="c" id="kurier"><div><h2>Kurierfahrten</h2><p>Dokumente, Ersatzteile, Medikamente oder vergessenes Gepäck. Direkt gefahren, noch am selben Tag.</p></div></article>
<article class="c blau" id="kinder"><div><h2>Mit Kindern</h2><p>Babyschale, Kindersitz oder Sitzerhöhung sind kostenlos und schon eingebaut, wenn wir kommen.</p></div></article>
</div>
<div class="reihe" style="margin-top:36px">{anruf()}{chat()}</div>'''))

# ── Fuhrpark ─────────────────────────────────────────────────────
li = lambda *x: '<ul>' + ''.join(f'<li>{i}</li>' for i in x) + '</ul>'
seite('fuhrpark.html', 'Unser Fuhrpark – Taxi Freising', 'Unser Fuhrpark: Kombi, Van, Limousine. Moderne Fahrzeuge für jeden Bedarf.',
      kopf('Unsere Fahrzeuge', 'Kombi, Großraumtaxi oder Limousine. Nennen Sie uns bei der Buchung Ihren Wunsch.')
      + sec('''<div class="wagen">
<article id="van"><img src="images/van.webp" alt="Cremefarbenes Mercedes Großraumtaxi"><div><h2>Großraumtaxi</h2><b class="gr">Bis zu 8 Fahrgäste</b><p>Viel Platz für Gruppen und umfangreiches Gepäck. Ein Faltrollstuhl fährt mit.</p></div></article>
<div class="paar">
<article id="kombi"><img src="images/kombi.webp" alt="Cremefarbener Mercedes Kombi als Taxi"><div><h2>Kombi</h2><b class="gr">Bis zu 4 Fahrgäste</b><p>Bequeme Sitze und ein großer Gepäckraum, auch für Kisten oder einen kleinen Umzug.</p></div></article>
<article id="limousine"><img src="images/limo.webp" alt="Cremefarbene Mercedes Limousine als Taxi"><div><h2>Limousine</h2><b class="gr">Bis zu 4 Fahrgäste</b><p>Gehobene Ausstattung, gut für Geschäftsfahrten.</p></div></article>
</div></div>''')
      + sec('<h2>Ausstattung</h2><div class="aus"><div><h3>Komfort und Sicherheit</h3>' + li('Klimaanlage', 'USB-Ladestationen', 'Kostenloses Mineralwasser', 'ABS und Airbags') + '</div><div><h3>Für Kinder</h3>' + li('Babyschale, kostenlos', 'Kindersitze, kostenlos', 'Sitzerhöher, kostenlos') + '</div><div><h3>Gepäck und Extras</h3>' + li('Großer Gepäckraum', 'Dachgepäckträger auf Wunsch', 'Platz für den Faltrollstuhl', 'WLAN auf Wunsch') + '</div></div>'))

# ── Kontakt ──────────────────────────────────────────────────────
seite('kontakt.html', 'Kontakt – Taxi Freising', 'Taxi Freising, Kontakt. 24/7 erreichbar. Tel: 0151 4162 0000',
      kopf('So erreichen Sie uns', 'Rund um die Uhr, auch an Feiertagen.')
      + f'''<section style="padding-top:36px"><div class="wrap"><div class="kon">
<div class="tel"><div><h2>Am schnellsten per Telefon</h2><p style="margin-top:10px;max-width:44ch">Für Sofortfahrten und kurzfristige Bestellungen rufen Sie bitte an.</p></div><div><a class="nr" href="{TELN}">{TEL}</a><div class="reihe" style="margin-top:24px">{chat('WhatsApp schreiben', 'k')}</div></div></div>
<div><dl><div><dt>Firma</dt><dd>N &amp; N Taxi GbR</dd></div><div><dt>Adresse</dt><dd>Eisvogelweg 2<br>85356 Freising</dd></div><div><dt>E-Mail</dt><dd><a href="mailto:osman@taxifreising.de">osman@taxifreising.de</a></dd></div><div><dt>Antwort per E-Mail</dt><dd>innerhalb von 30 Minuten</dd></div></dl></div>
</div></div></section>''')

# ── Anfrage ──────────────────────────────────────────────────────
p = lambda n, t, a='', c='f': feld('a-' + n, t, a, c, n)
seite('anfrage.html', 'Fahrt buchen – Taxi Freising', 'Taxi in Freising oder zum Flughafen München online buchen. Festpreis sofort sehen, Bestätigung per E-Mail.', bar=False, inhalt=
      kopf('Fahrt buchen', 'Mit Rückfahrt, Gepäck, Kindersitzen und besonderen Wünschen. Den Festpreis sehen Sie, bevor Sie buchen.')
      + f'''<section><div class="wrap">
<div class="schmal" id="fertig" tabindex="-1" hidden><h2>Danke, Ihre Buchung ist eingegangen.</h2><p style="margin-top:12px">Buchungsnummer: <b id="d-nr"></b>, Gesamtpreis: <b id="d-preis"></b></p><p style="margin-top:12px">Eine E-Mail mit allen Angaben ist unterwegs an <b id="d-mail"></b>. Wir prüfen die Fahrt und schicken Ihnen dann die verbindliche Bestätigung. Fragen? <a href="{TELN}"><b>{TEL}</b></a></p><p id="d-nacht" hidden style="margin-top:10px"><b>Ihre Fahrt liegt in der Nacht.</b> Bitte rufen Sie uns zur Sicherheit zusätzlich kurz an.</p><p style="margin-top:22px"><a href="index.html">Zur Startseite</a></p></div>
<div class="anf">
<form id="anfrageForm" novalidate>
<fieldset><legend>Strecke und Termin</legend><div class="felder">
{p('abholort', 'Abholort', adr, 'f pos')}{p('zielort', 'Zielort', adr, 'f pos')}
{p('abholdatum', 'Datum', 'type="date"', 'f d h')}{p('abholzeit', 'Uhrzeit', 'type="time"', 'f d h')}{p('flugnummer', 'Flugnummer (optional)', 'placeholder="LH 1234" autocomplete="off"', 'f d')}
<div class="f d h"><span>Personen</span>{stp('z-pax', 'Eine Person', ' data-z="pax"')}</div><div class="f d h"><span>Gepäckstücke</span>{stp('z-gep', 'Ein Gepäckstück', ' data-z="gep"')}</div>
<div class="f g"><span>Fahrzeug</span>{seg('data-wahl="fahrzeug"', 'Fahrzeug', WAGEN)}</div>
</div></fieldset>
<fieldset><legend>Rückfahrt (optional)</legend><div class="felder">{p('rueckfahrt_datum', 'Datum', 'type="date"', 'f d h')}{p('rueckfahrt_zeit', 'Uhrzeit', 'type="time"', 'f d h')}</div></fieldset>
<fieldset><legend>Kindersitze, kostenlos</legend><div class="felder">
<div class="f d"><span>Babyschale, 0 bis 12 Monate</span>{stp('z-baby', 'Eine Babyschale', ' data-z="baby"')}</div><div class="f d"><span>Kindersitz, 1 bis 4 Jahre</span>{stp('z-kinder', 'Ein Kindersitz', ' data-z="kinder"')}</div><div class="f d"><span>Sitzerhöhung, 4 bis 12 Jahre</span>{stp('z-sitz', 'Eine Sitzerhöhung', ' data-z="sitz"')}</div></div></fieldset>
<fieldset><legend>Ihre Daten</legend><div class="felder">
<div class="f g"><span>Anrede (optional)</span>{seg('data-wahl="anrede"', 'Anrede', [('', 'Keine Angabe'), ('Frau', 'Frau'), ('Herr', 'Herr')])}</div>
{p('vorname', 'Vorname', 'autocomplete="given-name"')}{p('nachname', 'Nachname', 'autocomplete="family-name"')}
{p('email', 'E-Mail', 'type="email" autocomplete="email"')}{p('phone', 'Telefon oder WhatsApp', 'type="tel" autocomplete="tel"')}
<div class="f g"><span>Bezahlen</span>{seg('data-wahl="zahlung"', 'Bezahlen', ZAHL)}</div>
<div class="f g"><label for="a-anm">Anmerkungen (optional)</label><textarea class="in" id="a-anm" name="anmerkungen"></textarea></div>
</div></fieldset>
<div><div class="gesamt" id="a-preis" aria-live="polite"><b></b><span></span></div>
<button type="submit" class="btn y" id="senden">Jetzt buchen</button>
<p class="klein" style="margin-top:12px">Mit der Buchung gelten unsere <a href="agb.html">AGB</a>. Hinweise zum <a href="datenschutz.html">Datenschutz</a>.</p><p class="meld" id="nein" role="alert" hidden></p></div>
</form>
<aside><div><h2>Lieber anrufen?</h2><p style="margin:10px 0 16px;color:#445766">Wir sind rund um die Uhr erreichbar.</p><div class="reihe">{anruf()}{chat()}</div></div>
<div><h2>Immer dabei</h2>{ink('60 Minuten Wartezeit am Flughafen', 'Kostenlos stornieren bis 3 Stunden vorher', 'Kindersitze und Gepäckhilfe')}</div></aside>
</div></div></section>''')

# ── Rechtliches: Wortlaut unverändert aus tools/seiten/*.html ────
for d, t, h in [('impressum', 'Impressum – Taxi Freising', 'Impressum'), ('datenschutz', 'Datenschutz – Taxi Freising', 'Datenschutzerklärung'), ('agb', 'AGB – Taxi Freising', 'Allgemeine Geschäftsbedingungen')]:
    seite(d + '.html', t, '', f'<section class="kopf"><div class="wrap"><h1 lang="de">{h}</h1><div class="recht">{lies("seiten", d + ".html")}</div></div></section>', bar=False)

# ── Angebot bestätigen (Kunde) und erstellen (intern) ────────────
zeilen = lambda *l: '<dl>' + ''.join(f'<dt>{t}</dt><dd id="{i}">-</dd>' for t, i in l) + '</dl>'
seite('bestaetigen.html', 'Buchung bestätigen – Taxi Freising', '', index=False, bar=False, inhalt=
      kopf('Buchung bestätigen', 'Bitte prüfen Sie Ihre Fahrt und bestätigen Sie die Buchung.')
      + f'''<section><div class="wrap"><div class="schmal">
<p id="laden" role="status">Daten werden geladen</p>
<div id="angebot" hidden><h2>Ihre Fahrt</h2>{zeilen(('Von', 'abholort'), ('Nach', 'zielort'), ('Datum', 'datum'), ('Uhrzeit', 'zeit'), ('Fahrgäste', 'fahrgaeste'))}<span class="klein">Gesamtpreis</span><div class="gross" id="price"></div>
<div class="reihe"><button type="button" class="btn y" id="confirmBtn">Verbindlich bestätigen</button></div><p class="meld" id="nein" role="alert" hidden></p></div>
<div id="fertig" tabindex="-1" hidden><h2>Ihre Buchung ist bestätigt.</h2><p style="margin-top:12px">Vielen Dank. Die Bestätigung kommt per E-Mail.</p></div>
<p class="klein" style="margin-top:28px">Fragen? <a href="{TELN}"><b>{TEL}</b></a></p>
</div></div></section>''', skript=lies('seiten', 'bestaetigen.js'))
seite('admin-quote.html', 'Angebot erstellen – Taxi Freising Admin', '', index=False, bar=False, inhalt=
      kopf('Angebot erstellen', 'Festpreis festlegen und dem Kunden per E-Mail senden.')
      + f'''<section><div class="wrap"><div class="schmal">
<p id="laden" role="status">Anfrage wird geladen</p>
<div id="angebot" hidden><h2 id="customerName"></h2>{zeilen(('Von', 'abholort'), ('Nach', 'zielort'), ('Datum', 'datum'), ('Fahrgäste', 'fahrgaeste'), ('Gepäck', 'gepaeck'), ('Fahrzeug', 'fahrzeug'), ('Flugnummer', 'flugnummer'), ('Kindersitze', 'kindersitz'), ('Anmerkungen', 'anmerkungen'), ('Telefon', 'customerPhone'), ('E-Mail', 'customerEmail'))}
<div style="display:grid;gap:16px">{feld('price', 'Festpreis in Euro', 'type="number" min="0" step="0.01" inputmode="decimal" placeholder="85.00"')}<div class="f"><label for="note">Hinweis für den Kunden (optional)</label><textarea class="in" id="note"></textarea></div><div><button type="button" class="btn y" id="submitBtn">Angebot senden</button></div></div><p class="meld" id="nein" role="alert" hidden></p></div>
<div id="fertig" tabindex="-1" hidden><h2 id="f-titel">Angebot versendet.</h2><p id="f-text" style="margin-top:12px">Der Kunde hat das Angebot per E-Mail bekommen und kann es mit einem Klick bestätigen.</p></div>
</div></div></section>''', skript=lies('seiten', 'admin-quote.js'))

# ── Für Suchmaschinen ────────────────────────────────────────────
S = ['', 'flughafentransfer.html', 'preise.html', 'leistungen.html', 'fuhrpark.html', 'kontakt.html', 'anfrage.html', 'impressum.html', 'datenschutz.html', 'agb.html']
open(os.path.join(F, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{SITE}{x}</loc></url>\n' for x in S) + '</urlset>\n')
open(os.path.join(F, 'robots.txt'), 'w').write(f'User-agent: *\nDisallow: /api/\n\nSitemap: {SITE}sitemap.xml\n')
print('Version', V)
