
(() => {
  'use strict';

  // Mengambil elemen tempat grafik pendapatan ditampilkan.
  const mount=document.getElementById('ownerRevenueChart');
  if(!mount)return;

  // Daftar nama bulan untuk label sumbu horizontal.
  const monthNames=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

  // Data pendapatan bulanan berdasarkan tahun.
  // Data tahun 2022, 2023, dan 2024 merupakan data contoh.
  const datasets={
    2026:[230000,310000,1000000,720000,1540000,1050000,1930000,2470000,1740000,2410000,2650000,2820000],
    2025:[160000,480000,820000,550000,1180000,840000,1390000,1750000,1210000,1690000,2020000,2180000],
    2024:[120000,350000,650000,480000,950000,720000,1150000,1420000,1080000,1510000,1750000,1900000],
    2023:[90000,250000,480000,360000,720000,560000,890000,1100000,850000,1200000,1400000,1550000],
    2022:[70000,180000,350000,270000,550000,420000,680000,850000,650000,920000,1100000,1250000]
  };

  // Mengubah angka menjadi format mata uang Rupiah.
  const currency=v=>'Rp '+Math.round(v).toLocaleString('id-ID');

  // Membuat garis lengkung berdasarkan kumpulan titik koordinat.
  const makeCurve=pts=>pts.map((pt,i)=>{if(i===0)return `M ${pt[0]} ${pt[1]}`;let a=pts[i-1],b=pts[Math.max(0,i-2)],c=pts[Math.min(pts.length-1,i+1)];return `C ${a[0]+(pt[0]-b[0])/6} ${a[1]+(pt[1]-b[1])/6}, ${pt[0]-(c[0]-a[0])/6} ${pt[1]-(c[1]-a[1])/6}, ${pt[0]} ${pt[1]}`}).join(' ');

  // Menampilkan grafik berdasarkan tahun yang dipilih.
  function render(){

    // Mengambil tahun laporan dan data pendapatannya.
    const year=document.getElementById('ownerReportYear')?.value||'2026',base=datasets[year]||datasets[2026];

    // Membuat data pembanding untuk garis periode sebelumnya.
    const prior=base.map((v,i)=>Math.max(90000,Math.round(v*(.65+(i%4)*.035))));

    // Menentukan ukuran grafik dan batas area tampil.
    const width=960,height=244,left=85,right=15,top=16,bottom=35;

    // Menghitung posisi horizontal berdasarkan indeks bulan.
    const x=i=>left+i*(width-left-right)/(base.length-1);

    // Menghitung posisi vertikal berdasarkan nilai pendapatan.
    const y=v=>top+(3000000-v)/3000000*(height-top-bottom);

    // Mengubah data pendapatan menjadi jalur garis lengkung.
    const path=arr=>makeCurve(arr.map((v,i)=>[x(i),y(v)]));

    // Membuat jalur grafik utama dan grafik pembanding.
    const p=path(base),q=path(prior);

    // Membuat area berwarna di bawah garis grafik utama.
    const area=p+` L ${x(base.length-1)} ${height-bottom} L ${x(0)} ${height-bottom} Z`;

    // Membuat garis panduan dan label nilai Rupiah pada sumbu vertikal.
    const guides=[0,1000000,2000000,3000000].map(v=>`<line x1="${left}" x2="${width-right}" y1="${y(v)}" y2="${y(v)}" stroke="#e5edf5"/><text x="${left-14}" y="${y(v)+4}" text-anchor="end" fill="#8b9aae" font-size="11">${currency(v)}</text>`).join('');

    // Membuat label bulan pada sumbu horizontal.
    const ticks=monthNames.map((t,i)=>`<text x="${x(i)}" y="${height-9}" text-anchor="middle" fill="#8795a7" font-size="11">${t}</text>`).join('');

    // Membuat titik interaktif yang menampilkan informasi pendapatan setiap bulan.
    const spots=base.map((v,i)=>`<circle class="owner-chart-hit" cx="${x(i)}" cy="${y(v)}" r="11" fill="transparent"><title>${monthNames[i]} ${year}: ${currency(v)}</title></circle>`).join('');

    // Menampilkan judul, legenda, garis grafik, area warna, dan titik data dalam SVG.
    mount.innerHTML=`<div class="owner-chart-head"><strong>Grafik pendapatan</strong><div class="owner-chart-legend"><span><i class="current"></i>${year}</span><span><i class="previous"></i>Perbandingan</span></div></div><svg class="owner-wave-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik gelombang pendapatan ${year} dibandingkan periode sebelumnya"><defs><linearGradient id="ownerWaveArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff647a" stop-opacity=".18"/><stop offset="1" stop-color="#ff647a" stop-opacity="0"/></linearGradient></defs>${guides}${ticks}<path class="wave-area" d="${area}" fill="url(#ownerWaveArea)"/><path class="wave-prev" d="${q}" fill="none" stroke="#91c8ff" stroke-width="2" stroke-dasharray="5 5"/><path class="wave-line" pathLength="1" d="${p}" fill="none" stroke="#ff5875" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${spots}</svg>`;
  }

  // Memperbarui grafik ketika tahun laporan berubah.
  document.getElementById('ownerReportYear')?.addEventListener('change',render);

  // Menampilkan grafik pertama kali saat program dijalankan.
  render();
})();
