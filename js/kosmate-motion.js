/* KosMate: visual-only motion hooks; does not intercept navigation, forms or account data. */
(() => {
  document.body.classList.add('km-motion');
  if (location.pathname.endsWith('/kelola-kamar.html') || location.pathname.endsWith('kelola-kamar.html')) {
    document.body.classList.add('km-room-page');
  }
})();
