/* ---------- Nota Penjualan (2 per A4) ---------- */
function terbilang(n){
  n=Math.floor(Math.abs(n||0));if(n===0)return'Nol rupiah';
  var s=['','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas'];
  function t(n){
    if(n<12)return s[n];if(n<20)return t(n-10)+' belas';
    if(n<100)return t(Math.floor(n/10))+' puluh'+(n%10?' '+t(n%10):'');
    if(n<200)return'seratus'+(n%100?' '+t(n%100):'');
    if(n<1000)return t(Math.floor(n/100))+' ratus'+(n%100?' '+t(n%100):'');
    if(n<2000)return'seribu'+(n%1000?' '+t(n%1000):'');
    if(n<1e6)return t(Math.floor(n/1000))+' ribu'+(n%1000?' '+t(n%1000):'');
    if(n<1e9)return t(Math.floor(n/1e6))+' juta'+(n%1e6?' '+t(n%1e6):'');
    if(n<1e12)return t(Math.floor(n/1e9))+' miliar'+(n%1e9?' '+t(n%1e9):'');
    return t(Math.floor(n/1e12))+' triliun'+(n%1e12?' '+t(n%1e12):'');
  }
  var r=t(n)+' rupiah';return r.charAt(0).toUpperCase()+r.slice(1);
}
function notaData(faktur){
  var L=S.data.penjualan.filter(function(x){return x.faktur===faktur});if(!L.length)return null;
  var h=L[0],eff=ppnEff(S.tax),gross=0,dis=0,ong=0,ppn=0,dpp=0,fee=0,bul=0;
  L.forEach(function(x){gross+=x.qty*x.harga;dis+=x.diskon||0;ong+=x.ongkir||0;fee+=x.feeCod||0;bul+=x.bulat||0;ppn+=salePpn(x,eff);dpp+=x.total});
  var kats=[];L.forEach(function(x){if(x.kategori&&kats.indexOf(x.kategori)<0)kats.push(x.kategori)});
  return{h:h,items:L,gross:gross,dis:dis,ong:ong,fee:fee,bul:bul,ppn:ppn,dpp:dpp,noPpn:h.kenaPpn==='Tidak',kat:kats.join(', '),total:dpp+ppn+ong+fee+bul};
}
function notaPdf(faktur){
  var N=notaData(faktur);if(!N)throw new Error('Faktur tidak ditemukan');
  var meta=apSignMeta('Penjualan',faktur),pdf=makePdf(),W=pdf.W,H=pdf.H,M=30,CW=W-2*M;
  var lg=dataUrlJpeg(meta.logo);if(lg)pdf.setImage(lg.bin,lg.w,lg.h);
  var NAVY=[0.08,0.12,0.25],TEAL=[0,0.55,0.5],INK=[0.07,0.1,0.14],GRAY=[0.42,0.46,0.5],FILL=[0.95,0.97,0.98],BRD=[0.78,0.83,0.86],WHITE=[1,1,1],LIGHT=[0.85,0.9,0.95];
  var sg=signLabels({divisi:'Finance'},meta),printed='Dicetak dari Dasbor Usaha, '+meta.printedAt;
  function box(x,y,w,h,fill){if(fill)pdf.rect(x,y,w,h,fill);pdf.line(x,y,x+w,y,.5,BRD);pdf.line(x,y+h,x+w,y+h,.5,BRD);pdf.line(x,y,x,y+h,.5,BRD);pdf.line(x+w,y,x+w,y+h,.5,BRD)}
  function cut(t,w,size,bold){t=latin(t==null?'':t);if(tw(t,size,bold)<=w)return t;var n=t.length;while(n>2&&tw(t.slice(0,n)+'..',size,bold)>w)n--;return t.slice(0,n)+'..'}
  var items=N.items,cap=items.length>7?30:7,half=items.length<=7,pages=[];
  for(var i=0;i<items.length;i+=cap)pages.push(items.slice(i,i+cap));
  var fx=[.056,.40,.19,.07,.145,.139];
  function draw(yo,chunk,last,pi){
    var y=yo+22,x0=M;
    pdf.rect(x0,y,CW,42,NAVY);pdf.rect(x0,y+42,CW,2,TEAL);
    var tx=x0+12;
    if(lg){var lh=32,lw=Math.min(60,lg.w/lg.h*lh);lh=lw/(lg.w/lg.h);pdf.rect(x0+6,y+5,lw+6,32,WHITE);pdf.image(x0+9,y+5+(32-lh)/2,lw,lh);tx=x0+6+lw+16}
    pdf.text(tx,y+15,S.company||'',{size:11,bold:true,color:WHITE,maxW:CW-(tx-x0)-135});
    wrapText(companyAddr().join('  |  '),CW-(tx-x0)-130,6.5,false).slice(0,2).forEach(function(l,i){pdf.text(tx,y+25+i*8,l,{size:6.5,color:LIGHT})});
    pdf.text(x0+CW-10,y+17,'NOTA PENJUALAN',{size:13,bold:true,color:WHITE,align:'r'});
    pdf.text(x0+CW-10,y+29,'No. '+faktur+(pages.length>1?'  ('+(pi+1)+'/'+pages.length+')':''),{size:8,color:LIGHT,align:'r'});
    y+=50;
    var h=N.h,rh=15,ib=y;box(x0,ib,CW,rh*3,FILL);
    pdf.line(x0+CW/2,ib,x0+CW/2,ib+rh*3,.5,BRD);pdf.line(x0,ib+rh,x0+CW,ib+rh,.4,BRD);pdf.line(x0,ib+rh*2,x0+CW,ib+rh*2,.4,BRD);
    var cod=h.metode==='COD',nc=h.metode==='Non COD';
    var L1=[['No. Faktur',faktur,1],['Tanggal',fd(h.tgl),0],['Kategori',N.kat||'-',0]],R1=[['Pelanggan',h.pelanggan||'-',1],['Status','[ '+(cod?'X':'  ')+' ] COD    [ '+(nc?'X':'  ')+' ] Non COD',0],['Ekspedisi',h.ekspedisi||'',0]];
    L1.forEach(function(r,i){pdf.text(x0+8,ib+10+i*rh,r[0],{size:8,color:GRAY});pdf.text(x0+78,ib+10+i*rh,':',{size:8,color:GRAY});pdf.text(x0+88,ib+10+i*rh,cut(r[1],CW/2-100,8.5,!!r[2]),{size:8.5,bold:!!r[2],color:INK})});
    R1.forEach(function(r,i){var rx=x0+CW/2;pdf.text(rx+8,ib+10+i*rh,r[0],{size:8,color:GRAY});pdf.text(rx+62,ib+10+i*rh,':',{size:8,color:GRAY});pdf.text(rx+72,ib+10+i*rh,cut(r[1],CW/2-84,8.5,!!r[2]),{size:8.5,bold:!!r[2],color:INK})});
    y=ib+rh*3+6;
    var cw=fx.map(function(f){return CW*f}),xs=[],xx=x0;cw.forEach(function(w){xs.push(xx);xx+=w});
    pdf.rect(x0,y,CW,17,NAVY);
    ['No','Nama Produk','Kategori','Qty','Harga Satuan','Jumlah'].forEach(function(t,i){var r=i>=3;pdf.text(r?xs[i]+cw[i]-6:i===0?xs[i]+cw[i]/2:xs[i]+6,y+11.5,t,{size:8,bold:true,color:WHITE,align:i===0?'c':r?'r':'l'})});
    y+=17;var rt=y;
    chunk.forEach(function(x,i){
      var no=pi*cap+i+1;pdf.text(xs[0]+cw[0]/2,y+12,String(no),{size:8.5,color:INK,align:'c'});
      pdf.text(xs[1]+6,y+12,cut(x.produk||'-',cw[1]-12,8.5,true),{size:8.5,bold:true,color:INK});
      pdf.text(xs[2]+6,y+12,cut(x.kategori||'-',cw[2]-12,8.5),{size:8.5,color:INK});
      pdf.text(xs[3]+cw[3]-6,y+12,nf.format(x.qty),{size:8.5,color:INK,align:'r'});
      pdf.text(xs[4]+cw[4]-6,y+12,rp(x.harga),{size:8.5,color:INK,align:'r'});
      pdf.text(xs[5]+cw[5]-6,y+12,rp(x.qty*x.harga),{size:8.5,color:INK,align:'r'});
      y+=16;pdf.line(x0,y,x0+CW,y,.4,BRD);
    });
    pdf.line(x0,rt,x0,y,.5,BRD);pdf.line(x0+CW,rt,x0+CW,y,.5,BRD);
    for(var c=1;c<xs.length;c++)pdf.line(xs[c],rt,xs[c],y,.3,BRD);
    if(!last){pdf.text(x0+CW,y+12,'bersambung ke halaman berikutnya...',{size:7.5,color:GRAY,align:'r'});return}
    y+=6;
    var tw=CW*.4,tx0=x0+CW-tw,lw2=CW-tw-8,ty=y;
    var T=[['Total DPP',rp(N.gross)],['PPN',N.noPpn?'Tidak kena PPN':rp(N.ppn)],['Ongkos Kirim',rp(N.ong)],['Diskon',rp(N.dis)]];
    if(N.fee)T.push(['Fee COD',rp(N.fee)]);if(N.bul)T.push(['Pembulatan',(N.bul<0?'- ':'')+rp(Math.abs(N.bul))]);
    var th=T.length*14;
    T.forEach(function(r,i){var ry=ty+i*14;if(i%2===0)pdf.rect(tx0,ry,tw,14,FILL);pdf.text(tx0+6,ry+10,r[0],{size:8,color:INK});pdf.text(tx0+tw-6,ry+10,r[1],{size:8,color:INK,align:'r'})});
    pdf.line(tx0,ty,tx0+tw,ty,.5,BRD);pdf.line(tx0,ty,tx0,ty+th,.5,BRD);pdf.line(tx0+tw,ty,tx0+tw,ty+th,.5,BRD);
    pdf.rect(tx0,ty+th,tw,19,NAVY);pdf.text(tx0+6,ty+th+13,N.noPpn?'TOTAL (tanpa PPN)':'TOTAL',{size:8.5,bold:true,color:WHITE});pdf.text(tx0+tw-6,ty+th+13,rp(N.total),{size:9.5,bold:true,color:WHITE,align:'r'});
    box(x0,ty,lw2,26,FILL);pdf.text(x0+8,ty+10,'Terbilang',{size:8,bold:true,color:INK});
    var tb=wrapText(terbilang(N.total),lw2-70,8,false);pdf.text(x0+62,ty+10,tb[0]||'',{size:8,color:INK});if(tb[1])pdf.text(x0+62,ty+20,tb[1],{size:8,color:INK});
    box(x0,ty+30,lw2,32,FILL);pdf.text(x0+8,ty+41,'Catatan',{size:8,bold:true,color:INK});
    var cat=wrapText(N.h.catatan||'-',lw2-70,8,false);cat.slice(0,2).forEach(function(l,i){pdf.text(x0+62,ty+41+i*10,l,{size:8,color:INK})});
    y=ty+Math.max(75,th+19)+10;
    var bw=(CW-16)/3;
    sg.forEach(function(s,i){
      var bx=x0+i*(bw+8);pdf.rect(bx,y,bw,68,FILL);
      pdf.text(bx+bw/2,y+10,s.lbl,{size:7,color:GRAY,align:'c'});pdf.text(bx+bw/2,y+20,s.role,{size:8,bold:true,color:INK,align:'c'});
      if(s.ok)pdf.text(bx+bw/2,y+30,'Disetujui di Dasbor Usaha',{size:6.5,color:TEAL,align:'c'});
      pdf.line(bx+8,y+44,bx+bw-8,y+44,.6,INK);
      pdf.text(bx+bw/2,y+54,s.name||'(                                  )',{size:7.5,bold:!!s.name,color:s.name?INK:GRAY,align:'c'});
      pdf.text(bx+bw/2,y+64,s.tgl?'Tanggal: '+s.tgl:'Tanggal: ____ / ____ / ________',{size:6,color:GRAY,align:'c'});
    });
    y+=77;pdf.text(x0,y,printed,{size:6.5,color:GRAY});
  }
  pages.forEach(function(chunk,pi){
    pdf.addPage();var last=pi===pages.length-1;
    draw(0,chunk,last,pi);
    if(half){
      for(var x=M;x<W-M;x+=7)pdf.line(x,H/2,x+3.5,H/2,.4,[0.6,0.64,0.68]);
      pdf.text(W/2,H/2+10,'- - - gunting di sini - - -',{size:6.5,color:GRAY,align:'c'});
      draw(H/2,chunk,last,pi);
    }
  });
  return pdf.finish();
}
async function printNota(faktur){
  var dl=await getDl();
  if(!dl){toast('Unduhan hanya tersedia saat halaman ini dibuka di Claude.',true);return}
  var name='Nota_Penjualan_'+String(faktur).replace(/[^A-Za-z0-9_-]/g,'')+'_2_per_A4.pdf',data;
  try{data=notaPdf(faktur)}catch(e){toast('Nota gagal disusun: '+shortMsg(e&&e.message),true);return}
  try{await dl.save({filename:name,data:data});toast('File siap: '+name);logAdd('Cetak nota penjualan',faktur)}
  catch(e){var c=e&&e.code;toast(c==='declined'?'Unduhan dibatalkan.':'Unduhan tidak bisa dilakukan di tampilan ini ('+(c||'galat')+').',c!=='declined')}
}
function poPdf(no){
  var L=S.data.po.filter(function(p){return p.no===no});if(!L.length)throw new Error('PO tidak ditemukan');
  var meta=apSignMeta('PO',no),pdf=makePdf(),W=pdf.W,M=36,CW=W-2*M,sg=signLabels({divisi:'Purchasing'},meta);
  var lg=dataUrlJpeg(meta.logo);if(lg)pdf.setImage(lg.bin,lg.w,lg.h);
  var NAVY=[0.08,0.12,0.25],TEAL=[0,0.55,0.5],INK=[0.07,0.1,0.14],GRAY=[0.42,0.46,0.5],FILL=[0.95,0.97,0.98],BRD=[0.78,0.83,0.86],WHITE=[1,1,1],LIGHT=[0.85,0.9,0.95];
  var h=L[0],aktif=L.filter(function(p){return p.status!=='Dibatalkan'}),total=sum(aktif,function(p){return p.qty*p.harga});
  var sup=S.data.pemasok.find(function(x){return x.nama===h.pemasok}),cap=24,pages=[];
  for(var i=0;i<L.length;i+=cap)pages.push(L.slice(i,i+cap));
  var cw=[28,70,CW*.58-98,CW*.08,CW*.16,CW*.18],xs=[M,M+28,M+98,M+CW*.58,M+CW*.66,M+CW*.82];
  function cut(t,w,size,bold){t=latin(t==null?'':t);if(tw(t,size,bold)<=w)return t;var n=t.length;while(n>2&&tw(t.slice(0,n)+'..',size,bold)>w)n--;return t.slice(0,n)+'..'}
  pages.forEach(function(chunk,pi){
    pdf.addPage();var y=30,last=pi===pages.length-1;
    pdf.rect(M,y,CW,46,NAVY);pdf.rect(M,y+46,CW,2,TEAL);var tx=M+12;
    if(lg){var lh=34,lw=Math.min(64,lg.w/lg.h*lh);lh=lw/(lg.w/lg.h);pdf.rect(M+6,y+6,lw+6,34,WHITE);pdf.image(M+9,y+6+(34-lh)/2,lw,lh);tx=M+6+lw+16}
    pdf.text(tx,y+17,S.company||'',{size:12,bold:true,color:WHITE,maxW:CW-(tx-M)-150});
    wrapText(companyAddr().join('  |  '),CW-(tx-M)-150,7,false).slice(0,3).forEach(function(l,i){pdf.text(tx,y+27+i*8,l,{size:7,color:LIGHT})});
    pdf.text(M+CW-10,y+20,'PURCHASE ORDER',{size:14,bold:true,color:WHITE,align:'r'});
    pdf.text(M+CW-10,y+33,'No. '+no+(pages.length>1?'  ('+(pi+1)+'/'+pages.length+')':''),{size:8.5,color:LIGHT,align:'r'});
    y+=62;
    pdf.rect(M,y,CW,50,FILL);
    pdf.text(M+8,y+13,'Kepada (Pemasok)',{size:7.5,color:GRAY});pdf.text(M+8,y+26,cut(h.pemasok,CW*.5,10),{size:10,bold:true,color:INK});
    if(sup){var ct=[sup.kontak,sup.telp].filter(Boolean).join('  |  ');if(ct)pdf.text(M+8,y+38,cut(ct,CW*.5,8),{size:8,color:INK})}
    pdf.text(M+CW*.62,y+13,'Tanggal PO',{size:7.5,color:GRAY});pdf.text(M+CW*.62+70,y+13,fd(h.tgl),{size:8.5,color:INK});
    pdf.text(M+CW*.62,y+26,'Perkiraan kirim',{size:7.5,color:GRAY});pdf.text(M+CW*.62+70,y+26,h.tglKirim?fd(h.tglKirim):'-',{size:8.5,color:INK});
    pdf.text(M+CW*.62,y+39,'Jumlah barang',{size:7.5,color:GRAY});pdf.text(M+CW*.62+70,y+39,String(aktif.length)+' item',{size:8.5,color:INK});
    y+=60;
    pdf.rect(M,y,CW,18,NAVY);
    ['No','Kode','Nama Barang','Qty','Harga','Nilai'].forEach(function(t,c){pdf.text(c>=3?xs[c]+cw[c]-6:xs[c]+6,y+12,t,{size:8,bold:true,color:WHITE,align:c>=3?'r':'l'})});
    y+=18;var rt=y;
    chunk.forEach(function(x,i){
      var n=pi*cap+i+1,bat=x.status==='Dibatalkan';
      if(i%2===1)pdf.rect(M,y,CW,16,FILL);
      pdf.text(xs[0]+6,y+11,String(n),{size:8.5,color:INK});pdf.text(xs[1]+6,y+11,cut(x.kode,cw[1]-8,8.5),{size:8.5,color:INK});
      pdf.text(xs[2]+6,y+11,cut(brgName(x.kode)+(bat?' (dibatalkan)':''),cw[2]-10,8.5),{size:8.5,color:INK});
      pdf.text(xs[3]+cw[3]-6,y+11,nf.format(x.qty),{size:8.5,color:INK,align:'r'});
      pdf.text(xs[4]+cw[4]-6,y+11,rp(x.harga),{size:8.5,color:INK,align:'r'});
      pdf.text(xs[5]+cw[5]-6,y+11,rp(x.qty*x.harga),{size:8.5,color:INK,align:'r'});
      y+=16;pdf.line(M,y,M+CW,y,.4,BRD);
    });
    pdf.line(M,rt,M,y,.5,BRD);pdf.line(M+CW,rt,M+CW,y,.5,BRD);
    if(!last){pdf.text(M+CW,y+12,'bersambung ke halaman berikutnya...',{size:7.5,color:GRAY,align:'r'});return}
    y+=8;var tw=CW*.42,tx0=M+CW-tw;
    pdf.rect(tx0,y,tw,20,NAVY);pdf.text(tx0+8,y+14,'TOTAL',{size:9,bold:true,color:WHITE});pdf.text(tx0+tw-8,y+14,rp(total),{size:10,bold:true,color:WHITE,align:'r'});
    var tb=wrapText('Terbilang: '+terbilang(total),CW*.5,8,false);tb.slice(0,2).forEach(function(l,i){pdf.text(M,y+12+i*10,l,{size:8,color:INK})});
    y+=30;pdf.text(M,y,'Harga belum termasuk PPN kecuali dinyatakan lain. Mohon konfirmasi penerimaan PO ini.'+(h.ket?' Catatan: '+h.ket:''),{size:7.5,color:GRAY});
    y+=16;var bw=(CW-16)/3;
    sg.forEach(function(s,i){
      var bx=M+i*(bw+8);pdf.rect(bx,y,bw,68,FILL);
      pdf.text(bx+bw/2,y+10,s.lbl,{size:7,color:GRAY,align:'c'});pdf.text(bx+bw/2,y+20,s.role,{size:8,bold:true,color:INK,align:'c'});
      if(s.ok)pdf.text(bx+bw/2,y+30,'Disetujui di Dasbor Usaha',{size:6.5,color:TEAL,align:'c'});
      pdf.line(bx+8,y+44,bx+bw-8,y+44,.6,INK);
      pdf.text(bx+bw/2,y+54,s.name||'(                                  )',{size:7.5,bold:!!s.name,color:s.name?INK:GRAY,align:'c'});
      pdf.text(bx+bw/2,y+64,s.tgl?'Tanggal: '+s.tgl:'Tanggal: ____ / ____ / ________',{size:6,color:GRAY,align:'c'});
    });
    pdf.text(M,y+82,'Dicetak dari Dasbor Usaha, '+meta.printedAt,{size:6.5,color:GRAY});
  });
  return pdf.finish();
}
async function printPo(no){
  var dl=await getDl();
  if(!dl){toast('Unduhan hanya tersedia saat halaman ini dibuka di Claude.',true);return}
  var name='PO_'+String(no).replace(/[^A-Za-z0-9_-]/g,'')+'.pdf',data;
  try{data=poPdf(no)}catch(e){toast('PO gagal disusun: '+shortMsg(e&&e.message),true);return}
  try{await dl.save({filename:name,data:data});toast('File siap: '+name);logAdd('Cetak PO',no)}
  catch(e){var c=e&&e.code;toast(c==='declined'?'Unduhan dibatalkan.':'Unduhan tidak bisa dilakukan di tampilan ini ('+(c||'galat')+').',c!=='declined')}
}

