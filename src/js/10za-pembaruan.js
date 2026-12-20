/* ===== Deteksi versi baru: bila hosting sudah berisi versi lebih baru, tampil ajakan memuat ulang ===== */
var UPD={ver:window.DASBOR_VER||'',shown:false,t:0};
function updCek(force){
  if(!UPD.ver||UPD.shown||!/^https?:$/.test(location.protocol))return Promise.resolve(false);
  if(!force&&Date.now()-UPD.t<60000)return Promise.resolve(false);
  UPD.t=Date.now();
  return fetch('versi.txt?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.text():''}).then(function(t){
    t=String(t||'').trim();
    if(/^[0-9a-f]{8}$/.test(t)&&t!==UPD.ver){updTampil(t);return true}
    return false;
  }).catch(function(){return false});
}
function updTampil(baru){
  UPD.shown=true;
  var d=document.createElement('div');d.id='updBar';d.setAttribute('role','status');
  d.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;background:#14213d;color:#fff;padding:10px 14px;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.3);display:flex;gap:12px;align-items:center;font-size:14px;max-width:94vw';
  d.innerHTML='<span>Versi baru dasbor tersedia.</span><button type="button" class="btn primary sm" id="updGo">Muat ulang sekarang</button><button type="button" class="btn sm" id="updNanti" aria-label="Tutup">Nanti</button>';
  document.body.appendChild(d);
  document.getElementById('updGo').onclick=function(){
    var go=function(){location.reload()};
    if(window.caches&&caches.keys)caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}).then(go,go);else go();
  };
  document.getElementById('updNanti').onclick=function(){d.remove();UPD.shown=false;UPD.t=Date.now()+30*60000};
}
if(UPD.ver){
  setTimeout(function(){updCek(true)},20000);
  setInterval(function(){updCek(false)},300000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)updCek(false)});
}
window.__upd={show:updTampil,cek:updCek,setVer:function(v){UPD.ver=v;UPD.shown=false;UPD.t=0}};
