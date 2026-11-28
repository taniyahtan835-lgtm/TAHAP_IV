(() => {
  // Fungsi untuk memilih satu elemen atau beberapa elemen berdasarkan selector CSS.
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

 // Menampilkan pesan sementara kepada pengguna.
 const toast=(m)=>{let t=$("#toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";document.body.append(t)}t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)};

 // Mengelola aksi profil menggunakan event delegation agar tombol tetap berfungsi setelah perubahan DOM.
 const openModal=(title,body)=>{
   let back=$("#profileModal"),content=$("#profileModalContent");

   // Membuat elemen modal jika belum tersedia.
   if(!back){back=document.createElement("div");back.id="profileModal";back.className="profile-modal-backdrop";back.innerHTML='<div class="profile-modal"><div id="profileModalContent"></div></div>';document.body.append(back);content=$("#profileModalContent",back)}

   // Mengisi modal dengan judul, deskripsi, dan formulir.
   content.innerHTML=`<h2>${title}</h2><p class="modal-desc">Perbarui pengaturan akun KosMate.</p><form id="v2ProfileForm">${body}<div class="modal-actions"><button type="button" class="btn btn-light" data-v2-close>Batal</button><button type="submit" class="btn btn-primary">Simpan Perubahan</button></div></form>`;
   back.classList.add("open");

   // Menutup modal ketika tombol Batal diklik.
   $("[data-v2-close]",back).onclick=()=>back.classList.remove("open");

   // Menangani pengiriman formulir dan menampilkan pesan berhasil.
   $("#v2ProfileForm",back).onsubmit=e=>{e.preventDefault();back.classList.remove("open");toast("Perubahan berhasil disimpan pada pratinjau.")};

   // Menutup modal ketika pengguna mengklik area luar modal.
   back.onclick=e=>{if(e.target===back)back.classList.remove("open")};
 };

 // Menangani seluruh aksi pada bagian profil berdasarkan atribut data-profile-action.
 document.addEventListener("click",e=>{
   const action=e.target.closest("[data-profile-action]");
   if(!action)return;
   e.preventDefault();e.stopPropagation();
   const kind=action.dataset.profileAction;

   // Membuka pemilih file untuk mengganti foto profil.
   if(kind==="photo"){const input=$("#profilePhotoInput");if(input){input.click();return}const up=document.createElement("input");up.type="file";up.accept="image/*";up.onchange=()=>{if(up.files[0])toast("Foto profil dipilih.")};up.click();return}

   // Menampilkan formulir untuk mengubah informasi pribadi pengguna.
   if(kind==="personal"){const ownerPage=location.pathname.includes("pemilik");const nm=ownerPage?"Budi Santoso":"Andi Pratama",em=ownerPage?"budi.santoso@email.com":"andipratama@gmail.com",ph=ownerPage?"0812 3456 7890":"+62 812 3456 7890";openModal("Edit Informasi Pribadi",`<div class="field"><label>Nama Lengkap</label><input value="${nm}" required></div><div class="field"><label>Email</label><input type="email" value="${em}" required></div><div class="field"><label>Nomor Telepon</label><input value="${ph}" required></div><div class="field"><label>Jenis Kelamin</label><select><option>Laki-laki</option><option>Perempuan</option></select></div><div class="field"><label>Tanggal Lahir</label><input type="date" value="2003-05-15"></div>`)}

   // Menampilkan formulir untuk mengubah alamat pengguna.
   if(kind==="address")openModal("Edit Alamat",'<div class="field"><label>Alamat Lengkap</label><textarea required>Jl. Melati No. 10, Ternate</textarea></div><div class="field"><label>Kecamatan</label><input value="Ternate"></div><div class="field"><label>Kota</label><input value="Ternate"></div><div class="field"><label>Kode Pos</label><input value="97716"></div>');

   // Menampilkan formulir untuk mengganti kata sandi akun.
   if(kind==="password")openModal("Ubah Kata Sandi",'<div class="field"><label>Kata Sandi Saat Ini</label><input type="password" required></div><div class="field"><label>Kata Sandi Baru</label><input type="password" minlength="6" required></div><div class="field"><label>Konfirmasi Kata Sandi</label><input type="password" minlength="6" required></div>');

   // Menampilkan pengaturan privasi akun dalam bentuk checkbox.
   if(kind==="privacy")openModal("Privasi Akun",'<label class="privacy-option"><input type="checkbox" checked> Tampilkan profil kepada pemilik kos</label><label class="privacy-option"><input type="checkbox" checked> Izinkan notifikasi aktivitas akun</label><label class="privacy-option"><input type="checkbox"> Izinkan rekomendasi berdasarkan riwayat pencarian</label>');
 });

 // Memastikan modal profil dan elemen aksi tampil di atas sidebar serta konten lainnya.

 // Mengatur dropdown notifikasi yang digunakan pada halaman pencari kos dan pemilik kos.
 $$(".notif-wrap").forEach(w=>{
   const bell=$(".bell",w),panel=$(".notif-panel",w);
   if(!bell||!panel)return;

   // Mengisi panel notifikasi dengan judul dan tautan menuju halaman notifikasi.
   panel.innerHTML='<div class="notif-head"><strong>Notifikasi</strong></div><div class="notif-foot"><a href="../user/notifikasi.html">Lihat notifikasi terkait akun</a></div>' 

   // Membuka atau menutup dropdown ketika ikon lonceng diklik.
   bell.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();$$(".notif-wrap.open").forEach(n=>{if(n!==w)n.classList.remove("open")});w.classList.toggle("open")});

   // Menangani aksi pada panel notifikasi, termasuk menandai semua notifikasi sebagai sudah dibaca.
   panel.addEventListener("click",e=>{e.stopPropagation();const read=e.target.closest("[data-read-all]");if(read){$$(".notif-item",panel).forEach(n=>n.classList.remove("unread"));read.textContent="Semua sudah dibaca";toast("Semua notifikasi sudah dibaca")}});
 });

 // Menutup seluruh dropdown notifikasi ketika pengguna mengklik area di luar dropdown.
 document.addEventListener("click",e=>{if(!e.target.closest(".notif-wrap"))$$(".notif-wrap.open").forEach(w=>w.classList.remove("open"))});

 // Mengatur fitur menandai seluruh notifikasi pada halaman notifikasi sebagai sudah dibaca.
 $$("[data-read-all-page]").forEach(b=>b.addEventListener("click",()=>{$$("#notificationList [data-read]").forEach(row=>{row.dataset.read="true";row.classList.remove("unread")});toast("Semua notifikasi ditandai sudah dibaca.")}));

 // Mengelola validasi formulir pengajuan kos dan penyimpanan data kamar.
 const wizard=$("#ownerWizard");
 if(wizard){
   const prev=$("#wizardPrev"),next=$("#wizardNext"),roomNo=$("#roomNo"),roomPrice=$("#roomPrice"),draft=$("#roomDrafts");
   let step=1,rooms=[];

   // Menampilkan tahapan wizard dan memperbarui indikator progres.
   const show=()=>{
     $$(".wizard-step",wizard).forEach(x=>x.classList.toggle("active",Number(x.dataset.wizard)===step));
     $$("#wizardProgress span").forEach((x,i)=>{x.classList.toggle("active",i===step-1);x.classList.toggle("done",i<step-1)});
     prev.disabled=step===1;next.textContent=step===6?"Ajukan Verifikasi":"Selanjutnya";

     // Menampilkan ringkasan pengajuan pada tahap terakhir.
     if(step===6){const data=new FormData(wizard);$("#wizardSummary").innerHTML=`<div class="summary-row"><b>Nama Kos</b><span>${data.get("nama")||"-"}</span></div><div class="summary-row"><b>Tipe Kos</b><span>${data.get("tipe")||"-"}</span></div><div class="summary-row"><b>Alamat</b><span>${data.get("alamat")||"-"}</span></div><div class="summary-row"><b>Jumlah Kamar</b><span>${rooms.length} kamar</span></div><div class="summary-row"><b>Harga Bulanan</b><span>Rp${Number(data.get("hargaBulan")||0).toLocaleString("id-ID")}</span></div>`}
   };

   // Mengatur tombol untuk kembali ke tahapan sebelumnya.
   prev?.addEventListener("click",()=>{if(step>1){step--;show()}});

   // Memvalidasi setiap tahapan dan menangani pengajuan data kos.
   next?.addEventListener("click",()=>{
     if(step<6){

       // Memastikan seluruh kolom wajib pada tahapan aktif telah diisi.
       const required=$$(".wizard-step.active [required]",wizard);
       for(const el of required){if(!el.reportValidity())return}

       // Memastikan minimal satu kamar telah ditambahkan sebelum melanjutkan.
       if(step===5&&rooms.length===0){toast("Tambahkan minimal satu kamar sebelum melanjutkan.");return}
       step++;show();
     }else{

       // Memastikan pengguna menyetujui persyaratan sebelum mengirim pengajuan.
       const confirmBox=$('.wizard-step[data-wizard="6"] input[type="checkbox"]');
       if(confirmBox&&!confirmBox.checked){confirmBox.reportValidity();return}

       // Mengambil seluruh data formulir pengajuan kos.
       const formData=new FormData(wizard);

       // Mengambil nama pemilik dari localStorage atau elemen profil pada halaman.
       const resolveOwnerName = () => {
       const clean = value => typeof value === "string" ? value.trim() : "";
       const fromStorage = clean(KosMateNoLocalStorage.getItem("kosmateOwnerName"));
       if (fromStorage && fromStorage.toLowerCase() !== "pemilik kos") return fromStorage;
       const possibleKeys = ["kosmateCurrentUser","kosmateUser","currentUser","loggedInUser","kosmateAccount","userProfile"];
       for (const key of possibleKeys) {
         try {
           const value = JSON.parse(KosMateNoLocalStorage.getItem(key) || "null");
           const name = clean(value?.name || value?.fullName || value?.nama || value?.displayName || value?.user?.name || value?.user?.fullName);
           if (name) return name;
         } catch (_) {}
       }
       const chipName = document.querySelector(".user-chip .user-meta b, .topbar-right .user-meta b");
       return clean(chipName?.textContent) || "Budi Santoso";
     };

     // Menyusun objek data pengajuan kos beserta informasi pemilik dan status pengajuan.
     const submission={
         id:"KOS-"+Date.now(),
         name:formData.get("nama")||"Kos Baru",
         type:formData.get("tipe")||"",
         description:formData.get("deskripsi")||"",
         address:formData.get("alamat")||"",
         city:formData.get("kota")||"",
         district:formData.get("kecamatan")||"",
         price:Number(formData.get("hargaBulan")||0),
         facilities:formData.getAll("fasilitas"),
         rooms:rooms,
         owner:/^kos (alia|alya|ian)$/i.test(String(formData.get("nama") || "").trim()) ? "Budi Santoso" : resolveOwnerName(),
         status:"pending",
         submittedAt:new Date().toISOString()
       };

       // Mengambil data pengajuan sebelumnya dari localStorage.
       const saved=JSON.parse(KosMateNoLocalStorage.getItem("kosmatePropertySubmissions")||"[]");

       // Menambahkan pengajuan baru ke urutan paling atas.
       saved.unshift(submission);

       // Menyimpan seluruh data pengajuan ke localStorage.
       KosMateNoLocalStorage.setItem("kosmatePropertySubmissions",JSON.stringify(saved));

       // Menampilkan pemberitahuan dan mengarahkan pengguna ke halaman pengelolaan kos.
       toast("Pengajuan kos berhasil dikirim. Notifikasi persetujuan sudah masuk ke Super Admin.");
       setTimeout(()=>location.href="kelola-kos-pemilik.html",500);
     }
   });

   // Menangani penambahan kamar baru ke dalam daftar sementara.
   $("#saveRoom")?.addEventListener("click",()=>{
     const no=roomNo?.value.trim(),price=roomPrice?.value.trim();

     // Memastikan nomor kamar dan harga kamar telah diisi.
     if(!no||!price){toast("Isi nomor kamar dan harga kamar terlebih dahulu.");return}

     // Memeriksa agar nomor kamar tidak terdaftar lebih dari satu kali.
     if(rooms.some(r=>r.no===no)){toast("Nomor kamar sudah terdaftar.");return}

     // Menyimpan informasi kamar ke dalam array rooms.
     rooms.push({no,type:$("#roomType").value,price,status:$("#roomStatus").value});

     // Menampilkan daftar kamar yang telah ditambahkan beserta tombol hapus.
     draft.innerHTML=rooms.map(r=>`<div class="history-row"><div class="history-row-main"><b>Kamar ${r.no}</b><small>${r.type} · Rp${Number(r.price).toLocaleString("id-ID")} · ${r.status}</small></div><button type="button" class="btn btn-light" data-remove-room="${r.no}">Hapus</button></div>`).join("");

     // Mengosongkan kolom nomor dan harga setelah kamar berhasil ditambahkan.
     roomNo.value="";roomPrice.value="";toast("Kamar berhasil disimpan. Kamu bisa menambahkan kamar lain.");
   });

   // Menangani penghapusan kamar dari daftar berdasarkan nomor kamar.
   draft?.addEventListener("click",e=>{const b=e.target.closest("[data-remove-room]");if(b){rooms=rooms.filter(r=>r.no!==b.dataset.removeRoom);b.closest(".history-row").remove()}});

   // Menampilkan tahapan pertama ketika wizard pertama kali dijalankan.
   show();
 }
})();