/* ---------- Penerimaan retur di gudang ---------- */
function rtDone(p){return/Retur diterima gudang/.test(p.ket||'')}
function rtPending(){return S.data.paket.filter(function(p){return p.status==='Retur'&&!rtDone(p)})}
function rtItems(p){
  var by={},ord=[];
  S.data.mutasi.forEach(function(m){
    if(m.no===p.faktur&&m.jenis==='Pengeluaran'&&m.qty<0){
      var k=m.kode,b=/^Bonus/.test(m.ket||'');
      if(!by[k]){by[k]={kode:k,qty:0,gud:m.gudang,bonus:b};ord.push(k)}
      by[k].qty+=-m.qty;
    }
  });
  if(!ord.length){
    S.data.penjualan.filter(function(x){return x.faktur===p.faktur}).forEach(function(x){
      var st=S.data.stok.find(function(z){return z.nama===x.produk});if(!st)return;
      if(!by[st.kode]){by[st.kode]={kode:st.kode,qty:0,gud:GUDANG0,bonus:false};ord.push(st.kode)}
      by[st.kode].qty+=x.qty;
    });
  }
  return ord.map(function(k){return by[k]});
}
function rtCur(){return S.rtResi?rtPending().find(function(p){return p.resi===S.rtResi}):null}
function rtPick(raw){
  var code=String(raw||'').trim().toUpperCase().replace(/\s+/g,'');if(!code)return;
  var p=S.data.paket.find(function(x){return String(x.resi).toUpperCase()===code});
  if(!p){S.rtMsg={t:'Resi '+code+' tidak ditemukan di data paket.',err:true};S.rtResi=''}
  else if(rtDone(p)){S.rtMsg={t:'Retur resi '+p.resi+' sudah diterima gudang sebelumnya.',err:true};S.rtResi=''}
  else if(p.status!=='Retur'){S.rtMsg={t:'Paket '+p.resi+' berstatus '+p.status+', bukan Retur. Ubah status paket menjadi Retur di Monitoring Paket jika paketnya memang kembali.',err:true};S.rtResi=''}
  else{S.rtResi=p.resi;S.rtMsg=null}
  renderView();var el=$('rtScan');if(el&&!S.rtResi)el.focus()
}
function viewRetur(){
  var P=rtPending(),cur=rtCur(),gud=gudangList(S.data);
  var done=S.data.paket.filter(rtDone).slice().sort(function(a,b){return b.tgl-a.tgl}).slice(0,10);
  var scan='<section class="card s12"><div class="cardhead"><h2>Terima retur paket</h2></div>'+
    '<div class="form-grid"><label for="rtScan" class="wide">Scan atau ketik No. Resi paket retur<input id="rtScan" list="dlRt" autocomplete="off" placeholder="Scan resi lalu Enter" value="'+esc(S.rtResi||'')+'"><datalist id="dlRt">'+P.map(function(x){return'<option value="'+esc(x.resi)+'">'+esc(x.pelanggan+' - '+x.faktur)+'</option>'}).join('')+'</datalist></label></div>'+
    '<p class="msg'+(S.rtMsg&&S.rtMsg.err?' err':'')+'" style="margin-top:6px">'+esc(S.rtMsg?S.rtMsg.t:'')+'</p></section>';
  var form='';
  if(cur){
    var it=rtItems(cur),pi=S.data.piutang.find(function(x){return x.faktur===cur.faktur}),canRev=pi&&pi.dibayar<pi.jumlah-0.5;
    var rows=it.map(function(x,i){var s0=stokOf(x.kode);return'<tr><td><b>'+esc(x.kode)+'</b> '+esc(s0?s0.nama:'')+(x.bonus?' <span class="chip">Bonus</span>':'')+'</td><td class="r n">'+nf.format(x.qty)+'</td><td><input class="rtq" data-i="'+i+'" type="number" min="0" max="'+x.qty+'" step="1" value="'+x.qty+'" style="width:90px"></td><td><select class="rtk" data-i="'+i+'"><option>Baik</option><option>Rusak</option></select></td></tr>'}).join('');
    form=formCard('rtrForm','Retur '+cur.resi+' - '+cur.pelanggan+' ('+cur.faktur+')',
      inp('rtTgl','Tanggal diterima','type="date" required value="'+iso(TODAY)+'"')+gudInput('rtGud','Gudang tujuan',(it[0]&&it[0].gud)||GUDANG0)+
      '<div class="wide">'+(it.length?'<table><thead><tr><th>Barang</th><th class="r">Dikirim</th><th>Diterima</th><th>Kondisi</th></tr></thead><tbody>'+rows+'</tbody></table>':'<p class="empty">Isi barang tidak ditemukan untuk faktur ini.</p>')+'</div>'+
      (canRev?'<label class="chk wide" for="rtBatal"><input type="checkbox" id="rtBatal" checked> Batalkan faktur yang belum dibayar (jurnal balik penjualan dan piutang, hanya jika semua barang diterima)</label>':'<p class="hint wide">Faktur sudah dibayar atau tidak punya piutang, jadi tidak dibatalkan otomatis. Pengembalian dana dicatat terpisah.</p>'),
      'Terima retur','Barang kondisi Baik masuk stok gudang dan HPP-nya dijurnal balik (Dr Persediaan 1400, Cr HPP 5100). Barang Rusak tidak masuk stok. Paket ditandai Retur diterima gudang dan masuk pelacakan.','s12');
  }
  var pc=[{k:'tgl',l:'Tanggal kirim',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'resi',l:'No Resi',v:function(x){return x.resi},nw:1},{k:'faktur',l:'Faktur',v:function(x){return x.faktur},nw:1},{k:'pel',l:'Pelanggan',v:function(x){return x.pelanggan}},{k:'kurir',l:'Kurir',v:function(x){return x.kurir}},
    {k:'a',l:'',ns:1,v:function(){return 0},f:function(x){return'<button type="button" class="btn sm primary" data-act="rt-pick" data-resi="'+esc(x.resi)+'">Terima</button>'}}];
  var dc=[{k:'resi',l:'No Resi',v:function(x){return x.resi},nw:1},{k:'faktur',l:'Faktur',v:function(x){return x.faktur},nw:1},{k:'pel',l:'Pelanggan',v:function(x){return x.pelanggan}},{k:'ket',l:'Keterangan',v:function(x){return x.ket},f:function(x){return esc(String(x.ket||'').split(' | ').slice(-1)[0])}}];
  return'<div class="grid"><div class="s12"><div class="kpis">'+kpi('Retur menunggu gudang',nf.format(P.length),'<span>Paket status Retur belum diterima</span>',P.length>0)+kpi('Sudah diterima',nf.format(S.data.paket.filter(rtDone).length),'<span>Tercatat di gudang</span>')+'</div></div>'+scan+form+
    '<section class="card s12"><h2>Retur menunggu diterima gudang</h2>'+table('rtpend',pc,P,{nosort:true,empty:'Tidak ada retur yang menunggu.'})+'</section>'+
    '<section class="card s12"><h2>Retur yang sudah diterima</h2>'+table('rtdone',dc,done,{nosort:true,empty:'Belum ada retur yang diterima.'})+'</section></div>';
}
function onRetur(){
  var p=rtCur();if(!p)return fail('rtrForm','Pilih paket retur dulu.');
  var tgl=pdate(v('rtTgl')),gud=v('rtGud').trim(),it=rtItems(p);
  if(!tgl||!gud)return fail('rtrForm','Isi tanggal dan gudang tujuan.');
  if(!it.length)return fail('rtrForm','Isi barang untuk faktur '+p.faktur+' tidak ditemukan.');
  var qs=[].slice.call(document.querySelectorAll('.rtq')),ks=[].slice.call(document.querySelectorAll('.rtk')),tot=0,full=true,baik=[],rusak=[],val=0;
  for(var i=0;i<it.length;i++){
    var q=Math.floor(+qs[i].value),k=ks[i].value;
    if(!(q>=0)||q>it[i].qty)return fail('rtrForm','Jumlah diterima '+it[i].kode+' harus 0 sampai '+it[i].qty+'.');
    tot+=q;if(q<it[i].qty)full=false;
    if(q>0){var s0=stokOf(it[i].kode);if(!s0)return fail('rtrForm','Barang '+it[i].kode+' tidak ada di sheet Stok.');
      if(k==='Baik'){baik.push({s:s0,q:q});val+=Math.round(q*s0.hpp)}else rusak.push(it[i].kode+' x'+q)}
  }
  if(!(tot>0))return fail('rtrForm','Isi jumlah diterima minimal satu barang.');
  var no=baik.length?docNo('RTR'):'',ket0='Retur '+p.faktur+' resi '+p.resi+' - '+p.pelanggan;
  var apps=[],ups=[],lines=[],rev='';
  if(baik.length){apps.push(['Mutasi',baik.map(function(b){return mutObj(no,'Penerimaan',b.s.kode,gud,b.q,ket0,tgl)})]);baik.forEach(function(b){ups.push({sheet:'Stok',obj:b.s,field:'stok',value:b.s.stok+b.q})});lines.push(['1400',val,0],['5100',0,val])}
  var pi=S.data.piutang.find(function(x){return x.faktur===p.faktur}),bt=$('rtBatal');
  if(bt&&bt.checked&&pi&&pi.dibayar<pi.jumlah-0.5&&full){
    var rows=S.data.penjualan.filter(function(x){return x.faktur===p.faktur}),dpp=sum(rows,function(x){return x.total}),ong=sum(rows,function(x){return x.ongkir||0})+sum(rows,function(x){return(x.feeCod||0)+(x.bulat||0)}),gross=pi.jumlah-pi.dibayar,ppn=Math.max(0,pi.jumlah-dpp-ong);
    lines.push(['4100',dpp,0],['2200',ppn,0],ong>=0?['6400',ong,0]:['6400',0,-ong],['1300',0,pi.jumlah]);
    ups.push({sheet:'Piutang',obj:pi,field:'dibayar',value:pi.jumlah});rows.forEach(function(x){ups.push({sheet:'Penjualan',obj:x,field:'status',value:'Retur'})});rev=' Faktur '+p.faktur+' dibatalkan ('+rp(pi.jumlah)+').';
  }
  if(lines.length)apps.push(['Jurnal',jLines(tgl,'Penerimaan '+ket0,lines)]);
  var rk=(baik.length?'Baik '+baik.map(function(b){return b.s.kode+' x'+b.q}).join(', '):'')+(rusak.length?(baik.length?'; ':'')+'Rusak '+rusak.join(', '):'');
  ups.push({sheet:'Paket',obj:p,field:'ket',value:(p.ket?p.ket+' | ':'')+'Retur diterima gudang '+fd(tgl)+' ('+rk+')'});
  apps.push(['Lacak',[{tgl:tgl,resi:p.resi,status:'Retur',lokasi:'Gudang '+gud,ket:'Retur diterima gudang: '+rk}]]);
  commit('rtrForm',{appends:apps,updates:ups,ok:'Retur '+p.resi+' diterima ('+rk+').'+rev,after:function(){S.rtResi='';S.rtMsg=null}});
}

