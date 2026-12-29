/* ---------- Data Karyawan, serah terima inventaris kantor, dan kaitannya dengan seragam/ATK GA ---------- */
var KRY_PTKP=['TK/0','TK/1','TK/2','TK/3','K/0','K/1','K/2','K/3','K/I/0','K/I/1','K/I/2','K/I/3'];
var KRY_SAP=['','Bpk.','Ibu','Sdr.','Sdri.'];
function kS(){return S.kry||(S.kry={id:'',tab:'kar',st:'Aktif',dept:'all'})}
function kryMissing(){return!S.demo&&!S.idx.Karyawan}
function kryPriv(){return isAdm()||canGroup('finance')||canGroup('accounting')}
function kryNk(s){return String(s==null?'':s).trim().toLowerCase()}
function kryOf(id){return S.data.karyawan.find(function(x){return x.nik===id})}
function kryByName(n){var k=kryNk(n);if(!k)return null;return S.data.karyawan.find(function(x){return kryNk(x.nama)===k})||null}
function kryAsetDipegang(nama){var k=kryNk(nama);return S.data.aset.filter(function(a){return k&&kryNk(a.pic)===k&&a.status!=='Dilepas'})}
function kryMutasi(nama){var k=kryNk(nama);return S.data.gamutasi.filter(function(x){return x.jenis==='Keluar'&&kryNk(x.penerima)===k}).sort(function(a,b){return b.tgl-a.tgl})}
function kryMinta(nama){var k=kryNk(nama);return S.data.gaminta.filter(function(x){return kryNk(x.pemohon)===k}).sort(function(a,b){return b.tgl-a.tgl})}
function kryAktif(){return S.data.karyawan.filter(function(x){var st=x.status||'Aktif';return st!=='Nonaktif'&&st!=='Lowong'})}
function kryDl(){var L=kryAktif();return L.length?'<datalist id="dlKry">'+L.map(function(x){return'<option value="'+esc(x.nama)+'">'+esc(x.dept||'')+'</option>'}).join('')+'</datalist>':''}
function kryOpts(arr,cur){var u=[];arr.forEach(function(x){if(x&&u.indexOf(x)<0)u.push(x)});return u.map(function(x){return'<option'+(x===cur?' selected':'')+'>'+esc(x)+'</option>'}).join('')}
function kryBanner(){
  return kryMissing()?'<section class="card s12"><h2>Sheet Karyawan belum ada</h2><p class="hint">Data karyawan disimpan di sheet <b>Karyawan</b> dan riwayat serah terima di sheet <b>SerahTerima</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="Karyawan,SerahTerima"'+(S.busy?' disabled':'')+'>Buat sheet karyawan</button></div></section>':'';
}
function kryRow(l,inner){return'<label class="kyr"><span>'+esc(l)+'</span>'+inner+'</label>'}
function kryForm(k){
  var e=k||{},priv=kryPriv(),pg=kS(),ed=!!k,dis=roHere()?' disabled':'';
  var cab=kryOpts(['JAKARTA'].concat(S.data.karyawan.map(function(x){return x.cabang})),e.cabang||'JAKARTA'),dept=kryOpts(GA_DIV.concat(S.data.karyawan.map(function(x){return x.dept})),e.dept||'');
  var akun=['<option value="">(tidak terhubung)</option>'].concat((S.data.pengguna||[]).filter(function(u){return u.userId}).map(function(u){return'<option value="'+esc(u.userId)+'"'+(u.userId===e.akun?' selected':'')+'>'+esc(u.nama+' ('+u.userId+')')+'</option>'})).join('');
  var tabs=[['kar','Karyawan'],['alm','Alamat']].concat(priv?[['pjk','Pajak Penghasilan'],['rek','Rekening Gaji']]:[]);
  var p1='<div class="kycols"><div class="form-grid">'+
    '<label class="wide">Nama lengkap *<span class="kyname"><select id="kySap" style="max-width:90px">'+KRY_SAP.map(function(s){return'<option'+(s===(e.sapaan||'')?' selected':'')+'>'+esc(s)+'</option>'}).join('')+'</select><input id="kyNama" required autocomplete="off" value="'+esc(e.nama||'')+'"></span></label>'+
    inp('kyKtp','No. KTP','autocomplete="off" value="'+esc(e.ktp||'')+'"')+inp('kyEmail','Email','type="email" autocomplete="off" value="'+esc(e.email||'')+'"')+inp('kyHp','Handphone','autocomplete="off" value="'+esc(e.hp||'')+'"')+
    inp('kyTb','No. Telp. Bisnis','autocomplete="off" value="'+esc(e.tbis||'')+'"')+inp('kyTr','No. Telp. Rumah','autocomplete="off" value="'+esc(e.trmh||'')+'"')+inp('kyWa','No. WhatsApp','autocomplete="off" value="'+esc(e.wa||'')+'"')+
    inp('kyWeb','Website','autocomplete="off" value="'+esc(e.web||'')+'"')+sel('kyWn','Kewarganegaraan','<option'+((e.wn||'Indonesia')==='Indonesia'?' selected':'')+'>Indonesia</option><option'+(e.wn&&e.wn!=='Indonesia'?' selected':'')+'>WNA</option>')+'</div>'+
    '<div class="form-grid">'+
    '<label>ID karyawan *<span class="kyname"><input id="kyNik" autocomplete="off" value="'+esc(e.nik||'')+'"'+(ed?' readonly':'')+' placeholder="'+esc(kryNextNik())+'"></span></label>'+
    inp('kyJab','Posisi jabatan','autocomplete="off" value="'+esc(e.jabatan||'')+'"')+'<label for="kyAts">Atasan langsung<select id="kyAts"><option value="">(tidak ada / puncak)</option>'+(S.data.karyawan||[]).filter(function(x){return x.nik!==e.nik}).map(function(x){return'<option value="'+esc(x.nik)+'"'+(x.nik===e.atasan?' selected':'')+'>'+esc(x.nama+(x.jabatan?' - '+x.jabatan:''))+'</option>'}).join('')+'</select></label>'+inp('kyTim','Tim','autocomplete="off" placeholder="Contoh: Meta" value="'+esc(e.tim||'')+'"')+inp('kyMasuk','Tgl masuk','type="date" value="'+esc(e.masuk?iso(e.masuk):iso(TODAY))+'"')+
    '<label for="kyCab">Cabang<input id="kyCab" list="dlKyCab" autocomplete="off" value="'+esc(e.cabang||'JAKARTA')+'"></label><datalist id="dlKyCab">'+cab+'</datalist>'+
    '<label for="kyDept">Departemen<input id="kyDept" list="dlKyDept" autocomplete="off" value="'+esc(e.dept||'')+'"></label><datalist id="dlKyDept">'+dept+'</datalist>'+
    '<label class="kychk"><span>Penjual</span><span><input type="checkbox" id="kyJual"'+(e.penjual==='Ya'?' checked':'')+'> Ya</span></label>'+
    sel('kySt','Status','<option'+((e.status||'Aktif')==='Aktif'?' selected':'')+'>Aktif</option><option'+(e.status==='Nonaktif'?' selected':'')+'>Nonaktif</option>')+inp('kyKeluar','Tgl keluar (bila nonaktif)','type="date" value="'+esc(e.keluar?iso(e.keluar):'')+'"')+
    sel('kyAkun','Akun login dasbor',akun)+
    '<label class="wide">Catatan<textarea id="kyCat" rows="3">'+esc(e.cat||'')+'</textarea></label></div></div>';
  var p2='<div class="form-grid"><label class="wide">Alamat<textarea id="kyAlm" rows="3">'+esc(e.alamat||'')+'</textarea></label>'+inp('kyKota','Kota','autocomplete="off" value="'+esc(e.kota||'')+'"')+inp('kyProv','Provinsi','autocomplete="off" value="'+esc(e.prov||'')+'"')+inp('kyPos','Kode pos','autocomplete="off" value="'+esc(e.pos||'')+'"')+'</div>';
  var p3=priv?'<div class="form-grid">'+inp('kyNpwp','NPWP','autocomplete="off" value="'+esc(e.npwp||'')+'"')+sel('kyPtkp','Status PTKP','<option value="">(belum diisi)</option>'+KRY_PTKP.map(function(s){return'<option'+(s===e.ptkp?' selected':'')+'>'+s+'</option>'}).join(''))+inp('kyGaji','Gaji pokok (Rp)','type="number" min="0" step="1" value="'+(e.gaji||'')+'"')+'</div>':'';
  var p4=priv?'<div class="form-grid">'+inp('kyBank','Bank','autocomplete="off" value="'+esc(e.bank||'')+'"')+inp('kyNorek','No. rekening','autocomplete="off" value="'+esc(e.norek||'')+'"')+inp('kyAtas','Atas nama','autocomplete="off" value="'+esc(e.atas||'')+'"')+'</div>':'';
  var m=S.msg.kryForm;
  return'<section class="card s12"><div class="cardhead"><h2>'+(ed?'Rincian karyawan: '+esc(e.nama):'Tambah karyawan')+'</h2>'+(ed?'<button type="button" class="btn sm" data-act="kry-close">Tutup rincian</button>':'')+'</div>'+
    '<div class="kytabs" role="tablist">'+tabs.map(function(t,i){return'<button type="button" role="tab" class="kytab'+(i===0?' on':'')+'" data-act="kry-tab" data-k="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>'+
    '<form id="kryForm" data-form="kryForm"><fieldset'+dis+' style="border:0;padding:0;margin:0"><div class="kypane" data-pane="kar">'+p1+'</div><div class="kypane" data-pane="alm" hidden>'+p2+'</div>'+(priv?'<div class="kypane" data-pane="pjk" hidden>'+p3+'</div><div class="kypane" data-pane="rek" hidden>'+p4+'</div>':'')+
    '<div class="actions" style="margin-top:14px"><button class="btn primary" type="submit"'+(S.busy?' disabled':'')+'>'+(ed?'Simpan perubahan':'Simpan karyawan')+'</button>'+(ed?'<button type="button" class="btn" data-act="kry-new">Karyawan baru</button>':'')+'</div></fieldset></form>'+
    '<p class="msg'+(m&&m.err?' err':'')+'" data-for="kryForm" style="margin-top:8px">'+esc(m?m.t:'')+'</p></section>';
}
function kryNextNik(){return nextNo(S.data.karyawan,'nik','KRY-',4)}
function kryDetail(k){
  var A=kryAsetDipegang(k.nama),Mu=kryMutasi(k.nama),Q=kryMinta(k.nama),ro=roHere();
  var nilaiA=sum(A,function(a){return a.harga||0}),nilaiM=sum(Mu,function(x){return x.nilai||0}),qtyM=-sum(Mu,function(x){return x.qty}),terbuka=Q.filter(function(x){return x.status==='Diajukan'}).length;
  var kp='<div class="kpis">'+kpi('Inventaris dipegang',nf.format(A.length),'<span>'+rp(nilaiA)+' harga perolehan</span>',(k.status==='Nonaktif'&&A.length>0))+kpi('Seragam dan ATK diterima',nf.format(qtyM),'<span>'+rp(nilaiM)+'</span>')+kpi('Permintaan menunggu',nf.format(terbuka),'')+kpi('Masa kerja',k.masuk?kryMasa(k.masuk,k.keluar):'-','')+'</div>';
  var warn=k.status==='Nonaktif'&&A.length?'<p class="msg err" style="margin:8px 0">Karyawan nonaktif masih memegang '+A.length+' inventaris. Kembalikan dulu sebelum proses keluar selesai.</p>':'';
  var ac=A.length?'<div class="tablewrap"><table class="rtbl2"><thead><tr><th>Kode</th><th>Inventaris</th><th>Kategori</th><th>Lokasi</th><th>Kondisi</th><th class="r">Harga perolehan</th><th></th></tr></thead><tbody>'+A.map(function(a){return'<tr><td>'+esc(a.kode)+'</td><td>'+esc(a.nama)+'</td><td>'+esc(a.kat||'')+'</td><td>'+esc(a.lokasi||'')+'</td><td>'+esc(a.kondisi||'Baik')+'</td><td class="r">'+rp(a.harga||0)+'</td><td>'+(ro?'':'<button type="button" class="btn sm" data-act="kry-ret" data-k="'+esc(a.kode)+'">Kembalikan</button>')+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="hint">Tidak ada inventaris yang dipegang.</p>';
  var free=S.data.aset.filter(function(a){return a.status!=='Dilepas'&&kryNk(a.pic)!==kryNk(k.nama)});
  var sf=ro||!free.length?'':'<div class="form-grid" id="kyStForm" style="margin-top:12px">'+sel('kyStAset','Inventaris yang diserahkan','<option value="">Pilih inventaris</option>'+free.map(function(a){return'<option value="'+esc(a.kode)+'">'+esc(a.kode+' - '+a.nama+(a.pic?' (dipegang '+a.pic+')':''))+'</option>'}).join(''),'wide')+
    inp('kyStTgl','Tanggal','type="date" value="'+iso(TODAY)+'"')+sel('kyStKond','Kondisi','<option>Baik</option><option>Rusak Ringan</option><option>Rusak Berat</option>')+inp('kyStKet','Keterangan (mis. laptop kerja, kunci loker)','autocomplete="off"','wide')+
    '<button class="btn primary" type="button" data-act="kry-serah"'+(S.busy?' disabled':'')+'>Serahkan ke '+esc(k.nama)+'</button></div><p class="msg'+(S.msg.kyStForm&&S.msg.kyStForm.err?' err':'')+'" data-for="kyStForm" style="margin-top:8px">'+esc(S.msg.kyStForm?S.msg.kyStForm.t:'')+'</p>';
  var H=Math.max(1,gaJatahHari()),jt={};Mu.forEach(function(x){var it=gaItem(x.kode);if(it&&it.kategori==='Seragam'){var e=jt[x.kode]||(jt[x.kode]={it:it,last:x.tgl});if(x.tgl>e.last)e.last=x.tgl}});
  var jtx=Object.keys(jt).map(function(c){var e=jt[c],nx=addDays(e.last,H);return'<li>'+esc(gaNm(e.it))+': terakhir '+esc(fd(e.last))+', '+(nx<=TODAY?chip('boleh minta lagi','ok'):chip('berikutnya '+fd(nx),'warn'))+'</li>'}).join('');
  var mc=Mu.length?'<div class="tablewrap"><table class="rtbl2"><thead><tr><th>Tanggal</th><th>No</th><th>Barang</th><th class="r">Qty</th><th class="r">Nilai</th></tr></thead><tbody>'+Mu.slice(0,30).map(function(x){var it=gaItem(x.kode);return'<tr><td>'+esc(fd(x.tgl))+'</td><td>'+esc(x.no)+'</td><td>'+esc(it?gaNm(it):x.kode)+'</td><td class="r">'+nf.format(-x.qty)+'</td><td class="r">'+rp(x.nilai||0)+'</td></tr>'}).join('')+'</tbody></table></div>'+(Mu.length>30?'<p class="hint">Menampilkan 30 terbaru dari '+Mu.length+'.</p>':''):'<p class="hint">Belum ada pembagian seragam atau ATK atas nama karyawan ini.</p>';
  var qc=Q.length?'<ul class="plain">'+Q.slice(0,10).map(function(x){var it=gaItem(x.kode);return'<li>'+esc(fd(x.tgl))+' '+esc(x.no)+': '+esc(it?gaNm(it):x.kode)+' x '+nf.format(x.qty)+' '+chip(x.status,x.status==='Selesai'?'ok':x.status==='Ditolak'?'crit':'warn')+'</li>'}).join('')+'</ul>':'<p class="hint">Belum ada permintaan barang.</p>';
  var ST=(S.data.serahterima||[]).filter(function(x){return kryNk(x.karyawan)===kryNk(k.nama)}).sort(function(a,b){return b.tgl-a.tgl});
  var sc=ST.length?'<ul class="plain">'+ST.slice(0,15).map(function(x){return'<li>'+esc(fd(x.tgl))+' '+esc(x.no)+': '+chip(x.jenis,x.jenis==='Serah'?'warn':'ok')+' '+esc(x.kode+' '+(x.aset||''))+(x.ket?' <span class="dim">'+esc(x.ket)+'</span>':'')+'</li>'}).join('')+'</ul>':'<p class="hint">Belum ada riwayat serah terima.</p>';
  return'<div class="s12">'+kp+warn+'</div><section class="card s8"><h2>Inventaris kantor yang dibawa</h2>'+ac+sf+'</section><section class="card s4"><h2>Riwayat serah terima</h2>'+sc+'</section>'+
    '<section class="card s8"><h2>Seragam dan ATK yang diterima</h2>'+mc+'</section><section class="card s4"><h2>Jatah seragam</h2>'+(jtx?'<ul class="plain">'+jtx+'</ul><p class="hint">Interval jatah '+H+' hari (Pengaturan GA > Jatah Seragam).</p>':'<p class="hint">Belum menerima seragam.</p>')+'<h2 style="margin-top:14px">Permintaan barang</h2>'+qc+'</section>';
}
function kryMasa(a,b){var e=b instanceof Date?b:TODAY,m=(e.getFullYear()-a.getFullYear())*12+e.getMonth()-a.getMonth();if(e.getDate()<a.getDate())m--;m=Math.max(0,m);return m>=12?Math.floor(m/12)+' th '+(m%12)+' bln':m+' bln'}
function viewKaryawan(){
  var P=kS(),D=S.data,all=D.karyawan,cur=P.id&&P.id!=='new'?kryOf(P.id):null;
  if(P.id&&P.id!=='new'&&!cur)P.id='';
  var depts=[];all.forEach(function(x){if(x.dept&&depts.indexOf(x.dept)<0)depts.push(x.dept)});depts.sort();
  var L=all.filter(function(x){return(P.st==='all'||(x.status||'Aktif')===P.st)&&(P.dept==='all'||x.dept===P.dept)&&qmatch(x.nik,x.nama,x.jabatan,x.dept,x.cabang,x.hp,x.email)}).sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')});
  var ak=all.filter(function(x){return(x.status||'Aktif')!=='Nonaktif'}),holding=ak.filter(function(x){return kryAsetDipegang(x.nama).length}).length;
  var baru=all.filter(function(x){return x.masuk&&ymOf(x.masuk)===ymOf(TODAY)}).length;
  var kp='<div class="kpis">'+kpi('Karyawan aktif',nf.format(ak.length),'<span>'+nf.format(all.length-ak.length)+' nonaktif</span>')+kpi('Penjual',nf.format(ak.filter(function(x){return x.penjual==='Ya'}).length),'')+kpi('Memegang inventaris',nf.format(holding),'')+kpi('Masuk bulan ini',nf.format(baru),'')+'</div>';
  var cols='<div class="cardhead ctl">'+sel('kyFSt','Status','<option value="Aktif"'+(P.st==='Aktif'?' selected':'')+'>Aktif</option><option value="Nonaktif"'+(P.st==='Nonaktif'?' selected':'')+'>Nonaktif</option><option value="all"'+(P.st==='all'?' selected':'')+'>Semua</option>')+sel('kyFDept','Departemen','<option value="all">Semua departemen</option>'+kryOpts(depts,P.dept))+'<a class="btn" href="#kryimport">Import massal</a>'+(roHere()?'':'<button type="button" class="btn primary" data-act="kry-new">Tambah karyawan</button>')+'</div>';
  var rows=L.map(function(x){var n=kryAsetDipegang(x.nama).length,mg=kryMutasi(x.nama).length;
    return'<tr class="clk'+(P.id===x.nik?' sel':'')+'" tabindex="0" data-act="kry-open" data-id="'+esc(x.nik)+'" title="Klik untuk membuka rincian"><td>'+esc(x.nik)+'</td><td><b>'+esc((x.sapaan?x.sapaan+' ':'')+x.nama)+'</b><br><small class="dim">'+esc(x.jabatan||'')+'</small></td><td>'+esc(x.dept||'')+'<br><small class="dim">'+esc(x.cabang||'')+'</small></td><td>'+esc(x.hp||x.wa||'')+'<br><small class="dim">'+esc(x.email||'')+'</small></td><td>'+esc(x.masuk?fd(x.masuk):'')+'</td><td class="r">'+n+'</td><td class="r">'+mg+'</td><td>'+chip(x.status||'Aktif',(x.status||'Aktif')==='Aktif'?'ok':'warn')+'</td></tr>'}).join('');
  var tbl='<div class="tablewrap"><table class="rtbl2"><thead><tr><th>ID</th><th>Nama</th><th>Departemen dan cabang</th><th>Kontak</th><th>Tgl masuk</th><th class="r">Inventaris</th><th class="r">Seragam/ATK</th><th>Status</th></tr></thead><tbody>'+(rows||'<tr><td colspan="8" class="dim">Belum ada karyawan pada filter ini.</td></tr>')+'</tbody></table></div>';
  var formHtml=(P.id==='new'||cur)?kryForm(cur):'';
  return'<div class="grid">'+kryBanner()+'<div class="s12">'+kp+'</div><section class="card s12">'+cols+tbl+'</section>'+formHtml+(cur?kryDetail(cur):'')+kryDl()+'</div>';
}
function kryFormVals(){
  var g=function(id){return($(id)||{value:''}).value.trim()};
  return{sapaan:g('kySap'),nama:g('kyNama'),ktp:g('kyKtp'),email:g('kyEmail'),hp:g('kyHp'),tbis:g('kyTb'),trmh:g('kyTr'),wa:g('kyWa'),web:g('kyWeb'),wn:g('kyWn'),jabatan:g('kyJab'),masuk:pdate(g('kyMasuk')),cabang:g('kyCab'),dept:g('kyDept'),penjual:$('kyJual')&&$('kyJual').checked?'Ya':'',status:g('kySt')||'Aktif',keluar:pdate(g('kyKeluar')),akun:g('kyAkun'),cat:g('kyCat'),alamat:g('kyAlm'),kota:g('kyKota'),prov:g('kyProv'),pos:g('kyPos'),npwp:g('kyNpwp'),ptkp:g('kyPtkp'),gaji:$('kyGaji')?Math.round(num(g('kyGaji'))):undefined,bank:g('kyBank'),norek:g('kyNorek'),atas:g('kyAtas'),atasan:$('kyAts')?g('kyAts'):undefined,tim:$('kyTim')?g('kyTim'):undefined};
}
function onKry(){
  if(roBlock())return;
  if(kryMissing())return fail('kryForm','Sheet Karyawan belum ada. Tekan "Buat sheet karyawan" di atas.');
  var P=kS(),f=kryFormVals(),ed=P.id&&P.id!=='new'?kryOf(P.id):null;
  if(!f.nama)return fail('kryForm','Isi nama lengkap.');
  if(f.status==='Nonaktif'&&!f.keluar)f.keluar=TODAY;
  if(f.status==='Aktif')f.keluar=null;
  var dup=S.data.karyawan.find(function(x){return kryNk(x.nama)===kryNk(f.nama)&&x!==ed});
  if(dup)return fail('kryForm','Sudah ada karyawan bernama '+dup.nama+' ('+dup.nik+'). Gunakan nama yang berbeda agar data GA dan inventaris tidak tertukar.');
  if(ed){
    if(f.status==='Nonaktif'&&kryAsetDipegang(ed.nama).length)return fail('kryForm','Masih memegang '+kryAsetDipegang(ed.nama).length+' inventaris. Kembalikan dulu sebelum menonaktifkan.');
    var ups=[],keys=Object.keys(f);
    keys.forEach(function(k){
      if(f[k]===undefined)return;var a=ed[k],b=f[k];
      var same=(a instanceof Date||b instanceof Date)?(a&&b&&iso(a)===iso(b))||(!a&&!b):String(a==null?'':a)===String(b==null?'':b);
      if(!same)ups.push({sheet:'Karyawan',obj:ed,field:k,value:b});
    });
    if(!ups.length)return fail('kryForm','Tidak ada perubahan.');
    if(f.nama!==ed.nama){
      var ok=kryNk(ed.nama);
      S.data.aset.forEach(function(a){if(kryNk(a.pic)===ok)ups.push({sheet:'Aset',obj:a,field:'pic',value:f.nama})});
      S.data.gamutasi.forEach(function(x){if(kryNk(x.penerima)===ok)ups.push({sheet:'GaMutasi',obj:x,field:'penerima',value:f.nama})});
      S.data.gaminta.forEach(function(x){if(kryNk(x.pemohon)===ok)ups.push({sheet:'GaMinta',obj:x,field:'pemohon',value:f.nama})});
      (S.data.serahterima||[]).forEach(function(x){if(kryNk(x.karyawan)===ok)ups.push({sheet:'SerahTerima',obj:x,field:'karyawan',value:f.nama})});
    }
    return commit('kryForm',{updates:ups,ok:'Data '+f.nama+' diperbarui.'});
  }
  var nik=($('kyNik').value||'').trim()||kryNextNik();
  if(S.data.karyawan.some(function(x){return x.nik===nik}))return fail('kryForm','ID karyawan '+nik+' sudah dipakai.');
  var o=Object.assign({nik:nik},f);if(o.gaji===undefined)o.gaji=0;
  P.id=nik;
  commit('kryForm',{appends:[['Karyawan',[o]]],ok:'Karyawan '+f.nama+' ('+nik+') ditambahkan.'});
}
function onKrySerah(){
  if(roBlock())return;var k=kryOf(kS().id);if(!k)return;
  var a=S.data.aset.find(function(x){return x.kode===v('kyStAset')}),tgl=pdate(v('kyStTgl'));
  if(!a||!tgl)return fail('kyStForm','Pilih inventaris dan tanggal.');
  var kond=v('kyStKond'),no=nextNo(S.data.serahterima||[],'no','STI-'+TODAY.getFullYear()+'-',4);
  var ups=[{sheet:'Aset',obj:a,field:'pic',value:k.nama}];if(kond!==(a.kondisi||'Baik'))ups.push({sheet:'Aset',obj:a,field:'kondisi',value:kond});
  commit('kyStForm',{appends:[['SerahTerima',[{tgl:tgl,no:no,jenis:'Serah',kode:a.kode,aset:a.nama,nik:k.nik,karyawan:k.nama,kondisi:kond,ket:v('kyStKet').trim()}]]],updates:ups,ok:a.nama+' diserahkan kepada '+k.nama+' ('+no+').'});
}
function kryKembali(kode){
  if(S.busy||roBlock())return;var k=kryOf(kS().id),a=S.data.aset.find(function(x){return x.kode===kode});if(!k||!a)return;
  var no=nextNo(S.data.serahterima||[],'no','STI-'+TODAY.getFullYear()+'-',4);
  commit('kyStForm',{appends:[['SerahTerima',[{tgl:TODAY,no:no,jenis:'Kembali',kode:a.kode,aset:a.nama,nik:k.nik,karyawan:k.nama,kondisi:a.kondisi||'Baik',ket:''}]]],updates:[{sheet:'Aset',obj:a,field:'pic',value:''}],ok:a.nama+' dikembalikan oleh '+k.nama+' ('+no+').'});
}
/* Menghubungkan form GA ke data karyawan: daftar nama dan isi otomatis divisi. */
function kryHook(){
  var v0=$('view');if(!v0||!S.data||!S.data.karyawan||!S.data.karyawan.length||S.tab==='karyawan')return;
  var any=false;['gkPen','gqPem'].forEach(function(id){var el=$(id);if(el){el.setAttribute('list','dlKry');any=true}});
  if(any&&!$('dlKry'))v0.insertAdjacentHTML('beforeend',kryDl());
}
function kryAutoDiv(t){
  var map={gkPen:'gkDiv',gqPem:'gqDiv'},dv=map[t.id];if(!dv||!$(dv))return;
  var k=kryByName(t.value);if(k&&k.dept&&!$(dv).value.trim())$(dv).value=k.dept;
}
/* ----- laporan ----- */
function kryHold(D){var o={};D.aset.forEach(function(a){if(a.pic&&a.status!=='Dilepas'){var k=kryNk(a.pic);(o[k]||(o[k]=[])).push(a)}});return o}
function rKaryawan(D,o){
  var rep=R('karyawan','Daftar Karyawan',asOfLabel(o));var L=(D.karyawan||[]).slice().sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')});
  var ak=L.filter(function(x){return(x.status||'Aktif')!=='Nonaktif'});
  rep.sections.push(SEC('Ringkasan',['Keterangan','Jumlah'],['l','r'],[4,1],[{c:['Karyawan aktif',String(ak.length)]},{c:['Karyawan nonaktif',String(L.length-ak.length)]},{c:['Penjual aktif',String(ak.filter(function(x){return x.penjual==='Ya'}).length)]}]));
  var dv={};ak.forEach(function(x){var k=x.dept||'(tanpa departemen)';dv[k]=(dv[k]||0)+1});
  rep.sections.push(SEC('Karyawan aktif per departemen',['Departemen','Jumlah'],['l','r'],[4,1],Object.keys(dv).sort().map(function(k){return{c:[k,String(dv[k])]}})));
  rep.sections.push(SEC('Daftar karyawan',['ID','Nama','Jabatan','Departemen','Cabang','Tgl masuk','Status'],['l','l','l','l','l','l','l'],[.9,2.2,1.8,1.6,1.2,1.2,1],L.map(function(x){return{c:[x.nik,x.nama,x.jabatan||'-',x.dept||'-',x.cabang||'-',x.masuk?fd(x.masuk):'-',x.status||'Aktif']}})));
  rep.notes.push('Data pribadi seperti KTP, NPWP, dan rekening gaji sengaja tidak dimuat dalam laporan ini.');return rep;
}
function rKryInv(D,o){
  var rep=R('kryinv','Inventaris, Seragam, dan ATK per Karyawan',asOfLabel(o));var H=kryHold(D),L=(D.karyawan||[]).slice().sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')});
  var mut={};D.gamutasi.forEach(function(x){if(x.jenis==='Keluar'&&x.penerima){var k=kryNk(x.penerima),e=mut[k]||(mut[k]={q:0,n:0});e.q+=-x.qty;e.n+=x.nilai||0}});
  rep.sections.push(SEC('Ringkasan per karyawan',['Karyawan','Departemen','Status','Inventaris dipegang','Nilai inventaris','Seragam/ATK (qty)','Nilai seragam/ATK'],['l','l','l','r','r','r','r'],[2.2,1.5,1,1.2,1.5,1.2,1.5],
    L.map(function(x){var k=kryNk(x.nama),h=H[k]||[],m=mut[k]||{q:0,n:0};return{c:[x.nama,x.dept||'-',x.status||'Aktif',String(h.length),rp(sum(h,function(a){return a.harga||0})),String(m.q),rp(m.n)]}})));
  var det=[];L.forEach(function(x){(H[kryNk(x.nama)]||[]).forEach(function(a){det.push({c:[x.nama,a.kode,a.nama,a.kondisi||'Baik',a.lokasi||'-',rp(a.harga||0)]})})});
  rep.sections.push(SEC('Rincian inventaris yang dipegang',['Karyawan','Kode','Inventaris','Kondisi','Lokasi','Harga perolehan'],['l','l','l','l','l','r'],[2,1,2.4,1.1,1.4,1.4],det));
  var out=L.filter(function(x){return x.status==='Nonaktif'&&(H[kryNk(x.nama)]||[]).length});
  rep.sections.push(SEC('Karyawan nonaktif yang masih memegang inventaris',['Karyawan','Tgl keluar','Jumlah inventaris'],['l','l','r'],[3,1.5,1.5],out.map(function(x){return{c:[x.nama,x.keluar?fd(x.keluar):'-',String(H[kryNk(x.nama)].length)]}})));
  var known={};L.forEach(function(x){known[kryNk(x.nama)]=1});var orphan=Object.keys(H).filter(function(k){return!known[k]});
  if(orphan.length)rep.notes.push('Ada '+orphan.length+' nama PIC aset yang belum terdaftar sebagai karyawan: '+orphan.slice(0,8).map(function(k){return H[k][0].pic}).join(', ')+'.');
  rep.notes.push('Inventaris diambil dari kolom PIC pada sheet Aset. Seragam dan ATK dari pengeluaran GA atas nama penerima.');return rep;
}
/* ----- data demo ----- */
function genKary(d,today){
  var P=[['Sari Wulandari','Ibu','Finance','Staf Finance','JAKARTA',''],['Joko Prasetyo','Bpk.','Accounting','Staf Accounting','JAKARTA',''],['Maya Putri','Ibu','Marketing','Marketing Executive','JAKARTA','Ya'],['Rudi Hartono','Bpk.','Warehouse','Kepala Gudang','JAKARTA',''],['Dewi Lestari','Ibu','Customer Service','Staf CS','JAKARTA',''],['Budi Santoso','Bpk.','Penjualan','Sales Executive','JAKARTA','Ya'],['Anita Rahma','Ibu','Penjualan','Sales Executive','SURABAYA','Ya'],['Hendra Wijaya','Bpk.','Purchasing','Staf Purchasing','JAKARTA','']];
  d.karyawan=P.map(function(p,i){return{nik:'KRY-'+pad(i+1,4),sapaan:p[1],nama:p[0],ktp:'3173'+pad(100000000000+i*7919,12),email:p[0].split(' ')[0].toLowerCase()+'@contoh.id',hp:'0812'+pad(30000000+i*1117,8),tbis:'',trmh:'',wa:'0812'+pad(30000000+i*1117,8),web:'',wn:'Indonesia',jabatan:p[3],masuk:addDays(today,-(200+i*120)),cabang:p[4],dept:p[2],penjual:p[5],status:i===7?'Nonaktif':'Aktif',keluar:i===7?addDays(today,-20):null,akun:'',cat:'',alamat:'Jl. Contoh No. '+(10+i),kota:'Jakarta',prov:'DKI Jakarta',pos:'1234'+i,npwp:'',ptkp:i%2?'K/1':'TK/0',gaji:5000000+i*350000,bank:i%2?'BCA':'BRI',norek:'88'+pad(1000000+i*131,8),atas:p[0]}});
  d.serahterima=[];var n=0;
  (d.aset||[]).slice(0,5).forEach(function(a,i){var k=d.karyawan[i%d.karyawan.length];a.pic=k.nama;d.serahterima.push({tgl:addDays(today,-(30+i*9)),no:'STI-'+today.getFullYear()+'-'+pad(++n,4),jenis:'Serah',kode:a.kode,aset:a.nama,nik:k.nik,karyawan:k.nama,kondisi:'Baik',ket:'Perangkat kerja'})});
}
