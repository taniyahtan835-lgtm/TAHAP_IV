/* =====================================================================
   KosMate - CRUD Kos langsung ke MySQL (lewat backend/api.php)

   Dipakai di 2 halaman:
   1) admin/kelola-kos-pemilik.html        -> Pemilik: lihat, edit, hapus kos miliknya
   2) super-admin/kelola-kos-admin.html    -> Super Admin: lihat semua kos, setujui/tolak, hapus

   Semua data diambil dari tabel `properties` (status pending / approved / rejected
   tampil semua) dan semua perubahan langsung ditulis ke database.
   Tidak memakai localStorage. Tidak mengubah file JS/CSS lain.

   Wajib dimuat SETELAH ../backend/api-bridge.js (lihat panduan pemasangan).
   ===================================================================== */
(() => {
  'use strict';

  const path = location.pathname.toLowerCase();
  const isOwnerPage = path.endsWith('/admin/kelola-kos-pemilik.html');
  const isAdminPage = path.endsWith('/super-admin/kelola-kos-admin.html');
  if (!isOwnerPage && !isAdminPage) return;

  /* ---------- Helper ---------- */
  const api = () => window.KosMateAPI;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rupiah = v => 'Rp' + Number(v || 0).toLocaleString('id-ID');
  const kosCode = id => 'KOS-' + String(id).padStart(3, '0');
  const STATUS_LABEL = { approved: 'Aktif', pending: 'Menunggu', rejected: 'Ditolak' };
  const TYPE_LABEL = { putra: 'Kos Putra', putri: 'Kos Putri', campur: 'Kos Campur', kontrakan: 'Kontrakan' };

  const toast = msg => {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.append(el); }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._kosTimer);
    el._kosTimer = setTimeout(() => el.classList.remove('show'), 2800);
  };

  // Daftar properti terakhir dari database, dipakai untuk modal Edit / Detail.
  let items = [];
  const findItem = id => items.find(p => Number(p.id) === Number(id));

  const fetchProperties = async () => {
    if (!api()) throw new Error('Koneksi backend belum siap. Muat ulang halaman.');
    // scope=mine : pemilik -> kos miliknya (semua status); super admin -> semua kos (semua status)
    const res = await api().properties('mine');
    items = res.data || [];
    return items;
  };

  const detailText = p => [
    `Detail ${p.name}`,
    `Kode: ${kosCode(p.id)}`,
    `Status: ${STATUS_LABEL[p.status] || p.status}` + (p.status === 'rejected' && p.reject_reason ? ` (${p.reject_reason})` : ''),
    `Pemilik: ${p.owner_name || '-'}`,
    `Tipe: ${TYPE_LABEL[p.type] || p.type}`,
    `Alamat: ${p.address}, ${p.district}, ${p.city}`,
    `Harga: ${rupiah(p.price_month)}/bulan`,
    `Jumlah kamar: ${p.room_count || 0} (${p.available_rooms || 0} tersedia)`
  ].join('\n');

  /* =====================================================================
     HALAMAN PEMILIK : admin/kelola-kos-pemilik.html
     ===================================================================== */
  if (isOwnerPage) {
    const grid = document.querySelector('main .grid-2');
    if (!grid) return;

    const tagStyle = status => status === 'approved'
      ? ''
      : status === 'rejected'
        ? ' style="background:#ffe7e9;color:#cb5364"'
        : ' style="background:#fff2d9;color:#b17b20"';

    const cardHTML = p => {
      const total = Number(p.room_count || 0);
      const avail = Number(p.available_rooms || 0);
      const FB = ['kos-melati','kos-anggrek','kos-dahlia','kos-mawar','kos-lestari','kos-cempaka','kos-kenanga','kos-seruni','kos-sakura'];
      const photo = p.photo ? '../' + p.photo : '../images/' + FB[Number(p.id) % FB.length] + '.jpg';
      return `<article class="card" data-kos-id="${p.id}">
        <img src="${esc(photo)}" alt="Foto ${esc(p.name)}" style="width:100%;height:170px;object-fit:cover;border-radius:10px">
        <h2 style="margin-top:12px">${esc(p.name)} <span class="tag"${tagStyle(p.status)}>${STATUS_LABEL[p.status] || esc(p.status)}</span></h2>
        <p>${esc(p.address)}, ${esc(p.district)}, ${esc(p.city)}</p>
        <p class="price">${rupiah(p.price_month)}/bulan</p>
        <p>${total} kamar · ${Math.max(0, total - avail)} terisi · ${avail} tersedia</p>
        ${p.status === 'rejected' && p.reject_reason ? `<p>Alasan penolakan: ${esc(p.reject_reason)}</p>` : ''}
        ${p.status === 'pending' ? '<p>Menunggu persetujuan Super Admin.</p>' : ''}
        <div class="actions">
          <a class="btn btn-light" href="kelola-kamar.html?property=${p.id}">Kelola Kamar</a>
          <button class="btn btn-outline" type="button" data-kos-edit="${p.id}">Edit Properti</button>
          <button class="btn btn-outline" type="button" data-kos-view="${p.id}">Lihat Detail</button>
          <button class="btn btn-outline" type="button" data-kos-delete="${p.id}">Hapus</button>
        </div>
      </article>`;
    };

    const render = () => {
      grid.innerHTML = items.length
        ? items.map(cardHTML).join('')
        : '<article class="card"><h2>Belum ada properti</h2><p>Klik "+ Tambah Kos" untuk mengajukan kos pertama Anda.</p></article>';
    };

    const reload = async () => {
      try { await fetchProperties(); render(); } catch (e) { toast(e.message); }
    };

    const openEditModal = p => {
      const overlay = document.createElement('div');
      overlay.className = 'profile-modal-backdrop open';
      overlay.style.cssText = 'position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,.55)';
      overlay.innerHTML = `<section class="profile-modal" style="background:#fff;border-radius:20px;padding:24px;width:min(720px,100%);max-height:90vh;overflow:auto">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:16px">
          <h2 style="margin:0;color:#ef5b72">Edit Properti</h2>
          <button type="button" data-close style="border:none;background:transparent;font-size:30px;line-height:1;cursor:pointer;color:#7182a2">×</button>
        </div>
        <form>
          <div class="field"><label>Nama Kos</label><input name="name" required value="${esc(p.name)}"></div>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px">
            <div class="field"><label>Tipe Properti</label>
              <select name="type">${Object.entries(TYPE_LABEL).map(([v, l]) => `<option value="${v}" ${p.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
            <div class="field"><label>Harga per Bulan</label><input name="price_month" type="number" min="1" required value="${Number(p.price_month) || 0}"></div>
          </div>
          <div class="field"><label>Alamat Lengkap</label><input name="address" required value="${esc(p.address)}"></div>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px">
            <div class="field"><label>Kecamatan / Lokasi</label><input name="district" required value="${esc(p.district)}"></div>
            <div class="field"><label>Kota</label><input name="city" required value="${esc(p.city)}"></div>
          </div>
          <div class="field"><label>Deskripsi</label><textarea name="description" rows="4" required>${esc(p.description)}</textarea></div>
          <div style="display:flex;justify-content:flex-end;gap:12px;margin-top:18px">
            <button type="button" class="btn btn-light" data-close>Batal</button>
            <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
          </div>
        </form></section>`;
      const close = () => overlay.remove();
      overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
      overlay.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));
      overlay.querySelector('form').addEventListener('submit', async e => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const submit = overlay.querySelector('[type="submit"]');
        submit.disabled = true;
        try {
          // UPDATE -> tabel properties (action property-update)
          const res = await api().saveProperty({
            id: Number(p.id),
            name: String(f.get('name')).trim(),
            type: String(f.get('type')),
            price_month: Number(f.get('price_month')),
            address: String(f.get('address')).trim(),
            district: String(f.get('district')).trim(),
            city: String(f.get('city')).trim(),
            description: String(f.get('description')).trim()
          });
          close();
          toast(res.message || 'Perubahan tersimpan di database.');
          await reload();
        } catch (err) {
          submit.disabled = false;
          toast(err.message);
        }
      });
      document.body.append(overlay);
    };

    document.addEventListener('click', async e => {
      const edit = e.target.closest('[data-kos-edit]');
      const view = e.target.closest('[data-kos-view]');
      const del = e.target.closest('[data-kos-delete]');

      if (edit) { const p = findItem(edit.dataset.kosEdit); if (p) openEditModal(p); return; }
      if (view) { const p = findItem(view.dataset.kosView); if (p) alert(detailText(p)); return; }
      if (del) {
        const p = findItem(del.dataset.kosDelete); if (!p) return;
        if (!confirm(`Hapus "${p.name}" beserta seluruh kamar dan pesanannya (termasuk pesanan aktif) dari database?\nTindakan ini tidak dapat dibatalkan.`)) return;
        del.disabled = true;
        try {
          // DELETE -> tabel properties (action property-delete)
          const res = await api().deleteProperty(Number(p.id));
          toast(res.message || 'Properti dihapus dari database.');
          await reload();
        } catch (err) {
          del.disabled = false;
          toast(err.message); // contoh: "Properti memiliki pesanan aktif dan tidak dapat dihapus."
        }
      }
    });

    reload(); // READ pertama kali halaman dibuka

    // Segarkan otomatis supaya perubahan status dari Super Admin (pending -> approved/rejected) langsung terlihat.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reload(); });
    window.addEventListener('focus', reload);
    setInterval(() => { if (!document.hidden && !document.querySelector('.profile-modal-backdrop.open form')) reload(); }, 15000);
  }

  /* =====================================================================
     HALAMAN SUPER ADMIN : super-admin/kelola-kos-admin.html
     ===================================================================== */
  if (isAdminPage) {
    const table = document.querySelector('#adminPropertyTable');
    const tbody = table && table.querySelector('tbody');
    if (!tbody) return;
    const panel = table.closest('.admin-panel');

    const rowHTML = p => {
      const label = STATUS_LABEL[p.status] || p.status;
      const cls = p.status === 'pending' ? 'pending' : p.status === 'rejected' ? 'failed' : '';
      const review = p.status === 'pending'
        ? `<button class="btn btn-primary" type="button" data-kos-approve="${p.id}">Setujui</button><button class="btn btn-light" type="button" data-kos-reject="${p.id}">Tolak</button>`
        : '';
      return `<tr data-kos-id="${p.id}" data-status="${label}" data-owner="${esc(p.owner_name)}">
        <td class="admin-primary-cell">${esc(p.name)}<div class="admin-secondary-cell">${kosCode(p.id)}</div></td>
        <td>${esc(p.owner_name)}</td>
        <td>${Number(p.room_count || 0)} ${p.type === 'kontrakan' ? 'unit' : 'kamar'}</td>
        <td>${esc(p.district || p.city)}</td>
        <td><span class="admin-status ${cls}">${label}</span></td>
        <td><div class="admin-actions">${review}
          <button class="admin-icon-btn" type="button" title="Lihat detail" aria-label="Lihat detail" data-kos-view="${p.id}">⌕</button>
          <button class="admin-icon-btn" type="button" title="Hapus" aria-label="Hapus kos" data-kos-delete="${p.id}">×</button>
        </div></td></tr>`;
    };

    const render = () => {
      tbody.innerHTML = items.length
        ? items.map(rowHTML).join('')
        : '<tr><td colspan="6">Belum ada properti di database.</td></tr>';

      // Badge "perlu verifikasi" dan teks jumlah data
      const pending = items.filter(p => p.status === 'pending').length;
      const badge = panel && panel.querySelector('.admin-panel-head .admin-status');
      if (badge) { badge.textContent = `${pending} perlu verifikasi`; badge.hidden = pending === 0; }
      const count = panel && panel.querySelector('.admin-pagination > span');
      if (count) count.textContent = items.length ? `Menampilkan 1–${items.length} dari ${items.length} properti` : 'Tidak ada properti';

      // Isi filter pemilik dari data database
      const ownerSel = document.getElementById('propertyOwnerFilter');
      if (ownerSel) {
        const current = ownerSel.value;
        const owners = [...new Set(items.map(p => p.owner_name))].sort();
        ownerSel.innerHTML = '<option value="">Semua pemilik</option>' + owners.map(o => `<option>${esc(o)}</option>`).join('');
        if (owners.includes(current)) ownerSel.value = current;
      }
    };

    const reload = async () => {
      try { await fetchProperties(); render(); } catch (e) { toast(e.message); }
    };

    document.addEventListener('click', async e => {
      const approve = e.target.closest('[data-kos-approve]');
      const reject = e.target.closest('[data-kos-reject]');
      const view = e.target.closest('[data-kos-view]');
      const del = e.target.closest('[data-kos-delete]');
      const btn = approve || reject || del;

      if (view) { const p = findItem(view.dataset.kosView); if (p) alert(detailText(p)); return; }
      if (!btn) return;
      const id = Number((approve || reject || del).dataset.kosApprove || (approve || reject || del).dataset.kosReject || (approve || reject || del).dataset.kosDelete);
      const p = findItem(id); if (!p) return;

      try {
        if (approve) {
          btn.disabled = true;
          const res = await api().setPropertyStatus(id, 'approved');   // UPDATE status -> approved
          toast(res.message || `${p.name} disetujui.`);
        } else if (reject) {
          const reason = prompt(`Alasan menolak "${p.name}" (boleh dikosongkan):`);
          if (reason === null) return;
          btn.disabled = true;
          const res = await api().setPropertyStatus(id, 'rejected', reason.trim()); // UPDATE status -> rejected
          toast(res.message || `${p.name} ditolak.`);
        } else if (del) {
          if (!confirm(`Hapus "${p.name}" beserta seluruh kamar dan pesanannya (termasuk pesanan aktif) dari database?\nTindakan ini tidak dapat dibatalkan.`)) return;
          btn.disabled = true;
          const res = await api().deleteProperty(id);                  // DELETE
          toast(res.message || 'Properti dihapus dari database.');
        }
        await reload();
      } catch (err) {
        btn.disabled = false;
        toast(err.message);
      }
    });

    reload(); // READ pertama kali halaman dibuka

    // Muat ulang saat tab kembali dibuka, agar pengajuan kos baru dari pemilik muncul.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reload(); });
  }
})();