/* ---------- Pembuatan Invoice ---------- */
function invList(){
  var seen={},out=[],r=range();
  S.data.penjualan.forEach(function(x){
    if(!x.faktur||seen[x.faktur])return;
    if(!inR(x.tgl,r)||!qmatch(x.faktur,x.pelanggan))return;
    seen[x.faktur]=1;
    var N=notaData(x.faktur),pi=S.data.piutang.find(function(z){return z.faktur===x.faktur}),termin=+getSet('inv.termin','14')||0;
    var sisa=pi?Math.max(0,pi.jumlah-pi.dibayar):(x.status==='Lunas'?0:N.total);
    var st=x.status==='Retur'?'Retur':(sisa>0.5?'Belum Lunas':'Lunas');
    out.push({faktur:x.faktur,tgl:x.tgl,pelanggan:x.pelanggan,hp:x.hp,total:N.total,sisa:sisa,status:st,tempo:pi&&pi.jatuhTempo?pi.jatuhTempo:addDays(x.tgl,termin)});
  });
  return out.sort(function(a,b){return b.tgl-a.tgl||(a.faktur<b.faktur?1:-1)});
}
function viewInvoice(){
  var rows=invList(),bel=rows.filter(function(x){return x.status==='Belum Lunas'});
  var cols=[
    {k:'faktur',l:'No Invoice',v:function(x){return x.faktur},nw:1},
    {k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},
    {k:'pel',l:'Pelanggan',v:function(x){return x.pelanggan}},
    {k:'tempo',l:'Jatuh Tempo',v:function(x){return x.tempo},f:function(x){return x.status==='Belum Lunas'&&x.tempo<TODAY?'<b style="color:var(--crit,#c0392b)">'+esc(fd(x.tempo))+'</b>':esc(fd(x.tempo))},nw:1},
    {k:'total',l:'Total Tagihan',al:'r',n:1,v:function(x){return x.total},f:function(x){return rp(x.total)}},
    {k:'sisa',l:'Sisa',al:'r',n:1,v:function(x){return x.sisa},f:function(x){return x.sisa>0.5?rp(x.sisa):'<span class="dim">-</span>'}},
    {k:'st',l:'Status',v:function(x){return x.status},f:function(x){return chip(x.status,x.status==='Lunas'?'ok':x.status==='Retur'?'crit':'warn')}},
    {k:'a',l:'',ns:1,v:function(){return 0},f:function(x){return'<button type="button" class="btn sm primary" data-act="inv-print" data-f="'+esc(x.faktur)+'">Buat Invoice</button>'}}];
  var cfg=formCard('invForm','Pengaturan invoice',
    '<label for="invRek" class="wide">Rekening pembayaran<textarea id="invRek" rows="3" placeholder="BCA 1234567890 a.n. PT Contoh">'+esc(getSet('inv.rek',''))+'</textarea></label>'+
    inp('invTermin','Termin default (hari)','type="number" min="0" step="1" value="'+esc(getSet('inv.termin','14'))+'"')+
    '<label for="invSyarat" class="wide">Syarat dan catatan di invoice<textarea id="invSyarat" rows="3" placeholder="Pembayaran paling lambat pada tanggal jatuh tempo. Barang yang sudah dibeli tidak dapat ditukar.">'+esc(getSet('inv.syarat',''))+'</textarea></label>',
    'Simpan pengaturan','Dipakai di semua invoice yang dicetak. Jatuh tempo diambil dari data piutang; kalau tidak ada, tanggal faktur ditambah termin default.','s12');
  return'<div class="grid"><section class="card s12"><div class="sumline"><span><b>'+nf.format(rows.length)+'</b> faktur</span><span>Belum lunas <b>'+nf.format(bel.length)+'</b></span><span>Sisa tagihan <b>'+rp(sum(bel,function(x){return x.sisa}))+'</b></span></div>'+
    '<p class="hint" style="margin:8px 0">Pilih faktur lalu tekan Buat Invoice untuk mengunduh invoice A4 satu halaman (surat tagihan dengan jatuh tempo dan rekening pembayaran). Faktur dibuat dari menu Penjualan atau Fulfillment.</p>'+
    table('invoice',cols,rows,{empty:'Belum ada faktur pada periode ini.'})+'</section>'+invManCard()+cfg+'</div>';
}
function onInvSet(){saveSettings('invForm',{'inv.rek':v('invRek').trim(),'inv.termin':String(Math.max(0,Math.round(num(v('invTermin')))||0)),'inv.syarat':v('invSyarat').trim()},'Pengaturan invoice tersimpan.')}
function invoicePdf(faktur){
  var N=notaData(faktur);if(!N)throw new Error('Faktur tidak ditemukan');
  var pi=S.data.piutang.find(function(z){return z.faktur===faktur}),h=N.h,termin=+getSet('inv.termin','14')||0;
  var tempo=pi&&pi.jatuhTempo?pi.jatuhTempo:addDays(h.tgl,termin),sisa=pi?Math.max(0,pi.jumlah-pi.dibayar):(h.status==='Lunas'?0:N.total),dibayar=N.total-sisa;
  var retur=h.status==='Retur',lunas=!retur&&sisa<=0.5;
  var meta=apSignMeta('Penjualan',faktur),pdf=makePdf(),W=pdf.W,H=pdf.H,M=40,CW=W-2*M;
  var lg=dataUrlJpeg(meta.logo);if(lg)pdf.setImage(lg.bin,lg.w,lg.h);
  var NAVY=[0.08,0.12,0.25],TEAL=[0,0.55,0.5],INK=[0.07,0.1,0.14],GRAY=[0.42,0.46,0.5],FILL=[0.95,0.97,0.98],BRD=[0.78,0.83,0.86],WHITE=[1,1,1],LIGHT=[0.85,0.9,0.95],RED=[0.75,0.2,0.2],GRN=[0.1,0.55,0.3];
  var sg=signLabels({divisi:'Finance'},meta);
  function cut(t,w,size,bold){t=latin(t==null?'':t);if(tw(t,size,bold)<=w)return t;var n=t.length;while(n>2&&tw(t.slice(0,n)+'..',size,bold)>w)n--;return t.slice(0,n)+'..'}
  var items=N.items,cap=22,pages=[];for(var i=0;i<items.length;i+=cap)pages.push(items.slice(i,i+cap));
  var fx=[.06,.44,.1,.2,.2],cw=fx.map(function(f){return CW*f}),xs=[],xx=M;cw.forEach(function(w){xs.push(xx);xx+=w});
  pages.forEach(function(chunk,pi2){
    pdf.addPage();var y=36,last=pi2===pages.length-1;
    pdf.rect(M,y,CW,56,NAVY);pdf.rect(M,y+56,CW,2,TEAL);var tx=M+14;
    if(lg){var lh=40,lw=Math.min(76,lg.w/lg.h*lh);lh=lw/(lg.w/lg.h);pdf.rect(M+8,y+8,lw+8,40,WHITE);pdf.image(M+12,y+8+(40-lh)/2,lw,lh);tx=M+8+lw+20}
    pdf.text(tx,y+19,S.company||'',{size:13,bold:true,color:WHITE,maxW:CW-(tx-M)-125});
    wrapText(companyAddr().join('  |  '),CW-(tx-M)-130,7,false).slice(0,3).forEach(function(l,i){pdf.text(tx,y+29+i*9,l,{size:7,color:LIGHT})});
    pdf.text(M+CW-12,y+26,'INVOICE',{size:20,bold:true,color:WHITE,align:'r'});
    pdf.text(M+CW-12,y+42,'No. '+faktur+(pages.length>1?'  ('+(pi2+1)+'/'+pages.length+')':''),{size:8.5,color:LIGHT,align:'r'});
    y+=72;
    pdf.rect(M,y,CW/2-6,70,FILL);pdf.text(M+10,y+13,'Ditagihkan kepada',{size:7.5,color:GRAY});
    pdf.text(M+10,y+27,h.pelanggan||'-',{size:10.5,bold:true,color:INK,maxW:CW/2-30});
    var al=wrapText([h.alamat,h.kec,h.kota,h.prov,h.kodepos].filter(Boolean).join(', ')||'-',CW/2-30,8,false);al.slice(0,2).forEach(function(l,i){pdf.text(M+10,y+40+i*10,l,{size:8,color:INK})});
    if(h.hp)pdf.text(M+10,y+64,'Telp '+h.hp,{size:8,color:INK});
    var rx=M+CW/2+6,rw=CW/2-6;pdf.rect(rx,y,rw,70,FILL);
    [['Tanggal invoice',fd(h.tgl)],['Jatuh tempo',fd(tempo)],['Metode',h.metode||'-'],['Status',retur?'RETUR':lunas?'LUNAS':'BELUM LUNAS']].forEach(function(r,i){
      pdf.text(rx+10,y+14+i*15,r[0],{size:8,color:GRAY});
      pdf.text(rx+rw-10,y+14+i*15,r[1],{size:i===3?9:8.5,bold:i===3,color:i===3?(retur?RED:lunas?GRN:RED):INK,align:'r'});
    });
    y+=84;
    pdf.rect(M,y,CW,19,NAVY);
    ['No','Deskripsi','Qty','Harga Satuan','Jumlah'].forEach(function(t,i){var r=i>=2;pdf.text(i===0?xs[i]+cw[i]/2:r?xs[i]+cw[i]-8:xs[i]+8,y+13,t,{size:8.5,bold:true,color:WHITE,align:i===0?'c':r?'r':'l'})});
    y+=19;var rt=y;
    chunk.forEach(function(x,i){
      if(i%2===1)pdf.rect(M,y,CW,18,FILL);
      pdf.text(xs[0]+cw[0]/2,y+12.5,String(pi2*cap+i+1),{size:8.5,color:INK,align:'c'});
      var nm=x.produk||'-';if(wrapText(nm,cw[1]-16,8.5,true).length<=1)pdf.text(xs[1]+8,y+12.5,nm,{size:8.5,bold:true,color:INK});else wrapText(nm,cw[1]-16,6.6,true).slice(0,2).forEach(function(l,li){pdf.text(xs[1]+8,y+8+li*7.5,l,{size:6.6,bold:true,color:INK,maxW:cw[1]-16})});
      pdf.text(xs[2]+cw[2]-8,y+12.5,nf.format(x.qty),{size:8.5,color:INK,align:'r'});
      pdf.text(xs[3]+cw[3]-8,y+12.5,rp(x.harga),{size:8.5,color:INK,align:'r'});
      pdf.text(xs[4]+cw[4]-8,y+12.5,rp(x.qty*x.harga),{size:8.5,color:INK,align:'r'});
      y+=18;pdf.line(M,y,M+CW,y,.4,BRD);
    });
    pdf.line(M,rt,M,y,.5,BRD);pdf.line(M+CW,rt,M+CW,y,.5,BRD);
    if(!last){pdf.text(M+CW,y+14,'bersambung ke halaman berikutnya...',{size:7.5,color:GRAY,align:'r'});return}
    y+=10;var tw=CW*.46,tx0=M+CW-tw,T=[['Subtotal',rp(N.gross)],['Diskon','- '+rp(N.dis)],['PPN',N.noPpn?'Tidak kena PPN':rp(N.ppn)],['Ongkos kirim',rp(N.ong)]];
    if(N.fee)T.push(['Fee COD',rp(N.fee)]);if(N.bul)T.push(['Pembulatan',(N.bul<0?'- ':'')+rp(Math.abs(N.bul))]);
    if(dibayar>0.5&&!retur)T.push(['Sudah dibayar','- '+rp(dibayar)]);
    T.forEach(function(r,i){var ry=y+i*15;if(i%2===0)pdf.rect(tx0,ry,tw,15,FILL);pdf.text(tx0+8,ry+10.5,r[0],{size:8.5,color:INK});pdf.text(tx0+tw-8,ry+10.5,r[1],{size:8.5,color:INK,align:'r'})});
    var ty=y+T.length*15;
    pdf.rect(tx0,ty,tw,24,NAVY);pdf.text(tx0+8,ty+16,retur?'TOTAL (RETUR)':lunas?'TOTAL LUNAS':'SISA TAGIHAN',{size:9,bold:true,color:WHITE});pdf.text(tx0+tw-8,ty+16,rp(retur?N.total:lunas?N.total:sisa),{size:11,bold:true,color:WHITE,align:'r'});
    var lw2=CW-tw-12,tb=wrapText('Terbilang: '+terbilang(retur||lunas?N.total:sisa),lw2-16,8,false);
    pdf.rect(M,y,lw2,44,FILL);tb.slice(0,3).forEach(function(l,i){pdf.text(M+8,y+13+i*11,l,{size:8,color:INK})});
    y=ty+36;
    var rek=getSet('inv.rek',''),sy=[getSet('inv.syarat',''),h.catatan?'Catatan: '+h.catatan:''].filter(Boolean).join(' '),bh=0;
    if(rek||!lunas){
      var rl=wrapText(rek||'Hubungi kami untuk informasi pembayaran.',CW-20,8.5,false).slice(0,4);bh=24+rl.length*11;
      pdf.rect(M,y,CW,bh,FILL);pdf.rect(M,y,3,bh,TEAL);pdf.text(M+12,y+13,'Informasi pembayaran',{size:8,bold:true,color:INK});
      rl.forEach(function(l,i){pdf.text(M+12,y+26+i*11,l,{size:8.5,color:INK})});y+=bh+8;
    }
    if(sy){var sl=wrapText(sy,CW-20,8,false).slice(0,4);pdf.text(M,y+9,'Syarat dan catatan',{size:8,bold:true,color:INK});sl.forEach(function(l,i){pdf.text(M,y+21+i*10,l,{size:8,color:GRAY})});y+=24+sl.length*10}
    y=Math.max(y+10,H-170);
    var bw=(CW-16)/3;
    sg.forEach(function(s,i){
      var bx=M+i*(bw+8);pdf.rect(bx,y,bw,76,FILL);
      pdf.text(bx+bw/2,y+11,s.lbl,{size:7,color:GRAY,align:'c'});pdf.text(bx+bw/2,y+22,s.role,{size:8,bold:true,color:INK,align:'c'});
      if(s.ok)pdf.text(bx+bw/2,y+33,'Disetujui di Dasbor Usaha',{size:6.5,color:TEAL,align:'c'});
      pdf.line(bx+8,y+50,bx+bw-8,y+50,.6,INK);
      pdf.text(bx+bw/2,y+61,s.name||'(                                  )',{size:7.5,bold:!!s.name,color:s.name?INK:GRAY,align:'c'});
      pdf.text(bx+bw/2,y+71,s.tgl?'Tanggal: '+s.tgl:'Tanggal: ____ / ____ / ________',{size:6,color:GRAY,align:'c'});
    });
    pdf.text(M,y+90,'Dicetak dari Dasbor Usaha, '+meta.printedAt,{size:6.5,color:GRAY});
  });
  return pdf.finish();
}
async function printInvoice(faktur){
  var dl=await getDl();
  if(!dl){toast('Unduhan hanya tersedia saat halaman ini dibuka di Claude.',true);return}
  var name='Invoice_'+String(faktur).replace(/[^A-Za-z0-9_-]/g,'')+'.pdf',data;
  try{data=invoicePdf(faktur)}catch(e){toast('Invoice gagal disusun: '+shortMsg(e&&e.message),true);return}
  try{await dl.save({filename:name,data:data});toast('File siap: '+name);logAdd('Cetak invoice',faktur)}
  catch(e){var c=e&&e.code;toast(c==='declined'?'Unduhan dibatalkan.':'Unduhan tidak bisa dilakukan di tampilan ini ('+(c||'galat')+').',c!=='declined')}
}
/* ---------- Invoice manual (tanpa stok) ---------- */
function invManRows(){var h='';for(var i=0;i<8;i++)h+='<div class="wide" style="display:grid;grid-template-columns:3fr 1fr 1.4fr;gap:8px"><input class="imd" placeholder="Deskripsi '+(i+1)+(i?' (opsional)':'')+'" autocomplete="off"'+(i?'':' required')+'><input class="imq" type="number" min="1" step="1" placeholder="Qty" value="'+(i?'':'1')+'"><input class="imh" type="number" min="0" step="1" placeholder="Harga satuan (Rp)"></div>';return h}
function invManCard(){
  return formCard('invManForm','Buat invoice manual (jasa atau tagihan tanpa stok)',
    inp('imPel','Pelanggan','required autocomplete="off"','wide')+inp('imHp','No HP','autocomplete="off"')+inp('imTgl','Tanggal invoice','type="date" required value="'+iso(TODAY)+'"')+
    inp('imAlamat','Alamat','autocomplete="off"','wide')+inp('imKat','Kategori','autocomplete="off" value="Jasa"')+inp('imTermin','Jatuh tempo (hari)','type="number" min="0" step="1" value="'+esc(getSet('inv.termin','14'))+'"')+
    sel('imPpn','PPN','<option value="Ya"'+(ppnDef()==='Ya'?' selected':'')+'>Kena PPN</option><option value="Tidak"'+(ppnDef()==='Tidak'?' selected':'')+'>Tanpa PPN</option>')+
    '<p class="hint wide" style="margin:6px 0 0">Rincian tagihan (kosongkan baris yang tidak dipakai)</p>'+invManRows(),
    'Buat invoice','Invoice tercatat sebagai faktur penjualan belum lunas: Piutang (1300) didebit, Penjualan (4100) dan PPN Keluaran (2200) dikredit. Tidak ada mutasi stok dan HPP. Setelah tersimpan, tekan Buat Invoice di daftar untuk mengunduh PDF. Pelunasan dicatat di menu Piutang.','s12');
}
function onInvMan(){
  var pel=v('imPel').trim(),tgl=pdate(v('imTgl')),ds=[].slice.call(document.querySelectorAll('.imd')),qs=[].slice.call(document.querySelectorAll('.imq')),hs=[].slice.call(document.querySelectorAll('.imh')),L=[];
  if(!pel||!tgl)return fail('invManForm','Isi pelanggan dan tanggal.');
  for(var i=0;i<ds.length;i++){
    var d=ds[i].value.trim(),q=Math.floor(+qs[i].value),h=Math.round(+hs[i].value);
    if(!d&&!hs[i].value)continue;
    if(!d)return fail('invManForm','Deskripsi baris '+(i+1)+' kosong.');
    if(!(q>0))return fail('invManForm','Qty baris '+(i+1)+' harus lebih dari 0.');
    if(!(h>=0)||!hs[i].value)return fail('invManForm','Harga baris '+(i+1)+' tidak valid.');
    L.push({d:d,q:q,h:h});
  }
  if(!L.length)return fail('invManForm','Isi minimal satu baris tagihan.');
  var noPpn=v('imPpn')!=='Ya',dpp=sum(L,function(x){return x.q*x.h}),ppn=noPpn?0:Math.round(dpp*ppnEff(S.tax)),gross=dpp+ppn,termin=Math.max(0,Math.round(+v('imTermin')||0));
  var faktur=nextNo(S.data.penjualan,'faktur','INV-'+TODAY.getFullYear()+'-',4),kat=v('imKat').trim()||'Jasa',si=salesInfo();
  var rows=L.map(function(x){return{tgl:tgl,faktur:faktur,pelanggan:pel,kategori:kat,produk:x.d,qty:x.q,harga:x.h,total:x.q*x.h,status:'Belum Lunas',kenaPpn:noPpn?'Tidak':'Ya',sales:si.nama||'',divisi:si.divisi||'',hp:v('imHp').trim(),prov:'',kota:'',kec:'',alamat:v('imAlamat').trim(),metode:'Non COD',ekspedisi:'',ongkir:0,diskon:0}});
  var ket='Penjualan '+faktur+' - '+pel+' (invoice manual)';
  commit('invManForm',{appends:[['Penjualan',rows],['Piutang',[{faktur:faktur,pelanggan:pel,tglFaktur:tgl,jatuhTempo:addDays(tgl,termin),jumlah:gross,dibayar:0}]],['Jurnal',jLines(tgl,ket,[['1300',gross,0],['4100',0,dpp],['2200',0,ppn]])]],ok:'Invoice '+faktur+' dibuat ('+rp(gross)+'). Tekan Buat Invoice di daftar untuk mengunduh PDF.'});
}

