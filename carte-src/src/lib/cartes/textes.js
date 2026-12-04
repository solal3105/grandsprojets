/* Comment la carte se construit : les trois temps et la règle, dits de la
 * même façon sur le site et sur le stand. Chaque phrase se vérifie dans le
 * générateur (docs/demo.md) avant d'être changée. */

export const ETAPES_CONSTRUCTION = [
  { titre: 'Vous tapez son nom', texte: 'Le nom de votre commune suffit, sans compte ni réglage.' },
  { titre: 'Nous lisons le web public', texte: 'Son site, la presse locale et les avis de marchés publics. Chaque projet est situé à son adresse réelle.' },
  { titre: 'Sa carte est prête', texte: 'Une fiche illustrée par projet, en trois minutes pour un village et jusqu’à huit pour une métropole. Vous repartez avec le lien.' },
]

export const REGLE_CONSTRUCTION = 'Aucun projet n’est placé sans emplacement vérifié, rien n’est écrit sans source citée, et une fiche sans photo fiable reçoit la vue aérienne du lieu. Une carte construite sans la commune reste incomplète : c’est ce que votre collectivité apporte ensuite.'
