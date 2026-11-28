(() => {
 // Membuat fungsi singkat untuk mengambil satu elemen HTML berdasarkan selector.
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

 // Membuat fungsi untuk menampilkan pesan notifikasi kepada pengguna.
 const toast=(m)=>{const t=$("#toast");if(t){t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}};

 // Membuat fungsi untuk menerapkan filter pada tabel pengguna atau properti admin.
 const applyAdminFilters=()=>{

   // Mengambil tabel pengguna atau tabel properti admin.
   const table=$("#adminUserTable")||$("#adminPropertyTable"); if(!table)return;

   // Mengambil kata kunci pencarian dan mengubahnya menjadi huruf kecil.
   const q=$("[data-admin-search]")?.value.trim().toLowerCase()||"";

   // Mengambil nilai filter berdasarkan peran dan status pengguna.
   const role=$("#userRoleFilter")?.value||"", userStatus=$("#userStatusFilter")?.value||"";

   // Mengambil nilai filter berdasarkan status properti dan pemilik properti.
   const propertyStatus=$("#propertyStatus")?.value||"", owner=$("#propertyOwnerFilter")?.value||"";

   // Menyimpan jumlah baris data yang ditampilkan setelah proses filter.
   let visible=0;

   // Melakukan pemeriksaan terhadap setiap baris data pada bagian tbody tabel.
   $$("tbody tr",table).forEach(row=>{

     // Memeriksa apakah isi baris sesuai dengan kata kunci pencarian.
     const matchText=row.textContent.toLowerCase().includes(q);

     // Memeriksa apakah peran pengguna sesuai dengan filter yang dipilih.
     const matchRole=!role||row.dataset.role===role;

     // Memeriksa apakah status pengguna sesuai dengan filter yang dipilih.
     const matchUserStatus=!userStatus||row.dataset.userStatus===userStatus;

     // Memeriksa apakah status properti sesuai dengan filter yang dipilih.
     const matchPropertyStatus=!propertyStatus||row.dataset.status===propertyStatus;

     // Memeriksa apakah pemilik properti sesuai dengan filter yang dipilih.
     const matchOwner=!owner||row.dataset.owner===owner;

     // Menentukan apakah baris data memenuhi seluruh kriteria filter.
     const show=matchText&&matchRole&&matchUserStatus&&matchPropertyStatus&&matchOwner;

     // Menyembunyikan baris yang tidak sesuai dan menghitung jumlah baris yang ditampilkan.
     row.hidden=!show;if(show)visible++;
   });

   // Mengambil elemen informasi jumlah data pada bagian pagination tabel.
   const count=table.closest(".admin-panel")?.querySelector(".admin-pagination>span");

   // Memperbarui informasi jumlah data yang sesuai dengan filter.
   if(count)count.textContent=`Menampilkan ${visible} data sesuai filter`;

   // Menampilkan notifikasi bahwa filter berhasil diterapkan.
   toast("Filter berhasil diterapkan.");
 };

 // Menambahkan event click pada seluruh tombol filter admin.
 // Ketika tombol diklik, fungsi applyAdminFilters akan dijalankan.
 $$("[data-admin-filter]").forEach(b=>b.addEventListener("click",applyAdminFilters));

 // Menambahkan event change pada setiap pilihan filter.
 // Filter akan diterapkan ketika pengguna mengubah pilihan.
 ["#userRoleFilter","#userStatusFilter","#propertyStatus","#propertyOwnerFilter"].forEach(sel=>$(sel)?.addEventListener("change",applyAdminFilters));

 // Menambahkan event keydown pada kolom pencarian admin.
 // Jika tombol Enter ditekan, pencarian akan dijalankan tanpa memuat ulang halaman.
 $("[data-admin-search]")?.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();applyAdminFilters()}});

 // Mengatur fungsi pagination untuk baris tabel yang sedang dimuat.
 $$(".admin-pagination-controls").forEach(pager=>{

   // Mengambil seluruh tombol pagination dan tabel yang berada dalam panel admin.
   const buttons=$$("button",pager), table=pager.closest(".admin-panel")?.querySelector("table");

   // Menghentikan proses jika tabel tidak ditemukan.
   if(!table)return;

   // Menambahkan event click pada setiap tombol pagination.
   buttons.forEach((b,i)=>b.addEventListener("click",()=>{

     // Mengubah teks tombol menjadi angka untuk mengetahui nomor halaman.
     const numeric=Number(b.textContent.trim());

     // Memeriksa apakah tombol berisi nomor halaman yang valid.
     if(Number.isFinite(numeric)&&numeric>0){

       // Memberikan class active pada tombol yang dipilih dan menghapusnya dari tombol lainnya.
       buttons.forEach(x=>x.classList.toggle("active",x===b));
     }

     // Memeriksa apakah tombol yang diklik merupakan tombol halaman berikutnya atau sebelumnya.
     else if(b.textContent.trim()==="›"||b.textContent.trim()==="‹"){

       // Mencari posisi tombol yang sedang memiliki class active.
       const active=buttons.findIndex(x=>x.classList.contains("active"));

       // Menentukan nomor halaman berikutnya atau sebelumnya.
       // Nomor halaman dibatasi agar tidak melewati batas tombol pagination.
       const next=Math.max(1,Math.min(buttons.length-2,active+(b.textContent.trim()==="›"?1:-1)));

       // Memperbarui class active berdasarkan halaman yang dipilih.
       buttons.forEach((x,j)=>x.classList.toggle("active",j===next));
     }

     // Menampilkan notifikasi bahwa halaman daftar telah diperbarui.
     toast("Halaman daftar diperbarui.");
   }));
 });
})();