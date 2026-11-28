(() => {
 // Mengambil elemen HTML pertama yang sesuai dengan selector CSS.
 // Parameter r digunakan untuk menentukan area pencarian elemen, dengan document sebagai nilai default.
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

 // Fungsi untuk menampilkan notifikasi sementara (toast) kepada pengguna.
 // Jika elemen toast belum tersedia, program akan membuatnya secara otomatis.
 // Pesan ditampilkan selama 2600 milidetik sebelum disembunyikan kembali.
 const toast=(msg)=>{let t=$("#toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";document.body.append(t)}t.textContent=msg;t.classList.add("show");clearTimeout(window.__kosToast);window.__kosToast=setTimeout(()=>t.classList.remove("show"),2600)};

 // Profile modal interactions, photo picker, account actions.
 // Mengambil elemen modal profil dan area konten modal.
 const modal=$("#profileModal"), modalContent=$("#profileModalContent");

 // Fungsi untuk membuka modal dengan judul, deskripsi, input, dan tombol tindakan.
 // Jika modal tidak tersedia, program hanya menampilkan notifikasi.
 // Konten modal dibuat secara dinamis menggunakan template literal.
 const modalOpen=(title,desc,fields,action="Simpan Perubahan")=>{
   if(!modal||!modalContent){toast(title+" dibuka");return}
   modalContent.innerHTML=`<h2>${title}</h2><p>${desc}</p><form id="profileActionForm">${fields}<div class="modal-actions"><button class="btn btn-light" type="button" data-close-modal>Batal</button><button class="btn btn-primary">${action}</button></div></form>`;

   // Menampilkan modal dengan menambahkan class open.
   modal.classList.add("open");

   // Menambahkan event klik pada tombol batal untuk menutup modal.
   $("[data-close-modal]",modal).onclick=()=>modal.classList.remove("open");

   // Menambahkan event submit pada form modal.
   // Mencegah reload halaman, menutup modal, dan menampilkan notifikasi simulasi.
   $("#profileActionForm",modal).onsubmit=e=>{e.preventDefault();modal.classList.remove("open");toast(title+" berhasil diperbarui (simulasi).")};
 };

 // Fungsi untuk membuat elemen input HTML berdasarkan label, tipe input, dan placeholder.
 // Nilai tipe default adalah text, sedangkan placeholder dibuat berdasarkan label.
 const f=(label,type="text",placeholder="Masukkan "+label.toLowerCase())=>`<div class="field"><label>${label}</label><input type="${type}" placeholder="${placeholder}" required></div>`;

 // Menambahkan event change pada input foto profil.
 // Ketika pengguna memilih foto, program mengambil file pertama yang dipilih.
 // URL.createObjectURL digunakan untuk membuat URL sementara dari file gambar.
 // Foto kemudian ditampilkan sebagai background elemen avatar.
 $("#profilePhotoInput")?.addEventListener("change",e=>{const file=e.target.files?.[0];if(file){const url=URL.createObjectURL(file);const avatar=$(".avatar-xl");if(avatar){avatar.style.backgroundImage=`url(${url})`;avatar.style.backgroundSize="cover";avatar.textContent=""}toast("Foto profil diperbarui di pratinjau.")}});

 // Menambahkan event klik pada area modal.
 // Jika pengguna mengklik bagian luar konten modal, modal akan ditutup.
 modal?.addEventListener("click",e=>{if(e.target===modal)modal.classList.remove("open")});

 // Search and filter on full history pages.
 // Mengambil elemen pencarian berdasarkan atribut data-live-search.
 const live=$("[data-live-search]");

 // Menambahkan event input agar pencarian berjalan secara langsung.
 // Setiap baris riwayat diperiksa berdasarkan kecocokan teks dengan kata kunci.
 // Baris yang sesuai akan ditampilkan, sedangkan yang tidak sesuai disembunyikan.
 live?.addEventListener("input",()=>{const q=live.value.toLowerCase();$$("[data-search-list] .history-row").forEach(r=>r.style.display=r.textContent.toLowerCase().includes(q)?"":"none")});

 // Notification page filter and read states.
 // Mengambil seluruh tombol filter notifikasi.
 // Ketika tombol diklik, class active dipindahkan ke tombol yang dipilih.
 // Notifikasi kemudian ditampilkan berdasarkan kategori semua, belum dibaca, atau sudah dibaca.
 $$("[data-notif-filter]").forEach(b=>b.addEventListener("click",()=>{ $$("[data-notif-filter]").forEach(x=>x.classList.toggle("active",x===b));const mode=b.dataset.notifFilter;$$("#notificationList [data-read]").forEach(r=>r.style.display=mode==="all"||(mode==="unread"&&r.dataset.read==="false")||(mode==="read"&&r.dataset.read==="true")?"":"none")}));

 // Menambahkan event klik pada tombol untuk menandai notifikasi sudah dibaca.
 // Mengubah atribut data-read menjadi true, menghapus class unread,
 // mengubah teks tombol, menonaktifkan tombol, dan menampilkan notifikasi.
 $$("[data-mark-read]").forEach(b=>b.addEventListener("click",()=>{const row=b.closest("[data-read]");row.dataset.read="true";row.classList.remove("unread");b.textContent="Dibaca";b.disabled=true;toast("Notifikasi ditandai sudah dibaca")}));

 // Detail kos data catalog. All property detail links use the same template and distinct content.
 // Objek catalog menyimpan data detail setiap properti kos.
 // Setiap properti memiliki informasi nama, alamat, harga, tipe,
 // ketersediaan kamar, rating, pemilik, gambar, dan deskripsi.
 const catalog={
  melati:{name:"Kos Melati",address:"Jl. Cendana No. 12, Ternate Tengah",price:"Rp750.000",type:"Kos Putri",available:"3 kamar tersedia",rating:"4.8",owner:"Budi Santoso",image:"kos-melati.jpg",desc:"Kos Melati menyediakan kamar yang bersih dan nyaman. Lokasinya dekat kampus, pusat belanja, dan akses transportasi. Cocok untuk mahasiswa dan pekerja."},
  anggrek:{name:"Kos Anggrek",address:"Jl. Durian No. 5, Ternate",price:"Rp600.000",type:"Kos Campur",available:"5 kamar tersedia",rating:"4.6",owner:"Andi Pratama",image:"kos-anggrek.jpg",desc:"Kos Anggrek menawarkan hunian terjangkau dengan lingkungan yang tenang, akses Wi-Fi, dan area parkir."},
  sari:{name:"Kontrakan Sari",address:"Jl. Mawar No. 8, Ternate",price:"Rp1.500.000",type:"Kontrakan",available:"1 unit tersedia",rating:"4.9",owner:"Siti Aisyah",image:"kontrakan-sari.jpg",desc:"Kontrakan Sari cocok untuk keluarga kecil. Memiliki dua kamar tidur, dapur, dan area parkir."},
  cempaka:{name:"Kos Cempaka",address:"Jl. Cempaka No. 6, Tebet",price:"Rp1.100.000",type:"Kos Putra",available:"4 kamar tersedia",rating:"4.6",owner:"Bapak Budi Santoso",image:"kos-cempaka.jpg",desc:"Kamar modern dengan meja kerja dan jendela lebar. Cocok untuk pekerja yang membutuhkan ruang pribadi dan akses internet."},
  dahlia:{name:"Kos Dahlia",address:"Jl. Diponegoro No. 3, Ternate",price:"Rp800.000",type:"Kos Putri",available:"2 kamar tersedia",rating:"4.7",owner:"Ibu Rina",image:"kos-dahlia.jpg",desc:"Kos Dahlia memiliki kamar yang terang, bersih, dan dekat fasilitas umum."},
  lestari:{name:"Kos Lestari",address:"Jl. Kenari No. 8, Ternate",price:"Rp650.000",type:"Kos Campur",available:"4 kamar tersedia",rating:"4.8",owner:"Pak Joko",image:"kos-lestari.jpg",desc:"Kos Lestari memiliki dapur bersama, area parkir, dan lingkungan yang nyaman."},
  mawar:{name:"Kos Mawar",address:"Jl. Mawar No. 11, Ternate",price:"Rp700.000",type:"Kos Putri",available:"2 kamar tersedia",rating:"4.7",owner:"Ibu Sari",image:"kos-mawar.jpg",desc:"Kos Mawar menawarkan suasana tenang dengan akses yang mudah ke pusat aktivitas."},
  sakura:{name:"Kos Sakura",address:"Jl. Sakura No. 4, Ternate",price:"Rp850.000",type:"Kos Putri",available:"2 kamar tersedia",rating:"4.9",owner:"Ibu Maya",image:"kos-sakura.jpg",desc:"Kos Sakura menyediakan kamar berfasilitas lengkap dengan area bersama yang terawat."},
  seruni:{name:"Kos Seruni",address:"Jl. Flamboyan No. 10, Ternate",price:"Rp900.000",type:"Kos Putri",available:"3 kamar tersedia",rating:"4.9",owner:"Ibu Nita",image:"kos-seruni.jpg",desc:"Kos Seruni menyediakan kamar nyaman dengan AC, Wi-Fi, dan kamar mandi dalam."},
  kenanga:{name:"Kos Kenanga",address:"Jl. Kenanga No. 7, Ternate",price:"Rp720.000",type:"Kos Campur",available:"2 kamar tersedia",rating:"4.7",owner:"Pak Rudi",image:"kos-kenanga.jpg",desc:"Kos Kenanga menjadi pilihan praktis dengan akses ke toko dan transportasi umum."}
,
  flamboyan:{name:"Kos Flamboyan",address:"Jl. Flamboyan No. 12, Ternate Tengah",price:"Rp850.000",type:"Kos Putri",available:"3 kamar tersedia",rating:"4.8",owner:"Ibu Rani",image:"kos-dahlia.jpg",desc:"Kos dengan suasana tenang, kamar bersih, dan akses mudah ke fasilitas umum."},
  bougenville:{name:"Kos Bougenville",address:"Jl. Bougenville No. 4, Ternate Selatan",price:"Rp700.000",type:"Kos Campur",available:"4 kamar tersedia",rating:"4.7",owner:"Pak Arman",image:"kos-lestari.jpg",desc:"Hunian praktis dengan Wi-Fi, area parkir, dan dapur bersama."},
  cendana:{name:"Kos Cendana",address:"Jl. Cendana No. 9, Ternate Utara",price:"Rp780.000",type:"Kos Putra",available:"2 kamar tersedia",rating:"4.6",owner:"Pak Dedi",image:"kos-melati.jpg",desc:"Kamar nyaman untuk mahasiswa dan pekerja dengan lingkungan yang tertata."},
  kemuning:{name:"Kos Kemuning",address:"Jl. Kemuning No. 2, Ternate Tengah",price:"Rp820.000",type:"Kos Putri",available:"3 kamar tersedia",rating:"4.8",owner:"Ibu Lilis",image:"kos-mawar.jpg",desc:"Kos dengan pencahayaan baik dan fasilitas dasar untuk kebutuhan harian."},
  teratai:{name:"Kos Teratai",address:"Jl. Teratai No. 15, Ternate Selatan",price:"Rp680.000",type:"Kos Campur",available:"4 kamar tersedia",rating:"4.7",owner:"Pak Rian",image:"kos-anggrek.jpg",desc:"Hunian terjangkau dengan akses transportasi dan toko di sekitar lokasi."},
  angsa:{name:"Kos Angsa",address:"Jl. Angsa No. 3, Ternate Utara",price:"Rp900.000",type:"Kos Putra",available:"2 kamar tersedia",rating:"4.7",owner:"Pak Fajar",image:"kos-cempaka.jpg",desc:"Kamar dengan ruang belajar dan fasilitas yang mendukung aktivitas penghuni."},
  "mawar-putih":{name:"Kos Mawar Putih",address:"Jl. Mawar Putih No. 7, Ternate Tengah",price:"Rp750.000",type:"Kos Putri",available:"2 kamar tersedia",rating:"4.8",owner:"Ibu Siska",image:"kos-sakura.jpg",desc:"Kos putri dengan lingkungan tenang dan area bersama yang terawat."},
  pala:{name:"Kos Pala",address:"Jl. Pala No. 18, Ternate Selatan",price:"Rp720.000",type:"Kos Campur",available:"3 kamar tersedia",rating:"4.7",owner:"Pak Ilham",image:"kos-seruni.jpg",desc:"Kos dengan fasilitas Wi-Fi dan parkir untuk penghuni."},
  kelapa:{name:"Kos Kelapa",address:"Jl. Kelapa No. 5, Ternate Utara",price:"Rp650.000",type:"Kos Putra",available:"4 kamar tersedia",rating:"4.6",owner:"Pak Yusuf",image:"kos-kenanga.jpg",desc:"Pilihan hunian ekonomis dekat kebutuhan sehari-hari."},
  "cempaka-indah":{name:"Kos Cempaka Indah",address:"Jl. Cempaka Indah No. 1, Ternate Tengah",price:"Rp950.000",type:"Kos Putri",available:"2 kamar tersedia",rating:"4.9",owner:"Ibu Nita",image:"kos-melati.jpg",desc:"Kamar luas dengan fasilitas lengkap dan suasana nyaman."},
  pandan:{name:"Kos Pandan",address:"Jl. Pandan No. 6, Ternate Selatan",price:"Rp730.000",type:"Kos Campur",available:"3 kamar tersedia",rating:"4.7",owner:"Pak Rudi",image:"kos-lestari.jpg",desc:"Kos dengan dapur bersama dan area parkir yang mudah diakses."},
  kenari:{name:"Kos Kenari",address:"Jl. Kenari No. 14, Ternate Utara",price:"Rp690.000",type:"Kos Putra",available:"4 kamar tersedia",rating:"4.6",owner:"Pak Joko",image:"kos-anggrek.jpg",desc:"Hunian sederhana dengan akses cepat ke pusat aktivitas."},
  soka:{name:"Kos Soka",address:"Jl. Soka No. 10, Ternate Tengah",price:"Rp880.000",type:"Kos Putri",available:"3 kamar tersedia",rating:"4.8",owner:"Ibu Maya",image:"kos-sakura.jpg",desc:"Kos putri dengan kamar bersih, AC, dan Wi-Fi."},
  melur:{name:"Kos Melur",address:"Jl. Melur No. 8, Ternate Selatan",price:"Rp760.000",type:"Kos Campur",available:"2 kamar tersedia",rating:"4.7",owner:"Pak Bima",image:"kos-dahlia.jpg",desc:"Hunian dengan fasilitas dasar dan lingkungan yang nyaman."},
  alamanda:{name:"Kos Alamanda",address:"Jl. Alamanda No. 2, Ternate Utara",price:"Rp870.000",type:"Kos Putri",available:"3 kamar tersedia",rating:"4.8",owner:"Ibu Wati",image:"kos-seruni.jpg",desc:"Kos dengan kamar nyaman dan fasilitas bersama yang bersih."},
  rajawali:{name:"Kontrakan Rajawali",address:"Jl. Rajawali No. 9, Ternate Tengah",price:"Rp1.600.000",type:"Kontrakan",available:"1 unit tersedia",rating:"4.7",owner:"Pak Hasan",image:"kontrakan-sari.jpg",desc:"Unit kontrakan untuk keluarga kecil dengan ruang keluarga dan dapur."},
 };

 // Memeriksa apakah halaman yang sedang dibuka memiliki elemen detailName.
 // Jika tersedia, program akan mengisi halaman detail properti berdasarkan parameter URL.
 if($("#detailName")){

   // Mengambil nilai parameter kos dari URL.
   // Jika parameter tidak tersedia, properti default yang digunakan adalah melati.
   // Jika kode properti tidak ditemukan di catalog, data Kos Melati digunakan.
   const key=new URLSearchParams(location.search).get("kos")||"melati",d=catalog[key]||catalog.melati;

   // Mengubah judul halaman sesuai nama properti yang sedang ditampilkan.
   document.title=`Detail ${d.name} | KosMate`;

   // Mengisi elemen HTML dengan informasi properti yang dipilih.
   // Informasi yang ditampilkan meliputi nama, alamat, judul deskripsi,
   // deskripsi, harga, ketersediaan kamar, dan nama pemilik.
   $("#detailName").textContent=d.name;$(".detail-addr").textContent=d.address;$("#detailAboutTitle").textContent="Tentang "+d.name;$("#detailDescription").textContent=d.desc;if($("#detailPrice"))$("#detailPrice").textContent=d.price;if($("#detailAvail"))$("#detailAvail").textContent=d.available;if($("#detailOwner"))$("#detailOwner").textContent=d.owner;

   // Mengatur gambar pada seluruh elemen img di dalam galeri.
   // Sumber gambar diambil dari folder images berdasarkan data katalog.
   // Atribut alt diisi menggunakan nama properti.
   $$(".gallery img").forEach(i=>{i.src="../images/"+d.image;i.alt=d.name});

   // Menampilkan tipe properti pada bagian detail metadata.
   $(".detail-meta").innerHTML=`<span>${d.type}</span>`;

   // Menampilkan rating, jumlah ulasan secara umum, dan lokasi properti.
   $(".detail-rate").innerHTML=`<span class="stars">★</span> ${d.rating} <span>•</span> Ulasan penghuni <span>•</span> Ternate`;

   // Mengubah informasi harga pada bagian samping jika elemennya tersedia.
   if($(".side-price"))$(".side-price").innerHTML=`<b id="detailPrice">${d.price}</b><small>/bulan</small>`;

   // Menampilkan rincian estimasi biaya bulanan properti.
   // Informasi meliputi biaya sewa, air, listrik, dan total estimasi.
   if($(".cost"))$(".cost").innerHTML=`<span>Sewa bulanan: ${d.price}</span><span>Air: Sesuai ketentuan pemilik</span><span>Estimasi listrik: Menyesuaikan pemakaian</span><span class="total">Estimasi per bulan: ${d.price}</span>`;

   // Mengatur tautan menuju halaman kontak pemilik dan jadwal survei.
   // Parameter kos digunakan untuk menentukan properti yang dipilih.
   $("#detailContactLink").href=`hubungi-pemilik.html?kos=${key}`;$("#detailSurveyLink").href=`jadwal-survei.html?kos=${key}`;

   // Mengambil elemen nama pemilik dan memperbarui isinya jika tersedia.
   const owner=$(".owner-name");if(owner)owner.textContent=d.owner;

   // Mengambil elemen breadcrumb untuk memperbarui nama halaman terakhir.
   const crumbs=$(".crumbs");if(crumbs){const last=$(".current",crumbs);if(last)last.textContent=d.name}

   // Menyimpan riwayat properti yang pernah dilihat pengguna ke localStorage.
   // Data berisi kode properti, nama properti, dan tanggal kunjungan.
   // Riwayat dibatasi maksimal 30 data terbaru.
   // try-catch digunakan untuk menangani kesalahan saat membaca atau menyimpan data.
   try{const seen=JSON.parse(KosMateNoLocalStorage.getItem("kosmateViewed")||"[]");seen.unshift({key,name:d.name,date:new Date().toLocaleDateString("id-ID")});KosMateNoLocalStorage.setItem("kosmateViewed",JSON.stringify(seen.slice(0,30)))}catch(e){}

   // Menambahkan event klik pada tombol pembuka galeri.
   // Membuka jendela baru untuk menampilkan gambar properti dalam ukuran besar.
   // Jika jendela berhasil dibuka, gambar ditampilkan menggunakan document.write.
   $("[data-open-gallery]")?.addEventListener("click",()=>{const w=window.open("","_blank","width=900,height=650");if(w){w.document.write(`<title>Galeri ${d.name}</title><img src="../images/${d.image}" style="width:100%;height:100%;object-fit:contain;background:#1e293b">`)}});
 }

 // General clickable helper controls.
 // Menambahkan event klik pada tombol edit properti milik pemilik kos.
 // Ketika diklik, program membuka modal berisi form perubahan nama,
 // alamat, harga sewa, dan deskripsi properti.
 $$("[data-owner-edit]").forEach(b=>b.addEventListener("click",()=>modalOpen("Edit Properti","Ubah informasi properti.",f("Nama Kos")+f("Alamat")+f("Harga sewa")+`<div class="field"><label>Deskripsi</label><textarea></textarea></div>`)));

 // Menambahkan event klik pada tombol untuk melihat properti.
 // Pengguna diarahkan ke halaman detail Kos Melati.
 $$("[data-owner-view]").forEach(b=>b.addEventListener("click",()=>location.href="../user/detail-kos.html?kos=melati"));

 // Menambahkan filter status pada daftar pemesanan.
 // Tombol yang dipilih diberi class active.
 // Baris pemesanan ditampilkan berdasarkan status yang dipilih pengguna.
 $$("[data-booking-filter]").forEach(b=>b.addEventListener("click",()=>{ $$("[data-booking-filter]").forEach(x=>x.classList.toggle("active",x===b));$$("[data-status]").forEach(r=>r.style.display=b.dataset.bookingFilter==="Semua"||r.dataset.status===b.dataset.bookingFilter?"":"none")}));

 // Menambahkan event klik untuk melihat detail pesanan atau penyewa.
 // Informasi yang ditampilkan meliputi nama, properti, kontak, dan status pesanan.
 // Modal menyediakan pilihan status yang dapat dipilih oleh pengguna.
 $$("[data-booking-detail]").forEach(b=>b.addEventListener("click",()=>modalOpen("Detail Pesanan / Penyewa","Informasi penyewa dan permintaan sewa.",`<p><b>Nama:</b> ${b.closest(".history-row").querySelector("b").textContent}</p><p><b>Properti:</b> Kos Melati</p><p><b>Kontak:</b> 08xx xxxx xxxx</p><div class="field"><label>Status pesanan</label><select><option>Menunggu Konfirmasi</option><option>Aktif</option><option>Selesai</option></select></div>`,"Simpan Status")));

 // Menambahkan event klik untuk mengedit informasi kamar.
 // Modal menampilkan input harga per bulan dan pilihan status kamar.
 $$("[data-room-edit]").forEach(b=>b.addEventListener("click",()=>modalOpen("Edit Kamar "+b.dataset.roomEdit,"Perbarui data kamar.",f("Harga per bulan")+`<div class="field"><label>Status kamar</label><select><option>Tersedia</option><option>Terisi</option></select></div>`)));

 // Menambahkan event klik untuk menambahkan kamar baru.
 // Modal menyediakan input nomor kamar, harga, dan tipe kamar.
 $$("[data-add-room]").forEach(b=>b.addEventListener("click",()=>modalOpen("Tambah Kamar","Masukkan informasi kamar baru.",f("Nomor kamar")+f("Harga per bulan")+`<div class="field"><label>Tipe kamar</label><select><option>Standar</option><option>Deluxe</option></select></div>`)));

 // Admin filters, detail, delete, actions, settings.

 // Menambahkan event klik untuk melihat detail properti pada halaman administrator.
 // Informasi diambil dari sel tabel pada baris properti yang dipilih.
 // Modal juga menyediakan pilihan status verifikasi properti.
 $$("[data-property-view]").forEach(b=>b.addEventListener("click",()=>modalOpen("Detail Kos","Informasi lengkap properti yang terdaftar.",`<p><b>Nama:</b> ${b.closest("tr").cells[0].textContent}</p><p><b>Pemilik:</b> ${b.closest("tr").cells[1].textContent}</p><p><b>Jumlah kamar:</b> ${b.closest("tr").cells[2].textContent}</p><p><b>Alamat:</b> ${b.closest("tr").cells[3].textContent}</p><div class="field"><label>Status verifikasi</label><select><option>Aktif</option><option>Menunggu</option><option>Ditolak</option></select></div>`,"Simpan Status")));

 // Menambahkan event klik untuk menghapus properti dari tampilan administrator.
 // Sebelum penghapusan, program meminta konfirmasi kepada pengguna.
 // Jika disetujui, baris tabel properti akan dihapus dan notifikasi ditampilkan.
 $$("[data-property-delete]").forEach(b=>b.addEventListener("click",()=>{if(confirm("Hapus properti ini dari daftar?")){b.closest("tr").remove();toast("Properti dihapus dari tampilan")}}));

 // Menambahkan event klik untuk menjalankan tindakan terhadap akun pengguna.
 // Tindakan ditentukan berdasarkan nilai atribut data-user-action.
 // Pilihan tindakan meliputi menghapus akun, mengaktifkan atau menonaktifkan akun,
 // melihat detail pengguna, dan mengedit informasi pengguna.
 $$("[data-user-action]").forEach(b=>b.addEventListener("click",()=>{const tr=b.closest("tr"),name=tr.cells[0].textContent;const action=b.dataset.userAction;if(action==="delete"){if(confirm(`Hapus akun ${name}?`))tr.remove()}else if(action==="toggle"){const tag=tr.querySelector(".admin-status,.tag");const next=tag.textContent.trim()==="Aktif"?"Nonaktif":"Aktif";tag.textContent=next;tag.classList.toggle("failed",next==="Nonaktif");tag.classList.toggle("pending",false);tr.dataset.userStatus=next}else modalOpen(action==="view"?"Detail Pengguna":"Edit Pengguna",`Informasi akun ${name}.`,f("Nama lengkap")+f("Email","email")+f("Nomor telepon")+`<div class="field"><label>Peran</label><select><option>User</option><option>Pemilik Kos</option></select></div>`)}));

 // Menambahkan event klik untuk melihat detail transaksi.
 // Informasi transaksi diambil dari kolom-kolom pada baris tabel yang dipilih.
 // Data yang ditampilkan meliputi tanggal, pengguna, properti, jumlah, dan status.
 $$("[data-transaction-view]").forEach(b=>b.addEventListener("click",()=>{const tr=b.closest("tr");modalOpen("Detail Transaksi","Informasi pembayaran.",`<p><b>Tanggal:</b> ${tr.cells[0].textContent}</p><p><b>Pengguna:</b> ${tr.cells[1].textContent}</p><p><b>Properti:</b> ${tr.cells[2].textContent}</p><p><b>Jumlah:</b> ${tr.cells[4].textContent}</p><p><b>Status:</b> ${tr.cells[5].textContent}</p>`,"Tutup")}));

 // Menambahkan event klik pada menu tindakan transaksi.
 // Modal menampilkan informasi pengguna, properti, dan pilihan tindakan transaksi.
 // Pilihan tindakan meliputi melihat bukti pembayaran, memeriksa pembayaran,
 // serta mengunduh bukti transaksi.
 $$("[data-transaction-menu]").forEach(b=>b.addEventListener("click",()=>{const tr=b.closest("tr");modalOpen("Aksi Transaksi","Pilih tindakan untuk transaksi ini.",`<p>${tr.cells[1].textContent} · ${tr.cells[2].textContent}</p><div class="field"><label>Tindakan</label><select><option>Lihat bukti pembayaran</option><option>Tandai sudah diperiksa</option><option>Unduh bukti transaksi</option></select></div>`,"Lanjutkan")}));

 // Menambahkan event klik pada tab pengaturan administrator.
 // Tab yang dipilih akan mendapatkan class active.
 // Konten panel diperbarui berdasarkan kategori pengaturan yang dipilih.
 // Kategori pengaturan meliputi profil, sistem, notifikasi, dan keamanan.
 $$("[data-setting-tab]").forEach(b=>b.addEventListener("click",()=>{ $$("[data-setting-tab]").forEach(x=>x.classList.toggle("active",x===b));const panel=$("#settingContent"),k=b.dataset.settingTab;const content={profile:`<h2>Profil Super Admin</h2><div class="form-grid">${f("Nama Lengkap")}${f("Email","email")}${f("Nomor Telepon")}${f("Username")}</div>`,system:`<h2>Pengaturan Sistem</h2><div class="field"><label>Nama Aplikasi</label><input value="KosMate"></div><div class="field"><label>Bahasa</label><select><option>Bahasa Indonesia</option><option>English</option></select></div><label><input type="checkbox" checked> Mode pemeliharaan nonaktif</label>`,notifications:`<h2>Pengaturan Notifikasi</h2>${["Pendaftaran pengguna baru","Properti menunggu verifikasi","Transaksi berhasil","Laporan bulanan"].map(x=>`<p style="padding:10px 0"><label>${x} <input class="switch-control" type="checkbox" checked style="float:right"></label></p>`).join("")}`,security:`<h2>Keamanan</h2>${f("Password saat ini","password")}${f("Password baru","password")}${f("Konfirmasi password","password")}<label><input type="checkbox" checked> Verifikasi dua langkah</label>`};panel.innerHTML=content+`<div style="margin-top:15px"><button class="btn btn-primary" data-save-settings>Simpan Perubahan</button></div>`;panel.querySelector("[data-save-settings]").onclick=()=>toast("Pengaturan berhasil disimpan (simulasi)")}));

 // Menambahkan event klik pada seluruh tombol simpan pengaturan yang tersedia.
 // Ketika tombol diklik, program menampilkan notifikasi bahwa pengaturan berhasil disimpan.
 // Proses penyimpanan pada bagian ini masih berupa simulasi.
 $$("[data-save-settings]").forEach(b=>b.addEventListener("click",()=>toast("Pengaturan berhasil disimpan (simulasi)")));

 // Menambahkan event klik untuk mengekspor laporan dalam format CSV.
 $$("[data-export-report]").forEach(b=>b.addEventListener("click",()=>{

   // Mengambil tabel dari panel administrator yang berisi tombol ekspor.
   // Jika tabel tidak ditemukan di dalam panel, program mencari tabel pertama pada halaman.
   const table=b.closest(".admin-panel")?.querySelector("table")||$("table");

   // Memeriksa apakah tabel tersedia.
   // Jika tidak ditemukan, proses ekspor dihentikan dan notifikasi ditampilkan.
   if(!table){toast("Tabel laporan tidak ditemukan.");return}

   // Mengambil seluruh baris tabel dan mengubah isi setiap sel menjadi format CSV.
   // Tanda kutip di dalam teks digandakan untuk menjaga format CSV.
   // replace digunakan untuk merapikan spasi pada isi sel.
   const rows=$$("tr",table).map(row=>$$("th,td",row).map(cell=>'"'+cell.innerText.replace(/"/g,'""').replace(/\\s+/g," ").trim()+'"').join(","));

   // Membuat objek Blob yang berisi data CSV.
   // Tipe MIME digunakan untuk menunjukkan bahwa file merupakan dokumen CSV.
   const blob=new Blob([rows.join("\\n")],{type:"text/csv;charset=utf-8"});

   // Membuat URL sementara dari file CSV.
   // Elemen link dibuat secara dinamis untuk memulai proses pengunduhan.
   // Nama file yang diunduh adalah laporan-kosmate.csv.
   // Setelah proses klik, URL sementara dilepaskan kembali.
   const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="laporan-kosmate.csv";link.click();URL.revokeObjectURL(url);toast("Laporan CSV berhasil diunduh.");
 }));

 // Previous/next buttons paginate the loaded booking rows instead of showing a placeholder.
 // Mengambil seluruh baris pemesanan yang memiliki atribut data-status.
 const bookingRows=$$("[data-status]");

 // Memeriksa apakah terdapat data pemesanan yang dapat ditampilkan.
 if(bookingRows.length){

   // Menentukan halaman awal dan jumlah baris pemesanan per halaman.
   let bookingPage=0;const pageSize=5;

   // Fungsi untuk menampilkan baris pemesanan sesuai halaman yang aktif.
   // Baris yang berada di luar rentang halaman akan disembunyikan.
   const renderBookingPage=()=>{bookingRows.forEach((row,i)=>row.style.display=i>=bookingPage*pageSize&&i<(bookingPage+1)*pageSize?"":"none")};

   // Menambahkan event klik pada tombol halaman sebelumnya.
   // Math.max memastikan nomor halaman tidak kurang dari nol.
   $$("[data-page-prev]").forEach(b=>b.addEventListener("click",()=>{bookingPage=Math.max(0,bookingPage-1);renderBookingPage()}));

   // Menambahkan event klik pada tombol halaman berikutnya.
   // Math.min memastikan nomor halaman tidak melebihi halaman terakhir.
   $$("[data-page-next]").forEach(b=>b.addEventListener("click",()=>{bookingPage=Math.min(Math.max(0,Math.ceil(bookingRows.length/pageSize)-1),bookingPage+1);renderBookingPage()}));

   // Menjalankan fungsi render pertama kali untuk menampilkan halaman awal pemesanan.
   renderBookingPage();
 }

 // Detail-page share and directions controls.
 // Mengambil seluruh tombol yang berada di dalam bagian detail-actions.
 const detailActionButtons=$$(".detail-actions .btn");

 // Melakukan perulangan untuk memberikan fungsi pada tombol yang tersedia.
 detailActionButtons.forEach((b,i)=>{

   // Jika tombol berada pada indeks satu, tambahkan fungsi untuk menyalin tautan halaman.
   // Clipboard API digunakan untuk menyalin URL halaman ke clipboard.
   // Jika proses gagal, URL ditampilkan melalui notifikasi.
   if(i===1)b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href);toast("Tautan detail kos berhasil disalin.")}catch(e){toast("Tautan detail kos: "+location.href)}});
 });

 // Menambahkan event klik pada elemen more untuk menampilkan informasi lokasi properti.
 // Default action link dicegah agar tidak berpindah ke halaman lain.
 // Modal menampilkan alamat properti dan petunjuk penggunaan aplikasi peta.
 $(".more")?.addEventListener("click",e=>{e.preventDefault();modalOpen("Lokasi Properti","Alamat dan petunjuk lokasi kos.",`<p><b>Alamat:</b> ${$(".detail-addr")?.textContent||"Alamat properti"}</p><p>Gunakan alamat ini pada aplikasi peta. Konfirmasikan titik temu dengan pemilik sebelum berkunjung.</p>`,"Mengerti")});

 // Make the top user identity a clear shortcut to the account profile.
 // Menambahkan fungsi navigasi pada elemen identitas pengguna.
 // Elemen yang bukan bagian dari link akan diberikan role link dan tabindex.
 // Pengguna dapat membuka halaman profil melalui klik atau tombol Enter pada keyboard.
 $$(".user-chip").forEach(chip=>{if(!chip.closest("a")){chip.setAttribute("role","link");chip.tabIndex=0;chip.addEventListener("click",()=>{location.href=location.pathname.includes("pemilik")?"profil-pemilik.html":"profil.html"});chip.addEventListener("keydown",e=>{if(e.key==="Enter")chip.click()})}});

 // Links that previously pointed to # now open useful frontend information panels.
 // Membuat fungsi untuk menampilkan panel informasi menggunakan elemen modal.
 const openInfoPanel=(title,description,content)=>{

   // Mengambil elemen dialog informasi yang sudah tersedia.
   let layer=$("#kosmateActionDialog");

   // Jika dialog belum tersedia, program membuat elemen modal baru.
   if(!layer){
     layer=document.createElement("div");layer.id="kosmateActionDialog";layer.className="profile-modal-backdrop";

     // Membuat struktur HTML modal yang berisi area konten informasi.
     layer.innerHTML='<section class="profile-modal" role="dialog" aria-modal="true" aria-labelledby="kosmateActionTitle"><div id="kosmateActionBody"></div></section>';

     // Menambahkan modal ke dalam halaman.
     document.body.append(layer);
   }

   // Mengambil elemen untuk menampilkan isi dialog.
   const body=$("#kosmateActionBody",layer);

   // Mengisi modal dengan judul, deskripsi, konten, dan tombol tutup.
   body.innerHTML=`<h2 id="kosmateActionTitle">${title}</h2><p class="modal-desc">${description}</p>${content}<div class="modal-actions"><button type="button" class="btn btn-primary" data-dialog-close>Tutup</button></div>`;

   // Menampilkan modal dengan menambahkan class open.
   layer.classList.add("open");

   // Menambahkan event klik pada tombol tutup.
   $("[data-dialog-close]",layer).onclick=()=>layer.classList.remove("open");

   // Menutup modal jika pengguna mengklik bagian luar konten modal.
   layer.onclick=e=>{if(e.target===layer)layer.classList.remove("open")};
 };

 // Mengambil seluruh link yang memiliki href dengan nilai #.
 // Link tertentu dikecualikan karena memiliki fungsi khusus.
 $$('a[href="#"]').forEach(a=>{
   if(a.dataset.noop||a.dataset.profileAction||a.closest(".dd")||a.matches(".dd-btn,.more")||/^\\d+$/.test(a.textContent.trim()))return;

   // Menambahkan event klik pada link yang tidak dikecualikan.
   // Mencegah link menjalankan navigasi default.
   a.addEventListener("click",e=>{
     e.preventDefault();

     // Mengambil teks link sebagai label informasi.
     // Jika teks kosong, program menggunakan aria-label, title, atau teks default.
     // Tanda panah pada label dihapus agar teks lebih rapi.
     const label=(a.textContent.trim()||a.getAttribute("aria-label")||a.title||"Informasi").replace(/→/g,"").trim();

     // Memeriksa apakah link berkaitan dengan privasi atau kebijakan.
     // Jika sesuai, program menampilkan panel kebijakan privasi.
     if(/privasi|kebijakan/i.test(label)){
       openInfoPanel("Kebijakan Privasi KosMate","Informasi pengelolaan data pada prototype.",'<div class="info-copy"><p>KosMate menggunakan informasi akun, pencarian, favorit, dan aktivitas untuk menampilkan layanan dalam prototype ini.</p><p>Data pada versi ini disimpan secara lokal di browser jika fitur menyimpannya. Belum ada pengiriman data ke server.</p><p>Jangan gunakan data pribadi atau kata sandi asli pada versi demonstrasi.</p></div>');

     // Memeriksa apakah link berkaitan dengan ketentuan penggunaan.
     // Jika sesuai, program menampilkan panel informasi ketentuan penggunaan.
     }else if(/ketentuan/i.test(label)){
       openInfoPanel("Ketentuan Penggunaan","Ketentuan penggunaan prototype KosMate.",'<div class="info-copy"><p>Gunakan KosMate untuk mencoba alur pencarian kos, pengelolaan properti, dan administrasi.</p><p>Informasi properti, pengguna, transaksi, dan grafik merupakan data contoh. Pastikan verifikasi langsung kepada pemilik sebelum melakukan transaksi nyata.</p></div>');

     // Jika bukan link privasi atau ketentuan, tampilkan pusat bantuan KosMate.
     }else{
       openInfoPanel("Pusat Bantuan KosMate","Pilih cara bantuan yang ingin digunakan.",'<div class="help-contact-list"><p><b>Email bantuan</b><br>bantuan@kosmate.id</p><p><b>Jam layanan</b><br>Senin–Jumat, 08.00–17.00 WIT</p><p><b>Informasi</b><br>Formulir bantuan ini merupakan simulasi frontend.</p><label class="field"><span>Pesan bantuan</span><textarea id="helpMessage" rows="3" placeholder="Tuliskan pertanyaan atau kendala"></textarea></label><button type="button" class="btn btn-primary" id="sendHelpMessage">Kirim Pesan</button></div>');

       // Menambahkan event klik pada tombol kirim pesan bantuan.
       // Mengambil isi pesan dari textarea dan memeriksa apakah pesan sudah diisi.
       $("#sendHelpMessage")?.addEventListener("click",()=>{const msg=$("#helpMessage")?.value.trim();if(!msg){toast("Tuliskan pesan terlebih dahulu.");return}

         // Mengambil riwayat pesan bantuan dari localStorage.
         // Jika belum tersedia, program menggunakan array kosong.
         const logs=JSON.parse(KosMateNoLocalStorage.getItem("kosmateHelpMessages")||"[]");

         // Menambahkan pesan baru ke urutan paling awal beserta waktu pengiriman.
         logs.unshift({message:msg,date:new Date().toISOString()});

         // Menyimpan kembali seluruh riwayat pesan bantuan ke localStorage.
         KosMateNoLocalStorage.setItem("kosmateHelpMessages",JSON.stringify(logs));

         // Menutup dialog bantuan dan menampilkan notifikasi penyimpanan pesan.
         $("#kosmateActionDialog").classList.remove("open");toast("Pesan bantuan tersimpan di prototype.")});
     }
   });
 });

 // Numbered property pagination controls show the corresponding group of cards.
 // Mengambil seluruh kartu properti dari beberapa jenis grid yang tersedia.
 const propertyCards=$$("#propGrid .prop, .grid-3 .prop, .grid-4 .prop");

 // Mengambil link pagination yang teksnya berupa angka.
 const pageLinks=$$('a[href="#"]').filter(a=>/^\\d+$/.test(a.textContent.trim()));

 // Memeriksa apakah kartu properti dan tombol pagination tersedia.
 if(propertyCards.length&&pageLinks.length){

   // Menentukan jumlah kartu properti yang ditampilkan pada setiap halaman.
   // currentPage digunakan untuk menyimpan nomor halaman yang sedang aktif.
   const perPage=8;let currentPage=1;

   // Fungsi untuk memperbarui tampilan kartu properti berdasarkan halaman aktif.
   const renderProperties=()=>{

     // Menampilkan kartu yang sesuai dengan halaman aktif.
     // Kartu lainnya akan disembunyikan menggunakan atribut hidden.
     propertyCards.forEach((card,index)=>card.hidden=Math.floor(index/perPage)+1!==currentPage);

     // Memberikan class active pada link pagination yang sesuai dengan halaman aktif.
     pageLinks.forEach(link=>link.classList.toggle("active",Number(link.textContent.trim())===currentPage));

     // Mengambil elemen jumlah hasil properti dan memperbarui informasi tampilannya.
     const count=$("#resultCount");if(count)count.textContent=`Menampilkan ${Math.min(perPage,propertyCards.length-(currentPage-1)*perPage)} dari ${propertyCards.length} properti`;

     // Mengarahkan halaman ke bagian paling atas dengan efek scroll halus.
     window.scrollTo({top:0,behavior:"smooth"});
   };

   // Menambahkan event klik pada setiap link nomor halaman.
   // Nomor halaman diperbarui berdasarkan teks link yang dipilih.
   // Fungsi renderProperties dijalankan untuk memperbarui tampilan properti.
   pageLinks.forEach(link=>link.addEventListener("click",e=>{e.preventDefault();currentPage=Number(link.textContent.trim());renderProperties()}));

   // Menampilkan halaman properti pertama kali.
   if(pageLinks.length)renderProperties();
 }

 // Save current search query in local browser history when submitted from search listing.
 // Menambahkan event klik pada tombol pencarian dengan ID btnCari.
 // Jika kolom pencarian berisi kata kunci, data pencarian akan disimpan ke localStorage.
 $("#btnCari")?.addEventListener("click",()=>{const q=$("#q")?.value?.trim();if(q){try{

   // Mengambil riwayat pencarian sebelumnya dari localStorage.
   // Jika belum ada data, program menggunakan array kosong.
   const h=JSON.parse(KosMateNoLocalStorage.getItem("kosmateSearches")||"[]");

   // Menambahkan kata kunci pencarian terbaru beserta tanggal pencarian.
   h.unshift({q,date:new Date().toLocaleDateString("id-ID")});

   // Menyimpan maksimal 30 riwayat pencarian terbaru.
   KosMateNoLocalStorage.setItem("kosmateSearches",JSON.stringify(h.slice(0,30)));

   // Menangani kesalahan apabila proses penyimpanan riwayat pencarian gagal.
 }catch(e){}}});


 // Refined Super Admin settings tabs.
 // Menambahkan event klik pada seluruh tombol tab pengaturan Super Admin.
 document.querySelectorAll("[data-setting-tab]").forEach(btn=>btn.addEventListener("click",()=>{

   // Mengatur class active agar hanya tab yang dipilih yang terlihat aktif.
   document.querySelectorAll("[data-setting-tab]").forEach(x=>x.classList.toggle("active",x===btn));

   // Mengambil panel untuk menampilkan konten pengaturan.
   // Jika panel tidak ditemukan, proses dihentikan.
   const panel=document.querySelector("#settingContent"); if(!panel)return;

   // Mengambil nilai atribut data-setting-tab untuk mengetahui tab yang dipilih.
   const tab=btn.dataset.settingTab;

   // Menyimpan template konten untuk setiap kategori pengaturan Super Admin.
   // Setiap kategori memiliki form dan informasi yang berbeda.
   const fields={

    // Template pengaturan profil administrator.
    // Berisi input nama lengkap, email, nomor telepon, dan username.
    profile:`<div class="admin-panel-head"><div><h2>Profil Administrator</h2><p>Kelola informasi akun Super Admin.</p></div></div><div class="admin-form-grid"><div class="admin-field"><label>Nama Lengkap</label><input value="Super Admin"></div><div class="admin-field"><label>Email</label><input type="email" value="admin@kosmate.id"></div><div class="admin-field"><label>Nomor Telepon</label><input value="0812 0000 0000"></div><div class="admin-field"><label>Username</label><input value="admin"></div></div>`,

    // Template pengaturan sistem aplikasi.
    // Berisi nama aplikasi, bahasa, email bantuan, dan zona waktu.
    system:`<div class="admin-panel-head"><div><h2>Pengaturan Sistem</h2><p>Atur konfigurasi dasar platform.</p></div></div><div class="admin-form-grid"><div class="admin-field"><label>Nama Aplikasi</label><input value="KosMate"></div><div class="admin-field"><label>Bahasa</label><select><option>Bahasa Indonesia</option><option>English</option></select></div><div class="admin-field"><label>Email Bantuan</label><input value="bantuan@kosmate.id"></div><div class="admin-field"><label>Zona Waktu</label><select><option>WIT (Asia/Jayapura)</option><option>WIB</option><option>WITA</option></select></div></div>`,

    // Template pengaturan notifikasi administrator.
    // Menggunakan map untuk membuat pilihan notifikasi secara otomatis.
    // Setiap pilihan dilengkapi checkbox yang secara default dalam keadaan aktif.
    notifications:`<div class="admin-panel-head"><div><h2>Preferensi Notifikasi</h2><p>Pilih pemberitahuan yang diterima administrator.</p></div></div>${["Pendaftaran pengguna baru","Properti menunggu verifikasi","Transaksi berhasil","Laporan bulanan"].map(t=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:13px 0;border-bottom:1px solid #edf1f5;font-size:11px">${t}<input type="checkbox" checked></div>`).join("")}`,

    // Template pengaturan keamanan akun.
    // Berisi input password saat ini, password baru, konfirmasi password,
    // dan pilihan untuk mengaktifkan verifikasi dua langkah.
    security:`<div class="admin-panel-head"><div><h2>Keamanan Akun</h2><p>Perbarui kata sandi dan verifikasi akun.</p></div></div><div class="admin-form-grid"><div class="admin-field"><label>Kata Sandi Saat Ini</label><input type="password" placeholder="Kata sandi saat ini"></div><div class="admin-field"><label>Kata Sandi Baru</label><input type="password" placeholder="Kata sandi baru"></div><div class="admin-field"><label>Konfirmasi Kata Sandi</label><input type="password" placeholder="Ulangi kata sandi baru"></div></div><p style="font-size:11px;margin-top:15px"><label><input type="checkbox" checked> Aktifkan verifikasi dua langkah</label></p>`
   };

   // Menampilkan konten sesuai tab yang dipilih.
   // Tombol simpan ditambahkan pada bagian bawah panel pengaturan.
   panel.innerHTML=fields[tab]+`<div class="admin-form-actions"><button class="admin-btn admin-btn-primary" data-save-settings>Simpan Perubahan</button></div>`;

   // Menambahkan event klik pada tombol simpan di dalam panel.
   // Ketika diklik, program menampilkan notifikasi bahwa pengaturan berhasil disimpan.
   // Proses penyimpanan pada bagian ini masih berupa simulasi.
   panel.querySelector("[data-save-settings]")?.addEventListener("click",()=>toast("Pengaturan berhasil disimpan (simulasi)."));
 }));

// Menutup fungsi utama program menggunakan pemanggilan fungsi langsung.
})();