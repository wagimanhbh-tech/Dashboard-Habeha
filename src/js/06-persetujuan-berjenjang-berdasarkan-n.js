/* ---------- Persetujuan berjenjang berdasarkan nominal ---------- */
function patCfg(){if(S.pat)return S.pat;var j=opnJson('pa.tier');S.pat={mgr:Math.max(0,+j.mgr||0),gm:Math.max(0,+j.gm||0)};return S.pat}
function patTotal(h){return paTotal(S.data.pengajuanItem.filter(function(x){return x.no===h.no}))}
function patSkipMgr(h){var c=patCfg();return c.mgr>0&&patTotal(h)<=c.mgr}
function patSkipGm(h){var c=patCfg();return c.gm>0&&patTotal(h)<=c.gm}
function patRoute(h){
  var r=['Accounting'];
  if(!patSkipMgr(h)){r.push('Manager Operasional');if(!patSkipGm(h))r.push('General Manager')}
  r.push('Finance (cair)');return r;
}
function viewPjTier(){
  var C=patCfg(),ro=roHere(),dis=ro?' disabled':'',msg=S.msg.patForm;
  var act=S.data.pengajuan.filter(function(h){return h.status!=='Disetujui'&&h.status!=='Ditolak'});
  var cols=[{k:'n',l:'No pengajuan',v:function(h){return h.no},nw:1},{k:'d',l:'Divisi',v:function(h){return h.divisi}},{k:'t',l:'Total',al:'r',n:1,v:patTotal,f:function(h){return rp(patTotal(h))}},{k:'s',l:'Status',v:function(h){return h.status},f:function(h){return chip(h.status,h.status==='Ditolak'?'crit':'warn')}},{k:'r',l:'Jalur persetujuan',ns:1,v:function(){return 0},f:function(h){return esc(patRoute(h).join(' → '))}}];
  if(!S.sort.pattbl)S.sort.pattbl={k:'t',d:-1};
  return'<div class="grid"><section class="card s4"><h2>Jenjang berdasarkan nominal</h2><div class="form-grid" style="grid-template-columns:1fr">'+inp('patMgr','Sampai nominal ini cukup Accounting (Rp)','type="number" min="0" step="1000" value="'+(C.mgr||'')+'" placeholder="0 = nonaktif"'+dis)+inp('patGm','Sampai nominal ini cukup Manager, tanpa GM (Rp)','type="number" min="0" step="1000" value="'+(C.gm||'')+'" placeholder="0 = nonaktif"'+dis)+'</div>'+
    '<p class="hint" style="margin:8px 0">Contoh: batas Accounting Rp 1.000.000 dan batas Manager Rp 5.000.000. Pengajuan sampai Rp 1 juta selesai setelah diperiksa Accounting, sampai Rp 5 juta berhenti di Manager Operasional, di atasnya wajib General Manager. Isi 0 untuk memakai alur lengkap seperti biasa.</p>'+
    '<div class="actions">'+(ro?'':'<button type="button" class="btn primary" data-act="pat-save">Simpan jenjang</button>')+'</div><p class="msg'+(msg&&msg.err?' err':'')+'" data-for="patForm" style="margin-top:8px">'+esc(msg?msg.t:'')+'</p></section>'+
    '<section class="card s8"><h2>Jalur pengajuan yang sedang berjalan</h2>'+table('pattbl',cols,act,{empty:'Tidak ada pengajuan yang sedang berjalan.'})+'</section></div>';
}
function patInput(t){var C=patCfg();if(t.id==='patMgr'){C.mgr=Math.max(0,num(t.value)||0);return true}if(t.id==='patGm'){C.gm=Math.max(0,num(t.value)||0);return true}return false}

/* ---------- Pencarian global (Ctrl+K) ---------- */
function gsSearch(q){
  q=String(q||'').trim().toLowerCase();if(q.length<2)return[];
  var D=S.data,out=[],has=function(a){return a.join(' ').toLowerCase().indexOf(q)>=0};
  function grp(t,tab,rows){if(rows.length&&canTab(tab))out.push({t:t,tab:tab,rows:rows.slice(0,6)})}
  var seen={},fk=[];
  D.penjualan.forEach(function(x){if(!seen[x.faktur]&&has([x.faktur,x.pelanggan,x.produk,x.hp||''])){seen[x.faktur]=1;fk.push({a:x.faktur,b:x.pelanggan+' · '+rp(x.total)+' · '+fd(x.tgl)})}});
  grp('Faktur penjualan','penjualan',fk);
  var pl={},pr=[];D.penjualan.forEach(function(x){if(x.pelanggan&&!pl[x.pelanggan]&&has([x.pelanggan,x.hp||''])){pl[x.pelanggan]=1;pr.push({a:x.pelanggan,b:x.hp||x.kota||''})}});
  grp('Pelanggan','pelanggan',pr);
  grp('Pesanan marketplace','mpsemua',D.mpp.filter(function(x){return has([x.no,x.resi,x.pelanggan,x.toko])}).map(function(x){return{a:x.no,b:(x.toko||x.ch)+' · '+(x.pelanggan||'')+(x.resi?' · '+x.resi:'')+' · '+rp(x.total),mp:1}}));
  grp('Paket dan resi','pkdaftar',D.paket.filter(function(x){return has([x.resi,x.faktur,x.pelanggan])}).map(function(x){return{a:x.resi||x.faktur,b:(x.pelanggan||'')+' · '+x.status}}));
  grp('Purchase Order','po',D.po.filter(function(x){return has([x.no,x.pemasok,x.kode])}).map(function(x){return{a:x.no,b:x.pemasok+' · '+x.status}}));
  grp('Pengajuan anggaran','pjdaftar',D.pengajuan.filter(function(x){return has([x.no,x.divisi,x.pemohon])}).map(function(x){return{a:x.no,b:x.divisi+' · '+x.pemohon+' · '+x.status}}));
  grp('Barang','stok',D.stok.filter(function(x){return has([x.kode,x.nama])}).map(function(x){return{a:x.nama,b:x.kode+' · stok '+nf.format(x.stok)}}));
  grp('Pemasok','pemasok',D.pemasok.filter(function(x){return has([x.nama,x.telp||''])}).map(function(x){return{a:x.nama,b:x.telp||''}}));
  return out;
}
function gsOpen(){
  var b=$('gsBox');if(!b){b=document.createElement('div');b.id='gsBox';b.className='gsbk';b.innerHTML='<div class="gsm" role="dialog" aria-modal="true" aria-label="Pencarian global"><div class="actions" style="flex-wrap:nowrap"><input id="gsQ" type="search" placeholder="Cari faktur, pelanggan, resi, PO, barang..." autocomplete="off"><button type="button" class="btn" data-act="scan" data-t="gs" title="Pindai barcode">Pindai</button></div><div id="gsRes" class="gsres"><p class="hint" style="padding:14px">Ketik minimal 2 huruf. Hasil hanya dari menu yang boleh Anda buka.</p></div></div>';document.body.appendChild(b)}
  b.hidden=false;var i=$('gsQ');i.value='';$('gsRes').innerHTML='<p class="hint" style="padding:14px">Ketik minimal 2 huruf. Hasil hanya dari menu yang boleh Anda buka.</p>';i.focus();
}
function gsClose(){var b=$('gsBox');if(b)b.hidden=true}
function gsRender(){
  var q=$('gsQ').value,R=gsSearch(q),box=$('gsRes');
  if(q.trim().length<2){box.innerHTML='<p class="hint" style="padding:14px">Ketik minimal 2 huruf.</p>';return}
  box.innerHTML=R.length?R.map(function(g){return'<div class="gsg"><div class="gst">'+esc(g.t)+' <a href="#'+g.tab+'" data-act="gs-go" data-tab="'+g.tab+'" data-q="'+esc(q)+'">lihat semua</a></div>'+g.rows.map(function(r){return'<button type="button" class="gsr" data-act="gs-go" data-tab="'+g.tab+'" data-q="'+esc(r.a)+'"'+(r.mp?' data-mp="1"':'')+'><b>'+esc(r.a)+'</b><span>'+esc(r.b)+'</span></button>'}).join('')+'</div>'}).join(''):'<p class="empty" style="padding:14px">Tidak ada hasil untuk "'+esc(q)+'".</p>';
}
function gsGo(t){
  var q=t.dataset.q||'',tab=t.dataset.tab;gsClose();S.q=q;var f=$('fQ');if(f)f.value=q;mpS().q=q;S.limit={};
  if(location.hash==='#'+tab)renderView();else location.hash='#'+tab;
  renderKpis&&renderKpis();
}

/* ---------- Laporan terjadwal (email bulanan lewat Apps Script) ---------- */
function ljCfg(){if(S.ljc)return S.ljc;var j=opnJson('lap.jadwal');S.ljc={aktif:!!j.aktif,harian:!!j.harian,email:String(j.email||''),hari:Math.max(1,Math.min(28,+j.hari||1))};return S.ljc}
function viewLapJadwal(){
  var C=ljCfg(),ro=roHere(),dis=ro?' disabled':'',msg=S.msg.ljForm;
  var pm=mtStr(new Date(TODAY.getFullYear(),TODAY.getMonth()-1,1)),A=mtActual(pm),pi=S.data.piutang.filter(function(p){return sisaPiut(p)>0}),tl=pi.filter(function(p){return late(p)>0});
  var rows=[['Penjualan (faktur)',rp(A.jual)],['Jumlah faktur',nf.format(A.trx)],['HPP',rp(A.hpp)],['Beban (gaji, marketing, operasional)',rp(A.gaji+A.mkt+A.ops)],['Piutang beredar saat ini',rp(sum(pi,sisaPiut))],['Piutang lewat jatuh tempo',rp(sum(tl,sisaPiut))]];
  return'<div class="grid"><section class="card s6"><h2>Laporan terjadwal lewat email</h2><div style="display:flex;align-items:center;gap:8px;margin:8px 0"><input type="checkbox" id="ljAktif"'+(C.aktif?' checked':'')+dis+'><label for="ljAktif" style="display:inline">Kirim ringkasan bulan lalu setiap bulan</label></div><div style="display:flex;align-items:center;gap:8px;margin:8px 0"><input type="checkbox" id="ljHarian"'+(C.harian?' checked':'')+dis+'><label for="ljHarian" style="display:inline">Kirim ringkasan harian pukul 07.00 (paket gagal antar, Non COD belum direkon, stok GA menipis)</label></div>'+
    '<div class="form-grid" style="grid-template-columns:1fr">'+inp('ljEmail','Email tujuan (pisahkan dengan koma)','value="'+esc(C.email)+'" placeholder="direktur@perusahaan.com, finance@perusahaan.com"'+dis)+inp('ljHari','Dikirim setiap tanggal (1 sampai 28)','type="number" min="1" max="28" value="'+C.hari+'"'+dis)+'</div>'+
    '<div class="actions" style="margin-top:10px">'+(ro?'':'<button type="button" class="btn primary" data-act="lj-save">Simpan jadwal</button>')+'</div><p class="msg'+(msg&&msg.err?' err':'')+'" data-for="ljForm" style="margin-top:8px">'+esc(msg?msg.t:'')+'</p>'+
    '<h3 style="margin:14px 0 6px;font-size:14px">Pasang pengirim (sekali saja)</h3><ol class="hint" style="padding-left:18px;margin:0"><li>Pastikan Code.gs terbaru sudah ditempel di Apps Script dan di-deploy ulang.</li><li>Di editor Apps Script, pilih fungsi <b>pasangJadwalLaporan</b>, tekan Jalankan, lalu setujui izin kirim email.</li><li>Untuk mencoba tanpa menunggu tanggalnya, jalankan <b>kirimLaporanUji</b>.</li><li>Untuk berhenti, jalankan <b>hapusJadwalLaporan</b>.</li></ol></section>'+
    '<section class="card s6"><h2>Isi email (pratinjau, '+esc(mtLabel(pm))+')</h2><ul class="lst">'+rows.map(function(r){return'<li><div class="a"><b>'+esc(r[0])+'</b></div><span class="mono">'+r[1]+'</span></li>'}).join('')+'</ul><p class="hint" style="margin-top:8px">Email juga memuat pendapatan, HPP, beban, dan laba bersih menurut jurnal. Dasbor tidak mengirim email sendiri. Pengirimnya skrip Apps Script di akun Google Anda, jadi berjalan walau dasbor tidak dibuka.</p></section></div>';
}
function ljInput(t){var C=ljCfg();if(t.id==='ljHarian'){C.harian=t.checked;return true}if(t.id==='ljAktif'){C.aktif=t.checked;return true}if(t.id==='ljEmail'){C.email=t.value;return true}if(t.id==='ljHari'){C.hari=Math.max(1,Math.min(28,+t.value||1));return true}return false}

/* ---------- Input Cepat: menu besar untuk HP ---------- */
var QK_TILES=[
 ['penjualan','Catat penjualan','Buka form POS penjualan','M3 5h2l2 10h10l2-7H7M9 19a1 1 0 100 2 1 1 0 000-2zM17 19a1 1 0 100 2 1 1 0 000-2z'],
 ['fpproses','Proses paket','Kemas dan siapkan pesanan','M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5'],
 ['pklacak','Lacak resi','Cek posisi dan status paket','M12 21s-7-5.2-7-11a7 7 0 0114 0c0 5.8-7 11-7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z'],
 ['pkclaim','Input claim paket','Laporkan paket rusak atau hilang','M12 3l9 16H3L12 3zM12 10v4M12 17h.01'],
 ['terima','Terima barang','Catat barang masuk gudang','M4 7l8-4 8 4v10l-8 4-8-4V7zM12 11v10M4 7l8 4 8-4'],
 ['keluar','Barang keluar','Catat pengeluaran barang','M4 7l8-4 8 4v10l-8 4-8-4V7zM9 12h6M12 9l3 3-3 3'],
 ['opname','Stok opname','Hitung stok fisik','M5 4h14v16H5zM9 9h6M9 13h6M9 17h3'],
 ['kas','Kas dan bank','Catat uang masuk dan keluar','M3 7h18v12H3zM3 11h18M7 15h3'],
 ['petty','Kas kecil','Catat pengeluaran harian','M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v10M9.5 9.5C9.5 8.4 10.6 8 12 8s2.5.6 2.5 1.8c0 2.4-5 1.2-5 3.7 0 1.2 1.1 1.8 2.5 1.8s2.5-.5 2.5-1.7'],
 ['pjbuat','Ajukan anggaran','Buat pengajuan pembelian atau biaya','M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6'],
 ['crm','Follow-up pelanggan','Hubungi pelanggan yang lama tidak membeli','M4 5h16v11H8l-4 4V5zM8 9h8M8 12h5'],
 ['mprekon','Cek pencairan','Pesanan marketplace yang belum cair','M3 7h18v12H3zM3 11h18M16 15h2']
];
function viewInputCepat(){
  var T=QK_TILES.filter(function(t){return canTab(t[0])});
  return'<div class="grid"><section class="card s12"><h2>Input cepat</h2><p class="hint">Pintasan ke pekerjaan yang paling sering dilakukan dari HP. Hanya menu yang boleh Anda buka yang tampil. Tambahkan halaman ini ke layar utama HP agar bisa dibuka seperti aplikasi.</p>'+
    '<div class="qk">'+T.map(function(t){return'<a class="qkt" href="#'+t[0]+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+t[3]+'"/></svg><b>'+esc(t[1])+'</b><span>'+esc(t[2])+'</span></a>'}).join('')+'</div>'+(T.length?'':'<p class="empty">Belum ada menu yang bisa dibuka dengan peran Anda.</p>')+'</section></div>';
}

