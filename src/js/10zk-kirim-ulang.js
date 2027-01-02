/* ===== Claim Customer (dulu Pengajuan Kirim Ulang Produk), alur: Sales mengajukan, Accounting memeriksa, Manager Operasional menyetujui, lalu Fulfillment mengirim ulang: diajukan Sales untuk customer (paket hilang, rusak, atau salah kirim) ===== */
var KU_SHEETS=['KirimUlang'],KU_ALASAN=['Paket hilang di ekspedisi','Rusak saat pengiriman','Salah kirim','Salah isi atau bocor','Customer tidak menerima','Lainnya'],KU_BIAYA=['Perusahaan','Ekspedisi','Customer'],KU_ST=['Diajukan','Diperiksa','Disetujui','Dikirim ulang','Ditolak'];
function kuAll(){return S.data.kirimulang||[]}
function kuStok(k){return(S.data.stok||[]).find(function(x){return x.kode===k})||{kode:k,nama:k}}
function kuChip(st){return chip(st,st==='Dikirim ulang'?'ok':st==='Ditolak'?'crit':(st==='Disetujui'||st==='Diperiksa')?'warn':'')}
function kuNama(){var A=access();return A.nama||(typeof agMe==='function'?agMe():'')||'Admin'}
function kuAcc(){var A=access();return!!A.admin||/accounting/i.test(A.peran||'')}
function kuMgr(){var A=access();return!!A.admin||/manager/i.test(A.peran||'')}
function kuAlur(x){
  var s=x.status,o='<small class="dim">';
  if(s==='Ditolak')return'';
  o+='Periksa Accounting: '+(x.periksa?esc(x.periksa)+(x.tglperiksa?' ('+esc(fd(x.tglperiksa))+')':''):'<b>menunggu</b>');
  o+='<br>Setuju Manager Ops: '+(x.setujuoleh?esc(x.setujuoleh)+(x.tglsetuju?' ('+esc(fd(x.tglsetuju))+')':''):(x.periksa?'<b>menunggu</b>':'-'));
  return o+'</small>';
}
function kuAtasan(){var p=String((typeof access==='function'&&access().peran)||'');return p==='Admin'||/manager|kepala|supervisor|direktur|owner|head|accounting/i.test(p)}
function viewKirimUlang(){
  var L=kuAll().slice().sort(function(a,b){return(b.tgl||0)-(a.tgl||0)}),by=function(s){return L.filter(function(x){return x.status===s}).length};
  var kp=kpi('Menunggu pemeriksaan',String(by('Diajukan')),'<span>Oleh Accounting</span>',by('Diajukan')>0)+kpi('Menunggu persetujuan',String(by('Diperiksa')),'<span>Oleh Manager Operasional</span>',by('Diperiksa')>0)+kpi('Siap dikirim ulang',String(by('Disetujui')),'<span>Antrean Fulfillment</span>')+kpi('Sudah dikirim ulang',String(by('Dikirim ulang')),'<span>Selesai</span>')+kpi('Ditolak',String(by('Ditolak')),'<span>Tidak dikirim ulang</span>');
  var brg=(S.data.stok||[]).map(function(s){return'<option value="'+esc(s.kode)+'">'+esc(s.kode+' - '+s.nama)+'</option>'}).join(''),me=(typeof access==='function'&&access().nama)||'';
  var form=formCard('kuForm','Ajukan claim customer',
    inp('kuTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+inp('kuSales','Nama sales atau penjual','autocomplete="off" required value="'+esc(me)+'"')+
    inp('kuCust','Nama customer','autocomplete="off" required')+inp('kuTelp','No. telepon customer','inputmode="tel" autocomplete="off"')+
    inp('kuAlamat','Alamat tujuan kirim ulang','autocomplete="off" required placeholder="Alamat lengkap dan kode pos"','wide')+
    inp('kuRef','No. pesanan asal','autocomplete="off" placeholder="Contoh: INV-2026-0100"')+inp('kuResi','No. resi lama','autocomplete="off"')+
    sel('kuKode','Produk yang dikirim ulang',brg,'wide')+inp('kuQty','Jumlah','inputmode="numeric" required')+
    sel('kuAlasan','Alasan kirim ulang',KU_ALASAN.map(function(m){return'<option>'+m+'</option>'}).join(''))+sel('kuBiaya','Ongkir kirim ulang ditanggung',KU_BIAYA.map(function(m){return'<option>'+m+'</option>'}).join(''))+inp('kuOngkir','Perkiraan biaya ongkir (Rp)','inputmode="numeric" autocomplete="off" placeholder="Boleh dikosongkan"')+
    inp('kuKet','Keterangan','autocomplete="off" placeholder="Contoh: paket tertahan di gudang ekspedisi sejak 10 hari"','wide')+lbInputs('ku'),
    'Simpan pengajuan','Lampirkan foto bukti (paket rusak atau bocor, tangkapan layar status ekspedisi, resi) bila ada. Foto otomatis diperkecil. Alur persetujuan: diperiksa Accounting, lalu disetujui Manager Operasional. Setelah keduanya, claim muncul di Fulfillment (Kirim Ulang Claim) untuk dikirim; saat dicatat dikirim, sistem otomatis mengeluarkan stok dan menjurnal HPP serta ongkir bila ditanggung perusahaan.','s4');
  var cols=[{k:'n',l:'No',v:function(x){return x.no},f:function(x){return'<b>'+esc(x.no)+'</b>'}},{k:'t',l:'Tanggal',v:function(x){return+x.tgl},f:function(x){return esc(fd(x.tgl))}},
    {k:'c',l:'Customer',v:function(x){return x.customer},f:function(x){return esc(x.customer)+'<br><small class="dim">Sales: '+esc(x.sales||'-')+'</small>'}},
    {k:'b',l:'Produk',v:function(x){return kuStok(x.kode).nama},f:function(x){return esc(kuStok(x.kode).nama)+'<br><small class="dim">'+esc(x.kode)+'</small>'}},{k:'q',l:'Jumlah',al:'r',n:1,v:function(x){return x.qty},f:function(x){return nf.format(x.qty)}},{k:'m',l:'Alasan',v:function(x){return x.alasan},f:function(x){return esc(x.alasan)}},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return kuChip(x.status)+(x.status!=='Diajukan'||x.periksa?'<br>'+kuAlur(x):'')+(x.resibaru?'<br><small class="dim">Resi: '+esc(x.resibaru)+'</small>':'')+(x.jr?'<br><small class="dim">Jurnal '+esc(x.jr)+'</small>':'')}},
    {k:'bk',l:'Bukti',ns:1,v:function(x){return lbCount(x)},f:function(x){return lbCell('KirimUlang',x)}},{k:'a',l:'Aksi',v:function(x){return''},f:function(x){var b=function(a,t,c){return'<button type="button" class="btn sm'+(c?' '+c:'')+'" data-ku="'+a+'|'+esc(x.no)+'">'+t+'</button>'},r=b('cetak','Cetak surat');
      if(x.status==='Diajukan'){r+=b('wa','Kabari WA Accounting');if(kuAcc())r+=b('periksa','Periksa',' primary')+b('tolak','Tolak')}
      else if(x.status==='Diperiksa'){r+=b('wa','Kabari WA Manager');if(kuMgr())r+=b('setuju','Setujui','primary')+b('tolak','Tolak')}
      else if(x.status==='Disetujui')r+='<br><small class="dim">Menunggu Fulfillment</small>';
      if(x.status==='Diajukan'||x.status==='Ditolak'||access().admin)r+=b('del','Hapus');return r}}];
  return'<div class="grid">'+nxBanner(KU_SHEETS,'Claim Customer')+nxColBanner('KirimUlang','Kolom Bukti, Ongkir, Gudang, No Mutasi, No Jurnal, dan pemeriksa atau penyetuju dipakai untuk foto lampiran, jurnal otomatis, dan persetujuan berjenjang.')+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+form+'<section class="card s8"><h2>Daftar claim customer</h2>'+table('kulist',cols,L,{empty:'Belum ada claim customer.'})+'</section></div>';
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
  commit('kuForm',{appends:[['KirimUlang',[{no:no,tgl:tg,sales:v('kuSales').trim(),customer:v('kuCust').trim(),telp:v('kuTelp').trim(),alamat:v('kuAlamat').trim(),ref:v('kuRef').trim(),resilama:v('kuResi').trim(),kode:v('kuKode'),qty:q,alasan:v('kuAlasan'),biaya:v('kuBiaya'),ket:v('kuKet').trim(),status:'Diajukan',resibaru:'',tglkirim:null,bukti1:b1,bukti2:b2,ongkir:Math.max(0,Math.round(num(v('kuOngkir')))),gudang:'',nomut:'',jr:''}]]],ok:'Pengajuan '+no+' tersimpan.',after:function(){kuAsk(no)}});
}
function kuAct(z){
  var a=z.split('|'),k=a[0],o=kuAll().find(function(x){return x.no===a[1]});if(!o||S.busy)return;
  if(k==='cetak')return kuCetak(o.no);
  if(k==='wa')return waOpen(o.status==='Diajukan'?'Accounting':'Manager Operasional',kuWaText(o.no));
  if(k==='del'&&o.jr)return setMsg('kuForm','Pengajuan '+o.no+' sudah dijurnal ('+o.jr+') dan stok sudah keluar. Batalkan lewat Jurnal Pembalik, jangan dihapus.',true),renderView();
  if(k==='del')return commit('kuForm',{deletes:[{sheet:'KirimUlang',objs:[o]}],ok:'Pengajuan '+o.no+' dihapus.'});
  if(k==='kirim')return kuKirimAsk(o);
  if(nxColMissing('KirimUlang')&&(k==='periksa'||k==='setuju'))return toast('Kolom persetujuan belum ada di sheet KirimUlang. Tekan tombol kuning "Tambah kolom otomatis" di bagian atas halaman Claim Customer dulu.',true),setMsg('kuForm','Kolom persetujuan belum ada di sheet KirimUlang. Tekan "Tambah kolom otomatis" di bagian atas halaman.',true),renderView();
  var U=function(fld,val){return{sheet:'KirimUlang',obj:o,field:fld,value:val}},nm=kuNama();
  if(k==='periksa'){if(o.status!=='Diajukan'||!kuAcc())return;return commit('kuForm',{updates:[U('status','Diperiksa'),U('periksa',nm),U('tglperiksa',TODAY)],ok:'Claim '+o.no+' sudah diperiksa Accounting. Menunggu persetujuan Manager Operasional.'})}
  if(k==='setuju'){if(o.status!=='Diperiksa'||!kuMgr())return;return commit('kuForm',{updates:[U('status','Disetujui'),U('setujuoleh',nm),U('tglsetuju',TODAY)],ok:'Claim '+o.no+' disetujui. Sekarang muncul di Fulfillment > Kirim Ulang Claim.'})}
  if(k==='tolak'){if(!((o.status==='Diajukan'&&kuAcc())||(o.status==='Diperiksa'&&kuMgr())))return;return commit('kuForm',{updates:[U('status','Ditolak')],ok:'Claim '+o.no+' ditolak.'})}
}
function kuPdf(no){
  var o=kuAll().find(function(x){return x.no===no});if(!o)throw new Error('Pengajuan '+no+' tidak ditemukan');
  var meta=signMeta(),pdf=makePdf(419.53,595.28),M=28,W=pdf.W,H=pdf.H,CW=W-2*M,INK=[0.08,0.1,0.14],GRAY=[0.42,0.46,0.5],LINE=[0.8,0.83,0.87],WHITE=[1,1,1],FILL=[0.965,0.97,0.98],AC=[0.043,0.30,0.69],s=kuStok(o.kode),y;
  var lg=dataUrlJpeg(meta.logo),lw=0,lh=0;if(lg){lh=32;lw=Math.min(84,lg.w/lg.h*lh);if(lw<lg.w/lg.h*lh)lh=lw/(lg.w/lg.h);pdf.setImage(lg.bin,lg.w,lg.h)}
  var ph=[o.bukti1,o.bukti2].map(dataUrlJpeg).map(function(p){return p?{p:p,n:pdf.addImage(p.bin,p.w,p.h)}:null}).filter(Boolean),pages=1;
  function box(x,yy,w,h,c){pdf.line(x,yy,x+w,yy,.6,c);pdf.line(x,yy+h,x+w,yy+h,.6,c);pdf.line(x,yy,x,yy+h,.6,c);pdf.line(x+w,yy,x+w,yy+h,.6,c)}
  function kv(x,yy,lab,val,lwid,bold,maxW){pdf.text(x,yy,lab,{size:8,color:GRAY});pdf.text(x+lwid,yy,':',{size:8.5,color:GRAY});pdf.text(x+lwid+7,yy,val,{size:9,bold:!!bold,color:INK,maxW:maxW})}
  function kop(){
    pdf.rect(0,0,W,8,AC);var yy=24,tx=M;
    if(lg){pdf.image(M,yy+2,lw,lh);tx=M+lw+10}
    pdf.text(tx,yy+12,meta.company||'',{size:12.5,bold:true,color:INK,maxW:CW-(tx-M)});
    wrapText(String(meta.addr||''),CW-(tx-M),7,false).slice(0,3).forEach(function(l,i){pdf.text(tx,yy+23+i*8.5,l,{size:7,color:GRAY})});
    yy+=46;pdf.line(M,yy,M+CW,yy,1.6,AC);pdf.line(M,yy+3,M+CW,yy+3,.4,AC);return yy+3;
  }
  function footer(pg){pdf.line(M,H-22,M+CW,H-22,.4,LINE);pdf.text(M,H-12,'Berlaku setelah diotorisasi Accounting dan disetujui Manager Operasional.',{size:6.5,color:GRAY,maxW:CW-130});pdf.text(M+CW,H-12,'Dicetak '+(meta.printedAt||fd(TODAY))+'',{size:6.5,color:GRAY,align:'r'})}
  pdf.addPage();y=kop()+20;
  pdf.text(W/2,y,'SURAT PENGAJUAN KIRIM ULANG PRODUK',{size:13,bold:true,color:AC,align:'c'});y+=8;
  pdf.line(W/2-60,y,W/2+60,y,.8,AC);y+=15;
  var half=CW/2,rx=M+half+10;
  pdf.rect(M,y-10,CW,48,FILL);
  kv(M+8,y+3,'Nomor',o.no,62,true,half-80);kv(M+8,y+17,'Diajukan oleh',(o.sales||'-')+' (Sales)',62,true,half-80);kv(M+8,y+31,'Alasan',o.alasan||'-',62,false,half-80);
  kv(rx,y+3,'Tanggal',fd(o.tgl),70,true,half-90);kv(rx,y+17,'Status',o.status||'Diajukan',70,false,half-90);kv(rx,y+31,'Ongkir ulang',o.biaya||'-',70,false,half-90);
  box(M,y-10,CW,48,LINE);y+=54;
  var al=wrapText(o.alamat||'-',CW-90,8.5,false).slice(0,3),bh=58+al.length*10;
  pdf.text(M,y,'DATA CUSTOMER DAN TUJUAN KIRIM',{size:7.5,bold:true,color:AC});y+=6;pdf.line(M,y,M+CW,y,.6,AC);y+=14;
  kv(M+4,y,'Nama customer',o.customer||'-',70,true,CW-90);y+=14;
  kv(M+4,y,'No. telepon',o.telp||'-',70,false,CW-90);y+=14;
  pdf.text(M+4,y,'Alamat tujuan',{size:8,color:GRAY});pdf.text(M+74,y,':',{size:8.5,color:GRAY});al.forEach(function(l,i){pdf.text(M+81,y+i*10,l,{size:8.5,color:INK})});y+=al.length*10+8;
  y+=2;
  var cNo=M,cKd=M+30,cNm=M+98,cJm=M+CW-10;
  pdf.rect(M,y,CW,18,AC);pdf.text(cNo+15,y+12.5,'No',{size:8.5,bold:true,color:WHITE,align:'c'});pdf.text(cKd,y+12.5,'Kode',{size:8.5,bold:true,color:WHITE});pdf.text(cNm,y+12.5,'Produk yang dikirim ulang',{size:8.5,bold:true,color:WHITE});pdf.text(cJm,y+12.5,'Jumlah',{size:8.5,bold:true,color:WHITE,align:'r'});
  var nl=wrapText(s.nama||o.kode,cJm-cNm-70,9,true).slice(0,2),rh=nl.length>1?30:22,ry=y+18;
  pdf.text(cNo+15,ry+(rh+4)/2,'1',{size:9,color:INK,align:'c'});pdf.text(cKd,ry+(rh+4)/2,o.kode,{size:8,color:GRAY,maxW:64});
  nl.forEach(function(l,k){pdf.text(cNm,ry+(nl.length>1?12:16)+k*11,l,{size:9,bold:true,color:INK})});
  pdf.text(cJm,ry+(rh+4)/2,nf.format(o.qty)+' pcs',{size:10,bold:true,color:INK,align:'r'});
  box(M,y,CW,18+rh,LINE);y+=18+rh+10;
  var rows=[['No. pesanan asal',o.ref||'-'],['No. resi lama',o.resilama||'-']],kk=o.ket?wrapText(o.ket,CW-104,8.5,false).slice(0,2):[];
  var dh=rows.length*15+(o.ket?10+kk.length*10:0)+6;
  box(M,y,CW,dh,LINE);var yy=y+13;
  rows.forEach(function(r,i){pdf.text(M+8,yy,r[0],{size:8,color:GRAY});pdf.text(M+92,yy,':',{size:8.5,color:GRAY});pdf.text(M+99,yy,r[1],{size:8.5,color:INK,maxW:CW-110});yy+=15;pdf.line(M,yy-9,M+CW,yy-9,.3,LINE)});
  if(o.ket){pdf.text(M+8,yy,'Keterangan',{size:8,color:GRAY});pdf.text(M+92,yy,':',{size:8.5,color:GRAY});kk.forEach(function(l,i){pdf.text(M+99,yy+i*10,l,{size:8.5,color:INK})});yy+=kk.length*10+10;}
  y+=dh+17;
  wrapText('Mohon persetujuan untuk mengirim ulang produk di atas kepada customer. Setelah disetujui, Warehouse menyiapkan barang dan mencatat pengeluarannya, lalu nomor resi baru dicatat pada sistem.',CW,7.5,false).forEach(function(l){pdf.text(M,y,l,{size:7.5,color:INK});y+=9.5});
  var sy=H-112,bw=CW/3,P=[['Diajukan oleh','Sales',o.sales||''],['Diperiksa oleh','Accounting',o.periksa||sgNama('Staf Accounting')],['Disetujui oleh','Manager Operasional',o.setujuoleh||sgNama('Manager Operasional')]];
  box(M,sy-14,CW,92,LINE);
  P.forEach(function(p,i){var x=M+i*bw;if(i)pdf.line(x,sy-14,x,sy+78,.4,LINE);pdf.text(x+bw/2,sy,p[0],{size:8,bold:true,color:INK,align:'c'});pdf.text(x+bw/2,sy+10,p[1],{size:7,color:GRAY,align:'c'});pdf.line(x+12,sy+44,x+bw-12,sy+44,.6,INK);pdf.text(x+bw/2,sy+54,p[2]||'(                            )',{size:8,bold:!!p[2],color:INK,align:'c',maxW:bw-10});pdf.text(x+bw/2,sy+69,'Tanggal: ____/____/______',{size:7,color:GRAY,align:'c'})});
  if(ph.length){
    var top=y+4,bot=sy-14-8,hh=bot-top;
    if(hh>40){
      pdf.text(M,top+6,'LAMPIRAN FOTO BUKTI',{size:7.5,bold:true,color:AC});pdf.line(M,top+10,M+CW,top+10,.6,AC);
      var gy=top+16,gh=bot-gy,n=ph.length,gw=(CW-(n>1?8:0))/n;
      ph.forEach(function(q,i){
        var sc=Math.min((gw-8)/q.p.w,(gh-8)/q.p.h),w=q.p.w*sc,h=q.p.h*sc,cx=M+i*(gw+8)+gw/2,x=cx-w/2,yy2=gy+(gh-h)/2;
        pdf.rect(cx-gw/2,gy,gw,gh,FILL);box(cx-gw/2,gy,gw,gh,LINE);pdf.image(x,yy2,w,h,q.n);
        pdf.text(cx-gw/2+4,gy+gh-3,'Bukti '+(i+1),{size:6.5,color:GRAY});
      });
    }
  }
  footer(1);
  return pdf.finish();
}
async function kuCetak(no){var d;try{d=kuPdf(no)}catch(e){toast('Surat gagal disusun: '+shortMsg(e&&e.message),true);return}await nxSave('KirimUlang_'+String(no).replace(/[^A-Za-z0-9_-]/g,'')+'_A5.pdf',d,'Cetak surat kirim ulang '+no)}
function kuAsk(no){
  var el=document.getElementById('kuAsk');if(!el){el=document.createElement('div');el.id='kuAsk';el.className='modal';document.body.appendChild(el)}
  el.hidden=false;
  el.innerHTML='<div class="modal-back" data-ku-ask="tidak"></div><div class="modal-card" role="dialog" aria-modal="true" aria-label="Cetak surat kirim ulang" style="width:min(460px,100%)"><h2>Cetak Surat Pengajuan Kirim Ulang?</h2><p>Pengajuan <b>'+esc(no)+'</b> sudah tersimpan. Surat A5 siap dicetak untuk diotorisasi Accounting dan disetujui Manager Operasional.</p>'+waNotifHtml(kuWaText(no))+'<div class="actions" style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button type="button" class="btn" data-ku-ask="tidak">TIDAK</button><button type="button" class="btn primary" data-ku-ask="ya" data-no="'+esc(no)+'">YA, cetak</button></div></div>';
  var y=el.querySelector('[data-ku-ask="ya"]');if(y)y.focus();
}
function kuAskClose(){var el=document.getElementById('kuAsk');if(el){el.hidden=true;el.innerHTML=''}}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-ku]');if(b){kuAct(b.getAttribute('data-ku'));return}
  var a=e.target.closest&&e.target.closest('[data-ku-ask]');if(!a)return;var ya=a.getAttribute('data-ku-ask')==='ya',no=a.getAttribute('data-no');kuAskClose();if(ya&&no)kuCetak(no);
});
document.addEventListener('keydown',function(e){var el=document.getElementById('kuAsk');if(e.key==='Escape'&&el&&!el.hidden)kuAskClose()});

