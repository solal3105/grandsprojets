# Phase 1 : lieux réels des épreuves, trajets à pied depuis les gares, trajets en voiture depuis les parkings relais
import json, math, sys, urllib.request, urllib.parse
sys.path.insert(0, '/tmp/build'); from geom import P
H = '/tmp/hs27/'
def overpass(ql):
    d = urllib.parse.urlencode({'data': ql}).encode()
    return json.load(urllib.request.urlopen(urllib.request.Request('https://overpass.openstreetmap.fr/api/interpreter', d, headers={'User-Agent': 'op-carte/1.0'}), timeout=180))['elements']
def way_poly(i):
    e = overpass(f'[out:json];way({i});out geom;')[0]
    return {'type': 'Polygon', 'coordinates': [[[round(p['lon'], 6), round(p['lat'], 6)] for p in e['geometry']]]}
def route(a, b, profil):
    q = urllib.parse.urlencode({'resource': 'bdtopo-osrm', 'profile': profil, 'optimization': 'fastest', 'start': f'{a[0]},{a[1]}', 'end': f'{b[0]},{b[1]}', 'geometryFormat': 'geojson', 'getSteps': 'false', 'timeUnit': 'minute'})
    r = json.load(urllib.request.urlopen('https://data.geopf.fr/navigation/itineraire?' + q, timeout=60))
    return {'m': round(r['distance']), 'min': round(r['duration']), 'geom': [[round(x, 6), round(y, 6)] for x, y in r['geometry']['coordinates']]}
E = json.load(open('/tmp/build3/emprises.json'))
LIEUX = {  # lieux officiels (office de tourisme Haute-Savoie Mont-Blanc) et points des parcours
    'parvis': (6.560391, 46.074787), 'cayenne': (6.644626, 45.933143), 'cachat': (6.591375, 46.399481),
    'pre_la_joux': (6.786993, 46.230863), 'lac_aux_dames': (6.71196, 46.08004), 'place_avet': (6.323066, 45.882158),
    'doussard_lac': (6.216599, 45.792226), 'rochexpo': (6.305503, 46.072846), 'pumptrack': (6.364553, 46.064136),
}
out = {'emprises': {
    'esserts': E['esserts'], 'parvis': way_poly(105790374), 'pumptrack': E['pumptrack'],
    'rochexpo': {'type': 'Polygon', 'coordinates': E['rochexpo']['coordinates'][0]},
    'cayenne': way_poly(38702043), 'cachat': way_poly(66976269),
}, 'lieux': LIEUX}
# Gares : (nom, point, [(clé cible, libellé, point)])
GARES = [
    ('annecy', 'Annecy', (6.121243, 45.901929), [('clm_depart', 'au départ du contre-la-montre, à l’hôtel de ville', P['annecy_hdv']), ('clm_arrivee', 'à l’arrivée, avenue d’Albigny', P['albigny'])]),
    ('sallanches', 'Sallanches - Combloux - Megève', (6.636208, 45.936043), [('trial', 'au stade de Cayenne, pour le trial', LIEUX['cayenne']), ('pied', 'au pied de la côte de Domancy', P['d199_pied']), ('sommet', 'au sommet de la côte de Domancy', P['d199_sommet'])]),
    ('le-fayet', 'Saint-Gervais-les-Bains - Le Fayet', (6.701408, 45.906441), [('pied', 'au pied de la côte de Domancy', P['d199_pied'])]),
    ('cluses', 'Cluses', (6.582865, 46.061297), [('parvis', 'au Parvis des Esserts, pour le BMX freestyle', LIEUX['parvis']), ('scionzier', 'à Scionzier, pour le BMX racing', P['scionzier'])]),
    ('la-roche', 'La Roche-sur-Foron', (6.30386, 46.067584), [('rochexpo', 'à Rochexpo', LIEUX['rochexpo'])]),
    ('saint-pierre', 'Saint-Pierre-en-Faucigny', (6.37556, 46.05913), [('pumptrack', 'au pumptrack', LIEUX['pumptrack'])]),
    ('annemasse', 'Annemasse', (6.237061, 46.199533), [('vetraz', 'à Vétraz-Monthoux, pour le polo-vélo', P['vetraz'])]),
    ('rumilly', 'Rumilly', (5.948027, 45.862982), [('rumilly', 'au centre de Rumilly, pour le para cyclisme', P['rumilly'])]),
    ('evian', 'Évian-les-Bains', (6.577777, 46.397939), [('cachat', 'à la buvette Cachat, pour le cyclisme esport', LIEUX['cachat'])]),
]
out['gares'] = []
for cle, nom, pt, cibles in GARES:
    liens = []
    for c, lib, b in cibles:
        r = route(pt, b, 'pedestrian'); print(nom, c, r['m'], r['min'])
        liens.append({'cle': c, 'lieu': lib, 'point': list(b), **r})
    out['gares'].append({'cle': cle, 'nom': nom, 'point': list(pt), 'liens': liens})
