// Après chaque `npx shadcn-vue@2.9.0 add`, applique aux composants Vue ce que
// la CLI React produit pour le preset : icônes Hugeicons par HugeiconsIcon, menus
// translucides inversés, classes propres au preset. Ne change pas un fichier déjà
// corrigé. Usage : npm run ui:corriger
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const racine = process.argv[2]
const TRANSLUCIDE = 'animate-none! relative bg-popover/70 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 **:data-[slot$=-item]:focus:bg-foreground/10 **:data-[slot$=-item]:data-highlighted:bg-foreground/10 **:data-[slot$=-separator]:bg-foreground/5 **:data-[slot$=-trigger]:focus:bg-foreground/10 **:data-[slot$=-trigger]:aria-expanded:bg-foreground/10! **:data-[variant=destructive]:focus:bg-foreground/10! **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground!'

/* Lucide vers Hugeicons, comme la table d'icônes de la CLI de shadcn/ui */
const LUCIDE = {
  ChevronDownIcon: 'ArrowDown01Icon', ChevronUpIcon: 'ArrowUp01Icon', ChevronLeftIcon: 'ArrowLeft01Icon',
  ChevronRightIcon: 'ArrowRight01Icon', CheckIcon: 'Tick02Icon', XIcon: 'Cancel01Icon', MinusIcon: 'MinusSignIcon',
  CircleIcon: 'CircleIcon', SearchIcon: 'Search01Icon', MoreHorizontalIcon: 'MoreHorizontalCircle01Icon',
}

const fichiers = []
const parcourir = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? parcourir(p) : /\.(vue|js)$/.test(p) && fichiers.push(p) } }
parcourir(racine)

/* États : les classes du preset visent les attributs de Base UI (data-open,
 * data-checked, data-active, data-horizontal…), que reka-ui ne pose pas. Il pose
 * data-state et data-orientation : sans cette traduction, un interrupteur
 * allumé, une case cochée ou l'onglet ouvert ne changeraient pas d'allure. Un
 * composant qui pose lui-même l'attribut (menu latéral, pagination, curseur)
 * garde la classe d'origine. */
const ETATS = { open: 'state=open', closed: 'state=closed', checked: 'state=checked', unchecked: 'state=unchecked', active: 'state=active', horizontal: 'orientation=horizontal', vertical: 'orientation=vertical' }
function traduireEtats(s, f) {
  return s.replace(/(^|[\s'"`:!])((?:group-has-|group-|peer-|has-)?)data-(open|closed|checked|unchecked|active|horizontal|vertical)((?:\/[\w-]+)?):/g, (m, avant, prefixe, etat, groupe) => {
    // data-active n'est l'état de reka que pour un onglet : ailleurs, le composant le pose
    if (new RegExp(`:data-${etat}=`).test(s) || (etat === 'active' && !/[\\/]tabs[\\/]/.test(f))) return m
    return `${avant}${prefixe}data-[${ETATS[etat]}]${groupe}:`
  })
}

for (const f of fichiers) {
  let s = readFileSync(f, 'utf8'); const avant = s
  s = traduireEtats(s, f)
  // Un groupe à bascule dit toujours son orientation, comme les onglets
  if (f.endsWith('ToggleGroup.vue') && !s.includes(':data-orientation')) s = s.replace('data-slot="toggle-group"', 'data-slot="toggle-group"\n    :data-orientation="props.orientation || \'horizontal\'"')
  if (f.endsWith('.js')) { if (s !== avant) { writeFileSync(f, s); console.log('corrigé', f.slice(racine.length + 1)) } continue }
  // Icônes : un composant que la CLI écrit encore avec Lucide prend les icônes
  // Hugeicons que la CLI React pose pour le même preset ; une icône sans
  // correspondance arrête le script plutôt que de laisser Lucide dans la gamme
  const lucide = []
  s = s.replace(/import \{([^}]+)\} from ['"]lucide-vue-next['"];?\n/g, (ligne, liste) => {
    const noms = liste.split(',').map((x) => x.trim()).filter(Boolean)
    for (const n of noms) if (!LUCIDE[n]) throw new Error(`${f} : l'icône Lucide ${n} n'a pas de correspondance dans LUCIDE`)
    lucide.push(...noms)
    return `import { ${noms.map((n) => LUCIDE[n]).join(', ')} } from '@hugeicons/vue'\n`
  })
  for (const n of lucide) s = s.replace(new RegExp(`<${n}(?=[\\s/>])`, 'g'), `<${LUCIDE[n]}`)
  // Icônes : `import { X } from '@hugeicons/vue'` n'existe pas dans @hugeicons/vue 1.x
  const noms = []
  s = s.replace(/import \{([^}]+)\} from ['"]@hugeicons\/vue['"];?\n/g, (ligne, liste) => {
    const autres = liste.split(',').map((x) => x.trim()).filter((n) => n && n !== 'HugeiconsIcon')
    if (!autres.length) return ligne // déjà corrigé
    noms.push(...autres)
    return ''
  })
  if (noms.length) {
    s = s.replace('<script setup>\n', `<script setup>\nimport { HugeiconsIcon } from '@hugeicons/vue'\nimport { ${noms.join(', ')} } from '@hugeicons/core-free-icons'\n`)
    for (const n of noms) s = s.replace(new RegExp(`<${n}(?=[\\s/>])`, 'g'), `<HugeiconsIcon :icon="${n}" :stroke-width="2"`)
  }
  // Menus : couleur inversée et translucide
  if (s.includes('cn-menu-translucent')) {
    s = s.replace(/(['"`])([^'"`]*cn-menu-translucent[^'"`]*)\1/g, (_, q, c) => {
      const classes = c.split(/\s+/).filter((x) => x && x !== 'bg-popover' && x !== 'cn-menu-translucent')
      return q + ['dark', ...classes, TRANSLUCIDE].join(' ') + q
    })
  }
  s = s.replace(/ ?cn-rtl-flip ?/g, (m) => (m.startsWith(' ') && m.endsWith(' ') ? ' ' : ''))
  s = s.replace(/cn-font-heading/g, 'font-heading')
  /* Composants d'Inspira UI (ajoutés par la même CLI depuis registry.inspira-ui.com) :
   * leur `cn` vient de notre utilitaire, les nombres s'écrivent à la française,
   * et le texte prend la couleur de son parent plutôt qu'un noir ou un blanc fixe. */
  s = s.replace(/from ["']@inspira-ui\/plugins["']/g, "from '@/lib/utils.js'")
  s = s.replace(/Intl\.NumberFormat\(["']en-US["']/g, "Intl.NumberFormat('fr-FR'")
  s = s.replace(/ ?\b(?:dark:)?text-(?:black|white)\b/g, '')
  s = s.replace(/ class=""/g, '')
  if (s !== avant) { writeFileSync(f, s); console.log('corrigé', f.slice(racine.length + 1)) }
}
