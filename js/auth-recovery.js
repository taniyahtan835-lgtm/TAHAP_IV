(() => {
 // Mengambil elemen HTML berdasarkan selector yang diberikan.
 const $=s=>document.querySelector(s);

 // Menyimpan email akun yang sedang melakukan proses pemulihan password.
 let currentEmail="";

 // Fungsi untuk menampilkan tahapan pemulihan password.
 // Elemen dengan ID yang sesuai akan mendapatkan class active.
 const show=(id)=>{["requestStep","resetStep","successStep"].forEach(x=>$("#"+x).classList.toggle("active",x===id))};

 // Fungsi untuk menampilkan pesan pemberitahuan pada elemen HTML.
 const message=(el,text)=>{el.textContent=text;el.classList.add("show")};

 // Menambahkan event submit pada form permintaan pemulihan password.
 $("#recoveryRequest").addEventListener("submit",e=>{

   // Mencegah form melakukan reload halaman ketika dikirim.
   e.preventDefault();

   // Mengambil email pengguna, menghapus spasi, dan mengubahnya menjadi huruf kecil.
   currentEmail=$("#recoveryEmail").value.trim().toLowerCase();

   // Memeriksa apakah email sudah diisi.
   if(!currentEmail){message($("#requestMessage"),"Masukkan email akun terlebih dahulu.");return}

   // Menampilkan email akun yang sedang melakukan pemulihan password.
   $("#recoveryAccount").textContent=currentEmail;

   // Berpindah ke halaman pengaturan password baru.
   show("resetStep");
 });

 // Menambahkan event klik untuk kembali ke halaman permintaan pemulihan password.
 $("#backToRequest").addEventListener("click",e=>{

   // Mencegah elemen link menjalankan fungsi default.
   e.preventDefault();

   // Menampilkan kembali halaman permintaan pemulihan password.
   show("requestStep")
 });

 // Menambahkan event submit pada form pengaturan password baru.
 $("#recoveryReset").addEventListener("submit",e=>{

   // Mencegah form melakukan reload halaman ketika dikirim.
   e.preventDefault();

   // Mengambil nilai password baru dan konfirmasi password dari input.
   const pass=$("#newPassword").value,confirm=$("#confirmPassword").value;

   // Memeriksa apakah password memiliki minimal 6 karakter.
   if(pass.length<6){message($("#resetMessage"),"Password minimal 6 karakter.");return}

   // Memeriksa apakah password dan konfirmasi password sudah sama.
   if(pass!==confirm){message($("#resetMessage"),"Konfirmasi password belum sama.");return}

   // Menyiapkan objek untuk menyimpan data kredensial akun.
   let credentials={};

   // Mengambil data kredensial akun dari localStorage.
   // Jika data tidak tersedia atau terjadi kesalahan saat membaca JSON,
   // maka objek credentials tetap menggunakan objek kosong.
   try{credentials=JSON.parse(KosMateNoLocalStorage.getItem("kosmateCredentials")||"{}")}catch(_){}

   // Memperbarui data password akun berdasarkan email pengguna.
   // updatedAt digunakan untuk menyimpan waktu terakhir password diperbarui.
   credentials[currentEmail]={password:pass,updatedAt:new Date().toISOString()};

   // Menyimpan kembali data kredensial akun ke localStorage dalam format JSON.
   KosMateNoLocalStorage.setItem("kosmateCredentials",JSON.stringify(credentials));

   // Menampilkan halaman pemberitahuan bahwa proses penggantian password selesai.
   show("successStep");
 });
})();