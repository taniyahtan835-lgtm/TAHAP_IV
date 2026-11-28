/* =====================================================================
   KosMate - Tampilkan kos dari MySQL di halaman PENYEWA

   - user/semua-properti.html  : daftar kos berstatus approved
   - user/cari-properti.html   : daftar kos berstatus approved
   - user/detail-kos.html?id=N : detail kos dari database

   Kos berstatus pending / rejected TIDAK tampil di sini (hanya approved).
   Filter, pagination, dan skrip lama tetap dipakai apa adanya.

   PENTING: di halaman daftar, file ini harus dimuat SEBELUM main.js (tanpa defer)
   agar kartu dari database sudah ada ketika skrip filter lama berjalan.
   Di halaman detail, muat di paling bawah dengan atribut defer.
   Jika server tidak merespons, kartu bawaan halaman dibiarkan seperti semula.
   ===================================================================== */
(() => {
  'use strict';

  const self = document.currentScript;
  if (!self) return;
  const API = new URL('../backend/api.php', self.src).href;

  const path = location.pathname.toLowerCase();
  const isList = /\/user\/(semua-properti|cari-properti)\.html$/.test(path);
  const isDetail = path.endsWith('/user/detail-kos.html');
  if (!isList && !isDetail) return;

  /* ---------- Helper ---------- */
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rupiah = v => 'Rp' + Number(v || 0).toLocaleString('id-ID');
  const TYPE_LABEL = { putra: 'Kos Putra', putri: 'Kos Putri', campur: 'Kos Campur', kontrakan: 'Kontrakan' };
  const FALLBACK_IMG = ['kos-melati', 'kos-anggrek', 'kos-dahlia', 'kos-mawar', 'kos-lestari', 'kos-cempaka', 'kos-kenanga', 'kos-seruni', 'kos-sakura'];
  const photoOf = p => p.photo ? '../' + p.photo : '../images/' + FALLBACK_IMG[Number(p.id) % FALLBACK_IMG.length] + '.jpg';
  const facilitiesOf = p => (p.facility_list ? String(p.facility_list).split('|') : []).filter(Boolean);
  const unitWord = p => p.type === 'kontrakan' ? 'unit' : 'kamar';

  // Kata kunci fasilitas agar cocok dengan filter yang sudah ada di halaman.
  const FAC_TOKENS = {
    'wi-fi': 'wifi', 'ac': 'ac', 'kamar mandi dalam': 'kmdalam,kamar mandi dalam', 'kasur': 'kasur',
    'lemari pakaian': 'lemari', 'meja dan kursi': 'meja,kursi', 'lampu': 'lampu', 'area jemur': 'jemuran,jemur',
    'parkir motor': 'parkir,motor,parkir motor', 'parkir mobil': 'parkir,mobil,parkir mobil', 'cctv': 'cctv',
    'dapur bersama': 'dapur,dapur bersama', 'air bersih': 'air,air bersih', 'kulkas': 'kulkas',
    'area tamu': 'ruang tamu,area tamu', 'akses 24 jam': 'akses 24 jam,24 jam'
  };
  const facTokens = names => names.map(n => FAC_TOKENS[n.toLowerCase()] || n.toLowerCase()).join(',');
  const locSlug = d => String(d || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/^pulau-/, '');

  /* =====================================================================
     DAFTAR KOS (sinkron, agar skrip filter lama melihat kartu dari database)
     ===================================================================== */
  if (isList) {
    const grid = document.getElementById('propGrid') || document.querySelector('.grid-3');
    if (!grid) return;
    const isCari = grid.id === 'propGrid';

    let result = null;
    try {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', API + '?action=properties&scope=public', false); // sinkron
      xhr.send();
      if (xhr.status === 200) { const j = JSON.parse(xhr.responseText); if (j && j.ok) result = j.data || []; }
    } catch (_) { /* gagal: biarkan kartu bawaan halaman */ }
    if (result === null) return;

    const card = p => {
      const facs = facilitiesOf(p);
      const total = Number(p.room_count || 0), avail = Number(p.available_rooms || 0);
      const availText = total === 0 ? 'Belum ada kamar' : `${avail} ${unitWord(p)} tersedia`;
      const addr = [p.address, p.district].filter(Boolean).join(', ');
      const href = `detail-kos.html?id=${p.id}`;
      const tag = TYPE_LABEL[p.type] || p.type;
      const fav = `<button aria-label="Simpan ke favorit" class="fav" type="button" data-kosmate-favorite="${p.id}"><span aria-hidden="true" class="ico i-heart"></span></button>`;
      const attrs = `data-kos-id="${p.id}" data-type="${esc(p.type)}" data-price="${Number(p.price_month)}" data-location="${esc(locSlug(p.district))}" data-fac="${esc(facTokens(facs))}"`;
      const facText = facs.length ? facs.slice(0, 3).join(' • ') : 'Fasilitas belum diisi';
      if (isCari) {
        return `<article class="prop" ${attrs}>
<div class="prop-img"><img alt="${esc(p.name)}" src="${esc(photoOf(p))}"/><span class="tag">${esc(tag)}</span>${fav}<span class="state${avail === 0 ? ' warn' : ''}">${avail === 0 ? 'Penuh' : 'Tersedia'}</span></div>
<div class="prop-body">
<div class="prop-top"><a class="prop-name stretch" href="${href}">${esc(p.name)}</a></div>
<div class="prop-addr">${esc(addr)}</div>
<div class="prop-fac">${esc(facText)}</div>
<div class="prop-foot" style="display:block"><span class="price">${rupiah(p.price_month)} <small>/bulan</small></span><div class="avail" style="margin-top:6px">${availText}</div></div>
</div></article>`;
      }
      return `<article class="prop" ${attrs}>
<div class="prop-img"><img alt="${esc(p.name)}" src="${esc(photoOf(p))}"/><span class="tag">${esc(tag)}</span>${fav}</div>
<div class="prop-body">
<div class="prop-top"><a class="prop-name stretch" href="${href}">${esc(p.name)}</a></div>
<div class="prop-addr"><span aria-hidden="true" class="ico i-pin"></span>${esc(addr)}</div>
<div class="prop-foot"><span class="price">${rupiah(p.price_month)} <small>/bulan</small></span><span class="avail">${availText}</span></div>
<div class="prop-fac">${esc(facText)}</div>
<a class="prop-link" href="${href}"><span aria-hidden="true" class="ico i-arrow-right"></span>Lihat detail</a>
</div></article>`;
    };

    grid.innerHTML = result.map(card).join('');

    // Tandai kos yang sudah difavoritkan penyewa (abaikan jika belum login sebagai penyewa).
    window.addEventListener('load', () => {
      fetch(API + '?action=favorites', { credentials: 'same-origin' })
        .then(r => r.ok ? r.json() : null)
        .then(j => {
          if (!j || !j.ok) return;
          const saved = new Set((j.data || []).map(f => String(f.id)));
          grid.querySelectorAll('[data-kosmate-favorite]').forEach(b => {
            if (saved.has(b.dataset.kosmateFavorite)) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
          });
        }).catch(() => {});
    });
    return;
  }

  /* =====================================================================
     DETAIL KOS : detail-kos.html?id=N
     ===================================================================== */
  const id = Number(new URLSearchParams(location.search).get('id') || 0);
  if (!id) return; // tanpa ?id= biarkan halaman demo bawaan (?kos=melati dsb.)

  const root = document.documentElement;
  root.style.visibility = 'hidden';               // cegah kedipan data demo
  const reveal = () => { root.style.visibility = ''; };
  setTimeout(reveal, 4000);

  const $ = s => document.querySelector(s);

  fetch(API + `?action=properties&scope=public&id=${id}`, { credentials: 'same-origin' })
    .then(r => r.json())
    .then(j => {
      const p = j && j.ok && j.data && j.data[0];
      setTimeout(() => { // jalan setelah skrip lama selesai mengisi data demo
        if (!p) {
          document.title = 'Properti tidak ditemukan | KosMate';
          if ($('#detailName')) $('#detailName').textContent = 'Properti tidak ditemukan';
          if ($('#detailAddress')) $('#detailAddress').textContent = 'Kos ini belum disetujui atau sudah dihapus.';
          ['.detail-rate', '.detail-meta', '#tentang', '#fasilitas', '#lokasi', '#peraturan', '#ulasan'].forEach(s => { const el = $(s); if (el) el.hidden = true; });
          reveal(); return;
        }
        const facs = facilitiesOf(p);
        const total = Number(p.room_count || 0), avail = Number(p.available_rooms || 0);
        const fullAddr = [p.address, p.district, p.city].filter(Boolean).join(', ');
        const img = photoOf(p);

        document.title = `Detail ${p.name} | KosMate`;
        if ($('#detailName')) $('#detailName').textContent = p.name;
        if ($('#detailAddress')) $('#detailAddress').textContent = fullAddr;
        if ($('.detail-rate')) $('.detail-rate').textContent = [p.district, p.city].filter(Boolean).join(', ');
        if ($('.detail-meta')) $('.detail-meta').innerHTML =
          `<span>${esc(TYPE_LABEL[p.type] || p.type)}</span><span class="dot">•</span><span class="ok">${total === 0 ? 'Belum ada kamar' : avail + ' ' + unitWord(p) + ' tersedia'}</span><span class="dot">•</span><span>${rupiah(p.price_month)}/bulan</span>`;
        if ($('#detailAboutTitle')) $('#detailAboutTitle').textContent = 'Tentang ' + p.name;
        if ($('#detailDescription')) $('#detailDescription').textContent = p.description;
        if ($('#detailOwner')) $('#detailOwner').textContent = p.owner_name;
        const crumb = $('.crumbs .current'); if (crumb) crumb.textContent = p.name;

        ['#detailImage1', '#detailImage2'].forEach(s => { const el = $(s); if (el) { el.src = img; el.alt = p.name; } });
        document.querySelectorAll('.gallery img').forEach(el => { el.src = img; el.alt = p.name; });

        const facGrid = $('#fasilitas .fac-grid');
        if (facGrid) facGrid.innerHTML = facs.length
          ? facs.map(f => `<li><span class="ico i-check " aria-hidden="true"></span>${esc(f)}</li>`).join('')
          : '<li>Fasilitas belum diisi pemilik.</li>';
        const shared = $('#fasilitas') && $('#fasilitas').nextElementSibling;
        if (shared && shared.querySelector('.check-list')) shared.hidden = true; // data demo "fasilitas bersama"
        const loc = $('#lokasi p'); if (loc) loc.innerHTML = `${esc(p.address)}<br>${esc([p.district, p.city].filter(Boolean).join(', '))}`;
        const reviews = $('#ulasan'); if (reviews) reviews.hidden = true;           // ulasan demo bukan milik kos ini

        const save = $('.js-save'); if (save) { save.dataset.kosmateFavorite = String(p.id); }
        reveal();
      }, 0);
    })
    .catch(reveal);
})();