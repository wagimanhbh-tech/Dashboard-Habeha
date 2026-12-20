/* ===== Jurnal Marketplace: memposting hasil import pencairan ke jurnal dengan rincian biaya terpisah ===== */
TF.mpjurnal='p';
S.mj=S.mj||{mode:'penuh',ppn:'',stok:'1'};
var MJ_CAP=1500;
function jrSeq(n){
  var first=nextNo(S.data.jurnal,'no','JU-',4),m=/^(.*?)(\d+)$/.exec(first),out=[];
  for(var i=0;i<n;i++)out.push(m[1]+String(+m[2]+i).padStart(m[2].length,'0'));
  return out;
}
/* baris jurnal: nilai negatif otomatis pindah sisi */
function jrRows(no,tgl,ket,list){
  var out=[];list.forEach(function(x){var a=x[0],val=Math.round(x[1]),deb=x[2];if(!val)return;var d=(val>0)===!!deb;out.push({tgl:tgl,no:no,ket:ket,akun:a,debit:d?Math.abs(val):0,kredit:d?0:Math.abs(val)})});
  return out;
}
function mjOrders(){
  var h=hppMap(),byK={},m={},done={};
  S.data.stok.forEach(function(x){byK[x.kode]=x});
  S.data.mpp.forEach(function(x){
    if(x.status==='Dibatalkan'||x.status==='Pengembalian')return;
    var it=String(x.item||'').split('|').filter(Boolean).map(function(q){var a=q.split('~'),st=byK[a[0]]||S.data.stok.filter(function(z){return z.nama===(a[1]||a[0])})[0];return{k:st?st.kode:a[0],n:a[1]||a[0],q:+a[2]||0,h:st?st.hpp:(h[a[1]]!=null?h[a[1]]:0),ok:!!st}});
    m[rkCk(x.ch)+'|'+x.no]=it;
  });
  (S.data.mpc||[]).forEach(function(x){if(x.jr)done[rkCk(x.ch)+'|'+x.no]=1});
  return{m:m,done:done};
}
function mjPpnMode(){return S.mj.ppn||(isPkp()?'inklusif':'tanpa')}
function mjGroups(from,to){
  var g={},skip=0,O=mjOrders(),seen={},full=S.mj.mode==='penuh',pm=mjPpnMode(),eff=ppnEff(S.tax);
  (S.data.mpc||[]).forEach(function(x){
    if(x.jr)return;var d=pdate(x.tgl);if(!d||(from&&d<from)||(to&&d>=to))return;
    if(isClosed(S.data,d)){skip++;return}
    var k=x.ch+'|'+(x.toko||'')+'|'+x.tgl,o=g[k]||(g[k]={ch:x.ch,toko:x.toko||'',tgl:x.tgl,d:d,rows:[],omzet:0,admin:0,lay:0,aff:0,cair:0,ppn:0,hpp:0,items:[]});
    var af=x.aff||0;o.rows.push(x);o.omzet+=x.omzet;o.admin+=x.admin;o.lay+=x.lain-af;o.aff+=af;o.cair+=x.cair;
    if(full){
      if(pm==='inklusif'&&eff>0)o.ppn+=Math.round(x.omzet*eff/(1+eff));
      var ok=rkCk(x.ch)+'|'+x.no;
      if(!seen[ok]&&!O.done[ok]&&O.m[ok]){seen[ok]=1;O.m[ok].forEach(function(i){o.hpp+=Math.round(i.q*i.h);o.items.push(i)})}
    }
  });
  var list=Object.keys(g).map(function(k){return g[k]}).sort(function(a,b){return a.tgl<b.tgl?-1:a.tgl>b.tgl?1:(a.ch+a.toko<b.ch+b.toko?-1:1)});
  return{list:list,skip:skip};
}
function viewMpJurnal(){
  var m=S.mj,r=range(),G=mjGroups(r[0],r[1]);
  var ban=mpBanner()+nxColBanner('MpCair','Kolom Komisi Affiliate dan No Jurnal diperlukan agar pencairan tidak terposting dua kali.');
  var gb=glBal(S.data.jurnal,null,null),saldo=gb['1280']?gb['1280'].d-gb['1280'].k:0;
  var nRows=sum(G.list,function(x){return x.rows.length}),tot={o:sum(G.list,function(x){return x.omzet}),a:sum(G.list,function(x){return x.admin}),l:sum(G.list,function(x){return x.lay}),pp:sum(G.list,function(x){return x.ppn}),hp:sum(G.list,function(x){return x.hpp}),f:sum(G.list,function(x){return x.aff}),c:sum(G.list,function(x){return x.cair})};
  var kp='<div class="s12"><div class="kpis">'+kpi('Belum dijurnal',nf.format(nRows)+' baris','<span>'+nf.format(G.list.length)+' jurnal harian, '+periodName()+'</span>',nRows>0)+kpi('Komisi affiliate',rp(tot.f),'<span>Akun 6840</span>')+kpi('Admin dan layanan',rp(tot.a+tot.l),'<span>Akun 6860 dan 6870</span>')+kpi('PPN keluaran',rp(tot.pp),'<span>Akun 2200</span>')+kpi('HPP',rp(tot.hp),'<span>Akun 5100 / 1400</span>')+kpi('Saldo marketplace',rp(saldo),'<span>Akun 1280, belum ditarik</span>')+'</div></div>';
  var cols=[{k:'t',l:'Tanggal',v:function(x){return x.tgl},nw:1},{k:'c',l:'Saluran',v:function(x){return x.ch+x.toko},f:function(x){return'<b>'+esc(x.ch)+'</b>'+(x.toko?'<br><small class="dim">'+esc(x.toko)+'</small>':'')}},{k:'n',l:'Pesanan',al:'r',n:1,v:function(x){return x.rows.length},f:function(x){return nf.format(x.rows.length)}},
    {k:'o',l:'Omzet',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return rp(x.omzet)}},{k:'a',l:'Admin (6860)',al:'r',n:1,v:function(x){return x.admin},f:function(x){return rp(x.admin)}},{k:'l',l:'Layanan dan lain (6870)',al:'r',n:1,v:function(x){return x.lay},f:function(x){return rp(x.lay)}},
    {k:'f',l:'Affiliate (6840)',al:'r',n:1,v:function(x){return x.aff},f:function(x){return rp(x.aff)}},{k:'pp',l:'PPN (2200)',al:'r',n:1,v:function(x){return x.ppn},f:function(x){return rp(x.ppn)}},{k:'hp',l:'HPP (5100)',al:'r',n:1,v:function(x){return x.hpp},f:function(x){return rp(x.hpp)}},{k:'d',l:'Dana cair (1280)',al:'r',n:1,v:function(x){return x.cair},f:function(x){return rp(x.cair)}}];
  var form=formCard('mpJurnalForm','Posting jurnal pencairan marketplace',
    sel('mjMode','Cara mencatat penjualan','<option value="penuh"'+(m.mode==='penuh'?' selected':'')+'>Penjualan belum dicatat: kredit Penjualan (4100)</option><option value="piutang"'+(m.mode==='piutang'?' selected':'')+'>Penjualan sudah dicatat sebagai piutang: kredit Piutang (1300)</option>','wide'),
    nRows?'Posting '+nf.format(Math.min(nRows,MJ_CAP))+' baris':'Tidak ada yang perlu diposting',
    'Satu jurnal per saluran, toko, dan tanggal cair. Debit: Saldo Marketplace 1280 sebesar dana cair, Biaya Admin 6860, Biaya Layanan dan Lain 6870, Komisi Affiliate 6840. Kredit: Penjualan 4100 atau Piutang 1300 sebesar jumlah seluruhnya. Pilih cara kedua bila penjualan marketplace sudah Anda catat di menu Penjualan agar tidak tercatat dua kali. Pada cara pertama, PPN keluaran (2200) dipisahkan dari omzet bila perusahaan PKP, dan HPP (Debit 5100, Kredit Persediaan 1400) dihitung dari barang di pesanan yang diimpor (HPP dan PPN hanya dihitung sekali per pesanan). Pada cara kedua, PPN dan HPP dianggap sudah tercatat saat penjualan dicatat, jadi tidak diposting lagi. Pesanan yang barangnya tidak ditemukan di Stok dihitung HPP Rp0 dan perlu dicek. Baris yang sudah terposting ditandai di sheet MpCair dan tidak diposting ulang. Periode yang sudah ditutup buku dilewati'+(G.skip?' ('+G.skip+' baris dilewati sekarang)':'')+'. Satu kali posting memuat paling banyak '+nf.format(MJ_CAP)+' baris.','s12');
  var tarik=formCard('mpTarikForm','Catat penarikan dana ke bank',
    inp('mtTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+inp('mtJml','Jumlah ditarik (Rp)','type="number" min="1" step="1" required')+sel('mtAkun','Masuk ke rekening',cashAccts(S.data.akun).map(function(a){return'<option value="'+esc(a.kode)+'">'+esc(a.nama)+'</option>'}).join(''))+inp('mtKet','Keterangan (mis. Shopee Toko A)','autocomplete="off"'),
    'Simpan penarikan','Bank didebit, Saldo Marketplace 1280 dikredit, dan kas masuk tercatat.','s12');
  return'<div class="grid">'+ban+kp+(G.list.length?form:'<section class="card s12"><h2>Posting jurnal pencairan marketplace</h2><p class="hint">Semua pencairan pada periode ini sudah dijurnal atau belum diimpor. Import laporan penghasilan di Pencairan Dana.</p></section>')+
    '<section class="card s12"><h2>Pratinjau jurnal yang akan dibuat</h2>'+table('mpjurnal',cols,G.list,{nosort:false,empty:'Tidak ada pencairan yang menunggu.'})+'</section>'+tarik+'</div>';
}
document.addEventListener('change',function(e){
  var t=e.target&&e.target.id;if(t!=='mjMode'&&t!=='mjPpn'&&t!=='mjStok')return;
  S.mj.mode=v('mjMode')||S.mj.mode;S.mj.ppn=v('mjPpn')||S.mj.ppn;S.mj.stok=v('mjStok')||S.mj.stok;renderView();
});
function onMpJurnal(){
  var m=S.mj;m.mode=v('mjMode')||m.mode;m.ppn=v('mjPpn')||m.ppn;m.stok=v('mjStok')||m.stok;
  if(nxColMissing('MpCair'))return fail('mpJurnalForm','Kolom "No Jurnal" belum ada di sheet MpCair. Tekan "Tambah kolom otomatis" di atas dulu.');
  var r=range(),G=mjGroups(r[0],r[1]),use=[],cnt=0;
  for(var i=0;i<G.list.length;i++){if(cnt+G.list[i].rows.length>MJ_CAP&&use.length)break;use.push(G.list[i]);cnt+=G.list[i].rows.length}
  if(!use.length)return fail('mpJurnalForm','Tidak ada pencairan yang perlu diposting pada periode ini.');
  var nos=jrSeq(use.length),full=m.mode!=='piutang',cr=full?'4100':'1300',jr=[],ups=[],mut=[],need={},kurang=0,tHpp=0,tPpn=0;
  use.forEach(function(g,i){
    var total=g.cair+g.admin+g.lay+g.aff,ket='Pencairan '+g.ch+(g.toko?' '+g.toko:'')+' '+g.tgl+' ('+g.rows.length+' pesanan)';
    var L=[['1280',g.cair,1],['6860',g.admin,1],['6870',g.lay,1],['6840',g.aff,1],[cr,total-g.ppn,0],['2200',g.ppn,0],['5100',g.hpp,1],['1400',g.hpp,0]];
    jr=jr.concat(jrRows(nos[i],g.d,ket,L));tHpp+=g.hpp;
    tPpn+=g.ppn;
    if(m.stok!=='0')g.items.forEach(function(it){if(!it.ok||!(it.q>0))return;var o=need[it.k]||(need[it.k]={q:0,no:nos[i],d:g.d});o.q+=it.q});
    g.rows.forEach(function(x){ups.push({sheet:'MpCair',obj:x,field:'jr',value:nos[i]})});
  });
  var apps=akunBaruRows(['1280','6860','6870','6840','2200','5100','1400']);
  Object.keys(need).forEach(function(k){
    var st=stokOf(k),n=need[k];if(!st)return;var q=Math.min(n.q,Math.max(0,st.stok));if(q<n.q)kurang++;if(!(q>0))return;
    ups.push({sheet:'Stok',obj:st,field:'stok',value:st.stok-q});mut.push(mutObj(n.no,'Pengeluaran',st.kode,GUDANG0,-q,'Penjualan marketplace '+n.no,n.d));
  });
  if(mut.length)apps.push(['Mutasi',mut]);
  commit('mpJurnalForm',{appends:apps.concat([['Jurnal',jr]]),updates:ups,ok:use.length+' jurnal pencairan diposting ('+cnt+' baris)'+(tPpn?', PPN '+rp(tPpn):'')+(tHpp?', HPP '+rp(tHpp):'')+(kurang?'. '+kurang+' barang stoknya kurang, stok dikurangi sampai 0':'')+(G.list.length>use.length?'. Masih ada sisa, tekan Posting lagi.':'.'),after:function(){renderView()}});
}
function onMpTarik(){
  var tgl=pdate(v('mtTgl')),jm=Math.round(num(v('mtJml'))),ak=v('mtAkun');
  if(!tgl||!(jm>0)||!ak)return fail('mpTarikForm','Isi tanggal, jumlah, dan rekening.');
  var ket='Penarikan dana marketplace'+(v('mtKet').trim()?' - '+v('mtKet').trim():'');
  commit('mpTarikForm',{appends:akunBaruRows(['1280']).concat([['Kas',[{tgl:tgl,ket:ket,jenis:'Masuk',akun:accName(ak),jumlah:jm}]],['Jurnal',jLines(tgl,ket,[[ak,jm,0],['1280',0,jm]])]]),ok:'Penarikan '+rp(jm)+' tercatat.'});
}
VIEWS.mpjurnal=viewMpJurnal;