/* ---------- Import Masal Penjualan (Kasir Penjualan, menu Umum) ---------- */
var ISL_HEAD=['NO','TANGGAL ORDER','TANGGAL KIRIM','TANGGAL DITERIMA','SUMBER IKLAN','NOMOR RESI','NAMA','NO.HP','PROVINSI','KOTA','KECAMATAN','ALAMAT LENGKAP','KODE POS','NAMA PRODUK','QTY','HARGA PRODUK','ONGKIR','POT. ONGKIR','TOTAL PEMBAYARAN','METODE PEMBAYARAN','EKSPEDISI','PLATFORM','NAMA CS/CRM','DIVISI','KETERANGAN'];
function islSt(){return S.isl||(S.isl={raw:null,file:'',map:{},harga:'baris',tgl:'order',ppn:S.ppnDefault==='Tidak'?'Tidak':'Ya',akun:'1200',skipStok:false,dup:false,plan:null,msg:'',err:false})}
function islNorm(s){return String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function islCell(r,i){return i>=0&&r[i]!=null?String(r[i]).trim():''}
function islDate(v){
  if(v==null||v==='')return null;
  if(v instanceof Date)return v;
  var d=typeof v==='number'?pdate(v):pdateId(v);return d&&!isNaN(d)?d:null;
}
function islHp(v){var d=String(v==null?'':v).replace(/[^0-9]/g,'');if(!d)return'';if(d.indexOf('62')===0)return'0'+d.slice(2);return d.charAt(0)==='0'?d:'0'+d}
function islKurir(s){
  var n=islNorm(s).replace(/ /g,'');if(!n)return'';
  if(/^jne/.test(n))return'JNE';if(/^(jnt|jtexpress|jandt|jt)/.test(n))return'J&T Express';if(/sicepat/.test(n))return'SiCepat';if(/anteraja/.test(n))return'AnterAja';if(/^pos/.test(n))return'Pos Indonesia';
  return String(s).trim();
}
function islMatch(nama){
  var I=islSt(),n=islNorm(nama);if(!n)return{k:'',why:'nama produk kosong'};
  var mk=I.map[n.replace(/ /g,'')];if(mk&&stokOf(mk))return{k:mk};
  var st=S.data.stok,ex=st.filter(function(s){return islNorm(s.nama)===n||islNorm(s.kode)===n});if(ex.length===1)return{k:ex[0].kode};
  var tk=n.split(' '),c=st.filter(function(s){var t=' '+islNorm(s.nama)+' ';return tk.every(function(w){return t.indexOf(' '+w+' ')>=0})});
  if(c.length===1)return{k:c[0].kode};
  if(c.length>1){var L=function(s){return islNorm(s.nama).split(' ').length},b=c.slice().sort(function(x,y){return L(x)-L(y)});if(L(b[0])<L(b[1]))return{k:b[0].kode}}
  var inp=' '+n+' ',c2=st.filter(function(s){var t=islNorm(s.nama).split(' ').filter(function(w){return w!=='isi'&&w!=='kapsul'});return t.length&&t.every(function(w){return inp.indexOf(' '+w+' ')>=0})});
  if(c2.length===1)return{k:c2[0].kode};
  var pr=prResolve(nama,S.data.stok);if(pr.s&&!pr.many)return{k:pr.s.kode};
  return{k:'',why:(c.length>1||c2.length>1)?'cocok dengan lebih dari satu barang':'tidak ada di sheet Stok'};
}
function islHead(rows){
  for(var i=0;i<Math.min((rows||[]).length,40);i++){var hn=(rows[i]||[]).map(mpN);if((hn.indexOf('namaproduk')>=0||hn.indexOf('produk')>=0)&&(hn.indexOf('qty')>=0||hn.indexOf('jumlah')>=0))return i}
  return-1;
}
async function islRead(file){
  var I=islSt();I.raw=null;I.plan=null;I.msg='';I.err=false;
  try{
    var sheets=/\.csv$/i.test(file.name)?[parseCsv(await file.text())]:(function(o){return Object.keys(o).map(function(k){return o[k]})})(await readXlsxAll(await file.arrayBuffer())),R=null,h=-1;
    for(var i=0;i<sheets.length&&h<0;i++){h=islHead(sheets[i]);if(h>=0)R=sheets[i]}
    if(h<0){for(var q=0;q<sheets.length;q++){var kd=detectKind(sheets[q]);if(/^Pengiriman/.test(kd||''))throw new Error('Ini file data pengiriman dari platform (KiriminAja, BAC, atau JNE CSS). Unggah lewat Master Data, Impor Data: faktur penjualan, piutang, jurnal, dan rincian (sales, alamat, metode COD atau Non COD, ekspedisi) dibuat otomatis dari file itu. Import Masal ini khusus template Format Import Masal Penjualan.')}throw new Error('Kolom NAMA PRODUK dan QTY tidak ditemukan. Pakai template Format Import Masal Penjualan.')}
    var c=mpCols(R[h],{no:['no','nomor'],tglO:['tanggalorder','tglorder','tanggal'],tglK:['tanggalkirim','tglkirim'],tglT:['tanggalditerima','tglditerima','tanggalterima'],iklan:['sumberiklan'],resi:['nomorresi','noresi','resi'],nama:['nama','namacustomer','namapelanggan'],hp:['nohp','nomorhp','hp'],prov:['provinsi'],kota:['kota','kabupaten'],kec:['kecamatan'],alamat:['alamatlengkap','alamat'],pos:['kodepos'],produk:['namaproduk','produk'],qty:['qty','jumlah'],harga:['hargaproduk','harga'],ong:['ongkir'],pot:['potongkir','potonganongkir'],total:['totalpembayaran','total'],met:['metodepembayaran','metode'],eksp:['ekspedisi','kurir'],plat:['platform'],cs:['namacscrm','namacs','cs'],div:['divisi'],ket:['keterangan','catatan']}),out=[];
    for(var j=h+1;j<R.length;j++){
      var r=R[j]||[],produk=islCell(r,c.produk),qty=mpNum(r[c.qty]);
      if(!produk&&!qty&&!islCell(r,c.nama))continue;
      out.push({row:j+1,no:islCell(r,c.no),tglO:islDate(r[c.tglO]),tglK:islDate(r[c.tglK]),tglT:islDate(r[c.tglT]),iklan:islCell(r,c.iklan),resi:islCell(r,c.resi).toUpperCase().replace(/\s+/g,''),nama:islCell(r,c.nama),hp:islHp(r[c.hp]),prov:islCell(r,c.prov),kota:islCell(r,c.kota),kec:islCell(r,c.kec),alamat:islCell(r,c.alamat),pos:islCell(r,c.pos).replace(/\D/g,'').slice(0,5),produk:produk,qty:Math.round(qty),harga:mpNum(r[c.harga]),ong:mpNum(r[c.ong]),pot:mpNum(r[c.pot]),total:c.total>=0&&r[c.total]!==''&&typeof r[c.total]==='number'?r[c.total]:null,met:islCell(r,c.met),eksp:islCell(r,c.eksp),plat:islCell(r,c.plat),cs:islCell(r,c.cs),div:islCell(r,c.div),ket:islCell(r,c.ket)});
    }
    if(!out.length)throw new Error('Tidak ada baris data di file ini.');
    I.raw=out;I.file=file.name;
  }catch(e){I.msg=(e&&e.message)||'File tidak bisa dibaca.';I.err=true}
  renderView();
}
function islGroups(){
  var I=islSt(),G=[],ix={},last=null;
  (I.raw||[]).forEach(function(r){
    var g;
    if(r.no!==''){g=ix['n|'+r.no]||(ix['n|'+r.no]=(G.push({rows:[]}),G[G.length-1]))}
    else if(!r.nama&&last)g=last;
    else{var k='x|'+islNorm(r.nama)+'|'+(r.tglO?iso(r.tglO):'')+'|'+r.hp;g=ix[k]||(ix[k]=(G.push({rows:[]}),G[G.length-1]))}
    g.rows.push(r);last=g;
  });
  return G;
}
function islPlan(){
  var I=islSt();if(I.plan)return I.plan;
  var si=salesInfo(),G=islGroups(),used={};
  S.data.paket.forEach(function(p){if(p.resi)used[p.resi]=1});
  var dupKey={};S.data.penjualan.forEach(function(x){if(x.tgl)dupKey[islNorm(x.pelanggan)+'|'+iso(x.tgl)+'|'+islNorm(x.produk)+'|'+x.qty]=1});
  var keys=['penjualan','jurnal','mutasi','paket','piutang','kas','lacak','pesanan'],snap={},stokSnap=S.data.stok.map(function(p){return[p,p.stok]});
  keys.forEach(function(k){snap[k]=S.data[k]});
  var apps={},ups=[],ok=0,tot=0,unm={},nPes=0;
  try{
    G.forEach(function(g,gi){
      var h=g.rows.find(function(r){return r.nama})||g.rows[0],errs=[],items=[];
      g.no=h.no||('#'+(gi+1));g.nama=h.nama;g.hp=h.hp;
      g.tglO=h.tglO;g.tglK=g.rows.reduce(function(a,r){return a||r.tglK},null);g.tglT=g.rows.reduce(function(a,r){return a||r.tglT},null);
      g.resi=g.rows.reduce(function(a,r){return a||r.resi},'');
      var tgl=I.tgl==='kirim'?(g.tglK||g.tglO):(g.tglO||g.tglK);g.tgl=tgl;
      if(!h.nama)errs.push('Nama kosong');
      if(String(h.hp).replace(/\D/g,'').length<8)errs.push('No HP tidak valid');
      if(!tgl)errs.push('Tanggal order kosong');
      var ong=Math.max.apply(null,g.rows.map(function(r){return r.ong||0})),pot=Math.max.apply(null,g.rows.map(function(r){return r.pot||0}));
      g.rows.forEach(function(r){
        if(!(r.qty>0)){errs.push('Qty baris '+r.row+' tidak valid');return}
        if(prParts(r.produk).length>1){
          var pr=prParse(r.produk,S.data.stok,r.qty);
          if(pr.unk.length||!pr.items.length){var bad=pr.unk[0]||r.produk;errs.push('Produk "'+bad+'" tidak cocok dengan barang di sheet Stok');unm[islNorm(bad).replace(/ /g,'')]=bad;return}
          var tot=r.harga>=0?(I.harga==='satuan'?r.harga*r.qty:r.harga):0,wt=pr.items.reduce(function(a,z){return a+(z.s.hjual||1)*z.q},0)||1;
          pr.items.forEach(function(z){items.push({kode:z.s.kode,qty:z.q,harga:tot*((z.s.hjual||1)*z.q)/wt/z.q,bonus:''})});return;
        }
        var m=islMatch(r.produk);
        if(!m.k){errs.push('Produk "'+r.produk+'" '+(m.why||'tidak cocok'));unm[islNorm(r.produk).replace(/ /g,'')]=r.produk;return}
        if(!(r.harga>=0)){errs.push('Harga baris '+r.row+' tidak valid');return}
        items.push({kode:m.k,qty:r.qty,harga:I.harga==='satuan'?r.harga:r.harga/r.qty,bonus:''});
      });
      g.items=items;g.label=items.map(function(x){var s=stokOf(x.kode);return x.qty+'x '+(s?s.nama:x.kode)}).join(', ');
      var met=/non/i.test(h.met)?'rekon':/cod/i.test(h.met)?'cod':'rekon',eksp=islKurir(h.eksp);
      g.met=met;g.eksp=eksp;
      var o={tgl:tgl,pel:h.nama,hp:h.hp,prov:h.prov,kota:h.kota,kec:h.kec,pos:h.pos,alamat:h.alamat,met:met,eksp:eksp,ong:Math.max(0,ong-pot),dis:0,noPpn:I.ppn==='Tidak',ak:I.akun,gud:GUDANG0,items:items,sales:h.cs||si.nama||'',divisi:h.div||si.divisi||'',skipStok:I.skipStok,
        cat:[g.rows.map(function(r){return r.ket}).filter(function(k){return k&&k!=='-'})[0],h.iklan&&h.iklan!=='-'?'Sumber iklan: '+h.iklan:'',h.plat&&h.plat!=='-'?'Platform: '+h.plat:'','Impor masal'].filter(Boolean).join(' · ')};
      if(!errs.length&&!I.dup){
        if(g.resi&&used[g.resi])errs.push('__dup:Resi '+g.resi+' sudah ada');
        else if(items.every(function(x){var s=stokOf(x.kode);return dupKey[islNorm(h.nama)+'|'+iso(tgl)+'|'+islNorm(s.nama)+'|'+x.qty]}))errs.push('__dup:Pesanan sama sudah ada di Penjualan');
      }
      var dup=errs.filter(function(e){return e.indexOf('__dup:')===0});g.dup=dup.length?dup[0].slice(6):'';errs=errs.filter(function(e){return e.indexOf('__dup:')!==0});
      if(!errs.length&&!g.dup&&!g.resi&&!g.tglK&&!psMissing()){
        var qno=nextNo(S.data.pesanan,'no','SO-'+TODAY.getFullYear()+'-',4),pr=pesananRow(o,'Perlu Dikemas',qno);
        S.data.pesanan=S.data.pesanan.concat([pr]);(apps.Pesanan||(apps.Pesanan=[])).push(pr);
        g.so=qno;g.toPes=true;g.faktur='';g.gross=ordT({item:pr.item,diskon:0,ppn:pr.ppn,ongkir:pr.ongkir}).gross;ok++;nPes++;tot+=g.gross;g.sp=null;g.selisih=0;
      }else if(!errs.length&&!g.dup){
        var sp=saleSpec(o);
        if(sp.err)errs.push(sp.err);
        else{
          sp.apps.forEach(function(a){S.data[SCHEMA[a[0]].key]=S.data[SCHEMA[a[0]].key].concat(a[1])});
          sp.ups.forEach(function(u){u.obj[u.field]=u.value});
          var pk=[];
          if(g.resi&&KURIR.indexOf(eksp)>=0){
            var t0=g.tglK||tgl,done=!!g.tglT;
            sp.apps.push(['Paket',[{tgl:t0,resi:g.resi,faktur:sp.faktur,pelanggan:h.nama,tujuan:h.kota||h.alamat,kurir:eksp,layanan:LAYANAN[0],berat:0,ongkir:Math.max(0,ong-pot),status:done?'Diterima':'Dikirim',est:pkEst(t0,LAYANAN[0]),tglTerima:g.tglT||null,penerima:done?h.nama:'',tanggung:ong>0?'Pelanggan':'Perusahaan',ket:'Impor masal '+g.no}]]);
            var lc=[{tgl:t0,resi:g.resi,status:'Dikirim',lokasi:'Gudang',ket:'Impor masal untuk faktur '+sp.faktur+'.'}];if(done)lc.push({tgl:g.tglT,resi:g.resi,status:'Diterima',lokasi:'Penerima',ket:'Diterima oleh '+h.nama+'.'});
            sp.apps.push(['Lacak',[lc[0]].concat(lc.slice(1))]);
            S.data.paket=S.data.paket.concat(sp.apps[sp.apps.length-2][1]);used[g.resi]=1;
          }
          sp.apps.forEach(function(a){(apps[a[0]]||(apps[a[0]]=[])).push.apply(apps[a[0]],a[1])});
          sp.ups.forEach(function(u){ups.push(u)});
          g.faktur=sp.faktur;g.gross=sp.T.gross;g.sp=sp;ok++;tot+=sp.T.gross;
          var tr=g.rows.find(function(r){return r.total!=null&&r.total>0});g.selisih=tr&&Math.abs(tr.total-sp.T.gross)>1&&g.rows.length===1?sp.T.gross-tr.total:0;
        }
      }
      g.errs=errs;
    });
  }finally{
    keys.forEach(function(k){S.data[k]=snap[k]});stokSnap.forEach(function(z){z[0].stok=z[1]});
  }
  var seen={},dedupe=[];ups.slice().reverse().forEach(function(u){var k=(u.obj.kode||u.obj._row)+'|'+u.sheet+'|'+u.field;if(!seen[k]){seen[k]=1;dedupe.push(u)}});dedupe.reverse();
  var arr=Object.keys(apps).map(function(k){return[k,apps[k]]});
  I.plan={nPes:nPes,G:G,apps:arr,ups:dedupe,ok:ok,tot:tot,bad:G.filter(function(g){return g.errs&&g.errs.length}).length,dup:G.filter(function(g){return g.dup}).length,unm:unm};
  return I.plan;
}
function islCardHtml(){
  var I=islSt(),ro=roHere(),dis=ro?' disabled':'',P=I.raw?islPlan():null;
  var opts='<div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(340px,1fr));margin-top:10px">'+
    sel('islTgl','Tanggal faktur memakai','<option value="order"'+(I.tgl==='order'?' selected':'')+'>Tanggal order</option><option value="kirim"'+(I.tgl==='kirim'?' selected':'')+'>Tanggal kirim</option>')+
    sel('islHarga','Kolom HARGA PRODUK adalah','<option value="baris"'+(I.harga==='baris'?' selected':'')+'>Harga total baris (qty sudah termasuk)</option><option value="satuan"'+(I.harga==='satuan'?' selected':'')+'>Harga satuan (dikali qty)</option>')+
    sel('islPpn','PPN','<option value="Ya"'+(I.ppn==='Ya'?' selected':'')+'>Harga sebelum PPN, tambahkan PPN</option><option value="Tidak"'+(I.ppn==='Tidak'?' selected':'')+'>Tanpa PPN (harga sudah final)</option>')+
    '<p class="hint" style="grid-column:1/-1;margin:0">Non COD menjadi piutang dan dikonfirmasi Finance di menu Finance, Rekonsiliasi Non COD. Baris tanpa nomor resi masuk ke Fulfillment sebagai pesanan Perlu Dikemas; tanggal kirim dan resi diisi Fulfillment, tanggal diterima diisi Monitoring Paket.</p>'+'</div>'+
    '<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px"><label for="islSkip" style="display:flex;align-items:center;gap:6px"><input id="islSkip" type="checkbox"'+(I.skipStok?' checked':'')+dis+'> Abaikan pengecekan stok (stok boleh minus)</label><label for="islDup" style="display:flex;align-items:center;gap:6px"><input id="islDup" type="checkbox"'+(I.dup?' checked':'')+dis+'> Impor juga yang terdeteksi duplikat</label></div>';
  var head='<div class="cardhead ctl"><h2>Import Masal Penjualan</h2><div class="actions"><button type="button" class="btn" data-act="isl-tpl">Unduh template (.xlsx)</button>'+(ro?'':'<label class="btn primary" for="islFile" style="cursor:pointer">Pilih file Excel / CSV</label><input id="islFile" type="file" accept=".xlsx,.csv" hidden>')+'</div></div>'+
    '<p class="hint">Isi template Format Import Masal Penjualan (satu baris per produk, nomor yang sama berarti satu pesanan), lalu unggah. Pesanan yang sudah ada nomor resi menjadi faktur penjualan lengkap (piutang, jurnal, HPP, mutasi stok, paket). Pesanan tanpa resi masuk ke Fulfillment untuk dikemas dan dikirim.</p>';
  var msg=I.msg?'<p class="msg'+(I.err?' err':'')+'" style="margin-top:8px">'+esc(I.msg)+'</p>':'';
  if(!P)return'<section class="card s12" id="islBox">'+head+opts+msg+'</section>';
  var map=Object.keys(P.unm).length?'<div class="banner warn" style="margin:12px 0;display:block"><b>Pencocokan produk</b><p class="hint" style="margin:4px 0 8px">Nama produk berikut belum cocok dengan sheet Stok. Pilih barang yang dimaksud.</p><div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">'+Object.keys(P.unm).map(function(k){return'<label for="islMap_'+esc(k)+'" class="pf">'+esc(P.unm[k])+'<select id="islMap_'+esc(k)+'"><option value="">- pilih barang -</option>'+S.data.stok.map(function(s){return'<option value="'+esc(s.kode)+'">'+esc(s.nama)+'</option>'}).join('')+'</select></label>'}).join('')+'</div></div>':'';
  var cols=[{k:'n',l:'No / pesanan',v:function(g){return g.no},f:function(g){return'<b>'+esc(g.no)+'</b><br><small class="dim">'+esc(g.tgl?fd(g.tgl):'-')+'</small>'}},{k:'p',l:'Pelanggan',v:function(g){return g.nama||''},f:function(g){return esc(g.nama||'-')+'<br><small class="dim">'+esc(g.hp||'')+'</small>'}},
    {k:'b',l:'Produk',v:function(g){return g.label||''},f:function(g){return esc(g.label||'-')+(g.resi?'<br><small class="dim">'+esc(g.eksp||'')+' '+esc(g.resi)+'</small>':'')}},{k:'t',l:'Total faktur',al:'r',n:1,v:function(g){return g.gross||0},f:function(g){return g.gross!=null?rp(g.gross)+(g.selisih?'<br><small class="dim" title="Beda dari kolom TOTAL PEMBAYARAN">selisih '+rp(g.selisih)+'</small>':''):'-'}},
    {k:'s',l:'Status',v:function(g){return g.errs&&g.errs.length?'0':g.dup?'1':'2'},f:function(g){return g.errs&&g.errs.length?chip('Ditolak','crit')+'<br><small class="dim">'+esc(g.errs.slice(0,2).join('; '))+'</small>':g.dup?chip('Duplikat','warn')+'<br><small class="dim">'+esc(g.dup)+'</small>':chip('Siap','ok')+'<br><small class="dim">'+(g.toPes?'Pesanan '+esc(g.so)+' ke Fulfillment':esc(g.faktur||''))+'</small>'}}];
  if(!S.sort.islt)S.sort.islt={k:'s',d:1};
  return'<section class="card s12" id="islBox">'+head+opts+msg+map+
    '<div class="sumline" style="margin-top:12px"><span>File <b>'+esc(I.file)+'</b></span><span><b>'+P.ok+'</b> siap diimpor, total <b>'+rp(P.tot)+'</b></span><span><b>'+P.bad+'</b> ditolak</span><span><b>'+P.dup+'</b> duplikat dilewati</span></div>'+
    table('islt',cols,P.G,{empty:'Tidak ada data.'})+
    '<div class="actions" style="margin-top:12px">'+(ro?'':'<button type="button" class="btn primary" data-act="isl-save"'+(P.ok&&!S.busy?'':' disabled')+'>Simpan '+P.ok+' pesanan</button>')+'<button type="button" class="btn" data-act="isl-clear">Bersihkan</button></div>'+
    '<p class="hint" style="margin-top:8px">Pesanan ditolak tidak ikut disimpan, perbaiki di file lalu unggah ulang atau pilih pencocokan produk di atas. Stok berkurang dan jurnal diposting saat disimpan, jadi periksa pratinjau lebih dulu. Pesanan dengan sales dan divisi dari kolom NAMA CS/CRM dan DIVISI.</p></section>';
}
function islChange(t){
  var I=islSt(),m;
  if(t.id==='islFile'){var f=t.files&&t.files[0];if(f)islRead(f);t.value='';return true}
  if(t.id==='islTgl'){I.tgl=t.value;I.plan=null;renderView();return true}
  if(t.id==='islHarga'){I.harga=t.value;I.plan=null;renderView();return true}
  if(t.id==='islPpn'){I.ppn=t.value;I.plan=null;renderView();return true}
  if(t.id==='islAkun'){I.akun=t.value;I.plan=null;renderView();return true}
  if(t.id==='islSkip'){I.skipStok=t.checked;I.plan=null;renderView();return true}
  if(t.id==='islDup'){I.dup=t.checked;I.plan=null;renderView();return true}
  if((m=t.id.match(/^islMap_(.+)$/))){I.map[m[1]]=t.value;I.plan=null;renderView();return true}
  return false;
}
async function islTemplate(){
  var ex=[1,iso(TODAY),iso(TODAY),'','MALL','','Nama Pelanggan','081234567890','Jawa Barat','Bogor','Tajurhalang','Alamat lengkap pembeli','16320',(S.data.stok[0]&&S.data.stok[0].nama)||'Nama produk',1,(S.data.stok[0]&&S.data.stok[0].hjual)||100000,10000,10000,'','NON COD','JNE','KA','Nama CS','CS','-'];
  await saveFile('Format_Import_Masal_Penjualan.xlsx',xlsxBuild([{name:'Form',rows:[ISL_HEAD,ex]},{name:'Keterangan',rows:[['BARANG']].concat(S.data.stok.map(function(s){return[s.nama]}))}]));
}
function islSave(){
  if(S.busy||roBlock())return;
  var P=islPlan();if(!P.ok)return;
  var I=islSt();
  commit('islForm',{appends:P.apps,updates:P.ups,ok:P.ok+' pesanan diimpor ('+(P.ok-(P.nPes||0))+' faktur langsung, '+(P.nPes||0)+' masuk Fulfillment), total '+rp(P.tot)+'.',after:function(){I.raw=null;I.plan=null;I.msg=P.ok+' pesanan berhasil diimpor.';I.err=false;renderView()}});
}

/* ----- Rekonsiliasi Non COD (Finance) ----- */
function nnRows(){
  var SM=shipMap(),pm={};(S.data.piutang||[]).forEach(function(p){if(sisaPiut(p)>0.5)pm[p.faktur]=p});
  var seen={},out=[];
  S.data.penjualan.forEach(function(x){
    if(x.metode!=='Non COD'||x.status!=='Belum Lunas'||!pm[x.faktur]||seen[x.faktur])return;
    seen[x.faktur]=1;var pi=pm[x.faktur];
    out.push({faktur:x.faktur,tgl:x.tgl,pel:x.pelanggan,sales:x.sales||'',pi:pi,sisa:sisaPiut(pi),ship:SM[x.faktur]});
  });
  return out;
}
function nnSel(){return S.nnSel||(S.nnSel={})}
function nnfRows(){
  var o=nxS().nn,c=nxCsv(o&&o.txt);if(!c)return[];
  var ci={fak:c.col('nofaktur','faktur','noinvoice','invoice'),resi:c.col('noresi','resi','awb','nomorresi'),jml:c.col('jumlahditerima','danamasuk','dicairkan','jumlahcair','settlement','transfer','jumlah'),fee:c.col('biayaadmin','biayaplatform','biayalayanan','fee','biaya','potongan','komisi'),tgl:c.col('tglcair','tanggalcair','tanggal','tgl')};
  if((ci.fak<0&&ci.resi<0)||ci.jml<0)return null;
  var open={};nnRows().forEach(function(x){open[x.faktur]=x});
  var rem={},seen={};
  return c.rows.map(function(r,i){
    var fk=ci.fak>=0?nxG(r,ci.fak):'',resi=ci.resi>=0?nxG(r,ci.resi).toUpperCase():'',jml=Math.round(num(nxG(r,ci.jml))),fee=ci.fee>=0?Math.round(num(nxG(r,ci.fee))):0,tgl=(ci.tgl>=0&&nxDate(nxG(r,ci.tgl)))||TODAY;
    if(!fk&&resi){var pk=S.data.paket.find(function(p){return String(p.resi).toUpperCase()===resi});fk=pk?pk.faktur:''}
    var key=fk||resi,gross=jml+fee,st,note='',apply=0,pi=fk?S.data.piutang.find(function(p){return p.faktur===fk}):null,x=open[fk],sisa=0;
    if(x){if(rem[fk]===undefined)rem[fk]=x.sisa;sisa=rem[fk]}
    if(!key||!(jml>0))st='Tidak valid';
    else if(seen[key])st='Dobel';
    else if(!pi){st='Tidak ditemukan';note='Faktur atau resi tidak ada di data piutang'}
    else if(sisaPiut(pi)<=0.5){st='Sudah lunas'}
    else if(!x){st='Bukan Non COD';note='Faktur ini COD, rekon lewat Rekonsiliasi COD'}
    else{var d=gross-sisa;if(Math.abs(d)<=1){st='Cocok';apply=gross}else if(d>1){st='Lebih bayar';note='Lebih '+rp(d)+' dari sisa tagihan'}else{st='Kurang bayar';apply=gross;note='Kurang '+rp(-d)+' dari sisa tagihan'}}
    seen[key]=1;if(apply>0)rem[fk]-=apply;
    return{i:i,faktur:fk,resi:resi,jml:jml,fee:fee,gross:gross,tgl:tgl,st:st,note:note,apply:apply,x:x,pi:pi,sisa:x?x.sisa:0};
  });
}
function onRekonNonFile(){
  if(roBlock())return;
  var R=nnfRows();if(!R||!R.length)return fail('nnfForm','Pilih berkas laporan dulu.');
  var ak=v('nnfAkun'),fa=v('nnfFee')||'6400',kur=$('nnfKurang')&&$('nnfKurang').checked,use=R.filter(function(x){return x.apply>0&&(x.st==='Cocok'||(kur&&x.st==='Kurang bayar'))});
  if(!use.length)return fail('nnfForm','Tidak ada baris yang bisa dikonfirmasi.');
  var kas=[],jr=[],paid={},ups=[];
  use.forEach(function(x){
    var ket='Rekon Non COD '+x.faktur+' - '+x.x.pel;
    kas.push({tgl:x.tgl,ket:ket,jenis:'Masuk',akun:accName(ak),jumlah:x.jml});
    var L=[[ak,x.jml,0]];if(x.fee>0)L.push([fa,x.fee,0]);L.push(['1300',0,x.gross]);
    jr.push([x.tgl,ket,L]);paid[x.faktur]=(paid[x.faktur]||0)+x.gross;
  });
  Object.keys(paid).forEach(function(f){
    var p=S.data.piutang.find(function(y){return y.faktur===f}),nb=p.dibayar+paid[f];
    ups.push({sheet:'Piutang',obj:p,field:'dibayar',value:nb});
    if(nb>=p.jumlah-0.5)S.data.penjualan.filter(function(y){return y.faktur===f&&y.status!=='Lunas'&&y.status!=='Retur'}).forEach(function(y){ups.push({sheet:'Penjualan',obj:y,field:'status',value:'Lunas'})});
  });
  commit('nnfForm',{appends:[['Kas',kas],['Jurnal',jBatch(jr)]],updates:ups,ok:use.length+' faktur Non COD direkon dari berkas (total '+rp(sum(use,function(x){return x.gross}))+', biaya admin '+rp(sum(use,function(x){return x.fee}))+').',after:function(){nxS().nn=null;renderView()}});
}
function viewRekonNon(){
  var R=nnRows(),sel0=nnSel(),ro=roHere(),dis=ro?' disabled':'';
  R.forEach(function(x){if(!sel0[x.faktur])return});
  Object.keys(sel0).forEach(function(k){if(!R.some(function(x){return x.faktur===k}))delete sel0[k]});
  var pick=R.filter(function(x){return sel0[x.faktur]}),diterima=R.filter(function(x){return x.ship&&x.ship.terima});
  var kp=kpi('Menunggu rekon',nf.format(R.length),'<span>'+rp(sum(R,function(x){return x.sisa}))+'</span>',R.length>0)+kpi('Paket sudah diterima',nf.format(diterima.length),'<span>Sudah bisa dicek di rekening</span>')+kpi('Dipilih',nf.format(pick.length),'<span>'+rp(sum(pick,function(x){return x.sisa}))+'</span>');
  var up=nxFileCard('nn','nnFile','Impor laporan pencairan marketplace atau mutasi bank','Kolom: No Faktur atau No Resi, Jumlah Diterima (yang masuk ke rekening), Biaya Admin / platform (opsional), Tgl Cair. Dicocokkan ke faktur Non COD yang masih berpiutang. Jumlah diterima ditambah biaya admin harus sama dengan sisa tagihan.'),F=nxS().nn?nnfRows():null,fileRes='';
  if(nxS().nn){
    if(F===null)fileRes='<section class="card s12"><p class="msg err">Judul kolom wajib tidak ditemukan: No Faktur atau No Resi, dan Jumlah Diterima.</p></section>';
    else{
      var cz=F.filter(function(x){return x.st==='Cocok'}),fc=[{k:'fk',l:'Faktur / resi',v:function(x){return x.faktur||x.resi},f:function(x){return esc(x.faktur||x.resi||'-')+(x.x?'<br><span class="dim">'+esc(x.x.pel)+'</span>':'')}},{k:'tgl',l:'Tgl Cair',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'jml',l:'Diterima',al:'r',n:1,v:function(x){return x.jml},f:function(x){return rp(x.jml)}},{k:'fee',l:'Biaya admin',al:'r',n:1,v:function(x){return x.fee},f:function(x){return rp(x.fee)}},{k:'sisa',l:'Sisa tagihan',al:'r',n:1,v:function(x){return x.sisa},f:function(x){return x.x?rp(x.sisa):'<span class="dim">-</span>'}},{k:'st',l:'Status',v:function(x){return x.st},f:function(x){return chip(x.st,x.st==='Cocok'?'ok':x.st==='Kurang bayar'||x.st==='Lebih bayar'?'warn':x.st==='Sudah lunas'||x.st==='Bukan Non COD'?'':'crit')},nw:1},{k:'note',l:'Catatan',v:function(x){return x.note},f:function(x){return x.note?'<span class="dim">'+esc(x.note)+'</span>':''}}];
      fileRes=formCard('nnfForm','Terapkan hasil pencocokan',sel('nnfAkun','Diterima di',cashOptions())+sel('nnfFee','Akun biaya admin',acctOptions('6400',function(a){return a.tipe==='Beban'}))+'<label class="chk wide" for="nnfKurang" style="display:inline-flex;align-items:center;gap:6px"><input type="checkbox" id="nnfKurang"> Ikut terapkan yang kurang bayar (piutang tetap terbuka sebesar sisanya)</label>','Konfirmasi '+cz.length+' baris','Tiap baris mencatat kas masuk, jurnal Dr Kas/Bank dan Dr Biaya admin, Cr Piutang (1300), lalu faktur Lunas. Baris lebih bayar, tidak ditemukan, dan bukan Non COD tidak diproses.','s12')+'<section class="card s12"><h2>Hasil pencocokan berkas</h2>'+table('nnftbl',fc,F,{nosort:true})+'</section>';
    }
  }
  var cols=[{k:'ck',l:'',ns:1,v:function(x){return sel0[x.faktur]?1:0},f:function(x){return'<input type="checkbox" data-act="nn-ck" data-f="'+esc(x.faktur)+'"'+(sel0[x.faktur]?' checked':'')+dis+' aria-label="Pilih '+esc(x.faktur)+'">'},nw:1},
    {k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'faktur',l:'No Faktur',v:function(x){return x.faktur},nw:1},
    {k:'pel',l:'Pelanggan',v:function(x){return x.pel},f:function(x){return esc(x.pel)+(x.sales?'<br><small class="dim">Sales '+esc(x.sales)+'</small>':'')}},
    {k:'ship',l:'Pengiriman',v:function(x){return x.ship&&x.ship.kirim?+x.ship.kirim:0},f:function(x){return shipCell(x.ship)}},
    {k:'sjk',l:'Sejak diterima',al:'r',n:1,v:function(x){return x.ship&&x.ship.terima?diffDays(TODAY,x.ship.terima):-1},f:function(x){if(!(x.ship&&x.ship.terima))return'<span class="dim">-</span>';var d=diffDays(TODAY,x.ship.terima);return d>=3?'<b style="color:var(--crit,#c0392b)">'+d+' hari</b>':d+' hari'}},
    {k:'tempo',l:'Jatuh tempo',v:function(x){return x.pi.jatuhTempo},f:function(x){return x.pi.jatuhTempo?(x.pi.jatuhTempo<TODAY?'<b style="color:var(--crit,#c0392b)">'+esc(fd(x.pi.jatuhTempo))+'</b>':esc(fd(x.pi.jatuhTempo))):'-'},nw:1},
    {k:'sisa',l:'Tagihan',al:'r',n:1,v:function(x){return x.sisa},f:function(x){return rp(x.sisa)}}];
  var form=formCard('nnForm','Konfirmasi pembayaran diterima',inp('nnTgl','Tanggal uang masuk','type="date" required value="'+iso(TODAY)+'"'+dis)+sel('nnAkun','Diterima di',cashOptions()),
    'Konfirmasi '+pick.length+' faktur','Hanya Finance yang mengkonfirmasi. Tiap faktur mencatat kas masuk, jurnal Dr Kas atau Bank dan Cr Piutang (1300), lalu status faktur menjadi Lunas.','s12');
  var bar='<div class="actions" style="margin-bottom:8px"><button type="button" class="btn" data-act="nn-all"'+dis+'>Pilih semua</button><button type="button" class="btn" data-act="nn-none">Kosongkan</button></div>';
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div><section class="card s12"><p class="hint">Penjualan Non COD (transfer atau marketplace) masuk ke sini sebagai piutang dan direkonsiliasi oleh divisi Finance. Tanggal kirim dan nomor resi terisi otomatis dari Fulfillment, tanggal diterima dari Monitoring Paket.</p></section>'+up+fileRes+form+'<section class="card s12"><h2>Faktur Non COD belum direkon</h2>'+bar+table('nntbl',cols,R,{nosort:false,empty:'Tidak ada faktur Non COD yang menunggu rekonsiliasi.'})+'</section></div>';
}
function onRekonNon(){
  if(roBlock())return;
  var R=nnRows().filter(function(x){return nnSel()[x.faktur]});
  if(!R.length)return fail('nnForm','Centang minimal satu faktur dulu.');
  var tgl=pdate(v('nnTgl')),ak=v('nnAkun')||'1100';if(!tgl)return fail('nnForm','Isi tanggal uang masuk.');
  var kas=[],jr=[],ups=[];
  R.forEach(function(x){
    var ket='Rekon Non COD '+x.faktur+' - '+x.pel;
    kas.push({tgl:tgl,ket:ket,jenis:'Masuk',akun:accName(ak),jumlah:x.sisa});
    jr.push([tgl,ket,[[ak,x.sisa,0],['1300',0,x.sisa]]]);
    ups.push({sheet:'Piutang',obj:x.pi,field:'dibayar',value:x.pi.jumlah});
    S.data.penjualan.filter(function(y){return y.faktur===x.faktur&&y.status!=='Lunas'&&y.status!=='Retur'}).forEach(function(y){ups.push({sheet:'Penjualan',obj:y,field:'status',value:'Lunas'})});
  });
  var n=R.length,tot=sum(R,function(x){return x.sisa});
  commit('nnForm',{appends:[['Kas',kas],['Jurnal',jBatch(jr)]],updates:ups,ok:n+' faktur Non COD dikonfirmasi diterima (total '+rp(tot)+').',after:function(){S.nnSel={};renderView()}});
}

/* ---------- General Affairs: stok ATK dan Seragam ---------- */
var GA_KAT=['ATK','Seragam'],GA_DIV=['HR Generalist','Finance','Accounting','Tax','Warehouse','Purchasing','Monitoring Paket','Marketing','Creative','Penjualan','Customer Service','CRM','General Affairs','Manajemen'];
function gaMissing(){return!S.demo&&(!S.idx.GaStok||!S.idx.GaMutasi)}
function gqMissing(){return!S.demo&&!S.idx.GaMinta}
function gaBanner(){return gaMissing()?'<section class="card s12"><h2>Sheet GA belum ada</h2><p class="hint">Stok ATK dan seragam disimpan di sheet <b>GaStok</b>, <b>GaMutasi</b>, dan <b>GaMinta</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="GaStok,GaMutasi,GaMinta"'+(S.busy?' disabled':'')+'>Buat sheet GA</button></div></section>':''}
function gqBanner(){return!gaMissing()&&gqMissing()?'<section class="card s12"><h2>Sheet permintaan GA belum ada</h2><p class="hint">Permintaan barang disimpan di sheet <b>GaMinta</b>.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="GaMinta"'+(S.busy?' disabled':'')+'>Buat sheet GaMinta</button></div></section>':''}
function gaNo(p){var pre=p+'-'+TODAY.getFullYear()+'-';return nextNo(S.data.gamutasi.filter(function(x){return String(x.no).indexOf(pre)===0}),'no',pre,4)}
function gaItem(k){return S.data.gastok.find(function(x){return x.kode===k})}
function gaNm(x){return x.nama+(x.ukuran?' ('+x.ukuran+')':'')}
function gaOpts(){return S.data.gastok.slice().sort(function(a,b){return a.kode<b.kode?-1:1}).map(function(x){return'<option value="'+esc(x.kode)+'">'+esc(x.kode+' - '+gaNm(x)+' (stok '+nf.format(x.stok)+' '+(x.satuan||'')+')')+'</option>'}).join('')}
function gaSt(x){return x.stok<=0?['Habis','crit']:x.stok<=x.min?['Menipis','warn']:['Aman','ok']}
function gaDivList(){return'<datalist id="dlGaDiv">'+GA_DIV.map(function(d){return'<option value="'+esc(d)+'">'}).join('')+'</datalist>'}
function gaJatahHari(){return Math.max(1,Math.round(num(getSet('ga.jatah','365'))))||365}
function gaTerakhir(kode,pen){
  var k=String(pen||'').trim().toLowerCase(),best=null;
  S.data.gamutasi.forEach(function(x){if(x.jenis==='Keluar'&&x.kode===kode&&String(x.penerima||'').trim().toLowerCase()===k&&(!best||x.tgl>best))best=x.tgl});
  return best;
}
/* Mengembalikan tanggal boleh minta lagi bila seragam penerima ini belum waktunya, selain itu null. */
function gaJatahCek(it,pen,tgl){
  if(!it||it.kategori!=='Seragam')return null;
  var t=gaTerakhir(it.kode,pen);if(!t)return null;
  var nx=addDays(t,gaJatahHari());return nx>tgl?nx:null;
}
function gaKeluarSpec(it,q,tgl,pen,div,ket){
  var no=gaNo('GAK'),harga=it.harga||0,nilai=Math.round(q*harga),ap=[['GaMutasi',[{tgl:tgl,no:no,jenis:'Keluar',kode:it.kode,qty:-q,penerima:pen,divisi:div,ket:ket,nilai:nilai}]]];
  if(nilai>0)ap.push(['Jurnal',jLines(tgl,'Pemakaian GA '+no+' - '+pen+(div?' ('+div+')':''),[['6350',nilai,0],['1450',0,nilai]])]);
  return{no:no,appends:ap,updates:[{sheet:'GaStok',obj:it,field:'stok',value:it.stok-q}],nilai:nilai};
}
function viewGaStok(){
  var rows=S.data.gastok.filter(function(x){return qmatch(x.kode,x.nama,x.kategori,x.ukuran)}),ro=roHere();
  var low=S.data.gastok.filter(function(x){return x.stok<=x.min}),atk=S.data.gastok.filter(function(x){return x.kategori==='ATK'}),srg=S.data.gastok.filter(function(x){return x.kategori==='Seragam'}),nilai=sum(S.data.gastok,function(x){return x.stok*(x.harga||0)});
  var form=formCard('gsForm','Tambah barang GA',sel('gsKat','Kategori',GA_KAT.map(function(k){return'<option>'+k+'</option>'}).join(''),'wide')+inp('gsNama','Nama barang','required autocomplete="off" placeholder="Contoh: Pulpen hitam, Kemeja putih"','wide')+inp('gsUkuran','Ukuran (seragam)','autocomplete="off" placeholder="S, M, L, XL"')+inp('gsSatuan','Satuan','required autocomplete="off" value="pcs"')+inp('gsStok','Stok awal','type="number" min="0" step="1" value="0"')+inp('gsMin','Stok minimum','type="number" min="0" step="1" value="5"')+inp('gsHarga','Harga satuan (Rp, opsional)','type="number" min="0" step="1" value="0"'),
    'Simpan barang','Kode dibuat otomatis (ATK-001, SRG-001, dan seterusnya). Stok awal dicatat sebagai barang masuk tanpa jurnal. Harga satuan dipakai untuk nilai persediaan dan beban pemakaian.','s12');
  var cols=[{k:'kode',l:'Kode',v:function(x){return x.kode},nw:1},{k:'nama',l:'Nama barang',v:function(x){return gaNm(x)}},{k:'kat',l:'Kategori',v:function(x){return x.kategori},f:function(x){return chip(x.kategori,x.kategori==='Seragam'?'acc':'')},nw:1},
    {k:'stok',l:'Stok',al:'r',n:1,v:function(x){return x.stok},f:function(x){return nf.format(x.stok)+' '+esc(x.satuan||'')}},{k:'min',l:'Minimum',al:'r',n:1,v:function(x){return x.min},f:function(x){return nf.format(x.min)}},
    {k:'hrg',l:'Harga satuan',al:'r',n:1,v:function(x){return x.harga||0},f:function(x){return x.harga?rp(x.harga):'<span class="dim">-</span>'}},{k:'nil',l:'Nilai',al:'r',n:1,v:function(x){return x.stok*(x.harga||0)},f:function(x){return x.harga?rp(x.stok*x.harga):'<span class="dim">-</span>'}},
    {k:'st',l:'Status',v:function(x){return x.stok/Math.max(1,x.min)},f:function(x){var t=gaSt(x);return chip(t[0],t[1])},nw:1},
    {k:'_e',l:'',ns:1,v:function(){return 0},f:function(x){var i=S.data.gastok.indexOf(x);return ro||i<0?'':'<button type="button" class="btn sm" data-edit="GaStok|'+i+'">Ubah</button>'}}];
  return'<div class="grid">'+gaBanner()+'<div class="s12"><div class="kpis">'+kpi('Jenis barang',nf.format(S.data.gastok.length),'<span>'+atk.length+' ATK, '+srg.length+' seragam</span>')+kpi('Total stok ATK',nf.format(sum(atk,function(x){return x.stok})),'<span>Semua satuan</span>')+kpi('Total stok seragam',nf.format(sum(srg,function(x){return x.stok})),'<span>Semua ukuran</span>')+kpi('Nilai persediaan GA',rpShort(nilai),'<span>Stok x harga satuan</span>')+kpi('Stok menipis atau habis',nf.format(low.length),'<span>Perlu dibeli</span>',low.length>0)+'</div></div>'+form+
    '<section class="card s12"><h2>Stok ATK dan Seragam</h2><div style="margin-top:12px">'+table('gastok',cols,rows,{empty:'Belum ada barang GA.'})+'</div></section></div>';
}
function onGaStok(){
  if(roBlock())return;
  if(gaMissing())return fail('gsForm','Sheet GA belum ada. Tekan "Buat sheet GA" di atas.');
  var kat=v('gsKat'),nama=v('gsNama').trim(),uk=v('gsUkuran').trim(),sat=v('gsSatuan').trim()||'pcs',st=Math.max(0,Math.round(num(v('gsStok')))),mn=Math.max(0,Math.round(num(v('gsMin')))),hg=Math.max(0,Math.round(num(v('gsHarga'))));
  if(!nama)return fail('gsForm','Isi nama barang.');
  if(S.data.gastok.some(function(x){return x.kategori===kat&&x.nama.toLowerCase()===nama.toLowerCase()&&String(x.ukuran||'').toLowerCase()===uk.toLowerCase()}))return fail('gsForm','Barang yang sama (nama dan ukuran) sudah ada.');
  var pre=kat==='Seragam'?'SRG-':'ATK-',kode=nextNo(S.data.gastok.filter(function(x){return x.kode.indexOf(pre)===0}),'kode',pre,3);
  var ap=[['GaStok',[{kode:kode,nama:nama,kategori:kat,satuan:sat,ukuran:uk,stok:st,min:mn,harga:hg}]]];
  if(st>0){ap.push(['GaMutasi',[{tgl:TODAY,no:gaNo('GAM'),jenis:'Masuk',kode:kode,qty:st,penerima:'',divisi:'',ket:'Stok awal',nilai:st*hg}]])}
  commit('gsForm',{appends:ap,ok:'Barang '+kode+' ('+nama+') ditambahkan.'});
}
function viewGaMasuk(){
  var recent=S.data.gamutasi.filter(function(x){return x.jenis==='Masuk'}).slice(-15).reverse();
  var form=formCard('gmForm','Catat barang masuk',inp('gmTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+sel('gmBrg','Barang',gaOpts()||'<option value="">Belum ada barang</option>','wide')+inp('gmQty','Jumlah masuk','type="number" min="1" step="1" required')+inp('gmHarga','Harga satuan beli (Rp, opsional)','type="number" min="0" step="1" value="0"')+
    sel('gmAkun','Dibayar dari','<option value="">Tanpa jurnal (belum atau tidak dicatat)</option>'+cashOptions(),'wide')+inp('gmKet','Keterangan / pemasok / no nota','autocomplete="off"','wide'),
    'Simpan barang masuk','Stok bertambah. Bila harga dan sumber pembayaran diisi, tercatat kas keluar dan jurnal Dr Persediaan ATK dan Seragam (1450), Cr Kas atau Bank. Harga satuan barang dihitung rata-rata tertimbang.','s12');
  return'<div class="grid">'+gaBanner()+form+'<section class="card s12"><h2>Barang masuk terakhir</h2><div style="margin-top:12px">'+table('gamasuk',gaMutCols(),recent,{empty:'Belum ada barang masuk.',nosort:true})+'</div></section></div>';
}
function onGaMasuk(){
  if(roBlock())return;
  if(gaMissing())return fail('gmForm','Sheet GA belum ada.');
  var it=gaItem(v('gmBrg')),q=Math.round(num(v('gmQty'))),tgl=pdate(v('gmTgl')),hg=Math.max(0,Math.round(num(v('gmHarga')))),ak=v('gmAkun');
  if(!it||!tgl)return fail('gmForm','Pilih barang dan tanggal.');if(!(q>0))return fail('gmForm','Jumlah harus lebih dari 0.');
  var no=gaNo('GAM'),nilai=q*hg,ups=[{sheet:'GaStok',obj:it,field:'stok',value:it.stok+q}],ket=v('gmKet').trim();
  var ap=[['GaMutasi',[{tgl:tgl,no:no,jenis:'Masuk',kode:it.kode,qty:q,penerima:'',divisi:'',ket:ket,nilai:nilai}]]];
  if(hg>0){var nh=Math.round((Math.max(0,it.stok)*(it.harga||0)+nilai)/(Math.max(0,it.stok)+q));ups.push({sheet:'GaStok',obj:it,field:'harga',value:nh})}
  if(hg>0&&ak){var kt='Pembelian GA '+no+' - '+gaNm(it)+(ket?' ('+ket+')':'');ap.push(['Kas',[{tgl:tgl,ket:kt,jenis:'Keluar',akun:accName(ak),jumlah:nilai}]]);ap.push(['Jurnal',jLines(tgl,kt,[['1450',nilai,0],[ak,0,nilai]])])}
  commit('gmForm',{appends:ap,updates:ups,ok:no+': '+gaNm(it)+' bertambah '+nf.format(q)+' '+(it.satuan||'')+(hg>0&&ak?', dijurnal '+rp(nilai):'')+'.'});
}
function viewGaKeluar(){
  var recent=S.data.gamutasi.filter(function(x){return x.jenis==='Keluar'}).slice(-15).reverse();
  var form=formCard('gkForm','Catat pengeluaran atau pembagian',inp('gkTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+sel('gkBrg','Barang',gaOpts()||'<option value="">Belum ada barang</option>','wide')+inp('gkQty','Jumlah keluar','type="number" min="1" step="1" required')+
    inp('gkPen','Penerima (nama staf)','required autocomplete="off"')+'<label for="gkDiv" class="pf">Divisi<input id="gkDiv" list="dlGaDiv" autocomplete="off"></label>'+gaDivList()+inp('gkKet','Keterangan','autocomplete="off"','wide')+
    '<label class="chk wide" for="gkLanjut" style="display:inline-flex;align-items:center;gap:6px"><input type="checkbox" id="gkLanjut"> Tetap berikan seragam meski belum waktunya jatah</label>',
    'Simpan pengeluaran','Stok berkurang dan tidak boleh minus. Bila barang punya harga satuan, tercatat jurnal Dr Beban ATK dan Seragam (6350), Cr Persediaan (1450). Seragam yang sama untuk penerima yang sama dibatasi oleh interval jatah (lihat tab Jatah Seragam).','s12');
  return'<div class="grid">'+gaBanner()+form+'<section class="card s12"><h2>Pengeluaran terakhir</h2><div style="margin-top:12px">'+table('gakeluar',gaMutCols(),recent,{empty:'Belum ada pengeluaran.',nosort:true})+'</div></section></div>';
}
function onGaKeluar(){
  if(roBlock())return;
  if(gaMissing())return fail('gkForm','Sheet GA belum ada.');
  var it=gaItem(v('gkBrg')),q=Math.round(num(v('gkQty'))),tgl=pdate(v('gkTgl')),pen=v('gkPen').trim();
  if(!it||!tgl)return fail('gkForm','Pilih barang dan tanggal.');if(!(q>0))return fail('gkForm','Jumlah harus lebih dari 0.');if(!pen)return fail('gkForm','Isi nama penerima.');
  if(q>it.stok)return fail('gkForm','Stok '+gaNm(it)+' hanya '+nf.format(it.stok)+' '+(it.satuan||'')+'.');
  var jt=gaJatahCek(it,pen,tgl);if(jt&&!($('gkLanjut')&&$('gkLanjut').checked))return fail('gkForm',pen+' sudah menerima '+gaNm(it)+' pada '+fd(gaTerakhir(it.kode,pen))+'. Jatah berikutnya '+fd(jt)+'. Centang "Tetap berikan" bila memang perlu.');
  var sp=gaKeluarSpec(it,q,tgl,pen,v('gkDiv').trim(),v('gkKet').trim());
  commit('gkForm',{appends:sp.appends,updates:sp.updates,ok:sp.no+': '+nf.format(q)+' '+gaNm(it)+' diberikan kepada '+pen+(sp.nilai?', beban '+rp(sp.nilai):'')+'.'});
}
function gaMutCols(){
  return[{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No Dokumen',v:function(x){return x.no},nw:1},
    {k:'jenis',l:'Jenis',v:function(x){return x.jenis},f:function(x){return chip(x.jenis,x.jenis==='Masuk'?'ok':'warn')},nw:1},
    {k:'brg',l:'Barang',v:function(x){var i=gaItem(x.kode);return i?gaNm(i):x.kode},f:function(x){var i=gaItem(x.kode);return esc(x.kode+' '+(i?gaNm(i):''))}},
    {k:'qty',l:'Qty',al:'r',n:1,v:function(x){return x.qty},f:function(x){return(x.qty>0?'+':'')+nf.format(x.qty)}},
    {k:'nil',l:'Nilai',al:'r',n:1,v:function(x){return x.nilai||0},f:function(x){return x.nilai?rp(x.nilai):'<span class="dim">-</span>'}},
    {k:'pen',l:'Penerima',v:function(x){return x.penerima||''},f:function(x){return x.penerima?esc(x.penerima)+(x.divisi?'<br><small class="dim">'+esc(x.divisi)+'</small>':''):'<span class="dim">-</span>'}},
    {k:'ket',l:'Keterangan',v:function(x){return x.ket},dim:1}];
}
function viewGaRiwayat(){
  var r=range(),rows=S.data.gamutasi.filter(function(x){return inR(x.tgl,r)&&qmatch(x.no,x.kode,x.penerima,x.divisi,x.ket,(gaItem(x.kode)||{}).nama)}).sort(function(a,b){return b.tgl-a.tgl||(b.no<a.no?-1:1)});
  var masuk=sum(rows.filter(function(x){return x.qty>0}),function(x){return x.qty}),keluar=-sum(rows.filter(function(x){return x.qty<0}),function(x){return x.qty}),pakai=sum(rows.filter(function(x){return x.qty<0}),function(x){return x.nilai||0});
  var dv={};rows.filter(function(x){return x.qty<0}).forEach(function(x){var k=x.divisi||'(tanpa divisi)';dv[k]=(dv[k]||0)+(pakai>0?(x.nilai||0):-x.qty)});
  var bars=Object.keys(dv).sort(function(a,b){return dv[b]-dv[a]}).slice(0,10).map(function(k,i){return{l:k,v:dv[k],t:pakai>0?rpShort(dv[k]):nf.format(dv[k]),c:'var(--c'+(i%3+1)+')'}});
  return'<div class="grid"><div class="s12"><div class="kpis">'+kpi('Transaksi',nf.format(rows.length),'<span>'+periodName()+'</span>')+kpi('Barang masuk',nf.format(masuk),'<span>Total qty</span>')+kpi('Barang keluar',nf.format(keluar),'<span>Total qty</span>')+kpi('Beban pemakaian',rpShort(pakai),'<span>Nilai barang keluar</span>')+'</div></div>'+
    '<section class="card s6"><h2>Pemakaian per divisi'+(pakai>0?' (nilai)':' (qty)')+'</h2>'+hbars(bars,{empty:'Belum ada pengeluaran pada periode ini.'})+'</section>'+
    '<section class="card s6"><h2>Perlu dibeli</h2>'+(function(){var l=S.data.gastok.filter(function(x){return x.stok<=x.min});return l.length?'<ul class="plain">'+l.map(function(x){return'<li><b>'+esc(gaNm(x))+'</b> <span class="dim">stok '+nf.format(x.stok)+', minimum '+nf.format(x.min)+'</span></li>'}).join('')+'</ul>':'<p class="empty">Semua stok GA aman.</p>'})()+'</section>'+
    '<section class="card s12"><h2>Riwayat mutasi GA</h2><div style="margin-top:12px">'+table('gariwayat',gaMutCols(),rows,{empty:'Belum ada mutasi pada periode ini.'})+'</div></section></div>';
}
/* ----- permintaan barang GA ----- */
function viewGaMinta(){
  var ro=roHere(),L=S.data.gaminta.slice().sort(function(a,b){return(b.tgl-a.tgl)||(b.no<a.no?-1:1)});
  var form=formCard('gqForm','Ajukan permintaan barang',inp('gqTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+sel('gqBrg','Barang',gaOpts()||'<option value="">Belum ada barang</option>','wide')+inp('gqQty','Jumlah diminta','type="number" min="1" step="1" required')+
    inp('gqPem','Pemohon','required autocomplete="off" value="'+esc(curUserName()==='Staf'?'':curUserName())+'"')+'<label for="gqDiv" class="pf">Divisi<input id="gqDiv" list="dlGaDiv" autocomplete="off"></label>'+gaDivList()+inp('gqKet','Keperluan','autocomplete="off"','wide'),
    'Ajukan','Permintaan masuk ke antrean GA. Saat disetujui, stok berkurang dan pengeluaran tercatat otomatis atas nama pemohon.','s12');
  var cols=[{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No',v:function(x){return x.no},nw:1},
    {k:'pem',l:'Pemohon',v:function(x){return x.pemohon},f:function(x){return esc(x.pemohon)+(x.divisi?'<br><small class="dim">'+esc(x.divisi)+'</small>':'')}},
    {k:'brg',l:'Barang',v:function(x){var i=gaItem(x.kode);return i?gaNm(i):x.kode},f:function(x){var i=gaItem(x.kode);return esc(i?gaNm(i):x.kode)+(x.ket?'<br><small class="dim">'+esc(x.ket)+'</small>':'')}},
    {k:'qty',l:'Qty',al:'r',n:1,v:function(x){return x.qty},f:function(x){return nf.format(x.qty)}},
    {k:'st',l:'Status',v:function(x){return x.status},f:function(x){return chip(x.status,x.status==='Selesai'?'ok':x.status==='Ditolak'?'crit':'warn')+(x.proses?'<br><small class="dim">'+esc(x.proses)+(x.tglProses?', '+esc(fd(x.tglProses)):'')+'</small>':'')+(x.alasan?'<br><small class="dim">'+esc(x.alasan)+'</small>':'')},nw:1},
    {k:'a',l:'',ns:1,v:function(){return 0},f:function(x){return!ro&&x.status==='Diajukan'?'<button type="button" class="btn sm primary" data-act="gq-ok" data-no="'+esc(x.no)+'">Setujui</button> <button type="button" class="btn sm" data-act="gq-no" data-no="'+esc(x.no)+'">Tolak</button>':''}}];
  var n=S.data.gaminta.filter(function(x){return x.status==='Diajukan'}).length;
  return'<div class="grid">'+gaBanner()+gqBanner()+'<div class="s12"><div class="kpis">'+kpi('Menunggu GA',nf.format(n),'<span>Perlu disetujui atau ditolak</span>',n>0)+kpi('Selesai',nf.format(S.data.gaminta.filter(function(x){return x.status==='Selesai'}).length),'<span>Sudah dikeluarkan</span>')+kpi('Ditolak',nf.format(S.data.gaminta.filter(function(x){return x.status==='Ditolak'}).length),'<span>Tidak dipenuhi</span>')+'</div></div>'+form+
    '<section class="card s12"><h2>Daftar permintaan</h2><div style="margin-top:12px">'+table('gaminta',cols,L,{empty:'Belum ada permintaan barang.'})+'</div></section></div>';
}
function onGaMintaBuat(){
  if(roBlock())return;
  if(gaMissing()||gqMissing())return fail('gqForm','Sheet GA atau GaMinta belum ada. Tekan tombol buat sheet di atas.');
  var it=gaItem(v('gqBrg')),q=Math.round(num(v('gqQty'))),tgl=pdate(v('gqTgl')),pem=v('gqPem').trim();
  if(!it||!tgl||!pem)return fail('gqForm','Lengkapi barang, tanggal, dan pemohon.');if(!(q>0))return fail('gqForm','Jumlah harus lebih dari 0.');
  var pre='GAR-'+TODAY.getFullYear()+'-',no=nextNo(S.data.gaminta,'no',pre,4);
  commit('gqForm',{appends:[['GaMinta',[{tgl:tgl,no:no,pemohon:pem,divisi:v('gqDiv').trim(),kode:it.kode,qty:q,status:'Diajukan',ket:v('gqKet').trim(),proses:'',tglProses:null,alasan:''}]]],ok:'Permintaan '+no+' diajukan.'});
}
function gaMintaOk(no){
  if(S.busy||roBlock())return;
  var m=S.data.gaminta.find(function(x){return x.no===no});if(!m||m.status!=='Diajukan')return;
  var it=gaItem(m.kode);if(!it)return toast('Barang tidak ditemukan.',true);
  if(m.qty>it.stok)return toast('Stok '+gaNm(it)+' hanya '+nf.format(it.stok)+'. Tambah stok dulu atau tolak permintaan.',true);
  var jt=gaJatahCek(it,m.pemohon,TODAY);if(jt)return toast(m.pemohon+' sudah menerima '+gaNm(it)+'. Jatah berikutnya '+fd(jt)+'. Tolak, atau catat lewat Pengeluaran dengan opsi tetap berikan.',true);
  var sp=gaKeluarSpec(it,m.qty,TODAY,m.pemohon,m.divisi||'','Permintaan '+m.no);
  commit('gqForm',{appends:sp.appends,updates:sp.updates.concat([{sheet:'GaMinta',obj:m,field:'status',value:'Selesai'},{sheet:'GaMinta',obj:m,field:'proses',value:curUserName()},{sheet:'GaMinta',obj:m,field:'tglProses',value:TODAY}]),ok:'Permintaan '+m.no+' disetujui dan dikeluarkan ('+sp.no+').'});
}
function gaMintaNo(no){
  if(S.busy||roBlock())return;
  var m=S.data.gaminta.find(function(x){return x.no===no});if(!m||m.status!=='Diajukan')return;
  var al=window.prompt('Alasan penolakan (opsional):','');if(al===null)return;
  commit('gqForm',{updates:[{sheet:'GaMinta',obj:m,field:'status',value:'Ditolak'},{sheet:'GaMinta',obj:m,field:'proses',value:curUserName()},{sheet:'GaMinta',obj:m,field:'tglProses',value:TODAY},{sheet:'GaMinta',obj:m,field:'alasan',value:al.trim()}],ok:'Permintaan '+m.no+' ditolak.'});
}
/* ----- jatah seragam ----- */
function viewGaJatah(){
  var ro=roHere(),H=gaJatahHari(),g={};
  S.data.gamutasi.forEach(function(x){
    if(x.jenis!=='Keluar'||!x.penerima)return;var it=gaItem(x.kode);if(!it||it.kategori!=='Seragam')return;
    var k=x.penerima.trim().toLowerCase()+'|'+x.kode,e=g[k]||(g[k]={pen:x.penerima,kode:x.kode,it:it,n:0,last:null,div:''});
    e.n+=-x.qty;if(!e.last||x.tgl>e.last){e.last=x.tgl;e.div=x.divisi||e.div}
  });
  var L=Object.keys(g).map(function(k){var e=g[k];e.next=addDays(e.last,H);e.ok=e.next<=TODAY;return e}).sort(function(a,b){return(a.pen<b.pen?-1:1)||(a.kode<b.kode?-1:1)});
  var form=formCard('gjForm','Interval jatah seragam',inp('gjHari','Boleh meminta lagi setelah (hari)','type="number" min="1" step="1" value="'+H+'"'+(ro?' disabled':'')),'Simpan interval','Contoh: 365 hari untuk satu seragam per tahun. Sistem menolak pemberian seragam yang sama kepada penerima yang sama sebelum waktunya, kecuali dicentang "Tetap berikan".','s12');
  var cols=[{k:'pen',l:'Penerima',v:function(x){return x.pen},f:function(x){return esc(x.pen)+(x.div?'<br><small class="dim">'+esc(x.div)+'</small>':'')}},{k:'brg',l:'Seragam',v:function(x){return gaNm(x.it)},f:function(x){return esc(gaNm(x.it))}},
    {k:'n',l:'Total diterima',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},{k:'last',l:'Terakhir menerima',v:function(x){return x.last},f:function(x){return esc(fd(x.last))},nw:1},{k:'next',l:'Boleh minta lagi',v:function(x){return x.next},f:function(x){return esc(fd(x.next))},nw:1},
    {k:'st',l:'Status',v:function(x){return x.ok?1:0},f:function(x){return x.ok?chip('Boleh minta lagi','ok'):chip('Belum waktunya','warn')},nw:1}];
  return'<div class="grid">'+gaBanner()+form+'<section class="card s12"><h2>Jatah seragam per karyawan</h2><div style="margin-top:12px">'+table('gajatah',cols,L,{empty:'Belum ada pembagian seragam yang tercatat.'})+'</div></section></div>';
}
function onGaJatah(){
  if(roBlock())return;var h=Math.max(1,Math.round(num(v('gjHari'))));
  saveSettings('gjForm',{'ga.jatah':String(h)},'Interval jatah seragam disimpan ('+h+' hari).');
}
function genGa(d,today,seed){
  var it=[['ATK-001','Kertas A4 80gsm','ATK','rim','',48,20,52000],['ATK-002','Pulpen hitam','ATK','pcs','',120,50,3500],['ATK-003','Buku tulis','ATK','pcs','',35,30,6500],['ATK-004','Spidol whiteboard','ATK','pcs','',14,15,9000],['ATK-005','Map folder','ATK','pcs','',60,25,2500],['ATK-006','Lakban bening','ATK','roll','',9,12,8000],['ATK-007','Tinta printer hitam','ATK','botol','',3,4,75000],['ATK-008','Isi staples','ATK','box','',22,10,4000],
    ['SRG-001','Kemeja seragam','Seragam','pcs','M',12,8,135000],['SRG-002','Kemeja seragam','Seragam','pcs','L',16,8,135000],['SRG-003','Kemeja seragam','Seragam','pcs','XL',5,8,140000],['SRG-004','Kaos polo','Seragam','pcs','L',20,10,85000],['SRG-005','Rompi gudang','Seragam','pcs','All size',10,6,95000]];
  d.gastok=it.map(function(x){return{kode:x[0],nama:x[1],kategori:x[2],satuan:x[3],ukuran:x[4],stok:x[5],min:x[6],harga:x[7]}});
  var P=['Sari Wulandari','Joko Prasetyo','Maya Putri','Rudi Hartono','Dewi Lestari','Budi Santoso'],DV=['Finance','Accounting','Marketing','Warehouse','Customer Service','Penjualan'],L=[],n=0;
  d.gastok.forEach(function(x,i){var q=x.stok+10+i;L.push({tgl:addDays(today,-60-i),no:'GAM-'+today.getFullYear()+'-'+pad(++n,4),jenis:'Masuk',kode:x.kode,qty:q,penerima:'',divisi:'',ket:'Stok awal dan pembelian',nilai:q*x.harga})});
  var m=0;d.gastok.forEach(function(x,i){for(var k=0;k<2;k++){var q=3+((i+k)%4);L.push({tgl:addDays(today,-(5+i*3+k*9)),no:'GAK-'+today.getFullYear()+'-'+pad(++m,4),jenis:'Keluar',kode:x.kode,qty:-q,penerima:P[(i+k)%P.length],divisi:DV[(i+k)%DV.length],ket:x.kategori==='Seragam'?'Pembagian seragam':'Pemakaian harian',nilai:q*x.harga})}});
  d.gamutasi=L;
  d.gaminta=[{tgl:addDays(today,-1),no:'GAR-'+today.getFullYear()+'-0001',pemohon:'Maya Putri',divisi:'Marketing',kode:'ATK-002',qty:10,status:'Diajukan',ket:'Kebutuhan tim marketing',proses:'',tglProses:null,alasan:''},{tgl:addDays(today,-6),no:'GAR-'+today.getFullYear()+'-0002',pemohon:'Rudi Hartono',divisi:'Warehouse',kode:'SRG-005',qty:2,status:'Selesai',ket:'Karyawan baru',proses:'Admin Contoh',tglProses:addDays(today,-5),alasan:''}];
}

/* ---------- Ringkasan Executive: diagram interaktif ---------- */
var EX_COL=['var(--c1)','var(--c2)','var(--c3)','var(--crit)','var(--ok)','var(--fg-2)'],EX_BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
function exMonths(D){
  var o=[],hasGL=D.jurnal.length>0;
  for(var i=5;i>=0;i--){
    var a=new Date(TODAY.getFullYear(),TODAY.getMonth()-i,1),b=new Date(TODAY.getFullYear(),TODAY.getMonth()-i+1,1);
    var sl=D.penjualan.filter(function(x){return x.status!=='Retur'&&x.tgl&&x.tgl>=a&&x.tgl<b});
    var kn=D.kas.filter(function(x){return x.tgl&&x.tgl>=a&&x.tgl<b}),kasNet=sum(kn.filter(function(x){return x.jenis==='Masuk'}),function(x){return x.jumlah})-sum(kn.filter(function(x){return x.jenis==='Keluar'}),function(x){return x.jumlah});
    var laba=null;if(hasGL){try{laba=plBetween(a,b).laba}catch(e){laba=null}}
    o.push({l:EX_BLN[a.getMonth()]+' '+String(a.getFullYear()).slice(2),jual:sum(sl,function(x){return x.total}),laba:laba,kas:kasNet});
  }
  return o;
}
function exSpark(vals,col){
  if(!vals||vals.length<2)return'';
  var w=96,h=28,mx=Math.max.apply(null,vals),mn=Math.min.apply(null,vals),rg=(mx-mn)||1;
  var pts=vals.map(function(v,i){return[Math.round(i/(vals.length-1)*(w-6)+3),Math.round(h-4-(v-mn)/rg*(h-8))]});
  var d=pts.map(function(p,i){return(i?'L':'M')+p[0]+' '+p[1]}).join(' '),L=pts[pts.length-1];
  return'<svg class="xsp" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" aria-hidden="true"><path d="'+d+' L'+L[0]+' '+h+' L'+pts[0][0]+' '+h+'Z" fill="'+col+'" opacity=".16"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+L[0]+'" cy="'+L[1]+'" r="2.6" fill="'+col+'"/></svg>';
}
function exHero(c,sc,lbl,lv,upd,plabel){
  var chips=[];
  if(c.prev>0){var d=(c.cur-c.prev)/c.prev;chips.push('Penjualan '+(d>=0?'naik ':'turun ')+dec(Math.abs(d)*100)+'% '+plabel)}
  else chips.push('Penjualan '+rpShort(c.cur));
  if(c.mg!=null)chips.push('Margin kotor '+dec(c.mg*100)+'%');
  if(c.pl&&c.pl.pend)chips.push('Laba '+dec(c.pl.laba/c.pl.pend*100)+'% dari pendapatan');
  chips.push(nf.format(c.nFak)+' faktur');
  return'<section class="card s12 xhero"><div style="min-width:240px;flex:1"><div class="xt">'+esc(S.company||'Dasbor Usaha')+'</div><div class="xs">Ringkasan eksekutif · '+esc(periodName())+(upd?' · '+esc(upd):'')+'</div><div class="xchips">'+chips.map(function(t){return'<span>'+esc(t)+'</span>'}).join('')+'</div><div class="actions" style="margin-top:14px"><button type="button" class="btn sm" data-act="exec-copy">Salin ringkasan</button><a class="btn sm" href="#laporan">Buka laporan</a></div></div>'+
    '<div style="display:flex;align-items:center;gap:14px"><div class="xring '+lv+'" style="--p:'+(sc.score||0)+'"><b>'+(sc.score==null?'-':sc.score)+'</b><span>skor kesehatan</span></div><div style="font-size:13px;max-width:140px"><b style="font-size:15px">'+esc(lbl)+'</b><div style="opacity:.8;margin-top:3px">Gabungan laba, kas, penagihan, stok, dan pengiriman.</div></div></div></section>';
}
function exSer(){return S.exSer||(S.exSer={jual:1,laba:1,kas:0})}
function kItems2(c){var m={};c.sl.forEach(function(x){m[x.kategori]=(m[x.kategori]||0)+x.total});return Object.keys(m).map(function(k,i){return{l:k,v:m[k],t:rp(m[k]),c:EX_COL[i%EX_COL.length]}}).sort(function(a,b){return b.v-a.v}).map(function(x,i){x.c=EX_COL[i%EX_COL.length];return x})}
function pkItems(c){var cl={Dikemas:'var(--fg-2)',Dikirim:'var(--c2)',Transit:'var(--c1)',Diterima:'var(--ok)',Bermasalah:'var(--crit)',Retur:'var(--c3)'};return PK_ST.map(function(s){var n=c.D.paket.filter(function(p){return p.status===s}).length;return{l:s,v:n,t:nf.format(n)+' paket',c:cl[s]}})}
function payItems(c){var cod=0,nc=0,bl=0;c.sl.forEach(function(x){if(x.metode==='COD')cod+=x.total;else nc+=x.total;});bl=sum(c.sl.filter(function(x){return x.status==='Belum Lunas'}),function(x){return x.total});return[{l:'Non COD lunas',v:Math.max(0,nc-sum(c.sl.filter(function(x){return x.metode!=='COD'&&x.status==='Belum Lunas'}),function(x){return x.total})),c:'var(--ok)'},{l:'Non COD belum lunas',v:sum(c.sl.filter(function(x){return x.metode!=='COD'&&x.status==='Belum Lunas'}),function(x){return x.total}),c:'var(--c3)'},{l:'COD',v:cod,c:'var(--c2)'}]}
function exTrendCard(c){
  var M=exMonths(c.D),sr=exSer(),W=660,H=250,L=78,R=14,T=14,B=30,pw=W-L-R,ph=H-T-B;
  var vals=[];M.forEach(function(m){if(sr.jual)vals.push(m.jual);if(sr.laba&&m.laba!=null)vals.push(m.laba);if(sr.kas)vals.push(m.kas)});
  var mx=Math.max.apply(null,vals.concat([0])),mn=Math.min.apply(null,vals.concat([0]));if(mx===mn)mx=mn+1;
  var step=Math.pow(10,Math.floor(Math.log10(mx-mn)))/2;mx=Math.ceil(mx/step)*step;mn=Math.floor(mn/step)*step;
  var Y=function(v){return T+ph-(v-mn)/(mx-mn)*ph},X=function(i){return L+pw/M.length*(i+.5)},bw=Math.min(42,pw/M.length*.5);
  var g='';for(var k=0;k<=4;k++){var v=mn+(mx-mn)*k/4;g+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="'+(L-6)+'" y="'+(Y(v)+3)+'" text-anchor="end">'+esc(rpShort(v))+'</text>'}
  var body='';
  if(mn<0)body+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="var(--fg-2)" stroke-width=".8"/>';
  if(sr.jual)M.forEach(function(m,i){var y0=Y(Math.max(0,m.jual)),y1=Y(Math.min(0,m.jual));body+='<rect x="'+(X(i)-bw/2)+'" y="'+y0+'" width="'+bw+'" height="'+Math.max(1,y1-y0)+'" rx="4" fill="var(--c1)" opacity=".85" data-tip="'+esc(m.l+'\nPenjualan '+rp(m.jual))+'"/>'});
  function line(key,col,name){
    var pts=M.map(function(m,i){return m[key]==null?null:[X(i),Y(m[key]),m]}).filter(Boolean);if(pts.length<1)return'';
    var o='<path d="'+pts.map(function(p,i){return(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join(' ')+'" fill="none" stroke="'+col+'" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
    pts.forEach(function(p){o+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4.5" fill="var(--surface)" stroke="'+col+'" stroke-width="2.2" data-tip="'+esc(p[2].l+'\n'+name+' '+rp(p[2][key]))+'"/>'});
    return o;
  }
  if(sr.laba)body+=line('laba','var(--c3)','Laba sebelum pajak');
  if(sr.kas)body+=line('kas','var(--c2)','Arus kas bersih');
  var xl=M.map(function(m,i){return'<text x="'+X(i)+'" y="'+(H-10)+'" text-anchor="middle">'+esc(m.l)+'</text>'}).join('');
  var tg=[['jual','Penjualan'],['laba','Laba'],['kas','Arus kas bersih']].map(function(z){return'<button type="button" class="'+(sr[z[0]]?'on':'')+'" data-act="ex-ser" data-s="'+z[0]+'">'+z[1]+'</button>'}).join('');
  var last=M[M.length-1],prv=M[M.length-2],dl=prv&&prv.jual>0?(last.jual-prv.jual)/prv.jual:null;
  return'<section class="card s8"><div class="cardhead"><h2>Tren 6 bulan terakhir</h2><div class="xtog">'+tg+'</div></div><svg class="xsvg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Tren penjualan dan laba 6 bulan">'+g+body+xl+'</svg><p class="hint" style="margin-top:4px">Arahkan kursor ke batang atau titik untuk melihat nilainya.'+(dl!=null?' Bulan ini '+(dl>=0?'naik ':'turun ')+dec(Math.abs(dl)*100)+'% dari bulan lalu.':'')+'</p></section>';
}
function exTarget(){
  var M=mtState(),key=mtStr(TODAY),p=M.plans[key],real=mtActual(key).jual;
  if(p&&p.basis){var B=mtActual(p.basis);return{t:Math.round(B.jual*(1+((p.pct&&p.pct.jual)||0)/100)),real:real,src:'Target '+mtLabel(key)}}
  return{t:mtActual(mtPrev(key)).jual,real:real,src:'Acuan: bulan lalu (belum ada target)'};
}
function exGaugeCard(c){
  var G=exTarget(),dm=new Date(TODAY.getFullYear(),TODAY.getMonth()+1,0).getDate(),el=TODAY.getDate(),pace=el/dm,pct=G.t>0?G.real/G.t:0,len=Math.PI*70,proj=el?G.real/el*dm:0;
  var col=pct>=pace?'var(--ok)':pct>=pace*.8?'var(--c3)':'var(--crit)',ang=Math.PI*(1-Math.min(1,pace)),mx=80+Math.cos(ang)*70,my=80-Math.sin(ang)*70,mx2=80+Math.cos(ang)*84,my2=80-Math.sin(ang)*84;
  return'<section class="card s4"><div class="cardhead"><h2>Capaian bulan ini</h2><span class="note">'+esc(G.src)+'</span></div><div class="xgauge"><svg viewBox="0 0 160 100" role="img" aria-label="Capaian penjualan bulan ini"><path d="M10 80 A70 70 0 0 1 150 80" fill="none" stroke="var(--surface-2)" stroke-width="16" stroke-linecap="round"/><path d="M10 80 A70 70 0 0 1 150 80" fill="none" stroke="'+col+'" stroke-width="16" stroke-linecap="round" stroke-dasharray="'+(len*Math.min(1,pct)).toFixed(1)+' '+len.toFixed(1)+'" data-tip="'+esc('Realisasi '+rp(G.real)+'\nTarget '+rp(G.t))+'"/><line x1="'+mx.toFixed(1)+'" y1="'+my.toFixed(1)+'" x2="'+mx2.toFixed(1)+'" y2="'+my2.toFixed(1)+'" stroke="var(--fg)" stroke-width="2" data-tip="'+esc('Laju ideal hari ini: '+dec(pace*100)+'% ('+rpShort(G.t*pace)+')')+'"/><text class="gv" x="80" y="72">'+Math.round(pct*100)+'%</text><text class="gs" x="80" y="88">dari '+esc(rpShort(G.t))+'</text></svg>'+
    '<div class="xgst"><div><span>Realisasi</span><b>'+rpShort(G.real)+'</b></div><div><span>Laju ideal</span><b>'+rpShort(G.t*pace)+'</b></div><div><span>Proyeksi akhir bulan</span><b>'+rpShort(proj)+'</b></div><div><span>Sisa hari</span><b>'+(dm-el)+'</b></div></div></div></section>';
}
function exDonut(items,center,sub){
  items=items.filter(function(x){return x.v>0});
  var tot=sum(items,function(x){return x.v});if(!tot)return'<p class="empty">Belum ada data.</p>';
  if(items.length>5){var rest=items.slice(5);items=items.slice(0,5);items.push({l:'Lainnya',v:sum(rest,function(x){return x.v})})}
  var r=54,C=2*Math.PI*r,acc=0,seg='',lg='';
  items.forEach(function(x,i){
    var f=x.v/tot,len=f*C,col=x.c||EX_COL[i%EX_COL.length],tip=x.l+'\n'+(x.t||rp(x.v))+' ('+dec(f*100)+'%)';
    seg+='<circle class="xs" data-i="'+i+'" cx="75" cy="75" r="'+r+'" stroke="'+col+'" stroke-dasharray="'+Math.max(0,len-1.5).toFixed(2)+' '+(C-Math.max(0,len-1.5)).toFixed(2)+'" stroke-dashoffset="'+(-acc).toFixed(2)+'" transform="rotate(-90 75 75)" data-tip="'+esc(tip)+'"/>';
    lg+='<li data-i="'+i+'"><i style="background:'+col+'"></i><span>'+esc(x.l)+'</span><em>'+dec(f*100)+'%</em></li>';
    acc+=len;
  });
  return'<div class="xdn"><svg viewBox="0 0 150 150" role="img"><circle cx="75" cy="75" r="'+r+'" fill="none" stroke="var(--surface-2)" stroke-width="18"/>'+seg+'<text class="ctr" x="75" y="77">'+esc(center)+'</text><text class="cts" x="75" y="90">'+esc(sub||'')+'</text></svg><ul class="xlg">'+lg+'</ul></div>';
}
function exDonutCard(t,note,items,center,sub,cls){return'<section class="card '+(cls||'s4')+'"><div class="cardhead"><h2>'+esc(t)+'</h2>'+(note?'<span class="note">'+esc(note)+'</span>':'')+'</div>'+exDonut(items,center,sub)+'</section>'}
function exFunnelCard(c){
  var D=c.D,ps=function(s){return D.pesanan.filter(function(p){return p.status===s}).length};
  var st=[['Draft pesanan',ps('Draft'),'fpdaftar','var(--fg-2)'],['Perlu dikemas',ps('Perlu Dikemas')+ps('Validasi Pesanan'),'fpproses','var(--c2)'],['Siap dikirim',ps('Siap Dikirim'),'fpproses','var(--c3)'],
    ['Dalam perjalanan',D.paket.filter(function(p){return p.status==='Dikirim'||p.status==='Transit'}).length,'pkdaftar','var(--c1)'],['Sudah diterima',D.paket.filter(function(p){return p.status==='Diterima'&&inR(p.tgl,c.r)}).length,'pkdaftar','var(--ok)'],['Gagal antar',D.paket.filter(function(p){return p.status==='Bermasalah'}).length,'pklacak','var(--crit)']];
  var mx=Math.max.apply(null,st.map(function(z){return z[1]}).concat([1]));
  return'<section class="card s4"><div class="cardhead"><h2>Alur pesanan sampai terkirim</h2><span class="note">Klik untuk membuka</span></div><div class="xfun">'+st.map(function(z){return'<a href="#'+(canTab(z[2])?z[2]:'exec')+'" data-tip="'+esc(z[0]+': '+z[1])+'"><span>'+esc(z[0])+'</span><div class="bar"><i style="width:'+Math.max(z[1]?4:0,Math.round(z[1]/mx*100))+'%;background:'+z[3]+'"></i></div><b>'+nf.format(z[1])+'</b></a>'}).join('')+'</div></section>';
}
function exTopCard(c){
  var mode=S.exTop||'pel',m={};
  if(mode==='sales')m=c.byS;else if(mode==='kat'){c.sl.forEach(function(x){m[x.kategori]=(m[x.kategori]||0)+x.total})}else c.sl.forEach(function(x){m[x.pelanggan]=(m[x.pelanggan]||0)+x.total});
  var it=Object.keys(m).map(function(k,i){return{l:k,v:m[k],t:rpShort(m[k])+' ('+dec(c.cur?m[k]/c.cur*100:0)+'%)',c:'var(--c'+(i%3+1)+')'}}).sort(function(a,b){return b.v-a.v}).slice(0,6);
  var tg=[['pel','Pelanggan'],['sales','Sales'],['kat','Kategori']].map(function(z){return'<button type="button" class="'+(mode===z[0]?'on':'')+'" data-act="ex-top" data-m="'+z[0]+'">'+z[1]+'</button>'}).join('');
  return'<section class="card s4"><div class="cardhead"><h2>Penjualan teratas</h2><div class="xtog">'+tg+'</div></div>'+(it.length?hbars(it):'<p class="empty">Belum ada data.</p>')+'</section>';
}
(function(){
  try{
    var tip=null;
    function get(){if(!tip){tip=document.createElement('div');tip.className='xtip';tip.hidden=true;document.body.appendChild(tip)}return tip}
    function pos(e){var t=get();t.style.left=Math.max(6,Math.min(window.innerWidth-t.offsetWidth-8,e.clientX+12))+'px';t.style.top=Math.min(window.innerHeight-t.offsetHeight-8,e.clientY+14)+'px'}
    document.addEventListener('mouseover',function(e){
      var t=e.target.closest?e.target.closest('[data-tip]'):null,el=get();
      if(!t){el.hidden=true}else{el.textContent=t.getAttribute('data-tip');el.hidden=false;pos(e)}
      var d=e.target.closest?e.target.closest('.xdn [data-i]'):null;
      document.querySelectorAll('.xdn.hi').forEach(function(x){x.classList.remove('hi');x.querySelectorAll('.on').forEach(function(y){y.classList.remove('on')})});
      if(d){var w=d.closest('.xdn');w.classList.add('hi');w.querySelectorAll('[data-i="'+d.getAttribute('data-i')+'"]').forEach(function(y){y.classList.add('on')})}
    });
    document.addEventListener('mousemove',function(e){if(tip&&!tip.hidden)pos(e)});
    document.addEventListener('scroll',function(){if(tip)tip.hidden=true},true);
  }catch(_){}
})();

/* ---------- Ekspor ke software akuntansi (Accurate, Jurnal.id, umum) ---------- */
var ACX_FMT={
 umum:{n:'Umum (CSV)',h:['Tanggal','No Jurnal','Keterangan','Kode Akun','Nama Akun','Debit','Kredit']},
 accurate:{n:'Accurate (Jurnal Umum)',h:['Tanggal','No. Bukti','Deskripsi','No. Akun','Nama Akun','Debit','Kredit']},
 jurnalid:{n:'Jurnal.id (Jurnal Umum)',h:['Tanggal Transaksi','Nomor Transaksi','Memo','Kode Akun','Nama Akun','Debit','Kredit']}
};
function acxState(){if(!S.acx){var r=range()||[];S.acx={fmt:'umum',from:iso(r[0]||new Date(TODAY.getFullYear(),0,1)),to:iso(r[1]?addDays(r[1],-1):TODAY)}}return S.acx}
function acxDmy(d){return pad(d.getDate(),2)+'/'+pad(d.getMonth()+1,2)+'/'+d.getFullYear()}
function acxJurnal(){
  var s=acxState(),f=pdate(s.from),t=pdate(s.to),am=acctMap(S.data.akun),F=ACX_FMT[s.fmt]||ACX_FMT.umum;
  if(!f||!t)return{n:0,rows:[F.h],debit:0,kredit:0};
  var L=S.data.jurnal.filter(function(j){return j.tgl>=f&&j.tgl<=t}).sort(function(a,b){return(a.tgl-b.tgl)||String(a.no).localeCompare(String(b.no))});
  var rows=[F.h].concat(L.map(function(j){var a=am[String(j.akun)];return[acxDmy(j.tgl),j.no,j.ket,String(j.akun),a?a.nama:'',Math.round(j.debit||0),Math.round(j.kredit||0)]}));
  return{n:L.length,rows:rows,debit:sum(L,function(j){return j.debit||0}),kredit:sum(L,function(j){return j.kredit||0})};
}
function acxCard(){
  var s=acxState(),X=acxJurnal();
  return'<section class="card s12"><h2>Ekspor ke software akuntansi</h2><p class="hint">Unduh jurnal dan daftar akun dalam CSV yang siap dipetakan ke fitur impor Accurate, Jurnal.id, atau software lain. Kolom bisa dipetakan ulang saat impor bila nama kolom di versi software Anda berbeda.</p>'+
    '<div class="form-grid" style="margin-top:12px">'+sel('acxFmt','Format',Object.keys(ACX_FMT).map(function(k){return'<option value="'+k+'"'+(k===s.fmt?' selected':'')+'>'+esc(ACX_FMT[k].n)+'</option>'}).join(''),'wide')+inp('acxFrom','Dari tanggal','type="date" value="'+esc(s.from)+'"')+inp('acxTo','Sampai tanggal','type="date" value="'+esc(s.to)+'"')+'</div>'+
    '<div class="sumline" style="margin-top:12px"><span><b>'+nf.format(X.n)+'</b> baris jurnal</span><span>Debit <b>'+rp(X.debit)+'</b></span><span>Kredit <b>'+rp(X.kredit)+'</b></span></div>'+
    '<div class="actions" style="margin-top:12px"><button type="button" class="btn primary" data-act="acx" data-k="jurnal"'+(X.n?'':' disabled')+'>Unduh jurnal CSV</button><button type="button" class="btn" data-act="acx" data-k="akun">Unduh daftar akun CSV</button></div></section>';
}
async function acxExport(k){
  var d=iso(TODAY),s=acxState();
  if(k==='akun'){
    var rows=[['Kode Akun','Nama Akun','Tipe','Saldo Normal']].concat(S.data.akun.map(function(a){return[String(a.kode),a.nama,a.tipe,a.normal]}));
    if(rows.length<2){toast('Daftar akun masih kosong.',true);return}
    await saveFile('daftar-akun-'+d+'.csv',rowsToCsv(rows));return;
  }
  var X=acxJurnal();if(!X.n){toast('Tidak ada jurnal pada rentang ini.',true);return}
  await saveFile('jurnal-'+s.fmt+'-'+s.from+'_'+s.to+'.csv',rowsToCsv(X.rows));
}
/* ---------- Cetak massal label pengiriman dan surat jalan ---------- */
function printHtml(title,body,css){
  var old=$('prFrame');if(old)old.remove();
  var f=document.createElement('iframe');f.id='prFrame';f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  var d=f.contentWindow.document;d.open();
  d.write('<!doctype html><html><head><meta charset="utf-8"><title>'+esc(title)+'</title><style>*{box-sizing:border-box}body{font:12px Arial,Helvetica,sans-serif;margin:0;color:#000}'+css+'</style></head><body>'+body+'</body></html>');
  d.close();
  setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){toast('Cetak tidak bisa dibuka di tampilan ini.',true)}},350);
}
function mfLabels(list){
  var co=S.company||'Pengirim',addr=(typeof companyAddr==='function'?companyAddr():'')||'';
  return list.map(function(p){
    var cod=p.metode==='cod'?'<div class="cod">COD '+esc(rp(ordT(p).gross))+'</div>':'<div class="cod nc">NON COD</div>';
    return'<div class="lb"><div class="lh"><b>'+esc(p.ekspedisi||'Ekspedisi')+'</b><span>'+esc(p.no)+'</span></div>'+
      '<div class="rs">'+esc(p.resi||'(belum ada resi)')+'</div>'+
      '<div class="bc">'+barsFor(p.resi||p.no)+'</div>'+
      '<div class="to"><small>PENERIMA</small><b>'+esc(p.pelanggan)+'</b> '+esc(p.hp||'')+'<br>'+esc(alamatText(p))+'</div>'+
      '<div class="fr"><small>PENGIRIM</small> '+esc(co)+(addr?', '+esc(addr):'')+'</div>'+
      '<div class="it"><small>ISI</small> '+esc(itemText(p))+'</div>'+cod+'</div>';
  }).join('');
}
/* Pita garis sederhana dari teks (bukan standar Code 128), cukup untuk dibaca manusia. Resi tetap tercetak jelas di atasnya. */
function barsFor(t){
  var h=0,out='';String(t).split('').forEach(function(ch,i){var c=ch.charCodeAt(0);for(var b=0;b<3;b++){var w=1+((c>>b)+i)%3;out+='<i style="width:'+w+'px"></i><i class="g" style="width:'+(1+(c+b)%2)+'px"></i>'}h++});
  return out;
}
function mfSuratJalan(list){
  var co=S.company||'',addr=(typeof companyAddr==='function'?companyAddr():'')||'';
  return list.map(function(p){
    var T=ordT(p),items=itemsOf(p);
    var rows=items.length?items.map(function(it,i){return'<tr><td>'+(i+1)+'</td><td>'+esc(it.bonus==='V'?'Voucher '+(it.lbl||''):(brgName(it.kode)||it.kode||''))+(it.bonus&&it.bonus!=='V'?' (bonus)':'')+'</td><td class="r">'+nf.format(it.qty||0)+'</td></tr>'}).join(''):'<tr><td>1</td><td>'+esc(itemText(p))+'</td><td class="r"></td></tr>';
    return'<section class="sj"><div class="sjh"><div><h1>SURAT JALAN</h1><b>'+esc(co)+'</b><br>'+esc(addr)+'</div><div class="sjr">No: <b>'+esc(p.no)+'</b><br>Tanggal: '+esc(fd(p.tglKirim||TODAY))+'<br>Resi: <b>'+esc(p.resi||'-')+'</b><br>Ekspedisi: '+esc(p.ekspedisi||'-')+'</div></div>'+
      '<p><b>Kepada:</b> '+esc(p.pelanggan)+' '+esc(p.hp||'')+'<br>'+esc(alamatText(p))+'</p>'+
      '<table><thead><tr><th>No</th><th>Nama barang</th><th class="r">Qty</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      (p.metode==='cod'?'<p><b>COD: '+esc(rp(T.gross))+'</b></p>':'')+
      '<div class="sjt"><div>Disiapkan<br><br><br>(__________)</div><div>Kurir<br><br><br>(__________)</div><div>Penerima<br><br><br>(__________)</div></div></section>';
  }).join('');
}
function mfPrint(kind){
  var list=mfList();if(!list.length){toast('Tidak ada paket pada pilihan ini.',true);return}
  if(kind==='label')printHtml('Label pengiriman',mfLabels(list),'@page{size:A6;margin:4mm}.lb{width:100%;height:136mm;border:1.5px solid #000;padding:6px;page-break-after:always;display:flex;flex-direction:column;gap:5px}.lb:last-child{page-break-after:auto}.lh{display:flex;justify-content:space-between;font-size:14px;border-bottom:2px solid #000;padding-bottom:3px}.rs{font:700 20px monospace;text-align:center;letter-spacing:1px}.bc{display:flex;justify-content:center;align-items:stretch;height:34px}.bc i{background:#000;display:block}.bc i.g{background:#fff}.to{font-size:13px;flex:1}.to b{font-size:15px}small{font-size:9px;font-weight:700;color:#444;display:block}.fr,.it{font-size:11px;border-top:1px dashed #000;padding-top:3px}.cod{font:700 18px Arial;text-align:center;border:2px solid #000;padding:3px}.cod.nc{font-size:13px;border-style:dashed}');
  else printHtml('Surat jalan',mfSuratJalan(list),'@page{size:A4;margin:12mm}.sj{page-break-after:always;min-height:250mm}.sj:last-child{page-break-after:auto}.sjh{display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:10px}h1{font-size:20px;margin:0 0 4px}.sjr{text-align:right;line-height:1.6}table{width:100%;border-collapse:collapse;margin:10px 0}th,td{border:1px solid #000;padding:5px 7px;text-align:left}th.r,td.r{text-align:right}.sjt{display:flex;justify-content:space-between;margin-top:40px;text-align:center}.sjt div{width:30%}');
}
/* ---------- Tur pengguna baru ---------- */
var TOUR_HINT={
 executive:'Ikhtisar kesehatan usaha: skor, tren 6 bulan, target bulan ini, dan wawasan otomatis. Klik grafik untuk detail.',
 agenda:'Agenda Saya dan Pusat Pengingat mengumpulkan hal yang perlu ditindaklanjuti hari ini.',
 umum:'Catat penjualan di Penjualan. Form input dan impor massal selalu ada di bagian atas halaman, tabelnya di bawah.',
 marketplace:'Pesanan Shopee, TikTok, dan Lazada, pencairan dana, serta rekonsiliasi pencairan.',
 fulfillment:'Daftar pesanan yang harus dikemas, proses paket (nomor resi, kirim), dan cetak manifes.',
 warehouse:'Stok per gudang, penerimaan, pengeluaran, transfer, dan opname. Pilih barang bisa dengan tombol pindai barcode.',
 purchasing:'Purchase Order, penerimaan dan faktur pemasok, pencocokan PO, dan prakiraan stok.',
 paket:'Pantau paket, update status Gagal Antar sampai Diterima. Setelah Diterima, status terkunci dan riwayatnya tercatat.',
 marketing:'Spending iklan, saldo iklan, target brand, dan kinerja ROAS.',
 ga:'Stok ATK dan seragam, barang masuk, pengeluaran, permintaan, dan jatah per karyawan.',
 finance:'Kas dan bank, piutang dan penagihan, hutang, rekonsiliasi COD dan Non COD, serta prakiraan kas.',
 sdm:'Data karyawan, import massal dengan template, dan serah terima inventaris kantor.',
 mgtarget:'Form target bulanan dan target per PIC berdasarkan data bulan lalu.',
 kol:'Data KOL dan affiliate, kampanye, biaya, pembayaran, dan komisi affiliate dari marketplace dengan jurnal otomatis.',
 kalk:'Hitung pajak (PPN, PPh 21, 23, 4(2), UMKM, Badan) dan kalkulator bisnis (harga jual, titik impas, cicilan, modal kerja).',
 ai:'Tanya jawab pajak dan masukan otomatis tentang kondisi keuangan serta perpajakan usaha Anda.',
 accounting:'Jurnal, buku besar, rekonsiliasi bank, laba rugi, neraca, dan tutup buku per bulan.',
 pajak:'PPN, PPh, faktur pajak, SPT, dan kalender pajak.',
 audit:'Temuan audit, tindak lanjut, dan jejak aktivitas pengguna.',
 pengajuan:'Buat dan pantau pengajuan anggaran sampai pencairan.',
 persetujuan:'Antrean dokumen yang menunggu persetujuan Anda.',
 laporan:'Laporan keuangan dan per divisi yang bisa diunduh sebagai PDF atau CSV.',
 master:'Data induk dan agregator, serta impor dan ekspor data.',
 pengguna:'Buat akun karyawan dan atur menu apa saja yang boleh dibuka.',
 pengaturan:'Profil usaha, pengesahan laporan, pajak, backup, dan laporan terjadwal.'
};
var tourSt={i:0,steps:[]};
function tourSteps(){
  var A=access(),nm=(A.nama||(S.who&&S.who.u)||'').toString(),G=visibleGroups(),st=[];
  st.push({t:'Selamat datang'+(nm?', '+nm:''),b:'Dasbor ini menampilkan menu sesuai jabatan Anda'+(A.peran?' ('+A.peran+')':'')+'. Tur singkat ini menunjukkan tempat memulai. Anda bisa membukanya lagi kapan saja dari tombol ? di bagian atas.'});
  st.push({t:'Berpindah menu',b:'Menu utama ada di sisi kiri (di ponsel: bilah bawah dan tombol Menu). Tiap menu punya sub menu berupa tab di bagian atas halaman. Tekan Ctrl+K untuk mencari faktur, pelanggan, resi, atau barang dari mana saja.'});
  G.filter(function(g){return TOUR_HINT[g.id]}).slice(0,5).forEach(function(g){st.push({t:g.l,b:TOUR_HINT[g.id]})});
  st.push({t:'Notifikasi dan tema',b:'Lonceng menampilkan hal yang perlu ditindaklanjuti, misalnya tagihan jatuh tempo dan paket gagal antar. Ikon bulan mengganti tampilan terang dan gelap.'});
  return st;
}
function tourKey(){return'dasbor.tour.'+((S.who&&(S.who.u||S.who.t))||'x')}
function tourSeen(){try{return localStorage.getItem(tourKey())==='1'}catch(_){return true}}
function tourOpen(){
  tourSt.steps=tourSteps();tourSt.i=0;
  var b=$('tourBox');if(!b){b=document.createElement('div');b.id='tourBox';b.className='gsbk';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');b.setAttribute('aria-label','Tur pengguna');document.body.appendChild(b)}
  b.hidden=false;tourRender();
}
function tourRender(){
  var b=$('tourBox');if(!b)return;
  var n=tourSt.steps.length,i=tourSt.i,s=tourSt.steps[i];
  b.innerHTML='<div class="gsm tourm"><div class="tourk">Langkah '+(i+1)+' dari '+n+'</div><h2>'+esc(s.t)+'</h2><p>'+esc(s.b)+'</p>'+
    '<div class="tourdots">'+tourSt.steps.map(function(_,k){return'<i'+(k===i?' class="on"':'')+'></i>'}).join('')+'</div>'+
    '<div class="actions" style="justify-content:space-between"><button type="button" class="btn" data-act="tour-x">'+(i===n-1?'Tutup':'Lewati')+'</button><span class="actions">'+(i===0?'<button type="button" class="btn" data-act="demo-start">Demo semua menu saya</button>':'')+(i>0?'<button type="button" class="btn" data-act="tour-prev">Kembali</button>':'')+(i<n-1?'<button type="button" class="btn primary" data-act="tour-next">Lanjut</button>':'<button type="button" class="btn" data-act="demo-start">Demo semua menu saya</button><button type="button" class="btn primary" data-act="tour-x">Mulai memakai</button>')+'</span></div></div>';
}
function tourClose(){var b=$('tourBox');if(b)b.hidden=true;try{localStorage.setItem(tourKey(),'1')}catch(_){}}
function tourAuto(){if(access().mode==='ok'&&!tourSeen())setTimeout(tourOpen,400)}
/* ---------- Pindai barcode (kamera atau scanner USB) ---------- */
var SCAN_IDS=['fProd','wBrg','kKode','rtbBrg'],scanSt={stream:null,timer:0,target:''};
function scanSupported(){return!!(window.BarcodeDetector&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}
function scanButtons(){
  return; /* ikon kamera disembunyikan atas permintaan; kolom scan barcode tetap ada */
  SCAN_IDS.forEach(function(id){
    var el=$(id);if(!el||el.tagName!=='SELECT')return;
    var lb=el.closest('label');if(!lb||lb.querySelector('.scanbtn'))return;
    lb.classList.add('hasscan');
    var b=document.createElement('button');b.type='button';b.className='scanbtn';b.setAttribute('data-act','scan');b.setAttribute('data-t',id);b.title='Pindai barcode barang';b.setAttribute('aria-label','Pindai barcode barang');
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 8v8M11 8v8M15 8v8M18 8v8"/></svg>';
    lb.appendChild(b);
  });
}
function scanStop(){
  if(scanSt.timer){clearInterval(scanSt.timer);scanSt.timer=0}
  if(scanSt.stream){scanSt.stream.getTracks().forEach(function(t){t.stop()});scanSt.stream=null}
  var b=$('scanBox');if(b)b.hidden=true;
}
function scanApply(code,target){
  code=String(code||'').trim();if(!code)return false;
  scanStop();
  if(target==='gs'){gsOpen();$('gsQ').value=code;gsRender();return true}
  var el=$(target),opt=null;
  var low=code.toLowerCase();
  if(el&&el.options)Array.prototype.forEach.call(el.options,function(o){if(!opt&&(String(o.value).toLowerCase()===low))opt=o});
  if(!opt&&el&&el.options){var st=S.data.stok.find(function(x){return String(x.barcode||'').toLowerCase()===low||String(x.kode).toLowerCase()===low});if(st)Array.prototype.forEach.call(el.options,function(o){if(!opt&&o.value===st.kode)opt=o})}
  if(!opt){toast('Kode '+code+' tidak ditemukan di daftar barang.');return false}
  el.value=opt.value;el.dispatchEvent(new Event('change',{bubbles:true}));
  var q=$('fQty');if(q&&target==='fProd')q.focus();
  toast('Dipilih: '+opt.textContent.trim());return true;
}
function scanOpen(target){
  scanSt.target=target;
  var b=$('scanBox');
  if(!b){
    b=document.createElement('div');b.id='scanBox';b.className='gsbk';
    b.innerHTML='<div class="gsm scanm" role="dialog" aria-modal="true" aria-label="Pindai barcode"><div class="scanv"><video id="scanVid" playsinline muted></video><div class="scanline"></div></div><p class="hint" id="scanNote"></p>'+
      '<form id="scanForm" class="actions" style="margin-top:8px"><input id="scanIn" placeholder="Ketik atau tembak kode dengan scanner" autocomplete="off" style="flex:1 1 180px"><button class="btn primary" type="submit">Pilih</button><button class="btn" type="button" data-act="scan-x">Tutup</button></form></div>';
    document.body.appendChild(b);
    b.addEventListener('click',function(e){if(e.target===b)scanStop()});
    $('scanForm').addEventListener('submit',function(e){e.preventDefault();scanApply($('scanIn').value,scanSt.target)});
  }
  b.hidden=false;$('scanIn').value='';
  var vid=$('scanVid'),note=$('scanNote');vid.parentNode.hidden=!scanSupported();
  if(!scanSupported()){note.textContent='Peramban ini belum bisa membaca barcode lewat kamera. Ketik kodenya, atau pakai scanner USB atau Bluetooth (arahkan kursor ke kolom di bawah lalu tembak).';$('scanIn').focus();return}
  note.textContent='Arahkan kamera ke barcode barang.';
  var det;try{det=new BarcodeDetector()}catch(_){det=null}
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false}).then(function(st){
    scanSt.stream=st;vid.srcObject=st;vid.play().catch(function(){});
    scanSt.timer=setInterval(function(){
      if(!det||vid.readyState<2)return;
      det.detect(vid).then(function(r){if(r&&r.length&&r[0].rawValue)scanApply(r[0].rawValue,scanSt.target)}).catch(function(){});
    },250);
  }).catch(function(){vid.parentNode.hidden=true;note.textContent='Kamera tidak bisa dipakai (izin ditolak atau tidak ada kamera). Ketik kodenya di bawah.';$('scanIn').focus()});
}
/* ---------- Management Target: target bulanan dari data bulan lalu +/- persentase ---------- */
var MT_M=[['jual','Penjualan (omzet)','in','rp'],['trx','Jumlah faktur penjualan','in','n'],['hpp','HPP','out','rp'],['gaji','Gaji','out','rp'],['mkt','Marketing','out','rp'],['ops','Operasional','out','rp']];
function mtParse(s){var m=/^(\d{4})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,1):null}
function mtStr(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)}
function mtPrev(s){var d=mtParse(s);return d?mtStr(new Date(d.getFullYear(),d.getMonth()-1,1)):''}
function mtLabel(s){var d=mtParse(s);return d?['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][d.getMonth()]+' '+d.getFullYear():'-'}
function mtActual(ms){
  var a=mtParse(ms);if(!a)return{jual:0,trx:0,hpp:0,gaji:0,mkt:0,ops:0};
  var b=new Date(a.getFullYear(),a.getMonth()+1,1);
  var fk=(S.data.penjualan||[]).filter(function(x){return x.status!=='Retur'&&x.tgl&&x.tgl>=a&&x.tgl<b});
  var o={jual:sum(fk,function(x){return x.total}),trx:fk.length,hpp:0,gaji:0,mkt:0,ops:0};
  var am=acctMap(S.data.akun),bal=glBal(S.data.jurnal,a,b);
  Object.keys(bal).forEach(function(k){
    var ac=acct(am,k),v=nat(ac,bal[k]),nm=String(ac.nama||'').toLowerCase();
    if(ac.tipe==='HPP')o.hpp+=v;
    else if(ac.tipe==='Beban'){if(/gaji|upah|tunjangan|honor/.test(nm))o.gaji+=v;else if(/pemasaran|iklan|marketing/.test(nm))o.mkt+=v;else o.ops+=v}
  });
  ['hpp','gaji','mkt','ops'].forEach(function(k){o[k]=Math.max(0,Math.round(o[k]))});
  return o;
}
function mtState(){
  if(S.mt)return S.mt;
  var j=opnJson('mgt.target'),pl=j&&j.plans&&typeof j.plans==='object'?j.plans:{};
  S.mt={bulan:mtStr(TODAY),plans:pl};return S.mt;
}
function mtPlan(){
  var M=mtState(),p=M.plans[M.bulan];
  if(!p){p=M.plans[M.bulan]={basis:mtPrev(M.bulan),pct:{},pic:{}}}
  MT_M.forEach(function(m){if(typeof p.pct[m[0]]!=='number')p.pct[m[0]]=0});
  return p;
}
function mtCalc(){
  var M=mtState(),P=mtPlan(),B=mtActual(P.basis),R=mtActual(M.bulan),T={};
  MT_M.forEach(function(m){var k=m[0];T[k]=m[3]==='n'?Math.round(B[k]*(1+P.pct[k]/100)):Math.round(B[k]*(1+P.pct[k]/100))});
  var cost=function(o){return o.hpp+o.gaji+o.mkt+o.ops};
  B.laba=B.jual-cost(B);T.laba=T.jual-cost(T);R.laba=R.jual-cost(R);
  B.biaya=cost(B);T.biaya=cost(T);R.biaya=cost(R);
  var started=mtParse(M.bulan)<=TODAY;
  return{M:M,P:P,B:B,T:T,R:R,started:started};
}
function mtFmt(m,v){return m==='n'?nf.format(Math.round(v))+' faktur':rp(v)}
function mtStatus(kind,real,tgt,started){
  if(!started)return'<span class="chip acc">Belum mulai</span>';
  if(!(tgt>0))return real>0?'<span class="chip warn">Tanpa target</span>':'<span class="chip">-</span>';
  var r=real/tgt;
  if(kind==='in')return'<span class="chip '+(r>=1?'ok':r>=0.8?'warn':'crit')+'">'+(r>=1?'Tercapai':r>=0.8?'Mendekati':'Di bawah')+' '+dec(r*100)+'%</span>';
  return'<span class="chip '+(r>1?'crit':r>=0.85?'warn':'ok')+'">'+(r>1?'Melebihi':r>=0.85?'Hampir batas':'Aman')+' '+dec(r*100)+'%</span>';
}
function mtRowCells(C,m){
  var k=m[0],b=C.B[k],t=C.T[k],r=C.R[k];
  return{b:mtFmt(m[3],b),r:mtFmt(m[3],r),st:mtStatus(m[2],r,t,C.started)};
}
function mtSumHtml(C){
  var dl=C.T.laba-C.B.laba,pj=C.B.jual?(C.T.jual/C.B.jual-1)*100:0;
  return'<div class="kal-kp"><div class="kpi"><div class="l">Target penjualan <span class="chip acc">'+(pj>0?'+':'')+dec(pj)+'%</span></div><div class="v">'+rpShort(C.T.jual)+'</div><div class="s">Bulan lalu '+rp(C.B.jual)+'</div></div>'+
    '<div class="kpi"><div class="l">Batas total biaya</div><div class="v">'+rpShort(C.T.biaya)+'</div><div class="s">HPP, gaji, marketing, operasional. Bulan lalu '+rp(C.B.biaya)+'</div></div>'+
    '<div class="kpi kal-dark"><div class="l">Target laba bersih</div><div class="v">'+rpShort(C.T.laba)+'</div><div class="s">'+(dl>=0?'Naik ':'Turun ')+rp(Math.abs(dl))+' dari bulan lalu ('+rp(C.B.laba)+')</div></div></div>';
}
function mtChart(C){return{type:'bud',title:'Target vs realisasi '+mtLabel(C.M.bulan),aLab:'Target',rLab:'Realisasi',items:chBudItems(MT_M.filter(function(m){return m[3]==='rp'}).map(function(m){return{l:m[1],bud:C.T[m[0]],real:C.R[m[0]]}}).concat([{l:'Laba bersih',bud:Math.max(0,C.T.laba),real:Math.max(0,C.R.laba)}]),12,true),empty:'Belum ada data.'}}
function viewMgTarget(){
  var C=mtCalc(),M=C.M,P=C.P,ro=roHere(),dis=ro?' disabled':'',msg=S.msg.mgtForm;
  var rows=MT_M.map(function(m){
    var k=m[0],c=mtRowCells(C,m);
    return'<tr><td>'+esc(m[1])+'</td><td class="r n">'+c.b+'</td>'+
      '<td class="r"><div class="kal-pc" style="justify-content:flex-end"><input id="mgtP_'+k+'" style="width:84px" type="number" step="0.5" value="'+P.pct[k]+'" aria-label="Naik atau turun persen '+esc(m[1])+'"'+dis+'><span>%</span></div></td>'+
      '<td class="r"><input id="mgtV_'+k+'" class="kal-rp" type="number" min="0" step="'+(m[3]==='n'?1:1000)+'" value="'+C.T[k]+'" aria-label="Target '+esc(m[1])+'"'+dis+'></td>'+
      '<td class="r n" id="mgtR_'+k+'">'+c.r+'</td><td id="mgtS_'+k+'">'+c.st+'</td></tr>';
  }).join('');
  var lb='<tr class="btot"><th class="ns">Laba bersih (penjualan dikurangi biaya)</th><td class="r n" id="mgtB_laba">'+rp(C.B.laba)+'</td><td class="r n" id="mgtPL">'+(C.B.laba?(C.T.laba/C.B.laba-1>=0?'+':'')+dec((C.T.laba/C.B.laba-1)*100)+'%':'-')+'</td><td class="r n" id="mgtT_laba"><b>'+rp(C.T.laba)+'</b></td><td class="r n" id="mgtR_laba">'+rp(C.R.laba)+'</td><td id="mgtS_laba">'+mtStatus('in',C.R.laba,C.T.laba,C.started)+'</td></tr>';
  return'<div class="grid">'+
  '<section class="card s4"><div class="cardhead"><h2>Form pembuatan target</h2></div><div class="form-grid" style="grid-template-columns:1fr">'+
    inp('mgtBulan','Bulan target','type="month" value="'+esc(M.bulan)+'"'+dis)+
    inp('mgtBasis','Basis data (bulan lalu)','type="month" value="'+esc(P.basis)+'"'+dis)+
    inp('mgtAll','Naik / turun semua metrik (%)','type="number" step="0.5" placeholder="mis. 10 atau -5"'+dis)+
    '</div><p class="hint" style="margin:6px 0 10px">Target = data basis dikali (1 + persen). Isi persen positif untuk menaikkan, negatif untuk menurunkan. Target juga bisa diketik langsung dan persen menyesuaikan.</p>'+
    '<div class="actions">'+(ro?'':'<button type="button" class="btn" data-act="mgt-all">Terapkan ke semua</button><button type="button" class="btn primary" data-act="mgt-save">Simpan target</button><button type="button" class="btn" data-act="mgt-kal">Pakai di Kalkulator</button><button type="button" class="btn" data-act="mgt-reset">Reset persen</button>')+'</div>'+
    '<p class="msg'+(msg&&msg.err?' err':'')+'" data-for="mgtForm" style="margin-top:8px">'+esc(msg?msg.t:'')+'</p></section>'+
  '<div class="s8"><div id="mgtSum">'+mtSumHtml(C)+'</div><section class="card" style="margin-top:14px"><h2>Target vs realisasi '+esc(mtLabel(M.bulan))+'</h2><div id="mgtChart">'+chartHtml(mtChart(C))+'</div></section></div>'+
  '<section class="card s12"><h2>Target '+esc(mtLabel(M.bulan))+' dari data '+esc(mtLabel(P.basis))+'</h2><div class="tbl"><table class="kal-t"><thead><tr><th class="ns">Metrik</th><th class="ns r">Bulan lalu ('+esc(mtLabel(P.basis))+')</th><th class="ns r">Naik / turun</th><th class="ns r">Target</th><th class="ns r">Realisasi</th><th class="ns" style="min-width:150px">Status</th></tr></thead><tbody>'+rows+lb+'</tbody></table></div>'+
    '<p class="hint" style="margin-top:8px">Realisasi dihitung dari faktur penjualan dan jurnal bulan target. Biaya: aman sampai 85% dari target, melebihi di atas 100%. Penjualan: tercapai di 100% atau lebih.</p></section></div>';
}
function mtUpdate(skip){
  var C=mtCalc(),set=function(id,h){var e=$(id);if(e)e.innerHTML=h};
  set('mgtSum',mtSumHtml(C));set('mgtChart',chartHtml(mtChart(C)));
  MT_M.forEach(function(m){var k=m[0],c=mtRowCells(C,m),e=$('mgtV_'+k),p=$('mgtP_'+k);
    if(e&&e.id!==skip)e.value=C.T[k];if(p&&p.id!==skip)p.value=C.P.pct[k];set('mgtR_'+k,c.r);set('mgtS_'+k,c.st)});
  set('mgtT_laba','<b>'+rp(C.T.laba)+'</b>');set('mgtR_laba',rp(C.R.laba));set('mgtS_laba',mtStatus('in',C.R.laba,C.T.laba,C.started));
  set('mgtPL',C.B.laba?(C.T.laba/C.B.laba-1>=0?'+':'')+dec((C.T.laba/C.B.laba-1)*100)+'%':'-');
}
function mtInput(t){
  var M=mtState(),id=t.id,m;
  if(id==='mgtBulan'){if(mtParse(t.value)){M.bulan=t.value;renderView()}return true}
  if(id==='mgtBasis'){if(mtParse(t.value)){mtPlan().basis=t.value;renderView()}return true}
  if(id==='mgtAll')return true;
  if(id==='mgtPicPct'){mtPlan().picPct=+t.value||0;return true}
  if((m=id.match(/^mgtQ_(\d+)$/))){var E=picEntities()[+m[1]];if(E){var P2=mtPlan();P2.pic=P2.pic||{};P2.pic[E.k]=Math.max(0,num(t.value)||0);picUpdate()}return true}
  if((m=id.match(/^mgt([PV])_(\w+)$/))){
    var P=mtPlan(),B=mtActual(P.basis),k=m[2];
    if(typeof P.pct[k]!=='number')return true;
    if(m[1]==='P')P.pct[k]=+t.value||0;
    else{var v=Math.max(0,num(t.value)||0);P.pct[k]=B[k]>0?Math.round((v/B[k]-1)*1000)/10:0}
    mtUpdate(id);return true;
  }
  return false;
}
function mtToKal(){
  var C=mtCalc();S.kalBulan=/^\d{4}-\d{2}$/.test(C.M.bulan||'')?C.M.bulan:kalBulan();S.kal=null;var K=kalState();
  K.nama='Target '+mtLabel(C.M.bulan);K.target=C.T.jual;K.basis='target';K.aktual=null;
  var map={hpp:'hpp',gaji:'gaji',mkt:'mkt',ops:'ops'};
  K.pos.forEach(function(p){if(p.auto&&map[p.auto]&&C.T.jual>0)p.pct=Math.round(C.T[map[p.auto]]/C.T.jual*1000)/10});
  S.kal=K;
}
/* ---------- Kalkulator Bisnis: rasio alokasi dan batas aman anggaran ---------- */
var KAL_COL=['#ef4476','#f59e0b','#4f46e5','#06b6d4','#9333ea','#14b8a6','#84cc16','#f97316'];
function kalDefault(){
  return{nama:'Proyeksi dan Realisasi Bisnis Bulanan',target:0,aktual:null,basis:'aktual',pos:[
    {nama:'HPP (Harga Pokok Penjualan)',pct:25,real:0,auto:'hpp'},{nama:'Gaji',pct:7,real:0,auto:'gaji'},{nama:'Marketing',pct:50,real:0,auto:'mkt'},
    {nama:'Operasional',pct:6,real:0,auto:'ops'},{nama:'Dana Cadangan / Investasi',pct:2,real:0,auto:''}]};
}
function kalBulan(){return S.kalBulan&&mtParse(S.kalBulan)?S.kalBulan:mtStr(TODAY)}
function kalKey(b){return'kal.bisnis.'+b}
function kalRange(){var d=mtParse(kalBulan());return[d,new Date(d.getFullYear(),d.getMonth()+1,1)]}
function kalFromJson(j,d){return{nama:String(j.nama||d.nama),target:+j.target||0,aktual:j.aktual==null?null:+j.aktual,basis:j.basis==='target'?'target':'aktual',pos:j.pos.map(function(p){return{nama:String(p.nama||''),pct:+p.pct||0,real:+p.real||0,auto:String(p.auto||'')}})}}
function kalState(){
  if(S.kal)return S.kal;
  var b=kalBulan(),j=opnJson(kalKey(b)),d=kalDefault();d.nama+=' '+mtLabel(b);
  if(j&&Array.isArray(j.pos)&&j.pos.length)d=kalFromJson(j,d);
  else{var o=opnJson('kal.bisnis');if(o&&Array.isArray(o.pos)&&o.pos.length){d=kalFromJson(o,d);d.nama=kalDefault().nama+' '+mtLabel(b);d.target=0;d.aktual=null;d.pos.forEach(function(p){p.real=0})}}
  S.kal=d;return d;
}
function kalGoto(b){if(!mtParse(b))return;S.kalBulan=b;S.kal=null;setMsg('kalForm','',false);renderView()}
function kalSalin(){
  var b=kalBulan(),pv=mtPrev(b),j=opnJson(kalKey(pv));
  if(!(j&&Array.isArray(j.pos)&&j.pos.length)){setMsg('kalForm','Bulan '+mtLabel(pv)+' belum punya pengaturan tersimpan.',true);renderView();return}
  var d=kalFromJson(j,kalDefault());d.nama=kalDefault().nama+' '+mtLabel(b);d.aktual=null;d.pos.forEach(function(p){p.real=0});S.kal=d;
  setMsg('kalForm','Persentase pos dan target disalin dari '+mtLabel(pv)+'. Realisasi dikosongkan. Tekan Simpan untuk menyimpan bulan '+mtLabel(b)+'.');renderView();
}
function kalBulanSimpan(){return(S.data.pengaturan||[]).map(function(x){var m=/^kal\.bisnis\.(\d{4}-\d{2})$/.exec(x.kunci||'');return m?m[1]:''}).filter(Boolean).sort().reverse()}
function kalBulanHtml(){
  var b=kalBulan(),sv=kalBulanSimpan(),nx=mtStr(new Date(mtParse(b).getFullYear(),mtParse(b).getMonth()+1,1));
  return'<section class="card s12"><div class="cardhead ctl"><h2>Pengaturan per bulan: '+esc(mtLabel(b))+'</h2><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button type="button" class="btn sm" data-act="kal-bln" data-b="'+esc(mtPrev(b))+'">&lsaquo; Bulan lalu</button><input id="kalBln" type="month" value="'+esc(b)+'" aria-label="Pilih bulan"><button type="button" class="btn sm" data-act="kal-bln" data-b="'+nx+'">Bulan depan &rsaquo;</button>'+(roHere()?'':'<button type="button" class="btn" data-act="kal-salin">Salin dari bulan lalu</button>')+'</div></div>'+
    '<p class="hint">Target penjualan, persentase pos, dan realisasi disimpan sendiri-sendiri untuk tiap bulan. Penjualan aktual dan tarikan jurnal otomatis memakai bulan yang dipilih. Tekan Simpan sebelum pindah bulan.</p>'+
    '<div class="kal-bl">'+(sv.length?'Bulan tersimpan: '+sv.slice(0,12).map(function(m){return'<button type="button" class="chip '+(m===b?'acc':'')+'" data-act="kal-bln" data-b="'+m+'">'+esc(mtLabel(m))+'</button>'}).join(' '):'<small class="dim">Belum ada bulan yang tersimpan.</small>')+'</div></section>';
}
function kalAuto(){
  var r=kalRange();
  return sum((S.data.penjualan||[]).filter(function(x){return x.status!=='Retur'&&x.tgl&&x.tgl>=r[0]&&x.tgl<r[1]}),function(x){return x.total});
}
function kalCalc(){
  var K=kalState(),auto=kalAuto(),A=K.aktual==null?auto:K.aktual,T=K.target||0,base=K.basis==='target'?T:A;
  var rows=K.pos.map(function(p,i){
    var lim=p.pct/100*base,ser=lim>0?p.real/lim:(p.real>0?Infinity:0);
    return{i:i,p:p,tgt:p.pct/100*T,jat:p.pct/100*A,lim:lim,ser:ser,sel:lim-p.real};
  });
  var tp=sum(K.pos,function(p){return p.pct}),tr=sum(K.pos,function(p){return p.real});
  return{K:K,auto:auto,A:A,T:T,base:base,rows:rows,tp:tp,sisaPct:100-tp,tl:tp/100*base,tr:tr,kas:A-tr,capai:T>0?A/T:null,laba:(100-tp)/100*base,labaT:(100-tp)/100*T};
}
function kalSt(ser){return ser>1?['Melebihi batas','crit']:ser>=0.85?['Hampir batas','warn']:['Aman','ok']}
function kalSerHtml(r){
  var st=kalSt(r.ser),sp=isFinite(r.ser)?dec(r.ser*100)+'%':'tak terbatas';
  return'<span class="chip '+st[1]+'">'+(r.lim>0||r.p.real>0?st[0]+', '+sp:'Belum ada batas')+'</span><br><small class="'+(r.sel<0?'kal-neg':'kal-pos')+'">'+(r.sel<0?'Lebih '+rp(-r.sel):'Hemat '+rp(r.sel))+'</small>';
}
function kalSumHtml(C){
  var over=C.tp>100,K=C.K;
  return'<div class="kal-kp"><div class="kpi"><div class="l">Total alokasi pos <span class="chip '+(over?'crit':'acc')+'">'+dec(C.tp)+'%</span></div><div class="v">'+rp(C.tl)+'</div><div class="s">Batas aman total pengeluaran, dari '+(K.basis==='target'?'target':'aktual')+' '+rpShort(C.base)+'</div></div>'+
    '<div class="kpi"><div class="l">Sisa / laba bersih <span class="chip '+(C.sisaPct<0?'crit':'ok')+'">'+dec(C.sisaPct)+'%</span></div><div class="v'+(C.sisaPct<0?' neg':'')+'">'+rp(C.laba)+'</div><div class="s">'+(C.sisaPct<0?'Alokasi melebihi 100%, kurangi persentase pos':'100% dikurangi total alokasi pos')+'</div></div>'+
    '<div class="kpi kal-dark"><div class="l">Sisa kas riil aktual</div><div class="v">'+rp(C.kas)+'</div><div class="s">Realisasi biaya '+rp(C.tr)+(C.tl?', '+(C.tr<=C.tl?'hemat '+rp(C.tl-C.tr):'lebih '+rp(C.tr-C.tl))+' dari batas aman':'')+'</div></div></div>';
}
function kalVizHtml(C){
  var segs=C.rows.filter(function(r){return r.p.pct>0}).map(function(r){return'<div class="kal-seg" style="flex:'+r.p.pct+' 1 0;background:'+KAL_COL[r.i%KAL_COL.length]+'" title="'+esc(r.p.nama)+' '+dec(r.p.pct)+'%">'+(r.p.pct>=5?dec(r.p.pct)+'%':'')+'</div>'}).join('');
  if(C.sisaPct>0)segs+='<div class="kal-seg" style="flex:'+C.sisaPct+' 1 0;background:var(--ok)" title="Sisa / laba bersih">'+(C.sisaPct>=5?dec(C.sisaPct)+'%':'')+'</div>';
  var lg=C.rows.map(function(r){return'<span><i style="background:'+KAL_COL[r.i%KAL_COL.length]+'"></i>'+esc(r.p.nama||'(tanpa nama)')+': <b>'+dec(r.p.pct)+'%</b></span>'}).join('')+'<span class="kal-lab"><i style="background:var(--ok)"></i>Sisa / laba bersih: <b>'+dec(C.sisaPct)+'%</b></span>';
  return'<div class="kal-stack" role="img" aria-label="Proporsi alokasi anggaran">'+(segs||'<div class="kal-seg" style="flex:1;background:var(--surface-2);color:var(--fg-2)">Belum ada alokasi</div>')+'</div><div class="kal-leg">'+lg+'</div>';
}
function kalProgHtml(C){
  if(C.capai==null)return'<p class="hint">Isi target penjualan untuk melihat rasio pencapaian.</p>';
  var pc=C.capai,tone=pc>=1?'ok':pc>=0.8?'warn':'crit',lab=pc>=1?'Target tercapai':pc>=0.8?'Mendekati target':'Di bawah target';
  return'<div class="kal-pr"><span>Rasio pencapaian penjualan</span><span><span class="chip '+tone+'">'+lab+'</span> <b>'+dec(pc*100)+'%</b></span></div><div class="bar"><div class="tr"><i style="width:'+Math.min(100,pc*100).toFixed(1)+'%;background:var(--'+tone+')"></i></div></div><div class="kal-pr"><small class="'+(C.A<C.T?'kal-neg':'kal-pos')+'">Selisih penjualan: '+(C.A<C.T?'-':'+')+rp(Math.abs(C.A-C.T))+'</small><small class="dim">(Aktual dibanding Target)</small></div>';
}
function viewKalBisnis(){
  var C=kalCalc(),K=C.K,ro=roHere(),dis=ro?' disabled':'';
  var rowsH=C.rows.map(function(r){
    var c=KAL_COL[r.i%KAL_COL.length];
    return'<tr><td><span class="kal-dot" style="background:'+c+'"></span><input id="kalN'+r.i+'" class="kal-nm" value="'+esc(r.p.nama)+'" aria-label="Nama pos"'+dis+'></td>'+
      '<td><div class="kal-pc"><input id="kalP'+r.i+'" type="number" min="0" max="100" step="0.5" value="'+r.p.pct+'" aria-label="Persentase alokasi"'+dis+'><span>%</span><input id="kalS'+r.i+'" type="range" min="0" max="100" step="0.5" value="'+Math.min(100,r.p.pct)+'" aria-label="Geser persentase"'+dis+'></div></td>'+
      '<td class="r n" id="kalT'+r.i+'">'+rp(r.tgt)+'</td><td class="r n"><b id="kalJ'+r.i+'">'+rp(r.jat)+'</b></td><td class="r n" id="kalL'+r.i+'">'+rp(r.lim)+'</td>'+
      '<td class="r"><input id="kalR'+r.i+'" class="kal-rp" type="number" min="0" step="1" value="'+(r.p.real||'')+'" placeholder="0" aria-label="Realisasi pengeluaran"'+dis+'></td>'+
      '<td id="kalX'+r.i+'">'+kalSerHtml(r)+'</td><td>'+(ro?'':'<button type="button" class="btn sm" data-act="kal-del" data-i="'+r.i+'" aria-label="Hapus pos">Hapus</button>')+'</td></tr>';
  }).join('');
  var seg='<div class="seg" role="group" aria-label="Basis batas aman">'+[['aktual','Dari penjualan aktual'],['target','Dari target penjualan']].map(function(m){return'<button type="button" class="'+(K.basis===m[0]?'on':'')+'" data-act="kal-basis" data-b="'+m[0]+'" aria-pressed="'+(K.basis===m[0])+'">'+m[1]+'</button>'}).join('')+'</div>';
  var msg=S.msg.kalForm;
  return'<div class="grid">'+kalBulanHtml()+
  '<section class="card s4"><div class="cardhead"><h2>Basis penjualan (100%)</h2></div><div class="form-grid" style="grid-template-columns:1fr">'+
    inp('kalNama','Nama skenario / periode','value="'+esc(K.nama)+'" autocomplete="off"'+dis)+
    inp('kalTgt','Target penjualan (Rp)','type="number" min="0" step="1" value="'+(K.target||'')+'" placeholder="0"'+dis)+
    inp('kalAkt','Pencapaian / aktual penjualan (Rp)','type="number" min="0" step="1" value="'+(K.aktual==null?'':K.aktual)+'" placeholder="Otomatis: '+nf.format(Math.round(C.auto))+'"'+dis)+
    '</div><p class="hint" style="margin:6px 0 10px">Kosongkan aktual untuk memakai data faktur penjualan pada bulan '+esc(mtLabel(kalBulan()))+': <b>'+rp(C.auto)+'</b>.</p><div id="kalProg">'+kalProgHtml(C)+'</div></section>'+
  '<div class="s8"><div id="kalSum">'+kalSumHtml(C)+'</div><section class="card" style="margin-top:14px"><h2>Proporsi alokasi anggaran (basis 100%)</h2><div id="kalViz">'+kalVizHtml(C)+'</div></section></div>'+
  '<section class="card s12"><h2>Batas aman vs realisasi per pos</h2><div id="kalChart">'+chartHtml(kalChart(C))+'</div></section>'+
  '<section class="card s12"><div class="cardhead ctl"><h2>Parameter alokasi dan realisasi pos biaya</h2>'+seg+'</div>'+
    '<p class="hint">Atur persentase tiap pos. Batas aman pengeluaran pos = persentase dikali basis penjualan. Realisasi dibandingkan dengan batas itu: aman sampai 85%, hampir batas 85 sampai 100%, melebihi di atas 100%.</p>'+
    '<div class="tbl"><table class="kal-t"><thead><tr><th class="ns">Nama pos</th><th class="ns">Persentase</th><th class="ns r">Alokasi target</th><th class="ns r">Jatah aktual</th><th class="ns r">Batas aman</th><th class="ns r">Realisasi</th><th class="ns">Serapan dan selisih</th><th class="ns"></th></tr></thead><tbody>'+rowsH+'</tbody></table></div>'+
    '<div class="actions" style="margin-top:12px">'+(ro?'':'<button type="button" class="btn primary" data-act="kal-add">+ Tambah pos</button><button type="button" class="btn" data-act="kal-pull">Tarik realisasi dari jurnal</button><button type="button" class="btn" data-act="kal-same">Samakan realisasi = batas aman</button><button type="button" class="btn primary" data-act="kal-save"'+(S.busy?' disabled':'')+'>Simpan skenario</button><button type="button" class="btn" data-act="kal-reset">Reset default</button>')+'<button type="button" class="btn" data-act="kal-copy">Salin laporan</button></div>'+
    '<div style="margin-top:10px">'+dlBtns('kalbisnis')+'</div><p class="msg'+(msg&&msg.err?' err':'')+'" data-for="kalForm" style="margin-top:8px">'+esc(msg?msg.t:'')+'</p>'+
    '<p class="hint" style="margin-top:6px">Tarik realisasi mengisi HPP, Gaji, Marketing, dan Operasional dari akun Jurnal pada periode terpilih (HPP dari akun bertipe HPP, Gaji dari akun bernama gaji, upah, atau tunjangan, Marketing dari akun pemasaran atau iklan, Operasional dari beban lainnya). Pos tanpa pemetaan diisi manual.</p></section></div>';
}
function kalChart(C){return{type:'bud',title:'Batas aman vs realisasi per pos',aLab:'Batas aman',rLab:'Realisasi',items:chBudItems(C.rows.map(function(r){return{l:r.p.nama||'(tanpa nama)',bud:r.lim,real:r.p.real}}),12,true),empty:'Isi persentase pos dan basis penjualan untuk melihat batas aman.'}}
function kalUpdate(){
  var C=kalCalc();
  var s=$('kalSum');if(s)s.innerHTML=kalSumHtml(C);var z=$('kalViz');if(z)z.innerHTML=kalVizHtml(C);var pg=$('kalProg');if(pg)pg.innerHTML=kalProgHtml(C);var kc=$('kalChart');if(kc)kc.innerHTML=chartHtml(kalChart(C));
  C.rows.forEach(function(r){var set=function(id,h){var e=$(id);if(e)e.innerHTML=h};set('kalT'+r.i,rp(r.tgt));set('kalJ'+r.i,rp(r.jat));set('kalL'+r.i,rp(r.lim));set('kalX'+r.i,kalSerHtml(r))});
}
function kalInput(t){
  var K=kalState(),id=t.id,m;
  if(id==='kalNama'){K.nama=t.value;return true}
  if(id==='kalTgt'){K.target=Math.max(0,num(t.value)||0);kalUpdate();return true}
  if(id==='kalAkt'){K.aktual=t.value.trim()===''?null:Math.max(0,num(t.value)||0);kalUpdate();return true}
  if((m=id.match(/^kal([NPSR])(\d+)$/))&&K.pos[+m[2]]){
    var p=K.pos[+m[2]];
    if(m[1]==='N')p.nama=t.value;
    else if(m[1]==='R')p.real=Math.max(0,num(t.value)||0);
    else{p.pct=Math.max(0,Math.min(100,+t.value||0));var o=$(m[1]==='P'?'kalS'+m[2]:'kalP'+m[2]);if(o)o.value=p.pct}
    kalUpdate();return true;
  }
  return false;
}
function kalPull(){
  var K=kalState(),r=kalRange(),am=acctMap(S.data.akun),b=glBal(S.data.jurnal,r[0],r[1]),acc={hpp:0,gaji:0,mkt:0,ops:0};
  Object.keys(b).forEach(function(k){
    var a=acct(am,k),v=nat(a,b[k]),nm=String(a.nama||'').toLowerCase();
    if(a.tipe==='HPP')acc.hpp+=v;
    else if(a.tipe==='Beban'){if(/gaji|upah|tunjangan|honor/.test(nm))acc.gaji+=v;else if(/pemasaran|iklan|marketing/.test(nm))acc.mkt+=v;else acc.ops+=v}
  });
  var n=0;K.pos.forEach(function(p){if(p.auto&&acc[p.auto]!=null){p.real=Math.max(0,Math.round(acc[p.auto]));n++}});
  setMsg('kalForm',n?'Realisasi '+n+' pos diisi dari jurnal ('+mtLabel(kalBulan())+').':'Tidak ada pos yang terhubung ke akun jurnal.',!n);
  renderView();
}
function kalText(C){
  var K=C.K,L=[K.nama,'Target penjualan: '+rp(C.T),'Aktual penjualan: '+rp(C.A)+(C.capai==null?'':' ('+dec(C.capai*100)+'% dari target)'),'Basis batas aman: '+(K.basis==='target'?'target':'aktual')+' '+rp(C.base),''];
  C.rows.forEach(function(r){L.push(r.p.nama+' '+dec(r.p.pct)+'%: batas '+rp(r.lim)+', realisasi '+rp(r.p.real)+' ('+kalSt(r.ser)[0].toLowerCase()+(isFinite(r.ser)?', '+dec(r.ser*100)+'%':'')+')')});
  L.push('','Total alokasi '+dec(C.tp)+'%, batas aman total '+rp(C.tl),'Sisa / laba bersih '+dec(C.sisaPct)+'%: '+rp(C.laba),'Sisa kas riil: '+rp(C.kas));
  return L.join('\n');
}
function rKalBisnis(D,o){
  var C=kalCalc(),K=C.K,rep=R('kalbisnis','Kalkulator Rasio dan Batas Aman Anggaran',K.nama+' - '+mtLabel(kalBulan()));rep.divisi='Finance';
  rep.kpis=[[fmtN(C.A),'PENJUALAN AKTUAL'],[fmtN(C.tl),'BATAS AMAN TOTAL PENGELUARAN'],[fmtN(C.kas),'SISA KAS RIIL']];
  var rows=C.rows.map(function(r){return{c:[r.p.nama,dec(r.p.pct)+'%',fmtN(r.tgt),fmtN(r.jat),fmtN(r.lim),fmtN(r.p.real),r.lim>0||r.p.real>0?kalSt(r.ser)[0]+(isFinite(r.ser)?' '+dec(r.ser*100)+'%':''):'-',(r.sel<0?'-':'')+fmtN(Math.abs(r.sel))]}});
  rows.push({c:['Total alokasi pos',dec(C.tp)+'%',fmtN(C.tp/100*C.T),fmtN(C.tp/100*C.A),fmtN(C.tl),fmtN(C.tr),'',(C.tl-C.tr<0?'-':'')+fmtN(Math.abs(C.tl-C.tr))],b:1,rule:1,fill:1});
  rows.push({c:['Sisa / laba bersih',dec(C.sisaPct)+'%',fmtN(C.labaT),fmtN((100-C.tp)/100*C.A),fmtN(C.laba),'','',''],b:1});
  rep.charts=[kalChart(C)];
  rep.sections.push(SEC('',['Pos','Alokasi','Target (Rp)','Jatah Aktual (Rp)','Batas Aman (Rp)','Realisasi (Rp)','Serapan','Selisih (Rp)'],['l','r','r','r','r','r','l','r'],[2.8,1,1.6,1.6,1.6,1.6,1.7,1.5],rows));
  rep.notes.push('Batas aman pos = persentase alokasi dikali basis penjualan ('+(K.basis==='target'?'target':'aktual')+'). Serapan = realisasi dibagi batas aman: aman sampai 85%, hampir batas 85 sampai 100%, melebihi di atas 100%. Selisih positif berarti hemat.');
  return rep;
}
