/* ===== Pengajuan Kirim Ulang Produk: diajukan Sales untuk customer (paket hilang, rusak, atau salah kirim) ===== */
var KU_SHEETS=['KirimUlang'],KU_ALASAN=['Paket hilang di ekspedisi','Rusak saat pengiriman','Salah kirim','Salah isi atau bocor','Customer tidak menerima','Lainnya'],KU_BIAYA=['Perusahaan','Ekspedisi','Customer'],KU_ST=['Diajukan','Disetujui','Dikirim ulang','Ditolak'];
function kuAll(){return S.data.kirimulang||[]}
function kuStok(k){return(S.data.stok||[]).find(function(x){return x.kode===k})||{kode:k,nama:k}}
function kuChip(st){return chip(st,st==='Dikirim ulang'?'ok':st==='Ditolak'?'crit':st==='Disetujui'?'warn':'')}
function kuAtasan(){var p=String((typeof access==='function'&&access().peran)||'');return p==='Admin'||/manager|kepala|supervisor|direktur|owner|head|accounting/i.test(p)}
function viewKirimUlang(){
  var L=kuAll().slice().sort(function(a,b){return(b.tgl||0)-(a.tgl||0)}),by=function(s){return L.filter(function(x){return x.status===s}).length};
  var kp=kpi('Menunggu persetujuan',String(by('Diajukan')),'<span>Belum diputuskan</span>',by('Diajukan')>0)+kpi('Siap dikirim',String(by('Disetujui')),'<span>Sudah disetujui</span>')+kpi('Sudah dikirim ulang',String(by('Dikirim ulang')),'<span>Selesai</span>')+kpi('Ditolak',String(by('Ditolak')),'<span>Tidak dikirim ulang</span>');
  var brg=(S.data.stok||[]).map(function(s){return'<option value="'+esc(s.kode)+'">'+esc(s.kode+' - '+s.nama)+'</option>'}).join(''),me=(typeof access==='function'&&access().nama)||'';
  var form=formCard('kuForm','Ajukan kirim ulang produk',
    inp('kuTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+inp('kuSales','Nama sales atau penjual','autocomplete="off" required value="'+esc(me)+'"')+
    inp('kuCust','Nama customer','autocomplete="off" required')+inp('kuTelp','No. telepon customer','inputmode="tel" autocomplete="off"')+
    inp('kuAlamat','Alamat tujuan kirim ulang','autocomplete="off" required placeholder="Alamat lengkap dan kode pos"','wide')+
    inp('kuRef','No. pesanan asal','autocomplete="off" placeholder="Contoh: INV-2026-0100"')+inp('kuResi','No. resi lama','autocomplete="off"')+
    sel('kuKode','Produk yang dikirim ulang',brg,'wide')+inp('kuQty','Jumlah','inputmode="numeric" required')+
    sel('kuAlasan','Alasan kirim ulang',KU_ALASAN.map(function(m){return'<option>'+m+'</option>'}).join(''))+sel('kuBiaya','Ongkir kirim ulang ditanggung',KU_BIAYA.map(function(m){return'<option>'+m+'</option>'}).join(''))+
    inp('kuKet','Keterangan','autocomplete="off" placeholder="Contoh: paket tertahan di gudang ekspedisi sejak 10 hari"','wide')+lbInputs('ku'),
    'Simpan pengajuan','Lampirkan foto bukti (paket rusak atau bocor, tangkapan layar status ekspedisi, resi) bila ada. Foto otomatis diperkecil. Setelah tersimpan, surat pengajuan siap dicetak (A5) untuk diotorisasi Accounting dan disetujui Manager Operasional. Stok barang yang dikirim ulang dikeluarkan lewat Barang Keluar (alasan Penjualan atau Pemakaian internal) setelah disetujui.','s4');
  var cols=[{k:'n',l:'No',v:function(x){return x.no},f:function(x){return'<b>'+esc(x.no)+'</b>'}},{k:'t',l:'Tanggal',v:function(x){return+x.tgl},f:function(x){return esc(fd(x.tgl))}},
    {k:'c',l:'Customer',v:function(x){return x.customer},f:function(x){return esc(x.customer)+'<br><small class="dim">Sales: '+esc(x.sales||'-')+'</small>'}},
    {k:'b',l:'Produk',v:function(x){return kuStok(x.kode).nama},f:function(x){return esc(kuStok(x.kode).nama)+'<br><small class="dim">'+esc(x.kode)+'</small>'}},{k:'q',l:'Jumlah',al:'r',n:1,v:function(x){return x.qty},f:function(x){return nf.format(x.qty)}},{k:'m',l:'Alasan',v:function(x){return x.alasan},f:function(x){return esc(x.alasan)}},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return kuChip(x.status)+(x.resibaru?'<br><small class="dim">Resi: '+esc(x.resibaru)+'</small>':'')}},
    {k:'bk',l:'Bukti',ns:1,v:function(x){return lbCount(x)},f:function(x){return lbCell('KirimUlang',x)}},{k:'a',l:'Aksi',v:function(x){return''},f:function(x){var o=x.status==='Diajukan',d=x.status==='Disetujui',ats=kuAtasan();return'<button type="button" class="btn sm" data-ku="cetak|'+esc(x.no)+'">Cetak surat</button>'+(o&&ats?'<button type="button" class="btn sm" data-ku="setuju|'+esc(x.no)+'">Setujui</button><button type="button" class="btn sm" data-ku="tolak|'+esc(x.no)+'">Tolak</button>':'')+(d?'<button type="button" class="btn sm primary" data-ku="kirim|'+esc(x.no)+'">Sudah dikirim</button>':'')+'<button type="button" class="btn sm" data-ku="del|'+esc(x.no)+'" aria-label="Hapus">Hapus</button>'}}];
  return'<div class="grid">'+nxBanner(KU_SHEETS,'Kirim Ulang Produk')+nxColBanner('KirimUlang','Kolom Bukti 1 dan Bukti 2 dipakai untuk menyimpan foto lampiran bukti.')+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+form+'<section class="card s8"><h2>Daftar pengajuan kirim ulang</h2>'+table('kulist',cols,L,{empty:'Belum ada pengajuan kirim ulang.'})+'</section></div>';
}
VIEWS.kirimulang=viewKirimUlang;TF.kirimulang='';
async function onKirimUlang(){
  if(!mkReady('kuForm',KU_SHEETS))return;
  var q=num(v('kuQty')),tg=pdate(v('kuTgl'));
  if(!tg||!(q>0))return fail('kuForm','Isi tanggal dan jumlah produk yang dikirim ulang.');
  if(!v('kuSales').trim()||!v('kuCust').trim())return fail('kuForm','Isi nama sales dan nama customer.');
  if(!v('kuAlamat').trim())return fail('kuForm','Isi alamat tujuan kirim ulang.');
  if(!v('kuKode'))return fail('kuForm','Pilih produknya.');
  var f1=document.getElementById('kuF1'),f2=document.getElementById('kuF2'),b1='',b2='';
  if(((f1&&f1.files&&f1.files.length)||(f2&&f2.files&&f2.files.length))&&nxColMissing('KirimUlang'))return fail('kuForm','Kolom bukti belum ada di sheet KirimUlang. Tekan "Tambah kolom otomatis" di bagian atas halaman dulu.');
  try{setMsg('kuForm','Memproses foto bukti…',false);b1=await lbRead('kuF1');b2=await lbRead('kuF2')}catch(e){return fail('kuForm',e.message||'Foto bukti gagal diproses.')}
  var no=nextNo(kuAll(),'no','KU-'+TODAY.getFullYear()+'-',4);
  commit('kuForm',{appends:[['KirimUlang',[{no:no,tgl:tg,sales:v('kuSales').trim(),customer:v('kuCust').trim(),telp:v('kuTelp').trim(),alamat:v('kuAlamat').trim(),ref:v('kuRef').trim(),resilama:v('kuResi').trim(),kode:v('kuKode'),qty:q,alasan:v('kuAlasan'),biaya:v('kuBiaya'),ket:v('kuKet').trim(),status:'Diajukan',resibaru:'',tglkirim:null,bukti1:b1,bukti2:b2}]]],ok:'Pengajuan '+no+' tersimpan.',after:function(){kuAsk(no)}});
}
function kuAct(z){
  var a=z.split('|'),k=a[0],o=kuAll().find(function(x){return x.no===a[1]});if(!o||S.busy)return;
  if(k==='cetak')return kuCetak(o.no);
  if(k==='del')return commit('kuForm',{deletes:[{sheet:'KirimUlang',objs:[o]}],ok:'Pengajuan '+o.no+' dihapus.'});
  if(k==='kirim'){var r=window.prompt('Nomor resi pengiriman ulang (boleh dikosongkan):','');if(r===null)return;
    return commit('kuForm',{updates:[{sheet:'KirimUlang',obj:o,field:'status',value:'Dikirim ulang'},{sheet:'KirimUlang',obj:o,field:'resibaru',value:String(r).trim()},{sheet:'KirimUlang',obj:o,field:'tglkirim',value:TODAY}],ok:'Pengajuan '+o.no+': Dikirim ulang.'})}
  var st={setuju:'Disetujui',tolak:'Ditolak'}[k];if(!st)return;
  commit('kuForm',{updates:[{sheet:'KirimUlang',obj:o,field:'status',value:st}],ok:'Pengajuan '+o.no+': '+st+'.'});
}
function kuPdf(no){
  var o=kuAll().find(function(x){return x.no===no});if(!o)throw new Error('Pengajuan '+no+' tidak ditemukan');
  var meta=signMeta(),pdf=makePdf(419.53,595.28),M=26,W=pdf.W,H=pdf.H,CW=W-2*M,INK=[0.08,0.1,0.14],GRAY=[0.42,0.46,0.5],LINE=[0.78,0.82,0.85],WHITE=[1,1,1],FILL=[0.96,0.97,0.98],AC=[0.35,0.2,0.62],y=22,s=kuStok(o.kode);
  var lg=dataUrlJpeg(meta.logo),lw=0,lh=0;if(lg){lh=30;lw=Math.min(80,lg.w/lg.h*lh);if(lw<lg.w/lg.h*lh)lh=lw/(lg.w/lg.h);pdf.setImage(lg.bin,lg.w,lg.h)}
  function box(x,yy,w,h,c){pdf.line(x,yy,x+w,yy,.5,c);pdf.line(x,yy+h,x+w,yy+h,.5,c);pdf.line(x,yy,x,yy+h,.5,c);pdf.line(x+w,yy,x+w,yy+h,.5,c)}
  pdf.addPage();pdf.rect(0,0,W,8,AC);
  var tx=M;if(lg){pdf.image(M,y,lw,lh);tx=M+lw+10}
  pdf.text(tx,y+11,meta.company||'',{size:12,bold:true,color:INK,maxW:CW-(tx-M)});wrapText(String(meta.addr||''),CW-(tx-M),7,false).slice(0,3).forEach(function(l,i){pdf.text(tx,y+22+i*8.5,l,{size:7,color:GRAY})});
  y+=40;pdf.line(M,y,M+CW,y,1.4,AC);pdf.line(M,y+3,M+CW,y+3,.4,AC);y+=22;
  pdf.text(W/2,y,'SURAT PENGAJUAN KIRIM ULANG PRODUK',{size:12.5,bold:true,color:AC,align:'c'});y+=16;
  pdf.text(M,y,'Nomor',{size:8.5,color:GRAY});pdf.text(M+58,y,': '+o.no,{size:9,bold:true,color:INK});pdf.text(M+CW,y,fd(o.tgl),{size:9,color:INK,align:'r'});y+=12;
  pdf.text(M,y,'Diajukan oleh',{size:8.5,color:GRAY});pdf.text(M+58,y,': '+(o.sales||'-')+' (Sales)',{size:9,bold:true,color:INK,maxW:CW-58});y+=12;
  pdf.text(M,y,'Alasan',{size:8.5,color:GRAY});pdf.text(M+58,y,': '+(o.alasan||'-'),{size:9,bold:true,color:INK,maxW:CW-58});y+=16;
  var bh=o.ref||o.resilama?74:62;pdf.rect(M,y,CW,bh,FILL);box(M,y,CW,bh,LINE);
  pdf.text(M+10,y+13,'DATA CUSTOMER DAN TUJUAN KIRIM',{size:7.5,bold:true,color:AC});
  pdf.text(M+10,y+26,'Nama',{size:8,color:GRAY});pdf.text(M+62,y+26,': '+(o.customer||'-'),{size:9,bold:true,color:INK,maxW:CW-80});
  pdf.text(M+10,y+37,'Telepon',{size:8,color:GRAY});pdf.text(M+62,y+37,': '+(o.telp||'-'),{size:8.5,color:INK});
  var al=wrapText(o.alamat||'-',CW-86,8.5,false).slice(0,2);pdf.text(M+10,y+48,'Alamat',{size:8,color:GRAY});al.forEach(function(l,i){pdf.text(M+62,y+48+i*9.5,(i?'  ':': ')+l,{size:8.5,color:INK})});
  if(o.ref||o.resilama)pdf.text(M+10,y+bh-6,'Pesanan asal: '+(o.ref||'-')+'    Resi lama: '+(o.resilama||'-'),{size:8,color:GRAY,maxW:CW-20});
  y+=bh+14;
  var cNo=M,cKd=M+24,cNm=M+92,cJm=M+CW-8;
  pdf.rect(M,y,CW,19,AC);pdf.text(cNo+12,y+13,'No',{size:8.5,bold:true,color:WHITE,align:'c'});pdf.text(cKd+2,y+13,'Kode',{size:8.5,bold:true,color:WHITE});pdf.text(cNm,y+13,'Produk yang dikirim ulang',{size:8.5,bold:true,color:WHITE});pdf.text(cJm,y+13,'Jumlah',{size:8.5,bold:true,color:WHITE,align:'r'});y+=19;
  var nl=wrapText(s.nama||o.kode,cJm-cNm-60,8.5,true).slice(0,2),h=nl.length>1?28:22;
  pdf.text(cNo+12,y+14,'1',{size:8.5,color:INK,align:'c'});pdf.text(cKd+2,y+14,o.kode,{size:7.5,color:GRAY,maxW:64});nl.forEach(function(l,k){pdf.text(cNm,y+(nl.length>1?11:14)+k*10,l,{size:8.5,bold:true,color:INK})});
  pdf.text(cJm,y+14,nf.format(o.qty),{size:10,bold:true,color:INK,align:'r'});box(M,y-19,CW,h+19,LINE);y+=h+14;
  pdf.text(M,y,'Ongkir kirim ulang ditanggung: ',{size:8.5,bold:true,color:INK});pdf.text(M+142,y,o.biaya||'-',{size:8.5,color:INK});y+=13;
  if(o.ket){pdf.text(M,y,'Keterangan: ',{size:8.5,bold:true,color:INK});var kk=wrapText(o.ket,CW-52,8.5,false).slice(0,3);kk.forEach(function(l,i){pdf.text(M+52,y+i*10,l,{size:8.5,color:INK})});y+=kk.length*10+4}
  if(lbCount(o)){pdf.text(M,y,'Lampiran: '+lbCount(o)+' foto bukti tersimpan di sistem (menu Kirim Ulang Produk > Lihat bukti).',{size:8,color:GRAY,maxW:CW});y+=12}
  y+=6;wrapText('Mohon persetujuan untuk mengirim ulang produk di atas kepada customer. Setelah disetujui, Warehouse menyiapkan barang dan mencatat pengeluarannya, lalu nomor resi pengiriman ulang dicatat pada sistem.',CW,8.5,false).forEach(function(l){pdf.text(M,y,l,{size:8.5,color:INK});y+=11});
  var sy=H-136,bw=CW/3,P=[['Diajukan oleh','Sales',o.sales||''],['Diotorisasi oleh','Accounting',sgNama('Staf Accounting')],['Disetujui oleh','Manager Operasional',sgNama('Manager Operasional')]];
  box(M,sy-12,CW,120,LINE);
  P.forEach(function(p,i){var x=M+i*bw;if(i)pdf.line(x,sy-12,x,sy+108,.4,LINE);pdf.text(x+bw/2,sy,p[0],{size:8,bold:true,color:INK,align:'c'});pdf.text(x+bw/2,sy+10,p[1],{size:7,color:GRAY,align:'c'});pdf.line(x+10,sy+70,x+bw-10,sy+70,.6,INK);pdf.text(x+bw/2,sy+81,p[2]||'(                            )',{size:8,bold:!!p[2],color:INK,align:'c',maxW:bw-10});pdf.text(x+bw/2,sy+96,'Tgl: ____/____/______',{size:7,color:GRAY,align:'c'})});
  pdf.line(M,H-20,M+CW,H-20,.4,LINE);pdf.text(M,H-11,'Pengiriman ulang dilakukan setelah diotorisasi Accounting dan disetujui Manager Operasional.',{size:6.5,color:GRAY,maxW:CW-80});pdf.text(M+CW,H-11,'Dicetak '+(meta.printedAt||fd(TODAY)),{size:6.5,color:GRAY,align:'r'});
  return pdf.finish();
}
async function kuCetak(no){var d;try{d=kuPdf(no)}catch(e){toast('Surat gagal disusun: '+shortMsg(e&&e.message),true);return}await nxSave('KirimUlang_'+String(no).replace(/[^A-Za-z0-9_-]/g,'')+'_A5.pdf',d,'Cetak surat kirim ulang '+no)}
function kuAsk(no){
  var el=document.getElementById('kuAsk');if(!el){el=document.createElement('div');el.id='kuAsk';el.className='modal';document.body.appendChild(el)}
  el.hidden=false;
  el.innerHTML='<div class="modal-back" data-ku-ask="tidak"></div><div class="modal-card" role="dialog" aria-modal="true" aria-label="Cetak surat kirim ulang" style="width:min(460px,100%)"><h2>Cetak Surat Pengajuan Kirim Ulang?</h2><p>Pengajuan <b>'+esc(no)+'</b> sudah tersimpan. Surat A5 siap dicetak untuk diotorisasi Accounting dan disetujui Manager Operasional.</p><div class="actions" style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button type="button" class="btn" data-ku-ask="tidak">TIDAK</button><button type="button" class="btn primary" data-ku-ask="ya" data-no="'+esc(no)+'">YA, cetak</button></div></div>';
  var y=el.querySelector('[data-ku-ask="ya"]');if(y)y.focus();
}
function kuAskClose(){var el=document.getElementById('kuAsk');if(el){el.hidden=true;el.innerHTML=''}}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-ku]');if(b){kuAct(b.getAttribute('data-ku'));return}
  var a=e.target.closest&&e.target.closest('[data-ku-ask]');if(!a)return;var ya=a.getAttribute('data-ku-ask')==='ya',no=a.getAttribute('data-no');kuAskClose();if(ya&&no)kuCetak(no);
});
document.addEventListener('keydown',function(e){var el=document.getElementById('kuAsk');if(e.key==='Escape'&&el&&!el.hidden)kuAskClose()});
