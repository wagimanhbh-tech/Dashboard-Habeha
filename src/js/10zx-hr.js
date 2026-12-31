/* ===== Divisi HR Generalist: ringkasan HR, cuti dan izin (persetujuan atasan/HR), rekrutmen ===== */
var HR_SHEETS=['CutiIzin','Rekrutmen'],HR_JENIS=['Cuti Tahunan','Cuti Sakit','Izin','Cuti Melahirkan','Cuti Penting (keluarga)','Dinas Luar'],HR_JATAH=12,HR_TAHAP=['Screening','Interview HR','Interview User','Offering','Diterima','Ditolak'],HR_KONTRAK=['Tetap','PKWT (kontrak)','Probation','Magang','Freelance'];
function hrCuti(){return S.data.cutiizin||[]}
function hrRek(){return S.data.rekrutmen||[]}
function hrBanner(){return nxBanner(HR_SHEETS,'HR Generalist')||(nxColMissing('Karyawan')?nxColBanner('Karyawan','Data HR (tanggal lahir, jenis kontrak, akhir kontrak) memakai kolom baru di sheet Karyawan.'):'')}
function hrIsHr(){var A=access();return!!A.admin||/hr/i.test(A.peran||'')||!!access().hrFull}
function hrMe(){try{return stMe()}catch(e){return null}}
function hrCan(c){var m=hrMe(),k=kryOf(c.nik);return hrIsHr()||!!(m&&k&&k.atasan&&k.atasan===m.nik)}
function hrSisaCuti(nik,th){
  th=th||TODAY.getFullYear();
  var used=sumArr(hrCuti().filter(function(c){return c.nik===nik&&c.jenis==='Cuti Tahunan'&&c.status==='Disetujui'&&c.mulai&&c.mulai.getFullYear()===th}),function(c){return+c.hari||0});
  return{jatah:HR_JATAH,pakai:used,sisa:HR_JATAH-used};
}
function hrDue(){
  var m=hrMe(),wait=hrCuti().filter(function(c){return c.status==='Diajukan'&&hrCan(c)&&(!m||c.nik!==m.nik)}),
    kon=hrIsHr()?hrKontrakSoon(30):[];
  return{wait:wait,kon:kon};
}
function hrKontrakSoon(days){return kryAktif().filter(function(k){return k.kontrakakhir&&diffDays(k.kontrakakhir,TODAY)<=days&&diffDays(k.kontrakakhir,TODAY)>=-30}).sort(function(a,b){return a.kontrakakhir-b.kontrakakhir})}
function hrStChip(c){return chip(c.status,c.status==='Disetujui'?'ok':c.status==='Ditolak'?'crit':'warn')}
function hrDateRange(c){return c.mulai?fd(c.mulai)+(c.selesai&&c.selesai-c.mulai?' s.d. '+fd(c.selesai):''):''}
function viewHrDash(){
  var K=kryAktif(),lowong=(S.data.karyawan||[]).filter(function(x){return x.status==='Lowong'}),mo=TODAY.getMonth();
  var ultah=K.filter(function(k){return k.lahir&&k.lahir.getMonth()===mo}).sort(function(a,b){return a.lahir.getDate()-b.lahir.getDate()});
  var kon=hrKontrakSoon(60),wait=hrCuti().filter(function(c){return c.status==='Diajukan'}),cutiNow=hrCuti().filter(function(c){return c.status==='Disetujui'&&c.mulai&&c.selesai&&c.mulai<=TODAY&&c.selesai>=TODAY});
  var kp='<div class="kpis">'+kpi('Karyawan aktif',String(K.length),'<span>'+lowong.length+' posisi lowong</span>')+kpi('Kontrak segera berakhir',String(kon.length),'<span>dalam 60 hari</span>',kon.length>0)+kpi('Cuti menunggu',String(wait.length),'<span>belum diputuskan</span>',wait.length>0)+kpi('Sedang cuti/izin',String(cutiNow.length),'<span>hari ini</span>')+kpi('Ulang tahun bulan ini',String(ultah.length),'')+'</div>';
  var byT={};K.forEach(function(k){var t=k.tim||'(belum ada tim)';byT[t]=(byT[t]||0)+1});
  var tim=Object.keys(byT).sort(function(a,b){return byT[b]-byT[a]}).map(function(t){return'<tr><td>'+esc(t)+'</td><td class="r">'+byT[t]+'</td></tr>'}).join('');
  var byK={};K.forEach(function(k){var t=k.kontrak||'(belum diisi)';byK[t]=(byK[t]||0)+1});
  var kt=Object.keys(byK).map(function(t){return'<tr><td>'+esc(t)+'</td><td class="r">'+byK[t]+'</td></tr>'}).join('');
  var konL=kon.length?'<ul class="aglist">'+kon.map(function(k){var d=diffDays(k.kontrakakhir,TODAY);return'<li class="agi"><div class="a"><b>'+esc(k.nama)+'</b> '+chip(d<0?'Lewat '+(-d)+' hari':d+' hari lagi',d<=14?'crit':'warn')+'<br><span class="dim">'+esc((k.jabatan||'-')+' · '+(k.kontrak||'')+' · berakhir '+fd(k.kontrakakhir))+'</span></div></li>'}).join('')+'</ul>':'<p class="empty">Tidak ada kontrak yang akan berakhir dalam 60 hari.</p>';
  var ulL=ultah.length?'<ul class="aglist">'+ultah.map(function(k){return'<li class="agi"><div class="a"><b>'+esc(k.nama)+'</b> <span class="dim">'+k.lahir.getDate()+' '+['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][mo]+'</span></div></li>'}).join('')+'</ul>':'<p class="empty">Belum ada data tanggal lahir bulan ini.</p>';
  var form=formCard('hrDataForm','Data HR karyawan',
    sel('hdNik','Karyawan','<option value="">Pilih karyawan</option>'+K.map(function(k){return'<option value="'+esc(k.nik)+'">'+esc(k.nama)+'</option>'}).join(''),'wide')+
    inp('hdLahir','Tanggal lahir','type="date"')+sel('hdKon','Jenis kontrak','<option value="">(tidak diubah)</option>'+HR_KONTRAK.map(function(j){return'<option>'+j+'</option>'}).join(''))+inp('hdAkhir','Kontrak berakhir','type="date"'),
    'Simpan data HR','Dipakai untuk pengingat ulang tahun dan kontrak yang akan berakhir. Kolom yang dikosongkan tidak diubah.','s4');
  return'<div class="grid">'+hrBanner()+'<div class="s12">'+kp+'</div>'+
    '<section class="card s4"><h2>Karyawan per tim</h2><div class="tablewrap"><table class="rtbl2"><thead><tr><th>Tim</th><th class="r">Orang</th></tr></thead><tbody>'+tim+'</tbody></table></div><h3 style="margin-top:14px">Menurut jenis kontrak</h3><div class="tablewrap"><table class="rtbl2"><tbody>'+kt+'</tbody></table></div></section>'+
    '<section class="card s4"><h2>Kontrak segera berakhir</h2>'+konL+'</section><section class="card s4"><h2>Ulang tahun bulan ini</h2>'+ulL+'</section>'+form+'</div>';
}
function onHrData(){
  if(nxColMissing('Karyawan'))return fail('hrDataForm','Kolom data HR belum ada di sheet Karyawan. Tekan "Tambah kolom otomatis" di atas.');
  var k=kryOf(v('hdNik'));if(!k)return fail('hrDataForm','Pilih karyawan dulu.');var up=[];
  if(v('hdLahir'))up.push({sheet:'Karyawan',obj:k,field:'lahir',value:pdate(v('hdLahir'))});
  if(v('hdKon'))up.push({sheet:'Karyawan',obj:k,field:'kontrak',value:v('hdKon')});
  if(v('hdAkhir'))up.push({sheet:'Karyawan',obj:k,field:'kontrakakhir',value:pdate(v('hdAkhir'))});
  if(!up.length)return fail('hrDataForm','Isi minimal satu data.');
  commit('hrDataForm',{updates:up,ok:'Data HR '+k.nama+' disimpan.'});
}
/* ---------- cuti dan izin ---------- */
function viewCuti(){
  var me=hrMe(),hr=hrIsHr(),K=kryAktif(),L=hrCuti().filter(function(c){return hr||hrCan(c)||(me&&c.nik===me.nik)}).slice().sort(function(a,b){return(b.tgl||0)-(a.tgl||0)});
  var who=hr?sel('hcNik','Karyawan','<option value="">Pilih karyawan</option>'+K.map(function(k){return'<option value="'+esc(k.nik)+'"'+(me&&me.nik===k.nik?' selected':'')+'>'+esc(k.nama)+'</option>'}).join(''),'wide'):(me?'<p class="hint wide">Pengajuan atas nama <b>'+esc(me.nama)+'</b>.</p>':'<p class="hint wide">Nama Anda belum terhubung ke Data Karyawan (isi kolom Akun Login). Minta HR mengajukan untuk Anda.</p>');
  var sc=me?hrSisaCuti(me.nik):null;
  var form=formCard('hrCutiForm','Ajukan cuti atau izin',who+sel('hcJenis','Jenis',HR_JENIS.map(function(j){return'<option>'+j+'</option>'}).join(''))+inp('hcMulai','Mulai','type="date" required value="'+iso(TODAY)+'"')+inp('hcSelesai','Selesai','type="date" required value="'+iso(TODAY)+'"')+inp('hcAlasan','Alasan','autocomplete="off" required','wide'),
    'Ajukan','Pengajuan muncul di lonceng atasan langsung dan HR. Jumlah hari dihitung kalender, dari tanggal mulai sampai selesai.'+(sc?' Jatah cuti tahunan '+sc.jatah+' hari: terpakai '+sc.pakai+', sisa '+sc.sisa+'.':''),'s4');
  var items=L.length?'<ul class="aglist">'+L.map(function(c){
    var act='';
    if(c.status==='Diajukan'&&hrCan(c)&&!(me&&c.nik===me.nik&&!hr))act+='<button type="button" class="btn sm primary" data-hr="setuju|'+esc(c.no)+'">Setujui</button><button type="button" class="btn sm" data-hr="tolak|'+esc(c.no)+'">Tolak</button>';
    if(c.status==='Diajukan'&&((me&&c.nik===me.nik)||hr))act+='<button type="button" class="btn sm" data-hr="batal|'+esc(c.no)+'">Batalkan</button>';
    return'<li class="agi"><div class="a"><b>'+esc(c.nama)+'</b> '+hrStChip(c)+' '+chip(c.jenis,'')+'<br><span class="dim">'+esc(c.no+' · '+hrDateRange(c)+' · '+c.hari+' hari · '+(c.alasan||''))+(c.penyetuju?' · diputuskan '+esc(c.penyetuju):'')+'</span></div><div class="actions">'+act+'</div></li>'}).join('')+'</ul>':'<p class="empty">Belum ada pengajuan.</p>';
  var saldo=hr?'<h3 style="margin-top:14px">Sisa cuti tahunan '+TODAY.getFullYear()+'</h3><div class="tablewrap"><table class="rtbl2"><thead><tr><th>Karyawan</th><th class="r">Terpakai</th><th class="r">Sisa</th></tr></thead><tbody>'+K.map(function(k){var s=hrSisaCuti(k.nik);return'<tr><td>'+esc(k.nama)+'</td><td class="r">'+s.pakai+'</td><td class="r">'+s.sisa+'</td></tr>'}).join('')+'</tbody></table></div>':'';
  return'<div class="grid">'+hrBanner()+form+'<section class="card s8"><h2>Pengajuan cuti dan izin</h2>'+items+saldo+'</section></div>';
}
function onCutiBaru(){
  if(!mkReady('hrCutiForm',HR_SHEETS))return;
  var me=hrMe(),k=hrIsHr()&&v('hcNik')?kryOf(v('hcNik')):me;if(!k)return fail('hrCutiForm','Pilih karyawan, atau hubungkan akun Anda ke Data Karyawan.');
  var a=pdate(v('hcMulai')),b=pdate(v('hcSelesai')),al=v('hcAlasan').trim();
  if(!a||!b)return fail('hrCutiForm','Isi tanggal mulai dan selesai.');if(b<a)return fail('hrCutiForm','Tanggal selesai tidak boleh sebelum mulai.');if(!al)return fail('hrCutiForm','Isi alasan.');
  var hari=diffDays(b,a)+1,jn=v('hcJenis');
  if(jn==='Cuti Tahunan'){var s=hrSisaCuti(k.nik,a.getFullYear());if(hari>s.sisa)return fail('hrCutiForm','Sisa cuti tahunan '+k.nama+' tinggal '+s.sisa+' hari, sedangkan diajukan '+hari+' hari.')}
  var dup=hrCuti().some(function(c){return c.nik===k.nik&&c.status!=='Ditolak'&&c.status!=='Dibatalkan'&&c.mulai<=b&&c.selesai>=a});if(dup)return fail('hrCutiForm','Tanggal itu bertabrakan dengan pengajuan lain milik '+k.nama+'.');
  var no=nextNo(hrCuti(),'no','CT-',4);
  commit('hrCutiForm',{appends:[['CutiIzin',[{no:no,tgl:TODAY,nik:k.nik,nama:k.nama,jenis:jn,mulai:a,selesai:b,hari:hari,alasan:al,status:'Diajukan',penyetuju:'',catputus:''}]]],ok:'Pengajuan '+no+' ('+hari+' hari) terkirim ke atasan dan HR.'});
}
function hrAct(z){
  var a=z.split('|'),c=hrCuti().find(function(x){return x.no===a[1]});if(S.busy||!c)return;
  if(!mkReady('hrCutiForm',HR_SHEETS))return;
  if(a[0]==='batal'){return commit('hrCutiForm',{updates:[{sheet:'CutiIzin',obj:c,field:'status',value:'Dibatalkan'}],ok:'Pengajuan '+c.no+' dibatalkan.'})}
  if(!hrCan(c))return fail('hrCutiForm','Hanya atasan langsung atau HR yang bisa memutuskan.');
  var st=a[0]==='setuju'?'Disetujui':'Ditolak',nm=typeof kuNama==='function'?kuNama():'';
  commit('hrCutiForm',{updates:[{sheet:'CutiIzin',obj:c,field:'status',value:st},{sheet:'CutiIzin',obj:c,field:'penyetuju',value:nm},{sheet:'CutiIzin',obj:c,field:'tglputus',value:TODAY}],ok:'Pengajuan '+c.no+' '+st.toLowerCase()+'.'});
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-hr]');if(b)hrAct(b.getAttribute('data-hr'))});
/* ---------- rekrutmen ---------- */
function viewRekrut(){
  var L=hrRek(),lowong=(S.data.karyawan||[]).filter(function(x){return x.status==='Lowong'}).map(function(x){return String(x.nama).replace(/^Lowong:\s*/i,'')}),hr=hrIsHr();
  var open=function(r){return r.tahap!=='Diterima'&&r.tahap!=='Ditolak'};
  var kp='<div class="kpis">'+kpi('Kandidat berjalan',String(L.filter(open).length),'')+kpi('Posisi lowong',String(lowong.length),'<span>dari Struktur Tim</span>')+kpi('Interview',String(L.filter(function(r){return/Interview/.test(r.tahap)}).length),'')+kpi('Diterima',String(L.filter(function(r){return r.tahap==='Diterima'}).length),'')+'</div>';
  var form=formCard('hrRekForm','Tambah kandidat',
    '<label for="rkPos">Posisi<input id="rkPos" list="dlRkPos" required autocomplete="off"></label><datalist id="dlRkPos">'+lowong.map(function(x){return'<option value="'+esc(x)+'">'}).join('')+'</datalist>'+
    inp('rkTim','Tim','autocomplete="off"')+inp('rkNama','Nama kandidat','required autocomplete="off"','wide')+inp('rkKontak','Kontak (WA/email)','autocomplete="off"')+inp('rkSumber','Sumber','autocomplete="off" placeholder="JobStreet, referral, IG"')+inp('rkInt','Jadwal interview','type="date"')+inp('rkCat','Catatan','autocomplete="off"','wide'),
    'Simpan kandidat','Kandidat masuk tahap Screening. Gunakan tombol Lanjut untuk memindahkan tahapnya.','s4');
  var tahap=HR_TAHAP.slice(0,5).map(function(t){var a=L.filter(function(r){return r.tahap===t});return'<div class="rkcol"><h3>'+esc(t)+' <small>'+a.length+'</small></h3>'+(a.length?a.map(function(r){var i=HR_TAHAP.indexOf(r.tahap);return'<div class="rkc"><b>'+esc(r.nama)+'</b><div class="dim">'+esc(r.posisi+(r.tim?' · '+r.tim:''))+(r.tglint?' · interview '+fd(r.tglint):'')+'</div>'+(r.cat?'<div class="dim">'+esc(r.cat)+'</div>':'')+(hr?'<div class="actions">'+(i<4?'<button type="button" class="btn sm primary" data-rk="maju|'+esc(r.no)+'">Lanjut</button>':'')+(r.tahap!=='Diterima'?'<button type="button" class="btn sm" data-rk="tolak|'+esc(r.no)+'">Tolak</button>':'')+'<button type="button" class="btn sm" data-rk="del|'+esc(r.no)+'">Hapus</button></div>':'')+'</div>'}).join(''):'<p class="dim">-</p>')+'</div>'}).join('');
  var tol=L.filter(function(r){return r.tahap==='Ditolak'}).length;
  return'<div class="grid">'+hrBanner()+'<div class="s12">'+kp+'</div>'+(hr?form:'')+'<section class="card '+(hr?'s8':'s12')+'"><h2>Alur rekrutmen</h2><div class="rkboard">'+tahap+'</div><p class="hint">'+tol+' kandidat ditolak.'+(lowong.length?' Posisi lowong: '+esc(lowong.join(', '))+'.':'')+'</p></section></div>';
}
function onRekBaru(){
  if(!mkReady('hrRekForm',HR_SHEETS))return;
  var pos=v('rkPos').trim(),nm=v('rkNama').trim();if(!pos||!nm)return fail('hrRekForm','Isi posisi dan nama kandidat.');
  var no=nextNo(hrRek(),'no','RK-',4);
  commit('hrRekForm',{appends:[['Rekrutmen',[{no:no,tgl:TODAY,posisi:pos,tim:v('rkTim').trim(),nama:nm,kontak:v('rkKontak').trim(),sumber:v('rkSumber').trim(),tahap:'Screening',pic:typeof kuNama==='function'?kuNama():'',tglint:v('rkInt')?pdate(v('rkInt')):'',cat:v('rkCat').trim()}]]],ok:'Kandidat '+nm+' ('+no+') ditambahkan.'});
}
function rkAct(z){
  var a=z.split('|'),r=hrRek().find(function(x){return x.no===a[1]});if(S.busy||!r||!hrIsHr())return;if(!mkReady('hrRekForm',HR_SHEETS))return;
  if(a[0]==='del')return commit('hrRekForm',{deletes:[{sheet:'Rekrutmen',objs:[r]}],ok:'Kandidat '+r.nama+' dihapus.'});
  var t=a[0]==='tolak'?'Ditolak':HR_TAHAP[Math.min(4,HR_TAHAP.indexOf(r.tahap)+1)];
  commit('hrRekForm',{updates:[{sheet:'Rekrutmen',obj:r,field:'tahap',value:t}],ok:r.nama+': '+t+'.'});
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-rk]');if(b)rkAct(b.getAttribute('data-rk'))});
VIEWS.hrdash=viewHrDash;VIEWS.hrcuti=viewCuti;VIEWS.cutiku=viewCuti;VIEWS.hrrekrut=viewRekrut;TF.hrdash='';TF.hrcuti='';TF.cutiku='';TF.hrrekrut='';
/* ---------- laporan ---------- */
function rHrRep(D,o){
  var rep=R('hrrep','Rekap HR Generalist',perLabel(o));rep.divisi='HR Generalist';
  var K=(D.karyawan||[]).filter(function(x){var s=x.status||'Aktif';return s!=='Nonaktif'&&s!=='Lowong'}),C=(D.cutiizin||[]).filter(function(x){return rxIn(x.mulai,o)}),Rk=(D.rekrutmen||[]).filter(function(x){return rxIn(x.tgl,o)});
  rep.kpis=[['Karyawan aktif',String(K.length)],['Pengajuan cuti',String(C.length)],['Hari cuti disetujui',String(sumArr(C.filter(function(c){return c.status==='Disetujui'}),function(c){return+c.hari||0}))],['Kandidat',String(Rk.length)]];
  var byT=rxByKey(K,function(x){return x.tim||'(belum ada tim)'}).sort(function(a,b){return b[1].length-a[1].length});
  rep.sections.push(SEC('Karyawan per tim',['Tim','Jumlah'],['l','r'],[5,1.5],byT.map(function(g){return{c:[g[0],String(g[1].length)]}})));
  var byC=rxByKey(C,function(x){return x.nama}).sort(function(a,b){return b[1].length-a[1].length});
  rep.sections.push(SEC('Cuti dan izin per karyawan',['Karyawan','Pengajuan','Disetujui (hari)','Ditolak','Menunggu'],['l','r','r','r','r'],[3.4,1.2,1.6,1.2,1.2],byC.length?byC.map(function(g){var a=g[1];return{c:[g[0],String(a.length),String(sumArr(a.filter(function(c){return c.status==='Disetujui'}),function(c){return+c.hari||0})),String(a.filter(function(c){return c.status==='Ditolak'}).length),String(a.filter(function(c){return c.status==='Diajukan'}).length)]}}):[{c:['Belum ada pengajuan pada periode ini','','','','']}]));
  rep.sections.push(SEC('Rekrutmen per tahap',['Tahap','Kandidat'],['l','r'],[5,1.5],HR_TAHAP.map(function(t){return{c:[t,String(Rk.filter(function(r){return r.tahap===t}).length)]}})));
  rep.notes.push('Cuti dihitung menurut tanggal mulai, hari kalender. Jatah cuti tahunan '+HR_JATAH+' hari per tahun.');
  return rep;
}
rxAdd('hrrep','Rekap HR Generalist','HR Generalist','HR Generalist','Jumlah karyawan per tim, cuti dan izin per karyawan, dan alur rekrutmen.',rHrRep);