/* ---------- Kirim ulang: stok keluar dan jurnal HPP serta ongkir otomatis ---------- */
function kuKirimAsk(o){
  var el=document.getElementById('kuKirim');if(!el){el=document.createElement('div');el.id='kuKirim';el.className='modal';document.body.appendChild(el)}
  var st=kuStok(o.kode),hpp=Math.round((st.hpp||0)*o.qty),prs=o.biaya==='Perusahaan';
  var acc=cashAccts(S.data.akun).map(function(a){return'<option value="'+esc(a.kode)+'">'+esc(a.kode+' - '+a.nama)+'</option>'}).join('');
  el.hidden=false;
  el.innerHTML='<div class="modal-back" data-ku-k="batal"></div><div class="modal-card" role="dialog" aria-modal="true" aria-label="Catat pengiriman ulang" style="width:min(520px,100%)"><h2>Catat pengiriman ulang '+esc(o.no)+'</h2><div class="form-grid" id="kuKForm" data-no="'+esc(o.no)+'">'+
    inp('kkTgl','Tanggal kirim','type="date" required value="'+iso(TODAY)+'"')+gudInput('kkGud','Gudang asal barang',o.gudang||GUDANG0)+inp('kkResi','No. resi pengiriman ulang','autocomplete="off"','wide')+
    inp('kkOngkir','Biaya ongkir (Rp)','inputmode="numeric" autocomplete="off" value="'+(o.ongkir||'')+'"')+(prs?sel('kkAkun','Ongkir dibayar dari akun',acc):'')+'</div>'+
    '<p class="hint" style="margin-top:10px">Otomatis tercatat: stok <b>'+esc(st.nama||o.kode)+'</b> keluar '+nf.format(o.qty)+' (mutasi Pengeluaran), dan jurnal HPP <b>'+rp(hpp)+'</b> (Beban Kerugian Kirim Ulang terhadap Persediaan)'+(prs?', ditambah ongkir (Beban Ongkir Kirim Ulang terhadap akun kas atau bank yang dipilih).':'. Ongkir ditanggung '+esc(o.biaya||'-')+', jadi tidak dijurnal sebagai beban perusahaan.')+'</p>'+
    '<p class="msg err" id="kuKMsg" style="margin-top:8px"></p><div class="actions" style="display:flex;gap:10px;justify-content:flex-end;margin-top:10px"><button type="button" class="btn" data-ku-k="batal">Batal</button><button type="button" class="btn primary" data-ku-k="ok">Simpan dan jurnalkan</button></div></div>';
  var g=document.getElementById('kkResi');if(g)g.focus();
}
function kuKClose(){var el=document.getElementById('kuKirim');if(el){el.hidden=true;el.innerHTML=''}}
function kuKSimpan(){
  var f=document.getElementById('kuKForm'),msg=document.getElementById('kuKMsg');if(!f||S.busy)return;
  var o=kuAll().find(function(x){return x.no===f.getAttribute('data-no')});if(!o)return;
  function err(t){if(msg)msg.textContent=t}
  if(nxColMissing('KirimUlang'))return err('Kolom jurnal belum ada di sheet KirimUlang. Tutup jendela ini lalu tekan "Tambah kolom otomatis" di bagian atas halaman.');
  var tgl=pdate(v('kkTgl')),g=v('kkGud').trim(),s=S.data.stok.find(function(x){return x.kode===o.kode});
  if(!tgl||!g)return err('Isi tanggal kirim dan gudang asal barang.');
  if(!s)return err('Barang '+o.kode+' tidak ditemukan di data stok.');
  var have=stokDi(o.kode,g);if(o.qty>have)return err('Stok '+s.nama+' di '+g+' hanya '+nf.format(have)+'. Pilih gudang lain atau catat penerimaan dulu.');
  var ong=Math.max(0,Math.round(num(v('kkOngkir')))),prs=o.biaya==='Perusahaan',ak=prs?v('kkAkun'):'',hpp=Math.round(o.qty*(s.hpp||0));
  if(prs&&ong>0&&!ak)return err('Pilih akun kas atau bank untuk membayar ongkir.');
  var no=docNo('GI'),ket='Kirim ulang '+o.no+' - '+o.customer,lines=[['6710',hpp,0],['1400',0,hpp]];
  var apps=akunBaruRows(['6710','6410','1400']);
  apps.push(['Mutasi',[mutObj(no,'Pengeluaran',o.kode,g,-o.qty,'Kirim ulang customer '+o.no+' ('+o.customer+')',tgl)]]);
  if(prs&&ong>0){lines.push(['6410',ong,0]);lines.push([ak,0,ong]);apps.push(['Kas',[{tgl:tgl,ket:'Ongkir '+ket,jenis:'Keluar',akun:accName(ak),jumlah:ong}]])}
  var jl=jLines(tgl,ket,lines),jr=jl[0]?jl[0].no:'';if(jl.length)apps.push(['Jurnal',jl]);
  var U=function(fld,val){return{sheet:'KirimUlang',obj:o,field:fld,value:val}};
  var resi=v('kkResi').trim();kuKClose();
  commit('kuForm',{appends:apps,updates:[{sheet:'Stok',obj:s,field:'stok',value:s.stok-o.qty},U('status','Dikirim ulang'),U('resibaru',resi),U('tglkirim',tgl),U('ongkir',ong),U('gudang',g),U('nomut',no),U('jr',jr)],ok:'Pengajuan '+o.no+' dikirim ulang. Stok keluar '+nf.format(o.qty)+' dan jurnal '+jr+' tercatat (HPP '+rp(hpp)+(prs&&ong>0?', ongkir '+rp(ong):'')+').'});
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ku-k]');if(!b)return;if(b.getAttribute('data-ku-k')==='ok')kuKSimpan();else kuKClose()});

