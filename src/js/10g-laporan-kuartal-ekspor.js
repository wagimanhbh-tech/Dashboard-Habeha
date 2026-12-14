/* ---------- Laporan Kuartalan: slide, pratinjau, ekspor PDF dan PPTX ---------- */
function lkBullets(s,x,y,w,items,o){
  o=o||{};var yy=y,size=o.size||10.5;
  items.forEach(function(t){lkPoly(s,lkArc(x+3,yy+size*.62,0,3,0,359),o.dot||LK.teal);var h=lkTxt(s,x+14,yy,w-14,t,{size:size,color:LK.ink,lh:size*1.35});yy+=h+(o.gap||7)});
  return yy;
}
function lkCard2(s,x,y,w,h,title){lkCard(s,x,y,w,h);lkTxt(s,x+14,y+12,w-28,title,{size:10.5,bold:true,color:LK.navy,nowrap:true});lkLine(s,x+14,y+30,x+w-14,y+30,LK.line,.75)}
function lkBuild(R){
  var S_=[],fy=R.fy,gl=fy.gl,Y=R.Y,n=0,i;
  function add(s){S_.push(s);return s}
  function pg(){n++;return n}
  // 1. Sampul
  var c=add(lkSlide(LK.navy));pg();
  lkPoly(c,lkArc(900,70,150,230,0,360),LK.navy2);lkPoly(c,lkArc(860,520,60,150,0,360),LK.navy2);lkRect(c,0,0,14,540,LK.teal);lkRect(c,14,0,4,540,LK.gold);
  lkTxt(c,70,120,700,'BAHAN RAPAT MANAJEMEN',{size:12,bold:true,color:'#7FD1C9',nowrap:true});
  lkTxt(c,70,150,780,'Laporan Kinerja Kuartalan',{size:42,bold:true,color:LK.white,nowrap:true});
  lkTxt(c,70,204,780,'Kuartal 1 sampai 4 dan Ringkasan Tahun '+Y,{size:22,color:'#C9D6E3',nowrap:true});
  lkRect(c,70,262,90,3,LK.gold);
  lkTxt(c,70,286,760,R.company,{size:16,bold:true,color:LK.white,nowrap:true});
  lkTxt(c,70,310,760,'Disusun '+fd(TODAY)+(fy.running?'  |  Data tahun berjalan sampai '+fd(TODAY):'  |  Periode 1 Januari sampai 31 Desember '+Y),{size:11,color:'#9FB3C8',nowrap:true});
  lkTxt(c,70,490,820,'Rahasia: hanya untuk kalangan internal manajemen.',{size:9,color:'#7F95AB',nowrap:true});
  // 2. Ringkasan eksekutif
  var s=add(lkSlide(LK.white));lkChrome(s,'Ringkasan Eksekutif '+Y,fy.running?'Tahun berjalan sampai '+fd(TODAY):'Satu tahun penuh, 1 Januari sampai 31 Desember',pg());
  var K=[['Pendapatan',rpShort(fy.jual),fy.yoy!=null?lkDtxt(fy.yoy)+(fy.running?' vs periode sama tahun lalu':' vs tahun lalu'):nf.format(fy.fak)+' faktur',LK.teal,fy.yoy!=null?(fy.yoy>=0?LK.green:LK.red):LK.mut],
    ['Laba bersih',gl?rpShort(gl.laba):'-',gl?(gl.laba>=0?'Setelah HPP dan seluruh beban':'Rugi bersih'):'Belum ada data jurnal',LK.blue,gl&&gl.laba<0?LK.red:LK.mut],
    ['Margin laba bersih',gl&&gl.margin!=null?lkPct(gl.margin):'-',gl&&gl.gross!=null?'Margin kotor '+lkPct(gl.gross):'',LK.gold,LK.mut],
    ['EBITDA',gl?rpShort(gl.ebitda):'-','Laba bersih + penyusutan',LK.teal,LK.mut],
    ['Capaian target',fy.cap!=null?lkPct(fy.cap):'-',fy.target!=null?'Target '+rpShort(fy.target):'Belum ada Management Target',LK.blue,fy.cap!=null?(fy.cap>=1?LK.green:LK.red):LK.mut],
    ['Pelanggan aktif',nf.format(fy.plg),nf.format(fy.baru)+' pelanggan baru, rata-rata '+rpShort(fy.avg)+'/faktur',LK.gold,LK.mut]];
  K.forEach(function(k,i){lkKpi(s,40+(i%3)*300,80+Math.floor(i/3)*92,280,80,k[0],k[1],k[2],k[3],k[4])});
  lkCard2(s,40,270,560,214,'Sorotan utama');lkBullets(s,56,312,528,lkInsights(R).slice(0,5),{size:11,gap:9});
  lkCard2(s,620,270,300,214,'Posisi per '+fd(TODAY));
  [['Kas dan bank',rpShort(R.pos.kas)],['Piutang beredar',rpShort(R.pos.piut)],['Hutang usaha',rpShort(R.pos.hut)],['Nilai persediaan',rpShort(R.pos.inv)],['Piutang lewat jatuh tempo',rpShort(R.pos.piutOd)]].forEach(function(r,i){lkTxt(s,636,314+i*32,170,r[0],{size:9.5,color:LK.mut,nowrap:true});lkTxt(s,780,313+i*32,124,r[1],{size:11.5,bold:true,color:LK.navy,align:'r',nowrap:true});lkLine(s,636,334+i*32,904,334+i*32,LK.line,.5)});
  // 3. Kinerja per kuartal
  s=add(lkSlide(LK.white));lkChrome(s,'Kinerja per Kuartal '+Y,'Pendapatan, target, laba bersih, dan margin',pg());
  var QN=['Q1','Q2','Q3','Q4'],hasT=R.q.some(function(q){return q.target!=null});
  lkCard2(s,40,76,430,196,hasT?'Pendapatan vs target':'Pendapatan per kuartal');
  lkVBars(s,52,112,406,152,QN,[{v:R.q.map(function(q){return q.start?q.jual:null}),color:LK.teal}].concat(hasT?[{v:R.q.map(function(q){return q.target}),color:'#B7C3CE'}]:[]),{});
  lkCard2(s,490,76,430,196,'Laba bersih per kuartal');
  if(R.hasGL)lkVBars(s,502,112,406,152,QN,[{v:R.q.map(function(q){return q.start&&q.gl?q.gl.laba:null}),cols:R.q.map(function(q){return q.gl&&q.gl.laba<0?LK.red:LK.blue})}],{});
  else lkTxt(s,510,170,400,'Belum ada data jurnal untuk menghitung laba.',{size:10,color:LK.mut,align:'c'});
  var col=[{h:'Indikator',w:200},{h:'Q1',w:140,a:'r'},{h:'Q2',w:140,a:'r'},{h:'Q3',w:140,a:'r'},{h:'Q4',w:140,a:'r'},{h:'Tahun',w:120,a:'r'}];
  function row(lbl,f,ff){var r=[lbl];R.q.forEach(function(q){r.push(q.start?f(q):'-')});r.push(ff(fy));return{c:r}}
  lkTable(s,40,286,col,[row('Pendapatan',function(q){return rpShort(q.jual)},function(a){return rpShort(a.jual)}),
    row('Target',function(q){return q.target!=null?rpShort(q.target):'-'},function(a){return a.target!=null?rpShort(a.target):'-'}),
    row('Capaian target',function(q){return q.cap!=null?lkPct(q.cap):'-'},function(a){return a.cap!=null?lkPct(a.cap):'-'}),
    row('Laba bersih',function(q){return q.gl?rpShort(q.gl.laba):'-'},function(a){return a.gl?rpShort(a.gl.laba):'-'}),
    row('Margin laba bersih',function(q){return q.gl&&q.gl.margin!=null?lkPct(q.gl.margin):'-'},function(a){return a.gl&&a.gl.margin!=null?lkPct(a.gl.margin):'-'}),
    row('Naik/turun vs kuartal lalu',function(q){return lkDtxt(q.qoq)},function(){return '-'}),
    row('Naik/turun vs tahun lalu',function(q){return lkDtxt(q.yoy)},function(a){return lkDtxt(a.yoy)})],{rh:21,hh:23});
  // 4-7 per kuartal
  var RG=['Januari sampai Maret','April sampai Juni','Juli sampai September','Oktober sampai Desember'];
  R.q.forEach(function(q,qi){
    var s=add(lkSlide(LK.white));lkChrome(s,'Kuartal '+q.n+' '+Y,RG[qi]+(q.start&&!q.done?'  |  sedang berjalan':''),pg());
    if(!q.start){lkCard(s,40,90,880,380);lkTxt(s,40,260,880,'Kuartal ini belum berjalan.',{size:16,bold:true,color:LK.mut,align:'c',nowrap:true});return}
    if(!q.fak){lkCard(s,40,90,880,380);lkTxt(s,40,250,880,'Tidak ada transaksi penjualan pada kuartal ini.',{size:16,bold:true,color:LK.mut,align:'c',nowrap:true});lkTxt(s,40,280,880,'Bandingkan dengan kuartal lain pada slide Kinerja per Kuartal.',{size:10.5,color:LK.mut,align:'c',nowrap:true});return}
    var g=q.gl;
    lkKpi(s,40,80,200,76,'Pendapatan',rpShort(q.jual),q.qoq!=null?lkDtxt(q.qoq)+' vs kuartal lalu':nf.format(q.fak)+' faktur',LK.teal,q.qoq!=null?(q.qoq>=0?LK.green:LK.red):LK.mut);
    lkKpi(s,40,166,200,76,'Laba bersih',g?rpShort(g.laba):'-',g?(q.yoyLaba!=null?lkDtxt(q.yoyLaba)+' vs tahun lalu':'EBITDA '+rpShort(g.ebitda)):'Belum ada jurnal',LK.blue,g&&g.laba<0?LK.red:LK.mut);
    lkKpi(s,40,252,200,76,'Margin laba',g&&g.margin!=null?lkPct(g.margin):'-',g&&g.gross!=null?'Margin kotor '+lkPct(g.gross):'',LK.gold);
    lkKpi(s,40,338,200,76,q.cap!=null?'Capaian target':'Pelanggan aktif',q.cap!=null?lkPct(q.cap):nf.format(q.plg),q.cap!=null?'Target '+rpShort(q.target):nf.format(q.baru)+' pelanggan baru',LK.teal,q.cap!=null?(q.cap>=1?LK.green:LK.red):LK.mut);
    lkTxt(s,40,424,200,'Dibanding Q'+q.n+' '+(Y-1)+': '+lkDtxt(q.yoy),{size:9,color:q.yoy!=null&&q.yoy<0?LK.red:LK.mut,nowrap:true});
    lkCard2(s,256,76,384,196,'Pendapatan per bulan');lkVBars(s,268,112,360,152,q.mon.map(function(m){return m.l}),[{v:q.mon.map(function(m){return m.on?m.v:null}),color:LK.teal}],{});
    lkCard2(s,256,284,384,200,'Analisis kuartal');
    var tx=[];tx.push('Pendapatan Q'+q.n+' sebesar '+rp(q.jual)+' dari '+nf.format(q.fak)+' faktur'+(q.qoq!=null?', '+(q.qoq>=0?'naik ':'turun ')+dec(Math.abs(q.qoq)*100)+'% dibanding kuartal sebelumnya':'')+(q.yoy!=null?' dan '+(q.yoy>=0?'naik ':'turun ')+dec(Math.abs(q.yoy)*100)+'% dibanding Q'+q.n+' '+(Y-1):'')+'.');
    if(g)tx.push('Laba bersih '+rp(g.laba)+(g.margin!=null?' (margin '+lkPct(g.margin)+')':'')+'; HPP '+rpShort(g.hpp)+' dan beban operasional '+rpShort(g.beban)+'.');
    if(q.pk.n)tx.push(nf.format(q.pk.n)+' paket dikirim'+(q.pk.rrate!=null?', '+lkPct(q.pk.rate)+' sukses dan '+lkPct(q.pk.rrate)+' retur':'')+'.');
    tx.push('Arus kas bersih '+rpShort(q.kasIn-q.kasOut)+' (masuk '+rpShort(q.kasIn)+', keluar '+rpShort(q.kasOut)+').');
    lkBullets(s,270,322,356,tx,{size:9.5,gap:5});
    var tp=lkTop(q.prod,5),tpl=lkTop(q.pel,5);
    lkCard2(s,656,76,264,196,'Produk teratas');lkHBars(s,668,114,240,tp.map(function(t,i){return{l:t.l,v:t.v,t:rpShort(t.v).replace('Rp ','')}}),{lw:104,vw:46,rh:30});
    lkCard2(s,656,284,264,200,'Pelanggan teratas');lkHBars(s,668,322,240,tpl.map(function(t,i){return{l:t.l,v:t.v,t:rpShort(t.v).replace('Rp ',''),c:LK.blue}}),{lw:104,vw:46,rh:30});
  });
  // 8. Profitabilitas dan struktur biaya
  s=add(lkSlide(LK.white));lkChrome(s,'Profitabilitas dan Struktur Biaya '+Y,'Porsi biaya terhadap pendapatan dan margin tiap kuartal',pg());
  lkCard2(s,40,76,430,408,'Struktur biaya (% dari pendapatan)');
  if(gl&&gl.pend>0){var cs=[{l:'HPP',v:gl.hpp,c:LK.red},{l:'Gaji',v:gl.gaji,c:LK.gold},{l:'Pemasaran dan iklan',v:gl.mkt,c:LK.blue},{l:'Penyusutan',v:gl.peny,c:'#7A5BC9'},{l:'Beban operasi lain',v:gl.lain,c:LK.mut},{l:'Laba bersih',v:Math.max(0,gl.laba),c:LK.green}];
    lkHBars(s,56,120,398,cs.map(function(z){return{l:z.l,v:z.v,c:z.c,t:lkPct(z.v/gl.pend)+'  '+rpShort(z.v).replace('Rp ','')}}),{lw:130,vw:110,rh:38});
    lkTxt(s,56,360,398,'Pendapatan menurut jurnal '+rp(gl.pend)+'. Biaya terbesar adalah '+cs.slice(0,5).sort(function(a,b){return b.v-a.v})[0].l+' ('+lkPct(cs.slice(0,5).sort(function(a,b){return b.v-a.v})[0].v/gl.pend)+' dari pendapatan).',{size:9.5,color:LK.mut})}
  else lkTxt(s,56,200,398,'Struktur biaya muncul setelah ada jurnal pendapatan.',{size:10,color:LK.mut});
  lkCard2(s,490,76,430,408,'Margin laba bersih per kuartal');
  if(R.hasGL){lkVBars(s,502,116,406,200,QN,[{v:R.q.map(function(q){return q.start&&q.gl&&q.gl.margin!=null?q.gl.margin:null}),cols:R.q.map(function(q){return q.gl&&q.gl.margin<0?LK.red:LK.teal})}],{fmt:function(v){return dec(v*100)+'%'}});
    lkTxt(s,506,350,400,'Margin kotor per kuartal',{size:9.5,bold:true,color:LK.navy,nowrap:true});
    R.q.forEach(function(q,i){lkTxt(s,506+i*100,372,96,QN[i],{size:9,color:LK.mut,nowrap:true});lkTxt(s,506+i*100,388,96,q.start&&q.gl&&q.gl.gross!=null?lkPct(q.gl.gross):'-',{size:14,bold:true,color:LK.navy,nowrap:true})})}
  else lkTxt(s,510,220,400,'Belum ada data jurnal.',{size:10,color:LK.mut,align:'c'});
  // 9. Komposisi penjualan
  s=add(lkSlide(LK.white));lkChrome(s,'Komposisi Penjualan '+Y,'Kategori, pelanggan, dan wilayah',pg());
  var kt=lkTop(fy.kat,6).map(function(x,i){x.c=LK.pal[i%6];return x});
  lkCard2(s,40,76,290,408,'Per kategori produk');lkDonut(s,185,190,52,78,kt,rpShort(fy.jual).replace('Rp ',''),'pendapatan');lkLegend(s,56,300,kt,fy.jual,{w:140});
  lkCard2(s,345,76,290,408,'Pelanggan teratas');lkHBars(s,357,118,266,lkTop(fy.pel,8).map(function(t){return{l:t.l,v:t.v,c:LK.blue,t:rpShort(t.v).replace('Rp ','')}}),{lw:110,vw:50,rh:34});
  lkCard2(s,650,76,270,408,'Per wilayah');
  var wl=lkTop(fy.wil,6);lkHBars(s,662,118,246,wl.map(function(t,i){return{l:t.l,v:t.v,c:t.l==='Belum diisi'?LK.mut:LK.pal[i%6],t:lkPct(fy.jual?t.v/fy.jual:0)}}),{lw:104,vw:46,rh:34});
  if(fy.wil['Belum diisi']&&fy.jual&&fy.wil['Belum diisi']/fy.jual>.3)lkTxt(s,662,400,246,'Sebagian penjualan belum punya data provinsi. Lengkapi kolom Provinsi agar analisis wilayah lebih akurat.',{size:8.5,color:LK.mut});
  // 10. Operasional
  s=add(lkSlide(LK.white));lkChrome(s,'Operasional dan Posisi Keuangan '+Y,'Pengiriman, pelanggan, arus kas, dan posisi neraca ringkas',pg());
  var oc=[{h:'Indikator',w:200},{h:'Q1',w:120,a:'r'},{h:'Q2',w:120,a:'r'},{h:'Q3',w:120,a:'r'},{h:'Q4',w:120,a:'r'},{h:'Tahun',w:120,a:'r'}];
  function orow(lbl,f){var r=[lbl];R.q.forEach(function(q){r.push(q.start?f(q):'-')});r.push(f(fy));return{c:r}}
  lkTable(s,40,80,oc,[orow('Faktur penjualan',function(q){return nf.format(q.fak)}),orow('Rata-rata per faktur',function(q){return rpShort(q.avg)}),orow('Pelanggan aktif',function(q){return nf.format(q.plg)}),orow('Pelanggan baru',function(q){return nf.format(q.baru)}),
    orow('Paket dikirim',function(q){return nf.format(q.pk.n)}),orow('Paket sukses',function(q){return lkPct(q.pk.rate)}),orow('Paket retur',function(q){return lkPct(q.pk.rrate)}),orow('Ongkir kirim',function(q){return rpShort(q.pk.ong)}),orow('Arus kas bersih',function(q){return rpShort(q.kasIn-q.kasOut)})],{rh:23,hh:24});
  var ps=[['Kas dan bank',rpShort(R.pos.kas),LK.teal],['Piutang beredar',rpShort(R.pos.piut),LK.blue],['Hutang usaha',rpShort(R.pos.hut),LK.gold],['Nilai persediaan',rpShort(R.pos.inv),LK.teal]];
  ps.forEach(function(p,i){lkKpi(s,40+i*225,330,205,78,p[0]+' (saat ini)',p[1],i===1&&R.pos.piut>0?rpShort(R.pos.piutOd)+' lewat jatuh tempo':i===3?R.pos.low+' barang stok menipis':'',p[2],i===1&&R.pos.piutOd>0?LK.red:i===3&&R.pos.low>0?LK.red:LK.mut)});
  lkTxt(s,40,424,880,'Posisi kas, piutang, hutang, dan persediaan adalah kondisi per '+fd(TODAY)+', bukan per akhir kuartal.',{size:9,color:LK.mut});
  // 11. Sorotan dan rekomendasi
  s=add(lkSlide(LK.white));lkChrome(s,'Sorotan dan Rekomendasi','Bahan diskusi dan keputusan manajemen',pg());
  lkCard2(s,40,76,430,360,'Sorotan kinerja');lkBullets(s,56,118,398,lkInsights(R),{size:10.5,gap:9});
  lkCard2(s,490,76,430,360,'Rekomendasi tindakan');lkBullets(s,506,118,398,lkRekom(R),{size:10.5,gap:9,dot:LK.gold});
  lkTxt(s,40,448,880,'Catatan: pendapatan = penjualan sebelum PPN dan sebelum ongkir (tanpa faktur retur). Laba, margin, dan biaya dihitung dari jurnal. Target dari menu Management Target. EBITDA = laba bersih + beban penyusutan (6500).',{size:8.5,color:LK.mut});
  var N=S_.length;S_.forEach(function(sl,i){sl.foot={n:i+1,N:N,y:Y,co:R.company}});
  return S_;
}
/* ---------- renderer SVG (pratinjau) ---------- */
function lkSvg(sl){
  var o='<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Helvetica,Arial,sans-serif"><rect width="960" height="540" fill="'+sl.bg+'"/>';
  sl.it.forEach(function(p){
    if(p.t==='rect')o+='<rect x="'+p.x+'" y="'+p.y+'" width="'+p.w+'" height="'+p.h+'" fill="'+(p.fill||'none')+'"'+(p.stroke?' stroke="'+p.stroke+'" stroke-width="'+p.sw+'"':'')+'/>';
    else if(p.t==='poly')o+=(p.open?'<polyline':'<polygon')+' points="'+p.pts.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' ')+'" fill="'+(p.fill&&!p.open?p.fill:'none')+'"'+(p.stroke?' stroke="'+p.stroke+'" stroke-width="'+p.sw+'"':'')+'/>';
    else if(p.t==='txt')p.lines.forEach(function(l,i){var ax=p.align==='r'?p.x+p.w:p.align==='c'?p.x+p.w/2:p.x;o+='<text x="'+ax+'" y="'+(p.y+i*p.lh+(p.lh-p.size)/2+p.size*.8).toFixed(1)+'" font-size="'+p.size+'" fill="'+p.color+'"'+(p.bold?' font-weight="bold"':'')+' text-anchor="'+(p.align==='r'?'end':p.align==='c'?'middle':'start')+'">'+xmlEsc(l)+'</text>'});
  });
  if(sl.foot&&sl.foot.N&&sl.foot.n>1){o+='<text x="40" y="514" font-size="8" fill="'+LK.mut+'">Laporan Kinerja Kuartalan '+sl.foot.y+'  |  '+xmlEsc(latin(sl.foot.co))+'</text><text x="920" y="514" font-size="8" fill="'+LK.mut+'" text-anchor="end">'+sl.foot.n+' / '+sl.foot.N+'</text>'}
  return o+'</svg>';
}
/* ---------- renderer PDF ---------- */
function lkRgb(h){return[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255]}
function lkPdf(slides){
  var pdf=makePdf(960,540);
  slides.forEach(function(sl){
    pdf.addPage();pdf.rect(0,0,960,540,lkRgb(sl.bg));
    sl.it.forEach(function(p){
      if(p.t==='rect'){if(p.fill)pdf.rect(p.x,p.y,p.w,p.h,lkRgb(p.fill));if(p.stroke)pdf.poly([[p.x,p.y],[p.x+p.w,p.y],[p.x+p.w,p.y+p.h],[p.x,p.y+p.h]],null,lkRgb(p.stroke),p.sw,true)}
      else if(p.t==='poly')pdf.poly(p.pts,p.open?null:(p.fill?lkRgb(p.fill):null),p.stroke?lkRgb(p.stroke):null,p.sw,!p.open);
      else if(p.t==='txt')p.lines.forEach(function(l,i){var ax=p.align==='r'?p.x+p.w:p.align==='c'?p.x+p.w/2:p.x;pdf.text(ax,p.y+i*p.lh+(p.lh-p.size)/2+p.size*.8,l,{size:p.size,bold:p.bold,color:lkRgb(p.color),align:p.align==='r'?'r':p.align==='c'?'c':'l'})});
    });
    if(sl.foot&&sl.foot.N&&sl.foot.n>1){pdf.text(40,514,'Laporan Kinerja Kuartalan '+sl.foot.y+'  |  '+sl.foot.co,{size:8,color:lkRgb(LK.mut)});pdf.text(920,514,sl.foot.n+' / '+sl.foot.N,{size:8,color:lkRgb(LK.mut),align:'r'})}
  });
  return pdf.finish();
}
/* ---------- renderer PPTX (OOXML, tanpa library) ---------- */
function lkEmu(v){return Math.round(v*12700)}
function lkPptxShapes(sl){
  var id=1,o='';
  function fillX(c){return c?'<a:solidFill><a:srgbClr val="'+c.slice(1)+'"/></a:solidFill>':'<a:noFill/>'}
  function lnX(c,w){return c?'<a:ln w="'+lkEmu(w||.75)+'"><a:solidFill><a:srgbClr val="'+c.slice(1)+'"/></a:solidFill></a:ln>':'<a:ln><a:noFill/></a:ln>'}
  function sp(name,x,y,w,h,geom,fill,ln,body){id++;return'<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="'+name+' '+id+'"/><p:cNvSpPr'+(body?' txBox="1"':'')+'/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+lkEmu(x)+'" y="'+lkEmu(y)+'"/><a:ext cx="'+Math.max(1,lkEmu(w))+'" cy="'+Math.max(1,lkEmu(h))+'"/></a:xfrm>'+geom+fill+ln+'</p:spPr>'+(body||'')+'</p:sp>'}
  var RECT='<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>';
  function pptxText(x,y,w,lines,size,bold,color,align,lh){
    var ps=lines.map(function(l){return'<a:p><a:pPr algn="'+(align==='r'?'r':align==='c'?'ctr':'l')+'"><a:lnSpc><a:spcPts val="'+Math.round(lh*100)+'"/></a:lnSpc><a:spcBef><a:spcPts val="0"/></a:spcBef></a:pPr><a:r><a:rPr lang="id-ID" sz="'+Math.round(size*100)+'" b="'+(bold?1:0)+'" dirty="0"><a:solidFill><a:srgbClr val="'+color.slice(1)+'"/></a:solidFill><a:latin typeface="Arial"/><a:cs typeface="Arial"/></a:rPr><a:t>'+xmlEsc(l)+'</a:t></a:r></a:p>'}).join('');
    var pad=8,bx=align==='r'?x-pad:align==='c'?x-pad/2:x;
    return sp('Teks',bx,y,w+pad,lines.length*lh,RECT,'<a:noFill/>','<a:ln><a:noFill/></a:ln>','<p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="t"><a:noAutofit/></a:bodyPr><a:lstStyle/>'+ps+'</p:txBody>');
  }
  sl.it.forEach(function(p){
    if(p.t==='rect')o+=sp('Kotak',p.x,p.y,p.w,p.h,RECT,fillX(p.fill),lnX(p.stroke,p.sw));
    else if(p.t==='poly'){
      var xs=p.pts.map(function(q){return q[0]}),ys=p.pts.map(function(q){return q[1]}),x0=Math.min.apply(null,xs),y0=Math.min.apply(null,ys),w=Math.max.apply(null,xs)-x0,h=Math.max.apply(null,ys)-y0;
      var path=p.pts.map(function(q,i){return(i?'<a:lnTo>':'<a:moveTo>')+'<a:pt x="'+lkEmu(q[0]-x0)+'" y="'+lkEmu(q[1]-y0)+'"/>'+(i?'</a:lnTo>':'</a:moveTo>')}).join('')+(p.open?'':'<a:close/>');
      o+=sp(p.open?'Garis':'Bentuk',x0,y0,w,h,'<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="'+Math.max(1,lkEmu(w))+'" h="'+Math.max(1,lkEmu(h))+'"'+(p.open?' fill="none"':'')+'>'+path+'</a:path></a:pathLst></a:custGeom>',p.open?'<a:noFill/>':fillX(p.fill),lnX(p.stroke,p.sw));
    }else if(p.t==='txt')o+=pptxText(p.x,p.y,p.w,p.lines,p.size,p.bold,p.color,p.align,p.lh);
  });
  if(sl.foot&&sl.foot.N&&sl.foot.n>1){
    o+=pptxText(40,508,500,[latin('Laporan Kinerja Kuartalan '+sl.foot.y+'  |  '+sl.foot.co)],8,false,LK.mut,'l',10);
    o+=pptxText(820,508,100,[sl.foot.n+' / '+sl.foot.N],8,false,LK.mut,'r',10);
  }
  return o;
}
function lkPptx(slides,Y){
  var NS='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"',H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',RT='http://schemas.openxmlformats.org/officeDocument/2006/relationships/',n=slides.length,f=[];
  var ct=H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>'+slides.map(function(_,i){return'<Override PartName="/ppt/slides/slide'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'}).join('')+'</Types>';
  f.push(['[Content_Types].xml',ct]);
  f.push(['_rels/.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+RT+'officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="'+RT+'extended-properties" Target="docProps/app.xml"/></Relationships>']);
  f.push(['docProps/core.xml',H+'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Laporan Kinerja Kuartalan '+Y+'</dc:title><dc:creator>Dasbor Usaha</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">'+new Date().toISOString().slice(0,19)+'Z</dcterms:created></cp:coreProperties>']);
  f.push(['docProps/app.xml',H+'<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Dasbor Usaha</Application><Slides>'+n+'</Slides></Properties>']);
  f.push(['ppt/presentation.xml',H+'<p:presentation '+NS+'><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>'+slides.map(function(_,i){return'<p:sldId id="'+(256+i)+'" r:id="rId'+(i+3)+'"/>'}).join('')+'</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>']);
  f.push(['ppt/_rels/presentation.xml.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+RT+'slideMaster" Target="slideMasters/slideMaster1.xml"/><Relationship Id="rId2" Type="'+RT+'theme" Target="theme/theme1.xml"/>'+slides.map(function(_,i){return'<Relationship Id="rId'+(i+3)+'" Type="'+RT+'slide" Target="slides/slide'+(i+1)+'.xml"/>'}).join('')+'</Relationships>']);
  f.push(['ppt/slideMasters/slideMaster1.xml',H+'<p:sldMaster '+NS+'><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr><a:defRPr sz="2800"/></a:lvl1pPr></p:titleStyle><p:bodyStyle><a:lvl1pPr><a:defRPr sz="1800"/></a:lvl1pPr></p:bodyStyle><p:otherStyle><a:lvl1pPr><a:defRPr sz="1800"/></a:lvl1pPr></p:otherStyle></p:txStyles></p:sldMaster>']);
  f.push(['ppt/slideMasters/_rels/slideMaster1.xml.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+RT+'slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="'+RT+'theme" Target="../theme/theme1.xml"/></Relationships>']);
  f.push(['ppt/slideLayouts/slideLayout1.xml',H+'<p:sldLayout '+NS+' type="blank" preserve="1"><p:cSld name="Kosong"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>']);
  f.push(['ppt/slideLayouts/_rels/slideLayout1.xml.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+RT+'slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>']);
  var cl=function(n,c){return'<a:'+n+'><a:srgbClr val="'+c+'"/></a:'+n+'>'},fl='<a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst>',ln='<a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="28575"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>',ef='<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>',bg='<a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst>';
  f.push(['ppt/theme/theme1.xml',H+'<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Dasbor"><a:themeElements><a:clrScheme name="Dasbor">'+cl('dk1','1B2B3A')+cl('lt1','FFFFFF')+cl('dk2','0F2A47')+cl('lt2','F3F6F8')+cl('accent1','0E8C82')+cl('accent2','2F6FB5')+cl('accent3','C99A2E')+cl('accent4','7A5BC9')+cl('accent5','D64550')+cl('accent6','1E9E6A')+cl('hlink','2F6FB5')+cl('folHlink','7A5BC9')+'</a:clrScheme><a:fontScheme name="Dasbor"><a:majorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Dasbor">'+fl+ln+ef+bg+'</a:fmtScheme></a:themeElements></a:theme>']);
  slides.forEach(function(sl,i){
    f.push(['ppt/slides/slide'+(i+1)+'.xml',H+'<p:sld '+NS+'><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="'+sl.bg.slice(1)+'"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'+lkPptxShapes(sl)+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>']);
    f.push(['ppt/slides/_rels/slide'+(i+1)+'.xml.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+RT+'slideLayout" Target="../slideLayouts/slideLayout1.xml"/></Relationships>']);
  });
  return zipStore(f);
}
/* ---------- tampilan menu ---------- */
function viewLapKuartal(){
  var ys=lkYears(),o=nxS(),Y=ys.indexOf(o.lkYear)>=0?o.lkYear:ys[0],R=lkCalc(Y),sl=lkBuild(R);
  var seg='<div class="seg" role="group" aria-label="Tahun laporan">'+ys.map(function(y){return'<button type="button" class="'+(y===Y?'on':'')+'" data-act="lk-year" data-m="'+y+'" aria-pressed="'+(y===Y)+'">'+y+'</button>'}).join('')+'</div>';
  var head='<section class="card s12"><div class="cardhead ctl"><h2>Laporan Kinerja Kuartalan '+Y+'</h2><span class="actions">'+seg+'<button type="button" class="btn primary" data-act="lk-pdf" data-y="'+Y+'">Unduh PDF</button><button type="button" class="btn primary" data-act="lk-pptx" data-y="'+Y+'">Unduh PowerPoint</button></span></div>'+
    '<p class="hint">Deck '+sl.length+' slide (16:9) untuk rapat manajemen: ringkasan eksekutif, kinerja Q1 sampai Q4, profitabilitas, komposisi penjualan, operasional, serta sorotan dan rekomendasi. Datanya dihitung dari penjualan, jurnal, Management Target, dan pengiriman. File PowerPoint dapat diedit setelah diunduh.'+(R.hasGL?'':' Belum ada data jurnal, jadi laba dan biaya ditampilkan "-".')+'</p></section>';
  return'<div class="grid">'+head+'<div class="s12 lk-grid">'+sl.map(function(s,i){return'<figure class="lk-slide" aria-label="Slide '+(i+1)+'">'+lkSvg(s)+'<figcaption>Slide '+(i+1)+'</figcaption></figure>'}).join('')+'</div></div>';
}
async function onLkExport(kind,Y){
  var R=lkCalc(Y),sl=lkBuild(R);
  if(kind==='pdf')await saveFile('Laporan-Kuartalan-'+Y+'.pdf',lkPdf(sl));
  else await saveFile('Laporan-Kuartalan-'+Y+'.pptx',lkPptx(sl,Y));
}
