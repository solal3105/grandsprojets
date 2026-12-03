// Après chaque `npx shadcn-vue@2.9.0 add`, applique aux composants Vue ce que
// la CLI React produit pour le preset : icônes Hugeicons par HugeiconsIcon, menus
// translucides inversés, classes propres au preset. Ne change pas un fichier déjà
// corrigé. Usage : npm run ui:corriger
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const racine = process.argv[2]
const TRANSLUCIDE = 'animate-none! relative bg-popover/70 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 **:data-[slot$=-item]:focus:bg-foreground/10 **:data-[slot$=-item]:data-highlighted:bg-foreground/10 **:data-[slot$=-separator]:bg-foreground/5 **:data-[slot$=-trigger]:focus:bg-foreground/10 **:data-[slot$=-trigger]:aria-expanded:bg-foreground/10! **:data-[variant=destructive]:focus:bg-foreground/10! **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground!'

const fichiers = []
const parcourir = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? parcourir(p) : p.endsWith('.vue') && fichiers.push(p) } }
parcourir(racine)

for (const f of fichiers) {
  let s = readFileSync(f, 'utf8'); const avant = s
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
  s = s.replace(/ class=""/g, '')
  if (s !== avant) { writeFileSync(f, s); console.log('corrigé', f.slice(racine.length + 1)) }
}
