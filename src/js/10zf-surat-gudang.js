/* ===== Surat Penerimaan Barang dan Surat Barang Keluar (A5), diotorisasi Accounting dan disetujui Manager Operasional ===== */
var SG_JENIS={Penerimaan:{judul:'SURAT PENERIMAAN BARANG',sub:'Goods Receipt Note',warna:[0.06,0.46,0.43],ref:'Pemasok / No PO',kode:'GR'},Pengeluaran:{judul:'SURAT BARANG KELUAR',sub:'Goods Issue Note',warna:[0.71,0.33,0.04],ref:'Alasan keluar',kode:'GI'}};
var SG_WAJIB=['Sampel','Pemakaian internal','Pemakaian pribadi'];
function sgNama(peran){var L=(S.data.pengguna||[]).filter(function(p){return p.peran===peran&&p.aktif!=='Tidak'});return L.length===1?L[0].nama:''}
function sgDok(no){return(S.data.mutasi||[]).filter(function(x){return x.no===no})}
function sgParse(ket){
  ket=String(ket||'');var pen='',m=/\s*\|\s*Penerima:\s*(.+)$/.exec(ket);if(m){pen=m[1].trim();ket=ket.slice(0,m.index)}
  var i=ket.indexOf(' - ');return{alasan:i>=0?ket.slice(0,i):ket,catatan:i>=0?ket.slice(i+3):'',penerima:pen,full:ket};
}
function suratGudangPdf(no){
  var rows=sgDok(no);if(!rows.length)throw new Error('Dokumen '+no+' tidak ditemukan');
  var jn=rows[0].jenis,J=SG_JENIS[jn];if(!J)throw new Error('Hanya dokumen Penerimaan atau Pengeluaran yang bisa dicetak');
  var meta=signMeta(),pdf=makePdf(419.53,595.28),M=26,W=pdf.W,H=pdf.H,CW=W-2*M,INK=[0.08,0.1,0.14],GRAY=[0.42,0.46,0.5],LINE=[0.78,0.82,0.85],WHITE=[1,1,1],FILL=[0.96,0.97,0.98],AC=J.warna,y=0;
  var r0=rows[0],P=sgParse(r0.ket),perlu=jn==='Pengeluaran'&&SG_WAJIB.indexOf(P.alasan)>=0;
  var lg=dataUrlJpeg(meta.logo),lw=0,lh=0;if(lg){lh=34;lw=Math.min(90,lg.w/lg.h*lh);if(lw<lg.w/lg.h*lh)lh=lw/(lg.w/lg.h);pdf.setImage(lg.bin,lg.w,lg.h)}
  function box(x,yy,w,h,c,sw){pdf.line(x,yy,x+w,yy,sw||.5,c);pdf.line(x,yy+h,x+w,yy+h,sw||.5,c);pdf.line(x,yy,x,yy+h,sw||.5,c);pdf.line(x+w,yy,x+w,yy+h,sw||.5,c)}
  pdf.addPage();
  pdf.rect(0,0,W,8,AC);
  /* kop surat */
  y=22;var tx=M;if(lg){pdf.image(M,y,lw,lh);tx=M+lw+10}
  pdf.text(tx,y+12,meta.company||'',{size:12,bold:true,color:INK,maxW:CW-(tx-M)-84});
  var ad=String(meta.addr||'');wrapText(ad,CW-(tx-M)-84,7,false).slice(0,3).forEach(function(l,i){pdf.text(tx,y+23+i*8.5,l,{size:7,color:GRAY})});
  pdf.rect(M+CW-78,y,78,34,AC);pdf.text(M+CW-39,y+14,J.kode,{size:15,bold:true,color:WHITE,align:'c'});pdf.text(M+CW-39,y+27,'ASLI / ARSIP',{size:6.5,color:WHITE,align:'c'});
  y+=44;pdf.line(M,y,M+CW,y,1.4,AC);pdf.line(M,y+3,M+CW,y+3,.4,AC);
  y+=24;pdf.text(W/2,y,J.judul,{size:15,bold:true,color:AC,align:'c'});y+=11;pdf.text(W/2,y,J.sub,{size:8,color:GRAY,align:'c'});y+=12;
  /* panel informasi */
  var ih=perlu?64:52,half=CW/2;
  pdf.rect(M,y,CW,ih,FILL);box(M,y,CW,ih,LINE);pdf.line(M+half,y+6,M+half,y+ih-6,.4,LINE);
  function kv(x,yy,k,vv,w){pdf.text(x,yy,k,{size:7,color:GRAY});pdf.text(x,yy+10,vv||'-',{size:9,bold:true,color:INK,maxW:w})}
  kv(M+10,y+12,'NO. DOKUMEN',no,half-20);kv(M+half+10,y+12,'TANGGAL',fd(r0.tgl),half-20);
  kv(M+10,y+34,jn==='Penerimaan'?'GUDANG TUJUAN':'DARI GUDANG',r0.gudang,half-20);
  kv(M+half+10,y+34,J.ref.toUpperCase(),jn==='Penerimaan'?P.full:P.alasan,half-20);
  if(perlu){pdf.text(M+10,y+ih-6,'Penerima / peminta: ',{size:7.5,color:GRAY});pdf.text(M+82,y+ih-6,P.penerima||'-',{size:8.5,bold:true,color:INK,maxW:CW-92})}
  y+=ih+12;
  /* tabel barang */
  var cNo=M,cKd=M+22,cNm=M+82,cJm=M+CW-140,cHp=M+CW-72,cNl=M+CW;
  pdf.rect(M,y,CW,20,AC);
  pdf.text(cNo+6,y+13,'No',{size:8,bold:true,color:WHITE});pdf.text(cKd+2,y+13,'Kode',{size:8,bold:true,color:WHITE});pdf.text(cNm,y+13,'Nama barang',{size:8,bold:true,color:WHITE});
  pdf.text(cJm,y+13,'Jumlah',{size:8,bold:true,color:WHITE,align:'r'});pdf.text(cHp,y+13,'Harga pokok',{size:8,bold:true,color:WHITE,align:'r'});pdf.text(cNl-5,y+13,'Nilai (Rp)',{size:8,bold:true,color:WHITE,align:'r'});
  y+=20;var nilai=0,tq=0,top=y,maxRows=perlu?6:8;
  rows.forEach(function(r,i){
    var s=(S.data.stok||[]).find(function(x){return x.kode===r.kode})||{nama:r.kode,hpp:0},q=Math.abs(r.qty),v=Math.round(q*(s.hpp||0));nilai+=v;tq+=q;
    if(i>=maxRows)return;
    if(i%2===1)pdf.rect(M,y,CW,22,FILL);
    pdf.text(cNo+9,y+14,String(i+1),{size:8.5,color:INK,align:'c'});pdf.text(cKd+2,y+14,r.kode,{size:7.5,color:GRAY,maxW:56});pdf.text(cNm,y+14,s.nama||r.kode,{size:8.5,bold:true,color:INK,maxW:cJm-cNm-38});
    pdf.text(cJm,y+14,nf.format(q),{size:9,bold:true,color:INK,align:'r'});pdf.text(cHp,y+14,fmtN(s.hpp||0),{size:8,color:INK,align:'r'});pdf.text(cNl-5,y+14,fmtN(v),{size:8.5,color:INK,align:'r'});
    pdf.line(M,y+22,M+CW,y+22,.3,LINE);y+=22;
  });
  if(rows.length>maxRows){pdf.text(cNm,y+12,'... dan '+(rows.length-maxRows)+' baris lainnya (lihat daftar mutasi)',{size:7.5,color:GRAY});y+=16}
  box(M,top-20,CW,y-top+20,LINE);
  pdf.rect(M,y,CW,20,FILL);box(M,y,CW,20,LINE);pdf.text(cNm,y+13,'TOTAL',{size:8.5,bold:true,color:INK});pdf.text(cJm,y+13,nf.format(tq),{size:9,bold:true,color:INK,align:'r'});pdf.text(cNl-5,y+13,fmtN(nilai),{size:9,bold:true,color:AC,align:'r'});y+=30;
  var terb=terbilang(Math.round(nilai));wrapText('Terbilang: '+terb+'',CW,7.5,false).slice(0,2).forEach(function(l){pdf.text(M,y,l,{size:7.5,color:GRAY});y+=9.5});y+=4;
  /* catatan */
  var ct=jn==='Penerimaan'?'':P.catatan;
  pdf.text(M,y,'Catatan',{size:8,bold:true,color:INK});y+=4;pdf.rect(M,y,CW,34,WHITE);box(M,y,CW,34,LINE);
  if(ct)wrapText(ct,CW-12,8,false).slice(0,3).forEach(function(l,i){pdf.text(M+6,y+12+i*10,l,{size:8,color:INK})});
  /* tanda tangan */
  var sg=[['Dibuat oleh','Warehouse',(S.auth&&S.auth.name)||'']];
  if(perlu)sg.push(['Penerima / peminta','Yang menerima barang',P.penerima||'']);
  sg.push(['Diotorisasi oleh','Accounting',sgNama('Staf Accounting')]);sg.push(['Disetujui oleh','Manager Operasional',sgNama('Manager Operasional')]);
  var n=sg.length,bw=CW/n,sy=H-142;
  pdf.rect(M,sy-14,CW,14,AC);pdf.text(M+CW/2,sy-4,perlu?'OTORISASI DAN PERSETUJUAN (WAJIB TANDA TANGAN PENERIMA)':'OTORISASI DAN PERSETUJUAN',{size:7.5,bold:true,color:WHITE,align:'c'});
  box(M,sy-14,CW,128,LINE);
  sg.forEach(function(p,i){var x=M+i*bw;if(i)pdf.line(x,sy,x,sy+114,.4,LINE);
    pdf.text(x+bw/2,sy+12,p[0],{size:8,bold:true,color:INK,align:'c',maxW:bw-8});pdf.text(x+bw/2,sy+22,p[1],{size:7,color:GRAY,align:'c',maxW:bw-8});
    pdf.line(x+10,sy+80,x+bw-10,sy+80,.6,INK);
    pdf.text(x+bw/2,sy+91,p[2]||'(                            )',{size:8,bold:!!p[2],color:INK,align:'c',maxW:bw-10});
    pdf.text(x+bw/2,sy+104,'Tgl: ____/____/______',{size:7,color:GRAY,align:'c'});
  });
  pdf.line(M,H-20,M+CW,H-20,.4,LINE);
  pdf.text(M,H-11,'Dokumen sah bila ditandatangani'+(perlu?' penerima,':'')+' Accounting (otorisasi) dan Manager Operasional (persetujuan).',{size:6.5,color:GRAY,maxW:CW-80});
  pdf.text(M+CW,H-11,'Dicetak '+(meta.printedAt||fd(TODAY)),{size:6.5,color:GRAY,align:'r'});
  return pdf.finish();
}
async function suratGudangCetak(no){var d;try{d=suratGudangPdf(no)}catch(e){toast('Surat gagal disusun: '+shortMsg(e&&e.message),true);return}await nxSave('Surat_'+String(no).replace(/[^A-Za-z0-9_-]/g,'')+'_A5.pdf',d,'Cetak surat gudang '+no)}
/* tanya YA atau TIDAK setelah dokumen tersimpan */
function sgAsk(no){
  var el=document.getElementById('sgAsk');if(!el){el=document.createElement('div');el.id='sgAsk';el.className='modal';document.body.appendChild(el)}
  var d=sgDok(no),jn=d[0]?d[0].jenis:'',nm=jn==='Penerimaan'?'Surat Penerimaan Barang':'Surat Barang Keluar',P=d[0]?sgParse(d[0].ket):{alasan:''},perlu=jn==='Pengeluaran'&&SG_WAJIB.indexOf(P.alasan)>=0;
  el.hidden=false;
  el.innerHTML='<div class="modal-back" data-sg-ask="tidak"></div><div class="modal-card" role="dialog" aria-modal="true" aria-label="Cetak surat" style="width:min(460px,100%)"><h2>Cetak '+esc(nm)+'?</h2><p>Dokumen <b>'+esc(no)+'</b> sudah tersimpan. Surat A5 siap dicetak untuk diotorisasi Accounting dan disetujui Manager Operasional.'+(perlu?' Karena alasannya <b>'+esc(P.alasan)+'</b>, surat memuat kotak tanda tangan penerima atau peminta barang.':'')+'</p><div class="actions" style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button type="button" class="btn" data-sg-ask="tidak">TIDAK</button><button type="button" class="btn primary" data-sg-ask="ya" data-no="'+esc(no)+'">YA, cetak</button></div></div>';
  var y=el.querySelector('[data-sg-ask="ya"]');if(y)y.focus();
}
function sgAskClose(){var el=document.getElementById('sgAsk');if(el){el.hidden=true;el.innerHTML=''}}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-sg-cetak]');if(b){suratGudangCetak(b.getAttribute('data-sg-cetak'));return}
  var a=e.target.closest&&e.target.closest('[data-sg-ask]');if(!a)return;var ya=a.getAttribute('data-sg-ask')==='ya',no=a.getAttribute('data-no');sgAskClose();if(ya&&no)suratGudangCetak(no);
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.getElementById('sgAsk')&&!document.getElementById('sgAsk').hidden)sgAskClose()});
