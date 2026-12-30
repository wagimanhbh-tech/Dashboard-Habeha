/* ---------- Laporan keuangan format PSAK 118 (Penyajian dan Pengungkapan dalam Laporan Keuangan) ---------- */
var P118_KAT=[['op','Operasi'],['inv','Investasi'],['fin','Pendanaan'],['pjk','Pajak penghasilan'],['dis','Operasi yang dihentikan']];
function p118State(){
  var d={kat:{},utama:'',mpm:{ebitda:1,adj:0}};
  try{var o=JSON.parse(getSet('psak118','')||'{}');if(o.kat)d.kat=o.kat;if(o.utama)d.utama=o.utama;if(o.mpm)d.mpm=o.mpm}catch(e){}
  return d;
}
/* klasifikasi otomatis berdasarkan jenis dan nama akun; operasi adalah kategori sisa */
function p118Auto(a){
  var n=String(a.nama||'').toLowerCase();
  if(a.tipe==='Pendapatan'){if(/dihentikan/.test(n))return'dis';if(/bunga|jasa giro|dividen|investasi/.test(n))return'inv';return'op'}
  if(a.tipe==='Beban'){
    if(/pajak penghasilan|pph badan|beban pajak/.test(n))return'pjk';
    if(/dihentikan/.test(n))return'dis';
    if(/beban bunga|bunga pinjaman|bunga bank|beban pendanaan|beban keuangan|biaya bunga/.test(n))return'fin';
    if(/investasi/.test(n))return'inv';
  }
  return'op';
}
function p118Cat(a,k,st){
  var c=st.kat[k];if(!c)c=p118Auto(a);
  if(st.utama&&c==='inv')c='op';
  if(st.utama==='biaya'&&c==='fin')c='op';
  return c;
}
function p118Prior(o){
  if(!o.from||!o.to)return null;
  var f=o.from,t=o.to,dm=(t.getFullYear()-f.getFullYear())*12+t.getMonth()-f.getMonth();
  if(f.getDate()===1&&t.getDate()===1&&dm>0)return{from:new Date(f.getFullYear(),f.getMonth()-dm,1),to:f};
  return{from:new Date(f-(t-f)),to:f};
}
function p118Lbl(r){return fd(r.from)+' s.d. '+fd(addDays(r.to,-1))}
function p118PL(D,from,to,st){
  var am=acctMap(D.akun),b=glBal(D.jurnal,from,to),r={op:{pend:[],hpp:[],beb:[]},inv:{pend:[],beb:[]},fin:{pend:[],beb:[]},pjk:{pend:[],beb:[]},dis:{pend:[],beb:[]}};
  Object.keys(b).sort().forEach(function(k){
    var a=acct(am,k);if(a.tipe!=='Pendapatan'&&a.tipe!=='HPP'&&a.tipe!=='Beban')return;
    var v=nat(a,b[k]);if(Math.round(v)===0)return;
    var c=p118Cat(a,k,st),slot=a.tipe==='Pendapatan'?'pend':a.tipe==='HPP'?'hpp':'beb';
    if(slot==='hpp'&&c!=='op')slot='beb';
    r[c][slot].push({kode:k,nama:a.nama,v:v});
  });
  function S2(l){return sumArr(l,function(x){return x.v})}
  r.pend=S2(r.op.pend);r.hpp=S2(r.op.hpp);r.beb=S2(r.op.beb);r.lb=r.pend-r.hpp;r.lo=r.lb-r.beb;
  r.invv=S2(r.inv.pend)-S2(r.inv.beb);r.lsfp=r.lo+r.invv;
  r.finv=S2(r.fin.pend)-S2(r.fin.beb);r.lsp=r.lsfp+r.finv;
  r.pjkv=S2(r.pjk.pend)-S2(r.pjk.beb);r.ln=r.lsp+r.pjkv;
  r.disv=S2(r.dis.pend)-S2(r.dis.beb);r.lt=r.ln+r.disv;
  return r;
}
function p118Union(la,lb,sg){
  var m={},o=[];(la||[]).concat(lb||[]).forEach(function(x){if(!m[x.kode]){m[x.kode]={kode:x.kode,nama:x.nama,a:0,b:0};o.push(m[x.kode])}});
  (la||[]).forEach(function(x){m[x.kode].a=x.v*sg});(lb||[]).forEach(function(x){m[x.kode].b=x.v*sg});
  return o.sort(function(p,q){return p.kode<q.kode?-1:1});
}
function p118Heads(o,hasPrev,pr,first){
  return hasPrev?[first||'Keterangan','Periode berjalan','Pembanding ('+p118Lbl(pr)+')']:[first||'Keterangan','Periode berjalan'];
}
function p118Row(hasPrev){return function(l,a,b,f){var c=hasPrev?[l,fmtN(a),fmtN(b)]:[l,fmtN(a)],r={c:c};if(f)for(var k in f)r[k]=f[k];return r}}
function rLabaP118(D,o){
  var st=p118State(),cur=p118PL(D,o.from,o.to,st),pr=p118Prior(o),prv=pr?p118PL(D,pr.from,pr.to,st):null,hp=!!prv,P=prv||p118PL({akun:D.akun,jurnal:[]},null,null,st);
  var rep=R('labarugi','Laporan Laba Rugi (PSAK 118)',perLabel(o)),rows=[],rw=p118Row(hp);
  function lst(key,sub,sg,ind){p118Union(cur[key][sub],P[key][sub],sg).forEach(function(x){rows.push(rw(x.nama,x.a,x.b,{ind:1}))})}
  function head(t){rows.push(rw(t,'','',{b:1,fill:1}));if(hp)rows[rows.length-1].c=[t,'',''];else rows[rows.length-1].c=[t,'']}
  function tot(l,a,b,fill){rows.push(rw(l,a,b,fill?{b:1,rule:1,fill:1}:{b:1,rule:1}))}
  head('KATEGORI OPERASI');
  lst('op','pend',1);tot('Total pendapatan',cur.pend,P.pend);
  lst('op','hpp',1);tot('Total beban pokok penjualan',cur.hpp,P.hpp);
  tot('Laba (rugi) bruto',cur.lb,P.lb);
  lst('op','beb',1);tot('Total beban operasi (menurut sifat)',cur.beb,P.beb);
  tot('LABA (RUGI) OPERASI',cur.lo,P.lo,1);
  head('KATEGORI INVESTASI');
  p118Union(cur.inv.pend,P.inv.pend,1).forEach(function(x){rows.push(rw(x.nama,x.a,x.b,{ind:1}))});
  p118Union(cur.inv.beb,P.inv.beb,-1).forEach(function(x){rows.push(rw(x.nama,x.a,x.b,{ind:1}))});
  tot('Jumlah kategori investasi',cur.invv,P.invv);
  tot('LABA (RUGI) SEBELUM PENDANAAN DAN PAJAK PENGHASILAN',cur.lsfp,P.lsfp,1);
  head('KATEGORI PENDANAAN');
  p118Union(cur.fin.pend,P.fin.pend,1).forEach(function(x){rows.push(rw(x.nama,x.a,x.b,{ind:1}))});
  p118Union(cur.fin.beb,P.fin.beb,-1).forEach(function(x){rows.push(rw(x.nama,x.a,x.b,{ind:1}))});
  tot('Jumlah kategori pendanaan',cur.finv,P.finv);
  tot('Laba (rugi) sebelum pajak penghasilan',cur.lsp,P.lsp,1);
  head('KATEGORI PAJAK PENGHASILAN');
  p118Union(cur.pjk.pend,P.pjk.pend,1).forEach(function(x){rows.push(rw(x.nama,x.a,x.b,{ind:1}))});
  p118Union(cur.pjk.beb,P.pjk.beb,-1).forEach(function(x){rows.push(rw(x.nama,x.a,x.b,{ind:1}))});
  tot('Jumlah pajak penghasilan',cur.pjkv,P.pjkv);
  tot('Laba (rugi) dari operasi yang dilanjutkan',cur.ln,P.ln);
  head('OPERASI YANG DIHENTIKAN');
  p118Union(cur.dis.pend,P.dis.pend,1).forEach(function(x){rows.push(rw(x.nama,x.a,x.b,{ind:1}))});
  p118Union(cur.dis.beb,P.dis.beb,-1).forEach(function(x){rows.push(rw(x.nama,x.a,x.b,{ind:1}))});
  tot('Laba (rugi) dari operasi yang dihentikan',cur.disv,P.disv);
  tot('LABA (RUGI) PERIODE BERJALAN',cur.lt,P.lt,1);
  rows.push(rw('Penghasilan komprehensif lain',0,0));
  tot('TOTAL PENGHASILAN KOMPREHENSIF PERIODE BERJALAN',cur.lt,P.lt,1);
  rep.sections.push(SEC('',p118Heads(o,hp,pr),hp?['l','r','r']:['l','r'],hp?[5,2.1,2.1]:[5,2.4],rows));
  rep.charts=[{type:'wf',title:'Alur laba rugi: Pendapatan sampai Net Profit',steps:plSteps(plTot(D,o.from,o.to))}];
  rep.notes.push('Disajikan menurut PSAK 118: penghasilan dan beban dikelompokkan ke kategori operasi, investasi, pendanaan, pajak penghasilan, dan operasi yang dihentikan, dengan subtotal wajib laba operasi dan laba sebelum pendanaan dan pajak penghasilan. Operasi adalah kategori sisa. Atur klasifikasi per akun di Pengaturan > PSAK 118.');
  rep.notes.push('Beban operasi disajikan menurut sifat, sedangkan beban pokok penjualan menurut fungsi. Rincian penyusutan, imbalan kerja, dan penurunan nilai ada di laporan Catatan PSAK 118.');
  if(!hp)rep.notes.push('Periode pembanding tidak ditampilkan karena periode laporan "semua" atau belum ditetapkan.');
  if(cur.pjk.beb.length===0&&cur.pjk.pend.length===0)rep.notes.push('Belum ada akun beban pajak penghasilan yang dijurnal. Taksiran PPh Badan ada di menu Pajak dan laporan Rekap PPh.');
  rep.notes.push('Tidak ada pos penghasilan komprehensif lain yang dicatat di dasbor.');
  return rep;
}
/* ---------- Posisi keuangan ---------- */
function p118BS(D,to){
  var am=acctMap(D.akun),b=glBal(D.jurnal,null,to),L=Object.keys(b).sort().map(function(k){var a=acct(am,k);return{k:k,a:a,v:a.tipe==='Aset'||a.tipe==='Liabilitas'||a.tipe==='Ekuitas'?secv(a,b[k]):nat(a,b[k])}});
  function of(t){return L.filter(function(x){return x.a.tipe===t})}
  var pend=sumArr(of('Pendapatan'),function(x){return x.v}),hpp=sumArr(of('HPP'),function(x){return x.v}),beb=sumArr(of('Beban'),function(x){return x.v});
  return{aset:of('Aset'),li:of('Liabilitas'),eq:of('Ekuitas'),lb:pend-hpp-beb};
}
function rNeracaP118(D,o){
  var cur=p118BS(D,o.to),hp=!!o.from,P=hp?p118BS(D,o.from):p118BS({akun:D.akun,jurnal:[]},null),rep=R('neraca','Laporan Posisi Keuangan (PSAK 118)',asOfLabel(o)),rows=[],rw=p118Row(hp);
  function sec(t){rows.push({c:hp?[t,'','']:[t,''],b:1,fill:1})}
  function merge(la,lb,flt){var m={},o2=[];la.concat(lb).forEach(function(x){if(!flt(x))return;if(!m[x.k]){m[x.k]={k:x.k,nama:x.a.nama,a:0,b:0};o2.push(m[x.k])}});la.forEach(function(x){if(flt(x))m[x.k].a=x.v});lb.forEach(function(x){if(flt(x))m[x.k].b=x.v});return o2.filter(function(x){return Math.round(x.a)!==0||Math.round(x.b)!==0}).sort(function(p,q){return p.k<q.k?-1:1})}
  function blk(title,la,lb,flt,totLabel){var m=merge(la,lb,flt);rows.push(rw(title,'','',{b:1}));if(hp)rows[rows.length-1].c=[title,'',''];else rows[rows.length-1].c=[title,''];m.forEach(function(x){rows.push(rw(x.nama,x.a,x.b,{ind:1}))});var ta=sumArr(m,function(x){return x.a}),tb=sumArr(m,function(x){return x.b});rows.push(rw(totLabel,ta,tb,{b:1,rule:1}));return[ta,tb]}
  var code=function(x){return parseInt(x.k,10)||0};
  sec('ASET');
  var a1=blk('Aset lancar',cur.aset,P.aset,function(x){return code(x)<1700},'Total aset lancar'),a2=blk('Aset tidak lancar',cur.aset,P.aset,function(x){return code(x)>=1700},'Total aset tidak lancar');
  rows.push(rw('TOTAL ASET',a1[0]+a2[0],a1[1]+a2[1],{b:1,rule:1,fill:1}));
  sec('LIABILITAS');
  var l1=blk('Liabilitas jangka pendek',cur.li,P.li,function(x){return code(x)<2700},'Total liabilitas jangka pendek'),l2=blk('Liabilitas jangka panjang',cur.li,P.li,function(x){return code(x)>=2700},'Total liabilitas jangka panjang');
  rows.push(rw('TOTAL LIABILITAS',l1[0]+l2[0],l1[1]+l2[1],{b:1,rule:1}));
  sec('EKUITAS');
  var e1=merge(cur.eq,P.eq,function(){return true});e1.forEach(function(x){rows.push(rw(x.nama,x.a,x.b,{ind:1}))});
  rows.push(rw('Laba (rugi) berjalan dan akumulasi belum ditutup',cur.lb,P.lb,{ind:1}));
  var ea=sumArr(e1,function(x){return x.a})+cur.lb,eb=sumArr(e1,function(x){return x.b})+P.lb;
  rows.push(rw('TOTAL EKUITAS',ea,eb,{b:1,rule:1}));
  rows.push(rw('TOTAL LIABILITAS DAN EKUITAS',l1[0]+l2[0]+ea,l1[1]+l2[1]+eb,{b:1,rule:1,fill:1}));
  var ok=Math.abs(a1[0]+a2[0]-(l1[0]+l2[0]+ea))<1;
  rows.push({c:hp?[ok?'Posisi keuangan seimbang':'Tidak seimbang, selisih '+fmtN(a1[0]+a2[0]-(l1[0]+l2[0]+ea)),'','']:[ok?'Posisi keuangan seimbang':'Tidak seimbang, selisih '+fmtN(a1[0]+a2[0]-(l1[0]+l2[0]+ea)),''],ind:1});
  var pr=hp?'Per '+fd(addDays(o.from,-1)):'';
  rep.sections.push(SEC('',hp?['Keterangan',asOfLabel(o),pr]:['Keterangan',asOfLabel(o)],hp?['l','r','r']:['l','r'],hp?[5,2.1,2.1]:[5,2.4],rows));
  rep.notes.push('Aset dibagi lancar dan tidak lancar menurut kode akun: kode di bawah 1700 lancar, 1700 ke atas tidak lancar. Liabilitas di bawah kode 2700 jangka pendek, selebihnya jangka panjang. Pembanding adalah posisi pada akhir periode sebelumnya.');
  return rep;
}
/* ---------- Arus kas ---------- */
function p118CashCat(grp,am){
  var best=null,bv=-1;grp.forEach(function(l){if(CASHK[l.akun])return;var v=Math.max(l.debit,l.kredit);if(v>bv){bv=v;best=l.akun}});
  if(best){
    var a=acct(am,best),n=String(a.nama||'').toLowerCase(),k=parseInt(best,10)||0;
    if(a.tipe==='Pendapatan'&&/bunga|jasa giro|dividen|investasi/.test(n))return['Bunga dan dividen diterima','inv'];
    if(a.tipe==='Beban'&&/beban bunga|bunga pinjaman|bunga bank|beban keuangan|beban pendanaan/.test(n))return['Bunga dibayar','fin'];
    if(a.tipe==='Beban'&&/pajak penghasilan|pph badan|beban pajak/.test(n))return['Pajak penghasilan dibayar','op'];
    if(a.tipe==='Liabilitas'&&k>=2700)return['Penerimaan (pembayaran) pinjaman','fin'];
    if(best==='3200')return['Dividen dibayar','fin'];
  }
  return cashCat(grp,am);
}
function p118Cash(D,from,to){
  var am=acctMap(D.akun),groups={},order=[],begin=0,cat={op:{},inv:{},fin:{}};
  D.jurnal.forEach(function(l){if(!groups[l.no]){groups[l.no]={no:l.no,tgl:l.tgl,ket:l.ket,lines:[]};order.push(groups[l.no])}groups[l.no].lines.push(l)});
  order.forEach(function(g){
    var cl=g.lines.filter(function(l){return CASHK[l.akun]});if(!cl.length)return;
    var dl=sumArr(cl,function(l){return l.debit-l.kredit}),isOpen=isOpenKet(g.ket);
    if(isOpen||(from&&g.tgl<from)){begin+=dl;return}
    if(to&&g.tgl>=to)return;if(Math.round(dl)===0)return;
    var c=p118CashCat(g.lines,am);cat[c[1]][c[0]]=(cat[c[1]][c[0]]||0)+dl;
  });
  var t=function(k){return sumArr(Object.keys(cat[k]),function(x){return cat[k][x]})};
  return{cat:cat,begin:begin,op:t('op'),inv:t('inv'),fin:t('fin'),net:t('op')+t('inv')+t('fin')};
}
/* rekonsiliasi dari laba operasi ke arus kas operasi (metode tidak langsung, titik awal PSAK 118) */
function p118Ind(D,from,to,pl,cash){
  var am=acctMap(D.akun),b0=from?glBal(D.jurnal,null,from):{},b1=glBal(D.jurnal,null,to),out=[],keys={};
  Object.keys(b0).concat(Object.keys(b1)).forEach(function(k){keys[k]=1});
  out.push({l:'Laba (rugi) operasi',v:pl.lo});
  var dep=sumArr(pl.op.beb.filter(function(x){return/penyusutan|amortisasi/i.test(x.nama)}),function(x){return x.v}),pel=sumArr(pl.op.beb.filter(function(x){return/pelepasan aset/i.test(x.nama)}),function(x){return x.v});
  if(Math.round(dep))out.push({l:'Penyusutan dan amortisasi',v:dep});
  if(Math.round(pel))out.push({l:'Rugi (laba) pelepasan aset tetap',v:pel});
  Object.keys(keys).sort().forEach(function(k){
    var a=acct(am,k),c=parseInt(k,10)||0;if(CASHK[k]||a.tipe!=='Aset'&&a.tipe!=='Liabilitas')return;
    if(a.tipe==='Aset'&&c>=1700&&c<1800)return;if(a.tipe==='Liabilitas'&&c>=2700)return;
    var z=function(o2){return o2?(o2.d-o2.k):0},d=z(b1[k])-z(b0[k]);
    var eff=a.tipe==='Aset'?-d:d*-1*-1;if(a.tipe==='Liabilitas')eff=-d;
    if(Math.round(eff)===0)return;
    out.push({l:(a.tipe==='Aset'?(eff<0?'Kenaikan ':'Penurunan '):(eff>0?'Kenaikan ':'Penurunan '))+a.nama.charAt(0).toLowerCase()+a.nama.slice(1),v:eff});
  });
  var sub=sumArr(out,function(x){return x.v}),res=cash.op-sub;
  if(Math.abs(res)>=1)out.push({l:'Penyesuaian lainnya (selisih klasifikasi, mis. pajak penghasilan dan bunga)',v:res});
  return out;
}
function rKasP118(D,o){
  var st=p118State(),pr=p118Prior(o),hp=!!pr,rep=R('aruskas','Laporan Arus Kas (PSAK 118)',perLabel(o)),rw=p118Row(hp);
  var c1=p118Cash(D,o.from,o.to),c0=hp?p118Cash(D,pr.from,pr.to):{cat:{op:{},inv:{},fin:{}},begin:0,op:0,inv:0,fin:0,net:0};
  var rows=[];
  function blk(name,key){
    var ks={};Object.keys(c1.cat[key]).concat(Object.keys(c0.cat[key])).forEach(function(k){ks[k]=1});
    rows.push({c:hp?[name,'','']:[name,''],b:1,fill:1});
    var l=Object.keys(ks).sort();if(!l.length)rows.push(rw('Tidak ada transaksi',0,0,{ind:1}));
    l.forEach(function(k){var a=c1.cat[key][k]||0,b2=c0.cat[key][k]||0;rows.push(rw(k+((a||b2)>=0?' (penerimaan)':' (pembayaran)'),a,b2,{ind:1}))});
    rows.push(rw('Arus kas bersih dari '+name.toLowerCase(),c1[key],c0[key],{b:1,rule:1}));
  }
  blk('Aktivitas operasi','op');blk('Aktivitas investasi','inv');blk('Aktivitas pendanaan','fin');
  rows.push(rw('KENAIKAN (PENURUNAN) KAS DAN SETARA KAS',c1.net,c0.net,{b:1,rule:1,fill:1}));
  rows.push(rw('Kas dan setara kas awal periode',c1.begin,c0.begin));
  rows.push(rw('KAS DAN SETARA KAS AKHIR PERIODE',c1.begin+c1.net,c0.begin+c0.net,{b:1,rule:1,fill:1}));
  rep.sections.push(SEC('Arus kas (metode langsung)',p118Heads(o,hp,pr),hp?['l','r','r']:['l','r'],hp?[5,2.1,2.1]:[5,2.4],rows));
  var pl1=p118PL(D,o.from,o.to,st),i1=p118Ind(D,o.from,o.to,pl1,c1),i0=hp?p118Ind(D,pr.from,pr.to,p118PL(D,pr.from,pr.to,st),c0):[],m={},ord=[];
  i1.concat(i0).forEach(function(x){if(!m[x.l]){m[x.l]={l:x.l,a:0,b:0};ord.push(m[x.l])}});i1.forEach(function(x){m[x.l].a=x.v});i0.forEach(function(x){m[x.l].b=x.v});
  var ir=ord.map(function(x,i){return rw(x.l,x.a,x.b,i===0?{b:1}:{ind:1})});
  ir.push(rw('Arus kas bersih dari aktivitas operasi',c1.op,c0.op,{b:1,rule:1,fill:1}));
  rep.sections.push(SEC('Rekonsiliasi dari laba operasi ke arus kas operasi (metode tidak langsung)',p118Heads(o,hp,pr),hp?['l','r','r']:['l','r'],hp?[5,2.1,2.1]:[5,2.4],ir));
  var b=glBal(D.jurnal,null,o.to),gl=0;Object.keys(CASHK).forEach(function(k){gl+=b[k]?b[k].d-b[k].k:0});
  rep.notes.push(Math.abs(gl-(c1.begin+c1.net))<1?'Saldo akhir cocok dengan kas dan bank di buku besar.':'Selisih terhadap buku besar '+fmtN(gl-(c1.begin+c1.net))+'.');
  rep.notes.push('Menurut PSAK 118 yang mengubah PSAK 207, rekonsiliasi tidak langsung dimulai dari laba operasi. Bunga dan dividen diterima disajikan di investasi, bunga dan dividen dibayar di pendanaan. Pajak penghasilan dibayar di operasi.');
  return rep;
}
/* ---------- Perubahan ekuitas ---------- */
function p118Eq(D,from,to){
  var am=acctMap(D.akun),b0=from?glBal(D.jurnal,null,from):{},bp=glBal(D.jurnal,from,to),st=p118State();
  function eq(b){var m=0,s=0,l=0;Object.keys(b).forEach(function(k){var a=acct(am,k);if(a.tipe!=='Ekuitas')return;var v=nat(a,b[k]);if(k==='3100')m+=v;else if(k==='3200')s+=v;else l+=v});return[m,s,l]}
  function cum(b){var p=0;Object.keys(b).forEach(function(k){var a=acct(am,k),v=nat(a,b[k]);if(a.tipe==='Pendapatan')p+=v;else if(a.tipe==='HPP'||a.tipe==='Beban')p-=v});return p}
  var o0=eq(b0),mv=eq(bp),lab=cum(bp);o0[1]+=cum(b0);
  return{open:o0,lab:lab,mv:mv};
}
function rEkuitasP118(D,o){
  var rep=R('ekuitas','Laporan Perubahan Ekuitas (PSAK 118)',perLabel(o)),pr=p118Prior(o);
  function blk(title,from,to){
    var E=p118Eq(D,from,to),T=function(a){return a[0]+a[1]+a[2]},rows=[];
    function r(l,a,b2,c,f){var x={c:[l,fmtN(a),fmtN(b2),fmtN(c),fmtN(a+b2+c)]};if(f)for(var k in f)x[k]=f[k];return x}
    rows.push(r('Saldo awal',E.open[0],E.open[1],E.open[2],{b:1}));
    rows.push(r('Laba (rugi) periode berjalan',0,E.lab,0,{ind:1}));
    rows.push(r('Penghasilan komprehensif lain',0,0,0,{ind:1}));
    rows.push(r('Setoran modal dan perubahan modal disetor',E.mv[0],0,0,{ind:1}));
    rows.push(r('Dividen dan perubahan saldo laba lainnya',0,E.mv[1],0,{ind:1}));
    rows.push(r('Perubahan ekuitas lainnya',0,0,E.mv[2],{ind:1}));
    rows.push(r('Saldo akhir',E.open[0]+E.mv[0],E.open[1]+E.lab+E.mv[1],E.open[2]+E.mv[2],{b:1,rule:1,fill:1}));
    return SEC(title,['Keterangan','Modal disetor','Saldo laba','Ekuitas lainnya','Total'],['l','r','r','r','r'],[4,1.8,1.8,1.8,1.8],rows);
  }
  rep.sections.push(blk('Periode berjalan',o.from,o.to));
  if(pr)rep.sections.push(blk('Periode pembanding ('+p118Lbl(pr)+')',pr.from,pr.to));
  rep.notes.push('Saldo laba mencakup akun 3200 dan akumulasi laba rugi yang belum ditutup. Akun 3100 dianggap modal disetor, ekuitas lain masuk kolom Ekuitas lainnya.');
  return rep;
}
/* ---------- Catatan PSAK 118: beban menurut sifat dan ukuran kinerja tetapan manajemen ---------- */
function p118Nat(pl){
  function s(re){return sumArr(pl.op.beb.concat(pl.op.hpp).filter(function(x){return re.test(x.nama)}),function(x){return x.v})}
  return[['Beban imbalan kerja (gaji, tunjangan, THR)',s(/gaji|tunjangan|thr|pesangon|imbalan/i)],['Penyusutan aset tetap',s(/penyusutan/i)],['Amortisasi',s(/amortisasi/i)],['Kerugian penurunan nilai',s(/penurunan nilai/i)],['Penghapusan nilai persediaan (selisih persediaan)',s(/selisih persediaan|penghapusan persediaan|persediaan usang/i)]];
}
function p118Mpm(D,o,pl){
  var st=p118State(),tf=(S.tax&&S.tax.pphBadan||22)/100,L=[],dep=sumArr(pl.op.beb.filter(function(x){return/penyusutan|amortisasi/i.test(x.nama)}),function(x){return x.v}),pel=sumArr(pl.op.beb.filter(function(x){return/pelepasan aset/i.test(x.nama)}),function(x){return x.v});
  function rec(nm,def,adj){
    var rows=[{c:['Laba (rugi) operasi (subtotal PSAK 118 yang paling sebanding)',fmtN(pl.lo),'0','0'],b:1}];
    adj.forEach(function(a){rows.push({c:[a[0],fmtN(a[1]),fmtN(-Math.round(a[1]*tf)),'0'],ind:1})});
    var tot=pl.lo+sumArr(adj,function(a){return a[1]});
    rows.push({c:[nm,fmtN(tot),fmtN(-Math.round((tot-pl.lo)*tf)),'0'],b:1,rule:1,fill:1});
    L.push({nm:nm,def:def,rows:rows});
  }
  if(st.mpm.ebitda)rec('EBITDA','Laba operasi sebelum penyusutan dan amortisasi.',[['Penyusutan dan amortisasi',dep]]);
  if(st.mpm.adj)rec('Laba operasi disesuaikan','Laba operasi tanpa rugi (laba) pelepasan aset tetap, yang dianggap tidak berulang.',[['Rugi (laba) pelepasan aset tetap',pel]]);
  return L;
}
function rCatatanP118(D,o){
  var st=p118State(),pr=p118Prior(o),hp=!!pr,rep=R('psakcatatan','Catatan PSAK 118: Beban Menurut Sifat dan UKTM',perLabel(o)),c1=p118PL(D,o.from,o.to,st),c0=hp?p118PL(D,pr.from,pr.to,st):null,n1=p118Nat(c1),n0=c0?p118Nat(c0):null;
  var rows=n1.map(function(x,i){return hp?{c:[x[0],fmtN(x[1]),fmtN(n0[i][1])]}:{c:[x[0],fmtN(x[1])]}});
  rows.push(hp?{c:['Beban pokok penjualan (fungsi)',fmtN(c1.hpp),fmtN(c0.hpp)]}:{c:['Beban pokok penjualan (fungsi)',fmtN(c1.hpp)]});
  rows.push(hp?{c:['Total beban operasi menurut sifat',fmtN(c1.beb),fmtN(c0.beb)],b:1,rule:1}:{c:['Total beban operasi menurut sifat',fmtN(c1.beb)],b:1,rule:1});
  rep.sections.push(SEC('A. Rincian beban operasi',p118Heads(o,hp,pr,'Pos'),hp?['l','r','r']:['l','r'],hp?[5,2.1,2.1]:[5,2.4],rows));
  var M=p118Mpm(D,o,c1);
  if(M.length)M.forEach(function(m){rep.sections.push(SEC('B. Ukuran kinerja tetapan manajemen: '+m.nm,['Rekonsiliasi','Jumlah','Efek pajak penghasilan','Efek kepentingan nonpengendali'],['l','r','r','r'],[5,1.8,1.8,1.8],m.rows))});
  else rep.sections.push(SEC('B. Ukuran kinerja tetapan manajemen',['Keterangan'],['l'],[8],[{c:['Entitas belum menetapkan ukuran kinerja tetapan manajemen untuk diungkapkan. Aktifkan di Pengaturan > PSAK 118 bila ukuran seperti EBITDA dikomunikasikan di luar laporan keuangan.']}]));
  rep.sections.push(SEC('C. Klasifikasi kategori laba rugi',['Kategori','Jumlah (Rp)'],['l','r'],[5,2.4],[{c:['Laba (rugi) operasi',fmtN(c1.lo)]},{c:['Investasi',fmtN(c1.invv)]},{c:['Pendanaan',fmtN(c1.finv)]},{c:['Pajak penghasilan',fmtN(c1.pjkv)]},{c:['Operasi yang dihentikan',fmtN(c1.disv)]},{c:['Laba (rugi) periode berjalan',fmtN(c1.lt)],b:1,rule:1}]));
  M.forEach(function(m){rep.notes.push(m.nm+': '+m.def+' Dikomunikasikan di luar laporan keuangan; dasar penyajian dan rekonsiliasi ke subtotal PSAK 118 ada pada tabel B.')});
  rep.notes.push('Beban pokok penjualan disajikan menurut fungsi, sehingga PSAK 118 mensyaratkan rincian penyusutan, amortisasi, imbalan kerja, penurunan nilai, dan penghapusan persediaan dalam satu catatan, yaitu tabel A.');
  rep.notes.push('Efek pajak dihitung dengan tarif PPh Badan '+(S.tax&&S.tax.pphBadan||22)+'% dan bersifat perkiraan. UKTM wajib diungkapkan hanya bila ukuran itu dipakai dalam komunikasi publik di luar laporan keuangan.');
  return rep;
}
/* ---------- Laporan keuangan lengkap ---------- */
function rLkPsak(D,o){
  var rep=R('lkpsak','Laporan Keuangan Lengkap (PSAK 118)',perLabel(o)),parts=[['Laporan Posisi Keuangan',rNeracaP118(D,o)],['Laporan Laba Rugi',rLabaP118(D,o)],['Laporan Perubahan Ekuitas',rEkuitasP118(D,o)],['Laporan Arus Kas',rKasP118(D,o)],['Catatan atas Laporan Keuangan',rCatatanP118(D,o)]];
  parts.forEach(function(p,pi){p[1].sections.forEach(function(s,i){var c={heading:(i===0?p[0]:p[0]+': '+s.heading),head:s.head,align:s.align,widths:s.widths,rows:s.rows,newPage:i===0&&pi>0};rep.sections.push(c)})});
  rep.notes.push('Terdiri atas posisi keuangan, laba rugi, perubahan ekuitas, arus kas, dan catatan sesuai PSAK 118. Disusun dari sheet Jurnal. Pengungkapan kebijakan akuntansi dan catatan naratif perlu dilengkapi manajemen.');
  rep.kpis=lkKpis(rep);
  parts.slice(0,4).forEach(function(p){p[1].notes.forEach(function(n){if(rep.notes.indexOf(n)<0)rep.notes.push(p[0]+': '+n)})});
  return rep;
}
/* ---------- Pengaturan > PSAK 118 ---------- */
function viewSetPsak(){
  var st=p118State(),am=(S.data.akun&&S.data.akun.length?S.data.akun:defaultAkun()).filter(function(a){return a.tipe==='Pendapatan'||a.tipe==='Beban'}).sort(function(a,b){return a.kode<b.kode?-1:1});
  var cols=[{k:'k',l:'Kode',v:function(x){return x.kode},nw:1},{k:'n',l:'Akun',v:function(x){return x.nama}},{k:'t',l:'Jenis',v:function(x){return x.tipe},nw:1},{k:'a',l:'Otomatis',v:function(x){return p118Auto(x)},f:function(x){var c=p118Auto(x);return esc(P118_KAT.filter(function(q){return q[0]===c})[0][1])},nw:1},
    {k:'c',l:'Kategori',ns:1,v:function(){return''},f:function(x){var cur=st.kat[x.kode]||'';return'<select id="psk_'+esc(x.kode)+'" aria-label="Kategori '+esc(x.nama)+'"><option value="">Otomatis</option>'+P118_KAT.map(function(q){return'<option value="'+q[0]+'"'+(cur===q[0]?' selected':'')+'>'+q[1]+'</option>'}).join('')+'</select>'}}];
  var f='<section class="card s12"><h2>Pengaturan penyajian PSAK 118</h2><form class="form-grid" id="psakF" data-form="psakF">'+
    sel('pskUtama','Aktivitas utama entitas','<option value=""'+(st.utama?'':' selected')+'>Tidak memiliki aktivitas utama berinvestasi atau memberi pembiayaan</option><option value="invest"'+(st.utama==='invest'?' selected':'')+'>Berinvestasi pada aset sebagai aktivitas utama</option><option value="biaya"'+(st.utama==='biaya'?' selected':'')+'>Memberi pembiayaan kepada pelanggan sebagai aktivitas utama</option>','wide')+
    '<fieldset class="wide chks"><legend>Ukuran kinerja tetapan manajemen (UKTM) yang dikomunikasikan di luar laporan keuangan</legend><label><input type="checkbox" id="pskEbitda"'+(st.mpm.ebitda?' checked':'')+'> EBITDA</label> <label><input type="checkbox" id="pskAdj"'+(st.mpm.adj?' checked':'')+'> Laba operasi disesuaikan (tanpa rugi atau laba pelepasan aset)</label></fieldset>'+
    '<div class="wide"><h3 style="font-size:14px;margin:8px 0">Kategori akun laba rugi</h3>'+table('psakkat',cols,am,{nosort:true,empty:'Belum ada akun pendapatan atau beban.'})+'</div>'+
    '<button class="btn primary" type="submit"'+(S.busy?' disabled':'')+'>Simpan pengaturan</button></form><p class="hint" style="margin-top:10px">PSAK 118 berlaku untuk periode yang dimulai pada atau setelah 1 Januari 2027, dan boleh diterapkan lebih awal. Operasi adalah kategori sisa. Investasi mencakup hasil bunga, dividen, dan aset yang menghasilkan imbal hasil terpisah; pendanaan mencakup beban atas pinjaman. Selisih kurs mengikuti kategori pos asalnya. Penilaian aktivitas utama berbasis fakta, jadi konsultasikan dengan akuntan Anda. Akun baru untuk bunga dan pajak ada di bagan akun: 4800, 6980, dan 6990 (tambahkan di menu Akun bila bagan akun Anda sudah ada sebelumnya).</p><p class="msg'+(S.msg.psakF&&S.msg.psakF.err?' err':'')+'" data-for="psakF" style="margin-top:8px">'+esc(S.msg.psakF?S.msg.psakF.t:'')+'</p></section>';
  return'<div class="grid">'+f+'</div>';
}
function onPsak(){
  var kat={};(S.data.akun&&S.data.akun.length?S.data.akun:defaultAkun()).forEach(function(a){var el=$('psk_'+a.kode);if(el&&el.value)kat[a.kode]=el.value});
  var o={kat:kat,utama:v('pskUtama'),mpm:{ebitda:$('pskEbitda').checked?1:0,adj:$('pskAdj').checked?1:0}};
  saveSettings('psakF',{psak118:JSON.stringify(o)},'Pengaturan PSAK 118 disimpan.');
}
