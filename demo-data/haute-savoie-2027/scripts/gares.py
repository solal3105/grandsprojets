import json, sys, urllib.request, urllib.parse
sys.path.insert(0, '/tmp/build'); from geom import GARES, P, MARCHE
CIBLE = {'sallanches_pied_cote':'d199_pied','sallanches_sommet':'d199_sommet','fayet_pied_cote':'d199_pied','annecy_arrivee':'albigny','annecy_depart':'annecy_hdv','roche_rochexpo':'rochexpo','annemasse_vetraz':'vetraz','rumilly_centre':'rumilly','cluses_centre':'cluses','evian_centre':'evian'}
def route(a, b):
    q = urllib.parse.urlencode({'resource':'bdtopo-osrm','profile':'pedestrian','optimization':'fastest','start':f'{a[0]},{a[1]}','end':f'{b[0]},{b[1]}','geometryFormat':'geojson','getSteps':'false','timeUnit':'minute'})
    return json.load(urllib.request.urlopen('https://data.geopf.fr/navigation/itineraire?' + q, timeout=60))
F = []
for nom, pt, liens in GARES:
    F.append({'type':'Feature','geometry':{'type':'Point','coordinates':list(pt)},'properties':{'name':f'Gare de {nom}','_color':'#0C8599'}})
    for cle, lieu in liens:
        r = route(pt, P[CIBLE[cle]])
        print(nom, cle, round(r['distance']), MARCHE[cle]['m'], round(r['duration']))
        mn = round(r['duration'])
        F.append({'type':'Feature','geometry':{'type':'LineString','coordinates':[[round(x,6),round(y,6)] for x,y in r['geometry']['coordinates']]},
          'properties':{'name':f'De la gare de {nom} au {lieu} : {mn} min à pied ({r["distance"]/1000:.1f} km)'.replace('au centre','au centre').replace(' au l’',' à l’'),'_color':'#0C8599'}})
json.dump({'type':'FeatureCollection','features':F}, open('gares-a-pied.geojson','w'), ensure_ascii=False, separators=(',',':'))
