(() => {
'use strict';

// Memastikan program hanya dijalankan pada halaman kelola kos admin.
if(!location.pathname.endsWith('kelola-kos-admin.html'))return;

// Membuat fungsi untuk mengamankan teks dari karakter khusus HTML.
// Karakter khusus akan diubah menjadi HTML entity agar tidak dianggap sebagai tag HTML.
const esc=x=>String(x??'-').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

// Membuat fungsi untuk menampilkan detail informasi properti kos dalam modal.
function detail(item){

 // Mengambil elemen modal dan bagian konten modal berdasarkan ID.
 const backdrop=document.getElementById('profileModal'),content=document.getElementById('profileModalContent');

 // Menghentikan fungsi jika elemen modal atau kontennya tidak ditemukan.
 if(!backdrop||!content)return;

 // Membuat fungsi untuk menyusun setiap baris informasi detail kos.
 // Label dan nilai informasi diamankan menggunakan fungsi esc().
 const row=(label,v)=>`<div class="kos-detail-row"><span>${esc(label)}</span><strong>${esc(v||'-')}</strong></div>`;

 // Mengisi konten modal dengan informasi detail properti kos.
 // Informasi yang ditampilkan meliputi nama, kode, pemilik, kamar, lokasi,
 // alamat, harga sewa, fasilitas, dan status properti.
 content.innerHTML=`<div class="kos-detail-header"><div><h2>Detail Kos</h2><p>Informasi properti (hanya lihat)</p></div><button type="button" class="kos-detail-x" aria-label="Tutup" data-detail-close>×</button></div><div class="kos-detail-body">${row('Nama Kos',item.name)}${row('Kode Kos',item.id)}${row('Pemilik',item.owner)}${row('Jumlah Kamar',item.rooms)}${row('Lokasi',item.city)}${row('Alamat Lengkap',item.address||item.city)}${row('Harga Sewa',item.price)}${row('Fasilitas',item.facilities)}${row('Status',item.status)}</div><div class="modal-actions"><button type="button" class="btn btn-primary" data-detail-close>Tutup Detail</button></div>`;

 // Menampilkan modal dengan menambahkan class open.
 backdrop.classList.add('open');

 // Menambahkan event click pada seluruh tombol penutup modal.
 // Ketika tombol diklik, modal akan ditutup dengan menghapus class open.
 content.querySelectorAll('[data-detail-close]').forEach(b=>b.addEventListener('click',()=>backdrop.classList.remove('open')));
}

// Menambahkan event click pada dokumen untuk menangani tombol detail properti.
document.addEventListener('click',event=>{

 // Mengambil elemen tombol yang memiliki atribut data-property-view
 // atau data-submission-view dari elemen yang diklik.
 const button=event.target.closest('[data-property-view],[data-submission-view]');if(!button)return;

 // Mencegah tindakan default elemen dan menghentikan pemrosesan event
 // oleh listener lain pada elemen yang sama.
 event.preventDefault();event.stopImmediatePropagation();

 // Menyiapkan variabel untuk menampung informasi properti yang akan ditampilkan.
 let data;

 // Memeriksa apakah tombol yang diklik merupakan tombol untuk melihat pengajuan kos.
 if(button.hasAttribute('data-submission-view')){

  // Menyiapkan array untuk menyimpan data pengajuan properti.
  let items=[];

  // Mengambil data pengajuan properti dari localStorage.
  // Jika data gagal dibaca atau diubah menjadi JSON, array tetap kosong.
  try{items=JSON.parse(KosMateNoLocalStorage.getItem('kosmatePropertySubmissions')||'[]')}catch(_){}

  // Mencari data pengajuan berdasarkan ID yang terdapat pada tombol.
  const item=items.find(x=>String(x.id)===button.dataset.submissionView);if(!item)return;

  // Menyusun informasi pengajuan properti ke dalam objek data.
  // Data kamar, harga, fasilitas, dan status disesuaikan
  // dengan format yang akan ditampilkan pada modal.
  data={name:item.name,id:item.id,owner:item.owner,rooms:(item.rooms||[]).length+' kamar',city:item.city,address:item.address,price:'Rp '+Number(item.price||0).toLocaleString('id-ID')+' / bulan',facilities:(item.facilities||[]).join(', '),status:({approved:'Aktif',pending:'Menunggu',rejected:'Ditolak'})[item.status]||item.status};

 }else{

  // Mengambil baris tabel yang menjadi induk dari tombol yang diklik.
  const tr=button.closest('tr');if(!tr)return;

  // Mengambil informasi properti langsung dari kolom-kolom tabel.
  // Informasi tersebut disimpan ke dalam objek data untuk ditampilkan pada modal.
  data={name:tr.cells[0].childNodes[0].textContent.trim(),id:tr.querySelector('.admin-secondary-cell')?.textContent,owner:tr.cells[1].textContent,rooms:tr.cells[2].textContent,city:tr.cells[3].textContent,status:tr.cells[4].textContent.trim(),address:tr.cells[3].textContent};
 }

 // Memanggil fungsi detail() untuk menampilkan informasi properti
 // berdasarkan data yang telah diperoleh dari pengajuan atau tabel.
 detail(data);

 // Parameter true menunjukkan bahwa event listener dijalankan pada fase capturing.
},true);
})();