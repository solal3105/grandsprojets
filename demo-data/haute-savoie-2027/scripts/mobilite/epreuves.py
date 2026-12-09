# Phase 3 : lieux réels des épreuves, départs et arrivées, et leurs fiches
import json, sys
sys.path.insert(0, '/tmp/build'); sys.path.insert(0, '/tmp/build4')
from geom import P
from cover import couverture
from noms import D
SLUG = json.load(open('/tmp/build4/slugs.json'))
R = '/home/user/grandsprojets/demo-data/haute-savoie-2027/'
E, L = D['emprises'], D['lieux']
G = {g['cle']: g for g in D['gares']}
def gare_lien(cle):
    from noms import nom_gare
    return 'https://openprojets.com/fiche/haute-savoie-2027/mobilite/' + SLUG[nom_gare(G[cle])]
def pr_lien(commune):
    from noms import nom_pr
    return 'https://openprojets.com/fiche/haute-savoie-2027/mobilite/' + SLUG[nom_pr(next(p for p in D['pr'] if p['commune'] == commune))]
def l(gare, cible):
    return next(x for x in G[gare]['liens'] if x['cle'] == cible)
km = lambda m: f'{m / 1000:.1f}'.replace('.', ',')
ft = lambda g, nom: {'type': 'Feature', 'geometry': g, 'properties': {'name': nom}}
pt = lambda p: {'type': 'Point', 'coordinates': [round(p[0], 6), round(p[1], 6)]}
OT = 'https://hautesavoiemontblanc-tourisme.com/offres/'
ROUGE, VIOLET = '#E30613', '#7048E8'
def lire(cle): return json.load(open(R + f'projets/{cle}.geojson'))
def ecrire(cle, fs, couleur=None, couvrir=False, **kw):
    json.dump({'type': 'FeatureCollection', 'features': fs}, open(R + f'projets/{cle}-v3.geojson', 'w'), ensure_ascii=False, separators=(',', ':'))
    if couvrir: couverture([f['geometry'] for f in fs], R + f'couvertures/{cle}-v3.jpg', couleur, **kw)
def article(cle, remplacements, sources=()):
    t = open(R + f'articles/{cle}.md').read()
    for a, b in remplacements:
        assert a in t, (cle, a[:40]); t = t.replace(a, b)
    if sources:
        t = t.replace('## Sources\n\n', '## Sources\n\n' + ''.join(f'- {s}\n' for s in sources), 1)
    open(R + f'articles/{cle}-v3.md', 'w').write(t)
SRC_OT = lambda titre, offre: f'[{titre}, office de tourisme Haute-Savoie Mont-Blanc]({OT}{offre}/)'

# Courses sur route : le tracé, avec son départ et son arrivée
c = lire('circuit-sallanches')['features'][0]
ecrire('circuit-sallanches', [c, ft(pt(P['sallanches']), 'Départ et arrivée des courses en ligne, Sallanches'), ft(pt(P['d199_sommet']), 'Sommet de la côte de Domancy')])
c = lire('contre-la-montre-annecy')['features'][0]
ecrire('contre-la-montre-annecy', [c, ft(pt(P['annecy_hdv']), 'Départ, hôtel de ville d’Annecy'), ft(pt(P['albigny']), 'Arrivée, avenue d’Albigny')])
c = lire('doussard-juniors-relais')['features'][0]
ecrire('doussard-juniors-relais', [c, ft(pt(L['doussard_lac']), 'Départ des juniors et passage de relais, parking du lac à Doussard')])
c = lire('gran-fondo-thones-la-clusaz')['features'][0]
ecrire('gran-fondo-thones-la-clusaz', [c, ft(pt(L['place_avet']), 'Départ, place Avet à Thônes'), ft(pt(P['la_clusaz']), 'Arrivée, La Clusaz')])

