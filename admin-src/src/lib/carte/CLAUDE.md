# Dessiner une carte (code partagé)

Lu par l'administration, et par la carte publique sous l'alias `@admin/carte/`.

- Toutes les cartes (carte publique, fiches, villes, connexion, démonstration, stand, administration, Diagnostic terrain) passent par Mapbox GL JS 3, dans sa version classique (`mapbox-gl`, pas `mapbox-gl/esm`, dont le travailleur en module tient moins bien selon les navigateurs) ; ce qui les dessine (fonds, couches des projets et des signalements, pictos, animations, outils) est partagé sous `admin-src/src/lib/carte/`, que la carte lit par l'alias `@admin/carte/`
- Une carte se crée par `nouvelleCarte` (`nouvelle.js`, qui pose le jeton public du compte Mapbox d'Open Projets, restreint à nos adresses côté Mapbox) et change de fond par `changerFond` (`fond-pose.js`)
- `nouvelle.js` amène le moteur, plus lourd que tout le reste d'une page : aucun autre fichier partagé ne l'importe, pour qu'une page publique puisse s'afficher sans l'attendre (`chargerMoteur` de `carte-src/src/lib/carte/moteur.js`)
- Un plan est le style Standard de Mapbox réglé par la `config` de sa ligne `basemaps_v2` (thème, lumière, noms affichés) : changer de plan ou de thème ne recharge pas la carte
- Nos couches se posent par `poserCouche` (`outils.js`) : sur un plan, dans les étages du style (`slot`), éclairées (`*-emissive-strength: 1`) pour garder leurs couleurs de nuit
- Mapbox lève sur `getStyle()` tant que le style se charge : passer par `stylePose(map)`
- Mapbox n'a ni `addProtocol` ni `setPixelRatio` : une tuile qui demande un traitement passe par une source `custom`
- Chaque carte créée est un chargement facturé : ne pas recréer une carte pour un changement de fond
- Une carte figée dans un document ou une image (PDF du Diagnostic terrain, carte postale, image du message de la démo) ne montre jamais le plan Mapbox, que ses conditions interdisent à l'impression sans droit dédié : seulement les tuiles de l'IGN (`FOND_DOCUMENT` de `ecrans/diagnostic/lib/fond.js`, `sourceIgn` de la carte postale, `adresseDuFond` de `netlify/functions/lib/demo-apercu.mjs`)
- Une carte posée dans une page qui défile prend `GESTES_DANS_LA_PAGE` (deux doigts pour la déplacer)
- Les essais simulent Mapbox (`tests/fixtures/mapbox-simule.js` : un plan factice avec ses étages, aucune tuile réelle) et importent `test` de cette fixture
- Ne jamais importer Leaflet, ni MapLibre ailleurs que dans la carte postale, la seule carte sans Mapbox (voir `docs/carte-postale.md`)
