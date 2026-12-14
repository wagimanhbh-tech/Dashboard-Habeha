/* ---------- Monitoring Paket: halaman Statistik (Ringkasan Pengiriman, Analisis Retur, Seller Insight, Customer Insight) ---------- */
var PSX_SEC=[['ring','Ringkasan Pengiriman'],['retur','Analisis Retur'],['sell','Seller Insight'],['cust','Customer Insight']];
var PSX_IC={
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  box:'<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  truck:'<path d="M2 6h11v10H2zM13 9h5l3 3v4h-8"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  wallet:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M16 14.5h2"/>',
  check:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12.5l3 3 5-6"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
  alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
  xcirc:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
  sad:'<circle cx="12" cy="12" r="9"/><path d="M8.5 16c1-1.3 2.2-2 3.5-2s2.5.7 3.5 2M9 9.5v.5M15 9.5v.5"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H4v1a4 4 0 004 4M16 6h4v1a4 4 0 01-4 4M12 13v4M8 20h8M9 17h6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cash:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v.5M18 14v.5"/>',
  warn:'<path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5M12 18v.5"/>',
  trend:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 010 6.8M18 14.3c2.2.7 3.5 2.6 3.5 5.7"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  repeat:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 01-3 3H3"/>'
};
function psxIc(n,tone){return'<span class="psx-ic" style="--tc:var(--p-'+tone+')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+PSX_IC[n]+'</svg></span>'}
function psxSec(){
  var s=nxS();
  if(!s.psx){s.psx={ring:1,retur:1,sell:1,cust:1};try{var o=JSON.parse(localStorage.getItem('dasbor.psx')||'null');if(o&&typeof o==='object')PSX_SEC.forEach(function(x){if(o[x[0]]===0||o[x[0]]===1)s.psx[x[0]]=o[x[0]]})}catch(e){}}
  return s.psx;
}
function psxToggle(k){var s=psxSec();s[k]=s[k]?0:1;try{localStorage.setItem('dasbor.psx',JSON.stringify(s))}catch(e){}}
function psxP(v){return(Math.round(v*100)/100).toLocaleString('id-ID',{maximumFractionDigits:2})+'%'}
function psxR(a,b){return b?a/b*100:0}
function psxDays(v){return v==null?'-':(Math.round(v*100)/100).toLocaleString('id-ID',{maximumFractionDigits:2})+' hari'}
function psxInstan(p){return/express|instan|instant|same\s*day|sameday|kilat/i.test(String(p.layanan||''))}
function psxCodMap(){var m={};(S.data.penjualan||[]).forEach(function(x){if(x.faktur&&m[x.faktur]===undefined)m[x.faktur]=x.metode==='COD'});return m}
function psxNilaiCod(list,cm){var seen={},t=0;list.forEach(function(p){if(p.faktur&&cm[p.faktur]&&!seen[p.faktur]){seen[p.faktur]=1;(S.data.penjualan||[]).forEach(function(x){if(x.faktur===p.faktur)t+=x.total||0})}});return t}
function psxCalc(list,cm,r){
  var c={n:list.length,reg:0,inst:0,cod:0,non:0,terima:0,retur:0,masalah:0,proses:0,belum:0,codGagal:0,ongkir:0,hari:0,nHari:0,list:list,st:{belum:[],proses:[],terima:[],masalah:[],retur:[]}};
  list.forEach(function(p){
    var cod=!!cm[p.faktur],ins=psxInstan(p);
    if(ins)c.inst++;else c.reg++;
    if(cod)c.cod++;else c.non++;
    c.ongkir+=p.ongkir||0;
    var k=p.status==='Diterima'?'terima':p.status==='Retur'?'retur':p.status==='Bermasalah'?'masalah':p.status==='Dikemas'?'belum':'proses';
    c[k]++;
    c.st[k].push({cod:cod,ins:ins});
    if(cod&&(p.status==='Retur'||p.status==='Bermasalah'))c.codGagal++;
    if(p.status==='Diterima'){var h=pkHari(p);if(h!=null&&h>=0){c.hari+=h;c.nHari++}}
  });
  c.codVal=psxNilaiCod(list,cm);
  c.batal=(S.data.pesanan||[]).filter(function(x){return/batal|cancel/i.test(String(x.status||''))&&x.tgl&&(!r[0]||x.tgl>=r[0])&&(!r[1]||x.tgl<r[1])}).length;
  c.rSukses=psxR(c.terima,c.n);c.rRetur=psxR(c.retur,c.n);c.rKendala=psxR(c.masalah,c.n);c.rBatal=psxR(c.batal,c.n+c.batal);c.rCodGagal=psxR(c.codGagal,c.cod);
  return c;
}
function psxData(){
  var r=range(),cm=psxCodMap(),all=pkAll();
  var list=all.filter(function(p){return inR(p.tgl,r)}),cur=psxCalc(list,cm,r),prev=null,pr=null;
  if(r[0]){var len=Math.max(1,Math.round((r[1]-r[0])/864e5));pr=[addDays(r[0],-len),r[0]];prev=psxCalc(all.filter(function(p){return inR(p.tgl,pr)}),cm,pr)}
  return{r:r,cm:cm,all:all,cur:cur,prev:prev,ML:pkMasalah(S.data,r[0],r[1],S.fx.kurir)};
}
/* perubahan dibanding periode sebelumnya. mode rel: selisih persen; pp: selisih poin persen. good: arah yang baik (up atau down) */
function psxDelta(cur,prev,mode,good){
  if(prev==null)return'';
  var d=mode==='rel'?(prev?(cur-prev)/prev*100:null):cur-prev;
  if(d==null||!isFinite(d))return'';
  if(Math.abs(d)<0.005)return'<span class="psx-d n">0%</span>';
  var up=d>0,ok=(good==='up')===up;
  return'<span class="psx-d '+(ok?'ok':'bad')+'" title="Dibanding periode sebelumnya">'+(up?'↑':'↓')+' '+psxP(Math.abs(d))+'</span>';
}
function psxCell(ic,tone,label,val,delta,sub,chipTxt){
  return'<div class="psx-cell">'+psxIc(ic,tone)+'<div class="psx-cb"><div class="psx-cl">'+esc(label)+'</div><div class="psx-cv">'+val+(delta||'')+'</div>'+(sub?'<div class="psx-cs">'+sub+'</div>':'')+'</div>'+(chipTxt?'<span class="psx-pill">'+esc(chipTxt)+'</span>':'')+'</div>';
}
function psxStrip(cells,n){return'<div class="psx-strip" style="--n:'+(n||cells.length)+'">'+cells.join('')+'</div>'}
function psxHead(t,ic,note,chip){return'<div class="psx-h"><h2>'+psxIc(ic,'purple')+'<span>'+esc(t)+'</span></h2><span class="psx-hn">'+(note?'<i>'+esc(note)+'</i>':'')+(chip?'<i class="on">'+esc(chip)+'</i>':'')+'</span></div>'}
function psxDonut(items,center,sub){
  items=items.filter(function(x){return x.v>0}).sort(function(a,b){return b.v-a.v});
  var tot=sum(items,function(x){return x.v});
  if(!tot)return'<p class="empty">Belum ada data pada periode ini.</p>';
  var r=54,C=2*Math.PI*r,acc=0,seg='',lg='';
  items.forEach(function(x,i){
    var f=x.v/tot,len=f*C,col='var(--p-d'+(i%8+1)+')',gap=items.length>1?1.5:0;
    seg+='<circle cx="75" cy="75" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="20" stroke-dasharray="'+Math.max(0,len-gap).toFixed(2)+' '+(C-Math.max(0,len-gap)).toFixed(2)+'" stroke-dashoffset="'+(-acc).toFixed(2)+'" transform="rotate(-90 75 75)" data-tip="'+esc(x.l+'\n'+x.v+' ('+psxP(f*100)+')')+'"/>';
    lg+='<li><i style="background:'+col+'"></i><span>'+esc(x.l)+'</span><b>'+x.v+'<em>'+psxP(f*100)+'</em></b></li>';
    acc+=len;
  });
  return'<div class="psx-dn"><svg viewBox="0 0 150 150" role="img" aria-label="'+esc(sub||'')+'">'+seg+'<text class="ct" x="75" y="77">'+esc(center)+'</text><text class="cs" x="75" y="92">'+esc(sub||'')+'</text></svg><ul class="psx-lg">'+lg+'</ul></div>';
}
function psxShort(t,n){t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1)+'…':t}
function psxGroup(arr,keyFn){var g={};arr.forEach(function(x){var k=keyFn(x);g[k]=(g[k]||0)+1});return Object.keys(g).map(function(k){return{l:k,v:g[k]}})}