# Épreuves, pour le parking relais le plus proche
EPREUVES = [
    ('circuit', 'du circuit des courses en ligne, à Sallanches', P['sallanches']), ('clm', 'du départ du contre-la-montre, à Annecy', P['annecy_hdv']),
    ('doussard', 'du départ des juniors, à Doussard', LIEUX['doussard_lac']), ('thones', 'du départ du Gran Fondo, à Thônes', LIEUX['place_avet']),
    ('rumilly', 'du para cyclisme, à Rumilly', P['rumilly']), ('chatel', 'du gravel, à Châtel', LIEUX['pre_la_joux']),
    ('les_gets', 'du VTT, aux Gets', P['les_gets']), ('samoens', 'du marathon VTT, à Samoëns', LIEUX['lac_aux_dames']),
    ('morillon', 'de l’enduro, à Morillon', P['morillon']), ('scionzier', 'du BMX racing, à Scionzier', P['scionzier']),
    ('cluses', 'du BMX freestyle, à Cluses', LIEUX['parvis']), ('pumptrack', 'du pumptrack, à Saint-Pierre-en-Faucigny', LIEUX['pumptrack']),
    ('trial', 'du trial, à Sallanches', LIEUX['cayenne']), ('vetraz', 'du polo-vélo, à Vétraz-Monthoux', P['vetraz']),
    ('rochexpo', 'de Rochexpo, à La Roche-sur-Foron', LIEUX['rochexpo']), ('evian', 'du cyclisme esport, à Évian', LIEUX['cachat']),
]
def km(a, b):
    return 6371 * math.acos(min(1, math.sin(math.radians(a[1])) * math.sin(math.radians(b[1])) + math.cos(math.radians(a[1])) * math.cos(math.radians(b[1])) * math.cos(math.radians(a[0] - b[0]))))
def centre(g):
    pts = [p for poly in g['coordinates'] for l in poly for p in l]
    return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
pr = json.load(open(H + 'pr.json'))['features']
par = {}
for f in pr:
    par.setdefault(f['properties']['insee_commune'], []).append(f)
out['pr'] = []
for insee, fs in par.items():
    c = centre({'coordinates': [poly for f in fs for poly in f['geometry']['coordinates']]})
    proches = sorted(EPREUVES, key=lambda e: km(c, e[2]))[:2]
    vers = []
    for cle, lib, b in proches:
        r = route(c, b, 'car'); print(fs[0]['properties']['commune'], cle, r['m'], r['min'])
        vers.append({'cle': cle, 'lieu': lib, 'm': r['m'], 'min': r['min']})
    out['pr'].append({'insee': insee, 'commune': fs[0]['properties']['commune'], 'toponyme': fs[0]['properties'].get('toponyme'),
                      'polygones': [poly for f in fs for poly in f['geometry']['coordinates']], 'centre': c, 'vers': vers})
json.dump(out, open('/tmp/build4/donnees.json', 'w'), ensure_ascii=False)
