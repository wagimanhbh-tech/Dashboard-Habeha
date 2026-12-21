/* ===== Surat Penerimaan Barang dan Surat Barang Keluar (A5), diotorisasi Accounting dan disetujui Manager Operasional ===== */
var SG_JENIS={Penerimaan:{judul:'SURAT PENERIMAAN BARANG',warna:[0.06,0.46,0.43],ref:'Pemasok / No PO',tag:'GR'},Pengeluaran:{judul:'SURAT BARANG KELUAR',warna:[0.71,0.33,0.04],ref:'Alasan keluar',tag:'GI'}};
function sgNama(peran){
  var L=(S.data.pengguna||[]).filter(function(p){return p.peran===peran&&p.aktif!=='Tidak'});
  return L.length===1?L[0].nama:'';
}
function sgDok(no){return(S.data.mutasi||[]).filter(function(x){return x.no===no})}
function suratGudangPdf(no){
  var rows=sgDok(no);if(!rows.length)throw new Error('Dokumen '+no+' tidak ditemukan');
  var jn=rows[0].jenis,J=SG_JENIS[jn];if(!J)throw new Error('Hanya dokumen Penerimaan atau Pengeluaran yang bisa dicetak');
  var pdf=makePdf(419.53,595.28),M=28,W=pdf.W,H=pdf.H,CW=W-2*M,INK=[0.07,0.1,0.14],GRAY=[0.42,0.46,0.5],WHITE=[1,1,1],FILL=[0.95,0.97,0.98],y=26;
  pdf.addPage();
  pdf.rect(0,0,W,6,J.warna);
  pdf.text(M,y+10,S.company||'',{size:12,bold:true,color:INK,maxW:CW});y+=22;
  pdf.line(M,y,M+CW,y,.8,J.warna);y+=22;
  pdf.text(M,y,J.judul,{size:15,bold:true,color:J.warna});y+=18;
  var r0=rows[0],ket=r0.ket||'-',asal=ket;
  var info=[['No. dokumen',no],['Tanggal',fd(r0.tgl)],[jn==='Penerimaan'?'Gudang tujuan':'Dari gudang',r0.gudang||'-'],[J.ref,asal]];
  info.forEach(function(r){pdf.text(M,y,r[0],{size:8.5,color:GRAY});pdf.text(M+92,y,': '+r[1],{size:9,bold:true,color:INK,maxW:CW-92});y+=14});
  y+=6;
  var c1=M+4,c2=M+26,c3=M+CW-70,c4=M+CW-6;
  pdf.rect(M,y,CW,18,J.warna);pdf.text(c1,y+12,'No',{size:8.5,bold:true,color:WHITE});pdf.text(c2,y+12,'Kode / Nama barang',{size:8.5,bold:true,color:WHITE});pdf.text(c4,y+12,'Jumlah',{size:8.5,bold:true,color:WHITE,align:'r'});y+=18;
  var nilai=0,tq=0,shown=rows.slice(0,10);
  shown.forEach(function(r,i){
    var s=(S.data.stok||[]).find(function(x){return x.kode===r.kode})||{nama:r.kode,hpp:0},q=Math.abs(r.qty);nilai+=q*(s.hpp||0);tq+=q;
    if(i%2===0)pdf.rect(M,y,CW,24,FILL);
    pdf.text(c1,y+15,String(i+1),{size:9,color:INK});pdf.text(c2,y+10,s.nama||r.kode,{size:9,bold:true,color:INK,maxW:c4-c2-60});pdf.text(c2,y+20,r.kode,{size:7.5,color:GRAY});
    pdf.text(c4,y+15,nf.format(q),{size:10,bold:true,color:INK,align:'r'});y+=24;
  });
  rows.slice(10).forEach(function(r){var s=(S.data.stok||[]).find(function(x){return x.kode===r.kode})||{hpp:0},q=Math.abs(r.qty);nilai+=q*(s.hpp||0);tq+=q});
  if(rows.length>10){pdf.text(c2,y+10,'... dan '+(rows.length-10)+' baris lainnya',{size:8,color:GRAY});y+=14}
  pdf.line(M,y,M+CW,y,.6,GRAY);y+=14;
  pdf.text(M+CW-6,y,'Total jumlah: '+nf.format(tq),{size:9.5,bold:true,color:INK,align:'r'});y+=13;
  pdf.text(M+CW-6,y,'Nilai persediaan (harga pokok): Rp '+fmtN(Math.round(nilai)),{size:8.5,color:GRAY,align:'r'});y+=18;
  pdf.text(M,y,'Catatan:',{size:8.5,color:GRAY});pdf.line(M+44,y+1,M+CW,y+1,.4,GRAY);y+=14;pdf.line(M,y+1,M+CW,y+1,.4,GRAY);
  /* tanda tangan tiga pihak di bagian bawah */
  var sy=H-140,bw=CW/3,P=[['Dibuat oleh','Warehouse',(S.auth&&S.auth.name)||''],['Diotorisasi oleh','Accounting',sgNama('Staf Accounting')],['Disetujui oleh','Manager Operasional',sgNama('Manager Operasional')]];
  P.forEach(function(p,i){var x=M+i*bw;
    pdf.text(x+bw/2-4,sy,p[0],{size:8.5,color:GRAY,align:'c'});
    pdf.line(x+8,sy+62,x+bw-16,sy+62,.6,INK);
    pdf.text(x+bw/2-4,sy+74,p[2]||'(                              )',{size:8.5,bold:!!p[2],color:INK,align:'c',maxW:bw-14});
    pdf.text(x+bw/2-4,sy+85,p[1],{size:8,color:GRAY,align:'c'});
    pdf.text(x+bw/2-4,sy+96,'Tgl: ____/____/______',{size:7.5,color:GRAY,align:'c'});
  });
  pdf.text(M,H-22,'Dokumen sah bila sudah ditandatangani Accounting (otorisasi) dan Manager Operasional (persetujuan).',{size:7,color:GRAY,maxW:CW});
  pdf.text(M,H-12,'Dicetak '+fd(TODAY)+' dari Dasbor Usaha, kertas A5.',{size:7,color:GRAY,maxW:CW});
  return pdf.finish();
}
async function suratGudangCetak(no){var d;try{d=suratGudangPdf(no)}catch(e){toast('Surat gagal disusun: '+shortMsg(e&&e.message),true);return}await nxSave('Surat_'+String(no).replace(/[^A-Za-z0-9_-]/g,'')+'_A5.pdf',d,'Cetak surat gudang '+no)}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sg-cetak]');if(b)suratGudangCetak(b.getAttribute('data-sg-cetak'))});
