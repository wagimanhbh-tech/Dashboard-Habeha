/* ---------- Pengaturan Kurir / Ekspedisi: daftar yang dipakai di form penjualan, paket, dan filter ---------- */
var KURIR_KATALOG=[['JNE','JNE'],['J&T Express','JT'],['SiCepat','SCP'],['AnterAja','ANT'],['Pos Indonesia','POS'],['ID Express','IDE'],['Ninja Xpress','NJV'],['Lion Parcel','LNP'],['SAP Express','SAP'],['Wahana','WHN'],['TIKI','TKI'],['Paxel','PXL'],['J&T Cargo','JTC'],['Indah Logistik Cargo','ILC'],['Dakota Cargo','DKT'],['Sentral Cargo','SCG'],['GoSend','GOS'],['Grab Express','GRB'],['Lalamove','LLM']];
var KURIR_AWAL=['JNE','J&T Express','SiCepat','AnterAja','Pos Indonesia','ID Express','Ninja Xpress','Lion Parcel','SAP Express'];
function krKode(n){var k=KURIR_KODE[n];if(k)return k;var s=String(n||'').replace(/[^A-Za-z0-9]/g,'').toUpperCase().slice(0,3);return s||'KRM'}
/* KURIR = semua kurir yang dikenal (aktif dan nonaktif), dipakai untuk menentukan apakah pesanan butuh resi.
   KURIR_AKTIF = hanya yang aktif, dipakai untuk pilihan baru di form dan filter. */
