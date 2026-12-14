/* ---------- Laporan Kuartalan: perhitungan data dan penyusunan slide (960 x 540 pt, 16:9) ---------- */
var LK={W:960,H:540,navy:'#0F2A47',navy2:'#17406B',teal:'#0E8C82',gold:'#C99A2E',blue:'#2F6FB5',green:'#1E9E6A',red:'#D64550',ink:'#1B2B3A',mut:'#6B7A88',line:'#DDE5EA',soft:'#F3F6F8',white:'#FFFFFF',pal:['#0E8C82','#2F6FB5','#C99A2E','#7A5BC9','#D64550','#1E9E6A']};
var LK_BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
function lkYears(){var ys={};ys[TODAY.getFullYear()]=1;(S.data.penjualan||[]).forEach(function(x){if(x.tgl)ys[x.tgl.getFullYear()]=1});return Object.keys(ys).map(Number).sort(function(a,b){return b-a})}
function lkPct(x){return x==null||!isFinite(x)?'-':dec(x*100)+'%'}
function lkDelta(a,b){return b>0?(a-b)/b:null}
function lkDtxt(d){return d==null?'-':(d>=0?'+':'-')+dec(Math.abs(d)*100)+'%'}
function lkStrictTarget(a,b){
  var M=mtState(),t=0,has=false;
  for(var d=new Date(a.getFullYear(),a.getMonth(),1);d<b;d=new Date(d.getFullYear(),d.getMonth()+1,1)){
    var p=M.plans[mtStr(d)];
    if(p&&p.basis){var B=mtActual(p.basis);t+=Math.round(B.jual*(1+((p.pct&&p.pct.jual)||0)/100));has=true}
  }
  return has?t:null;
}
function lkAgg(a,b,first){
  var D=S.data,am=acctMap(D.akun),hasGL=D.jurnal.length>0;
  var sl=D.penjualan.filter(function(x){return x.status!=='Retur'&&x.tgl&&x.tgl>=a&&x.tgl<b});
  var o={a:a,b:b,jual:sum(sl,function(x){return x.total}),fak:0,plg:0,baru:0,prod:{},kat:{},pel:{},wil:{},mon:[]},fk={},pg={};
  sl.forEach(function(x){fk[x.faktur]=1;if(x.pelanggan){pg[x.pelanggan]=1;o.pel[x.pelanggan]=(o.pel[x.pelanggan]||0)+x.total}
    o.prod[x.produk]=(o.prod[x.produk]||0)+x.total;var k=x.kategori||'Lainnya';o.kat[k]=(o.kat[k]||0)+x.total;
    var w='Belum diisi';if(x.prov)PKP_PULAU.forEach(function(P){if(P[1].indexOf(x.prov)>=0)w=P[0]});o.wil[w]=(o.wil[w]||0)+x.total});
  o.fak=Object.keys(fk).length;o.plg=Object.keys(pg).length;
  Object.keys(pg).forEach(function(n){if(first[n]&&first[n]>=a&&first[n]<b)o.baru++});
  o.avg=o.fak?o.jual/o.fak:0;
  for(var d=new Date(a.getFullYear(),a.getMonth(),1);d<b;d=new Date(d.getFullYear(),d.getMonth()+1,1)){
    var e=new Date(d.getFullYear(),d.getMonth()+1,1);
    o.mon.push({l:LK_BLN[d.getMonth()].slice(0,3),v:sum(sl.filter(function(x){return x.tgl>=d&&x.tgl<e}),function(x){return x.total}),on:d<=TODAY})}
  o.gl=null;
  if(hasGL){
    var bal=glBal(D.jurnal,a,b),g={pend:0,hpp:0,beban:0,peny:0,mkt:0,gaji:0,lain:0};
    Object.keys(bal).forEach(function(k){var ac=acct(am,k),v=nat(ac,bal[k]);
      if(ac.tipe==='Pendapatan')g.pend+=v;else if(ac.tipe==='HPP')g.hpp+=v;
      else if(ac.tipe==='Beban'){g.beban+=v;if(k==='6500')g.peny+=v;else if(/^68/.test(k))g.mkt+=v;else if(k==='6100')g.gaji+=v;else g.lain+=v}});
    g.laba=g.pend-g.hpp-g.beban;g.ebitda=g.laba+g.peny;g.margin=g.pend>0?g.laba/g.pend:null;g.gross=g.pend>0?(g.pend-g.hpp)/g.pend:null;o.gl=g;
  }
  var pk=D.paket.filter(function(p){return p.tgl&&p.tgl>=a&&p.tgl<b});
  o.pk={n:pk.length,ok:pk.filter(function(p){return p.status==='Diterima'}).length,ret:pk.filter(function(p){return p.status==='Retur'}).length,ong:sum(pk,function(p){return p.ongkir||0})};
  o.pk.rate=(o.pk.ok+o.pk.ret)?o.pk.ok/(o.pk.ok+o.pk.ret):null;o.pk.rrate=(o.pk.ok+o.pk.ret)?o.pk.ret/(o.pk.ok+o.pk.ret):null;
  var kk=D.kas.filter(function(x){return x.tgl&&x.tgl>=a&&x.tgl<b});
  o.kasIn=sum(kk.filter(function(x){return x.jenis==='Masuk'}),function(x){return x.jumlah});o.kasOut=sum(kk.filter(function(x){return x.jenis==='Keluar'}),function(x){return x.jumlah});
  o.target=lkStrictTarget(a,b);o.cap=o.target>0?o.jual/o.target:null;
  return o;
}
function lkTop(m,n){return Object.keys(m).map(function(k){return{l:k,v:m[k]}}).sort(function(a,b){return b.v-a.v}).slice(0,n)}
function lkCalc(Y){
  var D=S.data,first={};
  D.penjualan.forEach(function(x){if(x.status!=='Retur'&&x.pelanggan&&x.tgl&&(!first[x.pelanggan]||x.tgl<first[x.pelanggan]))first[x.pelanggan]=x.tgl});
  var R={Y:Y,q:[],pq:[]},i,end=addDays(TODAY,1);
  for(i=0;i<4;i++){
    var a=new Date(Y,i*3,1),b=new Date(Y,i*3+3,1),pa=new Date(Y-1,i*3,1),pb=new Date(Y-1,i*3+3,1),q=lkAgg(a,b,first),p=lkAgg(pa,pb,first);
    q.n=i+1;q.start=a<=TODAY;q.done=b<=end;q.prev=p;q.yoy=lkDelta(q.jual,p.jual);q.yoyLaba=(q.gl&&p.gl&&p.gl.laba>0)?lkDelta(q.gl.laba,p.gl.laba):null;
    R.q.push(q);
  }
  R.q.forEach(function(q,i){q.qoq=i>0&&R.q[i-1].start?lkDelta(q.jual,R.q[i-1].jual):null});
  var fy=lkAgg(new Date(Y,0,1),new Date(Y+1,0,1),first),fp=lkAgg(new Date(Y-1,0,1),new Date(Y,0,1),first);
  fy.prev=fp;fy.yoy=lkDelta(fy.jual,fp.jual);
  // pembanding YoY adil untuk tahun berjalan: periode yang sama
  if(Y===TODAY.getFullYear()){var cut=new Date(Y-1,TODAY.getMonth(),TODAY.getDate()+1);var pp=lkAgg(new Date(Y-1,0,1),cut,first);fy.yoy=lkDelta(lkAgg(new Date(Y,0,1),end,first).jual,pp.jual);fy.yoyNote='sampai '+fd(TODAY)+' dibanding periode sama tahun lalu'}
  fy.running=Y===TODAY.getFullYear();R.fy=fy;
  var bl=balAll();
  var out=D.piutang.filter(function(p){return sisaPiut(p)>0}),hut=D.pembelian.filter(function(b){return sisaHut(b)>0});
  R.pos={kas:sum(cashAccts(D.akun),function(x){return balOf(bl,x.kode)}),piut:sum(out,sisaPiut),piutOd:sum(out.filter(function(p){return late(p)>0}),sisaPiut),hut:sum(hut,sisaHut),inv:sum(D.stok,function(s){return s.stok*s.hpp}),low:D.stok.filter(function(s){return s.min>0&&s.stok<=s.min}).length};
  R.company=S.company||'Perusahaan';R.hasGL=D.jurnal.length>0;
  return R;
}
function lkInsights(R){
  var out=[],qs=R.q.filter(function(q){return q.start&&q.jual>0}),fy=R.fy,best,worst;
  if(qs.length){best=qs.slice().sort(function(a,b){return b.jual-a.jual})[0];worst=qs.slice().sort(function(a,b){return a.jual-b.jual})[0];
    out.push('Kuartal terbaik adalah Q'+best.n+' dengan pendapatan '+rpShort(best.jual)+(qs.length>1?'; yang terendah Q'+worst.n+' ('+rpShort(worst.jual)+').':'.'))}
  if(fy.yoy!=null)out.push('Pendapatan '+(fy.running?'tahun berjalan ':'tahun '+R.Y+' ')+(fy.yoy>=0?'naik ':'turun ')+dec(Math.abs(fy.yoy)*100)+'% '+(fy.running?'dibanding periode yang sama tahun lalu.':'dibanding tahun sebelumnya.'));
  if(R.hasGL&&fy.gl){out.push('Laba bersih '+rpShort(fy.gl.laba)+(fy.gl.margin!=null?' dengan margin '+lkPct(fy.gl.margin)+' dari pendapatan.':'.'));
    var mq=qs.filter(function(q){return q.gl&&q.gl.margin!=null});if(mq.length>1){var mb=mq.slice().sort(function(a,b){return b.gl.margin-a.gl.margin})[0];out.push('Margin laba tertinggi di Q'+mb.n+' ('+lkPct(mb.gl.margin)+').')}}
  if(fy.cap!=null)out.push('Capaian target setahun '+lkPct(fy.cap)+' ('+rpShort(fy.jual)+' dari '+rpShort(fy.target)+').');
  var tp=lkTop(fy.pel,1)[0];if(tp&&fy.jual>0)out.push('Pelanggan terbesar '+tp.l+' menyumbang '+lkPct(tp.v/fy.jual)+' pendapatan.');
  return out;
}
function lkRekom(R){
  var out=[],fy=R.fy,p=R.pos;
  if(p.piut>0&&p.piutOd/p.piut>0.2)out.push('Percepat penagihan: '+lkPct(p.piutOd/p.piut)+' piutang ('+rpShort(p.piutOd)+') sudah lewat jatuh tempo.');
  if(fy.pk.rrate!=null&&fy.pk.rrate>0.05)out.push('Tekan retur paket ('+lkPct(fy.pk.rrate)+'): evaluasi kurir dan pengemasan pada wilayah retur tertinggi.');
  if(p.low>0)out.push('Isi ulang '+p.low+' barang yang stoknya di bawah batas minimum agar penjualan tidak tertahan.');
  if(R.hasGL&&fy.gl&&fy.gl.margin!=null&&fy.gl.margin<0.08)out.push('Margin laba '+lkPct(fy.gl.margin)+' tergolong tipis: tinjau harga jual, diskon, dan biaya operasional terbesar.');
  var tp=lkTop(fy.pel,1)[0];if(tp&&fy.jual>0&&tp.v/fy.jual>0.3)out.push('Ketergantungan pada satu pelanggan tinggi ('+lkPct(tp.v/fy.jual)+'): perluas basis pelanggan.');
  if(fy.target==null)out.push('Isi Management Target tiap bulan agar capaian kuartal dapat diukur.');
  if(fy.wil&&fy.wil['Belum diisi']&&fy.jual>0&&fy.wil['Belum diisi']/fy.jual>0.3)out.push('Lengkapi kolom Provinsi pada penjualan agar analisis wilayah akurat.');
  if(!out.length)out.push('Pertahankan kinerja saat ini dan tetapkan target kuartal berikutnya berdasarkan tren yang ada.');
  return out.slice(0,5);
}

