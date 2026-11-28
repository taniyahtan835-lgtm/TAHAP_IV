/* KosMate: validasi akun, identitas dinamis, simpan profil, dan animasi grafik */
(() => {
  'use strict';

  // Membuat fungsi singkat untuk mengambil satu elemen HTML berdasarkan selector.
  const $ = (s, r=document) => r.querySelector(s);

  // Membuat fungsi untuk mengambil seluruh elemen HTML yang sesuai dengan selector.
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];

  // Membaca data akun dari localStorage dalam format JSON.
  // Jika data tidak tersedia atau terjadi kesalahan saat membaca, mengembalikan objek kosong.
  const read = () => { try { return JSON.parse(KosMateNoLocalStorage.getItem('kosmateCredentials') || '{}'); } catch (_) { return {}; } };

  // Menyimpan data akun ke localStorage dalam bentuk JSON.
  const write = data => KosMateNoLocalStorage.setItem('kosmateCredentials', JSON.stringify(data));

  // Membersihkan nilai dengan mengubahnya menjadi string dan menghapus spasi di awal maupun akhir.
  const clean = v => String(v || '').trim();

  // Memvalidasi format email dengan memastikan domain menggunakan @email.com.
  const validEmail = v => /^[a-zA-Z0-9._%+-]+@email\.com$/i.test(clean(v));

  // Memvalidasi nomor telepon agar hanya berisi angka dengan panjang 10 sampai 15 digit.
  const validPhone = v => /^\d{10,15}$/.test(clean(v));

  // Mengamankan teks dari karakter khusus HTML agar tidak diproses sebagai elemen HTML.
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // Membuat fungsi untuk menampilkan pesan notifikasi kepada pengguna.
  const toast = message => {
    // Mengambil elemen notifikasi berdasarkan ID toast.
    const el = $('#toast');

    // Jika elemen tersedia, menampilkan pesan dan menambahkan class show.
    if (el) { el.textContent=message; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),2600); }

    // Jika elemen toast tidak tersedia, menggunakan alert sebagai alternatif.
    else alert(message);
  };

  // Mengambil informasi akun yang sedang login berdasarkan email pada sessionStorage.
  const current = () => {
    // Mengambil email pengguna yang sedang login.
    const email=sessionStorage.getItem('kosmateCurrentEmail');

    // Membaca seluruh data akun yang tersimpan.
    const accounts=read();

    // Mengembalikan informasi akun jika email ditemukan dalam data akun.
    return email && accounts[email] ? {email, account:accounts[email], accounts} : null;
  };

  // Menyimpan daftar nama bulan dalam bahasa Indonesia.
  const MONTHS_ID = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

  // Mengambil tanggal hari ini dengan format YYYY-MM-DD.
  // Nilai bulan dan tanggal ditambahkan angka nol jika hanya terdiri dari satu digit.
  const todayISO = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };

  // Memvalidasi tanggal lahir dengan memastikan format benar,
  // tidak lebih awal dari 1 Januari 1900, dan tidak melewati tanggal hari ini.
  const validBirth = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v)) && v>='1900-01-01' && v<=todayISO();

  // Mengubah tanggal dengan format YYYY-MM-DD menjadi format tanggal Indonesia.
  // Contohnya: 2006-10-18 menjadi 18 Oktober 2006.
  const fmtDate = v => { const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||''); return m ? `${+m[3]} ${MONTHS_ID[+m[2]-1]} ${m[1]}` : '-'; };

  // Peran halaman: pencari kos (user), pemilik kos (owner), Super Admin (superadmin).
  // Menentukan peran berdasarkan alamat halaman yang sedang dibuka.
  const pageRole = () => /pemilik/.test(location.pathname) ? 'owner' : /admin/.test(location.pathname) ? 'superadmin' : 'user';

  // Memeriksa apakah akun sesuai dengan peran halaman yang sedang dibuka.
  // Khusus halaman Super Admin, akun harus memiliki role superadmin.
  const useAccount = c => !!c && (pageRole()!=='superadmin' || c.account.role==='superadmin');

  // Mengambil tanggal lahir dari data akun yang sedang login.
  // Jika akun tidak digunakan, tanggal lahir diambil berdasarkan peran halaman dari localStorage.
  const getBirth = () => { const c=current(); return useAccount(c) ? clean(c.account.birthDate) : clean(KosMateNoLocalStorage.getItem('kosmateBirth:'+pageRole())); };

  // Menyimpan tanggal lahir ke data akun atau localStorage sesuai dengan kondisi akun.
  const setBirth = v => { const c=current(); if(useAccount(c)){ c.accounts[c.email].birthDate=v; write(c.accounts); } else KosMateNoLocalStorage.setItem('kosmateBirth:'+pageRole(), v); };

  // Mengambil dua huruf awal dari nama pengguna untuk digunakan sebagai inisial avatar.
  // Jika nama tidak tersedia, menggunakan inisial KM.
  const initials = name => clean(name).split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0].toUpperCase()).join('') || 'KM';

  // Sapaan mengikuti nama di profil (akun yang login); jika belum login, mengikuti nama di topbar halaman.
  function applyGreeting() {
    // Mengambil informasi akun yang sedang login.
    const c=current();

    // Menentukan nama yang digunakan untuk sapaan.
    // Nama diambil dari profil akun atau dari informasi pengguna pada topbar.
    const name=(c && c.account.name) || clean($('.user-chip .user-meta b')?.textContent);

    // Memperbarui seluruh elemen yang memiliki atribut data-greeting-name.
    if(name) $$('[data-greeting-name]').forEach(el=>el.textContent=name);
  }

  // Membuat fungsi untuk memperbarui identitas pengguna pada seluruh bagian halaman.
  function applyIdentity() {

    // Memperbarui sapaan berdasarkan nama pengguna.
    applyGreeting();

    // Mengambil informasi akun yang sedang login.
    const c=current(); if(!c) return;

    // Mengambil data akun, nama, email, dan menentukan teks peran pengguna.
    const {account:a,email}=c, name=a.name || 'Pengguna KosMate', role=a.role==='owner'?'Pemilik Kos':a.role==='admin'?'Administrator':'Pencari Kos';

    // Memperbarui nama pengguna pada bagian topbar dan profil.
    $$('.user-chip .user-meta b, .profile-hero h2, .profile-top h2').forEach(el=>el.textContent=name);

    // Memperbarui keterangan peran pengguna pada bagian topbar.
    $$('.user-chip .user-meta span').forEach(el=>el.textContent=role);

    // Memperbarui alamat email pada bagian profil jika elemen sebelumnya menampilkan email.
    $$('.profile-hero p, .profile-top p').forEach(el=>{ if(el.textContent.includes('@')) el.textContent=email; });

    // Mengisi avatar dengan inisial nama jika avatar belum memiliki gambar.
    $$('.avatar, .avatar-xl').forEach(el=>{ if(!el.querySelector('img')) el.textContent=initials(name); });

    // Perbarui teks nama/email/telepon di bagian informasi profil, tanpa menyentuh label.
    // Memperbarui nilai informasi profil berdasarkan jenis label yang ditemukan.
    $$('.info').forEach(box=>{

      // Mengambil elemen label dan nilai informasi di dalam setiap kotak profil.
      const label=$('small',box), value=$('b',box); if(!label||!value)return;

      // Mengubah teks label menjadi huruf kecil agar mudah diperiksa.
      const key=label.textContent.toLowerCase();

      // Memperbarui nama jika label berisi kata nama.
      if(key.includes('nama')) value.textContent=name;

      // Memperbarui email jika label berisi kata email.
      if(key.includes('email')) value.textContent=email;

      // Memperbarui nomor telepon jika label berisi kata telepon atau nomor.
      if(key.includes('telepon')||key.includes('nomor')) value.textContent=a.phone||'-';

      // Memperbarui tanggal lahir menggunakan format tanggal Indonesia.
      if(key.includes('tanggal lahir')) value.textContent=fmtDate(a.birthDate);
    });
  }

  // Membuat fungsi untuk menampilkan dan mengelola modal pengeditan profil.
  function setProfileModal(kind) {

    // Mengambil data akun pengguna yang sedang login.
    const c=current(); if(!c){toast('Silakan login terlebih dahulu.');return;}

    // Mengambil email, informasi akun, dan seluruh data akun.
    const {email,account:a,accounts}=c;

    // Mengambil elemen latar modal dan bagian konten modal.
    const back=$('#profileModal'), content=$('#profileModalContent');

    // Memeriksa ketersediaan elemen modal sebelum melanjutkan proses.
    if(!back||!content){toast('Form profil tidak tersedia pada halaman ini.');return;}

    // Memeriksa apakah jenis modal yang diminta adalah pengeditan informasi pribadi.
    if(kind==='personal'){

      // Menampilkan formulir pengeditan informasi pribadi.
      // Nilai awal formulir diambil dari data akun yang sedang login.
      // Fungsi esc() digunakan untuk mengamankan nilai sebelum dimasukkan ke HTML.
      content.innerHTML=`<h2>Edit Informasi Pribadi</h2><p class="modal-desc">Perubahan akan langsung diterapkan ke seluruh halaman KosMate.</p>
      <form id="kmEditProfile" class="km-profile-form">
        <div class="field"><label>Nama Lengkap</label><input class="input" name="name" value="${esc(a.name)}" required minlength="2"></div>
        <div class="field"><label>Email (@email.com)</label><input class="input" name="email" type="email" value="${esc(email)}" required></div>
        <div class="field"><label>Nomor WhatsApp (angka saja)</label><input class="input" name="phone" type="tel" inputmode="numeric" pattern="[0-9]{10,15}" maxlength="15" value="${esc(a.phone)}" required></div>
        <div class="field"><label>Tanggal Lahir</label><input class="input" name="birthDate" type="date" min="1900-01-01" max="${todayISO()}" value="${esc(a.birthDate)}"></div>
        <div class="modal-actions"><button type="button" class="btn btn-light" data-km-close>Batal</button><button type="submit" class="btn btn-primary">Simpan Perubahan</button></div>
      </form>`;

      // Menampilkan modal pengeditan profil.
      back.classList.add('open');

      // Menambahkan event click pada tombol batal untuk menutup modal.
      $('[data-km-close]',content).onclick=()=>back.classList.remove('open');

      // Menambahkan event submit pada formulir pengeditan profil.
      $('#kmEditProfile',content).onsubmit=e=>{

        // Mencegah formulir melakukan pengiriman standar yang menyebabkan halaman dimuat ulang.
        e.preventDefault();

        // Mengambil seluruh nilai formulir menggunakan FormData.
        // Nilai kemudian dibersihkan dan email diubah menjadi huruf kecil.
        const fd=new FormData(e.currentTarget), name=clean(fd.get('name')), nextEmail=clean(fd.get('email')).toLowerCase(), phone=clean(fd.get('phone')), birth=clean(fd.get('birthDate'));

        // Memvalidasi panjang nama lengkap minimal dua karakter.
        if(name.length<2){toast('Nama lengkap minimal 2 karakter.');return;}

        // Memvalidasi format email agar menggunakan domain @email.com.
        if(!validEmail(nextEmail)){toast('Email wajib menggunakan format nama@email.com (domain @email.com).');return;}

        // Memvalidasi nomor WhatsApp agar hanya berisi 10 sampai 15 digit angka.
        if(!validPhone(phone)){toast('Nomor WhatsApp wajib angka saja, 10–15 digit.');return;}

        // Memvalidasi tanggal lahir jika pengguna mengisi kolom tanggal lahir.
        if(birth && !validBirth(birth)){toast('Tanggal lahir tidak valid atau melewati hari ini.');return;}

        // Memeriksa apakah email baru sudah digunakan oleh akun lain.
        if(nextEmail!==email && accounts[nextEmail]){toast('Email sudah digunakan akun lain.');return;}

        // Memeriksa apakah nomor WhatsApp sudah digunakan oleh akun lain.
        const duplicate=Object.entries(accounts).some(([key,v])=>key!==email && v.phone===phone);

        // Menghentikan proses jika nomor WhatsApp ditemukan pada akun lain.
        if(duplicate){toast('Nomor WhatsApp sudah digunakan akun lain.');return;}

        // Menghapus data akun menggunakan email lama.
        // Memperbarui nama, nomor telepon, dan tanggal lahir.
        // Selanjutnya menyimpan kembali akun menggunakan email terbaru.
        delete accounts[email]; a.name=name; a.phone=phone; a.birthDate=birth; accounts[nextEmail]=a; write(accounts);

        // Memperbarui email pengguna yang sedang login pada sessionStorage.
        sessionStorage.setItem('kosmateCurrentEmail',nextEmail);

        // Menutup modal, memperbarui identitas pengguna, dan menampilkan notifikasi keberhasilan.
        back.classList.remove('open'); applyIdentity(); toast('Profil berhasil disimpan dan diperbarui.');
      };
    }
  }

  // Form submission ditangani di document-capture agar tidak ditimpa handler demo lama.
  // Menangani proses pendaftaran dan login melalui event submit pada dokumen.
  document.addEventListener('submit', e=>{

    // Mengambil elemen formulir yang mengirimkan event submit.
    const form=e.target;

    // Memastikan formulir termasuk formulir pendaftaran atau login yang ditangani program.
    if(!['registerForm','ownerRegister','loginForm','adminLogin'].includes(form.id)) return;

    // Mencegah proses submit standar dan menghentikan listener lain agar tidak menimpa proses ini.
    e.preventDefault(); e.stopImmediatePropagation();

    // Mengambil seluruh data akun yang tersimpan.
    const accounts=read();

    // Memeriksa apakah formulir yang digunakan merupakan formulir pendaftaran.
    if(form.id==='registerForm'||form.id==='ownerRegister'){

      // Menentukan apakah pendaftaran dilakukan sebagai pemilik kos.
      const owner=form.id==='ownerRegister';

      // Mengambil nama lengkap dari kolom formulir sesuai jenis pendaftaran.
      const name=clean($(owner?'#ownerName':'#nama')?.value);

      // Mengambil email dan mengubahnya menjadi huruf kecil.
      const email=clean($(owner?'#ownerEmail':'#reg-email')?.value).toLowerCase();

      // Mengambil nomor WhatsApp dari kolom formulir.
      const phone=clean($(owner?'#ownerPhone':'#telp')?.value);

      // Mengambil password dan konfirmasi password dari formulir.
      const pass=$(owner?'#ownerPass':'#reg-pass')?.value||'';
      const pass2=$(owner?'#ownerPass2':'#reg-pass2')?.value||'';

      // Memvalidasi nama lengkap agar minimal memiliki dua karakter.
      if(name.length<2){alert('Nama lengkap wajib diisi.');return;}

      // Memvalidasi format email pendaftar.
      if(!validEmail(email)){alert('Email wajib menggunakan format nama@email.com (domain @email.com).');return;}

      // Memvalidasi nomor WhatsApp pendaftar.
      if(!validPhone(phone)){alert('Nomor WhatsApp wajib angka saja, 10–15 digit.');return;}

      // Memastikan password memiliki minimal enam karakter.
      if(pass.length<6){alert('Password minimal 6 karakter.');return;}

      // Memastikan password dan konfirmasi password memiliki nilai yang sama.
      if(pass!==pass2){alert('Konfirmasi password belum sama.');return;}

      // Memastikan email belum terdaftar pada akun lain.
      if(accounts[email]){alert('Email sudah terdaftar. Gunakan email lain.');return;}

      // Memastikan nomor WhatsApp belum digunakan oleh akun lain.
      if(Object.values(accounts).some(a=>a.phone===phone)){alert('Nomor WhatsApp sudah terdaftar. Gunakan nomor lain.');return;}

      // Membuat objek data akun baru yang berisi nama, nomor telepon,
      // password, peran pengguna, dan waktu pendaftaran.
      const data={name,phone,password:pass,role:owner?'owner':'user',createdAt:new Date().toISOString()};

      // Memeriksa apakah pendaftar merupakan pemilik kos.
      if(owner){

        // Mengambil nama dan alamat properti yang didaftarkan.
        data.property=clean($('#ownerProperty')?.value);data.address=clean($('#ownerAddress')?.value);

        // Memastikan nama dan alamat properti sudah diisi.
        if(!data.property||!data.address){alert('Nama dan alamat properti wajib diisi.');return;}
      }

      // Menyimpan data akun baru ke objek accounts dan localStorage.
      accounts[email]=data;write(accounts);

      // Menyimpan email dan peran pengguna yang baru mendaftar ke sessionStorage.
      sessionStorage.setItem('kosmateCurrentEmail',email);sessionStorage.setItem('kosmateCurrentRole',data.role);

      // Menampilkan pesan bahwa proses pendaftaran berhasil.
      alert('Pendaftaran berhasil. Selamat datang di KosMate!');

      // Mengarahkan pengguna ke dashboard sesuai jenis akun.
      location.href=owner?'admin/dashboard-pemilik.html':'user/dashboard.html'; return;
    }

    // Menentukan apakah formulir yang digunakan merupakan login Super Admin.
    const admin=form.id==='adminLogin';

    // Mengambil kolom email dan password berdasarkan jenis halaman login.
    const emailInput=admin?$('input[type="email"]',form):$('#email');
    const passInput=admin?$('input[type="password"]',form):$('#password');

    // Mengambil identitas pengguna dan password yang dimasukkan.
    // Identitas diubah menjadi huruf kecil agar proses pencarian lebih konsisten.
    const identifier=clean(emailInput?.value).toLowerCase(), pass=passInput?.value||'';

    // Memastikan email atau nomor WhatsApp telah diisi.
    if(!identifier){alert('Email atau nomor WhatsApp wajib diisi.');return;}

    // Jika identitas mengandung karakter @, validasi menggunakan format email.
    if(identifier.includes('@')&&!validEmail(identifier)){alert('Gunakan email dengan format nama@email.com.');return;}

    // Jika identitas tidak mengandung @, sistem memeriksa apakah pengguna memasukkan nomor WhatsApp.
    if(!identifier.includes('@')){

      // Ada huruf tapi tanpa @ = pengguna sedang mengisi email/nama, bukan nomor WhatsApp.
      // Jika ditemukan huruf atau sedang login sebagai admin, sistem meminta format email.
      if(admin||/[a-z]/i.test(identifier)){alert(admin?'Gunakan email dengan format nama@email.com.':'Email harus menggunakan format nama@email.com. Atau masuk dengan nomor WhatsApp (angka saja, 10–15 digit).');return;}

      // Memvalidasi nomor WhatsApp yang dimasukkan pengguna.
      if(!validPhone(identifier)){alert('Nomor WhatsApp wajib angka saja, 10–15 digit.');return;}
    }

    // Mencari akun berdasarkan email atau nomor WhatsApp yang dimasukkan.
    const found=Object.entries(accounts).find(([mail,a])=>mail===identifier || a.phone===identifier);

    // Memeriksa keberadaan akun dan kecocokan password.
    if(!found || found[1].password!==pass){alert('Akun tidak ditemukan atau password salah. Silakan daftar terlebih dahulu.');return;}

    // Mengambil email dan informasi akun yang berhasil ditemukan.
    const [mail,account]=found;

    // Memastikan akun yang digunakan pada halaman login admin memiliki peran superadmin.
    if(admin && account.role!=='superadmin'){alert('Akun ini bukan akun Super Admin.');return;}

    // Mencegah akun Super Admin masuk melalui halaman login pengguna biasa.
    if(!admin && account.role==='superadmin'){alert('Gunakan halaman Login Super Admin.');return;}

    // Mengambil jenis akun yang dipilih melalui radio button pada formulir login.
    const selected=$('input[name="role"]:checked',form)?.value;

    // Memastikan pilihan jenis akun sesuai dengan peran akun yang sebenarnya.
    if(!admin && ((selected==='admin'&&account.role!=='owner')||(selected!=='admin'&&account.role!=='user'))){alert('Jenis akun tidak sesuai dengan pilihan login.');return;}

    // Menyimpan email dan peran akun yang berhasil login ke sessionStorage.
    sessionStorage.setItem('kosmateCurrentEmail',mail);sessionStorage.setItem('kosmateCurrentRole',account.role);

    // Mengarahkan pengguna ke dashboard sesuai jenis akun yang berhasil login.
    location.href=admin?'dashboard-admin.html':account.role==='owner'?'admin/dashboard-pemilik.html':'user/dashboard.html';
  },true);

  // Menambahkan event click untuk menangani tombol pengeditan informasi pribadi.
  document.addEventListener('click',e=>{

    // Mencari tombol yang memiliki atribut data-profile-action dengan nilai personal.
    const btn=e.target.closest('[data-profile-action="personal"]');

    // Jika tombol ditemukan, mencegah tindakan default dan menghentikan event lain.
    if(btn){e.preventDefault();e.stopImmediatePropagation();setProfileModal('personal');}
  },true);

  // Membuat fungsi untuk memberikan animasi pada elemen grafik.
  function animateCharts(){

    // Batang statis lama (bila ada); grafik batang Super Admin & gelombang pemilik dianimasikan lewat CSS.
    // Menambahkan class animasi pada setiap batang grafik admin.
    // Jeda animasi dibuat berbeda berdasarkan urutan elemen.
    $$('.admin-chart-bar').forEach((el,i)=>{el.classList.add('km-chart-animate');el.style.animationDelay=`${Math.min(i*35,500)}ms`;});

    // Menambahkan animasi kenaikan pada setiap kolom grafik admin.
    // Jeda animasi disesuaikan berdasarkan indeks kolom.
    $$('.admin-chart-col').forEach((el,i)=>{el.classList.add('km-chart-rise');el.style.animationDelay=`${i*45}ms`;});

    // Animasi baru berjalan ketika grafik sudah terlihat di layar (dan diulang saat tahun/mode diganti).
    // Mengamati elemen grafik pemilik kos dan admin menggunakan IntersectionObserver.
    $$('.owner-report-chart, .admin-chart, .admin-report-chart').forEach(box=>{

      // Menghentikan proses jika browser tidak mendukung IntersectionObserver.
      if(!('IntersectionObserver' in window)) return;

      // Menambahkan class km-chart-wait sebelum grafik mulai terlihat.
      box.classList.add('km-chart-wait');

      // Membuat observer untuk mendeteksi apakah elemen grafik sudah terlihat di layar.
      const io=new IntersectionObserver(list=>{

        // Jika elemen grafik terlihat, menghapus class tunggu dan menghentikan observer.
        if(list.some(x=>x.isIntersecting)){ box.classList.remove('km-chart-wait'); io.disconnect(); }
      },{threshold:.2});

      // Mulai mengamati elemen grafik.
      io.observe(box);
    });
  }

  // Super Admin: kolom Tanggal Lahir pada Profil Administrator + penyimpanan.
  // Membuat fungsi untuk menambahkan kolom tanggal lahir pada pengaturan profil Super Admin.
  function setupAdminBirth(){

    // Mengambil bagian konten pengaturan dan memastikan halaman merupakan halaman Super Admin.
    const panel=$('#settingContent'); if(!panel || pageRole()!=='superadmin') return;

    // Membuat fungsi untuk menambahkan kolom tanggal lahir jika belum tersedia.
    const inject=()=>{

      // Mengambil elemen grid formulir pengaturan administrator.
      const grid=$('.admin-form-grid',panel);

      // Memastikan grid tersedia, kolom tanggal lahir belum ada,
      // dan formulir sudah memiliki label Nama Lengkap.
      if(!grid || $('#adminBirthDate',panel) || !$$('label',grid).some(l=>l.textContent.trim()==='Nama Lengkap')) return;

      // Membuat elemen div baru sebagai wadah kolom tanggal lahir.
      const box=document.createElement('div'); box.className='admin-field';

      // Mengisi wadah dengan label dan input tanggal lahir.
      // Nilai awal diambil dari data tanggal lahir yang tersimpan.
      box.innerHTML=`<label>Tanggal Lahir</label><input type="date" id="adminBirthDate" min="1900-01-01" max="${todayISO()}" value="${esc(getBirth())}">`;

      // Menambahkan kolom tanggal lahir ke dalam grid formulir.
      grid.appendChild(box);
    };

    // Menjalankan fungsi inject untuk menambahkan kolom tanggal lahir.
    inject();

    // Menggunakan MutationObserver untuk memantau perubahan isi panel pengaturan.
    // Fungsi inject dijalankan kembali ketika terdapat elemen baru.
    new MutationObserver(inject).observe(panel,{childList:true});

    // Menambahkan event click untuk menangani tombol simpan pengaturan profil Super Admin.
    document.addEventListener('click',e=>{

      // Mengambil tombol simpan pengaturan dan kolom tanggal lahir.
      const btn=e.target.closest('[data-save-settings]'), input=$('#adminBirthDate');

      // Menghentikan proses jika tombol atau input tidak ditemukan.
      if(!btn || !input) return;

      // Mencegah tindakan default dan menghentikan event listener lainnya.
      e.preventDefault(); e.stopImmediatePropagation();

      // Mengambil nilai tanggal lahir yang telah dibersihkan.
      const v=clean(input.value);

      // Memvalidasi tanggal lahir jika kolom telah diisi.
      if(v && !validBirth(v)){toast('Tanggal lahir tidak valid atau melewati hari ini.');return;}

      // Menyimpan tanggal lahir dan menampilkan notifikasi keberhasilan.
      setBirth(v); toast('Profil Super Admin berhasil disimpan.');
    },true);
  }

  // Menjalankan pembaruan identitas, animasi grafik, dan pengaturan tanggal lahir
  // setelah seluruh struktur dokumen HTML selesai dimuat.
  document.addEventListener('DOMContentLoaded',()=>{applyIdentity();animateCharts();setupAdminBirth();});

  // Memperbarui identitas pengguna ketika terjadi perubahan data localStorage
  // dari tab atau halaman lain pada browser.
  window.addEventListener('storage',applyIdentity);
})();