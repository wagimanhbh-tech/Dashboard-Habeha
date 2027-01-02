/* ===== Perbaikan massal tanggal bertahun 2001 (tanggal tanpa tahun yang dulu terbaca salah) ===== */
function tgFixYear(d){
  var y=TODAY.getFullYear(),n=new Date(y,d.getMonth(),d.getDate());
  if(n-TODAY>40*864e5)n=new Date(y-1,d.getMonth(),d.getDate());
  return n;
}
function tgFixScan(){
  var out=[],tot=0;
  SHEETS.forEach(function(name){
    var sc=SCHEMA[name],rows=S.data[sc.key];if(!rows||!rows.length)return;
    if(!S.demo&&!S.idx[name])return;
    var fs=sc.cols.filter(function(c){return c[2]==='date'&&(S.demo||(S.idx[name]&&S.idx[name][c[1]]!==undefined))}).map(function(c){return c[1]});
    if(!fs.length)return;
    var ups=[],rn=0;
    rows.forEach(function(o){var hit=false;fs.forEach(function(f){var d=o[f];if(d instanceof Date&&!isNaN(d)&&d.getFullYear()<2015){ups.push({sheet:name,obj:o,field:f,value:tgFixYear(d)});hit=true}});if(hit)rn++});
    if(ups.length){out.push({sheet:name,baris:rn,sel:ups.length,ups:ups});tot+=ups.length}
  });
  return{list:out,tot:tot};
}
function tgFixCard(){
  var F=tgFixScan();
  if(!F.tot)return'<section class="card s12"><h2>Perbaikan tanggal tahun 2001</h2><p class="hint">Tidak ada tanggal bertahun sebelum 2015 di data Anda. Semuanya sudah benar.</p></section>';
  return'<section class="card s12"><h2>Perbaikan tanggal tahun 2001</h2><p class="hint">Ditemukan <b>'+F.tot+'</b> tanggal yang tahunnya salah (sebelum 2015), biasanya 2001 karena file sumber hanya berisi tanggal dan bulan. Tombol di bawah mengganti tahunnya menjadi tahun berjalan ('+TODAY.getFullYear()+'), atau tahun lalu bila hasilnya masih jauh di depan. Tanggal dan bulannya tidak diubah.</p>'+
    '<div class="tbl"><table><thead><tr><th class="ns">Sheet</th><th class="ns r">Baris</th><th class="ns r">Sel tanggal</th><th class="ns">Contoh perbaikan</th></tr></thead><tbody>'+F.list.map(function(z){var u=z.ups[0];return'<tr><td>'+esc(z.sheet)+'</td><td class="r n">'+z.baris+'</td><td class="r n">'+z.sel+'</td><td class="dim">'+esc(fd(u.obj[u.field])+' menjadi '+fd(u.value))+'</td></tr>'}).join('')+'</tbody></table></div>'+
    '<div class="actions" style="margin-top:10px"><button type="button" class="btn primary" data-act="tg-fix"'+(S.busy||roHere()?' disabled':'')+'>Perbaiki semua tanggal</button></div><p class="msg'+(S.msg.tgFix&&S.msg.tgFix.err?' err':'')+'" data-for="tgFix" style="margin-top:8px">'+esc(S.msg.tgFix?S.msg.tgFix.t:'')+'</p></section>';
}
function onTgFix(){
  var F=tgFixScan();if(!F.tot)return setMsg('tgFix','Tidak ada yang perlu diperbaiki.',false);
  var ups=[];F.list.forEach(function(z){ups=ups.concat(z.ups)});
  commit('tgFix',{updates:ups,ok:F.tot+' tanggal di '+F.list.length+' sheet diperbaiki tahunnya.'});
}

