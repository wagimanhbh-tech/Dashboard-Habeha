/* ===== Laporan Keuangan Lengkap menurut SAK ETAP: neraca, laba rugi (menurut fungsi), perubahan ekuitas, arus kas, CALK ===== */
function etapWord(t){return String(t).replace(/Liabilitas/g,'Kewajiban').replace(/LIABILITAS/g,'KEWAJIBAN').replace(/liabilitas/g,'kewajiban').replace(/Laporan Posisi Keuangan/g,'Neraca')}
function rLkEtap(D,o){
  var rep=R('lketap','Laporan Keuangan Lengkap (SAK ETAP)',perLabel(o)),
    parts=[['Neraca',rNeracaP118(D,o)],['Laporan Laba Rugi',rLaba(D,o)],['Laporan Perubahan Ekuitas',rEkuitasP118(D,o)],['Laporan Arus Kas',rKasP118(D,o)]];
  parts.forEach(function(p,pi){p[1].sections.forEach(function(s,i){
    rep.sections.push({heading:(i===0?p[0]:p[0]+': '+etapWord(s.heading||'')),head:s.head.map(etapWord),align:s.align,widths:s.widths,rows:s.rows.map(function(r){var x={};for(var k in r)x[k]=r[k];x.c=r.c.map(etapWord);return x}),newPage:i===0&&pi>0});
  })});
  var co=S.company||'Perusahaan',lab=function(a,b){return{c:[a,b]}};
  rep.sections.push({heading:'Catatan atas Laporan Keuangan',head:['Catatan','Uraian'],align:['l','l'],widths:[2.2,6.8],newPage:true,rows:[
    lab('1. Informasi umum',co+' adalah usaha berbentuk CV yang bergerak di bidang usaha dagang dan jasa multimedia. Laporan ini mencakup periode '+perLabel(o).replace(/^Periode /,'')+'.'),
    lab('2. Dasar penyusunan','Laporan keuangan disusun berdasarkan Standar Akuntansi Keuangan Entitas Tanpa Akuntabilitas Publik (SAK ETAP) dengan basis akrual dan konsep biaya historis. Mata uang penyajian adalah Rupiah.'),
    lab('3. Kas dan setara kas','Terdiri atas kas, rekening bank, dan saldo deposit iklan yang dapat dicairkan, dicatat sebesar nilai nominal.'),
    lab('4. Piutang usaha','Dicatat sebesar nilai tagihan dikurangi penyisihan piutang tak tertagih bila ada. Umur piutang dapat dilihat pada laporan Umur Piutang.'),
    lab('5. Persediaan','Dinilai sebesar harga perolehan atau nilai realisasi neto, mana yang lebih rendah. Harga pokok dihitung dengan metode rata-rata.'),
    lab('6. Aset tetap','Dicatat sebesar harga perolehan dikurangi akumulasi penyusutan. Penyusutan memakai metode garis lurus selama umur manfaat.'),
    lab('7. Pengakuan pendapatan','Pendapatan penjualan diakui pada saat barang diserahkan kepada pelanggan, dan pendapatan jasa saat jasa selesai diberikan.'),
    lab('8. Perpajakan','Pajak penghasilan badan dan PPN dihitung menurut ketentuan perpajakan yang berlaku. Rincian ada pada laporan Rekap PPN dan Rekap PPh.')]});
  rep.kpis=lkKpis(rep,true);
  rep.notes.push('Disusun dari sheet Jurnal mengikuti struktur SAK ETAP: neraca, laba rugi menurut fungsi, perubahan ekuitas, arus kas, dan catatan. Uraian pada Catatan bersifat standar dan perlu disesuaikan oleh manajemen dan akuntan sebelum dipakai di luar perusahaan.');
  rep.notes.push('SAK ETAP telah digantikan oleh SAK EMKM dan SAK Entitas Privat untuk periode yang dimulai 1 Januari 2025, namun masih dipakai banyak pihak sebagai format pelaporan.');
  return rep;
}
