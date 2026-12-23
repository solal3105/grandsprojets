/* L'article d'un projet, écrit en Markdown par un contributeur, tel que la
 * fiche publique et l'administration l'affichent : rendu par marked, puis
 * nettoyé par DOMPurify. Il ne garde ni classe, ni style, ni attribut data-*,
 * ni formulaire, et ses identifiants sont préfixés (`user-content-`) : un
 * écran n'y retrouve jamais un de ses propres éléments. Les deux bibliothèques
 * ne se chargent qu'au premier article. La carte le lit par l'alias
 * `@admin/markdown.js`. */

// Les blocs propres à nos articles : image légendée et encart
function blocsMaison(md) {
  return md
    .replace(/::content-image[\t\x20]*\n---([\s\S]*?)---\s*::/g, (_, bloc) => {
      const d = Object.fromEntries(bloc.split('\n').map((l) => l.trim().match(/^(\w+)\s*:\s*(.*)$/)).filter(Boolean).map((m) => [m[1], m[2]]))
      if (!d.imageUrl) return ''
      const legende = d.caption ? `<figcaption>${d.caption}${d.credit ? ` - <em>${d.credit}</em>` : ''}</figcaption>` : ''
      return `\n<figure>\n  <img src="${d.imageUrl}" alt="${d.caption || ''}">\n  ${legende}\n</figure>\n`
    })
    .replace(/::banner\{type="[^"]+"\}([\s\S]*?)::/g, (_, texte) => `\n<div>${texte.trim().replace(/\n+/g, ' ')}</div>\n`)
    .replace(/^::$/gm, '')
    .replace(/:[\w-]+-link\{[^}]+\}/g, '')
}

// L'en-tête YAML d'un article (titre, date...) : retiré du texte, ses valeurs sans guillemets
function enTete(md) {
  const fm = md.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*/)
  if (!fm) return { attrs: {}, corps: md }
  const attrs = {}
  for (const ligne of fm[1].split(/\r?\n/)) {
    const m = ligne.match(/^(\w+)\s*:\s*(.*)$/)
    if (m) attrs[m[1]] = m[2].trim().replace(/^["']+|["']+$/g, '').trim()
  }
  return { attrs, corps: md.slice(fm[0].length) }
}

/** L'article en HTML sûr : { attrs, html }. */
export async function rendreMarkdown(md) {
  const [{ marked }, { default: DOMPurify }] = await Promise.all([import('marked'), import('dompurify')])
  const { attrs, corps } = enTete(String(md ?? ''))
  // Un retour à la ligne reste un retour à la ligne : l'éditeur de l'article
  // (Toast UI) sépare ainsi deux paragraphes, que marked recollerait sinon
  const html = DOMPurify.sanitize(marked.parse(blocsMaison(corps), { breaks: true }), {
    ADD_TAGS: ['figure', 'figcaption'],
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select'],
    FORBID_ATTR: ['style', 'class'],
    ALLOW_DATA_ATTR: false,
    SANITIZE_NAMED_PROPS: true,
  })
  return { attrs, html }
}
