/* ===== Laporan Keuangan per Brand: penjualan, retur, HPP, laba kotor, biaya iklan dan KOL, laba setelah pemasaran ===== */
function rBrandFin(D,o){
  var rep=R('brandfin','Laporan Keuangan per Brand',perLabel(o)+' (dalam Rupiah)');rep.divisi='Marketing';
  var NB='(Tanpa brand)',by={},order=[],hpp={};
  (D.stok||[]).forEach(function(s){hpp[s.nama]=s.hpp});
  function key(n){n=String(n||'').trim();if(!n)return NB;var L=n.toLowerCase(),b=(D.brand||[]).find(function(x){return String(x.nama||'').trim().toLowerCase()===L});return b?b.nama:n}
  function get(n){var k=key(n);if(!by[k]){by[k]={n:k,kot:0,ret:0,hpp:0,sp:0,om:0,kb:0,ko:0};order.push(k)}return by[k]}
  (D.brand||[]).forEach(function(b){get(b.nama)});
  (D.penjualan||[]).forEach(function(x){
    if(!rxIn(x.tgl,o))return;var e=get(brandOfKat(D,x.kategori));e.kot+=x.total;
    if(x.status==='Retur')e.ret+=x.total;else e.hpp+=(x.qty||0)*(hpp[x.produk]||0);
  });
  (D.iklan||[]).forEach(function(x){if(!rxIn(x.tgl,o))return;var e=get(x.brand);e.sp+=x.spend||0;e.om+=x.omz||0});
  (D.kolkamp||[]).forEach(function(k){if(!rxIn(k.tgl,o)||k.status==='Batal')return;var e=get(k.brand);e.kb+=kolKampStat(k).biaya;e.ko+=k.omzet||0});
  var arr=order.map(function(k){var e=by[k];e.bers=e.kot-e.ret;e.lk=e.bers-e.hpp;e.pm=e.sp+e.kb;e.ls=e.lk-e.pm;return e}).filter(function(e){return Math.abs(e.kot)+e.hpp+e.sp+e.kb>0.5||(D.brand||[]).some(function(b){return b.nama===e.n})}).sort(function(a,b){return b.bers-a.bers});
  var T={kot:0,ret:0,bers:0,hpp:0,lk:0,sp:0,kb:0,pm:0,ls:0,om:0,ko:0};arr.forEach(function(e){for(var k in T)T[k]+=e[k]});
  var z=function(v){return Math.abs(v)<0.5?'-':fmtN(v)},pc=function(a,b){return b>0?dec(a/b*100)+'%':'-'};
  var r1=arr.map(function(e){return{c:[e.n,z(e.kot),z(e.ret),z(e.bers),z(e.hpp),z(e.lk),pc(e.lk,e.bers),z(e.pm),z(e.ls),pc(e.ls,e.bers)]}});
  r1.push({c:['Total',z(T.kot),z(T.ret),z(T.bers),z(T.hpp),z(T.lk),pc(T.lk,T.bers),z(T.pm),z(T.ls),pc(T.ls,T.bers)],b:1,rule:1,fill:1});
  rep.kpis=[['Penjualan bersih',fmtN(T.bers)],['Laba kotor',fmtN(T.lk)],['Biaya pemasaran',fmtN(T.pm)],['Laba setelah pemasaran',fmtN(T.ls)]];
  rep.sections.push(SEC('Laba rugi per brand',['Brand','Penjualan Kotor','Retur','Penjualan Bersih','HPP','Laba Kotor','Margin Kotor','Biaya Pemasaran','Laba Setelah Pemasaran','Margin Bersih'],['l','r','r','r','r','r','r','r','r','r'],[2.2,1.9,1.5,1.9,1.8,1.9,1.2,1.8,2,1.2],r1));
  var r2=arr.filter(function(e){return e.pm>0||e.om>0||e.ko>0}).map(function(e){return{c:[e.n,z(e.sp),z(e.om),e.sp>0?dec(e.om/e.sp)+'x':'-',z(e.kb),z(e.ko),e.kb>0?dec(e.ko/e.kb)+'x':'-',z(e.pm),pc(e.pm,e.bers)]}});
  if(r2.length){r2.push({c:['Total',z(T.sp),z(T.om),T.sp>0?dec(T.om/T.sp)+'x':'-',z(T.kb),z(T.ko),T.kb>0?dec(T.ko/T.kb)+'x':'-',z(T.pm),pc(T.pm,T.bers)],b:1,rule:1,fill:1});
    rep.sections.push(SEC('Biaya pemasaran per brand',['Brand','Spending Iklan','Omzet Iklan','ROAS Iklan','Biaya KOL','Omzet KOL','ROAS KOL','Total Biaya','% dari Penjualan'],['l','r','r','r','r','r','r','r','r'],[2.2,1.9,1.9,1.2,1.8,1.9,1.2,1.9,1.5],r2))}
  rep.notes.push('Brand ditentukan dari kategori produk di Master Data > Brand. Penjualan yang kategorinya belum masuk brand mana pun tampil sebagai "(Tanpa brand)".');
  rep.notes.push('Penjualan bersih = penjualan kotor - retur. HPP memakai harga pokok barang di Stok dikali jumlah terjual (tidak termasuk retur). Biaya pemasaran = spending iklan + biaya KOL (fee, sampel, komisi) menurut brand pada kolom Brand.');
  rep.notes.push('Biaya admin marketplace, gaji, dan beban umum belum dialokasikan ke brand, jadi laba di sini adalah laba setelah biaya pemasaran, bukan laba bersih perusahaan.');
  return rep;
}
rxAdd('brandfin','Laporan Keuangan per Brand','Marketing','Marketing','Penjualan, retur, HPP, laba kotor, biaya iklan dan KOL, dan laba setelah pemasaran untuk setiap brand.',rBrandFin);
