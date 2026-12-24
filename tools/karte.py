#!/usr/bin/env python3
"""Baut tools/landkreis.json: Gemeinden, Straßen, Flüsse, Flughafen und Fahrstrecken für die Karte.
Quelle: OpenStreetMap (Overpass-Abzüge gem/orte/netz/flug.json im Ordner argv[1]), Strecken über OSRM.
Nur nötig, wenn sich Ziele ändern. Danach: bun tools/preise.ts && python3 tools/build.py"""
import json, math, os, subprocess, sys, time
T = os.path.dirname(os.path.abspath(__file__)); Q = sys.argv[1]
lade = lambda n: json.load(open(os.path.join(Q, n + '.json')))['elements']
LON0, LAT0, K = 11.455, 48.625, 1900.0            # Ursprung links oben, 1° Breite = K Einheiten
C = math.cos(math.radians(48.4))
P = lambda lon, lat: ((lon - LON0) * C * K, (LAT0 - lat) * K)

def dp(p, e):
    """Douglas-Peucker, Endpunkte bleiben stehen"""
    if len(p) < 3: return p
    (ax, ay), (bx, by) = p[0], p[-1]; dx, dy = bx - ax, by - ay; l = dx * dx + dy * dy; m, i = 0, 0
    for k in range(1, len(p) - 1):
        x, y = p[k]; t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l)) if l else 0
        d = math.hypot(x - ax - t * dx, y - ay - t * dy)
        if d > m: m, i = d, k
    return dp(p[:i + 1], e)[:-1] + dp(p[i:], e) if m > e else [p[0], p[-1]]

z = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
def pfad(p, zu=False):
    s = f'M{z(p[0][0])} {z(p[0][1])}'; x, y = round(p[0][0], 1), round(p[0][1], 1)
    for a, b in p[1:]:
        a, b = round(a, 1), round(b, 1)
        if (a, b) == (x, y): continue
        s += f'l{z(a - x)} {z(b - y)}'; x, y = a, b
    return (s + ('z' if zu else '')).replace(' -', '-')

def kette(teile):
    """Linienstücke an gleichen Enden zu Ringen oder langen Linien verbinden"""
    teile = [t for t in teile if len(t) > 1]; aus = []
    while teile:
        r = teile.pop()
        weiter = True
        while weiter and r[0] != r[-1]:
            weiter = False
            for i, t in enumerate(teile):
                if t[0] == r[-1]: r = r + t[1:]
                elif t[-1] == r[-1]: r = r + t[::-1][1:]
                elif t[-1] == r[0]: r = t + r[1:]
                elif t[0] == r[0]: r = t[::-1] + r[1:]
                else: continue
                teile.pop(i); weiter = True; break
        aus.append(r)
    return aus
flaeche = lambda r: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:]))) / 2

# id, Kurzname, voller Name, Adresse (dieselbe wie in der Buchung), Mittelpunkt
ZIELE = [
 ('muc', 'Flughafen', 'Flughafen München', None, 48.3538, 11.7861), ('fs', 'Freising', 'Freising', None, 48.40083, 11.74396),
 ('all', 'Allershausen', 'Allershausen', '85391 Allershausen', 0, 0), ('att', 'Attenkirchen', 'Attenkirchen', '85395 Attenkirchen', 0, 0),
 ('au', 'Au', 'Au in der Hallertau', '84072 Au in der Hallertau', 0, 0), ('ech', 'Eching', 'Eching', '85386 Eching', 48.29759, 11.62216),
 ('fah', 'Fahrenzhausen', 'Fahrenzhausen', '85777 Fahrenzhausen', 0, 0), ('gam', 'Gammelsdorf', 'Gammelsdorf', '85408 Gammelsdorf', 0, 0),
 ('haa', 'Haag', 'Haag an der Amper', '85410 Haag an der Amper', 0, 0), ('hbm', 'Hallbergmoos', 'Hallbergmoos', '85399 Hallbergmoos', 0, 0),
 ('hoh', 'Hohenkammer', 'Hohenkammer', '85411 Hohenkammer', 0, 0), ('hoe', 'Hörgertshausen', 'Hörgertshausen', '85413 Hörgertshausen', 0, 0),
 ('kir', 'Kirchdorf', 'Kirchdorf an der Amper', '85414 Kirchdorf an der Amper', 48.45899, 11.65275), ('kra', 'Kranzberg', 'Kranzberg', '85402 Kranzberg', 0, 0),
 ('lan2', 'Langenbach', 'Langenbach', '85416 Langenbach', 0, 0), ('mar2', 'Marzling', 'Marzling', '85417 Marzling', 0, 0),
 ('mau', 'Mauern', 'Mauern', '85419 Mauern', 0, 0), ('moo', 'Moosburg', 'Moosburg', '85368 Moosburg an der Isar', 48.4704, 11.9372),
 ('nan', 'Nandlstadt', 'Nandlstadt', '85405 Nandlstadt', 0, 0), ('neu', 'Neufahrn', 'Neufahrn bei Freising', '85375 Neufahrn bei Freising', 0, 0),
 ('pau', 'Paunzhausen', 'Paunzhausen', '85307 Paunzhausen', 0, 0), ('rud', 'Rudelzhausen', 'Rudelzhausen', '84104 Rudelzhausen', 0, 0),
 ('wan', 'Wang', 'Wang', '85368 Wang', 48.49541, 11.93731), ('wol', 'Wolfersdorf', 'Wolfersdorf', '85395 Wolfersdorf', 0, 0),
 ('zol', 'Zolling', 'Zolling', '85406 Zolling', 0, 0),
 ('erd', 'Therme Erding', 'Therme Erding', None, 48.2917, 11.8876), ('are', 'Allianz Arena', 'Allianz Arena', None, 48.2188, 11.6247),
 ('mes', 'Messe München', 'Messe München', None, 48.1363, 11.6975), ('hbf', 'München Hbf', 'München Hauptbahnhof', None, 48.1408, 11.5583)]