/* ===== Perbaikan satu klik: faktur penjualan tanpa jurnal ===== */
function audNoJurnal(){
  var jk=S.data.jurnal.map(function(l){return l.ket}).join('|'),seen={},out=[];
  S.data.penjualan.forEach(function(x){if(!x.faktur||seen[x.faktur])return;seen[x.faktur]=1;if(!hasRef(jk,x.faktur))out.push(x.faktur)});
  return out;
}
function onAudFix(){
  var fl=audNoJurnal();if(!fl.length)return setMsg('audFix','Semua faktur sudah punya jurnal.',false);
  if(!confirm('Buat jurnal pendapatan untuk '+fl.length+' faktur yang belum terjurnal?\n\nContoh: '+fl.slice(0,3).join(', ')+'\nFaktur tanpa data piutang dicatat sebagai piutang (Belum Lunas) atau diterima di Kas (Lunas).'))return;
  var apps={Jurnal:[],Piutang:[]},ppnR=ppnEff(S.tax);
  fl.forEach(function(fk){
    var rows=S.data.penjualan.filter(function(r){return r.faktur===fk}),r0=rows[0];
    var dpp=sum(rows,function(r){return r.total}),ppn=rows.some(function(r){return r.kenaPpn==='Tidak'})?0:Math.round(dpp*ppnR);
    var ong=sum(rows,function(r){return+r.ongkir||0}),fee=sum(rows,function(r){return+r.feeCod||0}),bul=sum(rows,function(r){return+r.bulat||0});
    var pi=S.data.piutang.find(function(p){return p.faktur===fk});
    var gross=pi?pi.jumlah:dpp+ppn+ong+fee+bul,tr=gross-dpp-ppn,lunas=!pi&&r0.status==='Lunas';
    if(!pi&&!lunas)apps.Piutang.push({faktur:fk,pelanggan:r0.pelanggan,tglFaktur:r0.tgl,jatuhTempo:addDays(r0.tgl,14),jumlah:gross,dibayar:0});
    var jn=jLines(r0.tgl,'Penjualan '+fk+' - '+r0.pelanggan,[[lunas?'1100':'1300',gross,0],['4100',0,dpp],['2200',0,ppn],['6400',tr<0?-tr:0,tr>0?tr:0]]),no=nextNo(S.data.jurnal.concat(apps.Jurnal),'no','JU-',4);
    jn.forEach(function(l){l.no=no});apps.Jurnal=apps.Jurnal.concat(jn);
  });
  var ap=[['Jurnal',apps.Jurnal]];if(apps.Piutang.length)ap.push(['Piutang',apps.Piutang]);
  commit('audFix',{appends:ap,ok:fl.length+' faktur dibuatkan jurnal pendapatan.',after:function(){renderView()}});
}

/* ===== Nama customer selalu HURUF KAPITAL ===== */
function custUp(v){return typeof v==='string'?v.replace(/\s+/g,' ').trim().toUpperCase():v}
var CUST_F=null;
function custFields(){
  if(CUST_F)return CUST_F;CUST_F={};
  SHEETS.forEach(function(n){var f=SCHEMA[n].cols.filter(function(c){return c[2]==='str'&&(c[1]==='pelanggan'||c[1]==='penerima'||c[1]==='customer')}).map(function(c){return c[1]});if(f.length)CUST_F[n]=f});
  return CUST_F;
}
function custNormSpec(spec){
  var CF=custFields();
  (spec.appends||[]).forEach(function(a){var f=CF[a[0]];if(!f)return;a[1].forEach(function(o){f.forEach(function(k){if(typeof o[k]==='string')o[k]=custUp(o[k])})})});
  (spec.updates||[]).forEach(function(u){var f=CF[u.sheet];if(f&&f.indexOf(u.field)>=0&&typeof u.value==='string')u.value=custUp(u.value)});
}
function custScan(){
  var CF=custFields(),ups=[],n=0;
  Object.keys(CF).forEach(function(name){
    var sc=SCHEMA[name];if(!S.demo&&!S.idx[name])return;
    (S.data[sc.key]||[]).forEach(function(o){CF[name].forEach(function(k){if(!S.demo&&S.idx[name][k]===undefined)return;var v=o[k];if(typeof v==='string'&&v&&v!==custUp(v)){ups.push({sheet:name,obj:o,field:k,value:custUp(v)});n++}})});
  });
  return{ups:ups,n:n};
}
function custCard(){
  var C=custScan();
  if(!C.n)return'<section class="card s12"><h2>Nama customer huruf kapital</h2><p class="hint">Semua nama customer sudah berhuruf kapital. Data baru otomatis disimpan dengan huruf kapital.</p></section>';
  return'<section class="card s12"><h2>Nama customer huruf kapital</h2><p class="hint">Ada <b>'+C.n+'</b> nama customer yang belum berhuruf kapital (Penjualan, Piutang, Paket, Pengiriman, dan lainnya). Data baru sudah otomatis kapital; tombol ini merapikan data lama. Tulisan nama di keterangan jurnal lama tidak diubah.</p>'+
    '<div class="actions"><button type="button" class="btn primary" data-act="cust-up"'+(S.busy||roHere()?' disabled':'')+'>Ubah semua nama customer ke huruf kapital</button></div><p class="msg" data-for="custUp" style="margin-top:8px"></p></section>';
}
function onCustUp(){
  var C=custScan();if(!C.n)return setMsg('custUp','Sudah kapital semua.',false);
  if(!confirm('Ubah '+C.n+' nama customer menjadi HURUF KAPITAL?'))return;
  commit('custUp',{updates:C.ups,ok:C.n+' nama customer diubah ke huruf kapital.',after:function(){renderView()}});
}

