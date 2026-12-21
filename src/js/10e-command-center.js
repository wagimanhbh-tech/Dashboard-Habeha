/* ---------- Command Center: ringkasan eksekutif bergaya papan gelap (Ringkasan Executive > Command Center) ---------- */
var CC_COL=['var(--a1)','var(--a2)','var(--a3)','var(--a4)','var(--a5)','var(--a6)'];
function ccTarget(key){
  var p=mtState().plans[key];
  if(p&&p.basis){var B=mtActual(p.basis);return{t:Math.round(B.jual*(1+((p.pct&&p.pct.jual)||0)/100)),plan:true}}
  var pv=mtActual(mtPrev(key)).jual;return{t:pv,plan:false};
}
function ccData(){
  var D=S.data,Y=TODAY.getFullYear(),M0=TODAY.getMonth(),hasGL=D.jurnal.length>0,am=acctMap(D.akun),months=[],i;
  function jual(a,b){return sum(D.penjualan.filter(function(x){return x.status!=='Retur'&&x.tgl&&x.tgl>=a&&x.tgl<b}),function(x){return x.total})}
  function plOf(a,b){
    if(!hasGL)return null;
    var bal=glBal(D.jurnal,a,b),o={pend:0,hpp:0,beban:0,peny:0,mkt:0,gaji:0,lain:0};
    Object.keys(bal).forEach(function(k){var ac=acct(am,k),v=nat(ac,bal[k]);
      if(ac.tipe==='Pendapatan')o.pend+=v;else if(ac.tipe==='HPP')o.hpp+=v;
      else if(ac.tipe==='Beban'){o.beban+=v;if(k==='6500')o.peny+=v;else if(/^68/.test(k))o.mkt+=v;else if(k==='6100')o.gaji+=v;else o.lain+=v}});
    o.laba=o.pend-o.hpp-o.beban;return o;
  }
  var tYtd=0,jYtd=0,lYtd=0;
  for(i=0;i<12;i++){
    var a=new Date(Y,i,1),b=new Date(Y,i+1,1),started=i<=M0,tg=started?ccTarget(mtStr(a)).t:0,pl=started?plOf(a,b):null,jv=started?jual(a,b):0;
    months.push({l:EX_BLN[i],jual:jv,target:tg,laba:pl?pl.laba:null,on:i===M0,started:started});
    if(started){tYtd+=tg;jYtd+=jv;if(pl)lYtd+=pl.laba}
  }
  var cur=months[M0],prevM=M0>0?months[M0-1]:null,pm=plOf(new Date(Y,M0,1),new Date(Y,M0+1,1)),pmPrev=M0>0?plOf(new Date(Y,M0-1,1),new Date(Y,M0,1)):null;
  var ytd=plOf(new Date(Y,0,1),addDays(TODAY,1));
  var yEnd=new Date(Y-1,M0,TODAY.getDate()+1),jPrevYtd=jual(new Date(Y-1,0,1),yEnd);
  var bl=balAll(),kas=sum(cashAccts(D.akun),function(x){return balOf(bl,x.kode)});
  var kM=D.kas.filter(function(x){return x.tgl&&x.tgl>=new Date(Y,M0,1)&&x.tgl<=addDays(TODAY,1)}),kNet=sum(kM.filter(function(x){return x.jenis==='Masuk'}),function(x){return x.jumlah})-sum(kM.filter(function(x){return x.jenis==='Keluar'}),function(x){return x.jumlah});
  var ytdSales=D.penjualan.filter(function(x){return x.status!=='Retur'&&x.tgl&&x.tgl>=new Date(Y,0,1)&&x.tgl<=addDays(TODAY,1)});
  var plg={};ytdSales.forEach(function(x){if(x.pelanggan)plg[x.pelanggan]=1});
  var plg30={};D.penjualan.forEach(function(x){if(x.status!=='Retur'&&x.pelanggan&&x.tgl&&x.tgl>addDays(TODAY,-30)&&x.tgl<=addDays(TODAY,1))plg30[x.pelanggan]=1});
  var out=D.piutang.filter(function(p){return sisaPiut(p)>0}),pTot=sum(out,sisaPiut),pOdT=sum(out.filter(function(p){return late(p)>0}),sisaPiut);
  var rt=glCalc(D,{from:new Date(Y,M0,1),to:addDays(TODAY,1)}),rate=rt.tS?rt.tR/rt.tS:0;
  var aud=(typeof audRows==='function'?audRows():[]).filter(function(x){return x.status==='Terbuka'||x.status==='Dalam Tindak Lanjut'});
  var byK={},byW={};
  ytdSales.forEach(function(x){byK[x.kategori||'Lainnya']=(byK[x.kategori||'Lainnya']||0)+x.total;
    var w='Tidak diketahui';if(x.prov){PKP_PULAU.forEach(function(P){if(P[1].indexOf(x.prov)>=0)w=P[0]})}byW[w]=(byW[w]||0)+x.total});
  return{Y:Y,M0:M0,months:months,cur:cur,prevM:prevM,pm:pm,pmPrev:pmPrev,ytd:ytd,tYtd:tYtd,jYtd:jYtd,lYtd:lYtd,jPrevYtd:jPrevYtd,kas:kas,kNet:kNet,nPlg:Object.keys(plg).length,nPlg30:Object.keys(plg30).length,pTot:pTot,pOdT:pOdT,rate:rate,rt:rt,aud:aud,byK:byK,byW:byW,hasGL:hasGL,sc:exScore(exCtx())};
}
function ccDelta(a,b,lbl){
  if(!(b>0))return'<small class="cc-mut">'+esc(lbl||'belum ada pembanding')+'</small>';
  var d=(a-b)/b*100;return'<small class="'+(d>=0?'cc-up':'cc-dn')+'">'+(d>=0?'▲ ':'▼ ')+dec(Math.abs(d))+'% '+esc(lbl||'')+'</small>';
}
function ccTile(col,label,val,sub){return'<div class="cc-tile" style="--tc:'+col+'"><span class="cc-l">'+esc(label)+'</span><b class="cc-v">'+val+'</b>'+sub+'</div>'}
function ccTrend(d){
  var W=700,H=270,L=58,R=52,T=16,B=30,pw=W-L-R,ph=H-T-B,M=d.months;
  var mxL=Math.max.apply(null,M.map(function(m){return Math.max(m.jual,m.target)}).concat([1])),step=Math.pow(10,Math.floor(Math.log10(mxL)))/2;mxL=Math.ceil(mxL/step)*step;
  var lv=M.filter(function(m){return m.laba!=null}).map(function(m){return m.laba}),mxR=Math.max.apply(null,lv.concat([1])),mnR=Math.min.apply(null,lv.concat([0])),sr=Math.pow(10,Math.floor(Math.log10(Math.max(1,mxR-mnR))))/2;mxR=Math.ceil(mxR/sr)*sr;mnR=Math.floor(mnR/sr)*sr;if(mxR===mnR)mxR=mnR+1;
  var YL=function(v){return T+ph-v/mxL*ph},YR=function(v){return T+ph-(v-mnR)/(mxR-mnR)*ph},cw=pw/12,bw=Math.min(20,cw*.34),g='',bars='',pts=[];
  for(var k=0;k<=4;k++){var v=mxL*k/4,vr=mnR+(mxR-mnR)*k/4;g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+YL(v)+'" y2="'+YL(v)+'" class="cc-gl"/><text x="'+(L-6)+'" y="'+(YL(v)+3)+'" text-anchor="end" class="cc-ax">'+esc(rpShort(v).replace('Rp ',''))+'</text><text x="'+(W-R+6)+'" y="'+(YR(vr)+3)+'" class="cc-ax cc-axr">'+esc(rpShort(vr).replace('Rp ',''))+'</text>'}
  M.forEach(function(m,i){
    var cx=L+cw*(i+.5),tip=m.l+' '+d.Y+'\nPendapatan: '+rp(m.jual)+'\nTarget: '+(m.target?rp(m.target):'-')+(m.laba!=null?'\nLaba bersih: '+rp(m.laba):'')+(m.target?'\nCapaian: '+dec(m.jual/m.target*100)+'%':'');
    if(m.started){
      bars+='<rect x="'+(cx-bw-1)+'" y="'+YL(m.jual)+'" width="'+bw+'" height="'+Math.max(0,T+ph-YL(m.jual))+'" rx="2" class="cc-b1'+(m.on?' on':'')+'"/>';
      if(m.target)bars+='<rect x="'+(cx+1)+'" y="'+YL(m.target)+'" width="'+bw+'" height="'+Math.max(0,T+ph-YL(m.target))+'" rx="2" class="cc-b2"/>';
      if(m.laba!=null)pts.push([cx,YR(m.laba),m])
    }
    if(m.on)bars+='<text x="'+(cx-bw/2)+'" y="'+(YL(m.jual)-6)+'" text-anchor="middle" class="cc-bl">'+esc(dec(m.jual/1e6))+'</text>';
    bars+='<text x="'+cx+'" y="'+(H-10)+'" text-anchor="middle" class="cc-ax'+(m.on?' cc-on':'')+'">'+m.l+'</text><rect x="'+(cx-cw/2)+'" y="'+T+'" width="'+cw+'" height="'+ph+'" fill="transparent" data-tip="'+esc(tip)+'"/>';
  });
  var line=pts.length?'<polyline points="'+pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')+'" fill="none" class="cc-ln"/>'+pts.map(function(p){return'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(p[2].on?4:2.5)+'" class="cc-dot"/>'}).join(''):'';
  return'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Pendapatan, target, dan laba bersih per bulan">'+g+bars+line+'</svg>';
}
function ccGauge(d){
  var pct=d.tYtd>0?d.jYtd/d.tYtd:0,r=70,len=Math.PI*r,f=Math.min(1,pct);
  return'<div class="cc-gauge"><svg viewBox="0 0 180 110" role="img" aria-label="Capaian target year to date"><path d="M20 95 A70 70 0 0 1 160 95" class="cc-gt"/><path d="M20 95 A70 70 0 0 1 160 95" class="cc-gv" stroke-dasharray="'+(len*f).toFixed(1)+' '+len.toFixed(1)+'"/><text x="90" y="88" text-anchor="middle" class="cc-gp">'+(d.tYtd>0?dec(pct*100)+'%':'-')+'</text></svg>'+
    '<div class="cc-gs">capaian target YTD</div><div class="cc-gn">'+rpShort(d.jYtd)+' / target '+rpShort(d.tYtd)+'</div>'+(d.hasGL?'<div class="cc-gl2 '+(d.lYtd>=0?'cc-up':'cc-dn')+'">Laba bersih YTD '+rpShort(d.lYtd)+'</div>':'')+'</div>';
}
function ccBars(items,fmt){
  items=items.filter(function(x){return x.v>0});if(!items.length)return'<p class="cc-mut">Belum ada data.</p>';
  var mx=Math.max.apply(null,items.map(function(x){return x.v}));
  return'<ul class="cc-hb">'+items.map(function(x,i){var col=x.c||CC_COL[i%CC_COL.length];return'<li data-tip="'+esc(x.l+': '+rp(x.v))+'"><span class="cc-hl">'+esc(x.l)+'</span><div class="cc-ht"><i style="width:'+Math.max(2,x.v/mx*100).toFixed(1)+'%;background:'+col+';box-shadow:0 0 10px color-mix(in srgb,'+col+' 40%,transparent)"></i></div><em>'+(fmt?fmt(x):rpShort(x.v).replace('Rp ','Rp '))+'</em></li>'}).join('')+'</ul>';
}
function viewCommandCenter(){
  var d=ccData(),Dm=d.cur,pm=d.pm,pend=Dm.jual,labaM=pm?pm.laba:null,lbl=EX_BLN[d.M0]+' '+d.Y;
  var mLaba=pm&&pm.pend>0?pm.laba/pm.pend:null,mLabaP=d.pmPrev&&d.pmPrev.pend>0?d.pmPrev.laba/d.pmPrev.pend:null,ebitda=pm?pm.laba+pm.peny:null,ebitdaP=d.pmPrev?d.pmPrev.laba+d.pmPrev.peny:null;
  var pc=d.tYtd>0?d.jYtd/d.tYtd:null,sc=d.sc.score;
  var tiles=ccTile('var(--a1)','Pendapatan '+lbl,rpShort(pend),d.prevM?ccDelta(pend,d.prevM.jual,'vs bulan lalu'):'<small class="cc-mut">bulan pertama</small>')+
    ccTile('var(--a2)','Laba bersih',labaM!=null?rpShort(labaM):'-',labaM!=null?(d.pmPrev&&d.pmPrev.laba>0?ccDelta(labaM,d.pmPrev.laba,'vs bulan lalu'):'<small class="cc-mut">setelah HPP dan beban</small>'):'<small class="cc-mut">belum ada jurnal</small>')+
    ccTile('var(--a3)','Margin laba bersih',mLaba!=null?dec(mLaba*100)+'%':'-',mLaba!=null&&mLabaP!=null?'<small class="'+(mLaba>=mLabaP?'cc-up':'cc-dn')+'">'+(mLaba>=mLabaP?'▲ ':'▼ ')+dec(Math.abs(mLaba-mLabaP)*100)+' poin vs bulan lalu</small>':'<small class="cc-mut">dari pendapatan jurnal</small>')+
    ccTile('var(--a4)','EBITDA',ebitda!=null?rpShort(ebitda):'-',ebitda!=null?(ebitdaP>0?ccDelta(ebitda,ebitdaP,'vs bulan lalu'):'<small class="cc-mut">laba + penyusutan</small>'):'<small class="cc-mut">belum ada jurnal</small>')+
    ccTile('var(--a5)','Saldo kas dan bank',rpShort(d.kas),'<small class="'+(d.kNet>=0?'cc-up':'cc-dn')+'">Arus bersih bulan ini '+(d.kNet>=0?'+':'')+rpShort(d.kNet)+'</small>')+
    ccTile('var(--a1)','Capaian target YTD',pc!=null?dec(pc*100)+'%':'-','<small class="cc-mut">'+rpShort(d.jYtd)+' dari '+rpShort(d.tYtd)+'</small>')+
    ccTile('var(--a2)','Pertumbuhan YoY (YTD)',d.jPrevYtd>0?(d.jYtd>=d.jPrevYtd?'+':'-')+dec(Math.abs((d.jYtd-d.jPrevYtd)/d.jPrevYtd)*100)+'%':'-','<small class="cc-mut">'+(d.jPrevYtd>0?'vs periode sama tahun lalu':'belum ada data tahun lalu')+'</small>')+
    ccTile('var(--a3)','Piutang beredar',rpShort(d.pTot),d.pOdT>0?'<small class="cc-dn">'+rpShort(d.pOdT)+' terlambat</small>':'<small class="cc-up">tidak ada yang terlambat</small>')+
    ccTile('var(--a4)','Retur paket bulan ini',d.rt.tS?dec(d.rate*100)+'%':'-',d.rt.tS?'<small class="'+(d.rate>0.05?'cc-dn':'cc-up')+'">'+nf.format(d.rt.tR)+' dari '+nf.format(d.rt.tS)+' kiriman</small>':'<small class="cc-mut">belum ada kiriman</small>')+
    ccTile('var(--a5)','Skor kesehatan usaha',sc!=null?String(sc):'-','<small class="'+(sc>=75?'cc-up':sc>=50?'cc-mut':'cc-dn')+'">'+(sc==null?'belum cukup data':sc>=75?'Sehat':sc>=50?'Perlu perhatian':'Perlu tindakan')+'</small>')+
    ccTile('var(--a1)','Pelanggan aktif',nf.format(d.nPlg30),'<small class="cc-mut">30 hari terakhir · '+nf.format(d.nPlg)+' sejak Januari</small>')+
    ccTile('var(--a2)','Temuan audit terbuka',nf.format(d.aud.length),'<small class="'+(d.aud.filter(function(x){return x.risiko==='Tinggi'}).length?'cc-dn':'cc-up')+'">'+d.aud.filter(function(x){return x.risiko==='Tinggi'}).length+' berisiko tinggi</small>');
  var kItems=Object.keys(d.byK).map(function(k){return{l:k,v:d.byK[k],t:rpShort(d.byK[k])}}).sort(function(a,b){return b.v-a.v}).map(function(x,i){x.c=CC_COL[i%CC_COL.length];return x});
  var wItems=Object.keys(d.byW).map(function(k,i){return{l:k,v:d.byW[k]}}).sort(function(a,b){return b.v-a.v}).map(function(x,i){x.c=x.l==='Tidak diketahui'?'var(--cc-mut2)':CC_COL[(i+3)%CC_COL.length];return x});
  var y=d.ytd,cost=[];
  if(y&&y.pend>0)cost=[['HPP',y.hpp,'var(--a5)'],['Gaji',y.gaji,'var(--a3)'],['Pemasaran dan iklan',y.mkt,'var(--a2)'],['Penyusutan',y.peny,'var(--a4)'],['Beban operasi lain',y.lain,'var(--a1)']].map(function(z){return{l:z[0],v:z[1],c:z[2],p:z[1]/y.pend}});
  var totSales=sum(kItems,function(x){return x.v}),unk=d.byW['Tidak diketahui']||0;
  var hdr='<div class="cc-hd"><div><b>EXECUTIVE COMMAND CENTER</b><span>// keuangan · penjualan · operasional · '+esc(lbl)+' dan YTD</span></div><span class="cc-note">Kartu bulan ini dan YTD tidak mengikuti filter periode</span></div>';
  return'<div class="cc">'+hdr+'<div class="cc-tiles">'+tiles+'</div>'+
    '<div class="cc-row cc-r21"><section class="cc-card"><h3><i style="background:var(--a1)"></i>Pendapatan vs Target dan Laba Bersih per Bulan</h3><div class="cc-leg"><span><i style="background:var(--a1)"></i>Pendapatan</span><span><i style="background:var(--cc-mut2)"></i>Target</span><span><i class="ln"></i>Laba bersih (sumbu kanan)</span></div>'+ccTrend(d)+(d.hasGL?'':'<p class="cc-mut">Garis laba muncul setelah ada data jurnal.</p>')+'</section>'+
    '<section class="cc-card"><h3><i style="background:var(--a3)"></i>Capaian Target Pendapatan YTD</h3>'+ccGauge(d)+'<p class="cc-mut cc-sm">Target diambil dari Management Target. Bulan tanpa target memakai pendapatan bulan sebelumnya sebagai acuan.</p></section></div>'+
    '<div class="cc-row cc-r3"><section class="cc-card"><h3><i style="background:var(--a2)"></i>Komposisi Pendapatan per Kategori (YTD)</h3>'+exDonut(kItems,rpShort(totSales).replace('Rp ',''),'pendapatan YTD')+'</section>'+
    '<section class="cc-card"><h3><i style="background:var(--a4)"></i>Pendapatan per Wilayah (YTD)</h3>'+ccBars(wItems)+(unk&&unk/Math.max(1,totSales)>0.3?'<p class="cc-mut cc-sm">'+dec(unk/totSales*100)+'% penjualan belum punya provinsi. Isi kolom Provinsi pada Penjualan agar peta wilayah akurat.</p>':'')+'</section>'+
    '<section class="cc-card"><h3><i style="background:var(--a5)"></i>Struktur Biaya (YTD)</h3>'+(cost.length?ccBars(cost,function(x){return dec(x.p*100)+'% '+rpShort(x.v)}):'<p class="cc-mut">Struktur biaya muncul setelah ada jurnal pendapatan.</p>')+'</section></div>'+(typeof ccPlanView==='function'?ccPlanView():'')+'</div>';
}