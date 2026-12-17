/* ---------- Import massal karyawan: template, ekspor, pratinjau, simpan; serta riwayat serah terima ---------- */
var KIM_COLS=[
 ['ID KARYAWAN','nik',['idkaryawan','nik','id'],'Kosongkan untuk dibuat otomatis (KRY-0001 dst.). Bila diisi dan sudah ada, baris dianggap data lama.','KRY-0010'],
 ['SAPAAN','sapaan',['sapaan'],'Bpk., Ibu, Sdr., atau Sdri. (boleh kosong).','Ibu'],
 ['NAMA LENGKAP','nama',['namalengkap','nama'],'Wajib. Nama harus unik.','Siti Aminah'],
 ['NO KTP','ktp',['noktp','ktp','nik ktp','nomorktp'],'16 digit angka.','3173010101900001'],
 ['EMAIL','email',['email'],'Alamat email.','siti@contoh.id'],
 ['HANDPHONE','hp',['handphone','nohp','hp'],'Nomor HP.','081234567890'],
 ['NO TELP BISNIS','tbis',['notelpbisnis','telpbisnis'],'',''],
 ['NO TELP RUMAH','trmh',['notelprumah','telprumah'],'',''],
 ['NO WHATSAPP','wa',['nowhatsapp','whatsapp','wa'],'','081234567890'],
 ['WEBSITE','web',['website','situs'],'',''],
 ['KEWARGANEGARAAN','wn',['kewarganegaraan'],'Indonesia atau WNA. Kosong dianggap Indonesia.','Indonesia'],
 ['POSISI JABATAN','jabatan',['posisijabatan','jabatan','posisi'],'','Staf Finance'],
 ['TGL MASUK','masuk',['tglmasuk','tanggalmasuk'],'Format tanggal, mis. 2026-01-15 atau 15/01/2026.','2026-01-15'],
 ['TGL KELUAR','keluar',['tglkeluar','tanggalkeluar'],'Isi bila karyawan sudah keluar.',''],
 ['CABANG','cabang',['cabang'],'Mis. JAKARTA.','JAKARTA'],
 ['DEPARTEMEN','dept',['departemen','divisi'],'Mis. Finance, Warehouse, Marketing.','Finance'],
 ['PENJUAL','penjual',['penjual','sales'],'Ya bila termasuk penjual, selain itu kosong.',''],
 ['STATUS','status',['status'],'Aktif atau Nonaktif. Kosong dianggap Aktif.','Aktif'],
 ['CATATAN','cat',['catatan'],'',''],
 ['ALAMAT','alamat',['alamat'],'','Jl. Contoh No. 1'],
 ['KOTA','kota',['kota'],'','Jakarta'],
 ['PROVINSI','prov',['provinsi'],'','DKI Jakarta'],
 ['KODE POS','pos',['kodepos','pos'],'','12345'],
 ['NPWP','npwp',['npwp'],'Hanya terbaca bila Anda memiliki akses Finance atau Accounting.',''],
 ['PTKP','ptkp',['ptkp','statusptkp'],'TK/0, TK/1, TK/2, TK/3, K/0, K/1, K/2, K/3, K/I/0, K/I/1, K/I/2, K/I/3.','TK/0'],
 ['GAJI POKOK','gaji',['gajipokok','gaji'],'Angka rupiah tanpa titik.','5000000'],
 ['BANK','bank',['bank'],'','BCA'],
 ['NO REKENING','norek',['norekening','rekening','norek'],'','1234567890'],
 ['ATAS NAMA','atas',['atasnama'],'','Siti Aminah']
];
var KIM_PRIV={npwp:1,ptkp:1,gaji:1,bank:1,norek:1,atas:1};
function kimSt(){return S.kim||(S.kim={file:'',rows:null,mode:'lewati',plan:null,msg:'',err:false})}
function kimBool(v){return/^(ya|y|yes|1|true|x)$/i.test(String(v||'').trim())?'Ya':''}
async function kimTemplate(){
  var ex=KIM_COLS.map(function(c){return c[4]});
  var ket=[['KOLOM','KETERANGAN']].concat(KIM_COLS.map(function(c){return[c[0],c[3]||'']}));
  var depts=[];GA_DIV.concat(S.data.karyawan.map(function(x){return x.dept})).forEach(function(d){if(d&&depts.indexOf(d)<0)depts.push(d)});
  ket.push([''],['DEPARTEMEN YANG SUDAH ADA'].concat([]));depts.forEach(function(d){ket.push([d])});
  await saveFile('Template_Import_Karyawan.xlsx',xlsxBuild([{name:'Karyawan',rows:[KIM_COLS.map(function(c){return c[0]}),ex]},{name:'Keterangan',rows:ket}]));
}
async function kimExport(){
  var priv=kryPriv(),H=KIM_COLS.map(function(c){return c[0]});
  var rows=S.data.karyawan.map(function(x){return KIM_COLS.map(function(c){var k=c[1];if(KIM_PRIV[k]&&!priv)return'';var v=x[k];return v instanceof Date?iso(v):(v==null?'':v)})});
  await saveFile('Data_Karyawan_'+iso(TODAY)+'.xlsx',xlsxBuild([{name:'Karyawan',rows:[H].concat(rows)}]));
}
async function kimRead(file){
  var I=kimSt();I.rows=null;I.plan=null;I.msg='';I.err=false;
  try{
    var sheets=/\.csv$/i.test(file.name)?[parseCsv(await file.text())]:(function(o){return Object.keys(o).map(function(k){return o[k]})})(await readXlsxAll(await file.arrayBuffer())),R=null,h=-1;
    for(var i=0;i<sheets.length&&h<0;i++){var rs=sheets[i]||[];for(var j=0;j<Math.min(rs.length,30);j++){if((rs[j]||[]).map(mpN).indexOf('namalengkap')>=0||((rs[j]||[]).map(mpN).indexOf('nama')>=0&&(rs[j]||[]).map(mpN).indexOf('departemen')>=0)){h=j;R=rs;break}}}
    if(h<0)throw new Error('Kolom NAMA LENGKAP tidak ditemukan. Pakai template import karyawan.');
    var spec={};KIM_COLS.forEach(function(c){spec[c[1]]=c[2]});var cm=mpCols(R[h],spec),out=[];
    for(var r=h+1;r<R.length;r++){
      var row=R[r]||[];if(!row.some(function(x){return String(x==null?'':x).trim()}))continue;
      var o={row:r+1};KIM_COLS.forEach(function(c){var k=c[1],ix=cm[k],raw=ix>=0?row[ix]:'';o[k]=(k==='masuk'||k==='keluar')?{raw:raw,d:islDate(raw)}:(k==='hp'||k==='wa'||k==='tbis'||k==='trmh')?(String(raw==null?'':raw).trim()?islHp(raw):''):(k==='gaji'?Math.round(mpNum(raw)||0):islCell(row,ix))});
      out.push(o);
    }
    if(!out.length)throw new Error('Tidak ada baris data di file ini.');
    I.rows=out;I.file=file.name;kimPlan();
  }catch(e){I.msg=String(e&&e.message||e);I.err=true}
  renderView();
}
function kimPlan(){
  var I=kimSt();if(!I.rows)return;var priv=kryPriv(),D=S.data.karyawan,seenNik={},seenNm={},next=kryNextNikN(),G=[];
  I.rows.forEach(function(r){
    var g={row:r.row,errs:[],warn:[],kind:'baru',o:null,ed:null,ups:[]};
    var o={};KIM_COLS.forEach(function(c){var k=c[1];if(KIM_PRIV[k]&&!priv){return}o[k]=r[k]});
    if(!priv&&KIM_COLS.some(function(c){return KIM_PRIV[c[1]]&&r[c[1]]}))g.warn.push('kolom pajak/rekening diabaikan (tidak ada akses)');
    o.masuk=r.masuk.d;o.keluar=r.keluar.d;
    if(r.masuk.raw!==''&&r.masuk.raw!=null&&!r.masuk.d)g.errs.push('Tgl masuk tidak dikenali');
    if(r.keluar.raw!==''&&r.keluar.raw!=null&&!r.keluar.d)g.errs.push('Tgl keluar tidak dikenali');
    if(!o.nama)g.errs.push('Nama kosong');
    o.penjual=kimBool(o.penjual);
    var st=String(o.status||'').toLowerCase();o.status=/non|tidak|keluar|resign|off/.test(st)?'Nonaktif':'Aktif';
    o.wn=/wna|asing/i.test(String(o.wn||''))?'WNA':'Indonesia';
    if(o.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email))g.errs.push('Email tidak valid');
    if(o.ptkp){var p=String(o.ptkp).toUpperCase().replace(/\s+/g,'');if(KRY_PTKP.indexOf(p)<0)g.errs.push('PTKP tidak dikenali ('+o.ptkp+')');else o.ptkp=p}
    var nk=String(o.nik||'').trim(),nmk=kryNk(o.nama),ex=null;
    if(nk)ex=D.find(function(x){return x.nik===nk})||null;
    if(!ex&&!nk&&nmk)ex=D.find(function(x){return kryNk(x.nama)===nmk})||null;
    if(nk&&seenNik[nk])g.errs.push('ID '+nk+' dobel di file');
    if(nmk&&seenNm[nmk])g.errs.push('Nama dobel di file');
    if(nk)seenNik[nk]=1;if(nmk)seenNm[nmk]=1;
    if(ex){
      g.ed=ex;g.kind=I.mode==='perbarui'?'perbarui':'lewati';o.nik=ex.nik;
      if(kryNk(ex.nama)!==nmk&&nmk)g.errs.push('Nama berbeda dari data ID '+ex.nik+' ('+ex.nama+'). Ubah nama lewat form agar data GA ikut berubah');
      if(g.kind==='perbarui'&&!g.errs.length){
        Object.keys(o).forEach(function(k){
          if(k==='nik'||k==='nama')return;var b=o[k];if(b===''||b==null||(k==='gaji'&&!b))return;
          var a=ex[k],same=(a instanceof Date||b instanceof Date)?(a&&b&&iso(a)===iso(b)):String(a==null?'':a)===String(b);
          if(!same)g.ups.push({sheet:'Karyawan',obj:ex,field:k,value:b});
        });
        if(!g.ups.length){g.kind='lewati';g.warn.push('tidak ada perubahan')}
      }
    }else{
      if(nk&&D.some(function(x){return kryNk(x.nama)===nmk}))g.errs.push('Nama sudah dipakai karyawan lain');
      if(!nk)o.nik='KRY-'+pad(next++,4);
    }
    if(g.errs.length)g.kind='tolak';
    g.o=o;G.push(g);
  });
  I.plan={G:G,baru:G.filter(function(g){return g.kind==='baru'}).length,upd:G.filter(function(g){return g.kind==='perbarui'}).length,skip:G.filter(function(g){return g.kind==='lewati'}).length,bad:G.filter(function(g){return g.kind==='tolak'}).length};
}
function kryNextNikN(){var m=0;S.data.karyawan.forEach(function(x){var r=String(x.nik).match(/^KRY-(\d+)$/);if(r)m=Math.max(m,+r[1])});return m+1}
function viewKryImport(){
  var I=kimSt(),ro=roHere(),P=I.plan;
  var head='<div class="cardhead ctl"><h2>Import massal karyawan</h2><div class="actions"><button type="button" class="btn" data-act="kim-tpl">Unduh template (.xlsx)</button><button type="button" class="btn" data-act="kim-exp">Ekspor data karyawan</button>'+(ro?'':'<label class="btn primary" for="kimFile" style="cursor:pointer">Pilih file Excel / CSV</label><input id="kimFile" type="file" accept=".xlsx,.csv" hidden>')+'</div></div>'+
    '<p class="hint">Unduh template, isi satu baris per karyawan, lalu unggah. ID kosong dibuat otomatis. File hasil ekspor bisa diubah lalu diunggah lagi dengan pilihan "Perbarui data yang sudah ada". Kolom pajak dan rekening hanya diproses bila Anda punya akses Finance atau Accounting.</p>'+
    '<div class="form-grid" style="margin-top:10px">'+sel('kimMode','Bila ID atau nama sudah ada','<option value="lewati"'+(I.mode==='lewati'?' selected':'')+'>Lewati (jangan ubah data lama)</option><option value="perbarui"'+(I.mode==='perbarui'?' selected':'')+'>Perbarui kolom yang terisi</option>')+'</div>';
  var msg='<p class="msg'+(I.err?' err':'')+'" data-for="kimForm" style="margin-top:8px">'+esc(I.msg||'')+'</p>';
  if(!P)return'<div class="grid">'+kryBanner()+'<section class="card s12">'+head+msg+'</section></div>';
  var cols=[{k:'row',l:'Baris',v:function(g){return g.row},nw:1},{k:'nik',l:'ID',v:function(g){return g.o.nik},nw:1},{k:'nama',l:'Nama',v:function(g){return g.o.nama||''},f:function(g){return'<b>'+esc(g.o.nama||'-')+'</b><br><small class="dim">'+esc(g.o.jabatan||'')+'</small>'}},
    {k:'dept',l:'Departemen',v:function(g){return g.o.dept||''},f:function(g){return esc(g.o.dept||'-')+'<br><small class="dim">'+esc(g.o.cabang||'')+'</small>'}},
    {k:'s',l:'Status impor',v:function(g){return g.kind},f:function(g){var c=g.kind==='tolak'?chip('Ditolak','crit'):g.kind==='baru'?chip('Baru','ok'):g.kind==='perbarui'?chip('Perbarui '+g.ups.length+' kolom','warn'):chip('Dilewati','');return c+(g.errs.length?'<br><small class="dim">'+esc(g.errs.join('; '))+'</small>':g.warn.length?'<br><small class="dim">'+esc(g.warn.join('; '))+'</small>':'')}}];
  if(!S.sort.kimt)S.sort.kimt={k:'s',d:1};
  var can=(P.baru+P.upd)>0&&!S.busy&&!ro;
  return'<div class="grid">'+kryBanner()+'<section class="card s12">'+head+msg+'<div class="sumline" style="margin-top:12px"><span>File <b>'+esc(I.file)+'</b></span><span><b>'+P.baru+'</b> baru</span><span><b>'+P.upd+'</b> diperbarui</span><span><b>'+P.skip+'</b> dilewati</span><span><b>'+P.bad+'</b> ditolak</span></div>'+
    table('kimt',cols,P.G,{empty:'Tidak ada data.'})+
    '<div class="actions" style="margin-top:12px">'+(ro?'':'<button type="button" class="btn primary" data-act="kim-save"'+(can?'':' disabled')+'>Simpan '+(P.baru+P.upd)+' baris</button>')+'<button type="button" class="btn" data-act="kim-clear">Bersihkan</button></div>'+
    '<p class="hint" style="margin-top:8px">Baris yang ditolak tidak ikut disimpan; perbaiki di file lalu unggah ulang.</p></section></div>';
}
function kimChange(t){
  var I=kimSt();
  if(t.id==='kimFile'){var f=t.files&&t.files[0];if(f)kimRead(f);t.value='';return true}
  if(t.id==='kimMode'){I.mode=t.value;if(I.rows)kimPlan();renderView();return true}
  return false;
}
function kimSave(){
  if(S.busy||roBlock())return;var I=kimSt(),P=I.plan;if(!P)return;
  if(kryMissing())return fail('kimForm','Sheet Karyawan belum ada. Tekan "Buat sheet karyawan" di atas.');
  var ap=[],ups=[];
  P.G.forEach(function(g){if(g.kind==='baru'){var o=Object.assign({},g.o);if(o.gaji===undefined)o.gaji=0;ap.push(o)}else if(g.kind==='perbarui')ups=ups.concat(g.ups)});
  if(!ap.length&&!ups.length)return;
  var n1=ap.length,n2=P.upd;I.rows=null;I.plan=null;I.file='';I.msg='';
  commit('kimForm',{appends:ap.length?[['Karyawan',ap]]:[],updates:ups,ok:'Import karyawan selesai: '+n1+' baru, '+n2+' diperbarui.'});
}
/* ----- riwayat serah terima ----- */
function viewKrySerah(){
  var L=(S.data.serahterima||[]).filter(function(x){return qmatch(x.no,x.kode,x.aset,x.karyawan,x.ket)}).sort(function(a,b){return b.tgl-a.tgl||(b.no<a.no?-1:1)});
  var cols=[{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No',v:function(x){return x.no},nw:1},
    {k:'j',l:'Jenis',v:function(x){return x.jenis},f:function(x){return chip(x.jenis,x.jenis==='Serah'?'warn':'ok')},nw:1},
    {k:'a',l:'Inventaris',v:function(x){return x.kode},f:function(x){return esc(x.kode+' '+(x.aset||''))}},
    {k:'k',l:'Karyawan',v:function(x){return x.karyawan},f:function(x){return esc(x.karyawan)+(x.nik?'<br><small class="dim">'+esc(x.nik)+'</small>':'')}},
    {k:'kd',l:'Kondisi',v:function(x){return x.kondisi||''}},{k:'ket',l:'Keterangan',v:function(x){return x.ket||''},dim:1}];
  var out=S.data.aset.filter(function(a){return a.pic&&a.status!=='Dilepas'}).length;
  return'<div class="grid">'+kryBanner()+'<div class="s12"><div class="kpis">'+kpi('Inventaris sedang dipegang',nf.format(out),'')+kpi('Total catatan',nf.format((S.data.serahterima||[]).length),'')+'</div></div><section class="card s12"><h2>Riwayat serah terima inventaris</h2>'+table('kryst',cols,L,{empty:'Belum ada serah terima. Serahkan inventaris dari rincian karyawan.'})+'</section></div>';
}
