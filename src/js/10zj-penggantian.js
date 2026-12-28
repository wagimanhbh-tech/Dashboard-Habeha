/* ===== Surat Penggantian Barang: klaim ke pemasok atau pabrik untuk barang salah isi, bocor, atau rusak dari pabrik ===== */
var PG_SHEETS=['Penggantian'],PG_MASALAH=['Salah isi','Bocor','Rusak dari pabrik','Lainnya'],PG_ST=['Diajukan','Disetujui pabrik','Pengganti diterima','Ditolak'];
var PG_NARASI={'Salah isi':'salah isi (isi tidak sesuai dengan label atau pesanan)','Bocor':'bocor (kemasan bocor sejak dari pabrik)','Rusak dari pabrik':'rusak sejak dari pabrik','Lainnya':'tidak sesuai standar'};
function pgAll(){return S.data.penggantian||[]}
function pgStok(k){return(S.data.stok||[]).find(function(x){return x.kode===k})||{kode:k,nama:k}}
function pgChip(st){return chip(st,st==='Pengganti diterima'?'ok':st==='Ditolak'?'crit':st==='Disetujui pabrik'?'warn':'')}
function viewPenggantian(){
  var L=pgAll().slice().sort(function(a,b){return(b.tgl||0)-(a.tgl||0)}),open=L.filter(function(x){return x.status==='Diajukan'||x.status==='Disetujui pabrik'});
  var kp=kpi('Klaim berjalan',String(open.length),'<span>Belum ada barang pengganti</span>')+kpi('Menunggu pabrik',String(L.filter(function(x){return x.status==='Diajukan'}).length),'<span>Belum disetujui</span>')+kpi('Pengganti diterima',String(L.filter(function(x){return x.status==='Pengganti diterima'}).length),'<span>Selesai</span>')+kpi('Ditolak',String(L.filter(function(x){return x.status==='Ditolak'}).length),'<span>Perlu tindak lanjut</span>',L.some(function(x){return x.status==='Ditolak'}));
  var sup=(S.data.pemasok||[]).map(function(p){return'<option>'+esc(p.nama)+'</option>'}).join(''),brg=(S.data.stok||[]).map(function(s){return'<option value="'+esc(s.kode)+'">'+esc(s.kode+' - '+s.nama)+'</option>'}).join('');
  var form=formCard('pgForm','Catat penggantian barang',
    inp('pgTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+sel('pgSup','Pemasok atau pabrik',sup||'<option value="">- isi data pemasok dulu -</option>')+
    inp('pgRef','No. faktur atau PO asal','autocomplete="off" placeholder="Contoh: PO-2026-0002"')+sel('pgKode','Barang',brg,'wide')+
    inp('pgQty','Jumlah bermasalah','inputmode="numeric" required')+sel('pgMasalah','Masalah',PG_MASALAH.map(function(m){return'<option>'+m+'</option>'}).join(''))+
    inp('pgBatch','No. batch atau kode produksi','autocomplete="off"')+inp('pgKet','Keterangan kondisi','autocomplete="off" placeholder="Contoh: 12 botol bocor di dus bagian bawah"','wide')+lbInputs('pg'),
    'Simpan klaim penggantian','Lampirkan foto bukti barang salah isi atau bocor bila ada (foto otomatis diperkecil). Setelah tersimpan, surat penggantian siap dicetak (A5) dan klaim bisa dilacak sampai barang pengganti diterima. Barang bermasalah dikeluarkan dari stok lewat Pengeluaran (alasan Retur ke pemasok), dan barang pengganti dicatat lewat Penerimaan.','s4');
  var cols=[{k:'n',l:'No',v:function(x){return x.no},f:function(x){return'<b>'+esc(x.no)+'</b>'}},{k:'t',l:'Tanggal',v:function(x){return+x.tgl},f:function(x){return esc(fd(x.tgl))}},{k:'p',l:'Pemasok',v:function(x){return x.pemasok},f:function(x){return esc(x.pemasok)+(x.ref?'<br><small class="dim">'+esc(x.ref)+'</small>':'')}},
    {k:'b',l:'Barang',v:function(x){return pgStok(x.kode).nama},f:function(x){return esc(pgStok(x.kode).nama)+'<br><small class="dim">'+esc(x.kode)+(x.batch?' · batch '+esc(x.batch):'')+'</small>'}},{k:'q',l:'Jumlah',al:'r',n:1,v:function(x){return x.qty},f:function(x){return nf.format(x.qty)}},{k:'m',l:'Masalah',v:function(x){return x.masalah},f:function(x){return esc(x.masalah)}},
    {k:'bk',l:'Bukti',ns:1,v:function(x){return lbCount(x)},f:function(x){return lbCell('Penggantian',x)}},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return pgChip(x.status)+(x.tglganti?'<br><small class="dim">'+esc(fd(x.tglganti))+'</small>':'')}},
    {k:'a',l:'Aksi',v:function(x){return''},f:function(x){var o=x.status==='Diajukan'||x.status==='Disetujui pabrik';return'<button type="button" class="btn sm" data-pg="cetak|'+esc(x.no)+'">Cetak surat</button>'+(o?(x.status==='Diajukan'?'<button type="button" class="btn sm" data-pg="setuju|'+esc(x.no)+'">Disetujui</button>':'')+'<button type="button" class="btn sm primary" data-pg="terima|'+esc(x.no)+'">Pengganti diterima</button><button type="button" class="btn sm" data-pg="tolak|'+esc(x.no)+'">Ditolak</button>':'')+'<button type="button" class="btn sm" data-pg="del|'+esc(x.no)+'" aria-label="Hapus">Hapus</button>'}}];
  return'<div class="grid">'+nxBanner(PG_SHEETS,'Penggantian')+nxColBanner('Penggantian','Kolom Bukti 1 dan Bukti 2 dipakai untuk menyimpan foto lampiran bukti.')+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+form+'<section class="card s8"><h2>Daftar klaim penggantian</h2>'+table('pglist',cols,L,{empty:'Belum ada klaim penggantian.'})+'</section></div>';
}
VIEWS.gantibrg=viewPenggantian;TF.gantibrg='';
async function onPenggantian(){
  if(!mkReady('pgForm',PG_SHEETS))return;
  var q=num(v('pgQty')),tg=pdate(v('pgTgl')),sup=v('pgSup');
  if(!tg||!(q>0))return fail('pgForm','Isi tanggal dan jumlah barang yang bermasalah.');
  if(!sup)return fail('pgForm','Pilih pemasok atau pabrik. Tambahkan dulu di data Pemasok bila belum ada.');
  if(!v('pgKode'))return fail('pgForm','Pilih barangnya.');
  var f1=document.getElementById('pgF1'),f2=document.getElementById('pgF2'),b1='',b2='';
  if(((f1&&f1.files&&f1.files.length)||(f2&&f2.files&&f2.files.length))&&nxColMissing('Penggantian'))return fail('pgForm','Kolom bukti belum ada di sheet Penggantian. Tekan "Tambah kolom otomatis" di bagian atas halaman dulu.');
  try{setMsg('pgForm','Memproses foto bukti…',false);b1=await lbRead('pgF1');b2=await lbRead('pgF2')}catch(e){return fail('pgForm',e.message||'Foto bukti gagal diproses.')}
  var no=nextNo(pgAll(),'no','PG-'+TODAY.getFullYear()+'-',4);
  commit('pgForm',{appends:[['Penggantian',[{no:no,tgl:tg,pemasok:sup,ref:v('pgRef').trim(),kode:v('pgKode'),qty:q,masalah:v('pgMasalah'),batch:v('pgBatch').trim(),ket:v('pgKet').trim(),status:'Diajukan',tglganti:null,noterima:'',bukti1:b1,bukti2:b2}]]],ok:'Klaim '+no+' tersimpan.',after:function(){pgAsk(no)}});
}
function pgAct(z){
  var a=z.split('|'),k=a[0],o=pgAll().find(function(x){return x.no===a[1]});if(!o||S.busy)return;
  if(k==='cetak')return pgCetak(o.no);
  if(k==='del')return commit('pgForm',{deletes:[{sheet:'Penggantian',objs:[o]}],ok:'Klaim '+o.no+' dihapus.'});
  var st={setuju:'Disetujui pabrik',terima:'Pengganti diterima',tolak:'Ditolak'}[k];if(!st)return;
  var ups=[{sheet:'Penggantian',obj:o,field:'status',value:st}];if(k==='terima')ups.push({sheet:'Penggantian',obj:o,field:'tglganti',value:TODAY});
  commit('pgForm',{updates:ups,ok:'Klaim '+o.no+': '+st+'.'});
}
function pgPdf(no){
  var o=pgAll().find(function(x){return x.no===no});if(!o)throw new Error('Klaim '+no+' tidak ditemukan');
  var meta=signMeta(),pdf=makePdf(419.53,595.28),M=26,W=pdf.W,H=pdf.H,CW=W-2*M,INK=[0.08,0.1,0.14],GRAY=[0.42,0.46,0.5],LINE=[0.78,0.82,0.85],WHITE=[1,1,1],FILL=[0.96,0.97,0.98],AC=[0.043,0.30,0.69],y=22;
  var sup=(S.data.pemasok||[]).find(function(p){return p.nama===o.pemasok})||{nama:o.pemasok},s=pgStok(o.kode);
  var lg=dataUrlJpeg(meta.logo),lw=0,lh=0;if(lg){lh=30;lw=Math.min(80,lg.w/lg.h*lh);if(lw<lg.w/lg.h*lh)lh=lw/(lg.w/lg.h);pdf.setImage(lg.bin,lg.w,lg.h)}
  function box(x,yy,w,h,c){pdf.line(x,yy,x+w,yy,.5,c);pdf.line(x,yy+h,x+w,yy+h,.5,c);pdf.line(x,yy,x,yy+h,.5,c);pdf.line(x+w,yy,x+w,yy+h,.5,c)}
  function para(t,w,sz,gap){wrapText(t,w,sz,false).forEach(function(l){pdf.text(M,y,l,{size:sz,color:INK});y+=sz+2.5});y+=gap||0}
  pdf.addPage();pdf.rect(0,0,W,8,AC);
  var tx=M;if(lg){pdf.image(M,y,lw,lh);tx=M+lw+10}
  pdf.text(tx,y+11,meta.company||'',{size:12,bold:true,color:INK,maxW:CW-(tx-M)});wrapText(String(meta.addr||''),CW-(tx-M),7,false).slice(0,3).forEach(function(l,i){pdf.text(tx,y+22+i*8.5,l,{size:7,color:GRAY})});
  y+=40;pdf.line(M,y,M+CW,y,1.4,AC);pdf.line(M,y+3,M+CW,y+3,.4,AC);y+=22;
  pdf.text(W/2,y,'SURAT PERMOHONAN PENGGANTIAN BARANG',{size:12.5,bold:true,color:AC,align:'c'});y+=16;
  pdf.text(M,y,'Nomor',{size:8.5,color:GRAY});pdf.text(M+46,y,': '+o.no,{size:9,bold:true,color:INK});pdf.text(M+CW,y,fd(o.tgl),{size:9,color:INK,align:'r'});y+=12;
  pdf.text(M,y,'Perihal',{size:8.5,color:GRAY});pdf.text(M+46,y,': Penggantian barang '+String(o.masalah||'').toLowerCase(),{size:9,bold:true,color:INK,maxW:CW-46});y+=18;
  pdf.text(M,y,'Kepada Yth.',{size:9,color:INK});y+=11;pdf.text(M,y,sup.nama||'-',{size:10,bold:true,color:INK,maxW:CW});y+=11;
  if(sup.alamat){wrapText(sup.alamat,CW,8,false).slice(0,2).forEach(function(l){pdf.text(M,y,l,{size:8,color:GRAY});y+=9.5})}
  y+=8;pdf.text(M,y,'Dengan hormat,',{size:9,color:INK});y+=13;
  para('Bersama surat ini kami sampaikan bahwa barang berikut yang kami terima dari '+(sup.nama||'Bapak/Ibu')+(o.ref?' sesuai '+o.ref:'')+' ditemukan dalam kondisi '+(PG_NARASI[o.masalah]||String(o.masalah).toLowerCase())+':',CW,9,4);
  var cNo=M,cKd=M+24,cNm=M+92,cBt=M+CW-96,cJm=M+CW-8;
  pdf.rect(M,y,CW,19,AC);pdf.text(cNo+12,y+13,'No',{size:8.5,bold:true,color:WHITE,align:'c'});pdf.text(cKd+2,y+13,'Kode',{size:8.5,bold:true,color:WHITE});pdf.text(cNm,y+13,'Nama barang',{size:8.5,bold:true,color:WHITE});pdf.text(cBt,y+13,'Batch',{size:8.5,bold:true,color:WHITE});pdf.text(cJm,y+13,'Jumlah',{size:8.5,bold:true,color:WHITE,align:'r'});y+=19;
  var nl=wrapText(s.nama||o.kode,cBt-cNm-8,8.5,true).slice(0,2),h=nl.length>1?28:22;
  pdf.text(cNo+12,y+14,'1',{size:8.5,color:INK,align:'c'});pdf.text(cKd+2,y+14,o.kode,{size:7.5,color:GRAY,maxW:64});nl.forEach(function(l,k){pdf.text(cNm,y+(nl.length>1?11:14)+k*10,l,{size:8.5,bold:true,color:INK})});
  pdf.text(cBt,y+14,o.batch||'-',{size:8,color:INK,maxW:84});pdf.text(cJm,y+14,nf.format(o.qty),{size:10,bold:true,color:INK,align:'r'});box(M,y-19,CW,h+19,LINE);y+=h+14;
  if(o.ket){pdf.text(M,y,'Keterangan: ',{size:8.5,bold:true,color:INK});var kk=wrapText(o.ket,CW-52,8.5,false).slice(0,2);kk.forEach(function(l,i){pdf.text(M+52,y+i*10,l,{size:8.5,color:INK})});y+=kk.length*10+4}
  if(lbCount(o)){pdf.text(M,y,'Lampiran: '+lbCount(o)+' foto bukti tersimpan di sistem (menu Penggantian Barang > Lihat bukti).',{size:8,color:GRAY,maxW:CW});y+=12}
  y+=4;para('Mohon kiranya barang tersebut dapat diganti dengan barang baru yang sesuai pesanan. Barang yang bermasalah dapat kami serahkan kembali atau diambil oleh pihak Bapak/Ibu, dan bukti foto kondisi barang kami lampirkan bila diperlukan. Atas perhatian dan kerja sama Bapak/Ibu kami ucapkan terima kasih.',CW,9,2);
  var sy=H-136,bw=CW/3,P=[['Dibuat oleh','Warehouse',(S.auth&&S.auth.name)||''],['Diotorisasi oleh','Accounting',sgNama('Staf Accounting')],['Disetujui oleh','Manager Operasional',sgNama('Manager Operasional')]];
  pdf.text(M,sy-20,'Hormat kami,',{size:8.5,color:GRAY});box(M,sy-12,CW,120,LINE);
  P.forEach(function(p,i){var x=M+i*bw;if(i)pdf.line(x,sy-12,x,sy+108,.4,LINE);pdf.text(x+bw/2,sy,p[0],{size:8,bold:true,color:INK,align:'c'});pdf.text(x+bw/2,sy+10,p[1],{size:7,color:GRAY,align:'c'});pdf.line(x+10,sy+70,x+bw-10,sy+70,.6,INK);pdf.text(x+bw/2,sy+81,p[2]||'(                            )',{size:8,bold:!!p[2],color:INK,align:'c',maxW:bw-10});pdf.text(x+bw/2,sy+96,'Tgl: ____/____/______',{size:7,color:GRAY,align:'c'})});
  pdf.line(M,H-20,M+CW,H-20,.4,LINE);pdf.text(M,H-11,'Surat sah bila ditandatangani Accounting (otorisasi) dan Manager Operasional (persetujuan).',{size:6.5,color:GRAY,maxW:CW-80});pdf.text(M+CW,H-11,'Dicetak '+(meta.printedAt||fd(TODAY)),{size:6.5,color:GRAY,align:'r'});
  return pdf.finish();
}
async function pgCetak(no){var d;try{d=pgPdf(no)}catch(e){toast('Surat gagal disusun: '+shortMsg(e&&e.message),true);return}await nxSave('Penggantian_'+String(no).replace(/[^A-Za-z0-9_-]/g,'')+'_A5.pdf',d,'Cetak surat penggantian '+no)}
function pgAsk(no){
  var el=document.getElementById('pgAsk');if(!el){el=document.createElement('div');el.id='pgAsk';el.className='modal';document.body.appendChild(el)}
  el.hidden=false;
  el.innerHTML='<div class="modal-back" data-pg-ask="tidak"></div><div class="modal-card" role="dialog" aria-modal="true" aria-label="Cetak surat penggantian" style="width:min(460px,100%)"><h2>Cetak Surat Penggantian Barang?</h2><p>Klaim <b>'+esc(no)+'</b> sudah tersimpan. Surat A5 siap dicetak untuk diotorisasi Accounting dan disetujui Manager Operasional, lalu dikirim ke pemasok atau pabrik.</p>'+waNotifHtml(pgWaText(no))+'<div class="actions" style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button type="button" class="btn" data-pg-ask="tidak">TIDAK</button><button type="button" class="btn primary" data-pg-ask="ya" data-no="'+esc(no)+'">YA, cetak</button></div></div>';
  var y=el.querySelector('[data-pg-ask="ya"]');if(y)y.focus();
}
function pgAskClose(){var el=document.getElementById('pgAsk');if(el){el.hidden=true;el.innerHTML=''}}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-pg]');if(b){pgAct(b.getAttribute('data-pg'));return}
  var a=e.target.closest&&e.target.closest('[data-pg-ask]');if(!a)return;var ya=a.getAttribute('data-pg-ask')==='ya',no=a.getAttribute('data-no');pgAskClose();if(ya&&no)pgCetak(no);
});
document.addEventListener('keydown',function(e){var el=document.getElementById('pgAsk');if(e.key==='Escape'&&el&&!el.hidden)pgAskClose()});
