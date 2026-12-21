/* ===== Laporan baru di menu Laporan: KOL dan Affiliate, Marketplace, Jurnal Pembalik, Reseller, ROI ===== */
var RPT_EXT={};
function rxAdd(kind,name,div,group,desc,fn){
  RPT_EXT[kind]=function(D,o){var r=fn(D,o);if(r&&r.kpis)r.kpis=r.kpis.map(function(k){return[k[1],String(k[0]).toUpperCase()]});return r};KIND_DIV[kind]=div;
  if(!REPORTS.some(function(r){return r[0]===kind}))REPORTS.push([kind,name]);
  var g=RPT_GROUPS.find(function(x){return x[0]===group});
  if(!g){g=[group,[]];RPT_GROUPS.push(g)}
  if(g[1].indexOf(kind)<0)g[1].push(kind);
  RPT_DESC[kind]=desc;
}
function rxIn(d,o){return inRng(d,o.from,o.to)}
function rxTot(label,n,vals){return{c:[label].concat(vals),b:1,rule:1,fill:1}}

/* --- KOL dan Affiliate --- */
function rKolBiaya(D,o){
  var rep=R('kolbiayarpt','Rekap Biaya KOL dan Affiliate',perLabel(o));rep.divisi='Marketing';
  var by={},T={j:0,p:0,d:0,s:0};
  (D.kolbiaya||[]).filter(function(x){return rxIn(x.tgl,o)}).forEach(function(x){
    var k=x.nama||x.kode,e=by[k]||(by[k]={fee:0,kom:0,smp:0,lain:0,pph:0,dib:0,tot:0});
    var j=x.jenis||'';if(/Fee/.test(j))e.fee+=x.jumlah;else if(/Komisi/.test(j))e.kom+=x.jumlah;else if(/Sampel/.test(j))e.smp+=x.jumlah;else e.lain+=x.jumlah;
    e.pph+=x.pphJml||0;e.dib+=x.dibayar||0;e.tot+=x.jumlah;
  });
  var rows=Object.keys(by).sort(function(a,b){return by[b].tot-by[a].tot}).map(function(k){var e=by[k],sisa=Math.max(0,e.tot-e.pph-e.dib);T.j+=e.tot;T.p+=e.pph;T.d+=e.dib;T.s+=sisa;return{c:[k,fmtN(e.fee),fmtN(e.kom),fmtN(e.smp),fmtN(e.lain),fmtN(e.tot),fmtN(e.pph),fmtN(e.dib),fmtN(sisa)]}});
  rows.push(rxTot('Total','',[ '','','','',fmtN(T.j),fmtN(T.p),fmtN(T.d),fmtN(T.s)]));
  rep.kpis=[['Total biaya KOL',fmtN(T.j)],['PPh dipotong',fmtN(T.p)],['Sudah dibayar',fmtN(T.d)],['Belum dibayar',fmtN(T.s)]];
  rep.sections.push(SEC('Biaya per KOL',['KOL','Fee tetap','Komisi','Sampel','Lain','Total','PPh','Dibayar','Sisa hutang'],['l','r','r','r','r','r','r','r','r'],[2.6,1.7,1.7,1.7,1.5,1.8,1.5,1.7,1.7],rows));
  var aff=0,om=0;(D.mpc||[]).forEach(function(x){var d=pdate(x.tgl);if(d&&rxIn(d,o)&&x.aff>0){aff+=x.aff;om+=x.omzet}});
  if(aff>0)rep.sections.push(SEC('Komisi affiliate dari import marketplace',['Keterangan','Jumlah (Rp)'],['l','r'],[5,2.5],[{c:['Omzet pesanan dengan komisi affiliate',fmtN(om)]},{c:['Komisi affiliate (akun 6840)',fmtN(aff)],b:1},{c:['Persentase terhadap omzet',om?(aff/om*100).toFixed(1)+'%':'-']}]));
  rep.notes.push('Biaya KOL dijurnal ke akun 6830, 6840, 6850 dengan hutang ke akun 2700 (dikurangi PPh 21/23 bila dipotong).');
  return rep;
}
function rKolKamp(D,o){
  var rep=R('kolkamprpt','Kinerja Kampanye KOL (ROI)',perLabel(o));rep.divisi='Marketing';
  var mg=roiMargin(D),mm=mg==null?0.3:mg,tb=0,to=0,rows=(D.kolkamp||[]).filter(function(x){return rxIn(x.tgl,o)}).sort(function(a,b){return a.tgl-b.tgl}).map(function(x){
    var b=x.fee+x.sampel+x.omzet*x.komisi/100,lb=x.omzet*mm-b;tb+=b;to+=x.omzet;
    return{c:[fd(x.tgl),x.nama,x.kampanye,x.status||'',fmtN(b),fmtN(x.omzet),b>0?(x.omzet/b).toFixed(2)+'x':'-',fmtN(lb),b>0?(lb/b*100).toFixed(1)+'%':'-']}});
  var lt=to*mm-tb;rows.push(rxTot('Total','',['','','',fmtN(tb),fmtN(to),tb>0?(to/tb).toFixed(2)+'x':'-',fmtN(lt),tb>0?(lt/tb*100).toFixed(1)+'%':'-']));
  rep.sections.push(SEC('Per kampanye',['Mulai','KOL','Kampanye','Status','Biaya (Rp)','Omzet (Rp)','ROAS','Laba (Rp)','ROI'],['l','l','l','l','r','r','r','r','r'],[1.6,2.2,2.4,1.5,1.8,1.9,1.1,1.8,1.3],rows));
  rep.notes.push('Biaya = fee tetap + sampel + komisi persen dari omzet. Laba memakai margin kotor '+(mg==null?'asumsi 30%':(mm*100).toFixed(1)+'% dari penjualan')+' dan belum memperhitungkan biaya tetap.');
  return rep;
}
function rKolHutang(D,o){
  var rep=R('kolhutang','Hutang Fee dan Komisi KOL','Per '+fd(addDays(o.to,-1)));rep.divisi='Marketing';
  var tot=0,rows=(D.kolbiaya||[]).filter(function(x){return x.tgl<o.to}).map(function(x){return{x:x,s:Math.max(0,x.jumlah-(x.pphJml||0)-(x.dibayar||0))}}).filter(function(z){return z.s>0}).sort(function(a,b){return a.x.tgl-b.x.tgl}).map(function(z){tot+=z.s;var u=diffDays(addDays(o.to,-1),z.x.tgl);return{c:[fd(z.x.tgl),z.x.no,z.x.nama,z.x.jenis,fmtN(z.x.jumlah),fmtN(z.x.pphJml||0),fmtN(z.x.dibayar||0),fmtN(z.s),u+' hari']}});
  rows.push(rxTot('Total','',['','','','','','',fmtN(tot),'']));
  rep.sections.push(SEC('Biaya KOL yang belum lunas',['Tanggal','No','KOL','Jenis','Biaya','PPh','Dibayar','Sisa','Umur'],['l','l','l','l','r','r','r','r','r'],[1.6,1.8,2.4,2.2,1.7,1.4,1.7,1.7,1.2],rows));
  rep.notes.push('Saldo ini harus sama dengan saldo akun 2700 Hutang Fee dan Komisi KOL di Neraca.');
  return rep;
}
/* --- Marketplace --- */
function rMpBiaya(D,o){
  var rep=R('mpbiaya','Rincian Biaya Marketplace per Saluran',perLabel(o));rep.divisi='Marketing';
  var g={},T={o:0,a:0,l:0,f:0,c:0};
  (D.mpc||[]).forEach(function(x){var d=pdate(x.tgl);if(!d||!rxIn(d,o))return;var k=x.ch+(x.toko?' / '+x.toko:''),e=g[k]||(g[k]={o:0,a:0,l:0,f:0,c:0,n:0}),af=x.aff||0;e.o+=x.omzet;e.a+=x.admin;e.f+=af;e.l+=x.lain-af;e.c+=x.cair;e.n++});
  var rows=Object.keys(g).sort().map(function(k){var e=g[k];Object.keys(T).forEach(function(z){T[z]+=e[z]});var p=e.o?((e.a+e.l+e.f)/e.o*100).toFixed(1)+'%':'-';return{c:[k,fmtN(e.n),fmtN(e.o),fmtN(e.a),fmtN(e.l),fmtN(e.f),fmtN(e.c),p]}});
  var pt=T.o?((T.a+T.l+T.f)/T.o*100).toFixed(1)+'%':'-';rows.push(rxTot('Total','',[fmtN(rows.length?sum(Object.keys(g),function(k){return g[k].n}):0),fmtN(T.o),fmtN(T.a),fmtN(T.l),fmtN(T.f),fmtN(T.c),pt]));
  rep.kpis=[['Omzet',fmtN(T.o)],['Biaya admin',fmtN(T.a)],['Layanan dan lain',fmtN(T.l)],['Komisi affiliate',fmtN(T.f)]];
  rep.sections.push(SEC('Per saluran dan toko',['Saluran / toko','Baris','Omzet','Admin (6860)','Layanan dan lain (6870)','Affiliate (6840)','Dana cair','Biaya % omzet'],['l','r','r','r','r','r','r','r'],[3,1.1,2,1.8,2.2,1.9,2,1.6],rows));
  rep.notes.push('Omzet dikurangi admin, layanan, dan komisi affiliate sama dengan dana cair. Biaya dijurnal lewat menu Marketplace, Jurnal Marketplace.');
  return rep;
}
function rMpJurnal(D,o){
  var rep=R('mpjurnalrpt','Status Jurnal Marketplace dan Saldo 1280',perLabel(o));rep.divisi='Marketing';
  var ps=0,pn=0,bs=0,bn=0;
  (D.mpc||[]).forEach(function(x){var d=pdate(x.tgl);if(!d||!rxIn(d,o))return;if(x.jr){pn++;ps+=x.cair}else{bn++;bs+=x.cair}});
  var gb={};(D.jurnal||[]).forEach(function(l){if(l.tgl<o.to&&l.akun==='1280'){gb.d=(gb.d||0)+l.debit;gb.k=(gb.k||0)+l.kredit}});
  var saldo=(gb.d||0)-(gb.k||0),tarik=0,rows=[];
  (D.jurnal||[]).forEach(function(l){if(l.akun==='1280'&&l.kredit>0&&/Penarikan/.test(l.ket)&&rxIn(l.tgl,o)){tarik+=l.kredit;rows.push({c:[fd(l.tgl),l.no,l.ket,fmtN(l.kredit)]})}});
  rep.kpis=[['Sudah dijurnal',fmtN(ps)],['Belum dijurnal',fmtN(bs)],['Saldo 1280',fmtN(saldo)]];
  rep.sections.push(SEC('Status posting pencairan',['Status','Baris','Dana cair (Rp)'],['l','r','r'],[4,1.5,2.5],[{c:['Sudah dijurnal',fmtN(pn),fmtN(ps)]},{c:['Belum dijurnal',fmtN(bn),fmtN(bs)],b:bn>0},{c:['Penarikan ke bank pada periode',fmtN(rows.length),fmtN(tarik)]},{c:['Saldo akun 1280 per akhir periode','',fmtN(saldo)],b:1,rule:1,fill:1}]));
  if(rows.length)rep.sections.push(SEC('Penarikan dana ke bank',['Tanggal','No Jurnal','Keterangan','Jumlah (Rp)'],['l','l','l','r'],[1.8,1.8,5,2],rows));
  rep.notes.push('Saldo 1280 adalah dana marketplace yang sudah cair di akun penjual tetapi belum ditarik ke bank. Posting memakai menu Marketplace, Jurnal Marketplace.');
  return rep;
}
/* --- Jurnal pembalik --- */
function rJurnalBalik(D,o){
  var rep=R('jurnalbalikrpt','Daftar Jurnal Penyesuaian dan Pembalik',perLabel(o));rep.divisi='Accounting';
  var g={},ord=[];(D.jurnal||[]).forEach(function(l){var e=g[l.no]||(g[l.no]={no:l.no,tgl:l.tgl,ket:String(l.ket||''),d:0});if(!e.n){e.n=1;ord.push(e)}e.d+=l.debit});
  var rev=ord.filter(function(e){return/^Pembalik /.test(e.ket)}),sudah={};
  rev.forEach(function(e){var m=/^Pembalik (\S+)/.exec(e.ket);if(m)sudah[m[1]]=e});
  var adj=ord.filter(function(e){return/^Penyesuaian/.test(e.ket)&&rxIn(e.tgl,o)}).sort(function(a,b){return a.tgl-b.tgl});
  var rows=adj.map(function(e){var r=sudah[e.no];return{c:[fd(e.tgl),e.no,e.ket,fmtN(e.d),r?r.no+' ('+fd(r.tgl)+')':'Belum dibalik']}});
  rep.sections.push(SEC('Jurnal penyesuaian',['Tanggal','No Jurnal','Keterangan','Jumlah (Rp)','Pembalik'],['l','l','l','r','l'],[1.6,1.7,5,1.8,3],rows));
  var rr=rev.filter(function(e){return rxIn(e.tgl,o)||e.tgl>=o.to}).sort(function(a,b){return a.tgl-b.tgl}).map(function(e){return{c:[fd(e.tgl),e.no,e.ket,fmtN(e.d),e.tgl>=o.to?'Belum berlaku':'Berlaku']}});
  rep.sections.push(SEC('Jurnal pembalik',['Tanggal','No Jurnal','Keterangan','Jumlah (Rp)','Status'],['l','l','l','r','l'],[1.6,1.7,5,1.8,2],rr));
  rep.notes.push('Jurnal pembalik menukar debit dan kredit jurnal penyesuaian pada awal periode berikutnya agar transaksi sebenarnya tidak tercatat dua kali.');
  return rep;
}
/* --- Reseller --- */
function rResJual(D,o){
  var rep=R('resjual','Penjualan Reseller per Reseller',perLabel(o));rep.divisi='Umum';
  var g={},fk={};
  (D.pnjres||[]).filter(function(x){return x.status!=='Retur'&&rxIn(x.tgl,o)}).forEach(function(x){var e=g[x.pelanggan]||(g[x.pelanggan]={f:{},q:0,t:0,d:0,h:0});e.f[x.faktur]=1;e.q+=x.qty;e.t+=x.total;e.d+=x.diskon||0});
  var hp={};D.stok.forEach(function(s){hp[s.kode]=s.hpp});(D.pnjres||[]).filter(function(x){return x.status!=='Retur'&&rxIn(x.tgl,o)}).forEach(function(x){g[x.pelanggan].h+=x.qty*(hp[x.kode]||0)});
  var T={f:0,q:0,t:0,h:0};
  var rows=Object.keys(g).sort(function(a,b){return g[b].t-g[a].t}).map(function(k){var e=g[k],nf_=Object.keys(e.f).length,lb=e.t-e.h;T.f+=nf_;T.q+=e.q;T.t+=e.t;T.h+=e.h;return{c:[k,fmtN(nf_),fmtN(e.q),fmtN(e.t),fmtN(e.h),fmtN(lb),e.t?(lb/e.t*100).toFixed(1)+'%':'-']}});
  rows.push(rxTot('Total',0,[fmtN(T.f),fmtN(T.q),fmtN(T.t),fmtN(T.h),fmtN(T.t-T.h),T.t?((T.t-T.h)/T.t*100).toFixed(1)+'%':'-']));
  rep.kpis=[['Penjualan reseller',fmtN(T.t)],['Faktur',fmtN(T.f)],['Laba kotor',fmtN(T.t-T.h)]];
  rep.sections.push(SEC('Per reseller',['Reseller','Faktur','Qty','Penjualan (Rp)','HPP (Rp)','Laba kotor (Rp)','Margin'],['l','r','r','r','r','r','r'],[3.4,1.2,1.2,2.2,2,2.2,1.3],rows));
  var h=(D.hargares||[]);if(h.length){var nm={};D.stok.forEach(function(s){nm[s.kode]=s});
    rep.sections.push(SEC('Daftar harga reseller',['Kode','Barang','Min qty','Harga reseller','Harga eceran','Selisih'],['l','l','r','r','r','r'],[1.8,4,1.2,2.2,2.2,1.8],h.slice().sort(function(a,b){return a.kode<b.kode?-1:a.kode>b.kode?1:a.minQty-b.minQty}).map(function(x){var s=nm[x.kode]||{};var hj=s.hjual||0;return{c:[x.kode,s.nama||'',fmtN(x.minQty),fmtN(x.harga),fmtN(hj),fmtN(hj-x.harga)]}})))}
  rep.notes.push('Faktur reseller berawalan RSL- dan disimpan terpisah dari penjualan biasa (sheet PenjualanReseller).');
  return rep;
}
/* --- ROI --- */
function rRoi(D,o){
  var rep=R('roirpt','Analisis ROI Promosi (Iklan, KOL, Affiliate)',perLabel(o));rep.divisi='Marketing';
  var A=roiAnalisis(D,[o.from,o.to]),tb=0,tl=0,to=0;
  var rows=A.rows.map(function(x){tb+=x.biaya;tl+=x.laba;to+=x.omzet;return{c:[x.grp,x.nama,fmtN(x.biaya),fmtN(x.omzet),x.roas.toFixed(2)+'x',fmtN(x.laba),(x.roi*100).toFixed(1)+'%',roiVerdict(x.roi)[0]]}});
  rows.push(rxTot('Total','',['',fmtN(tb),fmtN(to),tb?(to/tb).toFixed(2)+'x':'-',fmtN(tl),tb?(tl/tb*100).toFixed(1)+'%':'-','']));
  rep.kpis=[['Biaya promosi',fmtN(tb)],['Omzet',fmtN(to)],['ROI gabungan',tb?(tl/tb*100).toFixed(1)+'%':'-']];
  rep.sections.push(SEC('ROI per saluran dan kampanye',['Jenis','Saluran / kampanye','Biaya (Rp)','Omzet (Rp)','ROAS','Laba (Rp)','ROI','Penilaian'],['l','l','r','r','r','r','r','l'],[1.5,3.2,1.9,1.9,1.1,1.9,1.2,1.5],rows));
  rep.notes.push('Margin kotor yang dipakai: '+(A.mg==null?'asumsi 30%':(A.mm*100).toFixed(1)+'% dari penjualan')+'. ROAS impas = '+(1/A.mm).toFixed(2)+'x. Omzet iklan dan kampanye adalah angka yang dicatat sendiri.');
  return rep;
}
rxAdd('kolbiayarpt','Rekap Biaya KOL dan Affiliate','Marketing','KOL dan Affiliate','Biaya fee, komisi, dan sampel per KOL beserta PPh, pembayaran, dan sisa hutang.',rKolBiaya);
rxAdd('kolkamprpt','Kinerja Kampanye KOL (ROI)','Marketing','KOL dan Affiliate','Biaya, omzet, ROAS, dan ROI setiap kampanye KOL.',rKolKamp);
rxAdd('kolhutang','Hutang Fee dan Komisi KOL','Marketing','KOL dan Affiliate','Daftar biaya KOL yang belum lunas beserta umurnya.',rKolHutang);
rxAdd('mpbiaya','Rincian Biaya Marketplace per Saluran','Marketing','Marketing','Omzet, admin, layanan, komisi affiliate, dan dana cair per saluran dan toko.',rMpBiaya);
rxAdd('mpjurnalrpt','Status Jurnal Marketplace dan Saldo 1280','Marketing','Marketing','Pencairan yang sudah dan belum dijurnal, penarikan dana, dan saldo marketplace.',rMpJurnal);
rxAdd('jurnalbalikrpt','Daftar Jurnal Penyesuaian dan Pembalik','Accounting','Accounting','Jurnal penyesuaian beserta jurnal pembaliknya dan statusnya.',rJurnalBalik);
rxAdd('resjual','Penjualan Reseller per Reseller','Umum','Penjualan','Penjualan, HPP, dan margin per reseller serta daftar harga reseller.',rResJual);
rxAdd('roirpt','Analisis ROI Promosi (Iklan, KOL, Affiliate)','Marketing','Marketing','ROI dan ROAS iklan, KOL, dan affiliate dengan penilaian untung atau rugi.',rRoi);

