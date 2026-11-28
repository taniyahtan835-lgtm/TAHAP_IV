(() => {
  // Konstanta untuk menyimpan nama key data pada localStorage.
  const SUB_KEY = "kosmatePropertySubmissions";
  const CURRENT_KEY = "kosmateCurrentPropertyDetail";
  const OVERRIDE_KEY = "kosmateOwnerPropertyOverridesV1";

  // Membaca data dari localStorage dan mengubahnya menjadi objek JSON.
  // Jika data tidak ditemukan atau terjadi kesalahan, gunakan nilai default.
  const readJSON = (key, fallback) => {
    try {
      const raw = KosMateNoLocalStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  };

  // Menyimpan data ke localStorage dalam format JSON.
  const writeJSON = (key, value) => KosMateNoLocalStorage.setItem(key, JSON.stringify(value));

  // Mengambil seluruh data properti yang telah diajukan.
  const readSubs = () => readJSON(SUB_KEY, []);

  // Mengambil data perubahan properti oleh pemilik.
  const readOverrides = () => readJSON(OVERRIDE_KEY, {});

  // Menyimpan perubahan data properti pemilik.
  const writeOverrides = value => writeJSON(OVERRIDE_KEY, value);

  // Mengubah angka harga menjadi format mata uang Rupiah per bulan.
  const fmtPrice = value => "Rp" + Number(value || 0).toLocaleString("id-ID") + "/bulan";

  // Mengubah nama properti menjadi slug untuk kebutuhan identifikasi URL.
  const slugify = value => String(value || "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "kos-baru";

  // Mengubah huruf pertama setiap kata menjadi huruf kapital.
  const titleCase = value => String(value || "")
    .split(/\s+/)
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  // Membentuk teks jumlah kamar berdasarkan angka yang diberikan.
  const roomCountText = count => `${count} kamar`;

  // Menampilkan pesan sementara kepada pengguna.
  const toast = msg => {
    let el = document.querySelector("#toast");

    // Membuat elemen notifikasi jika belum tersedia.
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast show";
      document.body.appendChild(el);
    }

    // Mengatur isi pesan dan menampilkan notifikasi.
    el.textContent = msg;
    el.classList.add("show");

    // Menyembunyikan notifikasi setelah 2,4 detik.
    setTimeout(() => el.classList.remove("show"), 2400);
  };

  // Daftar nama fasilitas berdasarkan kode fasilitas.
  const facilityLabels = {
    wifi: "Wi-Fi",
    ac: "AC",
    lemari: "Lemari",
    kasur: "Kasur",
    meja: "Meja dan kursi",
    parkir: "Area parkir",
    dapur: "Dapur bersama",
    laundry: "Laundry",
    "kamar-mandi-dalam": "Kamar mandi dalam",
    "kamar-mandi-luar": "Kamar mandi luar",
    listrik: "Listrik",
    air: "Air bersih",
    keamanan: "Keamanan lingkungan",
    cctv: "CCTV"
  };

  // Mengubah kode fasilitas menjadi nama yang mudah dibaca.
  // Jika daftar fasilitas kosong, gunakan fasilitas default.
  const prettifyFacilities = list => (Array.isArray(list) && list.length ? list : ["wifi", "kasur", "meja", "parkir"])
    .map(item => facilityLabels[item] || titleCase(String(item).replace(/-/g, " ")));

  // Menyeragamkan struktur data properti agar memiliki format yang konsisten.
  const normalizeProperty = raw => {
    const rooms = Array.isArray(raw.rooms) ? raw.rooms : [];

    // Menentukan jumlah seluruh kamar dan kamar yang masih tersedia.
    const totalRooms = raw.totalRooms || rooms.length || 1;
    const availableRooms = raw.availableRooms || rooms.filter(room => String(room.status || "").toLowerCase() === "tersedia").length || totalRooms;

    // Mengambil informasi alamat properti.
    const city = raw.city || "";
    const district = raw.district || "";
    const address = raw.address || "";
    const fullAddress = [address, district || city].filter(Boolean).join(", ");

    // Mengembalikan data properti dengan nilai default jika data kosong.
    return {
      id: raw.id || slugify(raw.name),
      slug: raw.slug || slugify(raw.name),
      name: raw.name || "Kos Baru",
      type: raw.type || "Kos Campur",
      description: raw.description || "Kos nyaman dengan lingkungan aman dan fasilitas yang mendukung kebutuhan harian penghuni.",
      address,
      city,
      district,
      fullAddress: fullAddress || "Ternate",
      price: Number(raw.price || 0),
      owner: raw.owner || "Budi Santoso",
      rooms,
      totalRooms,
      availableRooms,
      facilities: prettifyFacilities(raw.facilities),
      images: Array.isArray(raw.images) && raw.images.length ? raw.images : [
        "../images/kos-melati.jpg",
        "../images/kos-anggrek.jpg",
        "../images/kos-dahlia.jpg",
        "../images/kos-mawar.jpg"
      ]
    };
  };

  // Mengambil data properti statis Kos Melati.
  const getStaticMelati = card => {
    const overrides = readOverrides();

    // Data awal properti yang digunakan sebagai nilai default.
    const base = {
      id: "static-melati",
      slug: "melati",
      name: "Kos Melati",
      type: "Kos Campur",
      description: "Kos nyaman di Ternate Tengah yang cocok untuk mahasiswa dan pekerja. Lingkungan aman dan dekat fasilitas umum.",
      address: "Jl. Cendana No. 12",
      district: "Ternate Tengah",
      city: "Ternate",
      price: 750000,
      owner: "Budi Santoso",
      totalRooms: 10,
      availableRooms: 3,
      facilities: ["Wi-Fi", "Kasur", "Lemari", "Meja dan kursi", "Area parkir"],
      images: [
        "../images/kos-melati.jpg",
        "../images/kos-anggrek.jpg",
        "../images/kos-dahlia.jpg",
        "../images/kos-mawar.jpg"
      ]
    };

    // Menggabungkan data awal dengan perubahan yang tersimpan.
    const merged = { ...base, ...(overrides[base.id] || {}) };

    // Mengambil informasi terbaru dari kartu properti pada halaman.
    if (card) {
      const titleEl = card.querySelector("h3,h2");
      const metaEl = card.querySelector("p:not(.price)");
      const priceEl = card.querySelector(".price,.price-tag,strong");

      // Memperbarui nama properti berdasarkan teks pada kartu.
      if (titleEl) merged.name = titleEl.textContent.trim();

      // Mengambil angka harga dari teks yang ditampilkan.
      if (priceEl) {
        const digits = priceEl.textContent.replace(/[^\d]/g, "");
        if (digits) merged.price = Number(digits);
      }

      // Mengambil informasi lokasi dan jumlah kamar.
      if (metaEl) {
        const text = metaEl.textContent.replace(/\s+/g, " ").trim();
        const [place, roomInfo] = text.split("·").map(v => v && v.trim());

        if (place) {
          merged.district = place;
          merged.city = "Ternate";
        }

        if (roomInfo) {
          const count = Number((roomInfo.match(/\d+/) || [merged.totalRooms])[0]);
          merged.totalRooms = count;
        }
      }
    }

    // Mengembalikan data properti dengan format yang sudah diseragamkan.
    return normalizeProperty(merged);
  };

  // Memperbarui informasi properti statis pada halaman pengelolaan kos.
  const applyStaticOverrides = () => {
    if (!location.pathname.endsWith("kelola-kos-pemilik.html")) return;

    // Mengambil kartu properti yang akan diperbarui.
    const card = document.querySelector(".grid-2 article.card");
    if (!card) return;

    const data = getStaticMelati(card);

    // Mengambil elemen nama, informasi kamar, dan harga.
    const titleEl = card.querySelector("h3,h2");
    const infoEls = [...card.querySelectorAll("p")];
    const priceEl = card.querySelector(".price") || infoEls.find(el => /Rp/i.test(el.textContent));

    // Memperbarui tampilan informasi properti.
    if (titleEl) titleEl.textContent = data.name;

    const metaEl = infoEls.find(el => /kamar/i.test(el.textContent) && !/Rp/i.test(el.textContent));
    if (metaEl) metaEl.textContent = `${data.district || data.city} · ${data.totalRooms} kamar`;

    if (priceEl) priceEl.textContent = fmtPrice(data.price);
  };

  // Membuat modal untuk mengedit informasi properti.
  const openUnifiedEditModal = ({ initial, onSave }) => {
    const data = normalizeProperty(initial);

    // Membuat elemen latar belakang modal.
    const overlay = document.createElement("div");
    overlay.className = "profile-modal-backdrop open";
    overlay.style.cssText = "position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,.55)";

    // Membuat tampilan modal beserta formulir edit properti.
    overlay.innerHTML = `
      <section class="profile-modal" style="background:#fff;border-radius:20px;padding:24px;width:min(720px,100%);max-height:90vh;overflow:auto">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:16px">
          <h2 style="margin:0;color:#ef5b72">Edit Properti</h2>
          <button type="button" data-close-modal style="border:none;background:transparent;font-size:30px;line-height:1;cursor:pointer;color:#7182a2">×</button>
        </div>
        <form id="kmUnifiedPropertyForm">
          <div class="field"><label>Nama Kos</label><input name="name" required value="${data.name}"></div>
          <div class="grid-2" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px">
            <div class="field"><label>Tipe Properti</label><input name="type" value="${data.type}"></div>
            <div class="field"><label>Harga per Bulan</label><input name="price" type="number" min="0" required value="${Number(data.price)||0}"></div>
          </div>
          <div class="field"><label>Alamat Lengkap</label><input name="address" required value="${data.address}"></div>
          <div class="grid-2" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px">
            <div class="field"><label>Kecamatan / Lokasi</label><input name="district" value="${data.district}"></div>
            <div class="field"><label>Kota</label><input name="city" value="${data.city}"></div>
          </div>
          <div class="field"><label>Deskripsi</label><textarea name="description" rows="4">${data.description}</textarea></div>
          <div class="actions" style="display:flex;justify-content:flex-end;gap:12px;margin-top:18px">
            <button type="button" class="btn btn-light" data-close-modal>Batal</button>
            <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
          </div>
        </form>
      </section>`;

    // Fungsi untuk menutup dan menghapus modal dari halaman.
    const close = () => overlay.remove();

    // Menutup modal jika pengguna mengeklik area di luar modal.
    overlay.addEventListener("click", event => { if (event.target === overlay) close(); });

    // Menambahkan fungsi tutup pada tombol X dan tombol Batal.
    overlay.querySelectorAll("[data-close-modal]").forEach(btn => btn.addEventListener("click", close));

    // Menangani proses penyimpanan perubahan formulir.
    overlay.querySelector("form").addEventListener("submit", event => {
      event.preventDefault();

      // Mengambil seluruh nilai input dari formulir.
      const fd = new FormData(event.currentTarget);

      // Membentuk objek baru berdasarkan data awal dan hasil edit.
      const updated = {
        ...initial,
        name: String(fd.get("name") || "").trim(),
        type: String(fd.get("type") || "").trim() || "Kos Campur",
        address: String(fd.get("address") || "").trim(),
        district: String(fd.get("district") || "").trim(),
        city: String(fd.get("city") || "").trim(),
        price: Number(fd.get("price") || 0),
        description: String(fd.get("description") || "").trim()
      };

      // Menjalankan fungsi penyimpanan perubahan properti.
      onSave(updated);

      // Menutup modal dan menampilkan notifikasi berhasil.
      close();
      toast("Informasi properti berhasil diperbarui.");

      // Memuat ulang halaman agar perubahan ditampilkan.
      setTimeout(() => location.reload(), 220);
    });

    // Menambahkan modal ke dalam halaman.
    document.body.appendChild(overlay);
  };

  // Menampilkan informasi properti yang diajukan pada halaman detail kos.
  const renderSubmissionDetail = raw => {
    const item = normalizeProperty(raw);

    // Memperbarui judul halaman dan navigasi breadcrumb.
    document.title = `${item.name} — KosMate`;
    const currentCrumb = document.querySelector(".crumbs .current");
    if (currentCrumb) currentCrumb.textContent = item.name;

    // Memperbarui nama dan judul bagian informasi properti.
    const nameEl = document.querySelector("#detailName");
    if (nameEl) nameEl.textContent = item.name;

    const aboutTitle = document.querySelector("#detailAboutTitle");
    if (aboutTitle) aboutTitle.textContent = `Tentang ${item.name}`;

    // Memperbarui alamat, tipe kos, dan jumlah kamar tersedia.
    const addressEl = document.querySelector("#detailAddress");
    if (addressEl) addressEl.textContent = item.fullAddress;

    const metaEl = document.querySelector(".detail-meta");
    if (metaEl) metaEl.innerHTML = `<span>${item.type}</span><span class="dot">•</span><span class="ok">${item.availableRooms} kamar tersedia</span>`;

    // Memperbarui deskripsi dan nama pemilik properti.
    const descEl = document.querySelector("#detailDescription");
    if (descEl) descEl.textContent = item.description;

    const ownerEl = document.querySelector("#detailOwner");
    if (ownerEl) ownerEl.textContent = item.owner;

    // Memperbarui informasi alamat pada bagian lokasi.
    const locationSection = document.querySelector("#lokasi");
    if (locationSection) {
      const ps = locationSection.querySelectorAll("p");
      if (ps[0]) ps[0].innerHTML = `${item.fullAddress}<br>${item.city || "Ternate"} • Alamat sesuai daftar properti`;
      if (ps[1]) ps[1].textContent = "Akses menuju properti dapat dikonfirmasi langsung kepada pemilik sebelum survei.";
    }

    // Menampilkan daftar fasilitas sesuai data properti.
    const facilityList = document.querySelector("#fasilitas .fac-grid");
    if (facilityList) {
      facilityList.innerHTML = item.facilities.map(f => `<li><span class="ico i-check" aria-hidden="true"></span>${f}</li>`).join("");
    }

    // Menampilkan daftar fasilitas bersama.
    const sharedList = document.querySelector("#fasilitas")?.closest(".sec")?.nextElementSibling?.querySelector(".check-list");
    if (sharedList) {
      sharedList.innerHTML = ["Area parkir", "Dapur bersama", "Keamanan lingkungan"].map(f => `<li><span class="ico i-check" aria-hidden="true"></span>${f}</li>`).join("");
    }

    // Memperbarui gambar utama pada halaman detail properti.
    const img1 = document.querySelector("#detailImage1");
    const img2 = document.querySelector("#detailImage2");
    if (img1) img1.src = item.images[0];
    if (img2) img2.src = item.images[1] || item.images[0];

    // Menampilkan seluruh gambar properti pada galeri.
    const galleryGrid = document.querySelector("#kmGalleryGrid");
    if (galleryGrid) {
      galleryGrid.innerHTML = item.images.map((src, index) => `<img src="${src}" alt="Foto properti ${index + 1}" loading="lazy">`).join("");
    }
  };

  // Mengatur fungsi tombol edit dan lihat properti pada halaman pemilik.
  const interceptOwnerButtons = () => {
    if (!location.pathname.endsWith("kelola-kos-pemilik.html")) return;

    // Menerapkan perubahan data properti statis sebelum tombol digunakan.
    applyStaticOverrides();

    // Menangani klik tombol pada halaman pengelolaan properti.
    document.addEventListener("click", event => {

      // Memeriksa apakah tombol edit properti statis diklik.
      const staticEdit = event.target.closest("[data-owner-edit]");
      if (staticEdit) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        // Mengambil data awal properti yang akan diedit.
        const card = staticEdit.closest("article.card");
        const initial = getStaticMelati(card);

        // Membuka modal edit untuk properti statis.
        openUnifiedEditModal({
          initial,
          onSave(updated) {
            // Menyimpan perubahan properti ke localStorage.
            const overrides = readOverrides();
            overrides[initial.id] = { ...overrides[initial.id], ...updated };
            writeOverrides(overrides);
          }
        });
        return;
      }

      // Memeriksa apakah tombol edit properti hasil pengajuan diklik.
      const newEdit = event.target.closest("[data-owner-submitted-edit]");
      if (newEdit) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        // Mencari data properti berdasarkan ID pengajuan.
        const submissions = readSubs();
        const item = submissions.find(x => x.id === newEdit.dataset.ownerSubmittedEdit);
        if (!item) return;

        // Membuka modal edit untuk properti hasil pengajuan.
        openUnifiedEditModal({
          initial: item,
          onSave(updated) {
            // Memperbarui data properti yang dipilih dan menyimpan hasilnya.
            const next = submissions.map(entry => entry.id === item.id ? { ...entry, ...updated } : entry);
            writeJSON(SUB_KEY, next);
          }
        });
        return;
      }

      // Memeriksa apakah tombol lihat detail properti diklik.
      const newView = event.target.closest("[data-owner-submitted-view]");
      if (newView) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        // Mengambil data properti berdasarkan ID yang dipilih.
        const item = readSubs().find(x => x.id === newView.dataset.ownerSubmittedView);
        if (!item) return;

        // Menyimpan properti yang dipilih dan membuka halaman detail.
        writeJSON(CURRENT_KEY, item);
        location.href = `../user/detail-kos.html?submission=${encodeURIComponent(item.id)}`;
      }
    }, true);
  };

  // Menginisialisasi data pada halaman detail properti.
  const initDetailPage = () => {
    if (!location.pathname.endsWith("detail-kos.html")) return;

    // Mengambil ID pengajuan properti dari parameter URL.
    const params = new URLSearchParams(location.search);
    const submissionId = params.get("submission");
    if (!submissionId) return;

    // Mencari data properti berdasarkan ID.
    // Jika tidak ditemukan, gunakan data properti yang tersimpan sebelumnya.
    const item = readSubs().find(entry => entry.id === submissionId) || readJSON(CURRENT_KEY, null);

    // Menampilkan detail properti jika datanya tersedia.
    if (item) renderSubmissionDetail(item);
  };

  // Menjalankan fungsi pengaturan tombol pada halaman pemilik.
  interceptOwnerButtons();

  // Menjalankan fungsi inisialisasi halaman detail properti.
  initDetailPage();
})();