/* ---------- Fulfillment: Kirim Ulang Claim (antrean claim yang sudah disetujui) ---------- */
function viewClaimKirim(){
  var A=kuAll(),q=A.filter(function(x){return x.status==='Disetujui'}).sort(function(a,b){return(a.tglsetuju||a.tgl||0)-(b.tglsetuju||b.tgl||0)}),dn=A.filter(function(x){return x.status==='Dikirim ulang'}).sort(function(a,b){return(b.tglkirim||0)-(a.tglkirim||0)});
  var kp='<div class="kpis">'+kpi('Siap dikirim ulang',String(q.length),'<span>Sudah diperiksa dan disetujui</span>',q.length>0)+kpi('Sudah dikirim ulang',String(dn.length),'<span>Selesai</span>')+kpi('Masih diproses persetujuan',String(A.filter(function(x){return x.status==='Diajukan'||x.status==='Diperiksa'}).length),'<span>Belum masuk antrean</span>')+'</div>';
  function cols(done){return[{k:'n',l:'No',v:function(x){return x.no},f:function(x){return'<b>'+esc(x.no)+'</b>'}},{k:'c',l:'Customer',v:function(x){return x.customer},f:function(x){return esc(x.customer)+'<br><small class="dim">'+esc(x.telp||'')+'</small>'}},{k:'al',l:'Alamat tujuan',ns:1,v:function(x){return x.alamat},f:function(x){return esc(x.alamat||'')}},{k:'b',l:'Produk',v:function(x){return kuStok(x.kode).nama},f:function(x){return esc(kuStok(x.kode).nama)+' x '+nf.format(x.qty)}},{k:'m',l:'Alasan',v:function(x){return x.alasan},f:function(x){return esc(x.alasan)+'<br><small class="dim">Ongkir: '+esc(x.biaya||'-')+'</small>'}},
      {k:'p',l:'Persetujuan',ns:1,v:function(x){return''},f:function(x){return kuAlur(x)}},
      done?{k:'r',l:'Pengiriman',v:function(x){return x.resibaru},f:function(x){return esc(x.resibaru||'-')+'<br><small class="dim">'+esc(x.tglkirim?fd(x.tglkirim):'')+(x.jr?' · '+esc(x.jr):'')+'</small>'}}:{k:'a',l:'Aksi',v:function(x){return''},f:function(x){return'<button type="button" class="btn sm" data-ku="cetak|'+esc(x.no)+'">Cetak surat</button><button type="button" class="btn sm primary" data-ku="kirim|'+esc(x.no)+'">Catat pengiriman</button>'}}]}
  return'<div class="grid">'+nxBanner(KU_SHEETS,'Claim Customer')+nxColBanner('KirimUlang','Kolom persetujuan dan jurnal dipakai untuk antrean Fulfillment.')+'<div class="s12">'+kp+'</div><section class="card s12"><h2>Antrean kirim ulang claim</h2><p class="hint">Hanya claim yang sudah diperiksa Accounting dan disetujui Manager Operasional yang muncul di sini. Tekan Catat pengiriman untuk mengeluarkan stok dan menjurnal HPP serta ongkir otomatis.</p>'+table('kuqueue',cols(false),q,{empty:'Tidak ada claim yang menunggu pengiriman ulang.'})+'</section><section class="card s12"><h2>Riwayat dikirim ulang</h2>'+table('kudone',cols(true),dn,{empty:'Belum ada claim yang dikirim ulang.'})+'</section></div>';
}
VIEWS.claimkirim=viewClaimKirim;TF.claimkirim='';