/* ---------- Audit Internal ---------- */
var AUD_RISK=['Tinggi','Sedang','Rendah'],AUD_ST=['Terbuka','Dalam Tindak Lanjut','Selesai','Risiko Diterima'],AUD_AREA=['Penjualan','Piutang','Persediaan','Pembelian','Kas dan Bank','Aset Tetap','Pajak','Pengiriman dan Retur','Sistem dan Akses','Lainnya'];
function audMissing(){return!S.demo&&!S.idx.Audit}
function audTests(){
  var D=S.data,out=[];
  function add(area,judul,list,risk,tab,desc){out.push({area:area,judul:judul,n:list.length,risk:risk,tab:tab,desc:desc,ex:list.slice(0,4)})}
  var stByNama={};D.stok.forEach(function(s){stByNama[s.nama]=s});
  var rug=D.penjualan.filter(function(x){var s=stByNama[x.produk];return x.status!=='Retur'&&s&&x.qty>0&&x.total/x.qty<s.hpp-0.5}).map(function(x){return x.faktur+' '+x.produk});
  add('Penjualan','Penjualan di bawah harga pokok (HPP)',rug,'Tinggi','penjualan','Harga jual per unit setelah diskon lebih rendah dari HPP saat ini.');
  var by={};D.penjualan.forEach(function(x){var e=by[x.faktur]||(by[x.faktur]={g:0,d:0});e.g+=x.qty*x.harga;e.d+=x.diskon||0});
  var dis=Object.keys(by).filter(function(k){return by[k].g>0&&by[k].d/by[k].g>0.2}).map(function(k){return k+' ('+Math.round(by[k].d/by[k].g*100)+'%)'});
  add('Penjualan','Diskon lebih dari 20% nilai faktur',dis,'Sedang','penjualan','Diskon besar perlu persetujuan dan alasan tertulis.');
  var nums=D.penjualan.map(function(x){var m=/^INV-(\d{4})-(\d+)$/.exec(x.faktur);return m?{y:m[1],n:+m[2]}:null}).filter(Boolean),gap=[],g={};
  nums.forEach(function(x){(g[x.y]||(g[x.y]={}))[x.n]=1});Object.keys(g).forEach(function(y){var mx=Math.max.apply(null,Object.keys(g[y]).map(Number));for(var i=1;i<mx;i++)if(!g[y][i])gap.push('INV-'+y+'-'+String(i).padStart(4,'0'))});
  add('Penjualan','Nomor faktur loncat (urutan tidak berurutan)',gap,'Sedang','penjualan','Nomor yang hilang bisa berarti faktur dihapus atau dibatalkan tanpa catatan.');
  var tg=D.piutang.filter(function(x){return x.jumlah-x.dibayar>0.5&&x.jatuhTempo&&diffDays(TODAY,x.jatuhTempo)>30}).map(function(x){return x.faktur+' '+x.pelanggan+' ('+diffDays(TODAY,x.jatuhTempo)+' hari)'});
  add('Piutang','Piutang lewat jatuh tempo lebih dari 30 hari',tg,'Tinggi','piutang','Perlu penagihan atau penyisihan piutang.');
  var big=D.mutasi.filter(function(m){var s=stokOf(m.kode);return m.jenis==='Pengeluaran'&&!/^(Penjualan|Bonus|Retur ke pemasok)/.test(m.ket||'')&&s&&-m.qty*s.hpp>=1000000}).map(function(m){return m.no+' '+m.kode+' '+m.ket});
  add('Persediaan','Pengeluaran stok non-penjualan bernilai besar (Rp 1 juta atau lebih)',big,'Tinggi','keluar','Pengeluaran barang di luar penjualan harus punya dasar dan persetujuan.');
  var adj=D.mutasi.filter(function(m){return m.jenis==='Penyesuaian'}).map(function(m){return m.no+' '+m.kode+' '+m.qty});
  add('Persediaan','Penyesuaian stok manual',adj,'Sedang','opname','Setiap penyesuaian perlu ditinjau: selisih opname atau koreksi.');
  var low=D.stok.filter(function(s){return s.stok<0}).map(function(s){return s.kode+' '+s.stok});
  add('Persediaan','Stok bernilai negatif',low,'Tinggi','stok','Stok negatif menandakan penjualan atau mutasi tanpa penerimaan.');
  var ap=(D.po||[]).filter(function(p){return p.status==='Dipesan'&&p.tgl&&diffDays(TODAY,p.tgl)>30}).map(function(p){return p.no+' '+p.pemasok});
  add('Pembelian','PO lebih dari 30 hari belum diterima',ap,'Sedang','po','Tindak lanjuti pemasok atau batalkan PO.');
  var rs={};D.paket.forEach(function(p){if(p.resi)rs[p.resi]=(rs[p.resi]||0)+1});
  add('Pengiriman dan Retur','No resi ganda',Object.keys(rs).filter(function(k){return rs[k]>1}),'Tinggi','pkdaftar','Satu resi dipakai lebih dari satu paket.');
  var rt=D.paket.filter(function(p){return p.status==='Retur'&&!rtDone(p)&&p.tgl&&diffDays(TODAY,p.tgl)>7}).map(function(p){return p.resi+' '+p.pelanggan});
  add('Pengiriman dan Retur','Retur belum diterima gudang lebih dari 7 hari',rt,'Sedang','terimaretur','Barang retur belum tercatat masuk gudang.');
  var as=(D.aset||[]).filter(function(a){return(a.status||'Aktif')!=='Dilepas'&&(a.kondisi==='Hilang'||a.kondisi==='Rusak Berat')}).map(function(a){return a.kode+' '+a.nama+' ('+a.kondisi+')'});
  add('Aset Tetap','Aset hilang atau rusak berat masih aktif',as,'Sedang','asetdata','Pertimbangkan pelepasan atau penghapusan aset.');
  var noKat=(D.aset||[]).filter(function(a){return(a.status||'Aktif')!=='Dilepas'&&!a.kat}).map(function(a){return a.kode+' '+a.nama});
  add('Aset Tetap','Aset tanpa kategori dan kelompok pajak',noKat,'Rendah','asetdata','Penyusutan fiskal memakai Kelompok 3 bila kategori kosong.');
  var us=D.pengguna||[],nonAdm=us.filter(function(u){return u.aktif==='Ya'&&!isAdm(u.peran)&&u.mode==='Edit'&&String(u.akses||'').split(',').length>=GROUP_IDS.length-1}).map(function(u){return u.nama+' ('+u.peran+')'});
  add('Sistem dan Akses','Pengguna non-Admin dengan akses Edit ke hampir semua menu',nonAdm,'Sedang','pengguna','Batasi akses sesuai tugas (pemisahan tugas).');
  var nsd=us.filter(function(u){return u.aktif==='Ya'&&!u.userId}).map(function(u){return u.nama});
  add('Sistem dan Akses','Pengguna aktif tanpa User ID',nsd,'Rendah','pengguna','Pengguna tanpa User ID tidak bisa dilacak di log.');
  return out;
}
function audRows(){return(S.data.audit||[]).slice().sort(function(a,b){return String(b.no)<String(a.no)?-1:1})}
function viewAudit(){
  var T=audTests(),I=integritas(S.data,TODAY),R=audRows(),open=R.filter(function(x){return x.status==='Terbuka'||x.status==='Dalam Tindak Lanjut'});
  var hi=open.filter(function(x){return x.risiko==='Tinggi'}).length,late=open.filter(function(x){return x.tenggat&&x.tenggat<TODAY}).length;
  var okI=I.filter(function(c){return c.ok}).length,exc=T.filter(function(t){return t.n>0}),ok2=T.length-exc.length;
  var skor=Math.round((okI+ok2)/(I.length+T.length)*100);
  var kp=kpi('Skor kontrol',skor+'%','<span>'+(okI+ok2)+' dari '+(I.length+T.length)+' uji lulus</span>',skor<80)+kpi('Temuan terbuka',nf.format(open.length),'<span>'+hi+' berisiko tinggi</span>',hi>0)+kpi('Lewat tenggat',nf.format(late),'<span>Tindak lanjut terlambat</span>',late>0)+kpi('Temuan selesai',nf.format(R.filter(function(x){return x.status==='Selesai'}).length),'<span>Dari '+nf.format(R.length)+' tercatat</span>');
  var cols=[{k:'r',l:'Risiko',v:function(x){return AUD_RISK.indexOf(x.risk)},f:function(x){return chip(x.risk,x.risk==='Tinggi'?'crit':x.risk==='Sedang'?'warn':'')},nw:1},{k:'a',l:'Area',v:function(x){return x.area},nw:1},{k:'j',l:'Pengecualian',v:function(x){return x.judul},f:function(x){return'<b>'+esc(x.judul)+'</b><br><span class="dim">'+esc(x.ex.join('; '))+(x.n>x.ex.length?'; +'+(x.n-x.ex.length)+' lagi':'')+'</span>'}},{k:'n',l:'Jumlah',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},{k:'t',l:'',ns:1,v:function(){return 0},f:function(x){return'<button type="button" class="btn sm" data-act="aud-from" data-j="'+esc(x.judul)+'">Catat temuan</button>'}}];
  var ic=[{k:'s',l:'Status',v:function(x){return x.ok?1:0},f:function(x){return chip(x.ok?'Lulus':x.level==='warn'?'Perhatian':'Gagal',x.ok?'ok':x.level==='warn'?'warn':'crit')},nw:1},{k:'j',l:'Uji rekonsiliasi',v:function(x){return x.judul}},{k:'d',l:'Hasil',v:function(x){return x.detail}},{k:'a',l:'Tindakan',ns:1,v:function(x){return''},f:function(x){if(x.ok)return'';var fx=(x.id==='jual'||x.id==='piutang')&&audNoJurnal().length?'<button type="button" class="btn sm primary" data-act="aud-fix"'+(S.busy?' disabled':'')+'>Buat jurnal otomatis</button> ':'';return fx+(x.tab&&canTab(x.tab)?'<a class="btn sm" href="#'+x.tab+'">Buka</a>':'')}}];
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div>'+
    '<section class="card s12"><h2>Pengecualian yang perlu ditinjau</h2>'+table('audexc',cols,exc.sort(function(a,b){return AUD_RISK.indexOf(a.risk)-AUD_RISK.indexOf(b.risk)}),{nosort:true,empty:'Semua uji pengecualian lulus. Tidak ada transaksi yang perlu ditinjau.'})+'</section>'+
    '<section class="card s12"><h2>Rekonsiliasi buku besar dengan sub-ledger</h2>'+(audNoJurnal().length?'<p class="hint">Ada '+audNoJurnal().length+' faktur penjualan yang belum punya jurnal. Tombol <b>Buat jurnal otomatis</b> membuatkan jurnal pendapatan (dan piutang bila belum ada) untuk faktur itu, sehingga selisih Piutang dan akun 1300 ikut hilang.</p>':'')+table('audint',ic,I,{nosort:true})+'<p class="msg" data-for="audFix" style="margin-top:8px"></p></section></div>';
}
function viewAudTemuan(){
  var R=audRows(),pre=S.audPre||{},A=access();
  var ban=audMissing()?'<section class="card s12"><h2>Sheet Audit belum ada</h2><p class="hint">Register temuan disimpan di sheet <b>Audit</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="Audit"'+(S.busy?' disabled':'')+'>Buat sheet Audit</button></div></section>':'';
  var f=formCard('audForm','Catat temuan audit',
    sel('auArea','Area',AUD_AREA.map(function(a){return'<option'+(pre.area===a?' selected':'')+'>'+a+'</option>'}).join(''))+sel('auRisk','Risiko',AUD_RISK.map(function(a){return'<option'+(pre.risk===a?' selected':'')+'>'+a+'</option>'}).join(''))+
    inp('auTemuan','Temuan','required autocomplete="off" value="'+esc(pre.temuan||'')+'" placeholder="Apa yang ditemukan"','wide')+inp('auRek','Rekomendasi','autocomplete="off" placeholder="Perbaikan yang disarankan"','wide')+
    inp('auPic','PIC tindak lanjut','autocomplete="off"')+inp('auTenggat','Tenggat','type="date" value="'+iso(addDays(TODAY,14))+'"'),'Simpan temuan','Temuan dari tombol Catat temuan di Ringkasan Audit terisi otomatis.','s4');
  var upd=formCard('audUpd','Perbarui tindak lanjut',
    sel('auNo','Temuan','<option value="">- pilih -</option>'+R.filter(function(x){return x.status!=='Selesai'&&x.status!=='Risiko Diterima'}).map(function(x){return'<option value="'+esc(x.no)+'">'+esc(x.no+' - '+String(x.temuan).slice(0,50))+'</option>'}).join(''),'wide')+
    sel('auSt','Status baru',AUD_ST.map(function(a){return'<option>'+a+'</option>'}).join(''))+inp('auTl','Catatan tindak lanjut','autocomplete="off"','wide'),'Perbarui','Status Selesai atau Risiko Diterima mengisi tanggal selesai hari ini.','s4');
  var cols=[{k:'no',l:'No',v:function(x){return x.no},nw:1},{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'area',l:'Area',v:function(x){return x.area}},{k:'risk',l:'Risiko',v:function(x){return AUD_RISK.indexOf(x.risiko)},f:function(x){return chip(x.risiko,x.risiko==='Tinggi'?'crit':x.risiko==='Sedang'?'warn':'')},nw:1},
    {k:'tm',l:'Temuan dan rekomendasi',v:function(x){return x.temuan},f:function(x){return'<b>'+esc(x.temuan)+'</b>'+(x.rekom?'<br><span class="dim">'+esc(x.rekom)+'</span>':'')+(x.tl?'<br><span class="dim">Tindak lanjut: '+esc(x.tl)+'</span>':'')}},{k:'pic',l:'PIC',v:function(x){return x.pic}},
    {k:'tg',l:'Tenggat',v:function(x){return x.tenggat},f:function(x){var l=x.tenggat&&x.tenggat<TODAY&&x.status!=='Selesai'&&x.status!=='Risiko Diterima';return x.tenggat?(l?'<b style="color:var(--crit,#c0392b)">'+esc(fd(x.tenggat))+'</b>':esc(fd(x.tenggat))):'-'},nw:1},{k:'st',l:'Status',v:function(x){return x.status},f:function(x){return chip(x.status,x.status==='Selesai'?'ok':x.status==='Terbuka'?'crit':'warn')}}];
  return'<div class="grid">'+ban+f+upd+'<section class="card s4"><h2>Ringkasan</h2><ul class="lst">'+AUD_ST.map(function(s){return'<li>'+esc(s)+' <b>'+R.filter(function(x){return x.status===s}).length+'</b></li>'}).join('')+'</ul></section><section class="card s12"><h2>Register temuan</h2>'+table('audtemuan',cols,R,{nosort:true,empty:'Belum ada temuan tercatat.'})+'</section></div>';
}
function onAudit(){
  if(audMissing())return fail('audForm','Sheet Audit belum ada. Tekan "Buat sheet Audit" di atas.');
  var tm=v('auTemuan').trim();if(!tm)return fail('audForm','Isi temuan.');
  var no=nextNo(S.data.audit,'no','AUD-',4),me=agMe();
  commit('audForm',{appends:[['Audit',[{no:no,tgl:TODAY,area:v('auArea'),risiko:v('auRisk'),temuan:tm,rekom:v('auRek').trim(),pic:v('auPic').trim(),tenggat:pdate(v('auTenggat')),status:'Terbuka',tl:'',tglSelesai:null,dibuat:me}]]],ok:'Temuan '+no+' tercatat.',after:function(){S.audPre=null}});
}
function onAuditUpd(){
  if(audMissing())return fail('audUpd','Sheet Audit belum ada.');
  var o=S.data.audit.find(function(x){return x.no===v('auNo')});if(!o)return fail('audUpd','Pilih temuan dulu.');
  var st=v('auSt'),fin=st==='Selesai'||st==='Risiko Diterima',tl=v('auTl').trim();
  if(fin&&!tl)return fail('audUpd','Isi catatan tindak lanjut sebelum menutup temuan.');
  var ups=[{sheet:'Audit',obj:o,field:'status',value:st},{sheet:'Audit',obj:o,field:'tglSelesai',value:fin?TODAY:null}];if(tl)ups.push({sheet:'Audit',obj:o,field:'tl',value:tl});
  commit('audUpd',{updates:ups,ok:'Temuan '+o.no+' diperbarui ke '+st+'.'});
}
/* ---------- Modul lanjutan: rekonsiliasi, opname, pengingat, penagihan, retur pemasok, margin, barcode ---------- */
function nxS(){return S.nx||(S.nx={})}
function nxDate(s){
  s=String(s||'').trim();var m=s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if(m){var y=+m[3];if(y<100)y+=2000;return new Date(y,+m[2]-1,+m[1])}
  m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return new Date(+m[1],+m[2]-1,+m[3]);
  return null;
}
function nxCsv(txt){
  var t=parseCsv(txt||'');if(t.length<2)return null;var H={};
  t[0].forEach(function(h,i){H[String(h==null?'':h).toLowerCase().replace(/[^a-z0-9]/g,'')]=i});
  return{H:H,rows:t.slice(1).filter(function(r){return r.some(function(c){return String(c).trim()})}),col:function(){for(var i=0;i<arguments.length;i++)if(H[arguments[i]]!==undefined)return H[arguments[i]];return-1}};
}
function nxG(r,i){return i<0?'':String(r[i]==null?'':r[i]).trim()}
function nxFile(slot,f){
  if(!f)return;var r=new FileReader();
  r.onload=function(){var o=nxS();o[slot]={txt:String(r.result||''),name:f.name};o[slot+'Sel']={};renderView()};
  r.readAsText(f,'utf-8');
}
function nxPhone(h){var d=String(h||'').replace(/[^0-9]/g,'');if(!d)return'';if(d.indexOf('0')===0)d='62'+d.slice(1);else if(d.indexOf('8')===0)d='62'+d;return d}
function nxWa(hp,txt){var p=nxPhone(hp);return'https://wa.me/'+(p?p:'')+'?text='+encodeURIComponent(txt)}
function nxLink(href,label){return'<a class="btn sm" href="'+esc(href)+'" target="_blank" rel="noopener">'+label+'</a>'}
function nxHpOf(pel){var x=S.data.penjualan.find(function(r){return r.pelanggan===pel&&r.hp});return x?x.hp:''}
function nxSeq(no,i){var m=/^(.*?)(\d+)$/.exec(String(no));return m?m[1]+String(+m[2]+i).padStart(m[2].length,'0'):no}
function jBatch(list){
  var out=[],base=S.data.jurnal;
  try{list.forEach(function(e){var r=jLines(e[0],e[1],e[2]);out=out.concat(r);S.data.jurnal=S.data.jurnal.concat(r)})}finally{S.data.jurnal=base}
  return out;
}
function nxMissing(names){return!S.demo&&names.some(function(n){return!S.idx[n]})}
function nxBanner(names,label){
  return nxMissing(names)?'<section class="card s12"><h2>Sheet '+esc(label)+' belum ada</h2><p class="hint">Data fitur ini disimpan di sheet <b>'+esc(names.join(', '))+'</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="'+esc(names.join(','))+'"'+(S.busy?' disabled':'')+'>Buat sheet '+esc(label)+'</button></div></section>':'';
}
function nxColMissing(sheet){var ix=S.idx&&S.idx[sheet];if(S.demo||!ix)return false;return SCHEMA[sheet].cols.some(function(c){return ix[c[1]]===undefined})}
async function nxAddCols(sheet){
  if(S.busy||S.demo)return;S.busy=true;renderView();
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    var r=rowsOf(await call(m,'get_values',{spreadsheetId:S.sheetId,range:sheetRef(sheet)+'!A1:AZ1'})),hd=r[0]||[],last=-1;
    for(var i=0;i<hd.length;i++)if(String(hd[i]==null?'':hd[i]).trim()!=='')last=i;
    var names=SCHEMA[sheet].cols.filter(function(c){return S.idx[sheet][c[1]]===undefined}).map(function(c){return c[0]});
    if(names.length)await call(m,'update_values',{spreadsheetId:S.sheetId,range:sheetRef(sheet)+'!'+colLetter(last+1)+'1',values:[names]});
    toast('Kolom ditambahkan di sheet '+sheet+': '+names.join(', ')+'.');
  }catch(e){toast(errMsg(e),true)}
  finally{S.busy=false}
  await loadAll(true);renderAll();
}
function nxColBanner(sheet,why){
  return nxColMissing(sheet)?'<section class="card s12"><h2>Kolom baru diperlukan di sheet '+esc(sheet)+'</h2><p class="hint">'+esc(why)+'</p><div class="actions"><button type="button" class="btn primary" data-act="nx-addcols" data-n="'+esc(sheet)+'"'+(S.busy?' disabled':'')+'>Tambah kolom otomatis</button></div></section>':'';
}
async function nxSave(name,data,log){
  var dl=await getDl();
  if(!dl){toast('Unduhan hanya tersedia saat halaman ini dibuka di Claude.',true);return}
  try{await dl.save({filename:name,data:data});toast('File siap: '+name);logAdd(log,name)}
  catch(e){var c=e&&e.code;toast(c==='declined'?'Unduhan dibatalkan.':'Unduhan tidak bisa dilakukan di tampilan ini ('+(c||'galat')+').',c!=='declined')}
}
function nxFileCard(slot,id,title,hint,extra,btnClear){
  var o=nxS()[slot];
  return'<section class="card s12"><h2>'+esc(title)+'</h2><div class="form-grid"><label for="'+id+'" class="wide">Berkas CSV<input id="'+id+'" type="file" accept=".csv,text/csv"></label>'+(extra||'')+'</div><p class="hint">'+hint+'</p>'+
    (o?'<p><b>'+esc(o.name)+'</b> dimuat. <button type="button" class="btn sm" data-act="nx-clear" data-n="'+slot+'">Hapus berkas</button></p>':'')+'</section>';
}