/* ---- 1. Ringkasan Pengiriman ---- */
function psxRing(D){
  var c=D.cur,p=D.prev,pv=function(k){return p?p[k]:null};
  var row1=psxStrip([
    psxCell('grid','purple','Total Pengiriman',nf.format(c.n),psxDelta(c.n,pv('n'),'rel','up')),
    psxCell('box','purple','Paket Reguler',nf.format(c.reg),'','',psxP(psxR(c.reg,c.n))),
    psxCell('truck','purple','Paket Instan',nf.format(c.inst),'','',psxP(psxR(c.inst,c.n))),
    psxCell('tag','purple','COD',nf.format(c.cod),'',c.cod?esc(rp(c.codVal)):'',psxP(psxR(c.cod,c.n))),
    psxCell('wallet','purple','Non COD',nf.format(c.non),'','',psxP(psxR(c.non,c.n)))
  ],5);
  var row2=psxStrip([
    psxCell('check','green','Tingkat Keberhasilan',psxP(c.rSukses),psxDelta(c.rSukses,p?p.rSukses:null,'pp','up')),
    psxCell('undo','orange','Tingkat Retur',psxP(c.rRetur),psxDelta(c.rRetur,p?p.rRetur:null,'pp','down')),
    psxCell('alert','red','Tingkat Kendala',psxP(c.rKendala),psxDelta(c.rKendala,p?p.rKendala:null,'pp','down')),
    psxCell('xcirc','grey','Dibatalkan',psxP(c.rBatal),psxDelta(c.rBatal,p?p.rBatal:null,'pp','down'),c.batal?c.batal+' pesanan dibatalkan':''),
    psxCell('sad','yellow','Tingkat Kegagalan COD',psxP(c.rCodGagal),psxDelta(c.rCodGagal,p?p.rCodGagal:null,'pp','down'),c.cod?c.codGagal+' dari '+c.cod+' paket COD':'')
  ],5);
  var defs=[['belum','Belum di Ekspedisi','Dikemas',0],['proses','Proses Pengiriman','Dikirim atau Transit',0],['terima','Sampai Tujuan','Diterima',1],['masalah','Kendala Pengiriman','Gagal antar',2],['retur','Retur','Retur',2],['batal','Dibatalkan','Pesanan batal',3]];
  var cells=defs.map(function(d){
    var k=d[0],arr=k==='batal'?[]:c.st[k],n=k==='batal'?c.batal:arr.length,cod=arr.filter(function(x){return x.cod}).length,ins=arr.filter(function(x){return x.ins}).length;
    var tone=d[3]===1?'ok':d[3]===2?'bad':'n',base=k==='batal'?c.n+c.batal:c.n;
    var mini=function(l,v){return'<div><span>'+l+'</span><b>'+(n&&k!=='batal'?psxP(v):'-')+'</b></div>'};
    return'<div class="psx-st"><div class="psx-cl">'+esc(d[1])+'</div><div class="psx-cv">'+nf.format(n)+' <span class="psx-pill '+tone+'">'+psxP(psxR(n,base))+'</span></div><div class="psx-mini">'+mini('COD',psxR(cod,n))+mini('Non-COD',psxR(n-cod,n))+mini('Reguler',psxR(n-ins,n))+mini('Instan',psxR(ins,n))+'</div></div>';
  });
  return'<section class="psx-card" id="psx-ring">'+psxHead('Ringkasan Pengiriman','grid',periodName(),'Tanggal Kirim')+row1+'<h3>Indikator Kualitas Pengiriman</h3>'+row2+'<h3>Status Pengiriman</h3><div class="psx-strip psx-six">'+cells.join('')+'</div></section>';
}

