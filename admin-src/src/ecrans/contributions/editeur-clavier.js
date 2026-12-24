/* L'éditeur de l'article au clavier, greffé à Toast UI par son système
 * d'extensions (une extension ProseMirror pour chacun de ses deux modes).
 *
 * Toast UI garde la touche Tab partout : dans un paragraphe, elle écrit quatre
 * espaces, et la personne qui n'a que le clavier ne sort plus de l'article
 * (WCAG 2.1.2). Tab ne reste à l'éditeur que là où il sert : dans une liste,
 * il décale l'élément, dans un tableau, il passe à la cellule suivante.
 * Ailleurs, il passe à la suite de la page, comme dans tout champ. Et où que
 * soit le curseur, Échap puis Tab (ou Maj+Tab) sort de l'éditeur. La zone
 * éditable porte son nom et la consigne qui le dit (`aide`, l'identifiant du
 * texte affiché sous l'éditeur). */

// Les nœuds du mode WYSIWYG où Tab décale ou change de cellule
const NOEUDS_DECALES = new Set(['listItem', 'bulletList', 'orderedList', 'tableHeadCell', 'tableBodyCell'])
// En Markdown, chaque ligne est un paragraphe : un élément de liste, ou une ligne de tableau
const LIGNE_DECALEE = /^\s*([-*+]|\d+[.)])\s|^\s*\|/
const MODIFICATEURS = new Set(['Shift', 'Control', 'Alt', 'Meta'])

function tabSertDansWysiwyg({ $from }) {
  for (let d = $from.depth; d > 0; d -= 1) if (NOEUDS_DECALES.has($from.node(d).type.name)) return true
  return false
}
const tabSertDansMarkdown = ({ $from }) => LIGNE_DECALEE.test($from.parent.textContent)

export function sortieAuClavier({ pmState: { Plugin } }, { nom, aide }) {
  // Échap ouvre la sortie : la touche suivante, si c'est Tab, quitte l'éditeur
  let sortie = false
  const extension = (tabSert) => () => new Plugin({
    props: {
      attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-label': nom, 'aria-describedby': aide },
      handleDOMEvents: {
        keydown(view, e) {
          if (MODIFICATEURS.has(e.key)) return false
          if (e.key === 'Escape') { sortie = true; return false }
          const tab = e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.metaKey
          const quitter = tab && (sortie || !tabSert(view.state.selection))
          sortie = false
          // Vrai : ProseMirror laisse la touche au navigateur, qui passe à l'élément suivant
          return quitter
        },
      },
    },
  })
  return { wysiwygPlugins: [extension(tabSertDansWysiwyg)], markdownPlugins: [extension(tabSertDansMarkdown)] }
}
