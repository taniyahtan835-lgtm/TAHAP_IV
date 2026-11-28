(() => {
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

 // Mengatur proses pencarian, filter properti, dan pagination.
 const filterForm=$("#filterForm");
 if(filterForm){
  // Menyimpan nilai filter yang dipilih pengguna.
  const state={lokasi:"all",harga:"all",tipe:"all",fasilitas:[],q:""};
  const cards=$$("#propGrid .prop");
  const grid=$("#propGrid");
  const pagination=$("#propertyPagination");
  const pageNote=$("#propertyPageNote");
  const pageSize=8;
  let currentPage=1;
  let filteredCards=[];

  // Memfilter properti dan menampilkan kartu sesuai halaman aktif.
  const render=()=>{
   filteredCards=cards.filter(card=>{
    const price=Number(card.dataset.price||0);
    const fac=(card.dataset.fac||"").split(",");
    const txt=card.textContent.toLowerCase();

    // Memeriksa apakah harga sesuai rentang yang dipilih.
    const priceOk=state.harga==="all"||
      (state.harga==="600-800"&&price>=600000&&price<=800000)||
      (state.harga==="800-1000"&&price>800000&&price<=1000000)||
      (state.harga==="1000+"&&price>1000000);

    // Memeriksa kesesuaian lokasi, tipe, fasilitas, dan kata kunci.
    return priceOk&&(state.lokasi==="all"||card.dataset.location===state.lokasi)&&
      (state.tipe==="all"||card.dataset.type===state.tipe)&&
      state.fasilitas.every(x=>fac.includes(x))&&(!state.q||txt.includes(state.q));
   });

   // Menghitung jumlah hasil dan total halaman.
   const total=filteredCards.length;
   const pageCount=Math.max(1,Math.ceil(total/pageSize));
   currentPage=Math.min(currentPage,pageCount);
   const first=total?(currentPage-1)*pageSize+1:0;
   const last=Math.min(currentPage*pageSize,total);

   // Menampilkan hanya kartu yang termasuk halaman aktif.
   cards.forEach(card=>{
    const index=filteredCards.indexOf(card);
    const visible=index>=first-1&&index<last;
    card.hidden=!visible;
    card.style.display=visible?"":"none";
   });

   // Memperbarui informasi jumlah properti yang ditemukan.
   const count=$("#resultCount");
   if(count)count.textContent=total
     ?`Menampilkan ${first}–${last} dari ${total} properti`
     :`Menampilkan 0 dari ${cards.length} properti`;

   // Menampilkan pesan jika tidak ada properti yang sesuai.
   const empty=$("#noResult");
   if(empty)empty.style.display=total?"none":"block";

   // Memperbarui navigasi halaman dan status halaman aktif.
   if(pagination){
    pagination.style.display=pageCount>1?"flex":"none";
    const numberLinks=$$('a[data-page]',pagination).filter(a=>/^\d+$/.test(a.dataset.page||""));
    numberLinks.forEach(a=>{
     const active=Number(a.dataset.page)===currentPage;
     a.classList.toggle("active",active);
     if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
    });

    // Mengatur status tombol halaman sebelumnya dan berikutnya.
    const prev=$('a[data-page="prev"]',pagination),next=$('a[data-page="next"]',pagination);
    if(prev){prev.classList.toggle("disabled",currentPage===1);prev.setAttribute("aria-disabled",String(currentPage===1))}
    if(next){next.classList.toggle("disabled",currentPage===pageCount);next.setAttribute("aria-disabled",String(currentPage===pageCount))}
   }

   // Memperbarui keterangan jumlah hasil dan halaman aktif.
   if(pageNote)pageNote.textContent=total
     ?`Menampilkan ${first}–${last} dari ${total} properti • Halaman ${currentPage} dari ${pageCount}`
     :"Tidak ada properti pada halaman ini.";
  };

  // Berpindah ke halaman tertentu dan menggulir ke daftar properti.
  const goToPage=(page)=>{
   const pageCount=Math.max(1,Math.ceil(filteredCards.length/pageSize));
   currentPage=Math.max(1,Math.min(page,pageCount));
   render();
   grid?.scrollIntoView({behavior:"smooth",block:"start"});
  };

  // Menangani klik navigasi pagination.
  if(pagination){
   pagination.addEventListener("click",e=>{
    const link=e.target.closest("a[data-page]");
    if(!link)return;
    e.preventDefault();
    const target=link.dataset.page;
    if(target==="prev")goToPage(currentPage-1);
    else if(target==="next")goToPage(currentPage+1);
    else goToPage(Number(target));
   });
  }

  // Menangani pembukaan dropdown serta penerapan dan pengaturan ulang filter.
  filterForm.addEventListener("click",e=>{
   const trigger=e.target.closest(".dd-btn");
   if(trigger){
    e.preventDefault();e.stopPropagation();
    const dd=trigger.closest(".dd");

    // Menutup dropdown lain sebelum membuka dropdown yang dipilih.
    $$('.dd.open',filterForm).forEach(x=>{if(x!==dd)x.classList.remove("open")});
    dd.classList.toggle("open");
    trigger.setAttribute("aria-expanded",String(dd.classList.contains("open")));
    return;
   }

   const applyBtn=e.target.closest(".dd-apply"),reset=e.target.closest(".dd-reset");
   if(applyBtn||reset){
    e.preventDefault();e.stopPropagation();
    const dd=e.target.closest(".dd"),key=dd.dataset.dd,inputs=$$("input",dd);

    // Mengatur ulang pilihan filter atau menyimpan pilihan terbaru.
    if(reset){
     inputs.forEach(i=>i.checked=i.type==="radio"&&i.value==="all");
     if(key==="fasilitas")state.fasilitas=[];else state[key]="all";
    }else if(key==="fasilitas")state.fasilitas=$$('input[type="checkbox"]:checked',dd).map(i=>i.value);
    else state[key]=$('input[type="radio"]:checked',dd)?.value||"all";

    // Memperbarui teks pilihan pada tombol dropdown.
    const val=$(".val",dd);
    if(val){
     const selected=key==="fasilitas"?$$('input[type="checkbox"]:checked',dd):[$('input[type="radio"]:checked',dd)].filter(Boolean);
     val.textContent=selected.length&&selected[0].value!=="all"
       ?selected.map(i=>i.parentElement.textContent.trim()).join(", ")
       :(val.dataset.default||"Semua");
    }

    // Menutup dropdown dan menampilkan ulang hasil filter.
    dd.classList.remove("open");
    currentPage=1;
    render();
   }
  },true);

  // Memperbarui hasil properti saat pengguna mengetik kata kunci pencarian.
  filterForm.addEventListener("input",e=>{
   if(e.target.id==="q"){state.q=e.target.value.trim().toLowerCase();currentPage=1;render()}
  });

  // Menutup dropdown ketika pengguna mengeklik area di luar filter.
  document.addEventListener("click",e=>{
   if(!e.target.closest("#filterForm .dd"))$$(".dd.open",filterForm).forEach(d=>d.classList.remove("open"));
  });

  // Menampilkan hasil awal saat halaman dimuat.
  render();
 }

 // Menampilkan pratinjau gambar setelah pengguna memilih file.
 $$('.upload-tile input[type=file]').forEach(input=>input.addEventListener('change',()=>{
  const file=input.files&&input.files[0];if(!file)return;
  const tile=input.closest('.upload-tile'),img=$('.upload-preview',tile),icon=$('.upload-icon',tile),small=$('small',tile);

  // Membuat URL sementara untuk menampilkan gambar yang dipilih.
  if(img){if(img.dataset.objectUrl)URL.revokeObjectURL(img.dataset.objectUrl);const url=URL.createObjectURL(file);img.src=url;img.dataset.objectUrl=url;img.classList.add('visible')}

  // Memperbarui ikon dan nama file pada area unggah.
  if(icon)icon.textContent='✓';if(small)small.textContent=file.name;
 }));

 // Memastikan tombol notifikasi dapat diklik dan panel tampil dengan benar.
 $$('.notif-wrap').forEach(w=>{
  const b=$('.bell',w),panel=$('.notif-panel',w);
  if(b&&panel){
   b.type='button';
   b.style.pointerEvents='auto';
   panel.style.pointerEvents='auto';
  }
 });
})();