(function() {
  try {
    var saved = localStorage.getItem('theme');
    var theme = saved || ((window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
    // La charte de la gamme (charte/charte.css) suit la classe `dark`
    document.documentElement.classList.toggle('dark', theme === 'dark');
  } catch {}
})();
