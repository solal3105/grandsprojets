# Phase 2 : fichiers des épreuves (lieux, départs, arrivées), projets Mobilité, fiches et couvertures
import json, sys, copy, re
sys.path.insert(0, '/tmp/build'); sys.path.insert(0, '/tmp/build4')
from geom import P
from cover import couverture
from noms import D, duree, NOM_GARE, COMMUNE, nom_gare, nom_pr
SLUG = json.load(open('/tmp/build4/slugs.json'))
R = '/home/user/grandsprojets/demo-data/haute-savoie-2027/'
FICHE = 'https://openprojets.com/fiche/haute-savoie-2027/'
EPR = {  # id : (nom, slug, catégorie)
    6113: ('Le circuit de Sallanches et la côte de Domancy', 'le-circuit-de-sallanches-et-la-cote-de-domancy', 'courses-sur-route'),
    6114: ('Le contre-la-montre autour du lac d’Annecy', 'le-contre-la-montre-autour-du-lac-d-annecy', 'courses-sur-route'),
    6117: ('Le para cyclisme sur route à Rumilly', 'le-para-cyclisme-sur-route-a-rumilly', 'courses-sur-route'),
    6122: ('Scionzier, le BMX racing', 'scionzier-le-bmx-racing', 'vtt-bmx-et-autres-epreuves'),
    6123: ('Cluses, le BMX freestyle', 'cluses-le-bmx-freestyle', 'vtt-bmx-et-autres-epreuves'),
    6124: ('Le pumptrack du Département à Saint-Pierre-en-Faucigny', 'le-pumptrack-du-departement-a-saint-pierre-en-faucigny', 'vtt-bmx-et-autres-epreuves'),
    6125: ('Le trial à Sallanches', 'le-trial-a-sallanches', 'vtt-bmx-et-autres-epreuves'),
    6126: ('Le polo-vélo à Vétraz-Monthoux', 'le-polo-velo-a-vetraz-monthoux', 'vtt-bmx-et-autres-epreuves'),
    6127: ('Rochexpo, le cœur des Championnats', 'rochexpo-le-coeur-des-championnats', 'vtt-bmx-et-autres-epreuves'),
    6128: ('Le cyclisme esport à Évian', 'le-cyclisme-esport-a-evian', 'vtt-bmx-et-autres-epreuves'),
}
fiche = lambda i: f'{FICHE}{EPR[i][2]}/{EPR[i][1]}'
mob = lambda nom: f'{FICHE}mobilite/{SLUG[nom]}'
CIBLE_EPR = {'clm_depart': 6114, 'clm_arrivee': 6114, 'trial': 6125, 'pied': 6113, 'sommet': 6113, 'parvis': 6123, 'scionzier': 6122,
             'rochexpo': 6127, 'pumptrack': 6124, 'vetraz': 6126, 'rumilly': 6117, 'cachat': 6128}
PR_EPR = {'circuit': 6113, 'clm': 6114, 'rumilly': 6117, 'pumptrack': 6124, 'vetraz': 6126, 'evian': 6128, 'trial': 6125, 'rochexpo': 6127}
TABLE = {'clm_depart': 'Départ du contre-la-montre, hôtel de ville', 'clm_arrivee': 'Arrivée du contre-la-montre, avenue d’Albigny',
         'trial': 'Stade de Cayenne (trial)', 'pied': 'Pied de la côte de Domancy', 'sommet': 'Sommet de la côte de Domancy',
         'parvis': 'Parvis des Esserts (BMX freestyle)', 'scionzier': 'Scionzier (BMX racing)', 'rochexpo': 'Rochexpo',
         'pumptrack': 'Pumptrack', 'vetraz': 'Vétraz-Monthoux (polo-vélo)', 'rumilly': 'Centre de Rumilly (para cyclisme)', 'cachat': 'Buvette Cachat (cyclisme esport)'}
km = lambda m: f'{m / 1000:.1f}'.replace('.', ',')
MOB = '[Un programme de mobilité durable pour les spectateurs, site officiel, novembre 2026](https://www.hautesavoie2027.com/actualites/un-programme-de-mobilite-durable-pour-les-spectateurs-des-championnats-du-monde-de-cyclisme-uci-2027)'
IGN_IT = '[Calcul d’itinéraire de l’IGN, Géoplateforme](https://geoservices.ign.fr/documentation/services/services-geoplateforme/itineraire)'
BDTOPO = '[BD TOPO de l’IGN, équipements de transport, service WFS de la Géoplateforme](https://geoservices.ign.fr/bdtopo)'
OT = 'https://hautesavoiemontblanc-tourisme.com/offres/'
CREDIT = '*Vue aérienne : IGN, photographies aériennes de la Géoplateforme.*'
TEAL = '#0C8599'
feat = lambda g, nom, couleur=None: {'type': 'Feature', 'geometry': g, 'properties': {'name': nom}}
pt = lambda p: {'type': 'Point', 'coordinates': [round(p[0], 6), round(p[1], 6)]}
fc = lambda fs: {'type': 'FeatureCollection', 'features': fs}
def ecrire_json(chemin, obj):
    json.dump(obj, open(R + chemin, 'w'), ensure_ascii=False, separators=(',', ':'))
lignes_sql = []

