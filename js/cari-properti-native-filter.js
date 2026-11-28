(() => {
  "use strict";

  // Mengambil elemen form filter properti berdasarkan ID filterForm.
  const form = document.getElementById("filterForm");

  // Mengambil elemen yang digunakan untuk menampilkan daftar properti.
  const grid = document.getElementById("propGrid");

  // Menghentikan program jika form atau elemen daftar properti tidak ditemukan.
  if (!form || !grid) return;

  // Mengambil seluruh elemen properti yang memiliki class prop.
  const cards = Array.from(grid.querySelectorAll(".prop"));

  // Mengambil elemen yang menjadi tempat untuk menampilkan pilihan filter.
  const holder = form.querySelector(".filter-grid");

  // Menghentikan program jika tempat filter tidak ditemukan atau tidak ada properti.
  if (!holder || !cards.length) return;

  // Menyimpan daftar pilihan filter berdasarkan kategori properti.
  const options = {
    // Daftar pilihan lokasi properti.
    lokasi: [
      ["all","Semua lokasi"],["ternate-tengah","Ternate Tengah"],["ternate-utara","Ternate Utara"],
      ["ternate-selatan","Ternate Selatan"],["ternate-barat","Ternate Barat"],
      ["hiri","Pulau Hiri"],["moti","Pulau Moti"],["batang-dua","Pulau Batang Dua"]
    ],

    // Daftar pilihan tipe properti.
    tipe: [["all","Semua tipe"],["putri","Kos Putri"],["putra","Kos Putra"],["campur","Kos Campuran"],["kontrakan","Kontrakan"]],

    // Daftar pilihan rentang harga properti per bulan.
    harga: [["all","Semua harga"],["0-500","Di bawah Rp500.000"],["500-800","Rp500.000–Rp800.000"],["800-1000","Rp800.001–Rp1.000.000"],["1000-1500","Rp1.000.001–Rp1.500.000"],["1500+","Di atas Rp1.500.000"]],

    // Daftar pilihan fasilitas yang tersedia pada properti.
    fasilitas: [["all","Semua fasilitas"],["wifi","Wi-Fi"],["ac","AC"],["kmdalam","Kamar mandi dalam"],["kmluar","Kamar mandi luar"],["dapur","Dapur bersama"],["parkir","Area parkir"],["cctv","CCTV"],["laundry","Laundry"],["lemari","Lemari pakaian"],["kasur","Kasur"],["meja","Meja belajar"],["kursi","Kursi"],["listrik","Listrik termasuk"],["air","Air"],["kipas","Kipas angin"],["jemuran","Area jemur"],["kulkas","Kulkas"],["dispenser","Dispenser"],["security","Keamanan 24 jam"]]
  };

  // Menentukan label yang ditampilkan untuk setiap kategori filter.
  const labels = {lokasi:"Lokasi",tipe:"Tipe properti",harga:"Harga per bulan",fasilitas:"Fasilitas"};

  // Membuat elemen pilihan filter secara otomatis berdasarkan data options.
  // Object.entries digunakan untuk mengambil pasangan key dan value dari objek.
  // map digunakan untuk membentuk elemen HTML berupa label, select, dan option.
  // join menggabungkan seluruh elemen menjadi satu string HTML.
  holder.innerHTML = Object.entries(options).map(([key,items]) =>
    `<label class="native-filter-item"><span class="filter-label">${labels[key]}</span><select class="native-filter-select" id="filter-${key}" name="${key}">${items.map(([v,t])=>`<option value="${v}">${t}</option>`).join("")}</select></label>`
  ).join("");

  // Mengambil elemen navigasi halaman properti berdasarkan ID.
  let pagination = document.getElementById("propertyPagination");

  // Memeriksa apakah elemen pagination belum tersedia.
  if (!pagination) {

    // Membuat elemen navigasi baru menggunakan tag nav.
    pagination = document.createElement("nav");

    // Memberikan ID dan class pada elemen navigasi.
    pagination.id = "propertyPagination"; pagination.className = "pagination property-pagination";

    // Menempatkan elemen pagination setelah daftar properti.
    grid.insertAdjacentElement("afterend",pagination);
  }

  // Mengambil elemen untuk menampilkan informasi halaman properti.
  let note = document.getElementById("propertyPageNote");

  // Memeriksa apakah elemen informasi halaman belum tersedia.
  if (!note) {

    // Membuat elemen paragraf untuk menampilkan informasi halaman.
    note = document.createElement("p"); note.id = "propertyPageNote"; note.className = "footer-note";

    // Menempatkan elemen informasi halaman setelah pagination.
    pagination.insertAdjacentElement("afterend",note);
  }

  // Menentukan jumlah maksimal properti yang ditampilkan dalam satu halaman.
  const pageSize = 6;

  // Menentukan halaman awal dan menyimpan seluruh kartu properti sebagai hasil awal.
  let page = 1, results = cards.slice();

  // Fungsi untuk mengambil nilai pilihan filter berdasarkan kategori.
  // Jika elemen tidak ditemukan atau belum memiliki nilai, nilai default adalah all.
  const val = key => document.getElementById("filter-"+key)?.value || "all";

  // Fungsi untuk memeriksa apakah harga properti sesuai dengan rentang harga yang dipilih.
  // Nilai harga diperiksa berdasarkan kategori rentang yang dipilih pengguna.
  const priceOk = (n,r) => r==="all" || (r==="0-500"&&n<500000) || (r==="500-800"&&n>=500000&&n<=800000) || (r==="800-1000"&&n>800000&&n<=1000000) || (r==="1000-1500"&&n>1000000&&n<=1500000) || (r==="1500+"&&n>1500000);

  // Fungsi utama untuk memfilter dan menampilkan daftar properti.
  function render() {

    // Mengambil kata kunci pencarian, menghapus spasi di awal dan akhir,
    // kemudian mengubah teks menjadi huruf kecil sesuai aturan bahasa Indonesia.
    const q=(form.querySelector("#q")?.value||"").trim().toLocaleLowerCase("id-ID");

    // Memfilter seluruh kartu properti berdasarkan kata kunci dan pilihan filter.
    results=cards.filter(card=>{

      // Mengambil harga properti dari atribut data-price dan mengubahnya menjadi angka.
      const price=Number(card.dataset.price||0);

      // Mengambil daftar fasilitas dari atribut data-fac,
      // memisahkan berdasarkan tanda koma, menghapus spasi,
      // dan mengubah setiap fasilitas menjadi huruf kecil.
      const fac=(card.dataset.fac||"").split(",").map(x=>x.trim().toLowerCase());

      // Mengembalikan properti yang memenuhi seluruh kriteria pencarian dan filter.
      return (!q||card.textContent.toLocaleLowerCase("id-ID").includes(q)) &&
        (val("lokasi")==="all"||card.dataset.location===val("lokasi")) &&
        (val("tipe")==="all"||card.dataset.type===val("tipe")) &&
        priceOk(price,val("harga")) &&
        (val("fasilitas")==="all"||fac.includes(val("fasilitas")));
    });

    // Menghitung jumlah halaman berdasarkan jumlah hasil filter dan ukuran halaman.
    // Math.max memastikan jumlah halaman minimal adalah satu.
    const pages=Math.max(1,Math.ceil(results.length/pageSize));

    // Memastikan nomor halaman tidak melebihi jumlah halaman yang tersedia.
    page=Math.min(page,pages);

    // Menghitung posisi awal data yang ditampilkan pada halaman saat ini.
    const start=(page-1)*pageSize;

    // Mengatur tampilan setiap kartu properti berdasarkan halaman aktif.
    cards.forEach(card=>{

      // Mengambil posisi kartu properti dalam daftar hasil filter.
      const idx=results.indexOf(card),show=idx>=start&&idx<start+pageSize;

      // Menyembunyikan properti yang tidak termasuk dalam halaman aktif.
      card.hidden=!show; card.style.display=show?"":"none";
    });

    // Mengambil elemen untuk menampilkan jumlah properti yang ditemukan.
    const count=document.getElementById("resultCount");

    // Menampilkan jumlah properti yang sesuai dengan pencarian dan filter.
    if(count) count.textContent=`${results.length} properti ditemukan`;

    // Menampilkan informasi rentang properti yang sedang ditampilkan,
    // jumlah keseluruhan hasil, serta nomor halaman aktif.
    // Jika tidak ada hasil, menampilkan pesan bahwa properti tidak ditemukan.
    note.textContent=results.length?`Menampilkan ${start+1}–${Math.min(start+pageSize,results.length)} dari ${results.length} properti • Halaman ${page} dari ${pages}`:"Tidak ada properti yang sesuai.";

    // Menghapus seluruh tombol pagination sebelum membuat tombol yang baru.
    pagination.innerHTML="";

    // Fungsi untuk membuat tombol navigasi halaman.
    // Parameter label menentukan teks tombol.
    // Parameter target menentukan nomor halaman tujuan.
    // Parameter disabled menentukan apakah tombol dapat digunakan.
    // Parameter active menentukan apakah tombol merupakan halaman aktif.
    const add=(label,target,disabled=false,active=false)=>{

      // Membuat elemen tombol baru.
      const b=document.createElement("button"); b.type="button"; b.textContent=label;b.dataset.page=target;b.disabled=disabled;

      // Memberikan class active jika tombol merupakan halaman yang sedang dibuka.
      if(active)b.className="active";

      // Menambahkan tombol ke dalam elemen pagination.
      pagination.appendChild(b);
    };

    // Membuat tombol untuk berpindah ke halaman sebelumnya.
    // Tombol dinonaktifkan jika pengguna berada di halaman pertama.
    add("‹",page-1,page===1);

    // Membuat tombol untuk setiap nomor halaman yang tersedia.
    // Nomor halaman aktif diberikan class active.
    for(let i=1;i<=pages;i++)add(String(i),i,false,i===page);

    // Membuat tombol untuk berpindah ke halaman berikutnya.
    // Tombol dinonaktifkan jika pengguna berada di halaman terakhir.
    add("›",page+1,page===pages);

    // Menyembunyikan pagination jika jumlah halaman hanya satu.
    pagination.hidden=pages<=1;
  }

  // Menambahkan event change pada elemen filter.
  // Jika pengguna mengubah pilihan filter, halaman dikembalikan ke halaman pertama
  // kemudian fungsi render dijalankan untuk memperbarui hasil properti.
  holder.addEventListener("change",e=>{if(e.target.matches("select")){page=1;render();}});

  // Menambahkan event input pada kolom pencarian.
  // Setiap kali pengguna mengetik, halaman dikembalikan ke halaman pertama
  // dan daftar properti diperbarui sesuai kata kunci pencarian.
  form.querySelector("#q")?.addEventListener("input",()=>{page=1;render();});

  // Menambahkan event klik pada elemen pagination untuk menangani navigasi halaman.
  pagination.addEventListener("click",e=>{

    // Mengambil tombol pagination yang diklik oleh pengguna.
    // Jika tombol tidak ditemukan atau dalam keadaan disabled, proses dihentikan.
    const b=e.target.closest("button[data-page]");if(!b||b.disabled)return;

    // Mengubah halaman aktif berdasarkan nomor halaman pada tombol yang diklik.
    page=Number(b.dataset.page);

    // Memperbarui tampilan daftar properti sesuai halaman yang dipilih.
    render();

    // Mengarahkan tampilan halaman ke bagian daftar properti
    // menggunakan efek scroll yang bergerak secara halus.
    grid.scrollIntoView({behavior:"smooth",block:"start"});
  });

  // Menjalankan fungsi render pertama kali agar daftar properti
  // langsung ditampilkan sesuai pengaturan filter dan pagination awal.
  render();
})();