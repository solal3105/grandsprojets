/* Le thème de la page, posé avant le premier rendu : celui que le visiteur a
 * choisi (la clé `theme`), sinon celui de son système. Un écran tenu par un
 * stand garde son propre réglage : la balise porte alors `data-cle` (la clé
 * retenue, ex. `demo-theme`) et `data-defaut` (le thème sans réglage). Une
 * page qui n'est un écran de stand que sous `?kiosk=1` (les cartes des
 * communes) porte ces deux réglages en `data-stand-cle` et `data-stand-defaut`. */
(function() {
  try {
    var balise = document.currentScript;
    var stand = /[?&]kiosk=1(&|$)/.test(location.search) && balise && balise.hasAttribute('data-stand-cle');
    var cle = (balise && balise.getAttribute(stand ? 'data-stand-cle' : 'data-cle')) || 'theme';
    var defaut = balise && balise.getAttribute(stand ? 'data-stand-defaut' : 'data-defaut');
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