# Les lieux : l’emprise quand elle est connue, sinon le lieu officiel
ecrire('cluses-bmx-freestyle', [ft(E['esserts'], 'Parc des Esserts, Cluses'), ft(E['parvis'], 'Parvis des Esserts, Cluses')], VIOLET, True, mini=500)
ecrire('pumptrack-saint-pierre', [ft(E['pumptrack'], 'Le pumptrack du Département, Saint-Pierre-en-Faucigny')], VIOLET, True, mini=400)
ecrire('rochexpo-la-roche', [ft(E['rochexpo'], 'Rochexpo, parc des expositions de La Roche-sur-Foron')], VIOLET, True, mini=600)
ecrire('trial-sallanches', [ft(E['cayenne'], 'Stade de Cayenne, Sallanches')], VIOLET, True, mini=500)
ecrire('esport-evian', [ft(E['cachat'], 'Buvette Cachat, Évian-les-Bains')], VIOLET, True, mini=400)
ecrire('samoens-marathon', [ft(pt(L['lac_aux_dames']), 'Base de loisirs du Lac aux Dames, Samoëns')], VIOLET, True, mini=1200)
ecrire('gravel-chatel', [ft(pt(L['pre_la_joux']), 'Pré la Joux, Châtel')], ROUGE, True, mini=1500)

# Les fiches
x = l('rumilly', 'rumilly')
article('para-route-rumilly', [('La gare de Rumilly est à 2,0 km à pied du centre-ville (environ 34 minutes).',
    f'Depuis la gare de Rumilly, le centre-ville est à {x["min"]} minutes à pied ({km(x["m"])} km) : [le trajet sur la carte]({gare_lien("rumilly")}).')])
a, b = l('annecy', 'clm_depart'), l('annecy', 'clm_arrivee')
article('contre-la-montre-annecy', [('La gare d’Annecy est à 1,0 km à pied du départ (environ 17 minutes) et à 1,7 km de l’arrivée (environ 28 minutes).',
    f'Depuis la gare d’Annecy, le départ est à {a["min"]} minutes à pied ({km(a["m"])} km) et l’arrivée à {b["min"]} minutes ({km(b["m"])} km) : [les trajets sur la carte]({gare_lien("annecy")}).')])
a, b = l('sallanches', 'pied'), l('le-fayet', 'pied')
article('circuit-sallanches', [('La gare de Sallanches - Combloux - Megève est à 3,5 km à pied du pied de la côte (environ 59 minutes), celle du Fayet à 4,0 km. Un parking relais existe déjà route de Blancheville, au nord de Sallanches.',
    f'Depuis la gare de Sallanches - Combloux - Megève, le pied de la côte est à {a["min"]} minutes à pied ({km(a["m"])} km) : [le trajet]({gare_lien("sallanches")}). Depuis celle du Fayet, il est à 1 h 06 ({km(b["m"])} km) : [le trajet]({gare_lien("le-fayet")}). Le parking relais de la route de Blancheville est à 8 minutes en voiture du circuit : [le parking relais]({pr_lien("SALLANCHES")}).')])
x = l('annemasse', 'vetraz')
article('polo-velo-vetraz', [('La gare d’Annemasse est à 3,2 km de Vétraz-Monthoux, environ 53 minutes à pied. Le parking relais Monnet est à Vétraz-Monthoux même.',
    f'Depuis la gare d’Annemasse, Vétraz-Monthoux est à {x["min"]} minutes à pied ({km(x["m"])} km) : [le trajet]({gare_lien("annemasse")}). Le parking relais Monnet, à Vétraz-Monthoux même, est à 10 minutes en voiture : [le parking relais]({pr_lien("VETRAZ-MONTHOUX")}).')])
x = l('la-roche', 'rochexpo')
article('rochexpo-la-roche', [('La gare de La Roche-sur-Foron est à 1,1 km de Rochexpo, environ 18 minutes à pied.',
    f'Depuis la gare de La Roche-sur-Foron, Rochexpo est à {x["min"]} minutes à pied ({km(x["m"])} km) : [le trajet sur la carte]({gare_lien("la-roche")}).')])
x = l('saint-pierre', 'pumptrack')
article('pumptrack-saint-pierre', [('La gare de Saint-Pierre-en-Faucigny est à environ 1,1 km à pied, soit 18 minutes. Depuis Bonneville, la voie verte du Borne, aménagée par le Département, mène aussi à Saint-Pierre.',
    f'Depuis la gare de Saint-Pierre-en-Faucigny, le pumptrack est à {x["min"]} minutes à pied ({km(x["m"])} km) : [le trajet sur la carte]({gare_lien("saint-pierre")}). Depuis Bonneville, la voie verte du Borne, aménagée par le Département, mène aussi à Saint-Pierre, et le parking relais de Bonneville est à 11 minutes en voiture : [le parking relais]({pr_lien("BONNEVILLE")}).')],
    [SRC_OT('Pumptrack femmes, fiche de l’épreuve', 'pumptrack-femmes-la-roche-sur-foron-championnats-du-monde-de-cyclisme-uci-2027-haute-savoie-mont-blanc-saint-pierre-en-faucigny-fr-6889555')])
