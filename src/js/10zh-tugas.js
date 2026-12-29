/* ===== Tugas Saya dan Tugas Tim: atasan memberi tugas ke PIC, lengkap dengan progres dan pengingat ===== */
var TG_SHEETS=['Tugas'],TG_ST=['Baru','Dikerjakan','Menunggu','Selesai','Batal'],TG_PRIO=['Normal','Penting','Mendesak'],TG_INGAT=[[0,'Pada hari tenggat'],[1,'1 hari sebelumnya'],[2,'2 hari sebelumnya'],[3,'3 hari sebelumnya'],[7,'7 hari sebelumnya']];
function tgAll(){return S.data.tugas||[]}
function tgMe(){return agMe()}
function tgAtasan(){var A=access();return!!A.admin||/manager|kepala|supervisor|direktur|owner|head/i.test(A.peran||'')||(typeof stLeader==='function'&&stLeader())}
function tgOpen(t){return t.status!=='Selesai'&&t.status!=='Batal'}
function tgDiff(t){return t.tenggat?diffDays(t.tenggat,TODAY):9999}
function tgLate(t){return tgOpen(t)&&t.tenggat&&tgDiff(t)<0}
function tgMine(){var me=tgMe();return tgAll().filter(function(t){return t.pic===me})}
function tgUsers(){var me=tgMe(),L=(S.data.pengguna||[]).filter(function(p){return p.aktif!=='Tidak'&&p.nama}).map(function(p){return p.nama});if(me&&L.indexOf(me)<0)L.push(me);return typeof stFilterUsers==='function'?stFilterUsers(L):L}
function tgSort(a,b){return(tgDiff(a)-tgDiff(b))||((({Mendesak:0,Penting:1,Normal:2})[a.prio]||2)-(({Mendesak:0,Penting:1,Normal:2})[b.prio]||2))}
function tgBar(p){p=Math.max(0,Math.min(100,+p||0));return'<span class="tgbar" title="'+p+'%"><i style="width:'+p+'%"></i></span> <small class="dim">'+p+'%</small>'}
function tgStChip(t){var c=t.status==='Selesai'?'ok':t.status==='Batal'?'':tgLate(t)?'crit':t.status==='Menunggu'?'warn':'';return chip(t.status+(tgLate(t)?' (terlambat)':''),c)}
function tgDue(){
  var out={late:[],today:[],soon:[],baru:[],given:[]},me=tgMe();
  tgMine().filter(tgOpen).forEach(function(t){var d=tgDiff(t);if(d<0)out.late.push(t);else if(d===0)out.today.push(t);else if(t.tenggat&&d<=(+t.ingat||0))out.soon.push(t);if(t.status==='Baru')out.baru.push(t)});
  tgAll().filter(function(t){return tgLate(t)&&t.pemberi===me&&t.pic!==me}).forEach(function(t){out.given.push(t)});
  return out;
}
function tgItem(t,mode){
  var d=tgDiff(t),open=tgOpen(t),giver=(t.pemberi===tgMe()||access().admin),acts='';
  if(mode==='saya'){
    if(open){acts=(t.status==='Baru'?'<button type="button" class="btn sm" data-tg="mulai|'+esc(t.no)+'">Mulai</button>':'')+'<button type="button" class="btn sm primary" data-tg="selesai|'+esc(t.no)+'">Selesai</button>'}
    else if(t.status==='Selesai')acts='<button type="button" class="btn sm" data-tg="buka|'+esc(t.no)+'">Buka kembali</button>';
  }else{
    if(open&&giver)acts='<button type="button" class="btn sm" data-tg="wa|'+esc(t.no)+'">Ingatkan via WA</button><button type="button" class="btn sm" data-tg="batal|'+esc(t.no)+'">Batalkan</button>';
    if(t.status==='Selesai'&&giver)acts='<button type="button" class="btn sm" data-tg="revisi|'+esc(t.no)+'">Minta revisi</button>';
    if(giver)acts+='<button type="button" class="btn sm" data-tg="del|'+esc(t.no)+'" aria-label="Hapus tugas">Hapus</button>';
  }
  return'<li class="agi"><div class="a"><b>'+esc(t.judul)+'</b> '+tgStChip(t)+(t.prio&&t.prio!=='Normal'?' '+chip(t.prio,t.prio==='Mendesak'?'crit':'warn'):'')+'<br><span class="dim">'+(mode==='saya'?'Dari '+esc(t.pemberi||'-'):'Untuk <span style="font-weight:600">'+esc(t.pic)+'</span> dari '+esc(t.pemberi||'-'))+' · tenggat '+esc(t.tenggat?fd(t.tenggat):'-')+(open&&d<0?' · terlambat '+(-d)+' hari':open&&d===0?' · hari ini':open&&d===1?' · besok':'')+'</span>'+(t.ket?'<br><span class="dim">'+esc(t.ket)+'</span>':'')+'<br>'+tgBar(t.progres)+(t.catatan?' <span class="dim">· '+esc(t.catatan)+'</span>':'')+'</div><div class="actions">'+acts+'</div></li>';
}
function tgGroups(L){
  var o=L.filter(tgOpen).sort(tgSort);
  return[['Terlambat',o.filter(function(t){return tgDiff(t)<0})],['Hari ini',o.filter(function(t){return tgDiff(t)===0})],['7 hari ke depan',o.filter(function(t){var d=tgDiff(t);return d>0&&d<=7})],['Selanjutnya',o.filter(function(t){return tgDiff(t)>7})],['Selesai (10 terakhir)',L.filter(function(t){return t.status==='Selesai'}).sort(function(a,b){return(b.selesai||0)-(a.selesai||0)}).slice(0,10)]];
}
function tgList(L,mode,empty){
  return tgGroups(L).filter(function(g){return g[1].length}).map(function(g){return'<h3 style="margin:14px 0 6px;font-size:13px">'+esc(g[0])+' <span class="dim">('+g[1].length+')</span></h3><ul class="lst">'+g[1].map(function(t){return tgItem(t,mode)}).join('')+'</ul>'}).join('')||'<p class="empty">'+esc(empty)+'</p>';
}
function tgBanner(){return nxBanner(TG_SHEETS,'Tugas')}
function viewTugasSaya(){
  var L=tgMine(),due=tgDue(),open=L.filter(tgOpen),now=TODAY,done=L.filter(function(t){return t.status==='Selesai'&&t.selesai&&t.selesai.getMonth()===now.getMonth()&&t.selesai.getFullYear()===now.getFullYear()}).length;
  var kp=kpi('Perlu dikerjakan',String(open.length),'<span>Belum selesai</span>')+kpi('Terlambat',String(due.late.length),'<span>Lewat tenggat</span>',due.late.length>0)+kpi('Tugas baru',String(due.baru.length),'<span>Belum Anda mulai</span>',due.baru.length>0)+kpi('Selesai bulan ini',String(done),'<span>'+esc(tgMe()||'-')+'</span>');
  var mine=open.slice().sort(tgSort);
  var form=formCard('tgUpdForm','Perbarui progres tugas',
    sel('tgNo','Tugas','<option value="">- pilih tugas -</option>'+mine.map(function(t){return'<option value="'+esc(t.no)+'">'+esc(t.no+' · '+t.judul)+'</option>'}).join(''),'wide')+
    sel('tgSt','Status','<option>Dikerjakan</option><option>Menunggu</option><option>Selesai</option>')+sel('tgPr','Progres','<option>0</option><option>10</option><option>25</option><option>50</option><option>75</option><option>90</option><option>100</option>')+
    inp('tgCat','Catatan progres (opsional)','autocomplete="off" placeholder="Contoh: menunggu data dari Finance"','wide'),'Simpan progres','Status Selesai otomatis mengisi progres 100% dan tanggal selesai. Atasan yang memberi tugas bisa melihat progres ini di Tugas Tim.','s4');
  return'<div class="grid">'+tgBanner()+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+form+'<section class="card s8"><h2>Tugas untuk '+esc(tgMe()||'saya')+'</h2>'+tgList(L,'saya','Belum ada tugas untuk Anda. Tugas dari atasan akan muncul di sini dan di lonceng pengingat.')+'</section></div>';
}
function viewTugasTim(){
  var atasan=tgAtasan(),A=access(),me=tgMe(),L=tgAll().filter(function(t){return A.admin||(atasan&&stInTeam(t.pic))||t.pemberi===me}),open=L.filter(tgOpen),late=L.filter(tgLate);
  var kp=kpi('Tugas aktif',String(open.length),'<span>Semua PIC</span>')+kpi('Terlambat',String(late.length),'<span>Perlu ditindaklanjuti</span>',late.length>0)+kpi('Menunggu',String(open.filter(function(t){return t.status==='Menunggu'}).length),'<span>Tertahan</span>')+kpi('Selesai',String(L.filter(function(t){return t.status==='Selesai'}).length),'<span>Seluruhnya</span>');
  var pics={};L.forEach(function(t){var p=pics[t.pic]||(pics[t.pic]={pic:t.pic,akt:0,lt:0,sl:0,pg:0,n:0});if(tgOpen(t)){p.akt++;p.pg+=+t.progres||0;p.n++}if(tgLate(t))p.lt++;if(t.status==='Selesai')p.sl++});
  var rows=Object.keys(pics).map(function(k){return pics[k]}).sort(function(a,b){return b.akt-a.akt});
  var ringkas=rows.length?table('tgpic',[{k:'p',l:'PIC',v:function(x){return x.pic},f:function(x){return'<b>'+esc(x.pic)+'</b>'}},{k:'a',l:'Aktif',al:'r',n:1,v:function(x){return x.akt},f:function(x){return nf.format(x.akt)}},{k:'l',l:'Terlambat',al:'r',n:1,v:function(x){return x.lt},f:function(x){return x.lt?'<span class="neg">'+x.lt+'</span>':'-'}},{k:'s',l:'Selesai',al:'r',n:1,v:function(x){return x.sl},f:function(x){return nf.format(x.sl)}},{k:'g',l:'Rata-rata progres',al:'r',n:1,v:function(x){return x.n?x.pg/x.n:0},f:function(x){return x.n?tgBar(x.pg/x.n):'-'}}],rows,{empty:''}):'<p class="empty">Belum ada tugas.</p>';
  var users=atasan||A.admin?tgUsers():[me];
  var form=formCard('tgForm','Beri tugas',
    inp('tgJudul','Judul tugas','required autocomplete="off" placeholder="Contoh: Rekap stok opname Desember"','wide')+inp('tgKet','Uraian (opsional)','autocomplete="off"','wide')+
    sel('tgPic','PIC (penerima tugas)',users.map(function(n){return'<option'+(n===me?' selected':'')+'>'+esc(n)+'</option>'}).join(''),'wide')+inp('tgTenggat','Tenggat','type="date" required value="'+iso(addDays(TODAY,3))+'"')+
    sel('tgPrio','Prioritas',TG_PRIO.map(function(j){return'<option>'+j+'</option>'}).join(''))+sel('tgIngat','Ingatkan PIC',TG_INGAT.map(function(j){return'<option value="'+j[0]+'"'+(j[0]===1?' selected':'')+'>'+j[1]+'</option>'}).join(''),'wide'),
    'Berikan tugas',(atasan?'Tugas langsung muncul di Tugas Saya milik PIC dan di lonceng pengingatnya sampai selesai.':'Anda bisa membuat tugas untuk diri sendiri. Memberi tugas ke orang lain khusus Admin, General Manager, dan Manager.'),'s4');
  return'<div class="grid">'+tgBanner()+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+form+'<section class="card s8"><h2>Beban kerja per PIC</h2>'+ringkas+'</section><section class="card s12"><h2>Daftar tugas '+(atasan||A.admin?'tim':'yang saya berikan')+'</h2>'+tgList(L,'tim','Belum ada tugas. Gunakan form Beri tugas.')+'</section></div>';
}
VIEWS.tugassaya=viewTugasSaya;VIEWS.tugastim=viewTugasTim;TF.tugassaya='';TF.tugastim='';
function onTugasBaru(){
  if(!mkReady('tgForm',TG_SHEETS))return;
  var jd=v('tgJudul').trim(),tg=pdate(v('tgTenggat')),pic=v('tgPic'),me=tgMe();
  if(!jd||!tg)return fail('tgForm','Isi judul dan tenggat.');
  if(!pic)return fail('tgForm','Pilih PIC penerima tugas.');
  if(pic!==me&&!tgAtasan())return fail('tgForm','Memberi tugas ke orang lain khusus Admin, General Manager, dan Manager.');
  if(pic!==me&&stOut(pic))return fail('tgForm','Anda hanya bisa memberi tugas kepada anggota tim Anda (lihat menu Struktur Tim).');
  var no=nextNo(tgAll(),'no','TG-'+TODAY.getFullYear()+'-',4);
  commit('tgForm',{appends:[['Tugas',[{no:no,tgl:TODAY,judul:jd,ket:v('tgKet').trim(),pemberi:me,pic:pic,tenggat:tg,prio:v('tgPrio'),status:pic===me?'Dikerjakan':'Baru',progres:0,catatan:'',selesai:null,ingat:+v('tgIngat')||0}]]],ok:'Tugas '+no+' diberikan kepada '+pic+'.'});
}
function onTugasUpd(){
  var t=tgAll().find(function(x){return x.no===v('tgNo')});if(!t)return fail('tgUpdForm','Pilih tugasnya dulu.');
  var st=v('tgSt'),pr=+v('tgPr')||0,ups=[];if(st==='Selesai')pr=100;
  ups.push({sheet:'Tugas',obj:t,field:'status',value:st},{sheet:'Tugas',obj:t,field:'progres',value:pr},{sheet:'Tugas',obj:t,field:'catatan',value:v('tgCat').trim()});
  if(st==='Selesai')ups.push({sheet:'Tugas',obj:t,field:'selesai',value:TODAY});
  commit('tgUpdForm',{updates:ups,ok:'Progres '+t.no+' disimpan.'});
}
function tgAct(z){
  var a=z.split('|'),k=a[0],t=tgAll().find(function(x){return x.no===a[1]});if(!t||S.busy)return;
  if(k==='wa'){var tx='Pengingat tugas '+t.no+': '+t.judul+'. Tenggat '+(t.tenggat?fd(t.tenggat):'-')+'. Mohon perbarui progres di Dasbor Usaha. Terima kasih. - '+tgMe();window.open('https://wa.me/?text='+encodeURIComponent(tx),'_blank','noopener');return}
  if(k==='del')return commit('tgForm',{deletes:[{sheet:'Tugas',objs:[t]}],ok:'Tugas '+t.no+' dihapus.'});
  var m={mulai:['Dikerjakan',null],selesai:['Selesai',100],buka:['Dikerjakan',null],batal:['Batal',null],revisi:['Dikerjakan',null]}[k];if(!m)return;
  var ups=[{sheet:'Tugas',obj:t,field:'status',value:m[0]}];
  if(m[1]!=null)ups.push({sheet:'Tugas',obj:t,field:'progres',value:m[1]});
  if(k==='selesai')ups.push({sheet:'Tugas',obj:t,field:'selesai',value:TODAY});
  if(k==='buka'||k==='revisi')ups.push({sheet:'Tugas',obj:t,field:'selesai',value:null},{sheet:'Tugas',obj:t,field:'progres',value:Math.min(t.progres||0,90)});
  if(k==='revisi')ups.push({sheet:'Tugas',obj:t,field:'catatan',value:'Revisi diminta oleh '+tgMe()});
  commit('tgForm',{updates:ups,ok:'Tugas '+t.no+': '+m[0]+'.'});
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tg]');if(b)tgAct(b.getAttribute('data-tg'))});
