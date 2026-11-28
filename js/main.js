/* =====================================================================
   KosMate — interaksi halaman
   1. Utilitas
   2. Auth (tampilkan password)
   3. Favorit & tombol simpan
   4. Dropdown filter + penyaringan properti (Cari Properti)
   5. Tab detail kos
   6. Hubungi pemilik (kirim pesan)
   7. Jadwalkan survei (3 langkah)
   8. Pengaturan (switch notifikasi)
   ===================================================================== */

/* ---------- 1. Utilitas ---------- */

// Membuat fungsi untuk memilih satu elemen atau beberapa elemen HTML berdasarkan selector CSS.
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Mengubah angka menjadi format mata uang Rupiah dengan pemisah ribuan.
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");

/* ---------- 2. Auth ---------- */

// Mengatur fitur tampil dan sembunyikan kata sandi pada formulir login.
$$(".toggle-pass").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = btn.parentElement.querySelector("input");

    // Mengubah tipe input antara password dan text.
    const show = input.type === "password";
    input.type = show ? "text" : "password";

    // Mengubah ikon sesuai kondisi kata sandi.
    const icon = btn.querySelector(".ico");
    icon.classList.toggle("i-eye", show);
    icon.classList.toggle("i-eye-off", !show);
  });
});

/* ---------- 3. Favorit ---------- */

// Mengatur tombol untuk menambahkan atau menghapus kos dari daftar favorit.
$$(".fav").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();

    // Mengubah status favorit ketika tombol diklik.
    btn.classList.toggle("on");
    const grid = $("#favGrid");

    // Menghapus kartu kos dari daftar favorit jika tombol dinonaktifkan.
    if (grid && !btn.classList.contains("on")) {
      btn.closest(".prop").remove();

      // Memperbarui jumlah kos yang tersimpan dalam daftar favorit.
      $("#favCount").textContent = grid.children.length + " Kos Favorit";
    }
  });
});

// Mengambil tombol simpan properti berdasarkan class js-save.
const saveBtn = $(".js-save");
if (saveBtn) {
  saveBtn.addEventListener("click", () => {

    // Mengubah status penyimpanan properti.
    const on = saveBtn.classList.toggle("is-on");

    // Memperbarui teks dan warna ikon sesuai status penyimpanan.
    saveBtn.lastChild.textContent = on ? "Tersimpan" : "Simpan";
    saveBtn.firstElementChild.style.color = on ? "var(--coral)" : "";
  });
}

