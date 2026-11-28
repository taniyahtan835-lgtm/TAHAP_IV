(() => {
  // Menentukan key localStorage untuk menyimpan data pengajuan properti kos.
  const KEY = "kosmatePropertySubmissions";

  // Membaca data pengajuan dari localStorage.
  // Jika data tidak tersedia atau terjadi kesalahan, mengembalikan array kosong.
  const read = () => { try { return JSON.parse(KosMateNoLocalStorage.getItem(KEY) || "[]"); } catch (_) { return []; } };

  // Menyimpan data pengajuan ke localStorage dalam format JSON.
  const write = data => KosMateNoLocalStorage.setItem(KEY, JSON.stringify(data));

  // Mengamankan teks agar karakter khusus tidak dianggap sebagai elemen HTML.
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

  // Mengubah angka menjadi format mata uang Rupiah.
  const fmt = value => "Rp" + Number(value || 0).toLocaleString("id-ID");

  // Menampilkan pesan sementara kepada pengguna.
  const toast = msg => {
    let el = document.querySelector("#toast");

    // Membuat elemen notifikasi jika belum tersedia.
    if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; document.body.append(el); }

    // Menampilkan pesan dan menghilangkannya setelah 2,6 detik.
    el.textContent = msg; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 2600);
  };

  // Mengambil seluruh properti yang telah disetujui oleh Super Admin.
  const approved = () => read().filter(item => item.status === "approved");

  // Memastikan properti Kos Alia, Kos Alya, dan Kos Ian memiliki pemilik Budi Santoso.
  // Perbaikan juga diterapkan pada data lama yang tersimpan di browser.
  const submissionsOnLoad = read();
  let ownerDataRepaired = false;
  submissionsOnLoad.forEach(item => {
    const name = String(item.name || "").trim().toLowerCase().replace(/\s+/g," ");
    if (/^kos (alia|alya|ian)$/.test(name) && item.owner !== "Budi Santoso") {
      item.owner = "Budi Santoso";
      ownerDataRepaired = true;
    }
  });

  // Menyimpan kembali data apabila terdapat perubahan nama pemilik.
  if (ownerDataRepaired) write(submissionsOnLoad);

  // Mengubah status pengajuan menjadi teks yang ditampilkan pada halaman.
  const statusText = status => status === "approved" ? "Aktif" : status === "rejected" ? "Ditolak" : "Menunggu";

  // ==========================================================
  // SUPER ADMIN - KELOLA KOS
  // ==========================================================

  // Memeriksa apakah halaman yang sedang dibuka adalah halaman kelola kos Super Admin.
  if (location.pathname.endsWith("kelola-kos-admin.html")) {
    const table = document.querySelector("#adminPropertyTable tbody");

    if (table) {
      // Mengambil data pengajuan yang belum dihapus.
      const items = read().filter(item => item.status !== "deleted");

      // Menghapus baris pengajuan sebelumnya agar tidak terjadi duplikasi.
      table.querySelectorAll("[data-submission-row]").forEach(row => row.remove());

      // Menampilkan setiap pengajuan properti pada tabel Super Admin.
      items.forEach(item => {
        const row = document.createElement("tr");

        // Menyimpan informasi ID, status, dan pemilik pada atribut baris.
        row.dataset.submissionRow = item.id;
        row.dataset.status = statusText(item.status);
        row.dataset.owner = item.owner || "Pemilik Kos";

        // Membuat tampilan informasi properti dan tombol tindakan berdasarkan status.
        row.innerHTML = `<td class="admin-primary-cell">${esc(item.name)}<div class="admin-secondary-cell">${esc(item.id)}</div></td>
          <td>${esc(item.owner || "Nama pemilik belum tercatat")}</td><td>${item.rooms?.length || 0} kamar</td>
          <td>${esc(item.city || item.address)}</td>
          <td><span class="admin-status ${item.status === "pending" ? "pending" : ""}">${statusText(item.status)}</span></td>
          <td><div class="admin-actions">${item.status === "pending"
            ? `<button class="btn btn-primary" type="button" data-approve="${esc(item.id)}">Setujui</button><button class="btn btn-light" type="button" data-reject="${esc(item.id)}">Tolak</button>`
            : `<button class="admin-icon-btn" title="Lihat detail" aria-label="Lihat detail" data-submission-view="${esc(item.id)}">⌕</button><button class="admin-icon-btn" title="Hapus" aria-label="Hapus kos" data-submission-delete="${esc(item.id)}">×</button>`}</div></td>`;

        // Menambahkan baris properti ke bagian atas tabel.
        table.prepend(row);
      });

      // Menyiapkan elemen pemberitahuan mengenai jumlah pengajuan yang menunggu.
      let note = document.querySelector("#approvalNotice");
      if (!note) {
        note = document.createElement("div"); note.id = "approvalNotice"; note.className = "notice";
        table.closest(".admin-panel,section,.card")?.prepend(note);
        if (!note.isConnected) document.querySelector("main")?.prepend(note);
      }

      // Menghitung jumlah pengajuan yang belum diperiksa.
      const count = items.filter(item => item.status === "pending").length;

      // Menampilkan pemberitahuan sesuai jumlah pengajuan yang menunggu persetujuan.
      note.innerHTML = count ? `<b>${count} pengajuan kos menunggu persetujuan.</b> Periksa daftar properti baru di bawah ini.` : "Tidak ada pengajuan kos baru yang menunggu persetujuan.";
    }

    // Menangani tindakan Super Admin melalui event click.
    document.addEventListener("click", event => {
      const approve = event.target.closest("[data-approve]");
      const reject = event.target.closest("[data-reject]");
      const view = event.target.closest("[data-submission-view]");
      const del = event.target.closest("[data-submission-delete]");
      const list = read();

      // Menampilkan detail properti yang dipilih.
      if (view) {
        const item = list.find(x => x.id === view.dataset.submissionView);
        if (item) alert(`Detail ${item.name}\nPemilik: ${item.owner || "Nama pemilik belum tercatat"}\nAlamat: ${item.address}\nLokasi: ${item.city}\nHarga: ${fmt(item.price)}/bulan\nJumlah kamar: ${item.rooms?.length || 0}\nFasilitas: ${(item.facilities || []).join(", ") || "-"}`);
        return;
      }

      // Menghapus properti setelah Super Admin memberikan konfirmasi.
      if (del) {
        if (!confirm("Hapus kos ini dari daftar properti?")) return;
        const item = list.find(x => x.id === del.dataset.submissionDelete);
        if (item) item.status = "deleted";
        write(list); location.reload(); return;
      }

      // Menghentikan proses jika tombol persetujuan atau penolakan tidak diklik.
      if (!approve && !reject) return;

      // Mengambil ID properti berdasarkan tombol yang dipilih.
      const id = (approve || reject).dataset.approve || (approve || reject).dataset.reject;
      const item = list.find(x => x.id === id);
      if (!item) return;

      // Memperbarui status pengajuan sesuai tindakan Super Admin.
      item.status = approve ? "approved" : "rejected";

      // Mencatat waktu pemeriksaan pengajuan.
      item.reviewedAt = new Date().toISOString();

      // Menyimpan perubahan status ke localStorage.
      write(list);

      // Membuat notifikasi untuk pemilik kos mengenai hasil pemeriksaan.
      try {
        const ownerNotice = {id:"approval-"+item.id, title:approve ? "Kos disetujui" : "Pengajuan kos ditolak",
          message:`${item.name} ${approve ? "sudah aktif dan jumlah kamarnya masuk ke total kamar." : "belum disetujui oleh Super Admin."}`,
          url:"kelola-kos-pemilik.html", role:"owner", recipientName:item.owner||"", recipientEmail:item.ownerEmail||"", createdAt:new Date().toISOString(), read:false};

        // Mengambil notifikasi lama dan menambahkan notifikasi terbaru.
        const notices = JSON.parse(KosMateNoLocalStorage.getItem("kosmateNotificationsV1") || "[]");
        notices.unshift(ownerNotice);

        // Menyimpan maksimal 100 notifikasi terbaru.
        KosMateNoLocalStorage.setItem("kosmateNotificationsV1", JSON.stringify(notices.slice(0,100)));
      } catch (_) {}

      // Menampilkan pesan sesuai hasil pemeriksaan pengajuan.
      toast(approve ? `${item.name} disetujui.` : `${item.name} ditolak.`);

      // Memuat ulang halaman setelah status berhasil diperbarui.
      setTimeout(() => location.reload(), 450);
    });
  }

  // ==========================================================
  // PEMILIK - DASHBOARD
  // ==========================================================

  // Memeriksa apakah halaman yang sedang dibuka adalah dashboard pemilik.
  if (location.pathname.endsWith("dashboard-pemilik.html")) {
    const stats = document.querySelector(".stats");

    if (stats) {
      // Memperbarui jumlah properti berdasarkan kos yang telah disetujui.
      const totalKos = stats.querySelector(".stat b");
      if (totalKos) totalKos.textContent = String(1 + approved().length);

      // Menghitung dan memperbarui total kamar dari properti yang disetujui.
      const totalRoomsEl = stats.querySelectorAll(".stat")[1]?.querySelector("b");
      const approvedRoomCount = approved().reduce((sum, item) => sum + (Array.isArray(item.rooms) ? item.rooms.length : 0), 0);
      if (totalRoomsEl) totalRoomsEl.textContent = String(10 + approvedRoomCount);

      // Menghitung jumlah kamar tersedia dari seluruh properti yang disetujui.
      const availableEl = stats.querySelectorAll(".stat")[1]?.querySelector("span");
      const approvedAvailable = approved().reduce((sum, item) => sum + (item.rooms || []).filter(room => room.status === "Tersedia").length, 0);
      if (availableEl) availableEl.textContent = `${3 + approvedAvailable} kamar tersedia`;
    }

    // Mengambil bagian grid untuk menampilkan kartu properti yang telah disetujui.
    const grid = document.querySelector(".stats + .section-head + .grid-3");

    if (grid) {
      // Menghapus kartu pengajuan sebelumnya agar tidak terjadi duplikasi.
      grid.querySelectorAll("[data-approved-owner-card]").forEach(card => card.remove());

      // Membuat kartu untuk setiap properti yang telah disetujui.
      approved().forEach(item => {
        const card = document.createElement("article");
        card.className = "prop";
        card.dataset.approvedOwnerCard = item.id;

        // Menghitung jumlah kamar pada properti.
        const roomCount = item.rooms?.length || 0;

        // Menampilkan foto, nama, alamat, harga, dan tombol pengelolaan kamar.
        card.innerHTML = `<div class="prop-img"><img src="../images/kos-melati.jpg" alt="Foto ${esc(item.name)}"></div>
          <div class="prop-body"><b class="prop-name">${esc(item.name)}</b>
          <p class="prop-addr">${esc(item.city || item.address)} · ${roomCount} kamar</p>
          <p class="price">${fmt(item.price)}/bulan</p>
          <a class="btn btn-primary" href="kelola-kamar.html?property=${encodeURIComponent(item.id)}">Kelola Kamar</a></div>`;

        // Menambahkan kartu properti ke dashboard.
        grid.append(card);
      });
    }
  }

  // ==========================================================
  // PEMILIK - KELOLA KOS
  // ==========================================================

  // Memeriksa apakah halaman yang sedang dibuka adalah halaman kelola kos pemilik.
  if (location.pathname.endsWith("kelola-kos-pemilik.html")) {
    const grid = document.querySelector("main .grid-2");

    if (grid) {
      // Menghapus kartu properti yang sebelumnya dibuat oleh program.
      grid.querySelectorAll("[data-approved-owner-card]").forEach(card => card.remove());

      // Menampilkan seluruh properti yang telah disetujui.
      approved().forEach(item => {
        const card = document.createElement("article");
        card.className = "card";
        card.dataset.approvedOwnerCard = item.id;

        // Menghitung jumlah kamar, kamar tersedia, dan kamar terisi.
        const roomCount = item.rooms?.length || 0;
        const available = item.rooms?.filter(room => room.status === "Tersedia").length || 0;
        const occupied = Math.max(0, roomCount - available);

        // Membuat kartu informasi properti beserta tombol pengelolaannya.
        card.innerHTML = `<img src="../images/kos-melati.jpg" alt="Foto ${esc(item.name)}" style="width:100%;height:170px;object-fit:cover;border-radius:10px">
          <h2 style="margin-top:12px">${esc(item.name)} <span class="tag">Aktif</span></h2>
          <p>${esc(item.address)}${item.city ? ", " + esc(item.city) : ""}</p>
          <p class="price">${fmt(item.price)}/bulan</p>
          <p>${roomCount} kamar · ${occupied} terisi · ${available} tersedia</p>
          <div class="actions"><a class="btn btn-light" href="kelola-kamar.html?property=${encodeURIComponent(item.id)}">Kelola Kamar</a>
          <button class="btn btn-outline" type="button" data-owner-submitted-edit="${esc(item.id)}">Edit Properti</button>
          <button class="btn btn-outline" type="button" data-owner-submitted-view="${esc(item.id)}">Lihat Detail</button></div>`;

        // Menambahkan kartu properti ke halaman kelola kos.
        grid.append(card);
      });
    }
  }

  // ==========================================================
  // PEMILIK - RIWAYAT PENGAJUAN
  // ==========================================================

  // Menampilkan pengajuan kos yang masih menunggu atau telah ditolak.
  if (location.pathname.endsWith("kelola-kos-pemilik.html")) {
    const main = document.querySelector("main");

    // Mengambil pengajuan dengan status pending dan rejected.
    const pending = read().filter(item => item.status === "pending" || item.status === "rejected");

    if (main && pending.length) {
      const section = document.createElement("section");
      section.className = "card";
      section.style.marginTop = "20px";

      // Membuat daftar riwayat pengajuan beserta alamat dan statusnya.
      section.innerHTML = `<h2>Pengajuan Kos</h2>${pending.map(item => `<div class="history-row"><div class="history-row-main"><b>${esc(item.name)}</b><small>${esc(item.address)} · ${esc(item.city)}</small></div><span class="admin-status ${item.status === "pending" ? "pending" : ""}">${item.status === "pending" ? "Menunggu persetujuan" : "Ditolak"}</span></div>`).join("")}`;

      // Menambahkan riwayat pengajuan ke halaman utama pemilik.
      main.append(section);
    }
  }

  // ==========================================================
  // PEMILIK - LIHAT DETAIL PROPERTI
  // ==========================================================

  // Menangani klik tombol untuk melihat detail properti milik pemilik.
  document.addEventListener("click", event => {
    const detail = event.target.closest("[data-owner-submitted-view]");
    if (!detail) return;

    // Mencari data properti berdasarkan ID yang dipilih.
    const item = read().find(x => x.id === detail.dataset.ownerSubmittedView);

    // Menampilkan informasi lengkap properti dalam kotak dialog.
    if (item) alert(`Detail ${item.name}\nAlamat: ${item.address}\nLokasi: ${item.city}\nHarga: ${fmt(item.price)}/bulan\nJumlah kamar: ${item.rooms?.length || 0}\nFasilitas: ${(item.facilities || []).join(", ") || "-"}`);
  });

  // ==========================================================
  // PEMILIK - EDIT PROPERTI
  // ==========================================================

  // Menangani klik tombol Edit Properti.
  document.addEventListener("click", event => {
    const edit = event.target.closest("[data-owner-submitted-edit]");
    if (!edit) return;

    // Mencari data properti yang akan diedit berdasarkan ID.
    const item = read().find(x => x.id === edit.dataset.ownerSubmittedEdit);
    if (!item) return;

    // Membuat elemen modal untuk menampilkan formulir edit properti.
    const modal = document.createElement("div");
    modal.className = "profile-modal-backdrop open";

    // Mengatur tampilan modal agar berada di tengah layar.
    modal.style.cssText = "position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,.55)";

    // Membuat formulir berisi data properti yang dapat diperbarui.
    modal.innerHTML = `<section class="profile-modal" style="background:#fff;border-radius:18px;padding:24px;width:min(620px,100%);max-height:90vh;overflow:auto">
      <h2>Edit Properti</h2><form id="submittedPropertyEditForm">
      <div class="field"><label>Nama Kos</label><input name="name" required value="${esc(item.name)}"></div>
      <div class="field"><label>Alamat</label><input name="address" required value="${esc(item.address)}"></div>
      <div class="field"><label>Kota</label><input name="city" required value="${esc(item.city)}"></div>
      <div class="field"><label>Harga per bulan</label><input name="price" type="number" min="0" required value="${Number(item.price)||0}"></div>
      <div class="actions" style="justify-content:flex-end;margin-top:18px"><button type="button" class="btn btn-light" data-cancel-edit>Batal</button><button type="submit" class="btn btn-primary">Simpan Perubahan</button></div></form></section>`;

    // Menambahkan modal ke dalam halaman.
    document.body.append(modal);

    // Menutup modal ketika tombol Batal diklik.
    modal.querySelector("[data-cancel-edit]").onclick = () => modal.remove();

    // Menutup modal ketika pengguna mengklik area di luar formulir.
    modal.addEventListener("click", e => { if (e.target === modal) modal.remove(); });

    // Menangani pengiriman formulir untuk menyimpan perubahan properti.
    modal.querySelector("form").onsubmit = e => {
      e.preventDefault();

      // Mengambil seluruh nilai input dari formulir.
      const fd = new FormData(e.currentTarget);

      // Membaca ulang data dan mencari properti yang akan diperbarui.
      const all = read();
      const target = all.find(x => x.id === item.id);

      if (target) {
        // Memperbarui nama, alamat, kota, dan harga properti.
        target.name = String(fd.get("name")).trim();
        target.address = String(fd.get("address")).trim();
        target.city = String(fd.get("city")).trim();
        target.price = Number(fd.get("price")) || 0;

        // Menyimpan perubahan data properti ke localStorage.
        write(all);
      }

      // Menutup modal dan menampilkan notifikasi keberhasilan.
      modal.remove();
      toast("Informasi properti berhasil diperbarui.");

      // Memuat ulang halaman agar perubahan langsung ditampilkan.
      setTimeout(()=>location.reload(),250);
    };
  });

})();