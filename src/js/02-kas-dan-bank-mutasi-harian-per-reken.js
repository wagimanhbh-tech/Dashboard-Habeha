/* ---------- Kas dan bank: mutasi harian per rekening ---------- */
function kbCalc(D,o){
  var accts=cashAccts(D.akun),groups={},order=[];
  D.jurnal.forEach(function(l){if(!groups[l.no]){groups[l.no]={no:l.no,tgl:l.tgl,ket:l.ket,lines:[]};order.push(groups[l.no])}groups[l.no].lines.push(l)});
  var R0={};accts.forEach(function(a){R0[a.kode]={a:a,awal:0,days:{},masuk:0,keluar:0,pm:0,pk:0}});
  order.forEach(function(g){
    var cl=g.lines.filter(function(l){return R0[l.akun]});if(!cl.length)return;
    var isOpen=isOpenKet(g.ket),nonCash=g.lines.some(function(l){return!R0[l.akun]}),transfer=!nonCash&&!isOpen;
    cl.forEach(function(l){
      var r=R0[l.akun],net=l.debit-l.kredit;
      if(isOpen||(o.from&&g.tgl<o.from)){r.awal+=net;return}
      if(o.to&&g.tgl>=o.to)return;
      var key=+startOfDay(g.tgl),d=r.days[key]||(r.days[key]={tgl:startOfDay(g.tgl),m:0,k:0,pm:0,pk:0});
      if(transfer){if(l.debit){d.pm+=l.debit;r.pm+=l.debit}if(l.kredit){d.pk+=l.kredit;r.pk+=l.kredit}}
      else{if(l.debit){d.m+=l.debit;r.masuk+=l.debit}if(l.kredit){d.k+=l.kredit;r.keluar+=l.kredit}}
    });
  });
  accts.forEach(function(a){var r=R0[a.kode];r.akhir=r.awal+r.masuk-r.keluar+r.pm-r.pk});
  return{list:accts.map(function(a){return R0[a.kode]})};
}
function rKasBank(D,o,mode){
  var K=kbCalc(D,o),harian=mode==='harian',rep=R(harian?'kasbank':'saldobank',harian?'Laporan Kas dan Bank per Rekening':'Rincian Saldo Kas dan Bank',perLabel(o));
  var H=['Rekening','Saldo Awal','Masuk','Keluar','Pindah Masuk','Pindah Keluar','Saldo Akhir'],al=['l','r','r','r','r','r','r'],wd=[2.6,1.7,1.6,1.6,1.6,1.6,1.8];
  var rows=K.list.map(function(r){return{c:[r.a.kode+' '+r.a.nama,fmtN(r.awal),fmtN(r.masuk),fmtN(r.keluar),fmtN(r.pm),fmtN(r.pk),fmtN(r.akhir)]}});
  var T=function(f){return sumArr(K.list,function(r){return r[f]})};
  rows.push({c:['TOTAL KAS DAN BANK',fmtN(T('awal')),fmtN(T('masuk')),fmtN(T('keluar')),fmtN(T('pm')),fmtN(T('pk')),fmtN(T('akhir'))],b:1,rule:1,fill:1});
  rep.sections.push(SEC(harian?'Ringkasan per rekening':'',H,al,wd,rows));
  var gl=glBal(D.jurnal,null,o.to),ok=K.list.every(function(r){var b=gl[r.a.kode];return Math.abs((b?b.d-b.k:0)-r.akhir)<1});
  rep.notes.push(ok?'Saldo akhir setiap rekening cocok dengan buku besar.':'Saldo akhir tidak sama dengan buku besar pada sebagian rekening. Periksa jurnal.');
  rep.notes.push('Masuk dan keluar dari jurnal yang melibatkan akun lain. Pindah masuk dan pindah keluar dari jurnal yang seluruh barisnya adalah akun kas dan bank (pemindahan antar rekening). Rekening dibaca dari akun berkode 1100 sampai 1249.');
  if(harian){
    var pick=o.rek&&o.rek!=='all'?K.list.filter(function(r){return r.a.kode===o.rek}):K.list;
    pick.forEach(function(r){
      var run=r.awal,rr=[];
      Object.keys(r.days).sort(function(a,b){return a-b}).forEach(function(k){
        var d=r.days[k],aw=run;run=aw+d.m-d.k+d.pm-d.pk;
        rr.push({c:[fd(d.tgl),fmtN(aw),fmtN(d.m),fmtN(d.k),fmtN(d.pm),fmtN(d.pk),fmtN(run)]});
      });
      if(!rr.length)rr.push({c:['Tidak ada mutasi pada periode ini',fmtN(r.awal),fmtN(0),fmtN(0),fmtN(0),fmtN(0),fmtN(r.akhir)]});
      rr.push({c:['TOTAL PERIODE',fmtN(r.awal),fmtN(r.masuk),fmtN(r.keluar),fmtN(r.pm),fmtN(r.pk),fmtN(r.akhir)],b:1,rule:1,fill:1});
      rep.sections.push(SEC('Mutasi harian: '+r.a.kode+' '+r.a.nama,['Tanggal','Saldo Awal','Masuk','Keluar','Pindah Masuk','Pindah Keluar','Saldo Akhir'],al,[1.9,1.7,1.6,1.6,1.6,1.6,1.8],rr));
    });
  }
  return rep;
}
function rSaldo(D,o){
  var am=acctMap(D.akun),b=glBal(D.jurnal,null,o.to),rep=R('saldo','Neraca Saldo',asOfLabel(o)),rows=[],td=0,tk=0;
  Object.keys(b).sort().forEach(function(k){
    var a=acct(am,k),n=b[k].d-b[k].k,d=n>0?n:0,c=n<0?-n:0;
    if(Math.round(n)===0)return;
    td+=d;tk+=c;rows.push({c:[k,a.nama,a.tipe,d?fmtN(d):'',c?fmtN(c):'']});
  });
  rows.push({c:['','Total','',fmtN(td),fmtN(tk)],b:1,rule:1,fill:1});
  rows.push({c:['',Math.abs(td-tk)<1?'Seimbang':'Tidak seimbang, selisih '+fmtN(td-tk),'','',''],ind:1});
  rep.sections.push(SEC('',['Kode','Nama Akun','Tipe','Debit (Rp)','Kredit (Rp)'],['l','l','l','r','r'],[1,4,2,2.2,2.2],rows));
  return rep;
}
function rBuku(D,o){
  var am=acctMap(D.akun),rep=R('bukubesar','Buku Besar',perLabel(o)),all=o.akun==='all'||!o.akun;
  var codes=all?Object.keys(glBal(D.jurnal,null,null)).sort():[o.akun];
  var lines=D.jurnal.slice().sort(function(a,b){return a.tgl-b.tgl||(a.no<b.no?-1:a.no>b.no?1:0)});
  codes.forEach(function(k){
    var a=acct(am,k),sign=a.normal==='Kredit'?-1:1,open=0,run,td=0,tk=0,rows=[];
    lines.forEach(function(l){if(l.akun===k&&o.from&&l.tgl<o.from)open+=sign*(l.debit-l.kredit)});
    run=open;
    lines.forEach(function(l){
      if(l.akun!==k)return;
      if(o.from&&l.tgl<o.from)return;
      if(o.to&&l.tgl>=o.to)return;
      run+=sign*(l.debit-l.kredit);td+=l.debit;tk+=l.kredit;
      rows.push({c:[fd(l.tgl),l.no,l.ket,l.debit?fmtN(l.debit):'',l.kredit?fmtN(l.kredit):'',fmtN(run)]});
    });
    if(all&&!rows.length&&Math.round(open)===0)return;
    rows.unshift({c:['','','Saldo awal','','',fmtN(open)],b:1,fill:1});
    rows.push({c:['','','Total mutasi dan saldo akhir',fmtN(td),fmtN(tk),fmtN(run)],b:1,rule:1,fill:1});
    rep.sections.push(SEC(k+'  '+a.nama+'  (saldo normal '+a.normal.toLowerCase()+')',['Tanggal','No Jurnal','Keterangan','Debit','Kredit','Saldo'],['l','l','l','r','r','r'],[1.5,1.4,3.6,1.7,1.7,1.9],rows));
  });
  if(!rep.sections.length)rep.notes.push('Tidak ada transaksi pada periode ini.');
  return rep;
}
function rAging(kind,D,o){
  var piut=kind==='piutang',rep=R(kind,piut?'Umur Piutang Usaha':'Umur Hutang Usaha',asOfLabel(o)),g={};
  var items=piut?D.piutang.filter(function(p){return sisaPiut(p)>0}).map(function(p){return{n:p.pelanggan,s:sisaPiut(p),l:diffDays(o.today,p.jatuhTempo)}}):D.pembelian.filter(function(b){return sisaHut(b)>0}).map(function(b){return{n:b.pemasok,s:sisaHut(b),l:diffDays(o.today,b.jatuhTempo)}});
  items.forEach(function(x){var r=g[x.n]||(g[x.n]=[0,0,0,0,0]),i=x.l<=0?0:x.l<=30?1:x.l<=60?2:3;r[i]+=x.s;r[4]+=x.s});
  var names=Object.keys(g).sort(function(a,b){return g[b][4]-g[a][4]}),tot=[0,0,0,0,0];
  var rows=names.map(function(n){g[n].forEach(function(v,i){tot[i]+=v});return{c:[n].concat(g[n].map(function(v){return v?fmtN(v):'-'}))}});
  rows.push({c:['Total'].concat(tot.map(fmtN)),b:1,rule:1,fill:1});
  rep.sections.push(SEC('',[piut?'Pelanggan':'Pemasok','Belum jatuh tempo','Terlambat 1-30 hari','Terlambat 31-60 hari','Terlambat > 60 hari','Total'],['l','r','r','r','r','r'],[3.2,1.8,1.8,1.8,1.8,1.9],rows));
  rep.notes.push('Sisa tagihan yang belum dibayar, dihitung per '+fd(o.today)+'. Jumlah dalam Rupiah termasuk PPN.');
  return rep;
}
function rAnggaran(D,o){
  var am=acctMap(D.akun),b=glBal(D.jurnal,o.from,o.to),first=D.jurnal.length?D.jurnal.reduce(function(m,l){return!m||l.tgl<m?l.tgl:m},null):null;
  var mo=monthsSpan(o.from,o.to,first,o.today),rep=R('anggaran','Anggaran dan Realisasi Biaya',perLabel(o)),rows=[],ta=0,tr=0;
  D.anggaran.slice().sort(function(a,b){return a.akun<b.akun?-1:1}).forEach(function(x){
    var a=acct(am,x.akun),bud=x.jumlah*mo,real=nat(a,b[x.akun]);ta+=bud;tr+=real;
    rows.push({c:[x.akun,a.nama,fmtN(bud),fmtN(real),fmtN(bud-real),bud?pctP(real/bud*100):'']});
  });
  rows.push({c:['','Total',fmtN(ta),fmtN(tr),fmtN(ta-tr),ta?pctP(tr/ta*100):''],b:1,rule:1,fill:1});
  rep.charts=[{type:'bud',title:'Realisasi vs anggaran biaya',items:chBudItems(D.anggaran.map(function(x){return{l:acct(am,x.akun).nama,bud:x.jumlah*mo,real:nat(acct(am,x.akun),b[x.akun])}}),10,true)}];
  rep.sections.push(SEC('',['Kode','Akun','Anggaran (Rp)','Realisasi (Rp)','Sisa (Rp)','Terpakai'],['l','l','r','r','r','r'],[1,4,2.2,2.2,2.2,1.4],rows));
  rep.notes.push('Anggaran periode = anggaran bulanan dikali '+mo+' bulan. Realisasi diambil dari sheet Jurnal.');
  return rep;
}
function rAset(D,o){
  var rep=R('aset','Daftar Aset Tetap dan Penyusutan',asOfLabel({to:addDays(o.today,1)})),rows=[],t=[0,0,0,0];
  D.aset.filter(function(a){return asLive(a,o.today)}).forEach(function(a){
    var ak=asetAkum(a,o.today);t[0]+=a.harga;t[1]+=perBulan(a);t[2]+=ak;t[3]+=a.harga-ak;
    rows.push({c:[a.kode,a.nama,fd(a.tgl),fmtN(a.harga),a.umur+' bln',fmtN(perBulan(a)),fmtN(ak),fmtN(a.harga-ak)]});
  });
  rows.push({c:['','Total','',fmtN(t[0]),'',fmtN(t[1]),fmtN(t[2]),fmtN(t[3])],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Kode','Nama Aset','Perolehan','Harga (Rp)','Umur','Susut/bln (Rp)','Akumulasi (Rp)','Nilai buku (Rp)'],['l','l','l','r','r','r','r','r'],[1.2,3.2,1.6,1.9,1.1,1.8,1.9,1.9],rows));
  rep.notes.push('Metode garis lurus. Penyusutan diposting tanggal 28 tiap bulan, mulai dari bulan perolehan.');
  return rep;
}
function monthKey(d){return d.getFullYear()*12+d.getMonth()}
function ppnRows(D,o){
  var P=o.tax,eff=ppnEff(P),m={};
  function ent(k){return m[k]||(m[k]={dk:0,pk:0,dm:0,pm:0})}
  D.penjualan.concat(D.pnjres||[]).forEach(function(x){if(x.kenaPpn==='Tidak'||x.status==='Retur')return;if(o.from&&x.tgl<o.from)return;if(o.to&&x.tgl>=o.to)return;var e=ent(monthKey(x.tgl));e.dk+=x.total;e.pk+=Math.round(x.total*eff)});
  D.pembelian.forEach(function(x){if(o.from&&x.tgl<o.from)return;if(o.to&&x.tgl>=o.to)return;var e=ent(monthKey(x.tgl));e.dm+=x.dpp;e.pm+=x.ppn});
  return Object.keys(m).map(Number).sort(function(a,b){return a-b}).slice(-12).map(function(k){return{key:k,y:Math.floor(k/12),m:k%12,e:m[k]}});
}
function rPpn(D,o){
  var rep=R('ppn','Rekap PPN Masa',o.from?perLabel(o):'Seluruh periode'),rows=[],t=[0,0,0,0];
  ppnRows(D,o).forEach(function(r){
    var e=r.e;t[0]+=e.dk;t[1]+=e.pk;t[2]+=e.dm;t[3]+=e.pm;
    rows.push({c:[BULAN[r.m]+' '+r.y,fmtN(e.dk),fmtN(e.pk),fmtN(e.dm),fmtN(e.pm),fmtN(e.pk-e.pm)]});
  });
  rows.push({c:['Total',fmtN(t[0]),fmtN(t[1]),fmtN(t[2]),fmtN(t[3]),fmtN(t[1]-t[3])],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Masa','DPP keluaran','PPN keluaran','DPP masukan','PPN masukan','Kurang (lebih) bayar'],['l','r','r','r','r','r'],[2,2,2,2,2,2.2],rows));
  rep.notes.push('PPN keluaran = DPP penjualan x '+(o.tax.ppn)+'% x DPP nilai lain ('+(Math.round(o.tax.dpp*1e4)/1e4)+'). PPN masukan diambil dari sheet Pembelian. Nilai negatif pada kolom terakhir berarti lebih bayar.');
  return rep;
}
function rPajak(D,o){
  var rep=R('pajak','Rekap PPh dan Taksiran PPh Badan',perLabel(o)),list=D.pajak.filter(function(x){return(!o.from||x.tgl>=o.from)&&(!o.to||x.tgl<o.to)}),g={};
  list.forEach(function(x){var r=g[x.jenis]||(g[x.jenis]=[0,0,0]);r[0]+=x.jumlah;if(x.status==='Belum Disetor')r[2]+=x.jumlah;else r[1]+=x.jumlah});
  var rows=[],t=[0,0,0];
  Object.keys(g).sort().forEach(function(k){g[k].forEach(function(v,i){t[i]+=v});rows.push({c:[k,fmtN(g[k][0]),fmtN(g[k][1]),fmtN(g[k][2])]})});
  rows.push({c:['Total',fmtN(t[0]),fmtN(t[1]),fmtN(t[2])],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Rekap per jenis pajak',['Jenis pajak','Dipotong atau terutang (Rp)','Sudah disetor (Rp)','Belum disetor (Rp)'],['l','r','r','r'],[3,2.6,2.4,2.4],rows));
  var det=list.slice().sort(function(a,b){return a.tgl-b.tgl}).map(function(x){return{c:[fd(x.tgl),x.jenis,MONTHS[(x.masaB||1)-1]+' '+x.masaT,x.dasar?fmtN(x.dasar):'',x.tarif?x.tarif+'%':'',fmtN(x.jumlah),x.status]}});
  rep.sections.push(SEC('Rincian',['Tanggal','Jenis','Masa','Dasar (Rp)','Tarif','Jumlah (Rp)','Status'],['l','l','l','r','r','r','l'],[1.6,1.3,1.3,2,.9,1.9,1.8],det));
  var tk=taksirPph(D,o);
  rep.sections.push(SEC('Taksiran PPh Badan tahun '+tk.tahun+' (berdasarkan data yang tercatat)',['Komponen','Jumlah (Rp)'],['l','r'],[6,2.4],[
    {c:['Peredaran bruto',fmtN(tk.omzet)]},{c:['Laba sebelum pajak (belum ada koreksi fiskal)',fmtN(tk.laba)]},{c:['Penghasilan kena pajak (taksiran)',fmtN(tk.pkp)]},
    {c:['Taksiran PPh Badan tarif '+o.tax.pphBadan+'%',fmtN(tk.pph)],b:1,rule:1},{c:['Angsuran PPh Pasal 25 yang sudah dibayar',fmtN(tk.angsuran)]},
    {c:['Taksiran kurang (lebih) bayar',fmtN(tk.kurang)],b:1,rule:1,fill:1},{c:['Pembanding: PPh final UMKM '+o.tax.umkm+'% dari peredaran, jika memenuhi syarat',fmtN(tk.umkm)]}]));
  rep.notes.push(tk.cara+'.');
  rep.notes.push('Taksiran ini hanya perkiraan dari sheet Jurnal tanpa koreksi fiskal. Penghitungan SPT Tahunan tetap perlu ditinjau konsultan pajak.');
  return rep;
}
function buildReport(kind,D,o){var r=buildReport0(kind,D,o);try{r.reviews=clFor(kind,r.subtitle)}catch(e){r.reviews=[]}return r}
function buildReport0(kind,D,o){
  switch(kind){
    case'rekap':return rRekap(D,o);case'brand':return rBrand(D,o);case'jualbrand':return rJualBrand(D,o);case'iklan':return rIklan(D,o);case'pencairan':return rCair(D,o);case'pengiriman':return rPengiriman(D,o);case'kirimplg':return rKirimPlg(D,o);case'paket':return rPaket(D,o);case'kurir':return rKurir(D,o);case'pkmasalah':return rPkMasalah(D,o);
    case'saldobank':return rKasBank(D,o,'ringkas');case'kasbank':return rKasBank(D,o,'harian');case'labarugi':return rLabaP118(D,o);case'lkpsak':return rLkPsak(D,o);case'lketap':return rLkEtap(D,o);case'modal':return rModal(D,o);case'ekuitas':return rEkuitasP118(D,o);case'psakcatatan':return rCatatanP118(D,o);case'neraca':return rNeracaP118(D,o);case'aruskas':return rKasP118(D,o);case'saldo':return rSaldo(D,o);
    case'bukubesar':return rBuku(D,o);case'piutang':return rAging('piutang',D,o);case'hutang':return rAging('hutang',D,o);
    case'anggaran':return rAnggaran(D,o);case'rekonperiode':return rRekonPeriode(D,o);case'taxplan':return rTaxPlan(D,o);case'taxkepatuhan':return rTaxKep(D,o);case'taxmasa':return rTaxMasa(D,o);case'audlap':return rAudLap(D,o);case'audprog':return rAudProg(D,o);case'audkontrol':return rAudKontrol(D,o);case'audtemuanrpt':return rAudTemuan(D,o);case'audtl':return rAudTl(D,o);case'karyawan':return rKaryawan(D,o);case'kryinv':return rKryInv(D,o);case'audrisiko':return rAudRisiko(D,o);case'audakses':return rAudAkses(D,o);case'audjejak':return rAudJejak(D,o);case'audsampel':return rAudSampel(D,o);case'aset':return rAset(D,o);case'asetdata':return rAsetData(D,o);case'asetfiskal':return rAsetFiskal(D,o);case'ppn':return rPpn(D,o);case'pajak':return rPajak(D,o);case'spt':return rSpt(D,o);case'gudanglap':return rGudangLap(D,o);case'retur':return rRetur(D,o);case'ppnkeluar':return rPpnKeluaran(D,o);case'ppnmasuk':return rPpnMasukan(D,o);case'ppnrekon':return rPpnRekon(D,o);case'fakjualspt':return lpSptJual(D,o);case'fakbelispt':return lpSptBeli(D,o);case'bpbeli':return rBpBeli(D,o);case'bpjual':return rBpJual(D,o);case'fakpenjual':return rFakPenjual(D,o);case'fakbrand':return rFakBrand(D,o);case'fakhari':return rFakHari(D,o);case'jualbulan':return rJualBulan(D,o);case'rinciretur':return rRincianRetur(D,o);case'jualpic':return rJualPic(D,o);case'lapdivisi':return rLapDivisi(D,o);case'grafiklaba':return rGrafikLaba(D,o);case'kalbisnis':return rKalBisnis(D,o);case'petty':return rPetty(D,o);case'claim':return rClaim(D,o);case'stokgudang':return rStokGudang(D,o);case'mutasi':return rMutasi(D,o);case'kartustok':return rKartu(D,o);case'reorder':return rReorder(D,o);case'po':return rPO(D,o);case'pemasok':return rPemasok(D,o);
  }
  if(typeof RPT_EXT!=='undefined'&&RPT_EXT[kind])return RPT_EXT[kind](D,o);
  return R(kind,'Laporan','');
}
function csvCell(s){
  s=String(s==null?'':s);
  if(/^\(?\d{1,3}(\.\d{3})*\)?$/.test(s)&&s!==''){var neg=s.charAt(0)==='(';return String(neg?-parseInt(s.replace(/[().]/g,''),10):parseInt(s.replace(/\./g,''),10))}
  return/[";\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
}
function reportToCsv(rep,company,addr){
  var L=[];
  L.push(csvCell(company||''));if(addr&&addr.length)L.push(csvCell(addr.join(' | ')));L.push(csvCell(rep.title));L.push(csvCell(rep.subtitle||''));L.push('');
  (rep.kpis||[]).forEach(function(k){L.push(csvCell(k[1])+';'+csvCell(k[0]))});if(rep.kpis)L.push('');
  rep.sections.forEach(function(sec){
    if(sec.heading)L.push(csvCell(sec.heading));
    L.push(sec.head.map(csvCell).join(';'));
    sec.rows.forEach(function(r){L.push(r.c.map(csvCell).join(';'))});
    L.push('');
  });
  rep.notes.forEach(function(n){L.push(csvCell(n))});
  return'﻿'+L.join('\r\n');
}

/* ===== Penulis PDF sederhana (Helvetica bawaan PDF, tanpa library) ===== */
var HW=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
function latin(s){
  s=String(s==null?'':s);var o='';
  for(var i=0;i<s.length;i++){
    var c=s.charCodeAt(i);
    if(c===0x2212||c===0x2013||c===0x2014)o+='-';
    else if(c===0xB7||c===0x2022)o+='-';
    else if(c===0x2018||c===0x2019)o+="'";
    else if(c===0x201C||c===0x201D)o+='"';
    else if(c<32)o+=' ';
    else if(c>255)o+='?';
    else o+=String.fromCharCode(c);
  }
  return o;
}
function tw(s,size,bold){
  s=latin(s);var w=0;
  for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);w+=(c>=32&&c<=126)?HW[c-32]:556}
  return w*size/1000*(bold?1.06:1);
}
function wrapText(s,maxW,size,bold){
  s=latin(s);var words=s.split(/\s+/),lines=[],cur='';
  words.forEach(function(w){
    var t=cur?cur+' '+w:w;
    if(tw(t,size,bold)<=maxW||!cur)cur=t;else{lines.push(cur);cur=w}
  });
  if(cur)lines.push(cur);
  var out=[];
  lines.forEach(function(l){
    while(tw(l,size,bold)>maxW&&l.length>1){var n=l.length;while(n>1&&tw(l.slice(0,n),size,bold)>maxW)n--;out.push(l.slice(0,n));l=l.slice(n)}
    out.push(l);
  });
  return out.length?out:[''];
}
function makePdf(pw,ph){
  var W=pw||595.28,H=ph||841.89,pages=[],cur=null;
  function f(n){return String(Math.round(n*100)/100)}
  function pesc(s){return latin(s).replace(/([\\()])/g,'\\$1')}
  var img=null,imgs=[];
  return{W:W,H:H,
    setImage:function(bin,pw,ph){img={bin:bin,w:pw,h:ph}},
    addImage:function(bin,pw,ph){imgs.push({bin:bin,w:pw,h:ph});return'Im'+(imgs.length+1)},
    image:function(x,y,w,h,nm){cur.push('q '+f(w)+' 0 0 '+f(h)+' '+f(x)+' '+f(H-y-h)+' cm /'+(nm||'Im1')+' Do Q')},
    addPage:function(){cur=[];pages.push(cur)},
    count:function(){return pages.length},
    use:function(i){cur=pages[i]},
    text:function(x,y,s,o){o=o||{};var size=o.size||9,bold=!!o.bold,al=o.align,c=o.color||[0,0,0];
      s=latin(s);var w=tw(s,size,bold),room=o.maxW||(al==='r'?x-16:al==='c'?2*Math.min(x-16,W-16-x):W-16-x);
      if(room>12&&w>room){var k=Math.max(.62,room/w);size=Math.round(size*k*100)/100;w=tw(s,size,bold);
        if(w>room){var n=s.length;while(n>2&&tw(s.slice(0,n)+'..',size,bold)>room)n--;s=s.slice(0,n)+'..';w=tw(s,size,bold)}}
      var px=al==='r'?x-w:al==='c'?x-w/2:x;
      cur.push(c.join(' ')+' rg BT /'+(bold?'F2':'F1')+' '+f(size)+' Tf '+f(px)+' '+f(H-y)+' Td ('+pesc(s)+') Tj ET')},
    line:function(x1,y1,x2,y2,w,c){cur.push((c||[0,0,0]).join(' ')+' RG '+f(w||.5)+' w '+f(x1)+' '+f(H-y1)+' m '+f(x2)+' '+f(H-y2)+' l S')},
    rect:function(x,y,w,h,c){cur.push(c.join(' ')+' rg '+f(x)+' '+f(H-y-h)+' '+f(w)+' '+f(h)+' re f')},
    poly:function(pts,fill,stroke,sw,close){var p=pts.map(function(q,i){return f(q[0])+' '+f(H-q[1])+(i?' l':' m')}).join(' ');
      if(fill&&stroke)cur.push(fill.join(' ')+' rg '+stroke.join(' ')+' RG '+f(sw||.5)+' w '+p+' h B');
      else if(fill)cur.push(fill.join(' ')+' rg '+p+' h f');
      else cur.push(stroke.join(' ')+' RG '+f(sw||.5)+' w '+p+(close?' h':'')+' S')},
    finish:function(){
      var n=pages.length,objs=[null];
      objs[1]='<< /Type /Catalog /Pages 2 0 R >>';
      objs[2]='<< /Type /Pages /Kids ['+pages.map(function(_,i){return(5+2*i)+' 0 R'}).join(' ')+'] /Count '+n+' >>';
      objs[3]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
      objs[4]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
      function xo(){var a=[];if(img)a.push('/Im1 '+(5+2*n)+' 0 R');imgs.forEach(function(_,k){a.push('/Im'+(k+2)+' '+(6+2*n+k)+' 0 R')});return a.length?' /XObject << '+a.join(' ')+' >>':''}
      pages.forEach(function(ops,i){
        var st=ops.join('\n');
        objs[5+2*i]='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>'+xo()+' >> /Contents '+(6+2*i)+' 0 R >>';
        objs[6+2*i]='<< /Length '+st.length+' >>\nstream\n'+st+'\nendstream';
      });
      if(img)objs[5+2*n]='<< /Type /XObject /Subtype /Image /Width '+img.w+' /Height '+img.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.bin.length+' >>\nstream\n'+img.bin+'\nendstream';
      imgs.forEach(function(m,k){objs[6+2*n+k]='<< /Type /XObject /Subtype /Image /Width '+m.w+' /Height '+m.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+m.bin.length+' >>\nstream\n'+m.bin+'\nendstream'});
      if(!img&&imgs.length)objs[5+2*n]='<< /Length 0 >>\nstream\n\nendstream';
      var out='%PDF-1.4\n',offs=[],i;
      for(i=1;i<objs.length;i++){offs[i]=out.length;out+=i+' 0 obj\n'+objs[i]+'\nendobj\n'}
      var xr=out.length;
      out+='xref\n0 '+objs.length+'\n0000000000 65535 f \n';
      for(i=1;i<objs.length;i++)out+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
      out+='trailer\n<< /Size '+objs.length+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF';
      var bytes=new Uint8Array(out.length);
      for(i=0;i<out.length;i++)bytes[i]=out.charCodeAt(i)&255;
      return bytes;
    }};
}
var KIND_DIV={karyawan:'General Affairs',kryinv:'General Affairs',lkpsak:'Accounting',lketap:'Accounting',modal:'Accounting',ekuitas:'Accounting',psakcatatan:'Accounting',taxplan:'Tax',taxkepatuhan:'Tax',taxmasa:'Tax',audlap:'Audit',audprog:'Audit',audkontrol:'Audit',audtemuanrpt:'Audit',audtl:'Audit',audrisiko:'Audit',audakses:'Audit',audjejak:'Audit',audsampel:'Audit',ppnkeluar:'Tax',ppnmasuk:'Tax',ppnrekon:'Tax',fakjualspt:'Tax',fakbelispt:'Tax',bpbeli:'Tax',bpjual:'Tax',fakpenjual:'Umum',fakbrand:'Umum',fakhari:'Umum',jualbulan:'Umum',rinciretur:'Umum',pkmasalah:'Monitoring Paket',grafiklaba:'Accounting',kalbisnis:'Finance',lapdivisi:'Umum',asetdata:'Accounting',asetfiskal:'Tax',jualpic:'Umum',retur:'Monitoring Paket',gudanglap:'Warehouse',petty:'Accounting',claim:'Monitoring Paket',spt:'Tax',saldobank:'Finance',kasbank:'Finance',kirimplg:'Monitoring Paket',jualbrand:'Umum',pengiriman:'Monitoring Paket',pencairan:'Monitoring Paket',brand:'Marketing',iklan:'Marketing',rekap:'Umum',paket:'Monitoring Paket',kurir:'Monitoring Paket',labarugi:'Accounting',neraca:'Accounting',aruskas:'Accounting',saldo:'Accounting',bukubesar:'Accounting',aset:'Accounting',piutang:'Finance',hutang:'Finance',anggaran:'Finance',ppn:'Tax',pajak:'Tax',stokgudang:'Warehouse',mutasi:'Warehouse',kartustok:'Warehouse',reorder:'Warehouse',po:'Purchasing',pemasok:'Purchasing'};

var PA_DIV=['HR Generalist','Finance','Accounting','Tax','Warehouse','Purchasing','Monitoring Paket','Marketing','Creative','Penjualan','Operasional'];
var PA_ST=['Menunggu Accounting','Menunggu Manager','Menunggu GM','Disetujui','Ditolak'];
function paItems(d,no){return(d.pengajuanItem||[]).filter(function(x){return x.no===no}).sort(function(a,b){return a.item-b.item})}
function paTotal(items){var s=0;items.forEach(function(x){s+=x.total});return s}
function paCairAmt(x){var s=+x.sudahCair||0;return s>0?Math.min(s,x.total):(x.noCair?x.total:0)}
function paCair(d,h){
  var it=paItems(d,h.no),c=it.filter(function(x){return x.noCair}),tc=0;it.forEach(function(x){tc+=paCairAmt(x)});
  var st=h.status!=='Disetujui'?h.status:tc<=0?'Siap dicairkan':tc<paTotal(it)-0.5?'Sebagian cair':'Selesai cair';
  return{n:it.length,cair:c.length,total:paTotal(it),totalCair:tc,sisa:paTotal(it)-tc,label:st};
}
function paNextStep(st){return st==='Menunggu Accounting'?'periksa':st==='Menunggu Manager'?'setuju':st==='Menunggu GM'?'tahu':''}
function paSigners(h,meta){
  var sg=(meta&&meta.sign)||{};
  return[
    {lbl:'Diajukan oleh',role:'Pemohon'+(h.divisi?' '+h.divisi:''),name:h.pemohon||'',tgl:h.tgl?fd(h.tgl):''},
    {lbl:'Diperiksa oleh',role:'Accounting',name:h.periksa||'',tgl:h.tglPeriksa?fd(h.tglPeriksa):'',ok:!!h.tglPeriksa},
    {lbl:'Disetujui oleh',role:'Manager Operasional',name:h.setuju||'',tgl:h.tglSetuju?fd(h.tglSetuju):'',ok:!!h.tglSetuju},
    {lbl:'Mengetahui',role:'General Manager',name:h.tahu||'',tgl:h.tglTahu?fd(h.tglTahu):'',ok:!!h.tglTahu},
    {lbl:'Dicairkan oleh',role:'Finance',name:h.pencair||'',tgl:h.tglCair?fd(h.tglCair):'',ok:!!h.tglCair}
  ];
}
function signLabels(rep,meta){
  if(rep.signers)return rep.signers;
  var sg=(meta&&meta.sign)||{},dv=rep.divisi||KIND_DIV[rep.kind]||'';
  return[{lbl:'Dibuat oleh',role:dv?'Staf '+dv:'Pembuat',name:sg.buat||'',tgl:sg.tglBuat||''},{lbl:'Disetujui oleh',role:'Manager Operasional',name:sg.mgr||'',tgl:sg.tglMgr||'',ok:!!sg.tglMgr},{lbl:'Diketahui oleh',role:'General Manager',name:sg.gm||'',tgl:sg.tglGm||'',ok:!!sg.tglGm}];
}
function dataUrlJpeg(u){
  var m=String(u||'').match(/^data:image\/jpe?g;base64,([A-Za-z0-9+\/=]+)$/);if(!m)return null;
  var bin;try{bin=atob(m[1])}catch(e){return null}
  var i=2;
  while(i<bin.length-9){
    if(bin.charCodeAt(i)!==255){i++;continue}
    var mk=bin.charCodeAt(i+1);
    if(mk>=0xC0&&mk<=0xCF&&mk!==0xC4&&mk!==0xC8&&mk!==0xCC){
      if(bin.charCodeAt(i+9)!==3)return null;
      return{bin:bin,h:bin.charCodeAt(i+5)*256+bin.charCodeAt(i+6),w:bin.charCodeAt(i+7)*256+bin.charCodeAt(i+8)};
    }
    i+=2+bin.charCodeAt(i+2)*256+bin.charCodeAt(i+3);
  }
  return null;
}
function pdfFromReport(rep,meta){
  meta=meta||{};
  var pdf=makePdf(),W=pdf.W,H=pdf.H,M=40,CW=W-2*M,y=0;
  var lg=dataUrlJpeg(meta.logo),lw=0,lh=0;
  if(lg){lh=30;lw=Math.min(100,lg.w/lg.h*lh);if(lw<lg.w/lg.h*lh)lh=lw/(lg.w/lg.h);pdf.setImage(lg.bin,lg.w,lg.h)}
  var INK=[0.07,0.13,0.16],GRAY=[0.4,0.45,0.47],ACC=[0.043,0.30,0.69],LINE=[0.72,0.78,0.8],FILL=[0.92,0.94,0.97],HEADF=[0.85,0.91,0.97],NAVY=[0.04,0.165,0.37],ZEB=[0.965,0.975,0.99],GRID=[0.66,0.72,0.74];
  function header(first){
    pdf.rect(0,0,W,first?10:5,ACC);
    if(first&&lg)pdf.image(M,24,lw,lh);
    var nx=M+(first&&lg?lw+8:0);
    if(!first){pdf.text(nx,46,meta.company||'',{size:9,bold:true,color:INK,maxW:CW*.55});pdf.text(W-M,46,rep.title,{size:9,align:'r',color:GRAY,maxW:CW*.4});pdf.line(M,54,W-M,54,.5,LINE);return 70}
    var cn=wrapText(meta.company||'',W-M-nx,13,true).slice(0,2),y2=46;
    cn.forEach(function(t,i){pdf.text(nx,y2+i*15,t,{size:13,bold:true,color:INK})});
    y2+=(cn.length-1)*15;
    var yy=Math.max(y2+12,lg?24+lh+10:0);
    if(meta.addr&&meta.addr.length){wrapText(meta.addr.join('  |  '),CW,8,false).slice(0,3).forEach(function(t){pdf.text(M,yy,t,{size:8,color:GRAY});yy+=10})}
    yy+=8;
    wrapText(rep.title||'',CW,16,true).slice(0,2).forEach(function(t){pdf.text(M,yy,t,{size:16,bold:true,color:ACC});yy+=19});
    yy-=3;
    wrapText(rep.subtitle||'',CW,9,false).slice(0,3).forEach(function(t){pdf.text(M,yy+8,t,{size:9,color:GRAY});yy+=12});
    yy+=6;pdf.line(M,yy,W-M,yy,.8,LINE);return yy+15;
  }
  pdf.addPage();y=header(true);
  var LH=10,PAD=5;
  if(rep.kpis&&rep.kpis.length){
    var kw=CW/rep.kpis.length;
    var big=rep.kpis.some(function(k){return String(k[0]).length>9});
    rep.kpis.forEach(function(k,i){var bx=M+kw*i+3;pdf.rect(bx,y,kw-6,50,FILL);pdf.rect(bx,y,kw-6,3,ACC);pdf.text(M+kw*i+kw/2,y+27,k[0],{size:big?13:20,bold:true,color:ACC,align:'c'});pdf.text(M+kw*i+kw/2,y+42,k[1],{size:7.5,bold:true,color:GRAY,align:'c'})});
    y+=66;
  }
  (rep.charts||[]).forEach(function(ch){y=chartPdf(pdf,ch,y,M,CW,H,header)});
  rep.sections.forEach(function(sec){
    var tot=sumArr(sec.widths,function(w){return w}),cw=sec.widths.map(function(w){return CW*w/tot}),xs=[],x=M;
    cw.forEach(function(w){xs.push(x);x+=w});
    function thead(){
      var lines=sec.head.map(function(h,i){return wrapText(h,cw[i]-8,8,true)}),n=Math.max.apply(null,lines.map(function(l){return l.length})),h=n*LH+PAD+1;
      pdf.rect(M,y,CW,h,NAVY);
      sec.head.forEach(function(_,i){
        lines[i].forEach(function(t,j){
          var al=sec.align[i];
          pdf.text(al==='r'?xs[i]+cw[i]-4:xs[i]+4,y+9+j*LH,t,{size:8,bold:true,color:[1,1,1],align:al==='r'?'r':'l'});
        });
      });
      y+=h;
    }
    if(sec.heading){if(sec.newPage&&y>110){pdf.addPage();y=header(false)}if(y>H-120){pdf.addPage();y=header(false)}pdf.rect(M,y,3,14,ACC);pdf.text(M+9,y+11,sec.heading,{size:11,bold:true,color:ACC});y+=22}
    if(y>H-100){pdf.addPage();y=header(false)}
    var segTop=y;
    function grid(){
      pdf.line(M,segTop,W-M,segTop,.7,GRID);pdf.line(M,segTop,M,y,.5,GRID);pdf.line(W-M,segTop,W-M,y,.5,GRID);
      for(var i=1;i<xs.length;i++)pdf.line(xs[i],segTop,xs[i],y,.4,GRID);
    }
    thead();
    sec.rows.forEach(function(r,ri){
      var ind=(r.ind||0)*10,lines=r.c.map(function(t,i){return sec.align[i]==='l'?wrapText(t,cw[i]-8-(i===0?ind:0),8,r.b):[latin(t)]}),n=Math.max.apply(null,lines.map(function(l){return l.length})),h=n*LH+PAD;
      if(y+h>H-52){grid();pdf.addPage();y=header(false);segTop=y;thead()}
      if(r.fill)pdf.rect(M,y,CW,h,FILL);else if(r.b&&r.rule)pdf.rect(M,y,CW,h,HEADF);else if(ri%2===1)pdf.rect(M,y,CW,h,ZEB);
      if(sec.lab&&!r.fill)pdf.rect(M,y,cw[0],h,FILL);
      if(r.rule)pdf.line(M,y,W-M,y,.6,LINE);
      r.c.forEach(function(_,i){
        var al=sec.align[i];
        lines[i].forEach(function(t,j){
          if(!t)return;
          pdf.text(al==='r'?xs[i]+cw[i]-4:xs[i]+4+(i===0?ind:0),y+9+j*LH,t,{size:8,bold:!!r.b||(!!sec.lab&&i===0),color:INK,align:al==='r'?'r':'l'});
        });
      });
      pdf.line(M,y+h,W-M,y+h,.4,GRID);
      y+=h;
    });
    grid();
    y+=14;
  });
  if(rep.notes.length){
    if(y>H-90){pdf.addPage();y=header(false)}
    pdf.text(M,y+8,'Catatan',{size:8,bold:true,color:GRAY});y+=14;
    rep.notes.forEach(function(nt){
      wrapText(nt,CW,8,false).forEach(function(t){
        if(y>H-52){pdf.addPage();y=header(false)}
        pdf.text(M,y+8,t,{size:8,color:GRAY});y+=LH;
      });
      y+=3;
    });
  }
  if(rep.reviews&&rep.reviews.length){
    if(y>H-140){pdf.addPage();y=header(false)}
    y+=12;pdf.rect(M,y,3,14,ACC);pdf.text(M+9,y+11,'Catatan pemeriksaan',{size:11,bold:true,color:ACC});y+=22;
    rep.reviews.forEach(function(r){
      var ls=wrapText(r.txt,CW-20,8.5,false),h=26+ls.length*11;
      if(y+h>H-52){pdf.addPage();y=header(false)}
      pdf.rect(M,y,CW,h,FILL);pdf.rect(M,y,3,h,ACC);
      pdf.text(M+10,y+13,r.lbl,{size:8.5,bold:true,color:INK});
      if(r.oleh||r.tgl)pdf.text(W-M-8,y+13,[r.oleh,r.tgl].filter(Boolean).join('  |  '),{size:7,color:GRAY,align:'r'});
      ls.forEach(function(t,j){pdf.text(M+10,y+26+j*11,t,{size:8.5,color:INK})});
      y+=h+6;
    });
  }
  (function(){
    var L=signLabels(rep,meta),cw3=CW/L.length,sm=L.length>3;
    if(y>H-170){pdf.addPage();y=header(false)}
    y+=18;
    pdf.text(M,y,'Pengesahan',{size:8,bold:true,color:GRAY});y+=8;
    L.forEach(function(x,i){
      var cx=M+i*cw3+cw3/2,top=y+8;
      pdf.rect(M+i*cw3+4,y,cw3-8,92,[0.98,0.99,0.99]);
      pdf.text(cx,top+6,x.lbl,{size:sm?7:8,color:GRAY,align:'c'});
      pdf.text(cx,top+18,x.role,{size:sm?7.5:9,bold:true,color:INK,align:'c'});
      pdf.line(M+i*cw3+(sm?10:22),top+66,M+(i+1)*cw3-(sm?10:22),top+66,.6,INK);
      pdf.text(cx,top+77,x.name||(sm?'(                              )':'(                                        )'),{size:sm?7.5:8.5,bold:!!x.name,color:x.name?INK:GRAY,align:'c'});
      pdf.text(cx,top+88,x.tgl?'Tanggal: '+x.tgl:'Tanggal: ____ / ____ / ________',{size:7,color:GRAY,align:'c'});
      if(x.ok)pdf.text(cx,top+31,sm?'Tercatat di Dasbor':'Disetujui di Dasbor Usaha',{size:7,color:ACC,align:'c'});
    });
    y+=100;
  })();
  var n=pdf.count();
  for(var i=0;i<n;i++){
    pdf.use(i);
    pdf.line(M,H-40,W-M,H-40,.4,LINE);
    pdf.text(M,H-28,'Dicetak '+(meta.printedAt||''),{size:7,color:GRAY});
    pdf.text(W-M,H-28,'Halaman '+(i+1)+' dari '+n,{size:7,color:GRAY,align:'r'});
  }
  return pdf.finish();
}
/* ---------- pencairan COD dan saldo kurir ---------- */
var CS_DEMO=['Lina','Ade','Laras','Anggun','Syifa'];
function normKab(s){return String(s||'').toLowerCase().replace(/\b(kabupaten|kab|kota)\b\.?/g,'').replace(/[^a-z]/g,'')}
function titleCase(s){return String(s||'').toLowerCase().replace(/(^|[\s(.\-])([a-z])/g,function(m,a,b){return a+b.toUpperCase()})}
function kabMap(rows){
  var cnt={},lab={};
  rows.forEach(function(x){var k=normKab(x.kab);if(!k)return;var c=cnt[k]||(cnt[k]={});c[x.kab]=(c[x.kab]||0)+1});
  Object.keys(cnt).forEach(function(k){var best=null;Object.keys(cnt[k]).forEach(function(r){if(!best||cnt[k][r]>cnt[k][best]||(cnt[k][r]===cnt[k][best]&&r.indexOf(' ')>=0&&best.indexOf(' ')<0))best=r});lab[k]=titleCase(best)});
  return lab;
}
function pcBersih(x){return x.total-x.ongkir-x.fee}
function pcIn(D,from,to){return(D.pencairan||[]).filter(function(x){return x.tglCair&&(!from||x.tglCair>=from)&&(!to||x.tglCair<to)})}
function pcPaketMap(D){var m={};(D.paket||[]).forEach(function(p){if(p.resi)m[String(p.resi).toLowerCase()]=p});return m}
function cleanPhone(v){if(v==null||v==='')return'';if(typeof v==='number')return String(Math.round(v));return String(v).trim()}
function findHeader(rows,need){
  for(var i=0;i<Math.min(rows.length,20);i++){
    var h=(rows[i]||[]).map(norm);
    if(need.every(function(n){return h.indexOf(n)>=0}))return{i:i,h:h};
  }
  return null;
}
/* ---------- format massal JNE (CSS): Data Pengiriman dan Data Pencairan COD ---------- */
var BLN_ABBR={jan:0,feb:1,mar:2,apr:3,mei:4,may:4,jun:5,jul:6,agu:7,agt:7,aug:7,sep:8,okt:9,oct:9,nov:10,des:10+1,dec:11};
function dtFlex(v){
  if(v instanceof Date)return isNaN(v)?null:new Date(v.getFullYear(),v.getMonth(),v.getDate());
  if(typeof v==='number')return pdate(v);
  var s=String(v==null?'':v).replace(/\u00a0/g,' ').trim().replace(/^'+/,'');if(!s||s==='-')return null;
  var m=s.match(/^(\d{1,2})[-\/\s.]+([A-Za-z]{3,})[-\/\s.,]+(\d{2,4})/);
  if(m){var mo=BLN_ABBR[m[2].slice(0,3).toLowerCase()],y=+m[3];if(mo!=null){if(y<100)y+=2000;return new Date(y,mo,+m[1])}}
  m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return new Date(+m[1],+m[2]-1,+m[3]);
  m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/);if(m){var y2=+m[3];if(y2<100)y2+=2000;return new Date(y2,+m[2]-1,+m[1])}
  /* tanggal tanpa tahun ("01-Jun", "Jun 1"): tahun diambil dari tahun berjalan, atau tahun lalu bila hasilnya jauh di depan */
  var dd=null,mm2=null;
  m=s.match(/^(\d{1,2})[-\/\s.]+([A-Za-z]{3,})\.?$/);if(m){dd=+m[1];mm2=BLN_ABBR[m[2].slice(0,3).toLowerCase()]}
  else{m=s.match(/^([A-Za-z]{3,})[-\/\s.]+(\d{1,2})$/);if(m){dd=+m[2];mm2=BLN_ABBR[m[1].slice(0,3).toLowerCase()]}}
  if(dd&&mm2!=null){var yy=TODAY.getFullYear(),dt=new Date(yy,mm2,dd);if(dt-TODAY>40*864e5)dt=new Date(yy-1,mm2,dd);return dt}
  return null;
}
function jdate(v){var d=dtFlex(v);return d||pdateId(v)}
function jneResi(v){return String(v==null?'':v).trim().replace(/^'+/,'').trim()}
function jneStPaket(st){
  var s=norm(st);
  if(!s)return'';
  if(/batal/.test(s))return'Bermasalah';
  if(/dikembalikan|retur|rts|return/.test(s))return'Retur';
  if(/diterima|delivered/.test(s))return'Diterima';
  if(/peninjauan|gagal|bermasalah|tertahan|hilang|rusak|undelivered/.test(s))return'Bermasalah';
  if(/perjalanan|gudang|kota tujuan|transit|antar/.test(s))return'Transit';
  if(/masih di kamu|pickup|jemput|menunggu|dikemas|pending|input/.test(s))return'Dikemas';
  return'Dikemas';
}
function skRow(r){return r.filter(function(x){return x!==''&&x!=null&&x!=='-'}).slice(0,3).map(function(x){return String(x instanceof Date?fd(x):x).slice(0,40)}).join(' | ')}
function skFooter(r,id){
  var first=r.filter(function(x){return x!==''&&x!=null&&x!=='-'})[0];
  if(first!=null&&/^\s*(summary|ringkasan|total|jumlah|grand\s*total|sub\s*total)\b/i.test(String(first)))return true;
  var t=String(id||'').trim();
  if(/^[\d.,]+\s*(paket|pesanan|order|resi|data|baris)\s*$/i.test(t))return true;
  return!!t&&/(paket|total|jumlah|baris|data)\s*$/i.test(t)&&!r.slice(1).some(function(x){return x!==''&&x!=null&&x!=='-'})}
function skPush(list,no,id,why,r){list.push({baris:no,id:String(id||'').trim(),alasan:why,isi:skRow(r)})}
function parsePengirimanJ(rows){
  var hd=findHeader(rows,['nama penerima','resi','harga cod','ongkos kirim','status transaksi']);if(!hd)return null;
  var H=hd.h;function ix(n){return H.indexOf(n)}
  var C={pen:ix('nama penerima'),telp:ix('no handphone penerima'),kab:ix('kota penerima'),isi:ix('deskripsi barang'),qty:ix('jumlah packing'),nilai:ix('harga barang'),cod:ix('cod'),hcod:ix('harga cod'),ong:ix('ongkos kirim'),cs:ix('nama pengirim'),kota:ix('kota pengirim'),resi:ix('resi'),st:ix('status transaksi'),st2:ix('status pickup'),tgl:ix('tanggal entry'),ts:ix('tanggal serah terima'),alm:ix('alamat penerima'),prov:ix('provinsi penerima'),kec:ix('kecamatan penerima'),pos:ix('kode pos penerima')};
  function g(r,k){return C[k]<0?'':r[C[k]]}
  var objs=[],skipped=0,skl=[];
  for(var i=hd.i+1;i<rows.length;i++){
    var r=rows[i]||[];if(!r.some(function(x){return x!==''&&x!=null}))continue;
    var resi=jneResi(g(r,'resi')),tk=jdate(g(r,'tgl'));
    if(!resi||!tk){if(skFooter(r,resi||r[0]))continue;skipped++;skPush(skl,i+1,resi,!resi?'Kolom RESI kosong':'Tanggal pengiriman kosong atau formatnya tidak dikenali ("'+String(g(r,'tgl')).slice(0,30)+'")',r);continue}
    var isCod=/^(y|ya|yes|1|true)$/i.test(String(g(r,'cod')).trim()),st=String(g(r,'st')||g(r,'st2')||'').trim(),nilai=num(g(r,'nilai')),hcod=num(g(r,'hcod'));
    objs.push({sumber:'JNE',id:resi,resi:resi,tglKirim:tk,tglStatus:jdate(g(r,'ts')),status:st,stPaket:jneStPaket(st),penerima:String(g(r,'pen')||'').trim(),telp:cleanPhone(g(r,'telp')),kab:String(g(r,'kab')||'').trim(),isi:String(g(r,'isi')||'').trim(),qty:Math.max(1,num(g(r,'qty'))||1),nilai:nilai,cod:isCod?(hcod>0?hcod:nilai):0,tagihan:num(g(r,'ong')),fee:0,pencairan:0,jenis:isCod?'COD':'NON COD',cs:String(g(r,'cs')||'').replace(/^cs\s+/i,'').trim(),eks:'JNE',kota:String(g(r,'kota')||'').trim(),alamat:String(g(r,'alm')||'').trim(),kec:String(g(r,'kec')||'').trim(),prov:String(g(r,'prov')||'').trim(),pos:String(g(r,'pos')||'').replace(/\D/g,'').slice(0,5)||pgPos(g(r,'alm'))});
  }
  return{kind:'Pengiriman',objs:objs,skipped:skipped,skips:skl};
}
function parsePencairanJ(rows){
  var hd=findHeader(rows,['cnote no','cod amt','net awb amt','codfee inclvat']);if(!hd)return null;
  var H=hd.h;function ix(n){return H.indexOf(n)}
  var C={ag:ix('aggregation date'),cust:ix('customer name'),resi:ix('cnote no'),tk:ix('cnote date'),pod:ix('pod date sys'),cod:ix('cod amt'),fee:ix('codfee inclvat'),net:ix('net awb amt'),paid:ix('paid date')};
  function g(r,k){return C[k]<0?'':r[C[k]]}
  var objs=[],skipped=0;
  for(var i=hd.i+1;i<rows.length;i++){
    var r=rows[i]||[];if(!r.some(function(x){return x!==''&&x!=null}))continue;
    var resi=jneResi(g(r,'resi')),tc=jdate(g(r,'paid'))||jdate(g(r,'ag'));
    if(!resi||!tc){skipped++;continue}
    var total=num(g(r,'cod')),fee=num(g(r,'fee')),net=num(g(r,'net'));
    /* selisih lain di luar biaya COD (mis. potongan retur) ikut dicatat sebagai pengurang agar bersih = NET AWB AMT */
    var ong=Math.max(0,total-fee-net);
    objs.push({tglCair:tc,resi:resi,toko:String(g(r,'cust')||'').replace(/^\s*\d+\s*-\s*/,'').trim(),tglKirim:jdate(g(r,'tk')),tglSampai:jdate(g(r,'pod')),penerima:'',telp:'',alamat:'',kab:'',kec:'',isi:'',ongkir:ong,fee:fee,total:total,jenis:'COD',cs:''});
  }
  return{kind:'Pencairan',objs:objs,skipped:skipped};
}
/* laporan "Uang COD" dari kurir (kolom No Resi, Nominal COD, COD Fee, Dana COD Bersih, Status Settlement) */
function parsePencairanK(rows){
  var hd=findHeader(rows,['no resi','nominal cod','dana cod bersih']);if(!hd)return null;
  var H=hd.h;function ix(n){return H.indexOf(n)}
  var C={resi:ix('no resi'),tk:ix('awb date'),pod:ix('tanggal penyampaian'),cust:ix('nama pengirim'),pen:ix('nama penerima'),cod:ix('nominal cod'),fee:ix('cod fee (inc.ppn)')>=0?ix('cod fee (inc.ppn)'):ix('cod fee'),net:ix('dana cod bersih'),pay:ix('tanggal pembayaran'),set:ix('tanggal settlement'),ag:ix('tanggal agregasi'),stset:ix('status settlement')};
  function g(r,k){return C[k]<0?'':r[C[k]]}
  var objs=[],skipped=0;
  for(var i=hd.i+1;i<rows.length;i++){
    var r=rows[i]||[];if(!r.some(function(x){return x!==''&&x!=null}))continue;
    var resi=jneResi(g(r,'resi')),tc=jdate(g(r,'pay'))||jdate(g(r,'set'))||jdate(g(r,'ag'));
    if(!resi||!tc){skipped++;continue}
    var total=num(g(r,'cod')),fee=num(g(r,'fee')),net=num(g(r,'net')),ong=Math.max(0,total-fee-net);
    objs.push({tglCair:tc,resi:resi,toko:String(g(r,'cust')||'').trim(),tglKirim:jdate(g(r,'tk')),tglSampai:jdate(g(r,'pod')),penerima:String(g(r,'pen')||'').trim(),telp:'',alamat:'',kab:'',kec:'',isi:'',ongkir:ong,fee:fee,total:total,jenis:'COD',cs:''});
  }
  return{kind:'Pencairan',objs:objs,skipped:skipped};
}
function detectKind(rows){
  if(findHeader(rows,['no resi','nominal cod','dana cod bersih']))return'PencairanK';
  if(findHeader(rows,['nama penerima','resi','harga cod','ongkos kirim','status transaksi']))return'PengirimanJ';
  if(findHeader(rows,['cnote no','cod amt','net awb amt','codfee inclvat']))return'PencairanJ';
  if(findHeader(rows,['awb','status','pencairan cod','tgl. dikirim']))return'PengirimanE';
  if(findHeader(rows,['resi','status','tgl kirim','tagihan','nilai barang']))return'PengirimanG';
  if(findHeader(rows,['resi','tgl cair']))return'Pencairan';
  if(findHeader(rows,['tanggal','keterangan','kategori','nominal']))return'SaldoKurir';
  return null;
}
function parsePencairan(rows){
  var hd=findHeader(rows,['resi','tgl cair']);if(!hd)return null;
  var H=hd.h;function ix(n){return H.indexOf(n)}
  var C={toko:ix('online shop'),resi:ix('resi'),tglKirim:ix('tgl kirim'),tglSampai:ix('tgl sampai'),tglCair:ix('tgl cair'),penerima:ix('penerima'),telp:ix('telp penerima'),alamat:ix('alamat'),kab:ix('kabupaten'),kec:ix('kecamatan'),isi:ix('isi'),ongkir:ix('ongkir'),fee:ix('biaya cod'),total:ix('grand total'),jenis:ix('jenis kiriman'),cs:ix('cs')};
  function g(r,k){return C[k]<0?'':r[C[k]]}
  var objs=[],skipped=0;
  for(var i=hd.i+1;i<rows.length;i++){
    var r=rows[i]||[];if(!r.some(function(x){return x!==''&&x!=null}))continue;
    var resi=String(g(r,'resi')||'').trim(),tc=pdate(g(r,'tglCair'));
    if(/^total$/i.test(String(g(r,'toko')||'').trim()))continue;
    if(!resi||!tc){skipped++;continue}
    objs.push({tglCair:tc,resi:resi,toko:String(g(r,'toko')||'').trim(),tglKirim:pdate(g(r,'tglKirim')),tglSampai:pdate(g(r,'tglSampai')),penerima:String(g(r,'penerima')||'').trim(),telp:cleanPhone(g(r,'telp')),alamat:String(g(r,'alamat')||'').trim(),kab:String(g(r,'kab')||'').trim(),kec:String(g(r,'kec')||'').trim(),isi:String(g(r,'isi')||'').trim(),ongkir:num(g(r,'ongkir')),fee:num(g(r,'fee')),total:num(g(r,'total')),jenis:String(g(r,'jenis')||'').trim(),cs:String(g(r,'cs')||'').trim()});
  }
  return{kind:'Pencairan',objs:objs,skipped:skipped};
}
function parseSaldo(rows){
  var hd=findHeader(rows,['tanggal','keterangan','kategori','nominal']);if(!hd)return null;
  var H=hd.h,ci={tgl:H.indexOf('tanggal'),ket:H.indexOf('keterangan'),kat:H.indexOf('kategori'),nom:H.indexOf('nominal'),st:H.indexOf('status mutasi')>=0?H.indexOf('status mutasi'):H.indexOf('status')};
  var objs=[],skipped=0;
  for(var i=hd.i+1;i<rows.length;i++){
    var r=rows[i]||[];if(!r.some(function(x){return x!==''&&x!=null}))continue;
    var d=pdate(typeof r[ci.tgl]==='string'?r[ci.tgl].trim().split(/\s+/)[0]:r[ci.tgl]),ket=String(r[ci.ket]==null?'':r[ci.ket]).trim();
    if(!d||!ket||r[ci.nom]===''||r[ci.nom]==null){if(String(r[ci.tgl]||'').trim()&&!/^\*/.test(String(r[ci.ket]||'').trim()))skipped++;continue}
    var m=ket.match(/\b([A-Z]{2,4}-\d{4,})\b/);
    objs.push({tgl:d,ket:ket,ref:m?m[1]:'',kat:String(r[ci.kat]||'').trim(),nom:num(r[ci.nom]),st:ci.st>=0?String(r[ci.st]||'').trim():''});
  }
  return{kind:'SaldoKurir',objs:objs,skipped:skipped};
}
function pcDedupe(kind,existing,incoming){
  var key=kind==='Pencairan'?function(o){return String(o.resi).toLowerCase()}:function(o){return iso(o.tgl)+'|'+o.ket+'|'+o.nom};
  var have={};existing.forEach(function(o){var k=key(o);have[k]=(have[k]||0)+1});
  var fresh=[],dupe=0,seen={},dl=[];
  incoming.forEach(function(o){
    var k=key(o);
    if(kind==='Pencairan'){if(have[k]||seen[k]){dupe++;dl.push({id:o.resi,alasan:have[k]?'Resi ini sudah tercatat cair sebelumnya':'Resi ganda di dalam file yang sama',isi:''});return}seen[k]=1;fresh.push(o)}
    else{if(have[k]>0){have[k]--;dupe++;dl.push({id:iso(o.tgl),alasan:'Mutasi yang sama (tanggal, keterangan, nominal) sudah tersimpan',isi:String(o.ket||'').slice(0,40)});return}fresh.push(o)}
  });
  return{fresh:fresh,dupe:dupe,dupeList:dl};
}
function pcStats(rows){
  var T={n:0,total:0,ongkir:0,fee:0,bersih:0,hKC:0,nKC:0,hSC:0,nSC:0,hKS:0,nKS:0},cs={},kab={},isi={},day={},km=kabMap(rows);
  rows.forEach(function(x){
    T.n++;T.total+=x.total;T.ongkir+=x.ongkir;T.fee+=x.fee;var b=pcBersih(x);T.bersih+=b;
    if(x.tglKirim&&x.tglCair){T.hKC+=diffDays(x.tglCair,x.tglKirim);T.nKC++}
    if(x.tglSampai&&x.tglCair){T.hSC+=diffDays(x.tglCair,x.tglSampai);T.nSC++}
    if(x.tglKirim&&x.tglSampai){T.hKS+=diffDays(x.tglSampai,x.tglKirim);T.nKS++}
    var c=x.cs||'(tanpa CS)',e=cs[c]||(cs[c]={l:c,n:0,total:0,bersih:0});e.n++;e.total+=x.total;e.bersih+=b;
    var kk=normKab(x.kab)||'-',kl=km[kk]||'(tanpa kabupaten)',ke=kab[kl]||(kab[kl]={l:kl,n:0,total:0,bersih:0});ke.n++;ke.total+=x.total;ke.bersih+=b;
    var ik=norm(x.isi)||'-',ie=isi[ik]||(isi[ik]={l:x.isi||'(tanpa isi)',n:0,total:0,bersih:0});ie.n++;ie.total+=x.total;ie.bersih+=b;
    var dk=iso(x.tglCair),de=day[dk]||(day[dk]={d:x.tglCair,k:dk,n:0,total:0,ongkir:0,fee:0,bersih:0});de.n++;de.total+=x.total;de.ongkir+=x.ongkir;de.fee+=x.fee;de.bersih+=b;
  });
  function arr(o,k){return Object.keys(o).map(function(z){return o[z]}).sort(function(a,b){return b[k||'n']-a[k||'n']||b.bersih-a.bersih})}
  return{t:T,cs:arr(cs),kab:arr(kab),isi:arr(isi),day:Object.keys(day).sort().map(function(k){return day[k]}),avgKC:T.nKC?T.hKC/T.nKC:null,avgSC:T.nSC?T.hSC/T.nSC:null,avgKS:T.nKS?T.hKS/T.nKS:null};
}
function skIn(D,from,to){return(D.saldok||[]).filter(function(x){return x.tgl&&(!from||x.tgl>=from)&&(!to||x.tgl<to)})}
var SK_ST=['Release','Pending','Return','Cancel'];
function skStats(rows){
  var kat={},T={release:0,pending:0,pencairan:0,pencairanPending:0,cashback:0,retur:0,penyesuaian:0,penarikan:0,n:0,nPencairan:0};
  rows.forEach(function(x){
    T.n++;var k=x.kat||'(tanpa kategori)',e=kat[k]||(kat[k]={l:k,n:0,st:{},total:0});e.n++;e.st[x.st||'-']=(e.st[x.st||'-']||0)+x.nom;e.total+=x.nom;
    if(x.st==='Release')T.release+=x.nom;if(x.st==='Pending')T.pending+=x.nom;
    if(x.kat==='Pencairan COD'){if(x.st==='Release')T.pencairan+=x.nom;if(x.st==='Pending')T.pencairanPending+=x.nom;if(x.st==='Release'||x.st==='Pending')T.nPencairan++}
    if(x.st==='Release'){if(x.kat==='Cashback Shipping')T.cashback+=x.nom;else if(x.kat==='Ongkir Paket Retur COD')T.retur+=x.nom;else if(x.kat==='Penyesuaian Ongkir')T.penyesuaian+=x.nom;else if(x.kat==='Penarikan Saldo')T.penarikan+=x.nom}
  });
  return{kat:Object.keys(kat).map(function(k){return kat[k]}).sort(function(a,b){return b.n-a.n}),t:T};
}
function pcRecon(D,from,to){
  var days={};
  pcIn(D,from,to).forEach(function(x){var k=iso(x.tglCair),e=days[k]||(days[k]={d:x.tglCair,pn:0,pb:0,sn:0,sv:0});e.pn++;e.pb+=pcBersih(x)});
  skIn(D,from,to).forEach(function(x){if(x.kat!=='Pencairan COD'||(x.st!=='Release'&&x.st!=='Pending'))return;var k=iso(x.tgl),e=days[k]||(days[k]={d:x.tgl,pn:0,pb:0,sn:0,sv:0});e.sn++;e.sv+=x.nom});
  return Object.keys(days).sort().map(function(k){return days[k]});
}
function skPenarikan(D){
  return(D.saldok||[]).filter(function(x){return x.kat==='Penarikan Saldo'&&x.nom<0}).map(function(x){
    var amt=-x.nom,hit=(D.kas||[]).filter(function(k){return k.jenis==='Masuk'&&Math.abs(k.jumlah-amt)<1&&Math.abs(diffDays(k.tgl,x.tgl))<=5})[0]||null;
    return{x:x,kas:hit};
  }).sort(function(a,b){return b.x.tgl-a.x.tgl});
}
function genPencairan(d,today,seed){
  var rnd=mulberry32((seed||31337)+57),t0=startOfDay(today),pj={};
  d.penjualan.forEach(function(x){if(!pj[x.faktur])pj[x.faktur]=x});
  d.pencairan=[];d.saldok=[];
  d.paket.filter(function(p){return p.status==='Diterima'&&p.tglTerima}).forEach(function(p,i){
    var s=pj[p.faktur],tot=s?Math.round(s.total/1000)*1000:150000,tc=addDays(p.tglTerima,1+(i%3));
    if(tc>t0)return;
    var fee=Math.round(tot*0.03);
    d.pencairan.push({tglCair:tc,resi:p.resi,toko:'Toko Online',tglKirim:p.tgl,tglSampai:p.tglTerima,penerima:p.pelanggan,telp:'628'+pad(Math.floor(rnd()*1e9),9),alamat:'Contoh alamat '+p.tujuan,kab:p.tujuan,kec:'',isi:s?s.produk:'',ongkir:p.ongkir,fee:fee,total:tot,jenis:'COD',cs:CS_DEMO[i%CS_DEMO.length]});
    d.saldok.push({tgl:tc,ket:'Pencairan COD OID-'+pad(Math.floor(rnd()*1e12),12),ref:'',kat:'Pencairan COD',nom:tot-p.ongkir-fee,st:diffDays(t0,tc)>=1?'Release':'Pending'});
  });
  d.saldok.forEach(function(x){var m=x.ket.match(/OID-\d+/);x.ref=m?m[0]:''});
}
function rCair(D,o){
  var rep=R('pencairan','Pencairan Paket COD',perLabel(o));rep.divisi='Monitoring Paket';
  var rows=pcIn(D,o.from,o.to),S2=pcStats(rows);
  var dr=S2.day.map(function(e){return{c:[fd(e.d),String(e.n),fmtN(e.total),fmtN(e.ongkir),fmtN(e.fee),fmtN(e.bersih)]}});
  dr.push({c:['Total',String(S2.t.n),fmtN(S2.t.total),fmtN(S2.t.ongkir),fmtN(S2.t.fee),fmtN(S2.t.bersih)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Per tanggal cair',['Tanggal cair','Paket','Grand total (Rp)','Ongkir (Rp)','Biaya COD (Rp)','Bersih (Rp)'],['l','r','r','r','r','r'],[1.8,1,2.2,2,2,2.2],dr));
  if(S2.cs.length)rep.sections.push(SEC('Per CS',['CS','Paket','Grand total (Rp)','Bersih (Rp)'],['l','r','r','r'],[3,1,2.4,2.4],S2.cs.map(function(e){return{c:[e.l,String(e.n),fmtN(e.total),fmtN(e.bersih)]}})));
  rep.notes.push('Bersih = grand total dikurangi ongkir dan biaya COD. Data berasal dari sheet Pencairan yang diimpor dari file paket cair.');
  return rep;
}
/* ---------- rekap pengiriman (penjualan) ---------- */
var BLN_ID={januari:0,februari:1,maret:2,april:3,mei:4,juni:5,juli:6,agustus:7,september:8,oktober:9,november:10,desember:11};
function pdateId(v){
  var d=dtFlex(v);if(d)return d;
  if(v instanceof Date||typeof v==='number')return pdate(v);
  var s=String(v==null?'':v).trim();if(!s||s==='-')return null;
  var m=s.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if(m&&BLN_ID[m[2].toLowerCase()]!=null)return new Date(+m[3],BLN_ID[m[2].toLowerCase()],+m[1]);
  return pdate(s.split(/\s+/)[0]);
}
function pgStPaket(sumber,st){
  var s=norm(st);
  var G={'selesai':'Diterima','proses':'Dikirim','antar':'Transit','pending':'Dikemas','gagal antar':'Bermasalah','retur':'Retur','proses retur':'Retur'};
  var E={'finish':'Diterima','sedang dikirim':'Transit','bermasalah':'Bermasalah','rts finish':'Retur','rts':'Retur'};
  if(/batal|cancel/.test(s))return'Bermasalah';
  return(sumber==='KiriminAja'?E:G)[s]||(s?'Dikemas':'');
}
function parsePengirimanG(rows){
  var hd=findHeader(rows,['resi','status','tgl kirim','tagihan','nilai barang']);if(!hd)return null;
  var H=hd.h;function ix(n){return H.indexOf(n)}
  var C={st:ix('status'),tk:ix('tgl kirim'),ts:ix('tgl status'),resi:ix('resi'),pen:ix('penerima'),telp:ix('telp'),kab:ix('kabupaten'),isi:ix('isi'),qty:ix('qty'),nilai:ix('nilai barang'),tag:ix('tagihan'),cs:ix('cs'),jenis:ix('jenis'),kota:ix('kota pengirim'),alm:ix('alamat'),kec:ix('kecamatan'),pos:ix('kodepos')};
  function g(r,k){return C[k]<0?'':r[C[k]]}
  var objs=[],skipped=0,skl=[];
  for(var i=hd.i+1;i<rows.length;i++){
    var r=rows[i]||[];if(!r.some(function(x){return x!==''&&x!=null}))continue;
    var resi=String(g(r,'resi')||'').trim(),tk=pdateId(g(r,'tk'));
    if(!resi||!tk){if(String(r[0]||'').toUpperCase().indexOf('TOTAL')<0&&String(r[0]||'').indexOf('NB')<0&&!skFooter(r,resi||r[0])){skipped++;skPush(skl,i+1,resi,!resi?'Kolom RESI kosong':'Tgl. Kirim kosong atau formatnya tidak dikenali ("'+String(g(r,'tk')).slice(0,30)+'")',r)}continue}
    var jenis=/non/i.test(String(g(r,'jenis')))?'NON COD':'COD',nilai=num(g(r,'nilai')),st=String(g(r,'st')||'').trim();
    objs.push({sumber:'Data Pengiriman',id:resi,resi:resi,tglKirim:tk,tglStatus:pdateId(g(r,'ts')),status:st,stPaket:pgStPaket('Data Pengiriman',st),penerima:String(g(r,'pen')||'').trim(),telp:cleanPhone(g(r,'telp')),kab:String(g(r,'kab')||'').trim(),isi:String(g(r,'isi')||'').trim(),qty:num(g(r,'qty')),nilai:nilai,cod:jenis==='COD'?nilai:0,tagihan:num(g(r,'tag')),fee:0,pencairan:0,jenis:jenis,cs:String(g(r,'cs')||'').trim(),eks:'',kota:String(g(r,'kota')||'').trim(),alamat:String(g(r,'alm')||'').trim(),kec:String(g(r,'kec')||'').trim(),prov:'',pos:String(g(r,'pos')||'').replace(/\D/g,'').slice(0,5)});
  }
  return{kind:'Pengiriman',objs:objs,skipped:skipped,skips:skl};
}
function parsePengirimanE(rows){
  var hd=findHeader(rows,['awb','status','pencairan cod','tgl. dikirim']);if(!hd)return null;
  var H=hd.h;function ix(n){return H.indexOf(n)}
  var C={id:ix('id'),pen:ix('penerima'),telp:ix('no. hp'),kab:ix('kabupaten penerima'),isi:ix('isi paket'),nilai:ix('nilai barang'),qty:ix('qty'),eks:ix('expedisi'),awb:ix('awb'),type:ix('type'),cod:ix('cod'),fee:ix('biaya cod'),pc:ix('pencairan cod'),ong:ix('ongkir'),tot:ix('total ongkir'),st:ix('status'),by:ix('dibuat oleh'),buat:ix('tgl. dibuat'),kirim:ix('tgl. dikirim'),sel:ix('tgl. diterima/selesai'),rts:ix('tgl. retur selesai'),kota:ix('kabupaten pengirim'),alm:ix('alamat penerima'),kec:ix('kecamatan penerima'),prov:ix('provinsi penerima')};
  function g(r,k){return C[k]<0?'':r[C[k]]}
  var objs=[],skipped=0,skl=[];
  for(var i=hd.i+1;i<rows.length;i++){
    var r=rows[i]||[];if(!r.some(function(x){return x!==''&&x!=null}))continue;
    var id=String(g(r,'id')||'').trim(),tk=pdateId(g(r,'kirim'))||pdateId(g(r,'buat'));
    if(!id||!tk){if(skFooter(r,id||r[0]))continue;skipped++;skPush(skl,i+1,id,!id?'Kolom ID kosong':'Tgl. Dikirim dan Tgl. Dibuat kosong atau formatnya tidak dikenali ("'+String(g(r,'kirim')).slice(0,25)+'" / "'+String(g(r,'buat')).slice(0,25)+'")',r);continue}
    var st=String(g(r,'st')||'').trim(),jenis=/^non/i.test(String(g(r,'type')))?'NON COD':'COD',fee=num(g(r,'fee')),tot=num(g(r,'tot'))||num(g(r,'ong'));
    objs.push({sumber:'KiriminAja',id:id,resi:String(g(r,'awb')||'').trim(),tglKirim:tk,tglStatus:pdateId(g(r,'sel'))||pdateId(g(r,'rts')),status:st,stPaket:pgStPaket('KiriminAja',st),penerima:String(g(r,'pen')||'').trim(),telp:cleanPhone(g(r,'telp')),kab:String(g(r,'kab')||'').trim(),isi:String(g(r,'isi')||'').trim(),qty:num(g(r,'qty')),nilai:num(g(r,'nilai')),cod:jenis==='COD'?num(g(r,'cod')):0,tagihan:tot+fee,fee:fee,pencairan:num(g(r,'pc')),jenis:jenis,cs:String(g(r,'by')||'').trim(),eks:String(g(r,'eks')||'').trim(),kota:String(g(r,'kota')||'').trim(),alamat:String(g(r,'alm')||'').trim(),kec:String(g(r,'kec')||'').trim(),prov:String(g(r,'prov')||'').trim(),pos:pgPos(g(r,'alm'))});
  }
  return{kind:'Pengiriman',objs:objs,skipped:skipped,skips:skl};
}
function pgKey(o){return o.sumber+'|'+String(o.id).toLowerCase()}
function pgUpsert(existing,incoming){
  var have={};existing.forEach(function(o){have[pgKey(o)]=o});
  var fresh=[],upd=[],same=0,seen={},sl=[];
  incoming.forEach(function(o){
    var k=pgKey(o);if(seen[k]){same++;sl.push({id:o.id,alasan:'ID ganda di dalam file yang sama; hanya baris pertama dipakai',isi:o.status});return}seen[k]=1;
    var e=have[k];
    if(!e){fresh.push(o);return}
    var ch=[];
    if(e.status!==o.status)ch.push(['status',o.status]);
    if(e.stPaket!==o.stPaket)ch.push(['stPaket',o.stPaket]);
    if(String(+(e.tglStatus||0))!==String(+(o.tglStatus||0))&&o.tglStatus)ch.push(['tglStatus',o.tglStatus]);
    if(o.pencairan&&e.pencairan!==o.pencairan)ch.push(['pencairan',o.pencairan]);
    ['alamat','kec','prov','pos'].forEach(function(f){if(o[f]&&!e[f]&&(S.demo||(S.idx&&S.idx.Pengiriman&&S.idx.Pengiriman[f]!==undefined)))ch.push([f,o[f]])});
    if(ch.length)upd.push({obj:e,ch:ch});else{same++;sl.push({id:o.id,alasan:'Sudah tersimpan dan datanya sama persis (status "'+e.status+'"), tidak ada yang perlu diperbarui',isi:o.penerima||''})}
  });
  return{fresh:fresh,upd:upd,same:same,sameList:sl};
}
function pgMaps(D){
  var pcm={},skm={};
  (D.pencairan||[]).forEach(function(x){pcm[String(x.resi).toLowerCase()]=x});
  (D.saldok||[]).forEach(function(x){if(x.kat==='Pencairan COD'&&x.ref){var o=skm[x.ref];if(!o||(o.st!=='Release'&&x.st==='Release'))skm[x.ref]=x}});
  return{pcm:pcm,skm:skm};
}
function pgCair(x,M){
  if(x.jenis!=='COD')return{k:'na',t:'Non-COD'};
  var c=x.resi&&M.pcm[String(x.resi).toLowerCase()];
  if(c)return{k:'cair',t:'Cair '+fd(c.tglCair),nom:pcBersih(c),tgl:c.tglCair};
  var s=x.sumber==='KiriminAja'?M.skm[x.id]:null;
  if(s){
    if(s.st==='Release')return{k:'cair',t:'Cair '+fd(s.tgl),nom:s.nom,tgl:s.tgl};
    if(s.st==='Pending')return{k:'tunggu',t:'Menunggu cair',nom:s.nom,tgl:s.tgl};
    return{k:'gagal',t:s.st,nom:s.nom,tgl:s.tgl};
  }
  if(x.stPaket==='Diterima')return{k:'belum',t:'Belum cair'};
  if(x.stPaket==='Retur')return{k:'retur',t:'Retur'};
  if(x.stPaket==='Bermasalah')return{k:'masalah',t:'Bermasalah'};
  return{k:'jalan',t:'Dalam proses'};
}
function pgIn(D,from,to){return(D.pengiriman||[]).filter(function(x){return x.tglKirim&&(!from||x.tglKirim>=from)&&(!to||x.tglKirim<to)})}
function pgStats(rows,M){
  var T={n:0,nilai:0,selesai:0,codSelesai:0,codSelesaiNom:0,cair:0,cairNom:0,tunggu:0,tungguNom:0,belum:0,belumNom:0,retur:0,masalah:0,jalan:0,nonCod:0},st={},cs={},src={};
  rows.forEach(function(x){
    T.n++;T.nilai+=x.nilai;var k=x.stPaket||x.status||'-',e=st[k]||(st[k]={l:k,n:0});e.n++;
    var c=x.cs||'(tanpa CS)',ce=cs[c]||(cs[c]={l:c,n:0,nilai:0});ce.n++;ce.nilai+=x.nilai;
    var s=x.sumber+(x.eks?' · '+x.eks:''),se=src[s]||(src[s]={l:s,n:0});se.n++;
    if(x.stPaket==='Diterima')T.selesai++;
    var cr=pgCair(x,M);
    if(cr.k==='na'){T.nonCod++;return}
    if(x.stPaket==='Diterima'){T.codSelesai++;T.codSelesaiNom+=x.cod}
    if(cr.k==='cair'){T.cair++;T.cairNom+=cr.nom||0}
    else if(cr.k==='tunggu'){T.tunggu++;T.tungguNom+=cr.nom||0}
    else if(cr.k==='belum'){T.belum++;T.belumNom+=x.cod}
    else if(cr.k==='retur')T.retur++;else if(cr.k==='masalah')T.masalah++;else if(cr.k==='jalan')T.jalan++;
  });
  function arr(o,f){return Object.keys(o).map(function(z){return o[z]}).sort(function(a,b){return b[f||'n']-a[f||'n']})}
  return{t:T,st:arr(st),cs:arr(cs),src:arr(src)};
}
function pgPlan(paket,pengiriman,pencairan,today){
  var pm={};paket.forEach(function(p){if(p.resi)pm[String(p.resi).toLowerCase()]=p});
  var add=[],upd=[],lac=[],seen={},cur={};
  paket.forEach(function(p){if(p.resi)cur[String(p.resi).toLowerCase()]=p.status});
  function lacak(tgl,resi,st,ket){lac.push({tgl:tgl||today,resi:resi,status:st,lokasi:'',ket:ket})}
  pengiriman.forEach(function(x){
    var k=String(x.resi||'').toLowerCase();if(!k||seen[k])return;seen[k]=1;if(!x.stPaket){var x0=x;x={};for(var q0 in x0)x[q0]=x0[q0];x.stPaket='Dikemas'}
    var p=pm[k],tgl=x.tglStatus||x.tglKirim;
    if(!p){
      var np={tgl:x.tglKirim,resi:x.resi,faktur:'',pelanggan:x.penerima,tujuan:x.kab,kurir:x.eks||'KiriminAja',layanan:'Reguler',berat:0,ongkir:x.tagihan,status:x.stPaket,est:x.stPaket==='Diterima'?(x.tglStatus||x.tglKirim):addDays(x.tglKirim,3),tglTerima:x.stPaket==='Diterima'?(x.tglStatus||x.tglKirim):null,penerima:x.stPaket==='Diterima'?x.penerima:'',tanggung:'Pelanggan',ket:'Dari impor pengiriman'};
      add.push(np);pm[k]=np;cur[k]=np.status;
    }else if(cur[k]!==x.stPaket&&cur[k]!=='Diterima'){
      cur[k]=x.stPaket;upd.push({obj:p,field:'status',value:x.stPaket});
      if(x.stPaket==='Diterima'&&!p.tglTerima)upd.push({obj:p,field:'tglTerima',value:x.tglStatus||x.tglKirim});
      lacak(tgl,x.resi,x.stPaket,'Status diperbarui dari impor pengiriman ('+x.sumber+').');
    }
  });
  (pencairan||[]).forEach(function(c){
    var k=String(c.resi).toLowerCase(),p=pm[k];if(!p||cur[k]==='Diterima'||cur[k]==='Retur')return;
    cur[k]='Diterima';
    if(add.indexOf(p)>=0){p.status='Diterima';p.tglTerima=c.tglSampai||c.tglCair;p.est=p.tglTerima;return}
    upd.push({obj:p,field:'status',value:'Diterima'});
    if(!p.tglTerima)upd.push({obj:p,field:'tglTerima',value:c.tglSampai||c.tglCair});
    lacak(c.tglCair,c.resi,'Diterima','Status diperbarui karena paket sudah cair.');
  });
  return{add:add,upd:upd,lac:lac};
}
function genPengiriman(d){
  var pc={};d.pencairan.forEach(function(x){pc[x.resi]=1});
  d.pengiriman=d.paket.map(function(p,i){
    var st={Diterima:'Selesai',Transit:'Antar',Dikirim:'Proses',Dikemas:'Pending',Bermasalah:'Gagal Antar',Retur:'Retur'}[p.status]||'Proses';
    return{sumber:'Data Pengiriman',id:p.resi,resi:p.resi,tglKirim:p.tgl,tglStatus:p.tglTerima||null,status:st,stPaket:p.status,penerima:p.pelanggan,telp:'',kab:p.tujuan,isi:'',qty:1,nilai:0,cod:i%5===0?0:1,tagihan:p.ongkir,fee:0,pencairan:0,jenis:i%5===0?'NON COD':'COD',cs:CS_DEMO[i%CS_DEMO.length],eks:'',kota:'Jakarta'};
  });
  var by={};d.penjualan.forEach(function(x){by[x.faktur]=x});
  d.pengiriman.forEach(function(x,i){var p=d.paket[i],s=by[p.faktur];if(s){x.nilai=Math.round(s.total/1000)*1000;x.isi=s.produk;if(x.jenis==='COD')x.cod=x.nilai}else x.jenis='NON COD'});
}
/* ---------- rekap pengiriman per pelanggan ---------- */
function kirimPlg(D,from,to,q){
  var M=pgMaps(D),G={},order=[],ql=String(q||'').toLowerCase();
  pgIn(D,from,to).forEach(function(x){
    var nm=String(x.penerima||'').replace(/\s+/g,' ').trim()||'(tanpa nama)',k=nm.toLowerCase();
    if(ql&&k.indexOf(ql)<0&&String(x.kab||'').toLowerCase().indexOf(ql)<0)return;
    var g=G[k];if(!g){g=G[k]={nama:nm,kab:x.kab||'',n:0,qty:0,nilai:0,selesai:0,retur:0,masalah:0,cair:0,cairNom:0,belum:0,belumNom:0,tunggu:0,tungguNom:0,last:null};order.push(k)}
    g.n++;g.qty+=x.qty||0;g.nilai+=x.nilai||0;if(!g.kab&&x.kab)g.kab=x.kab;
    if(!g.last||x.tglKirim>g.last)g.last=x.tglKirim;
    if(x.stPaket==='Diterima')g.selesai++;else if(x.stPaket==='Retur')g.retur++;else if(x.stPaket==='Bermasalah')g.masalah++;
    var c=pgCair(x,M),nom=x.cod||0;
    if(c.k==='cair'){g.cair++;g.cairNom+=c.nom||0}else if(c.k==='belum'){g.belum++;g.belumNom+=nom}else if(c.k==='tunggu'){g.tunggu++;g.tungguNom+=c.nom||nom}
  });
  var list=order.map(function(k){return G[k]}).sort(function(a,b){return b.nilai-a.nilai||b.n-a.n});
  var T={pelanggan:list.length,n:0,qty:0,nilai:0,selesai:0,retur:0,masalah:0,cair:0,cairNom:0,belum:0,belumNom:0,tunggu:0,tungguNom:0};
  list.forEach(function(g){Object.keys(T).forEach(function(f){if(f!=='pelanggan')T[f]+=g[f]})});
  return{list:list,tot:T};
}
function rKirimPlg(D,o){
  var rep=R('kirimplg','Rekap Pengiriman per Pelanggan',perLabel(o));rep.divisi='Monitoring Paket';
  var res=kirimPlg(D,o.from,o.to),T=res.tot;
  var rows=res.list.map(function(g){return{c:[g.nama,g.kab,String(g.n),fmtN(g.nilai),String(g.selesai),String(g.retur+g.masalah),String(g.cair),fmtN(g.cairNom),fmtN(g.belumNom)]}});
  rows.push({c:['Total ('+T.pelanggan+' pelanggan)','',String(T.n),fmtN(T.nilai),String(T.selesai),String(T.retur+T.masalah),String(T.cair),fmtN(T.cairNom),fmtN(T.belumNom)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Pelanggan','Kabupaten','Kirim','Nilai barang (Rp)','Selesai','Retur / masalah','COD cair','Cair bersih (Rp)','Belum cair (Rp)'],['l','l','r','r','r','r','r','r','r'],[2.8,2,.9,2,1.3,1.3,1.1,2,2],rows));
  rep.notes.push('Pelanggan adalah penerima paket pada data Rekap Pengiriman, dikelompokkan menurut nama. Nilai barang adalah nilai isi paket. Cair bersih dan Belum cair berlaku untuk paket COD: cair dicocokkan lewat nomor resi atau OID, dan COD selesai yang belum ditemukan pencairannya dihitung belum cair.');
  return rep;
}
function rPengiriman(D,o){
  var rep=R('pengiriman','Rekap Pengiriman dan Pencairan COD',perLabel(o));rep.divisi='Monitoring Paket';
  var rows=pgIn(D,o.from,o.to),M=pgMaps(D),S2=pgStats(rows,M),T=S2.t;
  rep.sections.push(SEC('Ringkasan',['Keterangan','Jumlah','Nilai (Rp)'],['l','r','r'],[4,1.2,2.6],[
    {c:['Total pengiriman',String(T.n),fmtN(T.nilai)]},{c:['Selesai diterima',String(T.selesai),'']},{c:['COD selesai',String(T.codSelesai),fmtN(T.codSelesaiNom)]},
    {c:['COD sudah cair',String(T.cair),fmtN(T.cairNom)]},{c:['COD menunggu cair',String(T.tunggu),fmtN(T.tungguNom)]},{c:['COD selesai belum cair',String(T.belum),fmtN(T.belumNom)],b:1},{c:['Retur',String(T.retur),'']},{c:['Bermasalah',String(T.masalah),'']}]));
  rep.sections.push(SEC('Per status paket',['Status','Jumlah'],['l','r'],[4,1.5],S2.st.map(function(e){return{c:[e.l,String(e.n)]}})));
  rep.sections.push(SEC('Per CS',['CS','Pengiriman','Nilai barang (Rp)'],['l','r','r'],[3,1.5,2.6],S2.cs.map(function(e){return{c:[e.l,String(e.n),fmtN(e.nilai)]}})));
  var bl=rows.filter(function(x){return pgCair(x,M).k==='belum'}).sort(function(a,b){return(a.tglStatus||a.tglKirim)-(b.tglStatus||b.tglKirim)});
  if(bl.length)rep.sections.push(SEC('COD selesai yang belum cair',['Tgl selesai','No Resi','Penerima','CS','COD (Rp)'],['l','l','l','l','r'],[1.8,3.2,3,1.4,2],bl.map(function(x){return{c:[fd(x.tglStatus||x.tglKirim),x.resi,x.penerima,x.cs,fmtN(x.cod)]}})));
  rep.notes.push('Status cair dicocokkan lewat nomor resi dengan sheet Pencairan, dan untuk data KiriminAja lewat nomor OID dengan sheet SaldoKurir. COD selesai yang tidak ditemukan di keduanya dihitung belum cair.');
  return rep;
}
/* ---------- pembaca xlsx dan csv (tanpa library) ---------- */
function xmlUnesc(s){return String(s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,function(m,n){return String.fromCharCode(+n)}).replace(/&#x([0-9a-fA-F]+);/g,function(m,n){return String.fromCharCode(parseInt(n,16))}).replace(/&amp;/g,'&')}
async function inflateRaw(u8){
  var ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();
  w.write(u8);w.close();
  return new Uint8Array(await new Response(ds.readable).arrayBuffer());
}
async function unzip(buf){
  var u8=new Uint8Array(buf),dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),n=u8.length,e=-1;
  for(var i=n-22;i>=Math.max(0,n-70000);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}
  if(e<0)throw new Error('Ini bukan file .xlsx yang valid.');
  var cnt=dv.getUint16(e+10,true),off=dv.getUint32(e+16,true),files={},td=new TextDecoder('utf-8');
  for(var k=0;k<cnt;k++){
    if(dv.getUint32(off,true)!==0x02014b50)break;
    var meth=dv.getUint16(off+10,true),csz=dv.getUint32(off+20,true),nl=dv.getUint16(off+28,true),el=dv.getUint16(off+30,true),cl=dv.getUint16(off+32,true),lo=dv.getUint32(off+42,true);
    files[td.decode(u8.subarray(off+46,off+46+nl))]={meth:meth,csz:csz,lo:lo};
    off+=46+nl+el+cl;
  }
  return{files:files,read:async function(name){
    var f=files[name];if(!f)return null;
    var ln=dv.getUint16(f.lo+26,true),le=dv.getUint16(f.lo+28,true),st=f.lo+30+ln+le,d=u8.subarray(st,st+f.csz);
    if(f.meth===0)return td.decode(d);
    if(f.meth===8)return td.decode(await inflateRaw(d));
    throw new Error('Metode kompresi file tidak didukung.');
  }};
}
function colIdx(ref){var m=String(ref).match(/^([A-Z]+)/);if(!m)return 0;var s=m[1],n=0;for(var i=0;i<s.length;i++)n=n*26+s.charCodeAt(i)-64;return n-1}
async function readXlsx(buf){
  var z=await unzip(buf),shared=[],ss=await z.read('xl/sharedStrings.xml');
  if(ss){(ss.match(/<si\b[\s\S]*?<\/si>/g)||[]).forEach(function(si){var t='';(si.match(/<t\b[^>]*>[\s\S]*?<\/t>/g)||[]).forEach(function(x){t+=xmlUnesc(x.replace(/^<t\b[^>]*>/,'').replace(/<\/t>$/,''))});shared.push(t)})}
  var path='xl/worksheets/sheet1.xml',wb=await z.read('xl/workbook.xml'),rel=await z.read('xl/_rels/workbook.xml.rels');
  if(wb&&rel){
    var m=wb.match(/<sheet\b[^>]*?r:id="([^"]+)"/);
    if(m){var rm=rel.match(new RegExp('<Relationship\\b[^>]*?Id="'+m[1]+'"[^>]*>'));var tg=rm&&rm[0].match(/Target="([^"]+)"/);if(tg)path=tg[1].charAt(0)==='/'?tg[1].slice(1):'xl/'+tg[1].replace(/^\.\//,'')}
  }
  var xml=await z.read(path);if(!xml)throw new Error('Lembar kerja pertama tidak ditemukan.');
  return parseSheetXml(xml,shared);
}
function parseSheetXml(xml,shared){
  var rows=[];
  (xml.match(/<row\b[\s\S]*?<\/row>/g)||[]).forEach(function(rw){
    var rn=+(rw.match(/<row\b[^>]*?\br="(\d+)"/)||[0,rows.length+1])[1],row=[];
    var re=/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,c;
    while((c=re.exec(rw))){
      var at=c[1],body=c[2]||'',ref=(at.match(/\br="([A-Z]+\d+)"/)||[])[1],t=(at.match(/\bt="(\w+)"/)||[])[1],v=null;
      if(!ref)continue;
      if(t==='inlineStr'){v='';(body.match(/<t\b[^>]*>[\s\S]*?<\/t>/g)||[]).forEach(function(x){v+=xmlUnesc(x.replace(/^<t\b[^>]*>/,'').replace(/<\/t>$/,''))})}
      else{var vm=body.match(/<v>([\s\S]*?)<\/v>/);if(vm){var raw=vm[1];v=t==='s'?(shared[+raw]==null?'':shared[+raw]):t==='str'||t==='e'?xmlUnesc(raw):t==='b'?raw==='1':Number(raw)}}
      if(v!=null)row[colIdx(ref)]=v;
    }
    for(var i=0;i<row.length;i++)if(row[i]===undefined)row[i]='';
    while(rows.length<rn-1)rows.push([]);
    rows[rn-1]=row;
  });
  return rows;
}
async function readXlsxAll(buf){
  var z=await unzip(buf),shared=[],ss=await z.read('xl/sharedStrings.xml');
  if(ss){(ss.match(/<si\b[\s\S]*?<\/si>/g)||[]).forEach(function(si){var t='';(si.match(/<t\b[^>]*>[\s\S]*?<\/t>/g)||[]).forEach(function(x){t+=xmlUnesc(x.replace(/^<t\b[^>]*>/,'').replace(/<\/t>$/,''))});shared.push(t)})}
  var wb=await z.read('xl/workbook.xml'),rel=await z.read('xl/_rels/workbook.xml.rels'),out={};
  if(!wb||!rel)throw new Error('Berkas Excel tidak dikenali.');
  var ms=wb.match(/<sheet\b[^>]*>/g)||[];
  for(var i=0;i<ms.length;i++){
    var nm=(ms[i].match(/\bname="([^"]*)"/)||[])[1],rid=(ms[i].match(/r:id="([^"]+)"/)||[])[1];
    if(nm==null||!rid)continue;
    var rm=rel.match(new RegExp('<Relationship\\b[^>]*?Id="'+rid+'"[^>]*>')),tg=rm&&rm[0].match(/Target="([^"]+)"/);
    if(!tg)continue;
    var path=tg[1].charAt(0)==='/'?tg[1].slice(1):'xl/'+tg[1].replace(/^\.\//,''),xml=await z.read(path);
    if(xml)out[xmlUnesc(nm)]=parseSheetXml(xml,shared);
  }
  return out;
}
function parseCsv(text){
  var rows=[],row=[],cur='',q=false,i=0,sep=(text.split('\n')[0].match(/;/g)||[]).length>(text.split('\n')[0].match(/,/g)||[]).length?';':',';
  text=String(text).replace(/^﻿/,'');
  for(;i<text.length;i++){
    var ch=text.charAt(i);
    if(q){if(ch==='"'){if(text.charAt(i+1)==='"'){cur+='"';i++}else q=false}else cur+=ch}
    else if(ch==='"')q=true;
    else if(ch===sep){row.push(cur);cur=''}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text.charAt(i+1)==='\n')i++;row.push(cur);rows.push(row);row=[];cur=''}
    else cur+=ch;
  }
  if(cur!==''||row.length){row.push(cur);rows.push(row)}
  return rows;
}
/* ---------- posting penjualan dan pencairan ke jurnal ---------- */
function editDist(a,b){var m=a.length,n=b.length,d=[],i,j;for(i=0;i<=m;i++){d[i]=[i]}for(j=1;j<=n;j++)d[0][j]=j;for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));return d[m][n]}
function firstWord(isi){return(String(isi||'').replace(/^[\d\s]+/,'').trim().split(/\s+/)[0]||'').toUpperCase()}
function wordFix(words){
  var cnt={};words.forEach(function(w){if(w)cnt[w]=(cnt[w]||0)+1});
  var ks=Object.keys(cnt).sort(function(x,y){return cnt[y]-cnt[x]}),map={};
  ks.forEach(function(w,i){map[w]=w;if(w.length<5)return;for(var j=0;j<i;j++){var c=ks[j];if(map[c]===c&&cnt[c]>=3*cnt[w]&&Math.abs(c.length-w.length)<=2&&editDist(c,w)<=2){map[w]=c;return}}});
  return map;
}
function brandKat(isi,stok,fix){
  var n=norm(isi),hit=(stok||[]).filter(function(s){return norm(s.nama)===n})[0];
  if(hit&&hit.kategori)return hit.kategori;
  var w=firstWord(isi);
  return w?((fix&&fix[w])||w):'Paket';
}
function pgRec(x){
  var kaj=x.sumber==='KiriminAja',cod=x.jenis==='COD';
  return{jne:x.sumber==='JNE',src:kaj?'KAJ':'CS',resi:x.resi,oid:kaj?String(x.id):'',status:x.stPaket||'Dikemas',tglKirim:x.tglKirim,tglSelesai:x.stPaket==='Diterima'?(x.tglStatus||x.tglKirim):null,penerima:custUp(x.penerima),kab:x.kab,isi:x.isi,qty:Math.max(1,Math.round(x.qty||1)),gt:cod?(x.cod>0?x.cod:x.nilai):x.nilai,cod:cod,ongkir:kaj?Math.max(0,(x.tagihan||0)-(x.fee||0)):null,pot:kaj?null:(x.tagihan||0),cs:x.cs,telp:x.telp,alamat:x.alamat,kec:x.kec,prov:x.prov,pos:x.pos,jenis:x.jenis,kurir:x.eks||'KiriminAja',ket:'Rekap pengiriman '+x.sumber};
}
/* Membuat rencana tulis penjualan, piutang, kas, dan jurnal (tidak mengubah D).
   pgObjs: baris Pengiriman (lama dan baru). opt: {post, akunNon, newPaket, nameOf, year} */
function planPosting(D,pgObjs,opt){
  opt=opt||{};var post=opt.post!==false,akunNon=opt.akunNon||'1200',newPk=opt.newPaket||[];
  var recs=(pgObjs||[]).filter(function(x){return x.resi}).map(pgRec);
  var revBy={},mutBy={};(D.jurnal||[]).forEach(function(l){var m=String(l.ket||'').match(/^Penjualan (\S+)/);if(m)revBy[m[1]]=1});(D.mutasi||[]).forEach(function(m){if(m.jenis==='Pengeluaran'&&m.no)mutBy[m.no]=1});
  var pkBy={},pjBy={},piBy={},cairBy={},sdBy={},seen={},all=[];
  (D.paket||[]).concat(newPk).forEach(function(x){pkBy[String(x.resi).toLowerCase()]=x});
  (D.penjualan||[]).forEach(function(x){pjBy[x.faktur]=x});
  (D.piutang||[]).forEach(function(x){piBy[x.faktur]=x});
  (D.pencairan||[]).forEach(function(x){cairBy[String(x.resi).toLowerCase()]=x});
  (D.saldok||[]).forEach(function(x){if(x.kat==='Pencairan COD'&&x.st==='Release'&&x.ref)sdBy[x.ref]=x});
  recs.forEach(function(r){var k=r.resi.toLowerCase();if(seen[k])return;seen[k]=1;all.push(r)});
  var wfix=wordFix((D.penjualan||[]).map(function(x){return String(x.kategori||'').toUpperCase()}).concat(all.map(function(r){return firstWord(r.isi)})));
  (D.pencairan||[]).forEach(function(x){var k=String(x.resi).toLowerCase();if(seen[k])return;seen[k]=1;
    all.push({src:'CAIR',resi:x.resi,oid:'',status:'Diterima',tglKirim:x.tglKirim||x.tglCair,tglSelesai:x.tglSampai||x.tglCair,penerima:x.penerima||'Pelanggan tanpa nama',kab:x.kab,isi:x.isi||'Paket COD',qty:1,gt:x.total,pot:x.ongkir+x.fee,ongkir:x.ongkir,fee:x.fee,bersih:null,cod:true,cs:x.cs,kurir:'KiriminAja',ket:'Dari data paket cair'})});
  function lastNo(list,field,def,w){var max=0,pre=def,wd=w;(list||[]).forEach(function(x){var m=String(x[field]).match(/^(.*?)(\d+)$/);if(m){var n=parseInt(m[2],10);if(n>=max){max=n;pre=m[1];wd=m[2].length}}});return{pre:pre,w:wd,n:max}}
  var fk=lastNo(D.penjualan,'faktur','INV-'+(opt.year||new Date().getFullYear())+'-',4),jk=lastNo(D.jurnal,'no','JU-',4);
  function nf(){fk.n++;return fk.pre+pad(fk.n,fk.w)}
  function nj(){jk.n++;return jk.pre+pad(jk.n,jk.w)}
  var A={Paket:[],Penjualan:[],Piutang:[],Kas:[],Jurnal:[],Mutasi:[]},U=[],run={},st={stokQty:0,stokFaktur:0,stokTanpa:[],paketBaru:0,paketUbah:0,jual:0,jualNilai:0,cair:0,cairNilai:0,potongan:0,lewat:0,why:{noResi:0,status:{},nilai0:0,off:0,sudah:0}};
  (pgObjs||[]).forEach(function(x){if(!x.resi)st.why.noResi++});
  function jl(tgl,ket,lines){var no=nj();lines.filter(function(l){return l[1]||l[2]}).forEach(function(l){A.Jurnal.push({tgl:tgl,no:no,ket:ket,akun:l[0],debit:l[1],kredit:l[2]})})}
  all.forEach(function(r){
    var k=r.resi.toLowerCase(),pk=pkBy[k],pkNew=null,faktur=pk?pk.faktur:'',tglT=(r.jne&&cairBy[k]&&cairBy[k].tglSampai)||r.tglSelesai||r.tglKirim;
    var onkir=r.ongkir!=null?r.ongkir:(cairBy[k]?cairBy[k].ongkir:(r.cod?0:(r.pot||0)));
    if(!pk){
      if(r.src!=='CAIR')return;
      pkNew={tgl:r.tglKirim,resi:r.resi,faktur:'',pelanggan:r.penerima,tujuan:(kabMap([{kab:r.kab}])[normKab(r.kab)]||r.kab),kurir:r.kurir,layanan:'Reguler',berat:0,ongkir:onkir||0,status:'Diterima',est:tglT,tglTerima:tglT,penerima:r.penerima,tanggung:'Pelanggan',ket:r.ket};
      A.Paket.push(pkNew);st.paketBaru++;pk=pkNew;pkBy[k]=pk;
    }
    if(newPk.indexOf(pk)>=0)pkNew=pk;
    if(!post){st.why.off++;return}
    var _=0;
    var shipped=/^(Dikirim|Transit|Diterima)$/.test(r.status),deliv=r.status==='Diterima',gt=r.gt>0?r.gt:0,qty=Math.max(1,Math.round(r.qty||1));
    var pj=faktur?pjBy[faktur]:null,pi=faktur?piBy[faktur]:null,newPj=null,newPi=null,isNew=false;
    var tglJ=deliv?tglT:(r.tglKirim||tglT);
    if(!faktur||!pj){
      isNew=true;faktur=nf();
      var pr0=prParse(r.isi,D.stok,r.qty),kat=(pr0.items[0]&&pr0.items[0].s.kategori)||brandKat(r.isi,D.stok,wfix);
      newPj={tgl:tglJ,faktur:faktur,pelanggan:r.penerima,kategori:kat,produk:prText(r.isi,D.stok,r.qty),qty:qty,harga:Math.round(gt/qty),total:gt,status:r.cod?'Belum Lunas':'Lunas',kenaPpn:'Tidak'};
      if(r.src!=='CAIR'){var dd=pgDetail({cs:r.cs,telp:r.telp,alamat:r.alamat,kec:r.kec,prov:r.prov,pos:r.pos,kab:r.kab,jenis:r.cod?'COD':'NON COD',eks:r.kurir,resi:r.resi});for(var ff in dd)if(dd[ff])newPj[ff]=dd[ff]}
      A.Penjualan.push(newPj);pj=newPj;
      if(pkNew)pkNew.faktur=faktur;else U.push({sheet:'Paket',obj:pk,field:'faktur',value:faktur});
      st.jual++;st.jualNilai+=gt;
    }
    var ket='Penjualan '+faktur+' - '+r.penerima,hasRev=!!revBy[faktur];
    /* Stok dipotong sekali, begitu paket terkirim (Dikirim, Transit, atau Diterima) */
    if(opt.stok!==false&&shipped&&!mutBy[faktur]&&(isNew||!hasRev)){
      var sm=stokMatch(r.isi,D.stok,r.qty);
      if(!sm.length)st.stokTanpa.push({faktur:faktur,isi:r.isi,resi:r.resi});
      else{
        var cg=0;mutBy[faktur]=1;
        sm.forEach(function(z){
          var cur=run[z.s.kode]!=null?run[z.s.kode]:z.s.stok;run[z.s.kode]=cur-z.q;cg+=Math.round(z.q*(z.s.hpp||0));
          A.Mutasi.push({tgl:r.tglKirim||tglJ,no:faktur,jenis:'Pengeluaran',kode:z.s.kode,gudang:opt.gudang||GUDANG0,qty:-z.q,ket:'Penjualan '+faktur+' - '+r.penerima+' (impor)'});
          U.push({sheet:'Stok',obj:z.s,field:'stok',value:cur-z.q});st.stokQty+=z.q;
        });
        st.stokFaktur++;
        if(cg>0)jl(r.tglKirim||tglJ,'HPP '+faktur+' - '+r.penerima,[['5100',cg,0],['1400',0,cg]]);
      }
    }
    /* Piutang, kas, dan jurnal pendapatan baru dicatat setelah paket Diterima */
    if(!deliv&&isNew)st.belum=(st.belum||0)+1;
    if(deliv&&gt>0&&!hasRev&&(isNew||!pi||!r.cod)){
      revBy[faktur]=1;
      if(r.cod){
        if(!pi){newPi={faktur:faktur,pelanggan:r.penerima,tglFaktur:tglT,jatuhTempo:addDays(tglT,7),jumlah:gt,dibayar:0};A.Piutang.push(newPi);pi=newPi}
        jl(tglT,ket,[['1300',gt,0],['4100',0,gt]]);
      }else{
        A.Kas.push({tgl:tglT,ket:'Penerimaan '+faktur+' - '+r.penerima,jenis:'Masuk',akun:opt.nameOf?opt.nameOf(akunNon):akunNon,jumlah:gt});
        jl(tglT,ket,[[akunNon,gt,0],['4100',0,gt]]);
        if(onkir>0){
          var k2='Ongkir paket '+r.resi+' ('+faktur+')';
          A.Kas.push({tgl:tglT,ket:k2,jenis:'Keluar',akun:opt.nameOf?opt.nameOf(akunNon):akunNon,jumlah:onkir});
          jl(tglT,k2,[['6400',onkir,0],[akunNon,0,onkir]]);
        }
      }
      if(!isNew&&pj.status!=='Lunas'&&!r.cod)U.push({sheet:'Penjualan',obj:pj,field:'status',value:'Lunas'});
    }
    if(!r.cod)return;
    if(!pi||pi.dibayar>=pi.jumlah-0.5)return;
    var ev=null,c=cairBy[k];
    if(c)ev={tgl:c.tglCair,bersih:c.total-c.ongkir-c.fee};
    else if(r.oid&&sdBy[r.oid])ev={tgl:sdBy[r.oid].tgl,bersih:sdBy[r.oid].nom};
    if(!ev){st.lewat++;return}
    var bersih=Math.min(Math.max(ev.bersih,0),pi.jumlah),pot=pi.jumlah-bersih;
    if(newPi){newPi.dibayar=newPi.jumlah;if(newPj)newPj.status='Lunas';else if(pj&&pj.status!=='Lunas')U.push({sheet:'Penjualan',obj:pj,field:'status',value:'Lunas'})}
    else{U.push({sheet:'Piutang',obj:pi,field:'dibayar',value:pi.jumlah});if(pj&&pj.status!=='Lunas')U.push({sheet:'Penjualan',obj:pj,field:'status',value:'Lunas'})}
    jl(ev.tgl,'Pencairan COD '+faktur+' - '+(pj?pj.pelanggan:r.penerima)+' ('+r.resi+')',[['1250',bersih,0],['6400',pot,0],['1300',0,pi.jumlah]]);
    st.cair++;st.cairNilai+=bersih;st.potongan+=pot;
  });
  return{appends:A,updates:U,stats:st,total:all.length};
}

/* ---------- master data: agregator, ekspor Excel dan CSV ---------- */
function defaultAgregator(){
  return[['AGR-001','KiriminAja','Agregator','Ya','Agregator pengiriman dan COD'],['AGR-002','JNE','Ekspedisi','Ya','Ekspedisi langsung (file massal CSS)'],['AGR-003','Data Pengiriman','Manual','Ya','Rekap pengiriman manual']].map(function(a){return{kode:a[0],nama:a[1],jenis:a[2],aktif:a[3],ket:a[4]}});
}
var NO_AGR='(Tanpa agregator)';
/* Nama agregator satu faktur: Penjualan > Paket (lewat faktur) > Pengiriman (lewat resi). */
function agregatorMap(D){
  var pk={},pg={};
  (D.pengiriman||[]).forEach(function(x){if(x.resi)pg[String(x.resi).toLowerCase()]=x});
  (D.paket||[]).forEach(function(x){if(x.faktur)pk[x.faktur]=x});
  return function(faktur){
    var p=pk[faktur];if(!p)return{ag:NO_AGR,resi:'',kurir:''};
    var g=p.resi?pg[String(p.resi).toLowerCase()]:null,ag='';
    if(g){ag=(g.sumber==='Data Pengiriman'?(g.eks||p.kurir):g.sumber)||''}
    else ag=p.kurir||'';
    return{ag:ag||NO_AGR,resi:p.resi||'',kurir:p.kurir||(g&&g.eks)||''};
  };
}
function agregatorNames(D){
  var a=(D.agregator||[]).map(function(x){return x.nama}).filter(Boolean);
  return a.filter(function(n,i){return a.indexOf(n)===i});
}
/* nama agregator dari impor yang belum ada di master */
function agregatorBaru(D,items){
  var have={};(D.agregator||[]).forEach(function(x){have[norm(x.nama)]=1});
  var out=[],seen={};
  (items||[]).forEach(function(x){var n=String(x||'').trim();if(!n||have[norm(n)]||seen[norm(n)])return;seen[norm(n)]=1;out.push(n)});
  var max=0;(D.agregator||[]).forEach(function(x){var m=String(x.kode).match(/(\d+)$/);if(m)max=Math.max(max,+m[1])});
  return out.map(function(n,i){return{kode:'AGR-'+pad(max+i+1,3),nama:n,jenis:/^kiriminaja$/i.test(n)?'Agregator':'Ekspedisi',aktif:'Ya',ket:'Ditambahkan otomatis dari impor data'}});
}
function exVal(t,v){
  if(v==null||v==='')return'';
  if(t==='date')return v instanceof Date?dmy(v):String(v);
  if(t==='num')return typeof v==='number'?v:num(v);
  return String(v);
}
function sheetTable(name,D){
  var sc=SCHEMA[name],objs=D[sc.key]||[];
  return[sc.cols.map(function(c){return c[0]})].concat(objs.map(function(o){return sc.cols.map(function(c){return exVal(c[2],o[c[1]])})}));
}
function pelangganTable(D){
  var m={};
  (D.penjualan||[]).forEach(function(x){var e=m[x.pelanggan]||(m[x.pelanggan]={n:{},tot:0,last:null});e.n[x.faktur]=1;e.tot+=x.total;if(!e.last||x.tgl>e.last)e.last=x.tgl});
  var sisa={};(D.piutang||[]).forEach(function(x){sisa[x.pelanggan]=(sisa[x.pelanggan]||0)+Math.max(0,x.jumlah-x.dibayar)});
  var names=Object.keys(m).sort();
  return[['Nama Pelanggan','Jumlah Faktur','Total Penjualan','Sisa Piutang','Transaksi Terakhir']].concat(names.map(function(n){return[n,Object.keys(m[n].n).length,m[n].tot,sisa[n]||0,m[n].last?dmy(m[n].last):'']}));
}
var MASTER_SETS=[['barang','Barang','Stok'],['pemasok','Pemasok','Pemasok'],['brand','Brand','Brand'],['akun','Bagan Akun (COA)','Akun'],['agregator','Agregator','Agregator'],['pelanggan','Pelanggan (dari penjualan)',null]];
function masterTable(id,D){
  var s=MASTER_SETS.filter(function(x){return x[0]===id})[0];
  if(!s)return[];
  return s[2]?sheetTable(s[2],D):pelangganTable(D);
}
function penjualanExport(D,agList,from,to){
  var ag=agregatorMap(D),sel=agList&&agList.length?agList.reduce(function(o,n){o[norm(n)]=1;return o},{}):null;
  var rows=[['Tanggal','No Faktur','Pelanggan','Kategori','Produk','Qty','Harga Satuan','Total','Status','Kena PPN','Agregator','Ekspedisi','No Resi']];
  var tot=0,n=0;
  (D.penjualan||[]).slice().sort(function(a,b){return a.tgl-b.tgl}).forEach(function(x){
    if(from&&x.tgl<from)return;if(to&&x.tgl>=to)return;
    var a=ag(x.faktur);if(sel&&!sel[norm(a.ag)])return;
    n++;tot+=x.total;
    rows.push([dmy(x.tgl),x.faktur,x.pelanggan,x.kategori,x.produk,x.qty,x.harga,x.total,x.status,x.kenaPpn||'',a.ag,a.kurir,a.resi]);
  });
  return{rows:rows,n:n,total:tot};
}
function csvEx(v){
  if(typeof v==='number')return Number.isInteger(v)?String(v):String(Math.round(v*100)/100).replace('.',',');
  var s=String(v==null?'':v);
  return/[";\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
}
function rowsToCsv(rows){return'﻿'+rows.map(function(r){return r.map(csvEx).join(';')}).join('\r\n')}
/* penulis xlsx (zip tanpa kompresi, tanpa library). Hasil: string biner (1 karakter = 1 byte) */
var CRC_T=null;
function crc32(u8){
  if(!CRC_T){CRC_T=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRC_T[n]=c>>>0}}
  var c=0xFFFFFFFF;for(var i=0;i<u8.length;i++)c=CRC_T[(c^u8[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;
}
function zipStore(files){
  var enc=new TextEncoder(),parts=[],cd=[],off=0;
  function u16(n){return[n&255,(n>>>8)&255]}function u32(n){return[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255]}
  files.forEach(function(f){
    var nm=enc.encode(f[0]),d=enc.encode(f[1]),crc=crc32(d);
    var lh=[0x50,0x4b,3,4].concat(u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(crc),u32(d.length),u32(d.length),u16(nm.length),u16(0));
    parts.push(new Uint8Array(lh),nm,d);
    cd.push(new Uint8Array([0x50,0x4b,1,2].concat(u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(crc),u32(d.length),u32(d.length),u16(nm.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(off))),nm);
    off+=lh.length+nm.length+d.length;
  });
  var cdl=0;cd.forEach(function(x){cdl+=x.length});
  var end=new Uint8Array([0x50,0x4b,5,6].concat(u16(0),u16(0),u16(files.length),u16(files.length),u32(cdl),u32(off),u16(0)));
  var all=parts.concat(cd,[end]),tl=0;all.forEach(function(x){tl+=x.length});
  var out=new Uint8Array(tl),o=0;all.forEach(function(x){out.set(x,o);o+=x.length});
  return out;
}
function bin2str(u8){var s='',CH=8192;for(var i=0;i<u8.length;i+=CH)s+=String.fromCharCode.apply(null,u8.subarray(i,i+CH));return s}
function xmlEsc(s){return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function xlsxBuild(sheets){
  var used={};
  var nm=sheets.map(function(s,i){
    var n=String(s.name||'Sheet'+(i+1)).replace(/[\[\]:*?\/\\]/g,' ').trim().slice(0,31)||'Sheet'+(i+1),b=n,k=2;
    while(used[n.toLowerCase()]){n=b.slice(0,28)+' '+k++}used[n.toLowerCase()]=1;return n;
  });
  var files=[['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map(function(s,i){return'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'}).join('')+'</Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+nm.map(function(n,i){return'<sheet name="'+xmlEsc(n)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>'}).join('')+'</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sheets.map(function(s,i){return'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>'}).join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0B4DB0"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']];
  sheets.forEach(function(s){
    var rows=s.rows||[],w=[];
    rows.forEach(function(r,ri){r.forEach(function(c,ci){var l=String(c==null?'':c).length;if(ri<200)w[ci]=Math.max(w[ci]||8,Math.min(48,l+2))})});
    var x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">'+(rows.length>1?'<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>':'')+'</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>'+(w.length?'<cols>'+w.map(function(v,i){return'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+v+'" customWidth="1"/>'}).join('')+'</cols>':'')+'<sheetData>';
    rows.forEach(function(r,ri){
      x+='<row r="'+(ri+1)+'">';
      r.forEach(function(c,ci){
        var ref=colLetter(ci)+(ri+1);
        if(c===''||c==null)return;
        if(typeof c==='number'&&isFinite(c))x+='<c r="'+ref+'"'+(ri>0&&Number.isInteger(c)?' s="2"':'')+'><v>'+c+'</v></c>';
        else x+='<c r="'+ref+'"'+(ri===0?' s="1"':'')+' t="inlineStr"><is><t xml:space="preserve">'+xmlEsc(c)+'</t></is></c>';
      });
      x+='</row>';
    });
    files.push(['xl/worksheets/sheet'+(files.length-4)+'.xml',x+'</sheetData></worksheet>']);
  });
  return bin2str(zipStore(files));
}