// Menjalankan filter bawaan JavaScript hanya jika halaman tidak menggunakan filter native.
if (document.body?.dataset.nativePropertyFilters !== "true") {

/* ---------- 4. Dropdown filter & penyaringan ---------- */

// Mengambil seluruh elemen dropdown filter pada halaman.
const dds = $$(".dd");

// Membuat fungsi untuk menutup seluruh dropdown kecuali dropdown yang sedang dipilih.
const closeAll = (except) =>
  dds.forEach((d) => {
    if (d !== except) {
      d.classList.remove("open");
      const b = $(".dd-btn", d);

      // Memperbarui atribut aksesibilitas setelah dropdown ditutup.
      if (b) b.setAttribute("aria-expanded", "false");
    }
  });

// Mengatur interaksi buka dan tutup setiap dropdown filter.
dds.forEach((dd) => {
  const btn = $(".dd-btn", dd);
  const panel = $(".dd-panel", dd);
  if (!panel) return;

  btn.addEventListener("click", (e) => {
    e.stopPropagation();

    // Memeriksa kondisi dropdown sebelum mengubah tampilannya.
    const open = !dd.classList.contains("open");
    closeAll(dd);
    dd.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  });

  // Mencegah dropdown tertutup ketika bagian dalam panel diklik.
  panel.addEventListener("click", (e) => e.stopPropagation());
});

// Menutup seluruh dropdown ketika pengguna mengklik area di luar dropdown.
document.addEventListener("click", () => closeAll());

// Menutup dropdown ketika tombol Escape pada keyboard ditekan.
document.addEventListener("keydown", (e) => e.key === "Escape" && closeAll());

// Menyimpan kondisi filter yang dipilih pengguna.
const filterState = { harga: "all", fasilitas: [], lokasi: "all", tipe: "all", q: "" };

// Memeriksa apakah harga properti sesuai dengan rentang harga yang dipilih.
const priceMatch = (p, range) => {
  if (range === "all") return true;
  if (range === "600-800") return p >= 600000 && p <= 800000;
  if (range === "800-1000") return p > 800000 && p <= 1000000;
  if (range === "1000+") return p > 1000000;
  return true;
};

// Menerapkan seluruh kriteria filter pada daftar properti.
function applyFilters() {
  const grid = $("#propGrid");
  if (!grid) return;

  // Mengambil seluruh kartu properti yang tersedia.
  const cards = $$(".prop", grid);
  let shown = 0;

  cards.forEach((c) => {
    // Mengambil harga, fasilitas, dan teks informasi dari setiap kartu kos.
    const price = Number(c.dataset.price);
    const facs = (c.dataset.fac || "").split(",").filter(Boolean);
    const text = c.textContent.toLowerCase();

    // Memeriksa kesesuaian properti berdasarkan seluruh kriteria filter.
    const ok =
      priceMatch(price, filterState.harga) &&
      filterState.fasilitas.every((f) => facs.includes(f)) &&
      (filterState.lokasi === "all" || c.dataset.location === filterState.lokasi) &&
      (filterState.tipe === "all" || c.dataset.type === filterState.tipe) &&
      (!filterState.q || text.includes(filterState.q));

    // Menampilkan properti yang sesuai dan menyembunyikan properti lainnya.
    c.style.display = ok ? "" : "none";
    if (ok) shown++;
  });

  // Menampilkan pesan jika tidak ada properti yang memenuhi kriteria.
  if ($("#noResult")) $("#noResult").style.display = shown ? "none" : "block";

  // Memperbarui informasi jumlah hasil pencarian.
  if ($("#resultCount")) $("#resultCount").textContent = shown
    ? `Menampilkan 1–${shown} dari 24 properti`
    : "Tidak ada properti ditemukan";
}

// Mengatur proses penerapan dan pengaturan ulang setiap kategori filter.
dds.forEach((dd) => {
  const key = dd.dataset.dd;
  if (!key) return;

  // Mengambil elemen untuk menampilkan pilihan filter dan keterangannya.
  const val = $(".val", dd);
  const note = $(".dd-note", dd);
  const inputs = $$("input", dd);

  // Memberikan informasi ketika pengguna mengubah pilihan filter.
  inputs.forEach((i) =>
    i.addEventListener("change", () => (note.textContent = "Pilihan belum diterapkan ke hasil."))
  );

  // Menerapkan pilihan filter setelah tombol Terapkan diklik.
  $(".dd-apply", dd).addEventListener("click", () => {

    // Mengambil pilihan untuk kategori harga, lokasi, dan tipe kos.
    if (key === "harga" || key === "lokasi" || key === "tipe") {
      const sel = $("input:checked", dd);
      filterState[key] = sel ? sel.value : "all";
      val.textContent = !sel || sel.value === "all" ? val.dataset.default : sel.parentElement.textContent.trim();
    } else {

      // Mengambil seluruh fasilitas yang dipilih pengguna.
      const sel = $$("input:checked", dd);
      filterState.fasilitas = sel.map((s) => s.value);
      val.textContent = sel.length ? sel.map((s) => s.parentElement.textContent.trim()).join(", ") : val.dataset.default;
    }

    // Memperbarui keterangan, menerapkan filter, dan menutup dropdown.
    note.textContent = "Pilihan sudah diterapkan ke hasil.";
    applyFilters();
    dd.classList.remove("open");
  });

  // Mengembalikan pilihan filter ke kondisi awal.
  $(".dd-reset", dd).addEventListener("click", () => {
    inputs.forEach((i) => (i.checked = i.type === "radio" && i.value === "all"));
    val.textContent = val.dataset.default;

    // Mengatur ulang nilai filter berdasarkan kategori yang dipilih.
    if (key === "harga" || key === "lokasi" || key === "tipe") filterState[key] = "all";
    else filterState.fasilitas = [];

    // Memperbarui keterangan dan menampilkan kembali hasil sesuai filter awal.
    note.textContent = "Pilihan belum diterapkan ke hasil.";
    applyFilters();
  });
});

// Mengambil kolom pencarian properti berdasarkan ID q.
const qInput = $("#q");
if (qInput) {

  // Menyimpan kata kunci pencarian dan menerapkan filter properti.
  const run = () => {
    filterState.q = qInput.value.trim().toLowerCase();
    applyFilters();
  };

  // Menjalankan pencarian ketika tombol Cari diklik atau teks berubah.
  $("#btnCari").addEventListener("click", run);
  qInput.addEventListener("input", run);
}

}