/* ---- 2. Analisis Retur ---- */
function psxRetur(D){
  var c=D.cur,rets=c.list.filter(function(p){return p.status==='Retur'}),cm=D.cm;
  var cod=rets.filter(function(p){return cm[p.faktur]}).length,non=rets.length-cod,biaya=sum(rets,function(p){return p.ongkir||0});
  var strip=psxStrip([
    psxCell('undo','red','Total Retur',nf.format(rets.length),'','<span>'+psxP(psxR(rets.length,c.n))+' dari seluruh pengiriman</span>'),
    psxCell('cash','orange','Biaya Retur',esc(rp(biaya)),'','<span>'+esc(rp(rets.length?biaya/rets.length:0))+' / paket retur</span>'),
    psxCell('cash','red','Retur COD',psxP(psxR(cod,c.cod)),'','<span>'+cod+' paket retur COD</span>'),
    psxCell('wallet','red','Retur Non-COD',psxP(psxR(non,c.non)),'','<span>'+non+' paket retur Non-COD</span>')
  ],4);
  var ML=D.ML,gagal=ML.filter(function(x){return x.hasil==='Masih gagal antar'}),ulang=ML.filter(function(x){return x.hasil==='Pengiriman ulang'}).length;
  var tunggu=gagal.filter(function(x){return!x.followed}).length,potensi=gagal.filter(function(x){return diffDays(TODAY,x.tglGagal)>=3}).length;
  var umur=ML.length?sum(ML,function(x){return diffDays(x.p.status==='Diterima'&&x.p.tglTerima?x.p.tglTerima:TODAY,x.tglGagal)})/ML.length:0;
  var gp='<div class="psx-gagal"><div class="psx-gh"><h3>Gagal Antar <span class="psx-tag">Berpotensi Retur</span></h3><span class="psx-hn"><i>'+ML.length+' paket · umur rata-rata '+(Math.round(umur*100)/100).toLocaleString('id-ID')+' hari</i><i class="on">Tanggal Dibuat</i></span></div>'+
    '<p class="hint">Paket gagal antar dalam periode laporan. Potensi retur adalah klasifikasi aturan (masih gagal antar tiga hari atau lebih), bukan prediksi hasil pengiriman.</p>'+
    '<div class="psx-g3"><div class="psx-mc">'+psxIc('truck','grey')+'<div><div class="psx-cl">Dijadwalkan kirim ulang</div><div class="psx-cv">'+ulang+'</div></div></div>'+
    '<div class="psx-mc">'+psxIc('truck','grey')+'<div><div class="psx-cl">Menunggu konfirmasi penjual</div><div class="psx-cv">'+tunggu+'</div></div></div>'+
    '<div class="psx-mc">'+psxIc('alert','red')+'<div><div class="psx-cl">Memenuhi aturan potensi retur</div><div class="psx-cv">'+potensi+'</div></div></div></div></div>';
  var sebab=psxGroup(ML,function(x){return psxShort(x.alasan||'Tanpa alasan dicatat',46)});
  var lac={};(S.data.lacak||[]).forEach(function(l){if(l.status==='Retur'&&l.ket)lac[l.resi]=l.ket});
  var alasan=psxGroup(rets,function(p){return psxShort(lac[p.resi]||p.ket||'Lainnya',46)});
  var dn='<div class="psx-two"><section class="psx-sub"><h3>Penyebab Gagal Antar <span class="psx-hn"><i class="on">Tanggal Dibuat</i></span></h3>'+psxDonut(sebab,String(ML.length),'paket gagal antar')+'</section>'+
    '<section class="psx-sub"><h3>Alasan Retur</h3>'+psxDonut(alasan,String(rets.length),'paket retur')+'</section></div>';
  var kota={};c.list.forEach(function(p){var k=p.tujuan||'-',a=kota[k]||(kota[k]={k:k,n:0,r:0});a.n++;if(p.status==='Retur')a.r++});
  var kr=Object.keys(kota).map(function(k){return kota[k]}).filter(function(x){return x.r>0}).sort(function(a,b){return b.r-a.r||b.n-a.n}).slice(0,8);
  var kt=table('psxkota',[{k:'k',l:'Kota/Kabupaten',v:function(x){return x.k}},{k:'n',l:'Paket',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},{k:'r',l:'Retur',al:'r',n:1,v:function(x){return x.r},f:function(x){return'<b>'+x.r+'</b>'}},{k:'p',l:'% Retur',al:'r',n:1,v:function(x){return x.r/x.n},f:function(x){return psxP(psxR(x.r,x.n))}}],kr,{nosort:true,empty:'Tidak ada retur pada periode ini.'});
  return'<section class="psx-card" id="psx-retur">'+psxHead('Analisis Retur','undo',periodName(),'Tanggal Kirim')+strip+gp+dn+'<h3>Kota/Kabupaten Retur Tertinggi</h3>'+kt+'<p class="hint"><a href="#pkretur">Buka analisis retur lengkap</a> (per ekspedisi, kategori, brand, sales, dan marketplace).</p></section>';
}

