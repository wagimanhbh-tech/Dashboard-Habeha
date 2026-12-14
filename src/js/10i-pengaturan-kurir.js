/* ---------- Pengaturan Kurir / Ekspedisi: daftar yang dipakai di form penjualan, paket, dan filter ---------- */
var KURIR_KATALOG=[['JNE','JNE'],['J&T Express','JT'],['SiCepat','SCP'],['AnterAja','ANT'],['Pos Indonesia','POS'],['ID Express','IDE'],['Ninja Xpress','NJV'],['Lion Parcel','LNP'],['SAP Express','SAP'],['Wahana','WHN'],['TIKI','TKI'],['Paxel','PXL'],['J&T Cargo','JTC'],['Indah Logistik Cargo','ILC'],['Dakota Cargo','DKT'],['Sentral Cargo','SCG'],['GoSend','GOS'],['Grab Express','GRB'],['Lalamove','LLM']];
var KURIR_AWAL=['JNE','J&T Express','SiCepat','AnterAja','Pos Indonesia','ID Express','Ninja Xpress','Lion Parcel','SAP Express'];
function krKode(n){var k=KURIR_KODE[n];if(k)return k;var s=String(n||'').replace(/[^A-Za-z0-9]/g,'').toUpperCase().slice(0,3);return s||'KRM'}
function krList(){return KURIR.map(function(n){return{n:n,k:krKode(n)}})}
function krDefault(){return KURIR_AWAL.map(function(n){var c=KURIR_KATALOG.find(function(x){return x[0]===n});return{n:n,k:c?c[1]:krKode(n)}})}
function krApply(){
  var L=null;
  try{var o=JSON.parse(getSet('kurir','')||'null');if(Array.isArray(o)){L=o.filter(function(x){return x&&String(x.n||'').trim()}).map(function(x){return{n:String(x.n).trim().slice(0,40),k:String(x.k||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5)}})}}catch(e){}
  if(!L||!L.length)L=krDefault();
  var seen={},out=[];L.forEach(function(x){var u=x.n.toLowerCase();if(!seen[u]){seen[u]=1;out.push(x)}});
  KURIR=out.map(function(x){return x.n});KURIR_KODE={};out.forEach(function(x){KURIR_KODE[x.n]=x.k||krKode(x.n)});
}
function krSave(L,fid,ok){return saveSettings(fid||'krQuiet',{kurir:JSON.stringify(L)},ok||'Daftar kurir disimpan.')}
function krUse(n){
  var p=S.data.paket.filter(function(x){return x.kurir===n}).length,ps=S.data.pesanan.filter(function(x){return x.ekspedisi===n}),open=ps.filter(function(x){return x.status!=='Dikirim'&&!/batal/i.test(String(x.status||''))}).length;
  return{paket:p,pesanan:ps.length,open:open};
}
function viewSetKurir(){
  var L=krList(),act={};L.forEach(function(x){act[x.n.toLowerCase()]=1});
  var rows=L.map(function(x,i){
    var u=krUse(x.n);
    return'<tr><td class="n">'+(i+1)+'</td><td><b>'+esc(x.n)+'</b></td><td><input class="krk" data-kn="'+esc(x.n)+'" value="'+esc(x.k)+'" maxlength="5" aria-label="Kode resi '+esc(x.n)+'" autocomplete="off" style="width:84px;text-transform:uppercase"></td>'+
      '<td class="n">'+nf.format(u.paket)+'</td><td class="n">'+nf.format(u.pesanan)+'</td>'+
      '<td class="nw"><button type="button" class="btn sm" data-act="kr-up" data-i="'+i+'"'+(i===0?' disabled':'')+' aria-label="Naikkan">\u2191</button> <button type="button" class="btn sm" data-act="kr-dn" data-i="'+i+'"'+(i===L.length-1?' disabled':'')+' aria-label="Turunkan">\u2193</button> <button type="button" class="btn sm" data-act="kr-del" data-i="'+i+'">Hapus</button></td></tr>';
  }).join('');
  var m=S.msg.krCodes;
  var list='<section class="card s12"><div class="cardhead ctl"><h2>Kurir yang dipakai ('+L.length+')</h2><div class="actions"><button type="button" class="btn sm primary" data-act="kr-codes">Simpan kode resi</button><button type="button" class="btn sm" data-act="kr-reset">Kembalikan ke bawaan</button></div></div>'+
    '<p class="hint" style="margin-top:6px">Urutan di sini menjadi urutan pilihan di form penjualan, pembuatan paket, dan filter kurir. Kode resi (2 sampai 5 huruf atau angka) dipakai sebagai awalan nomor resi otomatis. Kurir yang sudah punya paket tetap tercatat meski dihapus dari daftar, tetapi tidak muncul lagi sebagai pilihan baru. "Ambil sendiri / kurir toko" selalu tersedia.</p>'+
    '<div class="tbl" style="margin-top:10px"><table><thead><tr><th class="ns">No</th><th class="ns">Kurir / Ekspedisi</th><th class="ns">Kode resi</th><th class="ns n">Paket</th><th class="ns n">Pesanan</th><th class="ns"></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<p class="msg'+(m&&m.err?' err':'')+'" data-for="krCodes" style="margin-top:8px">'+esc(m?m.t:'')+'</p></section>';
  var chips=KURIR_KATALOG.filter(function(c){return!act[c[0].toLowerCase()]}).map(function(c){return'<button type="button" class="btn sm" data-act="kr-add" data-n="'+esc(c[0])+'">+ '+esc(c[0])+'</button>'}).join(' ');
  var cat='<section class="card s6"><h2>Tambah dari kurir umum</h2><p class="hint">Ekspedisi yang lazim di Indonesia. Klik untuk menambahkan ke daftar.</p><div class="kt-row" style="margin-top:10px;gap:8px">'+(chips||'<span class="dim">Semua kurir umum sudah ada di daftar.</span>')+'</div></section>';
  var form=formCard('krForm','Tambah kurir lain',inp('krNama','Nama kurir / ekspedisi','required maxlength="40" autocomplete="off" placeholder="mis. Kurir Internal"','wide')+inp('krKodeI','Kode resi (opsional)','maxlength="5" autocomplete="off" style="text-transform:uppercase" placeholder="otomatis dari nama"'),'Tambah','Nama harus unik. Nama kurir tidak bisa diubah setelah dipakai; untuk mengganti nama, tambahkan yang baru lalu hapus yang lama.','s6');
  return'<div class="grid">'+list+cat+form+'</div>';
}
function onKrForm(){
  var n=v('krNama').trim().replace(/\s+/g,' '),k=v('krKodeI').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
  if(!n)return setMsg('krForm','Nama kurir wajib diisi.',true);
  if(/^ambil sendiri/i.test(n))return setMsg('krForm','"Ambil sendiri / kurir toko" sudah selalu tersedia.',true);
  var L=krList();if(L.some(function(x){return x.n.toLowerCase()===n.toLowerCase()}))return setMsg('krForm','Kurir itu sudah ada di daftar.',true);
  if(k&&L.some(function(x){return x.k===k}))return setMsg('krForm','Kode "'+k+'" sudah dipakai kurir lain.',true);
  L.push({n:n,k:k||krKode(n)});setMsg('krForm','Menyimpan…',false);krSave(L,'krForm','Kurir ditambahkan.');
}
function krAct(a,t){
  var L=krList(),i=+t.dataset.i;
  if(a==='kr-add'){var c=KURIR_KATALOG.find(function(x){return x[0]===t.dataset.n});if(c&&!L.some(function(x){return x.n===c[0]})){L.push({n:c[0],k:c[1]});krSave(L)}return}
  if(a==='kr-up'&&i>0){var x=L[i];L[i]=L[i-1];L[i-1]=x;krSave(L);return}
  if(a==='kr-dn'&&i<L.length-1){var y=L[i];L[i]=L[i+1];L[i+1]=y;krSave(L);return}
  if(a==='kr-del'){
    var d=L[i];if(!d)return;if(L.length<=1){setMsg('krCodes','Minimal satu kurir harus tersisa.',true);return}
    var u=krUse(d.n);if(u.open>0){setMsg('krCodes',d.n+' masih dipakai '+u.open+' pesanan yang belum dikirim. Selesaikan atau ubah ekspedisinya dulu.',true);return}
    if(!confirm('Hapus '+d.n+' dari daftar kurir? Data paket lama tetap tersimpan.'))return;
    L.splice(i,1);krSave(L,null,d.n+' dihapus dari daftar.');return;
  }
  if(a==='kr-reset'){if(confirm('Kembalikan daftar kurir ke bawaan?'))krSave(krDefault(),null,'Daftar kurir dikembalikan ke bawaan.');return}
  if(a==='kr-codes'){
    var ks={},bad='';
    [].slice.call(document.querySelectorAll('.krk')).forEach(function(e){var c=e.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<2)bad='Kode resi minimal 2 karakter ('+e.dataset.kn+').';else if(ks[c])bad='Kode "'+c+'" dipakai dua kurir.';ks[c]=1});
    if(bad)return setMsg('krCodes',bad,true);
    L=L.map(function(x){var e=document.querySelector('.krk[data-kn="'+x.n.replace(/"/g,'\\"')+'"]');return{n:x.n,k:e?e.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5):x.k}});
    setMsg('krCodes','Menyimpan…',false);krSave(L,'krCodes','Kode resi disimpan.');
  }
}
