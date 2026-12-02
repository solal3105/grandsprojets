# Maquette : le Diagnostic terrain dans l'administration

Proposition de l'écran Diagnostic terrain de l'administration, construite sur la
base retenue pour la nouvelle administration : Vue 3, Tailwind 4 et les vrais
composants de shadcn-vue installés par sa ligne de commande, avec le preset de
Solal (`--preset b2pjI13qd`, style Luma, Geist, Hugeicons).

L'écran rejoue trois vraies réponses du moteur de l'assistant sur Grenoble
(`public/donnees/conversations.json`, tirées du banc `film-v6`), avec leurs
étapes, leurs zones, leurs couches et leurs renvois. Rien n'est appelé en
direct : ni le moteur, ni Supabase.

Le fond de carte est le Plan IGN de la Géoplateforme (style gris), éclairci pour
le thème clair et inversé pour le thème sombre (`src/diagnostic/fondDeCarte.js`).

```bash
npm ci
npm run dev      # aperçu local
npm run build    # écrit la maquette publiée dans ../diagnostic/
```

Adresses utiles : `?reponse=B.1` (ou `D.1`, `A.1`) ouvre une réponse,
`?onglet=donnees` ouvre les données, `?theme=sombre` ou `?theme=clair` force le
thème.
