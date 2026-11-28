(() => {
  "use strict";

  // Mengambil elemen panel filter dan daftar properti.
  const panel = document.getElementById("propertyFilterPanel");
  const grid = document.querySelector(".grid-3");
  if (!panel || !grid) return;

  // Mengambil seluruh kartu properti.
  const cards = [...grid.querySelectorAll(".prop")];

  // Mengambil elemen pilihan filter.
  const fields = {
    location: document.getElementById("propertyLocation"),
    type: document.getElementById("propertyType"),
    price: document.getElementById("propertyPrice"),
    facility: document.getElementById("propertyFacility")
  };

  // Mengambil elemen judul, keterangan hasil, dan pagination.
  const resultTitle = document.querySelector(".result-head h2");
  const resultSubtitle = document.querySelector(".result-head p");
  const pager = document.querySelector(".pagination");

  // Mengatur jumlah properti yang ditampilkan setiap halaman.
  const pageSize = 6;
  let page = 1, filtered = cards.slice();

  // Memeriksa apakah harga properti sesuai rentang yang dipilih.
  const priceMatches = (price, range) => {
    if (range === "0-500") return price < 500000;
    if (range === "500-800") return price >= 500000 && price <= 800000;
    if (range === "800-1000") return price > 800000 && price <= 1000000;
    if (range === "1000-1500") return price > 1000000 && price <= 1500000;
    if (range === "1500+") return price > 1500000;
    return true;
  };

  // Memeriksa kesesuaian lokasi berdasarkan alamat properti.
  const locationMatches = (card, value) => {
    if (value === "all") return true;
    const addr = (card.querySelector(".prop-addr")?.textContent || "").toLowerCase();

    // Daftar kata kunci untuk setiap pilihan lokasi.
    const map = {
      "ternate-tengah": ["ternate tengah"], "ternate-selatan": ["ternate selatan"],
      "ternate-utara": ["ternate utara"], "ternate-barat": ["ternate barat"],
      "hiri": ["pulau hiri", "hiri"], "moti": ["pulau moti", "moti"],
      "batang-dua": ["batang dua"]
    };

    return (map[value] || []).some(part => addr.includes(part));
  };

  // Memeriksa kesesuaian jenis kos atau properti.
  const typeMatches = (card, value) => {
    if (value === "all") return true;
    const type = (card.dataset.type || card.querySelector(".tag")?.textContent || "").toLowerCase();

    if (value === "putri") return type.includes("putri");
    if (value === "putra") return type.includes("putra");
    if (value === "campur") return type.includes("campur") || type.includes("campuran");
    return type.includes("kontrakan");
  };

  // Memfilter properti dan memperbarui tampilan hasil.
  function render() {

    // Menyaring properti berdasarkan seluruh pilihan filter.
    filtered = cards.filter(card => {
      const priceText = card.querySelector(".price")?.textContent || "";
      const price = Number(card.dataset.price || priceText.replace(/[^\d]/g, ""));

      // Mengambil data fasilitas dari kartu properti.
      const rawFacilities = (card.dataset.fac || card.querySelector(".prop-fac")?.textContent || "").toLowerCase();
      const wantedFacility = fields.facility.value;

      // Menentukan kata kunci untuk setiap fasilitas.
      const facilityAliases = {
        "dapur": ["dapur", "dapur bersama"], "parkir motor": ["parkir", "motor"],
        "parkir mobil": ["parkir", "mobil"], "kamar mandi dalam": ["kmdalam", "kamar mandi dalam"],
        "kamar mandi luar": ["kmluar", "kamar mandi luar"], "lemari": ["lemari"],
        "kasur": ["kasur"], "meja": ["meja"], "kursi": ["kursi"],
        "listrik": ["listrik"], "air": ["air"], "jemuran": ["jemuran"],
        "kipas": ["kipas"], "mesin cuci": ["mesin cuci"], "ruang tamu": ["ruang tamu"],
        "security": ["security", "keamanan"], "akses 24 jam": ["akses 24 jam", "24 jam"],
        "kamar mandi": ["kamar mandi", "kmdalam", "kmluar"]
      };

      // Mengambil kata kunci fasilitas yang dipilih.
      const facilityTerms = facilityAliases[wantedFacility] || [wantedFacility];

      // Menggabungkan pemeriksaan lokasi, jenis, harga, dan fasilitas.
      return locationMatches(card, fields.location.value) &&
        typeMatches(card, fields.type.value) &&
        priceMatches(price, fields.price.value) &&
        (wantedFacility === "all" || facilityTerms.some(term => rawFacilities.includes(term)));
    });

    // Menghitung jumlah halaman berdasarkan hasil filter.
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pageCount);

    // Menentukan posisi awal dan akhir properti yang ditampilkan.
    const start = (page - 1) * pageSize;

    // Menampilkan properti sesuai halaman yang aktif.
    cards.forEach(card => {
      const idx = filtered.indexOf(card);
      const visible = idx >= start && idx < start + pageSize;
      card.hidden = !visible;
      card.style.display = visible ? "" : "none";
    });

    // Memperbarui jumlah properti yang ditemukan.
    if (resultTitle) resultTitle.textContent = `${filtered.length} properti ditemukan`;

    // Memperbarui informasi hasil atau pesan jika tidak ditemukan.
    if (resultSubtitle) resultSubtitle.textContent = filtered.length
      ? `Menampilkan ${start + 1}–${Math.min(start + pageSize, filtered.length)} properti`
      : "Tidak ada properti yang sesuai. Coba ubah pilihan filter.";

    // Membuat tombol pagination berdasarkan jumlah halaman.
    if (pager) {
      pager.innerHTML = "";

      // Membuat tombol halaman dan mengatur aksi ketika diklik.
      const add = (label, target, disabled, active) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.disabled = disabled;
        b.className = active ? "active" : "";

        // Berpindah halaman dan menggulir tampilan ke daftar properti.
        b.addEventListener("click", () => {
          page = target;
          render();
          grid.scrollIntoView({behavior:"smooth",block:"start"});
        });

        pager.appendChild(b);
      };

      // Membuat tombol halaman sebelumnya, nomor halaman, dan berikutnya.
      add("‹", page - 1, page === 1, false);
      for (let i = 1; i <= pageCount; i++) add(String(i), i, false, i === page);
      add("›", page + 1, page === pageCount, false);

      // Menyembunyikan pagination jika hanya ada satu halaman.
      pager.hidden = pageCount <= 1;
    }
  }

  // Menjalankan filter ulang ketika pilihan filter berubah.
  Object.values(fields).forEach(select => select.addEventListener("change", () => {
    page = 1;
    render();
  }));

  // Menampilkan data properti saat halaman pertama kali dibuka.
  render();
})();