x = l('cluses', 'scionzier')
article('scionzier-bmx-racing', [('La gare de Cluses est la plus proche. Les zones d’hébergement à moins de 30 minutes de la vallée de l’Arve sont dans la catégorie « dormir sur place ».',
    f'Depuis la gare de Cluses, Scionzier est à {x["min"]} minutes à pied ({km(x["m"])} km) : [le trajet sur la carte]({gare_lien("cluses")}). Les hébergements autour de la vallée de l’Arve sont dans la catégorie « dormir sur place ».')])
x = l('cluses', 'parvis')
article('cluses-bmx-freestyle', [('## Y aller sans voiture\n\nLa gare de Cluses est à 0,7 km du centre-ville, environ 12 minutes à pied.',
    f'## Le lieu\n\nLes deux épreuves se tiennent au Parvis des Esserts, 36 rue du Marcelly, à côté du parc des Esserts. L’emprise dessinée sur la carte réunit le parvis et le parc.\n\n## Y aller sans voiture\n\nDepuis la gare de Cluses, le Parvis des Esserts est à {x["min"]} minutes à pied ({km(x["m"])} km) : [le trajet sur la carte]({gare_lien("cluses")}).')],
    [SRC_OT('BMX freestyle flatland, fiche de l’épreuve', 'mondiaux-uci-2027-bmx-freestyle-flatland-cluses-fr-6693741'), SRC_OT('BMX freestyle park, fiche de l’épreuve', 'mondiaux-uci-2027-bmx-freestyle-park-cluses-fr-6695969')])
x = l('evian', 'cachat')
article('esport-evian', [('## Y aller sans voiture\n\nLa gare d’Évian-les-Bains est à 1,9 km du centre-ville, environ 32 minutes à pied.',
    f'## Le lieu\n\nLes finales se courent à la buvette Cachat, à Évian-les-Bains.\n\n## Y aller sans voiture\n\nDepuis la gare d’Évian-les-Bains, la buvette Cachat est à {x["min"]} minutes à pied ({km(x["m"])} km) : [le trajet sur la carte]({gare_lien("evian")}). Le parking relais de Thonon-les-Bains est à 25 minutes en voiture : [le parking relais]({pr_lien("THONON-LES-BAINS")}).')],
    [SRC_OT('Cyclisme esport hommes, fiche de l’épreuve', 'cyclisme-esport-hommes-evian-les-bains-championnats-du-monde-de-cyclisme-uci-2027-haute-savoie-mont-blanc-evian-les-bains-fr-6889458')])
x = l('sallanches', 'trial')
article('trial-sallanches', [('*Le lieu exact des épreuves dans Sallanches sera précisé par l’organisation ; le point marque la ville.*',
    f'## Le lieu\n\nLes épreuves se tiennent au stade de Cayenne. Depuis la gare de Sallanches - Combloux - Megève, il est à {x["min"]} minutes à pied ({km(x["m"])} km) : [le trajet sur la carte]({gare_lien("sallanches")}).')],
    [SRC_OT('Trial, fiche de l’épreuve', 'trial-sallanches-championnats-du-monde-de-cyclisme-uci-2027-haute-savoie-mont-blanc-sallanches-fr-6727453')])
article('samoens-marathon', [('## Sources', '## Le lieu\n\nLe rendez-vous est la base de loisirs du Lac aux Dames, à Samoëns.\n\n## Sources')],
    [SRC_OT('Cross-country marathon, fiche de l’épreuve', 'championnats-du-monde-uci-2027-cross-country-marathon-a-samoens-samoens-fr-6700350')])
article('gravel-chatel', [('## Ce que ça change pour les habitants', '## Le lieu\n\nLe rendez-vous annoncé est Pré la Joux, à Châtel.\n\n## Ce que ça change pour les habitants')],
    [SRC_OT('Gravel élite hommes, fiche de l’épreuve', 'gravel-elite-hommes-chatel-championnats-du-monde-de-cyclisme-uci-2027-haute-savoie-mont-blanc-chatel-fr-6876534')])
print('ok')