/* ----- #1 Rekonsiliasi COD kurir ----- */
function rcRows(){
  var o=nxS().rc,c=nxCsv(o&&o.txt);if(!c)return[];
  var ci={resi:c.col('noresi','resi','awb','nomorresi'),jml:c.col('jumlahdicairkan','dicairkan','jumlahcair','cair','transfer','jumlah','nilaicod'),fee:c.col('biayacod','feecod','fee','biaya','potongan'),tgl:c.col('tglcair','tanggalcair','tanggal','tgl'),ong:c.col('ongkir')};
  if(ci.resi<0||ci.jml<0)return null;
  var rem={},seen={};
  return c.rows.map(function(r,i){
    var resi=nxG(r,ci.resi).toUpperCase(),jml=Math.round(num(nxG(r,ci.jml))),fee=Math.round(num(nxG(r,ci.fee))),tgl=nxDate(nxG(r,ci.tgl))||TODAY,ong=Math.round(num(nxG(r,ci.ong)));
    var pk=S.data.paket.find(function(p){return String(p.resi).toUpperCase()===resi}),pi=pk&&pk.faktur?S.data.piutang.find(function(p){return p.faktur===pk.faktur}):null;
    var gross=jml+fee,st,note='',apply=0,sisa=0;
    var done=S.data.jurnal.some(function(l){return String(l.ket).indexOf('Pelunasan COD ')===0&&String(l.ket).indexOf('resi '+resi)>=0})||seen[resi];
    seen[resi]=1;
    if(pi){if(rem[pi.faktur]===undefined)rem[pi.faktur]=sisaPiut(pi);sisa=rem[pi.faktur]}
    if(!resi||!(jml>0))st='Tidak valid';
    else if(done){st='Sudah dicairkan';note='Resi ini sudah dicatat atau muncul dua kali'}
    else if(!pk){st='Tidak ditemukan';note='Resi tidak ada di data Paket'}
    else if(!pi){st='Tidak ditemukan';note='Faktur '+(pk.faktur||'-')+' tidak punya piutang'}
    else if(sisa<=0.5){st='Sudah lunas';note='Piutang '+pi.faktur+' sudah lunas'}
    else{var d=gross-sisa;if(Math.abs(d)<=1){st='Cocok';apply=gross}else if(d>1){st='Lebih bayar';note='Kurir mencairkan '+rp(d)+' lebih besar dari sisa piutang'}else{st='Kurang bayar';apply=gross;note='Kurang '+rp(-d)+' dari sisa piutang'}}
    if(apply>0)rem[pi.faktur]-=apply;
    if(pk&&ong>0&&pk.ongkir>0&&Math.abs(ong-pk.ongkir)>1)note+=(note?'. ':'')+'Ongkir kurir '+rp(ong)+' beda dari catatan '+rp(pk.ongkir);
    return{i:i,resi:resi,jml:jml,fee:fee,gross:gross,tgl:tgl,pk:pk,pi:pi,st:st,note:note,apply:apply,faktur:pk?pk.faktur:''};
  });
}
function viewRekonCod(){
  var R=rcRows(),o=nxS();
  var up=nxFileCard('rc','rcFile','Impor laporan pencairan kurir','Kolom: No Resi, Jumlah Dicairkan (yang masuk ke rekening), Biaya COD (potongan kurir), Tgl Cair, dan opsional Ongkir. Resi dicocokkan ke data Paket, lalu ke Piutang. Jumlah dicairkan ditambah biaya COD harus sama dengan sisa piutang.');
  if(!o.rc)return'<div class="grid">'+up+'</div>';
  if(R===null)return'<div class="grid">'+up+'<section class="card s12"><p class="msg err">Judul kolom wajib tidak ditemukan: No Resi dan Jumlah Dicairkan.</p></section></div>';
  var cnt=function(s){return R.filter(function(x){return x.st===s}).length},ap=R.filter(function(x){return x.apply>0}),cocok=R.filter(function(x){return x.st==='Cocok'});
  var kp=kpi('Baris laporan',nf.format(R.length),'<span>Dari berkas kurir</span>')+kpi('Cocok',nf.format(cnt('Cocok')),'<span>Siap dilunasi</span>')+kpi('Selisih',nf.format(cnt('Kurang bayar')+cnt('Lebih bayar')),'<span>Perlu ditinjau</span>',cnt('Kurang bayar')+cnt('Lebih bayar')>0)+kpi('Tidak ditemukan',nf.format(cnt('Tidak ditemukan')),'<span>Resi atau piutang tidak ada</span>',cnt('Tidak ditemukan')>0)+kpi('Total biaya COD',rpShort(sum(R,function(x){return x.fee})),'<span>Dibebankan ke 6400</span>');
  var cols=[{k:'resi',l:'No Resi',v:function(x){return x.resi},nw:1},{k:'fak',l:'Faktur',v:function(x){return x.faktur},f:function(x){return x.faktur?esc(x.faktur)+(x.pk?'<br><span class="dim">'+esc(x.pk.pelanggan)+'</span>':''):'<span class="dim">-</span>'}},
    {k:'tgl',l:'Tgl Cair',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'jml',l:'Dicairkan',al:'r',n:1,v:function(x){return x.jml},f:function(x){return rp(x.jml)}},{k:'fee',l:'Biaya COD',al:'r',n:1,v:function(x){return x.fee},f:function(x){return rp(x.fee)}},
    {k:'sisa',l:'Sisa piutang',al:'r',n:1,v:function(x){return x.pi?sisaPiut(x.pi):0},f:function(x){return x.pi?rp(sisaPiut(x.pi)):'<span class="dim">-</span>'}},
    {k:'st',l:'Status',v:function(x){return x.st},f:function(x){return chip(x.st,x.st==='Cocok'?'ok':x.st==='Kurang bayar'||x.st==='Lebih bayar'||x.st==='Sudah dicairkan'?'warn':x.st==='Sudah lunas'?'':'crit')},nw:1},{k:'note',l:'Catatan',v:function(x){return x.note},f:function(x){return x.note?'<span class="dim">'+esc(x.note)+'</span>':''}}];
  var form=formCard('rcForm','Terapkan pelunasan',sel('rcAkun','Dicairkan ke',cashOptions())+'<label class="chk wide" for="rcKurang"><input type="checkbox" id="rcKurang"> Ikut terapkan yang kurang bayar (piutang tetap terbuka sebesar sisanya)</label>',
    'Lunasi '+cocok.length+' baris','Tiap baris mencatat kas masuk (jumlah dicairkan), jurnal Dr Kas atau Bank dan Dr Beban Transportasi (6400, biaya COD), Cr Piutang (1300). Baris lebih bayar, tidak ditemukan, dan sudah dicairkan tidak diproses.','s12');
  return'<div class="grid">'+up+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+form+'<section class="card s12"><h2>Hasil pencocokan</h2>'+table('rctbl',cols,R,{nosort:true})+'</section></div>';
}
function onRekonCod(){
  var R=rcRows();if(!R||!R.length)return fail('rcForm','Pilih berkas laporan kurir dulu.');
  var ak=v('rcAkun'),kur=$('rcKurang')&&$('rcKurang').checked,use=R.filter(function(x){return x.apply>0&&(x.st==='Cocok'||(kur&&x.st==='Kurang bayar'))});
  if(!use.length)return fail('rcForm','Tidak ada baris yang bisa dilunasi.');
  var kas=[],jr=[],paid={},ups=[];
  use.forEach(function(x){
    var ket='Pelunasan COD '+x.faktur+' resi '+x.resi+' - '+x.pk.pelanggan;
    kas.push({tgl:x.tgl,ket:ket,jenis:'Masuk',akun:accName(ak),jumlah:x.jml});
    jr.push([x.tgl,ket,[[ak,x.jml,0],['6400',x.fee,0],['1300',0,x.gross]]]);
    paid[x.faktur]=(paid[x.faktur]||0)+x.gross;
  });
  Object.keys(paid).forEach(function(f){
    var p=S.data.piutang.find(function(y){return y.faktur===f}),nb=p.dibayar+paid[f];
    ups.push({sheet:'Piutang',obj:p,field:'dibayar',value:nb});
    if(nb>=p.jumlah-0.5)S.data.penjualan.filter(function(y){return y.faktur===f&&y.status!=='Lunas'&&y.status!=='Retur'}).forEach(function(y){ups.push({sheet:'Penjualan',obj:y,field:'status',value:'Lunas'})});
  });
  commit('rcForm',{appends:[['Kas',kas],['Jurnal',jBatch(jr)]],updates:ups,ok:use.length+' pencairan kurir dilunasi ke piutang (total '+rp(sum(use,function(x){return x.gross}))+', biaya COD '+rp(sum(use,function(x){return x.fee}))+').'});
}

/* ----- #2 Rekonsiliasi bank ----- */
function rbCompute(){
  var o=nxS(),c=nxCsv(o.rb&&o.rb.txt);if(!c)return null;
  var ak=o.rbAkun||'1200';
  var ci={tgl:c.col('tanggal','tgl','date','tanggaltransaksi'),ket:c.col('keterangan','uraian','deskripsi','description','berita','remark'),deb:c.col('debit','debet','keluar','db'),kre:c.col('kredit','masuk','cr'),amt:c.col('mutasi','jumlah','amount','nominal')};
  if(ci.tgl<0||(ci.deb<0&&ci.kre<0&&ci.amt<0))return{err:'Judul kolom wajib tidak ditemukan: Tanggal, Keterangan, dan Debit atau Kredit (atau Mutasi bertanda plus minus).'};
  var bank=[],lo=null,hi=null;
  c.rows.forEach(function(r,i){
    var t=nxDate(nxG(r,ci.tgl));if(!t)return;
    var a=ci.amt>=0&&ci.deb<0&&ci.kre<0?Math.round(num(nxG(r,ci.amt))):Math.round(num(nxG(r,ci.kre)))-Math.round(Math.abs(num(nxG(r,ci.deb))));
    if(!a)return;
    if(!lo||t<lo)lo=t;if(!hi||t>hi)hi=t;
    bank.push({i:i,tgl:t,ket:nxG(r,ci.ket),amt:a,m:null});
  });
  if(!bank.length)return{err:'Tidak ada baris bertanggal dan bernilai di berkas.'};
  var led=S.data.jurnal.filter(function(l){return l.akun===ak&&l.tgl&&diffDays(l.tgl,addDays(lo,-3))>=0&&diffDays(addDays(hi,3),l.tgl)>=0}).map(function(l){return{l:l,amt:Math.round(l.debit-l.kredit),used:false}});
  bank.forEach(function(b){
    var best=null,bd=99;
    led.forEach(function(x){if(x.used||Math.abs(x.amt-b.amt)>=1)return;var d=Math.abs(diffDays(b.tgl,x.l.tgl));if(d<=3&&d<bd){best=x;bd=d}});
    if(best){best.used=true;b.m=best.l}
  });
  return{ak:ak,bank:bank,led:led.filter(function(x){return!x.used}),sb:sum(bank,function(b){return b.amt}),sl:sum(led,function(x){return x.amt})};
}
function viewRekonBank(){
  var o=nxS(),R=rbCompute(),ak=o.rbAkun||'1200';
  var akOpt=cashAccts(S.data.akun).map(function(a){return'<option value="'+esc(a.kode)+'"'+(a.kode===ak?' selected':'')+'>'+esc(a.kode+' - '+a.nama)+'</option>'}).join('');
  var up=nxFileCard('rb','rbFile','Impor mutasi rekening','Kolom: Tanggal, Keterangan, Debit (uang keluar), Kredit (uang masuk). Boleh juga satu kolom Mutasi dengan tanda minus untuk uang keluar. Setiap baris bank dicocokkan dengan satu baris jurnal pada akun terpilih yang jumlahnya sama dan tanggalnya selisih paling banyak 3 hari.',sel('rbAkun','Akun di buku besar',akOpt));
  if(!R)return'<div class="grid">'+up+'</div>';
  if(R.err)return'<div class="grid">'+up+'<section class="card s12"><p class="msg err">'+esc(R.err)+'</p></section></div>';
  var un=R.bank.filter(function(b){return!b.m}),sel0=o.rbSel||{};
  var kp=kpi('Baris bank',nf.format(R.bank.length),'<span>Mutasi bersih '+rp(R.sb)+'</span>')+kpi('Cocok',nf.format(R.bank.length-un.length),'<span>Sudah ada di jurnal</span>')+kpi('Belum ada di buku',nf.format(un.length),'<span>'+rp(sum(un,function(b){return b.amt}))+'</span>',un.length>0)+kpi('Belum ada di bank',nf.format(R.led.length),'<span>'+rp(sum(R.led,function(x){return x.amt}))+' di jurnal</span>',R.led.length>0);
  var bc=[{k:'ck',l:'',v:function(b){return b.m?1:0},f:function(b){return b.m?'':'<input type="checkbox" data-act="rb-ck" data-i="'+b.i+'"'+(sel0[b.i]?' checked':'')+'>'},nw:1},
    {k:'tgl',l:'Tanggal',v:function(b){return b.tgl},f:function(b){return esc(fd(b.tgl))},nw:1},{k:'ket',l:'Keterangan bank',v:function(b){return b.ket}},
    {k:'amt',l:'Jumlah',al:'r',n:1,v:function(b){return b.amt},f:function(b){return(b.amt>0?'+':'')+rp(b.amt)}},
    {k:'st',l:'Status',v:function(b){return b.m?1:0},f:function(b){return b.m?chip('Cocok','ok')+' <span class="dim">'+esc(b.m.no)+'</span>':chip('Belum ada di jurnal','crit')}}];
  var lc=[{k:'tgl',l:'Tanggal',v:function(x){return x.l.tgl},f:function(x){return esc(fd(x.l.tgl))},nw:1},{k:'no',l:'No Jurnal',v:function(x){return x.l.no},nw:1},{k:'ket',l:'Keterangan jurnal',v:function(x){return x.l.ket}},{k:'amt',l:'Jumlah',al:'r',n:1,v:function(x){return x.amt},f:function(x){return(x.amt>0?'+':'')+rp(x.amt)}}];
  var form=un.length?formCard('rbForm','Buat jurnal dari baris bank terpilih',
    sel('rbLawan','Akun lawan',acctOptions('',function(a){return a.kode!=='1300'&&a.kode!=='2100'&&!isCashCode(a.kode)}))+'<div class="actions wide"><button type="button" class="btn sm" data-act="rb-all">Pilih semua yang belum cocok</button></div>',
    'Buat jurnal','Uang masuk: Dr akun bank, Cr akun lawan. Uang keluar: Dr akun lawan, Cr akun bank. Untuk pelunasan piutang atau hutang, pakai menu Piutang atau Hutang agar sub-ledger ikut berubah, lalu impor ulang berkas ini.','s12'):'';
  return'<div class="grid">'+up+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+rbSugCard(R)+form+
    '<section class="card s12"><h2>Mutasi bank</h2>'+table('rbbank',bc,R.bank,{nosort:true})+'</section>'+
    '<section class="card s12"><h2>Jurnal yang belum ada di mutasi bank</h2>'+table('rbled',lc,R.led,{nosort:true,empty:'Semua baris jurnal pada rentang ini sudah ada di mutasi bank.'})+'</section></div>';
}
function onRekonBank(){
  var R=rbCompute();if(!R||R.err)return fail('rbForm','Pilih berkas mutasi bank dulu.');
  var o=nxS(),use=R.bank.filter(function(b){return!b.m&&(o.rbSel||{})[b.i]}),lw=v('rbLawan');
  if(!use.length)return fail('rbForm','Centang minimal satu baris yang belum cocok.');
  if(!lw)return fail('rbForm','Pilih akun lawan.');
  var kas=[],jr=[];
  use.forEach(function(b){
    var ket='Rekon bank - '+(b.ket||'mutasi '+fd(b.tgl)),a=Math.abs(b.amt);
    kas.push({tgl:b.tgl,ket:ket,jenis:b.amt>0?'Masuk':'Keluar',akun:accName(R.ak),jumlah:a});
    jr.push([b.tgl,ket,b.amt>0?[[R.ak,a,0],[lw,0,a]]:[[lw,a,0],[R.ak,0,a]]]);
  });
  commit('rbForm',{appends:[['Kas',kas],['Jurnal',jBatch(jr)]],ok:use.length+' baris bank dijurnal ke akun '+lw+'.',after:function(){nxS().rbSel={}}});
}

