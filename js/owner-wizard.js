/* ==========================================================
   KOSMATE - JavaScript Form Tambah Kos
   Mengelola wizard, validasi, unggah/pratinjau foto, daftar kamar,
   ringkasan, dan penyimpanan pengajuan pada localStorage.
   ========================================================== */
(() => {
  "use strict";

  // Membuat fungsi singkat untuk mengambil satu elemen HTML.
  const $ = (selector, root = document) => root.querySelector(selector);

  // Membuat fungsi untuk mengambil seluruh elemen HTML yang sesuai.
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Mengambil form utama untuk proses tambah kos.
  const form = $("#ownerWizard");

  // Script hanya berjalan pada halaman Tambah Kos Baru.
  if (!form) return;

  // Mengambil seluruh bagian wizard dan elemen navigasinya.
  const steps = $$(".wizard-step", form);
  const progressItems = $$("#wizardProgress span");
  const previousButton = $("#wizardPrev");
  const nextButton = $("#wizardNext");
  const saveRoomButton = $("#saveRoom");
  const roomDrafts = $("#roomDrafts");
  const toastElement = $("#toast");

  // Menentukan nama penyimpanan data pengajuan pada localStorage.
  const STORAGE_KEY = "kosmatePropertySubmissions";

  // Menyimpan tahap aktif, daftar kamar, dan timer notifikasi.
  let currentStep = 1;
  let rooms = [];
  let toastTimer = null;

  // Mencegah teks dari input pengguna dibaca sebagai HTML.
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  // Menampilkan notifikasi singkat kepada pengguna.
  function showToast(message) {
    if (!toastElement) {
      window.alert(message);
      return;
    }
    toastElement.textContent = message;
    toastElement.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastElement.classList.remove("show"), 2800);
  }

  // Mengubah angka menjadi format mata uang Rupiah.
  function formatRupiah(value) {
    return `Rp${Number(value || 0).toLocaleString("id-ID")}`;
  }

  // Mengambil data pengajuan dari localStorage.
  // Jika data tidak tersedia atau rusak, fungsi mengembalikan array kosong.
  function readSubmissions() {
    try {
      const value = JSON.parse(KosMateNoLocalStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (error) {
      console.error("Gagal membaca data pengajuan:", error);
      return [];
    }
  }

  // Menyimpan daftar pengajuan ke localStorage.
  // Mengembalikan true jika berhasil dan false jika terjadi kesalahan.
  function saveSubmissions(data) {
    try {
      KosMateNoLocalStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("Gagal menyimpan data pengajuan:", error);
      showToast("Data tidak dapat disimpan. Periksa kapasitas penyimpanan browser.");
      return false;
    }
  }

  // Menampilkan tahap wizard yang sedang aktif.
  // Memperbarui indikator progres dan tombol navigasi.
  function renderStep() {
    steps.forEach((section) => {
      const isActive = Number(section.dataset.wizard) === currentStep;
      section.classList.toggle("active", isActive);
      section.setAttribute("aria-hidden", String(!isActive));
    });

    // Memberikan tanda pada tahap yang aktif dan telah diselesaikan.
    progressItems.forEach((item, index) => {
      item.classList.toggle("active", index === currentStep - 1);
      item.classList.toggle("done", index < currentStep - 1);
    });

    // Mengatur kondisi tombol sebelumnya dan selanjutnya.
    previousButton.disabled = currentStep === 1;
    nextButton.textContent = currentStep === steps.length ? "Ajukan Verifikasi" : "Selanjutnya";
    nextButton.type = currentStep === steps.length ? "submit" : "button";

    // Menampilkan ringkasan ketika pengguna mencapai tahap terakhir.
    if (currentStep === steps.length) renderSummary();

    // Mengembalikan tampilan halaman ke bagian paling atas.
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Memeriksa kelengkapan input pada tahap wizard yang sedang aktif.
  function validateCurrentStep() {
    const activeStep = steps.find((section) => Number(section.dataset.wizard) === currentStep);
    if (!activeStep) return false;

    // Memeriksa seluruh input yang memiliki atribut required.
    const requiredFields = $$("[required]", activeStep);
    for (const field of requiredFields) {
      if (!field.checkValidity()) {
        field.reportValidity();
        field.focus();
        return false;
      }
    }

    // Harga bulanan harus lebih besar dari nol.
    if (currentStep === 3) {
      const monthlyPrice = $('[name="hargaBulan"]', form);
      if (monthlyPrice && Number(monthlyPrice.value) <= 0) {
        monthlyPrice.setCustomValidity("Harga per bulan harus lebih besar dari 0.");
        monthlyPrice.reportValidity();
        monthlyPrice.focus();
        return false;
      }
    }

    // Minimal satu kamar harus dimasukkan sebelum lanjut.
    if (currentStep === 5 && rooms.length === 0) {
      showToast("Tambahkan minimal satu kamar sebelum melanjutkan.");
      $("#roomNo")?.focus();
      return false;
    }
    return true;
  }

  // Membuat pratinjau foto dan memeriksa tipe serta ukuran file.
  function previewImage(input) {
    // Mengambil file yang dipilih pengguna.
    const file = input.files?.[0];

    // Mengambil elemen tempat foto akan ditampilkan.
    const tile = input.closest(".upload-tile");
    const preview = tile ? $(".upload-preview", tile) : null;
    if (!file || !preview) return;

    // Memastikan file yang dipilih merupakan gambar.
    if (!file.type.startsWith("image/")) {
      input.value = "";
      preview.removeAttribute("src");
      showToast("File harus berupa gambar.");
      return;
    }

    // Membatasi ukuran foto maksimal 5 MB.
    if (file.size > 5 * 1024 * 1024) {
      input.value = "";
      preview.removeAttribute("src");
      showToast("Ukuran setiap foto maksimal 5 MB.");
      return;
    }

    // URL lama dilepas agar tidak menumpuk di memori browser.
    if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);

    // Membuat URL sementara untuk menampilkan foto yang dipilih.
    const objectUrl = URL.createObjectURL(file);
    preview.src = objectUrl;
    preview.dataset.objectUrl = objectUrl;
    preview.style.display = "block";
    tile.classList.add("has-preview");
  }

  // Mengambil data kamar dari input dan memeriksa kelengkapannya.
  function collectRoomInput() {
    const numberInput = $("#roomNo");
    const priceInput = $("#roomPrice");
    const number = numberInput.value.trim();
    const price = Number(priceInput.value);

    // Memastikan nomor kamar telah diisi.
    if (!number) {
      numberInput.setCustomValidity("Nomor kamar wajib diisi.");
      numberInput.reportValidity();
      numberInput.focus();
      return null;
    }
    numberInput.setCustomValidity("");

    // Memastikan harga kamar berupa angka lebih besar dari nol.
    if (priceInput.value.trim() === "" || !Number.isFinite(price) || price <= 0) {
      priceInput.setCustomValidity("Harga kamar harus berupa angka lebih besar dari 0.");
      priceInput.reportValidity();
      priceInput.focus();
      return null;
    }
    priceInput.setCustomValidity("");

    // Memeriksa agar tidak ada nomor kamar yang sama.
    const duplicate = rooms.some((room) => room.no.toLowerCase() === number.toLowerCase());
    if (duplicate) {
      numberInput.setCustomValidity("Nomor kamar sudah digunakan. Masukkan nomor lain.");
      numberInput.reportValidity();
      numberInput.focus();
      return null;
    }

    // Mengambil foto kamar dan memeriksa format serta ukurannya.
    const photo = $("#roomPhoto")?.files?.[0];
    if (photo && (!photo.type.startsWith("image/") || photo.size > 5 * 1024 * 1024)) {
      showToast("Foto kamar harus berupa gambar dengan ukuran maksimal 5 MB.");
      return null;
    }

    // Mengembalikan data kamar dalam bentuk objek.
    return {
      no: number,
      type: $("#roomType").value,
      price,
      status: $("#roomStatus").value,
      photoName: photo ? photo.name : ""
    };
  }

  // Menampilkan daftar kamar yang telah ditambahkan oleh pemilik.
  function renderRooms() {
    if (!roomDrafts) return;

    // Menampilkan pesan jika belum ada kamar yang dimasukkan.
    if (rooms.length === 0) {
      roomDrafts.innerHTML = '<p class="notice">Belum ada kamar yang ditambahkan.</p>';
      return;
    }

    // Membuat tampilan setiap kamar beserta tombol hapus.
    roomDrafts.innerHTML = rooms.map((room, index) => `
      <div class="history-row">
        <div class="history-row-main">
          <b>Kamar ${escapeHTML(room.no)}</b>
          <small>${escapeHTML(room.type)} · ${formatRupiah(room.price)} · ${escapeHTML(room.status)}</small>
          ${room.photoName ? `<small>Foto: ${escapeHTML(room.photoName)}</small>` : ""}
        </div>
        <button class="btn btn-light" type="button" data-remove-room="${index}"
          aria-label="Hapus kamar ${escapeHTML(room.no)}">Hapus</button>
      </div>
    `).join("");
  }

  // Menyusun ringkasan informasi kos sebelum pengajuan dikirim.
  function renderSummary() {
    const summary = $("#wizardSummary");
    if (!summary) return;

    // Mengambil seluruh data yang telah diisi pada form.
    const data = new FormData(form);

    // Mengambil seluruh fasilitas yang dipilih pengguna.
    const facilities = data.getAll("fasilitas");

    // Menyusun data kos ke dalam bentuk pasangan label dan nilai.
    const rows = [
      ["Nama Kos", data.get("nama")],
      ["Tipe Kos", data.get("tipe")],
      ["Deskripsi", data.get("deskripsi")],
      ["Harga Bulanan", formatRupiah(data.get("hargaBulan"))],
      ["Alamat", data.get("alamat")],
      ["Kota/Kabupaten", data.get("kota")],
      ["Kecamatan", data.get("kecamatan")],
      ["Jumlah Kamar", `${rooms.length} kamar`],
      ["Fasilitas", facilities.length ? facilities.join(", ") : "Belum dipilih"]
    ];

    // Menampilkan seluruh data dalam elemen ringkasan.
    summary.innerHTML = rows.map(([label, value]) => `
      <div class="summary-row">
        <b>${escapeHTML(label)}</b><span>${escapeHTML(value || "-")}</span>
      </div>
    `).join("");
  }

  // Menentukan nama pemilik berdasarkan data akun yang tersimpan.
  function getOwnerName() {
    // Mengambil nama pemilik dari penyimpanan khusus.
    const storedName = KosMateNoLocalStorage.getItem("kosmateOwnerName");
    if (storedName?.trim()) return storedName.trim();

    // Menentukan kemungkinan lokasi penyimpanan informasi akun.
    const possibleKeys = ["kosmateCurrentUser", "kosmateUser", "currentUser", "loggedInUser", "userProfile"];
    for (const key of possibleKeys) {
      try {
        const user = JSON.parse(KosMateNoLocalStorage.getItem(key) || "null");

        // Mengambil nama dari beberapa kemungkinan properti objek akun.
        const name = user?.name || user?.fullName || user?.nama || user?.displayName;
        if (typeof name === "string" && name.trim()) return name.trim();
      } catch (error) {
        console.warn(`Data akun pada ${key} tidak valid.`);
      }
    }

    // Menggunakan nama pada tampilan akun atau nama default.
    return $(".user-chip .user-meta b")?.textContent.trim() || "Pemilik Kos";
  }

  // Menyimpan pengajuan baru setelah seluruh validasi terpenuhi.
  async function submitProperty() {
    // Mengambil checkbox persetujuan pada tahap terakhir.
    const confirmation = $('.wizard-step[data-wizard="6"] input[type="checkbox"]');

    // Memastikan pemilik telah menyetujui pernyataan pengajuan.
    if (confirmation && !confirmation.checked) {
      confirmation.setCustomValidity("Centang pernyataan sebelum mengajukan verifikasi.");
      confirmation.reportValidity();
      confirmation.focus();
      return;
    }
    if (confirmation) confirmation.setCustomValidity("");

    // Mengambil seluruh data dari form.
    const data = new FormData(form);

    // Menyusun seluruh informasi kos menjadi objek pengajuan.
    const submission = {
      id: `KOS-${Date.now()}`,
      name: String(data.get("nama") || "").trim(),
      type: String(data.get("tipe") || ""),
      description: String(data.get("deskripsi") || "").trim(),
      address: String(data.get("alamat") || "").trim(),
      province: String(data.get("provinsi") || "").trim(),
      city: String(data.get("kota") || "").trim(),
      district: String(data.get("kecamatan") || "").trim(),
      postalCode: String(data.get("kodePos") || "").trim(),
      village: String(data.get("kelurahan") || "").trim(),
      landmark: String(data.get("patokan") || "").trim(),
      price: Number(data.get("hargaBulan") || 0),
      weeklyPrice: Number(data.get("hargaMinggu") || 0),
      dailyPrice: Number(data.get("hargaHari") || 0),
      deposit: Number(data.get("deposit") || 0),
      facilities: data.getAll("fasilitas"),
      rooms: rooms.map((room) => ({ ...room })),
      owner: getOwnerName(),
      status: "pending",
      submittedAt: new Date().toISOString()
    };

    // Simpan properti dan seluruh kamar langsung ke MySQL melalui backend PHP.
    const typeMap = { Putra: 'putra', Putri: 'putri', Campur: 'campur', Kontrakan: 'kontrakan' };
    const payload = {
      name: submission.name,
      type: typeMap[submission.type] || String(submission.type).toLowerCase(),
      description: submission.description,
      address: submission.address,
      city: submission.city,
      district: submission.district,
      postal_code: submission.postalCode,
      price_month: submission.price,
      price_week: submission.weeklyPrice || null,
      price_day: submission.dailyPrice || null,
      deposit: submission.deposit || 0,
      facilities: submission.facilities
    };
    if (!window.KosMateAPI) { showToast('Koneksi backend belum siap. Muat ulang halaman.'); return; }
    nextButton.disabled = true;
    try {
      const saved = await window.KosMateAPI.request('property-save', { method: 'POST', body: payload });
      for (const room of rooms) {
        await window.KosMateAPI.request('room-save', { method: 'POST', body: {
          property_id: saved.id,
          room_number: String(room.no),
          room_type: room.type || 'Standar',
          price: Number(room.price || submission.price),
          status: String(room.status || 'tersedia').toLowerCase() === 'terisi' ? 'terisi' : 'tersedia'
        }});
      }
      showToast('Properti dan data kamar berhasil disimpan ke MySQL.');
      window.setTimeout(() => { window.location.href = 'kelola-kos-pemilik.html'; }, 700);
    } catch (error) {
      nextButton.disabled = false;
      showToast(error.message || 'Gagal menyimpan data ke database.');
    }
  }

  // EVENT: menangani klik tombol untuk kembali ke tahap sebelumnya.
  previousButton?.addEventListener("click", () => {
    if (currentStep > 1) {
      currentStep -= 1;
      renderStep();
    }
  });

  // EVENT: menangani klik tombol selanjutnya.
  // Validasi dilakukan sebelum pengguna berpindah tahap.
  nextButton?.addEventListener("click", () => {
    if (currentStep >= steps.length || !validateCurrentStep()) return;
    currentStep += 1;
    renderStep();
  });

  // EVENT: menangani proses penambahan kamar ke daftar sementara.
  saveRoomButton?.addEventListener("click", () => {
    const room = collectRoomInput();
    if (!room) return;

    // Menambahkan kamar ke dalam array rooms.
    rooms.push(room);

    // Memperbarui tampilan daftar kamar.
    renderRooms();

    // Mengosongkan input setelah kamar berhasil ditambahkan.
    $("#roomNo").value = "";
    $("#roomPrice").value = "";
    $("#roomPhoto").value = "";

    showToast(`Kamar ${room.no} berhasil ditambahkan.`);
  });

  // EVENT: menangani penghapusan kamar menggunakan event delegation.
  roomDrafts?.addEventListener("click", (event) => {
    // Mencari tombol hapus yang diklik pengguna.
    const removeButton = event.target.closest("[data-remove-room]");
    if (!removeButton) return;

    // Mengambil indeks kamar yang akan dihapus.
    const index = Number(removeButton.dataset.removeRoom);
    if (!Number.isInteger(index) || index < 0 || index >= rooms.length) return;

    // Menghapus kamar dari array berdasarkan indeksnya.
    const removed = rooms.splice(index, 1)[0];

    // Memperbarui daftar kamar setelah penghapusan.
    renderRooms();
    showToast(`Kamar ${removed.no} berhasil dihapus.`);
  });

  // EVENT: menghapus pesan validasi lama ketika pengguna mengubah input.
  form.addEventListener("input", (event) => {
    const field = event.target;
    if (field.matches("input, textarea, select")) field.setCustomValidity("");
  });

  // EVENT: menangani perubahan input, terutama unggahan foto dan fasilitas.
  form.addEventListener("change", (event) => {
    const field = event.target;

    // Menampilkan pratinjau ketika pengguna memilih file gambar.
    if (field.matches('input[type="file"]')) {
      if (field.files?.length) previewImage(field);
    }

    // Memperbarui ringkasan ketika pilihan fasilitas berubah.
    if (field.name === "fasilitas") renderSummaryIfVisible();
  });

  // Memperbarui ringkasan jika pengguna mengubah data pada tahap terakhir.
  function renderSummaryIfVisible() {
    if (currentStep === steps.length) renderSummary();
  }

  // EVENT: menangani pengiriman form dan proses pengajuan akhir.
  form.addEventListener("submit", (event) => {
    // Mencegah form melakukan reload halaman secara otomatis.
    event.preventDefault();

    // Memastikan pengguna telah menyelesaikan seluruh tahap wizard.
    if (currentStep !== steps.length) {
      if (validateCurrentStep()) {
        currentStep += 1;
        renderStep();
      }
      return;
    }

    // Menjalankan proses penyimpanan pengajuan kos.
    submitProperty();
  });

  // INISIALISASI: menampilkan daftar kamar dan tahap pertama wizard.
  renderRooms();
  renderStep();
})();