/* --- Laporan Hutang: mutasi hutang per pemasok (saldo awal, pembelian, retur, PPN, pembayaran, saldo akhir) --- */
function rHutangMutasi(D,o){
  var rep=R('hutangmutasi','Laporan Hutang',perLabel(o)+' (dalam Rupiah)');rep.divisi='Purchasing';
  var from=o.from||null,to=o.to||null,sup={},fk={};
  function E(n){var k=n||'(tanpa pemasok)';return sup[k]||(sup[k]={n:k,aw:0,pb:0,pot:0,rt:0,ppn:0,by:0});}
  function mv(e,tgl,f,v){ /* masukkan nilai ke saldo awal bila sebelum periode, ke kolom bila di dalam periode, abaikan bila sesudah */
    if(!v)return;if(to&&tgl>=to)return;
    if(from&&tgl<from){e.aw+=(f==='by'||f==='rt'||f==='pot')?-v:v;return}
    e[f]+=v;
  }
  (D.pembelian||[]).forEach(function(b){
    var e=E(b.pemasok);fk[b.faktur]={e:e,b:b,jur:0,rt:0};
    if(/^saldo awal hutang/i.test(b.ket||'')){ if(!to||b.tgl<to)e.aw+=b.dpp+b.ppn; return }
    mv(e,b.tgl,'pb',b.dpp);mv(e,b.tgl,'ppn',b.ppn);
  });
  (D.returbeli||[]).forEach(function(r){var f=fk[r.faktur],e=f?f.e:E(r.pemasok),v=r.qty*r.harga;if(f)f.rt+=v+(r.ppn||0);mv(e,r.tgl,'rt',v);mv(e,r.tgl,'ppn',-(r.ppn||0))});
  /* pembayaran bertanggal diambil dari jurnal (debit 2100, keterangan "Pembayaran FAKTUR - pemasok") */
  (D.jurnal||[]).forEach(function(l){
    if(l.akun!=='2100'||!(l.debit>0))return;var m=/^Pembayaran (.+?) - /.exec(l.ket||'');if(!m)return;var f=fk[m[1]];if(!f)return;
    f.jur+=l.debit;mv(f.e,l.tgl,'by',l.debit);
  });
  /* sisa pembayaran yang tidak punya jurnal bertanggal dianggap dibayar pada tanggal faktur */
  Object.keys(fk).forEach(function(k){var f=fk[k];var res=(f.b.dibayar||0)-f.rt-f.jur;if(res>0.5)mv(f.e,f.b.tgl,'by',res)});
  var kode={};(D.pemasok||[]).forEach(function(p){kode[p.nama]=p.kode});
  var T={aw:0,pb:0,pot:0,rt:0,ppn:0,by:0,ak:0},arr=Object.keys(sup).map(function(k){var e=sup[k];e.ak=e.aw+e.pb-e.pot-e.rt+e.ppn-e.by;return e}).filter(function(e){return Math.abs(e.aw)+e.pb+e.pot+e.rt+Math.abs(e.ppn)+e.by+Math.abs(e.ak)>0.5}).sort(function(a,b){return a.n<b.n?-1:1});
  var z=function(v){return Math.abs(v)<0.5?'-':fmtN(v)};
  var rows=arr.map(function(e,i){['aw','pb','pot','rt','ppn','by','ak'].forEach(function(k){T[k]+=e[k]});return{c:[kode[e.n]||('S-'+(i+1)),e.n,z(e.aw),z(e.pb),z(e.pot),z(e.rt),z(e.ppn),z(e.by),z(e.ak)]}});
  rows.push({c:['','Total',z(T.aw),z(T.pb),z(T.pot),z(T.rt),z(T.ppn),z(T.by),z(T.ak)],b:1,rule:1,fill:1});
  rep.kpis=[['Saldo awal hutang',fmtN(T.aw)],['Pembelian + PPN',fmtN(T.pb+T.ppn)],['Pembayaran',fmtN(T.by)],['Saldo akhir hutang',fmtN(T.ak)]];
  rep.sections.push(SEC('',['Kode Supplier','Nama Supplier','Saldo Awal Utang','Pembelian','Potongan Pembelian','Retur Pembelian','PPN Masukan','Pembayaran Utang','Saldo Akhir Utang'],['l','l','r','r','r','r','r','r','r'],[1.5,2.6,1.9,1.8,1.6,1.7,1.6,1.8,1.9],rows));
  rep.notes.push('Saldo akhir = saldo awal + pembelian - potongan - retur + PPN masukan - pembayaran. Pembelian dan retur ditampilkan sebelum PPN; PPN masukan sudah dikurangi PPN atas retur. Potongan pembelian belum punya kolom pencatatan khusus sehingga tampil "-".');
  rep.notes.push('Pembayaran dibaca dari jurnal pembayaran hutang; pembayaran yang tidak punya jurnal bertanggal dianggap terjadi pada tanggal faktur. Saldo akhir sama dengan total sisa hutang per akhir periode.');
  return rep;
}
rxAdd('hutangmutasi','Laporan Hutang (Mutasi per Pemasok)','Purchasing','Purchasing','Mutasi hutang per pemasok: saldo awal, pembelian, retur, PPN masukan, pembayaran, dan saldo akhir.',rHutangMutasi);
