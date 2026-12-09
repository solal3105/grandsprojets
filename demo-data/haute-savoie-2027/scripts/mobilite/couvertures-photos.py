import json, re, subprocess, os, time
from PIL import Image
D='/home/user/grandsprojets/demo-data/haute-savoie-2027'
C='/tmp/photos/com'; O='/tmp/photos/off'
g=json.load(open(f'{C}/gares.json')); a=json.load(open(f'{C}/autres.json')); b=json.load(open(f'{C}/autres2.json'))
OFF={'circuit-sallanches':'site_domancy-pays-du-mont-blanc.jpg','contre-la-montre-annecy':'discipline_contre-la-montre.jpg','doussard-juniors-relais':'site_doussard.jpg','gran-fondo-thones-la-clusaz':'discipline_gran-fondo.png','para-route-rumilly':'discipline_para-cyclisme-sur-route.jpg','gravel-chatel':'discipline_gravel.jpg','les-gets-vtt':'discipline_mountain-bike-descente.png','samoens-marathon':'discipline_mountain-bike-cross-country-marathon.jpg','morillon-enduro':'discipline_mountain-bike-enduro-e-enduro.png','scionzier-bmx-racing':'discipline_bmx-racing.png','cluses-bmx-freestyle':'discipline_bmx-freestyle-park.jpg','pumptrack-saint-pierre':'discipline_pump-track.jpg','trial-sallanches':'discipline_trial.jpg','polo-velo-vetraz':'discipline_polo-velo.jpg','rochexpo-la-roche':'discipline_cyclisme-artistique.jpg','esport-evian':'discipline_cyclisme-esport.jpg','mobilite-parking-relais-vetraz-monthoux':'site_vetraz-monthoux-annemasse.jpg'}
COM={'mob2027':a['mob'][6],'mobilite-gare-annecy':g['annecy'][2],'mobilite-gare-sallanches':g['sallanches'][5],'mobilite-gare-le-fayet':g['le-fayet'][3],'mobilite-gare-cluses':g['cluses'][1],'mobilite-gare-la-roche':g['la-roche'][0],'mobilite-gare-saint-pierre':g['saint-pierre'][1],'mobilite-gare-annemasse':a['mob'][0],'mobilite-gare-rumilly':g['rumilly'][1],'mobilite-gare-evian':g['evian'][3],'mobilite-parking-relais-bonneville':b['pr_bonneville'][1],'mobilite-parking-relais-veigy-foncenex':b['pr_veigy'][0],'mobilite-parking-relais-alby-sur-cheran':a['pr_alby'][2],'mobilite-parking-relais-sillingy':a['pr_sillingy'][5],'mobilite-parking-relais-thonon-les-bains':a['pr_thonon'][0],'mobilite-parking-relais-machilly':a['pr_machilly'][3],'mobilite-parking-relais-sallanches':a['pr_sallanches'][2]}
SRC={'circuit-sallanches':'circuit-sallanches-v3','contre-la-montre-annecy':'contre-la-montre-annecy-v3','para-route-rumilly':'para-route-rumilly-v3','gravel-chatel':'gravel-chatel-v3','samoens-marathon':'samoens-marathon-v3','scionzier-bmx-racing':'scionzier-bmx-racing-v4','cluses-bmx-freestyle':'cluses-bmx-freestyle-v3','pumptrack-saint-pierre':'pumptrack-saint-pierre-v3','trial-sallanches':'trial-sallanches-v3','polo-velo-vetraz':'polo-velo-vetraz-v3','rochexpo-la-roche':'rochexpo-la-roche-v3','esport-evian':'esport-evian-v3'}
os.makedirs(f'{D}/couvertures/photos',exist_ok=True); os.makedirs(f'{D}/articles/photos',exist_ok=True)
OFFCRED='*Photo : site officiel des Championnats du monde de cyclisme UCI 2027 ([hautesavoie2027.com](https://www.hautesavoie2027.com)).*'
def texte(h): return re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',h)).strip()
for cle in list(OFF)+list(COM):
    if cle in OFF: im=Image.open(f'{O}/{OFF[cle]}'); cred=OFFCRED
    else:
        e=COM[cle]; url=re.sub(r'/\d+px-','/1920px-',e['thumb'].split('?')[0]); f=f'/tmp/photos/dl/{cle}.jpg'
        if not os.path.exists(f): time.sleep(1); subprocess.run(['curl','-sfL','--retry','4','--retry-delay','5','-A','op-carte/1.0 (demo map)','-o',f,url],check=True)
        im=Image.open(f); aut=texte(e['auteur']) or 'auteur inconnu'
        cred=f"*Photo : {aut}, {e['licence']}, [Wikimedia Commons]({e['page']}).*"
    im=im.convert('RGB')
    if im.width>1600: im=im.resize((1600,round(im.height*1600/im.width)),Image.LANCZOS)
    im.save(f'{D}/couvertures/photos/{cle}.jpg',quality=84,optimize=True,progressive=True)
    md=open(f"{D}/articles/{SRC.get(cle,cle)}.md").read()
    n=md.count('*Vue aérienne : IGN, photographies aériennes de la Géoplateforme.*')
    assert n==1,(cle,n)
    md=md.replace('*Vue aérienne : IGN, photographies aériennes de la Géoplateforme.*',cred)
    open(f'{D}/articles/photos/{cle}.md','w').write(md)
    print(cle, im.size, os.path.getsize(f'{D}/couvertures/photos/{cle}.jpg')//1024,'Ko |',cred[:90])