/* ----- #3 Opname terjadwal ----- */
function opnJson(k){try{var x=JSON.parse(getSet(k,'{}'));return x&&typeof x==='object'?x:{}}catch(e){return{}}}
function opnLastOf(g){
  var l=opnJson('opn.last')[g],d=l?pdate(l):null;
  S.data.mutasi.forEach(function(m){if(m.jenis==='Penyesuaian'&&m.gudang===g&&/^Stok opname/.test(m.ket||'')&&m.tgl&&(!d||m.tgl>d))d=m.tgl});
  return d;
}
function opnStatus(g,hari){
  var last=opnLastOf(g),nxt=last?addDays(last,hari):TODAY,late=diffDays(TODAY,nxt);
  return{last:last,nxt:nxt,late:late,due:late>=0};
}
function viewOpnJadwal(){
  var cfg=opnJson('opn.jadwal'),G=gudangList(S.data),o=nxS(),g0=o.opG&&G.indexOf(o.opG)>=0?o.opG:G[0],batas=+getSet('opn.batas','500000')||500000;
  var rows=Object.keys(cfg).filter(function(g){return cfg[g]>0}).map(function(g){var s=opnStatus(g,cfg[g]);return{g:g,hari:cfg[g],s:s}});
  var due=rows.filter(function(r){return r.s.due});
  var kp=kpi('Gudang terjadwal',nf.format(rows.length),'<span>Dari '+G.length+' gudang</span>')+kpi('Jatuh tempo',nf.format(due.length),'<span>Perlu dihitung sekarang</span>',due.length>0)+kpi('Batas temuan audit',rpShort(batas),'<span>Total selisih per opname</span>');
  var cols=[{k:'g',l:'Gudang',v:function(r){return r.g}},{k:'h',l:'Interval',al:'r',n:1,v:function(r){return r.hari},f:function(r){return r.hari+' hari'}},
    {k:'l',l:'Terakhir',v:function(r){return r.s.last||0},f:function(r){return r.s.last?esc(fd(r.s.last)):'<span class="dim">Belum pernah</span>'},nw:1},
    {k:'n',l:'Berikutnya',v:function(r){return r.s.nxt},f:function(r){return esc(fd(r.s.nxt))},nw:1},
    {k:'s',l:'Status',v:function(r){return r.s.late},f:function(r){return r.s.due?chip(r.s.late>0?'Terlambat '+r.s.late+' hari':'Jatuh tempo hari ini','crit'):chip('Dalam '+(-r.s.late)+' hari','ok')},nw:1}];
  var jf=formCard('opnJadwalForm','Atur jadwal',gudInput('opjGud','Gudang',g0||GUDANG0)+inp('opjHari','Interval (hari, 0 = hapus jadwal)','type="number" min="0" step="1" required value="30"')+inp('opjBatas','Batas selisih untuk temuan audit (Rp)','type="number" min="0" step="1" value="'+batas+'"'),
    'Simpan','Jadwal dan batas disimpan di sheet Pengaturan. Bila total nilai selisih satu kali opname mencapai batas, temuan otomatis dibuat di Audit Internal.','s4');
  var items=S.data.stok.slice().sort(function(a,b){return a.kode<b.kode?-1:1}).filter(function(s){return qmatch(s.kode,s.nama)});
  var trs=items.map(function(s){var sys=stokDi(s.kode,g0);return'<tr><td><b>'+esc(s.kode)+'</b> '+esc(s.nama)+'</td><td class="r n">'+nf.format(sys)+'</td><td><input class="opfis" type="number" min="0" step="1" data-opk="'+esc(s.kode)+'" data-sys="'+sys+'" style="width:110px"></td><td class="r n opd"></td></tr>'}).join('');
  var cnt='<section class="card s12"><div class="cardhead"><h2>Lembar hitung fisik</h2></div><form data-form="opnBatchForm"><div class="form-grid">'+sel('opnGud','Gudang',gudOpts(g0))+inp('opnTgl','Tanggal hitung','type="date" required value="'+iso(TODAY)+'"')+'</div>'+
    '<p class="hint">Isi hasil hitung fisik hanya untuk barang yang dihitung. Kolom kosong dilewati. Selisih otomatis menjadi mutasi Penyesuaian, menyesuaikan stok, dan dijurnal ke Beban Selisih Persediaan (6700).</p>'+
    '<div style="max-height:420px;overflow:auto"><table class="tbl"><thead><tr><th>Barang</th><th class="r">Stok sistem</th><th>Hitung fisik</th><th class="r">Selisih</th></tr></thead><tbody>'+(trs||'<tr><td colspan="4" class="empty">Belum ada barang.</td></tr>')+'</tbody></table></div>'+
    '<div class="actions" style="margin-top:12px"><button type="submit" class="btn primary"'+(S.busy?' disabled':'')+'>Simpan hasil opname</button></div></form><p class="msg'+(S.msg.opnBatchForm&&S.msg.opnBatchForm.err?' err':'')+'" data-for="opnBatchForm">'+esc(S.msg.opnBatchForm?S.msg.opnBatchForm.t:'')+'</p></section>';
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div>'+jf+'<section class="card s8"><h2>Jadwal per gudang</h2>'+table('opnjd',cols,rows,{nosort:true,empty:'Belum ada jadwal. Atur di sebelah.'})+'</section>'+cnt+'</div>';
}
function onOpnJadwal(){
  var g=v('opjGud').trim(),h=Math.max(0,Math.floor(+v('opjHari')||0)),b=Math.max(0,Math.round(num(v('opjBatas'))));
  if(!g)return fail('opnJadwalForm','Isi gudang.');
  var cfg=opnJson('opn.jadwal');if(h>0)cfg[g]=h;else delete cfg[g];
  saveSettings('opnJadwalForm',{'opn.jadwal':JSON.stringify(cfg),'opn.batas':String(b)},h>0?'Jadwal opname '+g+' setiap '+h+' hari disimpan.':'Jadwal '+g+' dihapus.');
}
function onOpnBatch(){
  var g=v('opnGud'),tgl=pdate(v('opnTgl'));if(!g||!tgl)return fail('opnBatchForm','Pilih gudang dan tanggal.');
  var inputs=Array.prototype.slice.call(document.querySelectorAll('.opfis')).filter(function(e){return e.value!==''});
  if(!inputs.length)return fail('opnBatchForm','Isi hasil hitung minimal satu barang.');
  var no0=docNo('OP'),n=0,mut=[],jr=[],ups=[],tot=0,lines=[];
  inputs.forEach(function(e){
    var s=S.data.stok.find(function(x){return x.kode===e.dataset.opk}),fis=Math.floor(+e.value);if(!s||!(fis>=0))return;
    var d=fis-stokDi(s.kode,g);if(d===0)return;
    var no=nxSeq(no0,n++),val=Math.round(Math.abs(d)*s.hpp);
    mut.push(mutObj(no,'Penyesuaian',s.kode,g,d,'Stok opname terjadwal',tgl));
    jr.push([tgl,'Opname '+no+' - '+s.nama,d<0?[['6700',val,0],['1400',0,val]]:[['1400',val,0],['6700',0,val]]]);
    ups.push({sheet:'Stok',obj:s,field:'stok',value:s.stok+d});
    tot+=val;lines.push(s.nama+' '+(d>0?'+':'')+d);
  });
  var gk=gateVal('opnBatchForm','Penyesuaian Stok','OPB|'+g+'|'+mut.map(function(m){return m.kode+':'+m.qty}).join(';'),'Opname '+g+': '+mut.length+' barang bernilai selisih '+rp(tot)+' ('+lines.slice(0,3).join(', ')+(lines.length>3?', dst':'')+')','Warehouse',tot,gateCfg().stok);if(!gk)return;ups=ups.concat(gk);
  var batas=+getSet('opn.batas','500000')||500000,last=opnJson('opn.last');last[g]=iso(tgl);
  var done=function(msg){saveSettings('opnBatchForm',{'opn.last':JSON.stringify(last)},msg)};
  if(!mut.length)return done('Hasil hitung '+g+' sama dengan stok sistem. Tidak ada selisih.');
  var apps=[['Mutasi',mut],['Jurnal',jBatch(jr)]],temuan='';
  if((S.demo||S.idx.Audit)&&tot>=batas){
    var an=nextNo(S.data.audit,'no','AUD-',4);temuan=' Temuan audit '+an+' dibuat.';
    apps.push(['Audit',[{no:an,tgl:TODAY,area:'Persediaan',risiko:tot>=batas*4?'Tinggi':'Sedang',temuan:'Selisih opname '+g+' '+fd(tgl)+': '+mut.length+' barang, nilai '+rp(tot)+' ('+lines.slice(0,4).join(', ')+(lines.length>4?', dst':'')+')',rekom:'Telusuri penyebab selisih: salah catat, pencurian, atau kerusakan.',pic:'',tenggat:addDays(TODAY,14),status:'Terbuka',tl:'',tglSelesai:null,dibuat:agMe()}]]);
  }
  commit('opnBatchForm',{appends:apps,updates:ups,ok:mut.length+' penyesuaian opname dicatat (nilai selisih '+rp(tot)+').'+temuan,after:function(){saveSettings('opnBatchForm',{'opn.last':JSON.stringify(last)},mut.length+' penyesuaian opname dicatat (nilai selisih '+rp(tot)+').'+temuan)}});
}

/* ----- #4 Jurnal saldo awal aset ----- */
function saInfo(){
  var i=lastPostIdx(TODAY),y=Math.floor(i/12),m=i%12,tgl=new Date(y,m,1);
  var L=S.data.aset.filter(function(a){return asLive(a)&&a.umur>=0&&(a.tgl.getFullYear()*12+a.tgl.getMonth())<i});
  var harga=sum(L,function(a){return a.harga}),akum=Math.round(sum(L,function(a){return deprM(a,i-1)*perBulan(a)}));
  var bal=function(k){return sum(S.data.jurnal.filter(function(l){return l.akun===k}),function(l){return l.debit-l.kredit})};
  return{tgl:tgl,n:L.length,harga:harga,akum:akum,ekuitas:harga-akum,s1700:bal('1700'),s1790:bal('1790'),done:getSet('aset.saldoawal','')};
}
function saldoAwalHtml(){
  var s=saInfo();if(!s.n&&!s.done)return'';
  var warn=(Math.abs(s.s1700)>1||Math.abs(s.s1790)>1)&&!s.done?'<p class="msg err">Akun 1700 sudah bersaldo '+rp(s.s1700)+' dan 1790 '+rp(-s.s1790)+'. Pastikan saldo ini belum dicatat supaya tidak dobel.</p>':'';
  if(s.done)return'<section class="card s12"><h2>Jurnal saldo awal aset tetap</h2><p class="hint">Sudah diposting pada '+esc(fd(pdate(s.done)))+'.</p></section>';
  return formCard('saForm','Jurnal saldo awal aset tetap',
    '<div class="wide"><p><b>'+s.n+'</b> aset terdaftar sebelum '+MONTHS[s.tgl.getMonth()]+' '+s.tgl.getFullYear()+'.</p><div class="calc">Dr Aset Tetap (1700) '+rp(s.harga)+' · Cr Akumulasi Penyusutan (1790) '+rp(s.akum)+' · Cr Laba Ditahan (3200) '+rp(s.ekuitas)+'</div>'+warn+'</div>',
    'Posting saldo awal','Dilakukan sekali. Tanggal jurnal '+fd(s.tgl)+'. Penyusutan bulan berjalan tetap diposting dengan tombol Posting penyusutan. Selisih harga dan akumulasi dicatat sebagai modal awal di Laba Ditahan.','s12');
}
function onSaldoAwal(){
  var s=saInfo();if(s.done)return fail('saForm','Saldo awal sudah pernah diposting.');
  if(!s.n||!(s.harga>0))return fail('saForm','Tidak ada aset yang perlu dijurnal.');
  var ket='Saldo awal aset tetap per '+fd(s.tgl);
  commit('saForm',{appends:[['Jurnal',jLines(s.tgl,ket,[['1700',s.harga,0],['1790',0,s.akum],['3200',0,s.ekuitas]])]],ok:'Jurnal saldo awal aset ('+rp(s.harga)+') diposting.',after:function(){saveSettings('saForm',{'aset.saldoawal':iso(TODAY)},'Jurnal saldo awal aset ('+rp(s.harga)+') diposting.')}});
}

/* ----- #5 Pusat pengingat ----- */
function viewPengingat(){
  var co=S.company||'kami';
  var P=S.data.piutang.filter(function(p){return sisaPiut(p)>0&&late(p)>=-3}).sort(function(a,b){return late(b)-late(a)});
  var RT=rtPending(),LOW=reorderList(S.data),PT=S.data.po.filter(function(p){return poOpen(p)&&p.tglKirim&&diffDays(TODAY,p.tglKirim)>0});
  var kp=kpi('Piutang jatuh tempo',nf.format(P.length),'<span>'+rp(sum(P,sisaPiut))+'</span>',P.length>0)+kpi('Retur menunggu gudang',nf.format(RT.length),'<span>Belum diterima</span>',RT.length>0)+kpi('Stok di bawah minimum',nf.format(LOW.length),'<span>Perlu dipesan</span>',LOW.length>0)+kpi('PO terlambat',nf.format(PT.length),'<span>Lewat perkiraan kirim</span>',PT.length>0);
  var pc=[{k:'f',l:'Faktur',v:function(p){return p.faktur},nw:1},{k:'p',l:'Pelanggan',v:function(p){return p.pelanggan}},{k:'s',l:'Sisa',al:'r',n:1,v:sisaPiut,f:function(p){return rp(sisaPiut(p))}},
    {k:'l',l:'Status',v:late,f:function(p){var l=late(p);return l>0?chip('Terlambat '+l+' hari','crit'):chip(l===0?'Jatuh tempo hari ini':'Jatuh tempo '+(-l)+' hari lagi','warn')},nw:1},
    {k:'a',l:'Kirim pengingat',v:function(){return 0},f:function(p){
      var t='Yth. '+p.pelanggan+', mengingatkan tagihan '+p.faktur+' sebesar '+rp(sisaPiut(p))+' jatuh tempo '+fd(p.jatuhTempo)+'. Mohon konfirmasi jadwal pembayaran. Terima kasih. - '+co;
      return nxLink(nxWa(nxHpOf(p.pelanggan),t),'WhatsApp')},nw:1}];
  var rc=[{k:'r',l:'Resi',v:function(p){return p.resi},nw:1},{k:'f',l:'Faktur',v:function(p){return p.faktur},nw:1},{k:'p',l:'Pelanggan',v:function(p){return p.pelanggan}},{k:'t',l:'Tgl kirim',v:function(p){return p.tgl},f:function(p){return esc(fd(p.tgl))},nw:1}];
  var lc=[{k:'k',l:'Kode',v:function(e){return e.s.kode},nw:1},{k:'n',l:'Barang',v:function(e){return e.s.nama}},{k:'s',l:'Stok',al:'r',n:1,v:function(e){return e.s.stok},f:function(e){return nf.format(e.s.stok)}},{k:'m',l:'Minimum',al:'r',n:1,v:function(e){return e.s.min},f:function(e){return nf.format(e.s.min)}},{k:'q',l:'Saran pesan',al:'r',n:1,v:function(e){return e.qty},f:function(e){return nf.format(e.qty)}}];
  var tc=[{k:'n',l:'No PO',v:function(p){return p.no},nw:1},{k:'s',l:'Pemasok',v:function(p){return p.pemasok}},{k:'b',l:'Barang',v:function(p){return p.kode},f:function(p){return esc(brgName(p.kode)||p.kode)}},{k:'t',l:'Perkiraan kirim',v:function(p){return p.tglKirim},f:function(p){return esc(fd(p.tglKirim))+' '+chip(diffDays(TODAY,p.tglKirim)+' hari telat','crit')},nw:1},
    {k:'a',l:'Hubungi',v:function(){return 0},f:function(p){var sp=S.data.pemasok.find(function(x){return x.nama===p.pemasok}),t='Yth. '+p.pemasok+', PO '+p.no+' (perkiraan kirim '+fd(p.tglKirim)+') belum kami terima. Mohon info jadwal pengiriman. Terima kasih. - '+co;
      return nxLink(nxWa(sp&&sp.telp,t),'WhatsApp')+(sp&&sp.email?' '+nxLink('mailto:'+sp.email+'?subject='+encodeURIComponent('Konfirmasi PO '+p.no)+'&body='+encodeURIComponent(t),'Email'):'')},nw:1}];
  var msgRt=RT.length?'Retur menunggu penerimaan gudang ('+RT.length+'): '+RT.slice(0,15).map(function(p){return p.resi+' ('+p.faktur+')'}).join(', ')+'. Mohon segera diproses.':'';
  var msgLow=LOW.length?'Stok di bawah minimum ('+LOW.length+'): '+LOW.slice(0,15).map(function(e){return e.s.nama+' sisa '+e.s.stok+' (min '+e.s.min+')'}).join(', ')+'. Mohon buat PO.':'';
  function sec(t,body,btn){return'<section class="card s12"><div class="cardhead ctl"><h2>'+t+'</h2>'+(btn||'')+'</div>'+body+'</section>'}
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div>'+
    '<p class="hint s12">Tombol WhatsApp dan Email membuka pesan siap kirim di aplikasi Anda. Dasbor tidak mengirim otomatis. Nomor diambil dari kolom No HP di sheet Penjualan.</p>'+
    sec('Piutang jatuh tempo (3 hari ke depan dan yang terlambat)',table('pgpiut',pc,P,{nosort:true,empty:'Tidak ada piutang yang jatuh tempo.'}))+
    sec('Retur menunggu gudang',table('pgret',rc,RT,{nosort:true,empty:'Semua retur sudah diterima.'}),msgRt?nxLink(nxWa('',msgRt),'Kirim ke tim gudang'):'')+
    sec('Stok di bawah minimum',table('pglow',lc,LOW,{nosort:true,empty:'Semua stok di atas minimum.'}),msgLow?nxLink(nxWa('',msgLow),'Kirim ke Purchasing'):'')+
    sec('PO terlambat dikirim pemasok',table('pgpo',tc,PT,{nosort:true,empty:'Tidak ada PO yang terlambat.'}))+pengingatExtra()+'</div>';
}

