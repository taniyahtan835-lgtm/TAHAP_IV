// Mengelola sistem notifikasi KosMate.
(() => {

  // KEY untuk menyimpan data notifikasi di localStorage.
  const KEY='kosmateNotificationsV1';

  // CHANNEL untuk komunikasi notifikasi antar-tab browser.
  const CHANNEL='kosmate-notifications';

  // Mengambil data notifikasi dari localStorage.
  const read=()=>{try{return JSON.parse(KosMateNoLocalStorage.getItem(KEY)||'[]')}catch(e){return []}};

  // Menyimpan maksimal 100 notifikasi dan memberi tahu halaman saat data berubah.
  const write=a=>{KosMateNoLocalStorage.setItem(KEY,JSON.stringify(a.slice(0,100)));window.dispatchEvent(new CustomEvent('kosmate:notifications-changed',{detail:a}));};

  // Membuat BroadcastChannel agar perubahan notifikasi diketahui tab lain.
  let channel=null; try{if('BroadcastChannel' in window){channel=new BroadcastChannel(CHANNEL);channel.onmessage=()=>renderAll();}}catch(e){}

  // Mengamankan teks sebelum ditampilkan ke dalam HTML.
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // Menentukan role berdasarkan folder halaman aktif (mendukung PHP backend dan HTML lama).
  const role=()=>{const path=location.pathname.toLowerCase();if(path.includes('/backend/admin/')||path.includes('-admin.html')||path.includes('dashboard-admin')||path.includes('pengaturan-admin'))return 'admin';if(path.includes('/backend/owner/')||path.includes('pemilik'))return 'owner';if(path.includes('/backend/user/')||path.includes('/user/'))return 'user';return sessionStorage.getItem('kosmateCurrentRole')||'user'};

  // Halaman notifikasi harus mengikuti jalur aktif: backend memakai .php, halaman lama memakai .html.
  const notificationPage=()=>{
    const path=location.pathname;
    const folder=path.slice(0,path.lastIndexOf('/')+1);
    const ext=/\.php$/i.test(path)?'.php':'.html';
    return folder+'notifikasi'+ext;
  };
  const normalizeNotificationUrl=(value)=>{
    const legacy=String(value||'');
    if(!legacy || /(^|\/)notifikasi\.html$/i.test(legacy) || /(^|\/)notifikasi\.php$/i.test(legacy)) return notificationPage();
    return legacy;
  };

  // Mengambil email pengguna yang sedang login.
  const identity=()=>String(sessionStorage.getItem('kosmateCurrentEmail')||'').trim().toLowerCase();

  // Menampilkan notifikasi sesuai role dan identitas penerima.
  const visible=()=>read().filter(n=>{if(!n.role||n.role==='all')return false;if(n.role!==role())return false;
    if(n.recipientEmail)return n.recipientEmail.toLowerCase()===identity();
    if(n.recipientName){const name=document.querySelector('.user-chip .user-meta b')?.textContent.trim().toLowerCase();return !!name&&name===String(n.recipientName).trim().toLowerCase();}
    return n.role==='admin';});

  // Membuat notifikasi baru dan menyimpannya.
  const add=(data={})=>{
    const item={id:data.id||('n'+Date.now()+Math.random().toString(16).slice(2)),title:data.title||'Notifikasi baru',message:data.message||'',url:normalizeNotificationUrl(data.url),role:data.role||'admin',recipientEmail:data.recipientEmail||'',recipientName:data.recipientName||'',createdAt:new Date().toISOString(),read:false};
    const a=read();a.unshift(item);write(a);try{channel?.postMessage({type:'changed'})}catch(e){};renderAll();return item;
  };

  // Menandai satu notifikasi sebagai sudah dibaca.
  const mark=id=>{const a=read().map(n=>n.id===id?{...n,read:true}:n);write(a);try{channel?.postMessage({type:'changed'})}catch(e){};renderAll();};

  // Menandai seluruh notifikasi yang terlihat sebagai sudah dibaca.
  const markAll=()=>{const ids=new Set(visible().map(n=>n.id));write(read().map(n=>ids.has(n.id)?{...n,read:true}:n));try{channel?.postMessage({type:'changed'})}catch(e){};renderAll();};

  // Memperbarui tampilan ikon, panel, dan daftar notifikasi.
  const renderAll=()=>{
    const a=visible(),unread=a.filter(n=>!n.read).length;

    // Memperbarui ikon lonceng dan jumlah notifikasi belum dibaca.
    document.querySelectorAll('.notif-wrap').forEach(w=>{
      const bell=w.querySelector('.bell'),panel=w.querySelector('[data-notif-panel]');if(!bell||!panel)return;
      bell.classList.toggle('has-dot',unread>0);
      bell.setAttribute('aria-label',`Notifikasi${unread?`, ${unread} belum dibaca`:''}`);
      let badge=bell.querySelector('.km-notif-count');if(unread){if(!badge){badge=document.createElement('span');badge.className='km-notif-count';bell.append(badge)}badge.textContent=unread>99?'99+':unread}else badge?.remove();

      // Menampilkan maksimal lima notifikasi terbaru pada panel.
      panel.innerHTML=`<div class="km-notif-panel-head"><b>Notifikasi</b><a href="${esc(notificationPage())}">Lihat semua</a></div>`+(a.length?a.slice(0,5).map(n=>`<a class="km-notif-item ${n.read?'':'unread'}" href="${esc(normalizeNotificationUrl(n.url))}" data-notif-id="${esc(n.id)}"><b>${esc(n.title)}</b><small>${esc(n.message)}</small><time>${new Date(n.createdAt).toLocaleString('id-ID')}</time></a>`).join(''):'<p class="km-notif-empty">Belum ada notifikasi baru.</p>');

      // Mengatur tombol lonceng agar panel bisa dibuka dan ditutup.
      if(!bell.dataset.kmBound){bell.dataset.kmBound='1';bell.addEventListener('click',()=>{panel.classList.toggle('open');});}

      // Menandai notifikasi sebagai dibaca saat dipilih.
      panel.querySelectorAll('[data-notif-id]').forEach(el=>el.addEventListener('click',()=>mark(el.dataset.notifId)));
    });

    // Menampilkan seluruh notifikasi pada halaman riwayat.
    const list=document.querySelector('#notificationList');
    if(list){
      list.innerHTML=a.map(n=>`<div class="history-row ${n.read?'':'unread'}" data-read="${n.read}"><div class="hist-icon"><span class="ico i-bell"></span></div><div class="history-row-main"><b>${esc(n.title)}</b><small>${esc(n.message)}</small><small>${new Date(n.createdAt).toLocaleString('id-ID')}</small></div><button class="btn btn-light" type="button" data-read-id="${esc(n.id)}" ${n.read?'disabled':''}>${n.read?'Dibaca':'Baca'}</button></div>`).join('')||'<p class="km-notif-empty">Belum ada notifikasi.</p>';

      // Mengatur tombol baca pada setiap notifikasi.
      list.querySelectorAll('[data-read-id]').forEach(b=>b.addEventListener('click',()=>mark(b.dataset.readId)));
    }
  };

  // Menutup panel notifikasi jika pengguna mengklik area di luar panel.
  document.addEventListener('click',e=>{if(!e.target.closest('.notif-wrap'))document.querySelectorAll('[data-notif-panel].open').forEach(p=>p.classList.remove('open'))});

  // Menghubungkan tombol baca semua dengan fungsi markAll.
  document.querySelector('[data-read-all-page]')?.addEventListener('click',markAll);

  // Memperbarui tampilan jika localStorage berubah dari tab lain.
  window.addEventListener('storage',e=>{if(e.key===KEY)renderAll()});

  // Menambahkan notifikasi ketika menerima event kosmate:notification.
  window.addEventListener('kosmate:notification',e=>add(e.detail||{}));

  // Menyediakan fungsi notifikasi agar bisa digunakan oleh script lain.
  window.KosMateNotifications={add,markRead:mark,markAll,all:visible,refresh:renderAll};

  // Membuat CSS untuk tampilan panel dan daftar notifikasi.
  const style=document.createElement('style');style.textContent=`.notif-wrap{position:relative}.notif-panel.open{display:block!important}.km-notif-count{position:absolute;right:-5px;top:-5px;background:#e85f58;color:#fff;border-radius:20px;min-width:17px;height:17px;padding:0 4px;font-size:10px;display:grid;place-items:center}.km-notif-panel-head{display:flex;justify-content:space-between;padding:10px 12px;border-bottom:1px solid #eee}.km-notif-panel-head a{font-size:12px}.km-notif-item{display:flex;flex-direction:column;gap:4px;padding:11px 12px;text-decoration:none;color:inherit;border-bottom:1px solid #f0f0f0}.km-notif-item.unread{background:#fff8f6}.km-notif-item small,.km-notif-item time{color:#77808e;font-size:11px}.km-notif-empty{padding:14px;color:#77808e;font-size:13px}.km-notif-item:hover{background:#f7f8fa}`;document.head.append(style);

  // Menampilkan notifikasi saat script pertama kali dijalankan.
  renderAll();

})();