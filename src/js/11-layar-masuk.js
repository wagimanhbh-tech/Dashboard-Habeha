/* ---------- layar masuk ---------- */
var memSS={};
function ssGet(k){try{var v=sessionStorage.getItem(k);return v==null?memSS[k]:v}catch(_){return memSS[k]}}
function ssSet(k,v){memSS[k]=v;try{sessionStorage.setItem(k,v)}catch(_){}}
function initials(n){var p=String(n||'').replace(/@.*/,'').split(/[\s._-]+/).filter(Boolean);return((p[0]||'?').charAt(0)+(p.length>1?p[p.length-1].charAt(0):'')).toUpperCase()}
function whoName(A){return A.mode==='open'?'Pemilik halaman':(A.mode==='ok'&&A.nama)||'Pengguna'}
var DEL_ROLES=['Supervisor Sales & Marketing','Manager Operasional','General Manager'];
function canDelete(){var A=access();if(A.mode==='open')return true;if(A.mode!=='ok')return false;return !!A.admin||DEL_ROLES.indexOf(A.peran)>=0}
function delDenied(fid){var m='Hapus data hanya untuk peran Supervisor, Manager, dan Admin. Hubungi atasan Anda bila data ini perlu dihapus.';if(fid)fail(fid,m);else toast(m,true);return false}
function roleLabel(A){return A.mode==='ok'?(A.peran||'Staf')+(A.ro?(A.edits&&A.edits.length?' · Lihat + edit terbatas':' · Lihat saja'):''):(A.mode==='open'?'Admin · pemilik halaman':'')}
function renderUserChip(){
  var A=access(),el=$('userChip');if(!el)return;
  if(A.mode==='wait'||A.mode==='login'){el.innerHTML='';return}
  var nm=whoName(A);
  el.innerHTML='<span class="av">'+esc(initials(nm))+'</span><span class="un" title="'+esc(nm+' · '+roleLabel(A))+'"><b>'+esc(nm)+'</b><span>'+esc(roleLabel(A))+'</span></span><button type="button" class="btn sm" data-act="gate-out">Keluar</button>';
}
function needBootstrap(){
  /* belum ada satu pun akun dengan User ID dan sandi di sheet yang tersambung */
  return S.conn.state==='ok'&&!!S.idx.Pengguna&&!S.data.pengguna.some(function(u){return u.userId&&u.sandi});
}
function gmsg(t,err){S.gmsg={t:t,err:!!err};var el=$('gMsg');if(el){el.textContent=t;el.className='msg'+(err?' err':'')}}
function gpw(id,label,ac){
  return'<label for="'+id+'"><span>'+label+'<span class="rq">*</span></span><span class="gpw"><input id="'+id+'" type="password" autocomplete="'+ac+'" required><button type="button" class="pwt" data-act="pw-toggle" data-for="'+id+'" aria-label="Tampilkan atau sembunyikan sandi">'+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'+'</button></span></label>';
}
function gstat(c,lockd,demo){
  var ok=c.state==='ok'||lockd,t=ok?'Terhubung ke penyimpanan online':(c.state==='loading'?'Menghubungkan…':'Belum terhubung');
  return'<div class="gstat '+(ok?'ok':'off')+'"><i></i>'+t+'</div>';
}
function renderGate(){
  var c=S.conn,h,gm=S.gmsg||{t:'',err:false};
  var msg='<p class="msg'+(gm.err?' err':'')+'" id="gMsg" role="alert">'+esc(gm.t)+'</p>';
  var sheetBox='<form class="gsheet" id="gSheetForm" data-gate-conn><label for="gSheet">Tautan Web App Apps Script atau Google Sheets<input id="gSheet" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off" value="'+esc($('sheetUrl').value||'')+'"></label><button type="submit" class="btn">Hubungkan</button></form>';
  var owner=S.auth.isOwner?'<button type="button" class="btn" data-act="gate-owner">Masuk sebagai pemilik halaman</button>':'';
  var note='<p class="gfoot">Menu yang terbuka mengikuti jabatan Anda. Data dilindungi login server dan dicadangkan otomatis setiap hari.</p>';
  if(c.state==='loading'||access().mode==='wait'){
    h='<h2>Memeriksa akun…</h2><p class="hint">Membaca daftar pengguna dari penyimpanan online.</p><button type="button" class="btn primary lg" disabled>Mohon tunggu</button>';
  }else if(needBootstrap()){
    h='<h2>Buat Admin pertama</h2><p class="hint">Sheet ini belum punya akun. Akun yang dibuat sekarang menjadi Admin, yang kemudian membuat akun karyawan lain.</p>'+
      '<form class="gform" id="gBootForm" data-gate-boot><label for="bNama">Nama<input id="bNama" autocomplete="name" required></label><label for="bUser">User ID<input id="bUser" autocomplete="username" placeholder="mis. admin" autocapitalize="none" required></label>'+
      gpw('bPass','Sandi (minimal 6 karakter)','new-password')+gpw('bPass2','Ulangi sandi','new-password')+msg+
      '<button type="submit" class="btn primary lg" id="gateGo">Buat dan masuk</button></form>'+(owner?'<div class="actions">'+owner+'</div>':'')+note;
  }else{
    var lockd=c.state==='locked',demo=c.state!=='ok'&&!lockd;
    var noCol=c.state==='ok'&&S.idx.Pengguna&&S.idx.Pengguna.userId===undefined;
    var noSheet=c.state==='ok'&&!S.idx.Pengguna;
    var daftar=S.gateMode==='daftar'&&!demo&&!noSheet&&!noCol&&!lockd;
    var st='';
    if(demo){
      if(c.state==='error'&&S.connMsg)st='<p class="msg err" role="alert">Belum terhubung: '+esc(S.connMsg)+'</p>';
      else st='<p class="hint">Belum terhubung ke data. Buka "Pengaturan koneksi" di bawah untuk menempel tautan Web App Apps Script atau Google Sheets.</p>';
      if(TETAP)st+='<div class="actions"><button type="button" class="btn primary" data-act="gate-retry">Coba lagi</button></div>';
    }else if(noSheet)st='<div class="gnotice"><b>Penyimpanan belum berisi akun</b><p>'+(isSupabase()?'Jika sebelumnya Anda memakai Google Sheets, pindahkan akun dan datanya dulu. Setelah itu Anda bisa masuk seperti biasa.':'Sheet Pengguna belum ada. Siapkan sheet kosong untuk mulai dari nol.')+'</p><div class="actions">'+(isSupabase()?'<button type="button" class="btn primary" data-act="gate-migrasi">Salin akun dan data dari Spreadsheet master</button>':'')+'<button type="button" class="btn" data-act="seed-yes">Mulai dari nol</button></div></div>';
    else if(noCol)st='<p class="hint">Sheet Pengguna belum punya kolom <b>User ID</b> dan <b>Sandi</b>. Tambahkan judul kolom itu di baris 1 (di kanan kolom Aktif), lalu muat ulang.</p>';
    var form=daftar?
      '<p class="hint">Isi data di bawah. Akun baru aktif setelah disetujui Admin.</p><form class="gform" id="gRegForm" data-gate-reg><label for="rNama">Nama<input id="rNama" autocomplete="name" required></label><label for="rUser">User ID<input id="rUser" autocomplete="username" placeholder="huruf kecil, angka, titik" autocapitalize="none" spellcheck="false" required></label>'+
      gpw('rPass','Sandi (minimal 6 karakter)','new-password')+gpw('rPass2','Ulangi sandi','new-password')+msg+
      '<button type="submit" class="btn primary lg" id="gateGo">Daftar</button></form><p class="gswitch">Sudah punya akun? <button type="button" class="linkbtn" data-act="gate-mode" data-m="login">Masuk</button></p>':
      '<form class="gform" id="gLoginForm" data-gate-login><label for="lgUser"><span>User ID<span class="rq">*</span></span><input id="lgUser" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Masukkan User ID Anda" required></label>'+
      gpw('lgPass','Kata Sandi','current-password')+'<p class="gforgot"><button type="button" class="linkbtn" data-act="gate-forgot">Lupa kata sandi?</button></p>'+msg+
      '<button type="submit" class="btn primary lg" id="gateGo">Masuk</button></form>'+(demo||noSheet||noCol||lockd?'':'<p class="gswitch">Belum punya akun? <button type="button" class="linkbtn" data-act="gate-mode" data-m="daftar">Daftar Sekarang</button></p>');
    var conn=(c.state==='ok'||TETAP)?'':'<details class="gconn"'+(demo?' open':'')+'><summary>Pengaturan koneksi</summary>'+sheetBox+'</details>';
    h='<h2>'+(daftar?'Daftar akun':'Masuk ke akun Anda')+'</h2>'+(daftar?'':'<p class="hint gsub">Gunakan User ID dan kata sandi yang diberikan Admin.</p>')+(c.state==='ok'&&!noSheet&&!noCol&&!daftar?'':st)+form+(owner?'<div class="actions">'+owner+'</div>':'')+conn+gstat(c,lockd,demo)+note;
  }
  if(S._gateHtml!==h){S._gateHtml=h;$('gateCard').innerHTML=h}
}
function syncGate(){
  var A=access(),locked=A.mode==='login'||A.mode==='wait';
  document.body.classList.toggle('locked',locked);
  if(locked)renderGate();
  return locked;
}
async function doLogin(){
  if(S.loginBusy)return;
  var uid=normUid(v('lgUser')),pw=$('lgPass').value;
  var now=Date.now();
  if(S.lockUntil&&now<S.lockUntil)return gmsg('Terlalu banyak percobaan. Coba lagi '+Math.ceil((S.lockUntil-now)/1000)+' detik lagi.',true);
  if(!uid||!pw)return gmsg('Isi User ID dan sandi.',true);
  if(S.conn.state!=='ok'&&S.conn.state!=='locked'&&!S.demo)return gmsg('Data belum termuat. Periksa Pengaturan koneksi.',true);
  S.loginBusy=true;gmsg('Memeriksa…');
  try{
    if(S.conn.state==='locked'||S.secure){
      var sv=await getMcp();if(!sv)throw new Error('Belum ada koneksi data.');
      var sl=payloadOf(await sv.callTool('x','auth_salt',{userId:uid}))||{},hh=b64(await pwDerive(pw,unb64(sl.salt),+sl.iter));
      var lg;try{lg=payloadOf(await sv.callTool('x','auth_login',{userId:uid,hash:hh}))}catch(le){gmsg(shortMsg(le&&le.message)||'User ID atau sandi salah.',true);return}
      S.token=lg.token;S.secure=true;try{sessionStorage.setItem('dasbor.token',S.token)}catch(_){}
      S.busy=false;S.conn={state:'idle'};await loadAll(false);
      var r2=findUser(uid);
      if(S.conn.state!=='ok'||!r2)return gmsg('Berhasil masuk, tetapi data belum termuat. Coba lagi.',true);
      S.fails=0;gmsg('');S.who={u:r2.userId};ssSet('dasbor.who',JSON.stringify(S.who));S._gateHtml='';logAdd('Login','');afterAccess();window.scrollTo(0,0);tourAuto();return;
    }
    var rec=findUser(uid),ok=false;
    if(rec&&rec.sandi){ok=S.demo&&rec.sandi===pw?true:await pwVerify(pw,rec.sandi)}
    else{try{await pwHash(pw)}catch(_){}}
    if(!ok){
      S.fails=(S.fails||0)+1;
      if(S.fails>=5){S.lockUntil=Date.now()+30000;S.fails=0;gmsg('Salah 5 kali. Masuk dikunci 30 detik.',true)}
      else gmsg('User ID atau sandi salah.',true);
      return;
    }
    S.fails=0;gmsg('');
    S.who={u:rec.userId};ssSet('dasbor.who',JSON.stringify(S.who));S._gateHtml='';logAdd('Login','');
    afterAccess();window.scrollTo(0,0);tourAuto();
  }catch(e){gmsg(shortMsg(e&&e.message)||'Gagal memeriksa sandi.',true)}
  finally{S.loginBusy=false}
}
async function doRegister(){
  var nama=v('rNama').trim(),uid=normUid(v('rUser')),p1=$('rPass').value,p2=$('rPass2').value;
  if(!nama||!uid)return gmsg('Isi nama dan User ID.',true);
  if(!/^[a-z0-9._-]{3,30}$/.test(uid))return gmsg('User ID 3-30 karakter: huruf kecil, angka, titik, strip.',true);
  if(!pwOk(p1))return gmsg('Sandi minimal 6 karakter.',true);
  if(p1!==p2)return gmsg('Pengulangan sandi tidak sama.',true);
  if(S.conn.state!=='ok'||!S.idx.Pengguna)return gmsg('Data belum termuat. Periksa Pengaturan koneksi.',true);
  if(S.data.pengguna.some(function(u){return normUid(u.userId)===uid}))return gmsg('User ID sudah dipakai. Pilih yang lain.',true);
  gmsg('Mengirim pendaftaran…');
  try{
    var hs=await pwHash(p1);
    await commit('gMsgDummy',{appends:[['Pengguna',[{nama:nama,email:'',uid:'',peran:'Staf',akses:'',mode:'Lihat',aktif:'Tidak',userId:uid,sandi:hs}]]],ok:'Pendaftaran terkirim.'});
    if(S.data.pengguna.some(function(u){return normUid(u.userId)===uid})){S.gateMode='login';S._gateHtml='';S.gmsg={t:'Pendaftaran terkirim. Akun bisa dipakai setelah Admin mengaktifkannya.',err:false};renderGate()}
    else gmsg((S.msg.gMsgDummy&&S.msg.gMsgDummy.t)||'Pendaftaran belum tersimpan. Periksa koneksi.',true);
  }catch(e){gmsg(shortMsg(e&&e.message)||'Gagal mendaftar.',true)}
}
async function doBootstrap(){
  var nama=v('bNama').trim(),uid=normUid(v('bUser')),p1=$('bPass').value,p2=$('bPass2').value;
  if(!nama||!uid)return gmsg('Isi nama dan User ID.',true);
  if(!/^[a-z0-9._-]{3,30}$/.test(uid))return gmsg('User ID 3-30 karakter: huruf kecil, angka, titik, strip.',true);
  if(!pwOk(p1))return gmsg('Sandi minimal 6 karakter.',true);
  if(p1!==p2)return gmsg('Pengulangan sandi tidak sama.',true);
  if(S.idx.Pengguna.userId===undefined||S.idx.Pengguna.sandi===undefined)return gmsg('Tambahkan kolom "User ID" dan "Sandi" di sheet Pengguna (baris 1) lebih dulu.',true);
  gmsg('Membuat akun…');
  try{
    var hs=await pwHash(p1);
    await commit('gMsgDummy',{appends:[['Pengguna',[{nama:nama,email:'',uid:'',peran:'Admin',akses:GROUP_IDS.concat(['pengguna']).join(','),mode:'Edit',aktif:'Ya',userId:uid,sandi:hs}]]],ok:'Admin dibuat.'});
    if(findUser(uid)){S.who={u:uid};ssSet('dasbor.who',JSON.stringify(S.who));S._gateHtml='';afterAccess();window.scrollTo(0,0)}
    else gmsg((S.msg.gMsgDummy&&S.msg.gMsgDummy.t)||'Akun belum tersimpan. Periksa koneksi ke Google Sheets.',true);
  }catch(e){gmsg(shortMsg(e&&e.message)||'Gagal membuat akun.',true)}
}
function balanceKpis(){
  Array.prototype.forEach.call(document.querySelectorAll('.kpis'),function(el){
    var n=el.children.length,cols=n<=5?n:(n%3===0?3:(n%4===0?4:Math.ceil(n/2)));
    el.style.setProperty('--cols',Math.max(1,cols));
    el.style.setProperty('--n',n);
  });
}
document.addEventListener('keydown',function(e){
  if(e.key==='Enter'&&e.target&&e.target.id==='rtScan'){e.preventDefault();rtPick(e.target.value);return}
  if(e.key==='Enter'&&e.target&&e.target.id==='fScan'){e.preventDefault();var fsv=e.target.value;e.target.value='';posScanDo(fsv);e.target.focus();return}
  if(e.key==='Enter'&&e.target&&e.target.id==='wScan'){e.preventDefault();terimaScanDo(e.target.value);return}
  if(e.key==='Enter'&&e.target&&e.target.id==='fpScan'){e.preventDefault();var sv=e.target.value;e.target.value='';fpScanDo(sv);return}
  if(e.key==='Enter'&&document.body.classList.contains('locked')){var g=$('gateGo');if(g&&e.target.tagName!=='BUTTON'){e.preventDefault();g.click()}}
});
function accessNote(){
  var A=access();
  if(S.asUser)return'<div class="banner warn"><span>Pratinjau sebagai <b>'+esc(S.asUser.nama)+'</b> ('+esc(S.asUser.peran)+'). Tampilan ini hanya contoh, bukan perubahan data.</span><button type="button" class="btn sm" data-act="as-exit">Keluar dari pratinjau</button></div>';
  if(A.mode==='open'&&S.conn.state==='ok'&&S.idx.Pengguna&&(S.idx.Pengguna.userId===undefined||S.idx.Pengguna.sandi===undefined))return'<div class="banner warn"><span>Sheet Pengguna belum punya kolom <b>User ID</b> dan <b>Sandi</b>. Tambahkan judulnya di baris 1 agar akun bisa dibuat.</span></div>';
  if(A.mode==='ok'&&A.ro)return'<div class="banner"><span>Mode lihat saja: Anda masuk sebagai <b>'+esc(A.nama)+'</b> ('+esc(A.peran)+').'+(A.edits&&A.edits.length?(canEditTab(S.tab)?' <b>Menu ini boleh Anda edit.</b>':' Hanya menu tertentu yang boleh Anda edit.'):'')+'</span></div>';
  return'';
}
function userCols(){
  return[
    {k:'nama',l:'Nama',v:function(u){return u.nama}},{k:'uid',l:'User ID',v:function(u){return u.userId},f:function(u){return u.userId?'<code>'+esc(u.userId)+'</code>':'<span class="dim">belum ada</span>'},nw:1},
    {k:'peran',l:'Jabatan',v:function(u){return u.peran},nw:1},
    {k:'akses',l:'Menu yang dibuka',v:function(u){return u.akses},f:function(u){var a=accessOf(u);return a.groups.map(function(g){return'<span class="tg">'+esc(GROUP_LABEL[g]||g)+'</span>'}).join(' ')}},
    {k:'mode',l:'Mode',v:function(u){return u.mode},f:function(u){return chip(u.mode||'Edit',String(u.mode).toLowerCase()==='lihat'?'warn':'ok')},nw:1},
    {k:'sandi',l:'Sandi',v:function(u){return u.sandi?1:0},f:function(u){return u.sandi?chip('Sudah diatur','ok'):chip('Belum diatur','crit')},nw:1},
    {k:'aktif',l:'Aktif',v:function(u){return u.aktif},f:function(u){return String(u.aktif||'Ya').toLowerCase()==='tidak'?chip('Nonaktif','crit'):chip('Aktif','ok')},nw:1},
    {k:'a',l:'',ns:1,v:function(){return 0},f:function(u){var i=S.data.pengguna.indexOf(u);return'<button type="button" class="btn sm" data-act="as-user" data-i="'+i+'">Pratinjau</button> <button type="button" class="btn sm" data-act="as-demo" data-i="'+i+'" title="Jalankan demo semua menu milik akun ini">Demo menu</button> <button type="button" class="btn sm" data-edit="Pengguna|'+i+'">Ubah</button>'}}
  ];
}
/* ---------- Pengaturan: identitas perusahaan dan preferensi (disimpan di sheet Pengaturan, cadangan di peramban) ---------- */
var SET_PERIODE=[['bulan','Bulan ini'],['bulanlalu','Bulan lalu'],['3bulan','3 bulan'],['tahun','Tahun ini'],['semua','Semua']];
function getSet(k,def){
  var o=S.data.pengaturan.find(function(x){return x.kunci===k});
  if(o)return String(o.nilai==null?'':o.nilai);
  return lsGet('dasbor.set.'+k,def===undefined?'':def);
}
function applySettings(){
  S.company=getSet('perusahaan',lsGet('dasbor.company',''));
  S.signBuat=getSet('signBuat',lsGet('dasbor.signBuat',''));S.signMgr=getSet('signMgr',lsGet('dasbor.signMgr',''));S.signGm=getSet('signGm',lsGet('dasbor.signGm',''));S.signAcc=getSet('signAcc','');S.signFin=getSet('signFin','');
  var dt=loadTaxDefaults();
  Object.keys(dt).forEach(function(k){var x=getSet('tax.'+k,'');if(x!==''){var n=+x;if(isFinite(n)&&(n>0||k.indexOf('tgl')===0))S.tax[k]=n}});
  krApply();
  S.ppnDefault=getSet('ppnDefault','Ya')==='Tidak'?'Tidak':'Ya';
  if(!S._perDone&&S.conn.state!=='loading'&&(S.conn.state==='ok'||!S.sheetId)){
    S._perDone=true;var pd=getSet('periode','');
    if(pd&&SET_PERIODE.some(function(x){return x[0]===pd}))S.period=pd;
  }
}
function companyAddr(){
  var a=[getSet('alamat'),getSet('telepon')&&'Telp '+getSet('telepon'),getSet('email'),getSet('website'),getSet('npwp')&&'NPWP '+getSet('npwp')];
  return a.filter(Boolean);
}
function brandInit(){
  var s=getSet('singkatan').trim();if(s)return s.slice(0,3).toUpperCase();
  return S.company?initials(S.company):'DU';
}
function renderBrand(){
  var nm=S.company||'Dasbor Usaha',tag=getSet('tagline')||'Penjualan, finance, accounting, dan pajak dalam satu dasbor.',ini=brandInit();
  var h=document.querySelector('header.top .brand h1'),sb=document.querySelector('header.top .brand .sub'),lg=document.querySelector('header.top .logo');
  var logo=getSet('logo')||LOGO_BAWAAN;
  function setLogo(el){if(!el)return;if(logo){if(el.dataset.lg!==logo){el.dataset.lg=logo;el.innerHTML='<img alt="">';el.firstChild.src=logo}el.classList.add('img')}else{el.dataset.lg='';el.classList.remove('img');el.textContent=ini}}
  if(h)h.textContent=nm;if(sb)sb.textContent=tag;setLogo(lg);
  var sl=document.querySelector('.sbbrand .logo'),sn=$('sbName');setLogo(sl);if(sn)sn.textContent=nm;
  var gh=document.querySelector('.gate-id h1'),gl=document.querySelector('.gate-id .logo'),gt=$('gateTag');
  if(gh)gh.textContent=nm;if(gt)gt.textContent=tag;setLogo(gl);setLogo(document.querySelector('.gate-brand .gb-mark'));
  try{document.title=S.company?S.company+' · Dasbor Usaha':'Dasbor Usaha'}catch(_){}
}
async function saveSettings(fid,map,okText){
  var ups=[],apps=[],keys=Object.keys(map);
  keys.forEach(function(k){
    var val=String(map[k]);lsSet('dasbor.set.'+k,val);
    var o=S.data.pengaturan.find(function(x){return x.kunci===k});
    if(o){if(String(o.nilai)!==val)ups.push({sheet:'Pengaturan',obj:o,field:'nilai',value:val})}
    else apps.push({kunci:k,nilai:val});
  });
  applySettings();renderBrand();
  var local=!S.demo&&!S.idx.Pengaturan;
  if(local||(!ups.length&&!apps.length)){
    if(fid)setMsg(fid,local?'Tersimpan di peramban ini saja. Sheet Pengaturan belum ada: pilih "Siapkan sheet kosong" di Pengaturan > Database agar tersimpan di Google Sheets dan berlaku untuk semua pengguna.':'Tidak ada perubahan.',false);
    renderKpis();renderView();return;
  }
  await commit(fid||'setQuiet',{appends:apps.length?[['Pengaturan',apps]]:[],updates:ups,ok:okText||'Pengaturan disimpan.'});
  applySettings();renderBrand();
}
function setCard(){return''}
function viewSetPerusahaan(){
  var g=getSet,addr=companyAddr();
  var form=formCard('setCoForm','Identitas perusahaan',
    inp('sNama','Nama perusahaan','value="'+esc(S.company)+'" autocomplete="organization" required','wide')+
    inp('sSing','Singkatan logo (maks. 3 huruf)','value="'+esc(g('singkatan'))+'" maxlength="3" autocomplete="off"')+
    inp('sTag','Keterangan di bawah nama','value="'+esc(g('tagline'))+'" placeholder="mis. Distributor alat tulis" autocomplete="off"')+
    inp('sAlamat','Alamat','value="'+esc(g('alamat'))+'" autocomplete="street-address"','wide')+
    inp('sTelp','Telepon','value="'+esc(g('telepon'))+'" autocomplete="tel"')+inp('sEmail','Email','type="email" value="'+esc(g('email'))+'" autocomplete="email"')+
    inp('sWeb','Situs web','value="'+esc(g('website'))+'" autocomplete="url"')+inp('sNpwp','NPWP','value="'+esc(g('npwp'))+'" autocomplete="off"')+sel('sPkp','Status pengusaha kena pajak (PKP)','<option value="PKP"'+(isPkp()?' selected':'')+'>Sudah PKP (memungut dan mengkreditkan PPN)</option><option value="Non PKP"'+(isPkp()?'':' selected')+'>Belum PKP (tidak memungut PPN)</option>')+inp('sPkpTgl','Tanggal pengukuhan PKP','type="date" value="'+esc(g('pkpTgl'))+'"')+
    '<div class="wide logobox"><div class="logoprev" id="logoPrev">'+(getSet('logo')?'<img alt="Logo perusahaan" src="'+esc(getSet('logo'))+'">':'<span class="dim">Belum ada logo</span>')+'</div><div class="logoact"><label class="btn" for="sLogo">'+(getSet('logo')?'Ganti logo':'Unggah logo')+'</label><input type="file" id="sLogo" accept="image/png,image/jpeg,image/webp,image/gif" class="vh">'+(getSet('logo')?'<button type="button" class="btn" data-act="logo-del">Hapus logo</button>':'')+'<span class="hint">PNG atau JPG, otomatis diperkecil. Logo tampil di header, layar masuk, dan kop PDF. Latar transparan diganti putih.</span></div></div>',
    'Simpan identitas','Status PKP menentukan apakah PPN dipungut pada penjualan, PPN masukan dikreditkan, dan kewajiban PPN muncul di kalender dan laporan. Nama, alamat, dan NPWP tampil sebagai kop pada semua laporan dan form PDF/CSV, dan nama serta singkatan tampil di header dasbor.','s8');
  var kop='<section class="card s4"><h2>Pratinjau kop</h2><div class="paper kop">'+(getSet('logo')?'<img class="phlogo" alt="" src="'+esc(getSet('logo'))+'">':'')+'<div class="ph">'+esc(S.company||'Nama perusahaan')+'</div>'+(addr.length?'<p class="sub">'+esc(addr.join('  |  '))+'</p>':'<p class="sub dim">Alamat, telepon, dan NPWP belum diisi.</p>')+'<h3 style="margin-top:12px">Judul laporan</h3></div>'+
    '<p class="hint" style="margin-top:8px">'+(S.demo||S.idx.Pengaturan?'Disimpan di sheet Pengaturan Google Sheets Anda dan berlaku untuk semua pengguna.':'Sheet Pengaturan belum ada, jadi pengaturan hanya tersimpan di peramban ini.')+'</p></section>';
  return'<div class="grid">'+form+kop+'</div>';
}
function logoFromFile(file){
  return new Promise(function(res,rej){
    var url=URL.createObjectURL(file),im=new Image();
    im.onload=function(){
      try{
        var best=null,sizes=[240,200,160,120,90];
        for(var i=0;i<sizes.length&&!best;i++){
          var sc=Math.min(1,sizes[i]/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*sc)),h=Math.max(1,Math.round(im.height*sc)),c=document.createElement('canvas');
          c.width=w;c.height=h;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
          for(var q=.88;q>=.5;q-=.12){var u=c.toDataURL('image/jpeg',q);if(u.length<=42000){best=u;break}}
        }
        URL.revokeObjectURL(url);best?res(best):rej(new Error('Gambar terlalu rumit untuk diperkecil. Pakai gambar yang lebih sederhana.'));
      }catch(e){rej(e)}
    };
    im.onerror=function(){URL.revokeObjectURL(url);rej(new Error('File gambar tidak bisa dibaca.'))};
    im.src=url;
  });
}
async function onLogoFile(f){
  if(!f)return;
  if(!/^image\//.test(f.type))return fail('setCoForm','Pilih file gambar (PNG atau JPG).');
  setMsg('setCoForm','Memproses logo…',false);
  try{var u=await logoFromFile(f);await saveSettings('setCoForm',{logo:u},'Logo disimpan.')}catch(e){fail('setCoForm',e.message||'Gagal memproses logo.')}
  renderView();
}
function onSetCo(){
  var nama=v('sNama').trim();if(!nama)return fail('setCoForm','Isi nama perusahaan.');
  setMsg('setCoForm','Menyimpan…',false);
  saveSettings('setCoForm',{perusahaan:nama,singkatan:v('sSing').trim().toUpperCase(),tagline:v('sTag').trim(),alamat:v('sAlamat').trim(),telepon:v('sTelp').trim(),email:v('sEmail').trim(),website:v('sWeb').trim(),npwp:v('sNpwp').trim(),pkp:v('sPkp'),pkpTgl:v('sPkpTgl')},'Identitas perusahaan disimpan.');
}
function viewSetPengesahan(){
  var form=formCard('setSgForm','Nama penandatangan default',
    inp('waMgr','No. WhatsApp Manager Operasional (penyetuju)','inputmode="tel" autocomplete="off" placeholder="Contoh: 0812xxxxxxx" value="'+esc(getSet('waMgr',''))+'"')+inp('waAcc','No. WhatsApp Accounting (pemeriksa)','inputmode="tel" autocomplete="off" placeholder="Contoh: 0812xxxxxxx" value="'+esc(getSet('waAcc',''))+'"')+inp('sgBuat','Dibuat oleh (staf)','value="'+esc(S.signBuat)+'" autocomplete="off"')+inp('sgMgr','Manager Operasional','value="'+esc(S.signMgr)+'" autocomplete="off"')+inp('sgGm','General Manager','value="'+esc(S.signGm)+'" autocomplete="off"')+inp('sgAcc','Accounting (pemeriksa pengajuan)','value="'+esc(S.signAcc)+'" autocomplete="off"')+inp('sgFin','Finance (pencair pengajuan)','value="'+esc(S.signFin)+'" autocomplete="off"'),
    'Simpan','Nama ini dicetak pada blok pengesahan di semua laporan dan form, dan dicatat saat dokumen disetujui. Nama Accounting dan Finance dipakai sebagai nama bawaan di Pengajuan Anggaran bila yang memproses tidak punya akun. Kosongkan bila ingin tanda tangan basah saja.','s8');
  var paper='<section class="card s4"><h2>Pratinjau pengesahan</h2>'+signHtml({divisi:'Umum',kind:'x'})+'</section>';
  return'<div class="grid">'+form+paper+'</div>';
}
function onSetSg(){setMsg('setSgForm','Menyimpan…',false);saveSettings('setSgForm',{waMgr:v('waMgr').trim(),waAcc:v('waAcc').trim(),signBuat:v('sgBuat').trim(),signMgr:v('sgMgr').trim(),signGm:v('sgGm').trim(),signAcc:v('sgAcc').trim(),signFin:v('sgFin').trim()},'Penandatangan disimpan.')}
function viewSetUmum(){
  var form=formCard('setUmForm','Preferensi tampilan dan input',
    sel('suPer','Periode awal saat dasbor dibuka',SET_PERIODE.map(function(x){return'<option value="'+x[0]+'"'+(x[0]===(getSet('periode','bulan'))?' selected':'')+'>'+x[1]+'</option>'}).join(''))+
    sel('suPpn','PPN bawaan di form penjualan','<option value="Ya"'+(S.ppnDefault==='Ya'?' selected':'')+'>Dengan PPN</option><option value="Tidak"'+(S.ppnDefault==='Tidak'?' selected':'')+'>Tanpa PPN</option>'),
    'Simpan','Berlaku untuk semua pengguna dasbor ini; pilihan periode masih bisa diganti kapan saja di bilah filter.','s8');
  var conn='<section class="card s4"><h2>Sumber data</h2><dl class="kv"><dt>Status</dt><dd>'+(S.conn.state==='ok'?'Terhubung':'Belum terhubung')+'</dd><dt>Google Sheets</dt><dd>'+esc(S.title||'-')+'</dd><dt>Sheet Pengaturan</dt><dd>'+(S.demo||S.idx.Pengaturan?'Ada':'Belum ada')+'</dd></dl><p class="hint" style="margin-top:8px">Hubungkan, putuskan, siapkan, atau kosongkan sheet lewat <a href="#setdb">Pengaturan > Database</a>.</p></section>';
  return'<div class="grid">'+form+conn+'</div>';
}
function onSetUm(){setMsg('setUmForm','Menyimpan…',false);saveSettings('setUmForm',{periode:v('suPer'),ppnDefault:v('suPpn')},'Preferensi disimpan.')}
function viewSetPajak(){return'<div class="grid"><div class="s12">'+taxParamsHtml(true)+'</div></div>'}
function viewPengguna(){
  if(!canGroup('pengguna'))return'<section class="card"><p class="empty">Hanya Admin yang dapat membuka menu ini.</p></section>';
  var rows=S.data.pengguna.filter(function(u){return qmatch(u.nama,u.userId,u.peran)});
  var boxes=aksTree('u',(PRESET.Admin.akses||[]).join(','));
  var form=formCard('userForm','Buat akun pengguna',
    inp('uNama','Nama','required autocomplete="off"')+inp('uUser','User ID','required autocomplete="off" autocapitalize="none" placeholder="mis. sari.fin"')+
    inp('uPass','Sandi awal (minimal 6 karakter)','type="password" autocomplete="new-password" required')+inp('uPass2','Ulangi sandi','type="password" autocomplete="new-password" required')+
    sel('uPeran','Jabatan',PERAN.map(function(p){return'<option>'+esc(p)+'</option>'}).join(''))+sel('uMode','Mode','<option>Edit</option><option>Lihat</option>')+
    inp('uEmail','Email (opsional)','type="email" autocomplete="off"','wide')+
    '<fieldset class="wide chks aks" id="uTree"><legend>Menu dan sub menu yang boleh dibuka</legend>'+boxes+'</fieldset>'+
    '<fieldset class="wide chks aks" id="ueTree" hidden><legend>Mode Lihat: menu dan sub menu yang tetap boleh diedit</legend>'+aksTree('ue','')+'</fieldset>',
    'Buat akun','Pilih jabatan untuk mengisi menu standarnya; menu masih bisa disesuaikan per orang. Sandi disimpan sebagai hash (PBKDF2) di sheet Pengguna, bukan teks biasa. Sampaikan User ID dan sandi awal kepada karyawan secara langsung.','s12');
  var opts=S.data.pengguna.map(function(u,i){return'<option value="'+i+'">'+esc(u.nama+(u.userId?' ('+u.userId+')':''))+'</option>'}).join('');
  var pw=formCard('pwForm','Atur atau reset sandi',
    sel('pUser','Pengguna',opts,'wide')+inp('pUserId','User ID (diisi bila belum ada)','autocomplete="off" autocapitalize="none" placeholder="hanya jika kosong"','wide')+
    inp('pPass','Sandi baru','type="password" autocomplete="new-password" required')+inp('pPass2','Ulangi sandi','type="password" autocomplete="new-password" required'),
    'Simpan sandi','Untuk akun lama yang belum punya User ID atau sandi, atau bila karyawan lupa sandi. Menonaktifkan akun: ubah kolom Aktif jadi Tidak lewat tombol Ubah.','s6');
  return'<div class="grid"><section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> pengguna</span><span>'+rows.filter(function(u){return String(u.aktif||'Ya').toLowerCase()!=='tidak'}).length+' aktif</span></div>'+table('pengguna',userCols(),rows,{empty:'Belum ada pengguna. Tambahkan Admin pertama di bawah.'})+
    '<p class="hint" style="margin-top:10px">Login ini membatasi tampilan dasbor sesuai jabatan. Siapa pun yang punya akses langsung ke Google Sheets tetap bisa membaca atau mengubah datanya, termasuk hash sandi, jadi atur juga izin berbagi sheet di Google Sheets.</p></section>'+form+accCard()+pw+'</div>';
}
function presetFill(){
  var pr=PRESET[v('uPeran')];if(!pr)return;
  aksApply($('uTree'),pr.akses.join(','));
  var m=$('uMode');if(m)m.value=pr.mode;
  uEditToggle();
}
function uEditToggle(){var f=$('ueTree'),m=$('uMode');if(f&&m)f.hidden=m.value!=='Lihat'}
function userColsOk(fid){
  if(S.demo)return true;
  var ix=S.idx.Pengguna;
  if(!ix){fail(fid,'Sheet Pengguna belum ada. Pilih "Siapkan sheet kosong" di Pengaturan > Database lebih dulu.');return false}
  if(ix.userId===undefined||ix.sandi===undefined){fail(fid,'Tambahkan kolom "User ID" dan "Sandi" di sheet Pengguna (baris 1, di kanan kolom Aktif) lebih dulu.');return false}
  return true;
}
async function onUser(){
  var nama=v('uNama').trim(),peran=v('uPeran'),uid=normUid(v('uUser')),p1=$('uPass').value,p2=$('uPass2').value;
  if(!nama)return fail('userForm','Isi nama pengguna.');
  if(!/^[a-z0-9._-]{3,30}$/.test(uid))return fail('userForm','User ID 3-30 karakter: huruf kecil, angka, titik, garis bawah, strip.');
  if(!userColsOk('userForm'))return;
  if(S.data.pengguna.some(function(u){return normUid(u.userId)===uid}))return fail('userForm','User ID itu sudah dipakai.');
  if(!pwOk(p1))return fail('userForm','Sandi minimal 6 karakter.');
  if(p1!==p2)return fail('userForm','Pengulangan sandi tidak sama.');
  var ake=v('uMode')==='Lihat'?aksRead($('ueTree')):[];
  if(ake.length&&!S.demo&&S.idx.Pengguna&&S.idx.Pengguna.aksesEdit===undefined)return fail('userForm','Tambahkan kolom "Akses Edit" di sheet Pengguna (baris 1, di kanan kolom Sandi) lebih dulu agar izin edit per menu bisa disimpan.');
  var ak=aksRead($('uTree'));
  if(peran==='Admin')ak.push('pengguna');
  if(!ak.length)return fail('userForm','Pilih minimal satu menu.');
  setMsg('userForm','Menyimpan…',false);
  var hs;try{hs=S.demo?p1:await pwHash(p1)}catch(e){return fail('userForm',shortMsg(e.message))}
  commit('userForm',{appends:[['Pengguna',[{nama:nama,email:v('uEmail').trim(),uid:'',peran:peran,akses:ak.join(','),mode:v('uMode'),aktif:'Ya',userId:uid,sandi:hs,aksesEdit:ake.join(',')}]]],ok:'Akun '+uid+' dibuat.'});
}
async function onPw(){
  var u=S.data.pengguna[+v('pUser')],p1=$('pPass').value,p2=$('pPass2').value;
  if(!u)return fail('pwForm','Pilih pengguna.');
  if(!pwOk(p1))return fail('pwForm','Sandi minimal 6 karakter.');
  if(p1!==p2)return fail('pwForm','Pengulangan sandi tidak sama.');
  var nid=u.userId||normUid(v('pUserId'));
  if(!/^[a-z0-9._-]{3,30}$/.test(nid))return fail('pwForm','Pengguna ini belum punya User ID. Isi User ID (3-30 karakter, huruf kecil/angka).');
  if(S.data.pengguna.some(function(x){return x!==u&&normUid(x.userId)===normUid(nid)}))return fail('pwForm','User ID itu sudah dipakai.');
  if(!userColsOk('pwForm'))return;
  setMsg('pwForm','Menyimpan…',false);
  var hs;try{hs=S.demo?p1:await pwHash(p1)}catch(e){return fail('pwForm',shortMsg(e.message))}
  var ups=[{sheet:'Pengguna',obj:u,field:'sandi',value:hs}];
  if(!u.userId)ups.unshift({sheet:'Pengguna',obj:u,field:'userId',value:nid});
  commit('pwForm',{updates:ups,ok:'Sandi '+nid+' diatur.'});
}

var FORMS={hrCutiForm:onCutiBaru,hrDataForm:onHrData,hrRekForm:onRekBaru,bkMetForm:onBkMetrik,rvForm:onCatatanLap,bkForm:onBkBaru,crForm:onCrBaru,crUpdForm:onCrUpd,kuForm:onKirimUlang,pgForm:onPenggantian,tgForm:onTugasBaru,tgUpdForm:onTugasUpd,rbnForm:onRbn,kolDataForm:onKolData,kolKampForm:onKolKamp,kolKampUpd:onKolKampUpd,kolBiayaForm:onKolBiaya,kolBayarForm:onKolBayar,mpJurnalForm:onMpJurnal,mpTarikForm:onMpTarik,jpForm:onJpBuat,jpRevForm:onJpBalik,resForm:onReseller,resMstForm:onResMaster,resHrgForm:onResHarga,kryForm:onKry,libForm:onLibur,psakF:onPsak,txpForm:onTaxPlan,txbForm:onTaxBunga,apForm2:onAudProg,apUpd:onAudProgUpd,audSmpForm:onAudSampel,krForm:onKrForm,rjForm:onReturJual,sabForm:onSab,sdiForm:onDeposit,jbForm:onJbForm,pkForm:onPkForm,apAturForm:onApAtur,bdForm:onBudgetDiv,rcForm:onRekonCod,gsForm:onGaStok,gmForm:onGaMasuk,gkForm:onGaKeluar,nnForm:onRekonNon,nnfForm:onRekonNonFile,gqForm:onGaMintaBuat,gjForm:onGaJatah,rbForm:onRekonBank,opnJadwalForm:onOpnJadwal,opnBatchForm:onOpnBatch,saForm:onSaldoAwal,rbtForm:onReturBeli,dunForm:onDun,audForm:onAudit,audUpd:onAuditUpd,invManForm:onInvMan,invForm:onInvSet,rtrForm:onRetur,asImpForm:onAsImport,asForm:onAsetReg,lepasForm:onAsetLepas,asEntForm:onAsEnt,asKatForm:onAsKat,mpaForm:mpaSave,tokoForm:onToko,accForm:onAcc,agForm:onAg,pindahForm:onPindah,paForm:onPa,paCairForm:onPaCair,paCatForm:function(){},impForm:onImpor,saleForm:onSale,kasForm:onKas,pelForm:onPel,hutForm:onHut,pbForm:onPb,jrnForm:onJrn,pjkForm:onPjk,asetForm:onAset,akunForm:onAkun,terimaForm:onTerima,keluarForm:onKeluar,transferForm:onTransfer,opnameForm:onOpname,brgForm:onBrg,angForm:onAng,edForm:onEdSave,apForm:function(){},userForm:onUser,setCoForm:onSetCo,setSgForm:onSetSg,setUmForm:onSetUm,pwForm:onPw,poForm:onPo,poRecvForm:onPoRecv,poInvForm:onPoInv,supForm:onSup,tpForm:onTargetPic,agForm:onAgenda,clForm:onClaim,clUpForm:onClaimUp,pcForm:onPetty,pcPlForm:onPcPlafon,pkForm:onPk,pkTrackForm:onPkTrack,brandForm:onBrand,targetForm:onTarget,iklanForm:onIklan};

/* ---------- event ---------- */
window.addEventListener('hashchange',function(){setTab(location.hash.slice(1))});
$('connForm').addEventListener('submit',function(e){e.preventDefault();connect($('sheetUrl').value)});
function onRangeChange(e){
  var f=$('fFrom').value,t=$('fTo').value;
  if(!pdate(f)||!pdate(t))return;
  if(pdate(f)>pdate(t)){if(e.target.id==='fFrom'){t=f;$('fTo').value=t}else{f=t;$('fFrom').value=f}}
  S.from=f;S.to=t;lsSet('dasbor.from',f);lsSet('dasbor.to',t);S.limit={};renderKpis();renderView();
}
$('fFrom').addEventListener('change',onRangeChange);$('fTo').addEventListener('change',onRangeChange);
$('fCat').addEventListener('change',function(){S.cat=this.value;renderKpis();renderView()});
var qT=0;$('fQ').addEventListener('input',function(){S.q=this.value;S.limit={};clearTimeout(qT);qT=setTimeout(function(){renderKpis();renderView()},220)});
document.addEventListener('submit',function(e){
  var d0=e.target&&e.target.dataset;
  if(d0&&(d0.gateLogin!==undefined||d0.gateBoot!==undefined||d0.gateConn!==undefined||d0.gateReg!==undefined)){
    e.preventDefault();
    if(d0.gateLogin!==undefined)doLogin();else if(d0.gateReg!==undefined)doRegister();else if(d0.gateBoot!==undefined)doBootstrap();else{gmsg('');connect($('gSheet').value)}
    return;
  }
  var id=d0&&d0.form;
  if(!id||!FORMS[id])return;
  e.preventDefault();
  /* Hanya tolak saat ada penyimpanan lain yang sedang berjalan (cegah tercatat ganda). Muat data di latar tidak boleh membuat tombol mati; commit() menunggunya. */
  if(S.busy&&S._inCommit){setMsg(id,'Sedang menyimpan, mohon tunggu sebentar…',false);return}
  setMsg(id,'',false);
  FORMS[id]();
});
document.addEventListener('click',function(e){if(!e.target.closest('.tabdd')||e.target.closest('.tabmenu a'))document.querySelectorAll('.tabdd.open').forEach(function(x){x.classList.remove('open');x.firstChild.setAttribute('aria-expanded','false')})});
document.addEventListener('click',function(e){if(S.notifOpen&&!e.target.closest('#notifWrap')){S.notifOpen=false;renderNotif()}});
document.addEventListener('toggle',function(e){if(e.target&&e.target.id==='asMaster')S.asMasterOpen=e.target.open},true);
document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='k'){e.preventDefault();var b=$('gsBox');if(b&&!b.hidden)gsClose();else if(S.data)gsOpen()}else if(e.key==='Escape'){var b2=$('gsBox');if(b2&&!b2.hidden)gsClose()}});
document.addEventListener('click',function(e){var b=$('gsBox');if(b&&!b.hidden&&e.target===b)gsClose()});
document.addEventListener('input',function(e){
  var t=e.target;
  if(t.id==='rptQ'){rptFilter(t.value);return}
  if(t.id==='pbSup'){pbSupSisa();return}
  if(t.dataset&&t.dataset.pb){pbRecalc(e);return}
  if(t.id==='sabRek'){S.sab=t.value;renderView();return}
  if(t.id&&t.id.indexOf('kal')===0&&kalInput(t))return;
  if(t.id&&t.id.indexOf('mgt')===0&&mtInput(t))return;
  if(t.id==='gsQ'){gsRender();return}
  if(t.id&&t.id.indexOf('rk')===0&&rkInput(t))return;
  if(t.id&&t.id.indexOf('lj')===0&&ljInput(t))return;
  if(t.id&&t.id.indexOf('pat')===0&&patInput(t))return;
  if(t.id&&t.id.indexOf('kasn')===0&&kasnInput(t))return;
  if(t.id&&t.id.indexOf('al')===0&&/^al(On_|Th_|Wa|Email)/.test(t.id)&&alInput(t))return;
  if(t.dataset&&t.dataset.fresi!==undefined){S.fpResi=S.fpResi||{};S.fpResi[t.dataset.fresi]=t.value;return}
  if(t.id==='mpQ'){mpS().q=t.value;renderView();var q0=$('mpQ');if(q0){q0.focus();q0.setSelectionRange(q0.value.length,q0.value.length)}return}
  if(t.id==='mpFrom'||t.id==='mpTo'){mpS()[t.id==='mpFrom'?'from':'to']=t.value;renderView();return}
  if(t.closest&&t.closest('#asForm')){asFormSync(t.id);return}
  if(t.id==='rtScan'){var rv=String(t.value||'').trim().toUpperCase();if(rtPending().some(function(x){return String(x.resi).toUpperCase()===rv}))rtPick(rv);return}
  if(t.id==='asfSt'||t.id==='asfKat'||t.id==='asfEnt'||t.id==='asfKon'){asS()[{asfSt:'st',asfKat:'kat',asfEnt:'ent',asfKon:'kon'}[t.id]]=t.value;renderView();return}
  if(t.id==='asYr'){S.asYr=+t.value;renderView();return}
  if(t.id==='plSeg'){nxS().plSeg=t.value;renderView();return}
  if(/^edl\d+_/.test(t.id)){edlTot();return}
  if(t.id==='rPo'){var rl=$('rLines');if(rl)rl.innerHTML=poRecvLines(t.value);return}
  if(t.id==='rbAkun'){nxS().rbAkun=t.value;renderView();return}
  if(t.id==='opnGud'){nxS().opG=t.value;renderView();return}
  if(t.dataset&&t.dataset.opk!==undefined){var opr=t.closest('tr'),opc=opr&&opr.querySelector('.opd');if(opc){var opd=t.value===''?null:Math.floor(+t.value)-(+t.dataset.sys);opc.textContent=opd==null?'':(opd>0?'+':'')+nf.format(opd);opc.style.color=opd?'var(--crit,#c0392b)':''}return}
  if(t.id==='sptYr'){S.sptYr=+t.value;S.msg.sptForm=null;renderView();return}
  if(t.id==='mpaCh'){mpSA().ch=t.value;renderView();return}
  if(t.id==='mpaPay'){mpSA().pay=t.value;renderView();return}
  if(t.id==='mpaBP'){mpSA().bulkPay=t.value;return}
  if(t.id==='mpaBS'){mpSA().bulkSt=t.value;return}
  if(t.id==='mpToko'){mpS().toko=t.value;renderView();return}
  if(t.id==='mpTipe'){mpS().tipe=t.value;renderView();return}
  if(t.id==='mpTokoIn'){mpS().impToko=t.value;return}
  if(t.id==='mpCh'){mpS().impCh=t.value;renderView();return}
  if(t.id==='fpQ'){S.fpQ=t.value;var fl=$('fpList');if(fl)fl.innerHTML=fpListHtml();return}
  if(t.id==='fpGud'){S.fpGud=t.value;renderView();return}
  if(t.id==='fpEks'){S.fpEks=t.value;renderView();return}
  if(t.id==='mfTgl'){S.mfTgl=t.value;renderView();return}
  if(t.id==='mfEksp'){S.mfEksp=t.value;renderView();return}
  if(t.matches&&t.matches('input[data-ag]')){[].forEach.call(t.closest('.atg').querySelectorAll('input[data-at]'),function(x){x.checked=t.checked});aksSync(t.closest('fieldset'));return}
  if(t.matches&&t.matches('input[data-at]')){aksSync(t.closest('fieldset'));return}
  if(t.id==='xUser'){S.accIdx=+t.value;renderView();return}
  if(t.closest&&t.closest('#saleBox')){
    if(t.id==='fBJenis'){bonusToggle()}
    if(t.id==='pcJenis'){pcToggle()}
    if(t.id==='fMetode'){var fl=$('fAkunL');if(fl)fl.hidden=v('fMetode')!=='lunas';codToggle();calcSale()}
    if(t.id==='fProd'||t.id==='fQty')stokWarn();
    if(t.id==='fProd'){var pp=S.data.stok.find(function(x){return x.kode===t.value});if(pp&&$('fHarga'))$('fHarga').value=pp.hjual}
    if(t.id==='fPel'){var lp=S.data.penjualan.filter(function(x){return x.pelanggan===t.value&&(x.hp||x.alamat)}).sort(function(a,b){return b.tgl-a.tgl})[0];if(lp)[['fHp','hp'],['fProv','prov'],['fKota','kota'],['fKec','kec'],['fPos','kodepos'],['fAlamat','alamat']].forEach(function(z){var e=$(z[0]);if(e&&!e.value&&lp[z[1]])e.value=lp[z[1]]})}
    calcSale();
  }
  if(t.closest&&t.closest('#poLines'))updatePoTot();
  if(t.closest&&t.closest('#paLines'))updatePaTot();
  if(t.classList&&t.classList.contains('pck'))updatePaSel();
  if(t.classList&&t.classList.contains('pnom')){var rc=t.closest('tr').querySelector('.pck');if(rc&&!rc.checked&&t.value!=='')rc.checked=true;updatePaSel()}
  if(t.closest&&t.closest('#opnameForm'))calcOp();
  if(t.dataset&&t.dataset.jf){S.jf[t.dataset.jf]=t.value}
  if(t.dataset&&t.dataset.jl){
    var p=t.dataset.jl.split('|'),l=S.jf.lines[+p[0]];if(!l)return;
    l[p[1]]=t.value;
    var td=0,tk=0;S.jf.lines.forEach(function(x){td+=num(x.debit);tk+=num(x.kredit)});
    var ok=Math.abs(td-tk)<0.5&&td>0;
    if($('jTd')){$('jTd').textContent=rp(td);$('jTk').textContent=rp(tk);$('jOk').innerHTML=ok?chip('Seimbang','ok'):chip(td||tk?'Selisih '+rp(td-tk):'Belum diisi',td||tk?'crit':'')}
  }
  if(t.id==='rptBuat'){saveSettings('',{signBuat:t.value})}
  if(t.id==='rptMgr'){saveSettings('',{signMgr:t.value})}
  if(t.id==='rptGm'){saveSettings('',{signGm:t.value})}
  if(t.id==='rptCo'){saveSettings('',{perusahaan:t.value});var ph=$('phName');if(ph)ph.textContent=t.value}
});
document.addEventListener('change',function(e){
  if(e.target.dataset&&e.target.dataset.pb){pbRecalc(e);return}
  if(e.target.id==='pbSup'){pbSupSisa();return}
  var t=e.target;
  if(t.id==='kalBln'){kalGoto(t.value);return}
  if(t.id&&t.id.indexOf('isl')===0&&islChange(t))return;
  if(t.id==='impFiles'){onImpFiles(t.files);return}
  if(t.id==='mpFile'){var fl=t.files;mpReadFiles(fl,t.dataset.kind);return}
  if(t.id==='nnFile'){nxFile('nn',t.files&&t.files[0]);return}
  if(t.id==='rcFile'){nxFile('rc',t.files&&t.files[0]);return}
  if(t.id==='rbFile'){nxFile('rb',t.files&&t.files[0]);return}
  if(t.id==='soFile'){nxFile('so',t.files&&t.files[0]);return}
  if(t.id==='asImpFile'){asImpFile(t.files&&t.files[0]);return}
  if(t.id==='sLogo'){onLogoFile(t.files&&t.files[0]);t.value='';return}
  if(t.id==='impStok'){impOpt().stok=t.checked;renderView();return}
  if(t.id==='impPost'){impOpt().post=t.checked;renderView();return}
  if(t.id==='impAkun'){impOpt().akun=t.value;renderView();return}
  if(t.id==='rptKind'){S.rpt=t.value;renderView();return}
  if(t.id==='mxSet'){S.mxSet=t.value;return}
  if(t.id==='bktYm'){S.bktYm=t.value||buktiYm();renderView();return}
  if(t.id==='bktRek'){S.bktRek=t.value;renderView();return}
  if(t.id==='bktJ'){S.bktJ=t.value;renderView();return}
  if((t.id==='kimFile'||t.id==='kimMode')&&kimChange(t))return;
  if(t.id==='kyFSt'){kS().st=t.value;renderView();return}
  if(t.id==='kyFDept'){kS().dept=t.value;renderView();return}
  if(t.id==='gkPen'||t.id==='gqPem'){kryAutoDiv(t)}
  if(t.id==='tbYear'){S.tbYear=+t.value;S.tbConfirm='';renderView();return}
  if(t.id==='bkFile'){onPickBackup(t.files&&t.files[0]);return}
  if(t.id==='bkUser'){bkState().withUser=t.checked;return}
  if(t.id==='bkRAuto'){bkState().restoreAuto=t.checked;return}
  if(t.id==='rsAuto'){bkState().auto=t.checked;return}
  if(t.id.indexOf('rsG_')===0){bkState().rs[t.id.slice(4)]=t.checked;return}
  if(t.id.indexOf('bkIt_')===0){var bi=bkState().items;if(bi)bi[+t.id.slice(5)].on=t.checked;return}
  if(t.id.indexOf('xjAg_')===0){var xa=xjState();xa.ag[t.dataset.n]=t.checked;renderView();return}
  if(t.id==='acxFmt'||t.id==='acxFrom'||t.id==='acxTo'){var as=acxState();as[t.id==='acxFmt'?'fmt':t.id==='acxFrom'?'from':'to']=t.value;renderView();return}
  if(t.id==='xjFrom'||t.id==='xjTo'){var xs=xjState();xs[t.id==='xjFrom'?'from':'to']=t.value;renderView();return}
  if(t.id==='xjAll'){var xb=xjState();xjNames().forEach(function(n){xb.ag[n]=t.checked});renderView();return}
  if(t.id.indexOf('fx_')===0){S.fx[t.id.slice(3)]=t.value;S.limit={};renderKpis();renderView();return}
  if(t.id==='pkSt'){S.pkSt=t.value;S.limit={};renderView();return}
  if(t.id==='pkSel'){S.pkResi=t.value;renderView();return}
  if(t.id==='rekapGran'){S.rekapGran=t.value;S.limit={};renderView();return}
  if(t.id==='bFak'){var op=t.options[t.selectedIndex],pe=$('bPel');if(pe&&op&&op.dataset.pel)pe.value=op.dataset.pel;return}
  if(t.id==='rptAkun'){S.rptAkun=t.value;renderView();return}
  if(t.id==='uPeran'){presetFill();return}
  if(t.id==='uMode'){uEditToggle();return}
  if(t.id==='apRole'){S.role=t.value;lsSet('dasbor.role',t.value);renderView();return}
  if(t.id==='kKode'){S.kartuKode=t.value;renderView();return}
  if(t.id==='kGud'){S.kartuGud=t.value;renderView();return}
  if(t.closest&&t.closest('#opnameForm')){calcOp()}
  if(t.id==='glAkun'){S.glAkun=t.value;renderView();return}
  if(t.id==='kbRek'){S.kbRek=t.value;renderView();return}
  if(t.id==='pjJ'){S.pjkJournal=t.checked;return}
  if(t.dataset&&t.dataset.done!==undefined){S.done[t.dataset.done]=t.checked?1:0;if(!t.checked)delete S.done[t.dataset.done];lsSet('dasbor.done',JSON.stringify(S.done));renderView();return}
  if(t.dataset&&t.dataset.tax){
    var k=t.dataset.tax,val=k==='dpp'?parseFrac(t.value):num(t.value);
    if(isFinite(val)&&val>0&&(k!=='dpp'||val<=1.5)){S.tax[k]=val;lsSet('dasbor.tax',JSON.stringify(S.tax));var tm={};tm['tax.'+k]=val;saveSettings('',tm)}
    renderKpis();renderView();return;
  }
  if(t.dataset&&t.dataset.jl&&t.tagName==='SELECT'){var p=t.dataset.jl.split('|');if(S.jf.lines[+p[0]])S.jf.lines[+p[0]][p[1]]=t.value}
});
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-period],[data-cat],[data-sort],[data-more],[data-act],[data-dl],[data-mdx],[data-xj],[data-bk],[data-tb],[data-pj],[data-fp],[data-edit],[data-print],[data-ag],[data-ap],[data-apform],[data-pa]');
  if(!t)return;
  var ds=t.dataset;
  if(ds.period){if(ds.period==='kustom'&&(!S.from||!S.to)){var r0=range();S.from=iso(new Date(TODAY.getFullYear(),TODAY.getMonth(),1));S.to=iso(TODAY)}S.period=ds.period;renderNav();renderKpis();renderView();return}
  if(ds.cat){S.cat=S.cat===ds.cat?'':ds.cat;$('fCat').value=S.cat;renderKpis();renderView();return}
  if(ds.sort){var p=ds.sort.split('|'),st=S.sort[p[0]]||(S.sort[p[0]]={k:p[1],d:-1});if(st.k===p[1])st.d=-st.d;else{st.k=p[1];st.d=1}renderView();return}
  if(ds.more){S.limit[ds.more]=(S.limit[ds.more]||50)+50;renderView();return}
  if(ds.pa){var pz=ds.pa.split('|');paAct(pz[0],pz[1]);return}
  if(ds.ap){var az=ds.ap.split('|');apAct(az[0],az[1]);return}
  if(ds.apform){var aa=S.data.persetujuan.find(function(x){return x.no===ds.apform}),ix=aa?S.data[keyOf(aa.dok)].findIndex(function(o){return docRef(aa.dok,o,0)===aa.ref||(/^Baris /.test(aa.ref))}):-1;if(aa&&ix>=0){var ob=S.data[keyOf(aa.dok)].find(function(o,i){return docRef(aa.dok,o,i)===aa.ref});if(ob)printForm(aa.dok,S.data[keyOf(aa.dok)].indexOf(ob));else toast('Dokumen sumber tidak ditemukan.',true)}else toast('Dokumen sumber tidak ditemukan.',true);return}
  if(ds.ag){agAct(ds.ag);return}
  if(ds.print){var fz=ds.print.split('|');printForm(fz[0],+fz[1]);return}
  if(ds.edit){var ez=ds.edit.split('|');openEditor(ez[0],+ez[1]);return}
  if(ds.fp){S.fpMode=ds.fp;renderView();return}
  if(ds.dl){var q=ds.dl.split('|');downloadReport(q[1],q[0]);return}
  if(ds.bk){var bkv=ds.bk;if(bkv==='backup')onBackup();else if(bkv==='restore')onRestore();else if(bkv==='reset')onReset();return}
  if(ds.tb){var tq=ds.tb.split('|');onTb(tq[0],tq[1]);return}
  if(ds.mdx){var qx=ds.mdx.split('|');exportMaster(qx[0],qx[1]);return}
  if(ds.xj){exportJual(ds.xj);return}
  if(ds.pj){var z=ds.pj.split('|');if(!S.busy)onPjAct(z[0],+z[1]);return}
  var a=ds.act;
  if(a==='mp-detail'){mpDetailOpen(t.dataset.ch,t.dataset.no)}
  else if(a==='mpd-close'){mpDetailClose()}
  else if(a==='mpd-del'){if(!canDelete())return delDenied();S.mpd.conf=true;mpDetailRender()}
  else if(a==='mpd-del-no'){S.mpd.conf=false;mpDetailRender()}
  else if(a==='mpd-del-yes'){mpDetailDelete()}
  else if(a==='ed-close'){closeEditor()}
  else if(a==='edl-add'){edlSync();S.ed.L.push({o:null,v:{akun:'',debit:'',kredit:''}});renderEditor();var ne=$('edl'+(S.ed.L.length-1)+'_akun');if(ne)ne.focus()}
  else if(a==='edl-del'){edlSync();var li=+t.dataset.i,ll=S.ed.L[li];if(ll){if(ll.o)ll.del=true;else S.ed.L.splice(li,1);renderEditor()}}
  else if(a==='tabdd'){var dd=t.closest('.tabdd'),was=dd.classList.contains('open');document.querySelectorAll('.tabdd.open').forEach(function(x){x.classList.remove('open');x.firstChild.setAttribute('aria-expanded','false')});if(!was){dd.classList.add('open');t.setAttribute('aria-expanded','true')}}
  else if(a==='kal-add'){var kk=kalState();kk.pos.push({nama:'Pos baru',pct:0,real:0,auto:''});renderView()}
  else if(a==='kal-del'){var k2=kalState();k2.pos.splice(+t.dataset.i,1);renderView()}
  else if(a==='kal-basis'){kalState().basis=t.dataset.b;renderView()}
  else if(a==='kal-same'){var k3=kalCalc();k3.rows.forEach(function(r){r.p.real=Math.round(r.lim)});renderView()}
  else if(a==='kal-pull'){kalPull()}
  else if(a==='kal-bln'){kalGoto(t.dataset.b)}
  else if(a==='kal-salin'){kalSalin()}
  else if(a==='kal-reset'){S.kal=kalDefault();S.kal.nama+=' '+mtLabel(kalBulan());setMsg('kalForm','Dikembalikan ke nilai bawaan. Tekan Simpan skenario untuk menyimpannya.');renderView()}
  else if(a==='mgt-all'){if(roHere())return;var v0=$('mgtAll'),pv=v0?(+v0.value||0):0,P0=mtPlan();MT_M.forEach(function(m){P0.pct[m[0]]=pv});mtUpdate();setMsg('mgtForm','Semua metrik diubah '+(pv>0?'+':'')+dec(pv)+'%. Tekan Simpan target untuk menyimpan.')}
  else if(a==='mgt-picfill'){if(roHere())return;var P3=mtPlan(),B3=picActual(P3.basis),pc=P3.picPct||0;P3.pic=P3.pic||{};picEntities().forEach(function(e){P3.pic[e.k]=Math.round((B3[e.k]||0)*(1+pc/100)/1000)*1000});setMsg('mgtForm','Target diisi dari '+mtLabel(P3.basis)+' '+(pc>0?'+':'')+dec(pc)+'%. Tekan Simpan target untuk menyimpan.');renderView()}
  else if(a==='al-save'){if(roHere())return;saveSettings('alForm',{'alert.cfg':JSON.stringify(alCfg())},'Aturan peringatan disimpan.')}
  else if(a==='lp-v'){S.lpv=t.dataset.v;renderView()}
  else if(a==='ks-pre'){S.ks=Object.assign({},KS_PRESET[t.dataset.v]);renderView()}
  else if(a==='pat-save'){if(roHere())return;saveSettings('patForm',{'pa.tier':JSON.stringify(patCfg())},'Jenjang persetujuan disimpan.')}
  else if(a==='gs-open'){gsOpen()}
  else if(a==='gs-go'){if(t.tagName==='A')e.preventDefault();gsGo(t)}
  else if(a==='lj-save'){if(roHere())return;var c9=ljCfg();if((c9.aktif||c9.harian)&&!/@/.test(c9.email))return setMsg('ljForm','Isi email tujuan yang valid.',true);saveSettings('ljForm',{'lap.jadwal':JSON.stringify(c9)},'Jadwal laporan disimpan. Pasang pengirim di Apps Script bila belum.')}
  else if(a==='isl-tpl'){islTemplate()}
  else if(a==='isl-save'){islSave()}
  else if(a==='isl-clear'){var I9=islSt();I9.raw=null;I9.plan=null;I9.msg='';renderView()}
  else if(a==='mgt-reset'){if(roHere())return;var P1=mtPlan();MT_M.forEach(function(m){P1.pct[m[0]]=0});mtUpdate();setMsg('mgtForm','Persentase dikembalikan ke 0%.')}
  else if(a==='mgt-save'){if(roHere())return;var M2=mtState();saveSettings('mgtForm',{'mgt.target':JSON.stringify({plans:M2.plans})},'Target '+mtLabel(M2.bulan)+' disimpan.')}
  else if(a==='mgt-kal'){if(roHere())return;mtToKal();setMsg('kalForm','Target '+mtLabel(mtState().bulan)+' dimasukkan ke kalkulator. Tekan Simpan skenario untuk menyimpannya.');location.hash='#kalbisnis'}
  else if(a==='kal-save'){if(roHere())return;var k4=kalState();(function(m){m[kalKey(kalBulan())]=JSON.stringify(k4);saveSettings('kalForm',m,'Pengaturan '+mtLabel(kalBulan())+' disimpan.')})({})}
  else if(a==='kal-copy'){var tx=kalText(kalCalc());try{navigator.clipboard.writeText(tx).then(function(){toast('Laporan disalin.')},function(){toast('Salin tidak diizinkan di tampilan ini. Unduh CSV sebagai gantinya.',true)})}catch(_){toast('Salin tidak diizinkan di tampilan ini. Unduh CSV sebagai gantinya.',true)}}
  else if(a==='sab-edit'){S.sab=t.dataset.k;renderView();var sj=$('sabJml');if(sj){sj.focus();sj.scrollIntoView({block:'center'})}}
  else if(a==='ed-del'){if(!canDelete())return delDenied('edForm');S.ed.confirm=true;renderEditor()}
  else if(a==='ed-del-no'){S.ed.confirm=false;renderEditor()}
  else if(a==='ed-print'){printForm(S.ed.sheet,S.ed.i)}
  else if(a==='ed-ajukan'){onAjukan()}
  else if(a==='gate-out'){logAdd('Logout','');if(S.ed)closeEditor();S.asUser=null;S.who=null;ssSet('dasbor.who','');if(S.secure){S.token='';try{sessionStorage.removeItem('dasbor.token')}catch(_){}S.data=emptyData();S.idx={};S.sig='';S.conn={state:'locked'}}S._gateHtml='';S.gmsg=null;renderAll();window.scrollTo(0,0)}
  else if(a==='gate-owner'){if(S.auth.isOwner){S.who={t:'owner'};ssSet('dasbor.who',JSON.stringify(S.who));S._gateHtml='';afterAccess()}}
  else if(a==='kas-ubah'){openEditor('Kas',+t.dataset.i)}
  else if(a==='kas-hapus'){var kz=+t.dataset.i;openEditor('Kas',kz);if(!canDelete()){closeEditor();return delDenied()}S.ed.confirm=true;renderEditor()}
  else if(a==='cust-up'){onCustUp()}
  else if(a==='aud-fix'){onAudFix()}
  else if(a==='tg-fix'){onTgFix()}
  else if(a==='mk-cair'){makeCairSheets()}
  else if(a==='as-exit'){S.asUser=null;afterAccess()}
  else if(a==='as-user'){var u0=S.data.pengguna[+ds.i];if(u0){S.asUser=u0;afterAccess()}}
  else if(a==='ed-del-all'){if(!canDelete())return delDenied('edForm');S.ed.confirm='all';renderEditor()}
  else if(a==='ed-del-yes'){if(!S.busy)(S.ed.confirm==='all'?onEdDeleteAll:onEdDelete)()}
  else if(a==='pk-track'){S.pkResi=ds.r;location.hash='#pklacak'}
  else if(a==='akun-seed'){if(!S.data.akun.length)commit('akunForm',{appends:[['Akun',defaultAkun()]],ok:'Bagan akun disimpan. Setiap akun sekarang bisa diubah.'})}
  else if(a==='mk-ag'){makeAgSheet()}
  else if(a==='mk-tb'){makeTbSheet()}
  else if(a==='ag-seed'){if(!S.data.agregator.length)commit('agForm',{appends:[['Agregator',defaultAgregator()]],ok:'Daftar agregator bawaan disimpan.'})}
  else if(a==='ag-sync'){syncAgregator()}
  else if(a==='gate-mode'){S.gateMode=ds.m==='daftar'?'daftar':'login';S.gmsg=null;S._gateHtml='';renderGate()}
  else if(a==='gate-retry'){if(S.sheetId)loadAll(false)}
  else if(a==='menu-open'){S.menuOpen=true;renderSheet()}
  else if(a==='menu-close'){S.menuOpen=false;renderSheet()}
  else if(a==='mk-pa'){makePaSheets()}
  else if(a==='pa-add'){var pb=$('paLines');if(pb){pb.insertAdjacentHTML('beforeend',paLineHtml(pb.children.length+1));updatePaTot();pb.lastChild.querySelector('.paD').focus()}}
  else if(a==='pa-rm'){var pr=e.target.closest('.pal'),pb2=$('paLines');if(pr&&pb2){if(pb2.children.length>1)pr.remove();else{[].slice.call(pr.querySelectorAll('input')).forEach(function(i){i.value=''})}updatePaTot()}}
  else if(a==='pa-all'){var on=t.checked;[].slice.call(document.querySelectorAll('.pacd[data-d="'+(t.dataset.d||'').replace(/"/g,'')+'"] .pck')).forEach(function(c){c.checked=on});updatePaSel()}
  else if(a==='sale-add'){saleAdd()}
  else if(a==='bonus-add'){bonusAdd()}
  else if(a==='sale-rm'){var ci=+t.dataset.i;if(S.cart&&S.cart[ci]){S.cart.splice(ci,1);calcSale()}}
  else if(a==='pj-cols'){addPjCols()}
  else if(a==='kr-add'||a==='kr-up'||a==='kr-dn'||a==='kr-del'||a==='kr-tog'||a==='kr-reset'||a==='kr-codes'){krAct(a,t)}
  else if(a==='rpt-grp'){S.rptGrp=t.dataset.g;renderView()}
  else if(a==='aud-rpt'){aoNx().rpt=t.dataset.k;renderView()}
  else if(a==='bkt-print'){buktiPrint(t.dataset.j,t.dataset.n)}
  else if(a==='kry-open'){kS().id=t.dataset.id;S.msg.kryForm=null;renderView();var fm=$('kryForm');if(fm)fm.scrollIntoView({behavior:'smooth',block:'start'})}
  else if(a==='kry-new'){kS().id='new';S.msg.kryForm=null;renderView();var fm2=$('kryForm');if(fm2)fm2.scrollIntoView({behavior:'smooth',block:'start'})}
  else if(a==='kry-close'){kS().id='';renderView()}
  else if(a==='kry-tab'){var pn=t.dataset.k;document.querySelectorAll('.kypane').forEach(function(x){x.hidden=x.dataset.pane!==pn});document.querySelectorAll('.kytab').forEach(function(x){x.classList.toggle('on',x.dataset.k===pn)})}
  else if(a==='kry-serah'){setMsg('kyStForm','',false);onKrySerah()}
  else if(a==='kim-tpl'){kimTemplate()}
  else if(a==='kim-exp'){kimExport()}
  else if(a==='kim-save'){kimSave()}
  else if(a==='kim-clear'){var Ik=kimSt();Ik.rows=null;Ik.plan=null;Ik.file='';Ik.msg='';renderView()}
  else if(a==='kry-ret'){kryKembali(t.dataset.k)}
  else if(a==='lib-del'){libDel(t.dataset.t)}
  else if(a==='tm-yr'){S.tmYr=+t.dataset.y;renderView()}
  else if(a==='rpt-pick'){S.rpt=t.dataset.k;S.rptGrp=t.dataset.g;renderView();var rp0=document.querySelector('.paper');if(rp0&&rp0.scrollIntoView)rp0.scrollIntoView({behavior:'smooth',block:'start'})}
  else if(a==='psx-sec'){psxToggle(t.dataset.k);renderView()}
  else if(a==='lk-year'){nxS().lkYear=+t.dataset.m;renderView()}
  else if(a==='lk-pdf'){onLkExport('pdf',+t.dataset.y)}
  else if(a==='lk-pptx'){onLkExport('pptx',+t.dataset.y)}
  else if(a==='cod-round'){var tt=saleTotals(),b0=tt.base+tt.fee,tg=Math.round(b0/100)*100;$('fBulat').value=tg-b0;calcSale()}
  else if(a==='sale-mode'){S.saleMode=t.dataset.m}
  else if(a==='sale-cancel'){S.saleEdit='';S.cart=[];renderView()}
  else if(a==='fp-stage'){S.fpStage=t.dataset.v;S.fpSel={};S.fpDel='';renderNav();renderView()}
  else if(a==='fp-filter'){S.fpFilter=t.dataset.v;renderView()}
  else if(a==='fp-mine'){S.fpMine=t.checked;renderView()}
  else if(a==='fp-ck'){S.fpSel=S.fpSel||{};if(t.checked)S.fpSel[t.dataset.no]=1;else delete S.fpSel[t.dataset.no];renderView()}
  else if(a==='fp-all'){var all0=fpRows();S.fpSel=S.fpSel||{};var every=all0.length&&all0.every(function(p){return S.fpSel[p.no]});all0.forEach(function(p){if(every)delete S.fpSel[p.no];else S.fpSel[p.no]=1});renderView()}
  else if(a==='spt-save'){sptSave()}
  else if(a==='mpa-tab'){mpSA().tab=t.dataset.v;renderView()}
  else if(a==='mpa-ck'){var sa=mpSA();if(t.checked)sa.sel[t.dataset.k]=1;else delete sa.sel[t.dataset.k];sa.del=false;renderView()}
  else if(a==='mpa-all'){var sb=mpSA(),rr=mpSemuaRows().rows,ev=rr.length&&rr.every(function(x){return sb.sel[mpKey(x)]});rr.forEach(function(x){if(ev)delete sb.sel[mpKey(x)];else sb.sel[mpKey(x)]=1});sb.del=false;renderView()}
  else if(a==='mpa-clear'){var sc=mpSA();sc.sel={};sc.del=false;renderView()}
  else if(a==='mpa-add'){var sd=mpSA();sd.add=!sd.add;S.msg.mpaForm=null;renderView()}
  else if(a==='mpa-bulk'){mpaBulk(t.dataset.w)}
  else if(a==='mp-addcols'){mpAddCols()}
  else if(a==='as-ck'){var asq=asS();if(t.checked)asq.sel[t.dataset.k]=1;else delete asq.sel[t.dataset.k];renderView()}
  else if(a==='as-all'){var asw=asS(),asr=asRows(),asv=asr.length&&asr.every(function(x){return asw.sel[x.kode]});asr.forEach(function(x){if(asv)delete asw.sel[x.kode];else asw.sel[x.kode]=1});renderView()}
  else if(a==='as-label'){asLabels()}
  else if(a==='as-cols'){asAddCols()}
  else if(a==='as-ent-del'){var aek=t.dataset.k,aee=asEnts();if(S.data.aset.some(function(x){return x.ent===aek}))return toast('Entitas '+aek+' masih dipakai aset.',true);if(aee.length<=1)return toast('Minimal satu entitas.',true);saveSettings('asEntForm',{'aset.ent':JSON.stringify(aee.filter(function(x){return x.k!==aek}))},'Entitas '+aek+' dihapus.')}
  else if(a==='as-kat-del'){var akk=t.dataset.k,akl=asKats();if(S.data.aset.some(function(x){return x.kat===akk}))return toast('Kategori '+akk+' masih dipakai aset.',true);if(akl.length<=1)return toast('Minimal satu kategori.',true);saveSettings('asKatForm',{'aset.kat':JSON.stringify(akl.filter(function(x){return x.k!==akk}))},'Kategori '+akk+' dihapus.')}
  else if(a==='as-kat-reset'){saveSettings('asKatForm',{'aset.kat':''},'Kategori dikembalikan ke bawaan.')}
  else if(a==='ex-ser'){var xs=exSer(),k0=t.dataset.s;xs[k0]=xs[k0]?0:1;if(!xs.jual&&!xs.laba&&!xs.kas)xs.jual=1;renderView()}
  else if(a==='ex-ins'){S.exIns=!S.exIns;renderView()}
  else if(a==='ex-top'){S.exTop=t.dataset.m;renderView()}
  else if(a==='mf-label'){mfPrint('label')}
  else if(a==='mf-sj'){mfPrint('sj')}
  else if(a==='acx'){acxExport(ds.k)}
  else if(a==='tour'){tourOpen()}
  else if(a==='tour-next'){tourSt.i=Math.min(tourSt.i+1,tourSt.steps.length-1);tourRender()}
  else if(a==='tour-prev'){tourSt.i=Math.max(tourSt.i-1,0);tourRender()}
  else if(a==='tour-x'){tourClose()}
  else if(/^demo-|^as-demo$/.test(a)){demoAct(a,t)}
  else if(a==='scan'){scanOpen(ds.t)}
  else if(a==='scan-x'){scanStop()}
  else if(a==='gq-ok'){gaMintaOk(t.dataset.no)}
  else if(a==='gq-no'){gaMintaNo(t.dataset.no)}
  else if(a==='cp-msg'){try{navigator.clipboard.writeText(t.dataset.t).then(function(){toast('Pesan disalin.')})}catch(_){toast('Tidak bisa menyalin.',true)}}
  else if(a==='pk-pick'){S.pkResi=t.dataset.r;renderView()}
  else if(a==='nn-ck'){if(t.checked)nnSel()[t.dataset.f]=1;else delete nnSel()[t.dataset.f];renderView()}
  else if(a==='nn-all'){var nq=nnSel();nnRows().forEach(function(x){nq[x.faktur]=1});renderView()}
  else if(a==='nn-none'){S.nnSel={};renderView()}
  else if(a==='rb-sg-ck'){var rgo=nxS();rgo.rbSg=rgo.rbSg||{};rgo.rbSg[t.dataset.i]=t.checked?1:0;renderView()}
  else if(a==='rb-sg-post'){onRbSg()}
  else if(a==='rb-ck'){var rbo=nxS();rbo.rbSel=rbo.rbSel||{};if(t.checked)rbo.rbSel[t.dataset.i]=1;else delete rbo.rbSel[t.dataset.i]}
  else if(a==='rb-all'){var rbq=nxS(),rbr=rbCompute();rbq.rbSel={};if(rbr&&!rbr.err)rbr.bank.forEach(function(b){if(!b.m)rbq.rbSel[b.i]=1});renderView()}
  else if(a==='nx-clear'){nxS()[t.dataset.n]=null;nxS().rbSel={};renderView()}
  else if(a==='nx-addcols'){nxAddCols(t.dataset.n)}
  else if(a==='dun-pdf'){printDun(t.dataset.k)}
  else if(a==='nk-pdf'){printNk(t.dataset.k)}
  else if(a==='nj-pdf'){printNj(t.dataset.k)}
  else if(a==='jb-post'){onJbPost()}
  else if(a==='jb-toggle'){jbToggle(t.dataset.k)}
  else if(a==='pkp-sel'){nxS().pkpSel=t.dataset.k;renderView()}
  else if(a==='so-cat'){nxS().soCat=t.dataset.m;renderView()}
  else if(a==='so-csv'){onSoCsv()}
  else if(a==='kd-fix'){onKdFix(t.dataset.id)}
  else if(a==='kd-csv'){onKdCsv()}
  else if(a==='pkp-lvl'){nxS().pkpLvl=t.dataset.m;renderView()}
  else if(a==='pkp-pulau'){nxS().pkpPulau=t.dataset.m;renderView()}
  else if(a==='pkp-mode'){nxS().pkpMode=t.dataset.m;renderView()}
  else if(a==='inv-adj'){onInvAdj(t.dataset.m)}
  else if(a==='exec-copy'){try{navigator.clipboard.writeText(S.execText||'').then(function(){toast('Ringkasan disalin.')},function(){toast('Tidak bisa menyalin di tampilan ini.',true)})}catch(e){toast('Tidak bisa menyalin di tampilan ini.',true)}}
  else if(a==='pw-toggle'){var pe=$(t.dataset.for);if(pe)pe.type=pe.type==='password'?'text':'password'}
  else if(a==='gate-forgot'){gmsg('Minta Admin mengatur ulang sandi Anda lewat menu Pengguna.',false)}
  else if(a==='toko-add'){S.tokoEd=-1;S.tokoDel=null;S.msg.tokoForm=null;renderView()}
  else if(a==='toko-edit'){S.tokoEd=+t.dataset.i;S.tokoDel=null;S.msg.tokoForm=null;renderView()}
  else if(a==='toko-del'){var ti=+t.dataset.i;if(S.tokoDel!==ti){S.tokoDel=ti;renderView();return}S.tokoDel=null;var to=S.data.toko[ti];if(to)commit('tokoForm',{deletes:[{sheet:'Toko',objs:[to]}],ok:'Toko '+to.alias+' dihapus.'})}
  else if(a==='mp-open'){var m0=mpS();m0.open={};m0.open[t.dataset.k]=true;m0.prev=null;m0.impCh='';m0.msg='';S.msg.mpForm=null;renderView()}
  else if(a==='mp-close'){var m1=mpS();m1.open={};m1.prev=null;renderView()}
  else if(a==='mp-refresh'||a==='mp-sync'){loadAll(true).then(renderAll)}
  else if(a==='rk-ch'){rkS().ch=t.dataset.v;renderView()}
  else if(a==='mp-chc'){mpS().chC=t.dataset.v;renderView()}
  else if(a==='mp-chm'){mpS().chM=t.dataset.v;renderView()}
  else if(a==='mp-save'){mpSave()}
  else if(a==='aud-from'){var tt=audTests().find(function(x){return x.judul===t.dataset.j});if(tt){S.audPre={area:tt.area,risk:tt.risk,temuan:tt.judul+': '+tt.ex.slice(0,3).join('; ')+(tt.n>3?' dan '+(tt.n-3)+' lainnya':'')};location.hash='#audtemuan'}}
  else if(a==='inv-print'){printInvoice(t.dataset.f)}
  else if(a==='rt-pick'){rtPick(t.dataset.resi)}
  else if(a==='fp-scan-reset'){S.fpActive='';renderView();fpFocusScan()}
  else if(a==='fp-refresh'){loadAll(true).then(renderAll)}
  else if(a==='fp-pick'){fpPickList()}
  else if(a==='fp-bulk'){fpAdvance(Object.keys(S.fpSel||{}))}
  else if(a==='fp-one'){fpAdvance([t.dataset.no])}
  else if(a==='fp-back'){fpBack(Object.keys(S.fpSel||{}))}
  else if(a==='fp-submit'){fpSubmitDraft(t.dataset.no)}
  else if(a==='fp-edit'){editDraft(t.dataset.no)}
  else if(a==='fp-del'){fpDelDraft(t.dataset.no)}
  else if(a==='mf-pdf'){mfDownload('pdf')}
  else if(a==='mf-csv'){mfDownload('csv')}
  else if(a==='mk-sheets'){makeSheets(String(t.dataset.n).split(','))}
  else if(a==='theme-toggle'){toggleTheme()}
  else if(a==='notif-toggle'){S.notifOpen=!S.notifOpen;renderNotif()}
  else if(a==='notif-read'){lsSet(notifKey(),JSON.stringify(notifList().map(function(x){return x.id})));renderNotif()}
  else if(a==='notif-go'){S.notifOpen=false;renderNotif()}
  else if(a==='po-add'){var bx=$('poLines');if(bx){bx.insertAdjacentHTML('beforeend',poLineHtml('',''));updatePoTot();var ls=bx.querySelectorAll('.pol');ls[ls.length-1].querySelector('.plB').focus()}}
  else if(a==='po-rm'){var rw=e.target.closest('.pol'),bx2=$('poLines');if(rw&&bx2){if(bx2.querySelectorAll('.pol').length>1)rw.remove();else{rw.querySelector('.plQ').value='';rw.querySelector('.plH').value=''}updatePoTot()}}
  else if(a==='po-sel'){S.poSel=S.poSel||{};if(t.checked)S.poSel[t.dataset.k]=+t.dataset.q;else delete S.poSel[t.dataset.k];renderView()}
  else if(a==='po-from-sel'){var pl=Object.keys(S.poSel||{}).map(function(k){return{kode:k,qty:S.poSel[k]}});if(!pl.length)return;S.poPre={lines:pl};S.poSel={};location.hash='#po'}
  else if(a==='po-print'){printPo(t.dataset.no)}
  else if(a==='po-from'){S.poPre={kode:ds.k,qty:ds.q};location.hash='#po'}
  else if(a==='reload')loadAll(false);
  else if(a==='refresh'){refreshNow()}
  else if(a==='disconnect')disconnect();
  else if(a==='seed'){S.confirmSeed=true;renderSource()}
  else if(a==='seed-no'){S.confirmSeed=false;renderSource()}
  else if(a==='seed-yes')seedSheet();
  else if(a==='logo-del'){saveSettings('setCoForm',{logo:''},'Logo dihapus.').then(renderView)}
  else if(a==='clear'){S.confirmClear=true;renderSource()}
  else if(a==='clear-no'){S.confirmClear=false;renderSource()}
  else if(a==='clear-yes')clearData();
  else if(a==='jl-add'){S.jf.lines.push({akun:'',debit:'',kredit:''});renderView()}
  else if(a==='jl-del'){if(S.jf.lines.length>2){S.jf.lines.splice(+ds.i,1);renderView()}}
  else if(a==='post-depr'){if(!S.busy)postDepr()}
  else if(a==='tax-reset'){S.tax=loadTaxDefaults();lsDel('dasbor.tax');var tm2={};Object.keys(S.tax).forEach(function(k){tm2['tax.'+k]=S.tax[k]});saveSettings('',tm2);renderKpis();renderView()}
});
function loadTaxDefaults(){var t={};Object.keys(TAXDEF).forEach(function(k){t[k]=TAXDEF[k]});return t}
function readout(e){
  var t=e.target.closest&&e.target.closest('[data-tip]');
  if(!t)return;
  var box=t.closest('.vchart,.pkp'),ro=box&&box.querySelector('.readout');
  if(ro)ro.textContent=t.dataset.tip;
}
document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(S.mpd)mpDetailClose();else if(S.ed)closeEditor()}if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('pkp-t')){e.preventDefault();var pk=e.target.dataset.k;if(pk){nxS().pkpSel=pk;renderView()}}});
document.addEventListener('pointerover',readout);
document.addEventListener('focusin',readout);
document.addEventListener('pointerout',function(e){
  var t=e.target.closest&&e.target.closest('[data-tip]');
  if(!t)return;
  var box=t.closest('.vchart,.pkp'),ro=box&&box.querySelector('.readout');
  if(ro&&ro.dataset.default)ro.textContent=ro.dataset.default;
});

