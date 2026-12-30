/* ---------- Katalog laporan: dikelompokkan menurut menu, dengan pencarian ---------- */
var RPT_GROUPS=[
 ['Karyawan dan GA',['karyawan','kryinv','struktur']],
 ['Audit Internal',['audlap','audprog','audkontrol','audtemuanrpt','audtl','audrisiko','audakses','audjejak','audsampel']],
 ['Penjualan',['fakpenjual','fakbrand','fakhari','jualbulan','rinciretur','jualpic','jualbrand','lapdivisi','rekap']],
 ['Monitoring Paket',['paket','kurir','pkmasalah','retur','claim','kirimplg','pengiriman','pencairan']],
 ['Marketing',['brand','iklan','creativerep']],
 ['Warehouse',['stokgudang','mutasi','kartustok','reorder','gudanglap']],
 ['Purchasing',['po','pemasok']],
 ['Finance',['saldobank','kasbank','piutang','hutang','anggaran','kalbisnis']],
 ['Accounting',['lkpsak','lketap','modal','labarugi','neraca','ekuitas','aruskas','psakcatatan','saldo','bukubesar','grafiklaba','aset','asetdata','petty']],
 ['Pajak',['taxplan','taxkepatuhan','taxmasa','ppnkeluar','ppnmasuk','ppnrekon','fakjualspt','fakbelispt','bpbeli','bpjual','ppn','pajak','spt','asetfiskal']]
];
var RPT_DESC={karyawan:'Daftar karyawan aktif dan nonaktif, jumlah per departemen (tanpa data pribadi).',kryinv:'Inventaris kantor yang dipegang dan seragam atau ATK yang diterima setiap karyawan.',
 modal:'Modal awal, tambahan modal, laba rugi, penarikan (prive atau dividen), sampai modal akhir.',lketap:'Satu paket menurut SAK ETAP: neraca, laba rugi, perubahan ekuitas, arus kas, dan catatan atas laporan keuangan.',lkpsak:'Satu paket: posisi keuangan, laba rugi, perubahan ekuitas, arus kas, dan catatan menurut PSAK 118.',ekuitas:'Perubahan modal disetor, saldo laba, dan ekuitas lainnya dengan periode pembanding.',psakcatatan:'Rincian beban menurut sifat, ukuran kinerja tetapan manajemen, dan kategori laba rugi.',
 taxplan:'Proyeksi PPh Badan, perbandingan skema tarif, skenario biaya dan aset, serta peluang penghematan yang sah.',taxkepatuhan:'Pemeriksaan kepatuhan: setor, lapor, faktur pajak, NPWP, dan SPT.',taxmasa:'Rekap SPT Masa PPh dan PPN per masa beserta estimasi bunga dan denda.',
 audlap:'Laporan lengkap: ringkasan, ruang lingkup, hasil uji, temuan, tindak lanjut, dan kesimpulan.',audprog:'Rencana dan realisasi program audit beserta temuannya.',audkontrol:'Hasil uji pengecualian dan rekonsiliasi buku besar.',audtemuanrpt:'Register temuan audit dalam periode.',audtl:'Umur keterlambatan dan beban tindak lanjut per PIC.',audrisiko:'Skor risiko tiap area untuk menentukan prioritas audit.',audakses:'Pengguna, konflik pemisahan tugas, dan catatan akses.',audjejak:'Aktivitas, login, penghapusan, dan aktivitas di luar jam kerja.',audsampel:'Kertas kerja sampel: populasi, metode, benih, dan daftar sampel.',
 fakpenjual:'Faktur penjualan tiap penjual beserta subtotalnya.',fakbrand:'Faktur penjualan dipecah menurut brand barang.',fakhari:'Faktur penjualan per hari dengan total harian.',
 jualbulan:'Grafik dan tabel penjualan serta retur per bulan.',rinciretur:'Daftar retur penjualan, kondisi barang, dan penyelesaiannya.',jualpic:'Omzet, target, dan retur tiap PIC sales.',
 jualbrand:'Rekap penjualan per brand dan kategori.',lapdivisi:'Penjualan per divisi: CS, CRM, dan marketplace.',rekap:'Rekap harian sampai tahunan.',
 paket:'Daftar paket, status, dan keterlambatan.',kurir:'Ketepatan waktu dan retur tiap kurir.',pkmasalah:'Paket gagal antar dan tindak lanjutnya.',retur:'Retur paket per ekspedisi, kategori, brand, sales, dan kota.',
 claim:'Claim paket rusak atau hilang ke kurir.',kirimplg:'Rekap pengiriman per pelanggan.',pengiriman:'Rekap pengiriman dan pencairan COD.',pencairan:'Pencairan COD: total, ongkir, fee, dan bersih.',
 brand:'Target lawan realisasi penjualan dan iklan per brand.',iklan:'Spending, omzet iklan, dan ROAS.',
 stokgudang:'Stok tiap barang di tiap gudang.',mutasi:'Mutasi barang masuk, keluar, dan transfer.',kartustok:'Riwayat satu barang beserta saldo stoknya.',reorder:'Barang yang perlu dipesan.',gudanglap:'Laporan harian gudang dan pengiriman.',
 po:'Daftar Purchase Order dan statusnya.',pemasok:'Pembelian per pemasok.',
 saldobank:'Saldo tiap kas dan rekening.',kasbank:'Mutasi kas dan bank per rekening.',piutang:'Umur piutang pelanggan.',hutang:'Umur hutang pemasok.',anggaran:'Anggaran lawan realisasi per akun.',kalbisnis:'Rasio bisnis dan batas aman anggaran.',
 labarugi:'Laporan laba rugi periode ini.',neraca:'Posisi aset, hutang, dan modal.',aruskas:'Arus kas masuk dan keluar.',saldo:'Total debit dan kredit tiap akun.',bukubesar:'Mutasi dan saldo per akun.',
 grafiklaba:'Alur laba rugi dan tren bulanan dalam grafik.',aset:'Daftar aset dan penyusutan bukunya.',asetdata:'Inventaris aset tetap.',petty:'Pemakaian kas kecil.',
 ppnkeluar:'Rincian faktur dan nilai PPN keluaran.',ppnmasuk:'Rincian faktur dan nilai PPN masukan.',ppnrekon:'Selisih PPN keluaran dan masukan per masa, lebih atau kurang bayar.',
 fakjualspt:'Faktur penjualan yang dilaporkan di SPT Masa PPN.',fakbelispt:'Faktur pembelian yang dikreditkan di SPT Masa PPN.',
 bpbeli:'Bukti potong PPh atas pembayaran pembelian (PPh 23, 4(2), 22).',bpjual:'Bukti potong PPh yang dipotong pelanggan atas penjualan.',
 ppn:'Rekap PPN keluaran dan masukan per masa.',pajak:'Rekap PPh dan taksiran PPh Badan.',spt:'Perhitungan SPT Tahunan PPh Badan.',asetfiskal:'Penyusutan fiskal aset tetap.'
};
function rptGroupOf(k){for(var i=0;i<RPT_GROUPS.length;i++)if(RPT_GROUPS[i][1].indexOf(k)>=0)return RPT_GROUPS[i][0];return'Lainnya'}
function rptName(k){var r=REPORTS.find(function(x){return x[0]===k});return r?r[1]:k}
/* laporan yang boleh diakses, dikelompokkan menurut menu dan berurutan sesuai RPT_GROUPS */
function rptGrouped(){
  var ok={};reportsAllowed().forEach(function(r){ok[r[0]]=1});var used={},out=[];
  RPT_GROUPS.forEach(function(g){var L=g[1].filter(function(k){used[k]=1;return ok[k]});if(L.length)out.push([g[0],L])});
  var rest=Object.keys(ok).filter(function(k){return!used[k]});if(rest.length)out.push(['Lainnya',rest]);
  return out;
}
function rptOptions(kind){
  return rptGrouped().map(function(g){return'<optgroup label="'+esc(g[0])+'">'+g[1].map(function(k){return'<option value="'+k+'"'+(k===kind?' selected':'')+'>'+esc(rptName(k))+'</option>'}).join('')+'</optgroup>'}).join('');
}
var RPT_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h6M9 16h6M9 8h3"/></svg>';
function rptCatalog(kind){
  var G=rptGrouped();if(!G.length)return'';
  var cur=S.rptGrp&&G.some(function(g){return g[0]===S.rptGrp})?S.rptGrp:rptGroupOf(kind);
  if(!G.some(function(g){return g[0]===cur}))cur=G[0][0];
  var chips=G.map(function(g){return'<button type="button" class="rpt-chip'+(g[0]===cur?' on':'')+'" data-act="rpt-grp" data-g="'+esc(g[0])+'">'+esc(g[0])+' <small>'+g[1].length+'</small></button>'}).join('');
  var cards=G.map(function(g){return g[1].map(function(k){
    var nm=rptName(k),ds=RPT_DESC[k]||'';
    return'<button type="button" class="rpt-card'+(k===kind?' on':'')+'" data-act="rpt-pick" data-k="'+k+'" data-g="'+esc(g[0])+'" data-s="'+esc((nm+' '+ds+' '+g[0]).toLowerCase())+'"'+(g[0]===cur?'':' hidden')+'><span class="rpt-ic">'+RPT_IC+'</span><span class="rpt-tx"><b>'+esc(nm)+'</b><small>'+esc(ds)+'</small></span></button>'}).join('')}).join('');
  return'<section class="card s12" id="rptCat"><div class="cardhead ctl"><h2>Daftar laporan</h2><input type="search" id="rptQ" placeholder="Cari laporan..." autocomplete="off" aria-label="Cari laporan" class="rpt-q"></div>'+
    '<div class="rpt-chips" role="tablist" aria-label="Kelompok laporan menurut menu">'+chips+'</div><div class="rpt-grid">'+cards+'</div><p class="empty rpt-none" hidden>Tidak ada laporan yang cocok.</p></section>';
}
function rptFilter(q){
  var cat=$('rptCat');if(!cat)return;
  q=String(q||'').trim().toLowerCase();var cur=(cat.querySelector('.rpt-chip.on')||{dataset:{}}).dataset.g,n=0;
  [].forEach.call(cat.querySelectorAll('.rpt-card'),function(c){
    var show=q?c.dataset.s.indexOf(q)>=0:c.dataset.g===cur;c.hidden=!show;if(show)n++;
  });
  cat.querySelector('.rpt-none').hidden=n>0;
  [].forEach.call(cat.querySelectorAll('.rpt-chip'),function(b){b.classList.toggle('dim',!!q)});
}
