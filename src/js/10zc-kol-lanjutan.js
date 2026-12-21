/* ===== KOL dan Affiliate lanjutan: profil rinci, kampanye bermetrik, peringkat, pengingat, kuitansi ===== */
TSUB.kol=[['Ringkasan',['koldash']],['Data',['koldata','kolprofil','kolkamp']],['Biaya',['kolbiaya','kolmp']]];
TF.kolprofil='p';
if(typeof DEMO_DESC!=='undefined')DEMO_DESC.kolprofil='Profil lengkap satu KOL: data diri, kontrak, kampanye, biaya, dan hasilnya.';
KOL_ST=['Rencana','Brief Dikirim','Konten Review','Tayang','Selesai','Batal'];
var KOL_KONTEN=['Video pendek','Live streaming','Story','Feed / foto','Review produk','Unboxing','Lainnya'];
EC.KolData={t:'KOL / Affiliate',f:[['kode','Kode'],['nama','Nama'],['tipe','Tipe','sel',KOL_TIPE],['platform','Platform utama','sel',KOL_PLAT],['akun','Akun sosmed'],['hp','No HP'],['rek','Rekening'],['npwp','NPWP'],['tarifFee','Tarif fee (Rp)','num'],['komisi','Komisi (%)','num'],['ref','Kode referral'],['status','Status','sel',['Aktif','Nonaktif']],['followers','Followers','num'],['er','Engagement (%)','num'],['niche','Niche / kategori'],['kota','Kota'],['kMulai','Kontrak mulai','date'],['kAkhir','Kontrak berakhir','date'],['link','Link profil'],['manajer','Manajer / agensi'],['rating','Rating (1-5)','num'],['cat','Catatan']]};
EC.KolKampanye={t:'Kampanye KOL',f:[['no','No'],['kampanye','Nama kampanye'],['brand','Brand'],['tgl','Mulai','date'],['selesai','Selesai','date'],['deliv','Deliverable'],['fee','Fee (Rp)','num'],['komisi','Komisi (%)','num'],['sampel','Nilai sampel (Rp)','num'],['omzet','Omzet hasil (Rp)','num'],['status','Status','sel',KOL_ST],['tayang','Tanggal tayang','date'],['konten','Jenis konten','sel',KOL_KONTEN],['platform','Platform','sel',KOL_PLAT],['views','Views','num'],['likes','Likes','num'],['komen','Komentar','num'],['share','Share','num'],['klik','Klik','num'],['pesanan','Pesanan','num'],['voucher','Kode voucher'],['linkKonten','Link konten'],['link','Link brief'],['cat','Catatan']]};
['kolprofil'].forEach(function(t){TF[t]='p'});

function kolTier(f){f=+f||0;return f>=1e6?'Mega':f>=5e5?'Macro':f>=1e5?'Mid':f>=1e4?'Micro':f>0?'Nano':'-'}
function kolFollowers(n){n=+n||0;return n>=1e6?dec(n/1e6)+' jt':n>=1e3?dec(n/1e3)+' rb':nf.format(n)}
function kolStars(r){r=Math.max(0,Math.min(5,Math.round(+r||0)));return r?'<span style="color:#d97706" aria-label="Rating '+r+' dari 5">'+new Array(r+1).join('\u2605')+'<span style="opacity:.3">'+new Array(6-r).join('\u2605')+'</span></span>':'-'}
function kolKontrak(k){
  if(!k.kAkhir)return{t:'-',c:''};
  var d=diffDays(k.kAkhir,TODAY);
  return d<0?{t:'Berakhir '+fd(k.kAkhir),c:'crit'}:d<=30?{t:d+' hari lagi',c:'warn'}:{t:'s.d. '+fd(k.kAkhir),c:'ok'};
}
function kolMargin(){var m=typeof roiMargin==='function'?roiMargin():null;return m==null?0.3:m}
function kolBiayaKamp(k){return(k.fee||0)+(k.sampel||0)+(k.omzet||0)*(k.komisi||0)/100}
function kolKampStat(k){
  var b=kolBiayaKamp(k),mm=kolMargin(),vw=k.views||0,kl=k.klik||0,ps=k.pesanan||0,en=(k.likes||0)+(k.komen||0)+(k.share||0);
  return{biaya:b,roas:b>0?k.omzet/b:0,roi:b>0?(k.omzet*mm-b)/b:0,cpm:vw>0?b/vw*1000:0,cpc:kl>0?b/kl:0,cpa:ps>0?b/ps:0,er:vw>0?en/vw*100:0,ctr:vw>0?kl/vw*100:0,cv:kl>0?ps/kl*100:0};
}
function kolKampIn(r){return kD('kolkamp').filter(function(k){return k.tgl&&(!r[0]||k.tgl>=r[0])&&(!r[1]||k.tgl<r[1])})}
function kolColBanner(){
  var a=nxColBanner('KolData','Kolom profil baru (followers, engagement, kontrak, rating, dan lain-lain) perlu ditambahkan ke sheet KolData.'),b=nxColBanner('KolKampanye','Kolom metrik baru (views, klik, pesanan, tanggal tayang, dan lain-lain) perlu ditambahkan ke sheet KolKampanye.');
  return a+b;
}
function kolColOk(form,sheets){for(var i=0;i<sheets.length;i++)if(nxColMissing(sheets[i])){fail(form,'Kolom baru di sheet '+sheets[i]+' belum ada. Tekan "Tambah kolom otomatis" di bagian atas halaman dulu.');return false}return true}

