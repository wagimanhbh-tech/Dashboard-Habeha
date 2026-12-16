/* ---------- Pajak lanjutan: perencanaan pajak (tax planning), pemeriksaan kepatuhan, rekap SPT Masa dan estimasi sanksi ---------- */
var TP_KEL={1:{n:'Kelompok 1 (4 tahun)',gl:25,sm:50},2:{n:'Kelompok 2 (8 tahun)',gl:12.5,sm:25},3:{n:'Kelompok 3 (16 tahun)',gl:6.25,sm:12.5},4:{n:'Kelompok 4 (20 tahun)',gl:5,sm:10}};
function tpYear(){return TODAY.getFullYear()}
function tpState(yr){
  var d={g:0,extra:0,aset:0,kel:2,met:'sm',bln:Math.min(12,TODAY.getMonth()+2),proj:'run'};
  try{var o=JSON.parse(getSet('taxplan'+yr,'')||'{}');Object.keys(o).forEach(function(k){d[k]=o[k]})}catch(e){}
  return d;
}
/* tarif PPh Badan untuk satu skema; ok = memenuhi syarat angka */
function tpPph(neto,rugi,pend,P,mode){
  var komp=neto>0?Math.min(Math.max(0,rugi||0),neto):0,pkp=Math.floor(Math.max(0,neto-komp)/1000)*1000,tf=P.pphBadan/100,pph,ok=true;
  if(mode==='final'){pph=Math.round(pend*P.umkm/100);ok=pend<=TAX_BATAS_UMKM;pkp=0}
  else if(mode==='umum'||pend>TAX_BATAS_31E){pph=Math.round(pkp*tf);if(mode==='31e')ok=false}
  else if(pend<=TAX_BATAS_UMKM)pph=Math.round(pkp*tf*0.5);
  else{var fp=Math.floor(pkp*TAX_BATAS_UMKM/pend);pph=Math.round(fp*tf*0.5+(pkp-fp)*tf)}
  return{pph:pph,pkp:pkp,komp:komp,ok:ok};
}
var TP_MODES=[['umum','Tarif umum (tanpa fasilitas)'],['31e','Fasilitas Pasal 31E (pengurangan tarif 50%)'],['final','PPh final UMKM (PP 55/2022)']];
function tpBest(neto,rugi,pend,P){
  var best=null;TP_MODES.forEach(function(m){var r=tpPph(neto,rugi,pend,P,m[0]);r.mode=m[0];r.label=m[1];if(!r.ok)return;if(!best||r.pph<best.pph)best=r});return best;
}
function tpCtx(D){
  var yr=tpYear(),st=sptState(yr),c=sptCalc(D||S.data,S.tax,yr,st),pl=tpState(yr),P=S.tax;
  var doy=Math.max(31,Math.round((TODAY-new Date(yr,0,1))/864e5)+1),f=pl.proj==='ytd'?1:Math.max(1,365/doy),g=1+(+pl.g||0)/100;
  var pend=c.pend*f*g,neto0=c.neto*f*g,extra=+pl.extra||0,aset=+pl.aset||0,kt=TP_KEL[pl.kel]||TP_KEL[2],rate=(pl.met==='gl'?kt.gl:kt.sm)/100,mons=Math.max(0,13-(+pl.bln||1));
  var dep=Math.round(aset*rate*mons/12),neto1=neto0-extra-dep,rugi=+st.rugi||0;
  var base=TP_MODES.map(function(m){var r=tpPph(neto0,rugi,pend,P,m[0]);r.mode=m[0];r.label=m[1];return r}),wi=TP_MODES.map(function(m){var r=tpPph(neto1,rugi,pend,P,m[0]);r.mode=m[0];r.label=m[1];return r});
  var b0=tpBest(neto0,rugi,pend,P),b1=tpBest(neto1,rugi,pend,P),cur=tpPph(neto0,rugi,pend,P,st.tarif==='final'?'final':st.tarif==='umum'||st.tarif==='publik'?'umum':'auto'),
    marg=(tpBest(neto0-1000000,rugi,pend,P).pph-b0.pph)/1000000;
  var k25p=Math.round(c.k25*f),kred=(+st.k22||0)+(+st.k23||0)+(+st.k24||0)+k25p;
  return{yr:yr,st:st,c:c,pl:pl,f:f,g:g,pend:pend,neto0:neto0,neto1:neto1,extra:extra,aset:aset,dep:dep,base:base,wi:wi,b0:b0,b1:b1,cur:cur,marg:marg,k25p:k25p,kred:kred,doy:doy,rugi:rugi};
}
function tpTips(X){
  var P=S.tax,L=[],c=X.c,b=X.b1;
  var save=X.cur.pph-X.b0.pph;
  L.push(['Pilih skema tarif yang paling hemat',save>0?'Skema termurah untuk proyeksi tahun ini adalah '+X.b0.label+' dengan PPh sekitar '+rp(X.b0.pph)+', lebih hemat '+rp(save)+' dari skema pada isian SPT saat ini. Ubah skema di menu SPT Tahunan Badan bila memenuhi syarat.':'Skema pada isian SPT saat ini sudah yang termurah untuk proyeksi: '+X.b0.label+' (sekitar '+rp(X.b0.pph)+').',save>0?'warn':'ok']);
  if(X.pend>TAX_BATAS_UMKM*0.8&&X.pend<=TAX_BATAS_UMKM)L.push(['Peredaran mendekati batas Rp4,8 miliar','Proyeksi peredaran '+rp(X.pend)+' sudah di atas 80% batas. Di atas batas, fasilitas Pasal 31E hanya berlaku atas bagian PKP yang sebanding dengan Rp4,8 miliar, dan PPh final UMKM tidak bisa dipakai lagi.','warn']);
  else if(X.pend>TAX_BATAS_UMKM&&X.pend<=TAX_BATAS_31E)L.push(['Peredaran di atas Rp4,8 miliar','Fasilitas Pasal 31E berlaku proporsional: hanya sekitar '+pctS(TAX_BATAS_UMKM/X.pend*100)+' dari PKP yang mendapat pengurangan tarif 50%.','']);
  else if(X.pend>TAX_BATAS_31E)L.push(['Peredaran di atas Rp50 miliar','Fasilitas Pasal 31E tidak berlaku. Tarif umum '+P.pphBadan+'% dikenakan atas seluruh PKP.','']);
  if(X.pend<=TAX_BATAS_UMKM)L.push(['PPh final UMKM '+P.umkm+'%','Memenuhi batas peredaran. Skema ini hanya menguntungkan bila margin tipis atau rugi, sebab dikenakan atas peredaran bruto. Ada batas waktu pemakaian: 3 tahun pajak untuk PT, 4 tahun untuk CV, firma, dan koperasi, 7 tahun untuk orang pribadi, terhitung sejak terdaftar.','']);
  var ang=X.k25p,tu=X.b0.pph;
  if(c.mode!=='final'){
    if(X.kred>tu*1.1&&X.kred-tu>1000000)L.push(['Angsuran PPh 25 berlebih','Proyeksi kredit pajak '+rp(X.kred)+' melebihi proyeksi PPh terutang '+rp(tu)+'. Pertimbangkan mengajukan pengurangan angsuran PPh Pasal 25 ke KPP agar kas tidak tertahan sebagai lebih bayar.','warn']);
    else if(tu>X.kred)L.push(['Siapkan kas untuk PPh Pasal 29','Perkiraan kurang bayar akhir tahun '+rp(tu-X.kred)+'. Siapkan dana sebelum batas penyampaian SPT Tahunan.','']);
  }
  if(X.neto0<0)L.push(['Proyeksi rugi fiskal','Rugi fiskal '+rp(-X.neto0)+' dapat dikompensasikan sampai 5 tahun berikutnya. Simpan dokumen pendukung dan laporkan di SPT Tahunan.','']);
  if(X.rugi>0)L.push(['Kompensasi rugi tahun lalu','Anda mengisi kompensasi rugi '+rp(X.rugi)+'. Pastikan masih dalam 5 tahun dan sudah dilaporkan di SPT tahun asal rugi.','']);
  if(c.pos>0&&c.kom>0&&c.pos/c.kom>0.15)L.push(['Koreksi fiskal positif besar','Koreksi positif '+rp(c.pos)+' ('+pctS(c.pos/c.kom*100)+' dari laba komersial). Periksa biaya yang sebenarnya dapat dikurangkan: lengkapi bukti, daftar nominatif untuk jamuan dan sumbangan, dan pastikan PPh atas natura terpenuhi.','warn']);
  L.push(['Nilai biaya tambahan','Setiap Rp1 juta biaya usaha tambahan yang sah dan nyata menurunkan PPh sekitar '+rp(Math.max(0,Math.round(X.marg*1000000)))+' (tarif marginal '+pctS(Math.max(0,X.marg)*100)+'). Biaya harus berkaitan dengan kegiatan usaha, punya bukti, dan dibebankan pada tahun terjadinya. Jangan membuat biaya semata untuk mengurangi pajak.','']);
  if(X.aset>0)L.push(['Pembelian aset','Aset '+rp(X.aset)+' ('+(TP_KEL[X.pl.kel]||TP_KEL[2]).n+', '+(X.pl.met==='gl'?'garis lurus':'saldo menurun')+') menambah penyusutan fiskal tahun ini sekitar '+rp(X.dep)+'. Saldo menurun hanya untuk harta bukan bangunan.','']);
  var noFp=isPkp()?(S.data.pembelian||[]).filter(function(x){return x.ppn>0&&!String(x.fp||'').trim()&&x.tgl.getFullYear()===X.yr}):[];
  if(!isPkp()){var bi=pkpBatasInfo();L.push(['Status belum PKP',bi.txt+' Selama belum PKP, PPN dari pemasok menjadi biaya dan penjualan tidak dikenai PPN, sehingga harga bisa lebih kompetitif untuk pembeli non-PKP. Pengusaha kecil dapat memilih dikukuhkan sebagai PKP secara sukarela bila pembeli utamanya PKP yang membutuhkan faktur pajak.',bi.lvl==='ok'?'':'warn'])}
  if(noFp.length)L.push(['PPN masukan belum dapat dikreditkan',noFp.length+' faktur pembelian tahun ini ('+rp(sum(noFp,function(x){return x.ppn}))+' PPN) belum punya nomor faktur pajak. Minta faktur pajak dari pemasok sebelum batas 3 bulan setelah masa pajak berakhir.','warn']);
  return L;
}
function viewTaxPlan(){
  var X=tpCtx(),pl=X.pl,P=S.tax;
  var kp='<div class="s12"><div class="kpis">'+kpi('Proyeksi peredaran',rpShort(X.pend),'<span>'+(pl.proj==='ytd'?'Realisasi berjalan':'Setahun dari laju '+X.doy+' hari')+'</span>')+kpi('Proyeksi penghasilan neto fiskal',rpShort(X.neto0),'<span>Sebelum skenario</span>',X.neto0<0)+kpi('PPh terutang skema termurah',rpShort(X.b0.pph),'<span>'+esc(X.b0.label)+'</span>')+kpi('Setelah skenario',rpShort(X.b1.pph),'<span>'+(X.b0.pph-X.b1.pph>=0?'Hemat '+rpShort(X.b0.pph-X.b1.pph):'Naik '+rpShort(X.b1.pph-X.b0.pph))+'</span>')+'</div></div>';
  var f=formCard('txpForm','Asumsi dan skenario tahun '+X.yr,
    sel('txpProj','Dasar proyeksi','<option value="run"'+(pl.proj==='ytd'?'':' selected')+'>Laju tahun berjalan dijadikan setahun</option><option value="ytd"'+(pl.proj==='ytd'?' selected':'')+'>Realisasi berjalan saja</option>','wide')+
    inp('txpG','Pertumbuhan peredaran dan laba (%)','type="number" step="0.1" value="'+(+pl.g||0)+'"')+inp('txpExtra','Biaya usaha tambahan sampai akhir tahun (Rp)','type="number" min="0" step="1" value="'+(+pl.extra||0)+'"')+
    inp('txpAset','Rencana pembelian aset tetap (Rp)','type="number" min="0" step="1" value="'+(+pl.aset||0)+'"')+sel('txpKel','Kelompok aset',[1,2,3,4].map(function(k){return'<option value="'+k+'"'+(+pl.kel===k?' selected':'')+'>'+TP_KEL[k].n+'</option>'}).join(''))+
    sel('txpMet','Metode penyusutan','<option value="sm"'+(pl.met==='gl'?'':' selected')+'>Saldo menurun</option><option value="gl"'+(pl.met==='gl'?' selected':'')+'>Garis lurus</option>')+sel('txpBln','Bulan pembelian',MONTHS.map(function(m,i){return'<option value="'+(i+1)+'"'+(+pl.bln===i+1?' selected':'')+'>'+BULAN[i]+'</option>'}).join('')),
    'Simpan asumsi','Asumsi tersimpan per tahun pajak. Kompensasi rugi, kredit pajak, dan koreksi fiskal diambil dari isian SPT Tahunan Badan.','s12');
  var cols=[{k:'m',l:'Skema',v:function(x){return x.label}},{k:'ok',l:'Syarat',v:function(x){return x.ok?1:0},f:function(x){return chip(x.ok?'Memenuhi':'Tidak memenuhi',x.ok?'ok':'warn')},nw:1},{k:'a',l:'PPh sebelum skenario',v:function(x){return x.pph},f:function(x){return rp(x.pph)},num:1},{k:'e',l:'Tarif efektif',v:function(x){return x.pph},f:function(x){return X.pend?pctS(x.pph/X.pend*100)+' peredaran':'-'},nw:1}];
  var rows=X.base.map(function(r,i){return{label:r.label,ok:r.ok,pph:r.pph,pph2:X.wi[i].pph}});
  cols.push({k:'b',l:'PPh setelah skenario',v:function(x){return x.pph2},f:function(x){return rp(x.pph2)},num:1});cols.push({k:'s',l:'Selisih',v:function(x){return x.pph2-x.pph},f:function(x){var d=x.pph-x.pph2;return d>0?'<b style="color:var(--ok,#1a7f4b)">Hemat '+rp(d)+'</b>':d<0?'Naik '+rp(-d):'-'},nw:1});
  var tips=tpTips(X).map(function(t){return'<li>'+chip(t[2]==='warn'?'Perhatian':t[2]==='ok'?'Baik':'Info',t[2]==='warn'?'warn':t[2]==='ok'?'ok':'')+' <b>'+esc(t[0])+'.</b> '+esc(t[1])+'</li>'}).join('');
  return'<div class="grid">'+kp+f+'<section class="card s12"><div class="cardhead"><h2>Perbandingan skema PPh Badan</h2><span class="note">Proyeksi tahun '+X.yr+'</span></div>'+dlBtns('taxplan')+table('taxplan',cols,rows,{nosort:true})+'<p class="hint" style="margin-top:10px">Penghasilan neto fiskal proyeksi '+rp(X.neto0)+' dan setelah skenario '+rp(X.neto1)+(X.dep?' (penyusutan aset baru '+rp(X.dep)+')':'')+'. Skema final UMKM dikenakan atas peredaran bruto, jadi tidak mengenal rugi.</p></section>'+
    '<section class="card s12"><h2>Peluang dan hal yang perlu dijaga</h2><ul class="lst tips">'+tips+'</ul><p class="hint" style="margin-top:10px">Perencanaan pajak adalah memilih cara yang sah menurut undang-undang untuk menghindari beban pajak yang tidak perlu, bukan mengurangi pajak dengan menyembunyikan penghasilan atau membuat biaya fiktif. Proyeksi ini mengandaikan laba berkembang sebanding dengan peredaran dan hanyalah perkiraan. Konsultasikan keputusan penting dengan konsultan pajak.</p></section></div>';
}
function onTaxPlan(){
  var yr=tpYear(),o={proj:v('txpProj'),g:+v('txpG')||0,extra:Math.max(0,+v('txpExtra')||0),aset:Math.max(0,+v('txpAset')||0),kel:+v('txpKel')||2,met:v('txpMet'),bln:+v('txpBln')||1},mp={};
  mp['taxplan'+yr]=JSON.stringify(o);saveSettings('txpForm',mp,'Asumsi perencanaan pajak '+yr+' disimpan.');
}
function rTaxPlan(D,o){
  var X=tpCtx(D),rep=R('taxplan','Perencanaan Pajak (Tax Planning)','Proyeksi tahun pajak '+X.yr);rep.divisi='Tax';
  rep.sections.push(SEC('Asumsi',['Asumsi','Nilai'],['l','r'],[4,2.4],[{c:['Dasar proyeksi',X.pl.proj==='ytd'?'Realisasi berjalan':'Laju setahun (faktor '+(Math.round(X.f*100)/100)+')']},{c:['Pertumbuhan (%)',String(+X.pl.g||0)]},{c:['Peredaran proyeksi',fmtN(X.pend)]},{c:['Penghasilan neto fiskal proyeksi',fmtN(X.neto0)]},{c:['Biaya tambahan',fmtN(X.extra)]},{c:['Aset baru / penyusutan tahun ini',fmtN(X.aset)+' / '+fmtN(X.dep)]},{c:['Penghasilan neto fiskal setelah skenario',fmtN(X.neto1)],b:1,rule:1,fill:1}]));
  rep.sections.push(SEC('Perbandingan skema PPh Badan',['Skema','Syarat','PPh sebelum skenario','PPh setelah skenario','Selisih'],['l','l','r','r','r'],[4,1.4,2,2,1.6],X.base.map(function(r,i){return{c:[r.label,r.ok?'Memenuhi':'Tidak memenuhi',fmtN(r.pph),fmtN(X.wi[i].pph),fmtN(r.pph-X.wi[i].pph)]}})));
  rep.sections.push(SEC('Peluang dan hal yang perlu dijaga',['Hal','Uraian'],['l','l'],[3,7],tpTips(X).map(function(t){return{c:[t[0],t[1]]}})));
  rep.notes.push('Perencanaan pajak harus sah menurut undang-undang dan berdasarkan transaksi nyata. Proyeksi hanya perkiraan dari data jurnal dan isian SPT; tinjau dengan konsultan pajak sebelum mengambil keputusan.');return rep;
}
/* ---------- Pemeriksaan kepatuhan ---------- */
function tcFpOk(s){return String(s||'').replace(/\D/g,'').length===16}
function tcAdd(L,lvl,area,judul,hasil,tab){L.push({lvl:lvl,area:area,judul:judul,hasil:hasil,tab:tab||''})}
function tcChecks(D){
  D=D||S.data;var P=S.tax,L=[],yr=TODAY.getFullYear(),eff=ppnEff(P);
  var np=String(getSet('npwp','')).replace(/\D/g,'');
  tcAdd(L,np.length===15||np.length===16?'ok':'crit','Identitas','NPWP perusahaan terisi dan 15 atau 16 digit',np?(np.length===15||np.length===16?'NPWP '+getSet('npwp'):'NPWP berisi '+np.length+' digit.'):'NPWP belum diisi di Pengaturan > Perusahaan. Kop laporan dan faktur memerlukannya.','setperusahaan');
  var kal=deadlines(P,TODAY).filter(function(x){return!S.done[x.id]&&x.date<TODAY});
  tcAdd(L,kal.length?'crit':'ok','Kalender','Kewajiban jatuh tempo yang belum ditandai selesai',kal.length?kal.length+' kewajiban terlewat, contoh: '+kal.slice(0,3).map(function(x){return x.label+' '+x.masa}).join('; ')+'.':'Tidak ada yang terlewat.','kalender');
  var pj=(D.pajak||[]),lateS=pj.filter(function(p){return p.status==='Belum Disetor'&&p.masaT&&p.masaB&&new Date(p.masaT,p.masaB,P.tglSetorPph)<TODAY&&p.jenis!=='PPh 25'||p.status==='Belum Disetor'&&p.jenis==='PPh 25'&&new Date(p.masaT,p.masaB,P.tglSetorPph)<TODAY});
  tcAdd(L,lateS.length?'crit':'ok','PPh','PPh belum disetor lewat jatuh tempo',lateS.length?lateS.length+' catatan, total '+rp(sum(lateS,function(p){return p.jumlah}))+'. Dikenai bunga keterlambatan; setor segera.':'Semua PPh yang dicatat sudah disetor tepat waktu.','pph');
  var lateL=pj.filter(function(p){return p.status==='Sudah Disetor'&&p.masaT&&p.masaB&&new Date(p.masaT,p.masaB,P.tglLaporPph)<TODAY});
  tcAdd(L,lateL.length?'warn':'ok','PPh','PPh sudah disetor tetapi belum ditandai dilapor',lateL.length?lateL.length+' catatan melewati batas lapor SPT Masa. Tandai dilapor bila sudah, atau segera laporkan.':'Tidak ada.','pph');
  var done={};pj.filter(function(p){return p.jenis==='PPh 25'&&p.masaT===yr}).forEach(function(p){done[p.masaB]=1});
  var need=TODAY.getMonth(),miss=[];for(var m=1;m<=need;m++)if(!done[m])miss.push(BULAN[m-1]);
  var rugi=(function(){try{return sptCalc(D,P,yr,sptState(yr)).neto<=0}catch(e){return false}})();
  tcAdd(L,miss.length&&!rugi?'warn':'ok','PPh','Angsuran PPh 25 tahun berjalan tercatat tiap bulan',miss.length?(rugi?'Belum tercatat '+miss.length+' bulan, tetapi proyeksi penghasilan neto tidak positif sehingga mungkin tidak terutang.':'Belum tercatat untuk '+miss.join(', ')+'.'):'Lengkap sampai bulan lalu.','pph');
  var pkp=isPkp();
  if(!pkp){var bi=pkpBatasInfo();tcAdd(L,bi.lvl,'PPN','Batas peredaran Rp4,8 miliar untuk pengukuhan PKP',bi.txt,'setperusahaan')}
  else tcAdd(L,'ok','PPN','Status PKP tercatat','Perusahaan berstatus PKP'+(getSet('pkpTgl','')?' sejak '+fd(pdate(getSet('pkpTgl',''))):'')+'.','setperusahaan');
  var pb=pkp?(D.pembelian||[]):[],noFp=pb.filter(function(x){return x.ppn>0&&!String(x.fp||'').trim()});
  var exp=noFp.filter(function(x){return new Date(x.tgl.getFullYear(),x.tgl.getMonth()+4,1)<=TODAY});
  tcAdd(L,exp.length?'crit':noFp.length?'warn':'ok','PPN','Faktur pembelian ber-PPN tanpa nomor faktur pajak',!pkp?'Tidak berlaku: perusahaan belum PKP, PPN masukan tidak dikreditkan.':noFp.length?noFp.length+' faktur ('+rp(sum(noFp,function(x){return x.ppn}))+' PPN) belum punya faktur pajak'+(exp.length?'; '+exp.length+' di antaranya sudah lewat batas 3 bulan setelah masa pajak sehingga PPN masukannya tidak bisa dikreditkan lagi ('+rp(sum(exp,function(x){return x.ppn}))+').':'. Minta ke pemasok sebelum batas kredit 3 bulan.'):'Semua faktur pembelian ber-PPN memiliki nomor faktur pajak.','faktur');
  var bad=pb.filter(function(x){return String(x.fp||'').trim()&&!tcFpOk(x.fp)});
  tcAdd(L,bad.length?'warn':'ok','PPN','Format nomor faktur pajak 16 digit',bad.length?bad.length+' nomor tidak 16 digit, contoh: '+bad.slice(0,3).map(function(x){return x.faktur+' ('+x.fp+')'}).join('; ')+'.':'Semua nomor berformat benar.','faktur');
  var seen={},dup=[];pb.forEach(function(x){var k=String(x.fp||'').replace(/\D/g,'');if(k.length!==16)return;if(seen[k])dup.push(x.fp);seen[k]=1});
  tcAdd(L,dup.length?'crit':'ok','PPN','Nomor faktur pajak ganda',dup.length?dup.length+' nomor dipakai lebih dari sekali: '+dup.slice(0,3).join('; ')+'. Kredit ganda berisiko koreksi pemeriksa.':'Tidak ada nomor ganda.','faktur');
  var mis=pb.filter(function(x){var e=Math.round(x.dpp*eff);return x.ppn>0&&x.dpp>0&&Math.abs(x.ppn-e)>Math.max(1000,e*0.05)&&Math.abs(x.ppn-Math.round(x.dpp*P.ppn/100))>Math.max(1000,e*0.05)});
  tcAdd(L,mis.length?'warn':'ok','PPN','PPN pembelian sesuai DPP dan tarif',mis.length?mis.length+' faktur dengan PPN menyimpang dari tarif, contoh: '+mis.slice(0,3).map(function(x){return x.faktur}).join('; ')+'.':'Sesuai tarif.','beli');
  var jasa=(D.pembelian||[]).filter(function(x){return x.tgl.getFullYear()===yr&&/jasa|sewa|konsultan|maklon|iklan|angkut|ekspedisi/i.test(x.ket||'')});
  var noPot=jasa.filter(function(x){return!pj.some(function(p){return/PPh 23|PPh 4\(2\)/.test(p.jenis)&&p.masaT===x.tgl.getFullYear()&&p.masaB===x.tgl.getMonth()+1})});
  tcAdd(L,noPot.length?'warn':'ok','PPh','Pembelian jasa atau sewa tanpa catatan pemotongan PPh pada masa yang sama',noPot.length?noPot.length+' pembelian berindikasi jasa atau sewa (contoh: '+noPot.slice(0,3).map(function(x){return x.faktur+' '+x.pemasok}).join('; ')+') tanpa catatan PPh 23 atau 4(2) pada bulan itu. Ini indikasi saja: periksa apakah wajib dipotong.':'Tidak ada indikasi.','pph');
  var as=(D.aset||[]).filter(function(a){return(a.status||'Aktif')!=='Dilepas'&&!a.kat});
  tcAdd(L,as.length?'warn':'ok','Aset','Aset tanpa kategori dan kelompok pajak',as.length?as.length+' aset memakai Kelompok 3 secara bawaan, penyusutan fiskal bisa tidak tepat.':'Semua aset punya kategori.','asetdata');
  var py=yr-1,dl=new Date(py+1,P.sptTahunBulan,0),hasSpt=!!getSet('spt'+py,'');
  tcAdd(L,dl<TODAY&&!hasSpt?'warn':'ok','SPT Tahunan','Perhitungan SPT Tahunan tahun pajak '+py+' tersimpan',hasSpt?'Isian tahun '+py+' tersimpan.':dl<TODAY?'Batas lapor '+fd(dl)+' sudah lewat dan belum ada isian tersimpan di dasbor (abaikan bila sudah dilaporkan lewat Coretax).':'Batas lapor '+fd(dl)+'.','spt');
  var tb=getSet('tutupbuku','');
  var pp=(D.pajak||[]).filter(function(p){return p.status==='Sudah Disetor'||p.status==='Sudah Dilapor'});
  tcAdd(L,'ok','Arsip','Bukti setor dan lapor (NTPN, bukti penerimaan elektronik) disimpan','Dasbor mencatat register pajak ('+pp.length+' disetor atau dilapor). Simpan NTPN dan BPE di arsip, pajak dapat diperiksa sampai 5 tahun.','');
  return L;
}
function tcScore(L){var w={ok:1,warn:0.5,crit:0};var s=0;L.forEach(function(x){s+=w[x.lvl]});return L.length?Math.round(s/L.length*100):100}
function viewTaxComp(){
  var L=tcChecks(),sc=tcScore(L),n=function(l){return L.filter(function(x){return x.lvl===l}).length};
  var kp='<div class="s12"><div class="kpis">'+kpi('Skor kepatuhan',sc+'%','<span>'+n('ok')+' dari '+L.length+' pemeriksaan baik</span>',sc<70)+kpi('Perlu tindakan segera',String(n('crit')),'<span>Berisiko sanksi atau koreksi</span>',n('crit')>0)+kpi('Perlu perhatian',String(n('warn')),'<span>Periksa dan lengkapi</span>',n('warn')>0)+kpi('Kewajiban terdekat',(function(){var d=deadlines(S.tax,TODAY).filter(function(x){return!S.done[x.id]&&x.date>=TODAY})[0];return d?esc(fd(d.date)):'-'})(),'<span>Lihat Kalender Pajak</span>')+'</div></div>';
  var cols=[{k:'l',l:'Status',v:function(x){return x.lvl==='crit'?0:x.lvl==='warn'?1:2},f:function(x){return chip(x.lvl==='ok'?'Baik':x.lvl==='warn'?'Perhatian':'Segera',x.lvl==='ok'?'ok':x.lvl==='warn'?'warn':'crit')},nw:1},{k:'a',l:'Area',v:function(x){return x.area},nw:1},{k:'j',l:'Pemeriksaan',v:function(x){return x.judul},f:function(x){return'<b>'+esc(x.judul)+'</b><br><span class="dim">'+esc(x.hasil)+'</span>'}},{k:'t',l:'Tindakan',ns:1,v:function(){return''},f:function(x){return x.tab&&x.lvl!=='ok'&&canTab(x.tab)?'<a class="btn sm" href="#'+x.tab+'">Buka</a>':''}}];
  return'<div class="grid">'+kp+'<section class="card s12"><div class="cardhead"><h2>Pemeriksaan kepatuhan perpajakan</h2><span class="note">Berdasarkan data yang tercatat</span></div>'+dlBtns('taxkepatuhan')+table('taxcomp',cols,L.slice().sort(function(a,b){var o={crit:0,warn:1,ok:2};return o[a.lvl]-o[b.lvl]}),{nosort:true})+'<p class="hint" style="margin-top:10px">Pemeriksaan ini membantu menemukan kekurangan sebelum diperiksa petugas pajak. Hasilnya bergantung pada kelengkapan data di dasbor, dan bukan pengganti penelaahan konsultan pajak.</p></section></div>';
}
function rTaxKep(D,o){
  var L=tcChecks(D),rep=R('taxkepatuhan','Pemeriksaan Kepatuhan Perpajakan',asOfLabel(o));rep.divisi='Tax';
  rep.sections.push(SEC('Ringkasan',['Indikator','Hasil'],['l','r'],[4,2],[{c:['Skor kepatuhan',tcScore(L)+'%'],b:1},{c:['Baik',String(L.filter(function(x){return x.lvl==='ok'}).length)]},{c:['Perlu perhatian',String(L.filter(function(x){return x.lvl==='warn'}).length)]},{c:['Perlu tindakan segera',String(L.filter(function(x){return x.lvl==='crit'}).length)]}]));
  rep.sections.push(SEC('Hasil pemeriksaan',['Status','Area','Pemeriksaan','Hasil'],['l','l','l','l'],[1.2,1.6,3.6,6],L.slice().sort(function(a,b){var q={crit:0,warn:1,ok:2};return q[a.lvl]-q[b.lvl]}).map(function(x){return{c:[x.lvl==='ok'?'Baik':x.lvl==='warn'?'Perhatian':'Segera',x.area,x.judul,x.hasil]}})));
  rep.notes.push('Pemeriksaan dilakukan atas data yang tercatat di dasbor. Bukan pengganti penelaahan konsultan pajak.');return rep;
}
/* ---------- Rekap SPT Masa dan estimasi sanksi ---------- */
function tmBunga(){var b=+getSet('taxBunga','');return b>0?b:1}
function tmYear(){return S.tmYr||TODAY.getFullYear()}
function tmData(D,yr){
  D=D||S.data;var P=S.tax,out=[],bunga=tmBunga();
  function late(due,paidAt){var ref=paidAt||TODAY;return ref>due?Math.ceil((ref-due)/864e5):0}
  (D.pajak||[]).filter(function(p){return p.masaT===yr}).forEach(function(p){
    var dueS=new Date(p.masaT,p.masaB,P.tglSetorPph),dueL=new Date(p.masaT,p.masaB,P.tglLaporPph),paid=p.status==='Belum Disetor'?null:p.tgl;
    var dl=late(dueS,paid),mon=Math.min(24,Math.ceil(dl/30)),b=Math.round((p.jumlah||0)*bunga/100*mon);
    out.push({masa:p.masaT*12+p.masaB,masaTxt:BULAN[(p.masaB||1)-1]+' '+p.masaT,jenis:p.jenis,jumlah:p.jumlah||0,dueS:dueS,dueL:dueL,status:p.status,dl:dl,bunga:b,lapor:p.status==='Sudah Dilapor',p:p});
  });
  out.sort(function(a,b){return a.masa-b.masa||(a.jenis<b.jenis?-1:1)});
  var dendaL={};out.forEach(function(r){if(!r.lapor&&r.dueL<TODAY&&!dendaL[r.masa])dendaL[r.masa]=100000});
  var tot={n:out.length,jumlah:sumArr(out,function(r){return r.jumlah}),bunga:sumArr(out,function(r){return r.bunga}),denda:sumArr(Object.keys(dendaL),function(k){return dendaL[k]}),telat:out.filter(function(r){return r.dl>0}).length};
  var ppn=ppnRows(D,{tax:P,from:new Date(yr,0,1),to:new Date(yr+1,0,1)}).map(function(r){var net=r.e.pk-r.e.pm,due=new Date(r.y,r.m+2,0),has=(D.pajak||[]).some(function(p){return p.jenis==='PPN'&&p.masaT===r.y&&p.masaB===r.m+1}),dl=net>0&&!has?late(due,null):0;
    return{masaTxt:BULAN[r.m]+' '+r.y,keluar:r.e.pk,masukan:r.e.pm,net:net,due:due,has:has,dl:dl,bunga:net>0&&!has?Math.round(net*bunga/100*Math.min(24,Math.ceil(dl/30))):0,denda:due<TODAY&&!has?500000:0}});
  if(!isPkp())ppn=[];
  return{rows:out,tot:tot,ppn:ppn,dendaL:dendaL};
}
function viewTaxMasa(){
  var yr=tmYear(),X=tmData(null,yr),yrs=[];for(var y=TODAY.getFullYear();y>=TODAY.getFullYear()-4;y--)yrs.push(y);
  var seg='<div class="seg" role="group" aria-label="Tahun pajak">'+yrs.map(function(y){return'<button type="button" data-act="tm-yr" data-y="'+y+'" aria-pressed="'+(y===yr)+'">'+y+'</button>'}).join('')+'</div>';
  var sanksi=X.tot.bunga+X.tot.denda+sumArr(X.ppn,function(r){return r.bunga+r.denda});
  var kp='<div class="s12"><div class="kpis">'+kpi('Catatan PPh tahun '+yr,String(X.tot.n),'<span>'+rpShort(X.tot.jumlah)+'</span>')+kpi('Setor terlambat',String(X.tot.telat),'<span>Lewat tanggal '+S.tax.tglSetorPph+'</span>',X.tot.telat>0)+kpi('Estimasi sanksi',rpShort(sanksi),'<span>Bunga dan denda lapor</span>',sanksi>0)+'</div></div>';
  var cols=[{k:'m',l:'Masa',v:function(x){return x.masa},f:function(x){return esc(x.masaTxt)},nw:1},{k:'j',l:'Jenis',v:function(x){return x.jenis},nw:1},{k:'n',l:'Jumlah',v:function(x){return x.jumlah},f:function(x){return rp(x.jumlah)},num:1},{k:'ds',l:'Batas setor',v:function(x){return x.dueS},f:function(x){return esc(fd(x.dueS))},nw:1},{k:'dl',l:'Batas lapor',v:function(x){return x.dueL},f:function(x){return esc(fd(x.dueL))},nw:1},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return statusChip(x.status)},nw:1},{k:'t',l:'Terlambat setor',v:function(x){return x.dl},f:function(x){return x.dl?chip(x.dl+' hari','crit'):chip('Tepat waktu','ok')},nw:1},{k:'b',l:'Estimasi bunga',v:function(x){return x.bunga},f:function(x){return x.bunga?rp(x.bunga):'-'},num:1}];
  var pc=[{k:'m',l:'Masa',v:function(x){return x.masaTxt}},{k:'k',l:'PPN keluaran',v:function(x){return x.keluar},f:function(x){return rp(x.keluar)},num:1},{k:'x',l:'PPN masukan',v:function(x){return x.masukan},f:function(x){return rp(x.masukan)},num:1},{k:'n',l:'Kurang (lebih) bayar',v:function(x){return x.net},f:function(x){return rp(x.net)},num:1},{k:'d',l:'Batas setor dan lapor',v:function(x){return x.due},f:function(x){return esc(fd(x.due))},nw:1},{k:'s',l:'Setoran PPN tercatat',v:function(x){return x.has?1:0},f:function(x){return x.net<=0?chip('Tidak ada setoran','ok'):x.has?chip('Tercatat','ok'):x.due<TODAY?chip('Belum tercatat','crit'):chip('Belum jatuh tempo','')},nw:1},{k:'b',l:'Estimasi sanksi',v:function(x){return x.bunga+x.denda},f:function(x){return x.bunga+x.denda?rp(x.bunga+x.denda):'-'},num:1}];
  var f=formCard('txbForm','Parameter estimasi sanksi',inp('txbBunga','Bunga keterlambatan (% per bulan)','type="number" min="0" step="0.01" value="'+tmBunga()+'"'),'Simpan','Tarif bunga sanksi administrasi ditetapkan Menteri Keuangan dan berubah berkala. Isi sesuai tarif terkini. Denda lapor: SPT Masa PPN Rp500.000, SPT Masa lain Rp100.000, SPT Tahunan badan Rp1.000.000.','s4');
  return'<div class="grid">'+kp+f+'<section class="card s8"><h2>Tahun pajak</h2>'+seg+'<p class="hint" style="margin-top:10px">Tanggal pada register PPh dianggap tanggal setor. Perkiraan bunga dihitung per bulan penuh (maksimal 24 bulan). Angka ini perkiraan, bukan Surat Tagihan Pajak.</p></section>'+
    '<section class="card s12"><div class="cardhead"><h2>Rekap SPT Masa PPh</h2></div>'+dlBtns('taxmasa')+table('taxmasa',cols,X.rows,{nosort:true,empty:'Belum ada catatan PPh pada tahun ini. Catat di menu PPh.'})+'</section>'+
    '<section class="card s12"><h2>Rekap PPN per masa</h2>'+table('taxppn',pc,X.ppn,{nosort:true,empty:'Belum ada transaksi PPN pada tahun ini.'})+'<p class="hint" style="margin-top:10px">Setoran PPN dianggap tercatat bila ada catatan jenis "PPN" di register pajak pada masa yang sama.</p></section></div>';
}
function onTaxBunga(){var b=+v('txbBunga');if(!(b>=0))return fail('txbForm','Isi angka bunga yang benar.');saveSettings('txbForm',{taxBunga:String(b)},'Parameter bunga disimpan.')}
function rTaxMasa(D,o){
  var yr=tmYear(),X=tmData(D,yr),rep=R('taxmasa','Rekap SPT Masa dan Estimasi Sanksi','Tahun pajak '+yr);rep.divisi='Tax';
  rep.sections.push(SEC('Rekap SPT Masa PPh',['Masa','Jenis','Jumlah','Batas setor','Batas lapor','Status','Terlambat (hari)','Estimasi bunga'],['l','l','r','l','l','l','r','r'],[1.6,1.4,1.8,1.5,1.5,1.5,1.2,1.6],
    X.rows.length?X.rows.map(function(r){return{c:[r.masaTxt,r.jenis,fmtN(r.jumlah),fd(r.dueS),fd(r.dueL),r.status,String(r.dl),fmtN(r.bunga)]}}).concat([{c:['Total','',fmtN(X.tot.jumlah),'','','','',fmtN(X.tot.bunga)],b:1,rule:1,fill:1}]):[{c:['-','Belum ada catatan PPh.','','','','','','']}]));
  rep.sections.push(SEC('Rekap PPN per masa',['Masa','PPN keluaran','PPN masukan','Kurang (lebih) bayar','Batas','Setoran tercatat','Estimasi sanksi'],['l','r','r','r','l','l','r'],[1.6,1.8,1.8,2,1.5,1.5,1.6],
    X.ppn.length?X.ppn.map(function(r){return{c:[r.masaTxt,fmtN(r.keluar),fmtN(r.masukan),fmtN(r.net),fd(r.due),r.net<=0?'Tidak ada setoran':r.has?'Tercatat':'Belum tercatat',fmtN(r.bunga+r.denda)]}}):[{c:['-','','','','','Tidak ada transaksi.','']}]));
  rep.sections.push(SEC('Estimasi sanksi',['Komponen','Jumlah (Rp)'],['l','r'],[5,2],[{c:['Bunga keterlambatan setor PPh',fmtN(X.tot.bunga)]},{c:['Denda keterlambatan lapor SPT Masa PPh',fmtN(X.tot.denda)]},{c:['Bunga dan denda PPN',fmtN(sumArr(X.ppn,function(r){return r.bunga+r.denda}))]},{c:['Total estimasi',fmtN(X.tot.bunga+X.tot.denda+sumArr(X.ppn,function(r){return r.bunga+r.denda}))],b:1,rule:1,fill:1}]));
  rep.notes.push('Bunga '+tmBunga()+'% per bulan (dapat diubah di tab Rekap SPT Masa). Perkiraan saja, bukan Surat Tagihan Pajak.');return rep;
}
