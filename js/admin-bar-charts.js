
(() => {
  'use strict';

  // Menyimpan daftar nama bulan yang digunakan sebagai label grafik.
  const months=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

  // Menyimpan data transaksi untuk setiap tahun.
  const records={
    2022:[15,22,18,28,25,32,29,38,34,42,37,48],
    2023:[22,31,26,39,35,46,41,52,47,59,51,65],
    2024:[29,42,33,54,48,62,53,73,60,75,64,84],
    2025:[34,48,41,60,51,72,59,79,68,86,71,93],
    2026:[39,57,45,69,54,78,64,88,71,96,79,91]
  };

  // Membatasi nilai agar tetap berada dalam rentang 12 sampai 98.
  const clamp=n=>Math.max(12,Math.min(98,n));

  // Mengambil daftar tahun berdasarkan data yang tersedia.
  const years=Object.keys(records);

  // Fungsi untuk membuat dan menampilkan grafik.
  const make=(el,year,mode)=>{

    // Menghentikan fungsi jika elemen grafik tidak ditemukan.
    if(!el)return;

    // Menentukan label grafik berdasarkan mode.
    const labels=mode==='year'?years:months;

    // Mengambil data transaksi berdasarkan mode dan tahun.
    const pink=mode==='year'
      ?years.map(y=>Math.round(records[y].reduce((a,b)=>a+b,0)/12))
      :(records[year]||records[2026]);

    // Menghasilkan data pendapatan berdasarkan transaksi.
    const blue=mode==='year'
      ?pink.map((v,i)=>clamp(v+(i%3===0?12:i%3===1?-10:5)))
      :pink.map((v,i)=>clamp(v+(i%3===0?12:i%3===1?-10:5)));

    // Menambahkan class grafik dan menghapus class wave-chart.
    el.classList.add('kosmate-admin-bars');
    el.classList.remove('wave-chart');

    // Membuat elemen batang grafik berdasarkan data.
    el.innerHTML=labels.map((label,i)=>`
      <div class="kosmate-bar-group" style="--i:${i}">
        <div class="kosmate-bar-pair">
          <div class="kosmate-bar pink"
            style="height:${pink[i]}%"
            title="${label} • Transaksi: ${pink[i]}">
          </div>
          <div class="kosmate-bar blue"
            style="height:${blue[i]}%"
            title="${label} • Pendapatan: ${blue[i]}">
          </div>
        </div>
        <small>${label}</small>
      </div>
    `).join('');
  };

  // Mengambil elemen grafik pada dashboard admin.
  const dash=document.querySelector('.admin-chart');

  if(dash){

    // Menampilkan grafik bulanan tahun 2026.
    make(dash,'2026','month');

    // Memperbarui grafik ketika penyimpanan lokal berubah.
    window.addEventListener('storage',()=>make(dash,'2026','month'));
  }

  // Mengambil elemen grafik pada halaman laporan.
  const report=document.getElementById('reportChart');

  if(report){

    // Menentukan mode awal grafik.
    let mode='month';

    // Mengambil elemen pilihan tahun dan tombol mode grafik.
    const year=document.getElementById('reportYear');
    const buttons=[...document.querySelectorAll('[data-report-mode]')];

    // Fungsi untuk memperbarui tampilan grafik.
    const draw=()=>{

      // Membuat grafik sesuai tahun dan mode yang dipilih.
      make(report,year?.value||'2026',mode);

      // Mengambil elemen judul grafik.
      let title=document.getElementById('reportChartTitle');

      // Mengubah judul sesuai mode grafik.
      if(title){
        title.textContent=mode==='month'
          ?`Transaksi & Pendapatan Bulanan · ${year?.value||'2026'}`
          :'Transaksi & Pendapatan Tahunan';
      }

      // Memberikan class active pada tombol mode terpilih.
      buttons.forEach(b=>
        b.classList.toggle('active',b.dataset.reportMode===mode)
      );
    };

    // Memperbarui grafik ketika tahun diubah.
    year?.addEventListener('change',draw);

    // Mengubah mode grafik ketika tombol diklik.
    buttons.forEach(b=>
      b.addEventListener('click',()=>{
        mode=b.dataset.reportMode;
        draw();
      })
    );

    // Menampilkan grafik pertama kali.
    draw();
  }
})();
