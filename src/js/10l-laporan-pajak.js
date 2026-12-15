/* ---------- Laporan pajak: PPN keluaran dan masukan, rekonsiliasi, lampiran SPT Masa PPN, bukti potong PPh ---------- */
var PPH_PLG='PPh Dipotong Pelanggan';
function lpIsPlg(x){return x.jenis===PPH_PLG||/dipotong (oleh )?pelanggan|bukti potong penjualan/i.test(String(x.ket||''))&&/^PPh/.test(x.jenis)&&x.jenis!=='PPh 25'}
function lpMasa(d){return BULAN[d.getMonth()]+' '+d.getFullYear()}
function lpMk(d){return d.getFullYear()*12+d.getMonth()}
function lpKeluar(D,o){
  var eff=ppnEff(o.tax),m={},ord=[];
  (D.penjualan||[]).forEach(function(x){
    if(x.kenaPpn==='Tidak'||x.status==='Retur'||!x.faktur||!inRng(x.tgl,o.from,o.to))return;
    var f=m[x.faktur];if(!f){f=m[x.faktur]={tgl:x.tgl,faktur:x.faktur,pelanggan:x.pelanggan||'-',dpp:0,ppn:0};ord.push(x.faktur)}
    f.dpp+=x.total||0;f.ppn+=Math.round((x.total||0)*eff);
  });
  return ord.map(function(k){return m[k]}).sort(function(a,b){return(a.tgl-b.tgl)||(a.faktur<b.faktur?-1:1)});
}
function lpNonPpn(D,o){var m={};(D.penjualan||[]).forEach(function(x){if(x.kenaPpn!=='Tidak'||x.status==='Retur'||!inRng(x.tgl,o.from,o.to))return;m[x.faktur]=(m[x.faktur]||0)+(x.total||0)});return{n:Object.keys(m).length,v:sum(Object.keys(m),function(k){return m[k]})}}
function lpBeli(D,o){return(D.pembelian||[]).filter(function(x){return inRng(x.tgl,o.from,o.to)}).sort(function(a,b){return(a.tgl-b.tgl)||(a.faktur<b.faktur?-1:1)})}
function lpTotRow(label,n,a,b,span){var c=[label];for(var i=1;i<span;i++)c.push('');c.push(fmtN(a));c.push(fmtN(b));c.push(fmtN(a+b));return{c:c,b:1,rule:1,fill:1}}
function lpPerMasa(L,keyF){var g={},ord=[];L.forEach(function(x){var k=lpMk(x.tgl);if(!g[k]){g[k]=[];ord.push(k)}g[k].push(x)});return ord.sort(function(a,b){return a-b}).map(function(k){return{k:k,y:Math.floor(k/12),m:k%12,L:g[k]}})}