# 1. Projets Mobilité : une gare par projet
OSM = json.load(open('/tmp/build4/pr_osm.json'))
for g in (D['gares'] if 'gares' in sys.argv else []):
    nom = nom_gare(g)
    fs = [feat(pt(g['point']), f'Gare {NOM_GARE[g["cle"]]}')]
    for l in g['liens']:
        fs.append(feat({'type': 'LineString', 'coordinates': l['geom']}, f'À pied jusqu’{l["lieu"]} : {duree(l["min"])} ({km(l["m"])} km)'))
    cle = f'mobilite-gare-{g["cle"]}'
    ecrire_json(f'projets/{cle}.geojson', fc(fs))
    couverture([f['geometry'] for f in fs], R + f'couvertures/{cle}.jpg', TEAL, mini=900, epaisseur=8)
    l0, autres = g['liens'][0], g['liens'][1:]
    desc = f'Depuis la gare {NOM_GARE[g["cle"]]}, comptez {duree(l0["min"])} à pied jusqu’{l0["lieu"]} ({km(l0["m"])} km)'
    desc += ''.join(f', et {duree(l["min"])} jusqu’{l["lieu"]} ({km(l["m"])} km)' for l in autres) + '.'
    epreuves = list(dict.fromkeys(CIBLE_EPR[l['cle']] for l in g['liens']))
    art = desc + ' Le trajet est tracé sur la carte, sur les chemins piétons de l’IGN.\n\n## Les trajets à pied\n\n| Jusqu’à | Distance | À pied |\n|---|---|---|\n'
    art += ''.join(f'| {TABLE[l["cle"]]} | {km(l["m"])} km | {duree(l["min"])} |\n' for l in g['liens'])
    art += '\n*Temps calculés à allure moyenne par le service d’itinéraire piéton de l’IGN, sans tenir compte des fermetures des jours de course.*\n\n'
    art += '## L’épreuve\n\n' + ''.join(f'- [{EPR[i][0]}]({fiche(i)})\n' for i in epreuves)
    art += '\n## Venir sans voiture\n\n[MOB2027](https://openprojets.com/fiche/haute-savoie-2027/mobilite/mob2027-le-plan-pour-venir-sans-voiture), le programme de mobilité des Championnats, prévoit 20 % de réduction sur le train et le car pour rejoindre la Haute-Savoie, plus d’offre de transport locale et des navettes vers les sites.\n\n'
    art += f'## Sources\n\n- {IGN_IT}\n- {MOB}\n\n{CREDIT}\n'
    open(R + f'articles/{cle}.md', 'w').write(art)
    lignes_sql.append({'cle': cle, 'nom': nom, 'desc': desc, 'official': 'https://www.hautesavoie2027.com/actualites/un-programme-de-mobilite-durable-pour-les-spectateurs-des-championnats-du-monde-de-cyclisme-uci-2027'})
    print(nom, '|', desc)

# 2. Projets Mobilité : un parking relais par projet
for p in D['pr']:
    nom = nom_pr(p)
    commune, _, adresse = COMMUNE[p['commune']]
    vers = [v for i, v in enumerate(p['vers']) if i == 0 or v['min'] <= 30]
    lib = f'Parking relais {"Monnet" if p["commune"] == "VETRAZ-MONTHOUX" else ""}'.strip()
    o = OSM[p['commune']][:1]
    fictif = p['commune'] in ('VEIGY-FONCENEX', 'ALBY-SUR-CHERAN', 'SILLINGY')
    polys = [[o[0]['poly']]] if fictif and o else p['polygones']
    nomf = o[0]['name'] if o else f'{lib}, {commune}'
    fs = [feat({'type': 'Polygon', 'coordinates': poly}, f'{nomf}, {commune}' if commune not in nomf else nomf) for poly in polys]
    cle = f'mobilite-parking-relais-{commune.lower().replace("é", "e").replace("è", "e")}'
    ecrire_json(f'projets/{cle}.geojson', fc(fs))
    if 'couvertures' in sys.argv or fictif: couverture([f['geometry'] for f in fs], R + f'couvertures/{cle}.jpg', TEAL, mini=500, epaisseur=8)
    ou = f', {adresse}' if adresse and adresse != 'deux parkings relais' else ''
    places = f' Il compte {o[0]["capacity"]} places, d’après OpenStreetMap.' if o and o[0].get('capacity') else ''
    deux = places
    v0 = vers[0]
    desc = f'Parking relais en service à {commune}{ou}, d’après l’IGN.{deux} En voiture, il est à {v0["min"]} min {v0["lieu"]}'
    desc += ''.join(f', et à {v["min"]} min {v["lieu"]}' for v in vers[1:]) + ', hors trafic.'
    art = desc + '\n\n## Les épreuves les plus proches\n\n| Épreuve | En voiture | Distance |\n|---|---|---|\n'
    art += ''.join(f'| [{EPR[PR_EPR[v["cle"]]][0]}]({fiche(PR_EPR[v["cle"]])}) | {v["min"]} min | {km(v["m"])} km |\n' for v in vers)
    art += '\n*Temps calculés par le service d’itinéraire de l’IGN, sans trafic : les jours de course, les routes fermées et l’affluence les allongeront.*\n\n'
    art += '## Venir sans voiture\n\nMOB2027 annonce des parkings relais et des navettes vers les sites de compétition, sans en avoir encore publié la liste. Ce parking relais existe déjà.\n\n'
    osm = f'- [OpenStreetMap, contributeurs](https://www.openstreetmap.org/way/{o[0]["id"]})\n' if o else ''
    art += f'## Sources\n\n- {BDTOPO}\n{osm}- {IGN_IT}\n- {MOB}\n\n{CREDIT}\n'
    open(R + f'articles/{cle}.md', 'w').write(art)
    lignes_sql.append({'cle': cle, 'nom': nom, 'desc': desc, 'official': 'https://www.hautesavoie2027.com/actualites/un-programme-de-mobilite-durable-pour-les-spectateurs-des-championnats-du-monde-de-cyclisme-uci-2027'})
    print(nom, '|', desc)
json.dump(lignes_sql, open('/tmp/build4/mobilite.json', 'w'), ensure_ascii=False, indent=1)