/* ----- #6 Retur ke pemasok dan nota kredit ----- */
var RB_SHEETS=['ReturBeli'];
function viewReturBeli(){
  var bl=S.data.pembelian.filter(function(b){return sisaHut(b)>0}).sort(function(a,b){return a.tgl>b.tgl?-1:1});
  var fo=bl.map(function(b){return'<option value="'+esc(b.faktur)+'">'+esc(b.faktur+' - '+b.pemasok+' (sisa hutang '+rp(sisaHut(b))+')')+'</option>'}).join('');
  var form=formCard('rbtForm','Buat nota kredit retur ke pemasok',
    sel('rtbFak','Faktur pembelian',fo||'<option value="">Tidak ada hutang terbuka</option>','wide')+inp('rtbTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+gudInput('rtbGud','Dari gudang',GUDANG0)+
    sel('rtbBrg','Barang',barangOpts(),'wide')+inp('rtbQty','Jumlah','type="number" min="1" step="1" required')+inp('rtbHarga','Harga satuan (Rp)','type="number" min="0" step="1" placeholder="Kosong = harga pokok"')+
    sel('rtbPpn','PPN masukan',(bl[0]&&bl[0].ppn>0?'<option value="Ya">Ikut dikreditkan (PPN '+Math.round(ppnEff(S.tax)*100)+'%)</option><option value="Tidak">Tanpa PPN</option>':'<option value="Tidak">Tanpa PPN</option><option value="Ya">Ikut dikreditkan</option>'))+inp('rtbKet','Alasan retur','autocomplete="off"','wide'),
    'Simpan nota kredit','Mengurangi stok gudang, mengurangi hutang faktur (Dr Hutang Usaha 2100, Cr Persediaan 1400, Cr PPN Masukan 1500 bila ada). Nilai tidak boleh melebihi sisa hutang faktur.','s12');
  var rows=S.data.returbeli.slice().sort(function(a,b){return a.tgl>b.tgl?-1:1});
  var cols=[{k:'no',l:'No Nota Kredit',v:function(x){return x.no},nw:1},{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'fak',l:'Faktur',v:function(x){return x.faktur},nw:1},{k:'sp',l:'Pemasok',v:function(x){return x.pemasok}},
    {k:'b',l:'Barang',v:function(x){return x.kode},f:function(x){return esc(brgName(x.kode)||x.kode)}},{k:'q',l:'Qty',al:'r',n:1,v:function(x){return x.qty},f:function(x){return nf.format(x.qty)}},{k:'n',l:'Nilai',al:'r',n:1,v:function(x){return x.qty*x.harga+x.ppn},f:function(x){return rp(x.qty*x.harga+x.ppn)}},
    {k:'p',l:'',v:function(){return 0},f:function(x){return'<button type="button" class="btn sm" data-act="nk-pdf" data-k="'+esc(x.no)+'">PDF</button>'},nw:1}];
  return'<div class="grid">'+nxBanner(RB_SHEETS,'Retur Pembelian')+form+'<section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> nota kredit</span><span>Nilai <b>'+rp(sum(rows,function(x){return x.qty*x.harga+x.ppn}))+'</b></span></div>'+table('rbtbl',cols,rows,{empty:'Belum ada retur ke pemasok.'})+'</section></div>';
}
function onReturBeli(){
  if(nxMissing(RB_SHEETS))return fail('rbtForm','Sheet ReturBeli belum ada. Tekan "Buat sheet Retur Pembelian" di atas.');
  var b=S.data.pembelian.find(function(x){return x.faktur===v('rtbFak')}),tgl=pdate(v('rtbTgl')),g=v('rtbGud').trim(),s=S.data.stok.find(function(x){return x.kode===v('rtbBrg')}),q=Math.floor(+v('rtbQty'));
  if(!b||!tgl||!g||!s)return fail('rbtForm','Lengkapi faktur, tanggal, gudang, dan barang.');
  if(!(q>0))return fail('rbtForm','Jumlah harus lebih dari 0.');
  var have=stokDi(s.kode,g);if(q>have)return fail('rbtForm','Stok '+s.nama+' di '+g+' hanya '+nf.format(have)+'.');
  var hg=v('rtbHarga').trim()===''?s.hpp:Math.round(num(v('rtbHarga'))),val=q*hg,ppn=v('rtbPpn')==='Ya'?Math.round(val*ppnEff(S.tax)):0,kr=val+ppn;
  if(!(val>0))return fail('rbtForm','Nilai retur harus lebih dari 0.');
  if(kr>sisaHut(b)+0.5)return fail('rbtForm','Nilai nota kredit '+rp(kr)+' melebihi sisa hutang '+rp(sisaHut(b))+'. Retur atas faktur yang sudah dibayar dicatat sebagai pengembalian dana lewat menu Kas.');
  var no=nextNo(S.data.returbeli,'no','NK-'+TODAY.getFullYear()+'-',4),mno=docNo('RTS'),ket='Retur ke pemasok '+no+' - '+b.pemasok+(v('rtbKet').trim()?' ('+v('rtbKet').trim()+')':'');
  commit('rbtForm',{appends:[['ReturBeli',[{no:no,tgl:tgl,faktur:b.faktur,pemasok:b.pemasok,kode:s.kode,gudang:g,qty:q,harga:hg,ppn:ppn,ket:v('rtbKet').trim()}]],['Mutasi',[mutObj(mno,'Pengeluaran',s.kode,g,-q,ket,tgl)]],
    ['Jurnal',jLines(tgl,'Nota kredit '+no+' atas '+b.faktur+' - '+b.pemasok,[['2100',kr,0],['1400',0,val],['1500',0,ppn]])]],
    updates:[{sheet:'Stok',obj:s,field:'stok',value:s.stok-q},{sheet:'Pembelian',obj:b,field:'dibayar',value:b.dibayar+kr}],ok:'Nota kredit '+no+' ('+rp(kr)+') tercatat dan hutang '+b.faktur+' berkurang.'});
}
function nkPdf(no){
  var x=S.data.returbeli.find(function(r){return r.no===no});if(!x)throw new Error('Nota kredit tidak ditemukan');
  var pdf=makePdf(),M=40,CW=pdf.W-2*M,NAVY=[0.08,0.12,0.25],INK=[0.07,0.1,0.14],GRAY=[0.42,0.46,0.5],WHITE=[1,1,1],FILL=[0.95,0.97,0.98],y=34;
  pdf.addPage();pdf.rect(M,y,CW,46,NAVY);pdf.text(M+12,y+20,S.company||'',{size:12,bold:true,color:WHITE,maxW:CW-24-185});
  pdf.text(M+CW-10,y+20,'NOTA KREDIT PEMBELIAN',{size:13,bold:true,color:WHITE,align:'r'});pdf.text(M+CW-10,y+34,'No. '+x.no,{size:8.5,color:[0.85,0.9,0.95],align:'r'});
  y+=62;pdf.rect(M,y,CW,50,FILL);
  pdf.text(M+8,y+13,'Kepada (Pemasok)',{size:7.5,color:GRAY});pdf.text(M+8,y+27,x.pemasok,{size:10,bold:true,color:INK,maxW:CW*.55});
  pdf.text(M+CW*.6,y+13,'Tanggal',{size:7.5,color:GRAY});pdf.text(M+CW*.6+60,y+13,fd(x.tgl),{size:8.5,color:INK});
  pdf.text(M+CW*.6,y+27,'Atas faktur',{size:7.5,color:GRAY});pdf.text(M+CW*.6+60,y+27,x.faktur,{size:8.5,color:INK});
  pdf.text(M+CW*.6,y+41,'Gudang',{size:7.5,color:GRAY});pdf.text(M+CW*.6+60,y+41,x.gudang||'-',{size:8.5,color:INK});
  y+=62;pdf.rect(M,y,CW,18,NAVY);
  var xs=[M+6,M+70,M+CW*.55,M+CW*.7,M+CW-6];['Kode','Nama Barang','Qty','Harga','Nilai'].forEach(function(t,i){pdf.text(xs[i],y+12,t,{size:8,bold:true,color:WHITE,align:i>=3?'r':'l'})});
  y+=18;pdf.text(xs[0],y+13,x.kode,{size:8.5,color:INK});pdf.text(xs[1],y+13,brgName(x.kode)||'',{size:8.5,color:INK,maxW:CW*.45});
  pdf.text(xs[2],y+13,nf.format(x.qty),{size:8.5,color:INK});pdf.text(M+CW*.7+50,y+13,rp(x.harga),{size:8.5,color:INK,align:'r'});pdf.text(xs[4],y+13,rp(x.qty*x.harga),{size:8.5,color:INK,align:'r'});
  y+=22;pdf.line(M,y,M+CW,y,.5,GRAY);y+=14;
  pdf.text(M+CW-120,y,'Subtotal',{size:8.5,color:GRAY});pdf.text(xs[4],y,rp(x.qty*x.harga),{size:8.5,color:INK,align:'r'});y+=13;
  pdf.text(M+CW-120,y,'PPN masukan',{size:8.5,color:GRAY});pdf.text(xs[4],y,rp(x.ppn),{size:8.5,color:INK,align:'r'});y+=16;
  pdf.rect(M+CW-200,y-11,200,20,NAVY);pdf.text(M+CW-192,y+3,'TOTAL KREDIT',{size:9,bold:true,color:WHITE});pdf.text(xs[4]-4,y+3,rp(x.qty*x.harga+x.ppn),{size:10,bold:true,color:WHITE,align:'r'});
  y+=30;wrapText('Terbilang: '+terbilang(x.qty*x.harga+x.ppn),CW,8,false).slice(0,2).forEach(function(l,i){pdf.text(M,y+i*10,l,{size:8,color:INK})});
  y+=26;if(x.ket)wrapText('Alasan retur: '+x.ket,CW,8,false).slice(0,4).forEach(function(l,i){pdf.text(M,y+i*10,l,{size:8,color:INK})});
  y+=14;pdf.text(M,y,'Nota ini mengurangi hutang usaha kepada pemasok atas faktur di atas.',{size:7.5,color:GRAY});
  return pdf.finish();
}
async function printNk(no){var d;try{d=nkPdf(no)}catch(e){toast('Nota kredit gagal disusun: '+shortMsg(e&&e.message),true);return}await nxSave('NotaKredit_'+String(no).replace(/[^A-Za-z0-9_-]/g,'')+'.pdf',d,'Cetak nota kredit')}

/* ----- #7 Penagihan piutang ----- */
var PN_SHEETS=['Penagihan'];
function pnGroups(){
  var g={};
  S.data.piutang.filter(function(p){return sisaPiut(p)>0}).forEach(function(p){
    var e=g[p.pelanggan]||(g[p.pelanggan]={pel:p.pelanggan,list:[],b:[0,0,0,0]});
    var l=late(p),k=l<=0?0:l<=30?1:l<=60?2:3;e.b[k]+=sisaPiut(p);e.list.push(p);
  });
  return Object.keys(g).map(function(k){var e=g[k];e.tot=e.b[0]+e.b[1]+e.b[2]+e.b[3];e.max=Math.max.apply(null,e.list.map(late));
    var fk={};e.list.forEach(function(p){fk[p.faktur]=1});
    e.janji=S.data.penagihan.filter(function(x){return fk[x.faktur]&&x.janji}).sort(function(a,b){return a.tgl>b.tgl?-1:1})[0]||null;return e}).sort(function(a,b){return b.max-a.max});
}
function pnMsg(e){
  var od=e.list.filter(function(p){return late(p)>0}).sort(function(a,b){return late(b)-late(a)}),L=od.length?od:e.list;
  return'Yth. Bapak/Ibu '+e.pel+', kami dari '+(S.company||'kami')+' mengingatkan tagihan berikut belum kami terima:\n'+L.map(function(p){return'- '+p.faktur+', jatuh tempo '+fd(p.jatuhTempo)+(late(p)>0?' ('+late(p)+' hari terlewat)':'')+', sisa '+rp(sisaPiut(p))}).join('\n')+'\nTotal '+rp(sum(L,sisaPiut))+'. Mohon konfirmasi jadwal pembayaran. Terima kasih.';
}
function viewPenagihan(){
  var G=pnGroups(),all=sum(G,function(e){return e.tot}),B=[0,0,0,0];G.forEach(function(e){for(var i=0;i<4;i++)B[i]+=e.b[i]});
  var kp=kpi('Total piutang',rpShort(all),'<span>'+G.length+' pelanggan</span>')+kpi('Belum jatuh tempo',rpShort(B[0]),'<span>Aman</span>')+kpi('1 sampai 30 hari',rpShort(B[1]),'<span>Terlambat ringan</span>',B[1]>0)+kpi('31 sampai 60 hari',rpShort(B[2]),'<span>Perlu ditagih</span>',B[2]>0)+kpi('Lebih dari 60 hari',rpShort(B[3]),'<span>Risiko macet</span>',B[3]>0);
  var cols=[{k:'p',l:'Pelanggan',v:function(e){return e.pel}},{k:'t',l:'Total',al:'r',n:1,v:function(e){return e.tot},f:function(e){return rp(e.tot)}},
    {k:'b0',l:'Belum JT',al:'r',n:1,v:function(e){return e.b[0]},f:function(e){return e.b[0]?rp(e.b[0]):'-'}},{k:'b1',l:'1-30',al:'r',n:1,v:function(e){return e.b[1]},f:function(e){return e.b[1]?rp(e.b[1]):'-'}},
    {k:'b2',l:'31-60',al:'r',n:1,v:function(e){return e.b[2]},f:function(e){return e.b[2]?rp(e.b[2]):'-'}},{k:'b3',l:'>60',al:'r',n:1,v:function(e){return e.b[3]},f:function(e){return e.b[3]?'<b>'+rp(e.b[3])+'</b>':'-'}},
    {k:'j',l:'Janji bayar',v:function(e){return e.janji?e.janji.janji:0},f:function(e){return e.janji&&e.janji.janji?esc(fd(e.janji.janji))+(e.janji.janji<TODAY?' '+chip('Lewat','crit'):''):'<span class="dim">-</span>'},nw:1},
    {k:'a',l:'Tagih',v:function(){return 0},f:function(e){return nxLink(nxWa(nxHpOf(e.pel),pnMsg(e)),'WhatsApp')+' <button type="button" class="btn sm" data-act="dun-pdf" data-k="'+esc(e.pel)+'">Surat PDF</button>'},nw:1}];
  var fo=S.data.piutang.filter(function(p){return sisaPiut(p)>0}).sort(function(a,b){return late(b)-late(a)}).map(function(p){return'<option value="'+esc(p.faktur)+'">'+esc(p.faktur+' - '+p.pelanggan+' (sisa '+rp(sisaPiut(p))+')')+'</option>'}).join('');
  var form=formCard('dunForm','Catat penagihan dan janji bayar',sel('dnFak','Faktur',fo||'<option value="">Tidak ada piutang terbuka</option>','wide')+inp('dnJanji','Janji bayar','type="date"')+inp('dnKet','Catatan penagihan','autocomplete="off" placeholder="Sudah dihubungi lewat WhatsApp, janji transfer Jumat" required','wide'),'Simpan','Riwayat disimpan di sheet Penagihan. Janji bayar terakhir muncul di tabel dan ditandai Lewat bila tanggalnya terlampaui.','s4');
  var lg=S.data.penagihan.slice().sort(function(a,b){return a.tgl>b.tgl?-1:1}).slice(0,50);
  var lc=[{k:'t',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'f',l:'Faktur',v:function(x){return x.faktur},nw:1},{k:'c',l:'Catatan',v:function(x){return x.catatan}},{k:'j',l:'Janji bayar',v:function(x){return x.janji||0},f:function(x){return x.janji?esc(fd(x.janji)):'-'},nw:1},{k:'o',l:'Oleh',v:function(x){return x.pic}}];
  return'<div class="grid">'+nxBanner(PN_SHEETS,'Penagihan')+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+
    '<section class="card s8"><h2>Aging per pelanggan</h2>'+table('pntbl',cols,G,{nosort:true,empty:'Tidak ada piutang terbuka.'})+'</section>'+form+
    '<section class="card s12"><h2>Riwayat penagihan</h2>'+table('pnlog',lc,lg,{nosort:true,empty:'Belum ada catatan penagihan.'})+'</section></div>';
}
function onDun(){
  if(nxMissing(PN_SHEETS))return fail('dunForm','Sheet Penagihan belum ada. Tekan "Buat sheet Penagihan" di atas.');
  var p=S.data.piutang.find(function(x){return x.faktur===v('dnFak')}),ket=v('dnKet').trim();
  if(!p||!ket)return fail('dunForm','Pilih faktur dan isi catatan.');
  commit('dunForm',{appends:[['Penagihan',[{tgl:TODAY,faktur:p.faktur,catatan:ket,janji:pdate(v('dnJanji')),pic:agMe()}]]],ok:'Catatan penagihan '+p.faktur+' tersimpan.'});
}
function dunPdf(pel){
  var e=pnGroups().find(function(x){return x.pel===pel});if(!e)throw new Error('Tidak ada piutang terbuka untuk '+pel);
  var pdf=makePdf(),M=44,CW=pdf.W-2*M,NAVY=[0.08,0.12,0.25],INK=[0.07,0.1,0.14],GRAY=[0.42,0.46,0.5],WHITE=[1,1,1],FILL=[0.95,0.97,0.98],y=40;
  pdf.addPage();pdf.rect(M,y-8,CW,34,NAVY);pdf.text(M+12,y+13,S.company||'',{size:12,bold:true,color:WHITE,maxW:CW-24-185});pdf.text(M+CW-10,y+13,'SURAT PENGINGAT PEMBAYARAN',{size:10,bold:true,color:WHITE,align:'r'});
  y+=50;pdf.text(M,y,'Tanggal: '+fd(TODAY),{size:9,color:INK});y+=18;pdf.text(M,y,'Kepada Yth.',{size:9,color:GRAY});y+=13;pdf.text(M,y,pel,{size:11,bold:true,color:INK,maxW:CW});y+=26;
  wrapText('Dengan hormat, berdasarkan catatan kami, tagihan berikut belum kami terima pembayarannya. Mohon dapat segera dilakukan pembayaran atau menghubungi kami bila ada hal yang perlu dikonfirmasi.',CW,9.5,false).forEach(function(l){pdf.text(M,y,l,{size:9.5,color:INK});y+=13});
  y+=8;pdf.rect(M,y,CW,18,NAVY);var xs=[M+6,M+110,M+210,M+CW-6];['No Faktur','Tgl Faktur','Jatuh Tempo','Sisa Tagihan'].forEach(function(t,i){pdf.text(xs[i],y+12,t,{size:8,bold:true,color:WHITE,align:i===3?'r':'l'})});
  y+=18;e.list.slice().sort(function(a,b){return late(b)-late(a)}).slice(0,28).forEach(function(p,i){
    if(i%2)pdf.rect(M,y,CW,16,FILL);pdf.text(xs[0],y+11,p.faktur,{size:8.5,color:INK});pdf.text(xs[1],y+11,fd(p.tglFaktur),{size:8.5,color:INK});
    pdf.text(xs[2],y+11,fd(p.jatuhTempo)+(late(p)>0?' ('+late(p)+' hari)':''),{size:8.5,color:INK});pdf.text(xs[3],y+11,rp(sisaPiut(p)),{size:8.5,color:INK,align:'r'});y+=16});
  pdf.line(M,y,M+CW,y,.5,GRAY);y+=16;pdf.text(M+CW-6,y,'Total: '+rp(e.tot),{size:11,bold:true,color:INK,align:'r'});y+=14;
  wrapText('Terbilang: '+terbilang(e.tot),CW,8,false).slice(0,2).forEach(function(l){pdf.text(M,y,l,{size:8,color:GRAY});y+=10});
  var rk=getSet('inv.rek','');if(rk){y+=10;pdf.text(M,y,'Pembayaran ke:',{size:8.5,bold:true,color:INK});y+=12;wrapText(rk,CW,8.5,false).slice(0,4).forEach(function(l){pdf.text(M,y,l,{size:8.5,color:INK});y+=11})}
  y+=24;pdf.text(M,y,'Hormat kami,',{size:9,color:INK});y+=52;pdf.text(M,y,S.company||'',{size:9,bold:true,color:INK});
  return pdf.finish();
}
async function printDun(pel){var d;try{d=dunPdf(pel)}catch(e){toast('Surat gagal disusun: '+shortMsg(e&&e.message),true);return}await nxSave('SuratPengingat_'+String(pel).replace(/[^A-Za-z0-9_-]/g,'')+'.pdf',d,'Cetak surat pengingat')}

/* ----- #8 Margin per SKU dan per platform ----- */
function viewMargin(){
  var r=range(),sales=salesIn(r,true,true),h=hppMap(),by={};
  sales.forEach(function(x){
    var e=by[x.produk]||(by[x.produk]={p:x.produk,q:0,om:0,cost:0,rq:0,rv:0});
    if(x.status==='Retur'){e.rq+=x.qty;e.rv+=x.total;return}
    e.q+=x.qty;e.om+=x.total;if(h[x.produk]!=null)e.cost+=x.qty*h[x.produk];
  });
  var L=Object.keys(by).map(function(k){var e=by[k];e.mg=e.om-e.cost;e.pct=e.om>0?e.mg/e.om:0;return e});
  var tom=sum(L,function(e){return e.om}),tmg=sum(L,function(e){return e.mg});
  var kp=kpi('Omzet (DPP)',rpShort(tom),'<span>'+periodName()+'</span>')+kpi('Margin kotor',rpShort(tmg),'<span>'+(tom>0?dec(tmg/tom*100)+'% dari omzet':'-')+'</span>')+kpi('Retur',rpShort(sum(L,function(e){return e.rv})),'<span>'+nf.format(sum(L,function(e){return e.rq}))+' unit, tidak dihitung omzet</span>',sum(L,function(e){return e.rv})>0);
  var cols=[{k:'p',l:'Produk',v:function(e){return e.p}},{k:'q',l:'Qty',al:'r',n:1,v:function(e){return e.q},f:function(e){return nf.format(e.q)}},{k:'om',l:'Omzet',al:'r',n:1,v:function(e){return e.om},f:function(e){return rp(e.om)}},
    {k:'c',l:'HPP',al:'r',n:1,v:function(e){return e.cost},f:function(e){return rp(e.cost)}},{k:'m',l:'Margin',al:'r',n:1,v:function(e){return e.mg},f:function(e){return rp(e.mg)}},
    {k:'pc',l:'Margin %',al:'r',n:1,v:function(e){return e.pct},f:function(e){return chip(dec(e.pct*100)+'%',e.pct<0?'crit':e.pct<0.1?'warn':'ok')}},{k:'r',l:'Retur',al:'r',n:1,v:function(e){return e.rv},f:function(e){return e.rv?rp(e.rv)+' ('+e.rq+')':'-'}}];
  var pl={};
  function P(n){n=String(n||'(tanpa platform)').trim()||'(tanpa platform)';return pl[n]||(pl[n]={n:n,o:0,om:0,ong:0,batal:0,sp:0,io:0})}
  S.data.mpp.forEach(function(x){var e=P(x.ch),bt=/batal|cancel/i.test(x.status||'');e.o++;if(bt)e.batal++;else{e.om+=x.total;e.ong+=x.ongkir||0}});
  S.data.iklan.filter(function(x){return inR(x.tgl,r)}).forEach(function(x){var e=P(x.platform);e.sp+=x.spend;e.io+=x.omz||0});
  var PL=Object.keys(pl).map(function(k){return pl[k]}).sort(function(a,b){return b.om-a.om}),fee=sum(S.data.mpc,function(x){return(x.admin||0)+(x.lain||0)});
  var pc=[{k:'n',l:'Platform',v:function(e){return e.n}},{k:'o',l:'Pesanan',al:'r',n:1,v:function(e){return e.o},f:function(e){return nf.format(e.o)}},{k:'b',l:'Batal',al:'r',n:1,v:function(e){return e.batal},f:function(e){return nf.format(e.batal)}},
    {k:'om',l:'Omzet',al:'r',n:1,v:function(e){return e.om},f:function(e){return rp(e.om)}},{k:'ong',l:'Ongkir',al:'r',n:1,v:function(e){return e.ong},f:function(e){return rp(e.ong)}},
    {k:'sp',l:'Spending iklan',al:'r',n:1,v:function(e){return e.sp},f:function(e){return rp(e.sp)}},{k:'ro',l:'ROAS',al:'r',n:1,v:function(e){return e.sp>0?e.io/e.sp:0},f:function(e){return e.sp>0?dec(e.io/e.sp)+'x':'-'}},
    {k:'nt',l:'Omzet setelah iklan',al:'r',n:1,v:function(e){return e.om-e.sp},f:function(e){return rp(e.om-e.sp)}}];
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div>'+
    '<section class="card s12"><h2>Margin per SKU</h2>'+table('mgsku',cols,L,{empty:'Belum ada penjualan pada periode ini.'})+'<p class="hint" style="margin-top:8px">HPP memakai harga pokok terkini di sheet Stok. Faktur berstatus Retur dikeluarkan dari omzet dan ditampilkan terpisah.</p></section>'+
    '<section class="card s12"><h2>Per platform</h2>'+table('mgpl',pc,PL,{nosort:true,empty:'Belum ada data marketplace atau iklan.'})+'<p class="hint" style="margin-top:8px">Pesanan dan omzet marketplace dari sheet MpPesanan (semua periode yang diimpor), spending iklan sesuai periode terpilih. Total biaya admin dan biaya lain marketplace dari sheet MpCair: <b>'+rp(fee)+'</b>. Penjualan manual tidak punya kolom platform, jadi margin per platform memakai omzet setelah iklan.</p></section></div>';
}

/* ----- #9 Barcode produk ----- */
function bcFind(raw){
  var q=String(raw||'').trim().toLowerCase();if(!q)return null;
  return S.data.stok.find(function(s){return s.barcode&&String(s.barcode).toLowerCase()===q})||S.data.stok.find(function(s){return String(s.kode).toLowerCase()===q})||null;
}
function posScanDo(raw){
  var p=bcFind(raw);if(!String(raw||'').trim())return;
  if(!p)return fail('saleForm','Barcode atau kode "'+String(raw).trim()+'" tidak ditemukan.');
  var sk=cartStokCek(p,1);if(sk)return fail('saleForm',sk);
  setMsg('saleForm','',false);S.cart=S.cart||[];
  var ex=S.cart.find(function(x){return!x.bonus&&x.kode===p.kode&&x.harga===p.hjual});
  if(ex)ex.qty+=1;else S.cart.push({kode:p.kode,nama:p.nama,kategori:p.kategori,qty:1,harga:p.hjual});
  calcSale();toast(p.nama+' ditambahkan ('+nf.format((S.cart.find(function(x){return!x.bonus&&x.kode===p.kode&&x.harga===p.hjual})||{}).qty)+').');
}
function terimaScanDo(raw){
  var p=bcFind(raw),m=$('wScan');
  if(!p){toast('Barcode atau kode tidak ditemukan.',true);return}
  if($('wBrg'))$('wBrg').value=p.kode;if($('wQty')){$('wQty').focus();$('wQty').select()}
  if(m)m.value='';toast(p.nama+' dipilih. Isi jumlah.');
}
function scanInputHtml(){
  return'<div class="form-grid" style="margin-bottom:8px"><label for="fScan" class="wide">Scan barcode atau kode barang<input id="fScan" autocomplete="off" placeholder="Scan lalu Enter, otomatis tambah 1 ke daftar"></label></div>';
}
/* ---------- Persetujuan berjenjang untuk transaksi sensitif dan anggaran per divisi ---------- */
function gateOn(){return getSet('gate.on','Ya')!=='Tidak'}
function gateCfg(){return{diskon:Math.max(0,+getSet('gate.diskon','20')||0),stok:Math.max(0,+getSet('gate.stok','1000000')||0),lepas:Math.max(0,+getSet('gate.lepas','1')||0)}}
var SENS_DOK=['Ubah Data','Hapus Data','Harga di Bawah HPP'],GATE_DOK=['Diskon','Penyesuaian Stok','Pelepasan Aset'].concat(SENS_DOK);
function gateUsed(a){return/^Terpakai/.test(a.cat||'')}
/* null = diblokir (pesan sudah tampil), array = pembaruan yang harus ikut disimpan */
function gateCheck(fid,dok,key,ring,div){
  if(!gateOn())return[];
  var ok=S.data.persetujuan.find(function(a){return a.dok===dok&&a.ref===key&&a.status==='Disetujui'&&!gateUsed(a)});
  if(ok)return[{sheet:'Persetujuan',obj:ok,field:'cat',value:'Terpakai '+iso(TODAY)+(ok.cat?'. '+ok.cat:'')}];
  var act=S.data.persetujuan.find(function(a){return a.dok===dok&&a.ref===key&&apAktif(a)});
  if(act){fail(fid,'Transaksi ini menunggu persetujuan ('+act.no+', '+act.status+'). Setelah General Manager menyetujui, simpan lagi dengan isian yang sama.');return null}
  if(!apReady(fid))return null;
  var no=nextNo(S.data.persetujuan,'no','APR-'+TODAY.getFullYear()+'-',4);
  commit(fid,{appends:[['Persetujuan',[{tgl:TODAY,no:no,dok:dok,ref:key,divisi:div,ring:ring,oleh:S.signBuat||curUserName(),status:'Menunggu Manager',mgr:'',tglMgr:null,gm:'',tglGm:null,cat:''}]]],ok:'Perlu persetujuan '+(SENS_DOK.indexOf(dok)>=0&&getSet('gate.sens.level','Manager')!=='GM'?'Manager Operasional':'berjenjang')+' ('+ring+'). Pengajuan '+no+' dikirim ke '+(SENS_DOK.indexOf(dok)>=0&&getSet('gate.sens.level','Manager')!=='GM'?'Manager Operasional':'Manager Operasional lalu General Manager')+'. Setelah disetujui, ulangi aksi yang sama.'});
  return null;
}
function curUserName(){var A=access();return A&&A.nama?A.nama:'Staf'}
function gateVal(fid,dok,key,ring,div,val,thr){
  if(!gateOn()||!(thr>0)||val<thr)return[];
  return gateCheck(fid,dok,key,ring,div);
}
function gateSale(o){
  var g1=gateSale0(o);if(!g1)return null;
  var g2=gateHpp(o);if(!g2)return null;
  return g1.concat(g2);
}
function gateSale0(o){
  var cfg=gateCfg(),sub=sum(o.items.filter(function(x){return!x.bonus}),function(x){return x.qty*x.harga}),dis=Math.max(0,+o.dis||0);
  if(!gateOn()||!(cfg.diskon>0)||!(sub>0))return[];
  var pct=dis/sub*100;if(pct<=cfg.diskon)return[];
  return gateCheck('saleForm','Diskon','DSK|'+String(o.pel).toLowerCase()+'|'+sub+'|'+dis,'Diskon '+dec(pct)+'% ('+rp(dis)+') untuk '+o.pel+', subtotal '+rp(sub),'Penjualan');
}
function viewApAtur(){
  var c=gateCfg(),rows=S.data.persetujuan.filter(function(a){return GATE_DOK.indexOf(a.dok)>=0}).sort(function(a,b){return a.tgl>b.tgl?-1:1}).slice(0,60);
  var form=formCard('apAturForm','Batas persetujuan transaksi',
    sel('gtOn','Penahanan transaksi',['Ya','Tidak'].map(function(x){return'<option'+(x===(gateOn()?'Ya':'Tidak')?' selected':'')+'>'+x+'</option>'}).join(''))+
    inp('gtDis','Diskon lebih dari (% subtotal)','type="number" min="0" step="1" value="'+c.diskon+'"')+inp('gtStok','Penyesuaian atau pengeluaran stok bernilai (Rp) dari','type="number" min="0" step="1" value="'+c.stok+'"')+inp('gtLepas','Pelepasan aset berharga perolehan (Rp) dari','type="number" min="0" step="1" value="'+c.lepas+'"')+
    sel('gtSens','Ubah atau hapus data transaksi butuh persetujuan',['Tidak','Ya'].map(function(x){return'<option'+(x===(sensOn('edit')?'Ya':'Tidak')?' selected':'')+'>'+x+'</option>'}).join(''),'wide')+
    sel('gtHpp','Harga jual di bawah HPP butuh persetujuan',['Tidak','Ya'].map(function(x){return'<option'+(x===(sensOn('hpp')?'Ya':'Tidak')?' selected':'')+'>'+x+'</option>'}).join(''),'wide')+
    sel('gtLevel','Jenjang untuk dua aturan di atas',['Manager Operasional saja','Manager Operasional lalu General Manager'].map(function(x,i){return'<option value="'+(i?'GM':'Manager')+'"'+((getSet('gate.sens.level','Manager')==='GM')===!!i?' selected':'')+'>'+x+'</option>'}).join(''),'wide'),
    'Simpan','Isi 0 untuk mematikan satu aturan. Transaksi yang melewati batas tidak langsung tersimpan: sistem membuat pengajuan, Manager Operasional lalu General Manager menyetujuinya di menu Antrean, kemudian transaksi yang sama disimpan ulang dan lolos satu kali.','s4');
  var cols=[{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No Pengajuan',v:function(x){return x.no},nw:1},{k:'dok',l:'Jenis',v:function(x){return x.dok},nw:1},{k:'ring',l:'Ringkasan',v:function(x){return x.ring}},
    {k:'st',l:'Status',v:function(x){return x.status},f:function(x){return apChip(x)+(gateUsed(x)?' '+chip('Terpakai',''):'')},nw:1}];
  return'<div class="grid">'+form+'<section class="card s8"><h2>Transaksi yang ditahan</h2>'+table('apatur',cols,rows,{nosort:true,empty:'Belum ada transaksi yang melewati batas.'})+'</section></div>';
}
function onApAtur(){
  var d=Math.max(0,+v('gtDis')||0),s=Math.max(0,Math.round(num(v('gtStok')))),l=Math.max(0,Math.round(num(v('gtLepas'))));
  saveSettings('apAturForm',{'gate.on':v('gtOn'),'gate.diskon':String(d),'gate.stok':String(s),'gate.lepas':String(l),'gate.sens.edit':v('gtSens'),'gate.sens.hpp':v('gtHpp'),'gate.sens.level':v('gtLevel')},'Batas persetujuan disimpan.');
}

/* ----- #11 Anggaran versus realisasi per divisi (dari Pengajuan Anggaran) ----- */
function bdRows(){
  var r=range(),first=S.data.pengajuan.reduce(function(m,h){return!m||h.tgl<m?h.tgl:m},null),mo=monthsSpan(r[0],r[1],first,TODAY),lim=opnJson('bud.div'),by={},hd={};
  function D(n){return by[n]||(by[n]={d:n,n:0,aju:0,setuju:0,cair:0,tunggu:0,tolak:0,lim:(+lim[n]||0)*mo,bln:+lim[n]||0})}
  PA_DIV.concat(Object.keys(lim)).forEach(D);
  S.data.pengajuan.forEach(function(h){hd[h.no]=h;if(inR(h.tgl,r))D(h.divisi||'(tanpa divisi)').n++});
  S.data.pengajuanItem.forEach(function(it){
    var h=hd[it.no];if(!h||!inR(h.tgl,r))return;
    var e=D(h.divisi||'(tanpa divisi)'),t=it.total||it.qty*it.harga||0;e.aju+=t;
    if(h.status==='Disetujui')e.setuju+=t;else if(h.status==='Ditolak')e.tolak+=t;else e.tunggu+=t;
    if(it.tglCair&&h.status==='Disetujui')e.cair+=t;
  });
  return{mo:mo,rows:Object.keys(by).map(function(k){var e=by[k];e.pct=e.lim?e.setuju/e.lim*100:0;return e}).filter(function(e){return e.n||e.lim})};
}
function viewBudgetDiv(){
  var B=bdRows(),R=B.rows,tl=sum(R,function(e){return e.lim}),ts=sum(R,function(e){return e.setuju}),tc=sum(R,function(e){return e.cair});
  var kp=kpi('Batas anggaran',rpShort(tl),'<span>'+B.mo+' bulan, '+periodName()+'</span>')+kpi('Disetujui',rpShort(ts),'<span>'+(tl?dec(ts/tl*100)+'% dari batas':'Belum ada batas')+'</span>',tl>0&&ts>tl)+kpi('Sudah dicairkan',rpShort(tc),'<span>'+(ts?dec(tc/ts*100)+'% dari yang disetujui':'-')+'</span>')+kpi('Menunggu persetujuan',rpShort(sum(R,function(e){return e.tunggu})),'<span>Belum final</span>');
  var cols=[{k:'d',l:'Divisi',v:function(e){return e.d}},{k:'n',l:'Pengajuan',al:'r',n:1,v:function(e){return e.n},f:function(e){return nf.format(e.n)}},
    {k:'lim',l:'Batas',al:'r',n:1,v:function(e){return e.lim},f:function(e){return e.lim?rp(e.lim):'<span class="dim">Belum diatur</span>'}},
    {k:'aju',l:'Diajukan',al:'r',n:1,v:function(e){return e.aju},f:function(e){return rp(e.aju)}},{k:'set',l:'Disetujui',al:'r',n:1,v:function(e){return e.setuju},f:function(e){return rp(e.setuju)}},
    {k:'cair',l:'Dicairkan',al:'r',n:1,v:function(e){return e.cair},f:function(e){return rp(e.cair)}},{k:'tg',l:'Menunggu',al:'r',n:1,v:function(e){return e.tunggu},f:function(e){return e.tunggu?rp(e.tunggu):'-'}},
    {k:'tl',l:'Ditolak',al:'r',n:1,v:function(e){return e.tolak},f:function(e){return e.tolak?rp(e.tolak):'-'}},
    {k:'sisa',l:'Sisa batas',al:'r',n:1,v:function(e){return e.lim-e.setuju},f:function(e){return e.lim?rp(e.lim-e.setuju):'-'}},
    {k:'pct',l:'Terpakai',v:function(e){return e.pct},f:function(e){if(!e.lim)return'<span class="dim">-</span>';var c=e.pct>100?'var(--crit)':e.pct>=85?'var(--warn)':'var(--ok)';return'<div class="bar"><div class="tr"><i style="width:'+Math.min(100,e.pct).toFixed(1)+'%;background:'+c+'"></i></div><span>'+dec(e.pct)+'%</span></div>'}},
    {k:'st',l:'Status',v:function(e){return e.pct},f:function(e){return!e.lim?'':e.pct>100?chip('Melebihi','crit'):e.pct>=85?chip('Hampir habis','warn'):chip('Aman','ok')},nw:1}];
  var lim=opnJson('bud.div');
  var form=formCard('bdForm','Atur batas bulanan divisi',sel('bdDiv','Divisi',PA_DIV.map(function(d){return'<option>'+esc(d)+'</option>'}).join(''))+inp('bdJml','Batas per bulan (Rp, 0 = hapus)','type="number" min="0" step="1" required value="'+(lim[PA_DIV[0]]||'')+'"'),'Simpan','Batas disimpan di sheet Pengaturan. Angka Diajukan, Disetujui, dan Dicairkan berasal dari menu Pengajuan Anggaran pada periode terpilih. Batas dikalikan jumlah bulan periode.','s4');
  var bdChart={type:'bud',title:'Batas anggaran divisi vs pengajuan disetujui',note:periodName()+' · '+B.mo+' bulan',aLab:'Batas',rLab:'Disetujui',items:chBudItems(R.map(function(e){return{l:e.d,bud:e.lim,real:e.setuju}}),10,true),empty:'Belum ada batas divisi atau pengajuan disetujui.'};
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div>'+chartCard(bdChart,'s12')+'<section class="card s8"><h2>Per divisi</h2>'+table('bdtbl',cols,R,{nosort:true,empty:'Belum ada pengajuan atau batas divisi.'})+'</section>'+form+'</div>';
}
function onBudgetDiv(){
  var d=v('bdDiv'),j=Math.max(0,Math.round(num(v('bdJml')))),lim=opnJson('bud.div');
  if(j>0)lim[d]=j;else delete lim[d];
  saveSettings('bdForm',{'bud.div':JSON.stringify(lim)},j>0?'Batas '+d+' Rp '+nf.format(j)+' per bulan disimpan.':'Batas '+d+' dihapus.');
}