/* ---- 3. Seller Insight ---- */
function psxKurir(D){
  var g={},cm=D.cm;
  D.cur.list.forEach(function(p){
    var k=p.kurir||'-',a=g[k]||(g[k]={k:k,n:0,ok:0,ret:0,mas:0,cod:0,codG:0,hari:0,nH:0,ong:0,kg:0,ls:{}});
    a.n++;a.ong+=p.ongkir||0;a.kg+=p.berat||0;
    if(p.status==='Diterima'){a.ok++;var h=pkHari(p);if(h!=null&&h>=0){a.hari+=h;a.nH++}}
    if(p.status==='Retur')a.ret++;
    if(p.status==='Bermasalah')a.mas++;
    if(cm[p.faktur]){a.cod++;if(p.status==='Retur'||p.status==='Bermasalah')a.codG++}
  });
  D.ML.forEach(function(x){var a=g[x.p.kurir||'-'];if(a)a.pernah=(a.pernah||0)+1});
  return Object.keys(g).map(function(k){var a=g[k];a.rs=psxR(a.ok,a.n);a.rr=psxR(a.ret,a.n);a.rk=psxR(a.pernah||a.mas,a.n);a.rc=a.cod?psxR(a.codG,a.cod):null;a.wk=a.nH?a.hari/a.nH:null;a.bk=a.n?a.ong/a.n:0;a.perKg=a.kg?a.ong/a.kg:0;return a}).sort(function(a,b){return b.n-a.n});
}
function psxSeller(D){
  var K=psxKurir(D),c=D.cur;
  if(!K.length)return'<section class="psx-card" id="psx-sell">'+psxHead('Seller Insight','trend',periodName(),'Tanggal Kirim')+'<p class="empty">Belum ada paket pada periode ini.</p></section>';
  var best=K.slice().sort(function(a,b){return b.rs-a.rs||b.n-a.n})[0],worst=K.slice().sort(function(a,b){return b.rr-a.rr||b.n-a.n})[0];
  var strip=psxStrip([
    psxCell('trophy','green','Ekspedisi Terbaik Periode Ini','<span class="psx-big">'+esc(best.k)+'</span>','','<span>'+psxP(best.rs)+' sukses · '+psxP(best.rr)+' retur</span>'),
    psxCell('clock','blue','Waktu Kirim Rata-rata','<span class="psx-big">'+psxDays(c.nHari?c.hari/c.nHari:null)+'</span>','','<span>Dari '+c.nHari+' paket diterima</span>'),
    psxCell('cash','purple','Total Biaya Kirim','<span class="psx-big">'+esc(rp(c.ongkir))+'</span>','','<span>'+nf.format(c.n)+' paket</span>'),
    psxCell('warn','orange','Rasio Retur Tertinggi','<span class="psx-big">'+(worst.ret?esc(worst.k):'-')+'</span>','','<span>'+(worst.ret?psxP(worst.rr)+' retur':'Belum ada retur')+'</span>')
  ],4);
  var cols=[{k:'k',l:'Ekspedisi',v:function(x){return x.k}},{k:'n',l:'Paket',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},
    {k:'s',l:'Sukses',n:1,v:function(x){return x.rs},f:function(x){return'<span class="'+(x.rs>=80?'psx-ok':'psx-bad')+'">'+psxP(x.rs)+'</span>'}},
    {k:'r',l:'Retur',n:1,v:function(x){return x.rr},f:function(x){return'<span class="'+(x.rr>0?'psx-bad':'')+'">'+psxP(x.rr)+'</span>'}},
    {k:'q',l:'Kendala',n:1,v:function(x){return x.rk},f:function(x){return psxP(x.rk)}},
    {k:'c',l:'COD Gagal',n:1,v:function(x){return x.rc==null?-1:x.rc},f:function(x){return x.rc==null?'-':psxP(x.rc)}},
    {k:'w',l:'Waktu Kirim',n:1,v:function(x){return x.wk==null?-1:x.wk},f:function(x){return psxDays(x.wk)}},
    {k:'b',l:'Biaya Kirim',n:1,v:function(x){return x.bk},f:function(x){return esc(rp(x.bk))+'<small class="dim"> / paket</small>'}}];
  var tb=table('psxkurir',cols,K,{nosort:true});
  var legend='<span class="psx-pill ok">Success Rate: '+psxP(c.rSukses)+'</span> <span class="psx-pill bad">RTS Rate: '+psxP(c.rRetur)+'</span>';
  var cols2=['var(--p-d1)','var(--p-d2)','var(--p-d3)','var(--p-d4)','var(--p-d5)','var(--p-d6)'];
  var top=K[0],bar='<div class="psx-stack">'+K.map(function(x,i){return'<i style="width:'+psxR(x.n,c.n).toFixed(2)+'%;background:'+cols2[i%6]+'" data-tip="'+esc(x.k+'\n'+x.n+' paket ('+psxP(psxR(x.n,c.n))+')')+'"></i>'}).join('')+'</div><ul class="psx-lg2">'+K.map(function(x,i){return'<li><i style="background:'+cols2[i%6]+'"></i><span>'+esc(x.k)+'</span><b>'+psxP(psxR(x.n,c.n))+'</b></li>'}).join('')+'</ul>';
  /* potensi hemat ongkir: ongkir per kg dibandingkan dengan ekspedisi termurah yang tingkat suksesnya minimal 80% */
  var okK=K.filter(function(x){return x.rs>=80&&x.kg>0&&x.n>=2}),cheap=okK.slice().sort(function(a,b){return a.perKg-b.perKg})[0],hemat=0;
  if(cheap)K.forEach(function(x){if(x.k!==cheap.k&&x.perKg>cheap.perKg)hemat+=(x.perKg-cheap.perKg)*x.kg});
  var save='<div class="psx-save">'+'<div class="psx-cl">Potensi Hemat Ongkir</div><div class="psx-big">'+(hemat>0?esc(rp(Math.round(hemat))):'-')+'</div><p class="hint">'+(hemat>0?'Perkiraan bila paket ekspedisi yang lebih mahal per kg memakai '+esc(cheap.k)+' ('+esc(rp(Math.round(cheap.perKg)))+' per kg, sukses '+psxP(cheap.rs)+'). Hanya perbandingan tarif, belum menghitung jangkauan wilayah.':'Estimasi belum tersedia untuk periode ini.')+'</p></div>';
  var kendala=K.slice().sort(function(a,b){return b.rk-a.rk})[0];
  var warn='<div class="psx-save w"><div class="psx-cl">Kendala Pengiriman Tertinggi</div><div class="psx-big">'+(kendala&&kendala.rk>0?esc(kendala.k):'-')+'</div><p class="hint">'+(kendala&&kendala.rk>0?psxP(kendala.rk)+' paketnya pernah gagal antar atau masih bermasalah.':'Tidak ada paket bermasalah pada periode ini.')+'</p></div>';
  return'<section class="psx-card" id="psx-sell">'+psxHead('Seller Insight','trend',periodName(),'Tanggal Kirim')+strip+'<div class="psx-h2"><h3>Perbandingan Ekspedisi</h3><span>'+legend+'</span></div>'+tb+
    '<h3>Insight Tambahan</h3><div class="psx-ins"><div class="psx-sub"><div class="psx-cl">Alokasi Paket per Ekspedisi</div><div class="psx-big">'+esc(top.k)+' '+psxP(psxR(top.n,c.n))+'</div>'+bar+'</div><div class="psx-side">'+save+warn+'</div></div></section>';
}

