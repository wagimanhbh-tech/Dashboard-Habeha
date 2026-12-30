/* ===== Struktur Tim: siapa membawahi siapa, bagan, PDF, dan tautan ke tugas tim, notifikasi, laporan ===== */
var ST_PRESET=[
['Andi Rusmanto','Owner','Manajemen','',''],
['Ahmad Rifki Fauzi','General Manager','Manajemen','Andi Rusmanto',''],
['Dika Tristiani','HR Generalist','Manajemen','Ahmad Rifki Fauzi',''],
['Febri Kusuma Wardana','Manager Operasional','Operasional','Ahmad Rifki Fauzi',''],
['Rafi Yoga Pratama','SPV Brand NW','Brand NW','Ahmad Rifki Fauzi','Berkoordinasi juga dengan Manager Operasional'],
['Tri Hargiyani','Leader Meta','Meta','Rafi Yoga Pratama','W'],
["Ja'far Rifan Ansori",'Leader Meta','Meta','Rafi Yoga Pratama','N'],
['Jayakul Usna','CS Support','Meta','Tri Hargiyani',''],
['Lowong: CS Support','CS Support','Meta','Tri Hargiyani','Posisi baru'],
['Maldy Eka Saputra','Meta Advertiser','Meta','Tri Hargiyani','W'],
['Muhammad Akmal','Meta Advertiser','Meta','Tri Hargiyani','W'],
['Fajar Rizqi','Meta Advertiser','Meta','Tri Hargiyani','N'],
["Achmaf Rifa'i",'Meta Advertiser','Meta','Tri Hargiyani','N'],
['Lina Hariyati','CS DM','Meta','Tri Hargiyani','W'],
['Ade Tya Ningrum','CS DM','Meta','Tri Hargiyani','N'],
['Anggun Sinatrya','CS DM','Meta','Tri Hargiyani','W'],
['Mila Dina Nur Khasanah','CS DM','Meta','Tri Hargiyani','W'],
['Dea Nurlita','CS DM','Meta','Tri Hargiyani','N'],
['Laraswati','CS DM','Meta','Tri Hargiyani','N'],
['Muna Syifa Zakaria','CS DL','Meta','Tri Hargiyani','W'],
['Anggita','CS DL','Meta','Tri Hargiyani','N'],
['Meliana Zahra','CRM','Meta','Tri Hargiyani','W'],
['Dwi Cahyati Nugraheni','CRM','Meta','Tri Hargiyani','W'],
['Fina Fiktoria','CRM','Meta','Tri Hargiyani','N'],
['Imel','CRM','Meta','Tri Hargiyani','N'],
['Eryani Adhari','Leader Creative','Creative','Rafi Yoga Pratama',''],
['Agung Wicaksono','Video Editor','Creative','Eryani Adhari',''],
['Weli Suko Pangestu','Video Editor','Creative','Eryani Adhari',''],
['Afi Adani','Design Grafis','Creative','Eryani Adhari',''],
['Lowong: Leader MP TT','Leader MP TT','MP TT','Rafi Yoga Pratama','Sedang proses rekrut'],
['Ahmad Tri Fauzi','Spesialis MP','MP TT','Lowong: Leader MP TT','W'],
['Imam Santoso','Spesialis MP','MP TT','Lowong: Leader MP TT','N'],
['Chika Prasilia','Affiliate Specialist','MP TT','Lowong: Leader MP TT','W'],
['Muhammad Farras Anggara','TikTok Spesialist','MP TT','Lowong: Leader MP TT','W'],
['Dewi Setiani Kusuma','Host Live','MP TT','Lowong: Leader MP TT',''],
['Nofila','Host Live','MP TT','Lowong: Leader MP TT',''],
['Faisal Amir','PIC Warehouse','Warehouse','Febri Kusuma Wardana',''],
['Ardhia Regita Pramesti','Data Entry','Warehouse','Faisal Amir',''],
['Saiful Anwar','Warehouse','Warehouse','Faisal Amir',''],
['Riana Dwi Yunian','Finance & Accounting','Finance','Febri Kusuma Wardana',''],
['Nuraini','Finance & Accounting','Finance','Febri Kusuma Wardana',''],
['Sudarti','OB','Umum','Febri Kusuma Wardana','']
];
var stSel='',stMode='bagan';
function stRows(){return(S.data.karyawan||[]).filter(function(x){return(x.status||'Aktif')!=='Nonaktif'})}
function stConfigured(){return(S.data.karyawan||[]).some(function(x){return x.atasan})}
function stMe(){var n=''; try{n=agMe()}catch(e){}return n?kryByName(n):null}
function stHolders(k){return(S.data.karyawan||[]).filter(function(x){return x===k||(k.jabatan&&x.jabatan===k.jabatan&&(x.atasan||'')===(k.atasan||''))})}
function stSubs(k){
  var out=[],seen={};seen[k.nik]=1;
  function go(p){stHolders(p).forEach(function(h){(S.data.karyawan||[]).forEach(function(x){if(x.atasan===h.nik&&!seen[x.nik]&&(x.status||'Aktif')!=='Nonaktif'){seen[x.nik]=1;out.push(x);go(x)}})})}
  go(k);return out;
}
function stLeader(){if(!stConfigured())return false;var m=stMe();return!!(m&&stSubs(m).length)}
/* daftar nama yang boleh diberi tugas oleh pengguna ini; null = tidak dibatasi */
function stTeamNames(){
  if(!stConfigured()||access().admin)return null;
  var m=stMe();if(!m)return null;var s=stSubs(m);if(!s.length)return null;
  return s.filter(function(x){return x.status!=='Lowong'}).map(function(x){return x.nama}).concat([m.nama]);
}
function stFilterUsers(L){var T=stTeamNames();return T?L.filter(function(n){return T.indexOf(n)>=0}):L}
function stInTeam(pic){var T=stTeamNames();return!T||T.indexOf(pic)>=0}
function stOut(pic){return!stInTeam(pic)}
function stTeamLate(){
  var m=stMe();if(!m||!stConfigured())return 0;var N=stSubs(m).map(function(x){return x.nama});
  return(S.data.tugas||[]).filter(function(t){return N.indexOf(t.pic)>=0&&tgLate(t)&&t.pemberi!==m.nama}).length;
}
function stColor(j){
  j=String(j||'');
  if(/owner|pemilik/i.test(j))return[0.13,0.13,0.15];
  if(/general manager|^gm$/i.test(j))return[0.78,0.05,0.05];
  if(/manager|manajer/i.test(j))return[0.92,0.15,0.15];
  if(/^hr/i.test(j))return[0.5,0.02,0.02];
  if(/spv|supervisor/i.test(j))return[0.96,0.6,0.05];
  if(/leader|kepala/i.test(j))return[0.22,0.45,0.13];
  return[0.07,0.3,0.4];
}
function stHex(c){return'#'+c.map(function(v){var h=Math.round(v*255).toString(16);return h.length<2?'0'+h:h}).join('')}
function stTree(){
  var K=stRows(),by={},memo={},nodes={},order=[];
  K.forEach(function(x){by[x.nik]=x});
  function key(x,d){if(memo[x.nik])return memo[x.nik];d=d||0;var p=(x.atasan&&by[x.atasan]&&d<25)?key(by[x.atasan],d+1):'';return memo[x.nik]=(x.jabatan||'(tanpa jabatan)')+'|'+p}
  K.forEach(function(x){var k=key(x),n=nodes[k];if(!n){n=nodes[k]={key:k,jab:x.jabatan||'(tanpa jabatan)',parent:'',m:[],ch:[]};order.push(n)}n.m.push(x)});
  var roots=[];
  order.forEach(function(n){var a=n.m[0].atasan&&by[n.m[0].atasan];n.parent=a?memo[a.nik]:'';if(n.parent&&nodes[n.parent]&&nodes[n.parent]!==n)nodes[n.parent].ch.push(n);else roots.push(n)});
  var loose=[];if(roots.some(function(r){return r.ch.length})){roots=roots.filter(function(r){if(r.ch.length)return true;loose=loose.concat(r.m);return false})}
  function depth(n){return 1+Math.max(0,Math.max.apply(null,n.ch.map(depth).concat([0])))}
  return{roots:roots,loose:loose,nodes:order,depth:Math.max.apply(null,roots.map(depth).concat([0]))};
}
function stNm(x,n,multi){return(multi?(n+1)+'. ':'')+(String(x.status)==='Lowong'?(x.nama.replace(/^Lowong:\s*/,'')+' (lowong)'):x.nama)}
function stNodeHtml(n){
  var multi=n.m.length>1,c=stHex(stColor(n.jab));
  return'<li><div class="stn" style="--c:'+c+'"><div class="sth">'+esc(n.jab)+'</div><div class="stb">'+n.m.map(function(x,i){return'<a href="#struktur" data-st="'+esc(x.nik)+'" class="stp'+(stSel===x.nik?' on':'')+(x.status==='Lowong'?' low':'')+'">'+esc(stNm(x,i,multi))+'</a>'}).join('')+'</div></div>'+(n.ch.length?'<ul>'+n.ch.map(stNodeHtml).join('')+'</ul>':'')+'</li>';
}
function stOutline(n,d){
  return'<li><b style="color:'+stHex(stColor(n.jab))+'">'+esc(n.jab)+'</b>: '+n.m.map(function(x,i){return'<a href="#struktur" data-st="'+esc(x.nik)+'" class="stp'+(stSel===x.nik?' on':'')+'">'+esc(stNm(x,i,false))+'</a>'}).join(', ')+(n.ch.length?'<ul>'+n.ch.map(function(c){return stOutline(c,d+1)}).join('')+'</ul>':'')+'</li>';
}
function stPanel(){
  var k=stSel&&kryOf(stSel);if(!k)return'';
  var subs=stSubs(k),direct=(S.data.karyawan||[]).filter(function(x){return stHolders(k).some(function(h){return h.nik===x.atasan})&&(x.status||'Aktif')!=='Nonaktif'}),boss=k.atasan?kryOf(k.atasan):null;
  var N=subs.map(function(x){return x.nama}).concat([k.nama]),T=(S.data.tugas||[]).filter(function(t){return N.indexOf(t.pic)>=0}),ak=T.filter(tgOpen),lt=T.filter(tgLate);
  var ku=(S.data.kirimulang||[]).filter(function(x){return N.indexOf(x.sales)>=0}),kuOpen=ku.filter(function(x){return x.status==='Diajukan'||x.status==='Diperiksa'||x.status==='Disetujui'});
  var inv=0;N.forEach(function(n){inv+=kryAsetDipegang(n).length});
  var kp='<div class="kpis">'+kpi('Anggota tim',nf.format(subs.length),'<span>semua tingkat di bawahnya</span>')+kpi('Bawahan langsung',nf.format(direct.length),'')+kpi('Tugas aktif tim',nf.format(ak.length),'<span>termasuk milik '+esc(k.nama)+'</span>')+kpi('Tugas terlambat',nf.format(lt.length),'',lt.length>0)+kpi('Kirim ulang berjalan',nf.format(kuOpen.length),'<span>diajukan sales tim</span>')+kpi('Inventaris dipegang',nf.format(inv),'')+'</div>';
  var rows=subs.map(function(x){var a=(S.data.tugas||[]).filter(function(t){return t.pic===x.nama&&tgOpen(t)}),l=a.filter(tgLate);return'<tr><td>'+esc(x.nama)+'</td><td>'+esc(x.jabatan||'')+'</td><td class="r">'+a.length+'</td><td class="r">'+(l.length?'<span class="neg">'+l.length+'</span>':'-')+'</td></tr>'}).join('');
  return'<section class="card s12"><div class="cardhead ctl"><h2>'+esc(k.nama)+' <small class="dim">'+esc(k.jabatan||'')+(k.tim?' · Tim '+esc(k.tim):'')+'</small></h2><div class="actions"><a class="btn sm" href="#tugastim">Beri tugas ke tim</a> <a class="btn sm" href="#karyawan" data-stkry="'+esc(k.nik)+'">Buka data karyawan</a></div></div>'+
    '<p class="hint">Atasan langsung: <b>'+(boss?'<a href="#struktur" data-st="'+esc(boss.nik)+'">'+esc(boss.nama)+'</a> ('+esc(boss.jabatan||'')+')':'(puncak struktur)')+'</b>. '+(direct.length?'Membawahi langsung: '+direct.map(function(x){return esc(x.nama)}).join(', ')+'.':'Tidak membawahi siapa pun.')+'</p>'+kp+
    (rows?'<div class="tablewrap"><table class="rtbl2"><thead><tr><th>Anggota tim</th><th>Jabatan</th><th class="r">Tugas aktif</th><th class="r">Terlambat</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'')+'</section>';
}
function viewStruktur(){
  var R2=stRows(),T=stTree(),tims=[];R2.forEach(function(x){if(x.tim&&tims.indexOf(x.tim)<0)tims.push(x.tim)});
  var lowong=(S.data.karyawan||[]).filter(function(x){return x.status==='Lowong'}).length;
  var kp='<div class="kpis">'+kpi('Orang dalam struktur',nf.format(R2.filter(function(x){return x.status!=='Lowong'}).length),'')+kpi('Tim',nf.format(tims.length),'<span>'+esc(tims.slice(0,4).join(', '))+(tims.length>4?', …':'')+'</span>')+kpi('Jenjang',String(T.depth),'<span>dari Owner sampai staf</span>')+kpi('Posisi lowong',String(lowong),'')+'</div>';
  var bar='<div class="cardhead ctl"><h2>Struktur tim dan jabatan</h2><div class="actions"><button type="button" class="btn sm'+(stMode==='bagan'?' primary':'')+'" data-stact="mode|bagan">Bagan</button><button type="button" class="btn sm'+(stMode==='daftar'?' primary':'')+'" data-stact="mode|daftar">Daftar</button><button type="button" class="btn sm" data-stact="pdf">Unduh PDF</button><button type="button" class="btn sm" data-stact="muat"'+(S.busy?' disabled':'')+'>Muat struktur Habeha</button></div></div>';
  var body;
  if(!T.roots.length)body='<p class="empty">Struktur belum diisi. Tekan <b>Muat struktur Habeha</b> untuk mengisi dari bagan jabatan perusahaan, atau isi kolom <b>Atasan langsung</b> dan <b>Tim</b> di Data Karyawan.</p>';
  else if(stMode==='daftar')body='<ul class="stol">'+T.roots.map(function(r){return stOutline(r,0)}).join('')+'</ul>';
  else body='<div class="stwrap"><ul class="stree">'+T.roots.map(stNodeHtml).join('')+'</ul></div>';
  var m=S.msg.stMsg;
  return'<div class="grid">'+(kryMissing()?kryBanner():nxColBanner('Karyawan','Struktur tim memakai dua kolom baru di sheet Karyawan: Atasan dan Tim.'))+'<div class="s12">'+kp+'</div><section class="card s12">'+bar+'<p class="msg'+(m&&m.err?' err':'')+'" style="margin:6px 0">'+esc(m?m.t:'')+'</p>'+body+(T.loose.length?'<p class="hint"><b>Belum masuk struktur</b> (belum punya atasan atau bawahan): '+T.loose.map(function(x){return'<a href="#struktur" data-st="'+esc(x.nik)+'" class="stp">'+esc(x.nama)+'</a>'}).join(', ')+'. Isi kolom Atasan langsung di Data Karyawan.</p>':'')+'<p class="hint">Klik nama untuk melihat tim, tugas, dan beban kerjanya. Garis menunjukkan siapa membawahi siapa. Struktur ini dipakai di Tugas Tim (atasan hanya memberi tugas ke timnya), lonceng pengingat, dan Laporan.</p></section>'+stPanel()+'</div>';
}
function stMuat(){
  if(roBlock())return;if(kryMissing())return;
  if(nxColMissing('Karyawan')){S.msg.stMsg={t:'Tekan dulu tombol "Tambah kolom otomatis" di atas.',err:1};return renderView()}
  var K=S.data.karyawan,idN=kryNextNikN(),byName={},ups=[],apps=[],made={};
  K.forEach(function(x){byName[kryNk(x.nama)]=x});
  var list=ST_PRESET.map(function(p){
    var ex=byName[kryNk(p[0])],low=/^Lowong:/.test(p[0]),o=ex||made[kryNk(p[0])];
    if(!o){o={nik:'KRY-'+String(idN++).padStart(4,'0'),nama:p[0],jabatan:p[1],tim:p[2],atasan:'',status:low?'Lowong':'Aktif',cat:p[4]?(/^[WN]$/.test(p[4])?'Kode '+p[4]+' pada bagan jabatan':p[4]):'',gaji:0,cabang:'',dept:p[2],masuk:null};made[kryNk(p[0])]=o;apps.push(o);return{p:p,o:o,isNew:true}}
    return{p:p,o:o,isNew:false};
  });
  var nik={};list.forEach(function(r){nik[kryNk(r.p[0])]=r.o.nik});
  list.forEach(function(r){var at=r.p[3]?nik[kryNk(r.p[3])]:'';
    if(r.isNew){r.o.atasan=at;return}
    [['jabatan',r.p[1]],['tim',r.p[2]],['atasan',at]].forEach(function(f){if(String(r.o[f[0]]||'')!==String(f[1]||''))ups.push({sheet:'Karyawan',obj:r.o,field:f[0],value:f[1]})});
  });
  S.msg.stMsg=null;
  commit('stMsg',{appends:apps.length?[['Karyawan',apps]]:[],updates:ups,ok:'Struktur Habeha dimuat: '+apps.length+' karyawan baru, '+ups.length+' perubahan pada karyawan yang sudah ada.'});
}
function stPdf(){
  var T=stTree(),meta=signMeta();
  function lc(n){return n.ch.length?n.ch.reduce(function(a,c){return a+lc(c)},0):1}
  var total=T.roots.reduce(function(a,r){return a+lc(r)},0)||1,M=28,GAP=8,W=Math.max(841.89,total*108+2*M),bw=Math.min(112,(W-2*M)/total-GAP),unit=bw+GAP;
  var lines=function(n){var mm=n.m.length>1,L=[];n.m.forEach(function(x,i){wrapText(stNm(x,i,mm),bw-8,6.4,false).forEach(function(l){L.push(l)})});return L};
  var rowH=[];(function meas(n,d){var h=16+4+lines(n).length*8+4;rowH[d]=Math.max(rowH[d]||0,h);n.ch.forEach(function(c){meas(c,d+1)})});
  T.roots.forEach(function(r){(function meas(n,d){var h=16+4+lines(n).length*8+4;rowH[d]=Math.max(rowH[d]||0,h);n.ch.forEach(function(c){meas(c,d+1)})})(r,0)});
  var top=86,gapY=30,ys=[],acc=top;rowH.forEach(function(h,i){ys[i]=acc;acc+=h+gapY});
  var H=Math.max(595.28,acc+40),pdf=makePdf(W,H),INK=[0.08,0.1,0.14],GRAY=[0.42,0.46,0.5];
  var lg=dataUrlJpeg(meta.logo)||dataUrlJpeg(LOGO_BAWAAN);if(lg)pdf.setImage(lg.bin,lg.w,lg.h);
  pdf.addPage();pdf.rect(0,0,W,6,[0.043,0.30,0.69]);
  var tx=M;if(lg){var lh=40,lw=Math.min(70,lg.w/lg.h*lh);pdf.image(M,18,lw,lh);tx=M+lw+10}
  pdf.text(tx,32,meta.company||'',{size:13,bold:true,color:INK});
  pdf.text(tx,46,'Struktur Organisasi dan Tim',{size:10,bold:true,color:[0.043,0.30,0.69]});
  pdf.text(tx,58,'Garis menunjukkan siapa membawahi siapa. Dicetak '+fd(TODAY),{size:7,color:GRAY});
  var pos=[],slot=0;
  function place(n,d){
    if(!n.ch.length){n.cx=M+(slot+.5)*unit+GAP/2;slot++}else{n.ch.forEach(function(c){place(c,d+1)});n.cx=(n.ch[0].cx+n.ch[n.ch.length-1].cx)/2}
    n.d=d;
  }
  T.roots.forEach(function(r){place(r,0)});
  function edges(n){
    var y0=ys[n.d]+rowH[n.d];
    n.ch.forEach(function(c){var mid=y0+gapY/2;pdf.line(n.cx,y0,n.cx,mid,.8,[0.2,0.2,0.2]);pdf.line(n.cx,mid,c.cx,mid,.8,[0.2,0.2,0.2]);pdf.line(c.cx,mid,c.cx,ys[c.d],.8,[0.2,0.2,0.2]);edges(c)});
  }
  T.roots.forEach(edges);
  function draw(n){
    var x=n.cx-bw/2,y=ys[n.d],L=lines(n),h=16+4+L.length*8+4,c=stColor(n.jab);
    pdf.rect(x,y,bw,h,[0.88,0.89,0.9]);pdf.rect(x,y,bw,16,c);
    pdf.text(n.cx,y+10.5,n.jab,{size:7,bold:true,color:[1,1,1],align:'c',maxW:bw-6});
    L.forEach(function(l,i){pdf.text(x+4,y+16+4+6+i*8,l,{size:6.4,color:INK,maxW:bw-6})});
    [[x,y,x+bw,y],[x,y+h,x+bw,y+h],[x,y,x,y+h],[x+bw,y,x+bw,y+h]].forEach(function(q){pdf.line(q[0],q[1],q[2],q[3],.6,[0.25,0.25,0.25])});
    n.ch.forEach(draw);
  }
  T.roots.forEach(draw);
  pdf.text(M,H-14,'Sumber: Data Karyawan (kolom Atasan dan Tim) di Dasbor Usaha.',{size:6.5,color:GRAY});
  return pdf.finish();
}
async function stPdfCetak(){var d;try{d=stPdf()}catch(e){toast('PDF struktur gagal disusun: '+shortMsg(e&&e.message),true);return}await nxSave('Struktur_Tim.pdf',d,'Cetak struktur tim')}
function rStruktur(D,o){
  var rep=R('struktur','Struktur Tim dan Jabatan','Per '+fd(TODAY));rep.divisi='General Affairs';
  var K=(D.karyawan||[]).filter(function(x){return(x.status||'Aktif')!=='Nonaktif'}),by={};K.forEach(function(x){by[x.nik]=x});
  function subs(k){var out=[],seen={};seen[k.nik]=1;(function go(p){K.forEach(function(x){if(x.atasan===p.nik&&!seen[x.nik]){seen[x.nik]=1;out.push(x);go(x)}})})(k);return out}
  var T=D.tugas||[],ak=function(x){return x.status!=='Selesai'&&x.status!=='Batal'};
  rep.kpis=[['Orang',String(K.filter(function(x){return x.status!=='Lowong'}).length)],['Posisi lowong',String(K.filter(function(x){return x.status==='Lowong'}).length)],['Pemimpin tim',String(K.filter(function(x){return K.some(function(y){return y.atasan===x.nik})}).length)],['Tanpa atasan',String(K.filter(function(x){return!x.atasan}).length)]];
  var rows=K.map(function(x){var s=subs(x),nm=s.map(function(y){return y.nama}).concat([x.nama]),tt=T.filter(function(t){return nm.indexOf(t.pic)>=0&&ak(t)});return{c:[x.nama+(x.status==='Lowong'?' (lowong)':''),x.jabatan||'',x.tim||'',x.atasan&&by[x.atasan]?by[x.atasan].nama:'-',String(K.filter(function(y){return y.atasan===x.nik}).length),String(s.length),String(tt.length)]}});
  rep.sections.push(SEC('Siapa membawahi siapa',['Nama','Jabatan','Tim','Atasan langsung','Bawahan langsung','Seluruh tim','Tugas aktif tim'],['l','l','l','l','r','r','r'],[2.4,2,1.2,2.2,1.2,1,1.2],rows.length?rows:[{c:['Struktur belum diisi','','','','','','']}]));
  rep.notes.push('Struktur diambil dari kolom Atasan dan Tim di Data Karyawan. Seluruh tim mencakup bawahan di semua tingkat. Tugas aktif tim = tugas belum selesai milik pemimpin dan seluruh anggota timnya.');
  return rep;
}
rxAdd('struktur','Struktur Tim dan Jabatan','General Affairs','General Affairs','Siapa membawahi siapa, tim masing-masing, jumlah bawahan, dan tugas aktif per tim.',rStruktur);
document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target.closest('[data-st],[data-stact],[data-stkry]'):null;if(!t)return;
  if(t.dataset.stkry){kS().id=t.dataset.stkry;S.msg.kryForm=null;return}
  if(t.dataset.st){e.preventDefault();stSel=stSel===t.dataset.st?'':t.dataset.st;if(location.hash!=='#struktur'){location.hash='#struktur'}else renderView();return}
  var a=String(t.dataset.stact||'').split('|');
  if(a[0]==='mode'){stMode=a[1];renderView()}else if(a[0]==='pdf')stPdfCetak();else if(a[0]==='muat')stMuat();
});
