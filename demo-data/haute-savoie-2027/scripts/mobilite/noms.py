import json
D = json.load(open('/tmp/build4/donnees.json'))
def duree(mn):
    return f'{mn} min' if mn < 60 else f'{mn // 60} h {mn % 60:02d}'
TITRE_GARE = {'annecy': 'd’Annecy', 'sallanches': 'de Sallanches', 'le-fayet': 'du Fayet', 'cluses': 'de Cluses', 'la-roche': 'de La Roche-sur-Foron',
              'saint-pierre': 'de Saint-Pierre-en-Faucigny', 'annemasse': 'd’Annemasse', 'rumilly': 'de Rumilly', 'evian': 'd’Évian'}
NOM_GARE = {'annecy': 'd’Annecy', 'sallanches': 'de Sallanches - Combloux - Megève', 'le-fayet': 'de Saint-Gervais-les-Bains - Le Fayet', 'cluses': 'de Cluses',
            'la-roche': 'de La Roche-sur-Foron', 'saint-pierre': 'de Saint-Pierre-en-Faucigny', 'annemasse': 'd’Annemasse', 'rumilly': 'de Rumilly', 'evian': 'd’Évian-les-Bains'}
COURT = {'clm_depart': 'du contre-la-montre', 'trial': 'du trial', 'pied': 'de la côte de Domancy', 'parvis': 'du BMX freestyle', 'rochexpo': 'de Rochexpo',
         'pumptrack': 'du pumptrack', 'vetraz': 'du polo-vélo', 'rumilly': 'du para cyclisme', 'cachat': 'du cyclisme esport'}
COMMUNE = {'BONNEVILLE': ('Bonneville', 'de Bonneville', 'route de Cluses'), 'VEIGY-FONCENEX': ('Veigy-Foncenex', 'de Veigy-Foncenex', ''),
           'ALBY-SUR-CHERAN': ('Alby-sur-Chéran', 'd’Alby-sur-Chéran', 'deux parkings relais'), 'SILLINGY': ('Sillingy', 'de Sillingy', 'route du Pont du Trésor'),
           'VETRAZ-MONTHOUX': ('Vétraz-Monthoux', 'Monnet de Vétraz-Monthoux', ''), 'THONON-LES-BAINS': ('Thonon-les-Bains', 'de Thonon-les-Bains', 'avenue de l’Ermitage'),
           'MACHILLY': ('Machilly', 'de Machilly', ''), 'SALLANCHES': ('Sallanches', 'de Sallanches', 'route de Blancheville')}
COURT_PR = {'circuit': 'du circuit des courses en ligne', 'clm': 'du contre-la-montre', 'rumilly': 'du para cyclisme', 'pumptrack': 'du pumptrack',
            'vetraz': 'du polo-vélo', 'evian': 'du cyclisme esport', 'trial': 'du trial', 'rochexpo': 'de Rochexpo'}
def nom_gare(g):
    l = g['liens'][0]
    return f'Gare {TITRE_GARE[g["cle"]]}, à {duree(l["min"])} à pied {COURT[l["cle"]]}'
def nom_pr(p):
    v = p['vers'][0]
    return f'Parking relais {COMMUNE[p["commune"]][1]}, à {v["min"]} min en voiture {COURT_PR[v["cle"]]}'
if __name__ == '__main__':
    for g in D['gares']: print(nom_gare(g))
    for p in D['pr']: print(nom_pr(p))
