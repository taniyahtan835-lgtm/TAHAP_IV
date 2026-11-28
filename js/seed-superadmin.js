/* KosMate: akun Super Admin bawaan untuk prototype (disimpan di localStorage browser).
   Email   : admin@email.com
   Password: SuperAdmin123 */
(() => {
  try {
    const key = 'kosmateCredentials';
    const accounts = JSON.parse(KosMateNoLocalStorage.getItem(key) || '{}');
    if (!accounts['admin@email.com']) {
      accounts['admin@email.com'] = {
        name: 'Super Admin', phone: '081200000000', password: 'SuperAdmin123',
        role: 'superadmin', createdAt: new Date().toISOString()
      };
      KosMateNoLocalStorage.setItem(key, JSON.stringify(accounts));
    }
  } catch (_) {}
})();
