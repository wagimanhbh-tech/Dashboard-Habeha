/* ---------- Laporan faktur penjualan: per penjual, per brand, per hari, grafik bulanan, rincian retur ---------- */
function lfFaktur(D,o){
  var m={},order=[];
  (D.penjualan||[]).forEach(function(x){
    if(!x.faktur||!inRng(x.tgl,o.from,o.to))return;
    var f=m[x.faktur];
    if(!f){f=m[x.faktur]={faktur:x.faktur,tgl:x.tgl,pelanggan:x.pelanggan||'-',sales:String(x.sales||'').trim()||'Tanpa penjual',metode:x.metode||'-',retur:true,qty:0,total:0,brand:{},kat:{},n:0,rows:[]};order.push(x.faktur)}
    var b=brandOfKat(D,x.kategori)||'Tanpa brand';
    f.n++;f.qty+=x.qty||0;f.total+=x.total||0;f.brand[b]=(f.brand[b]||0)+(x.total||0);f.rows.push({b:b,qty:x.qty||0,total:x.total||0,retur:x.status==='Retur'});
    if(x.status!=='Retur')f.retur=false;
  });
  var L=order.map(function(k){return m[k]});
  L.sort(function(a,b){return(a.tgl-b.tgl)||(a.faktur<b.faktur?-1:a.faktur>b.faktur?1:0)});
  return L;
}
function lfBrandTxt(f){return Object.keys(f.brand).sort(function(a,b){return f.brand[b]-f.brand[a]}).join(', ')}
function lfTot(L){var t={fak:0,qty:0,jual:0,ret:0};L.forEach(function(f){if(f.retur){t.ret++;return}t.fak++;t.qty+=f.qty;t.jual+=f.total});return t}
function lfNote(rep,extra){rep.notes.push('Nilai penjualan dari sheet Penjualan sebelum PPN (jumlah baris barang per faktur). Faktur berstatus Retur ditandai dan tidak dihitung dalam total.'+(extra?' '+extra:''))}
function lfGroup(L,keyFn,labelFn,titleFn,rep,head){
  var g={},ord=[];
  L.forEach(function(f){var k=keyFn(f);if(!g[k]){g[k]=[];ord.push(k)}g[k].push(f)});
  var sum1=ord.map(function(k){var t=lfTot(g[k]);return{k:k,t:t}}).sort(function(a,b){return b.t.jual-a.t.jual});
  var T=lfTot(L),rows=sum1.map(function(x){return{c:[labelFn(x.k),String(x.t.fak),fmtN(x.t.qty),fmtN(x.t.jual),T.jual?Math.round(x.t.jual/T.jual*100)+'%':'-',fmtN(x.t.fak?x.t.jual/x.t.fak:0)]}});
  rows.push({c:['Total',String(T.fak),fmtN(T.qty),fmtN(T.jual),T.jual?'100%':'-',fmtN(T.fak?T.jual/T.fak:0)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Ringkasan',[head,'Faktur','Qty','Penjualan (Rp)','Porsi','Rata-rata per faktur (Rp)'],['l','r','r','r','r','r'],[3,1,1,2.4,1,2.4],rows));
  return{g:g,order:sum1.map(function(x){return x.k}),T:T};
}
function lfRows(arr,cols){
  var rows=arr.map(function(f){return{c:cols(f)}});return rows;
}
/* 1. per penjual */
function rFakPenjual(D,o){
  var rep=R('fakpenjual','Rincian Faktur Penjualan per Penjual',perLabel(o));rep.divisi='Umum';
  var L=lfFaktur(D,o),G=lfGroup(L,function(f){return f.sales},function(k){return k},null,rep,'Penjual');
  G.order.forEach(function(k){
    var arr=G.g[k],t=lfTot(arr);
    var rows=arr.map(function(f){return{c:[fd(f.tgl),f.faktur+(f.retur?' (Retur)':''),f.pelanggan,lfBrandTxt(f),f.metode,fmtN(f.qty),fmtN(f.retur?0:f.total)]}});
    rows.push({c:['Subtotal '+k,'','','','',fmtN(t.qty),fmtN(t.jual)],b:1,rule:1,fill:1});
    rep.sections.push(SEC('Penjual: '+k+' ('+t.fak+' faktur)',['Tanggal','No Faktur','Pelanggan','Brand','Metode','Qty','Penjualan (Rp)'],['l','l','l','l','l','r','r'],[1.5,2.1,2.4,2,1.2,.9,2],rows));
  });
  lfNote(rep,'Nama penjual diambil dari kolom Sales; faktur tanpa nama masuk "Tanpa penjual".');return rep;
}
/* 2. per brand: nilai per faktur dipecah menurut brand barangnya */
function rFakBrand(D,o){
  var rep=R('fakbrand','Rincian Faktur Penjualan per Brand',perLabel(o));rep.divisi='Umum';
  var L=lfFaktur(D,o),B={},ord=[];
  L.forEach(function(f){Object.keys(f.brand).forEach(function(b){var q=0;f.rows.forEach(function(r){if(r.b===b)q+=r.qty});if(!B[b]){B[b]=[];ord.push(b)}B[b].push({f:f,v:f.brand[b],q:q})})});
  var tot={};ord.forEach(function(b){var t={fak:0,qty:0,jual:0};B[b].forEach(function(e){if(e.f.retur)return;t.fak++;t.qty+=e.q;t.jual+=e.v});tot[b]=t});
  ord.sort(function(a,b){return tot[b].jual-tot[a].jual});
  var T={fak:0,qty:0,jual:0};ord.forEach(function(b){T.qty+=tot[b].qty;T.jual+=tot[b].jual});T.fak=lfTot(L).fak;
  var rows=ord.map(function(b){return{c:[b,String(tot[b].fak),fmtN(tot[b].qty),fmtN(tot[b].jual),T.jual?Math.round(tot[b].jual/T.jual*100)+'%':'-']}});
  rows.push({c:['Total',String(T.fak),fmtN(T.qty),fmtN(T.jual),T.jual?'100%':'-'],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Ringkasan',['Brand','Faktur','Qty','Penjualan (Rp)','Porsi'],['l','r','r','r','r'],[3.2,1,1,2.6,1],rows));
  ord.forEach(function(b){
    var r2=B[b].map(function(e){return{c:[fd(e.f.tgl),e.f.faktur+(e.f.retur?' (Retur)':''),e.f.pelanggan,e.f.sales,fmtN(e.q),fmtN(e.f.retur?0:e.v)]}});
    r2.push({c:['Subtotal '+b,'','','',fmtN(tot[b].qty),fmtN(tot[b].jual)],b:1,rule:1,fill:1});
    rep.sections.push(SEC('Brand: '+b+' ('+tot[b].fak+' faktur)',['Tanggal','No Faktur','Pelanggan','Penjual','Qty','Penjualan (Rp)'],['l','l','l','l','r','r'],[1.5,2.2,2.6,2,.9,2.2],r2));
  });
  lfNote(rep,'Faktur berisi beberapa brand muncul di tiap brand dengan nilai barang brand itu saja. Brand ditentukan dari kategori produk lewat pemetaan di sheet Brand; yang belum dipetakan masuk "Tanpa brand". Jumlah faktur total dihitung sekali per faktur.');return rep;
}
/* 3. per hari */
function rFakHari(D,o){
  var rep=R('fakhari','Rincian Faktur Penjualan per Hari',perLabel(o));rep.divisi='Umum';
  var L=lfFaktur(D,o),G=lfGroup(L,function(f){return iso(f.tgl)},function(k){return fd(pdate(k))},null,rep,'Tanggal');
  G.order.sort();
  G.order.forEach(function(k){
    var arr=G.g[k],t=lfTot(arr),d=pdate(k);
    var rows=arr.map(function(f){return{c:[f.faktur+(f.retur?' (Retur)':''),f.pelanggan,f.sales,lfBrandTxt(f),f.metode,fmtN(f.qty),fmtN(f.retur?0:f.total)]}});
    rows.push({c:['Total '+fd(d),'','','','',fmtN(t.qty),fmtN(t.jual)],b:1,rule:1,fill:1});
    rep.sections.push(SEC(HARI_ID[d.getDay()]+', '+fd(d)+' ('+t.fak+' faktur)',['No Faktur','Pelanggan','Penjual','Brand','Metode','Qty','Penjualan (Rp)'],['l','l','l','l','l','r','r'],[2.1,2.4,1.9,2,1.2,.9,2],rows));
  });
  /* ringkasan harian diurutkan menurut tanggal, bukan menurut nilai */
  var T0=lfTot(L),ks=Object.keys(G.g).sort(),sr=ks.map(function(k){var t=lfTot(G.g[k]);return{c:[fd(pdate(k)),String(t.fak),fmtN(t.qty),fmtN(t.jual),T0.jual?Math.round(t.jual/T0.jual*100)+'%':'-',fmtN(t.fak?t.jual/t.fak:0)]}});
  sr.push(rep.sections[0].rows[rep.sections[0].rows.length-1]);rep.sections[0].rows=sr;
  lfNote(rep);return rep;
}
var HARI_ID=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
/* 4. grafik penjualan bulanan */
function lfBulan(D,o){
  var L=lfFaktur(D,{from:o.from,to:o.to}),first=null;
  L.forEach(function(f){if(!first||f.tgl<first)first=f.tgl});
  var s=o.from||first;if(!s)return[];
  var d=new Date(s.getFullYear(),s.getMonth(),1),out=[],end=o.to||addDays(TODAY,1);
  while(d<end){out.push({key:d.getFullYear()*100+d.getMonth(),lab:MON_ID[d.getMonth()]+' '+String(d.getFullYear()).slice(2),fak:0,qty:0,jual:0,ret:0,nRet:0});d=new Date(d.getFullYear(),d.getMonth()+1,1)}
  out=out.slice(-12);var ix={};out.forEach(function(m){ix[m.key]=m});
  L.forEach(function(f){var m=ix[f.tgl.getFullYear()*100+f.tgl.getMonth()];if(!m||f.retur)return;m.fak++;m.qty+=f.qty;m.jual+=f.total});
  (D.returjual||[]).forEach(function(x){if(!inRng(x.tgl,o.from,o.to))return;var m=ix[x.tgl.getFullYear()*100+x.tgl.getMonth()];if(!m)return;m.ret+=(x.qty||0)*(x.harga||0);m.nRet++});
  return out;
}
function rJualBulan(D,o){
  var rep=R('jualbulan','Grafik Penjualan Bulanan',perLabel(o));rep.divisi='Umum';
  var M=lfBulan(D,o),T={fak:0,qty:0,jual:0,ret:0};M.forEach(function(m){T.fak+=m.fak;T.qty+=m.qty;T.jual+=m.jual;T.ret+=m.ret});
  rep.kpis=[[fmtN(T.jual),'PENJUALAN'],[String(T.fak),'FAKTUR'],[fmtN(T.ret),'RETUR PENJUALAN']];
  rep.charts=[{type:'col',title:'Penjualan bulanan (maksimal 12 bulan terakhir pada periode)',cats:M.map(function(m){return m.lab}),series:[{n:'Penjualan',color:'var(--c1)',vals:M.map(function(m){return m.jual})},{n:'Retur penjualan',color:'var(--crit)',vals:M.map(function(m){return m.ret})}]}];
  var rows=M.map(function(m,i){var p=i?M[i-1].jual:null;return{c:[m.lab,String(m.fak),fmtN(m.qty),fmtN(m.jual),fmtN(m.ret),fmtN(m.jual-m.ret),p?(p>0?(m.jual>=p?'+':'-')+(Math.round(Math.abs(m.jual-p)/p*1000)/10).toLocaleString('id-ID')+'%':'-'):'-']}});
  rows.push({c:['Total',String(T.fak),fmtN(T.qty),fmtN(T.jual),fmtN(T.ret),fmtN(T.jual-T.ret),''],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Rincian per bulan',['Bulan','Faktur','Qty','Penjualan (Rp)','Retur (Rp)','Bersih (Rp)','Perubahan vs bulan lalu'],['l','r','r','r','r','r','r'],[1.5,1,1,2.2,2,2.2,2.2],rows));
  rep.notes.push('Penjualan sebelum PPN dari sheet Penjualan (faktur berstatus Retur tidak dihitung). Retur penjualan dari sheet ReturJual (jumlah x harga satuan, sebelum PPN) menurut tanggal retur.');return rep;
}
/* 5. rincian retur penjualan */
function rRincianRetur(D,o){
  var rep=R('rinciretur','Rincian Retur Penjualan',perLabel(o));rep.divisi='Umum';
  var L=(D.returjual||[]).filter(function(x){return inRng(x.tgl,o.from,o.to)}).sort(function(a,b){return(a.tgl-b.tgl)||(a.no<b.no?-1:1)});
  var nm={};(D.stok||[]).forEach(function(s){nm[s.kode]=s.nama});
  var nil=function(x){return(x.qty||0)*(x.harga||0)+(x.ppn||0)};
  var T={n:L.length,qty:sum(L,function(x){return x.qty||0}),dpp:sum(L,function(x){return(x.qty||0)*(x.harga||0)}),ppn:sum(L,function(x){return x.ppn||0})};
  rep.kpis=[[String(T.n),'RETUR'],[fmtN(T.qty),'QTY'],[fmtN(T.dpp+T.ppn),'NILAI RETUR']];
  function grp(key){var g={};L.forEach(function(x){var k=x[key]||'-';var a=g[k]||(g[k]={k:k,n:0,qty:0,v:0});a.n++;a.qty+=x.qty||0;a.v+=nil(x)});return Object.keys(g).map(function(k){return g[k]}).sort(function(a,b){return b.v-a.v})}
  [['kondisi','Per kondisi barang','Kondisi'],['settle','Per penyelesaian','Penyelesaian']].forEach(function(d){
    var rows=grp(d[0]).map(function(a){return{c:[a.k,String(a.n),fmtN(a.qty),fmtN(a.v)]}});
    rows.push({c:['Total',String(T.n),fmtN(T.qty),fmtN(T.dpp+T.ppn)],b:1,rule:1,fill:1});
    rep.sections.push(SEC(d[1],[d[2],'Retur','Qty','Nilai (Rp)'],['l','r','r','r'],[3,1,1,2.4],rows));
  });
  var rows=L.map(function(x){return{c:[fd(x.tgl),x.no,x.faktur,x.pelanggan||'-',(nm[x.kode]||x.kode||'-'),fmtN(x.qty),fmtN(nil(x)),x.kondisi||'-',x.settle||'-',x.ket||'']}});
  rows.push({c:['Total','','','','',fmtN(T.qty),fmtN(T.dpp+T.ppn),'','',''],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Rincian retur',['Tanggal','No Retur','Faktur','Pelanggan','Barang','Qty','Nilai (Rp)','Kondisi','Penyelesaian','Alasan'],['l','l','l','l','l','r','r','l','l','l'],[1.3,1.5,1.6,1.8,2,.7,1.6,1,1.5,2],rows));
  rep.notes.push('Nilai retur = jumlah x harga satuan + PPN, dari sheet ReturJual menurut tanggal retur.');return rep;
}