/* ===== Rincian pembelian: QTY x HPP = jumlah hutang ===== */
var PB_N=6;
function nxColMissingSheet(n){return!S.demo&&(!S.idx||!S.idx[n])}
function pbRincianHtml(){
  var opts='<option value="">- pilih barang -</option>'+S.data.stok.map(function(s){return'<option value="'+esc(s.kode)+'">'+esc(s.kode+' - '+s.nama)+'</option>'}).join(''),rows='';
  for(var i=0;i<PB_N;i++)rows+='<tr><td><select id="pbB'+i+'" data-pb="1">'+opts+'</select></td><td><input id="pbQ'+i+'" data-pb="1" type="number" min="0" step="1" style="width:80px;text-align:right"></td><td><input id="pbH'+i+'" data-pb="1" type="number" min="0" step="1" style="width:120px;text-align:right" placeholder="HPP"></td><td class="r n" id="pbS'+i+'">-</td></tr>';
  return'<div class="wide pbrin"><b>Rincian barang (opsional)</b><div class="tbl"><table><thead><tr><th class="ns">Barang</th><th class="ns r">Qty</th><th class="ns r">Harga HPP (Rp)</th><th class="ns r">Jumlah</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="hint" id="pbTot" style="margin:6px 0 0">Isi barang, Qty, dan harga HPP: jumlah hutang = Qty x HPP dihitung otomatis. Kosongkan bila tidak ada rincian, lalu isi nilai manual di bawah.</p></div>';
}
function pbRows(){
  var out=[];for(var i=0;i<PB_N;i++){var k=($('pbB'+i)||{}).value,q=Math.round(num(($('pbQ'+i)||{}).value||0)),h=Math.round(num(($('pbH'+i)||{}).value||0));if(k&&q>0)out.push({kode:k,qty:q,hpp:h,total:q*h})}
  return out;
}
function pbRecalc(e){
  var t=e&&e.target;
  if(t&&/^pbB\d+$/.test(t.id)){var i=t.id.slice(3),s=S.data.stok.find(function(x){return x.kode===t.value});if(s){var h=$('pbH'+i);if(h&&!h.value)h.value=Math.round(s.hpp||0);var q=$('pbQ'+i);if(q&&!q.value)q.value=1}}
  var tot=0,n=0;
  for(var i=0;i<PB_N;i++){var q=Math.round(num(($('pbQ'+i)||{}).value||0)),h=Math.round(num(($('pbH'+i)||{}).value||0)),k=($('pbB'+i)||{}).value,el=$('pbS'+i);if(!el)return;
    if(k&&q>0){tot+=q*h;n++;el.textContent=nf.format(q)+' x '+nf.format(h)+' = '+rp(q*h)}else el.textContent='-'}
  var d=$('pbDpp'),tl=$('pbTot');
  if(n&&d){d.value=tot;d.readOnly=true}else if(d&&d.readOnly){d.readOnly=false}
  if(tl&&n)tl.innerHTML='<b>Jumlah hutang sebelum PPN: '+rp(tot)+'</b> ('+n+' barang). PPN ditambahkan sesuai pilihan di bawah.';
}
function pbSupSisa(){
  var s=(($('pbSup')||{}).value||'').trim(),el=$('pbSisa');if(!el)return;
  if(!s){el.textContent='Ketik nama pemasok untuk melihat sisa hutang saat ini.';return}
  var bs=S.data.pembelian.filter(function(b){return b.pemasok===s&&sisaHut(b)>0});
  el.innerHTML='Sisa hutang saat ini ke <b>'+esc(s)+'</b>: <b>'+rp(sum(bs,sisaHut))+'</b> ('+bs.length+' faktur belum lunas).';
}
function pbRincianTxt(fk){
  return(S.data.pembelianitem||[]).filter(function(x){return x.faktur===fk}).map(function(x){return(x.nama||x.kode)+': '+nf.format(x.qty)+' x '+nf.format(x.hpp)+' = '+nf.format(x.total)}).join('; ');
}