/* ---------- 5. Tab detail kos ---------- */

// Mengambil seluruh tautan navigasi tab pada halaman detail kos.
const tabLinks = $$(".tabs a");
if (tabLinks.length) {

  // Menghubungkan setiap tab dengan bagian konten berdasarkan atribut href.
  const secs = tabLinks.map((a) => $(a.getAttribute("href")));

  // Memeriksa posisi bagian konten untuk menentukan tab yang sedang aktif.
  const onScroll = () => {
    let idx = 0;
    secs.forEach((s, n) => s && s.getBoundingClientRect().top < 140 && (idx = n));

    // Memperbarui status aktif pada setiap tautan tab.
    tabLinks.forEach((a, n) => a.classList.toggle("active", n === idx));
  };

  // Menjalankan pemeriksaan tab ketika halaman digulir.
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- 6. Hubungi pemilik ---------- */

// Mengambil tombol kirim pesan pada halaman percakapan dengan pemilik kos.
const btnKirim = $("#btnKirim");
if (btnKirim) {
  const card = $("#chatCard");
  const area = $("#composer");

  // Menambahkan teks dari tombol pesan cepat ke kolom penulisan pesan.
  $$(".quick button").forEach((b) =>
    b.addEventListener("click", () => {
      area.value = (area.value.trim() + " " + b.textContent).trim();
      area.focus();
    })
  );

  // Menangani proses pengiriman pesan kepada pemilik kos.
  btnKirim.addEventListener("click", () => {
    const text = area.value.trim();

    // Memastikan pesan tidak kosong sebelum diproses.
    if (!text) return area.focus();

    // Menampilkan isi pesan dan waktu pengiriman pada tampilan percakapan.
    $("#bubbleText").textContent = text;
    const d = new Date();
    $("#bubbleTime").textContent = String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0");

    // Memperbarui tampilan halaman setelah pesan dikirim.
    card.classList.add("sent");
    $("#pageTitle").textContent = "Pesan Terkirim";
    $("#pageSub").textContent = "Pertanyaanmu sudah masuk ke percakapan dengan pemilik.";
    $("#composerLabel").textContent = "Balas pesan";

    // Mengosongkan kolom pesan untuk penulisan pesan berikutnya.
    area.value = "";
    area.placeholder = "Tulis pesan lanjutan...";
  });
}

/* ---------- 7. Jadwalkan survei ---------- */

// Mengambil elemen stepper untuk mengatur tahapan penjadwalan survei.
const stepper = $("#stepper");
if (stepper) {

  // Menyediakan daftar nama bulan dan hari untuk tampilan kalender.
  const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  // Menentukan pilihan jam kunjungan yang tersedia dan tidak tersedia.
  const SLOTS = ["09.00", "10.00", "11.00 — Penuh", "13.00", "14.00", "15.00"];

  // Menyimpan bulan yang ditampilkan, tanggal terpilih, jam, dan tahapan survei.
  const st = { view: new Date(2025, 3, 1), date: new Date(2025, 3, 16), slot: "10.00", step: 1 };

  // Mengubah objek tanggal menjadi format hari, tanggal, bulan, dan tahun.
  const fmtLong = (d) => `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;

  // Menentukan judul dan deskripsi untuk setiap tahapan penjadwalan survei.
  const TITLES = {
    1: ["Jadwalkan Survei", "Lihat langsung kamar dan fasilitas sebelum menentukan pilihan."],
    2: ["Konfirmasi Jadwal Survei", "Periksa kembali informasi kunjunganmu sebelum mengonfirmasi."],
    3: ["Survei Berhasil Dijadwalkan", "Berikut ringkasan jadwal kunjunganmu ke Kos Melati."],
  };

  // Menampilkan indikator progres berdasarkan tahapan survei yang sedang berjalan.
  function renderStepper() {
    const names = ["Pilih jadwal", "Periksa kembali", "Selesai"];
    stepper.innerHTML = names
      .map((n, k) => {
        const num = k + 1;

        // Menentukan apakah tahapan sudah selesai atau sedang aktif.
        const done = st.step > num || st.step === 3;
        const mark = done ? "✓" : num;
        const cls = done ? "done" : num === st.step ? "now" : "todo";

        // Membuat elemen indikator untuk setiap tahapan.
        return `<span class="s ${cls}"><span class="n">${mark}</span>${n}</span>${num < 3 ? '<span class="bar">—</span>' : ""}`;
      })
      .join("");

    // Mengatur tampilan angka pada indikator tahapan yang sudah selesai.
    stepper.querySelectorAll(".s.done .n").forEach((n) => (n.style.cssText = "border:0;font-size:11px"));
  }

  // Menampilkan kalender berdasarkan bulan dan tahun yang sedang dipilih.
  function renderCal() {
    const y = st.view.getFullYear(), m = st.view.getMonth();
    $("#calTitle").textContent = `${BULAN[m]} ${y}`;

    // Menghitung posisi hari pertama dan jumlah hari dalam bulan.
    const first = (new Date(y, m, 1).getDay() + 6) % 7; // Senin = 0
    const days = new Date(y, m + 1, 0).getDate();

    // Menentukan tanggal acuan untuk menonaktifkan tanggal sebelumnya.
    const today = new Date(2025, 3, 12);

    // Membuat baris nama hari pada kalender.
    let html = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => `<span class="dow">${d}</span>`).join("");

    // Menambahkan ruang kosong sebelum tanggal pertama sesuai posisi hari.
    html += '<span></span>'.repeat(first);

    // Membuat tombol untuk setiap tanggal dalam bulan yang ditampilkan.
    for (let d = 1; d <= days; d++) {
      const cur = new Date(y, m, d);

      // Memeriksa apakah tanggal sedang dipilih.
      const sel = st.date && cur.toDateString() === st.date.toDateString();

      // Menonaktifkan tanggal yang sudah melewati tanggal acuan.
      html += `<button type="button" data-d="${d}" class="${sel ? "sel" : ""}" ${cur <= today ? "disabled" : ""}>${d}</button>`;
    }

    // Menampilkan seluruh elemen kalender ke halaman.
    $("#cal").innerHTML = html;

    // Mengatur pemilihan tanggal ketika tombol kalender diklik.
    $$("#cal button").forEach((b) =>
      b.addEventListener("click", () => {
        st.date = new Date(y, m, Number(b.dataset.d));
        renderCal();
        renderSlots();
      })
    );

    // Menampilkan tanggal yang dipilih beserta informasi durasi kunjungan.
    $("#picked").textContent = st.date
      ? `Terpilih: ${fmtLong(st.date)} • Durasi kunjungan ±30 menit`
      : "Pilih tanggal kunjungan.";
  }

  // Menampilkan pilihan jam survei sesuai tanggal yang dipilih.
  function renderSlots() {
    $("#slotSub").textContent = st.date ? `${fmtLong(st.date)} • Zona waktu WIB` : "Pilih tanggal terlebih dahulu.";

    // Membuat tombol pilihan waktu berdasarkan data SLOTS.
    $("#slots").innerHTML = SLOTS.map((s) => {
      const full = s.includes("Penuh");
      const key = s.split(" ")[0];

      // Menentukan status aktif dan menonaktifkan jam yang sudah penuh.
      return `<button type="button" class="slot ${s.length > 6 ? "wide" : ""} ${st.slot === key ? "sel" : ""}" data-s="${key}" ${full ? "disabled" : ""}>${s}</button>`;
    }).join("");

    // Mengatur perubahan jam ketika salah satu pilihan waktu diklik.
    $$("#slots .slot").forEach((b) =>
      b.addEventListener("click", () => {
        st.slot = b.dataset.s;
        renderSlots();
      })
    );
  }

  // Mengisi ringkasan survei berdasarkan data yang sudah dipilih dan dimasukkan pengguna.
  function fillSummary() {
    const end = st.slot.replace(".00", ".30");

    // Membuat fungsi untuk mengisi elemen berdasarkan atribut data-s.
    const set = (k, v) => $$(`[data-s="${k}"]`).forEach((e) => (e.textContent = v));

    // Memasukkan informasi tanggal, waktu, nama, nomor telepon, dan catatan.
    set("date", fmtLong(st.date));
    set("time", `${st.slot}–${end} WIB`);
    set("name", $("#vNama").value);
    set("phone", $("#vTelp").value);
    set("note", $("#vNote").value || "—");
  }

  // Mengatur perpindahan antartahapan penjadwalan survei.
  function go(n) {

    // Memastikan tanggal dan jam sudah dipilih sebelum masuk ke tahap konfirmasi.
    if (n === 2 && !(st.date && st.slot)) return;
    st.step = n;

    // Menampilkan bagian halaman sesuai tahapan yang sedang aktif.
    $$(".step").forEach((s) => s.classList.toggle("show", Number(s.dataset.step) === n));

    // Memperbarui judul, deskripsi, dan navigasi halaman.
    $("#pageTitle").textContent = TITLES[n][0];
    $("#pageSub").textContent = TITLES[n][1];
    $("#crumbLast").textContent = TITLES[n][0].replace("Berhasil Dijadwalkan", "Jadwalkan Survei");

    // Menampilkan ringkasan ketika pengguna memasuki tahap konfirmasi atau selesai.
    if (n > 1) fillSummary();

    // Memperbarui indikator progres dan menggulir halaman ke bagian atas.
    renderStepper();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Berpindah ke bulan sebelumnya ketika tombol kalender diklik.
  $("#calPrev").addEventListener("click", () => { st.view = new Date(st.view.getFullYear(), st.view.getMonth() - 1, 1); renderCal(); });

  // Berpindah ke bulan berikutnya ketika tombol kalender diklik.
  $("#calNext").addEventListener("click", () => { st.view = new Date(st.view.getFullYear(), st.view.getMonth() + 1, 1); renderCal(); });

  // Mengatur perpindahan tahapan berdasarkan atribut data-go.
  $$("[data-go]").forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.go))));

  // Menangani konfirmasi jadwal survei setelah persetujuan pengguna diberikan.
  $("#btnConfirm").addEventListener("click", () => {
    if (!$("#agree").checked) return $("#agree").focus();
    go(3);
  });

  // Menampilkan konfirmasi sebelum membatalkan jadwal dan kembali ke halaman detail kos.
  $("#btnBatal").addEventListener("click", () => {
    if (confirm("Batalkan jadwal survei ini?")) location.href = "detail-kos.html";
  });

  // Menampilkan kalender, pilihan jam, dan indikator progres saat halaman dibuka.
  renderCal();
  renderSlots();
  renderStepper();
}

/* ---------- 8. Switch pengaturan ---------- */

// Mengatur perubahan status switch pengaturan notifikasi ketika diklik.
$$(".switch").forEach((sw) =>
  sw.addEventListener("click", () => sw.setAttribute("aria-checked", String(sw.getAttribute("aria-checked") !== "true")))
);