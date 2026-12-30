/* ===== Laporan untuk fitur baru: Kirim Ulang Produk, Penggantian Barang, Tugas per PIC ===== */
function rxByKey(L,keyFn){var m={},o=[];L.forEach(function(x){var k=keyFn(x)||'(Tidak diisi)';if(!m[k]){m[k]=[];o.push(k)}m[k].push(x)});return o.map(function(k){return[k,m[k]]})}
function rxHppJurnal(D,jr,akun){return sumArr((D.jurnal||[]).filter(function(l){return jr&&l.no===jr&&l.akun===akun}),function(l){return l.debit-l.kredit})}
function rxStokD(D,k){return(D.stok||[]).find(function(s){return s.kode===k})||{nama:k,hpp:0}}
function rKirimUlangRep(D,o){
  var rep=R('kirimulangrep','Rekap Claim Customer (Kirim Ulang Produk)',perLabel(o)+' (dalam Rupiah)');rep.divisi='Warehouse';
  var L=(D.kirimulang||[]).filter(function(x){return rxIn(x.tgl,o)}).sort(function(a,b){return a.tgl-b.tgl});
  function hpp(x){return x.jr?rxHppJurnal(D,x.jr,'6710'):Math.round(x.qty*(rxStokD(D,x.kode).hpp||0))}
  function ong(x){return x.jr?rxHppJurnal(D,x.jr,'6410'):0}
  var kir=L.filter(function(x){return x.status==='Dikirim ulang'}),tH=sumArr(kir,hpp),tO=sumArr(kir,ong);
  rep.kpis=[['Pengajuan',String(L.length)],['Sudah dikirim ulang',String(kir.length)],['HPP terjurnal',fmtN(tH)],['Ongkir terjurnal',fmtN(tO)]];
  rep.sections.push(SEC('Menurut status',['Status','Pengajuan','Jumlah barang'],['l','r','r'],[4,2,2],['Diajukan','Diperiksa','Disetujui','Dikirim ulang','Ditolak'].map(function(s){var a=L.filter(function(x){return x.status===s});return{c:[s,String(a.length),fmtN(sumArr(a,function(x){return x.qty}))]}})));
  function grp(title,keyFn,first){var rows=rxByKey(L,keyFn).sort(function(a,b){return b[1].length-a[1].length}).map(function(g){var k=g[1].filter(function(x){return x.status==='Dikirim ulang'});return{c:[g[0],String(g[1].length),fmtN(sumArr(g[1],function(x){return x.qty})),fmtN(sumArr(k,hpp)),fmtN(sumArr(k,ong))]}});
    if(rows.length)rep.sections.push(SEC(title,[first,'Pengajuan','Jumlah barang','HPP','Ongkir'],['l','r','r','r','r'],[3.4,1.3,1.5,1.9,1.9],rows))}
  grp('Menurut alasan',function(x){return x.alasan},'Alasan');
  grp('Menurut sales yang mengajukan',function(x){return x.sales},'Sales');
  grp('Menurut penanggung ongkir',function(x){return x.biaya},'Ditanggung');
  rep.sections.push(SEC('Daftar pengajuan',['No','Tanggal','Customer','Produk','Jml','Status','HPP','Ongkir','Jurnal'],['l','l','l','l','r','l','r','r','l'],[1.5,1.3,2,2.4,.7,1.4,1.3,1.2,1.3],L.map(function(x){var k=x.status==='Dikirim ulang';return{c:[x.no,fd(x.tgl),x.customer||'',rxStokD(D,x.kode).nama,fmtN(x.qty),x.status,k?fmtN(hpp(x)):'-',k?fmtN(ong(x)):'-',x.jr||'-']}}).concat(L.length?[{c:['TOTAL','','','',fmtN(sumArr(L,function(x){return x.qty})),'',fmtN(tH),fmtN(tO),''],b:1,rule:1,fill:1}]:[{c:['Belum ada pengajuan pada periode ini.','','','','','','','','']}])));
  rep.notes.push('HPP dan ongkir dibaca dari jurnal otomatis saat pengajuan dicatat Dikirim ulang (akun 6710 Beban Kerugian Kirim Ulang Produk dan 6410 Beban Ongkir Kirim Ulang). Pengajuan yang belum dikirim belum menimbulkan biaya.');
  return rep;
}
function rPenggantianRep(D,o){
  var rep=R('penggantianrep','Rekap Penggantian Barang dari Pabrik',perLabel(o)+' (dalam Rupiah)');rep.divisi='Warehouse';
  var L=(D.penggantian||[]).filter(function(x){return rxIn(x.tgl,o)}).sort(function(a,b){return a.tgl-b.tgl});
  function nilai(x){return Math.round(x.qty*(rxStokD(D,x.kode).hpp||0))}
  var ter=L.filter(function(x){return x.status==='Pengganti diterima'});
  rep.kpis=[['Klaim',String(L.length)],['Pengganti diterima',String(ter.length)],['Nilai barang bermasalah',fmtN(sumArr(L,nilai))],['Masih berjalan',String(L.filter(function(x){return x.status==='Diajukan'||x.status==='Disetujui pabrik'}).length)]];
  rep.sections.push(SEC('Menurut status',['Status','Klaim','Jumlah barang','Nilai (HPP)'],['l','r','r','r'],[4,1.5,2,2.5],['Diajukan','Disetujui pabrik','Pengganti diterima','Ditolak'].map(function(s){var a=L.filter(function(x){return x.status===s});return{c:[s,String(a.length),fmtN(sumArr(a,function(x){return x.qty})),fmtN(sumArr(a,nilai))]}})));
  function grp(title,keyFn,first){var rows=rxByKey(L,keyFn).sort(function(a,b){return sumArr(b[1],nilai)-sumArr(a[1],nilai)}).map(function(g){return{c:[g[0],String(g[1].length),fmtN(sumArr(g[1],function(x){return x.qty})),fmtN(sumArr(g[1],nilai))]}});if(rows.length)rep.sections.push(SEC(title,[first,'Klaim','Jumlah barang','Nilai (HPP)'],['l','r','r','r'],[4,1.5,2,2.5],rows))}
  grp('Menurut pemasok atau pabrik',function(x){return x.pemasok},'Pemasok');
  grp('Menurut jenis masalah',function(x){return x.masalah},'Masalah');
  rep.sections.push(SEC('Daftar klaim',['No','Tanggal','Pemasok','Barang','Batch','Jml','Masalah','Status'],['l','l','l','l','l','r','l','l'],[1.5,1.3,2,2.4,1.2,.7,1.6,1.6],L.map(function(x){return{c:[x.no,fd(x.tgl),x.pemasok||'',rxStokD(D,x.kode).nama,x.batch||'-',fmtN(x.qty),x.masalah||'',x.status]}}).concat(L.length?[]:[{c:['Belum ada klaim pada periode ini.','','','','','','','']}])));
  rep.notes.push('Nilai dihitung dari jumlah dikali harga pokok saat ini. Klaim penggantian tidak mengubah stok dan jurnal otomatis; barang rusak dikeluarkan lewat Barang Keluar dan barang pengganti dicatat lewat Penerimaan.');
  return rep;
}
function rTugasRep(D,o){
  var rep=R('tugasrep','Rekap Tugas per PIC',perLabel(o));rep.divisi='General Affairs';
  var L=(D.tugas||[]).filter(function(x){return rxIn(x.tgl,o)});
  var aktif=function(x){return x.status!=='Selesai'&&x.status!=='Batal'},telat=function(x){return aktif(x)&&x.tenggat&&x.tenggat<TODAY};
  rep.kpis=[['Tugas',String(L.length)],['Selesai',String(L.filter(function(x){return x.status==='Selesai'}).length)],['Berjalan',String(L.filter(aktif).length)],['Terlambat',String(L.filter(telat).length)]];
  var rows=rxByKey(L,function(x){return x.pic}).sort(function(a,b){return b[1].length-a[1].length}).map(function(g){var a=g[1],sl=a.filter(function(x){return x.status==='Selesai'}),pr=a.length?Math.round(sumArr(a,function(x){return x.status==='Selesai'?100:(+x.progres||0)})/a.length):0;return{c:[g[0],String(a.length),String(sl.length),String(a.filter(aktif).length),String(a.filter(telat).length),pr+'%']}});
  rep.sections.push(SEC('Beban kerja per PIC',['PIC','Tugas','Selesai','Berjalan','Terlambat','Rata-rata progres'],['l','r','r','r','r','r'],[3.4,1.2,1.2,1.3,1.4,2],rows.length?rows:[{c:['Belum ada tugas pada periode ini.','','','','','']}]));
  rep.sections.push(SEC('Daftar tugas',['No','Judul','PIC','Pemberi','Tenggat','Prioritas','Status','Progres'],['l','l','l','l','l','l','l','r'],[1.4,3,1.6,1.6,1.3,1.1,1.4,1],L.sort(function(a,b){return(a.tenggat||0)-(b.tenggat||0)}).map(function(x){return{c:[x.no,x.judul||'',x.pic||'',x.pemberi||'',x.tenggat?fd(x.tenggat):'-',x.prio||'',x.status+(telat(x)?' (terlambat)':''),(x.status==='Selesai'?100:(+x.progres||0))+'%']}})));
  rep.notes.push('Tugas dihitung menurut tanggal dibuat. Tugas terlambat adalah tugas yang belum selesai dan melewati tenggat.');
  return rep;
}
rxAdd('kirimulangrep','Rekap Claim Customer (Kirim Ulang)','Warehouse','Warehouse','Pengajuan kirim ulang ke customer menurut status, alasan, dan sales, lengkap dengan HPP dan ongkir yang sudah dijurnal.',rKirimUlangRep);
rxAdd('penggantianrep','Rekap Penggantian Barang','Warehouse','Warehouse','Klaim barang salah isi, bocor, atau rusak dari pabrik menurut status, pemasok, dan jenis masalah.',rPenggantianRep);
rxAdd('tugasrep','Rekap Tugas per PIC','General Affairs','Karyawan dan GA','Beban kerja, tugas selesai, berjalan, dan terlambat untuk setiap PIC.',rTugasRep);
