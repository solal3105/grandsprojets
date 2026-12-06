/* Le thème de la page, posé avant le premier rendu : celui que le visiteur a
 * choisi (la clé `theme`), sinon celui de son système. Un écran tenu par un
 * stand garde son propre réglage : la balise porte alors `data-cle` (la clé
 * retenue, ex. `demo-theme`) et `data-defaut` (le thème sans réglage). */
(function() {
  try {
    var balise = document.currentScript;
    var cle = (balise && balise.getAttribute('data-cle')) || 'theme';
    var defaut = balise && balise.getAttribute('data-defaut');
    var saved = localStorage.getItem(cle);
    var systeme = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    var theme = saved === 'dark' || saved === 'light' ? saved : (defaut || systeme);
    document.documentElement.setAttribute('data-theme', theme);
    // La charte de la gamme (charte/charte.css) suit la classe `dark`
    document.documentElement.classList.toggle('dark', theme === 'dark');
    if (cle !== 'theme') document.documentElement.setAttribute('data-cle-theme', cle);
    if (defaut) document.documentElement.setAttribute('data-theme-defaut', defaut);
  } catch {}
})();