var KURIR_AKTIF=KURIR.slice(),KURIR_OFF={};
function krList(){return KURIR.map(function(n){return{n:n,k:krKode(n),a:!KURIR_OFF[n]}})}
function krDefault(){return KURIR_AWAL.map(function(n){var c=KURIR_KATALOG.find(function(x){return x[0]===n});return{n:n,k:c?c[1]:krKode(n),a:true}})}
function krApply(){
  var L=null;
  try{var o=JSON.parse(getSet('kurir','')||'null');if(Array.isArray(o)){L=o.filter(function(x){return x&&String(x.n||'').trim()}).map(function(x){return{n:String(x.n).trim().slice(0,40),k:String(x.k||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5),a:!(x.a===0||x.a===false)}})}}catch(e){}
  if(!L||!L.length)L=krDefault();
  var seen={},out=[];L.forEach(function(x){var u=x.n.toLowerCase();if(!seen[u]){seen[u]=1;out.push(x)}});
  KURIR=out.map(function(x){return x.n});KURIR_AKTIF=out.filter(function(x){return x.a}).map(function(x){return x.n});
  KURIR_OFF={};out.forEach(function(x){if(!x.a)KURIR_OFF[x.n]=1});
  KURIR_KODE={};out.forEach(function(x){KURIR_KODE[x.n]=x.k||krKode(x.n)});
}
function krSave(L,fid,ok){return saveSettings(fid||'krQuiet',{kurir:JSON.stringify(L.map(function(x){return{n:x.n,k:x.k,a:x.a===false?0:1}}))},ok||'Daftar kurir disimpan.')}
function krUse(n){
  var p=S.data.paket.filter(function(x){return x.kurir===n}).length,ps=S.data.pesanan.filter(function(x){return x.ekspedisi===n}),open=ps.filter(function(x){return x.status!=='Dikirim'&&!/batal/i.test(String(x.status||''))}).length;
  var pj=S.data.penjualan.filter(function(x){return x.ekspedisi===n}).length;
  return{paket:p,pesanan:ps.length,open:open,pj:pj};
}
function viewSetKurir(){
  var L=krList(),act={},nOn=L.filter(function(x){return x.a}).length;L.forEach(function(x){act[x.n.toLowerCase()]=1});
  var rows=L.map(function(x,i){
    var u=krUse(x.n),used=u.paket+u.pesanan+u.pj>0;
    return'<tr'+(x.a?'':' class="kr-off"')+'><td class="n">'+(i+1)+'</td>'+
      '<td><input class="krn" data-kn="'+esc(x.n)+'" value="'+esc(x.n)+'" maxlength="40" aria-label="Nama kurir '+esc(x.n)+'" autocomplete="off" style="min-width:150px;font-weight:600"></td>'+
      '<td><input class="krk" data-kn="'+esc(x.n)+'" value="'+esc(x.k)+'" maxlength="5" aria-label="Kode resi '+esc(x.n)+'" autocomplete="off" style="width:84px;text-transform:uppercase"></td>'+
      '<td>'+(x.a?chip('Aktif','ok'):chip('Nonaktif','crit'))+'</td>'+
      '<td class="n">'+nf.format(u.paket)+'</td><td class="n">'+nf.format(u.pesanan)+'</td>'+
      '<td class="nw"><button type="button" class="btn sm" data-act="kr-up" data-i="'+i+'"'+(i===0?' disabled':'')+' aria-label="Naikkan">\u2191</button> <button type="button" class="btn sm" data-act="kr-dn" data-i="'+i+'"'+(i===L.length-1?' disabled':'')+' aria-label="Turunkan">\u2193</button> '+
      '<button type="button" class="btn sm" data-act="kr-tog" data-i="'+i+'">'+(x.a?'Nonaktifkan':'Aktifkan')+'</button> '+
      '<button type="button" class="btn sm" data-act="kr-del" data-i="'+i+'"'+(used?' disabled title="Sudah dipakai data. Nonaktifkan saja."':'')+'>Hapus</button></td></tr>';
  }).join('');
  var m=S.msg.krCodes;
  var list='<section class="card s12"><div class="cardhead ctl"><h2>Kurir ('+nOn+' aktif dari '+L.length+')</h2><div class="actions"><button type="button" class="btn sm primary" data-act="kr-codes">Simpan perubahan nama dan kode</button><button type="button" class="btn sm" data-act="kr-reset">Kembalikan ke bawaan</button></div></div>'+
    '<p class="hint" style="margin-top:6px">Ubah nama atau kode resi langsung di tabel, lalu tekan <b>Simpan perubahan</b>. Bila nama diganti, paket, pesanan, dan penjualan lama dari kurir itu ikut diperbarui. <b>Nonaktifkan</b> menyembunyikan kurir dari pilihan baru (form penjualan, buat paket, dan filter) tanpa menghapus datanya; bisa diaktifkan lagi kapan saja. Kurir yang sudah dipakai data tidak bisa dihapus. Urutan di sini menjadi urutan pilihan. "Ambil sendiri / kurir toko" selalu tersedia.</p>'+
    '<div class="tbl" style="margin-top:10px"><table><thead><tr><th class="ns">No</th><th class="ns">Kurir / Ekspedisi</th><th class="ns">Kode resi</th><th class="ns">Status</th><th class="ns n">Paket</th><th class="ns n">Pesanan</th><th class="ns"></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<p class="msg'+(m&&m.err?' err':'')+'" data-for="krCodes" style="margin-top:8px">'+esc(m?m.t:'')+'</p></section>';
  var chips=KURIR_KATALOG.filter(function(c){return!act[c[0].toLowerCase()]}).map(function(c){return'<button type="button" class="btn sm" data-act="kr-add" data-n="'+esc(c[0])+'">+ '+esc(c[0])+'</button>'}).join(' ');
  var cat='<section class="card s6"><h2>Tambah dari kurir umum</h2><p class="hint">Ekspedisi yang lazim di Indonesia. Klik untuk menambahkan ke daftar.</p><div class="kt-row" style="margin-top:10px;gap:8px">'+(chips||'<span class="dim">Semua kurir umum sudah ada di daftar.</span>')+'</div></section>';
  var form=formCard('krForm','Tambah kurir lain',inp('krNama','Nama kurir / ekspedisi','required maxlength="40" autocomplete="off" placeholder="mis. Kurir Internal"','wide')+inp('krKodeI','Kode resi (opsional)','maxlength="5" autocomplete="off" style="text-transform:uppercase" placeholder="otomatis dari nama"'),'Tambah','Nama harus unik. Nama dan kode bisa diubah kapan saja lewat tabel kurir.','s6');
  return'<div class="grid">'+list+cat+form+'</div>';
}
function krNameOk(n,L,self){
  if(!n)return'Nama kurir tidak boleh kosong.';
  if(/^ambil sendiri/i.test(n))return'"Ambil sendiri / kurir toko" sudah selalu tersedia.';
  if(L.some(function(x){return x.n!==self&&x.n.toLowerCase()===n.toLowerCase()}))return'Nama "'+n+'" sudah dipakai kurir lain.';
  return'';
}
function onKrForm(){
  var n=v('krNama').trim().replace(/\s+/g,' '),k=v('krKodeI').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
  var L=krList(),er=krNameOk(n,L,null);if(er)return setMsg('krForm',er,true);
  if(k&&L.some(function(x){return x.k===k}))return setMsg('krForm','Kode "'+k+'" sudah dipakai kurir lain.',true);
  L.push({n:n,k:k||krKode(n),a:true});setMsg('krForm','Menyimpan…',false);krSave(L,'krForm','Kurir ditambahkan.');
}
/* menyimpan perubahan nama dan kode; nama baru ikut ditulis ke data lama */
async function krSaveEdits(){
  var L=krList(),ren=[],bad='',kodes={};
  L.forEach(function(x){
    var en=document.querySelector('.krn[data-kn="'+x.n.replace(/"/g,'\\"')+'"]'),ek=document.querySelector('.krk[data-kn="'+x.n.replace(/"/g,'\\"')+'"]');
    var nn=en?en.value.trim().replace(/\s+/g,' '):x.n,kk=ek?ek.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5):x.k;
    if(!bad){bad=krNameOk(nn,L.filter(function(y){return y!==x}).map(function(y){return{n:y.n2||y.n}}),null)}
    if(!bad&&kk.length<2)bad='Kode resi minimal 2 karakter ('+nn+').';
    if(!bad&&kodes[kk])bad='Kode "'+kk+'" dipakai dua kurir.';
    kodes[kk]=1;
    if(nn!==x.n)ren.push({o:x.n,n:nn});
    x.n2=nn;x.k=kk;
  });
  if(!bad){var seen={};L.forEach(function(x){var u=x.n2.toLowerCase();if(seen[u])bad='Nama "'+x.n2+'" muncul dua kali.';seen[u]=1})}
  if(bad)return setMsg('krCodes',bad,true);
  var ups=[],cnt=0;
  ren.forEach(function(r){
    S.data.paket.forEach(function(p){if(p.kurir===r.o){ups.push({sheet:'Paket',obj:p,field:'kurir',value:r.n});cnt++}});
    S.data.pesanan.forEach(function(p){if(p.ekspedisi===r.o){ups.push({sheet:'Pesanan',obj:p,field:'ekspedisi',value:r.n});cnt++}});
    if(S.demo||(S.idx.Penjualan&&S.idx.Penjualan.ekspedisi!==undefined))S.data.penjualan.forEach(function(p){if(p.ekspedisi===r.o){ups.push({sheet:'Penjualan',obj:p,field:'ekspedisi',value:r.n});cnt++}});
  });
  if(cnt>0&&!confirm('Mengganti nama kurir akan memperbarui '+cnt+' baris data lama (paket, pesanan, penjualan). Lanjutkan?'))return;
  setMsg('krCodes','Menyimpan…',false);
  if(ups.length){await commit('krCodes',{updates:ups,ok:'Nama kurir diperbarui pada '+cnt+' baris data.'});if(S.msg.krCodes&&S.msg.krCodes.err)return}
  L.forEach(function(x){x.n=x.n2;delete x.n2});
  krSave(L,'krCodes','Perubahan kurir disimpan.');
}
function krAct(a,t){
  var L=krList(),i=+t.dataset.i;
  if(a==='kr-add'){var c=KURIR_KATALOG.find(function(x){return x[0]===t.dataset.n});if(c&&!L.some(function(x){return x.n===c[0]})){L.push({n:c[0],k:c[1],a:true});krSave(L)}return}
  if(a==='kr-up'&&i>0){var x=L[i];L[i]=L[i-1];L[i-1]=x;krSave(L);return}
  if(a==='kr-dn'&&i<L.length-1){var y=L[i];L[i]=L[i+1];L[i+1]=y;krSave(L);return}
  if(a==='kr-tog'){
    var d0=L[i];if(!d0)return;
    if(d0.a){
      if(L.filter(function(z){return z.a}).length<=1){setMsg('krCodes','Minimal satu kurir harus tetap aktif.',true);return}
      var u0=krUse(d0.n);
      if(u0.open>0&&!confirm(d0.n+' masih dipakai '+u0.open+' pesanan yang belum dikirim. Pesanan itu tetap bisa diproses, tetapi kurir ini tidak muncul lagi sebagai pilihan baru. Nonaktifkan?'))return;
    }
    d0.a=!d0.a;krSave(L,null,d0.n+(d0.a?' diaktifkan.':' dinonaktifkan.'));return;
  }
  if(a==='kr-del'){
    var d=L[i];if(!d)return;if(L.length<=1){setMsg('krCodes','Minimal satu kurir harus tersisa.',true);return}
    var u=krUse(d.n);if(u.paket+u.pesanan+u.pj>0){setMsg('krCodes',d.n+' sudah dipakai data ('+u.paket+' paket, '+u.pesanan+' pesanan). Nonaktifkan saja.',true);return}
    if(!confirm('Hapus '+d.n+' dari daftar kurir?'))return;
    L.splice(i,1);krSave(L,null,d.n+' dihapus dari daftar.');return;
  }
  if(a==='kr-reset'){if(confirm('Kembalikan daftar kurir ke bawaan? Semua kurir tambahan hilang dari daftar dan yang nonaktif jadi aktif.'))krSave(krDefault(),null,'Daftar kurir dikembalikan ke bawaan.');return}
  if(a==='kr-codes'){krSaveEdits()}
}
