/* KosMate: fitur "Ingat saya" untuk halaman login prototype (index.html).
   - Menyimpan email dan jenis akun (User / Pemilik) di localStorage selama 30 hari.
   - Password TIDAK PERNAH disimpan.
   - Harus dimuat SEBELUM login-validation.js agar bisa membaca hasil login. */
(() => {
  'use strict';

  // Nama kunci localStorage dan lama penyimpanan (30 hari dalam milidetik).
  const KEY = 'kosmateRemember';
  const DURATION = 30 * 24 * 60 * 60 * 1000;

  // Mengambil elemen formulir, input email, dan checkbox "Ingat saya".
  const form = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const checkbox = form && form.querySelector('.auth-row input[type="checkbox"]');
  if (!form || !emailInput || !checkbox) return;

  // Membaca data tersimpan. Data rusak atau kedaluwarsa otomatis dihapus.
  const read = () => {
    try {
      const data = JSON.parse(KosMateNoLocalStorage.getItem(KEY) || 'null');
      if (data && typeof data.email === 'string' && data.expires > Date.now()) return data;
    } catch (_) {}
    try { KosMateNoLocalStorage.removeItem(KEY); } catch (_) {}
    return null;
  };

  // Menyimpan atau menghapus data sesuai pilihan checkbox.
  const persist = (remember, email, role) => {
    try {
      if (remember) KosMateNoLocalStorage.setItem(KEY, JSON.stringify({ email, role, expires: Date.now() + DURATION }));
      else KosMateNoLocalStorage.removeItem(KEY);
    } catch (_) {}
  };

  // ---------- Saat halaman dibuka: isi otomatis dari data yang diingat ----------
  const saved = read();
  if (saved) {
    emailInput.value = saved.email;
    checkbox.checked = true;

    // Pilihan role dari parameter URL (?role=pemilik) tetap diutamakan.
    const roleFromUrl = new URLSearchParams(location.search).get('role');
    const radio = form.querySelector('input[name="role"][value="' + saved.role + '"]');
    if (!roleFromUrl && radio && !radio.checked) radio.click();
  }

  // ---------- Saat form dikirim: simpan HANYA jika login berhasil ----------
  // login-validation.js mengisi sessionStorage 'kosmateCurrentEmail' ketika validasi lolos.
  // Kita memantau kejadian itu sebentar saja, lalu mengembalikan fungsi aslinya.
  form.addEventListener('submit', () => {
    const remember = checkbox.checked;
    const email = emailInput.value.trim().toLowerCase();
    const role = form.querySelector('input[name="role"]:checked')?.value || 'user';

    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      originalSetItem.apply(this, arguments);
      if (this === window.sessionStorage && key === 'kosmateCurrentEmail') persist(remember, email, role);
    };
    setTimeout(() => { Storage.prototype.setItem = originalSetItem; }, 0);
  }, true);
})();
