# Les démonstrations

Il y a quatre façons de montrer Open Projets, de la plus rapide à la plus complète.

## 1. L'espace de démonstration de la Métropole de Lyon

C'est l'espace qu'on ouvre par défaut, parce qu'il est le plus rempli :

- [la Carte](https://openprojets.com/ville/metropole-lyon/carte) : des dizaines de projets réels de la Métropole, avec photos, articles et documents ;
- [Travaux](https://openprojets.com/ville/metropole-lyon/travaux) : les chantiers lus en direct dans les données ouvertes de la Métropole, plusieurs centaines certains jours ;
- [Signalement](https://openprojets.com/ville/metropole-lyon/participer) : de vrais signalements d'habitants, repris de la consultation publique « Ça bloque ? On agit ! ».

On le présente toujours comme un **espace de démonstration**. La Métropole de Lyon n'est pas cliente, et on ne dit jamais que l'outil y est « en service ».

Les pages de modules du site embarquent ce même espace, avec une consigne pour le visiteur : c'est une bonne entrée en matière pendant un appel.

## 2. La carte d'une commune construite en direct

[openprojets.com/demo/](https://openprojets.com/demo/) construit en quelques minutes (trois à quatre pour une petite commune, plus pour une grande ville) la carte de n'importe quelle commune de France, outre-mer et Corse compris, à partir de sources publiques : le site de la mairie (logo, couleur, pages de projets, documents officiels), celui de l'intercommunalité, la presse locale et les avis de marchés de travaux. La carte reçoit une adresse de la forme `openprojets.com/ville/essai-<commune>/carte`.

À savoir :

- **L'adresse e-mail est obligatoire** pour ouvrir la carte à la fin. Le visiteur reçoit aussitôt un courriel avec le lien de sa carte et une image de celle-ci, puis, deux jours ouvrés plus tard, un courriel personnel de Solal en texte simple, qui demande ce qu'il en a pensé. Les réponses arrivent à Solal, Loïc et Arnaud.
- **Sur un stand**, celui qui tient la démonstration peut ouvrir la carte sans adresse en tapant `vazy` dans le champ de l'adresse : rien n'est alors enregistré.
- **Pour un lien de prospection**, l'adresse `openprojets.com/demo/?commune=<code INSEE>&auto=1` lance directement la construction de la carte de cette commune. Une commune déjà construite rouvre sa carte existante.
- **Refaire une carte** (bouton « Refaire le recensement », ou `&regen=1` dans l'adresse) remplace toutes ses fiches. Ne pas le faire sur une carte qu'un prospect a déjà vue, ni sur une carte qui attire des visiteurs depuis Google : demander à Solal d'abord.
- Si le site de la mairie bloque les robots, la carte trouve peu de projets. Dans ce cas, préparer une démonstration complète (point 4).

Le fonctionnement détaillé est dans [`docs/demo.md`](../demo.md). Toutes les cartes construites sont listées sur [openprojets.com/ville/](https://openprojets.com/ville/).

## 3. Les essais sans compte : Diagnostic terrain et Chantiers

**Diagnostic terrain** se montre par son essai public, [openprojets.com/diagnostic/essai/](https://openprojets.com/diagnostic/essai/). Le visiteur tape sa commune, et pose ses questions sur les données publiques du territoire qui la couvre, avec les mêmes écrans que dans l'administration. Chaque question est payée à notre fournisseur d'intelligence artificielle, donc l'essai a un crédit : 0,20 $ sans adresse, 2 $ une fois l'adresse e-mail confirmée, ce qui fait quelques questions, puis une dizaine. Une question coûte au plus 0,50 $. Les adresses confirmées nous restent comme contacts.

Si la commune n'est couverte par aucun territoire de l'assistant, la page le dit : Solal peut faire préparer les données de ce territoire, ce qui prend du temps de calcul. Il vaut mieux vérifier avant un rendez-vous.

**Chantiers** se montre par sa démonstration déjà remplie, [openprojets-chantiers.com/app/?demo](https://openprojets-chantiers.com/app/?demo), sans compte. On y change de rôle (entreprise, gestionnaire, commune) pour suivre une demande de bout en bout. Les essais restent sur l'appareil. **OpenArrêté** se montre tel quel : [openprojets-chantiers.com/arrete/](https://openprojets-chantiers.com/arrete/).

## 4. Une démonstration complète pour un prospect

Pour un rendez-vous important, Solal fait préparer un espace complet à la commune, sur une procédure fixe :

1. la carte est construite par le générateur, puis complétée à la main ;
2. huit à douze projets réels, chacun avec sa description, un article sourcé, son tracé posé sur le terrain, sa photo avec son crédit et les documents du conseil municipal ;
3. une quinzaine de chantiers dans Travaux, sur de vraies rues ;
4. une vingtaine de signalements fictifs et anonymes, avec les réponses de la mairie ;
5. les modules Carte, Travaux, Signalement et Diagnostic terrain allumés, et les données du territoire prêtes pour l'assistant ;
6. une vérification sur ordinateur et sur iPhone avant l'envoi des liens.

Pour en demander une, écrire à Solal le nom de la commune et la date du rendez-vous, le plus tôt possible. Si c'est urgent, la Carte, Travaux et Signalement sont prêts en premier, Diagnostic terrain ensuite.

## Les demandes de démonstration du site

Le formulaire en bas de chaque page du site envoie la demande à l'équipe. Une analyse des pistes commerciales (demandes, cartes construites, visiteurs) est faite chaque lundi matin.
