/* ---------- Bukti Kas Masuk (BKM) dan Bukti Kas Keluar (BKK): rekap per alat pembayaran, nomor otomatis, cetak A4 ---------- */
var BUKTI={Masuk:{kode:'BKM',judul:'BUKTI KAS MASUK',cap:14,per:2,dari:'Diterima dari',warna:'#e4f0a8'},Keluar:{kode:'BKK',judul:'BUKTI KAS KELUAR',cap:6,per:3,dari:'Dibayarkan kepada',warna:'#f6c2b0'}};
function buktiYm(){if(!S.bktYm)S.bktYm=iso(TODAY).slice(0,7);return S.bktYm}
function buktiNo(kode,tgl,n){return kode+'/'+BULAN[tgl.getMonth()]+'/'+tgl.getFullYear()+'/'+('00'+n).slice(-3)}
function buktiLawan(x,idx){
  var L=idx[iso(x.tgl)+'|'+x.ket]||[];
  for(var i=0;i<L.length;i++){var l=L[i];if(x.jenis==='Keluar'&&l.debit>0&&Math.abs(l.debit-x.jumlah)<1)return accName(l.akun);if(x.jenis==='Masuk'&&l.kredit>0&&Math.abs(l.kredit-x.jumlah)<1)return accName(l.akun)}
  return'';
}
/* Menyusun seluruh bukti pada satu bulan. Nomor berurutan per jenis per bulan (tanggal, lalu alat pembayaran), jadi tidak berubah oleh filter. */
function buktiBuild(jenis,ym){
  var B=BUKTI[jenis],idx={};
  S.data.jurnal.forEach(function(l){if(l.tgl instanceof Date){var k=iso(l.tgl)+'|'+l.ket;(idx[k]||(idx[k]=[])).push(l)}});
  var rows=S.data.kas.filter(function(x){return x.jenis===jenis&&x.tgl instanceof Date&&ymOf(x.tgl)===ym}).sort(function(a,b){return a.tgl-b.tgl||String(a.akun).localeCompare(String(b.akun))});
  var groups=[],gm={};
  rows.forEach(function(x){
    var k=jenis==='Masuk'?iso(x.tgl):iso(x.tgl)+'|'+x.akun,g=gm[k];
    if(!g){g={tgl:x.tgl,alat:jenis==='Keluar'?x.akun:'',rows:[]};gm[k]=g;groups.push(g)}
    g.rows.push(x);
  });
  var out=[],n=0;
  groups.forEach(function(g){
    var lines=[];
    if(jenis==='Masuk'){
      var by={},ord=[];g.rows.forEach(function(x){if(!by[x.akun]){by[x.akun]={perk:x.akun,kets:[],jml:0,n:0,akun:x.akun};ord.push(x.akun)}var b=by[x.akun];b.jml+=x.jumlah;b.n++;if(b.kets.indexOf(x.ket)<0)b.kets.push(x.ket)});
      ord.forEach(function(k){var b=by[k],u=b.kets.join('; ');if(u.length>70)u=u.slice(0,67)+'...';if(b.n>1)u+=' ('+b.n+' transaksi)';lines.push({perk:b.perk,ur:u,jml:b.jml,akun:b.akun})});
    }else g.rows.forEach(function(x){lines.push({perk:buktiLawan(x,idx),ur:x.ket,jml:x.jumlah,akun:x.akun})});
    for(var i=0;i<lines.length;i+=B.cap){
      var ch=lines.slice(i,i+B.cap);n++;
      out.push({jenis:jenis,no:buktiNo(B.kode,g.tgl,n),tgl:g.tgl,alat:g.alat,lines:ch,total:sum(ch,function(l){return l.jml}),lanjut:lines.length>B.cap?(Math.floor(i/B.cap)+1)+'/'+Math.ceil(lines.length/B.cap):''});
    }
  });
  return out;
}
function buktiFilter(list,rek){
  if(!rek||rek==='all')return list;
  return list.map(function(v){
    var ls=v.lines.filter(function(l){return l.akun===rek});
    return ls.length?Object.assign({},v,{lines:ls,total:sum(ls,function(l){return l.jml})}):null;
  }).filter(Boolean);
}
function buktiHtml1(v){
  var B=BUKTI[v.jenis],co=S.company||getSet('namaUsaha','')||'',ad=(typeof companyAddr==='function'?companyAddr():[]).slice(0,3).join(' | ');
  var trs='';
  for(var i=0;i<B.cap;i++){var l=v.lines[i];trs+='<tr><td>'+(l?esc(l.perk):'&nbsp;')+'</td><td>'+(l?esc(l.ur):'')+'</td><td class="r">'+(l?'<span>Rp</span>'+esc(nf.format(l.jml)):'<span>Rp</span>')+'</td></tr>'}
  var meta='<tr><td>Nomor</td><td>:</td><td>'+esc(v.no)+(v.lanjut?' ('+esc(v.lanjut)+')':'')+'</td></tr><tr><td>Tanggal</td><td>:</td><td>'+esc(v.tgl.getDate()+'/'+pad(v.tgl.getMonth()+1)+'/'+v.tgl.getFullYear())+'</td></tr>'+(v.jenis==='Keluar'?'<tr><td>Alat Pembayaran</td><td>:</td><td>'+esc(v.alat)+'</td></tr>':'');
  return'<div class="v v'+B.kode+'"><div class="co"><b>'+esc(co)+'</b><div>'+esc(ad)+'</div></div>'+
    '<div class="hd"><div class="fr">'+esc(B.dari)+' :<br><br></div><div class="tt">'+B.judul+'</div><table class="mt">'+meta+'</table></div>'+
    '<table class="ln"><thead><tr><th style="width:24%">Perkiraan</th><th>Uraian</th><th style="width:22%">Jumlah</th></tr></thead><tbody>'+trs+'</tbody></table>'+
    '<div class="tot"><span class="tb">Terbilang : '+esc(terbilang(v.total))+'</span><span class="tl">Total</span><span class="tn"><span>Rp</span>'+esc(nf.format(v.total))+'</span></div>'+
    '<div class="bt"><div class="ct">Catatan :</div><div class="sg"><div><i>Finance</i></div><div><i>Mengetahui</i></div><div><i>Accounting</i></div></div></div></div>';
}
function buktiCss(jenis){
  var B=BUKTI[jenis],h=jenis==='Masuk'?'138mm':'92mm',fs=jenis==='Masuk'?'10px':'9px',rh=jenis==='Masuk'?'6.4mm':'5.4mm';
  return'@page{size:A4 portrait;margin:0}.pg{width:210mm;height:297mm;padding:6mm 8mm;page-break-after:always;overflow:hidden}.pg:last-child{page-break-after:auto}'+
  '.v{height:'+h+';margin-bottom:'+(jenis==='Masuk'?'6mm':'2mm')+';border:1.5px solid #000;padding:2.5mm 3mm;display:flex;flex-direction:column;font-size:'+fs+';background:#fff}'+
  '.co{text-align:center;line-height:1.35}.co b{font-size:1.45em}.hd{display:flex;gap:2mm;margin:1.5mm 0}.fr{width:26%;border:1px solid #000;padding:1mm 1.5mm}.tt{flex:1;border:1px solid #000;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1.5em}'+
  '.mt{width:30%;border-collapse:collapse}.mt td{border:1px solid #000;padding:.6mm 1.2mm;white-space:nowrap}.ln{width:100%;border-collapse:collapse;flex:1}.ln th,.ln td{border:1px solid #000;padding:0 1.5mm;height:'+rh+'}.ln th{text-align:center;font-weight:700}'+
  '.r{text-align:right}.r span{float:left}.tot{display:flex;border:1px solid #000;border-top:0;align-items:stretch}.tb{flex:1;padding:1mm 1.5mm;font-style:italic}.tl{width:12%;border-left:1px solid #000;padding:1mm 1.5mm;text-align:center;font-weight:700}.tn{width:22%;border-left:1px solid #000;padding:1mm 1.5mm;text-align:right;font-weight:700}.tn span{float:left;font-weight:400}'+
  '.bt{display:flex;border:1px solid #000;border-top:0;height:'+(jenis==='Masuk'?'26mm':'19mm')+'}.ct{flex:1;padding:1mm 1.5mm}.sg{width:56%;display:flex}.sg div{flex:1;border-left:1px solid #000;text-align:center;padding:.8mm}';
}
function buktiPagesHtml(list,jenis){
  var B=BUKTI[jenis],pages=[];
  for(var i=0;i<list.length;i+=B.per)pages.push(list.slice(i,i+B.per));
  return pages.map(function(p){return'<div class="pg">'+p.map(buktiHtml1).join('')+'</div>'}).join('');
}
function buktiPrint(jenis,no){
  var ym=buktiYm(),all=buktiBuild(jenis,ym),list=no?all.filter(function(v){return v.no===no}):buktiFilter(all,S.bktRek);
  if(!list.length){toast('Tidak ada bukti kas '+jenis.toLowerCase()+' pada pilihan ini.',true);return}
  printHtml('Bukti Kas '+jenis+' '+ym,buktiPagesHtml(list,jenis),buktiCss(jenis));
  logAdd('Cetak bukti kas '+jenis.toLowerCase(),(no||ym)+' ('+list.length+' lembar)');
}
function viewBuktiKas(){
  var ym=buktiYm(),rek=S.bktRek||'all',jn=S.bktJ||'all';
  var M=buktiFilter(buktiBuild('Masuk',ym),rek),K=buktiFilter(buktiBuild('Keluar',ym),rek);
  var akun=cashAccts(S.data.akun).map(function(a){return a.nama});S.data.kas.forEach(function(x){if(x.akun&&akun.indexOf(x.akun)<0)akun.push(x.akun)});
  var ro='<option value="all">Semua alat pembayaran</option>'+akun.map(function(a){return'<option'+(a===rek?' selected':'')+'>'+esc(a)+'</option>'}).join('');
  var per={};
  S.data.kas.forEach(function(x){if(x.tgl instanceof Date&&ymOf(x.tgl)===ym){var o=per[x.akun]||(per[x.akun]={m:0,k:0,nm:0,nk:0});if(x.jenis==='Masuk'){o.m+=x.jumlah;o.nm++}else if(x.jenis==='Keluar'){o.k+=x.jumlah;o.nk++}}});
  var pr=Object.keys(per).sort().map(function(a){var o=per[a];return'<tr><td>'+esc(a)+'</td><td class="r">'+nf.format(o.nm)+'</td><td class="r">'+rp(o.m)+'</td><td class="r">'+nf.format(o.nk)+'</td><td class="r">'+rp(o.k)+'</td><td class="r">'+rp(o.m-o.k)+'</td></tr>'}).join('');
  var tm=sum(M,function(v){return v.total}),tk=sum(K,function(v){return v.total});
  function tbl(L,jenis){
    if(!L.length)return'<p class="hint">Tidak ada transaksi kas '+jenis.toLowerCase()+' pada bulan ini.</p>';
    return'<div class="tablewrap"><table class="rtbl2"><thead><tr><th>Nomor</th><th>Tanggal</th>'+(jenis==='Keluar'?'<th>Alat pembayaran</th>':'<th>Rekening</th>')+'<th class="r">Baris</th><th class="r">Total</th><th></th></tr></thead><tbody>'+
      L.map(function(v){var rk=jenis==='Keluar'?v.alat:Object.keys(v.lines.reduce(function(o,l){o[l.akun]=1;return o},{})).join(', ');return'<tr><td>'+esc(v.no)+(v.lanjut?' <span class="dim">('+esc(v.lanjut)+')</span>':'')+'</td><td>'+esc(fd(v.tgl))+'</td><td>'+esc(rk)+'</td><td class="r">'+v.lines.length+'</td><td class="r">'+rp(v.total)+'</td><td><button type="button" class="btn sm" data-act="bkt-print" data-j="'+jenis+'" data-n="'+esc(v.no)+'">Cetak</button></td></tr>'}).join('')+'</tbody></table></div>';
  }
  function hal(L,jenis){return Math.ceil(L.length/BUKTI[jenis].per)}
  var showM=jn==='all'||jn==='Masuk',showK=jn==='all'||jn==='Keluar';
  return'<div class="grid"><section class="card s12"><div class="cardhead ctl">'+inp('bktYm','Bulan','type="month" value="'+esc(ym)+'"')+sel('bktRek','Alat pembayaran / rekening',ro)+sel('bktJ','Jenis','<option value="all"'+(jn==='all'?' selected':'')+'>Masuk dan keluar</option><option value="Masuk"'+(jn==='Masuk'?' selected':'')+'>Bukti Kas Masuk</option><option value="Keluar"'+(jn==='Keluar'?' selected':'')+'>Bukti Kas Keluar</option>')+'</div>'+
    '<div class="kpis">'+kpi('Bukti kas masuk',nf.format(M.length)+' lembar',rp(tm))+kpi('Bukti kas keluar',nf.format(K.length)+' lembar',rp(tk))+kpi('Selisih',rp(tm-tk),'',tm-tk<0)+'</div>'+
    '<div class="actions" style="margin-top:12px"><button type="button" class="btn primary" data-act="bkt-print" data-j="Masuk"'+(M.length?'':' disabled')+'>Cetak semua BKM ('+hal(M,'Masuk')+' halaman A4, 2 lembar per halaman)</button><button type="button" class="btn primary" data-act="bkt-print" data-j="Keluar"'+(K.length?'':' disabled')+'>Cetak semua BKK ('+hal(K,'Keluar')+' halaman A4, 3 lembar per halaman)</button></div>'+
    '<p class="hint" style="margin-top:8px">Nomor otomatis berurutan per jenis dan bulan: BKM/Bulan/Tahun/001 dan BKK/Bulan/Tahun/001. BKM dirangkum per tanggal (satu baris per rekening), BKK per tanggal dan alat pembayaran (satu baris per transaksi). Perkiraan BKK diambil dari akun lawan pada jurnal.</p></section>'+
    '<section class="card s12"><h2>Rekap per alat pembayaran</h2><div class="tablewrap"><table class="rtbl2"><thead><tr><th>Alat pembayaran / rekening</th><th class="r">Trx masuk</th><th class="r">Kas masuk</th><th class="r">Trx keluar</th><th class="r">Kas keluar</th><th class="r">Bersih</th></tr></thead><tbody>'+(pr||'<tr><td colspan="6" class="dim">Belum ada transaksi kas pada bulan ini.</td></tr>')+'</tbody></table></div></section>'+
    (showM?'<section class="card s12"><h2>Bukti Kas Masuk</h2>'+tbl(M,'Masuk')+'</section>':'')+(showK?'<section class="card s12"><h2>Bukti Kas Keluar</h2>'+tbl(K,'Keluar')+'</section>':'')+'</div>';
}