/* ---- 4. Customer Insight ---- */
function psxCust(D){
  var c=D.cur,first={};
  D.all.forEach(function(p){var k=p.pelanggan||'-';if(!first[k]||p.tgl<first[k])first[k]=p.tgl});
  var g={};
  c.list.forEach(function(p){
    var k=p.pelanggan||'-',a=g[k]||(g[k]={k:k,n:0,ok:0,ret:0,mas:0,ong:0,kota:{}});
    a.n++;a.ong+=p.ongkir||0;if(p.status==='Diterima')a.ok++;if(p.status==='Retur')a.ret++;if(p.status==='Bermasalah')a.mas++;a.kota[p.tujuan||'-']=(a.kota[p.tujuan||'-']||0)+1;
  });
  D.ML.forEach(function(x){var a=g[x.p.pelanggan||'-'];if(a)a.gagal=(a.gagal||0)+1});
  var P=Object.keys(g).map(function(k){return g[k]});
  if(!P.length)return'<section class="psx-card" id="psx-cust">'+psxHead('Customer Insight','users',periodName(),'Tanggal Kirim')+'<p class="empty">Belum ada paket pada periode ini.</p></section>';
  var r0=D.r[0],baru=P.filter(function(a){return r0&&first[a.k]&&first[a.k]>=r0}).length,ulang=r0?P.filter(function(a){return first[a.k]&&first[a.k]<r0||a.n>1}).length:P.filter(function(a){return a.n>1}).length;
  var berisiko=P.filter(function(a){return a.ret+(a.gagal||0)>0}).length;
  var strip=psxStrip([
    psxCell('users','purple','Pelanggan Aktif',nf.format(P.length),'','<span>Menerima paket pada periode ini</span>'),
    psxCell('user','green','Pelanggan Baru',r0?nf.format(baru):'-','','<span>'+(r0?'Paket pertamanya jatuh pada periode ini':'Pilih periode tertentu untuk melihatnya')+'</span>'),
    psxCell('repeat','blue','Pelanggan Berulang',nf.format(ulang),'','<span>'+psxP(psxR(ulang,P.length))+' dari pelanggan aktif</span>'),
    psxCell('warn','orange','Pelanggan Berisiko',nf.format(berisiko),'','<span>Pernah retur atau gagal antar</span>')
  ],4);
  var top=P.slice().sort(function(a,b){return b.n-a.n||b.ong-a.ong}).slice(0,8);
  var cols=[{k:'k',l:'Pelanggan',v:function(x){return x.k},f:function(x){var t=Object.keys(x.kota).sort(function(a,b){return x.kota[b]-x.kota[a]})[0];return'<b>'+esc(x.k)+'</b><br><small class="dim">'+esc(t||'')+'</small>'}},
    {k:'n',l:'Paket',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},
    {k:'s',l:'Sukses',al:'r',n:1,v:function(x){return x.ok},f:function(x){return psxP(psxR(x.ok,x.n))}},
    {k:'r',l:'Retur',al:'r',n:1,v:function(x){return x.ret},f:function(x){return x.ret?'<b class="psx-bad">'+x.ret+'</b>':'0'}},
    {k:'g',l:'Gagal antar',al:'r',n:1,v:function(x){return x.gagal||0},f:function(x){return x.gagal?'<b class="psx-bad">'+x.gagal+'</b>':'0'}},
    {k:'o',l:'Ongkir',al:'r',n:1,v:function(x){return x.ong},f:function(x){return esc(rp(x.ong))}}];
  var kota=psxGroup(c.list,function(p){return p.tujuan||'-'}).sort(function(a,b){return b.v-a.v}).slice(0,8),mx=kota.length?kota[0].v:1;
  var kb='<ul class="psx-hb">'+kota.map(function(x){return'<li><span>'+esc(x.l)+'</span><span class="tr"><i style="width:'+(x.v/mx*100).toFixed(1)+'%"></i></span><b>'+x.v+' <small class="dim">'+psxP(psxR(x.v,c.n))+'</small></b></li>'}).join('')+'</ul>';
  var risk=P.filter(function(a){return a.ret+(a.gagal||0)>0}).sort(function(a,b){return(b.ret+(b.gagal||0))-(a.ret+(a.gagal||0))}).slice(0,5);
  var rk=risk.length?'<ul class="psx-rk">'+risk.map(function(a){var hp=nxHpOf(a.k);return'<li><span><b>'+esc(a.k)+'</b><small class="dim">'+a.ret+' retur · '+(a.gagal||0)+' gagal antar</small></span>'+(hp?nxLink(nxWa(hp,'Halo '+a.k+', kami ingin memastikan paket Anda dapat diterima dengan baik. Mohon konfirmasi alamat dan nomor yang bisa dihubungi. Terima kasih.'),'WhatsApp'):'')+'</li>'}).join('')+'</ul>':'<p class="empty">Tidak ada pelanggan berisiko pada periode ini.</p>';
  return'<section class="psx-card" id="psx-cust">'+psxHead('Customer Insight','users',periodName(),'Tanggal Kirim')+strip+'<div class="psx-two"><section class="psx-sub"><h3>Pelanggan Teratas</h3>'+table('psxpel',cols,top,{nosort:true})+'</section><div class="psx-col"><section class="psx-sub"><h3>Kota/Kabupaten Tujuan Teratas</h3>'+kb+'</section><section class="psx-sub"><h3>Perlu Dihubungi</h3>'+rk+'</section></div></div><p class="hint"><a href="#pkplg">Buka rekap lengkap per pelanggan</a>.</p></section>';
}

