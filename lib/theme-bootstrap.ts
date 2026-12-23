// Runs in the document head before the body can paint. Keep the storage key
// and light default aligned with ThemeProvider; system mode is not offered.
export const themeBootstrap = `(function(){
  var theme = 'light';
  try {
    var saved = localStorage.getItem('sureimports-theme');
    if (saved === 'dark' || saved === 'light') theme = saved;
  } catch (_) {}
  var root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  root.style.colorScheme = theme;
})();`;

// Cover the initial document canvas while the external stylesheets load.
export const themeCanvas = `html{color-scheme:light;background:#f6f8fc;color:#18243b}html.dark{color-scheme:dark;background:#101114;color:#f2f3f7}body{background:inherit;color:inherit}`;
