(() => {
  try {
    const saved = localStorage.getItem('imnzak-theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.dataset.theme = saved;
    }
  } catch (_) {
    /* localStorage may be unavailable in privacy mode */
  }
})();
