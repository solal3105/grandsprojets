import json
from shapely.geometry import shape, mapping, Point
from shapely.ops import unary_union
H='/tmp/hs27/'
cap=json.load(open(H+'insee_cap.json')); iso=json.load(open(H+'isochrones30.json'))
zone=unary_union([shape(g) for g in iso.values()])
def lits(c): return c['ch_hotel']*2+c['empl_camping']*3+c['lits_collectifs']
CL=[(5000,'#7F2704'),(2000,'#C2410C'),(500,'#F97316'),(100,'#FDBA74'),(1,'#FFEDD5')]
F=[];tot=0
for dep in ('74','73','01'):
  mairies={f['properties']['insee_com']:Point(f['geometry']['coordinates']) for f in json.load(open(H+f'cl{dep}.json'))['features']}
  for f in json.load(open(H+f'com{dep}.json'))['features']:
    code=f['properties']['code_insee']; c=cap.get(code)
    if not c: continue
    n=lits(c)
    if n<=0: continue
    if dep!='74' and not (code in mairies and zone.contains(mairies[code])): continue
    col=next(col for s,col in CL if n>=s)
    g=shape(f['geometry']).simplify(0.0008, preserve_topology=True)
    gj=mapping(g); 
    def r(o): return [r(x) for x in o] if isinstance(o[0],(list,tuple)) else [round(o[0],5),round(o[1],5)]
    F.append({'type':'Feature','geometry':{'type':gj['type'],'coordinates':r(gj['coordinates'])},'properties':{'name':f"{f['properties']['nom_officiel']} : {n} lits touristiques",'_color':col}})
    tot+=1
json.dump({'type':'FeatureCollection','features':F},open('lits-touristiques.geojson','w'),ensure_ascii=False,separators=(',',':'))
import os,collections;print(tot, os.path.getsize('lits-touristiques.geojson'), collections.Counter(f['properties']['_color'] for f in F))
