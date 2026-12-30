/* ===== Rincian faktur terisi otomatis dari data master pengiriman (KiriminAja, BAC, JNE CSS) ===== */
function pgPos(s){var m=String(s||'').match(/(\d{5})(?!.*\d{5})/);return m?m[1]:''}
function pgTitle(s){return String(s||'').trim().toLowerCase().replace(/\b[a-z]/g,function(c){return c.toUpperCase()})}
/* Nama sales dibaca dari master pengguna atau karyawan; bila tidak ada, huruf besar kecil dirapikan. */
function salesMaster(raw){
  var n=String(raw||'').replace(/^cs\s+/i,'').trim();if(!n||/^adm\b|^admin\b|^-$/i.test(n))return{nama:'',divisi:''};
  var key=n.toLowerCase(),first=key.split(/\s+/)[0],D=S.data||{},hit=null;
  var cand=[];(D.pengguna||[]).forEach(function(u){cand.push({nama:u.nama,div:(typeof divisiOf==='function'?divisiOf(u.peran):'')})});
  (D.karyawan||[]).forEach(function(k){if(k.status!=='Lowong')cand.push({nama:k.nama,div:k.dept||k.tim||''})});
  var ok=function(c){return String(c.nama||'').toLowerCase()===key};
  hit=cand.filter(ok)[0]||cand.filter(function(c){var w=String(c.nama||'').toLowerCase().split(/\s+/);return w[0]===first&&first.length>=3}).filter(function(c,i,a){return a.length===1})[0]||null;
  return hit?{nama:hit.nama,divisi:hit.div||''}:{nama:pgTitle(n),divisi:''};
}
function pgEksNama(r){
  var e=String(r.kurir||'').trim();if(e&&e!=='KiriminAja')return typeof islKurir==='function'?islKurir(e):e;
  return/^BAC/i.test(r.resi||'')?'BAC':e;
}
function pgMetode(jenis){return/^non/i.test(String(jenis||''))?'Non COD':'COD'}
/* Isian rincian faktur dari satu baris pengiriman master. Kolom kosong saja yang diisi. */
function pgDetail(g){
  var sm=salesMaster(g.cs),hp=typeof islHp==='function'?islHp(g.telp):String(g.telp||'');
  return{hp:hp,prov:g.prov||'',kota:g.kab||'',kec:g.kec||'',kodepos:g.pos||pgPos(g.alamat),alamat:g.alamat||'',sales:sm.nama,divisi:sm.divisi,metode:pgMetode(g.jenis),ekspedisi:pgEksNama({kurir:g.eks,resi:g.resi})};
}
/* Rencana pembaruan: faktur lama yang rinciannya masih kosong diisi dari master pengiriman lewat nomor resi. */
function jualFillPlan(D,pgAll){
  var pg={};(pgAll||[]).forEach(function(g){if(g.resi)pg[String(g.resi).toLowerCase()]=g});
  var pk={};(D.paket||[]).forEach(function(p){if(p.faktur&&p.resi)pk[p.faktur]=p.resi});
  var ixP=S.demo?null:(S.idx&&S.idx.Penjualan),ups=[],n=0,seen={};
  (D.penjualan||[]).forEach(function(x){
    var rs=pk[x.faktur];if(!rs)return;var g=pg[String(rs).toLowerCase()];if(!g)return;
    var d=pgDetail(g),ch=0;
    Object.keys(d).forEach(function(f){
      if(!d[f]||(x[f]!==undefined&&String(x[f]||'').trim()!==''))return;
      if(ixP&&ixP[f]===undefined)return;
      ups.push({sheet:'Penjualan',obj:x,field:f,value:d[f]});ch=1;
    });
    if(ch&&!seen[x.faktur]){seen[x.faktur]=1;n++}
  });
  return{ups:ups,n:n};
}
