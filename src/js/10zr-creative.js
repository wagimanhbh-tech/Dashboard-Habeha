/* ===== Divisi Creative: brief konten dari tim lain ke tim Creative (video, desain, foto), tertaut ke Struktur Tim ===== */
var CR_SHEETS=['BriefCreative'],CR_JENIS=['Video','Desain Grafis','Foto Produk','Copywriting','Konten Live/Host','Lainnya'],CR_ST=['Baru','Dikerjakan','Revisi','Selesai','Batal'],CR_PRIO=['Normal','Penting','Mendesak'];
function crAll(){return S.data.briefcreative||[]}
function crOpen(b){return b.status!=='Selesai'&&b.status!=='Batal'}
function crDiff(b){return b.tenggat?diffDays(b.tenggat,TODAY):9999}
function crLate(b){return crOpen(b)&&b.tenggat&&crDiff(b)<0}
function crMe(){try{return agMe()}catch(e){return''}}
function crTeam(){
  var K=(S.data.karyawan||[]).filter(function(x){return(x.status||'Aktif')==='Aktif'}),L=K.filter(function(x){return x.tim==='Creative'}).map(function(x){return x.nama});
  if(!L.length)L=(S.data.pengguna||[]).filter(function(p){return p.aktif!=='Tidak'&&p.nama&&/creative/i.test(p.peran||'')}).map(function(p){return p.nama});
  return L;
}
function crIsLeader(){var m=typeof stMe==='function'?stMe():null;return access().admin||!!(m&&m.tim==='Creative'&&/leader|kepala|spv|manager/i.test(m.jabatan||''))||/manager/i.test(access().peran||'')}
function crBanner(){return nxBanner(CR_SHEETS,'Brief Creative')}
function crStChip(b){var c=b.status==='Selesai'?'ok':b.status==='Batal'?'':crLate(b)?'crit':b.status==='Revisi'?'warn':'';return chip(b.status+(crLate(b)?' (terlambat)':''),c)}
function crDue(){
  var me=crMe(),mine=crAll().filter(function(b){return b.pic===me&&crOpen(b)});
  return{baru:mine.filter(function(b){return b.status==='Baru'}),late:mine.filter(crLate),unassigned:crIsLeader()&&crTeam().indexOf(me)>=0?crAll().filter(function(b){return crOpen(b)&&!b.pic}):[]};
}
function viewCrDash(){
  var L=crAll(),op=L.filter(crOpen),late=op.filter(crLate),now=TODAY;
  var done=L.filter(function(b){return b.status==='Selesai'&&b.selesai&&b.selesai.getMonth()===now.getMonth()&&b.selesai.getFullYear()===now.getFullYear()});
  var dur=done.filter(function(b){return b.tgl}).map(function(b){return diffDays(b.selesai,b.tgl)}),avg=dur.length?Math.round(dur.reduce(function(a,c){return a+c},0)/dur.length*10)/10:0;
  var kp='<div class="kpis">'+kpi('Brief berjalan',String(op.length),'<span>Belum selesai</span>')+kpi('Terlambat',String(late.length),'<span>Lewat tenggat</span>',late.length>0)+kpi('Belum ada PIC',String(op.filter(function(b){return!b.pic}).length),'<span>Menunggu Leader Creative</span>')+kpi('Selesai bulan ini',String(done.length),'<span>Rata-rata '+avg+' hari</span>')+'</div>';
  var names=crTeam();op.forEach(function(b){if(b.pic&&names.indexOf(b.pic)<0)names.push(b.pic)});
  var rows=names.map(function(n){var a=op.filter(function(b){return b.pic===n}),l=a.filter(crLate),d=done.filter(function(b){return b.pic===n});return'<tr><td><b>'+esc(n)+'</b></td><td class="r">'+a.length+'</td><td class="r">'+(l.length?'<span class="neg">'+l.length+'</span>':'-')+'</td><td class="r">'+d.length+'</td></tr>'}).join('');
  var byJ=CR_JENIS.map(function(j){var a=op.filter(function(b){return b.jenis===j});return a.length?'<tr><td>'+esc(j)+'</td><td class="r">'+a.length+'</td></tr>':''}).join('');
  var next=op.slice().sort(function(a,b){return crDiff(a)-crDiff(b)}).slice(0,6).map(function(b){var d=crDiff(b);return'<li class="agi"><div class="a"><b>'+esc(b.judul)+'</b> '+crStChip(b)+'<br><span class="dim">'+esc(b.jenis||'')+' · '+esc(b.brand||'-')+' · PIC '+esc(b.pic||'belum ditentukan')+' · tenggat '+esc(b.tenggat?fd(b.tenggat):'-')+(d<0?' · terlambat '+(-d)+' hari':'')+'</span></div></li>'}).join('');
  var tim=typeof stMe==='function'&&(S.data.karyawan||[]).some(function(x){return x.tim==='Creative'})?'':'<p class="hint">Isi kolom <b>Tim</b> = Creative di Data Karyawan (atau Muat struktur Habeha di Struktur Tim) agar anggota tim Creative muncul otomatis.</p>';
  return'<div class="grid">'+crBanner()+'<div class="s12">'+kp+'</div><section class="card s6"><h2>Beban kerja tim Creative</h2>'+(rows?'<div class="tablewrap"><table class="rtbl2"><thead><tr><th>Anggota</th><th class="r">Berjalan</th><th class="r">Terlambat</th><th class="r">Selesai bulan ini</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p class="empty">Belum ada anggota tim Creative.</p>')+tim+'</section>'+
    '<section class="card s6"><h2>Tenggat terdekat</h2>'+(next?'<ul class="aglist">'+next+'</ul>':'<p class="empty">Belum ada brief berjalan.</p>')+(byJ?'<h3 style="margin-top:14px">Brief berjalan per jenis</h3><div class="tablewrap"><table class="rtbl2"><tbody>'+byJ+'</tbody></table></div>':'')+'<div class="actions" style="margin-top:10px"><a class="btn sm primary" href="#crbrief">Buat brief baru</a> <a class="btn sm" href="#struktur">Struktur tim</a></div></section></div>';
}
function crItemBtns(b){
  var me=crMe(),mine=b.pic===me||access().admin||crIsLeader(),a='';
  if(crOpen(b)&&mine){a=(b.status==='Baru'?'<button type="button" class="btn sm" data-cr="mulai|'+esc(b.no)+'">Mulai</button>':'')+(b.status!=='Revisi'?'':'')+'<button type="button" class="btn sm primary" data-cr="selesai|'+esc(b.no)+'">Selesai</button>'}
  if(b.status==='Selesai'&&(b.peminta===me||access().admin||crIsLeader()))a+='<button type="button" class="btn sm" data-cr="revisi|'+esc(b.no)+'">Minta revisi</button>';
  if(b.peminta===me||access().admin||crIsLeader()){if(crOpen(b))a+='<button type="button" class="btn sm" data-cr="batal|'+esc(b.no)+'">Batalkan</button>';a+='<button type="button" class="btn sm" data-cr="del|'+esc(b.no)+'">Hapus</button>'}
  return a;
}
function viewCrBrief(){
  var me=crMe(),L=crAll().slice().sort(function(a,b){return(crOpen(b)-crOpen(a))||(crDiff(a)-crDiff(b))}),team=crTeam(),brands=(S.data.brand||[]).map(function(x){return x.nama}).filter(Boolean);
  var form=formCard('crForm','Buat brief konten',
    inp('crJudul','Judul / kebutuhan','required autocomplete="off" placeholder="Contoh: Video unboxing produk X untuk TikTok"','wide')+
    sel('crJenis','Jenis',CR_JENIS.map(function(j){return'<option>'+j+'</option>'}).join(''))+
    '<label for="crBrand">Brand<input id="crBrand" list="dlCrBrand" autocomplete="off"></label><datalist id="dlCrBrand">'+brands.map(function(x){return'<option value="'+esc(x)+'">'}).join('')+'</datalist>'+
    sel('crPic','PIC Creative','<option value="">(Leader Creative yang menentukan)</option>'+team.map(function(n){return'<option>'+esc(n)+'</option>'}).join(''))+
    inp('crTenggat','Tenggat','type="date" required value="'+iso(addDays(TODAY,5))+'"')+
    sel('crPrio','Prioritas',CR_PRIO.map(function(j){return'<option>'+j+'</option>'}).join(''))+
    inp('crCat','Arahan / link referensi','autocomplete="off" placeholder="Konsep, ukuran, link folder bahan"','wide'),
    'Kirim brief','Brief langsung muncul di menu dan lonceng pengingat PIC. Setelah selesai, PIC mengisi link hasil lewat form di bawah.','s4');
  var upd=formCard('crUpdForm','Perbarui brief',
    sel('crNo','Brief','<option value="">Pilih brief</option>'+L.filter(crOpen).map(function(b){return'<option value="'+esc(b.no)+'">'+esc(b.no+' - '+b.judul)+'</option>'}).join(''),'wide')+
    sel('crSt','Status',CR_ST.map(function(j){return'<option>'+j+'</option>'}).join(''))+
    sel('crPic2','Alihkan PIC','<option value="">(tetap)</option>'+team.map(function(n){return'<option>'+esc(n)+'</option>'}).join(''))+
    inp('crLink','Link hasil (folder / video / desain)','autocomplete="off" placeholder="https://..."','wide'),
    'Simpan','Status Selesai mencatat tanggal selesai. Isi link hasil agar peminta bisa langsung membukanya.','s4');
  var tbl=L.length?'<ul class="aglist">'+L.map(function(b){var d=crDiff(b);return'<li class="agi"><div class="a"><b>'+esc(b.judul)+'</b> '+crStChip(b)+(b.prio&&b.prio!=='Normal'?' '+chip(b.prio,b.prio==='Mendesak'?'crit':'warn'):'')+'<br><span class="dim">'+esc(b.no)+' · '+esc(b.jenis||'')+' · '+esc(b.brand||'-')+' · dari '+esc(b.peminta||'-')+' untuk <b>'+esc(b.pic||'(belum ditentukan)')+'</b> · tenggat '+esc(b.tenggat?fd(b.tenggat):'-')+(crOpen(b)&&d<0?' · terlambat '+(-d)+' hari':'')+'</span>'+(b.cat?'<br><span class="dim">'+esc(b.cat)+'</span>':'')+(b.link?'<br><a href="'+esc(b.link)+'" target="_blank" rel="noopener">Buka hasil</a>':'')+'</div><div class="actions">'+crItemBtns(b)+'</div></li>'}).join('')+'</ul>':'<p class="empty">Belum ada brief.</p>';
  return'<div class="grid">'+crBanner()+form+upd+'<section class="card s4"><h2>Ringkas</h2><p class="hint">Peminta: '+esc(me||'-')+'. Anggota tim Creative: '+(team.length?esc(team.join(', ')):'belum diisi (lihat Struktur Tim)')+'.</p></section><section class="card s12"><h2>Daftar brief</h2>'+tbl+'</section></div>';
}
VIEWS.crdash=viewCrDash;VIEWS.crbrief=viewCrBrief;TF.crdash='';TF.crbrief='';
function onCrBaru(){
  if(!mkReady('crForm',CR_SHEETS))return;
  var jd=v('crJudul').trim(),tg=pdate(v('crTenggat'));if(!jd||!tg)return fail('crForm','Isi judul dan tenggat.');
  var no=nextNo(crAll(),'no','BC-'+TODAY.getFullYear()+'-',4),pic=v('crPic');
  commit('crForm',{appends:[['BriefCreative',[{no:no,tgl:TODAY,judul:jd,jenis:v('crJenis'),brand:v('crBrand').trim(),peminta:crMe(),pic:pic,tenggat:tg,prio:v('crPrio'),status:'Baru',link:'',cat:v('crCat').trim(),selesai:null}]]],ok:'Brief '+no+' dikirim'+(pic?' kepada '+pic:' ke Leader Creative')+'.'});
}
function onCrUpd(){
  var b=crAll().find(function(x){return x.no===v('crNo')});if(!b)return fail('crUpdForm','Pilih briefnya dulu.');
  var st=v('crSt'),ups=[{sheet:'BriefCreative',obj:b,field:'status',value:st}],p2=v('crPic2'),lk=v('crLink').trim();
  if(p2)ups.push({sheet:'BriefCreative',obj:b,field:'pic',value:p2});
  if(lk)ups.push({sheet:'BriefCreative',obj:b,field:'link',value:lk});
  if(st==='Selesai')ups.push({sheet:'BriefCreative',obj:b,field:'selesai',value:TODAY});
  commit('crUpdForm',{updates:ups,ok:'Brief '+b.no+' diperbarui.'});
}
function crAct(z){
  var a=z.split('|'),k=a[0],b=crAll().find(function(x){return x.no===a[1]});if(!b||S.busy)return;
  if(k==='del')return commit('crForm',{deletes:[{sheet:'BriefCreative',objs:[b]}],ok:'Brief '+b.no+' dihapus.'});
  var m={mulai:'Dikerjakan',selesai:'Selesai',revisi:'Revisi',batal:'Batal'}[k];if(!m)return;
  var ups=[{sheet:'BriefCreative',obj:b,field:'status',value:m}];
  if(k==='selesai')ups.push({sheet:'BriefCreative',obj:b,field:'selesai',value:TODAY});
  if(k==='revisi')ups.push({sheet:'BriefCreative',obj:b,field:'selesai',value:null});
  commit('crForm',{updates:ups,ok:'Brief '+b.no+': '+m+'.'});
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cr]');if(b)crAct(b.getAttribute('data-cr'))});
function rCreativeRep(D,o){
  var rep=R('creativerep','Rekap Brief Divisi Creative',perLabel(o));rep.divisi='Marketing';
  var L=(D.briefcreative||[]).filter(function(x){return rxIn(x.tgl,o)}),op=function(x){return x.status!=='Selesai'&&x.status!=='Batal'},lt=function(x){return op(x)&&x.tenggat&&x.tenggat<TODAY};
  var dn=L.filter(function(x){return x.status==='Selesai'});
  rep.kpis=[['Brief',String(L.length)],['Selesai',String(dn.length)],['Berjalan',String(L.filter(op).length)],['Terlambat',String(L.filter(lt).length)]];
  function grp(title,keyFn,first){var rows=rxByKey(L,keyFn).sort(function(a,b){return b[1].length-a[1].length}).map(function(g){var a=g[1];return{c:[g[0],String(a.length),String(a.filter(function(x){return x.status==='Selesai'}).length),String(a.filter(op).length),String(a.filter(lt).length)]}});
    rep.sections.push(SEC(title,[first,'Brief','Selesai','Berjalan','Terlambat'],['l','r','r','r','r'],[3.4,1.2,1.2,1.3,1.4],rows.length?rows:[{c:['Belum ada brief pada periode ini','','','','']}]))}
  grp('Per PIC Creative',function(x){return x.pic||'(belum ditentukan)'},'PIC');
  grp('Per jenis konten',function(x){return x.jenis},'Jenis');
  grp('Per peminta',function(x){return x.peminta},'Peminta');
  grp('Per brand',function(x){return x.brand},'Brand');
  rep.notes.push('Brief dihitung menurut tanggal dibuat. Terlambat = belum selesai dan lewat tenggat.');
  return rep;
}
rxAdd('creativerep','Rekap Brief Divisi Creative','Marketing','Marketing','Brief konten ke tim Creative menurut PIC, jenis, peminta, dan brand beserta ketepatan waktunya.',rCreativeRep);
