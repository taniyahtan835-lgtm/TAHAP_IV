/* 
   KosMate: Mengelola daftar kamar berdasarkan properti yang dipilih.
   Data kamar disimpan secara lokal menggunakan localStorage.
*/
(() => {
  // Memastikan program hanya berjalan pada halaman kelola-kamar.html.
  if (!location.pathname.endsWith('/kelola-kamar.html')) return;

  // Menentukan key localStorage untuk data pengajuan properti dan daftar kamar statis.
  const SUB_KEY = 'kosmatePropertySubmissions';
  const STATIC_KEY = 'kosmateStaticRoomListsV1';

  // Membaca data dari localStorage dan mengembalikan nilai default jika data tidak tersedia atau gagal dibaca.
  const read = (key, fallback) => { try {return JSON.parse(KosMateNoLocalStorage.getItem(key) || 'null') ?? fallback;} catch (_) {return fallback;} };

  // Menyimpan data dalam format JSON ke localStorage.
  const write = (key,value) => KosMateNoLocalStorage.setItem(key,JSON.stringify(value));

  // Mengamankan teks agar karakter HTML tidak dijalankan sebagai elemen HTML.
  const safe = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // Mengubah angka menjadi format mata uang Rupiah.
  const currency = num => 'Rp'+Number(num||0).toLocaleString('id-ID');

  // Mengambil parameter properti dari URL.
  const params = new URLSearchParams(location.search);

  // Menentukan ID properti yang akan dikelola, dengan properti statis sebagai nilai default.
  const requestedId = params.get('property') || 'static-melati';

  // Mengambil seluruh data pengajuan properti dari localStorage.
  const submissions = read(SUB_KEY, []);

  // Mencari data properti berdasarkan ID yang dipilih.
  const chosen = requestedId === 'static-melati' ? null : submissions.find(x=>String(x.id)===requestedId);

  // Mengambil elemen utama halaman.
  const main = document.querySelector('main.content');
  if (!main) return;

  // Mengambil elemen judul, keterangan, tabel kamar, dan tombol tambah kamar.
  const heading = main.querySelector('.section-head h2');
  const note = main.querySelector('.section-head p');
  const tbody = main.querySelector('.data-table tbody');
  const addButton = main.querySelector('[data-add-room]');

  // Menghentikan program jika elemen halaman yang diperlukan tidak ditemukan.
  if (!heading || !note || !tbody) return;

  // Menentukan nama properti berdasarkan data yang dipilih.
  const name = chosen ? String(chosen.name || 'Kos Baru') : 'Kos Melati';

  // Menentukan jumlah kamar awal berdasarkan nama properti demo.
  // Jumlah kamar yang sudah ditambahkan pengguna tetap dipertahankan.
  const normalizedName = name.trim().toLowerCase().replace(/\s+/g,' ');
  const expectedCount = normalizedName==='kos melati' ? 10 : normalizedName==='kos ian' ? 1 : /^kos (alia|alya)$/.test(normalizedName) ? 5 : null;

  // Mengambil daftar kamar statis yang tersimpan.
  const staticRooms = read(STATIC_KEY, {});

  // Membuat format standar untuk data sebuah kamar.
  const standard = (no,price=750000,type='Standar',status='Tersedia',facilities='Wi-Fi') => ({no:String(no),price,type,status,facilities});

  // Menyediakan data awal kamar untuk properti Kos Melati.
  const melatiSeed = [standard(101,750000,'Standar','Tersedia','AC, Wi-Fi, KM dalam'),standard(102,850000,'Deluxe','Terisi','AC, TV, Wi-Fi'),standard(103,750000,'Standar','Tersedia','Kipas, Wi-Fi'),standard(104,700000,'Standar','Tersedia','Kipas, Wi-Fi')];

  // Mengambil daftar kamar sesuai properti yang dipilih.
  // Jika properti berasal dari pengajuan, data diambil dari submissions.
  // Jika tidak, data diambil dari daftar kamar statis.
  let rooms = chosen ? (Array.isArray(chosen.rooms) ? chosen.rooms.map(x=>({...x})) : []) : (staticRooms['static-melati'] || melatiSeed).map(x=>({...x}));

  // Membuat data kamar baru dengan harga awal sesuai properti.
  const generateRoom = n => standard(101+n, Number(chosen?.price||750000),'Standar','Tersedia', 'Wi-Fi');

  // Melengkapi data kamar demo yang belum mencapai jumlah kamar awal.
  // Informasi kamar yang sudah tersedia tidak dihapus.
  if (expectedCount !== null && rooms.length < expectedCount) {
    for(let i=rooms.length;i<expectedCount;i++) {

      // Mengumpulkan nomor kamar yang sudah digunakan.
      const used = new Set(rooms.map(r=>String(r.no ?? r.number ?? '')));

      // Menentukan nomor kamar baru.
      let number=101+i;

      // Memastikan nomor kamar yang dibuat belum digunakan.
      while(used.has(String(number))) number++;

      // Menambahkan kamar baru ke daftar kamar.
      rooms.push({...generateRoom(i),no:String(number)});
    }
  }

  // Menyimpan perubahan daftar kamar ke localStorage.
  function persist(){

    // Jika properti berasal dari pengajuan pengguna.
    if (chosen) {
      const list=read(SUB_KEY,[]);

      // Mencari posisi data properti berdasarkan ID.
      const idx=list.findIndex(x=>String(x.id)===String(chosen.id));

      // Memperbarui daftar kamar dan jumlah kamar pada properti tersebut.
      if(idx>=0){list[idx].rooms=rooms;list[idx].totalRooms=rooms.length;write(SUB_KEY,list);}

    // Jika properti merupakan data statis.
    } else {

      // Memperbarui daftar kamar Kos Melati.
      const obj=read(STATIC_KEY,{});
      obj['static-melati']=rooms;
      write(STATIC_KEY,obj);
    }
  }

  // Menyimpan data kamar awal atau hasil migrasi.
  persist();

  // Mengatur judul tab browser sesuai nama properti.
  document.title = `Kelola Kamar ${name} | KosMate`;

  // Memperbarui judul utama halaman.
  const title = main.querySelector('.page-title');
  if(title) title.textContent=`Kelola Kamar ${name}`;

  // Memperbarui teks deskripsi halaman.
  const subtitle=main.querySelector('.page-sub');
  if(subtitle) subtitle.textContent=`Kelola daftar kamar ${name} secara terpisah dari properti lain.`;

  // Memperbarui breadcrumb sesuai properti yang dipilih.
  const crumb=main.querySelector('.crumbs .current');
  if(crumb) crumb.textContent=`Kamar ${name}`;

  // Mengatur judul bagian daftar kamar.
  heading.textContent=name;

  // Menampilkan seluruh data kamar ke dalam tabel.
  function render(){

    // Memperbarui informasi jumlah kamar yang terdaftar.
    note.textContent=`${rooms.length} kamar terdaftar. Perbarui harga, fasilitas, dan status kamar.`;

    // Membuat baris tabel berdasarkan data setiap kamar.
    // Data ditampilkan berupa nomor, tipe, harga, fasilitas, status, dan tombol edit.
    tbody.innerHTML=rooms.map((r,i)=>`<tr><td>${safe(r.no ?? r.number ?? String(101+i))}</td><td>${safe(r.type || 'Standar')}</td><td>${currency(r.price)}</td><td>${safe(r.facilities || (chosen?.facilities||[]).join(', ') || '-')}</td><td><span class="tag ${String(r.status||'Tersedia').toLowerCase()==='terisi'?'pending':''}">${safe(r.status||'Tersedia')}</span></td><td><button class="action-icon" type="button" data-property-room-edit="${i}" aria-label="Edit kamar ${safe(r.no||i+1)}">✎</button></td></tr>`).join('');
  }

  // Menampilkan daftar kamar pertama kali ketika halaman dibuka.
  render();

  // Membuat modal untuk menambahkan atau mengedit data kamar.
  const modal = (index) => {

    // Menentukan apakah modal digunakan untuk mengedit atau menambahkan kamar.
    const editing=index !== null;

    // Mengambil data kamar lama jika sedang mengedit.
    // Jika menambahkan kamar, gunakan data standar sebagai nilai awal.
    const old=editing?rooms[index]:standard('',Number(chosen?.price||750000));

    // Membuat elemen latar belakang modal.
    const backdrop=document.createElement('div');
    backdrop.className='profile-modal-backdrop open';

    // Mengatur tampilan latar belakang modal.
    backdrop.style.cssText='position:fixed;inset:0;z-index:11000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,.48)';

    // Membuat tampilan formulir modal berdasarkan mode tambah atau edit.
    backdrop.innerHTML=`<section class="profile-modal" role="dialog" aria-modal="true" aria-label="${editing?'Edit':'Tambah'} kamar ${safe(name)}" style="background:white;width:min(560px,100%);max-height:90vh;overflow:auto;padding:25px;border-radius:16px"><h2 style="margin-bottom:16px">${editing?'Edit':'Tambah'} Kamar — ${safe(name)}</h2><form id="kmRoomForm"><div class="field"><label>Nomor kamar</label><input name="no" required value="${safe(old.no||'')}"></div><div class="field"><label>Tipe kamar</label><select name="type">${['Standar','Deluxe','Superior'].map(x=>`<option ${old.type===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Harga per bulan</label><input name="price" required type="number" min="0" value="${Number(old.price||0)}"></div><div class="field"><label>Fasilitas</label><input name="facilities" value="${safe(old.facilities || '')}"></div><div class="field"><label>Status</label><select name="status">${['Tersedia','Terisi'].map(x=>`<option ${old.status===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="actions" style="justify-content:flex-end;margin-top:20px"><button type="button" class="btn btn-light" data-close-room>Batal</button><button class="btn btn-primary" type="submit">Simpan Kamar</button></div></form></section>`;

    // Fungsi untuk menutup dan menghapus modal dari halaman.
    const close=()=>backdrop.remove();

    // Menutup modal ketika pengguna mengklik area di luar formulir.
    backdrop.addEventListener('click',ev=>{if(ev.target===backdrop)close();});

    // Menghubungkan tombol batal dengan fungsi penutupan modal.
    backdrop.querySelector('[data-close-room]').addEventListener('click',close);

    // Memproses data formulir ketika tombol simpan ditekan.
    backdrop.querySelector('form').addEventListener('submit',ev=>{
      ev.preventDefault();

      // Mengambil seluruh nilai input dari formulir.
      const fd=new FormData(ev.currentTarget);
      const no=String(fd.get('no')).trim();

      // Memeriksa apakah nomor kamar sudah digunakan oleh kamar lain.
      if(rooms.some((room,i)=>i!==index && String(room.no??room.number)===no)){alert('Nomor kamar ini sudah terdaftar untuk '+name+'.');return;}

      // Menggabungkan data lama dengan data terbaru dari formulir.
      const data={...old,no,type:String(fd.get('type')),price:Number(fd.get('price')),facilities:String(fd.get('facilities')),status:String(fd.get('status'))};

      // Memperbarui kamar yang sudah ada atau menambahkan kamar baru.
      if(editing) rooms[index]=data;else rooms.push(data);

      // Menyimpan perubahan, memperbarui tabel, dan menutup modal.
      persist();
      render();
      close();
    });

    // Menambahkan modal ke dalam elemen body halaman.
    document.body.append(backdrop);
  };

  // Menangani klik tombol edit dan tambah kamar sebelum handler dari enhance.js dijalankan.
  // Capture phase digunakan agar formulir umum Kos Melati tidak ikut terbuka.
  document.addEventListener('click',ev=>{

    // Memeriksa apakah pengguna mengklik tombol edit kamar.
    const edit=ev.target.closest('[data-property-room-edit]');

    // Jika tombol edit diklik, buka modal sesuai indeks kamar.
    if(edit){ev.preventDefault();ev.stopImmediatePropagation();modal(Number(edit.dataset.propertyRoomEdit));return;}

    // Jika tombol tambah kamar diklik, buka modal penambahan kamar.
    if(ev.target.closest('[data-add-room]')){ev.preventDefault();ev.stopImmediatePropagation();modal(null);}
  },true);

  // Mengubah tombol tambah kamar menjadi button biasa agar tidak memicu submit form.
  if(addButton) addButton.type='button';
})();