/* ===== Ubah dan hapus transaksi Kas beserta jurnalnya ===== */
function kasLink(o){
  var ac=cashAccts(S.data.akun).filter(function(a){return a.nama===o.akun||a.kode===o.akun})[0];if(!ac)return null;
  var g={},ord=[];
  S.data.jurnal.forEach(function(l){if(+l.tgl===+o.tgl&&l.ket===o.ket){if(!g[l.no]){g[l.no]=[];ord.push(l.no)}g[l.no].push(l)}});
  for(var i=0;i<ord.length;i++){var ls=g[ord[i]];
    if(ls.length===2&&ls.some(function(l){return l.akun===ac.kode&&Math.round(o.jenis==='Masuk'?l.debit:l.kredit)===Math.round(o.jumlah)}))return ls}
  return null;
}
function onKasEdit(){
  var o=S.ed.obj,tgl=pdate(v('ed_tgl')),ket=v('ed_ket').trim(),jenis=v('ed_jenis'),akun=v('ed_akun').trim(),jml=Math.round(num(v('ed_jumlah')));
  if(!tgl||!ket||!(jml>0))return fail('edForm','Lengkapi tanggal, keterangan, dan jumlah (lebih dari 0).');
  var lk=kasLink(o);
  if(lk&&(jenis!==o.jenis||akun!==o.akun))return fail('edForm','Jenis dan akun tidak bisa diubah karena sudah punya jurnal. Hapus transaksi ini lalu catat ulang.');
  var ups=[];
  [['tgl',tgl],['ket',ket],['jenis',jenis],['akun',akun],['jumlah',jml]].forEach(function(f){var c=o[f[0]];var same=f[1] instanceof Date?+f[1]===+c:f[1]===c;if(!same)ups.push({sheet:'Kas',obj:o,field:f[0],value:f[1]})});
  if(!ups.length){closeEditor();return}
  if(lk)lk.forEach(function(l){
    if(+l.tgl!==+tgl)ups.push({sheet:'Jurnal',obj:l,field:'tgl',value:tgl});
    if(l.ket!==ket)ups.push({sheet:'Jurnal',obj:l,field:'ket',value:ket});
    if(jml!==Math.round(o.jumlah)){if(l.debit>0)ups.push({sheet:'Jurnal',obj:l,field:'debit',value:jml});if(l.kredit>0)ups.push({sheet:'Jurnal',obj:l,field:'kredit',value:jml})}
  });
  var msg='Transaksi kas diubah'+(lk?' beserta jurnalnya.':'. Jurnal terkait tidak ditemukan, jadi jurnal tidak ikut berubah.');
  commit('edForm',{updates:ups,ok:msg,after:function(){closeEditor();toast(msg)}});
}

function kasAksiCol(){
  return{k:'_e',l:'Tindakan',ns:1,v:function(){return 0},f:function(x){
    var i=S.data.kas.indexOf(x);if(i<0)return'';
    return'<button type="button" class="btn sm" data-act="kas-ubah" data-i="'+i+'" aria-label="Ubah transaksi kas">Ubah</button> <button type="button" class="btn sm danger" data-act="kas-hapus" data-i="'+i+'" aria-label="Hapus transaksi kas">Hapus</button>';
  }};
}