/* ---------- mulai ---------- */
$('structBox').innerHTML=SHEETS.map(function(n){return'<div><b>'+esc(n)+'</b>'+SCHEMA[n].cols.map(function(c){return esc(c[0])}).join(' · ')+'</div>'}).join('');
S.tab=TABS.indexOf(tabAl(location.hash.slice(1)))>=0?tabAl(location.hash.slice(1)):'exec';
S.last[groupOf(S.tab).id]=S.tab;
renderAll();
initAuth();
var savedApps=APPS_URL?{url:APPS_URL,key:APPS_KEY}:null;
if(!savedApps){try{var sa=JSON.parse(lsGet('dasbor.apps','null'));savedApps=sa&&/^https:\/\/(script\.google\.com|[a-z0-9]+\.supabase\.co)/.test(sa.url)?{url:sa.url,key:sa.key||''}:null}catch(e){savedApps=null}}
if(savedApps)S.apps=savedApps;
var savedId=savedApps?'apps':(SHEET_TETAP||lsGet('dasbor.sheetId',''));
if(savedId){S.sheetId=savedId;$('sheetUrl').value=savedApps?savedApps.url:savedId;loadAll(false)}
/* Tombol Segarkan di header: baca ulang data dari Google Sheets sekarang juga, tanpa memuat ulang halaman. */
async function refreshNow(){
  var b=$('btnRefresh');
  if(!S.data)return;
  if(S.demo||S.conn.state!=='ok'){
    if(!S.demo&&S.sheetId&&S.conn.state==='error'){b&&b.classList.add('spin');try{await loadAll(false)}finally{b&&b.classList.remove('spin')}return}
    renderKpis();renderView();toast('Tampilan disegarkan. Hubungkan Google Sheets untuk membaca data terbaru.');return;
  }
  if(S.busy){toast('Masih menyimpan atau memuat. Coba lagi sebentar.');return}
  if(userBusy()&&!window.confirm('Ada isian yang belum disimpan. Segarkan akan mengosongkannya. Lanjutkan?'))return;
  var before=S.sig;b&&b.classList.add('spin');b&&(b.disabled=true);
  try{
    S.lastFull=0;await loadAll(true);
    if(S.conn.stale)toast('Gagal menyegarkan. Periksa koneksi lalu coba lagi.',true);
    else{renderStatus();toast(S.sig!==before?'Data diperbarui.':'Data sudah yang terbaru.')}
  }finally{b&&b.classList.remove('spin');b&&(b.disabled=false)}
}
setInterval(function(){
  if(userBusy())return;
  if(S.apps&&!S.noVer&&Date.now()-(S.lastFull||0)<80000)return;
  if(S.conn.state==='ok'&&!S.busy&&!document.hidden)loadAll(true);
},60000);

/* PWA: cangkang aplikasi di-cache agar terbuka cepat dan tetap tampil saat offline. Hanya di http(s), tidak di file:// atau tampilan terbenam. */
try{
  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&window.top===window.self)navigator.serviceWorker.register('sw.js').catch(function(){});
  window.addEventListener('offline',function(){toast('Anda sedang offline. Data tidak bisa disimpan sampai koneksi kembali.',true)});
  window.addEventListener('online',function(){toast('Koneksi kembali.')});
}catch(_){}
})();