/* ---------- Pengingat / perlu tindakan ---------- */
function kolTindakan(){
  var out=[],T=TODAY;
  kolAktif().forEach(function(k){if(!k.kAkhir)return;var d=diffDays(k.kAkhir,T);
    if(d<0)out.push({c:'crit',t:'Kontrak '+k.nama+' sudah berakhir '+(-d)+' hari lalu ('+fd(k.kAkhir)+'). Perpanjang atau nonaktifkan.'});
    else if(d<=30)out.push({c:'warn',t:'Kontrak '+k.nama+' berakhir '+d+' hari lagi ('+fd(k.kAkhir)+').'})});
  kD('kolkamp').forEach(function(k){
    if(k.status==='Batal'||k.status==='Selesai'){if(k.status==='Selesai'&&!(k.omzet>0)&&k.selesai&&diffDays(T,k.selesai)>7)out.push({c:'warn',t:'Kampanye '+k.no+' ('+k.kampanye+') sudah selesai tetapi omzet hasil belum diisi, ROI belum bisa dihitung.'});return}
    if(k.selesai&&k.selesai<T)out.push({c:'crit',t:'Kampanye '+k.no+' ('+k.kampanye+', '+k.nama+') lewat tanggal selesai '+fd(k.selesai)+' tetapi statusnya masih '+(k.status||'Rencana')+'.'});
    else if(k.tgl<=T&&(k.status==='Rencana'||!k.status))out.push({c:'warn',t:'Kampanye '+k.no+' ('+k.kampanye+') seharusnya sudah mulai ('+fd(k.tgl)+') tetapi masih berstatus Rencana.'})});
  kD('kolbiaya').forEach(function(b){var s=kolSisa(b);if(s>0.5&&diffDays(T,b.tgl)>30)out.push({c:'warn',t:'Hutang '+rp(s)+' ke '+b.nama+' ('+b.no+') sudah '+diffDays(T,b.tgl)+' hari belum dibayar.'})});
  return out.sort(function(a,b){return(a.c==='crit'?0:1)-(b.c==='crit'?0:1)});
}
/* ---------- Peringkat ---------- */
function kolRank(r){
  var by={};
  kolKampIn(r).forEach(function(k){if(k.status==='Batal')return;var o=by[k.kode]||(by[k.kode]={kode:k.kode,nama:k.nama,n:0,biaya:0,omzet:0,pesanan:0,views:0});var st=kolKampStat(k);o.n++;o.biaya+=st.biaya;o.omzet+=k.omzet||0;o.pesanan+=k.pesanan||0;o.views+=k.views||0});
  var mm=kolMargin();
  return Object.keys(by).map(function(k){var o=by[k],ko=kolBy(k)||{};o.roas=o.biaya>0?o.omzet/o.biaya:0;o.roi=o.biaya>0?(o.omzet*mm-o.biaya)/o.biaya:0;o.cpa=o.pesanan>0?o.biaya/o.pesanan:0;o.rating=ko.rating||0;o.tier=kolTier(ko.followers);return o}).sort(function(a,b){return b.roi-a.roi});
}
function kolTren(){
  var out=[],i;
  for(i=5;i>=0;i--){var d=new Date(TODAY.getFullYear(),TODAY.getMonth()-i,1),e=new Date(d.getFullYear(),d.getMonth()+1,1),m={l:BULAN[d.getMonth()].slice(0,3)+' '+String(d.getFullYear()).slice(2),biaya:0,omzet:0};
    kD('kolbiaya').forEach(function(b){if(b.tgl>=d&&b.tgl<e)m.biaya+=b.jumlah});
    (S.data.mpc||[]).forEach(function(x){var t=pdate(x.tgl);if(t&&t>=d&&t<e)m.biaya+=x.aff||0});
    kD('kolkamp').forEach(function(k){if(k.tgl&&k.tgl>=d&&k.tgl<e&&k.status!=='Batal')m.omzet+=k.omzet||0});
    out.push(m)}
  return out;
}
/* ---------- Ringkasan (diperluas) ---------- */
function viewKolDash(){
  var r=range(),B=kolBiayaIn(r[0],r[1]),M=kolMpAgg(r[0],r[1]),manual=sum(B,function(b){return b.jumlah}),aff=M.tot.aff,hut=sum(kD('kolbiaya'),kolSisa);
  var K=kolKampIn(r).filter(function(k){return k.status!=='Batal'}),om=sum(K,function(k){return k.omzet||0}),bk=sum(K,kolBiayaKamp),mm=kolMargin(),roi=bk>0?(om*mm-bk)/bk:0;
  var aktif=kolAktif().length,jalan=kD('kolkamp').filter(function(k){return k.status&&k.status!=='Selesai'&&k.status!=='Batal'&&k.status!=='Rencana'}).length;
  var kp='<div class="s12"><div class="kpis">'+kpi('Total biaya',rp(manual+aff),'<span>Manual '+rpShort(manual)+' + affiliate marketplace '+rpShort(aff)+'</span>')+kpi('Omzet kampanye',rp(om),'<span>'+nf.format(K.length)+' kampanye, '+periodName()+'</span>')+kpi('ROAS',bk>0?dec(om/bk)+'x':'-','<span>Omzet dibanding biaya kampanye</span>')+kpi('ROI (laba kotor)',bk>0?dec(roi*100)+'%':'-','<span>Margin kotor '+dec(mm*100)+'%</span>',bk>0&&roi<0)+kpi('Hutang ke KOL',rp(hut),'<span>Akun 2700</span>',hut>0)+kpi('KOL aktif',nf.format(aktif),'<span>'+nf.format(jalan)+' kampanye berjalan</span>')+'</div></div>';
  /* perlu tindakan */
  var T=kolTindakan(),tind='<section class="card s12"><h2>Perlu tindakan'+(T.length?' ('+T.length+')':'')+'</h2>'+(T.length?'<ul class="hint" style="margin:6px 0 0 18px">'+T.slice(0,12).map(function(x){return'<li>'+chip(x.c==='crit'?'Segera':'Perhatian',x.c)+' '+esc(x.t)+'</li>'}).join('')+'</ul>'+(T.length>12?'<p class="hint">Dan '+(T.length-12)+' lainnya.</p>':''):'<p class="hint">Tidak ada yang perlu ditindaklanjuti. Kontrak, kampanye, dan pembayaran dalam kondisi baik.</p>')+'</section>';
  /* peringkat */
  var R_=kolRank(r),rc=[{k:'n',l:'KOL / affiliate',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama)+'</b><br><small class="dim">'+esc(x.tier)+' | '+nf.format(x.n)+' kampanye</small>'}},
    {k:'b',l:'Biaya',al:'r',n:1,v:function(x){return x.biaya},f:function(x){return rp(x.biaya)}},{k:'o',l:'Omzet',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return rp(x.omzet)}},{k:'rs',l:'ROAS',al:'r',n:1,v:function(x){return x.roas},f:function(x){return dec(x.roas)+'x'}},
    {k:'cp',l:'Biaya per pesanan',al:'r',n:1,v:function(x){return x.cpa},f:function(x){return x.cpa?rp(x.cpa):'-'}},{k:'r',l:'ROI',al:'r',n:1,v:function(x){return x.roi},f:function(x){return dec(x.roi*100)+'%'}},{k:'rt',l:'Rating',v:function(x){return x.rating},f:function(x){return kolStars(x.rating)}},
    {k:'s',l:'Penilaian',v:function(x){return x.roi},f:function(x){var d=roiVerdict(x.roi);return chip(x.roi>=1?'Bintang':x.roi>=0.3?'Baik':x.roi>=0?'Tipis':'Evaluasi',d[1])}}];
  var rank='<section class="card s12"><h2>Peringkat performa KOL ('+esc(periodName())+')</h2>'+table('kolrank',rc,R_,{empty:'Belum ada kampanye dengan omzet pada periode ini.'})+'<p class="hint" style="margin-top:8px">ROI dihitung dari laba kotor (omzet x margin kotor) dikurangi biaya kampanye (fee, sampel, komisi persen dari omzet), dibagi biaya. Isi omzet hasil di menu Kampanye agar akurat.</p></section>';
  /* platform */
  var pl={};K.forEach(function(k){var kk=k.platform||(kolBy(k.kode)||{}).platform||'Lainnya',o=pl[kk]||(pl[kk]={p:kk,n:0,b:0,o:0,v:0,ps:0});var st=kolKampStat(k);o.n++;o.b+=st.biaya;o.o+=k.omzet||0;o.v+=k.views||0;o.ps+=k.pesanan||0});
  var pr=Object.keys(pl).map(function(k){return pl[k]}).sort(function(a,b){return b.o-a.o});
  var pc=[{k:'p',l:'Platform',v:function(x){return x.p}},{k:'n',l:'Kampanye',al:'r',n:1,v:function(x){return x.n}},{k:'b',l:'Biaya',al:'r',n:1,v:function(x){return x.b},f:function(x){return rp(x.b)}},{k:'o',l:'Omzet',al:'r',n:1,v:function(x){return x.o},f:function(x){return rp(x.o)}},{k:'r',l:'ROAS',al:'r',n:1,v:function(x){return x.b?x.o/x.b:0},f:function(x){return x.b?dec(x.o/x.b)+'x':'-'}},{k:'v',l:'Views',al:'r',n:1,v:function(x){return x.v},f:function(x){return x.v?nf.format(x.v):'-'}},{k:'ps',l:'Pesanan',al:'r',n:1,v:function(x){return x.ps},f:function(x){return x.ps?nf.format(x.ps):'-'}}];
  /* tren */
  var tr=kolTren(),mx=Math.max.apply(null,tr.map(function(m){return Math.max(m.biaya,m.omzet)}).concat([1]));
  var tcol=[{k:'l',l:'Bulan',v:function(x){return x.l}},{k:'b',l:'Biaya',al:'r',n:1,v:function(x){return x.biaya},f:function(x){return rp(x.biaya)}},{k:'o',l:'Omzet kampanye',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return rp(x.omzet)}},
    {k:'g',l:'Perbandingan',ns:1,v:function(){return 0},f:function(x){return'<div style="min-width:160px"><div style="height:7px;border-radius:4px;background:var(--c1,#2563eb);width:'+(x.omzet/mx*100).toFixed(1)+'%;margin-bottom:3px" title="Omzet"></div><div style="height:7px;border-radius:4px;background:var(--warn,#d97706);width:'+(x.biaya/mx*100).toFixed(1)+'%" title="Biaya"></div></div>'}}];
  var trend='<section class="card s6"><h2>Tren 6 bulan</h2>'+table('koltren',tcol,tr,{nosort:true})+'<p class="hint" style="margin-top:6px">Biru = omzet kampanye, oranye = biaya (termasuk komisi affiliate marketplace).</p></section>';
  var plat='<section class="card s6"><h2>Per platform</h2>'+table('kolplat',pc,pr,{empty:'Belum ada data.'})+'</section>';
  /* biaya per KOL (tetap) */
  var by={};B.forEach(function(b){var o=by[b.kode]||(by[b.kode]={kode:b.kode,nama:b.nama,biaya:0,sisa:0,n:0});o.biaya+=b.jumlah;o.sisa+=kolSisa(b);o.n++});
  var bc=[{k:'n',l:'KOL / affiliate',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama)+'</b><br><small class="dim">'+esc(x.kode)+'</small>'}},{k:'c',l:'Transaksi',al:'r',n:1,v:function(x){return x.n}},{k:'b',l:'Total biaya',al:'r',n:1,v:function(x){return x.biaya},f:function(x){return rp(x.biaya)}},{k:'s',l:'Belum dibayar',al:'r',n:1,v:function(x){return x.sisa},f:function(x){return x.sisa>0?'<b style="color:var(--warn)">'+rp(x.sisa)+'</b>':'-'}}];
  var bt='<section class="card s12"><h2>Biaya per KOL dan affiliate ('+esc(periodName())+')</h2>'+table('koldash',bc,Object.keys(by).map(function(k){return by[k]}),{empty:'Belum ada biaya pada periode ini. Catat di Biaya dan Pembayaran.'})+'<p class="hint" style="margin-top:8px">Biaya manual dijurnal ke akun 6830, 6840, atau 6850 dan masuk Laba Rugi. Komisi affiliate dari import marketplace dijurnal lewat Marketplace > Jurnal Marketplace (akun 6840).</p></section>';
  return'<div class="grid">'+kolMissingBanner()+kolColBanner()+kp+tind+rank+trend+plat+bt+'</div>';
}
/* ---------- Data KOL (diperluas) ---------- */
function viewKolData(){
  var opt=function(a){return a.map(function(x){return'<option>'+esc(x)+'</option>'}).join('')};
  var form=formCard('kolDataForm','Tambah KOL atau affiliate',
    inp('kdNama','Nama','required autocomplete="off"','wide')+sel('kdTipe','Tipe',opt(KOL_TIPE))+sel('kdPlat','Platform utama',opt(KOL_PLAT))+inp('kdAkun','Akun sosmed / username','autocomplete="off"')+inp('kdLink','Link profil','autocomplete="off"')+
    inp('kdFol','Jumlah followers','type="number" min="0" step="1"')+inp('kdEr','Engagement rate (%)','type="number" min="0" step="0.1"')+inp('kdNiche','Niche / kategori (mis. beauty, kuliner)','autocomplete="off"')+inp('kdKota','Kota','autocomplete="off"')+
    inp('kdHp','No HP / WhatsApp','autocomplete="off"')+inp('kdMgr','Manajer / agensi','autocomplete="off"')+inp('kdRek','Rekening (bank, nomor, atas nama)','autocomplete="off"','wide')+inp('kdNpwp','NPWP (bila ada)','autocomplete="off"')+
    inp('kdKm','Kontrak mulai','type="date"')+inp('kdKa','Kontrak berakhir','type="date"')+sel('kdRate','Rating internal','<option value="">Belum dinilai</option>'+[5,4,3,2,1].map(function(n){return'<option value="'+n+'">'+n+' dari 5</option>'}).join(''))+
    inp('kdFee','Tarif fee standar (Rp)','type="number" min="0" step="1" value="0"')+inp('kdKom','Komisi (% dari penjualan)','type="number" min="0" step="0.1" value="0"')+inp('kdRef','Kode referral / voucher','autocomplete="off"')+inp('kdCat','Catatan','autocomplete="off"','wide'),
    'Simpan','Tier otomatis dari followers: Nano (di bawah 10 rb), Micro (10 rb), Mid (100 rb), Macro (500 rb), Mega (1 jt ke atas). Tarif dan komisi hanya acuan; nilai sebenarnya diisi per kampanye.','s12');
  var cols=[{k:'k',l:'Kode',v:function(x){return x.kode},nw:1},{k:'n',l:'Nama',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama)+'</b><br><small class="dim">'+esc(x.akun||'')+(x.niche?' | '+esc(x.niche):'')+'</small>'}},{k:'t',l:'Tipe',v:function(x){return x.tipe}},{k:'p',l:'Platform',v:function(x){return x.platform}},
    {k:'fo',l:'Followers',al:'r',n:1,v:function(x){return x.followers||0},f:function(x){return x.followers?kolFollowers(x.followers)+'<br><small class="dim">'+kolTier(x.followers)+'</small>':'-'}},{k:'er',l:'Engagement',al:'r',n:1,v:function(x){return x.er||0},f:function(x){return x.er?dec(x.er)+'%':'-'}},
    {k:'f',l:'Tarif fee',al:'r',n:1,v:function(x){return x.tarifFee},f:function(x){return rp(x.tarifFee||0)}},{k:'km',l:'Komisi',al:'r',n:1,v:function(x){return x.komisi},f:function(x){return dec(x.komisi||0)+'%'}},
    {k:'ko',l:'Kontrak',v:function(x){return x.kAkhir?+x.kAkhir:0},f:function(x){var c=kolKontrak(x);return c.c?chip(c.t,c.c):'-'}},{k:'rt',l:'Rating',v:function(x){return x.rating||0},f:function(x){return kolStars(x.rating)}},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return chip(x.status||'Aktif',String(x.status||'Aktif').toLowerCase()==='nonaktif'?'warn':'ok')}},editCol('KolData')];
  return'<div class="grid">'+kolMissingBanner()+kolColBanner()+form+'<section class="card s12"><h2>Daftar KOL dan affiliate</h2>'+table('koldata',cols,kD('koldata'),{empty:'Belum ada data.'})+'<p class="hint" style="margin-top:8px">Klik Ubah untuk memperbarui profil, memperpanjang kontrak, mengganti rating, atau menonaktifkan KOL.</p></section></div>';
}
function onKolData(){
  var nama=v('kdNama').trim();if(!nama)return fail('kolDataForm','Isi nama.');
  if(!mkReady('kolDataForm',['KolData']))return;
  if(!kolColOk('kolDataForm',['KolData']))return;
  if(kD('koldata').some(function(x){return String(x.nama).toLowerCase()===nama.toLowerCase()}))return fail('kolDataForm','Nama itu sudah ada.');
  var km=pdate(v('kdKm')),ka=pdate(v('kdKa'));if(km&&ka&&ka<km)return fail('kolDataForm','Kontrak berakhir tidak boleh sebelum kontrak mulai.');
  var rt=Math.max(0,Math.min(5,Math.round(num(v('kdRate')))));
  commit('kolDataForm',{appends:[['KolData',[{kode:nextNo(kD('koldata'),'kode','KOL-',3),nama:nama,tipe:v('kdTipe'),platform:v('kdPlat'),akun:v('kdAkun').trim(),hp:v('kdHp').trim(),rek:v('kdRek').trim(),npwp:v('kdNpwp').trim(),tarifFee:Math.max(0,Math.round(num(v('kdFee')))),komisi:Math.max(0,parseFloat(v('kdKom'))||0),ref:v('kdRef').trim(),status:'Aktif',cat:v('kdCat').trim(),followers:Math.max(0,Math.round(num(v('kdFol')))),er:Math.max(0,parseFloat(v('kdEr'))||0),niche:v('kdNiche').trim(),kota:v('kdKota').trim(),kMulai:km,kAkhir:ka,link:v('kdLink').trim(),manajer:v('kdMgr').trim(),rating:rt}]]],ok:nama+' tersimpan.'});
}
/* ---------- Profil KOL ---------- */
S.kolSel=S.kolSel||'';
function viewKolProfil(){
  var list=kD('koldata'),cur=list.find(function(x){return x.kode===S.kolSel})||list[0];
  var pilih='<section class="card s12"><div class="form-grid">'+sel('kolSel','Pilih KOL atau affiliate',list.map(function(k){return'<option value="'+esc(k.kode)+'"'+(cur&&cur.kode===k.kode?' selected':'')+'>'+esc(k.nama)+' ('+esc(k.tipe||'')+')</option>'}).join(''),'wide')+'</div></section>';
  if(!cur)return'<div class="grid">'+kolMissingBanner()+'<section class="card s12"><h2>Profil KOL</h2><p class="hint">Belum ada KOL. Tambahkan dulu di menu Data KOL.</p></section></div>';
  var r=range(),K=kD('kolkamp').filter(function(k){return k.kode===cur.kode}),Kp=K.filter(function(k){return k.status!=='Batal'}),B=kD('kolbiaya').filter(function(b){return b.kode===cur.kode});
  var tb=sum(B,function(b){return b.jumlah}),om=sum(Kp,function(k){return k.omzet||0}),bk=sum(Kp,kolBiayaKamp),mm=kolMargin(),hut=sum(B,kolSisa),dib=sum(B,function(b){return b.dibayar||0}),roi=bk>0?(om*mm-bk)/bk:0,kt=kolKontrak(cur);
  var head='<section class="card s12"><div class="cardhead ctl"><h2>'+esc(cur.nama)+' <small class="dim">'+esc(cur.kode)+'</small></h2><div>'+chip(cur.status||'Aktif',String(cur.status||'Aktif').toLowerCase()==='nonaktif'?'warn':'ok')+' '+(cur.followers?chip(kolTier(cur.followers)+' ('+kolFollowers(cur.followers)+')',''):'')+'</div></div>'+
    '<div class="tbl"><table><tbody>'+[['Tipe / platform',esc((cur.tipe||'-')+' / '+(cur.platform||'-'))],['Akun sosmed',cur.link?'<a href="'+esc(cur.link)+'" target="_blank" rel="noopener noreferrer">'+esc(cur.akun||cur.link)+'</a>':esc(cur.akun||'-')],['Niche / kota',esc((cur.niche||'-')+' / '+(cur.kota||'-'))],['Engagement',cur.er?dec(cur.er)+'%':'-'],['Rating',kolStars(cur.rating)],['Kontrak',cur.kMulai||cur.kAkhir?esc((cur.kMulai?fd(cur.kMulai):'-')+' s.d. '+(cur.kAkhir?fd(cur.kAkhir):'-'))+' '+(kt.c?chip(kt.t,kt.c):''):'-'],['Kontak',esc((cur.hp||'-')+(cur.manajer?' | Manajer: '+cur.manajer:''))],['Rekening',esc(cur.rek||'-')],['NPWP',esc(cur.npwp||'-')],['Tarif fee / komisi',rp(cur.tarifFee||0)+' / '+dec(cur.komisi||0)+'%'],['Kode referral',esc(cur.ref||'-')],['Catatan',esc(cur.cat||'-')]].map(function(x){return'<tr><td style="width:32%">'+x[0]+'</td><td>'+x[1]+'</td></tr>'}).join('')+'</tbody></table></div><div style="margin-top:10px">'+dlBtns('kolprofilrpt')+'</div></section>';
  var kp='<div class="s12"><div class="kpis">'+kpi('Kampanye',nf.format(Kp.length),'<span>'+nf.format(K.length-Kp.length)+' dibatalkan</span>')+kpi('Total biaya dicatat',rp(tb),'<span>Dibayar '+rpShort(dib)+'</span>')+kpi('Belum dibayar',rp(hut),'<span>Hutang ke KOL</span>',hut>0)+kpi('Omzet hasil',rp(om),'<span>ROAS '+(bk>0?dec(om/bk)+'x':'-')+'</span>')+kpi('ROI (laba kotor)',bk>0?dec(roi*100)+'%':'-','<span>Margin '+dec(mm*100)+'%</span>',bk>0&&roi<0)+'</div></div>';
  var kc=[{k:'no',l:'Kampanye',v:function(x){return x.no},f:function(x){return'<b>'+esc(x.kampanye)+'</b><br><small class="dim">'+esc(x.no)+' | '+esc(fd(x.tgl))+'</small>'}},{k:'s',l:'Status',v:function(x){return x.status},f:function(x){return kolStChip(x.status)}},{k:'b',l:'Biaya',al:'r',n:1,v:function(x){return kolBiayaKamp(x)},f:function(x){return rp(kolBiayaKamp(x))}},{k:'o',l:'Omzet',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return x.omzet?rp(x.omzet):'-'}},{k:'rs',l:'ROAS',al:'r',n:1,v:function(x){return kolKampStat(x).roas},f:function(x){return x.omzet?dec(kolKampStat(x).roas)+'x':'-'}},{k:'v',l:'Views',al:'r',n:1,v:function(x){return x.views||0},f:function(x){return x.views?nf.format(x.views):'-'}},{k:'p',l:'Pesanan',al:'r',n:1,v:function(x){return x.pesanan||0},f:function(x){return x.pesanan?nf.format(x.pesanan):'-'}}];
  var bc=[{k:'t',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No',v:function(x){return x.no},nw:1},{k:'j',l:'Jenis',v:function(x){return x.jenis}},{k:'b',l:'Bruto',al:'r',n:1,v:function(x){return x.jumlah},f:function(x){return rp(x.jumlah)}},{k:'d',l:'Dibayar',al:'r',n:1,v:function(x){return x.dibayar},f:function(x){return rp(x.dibayar||0)}},{k:'s',l:'Sisa',al:'r',n:1,v:function(x){return kolSisa(x)},f:function(x){return kolSisa(x)>0.5?'<b style="color:var(--warn)">'+rp(kolSisa(x))+'</b>':chip('Lunas','ok')}}];
  return'<div class="grid">'+kolMissingBanner()+kolColBanner()+pilih+head+kp+'<section class="card s12"><h2>Kampanye</h2>'+table('kolprofk',kc,K.slice().sort(function(a,b){return b.tgl-a.tgl}),{empty:'Belum ada kampanye untuk KOL ini.'})+'</section><section class="card s12"><h2>Riwayat biaya dan pembayaran</h2>'+table('kolprofb',bc,B.slice().sort(function(a,b){return b.tgl-a.tgl}),{empty:'Belum ada biaya.'})+'</section></div>';
}
document.addEventListener('change',function(e){var t=e.target;if(t&&t.id==='kolSel'){S.kolSel=t.value;renderView()}});
function kolStChip(st){st=st||'Rencana';return chip(st,st==='Selesai'?'ok':st==='Batal'?'crit':st==='Tayang'?'ok':'warn')}
/* ---------- Kampanye (diperluas) ---------- */
function viewKolKamp(){
  var br=(S.data.brand||[]).map(function(b){return'<option value="'+esc(b.nama)+'">'}).join('');
  var op=function(a){return a.map(function(x){return'<option>'+esc(x)+'</option>'}).join('')};
  var form=formCard('kolKampForm','Buat kampanye atau kontrak',
    sel('kkKol','KOL / affiliate',kolOpts(),'wide')+inp('kkNama','Nama kampanye','required autocomplete="off"','wide')+inp('kkMulai','Mulai','type="date" required value="'+iso(TODAY)+'"')+inp('kkSelesai','Selesai','type="date"')+
    '<label for="kkBrand">Brand<input id="kkBrand" list="kkBrandL" autocomplete="off"><datalist id="kkBrandL">'+br+'</datalist></label>'+sel('kkPlat','Platform tayang',op(KOL_PLAT))+sel('kkKonten','Jenis konten',op(KOL_KONTEN))+inp('kkDeliv','Deliverable (mis. 3 video, 5 story)','autocomplete="off"')+
    inp('kkFee','Fee tetap (Rp)','type="number" min="0" step="1" value="0"')+inp('kkKom','Komisi (%)','type="number" min="0" step="0.1" value="0"')+inp('kkSampel','Nilai sampel produk (Rp)','type="number" min="0" step="1" value="0"')+inp('kkVoucher','Kode voucher / referral kampanye','autocomplete="off"')+inp('kkLink','Link brief','autocomplete="off"','wide'),
    'Simpan kampanye','Kontrak hanya mencatat kesepakatan. Biaya baru masuk jurnal setelah dicatat di Biaya dan Pembayaran. Fee, komisi, dan sampel diisi otomatis dari data KOL bila dikosongkan.','s12');
  var upd=formCard('kolKampUpd','Perbarui status dan hasil kampanye',
    sel('kuNo','Kampanye',kD('kolkamp').map(function(k){return'<option value="'+esc(k.no)+'">'+esc(k.no)+' - '+esc(k.kampanye)+' ('+esc(k.nama)+')</option>'}).join(''),'wide')+sel('kuSt','Status',KOL_ST.map(function(s){return'<option>'+s+'</option>'}).join(''))+inp('kuTayang','Tanggal tayang','type="date"')+inp('kuLink','Link konten tayang','autocomplete="off"','wide')+
    inp('kuOm','Omzet hasil (Rp)','type="number" min="0" step="1"')+inp('kuPes','Jumlah pesanan','type="number" min="0" step="1"')+inp('kuVw','Views','type="number" min="0" step="1"')+inp('kuKl','Klik','type="number" min="0" step="1"')+inp('kuLk','Likes','type="number" min="0" step="1"')+inp('kuKm','Komentar','type="number" min="0" step="1"')+inp('kuSh','Share','type="number" min="0" step="1"'),
    'Perbarui','Kolom yang dikosongkan tidak diubah. Dari views, klik, dan pesanan dihitung CPM, CPC, CPA, engagement, CTR, dan konversi.','s12');
  var K=kD('kolkamp'),jl=K.filter(function(k){return k.status==='Tayang'||k.status==='Konten Review'||k.status==='Brief Dikirim'}).length;
  var kp='<div class="s12"><div class="kpis">'+kpi('Total kampanye',nf.format(K.length),'<span>'+nf.format(K.filter(function(k){return k.status==='Selesai'}).length)+' selesai</span>')+kpi('Sedang berjalan',nf.format(jl),'<span>Brief, review, atau tayang</span>')+kpi('Total biaya kampanye',rp(sum(K.filter(function(k){return k.status!=='Batal'}),kolBiayaKamp)),'<span>Fee + sampel + komisi</span>')+kpi('Omzet hasil',rp(sum(K,function(k){return k.omzet||0})),'<span>Yang sudah diisi</span>')+'</div></div>';
  var cols=[{k:'no',l:'No',v:function(x){return x.no},nw:1},{k:'k',l:'Kampanye',v:function(x){return x.kampanye},f:function(x){return'<b>'+esc(x.kampanye)+'</b><br><small class="dim">'+esc(x.nama)+(x.brand?' | '+esc(x.brand):'')+(x.konten?' | '+esc(x.konten):'')+'</small>'}},{k:'t',l:'Periode',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))+(x.selesai?' s.d. '+esc(fd(x.selesai)):'')}},
    {k:'b',l:'Biaya',al:'r',n:1,v:function(x){return kolBiayaKamp(x)},f:function(x){return rp(kolBiayaKamp(x))+'<br><small class="dim">fee '+rpShort(x.fee||0)+(x.komisi?' + '+dec(x.komisi)+'%':'')+'</small>'}},{k:'o',l:'Omzet',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return x.omzet?rp(x.omzet):'-'}},
    {k:'rs',l:'ROAS',al:'r',n:1,v:function(x){return kolKampStat(x).roas},f:function(x){return x.omzet?dec(kolKampStat(x).roas)+'x':'-'}},{k:'cp',l:'CPA',al:'r',n:1,v:function(x){return kolKampStat(x).cpa},f:function(x){var c=kolKampStat(x).cpa;return c?rp(c):'-'}},
    {k:'m',l:'Metrik',ns:1,v:function(){return 0},f:function(x){var s=kolKampStat(x);return x.views?'<small>'+nf.format(x.views)+' views<br>ER '+dec(s.er)+'% | CTR '+dec(s.ctr)+'%'+(x.klik&&x.pesanan?'<br>Konversi '+dec(s.cv)+'%':'')+'</small>':'-'}},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return kolStChip(x.status)+(x.linkKonten?'<br><a href="'+esc(x.linkKonten)+'" target="_blank" rel="noopener noreferrer"><small>Lihat konten</small></a>':'')}},editCol('KolKampanye')];
  return'<div class="grid">'+kolMissingBanner()+kolColBanner()+kp+form+upd+'<section class="card s12"><h2>Daftar kampanye</h2>'+table('kolkamp',cols,K.slice().sort(function(a,b){return b.tgl-a.tgl}),{empty:'Belum ada kampanye.'})+'<p class="hint" style="margin-top:8px">CPA = biaya kampanye dibagi jumlah pesanan. ER = (likes + komentar + share) dibagi views. CTR = klik dibagi views. Konversi = pesanan dibagi klik.</p></section></div>';
}
function onKolKamp(){
  var kode=v('kkKol'),k=kolBy(kode),nama=v('kkNama').trim(),tgl=pdate(v('kkMulai')),sel_=pdate(v('kkSelesai'));
  if(!k||!nama||!tgl)return fail('kolKampForm','Pilih KOL dan isi nama kampanye serta tanggal mulai.');
  if(sel_&&sel_<tgl)return fail('kolKampForm','Tanggal selesai tidak boleh sebelum tanggal mulai.');
  if(!mkReady('kolKampForm',['KolKampanye']))return;
  if(!kolColOk('kolKampForm',['KolKampanye']))return;
  var fee=v('kkFee')===''?0:Math.max(0,Math.round(num(v('kkFee')))),kom=v('kkKom')===''?0:Math.max(0,parseFloat(v('kkKom'))||0);
  if(!fee&&k.tarifFee)fee=k.tarifFee;if(!kom&&k.komisi)kom=k.komisi;
  commit('kolKampForm',{appends:[['KolKampanye',[{no:nextNo(kD('kolkamp'),'no','KMP-'+TODAY.getFullYear()+'-',3),tgl:tgl,selesai:sel_,kode:kode,nama:k.nama,brand:v('kkBrand').trim(),kampanye:nama,deliv:v('kkDeliv').trim(),fee:fee,komisi:kom,sampel:Math.max(0,Math.round(num(v('kkSampel')))),omzet:0,status:'Rencana',link:v('kkLink').trim(),cat:'',tayang:null,konten:v('kkKonten'),platform:v('kkPlat'),views:0,likes:0,komen:0,share:0,klik:0,pesanan:0,voucher:v('kkVoucher').trim(),linkKonten:''}]]],ok:'Kampanye tersimpan'+((fee||kom)?' (fee '+rp(fee)+', komisi '+dec(kom)+'%).':'.')});
}
function onKolKampUpd(){
  var k=kD('kolkamp').find(function(x){return x.no===v('kuNo')});if(!k)return fail('kolKampUpd','Pilih kampanye.');
  if(!mkReady('kolKampUpd',['KolKampanye']))return;
  var needNew=['kuTayang','kuLink','kuPes','kuVw','kuKl','kuLk','kuKm','kuSh'].some(function(i){return v(i)!==''});
  if(needNew&&!kolColOk('kolKampUpd',['KolKampanye']))return;
  var U=function(f,val){return{sheet:'KolKampanye',obj:k,field:f,value:val}},ups=[U('status',v('kuSt'))],n=function(id){return Math.max(0,Math.round(num(v(id))))};
  if(v('kuOm')!=='')ups.push(U('omzet',n('kuOm')));
  if(v('kuTayang')!=='')ups.push(U('tayang',pdate(v('kuTayang'))));
  if(v('kuLink').trim()!=='')ups.push(U('linkKonten',v('kuLink').trim()));
  [['kuPes','pesanan'],['kuVw','views'],['kuKl','klik'],['kuLk','likes'],['kuKm','komen'],['kuSh','share']].forEach(function(p){if(v(p[0])!=='')ups.push(U(p[1],n(p[0])))});
  if(v('kuSt')==='Tayang'&&v('kuTayang')===''&&!k.tayang&&!nxColMissing('KolKampanye'))ups.push(U('tayang',TODAY));
  commit('kolKampUpd',{updates:ups,ok:'Kampanye '+k.no+' diperbarui.'});
}
/* ---------- Biaya: komisi otomatis dan kuitansi ---------- */
function kolAutoKomisi(){
  if(v('kbJenis')!=='Komisi Penjualan')return;
  var kp=kD('kolkamp').find(function(x){return x.no===v('kbKamp')});if(!kp||!(kp.omzet>0))return;
  var sudah=sum(kD('kolbiaya').filter(function(b){return b.kampanye===kp.no&&b.jenis==='Komisi Penjualan'}),function(b){return b.jumlah});
  var tot=Math.round(kp.omzet*(kp.komisi||0)/100),sisa=Math.max(0,tot-sudah),el=$('kbJml');
  if(el&&sisa>0){el.value=sisa;kolPphSaran();var h=$('kbKet');if(h&&!h.value)h.value='Komisi '+dec(kp.komisi||0)+'% x omzet '+rp(kp.omzet)+(sudah?' (sisa setelah '+rp(sudah)+' dicatat)':'')}
}
document.addEventListener('change',function(e){var t=e.target;if(t&&(t.id==='kbKamp'||t.id==='kbJenis'))kolAutoKomisi()});
function kolKuitansiPdf(no){
  var b=kD('kolbiaya').find(function(x){return x.no===no});if(!b)throw new Error('Biaya tidak ditemukan');
  var k=kolBy(b.kode)||{nama:b.nama,rek:'',npwp:''},pdf=makePdf(),M=44,CW=pdf.W-2*M,NAVY=[0.08,0.12,0.25],INK=[0.07,0.1,0.14],GRAY=[0.42,0.46,0.5],WHITE=[1,1,1],FILL=[0.95,0.97,0.98],y=40;
  pdf.addPage();pdf.rect(M,y-8,CW,34,NAVY);pdf.text(M+12,y+13,S.company||'',{size:12,bold:true,color:WHITE,maxW:CW-24-190});pdf.text(M+CW-10,y+13,'BUKTI PEMBAYARAN KOL / AFFILIATE',{size:10,bold:true,color:WHITE,align:'r'});
  y+=52;
  var rows=[['No. bukti',b.no],['Tanggal biaya',fd(b.tgl)],['Dibayarkan kepada',k.nama||b.nama],['Rekening',k.rek||'-'],['NPWP',k.npwp||'-'],['Jenis biaya',b.jenis],['Kampanye',b.kampanye||'-'],['Keterangan',b.ket||'-'],['No. jurnal',b.jr||'-']];
  rows.forEach(function(r,i){if(i%2)pdf.rect(M,y-10,CW,17,FILL);pdf.text(M+8,y+2,r[0],{size:9,color:GRAY});pdf.text(M+150,y+2,String(r[1]),{size:9.5,bold:true,color:INK,maxW:CW-160});y+=17});
  y+=12;pdf.rect(M,y,CW,18,NAVY);pdf.text(M+8,y+12,'Rincian',{size:8.5,bold:true,color:WHITE});pdf.text(M+CW-8,y+12,'Jumlah (Rp)',{size:8.5,bold:true,color:WHITE,align:'r'});y+=18;
  var net=b.jumlah-(b.pphJml||0),L=[['Jumlah bruto',b.jumlah],[(b.pph?b.pph+' dipotong':'Pajak dipotong'),-(b.pphJml||0)],['Jumlah neto yang menjadi hak penerima',net],['Sudah dibayar',b.dibayar||0],['Sisa yang belum dibayar',kolSisa(b)]];
  L.forEach(function(r,i){if(i%2)pdf.rect(M,y,CW,17,FILL);pdf.text(M+8,y+12,r[0],{size:9,bold:i===2||i===4,color:INK});pdf.text(M+CW-8,y+12,(r[1]<0?'- ':'')+fmtN(Math.abs(r[1])),{size:9,bold:i===2||i===4,color:INK,align:'r'});y+=17});
  y+=10;wrapText('Terbilang (neto): '+terbilang(net),CW,8.5,false).slice(0,2).forEach(function(l){pdf.text(M,y,l,{size:8.5,color:GRAY});y+=11});
  y+=24;pdf.text(M,y,'Dibuat oleh',{size:9,color:GRAY});pdf.text(M+CW/2,y,'Diterima oleh',{size:9,color:GRAY});y+=56;pdf.line(M,y,M+150,y,.5,GRAY);pdf.line(M+CW/2,y,M+CW/2+150,y,.5,GRAY);y+=12;pdf.text(M,y,(S.auth&&S.auth.name)||'',{size:9,color:INK});pdf.text(M+CW/2,y,k.nama||b.nama,{size:9,color:INK});
  return pdf.finish();
}
async function kolPrintKui(no){var d;try{d=kolKuitansiPdf(no)}catch(e){toast('Bukti gagal disusun: '+shortMsg(e&&e.message),true);return}await nxSave('BuktiKOL_'+String(no).replace(/[^A-Za-z0-9_-]/g,'')+'.pdf',d,'Cetak bukti pembayaran KOL')}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-kol-kui]');if(b)kolPrintKui(b.getAttribute('data-kol-kui'))});
/* ---------- Laporan profil dan peringkat ---------- */
function rKolProfil(D,o){
  var kd=(D.koldata||[]).find(function(x){return x.kode===S.kolSel})||(D.koldata||[])[0];
  var rep=R('kolprofilrpt','Profil dan Riwayat KOL',kd?kd.nama+' ('+kd.kode+')':'');rep.divisi='Marketing';
  if(!kd){rep.sections.push(SEC('Profil',['Keterangan'],['l'],[8],[{c:['Belum ada data KOL.']}]));return rep}
  var kt=kolKontrak(kd);
  rep.sections.push(SEC('Profil',['Keterangan','Isi'],['l','l'],[3,6],[['Tipe / platform',(kd.tipe||'-')+' / '+(kd.platform||'-')],['Akun',kd.akun||'-'],['Followers / engagement',(kd.followers?nf.format(kd.followers)+' ('+kolTier(kd.followers)+')':'-')+' / '+(kd.er?dec(kd.er)+'%':'-')],['Niche / kota',(kd.niche||'-')+' / '+(kd.kota||'-')],['Kontrak',(kd.kMulai?fd(kd.kMulai):'-')+' s.d. '+(kd.kAkhir?fd(kd.kAkhir):'-')+(kt.c?' ('+kt.t+')':'')],['Rating',kd.rating?kd.rating+' dari 5':'-'],['Tarif fee / komisi',fmtN(kd.tarifFee||0)+' / '+dec(kd.komisi||0)+'%'],['Rekening',kd.rek||'-']].map(function(x){return{c:x}})));
  var K=(D.kolkamp||[]).filter(function(k){return k.kode===kd.kode}).sort(function(a,b){return a.tgl-b.tgl});
  rep.sections.push(SEC('Kampanye',['Mulai','Kampanye','Status','Biaya','Omzet','ROAS','Pesanan'],['l','l','l','r','r','r','r'],[1.6,3.2,1.6,1.9,1.9,1,1.2],K.map(function(k){var s=kolKampStat(k);return{c:[fd(k.tgl),k.kampanye,k.status||'Rencana',fmtN(s.biaya),fmtN(k.omzet||0),k.omzet?dec(s.roas)+'x':'-',fmtN(k.pesanan||0)]}})));
  var B=(D.kolbiaya||[]).filter(function(b){return b.kode===kd.kode}).sort(function(a,b){return a.tgl-b.tgl}),tb=0,td=0,ts=0;
  var br=B.map(function(b){tb+=b.jumlah;td+=b.dibayar||0;ts+=kolSisa(b);return{c:[fd(b.tgl),b.no,b.jenis,fmtN(b.jumlah),fmtN(b.pphJml||0),fmtN(b.dibayar||0),fmtN(kolSisa(b))]}});
  br.push({c:['Total','','',fmtN(tb),'',fmtN(td),fmtN(ts)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Biaya dan pembayaran',['Tanggal','No','Jenis','Bruto','PPh','Dibayar','Sisa'],['l','l','l','r','r','r','r'],[1.6,1.9,2.6,1.9,1.4,1.9,1.9],br));
  rep.notes.push('KOL yang ditampilkan adalah yang dipilih di menu KOL dan Affiliate > Profil KOL.');
  return rep;
}
function rKolRank(D,o){
  var rep=R('kolrankrpt','Peringkat Performa KOL (ROI)',perLabel(o));rep.divisi='Marketing';
  var mm=kolMargin(),by={};
  (D.kolkamp||[]).filter(function(k){return rxIn(k.tgl,o)&&k.status!=='Batal'}).forEach(function(k){var s=kolKampStat(k),e=by[k.kode]||(by[k.kode]={nama:k.nama,n:0,b:0,o:0,p:0,v:0});e.n++;e.b+=s.biaya;e.o+=k.omzet||0;e.p+=k.pesanan||0;e.v+=k.views||0});
  var L=Object.keys(by).map(function(k){var e=by[k];e.roi=e.b>0?(e.o*mm-e.b)/e.b:0;return e}).sort(function(a,b){return b.roi-a.roi});
  rep.sections.push(SEC('Peringkat',['No','KOL','Kampanye','Biaya','Omzet','ROAS','Biaya/pesanan','ROI','Penilaian'],['l','l','r','r','r','r','r','r','l'],[0.8,3,1.4,1.9,1.9,1.1,1.9,1.3,1.6],L.map(function(e,i){return{c:[String(i+1),e.nama,String(e.n),fmtN(e.b),fmtN(e.o),e.b?dec(e.o/e.b)+'x':'-',e.p?fmtN(e.b/e.p):'-',dec(e.roi*100)+'%',e.roi>=1?'Bintang':e.roi>=0.3?'Baik':e.roi>=0?'Tipis':'Evaluasi']}})));
  rep.notes.push('ROI = (omzet x margin kotor '+dec(mm*100)+'% - biaya) / biaya. Biaya = fee + sampel + komisi persen dari omzet.');
  return rep;
}
rxAdd('kolprofilrpt','Profil dan Riwayat KOL','Marketing','KOL dan Affiliate','Profil, kontrak, kampanye, dan riwayat pembayaran untuk KOL yang dipilih.',rKolProfil);
rxAdd('kolrankrpt','Peringkat Performa KOL (ROI)','Marketing','KOL dan Affiliate','Peringkat KOL menurut ROI, ROAS, dan biaya per pesanan.',rKolRank);
VIEWS.koldash=viewKolDash;VIEWS.koldata=viewKolData;VIEWS.kolkamp=viewKolKamp;VIEWS.kolbiaya=viewKolBiaya;VIEWS.kolprofil=viewKolProfil;
