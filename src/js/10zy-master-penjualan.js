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

/* ===== Membaca isi paket: "1 JOSSVIT WARASO 200 + 1 NEXTUGO 60 + VOUCHER", "Vitamin 30", "VITAMIN NTG 60" ===== */
var PR_DROP={isi:1,kapsul:1,kaps:1,pcs:1,pc:1,botol:1,box:1,pak:1,buah:1,unit:1,jossvit:1,vitamin:1,x:1};
function prToks(t){return String(t==null?'':t).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean)}
function prAlias(w,size){
  var n=w.map(function(x){return x==='ntg'||x==='nextugo'||x==='nextu'?'nextugo':x==='wrs'||x==='waraso'?'waraso':x});
  var rest=n.filter(function(x){return!PR_DROP[x]});
  if(!rest.length){if(size===30||size===60)return['nextugo'];if(size===100||size===200)return['waraso']}
  return rest;
}
function prResolve(part,stok){
  var q=null,tm=String(part).match(/\s[x×]\s*(\d+)\s*$/i);if(tm){q=+tm[1];part=String(part).slice(0,tm.index)}
  var tk=prToks(part);
  if(tk.length>1&&/^\d+$/.test(tk[0])&&!/^\d+$/.test(tk[1])&&tk[1]!=='x'){q=+tk[0];tk=tk.slice(1)}
  else if(tk.length>2&&/^\d+$/.test(tk[0])&&tk[1]==='x'){q=+tk[0];tk=tk.slice(2)}
  var nums=tk.filter(function(x){return/^\d+$/.test(x)}),size=nums.length?+nums[nums.length-1]:null;
  var words=prAlias(tk.filter(function(x){return!/^\d+$/.test(x)}),size);
  var hits=(stok||[]).filter(function(st){
    var kt=prToks(st.nama),kn=kt.filter(function(x){return/^\d+$/.test(x)}),kw=kt.filter(function(x){return!/^\d+$/.test(x)&&!PR_DROP[x]});
    if(String(st.kode||'').toLowerCase()===String(part).trim().toLowerCase())return true;
    if(!words.length)return false;
    if(!words.every(function(w){return kw.indexOf(w)>=0}))return false;
    if(size!=null)return kn.indexOf(String(size))>=0;
    return true;
  }).sort(function(a,b){return prToks(a.nama).length-prToks(b.nama).length});
  return{s:hits[0]||null,q:q,many:hits.length>1&&size==null};
}
function prParts(isi){return String(isi==null?'':isi).split(/\s*(?:\+|,|;|\||\n|\sdan\s)\s*/i).map(function(x){return x.trim()}).filter(Boolean)}
function prParse(isi,stok,qty){
  var parts=prParts(isi),out=[],voucher=false,unk=[];
  parts.forEach(function(pt){
    if(/\b(voucher|gratis|bonus|free)\b/i.test(pt)&&!/\d{2,}\s*(kapsul|isi)/i.test(pt)&&!prResolve(pt,stok).s){voucher=true;return}
    var r=prResolve(pt,stok);
    if(!r.s){unk.push(pt);return}
    var q=r.q>0?r.q:(parts.filter(function(z){return!/\b(voucher|gratis|bonus|free)\b/i.test(z)}).length===1?Math.max(1,Math.round(qty||1)):1);
    var ex=out.filter(function(z){return z.s===r.s})[0];if(ex)ex.q+=q;else out.push({s:r.s,q:q});
  });
  return{items:out,voucher:voucher,unk:unk};
}
/* Teks produk yang dirapikan memakai nama resmi di sheet Stok; bila ada bagian yang tidak dikenal, teks asli dipakai. */
function prText(isi,stok,qty){
  var r=prParse(isi,stok,qty);if(!r.items.length||r.unk.length)return String(isi||'');
  return r.items.map(function(z){return z.q+' '+z.s.nama}).join(' + ')+(r.voucher?' + Voucher':'');
}
function stokMatch(isi,stok,qty){return prParse(isi,stok,qty).items}