knoten = {e['tags']['name']: (e['lat'], e['lon']) for e in lade('orte')}

# Gemeinden: jede Grenze einmal vereinfachen, damit Nachbarn lückenlos aneinander liegen
gem = {r['tags']['name']: r for r in lade('gem')}; weg, zahl = {}, {}
for r in gem.values():
    for m in r['members']:
        if m['type'] == 'way' and m['role'] in ('outer', 'inner', ''):
            zahl[m['ref']] = zahl.get(m['ref'], 0) + 1
            weg.setdefault(m['ref'], dp([P(g['lon'], g['lat']) for g in m['geometry']], 1.1))
gebiet, ziele = {}, []
for i, kurz, name, adr, lat, lon in ZIELE:
    r = gem.get(name)
    if r:
        ringe = [x for x in kette([weg[m['ref']] for m in r['members'] if m['type'] == 'way' and m['role'] != 'inner']) if x[0] == x[-1] and flaeche(x) > 8]
        assert ringe, name; gebiet[i] = ''.join(pfad(x[:-1], True) for x in ringe)
    if not lat: lat, lon = knoten[name]
    x, y = P(lon, lat); ziele.append(dict(id=i, kurz=kurz, name=name, adr=adr, x=round(x, 1), y=round(y, 1), lk=bool(r), ll=[lat, lon]))
assert len(gebiet) == 24, len(gebiet)
rand = ''.join(pfad(x) for x in kette([weg[k] for k, n in zahl.items() if n == 1]))

BOX = (-90, -60, 840, 1010)
drin = lambda p: BOX[0] <= p[0] <= BOX[2] and BOX[1] <= p[1] <= BOX[3]
def linien(ok, e, kurz):
    aus = []
    for r in kette([[P(g['lon'], g['lat']) for g in w['geometry']] for w in lade('netz') if ok(w['tags'])]):
        s = []
        for p in r + [None]:
            if p and drin(p): s.append(p); continue
            if len(s) > 1 and sum(math.dist(a, b) for a, b in zip(s, s[1:])) > kurz: aus.append(pfad(dp(s, e)))
            s = []
    return ''.join(aus)
# Autobahnen: nur eine Fahrtrichtung reicht optisch nicht, beide liegen aber deckungsgleich übereinander
autobahn = linien(lambda t: t.get('highway') == 'motorway', 1.2, 14)
strasse = linien(lambda t: t.get('highway') in ('trunk', 'primary'), 1.4, 16)
fluss = linien(lambda t: t.get('waterway') == 'river', 1.2, 10)

flug = lade('flug'); platz, bahn, term = '', '', ''
for e in flug:
    a = e['tags'].get('aeroway')
    if a == 'aerodrome': platz = ''.join(pfad(dp(x, .7), True) for x in kette([[P(g['lon'], g['lat']) for g in m['geometry']] for m in e['members'] if m['role'] == 'outer']))
    if a == 'runway': p = [P(g['lon'], g['lat']) for g in e['geometry']]; bahn += pfad([min(p), max(p)])

wege, meta = {}, {}
O = {z_['id']: z_ for z_ in ziele}
for ab in ('fs', 'muc'):
    for q in ziele:
        if q['id'] == ab: continue
        a, b = O[ab]['ll'], q['ll']; ueber = '11.7356,48.4120;' if (ab, q['id']) == ('muc', 'kir') else ''  # sonst großer Umweg
        u = f'https://router.project-osrm.org/route/v1/driving/{a[1]},{a[0]};{ueber}{b[1]},{b[0]}?overview=full&geometries=geojson'
        for v in range(4):
            try: r = json.loads(subprocess.run(['curl', '-sf', '-m', '20', '-A', 'map-build/1.0', u], capture_output=True).stdout)['routes'][0]; break
            except Exception as x: time.sleep(2); r = None
        assert r, u
        wege[ab + '-' + q['id']] = pfad(dp([P(*c) for c in r['geometry']['coordinates']], .8)); meta[ab + '-' + q['id']] = round(r['distance'] / 1000, 1)
        time.sleep(.15)
for q in ziele: q.pop('ll')
json.dump(dict(ziele=ziele, gebiet=gebiet, rand=rand, autobahn=autobahn, strasse=strasse, fluss=fluss, platz=platz, bahn=bahn, wege=wege, osrm=meta), open(os.path.join(T, 'landkreis.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
for k, v in dict(gebiet=json.dumps(gebiet), rand=rand, autobahn=autobahn, strasse=strasse, fluss=fluss, platz=platz, bahn=bahn, wege=json.dumps(wege)).items(): print(k, len(v))
print(meta)