function rPpnKeluaran(D,o){
  var rep=R('ppnkeluar','Daftar PPN/PPnBM Keluaran',perLabel(o));rep.divisi='Tax';
  var L=lpKeluar(D,o),dpp=sum(L,function(x){return x.dpp}),ppn=sum(L,function(x){return x.ppn});
  rep.kpis=[[String(L.length),'FAKTUR KELUARAN'],[fmtN(dpp),'DPP'],[fmtN(ppn),'PPN KELUARAN']];
  var ms=lpPerMasa(L).map(function(g){return{c:[BULAN[g.m]+' '+g.y,String(g.L.length),fmtN(sum(g.L,function(x){return x.dpp})),fmtN(sum(g.L,function(x){return x.ppn}))]}});
  ms.push({c:['Total',String(L.length),fmtN(dpp),fmtN(ppn)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Ringkasan per masa pajak',['Masa','Faktur','DPP (Rp)','PPN (Rp)'],['l','r','r','r'],[3,1,2.6,2.6],ms));
  var rows=L.map(function(x){return{c:[fd(x.tgl),x.faktur,x.pelanggan,fmtN(x.dpp),fmtN(x.ppn),fmtN(x.dpp+x.ppn)]}});
  rows.push({c:['Total','','',fmtN(dpp),fmtN(ppn),fmtN(dpp+ppn)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Rincian faktur keluaran',['Tanggal','No Faktur','Pelanggan','DPP (Rp)','PPN (Rp)','Total (Rp)'],['l','l','l','r','r','r'],[1.5,2.2,3,2,1.8,2.2],rows));
  rep.notes.push('PPN keluaran = DPP x '+o.tax.ppn+'% x DPP nilai lain ('+(Math.round(o.tax.dpp*1e4)/1e4)+'). PPnBM: tidak ada barang kena PPnBM pada data (Rp0). Faktur Retur dan penjualan berstatus Kena PPN "Tidak" tidak dimasukkan.');
  return rep;
}
function rPpnMasukan(D,o){
  var rep=R('ppnmasuk','Daftar PPN/PPnBM Masukan',perLabel(o));rep.divisi='Tax';
  var L=lpBeli(D,o).filter(function(x){return(x.ppn||0)>0}),dpp=sum(L,function(x){return x.dpp||0}),ppn=sum(L,function(x){return x.ppn||0});
  var ada=L.filter(function(x){return x.fp}),tidak=L.filter(function(x){return!x.fp});
  rep.kpis=[[String(L.length),'FAKTUR MASUKAN'],[fmtN(ppn),'PPN MASUKAN'],[fmtN(sum(tidak,function(x){return x.ppn||0})),'BELUM ADA NO. FAKTUR PAJAK']];
  var ms=lpPerMasa(L).map(function(g){return{c:[BULAN[g.m]+' '+g.y,String(g.L.length),fmtN(sum(g.L,function(x){return x.dpp||0})),fmtN(sum(g.L,function(x){return x.ppn||0}))]}});
  ms.push({c:['Total',String(L.length),fmtN(dpp),fmtN(ppn)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Ringkasan per masa pajak',['Masa','Faktur','DPP (Rp)','PPN (Rp)'],['l','r','r','r'],[3,1,2.6,2.6],ms));
  var rows=L.map(function(x){return{c:[fd(x.tgl),x.faktur,x.pemasok||'-',x.fp||'(belum ada)',fmtN(x.dpp),fmtN(x.ppn)]}});
  rows.push({c:['Total','','','',fmtN(dpp),fmtN(ppn)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Rincian faktur masukan',['Tanggal','No Faktur','Pemasok','No Faktur Pajak','DPP (Rp)','PPN (Rp)'],['l','l','l','l','r','r'],[1.5,2,2.6,2.6,2,1.8],rows));
  rep.notes.push('PPN masukan dari sheet Pembelian. Faktur tanpa nomor faktur pajak ('+tidak.length+') belum bisa dikreditkan sampai nomornya dilengkapi. PPnBM: Rp0.');
  return rep;
}
function rPpnRekon(D,o){
  var rep=R('ppnrekon','Rekonsiliasi PPN Lebih/Kurang Bayar',perLabel(o));rep.divisi='Tax';
  var R1=ppnRows(D,o),setor={};
  (D.pajak||[]).forEach(function(x){if(x.jenis==='PPN'&&x.status!=='Belum Disetor'){var k=(x.masaT||0)*12+((x.masaB||1)-1);setor[k]=(setor[k]||0)+x.jumlah}});
  var carry=0,rows=[],T={k:0,m:0,s:0};
  R1.forEach(function(r){
    var e=r.e,sel=e.pk-e.pm,net=sel-carry,sd=setor[r.key]||0,st=net>0?'Kurang bayar':net<0?'Lebih bayar':'Nihil';
    rows.push({c:[BULAN[r.m]+' '+r.y,fmtN(e.pk),fmtN(e.pm),fmtN(sel),carry?fmtN(carry):'-',fmtN(net),st,sd?fmtN(sd):'-']});
    T.k+=e.pk;T.m+=e.pm;T.s+=sd;carry=net<0?-net:0;
  });
  rows.push({c:['Total',fmtN(T.k),fmtN(T.m),fmtN(T.k-T.m),'','','',fmtN(T.s)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Masa','PPN keluaran (Rp)','PPN masukan (Rp)','Selisih (Rp)','Kompensasi masa lalu (Rp)','Kurang (lebih) bayar (Rp)','Status','Sudah disetor (Rp)'],['l','r','r','r','r','r','l','r'],[1.6,1.9,1.9,1.8,1.9,2,1.5,1.8],rows));
  rep.kpis=[[fmtN(T.k),'PPN KELUARAN'],[fmtN(T.m),'PPN MASUKAN'],[fmtN(T.k-T.m),(T.k-T.m)>=0?'KURANG BAYAR':'LEBIH BAYAR']];
  rep.notes.push('Selisih = PPN keluaran dikurangi PPN masukan. Nilai lebih bayar dikompensasikan ke masa berikutnya. Kolom disetor terisi bila setoran PPN ada di sheet Pajak dengan jenis "PPN"; bila tidak ada, kolom itu kosong.');
  return rep;
}
function lpSptJual(D,o){
  var rep=R('fakjualspt','Faktur Penjualan SPT Masa PPN',perLabel(o));rep.divisi='Tax';
  var L=lpKeluar(D,o),G=lpPerMasa(L),T={d:0,p:0};
  G.forEach(function(g){
    var d=sum(g.L,function(x){return x.dpp}),p=sum(g.L,function(x){return x.ppn});T.d+=d;T.p+=p;
    var rows=g.L.map(function(x,i){return{c:[String(i+1),fd(x.tgl),x.faktur,x.pelanggan,fmtN(x.dpp),fmtN(x.ppn)]}});
    rows.push({c:['Jumlah','','','',fmtN(d),fmtN(p)],b:1,rule:1,fill:1});
    rep.sections.push(SEC('Masa pajak '+BULAN[g.m]+' '+g.y+' ('+g.L.length+' faktur)',['No','Tanggal','No Faktur','Pelanggan','DPP (Rp)','PPN (Rp)'],['l','l','l','l','r','r'],[.8,1.5,2.2,3,2.2,2],rows));
  });
  var np=lpNonPpn(D,o);
  rep.sections.push(SEC('Rekap lampiran',['Keterangan','Jumlah (Rp)'],['l','r'],[6,2.6],[{c:['Penyerahan yang dipungut PPN: DPP',fmtN(T.d)]},{c:['PPN keluaran yang dilaporkan',fmtN(T.p)],b:1},{c:['Penyerahan tidak dipungut PPN ('+np.n+' faktur): nilai',fmtN(np.v)]}]));
  rep.notes.push('Daftar ini menjadi dasar lampiran faktur pajak keluaran SPT Masa PPN. Nomor faktur pajak keluaran diterbitkan lewat e-Faktur/Coretax dan belum disimpan di dasbor; cocokkan berdasarkan No Faktur.');
  return rep;
}
function lpSptBeli(D,o){
  var rep=R('fakbelispt','Faktur Pembelian SPT Masa PPN',perLabel(o));rep.divisi='Tax';
  var L=lpBeli(D,o).filter(function(x){return(x.ppn||0)>0}),ok=L.filter(function(x){return x.fp}),no=L.filter(function(x){return!x.fp});
  lpPerMasa(ok).forEach(function(g){
    var d=sum(g.L,function(x){return x.dpp||0}),p=sum(g.L,function(x){return x.ppn||0});
    var rows=g.L.map(function(x,i){return{c:[String(i+1),fd(x.tgl),x.fp,x.faktur,x.pemasok||'-',fmtN(x.dpp),fmtN(x.ppn)]}});
    rows.push({c:['Jumlah','','','','',fmtN(d),fmtN(p)],b:1,rule:1,fill:1});
    rep.sections.push(SEC('Masa pajak '+BULAN[g.m]+' '+g.y+': dapat dikreditkan ('+g.L.length+' faktur)',['No','Tanggal','No Faktur Pajak','No Faktur','Pemasok','DPP (Rp)','PPN (Rp)'],['l','l','l','l','l','r','r'],[.8,1.4,2.6,2,2.4,2,1.8],rows));
  });
  if(no.length){
    var rows2=no.map(function(x,i){return{c:[String(i+1),fd(x.tgl),x.faktur,x.pemasok||'-',fmtN(x.dpp),fmtN(x.ppn)]}});
    rows2.push({c:['Jumlah','','','',fmtN(sum(no,function(x){return x.dpp||0})),fmtN(sum(no,function(x){return x.ppn||0}))],b:1,rule:1,fill:1});
    rep.sections.push(SEC('Belum ada nomor faktur pajak (belum dapat dikreditkan)',['No','Tanggal','No Faktur','Pemasok','DPP (Rp)','PPN (Rp)'],['l','l','l','l','r','r'],[.8,1.5,2.4,3,2.2,2],rows2));
  }
  if(!ok.length&&!no.length)rep.sections.push(SEC('',['Keterangan'],['l'],[8],[{c:['Tidak ada faktur pembelian ber-PPN pada periode ini.']}]));
  rep.notes.push('Dasar lampiran faktur pajak masukan SPT Masa PPN. PPN masukan hanya dapat dikreditkan bila faktur pajaknya lengkap dan sah.');
  return rep;
}
function lpBukti(kind,title,D,o,list,note){
  var rep=R(kind,title,perLabel(o));rep.divisi='Tax';
  var g={},ord=[];list.forEach(function(x){if(!g[x.jenis]){g[x.jenis]=[];ord.push(x.jenis)}g[x.jenis].push(x)});ord.sort();
  var tot=sum(list,function(x){return x.jumlah||0}),das=sum(list,function(x){return x.dasar||0});
  rep.kpis=[[String(list.length),'BUKTI POTONG'],[fmtN(das),'DASAR PENGENAAN'],[fmtN(tot),'PPh']];
  var sm=ord.map(function(k){return{c:[k,String(g[k].length),fmtN(sum(g[k],function(x){return x.dasar||0})),fmtN(sum(g[k],function(x){return x.jumlah||0}))]}});
  sm.push({c:['Total',String(list.length),fmtN(das),fmtN(tot)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Ringkasan per jenis PPh',['Jenis PPh','Jumlah','Dasar pengenaan (Rp)','PPh (Rp)'],['l','r','r','r'],[3,1,2.6,2.6],sm));
  ord.forEach(function(k){
    var rows=g[k].slice().sort(function(a,b){return a.tgl-b.tgl}).map(function(x){return{c:[fd(x.tgl),MONTHS[(x.masaB||1)-1]+' '+x.masaT,x.ket||'-',x.dasar?fmtN(x.dasar):'-',x.tarif?x.tarif+'%':'-',fmtN(x.jumlah),x.status]}});
    rows.push({c:['Subtotal '+k,'','',fmtN(sum(g[k],function(x){return x.dasar||0})),'',fmtN(sum(g[k],function(x){return x.jumlah||0})),''],b:1,rule:1,fill:1});
    rep.sections.push(SEC(k,['Tanggal','Masa','Keterangan (pihak dan jenis penghasilan)','Dasar (Rp)','Tarif','PPh (Rp)','Status'],['l','l','l','r','r','r','l'],[1.4,1.5,3.6,1.8,.8,1.8,1.7],rows));
  });
  if(!ord.length)rep.sections.push(SEC('',['Keterangan'],['l'],[8],[{c:['Belum ada bukti potong tercatat pada periode ini.']}]));
  rep.notes.push(note);return rep;
}
function rBpBeli(D,o){
  var L=(D.pajak||[]).filter(function(x){return inRng(x.tgl,o.from,o.to)&&['PPh 23','PPh 4(2)','PPh 22'].indexOf(x.jenis)>=0&&!lpIsPlg(x)});
  return lpBukti('bpbeli','Daftar Bukti Potong PPh Pembelian',D,o,L,'PPh yang dipotong perusahaan atas pembayaran kepada pemasok dan penyedia jasa (PPh 23, PPh 4(2), PPh 22), dari register PPh. PPh 21 atas gaji tidak termasuk dan ada di Rekap PPh. Bukti potong diserahkan kepada pihak yang dipotong.');
}
function rBpJual(D,o){
  var L=(D.pajak||[]).filter(function(x){return inRng(x.tgl,o.from,o.to)&&lpIsPlg(x)});
  return lpBukti('bpjual','Daftar Bukti Potong PPh Penjualan',D,o,L,'PPh yang dipotong pelanggan atas pembayaran kepada perusahaan (kredit pajak). Catat di menu Pajak > PPh dengan jenis "'+PPH_PLG+'" dan isi keterangan dengan nama pelanggan dan nomor bukti potong.');
}
