/* Fusion de classes Tailwind, la même que celle des composants shadcn-vue et
 * Inspira UI : la dernière classe d'une même propriété l'emporte.
 *
 * Le site a sa propre échelle de textes (text-micro à text-grand, `@theme` de
 * style.css). La fusion doit savoir que ce sont des tailles : sinon elle les
 * prend pour des couleurs, et un composant garde sa propre taille à côté de
 * celle qu'on lui donne. vite.config.js fait lire cette fusion aux composants
 * partagés (alias `cn`), et l'essai 0.68 tient la liste égale à l'échelle. */
import { createCn } from 'cn/config'

export const TAILLES_TEXTE = ['micro', 'mention', 'legende', 'petit', 'corps', 'lecture', 'accroche', 'grand']

export const cn = createCn({ extend: { classGroups: { 'font-size': [{ text: TAILLES_TEXTE }] } } })
