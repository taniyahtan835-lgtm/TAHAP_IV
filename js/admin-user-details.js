(()=>{
'use strict';

// Memastikan program hanya dijalankan pada halaman kelola pengguna admin.
if(!location.pathname.endsWith('kelola-pengguna-admin.html'))return;

// Membuat fungsi untuk mengamankan teks dari karakter khusus HTML.
// Karakter khusus diubah menjadi HTML entity agar tidak diproses sebagai tag HTML.
const esc=x=>String(x??'-').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Mengambil elemen modal dan bagian konten modal berdasarkan ID.
const modal=document.getElementById('profileModal'),content=document.getElementById('profileModalContent');

// Membuat fungsi untuk membuka modal dan menampilkan detail informasi pengguna.
function open(tr){

// Menghentikan fungsi jika elemen modal atau kontennya tidak ditemukan.
if(!modal||!content)return;

// Mengambil seluruh kolom data dari baris tabel pengguna.
const td=tr.cells;

// Mengambil nama pengguna dari kolom pertama tabel.
// Jika elemen teks pertama tidak ditemukan, nama diambil dari seluruh isi kolom.
const name=td[0].childNodes[0]?.textContent.trim()||td[0].textContent.trim();

// Mengambil ID pengguna berdasarkan class admin-secondary-cell.
// Jika ID tidak ditemukan, nilai default yang digunakan adalah tanda '-'.
const id=tr.querySelector('.admin-secondary-cell')?.textContent.trim()||'-';

// Menyimpan informasi pengguna ke dalam array.
// Data meliputi nama lengkap, ID, email, nomor telepon, peran,
// status akun, dan tanggal bergabung.
const values=[['Nama Lengkap',name],['ID Pengguna',id],['Email',td[1]?.textContent.trim()],['Nomor Telepon',td[2]?.textContent.trim()],['Peran',td[3]?.textContent.trim()],['Status Akun',tr.dataset.userStatus||td[4]?.textContent.trim()],['Tanggal Bergabung',td[5]?.textContent.trim()]];

// Mengisi konten modal dengan informasi detail pengguna.
// Data ditampilkan dalam bentuk baris yang berisi label dan nilai.
// Fungsi esc() digunakan untuk mengamankan teks sebelum ditampilkan.
content.innerHTML='<div class="kos-detail-header"><div><h2>Detail Pengguna</h2><p>Informasi akun (hanya lihat)</p></div><button type="button" class="kos-detail-x" data-user-close aria-label="Tutup">×</button></div><div class="kos-detail-body">'+values.map(([k,v])=>'<div class="kos-detail-row"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>').join('')+'</div><div class="modal-actions"><button class="btn btn-primary" type="button" data-user-close>Tutup</button></div>';

// Menambahkan event click pada seluruh tombol penutup modal.
// Ketika tombol diklik, class open akan dihapus sehingga modal tertutup.
content.querySelectorAll('[data-user-close]').forEach(b=>b.addEventListener('click',()=>modal.classList.remove('open')));

// Menampilkan modal dengan menambahkan class open.
modal.classList.add('open');
}

// Menambahkan event click pada dokumen untuk menangani tombol lihat dan edit pengguna.
document.addEventListener('click',e=>{

// Mencari tombol yang memiliki atribut data-user-action dengan nilai view atau edit.
const btn=e.target.closest('[data-user-action="view"],[data-user-action="edit"]');

// Menghentikan proses jika tombol yang sesuai tidak ditemukan.
if(!btn)return;

// Mencegah tindakan default dan menghentikan pemrosesan event oleh listener lain.
e.preventDefault();e.stopImmediatePropagation();

// Mengambil baris tabel tempat tombol berada.
const tr=btn.closest('tr');

// Jika baris tabel ditemukan, memanggil fungsi open() untuk menampilkan detail pengguna.
if(tr)open(tr)},true);

// Menghapus seluruh tombol edit dari halaman admin.
// Pengelolaan informasi akun pribadi tetap menjadi tanggung jawab pemilik akun,
// sehingga administrator hanya dapat melihat detail pengguna.
document.querySelectorAll('[data-user-action="edit"]').forEach(b=>b.remove());

})();