function viewPkDash(){
  var D=psxData(),sec=psxSec(),all=D.all;
  var chk=PSX_SEC.map(function(s){return'<button type="button" class="psx-ck'+(sec[s[0]]?' on':'')+'" data-act="psx-sec" data-k="'+s[0]+'" role="checkbox" aria-checked="'+(sec[s[0]]?'true':'false')+'"><i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg></i>'+esc(s[1])+'</button>'}).join('');
  var head='<div class="psx-top"><h1>Statistik</h1><div class="psx-cks">'+chk+'</div><div class="psx-per"><span class="psx-pd">'+esc(periodName())+'</span>'+dlBtns('paket')+'</div></div>';
  var body=(sec.ring?psxRing(D):'')+(sec.retur?psxRetur(D):'')+(sec.sell?psxSeller(D):'')+(sec.cust?psxCust(D):'');
  if(!PSX_SEC.some(function(s){return sec[s[0]]}))body='<section class="psx-card"><p class="empty">Centang minimal satu bagian di atas untuk menampilkan statistik.</p></section>';
  var att=all.filter(function(p){return pkOpen(p)&&(pkTelat(p,TODAY)||p.status==='Bermasalah')});
  var perhatian='<section class="psx-card"><div class="psx-h"><h2>'+psxIc('alert','red')+'<span>Perlu perhatian</span></h2><span class="psx-hn"><i>'+att.length+' paket</i></span></div>'+(att.length?table('pkAtt',pkCols(true),att,{nosort:true}):'<p class="empty">Tidak ada paket terlambat atau bermasalah.</p>')+'</section>';
  return'<div class="psx">'+head+body+perhatian+'</div>';
}
