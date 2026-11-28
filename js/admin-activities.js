(()=>{
  'use strict';

  // Memastikan program hanya dijalankan pada halaman dashboard admin.
  if(!location.pathname.endsWith('dashboard-admin.html'))return;

  // Menentukan daftar halaman tujuan untuk setiap aktivitas admin.
  const targets=[
    'kelola-kos-admin.html',
    'kelola-pengguna-admin.html',
    'transaksi-admin.html',
    'laporan-admin.html'
  ];

  // Mengambil seluruh elemen aktivitas admin pada halaman dashboard.
  document.querySelectorAll('.admin-activity-item').forEach((item,i)=>{

    // Membuat elemen link baru untuk membungkus setiap aktivitas.
    const a=document.createElement('a');

    // Memberikan class CSS pada elemen link.
    a.className='km-activity-link';

    // Menentukan alamat halaman tujuan berdasarkan urutan aktivitas.
    a.href=targets[i];

    // Memberikan atribut aria-label agar link memiliki keterangan yang mudah dikenali.
    a.setAttribute('aria-label',item.innerText.trim().replace(/\s+/g,' '));

    // Memindahkan seluruh isi elemen aktivitas ke dalam elemen link.
    while(item.firstChild)a.append(item.firstChild);

    // Menambahkan elemen link ke dalam elemen aktivitas.
    item.append(a);
  });
})();