/* ---------- primitif slide ---------- */
function lkSlide(bg){return{bg:bg||LK.white,it:[]}}
function lkRect(s,x,y,w,h,fill,o){o=o||{};if(o.r){s.it.push({t:'poly',pts:lkRR(x,y,w,h,o.r),fill:fill,stroke:o.stroke,sw:o.sw||.75})}else s.it.push({t:'rect',x:x,y:y,w:w,h:h,fill:fill,stroke:o.stroke,sw:o.sw||.75})}
function lkRR(x,y,w,h,r){var p=[],k,n=6;r=Math.min(r,w/2,h/2);
  [[x+w-r,y+r,-90],[x+w-r,y+h-r,0],[x+r,y+h-r,90],[x+r,y+r,180]].forEach(function(c){for(k=0;k<=n;k++){var a=(c[2]+90*k/n)*Math.PI/180;p.push([c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)])}});return p}
function lkLine(s,x1,y1,x2,y2,color,w){s.it.push({t:'poly',pts:[[x1,y1],[x2,y2]],stroke:color,sw:w||.75,open:true})}
function lkPoly(s,pts,fill,stroke,sw){s.it.push({t:'poly',pts:pts,fill:fill,stroke:stroke,sw:sw||.75})}
function lkTxt(s,x,y,w,str,o){
  o=o||{};var size=o.size||11,bold=!!o.bold,lh=o.lh||size*1.3,lines=o.nowrap?[String(str)]:wrapText(String(str),w,size,bold);
  if(o.max&&lines.length>o.max){lines=lines.slice(0,o.max);lines[o.max-1]=lines[o.max-1].replace(/\s*\S{0,3}$/,'')+'...'}
  s.it.push({t:'txt',x:x,y:y,w:w,lines:lines.map(latin),size:size,bold:bold,color:o.color||LK.ink,align:o.align||'l',lh:lh});
  return lines.length*lh;
}
function lkArc(cx,cy,r1,r2,a0,a1){var p=[],n=Math.max(4,Math.ceil(Math.abs(a1-a0)/4)),k;for(k=0;k<=n;k++){var a=(a0+(a1-a0)*k/n)*Math.PI/180;p.push([cx+r2*Math.cos(a),cy+r2*Math.sin(a)])}for(k=n;k>=0;k--){var b=(a0+(a1-a0)*k/n)*Math.PI/180;p.push([cx+r1*Math.cos(b),cy+r1*Math.sin(b)])}return p}
function lkCard(s,x,y,w,h,accent){lkRect(s,x,y,w,h,LK.white,{r:6,stroke:LK.line,sw:.75});if(accent){lkRect(s,x+10,y,w-20,3,accent)}}
function lkKpi(s,x,y,w,h,label,val,sub,accent,sc){
  lkCard(s,x,y,w,h,accent);lkTxt(s,x+12,y+11,w-24,label.toUpperCase(),{size:7.5,bold:true,color:LK.mut,nowrap:true});
  lkTxt(s,x+12,y+25,w-24,val,{size:h>70?21:18,bold:true,color:LK.navy,nowrap:true});
  if(sub)lkTxt(s,x+12,y+h-20,w-24,sub,{size:8,color:sc||LK.mut,nowrap:true});
}
function lkChrome(s,title,sub,n){
  lkRect(s,0,0,LK.W,6,LK.teal);lkTxt(s,40,24,720,title,{size:22,bold:true,color:LK.navy,nowrap:true});
  if(sub)lkTxt(s,40,52,760,sub,{size:10.5,color:LK.mut,nowrap:true});
  lkLine(s,40,496,920,496,LK.line,.75);
  s.foot={n:n};
}
function lkVBars(s,x,y,w,h,cats,series,o){
  o=o||{};var mx=0,mn=0;series.forEach(function(sr){sr.v.forEach(function(v){if(v!=null){mx=Math.max(mx,v);mn=Math.min(mn,v)}})});
  if(mx===mn)mx=mn+1;var st=Math.pow(10,Math.floor(Math.log10(mx-mn)))/2;mx=Math.ceil(mx/st)*st;if(mn<0)mn=Math.floor(mn/st)*st;
  var L=46,ph=h-30,pw=w-L,Y=function(v){return y+ph-(v-mn)/(mx-mn)*ph},k,i;
  for(k=0;k<=4;k++){var v=mn+(mx-mn)*k/4;lkLine(s,x+L,Y(v),x+w,Y(v),LK.line,.5);lkTxt(s,x,Y(v)-4.5,L-6,o.fmt?o.fmt(v):rpShort(v).replace('Rp ',''),{size:7.5,color:LK.mut,align:'r',nowrap:true})}
  if(mn<0)lkLine(s,x+L,Y(0),x+w,Y(0),LK.mut,.75);
  var cw=pw/cats.length,bw=Math.min(34,cw*.6/series.length);
  cats.forEach(function(c,ci){
    var cx=x+L+cw*(ci+.5),tot=bw*series.length;
    series.forEach(function(sr,si){var v=sr.v[ci];if(v==null)return;var bx=cx-tot/2+si*bw,y0=Y(0),y1=Y(v),col=sr.cols?sr.cols[ci]:sr.color;
      lkRect(s,bx+1,Math.min(y0,y1),bw-2,Math.max(.5,Math.abs(y0-y1)),col);
      if(!o.noVal&&v!==0)lkTxt(s,bx-8,(v>=0?Y(v)-12:Y(v)+2),bw+14,(o.fmt?o.fmt(v):rpShort(v).replace('Rp ','')),{size:7.5,bold:true,color:LK.ink,align:'c',nowrap:true})});
    lkTxt(s,cx-cw/2,y+ph+8,cw,c,{size:9,bold:true,color:LK.mut,align:'c',nowrap:true});
  });
}
function lkHBars(s,x,y,w,items,o){
  o=o||{};var mx=Math.max.apply(null,items.map(function(i){return i.v}).concat([1])),lw=o.lw||110,vw=o.vw||70,rh=o.rh||24,bw=w-lw-vw-8;
  items.forEach(function(it,i){var yy=y+i*rh,col=it.c||LK.pal[i%LK.pal.length];
    lkTxt(s,x,yy+2,lw-6,it.l,{size:9,color:LK.ink,nowrap:true,max:1});
    lkRect(s,x+lw,yy+3,bw,9,LK.soft,{r:4});if(it.v>0)lkRect(s,x+lw,yy+3,Math.max(5,bw*it.v/mx),9,col,{r:4});
    lkTxt(s,x+w-vw,yy+2,vw,it.t||rpShort(it.v),{size:9,bold:true,color:LK.navy,align:'r',nowrap:true})});
}
function lkDonut(s,cx,cy,r1,r2,items,center,sub){
  var tot=sum(items,function(x){return x.v}),a=-90;if(!tot){lkPoly(s,lkArc(cx,cy,r1,r2,0,359.9),LK.soft);return}
  items.forEach(function(it,i){var sw=it.v/tot*360;if(sw<=0)return;lkPoly(s,lkArc(cx,cy,r1,r2,a,a+Math.max(.5,sw-1)),it.c||LK.pal[i%LK.pal.length]);a+=sw});
  lkTxt(s,cx-r1,cy-12,r1*2,center,{size:15,bold:true,color:LK.navy,align:'c',nowrap:true});lkTxt(s,cx-r1,cy+6,r1*2,sub||'',{size:7.5,color:LK.mut,align:'c',nowrap:true});
}
function lkLegend(s,x,y,items,tot,o){items.forEach(function(it,i){var yy=y+i*18;lkRect(s,x,yy+2,9,9,it.c||LK.pal[i%LK.pal.length],{r:2});lkTxt(s,x+15,yy,(o&&o.w||110),it.l,{size:8.5,nowrap:true,max:1});lkTxt(s,x+(o&&o.w||110)+15,yy,40,tot>0?lkPct(it.v/tot):'-',{size:8.5,bold:true,color:LK.navy,align:'r',nowrap:true})})}
function lkTable(s,x,y,cols,rows,o){
  o=o||{};var rh=o.rh||22,hh=o.hh||24,w=cols.reduce(function(a,c){return a+c.w},0),cx;
  lkRect(s,x,y,w,hh,LK.navy,{r:4});cx=x;cols.forEach(function(c){lkTxt(s,cx+8,y+7,c.w-16,c.h,{size:8.5,bold:true,color:LK.white,align:c.a||'l',nowrap:true});cx+=c.w});
  rows.forEach(function(r,i){var yy=y+hh+i*rh;if(i%2===0)lkRect(s,x,yy,w,rh,LK.soft);cx=x;
    r.c.forEach(function(v,ci){var c=cols[ci];lkTxt(s,cx+8,yy+6,c.w-16,v,{size:9,bold:ci===0||r.b,color:(r.col&&r.col[ci])||LK.ink,align:c.a||'l',nowrap:true});cx+=c.w})});
  lkLine(s,x,y+hh+rows.length*rh,x+w,y+hh+rows.length*rh,LK.line,.75);
}
