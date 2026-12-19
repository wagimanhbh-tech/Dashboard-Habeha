/* ===== Rekonsiliasi Bulanan dan Tahunan: mencocokkan data transaksi dengan jurnal, pajak, stok, kas, dan marketplace ===== */
S.rp=S.rp||{mode:'bulan',ym:'',y:0};
function rkpState(){
  var s=S.rp;
  if(!s.y)s.y=TODAY.getFullYear();
  if(!s.ym){var p=new Date(TODAY.getFullYear(),TODAY.getMonth()-1,1);s.ym=p.getFullYear()+'-'+pad(p.getMonth()+1)}
  return s;
}
function rkpRange(s){
  if(s.mode==='tahun')return[new Date(s.y,0,1),new Date(s.y+1,0,1)];
  var a=s.ym.split('-');return[new Date(+a[0],+a[1]-1,1),new Date(+a[0],+a[1],1)];
}
function rkpKey(s){return s.mode==='tahun'?'T'+s.y:s.ym}
function rkpSt(c){
  if(c.info)return'info';
  var d=Math.abs(c.a-c.b);if(d<=1)return'ok';
  return d<=Math.max(5000,Math.max(Math.abs(c.a),Math.abs(c.b))*0.005)?'kecil':'beda';
}
function rkpCompute(D,from,to){
  var am=acctMap(D.akun),eff=ppnEff(S.tax),pkp=isPkp(),L=[];
  var inP=function(d){return d&&d>=from&&d<to};
  var gp=glBal(D.jurnal,from,to),gc=glBal(D.jurnal,null,to);
  var net=function(m,code,side){var o=m[code];if(!o)return 0;return side==='k'?o.k-o.d:o.d-o.k};
  var past=to<=TODAY;
  /* 1 jurnal seimbang */
  var dd=0,kk=0;D.jurnal.forEach(function(l){if(inP(l.tgl)){dd+=l.debit;kk+=l.kredit}});
  L.push({id:'seimbang',n:'Jurnal seimbang (debit sama dengan kredit)',a:dd,b:kk,la:'Total debit',lb:'Total kredit',go:'jurnal',h:'Selisih berarti ada jurnal yang tidak lengkap atau salah input.'});
  /* 2 penjualan vs akun 4100 */
  var sj=0;D.penjualan.concat(D.pnjres||[]).forEach(function(x){if(inP(x.tgl)&&x.status!=='Retur'&&!/batal/i.test(x.status||''))sj+=x.total});
  L.push({id:'jual',n:'Penjualan (faktur) dengan akun Penjualan 4100',a:sj,b:net(gp,'4100','k'),la:'Faktur penjualan',lb:'Kredit akun 4100',go:'penjualan',h:'Retur, jurnal manual, atau faktur yang belum terposting dapat menimbulkan selisih.'});
  /* 3 PPN keluaran */
  var pk=0;if(pkp)D.penjualan.concat(D.pnjres||[]).forEach(function(x){if(inP(x.tgl)&&x.status!=='Retur')pk+=salePpn(x,eff)});
  L.push({id:'ppnk',n:'PPN keluaran faktur dengan akun 2200',a:pk,b:net(gp,'2200','k'),la:'PPN dari faktur',lb:'Kredit akun 2200',go:'ppn',h:pkp?'Cek faktur yang ditandai tanpa PPN dan jurnal PPN manual.':'Perusahaan belum PKP, PPN keluaran seharusnya nol.'});
  /* 4 PPN masukan */
  var pm=0;D.pembelian.forEach(function(x){if(inP(x.tgl))pm+=x.ppn});
  L.push({id:'ppnm',n:'PPN masukan pembelian dengan akun 1500',a:pkp?pm:0,b:net(gp,'1500','d'),la:'PPN dari pembelian',lb:'Debit akun 1500',go:'ppn',h:pkp?'Pembelian tanpa faktur pajak atau PPN yang dibiayakan dapat menimbulkan selisih.':'Belum PKP: PPN masukan tidak dikreditkan.'});
  /* 5 kas dan bank */
  var ks=0,kg=0;D.kas.forEach(function(x){if(inP(x.tgl))ks+=(String(x.jenis).toLowerCase()==='masuk'?1:-1)*x.jumlah});
  Object.keys(gp).forEach(function(k){if(isCashCode(k))kg+=gp[k].d-gp[k].k});
  L.push({id:'kas',n:'Mutasi Kas dan Bank dengan akun kas di jurnal',a:ks,b:kg,la:'Selisih masuk dan keluar (sheet Kas)',lb:'Perubahan akun kas jurnal',go:'kas',h:'Transaksi kas yang belum dijurnal, atau jurnal kas manual tanpa catatan di sheet Kas.'});
  /* 6 sampai 8 saldo: hanya bermakna pada periode berjalan karena sheet berisi kondisi sekarang */
  var pi=0;D.piutang.forEach(function(p){pi+=sisaPiut(p)});
  L.push({id:'piut',n:'Piutang usaha dengan akun 1300',a:pi,b:net(gc,'1300','d'),la:'Sisa piutang (sheet)',lb:'Saldo akun 1300',go:'piutang',info:past,h:past?'Periode lampau: sheet piutang menunjukkan kondisi saat ini, jadi hanya ditampilkan sebagai informasi.':'Pembayaran piutang yang belum dijurnal membuat saldo berbeda.'});
  var hu=0;D.pembelian.forEach(function(b){hu+=sisaHut(b)});
  L.push({id:'hut',n:'Hutang usaha dengan akun 2100',a:hu,b:net(gc,'2100','k')+net(gc,'2150','k'),la:'Sisa hutang (sheet)',lb:'Saldo akun 2100 dan 2150',go:'hutang',info:past,h:past?'Periode lampau: ditampilkan sebagai informasi.':'Pembayaran hutang atau penerimaan barang yang belum dijurnal.'});
  var ps=0;D.stok.forEach(function(s){ps+=s.stok*s.hpp});
  L.push({id:'stok',n:'Nilai persediaan dengan akun 1400',a:ps,b:net(gc,'1400','d'),la:'Stok dikali HPP (sheet)',lb:'Saldo akun 1400',go:'gudang',info:past,h:past?'Periode lampau: ditampilkan sebagai informasi.':'Selisih bisa dari stok opname yang belum dijurnal atau HPP belum diperbarui.'});
  /* 9 PPN kurang/lebih bayar vs register pajak */
  if(pkp){
    var ref=0,tgl=0;D.pajak.forEach(function(p){if(/PPN/i.test(p.jenis)&&p.masaT&&p.masaB){var d=new Date(p.masaT,p.masaB-1,1);if(d>=from&&d<to)tgl+=p.jumlah}});
    ref=pk-pm;
    L.push({id:'ppnreg',n:'PPN terutang (keluaran dikurangi masukan) dengan setoran di register Pajak',a:ref,b:tgl,la:'PPN terutang menurut faktur',lb:'Dicatat di register Pajak',go:'pph',info:ref===0&&tgl===0,h:'Catat setoran PPN di menu Pajak agar cocok.'});
  }
  /* 10 marketplace */
  var os=0,cs=0,belum=0,old=TODAY.getTime()-14*864e5;
  var ck={};(D.mpc||[]).forEach(function(x){if(inP(pdate(x.tgl)))cs+=x.cair;ck[String(x.ch)+'|'+x.no]=1});
  (D.mpp||[]).forEach(function(x){var d=pdate(String(x.waktu||'').slice(0,10));if(!inP(d)||x.status!=='Selesai')return;os+=x.total;if(!ck[String(x.ch)+'|'+x.no]&&d.getTime()<old)belum++});
  if((D.mpp||[]).length||(D.mpc||[]).length){
    L.push({id:'mp',n:'Pesanan marketplace selesai yang belum cair lebih dari 14 hari',a:belum,b:0,la:'Jumlah pesanan belum cair',lb:'Seharusnya',go:'mprekon',num:1,h:'Cek di Seller Center. Dana mungkin tertahan atau belum diimpor.'});
    L.push({id:'mp2',n:'Nilai pesanan selesai dan dana cair marketplace',a:os,b:cs,la:'Nilai pesanan selesai',lb:'Dana cair (setelah potongan)',go:'mpcair',info:1,h:'Dana cair lebih kecil karena biaya admin dan promo marketplace, jadi hanya informasi.'});
  }
  /* 11 penyusutan */
  var asetN=D.aset.filter(function(a){return(a.status||'Aktif')!=='Dilepas'}).length,sus=0;
  Object.keys(gp).forEach(function(k){var a=acct(am,k);if(/penyusutan/i.test(a.nama)&&a.tipe!=='Aset'&&!/akumulasi/i.test(a.nama))sus+=net(gp,k,'d')});
  if(asetN)L.push({id:'sus',n:'Beban penyusutan tercatat bila ada aset aktif',a:sus>0?1:0,b:1,la:'Ada jurnal penyusutan',lb:'Seharusnya ada',go:'aset',num:1,txt:1,h:'Ada '+asetN+' aset aktif tetapi belum ada beban penyusutan pada periode ini.'});
  return L;
}
function rkpCell(c){
  var st=rkpSt(c);c.st=st;c.sel=c.a-c.b;return c;
}
function rkpFmt(c,x){return c.num?nf.format(Math.round(x)):(c.txt?(x?'Ada':'Belum ada'):rp(x))}
function rkpChip(st){return st==='ok'?chip('Cocok','ok'):st==='kecil'?chip('Selisih kecil','warn'):st==='beda'?chip('Perlu diperiksa','crit'):chip('Informasi','')}
function rkpRun(D,s){
  var r=rkpRange(s),L=rkpCompute(D,r[0],r[1]).map(rkpCell);
  var sc=L.filter(function(c){return c.st!=='info'});
  var ok=sc.filter(function(c){return c.st==='ok'}).length;
  return{L:L,ok:ok,kecil:sc.filter(function(c){return c.st==='kecil'}).length,beda:sc.filter(function(c){return c.st==='beda'}).length,n:sc.length};
}
function rkpClosed(D,s){
  var cm=closedMap(D);
  if(s.mode==='bulan')return cm[s.ym]?'Sudah ditutup buku':'Belum ditutup buku';
  var n=0;for(var m=1;m<=12;m++)if(cm[s.y+'-'+pad(m)])n++;
  return n+' dari 12 bulan sudah ditutup buku';
}
function rkpSign(key){
  var v=getSet('rkp_'+key,'');if(!v)return null;var a=v.split('|');return{by:a[0]||'',at:a[1]||'',note:a.slice(2).join('|')};
}
function viewRekonPeriode(){
  var s=rkpState(),D=S.data,res=rkpRun(D,s),ro=roHere(),key=rkpKey(s),sg=rkpSign(key);
  var yrs=[];for(var y=TODAY.getFullYear();y>=TODAY.getFullYear()-5;y--)yrs.push(y);
  var mos=[];for(var i=0;i<24;i++){var d=new Date(TODAY.getFullYear(),TODAY.getMonth()-i,1);mos.push([d.getFullYear()+'-'+pad(d.getMonth()+1),BULAN[d.getMonth()]+' '+d.getFullYear()])}
  var ctl='<div class="form-grid">'+
    '<label for="rkpMode">Jenis rekonsiliasi<select id="rkpMode" data-rkp="mode"><option value="bulan"'+(s.mode==='bulan'?' selected':'')+'>Bulanan</option><option value="tahun"'+(s.mode==='tahun'?' selected':'')+'>Tahunan</option></select></label>'+
    (s.mode==='bulan'?'<label for="rkpYm">Bulan<select id="rkpYm" data-rkp="ym">'+mos.map(function(m){return'<option value="'+m[0]+'"'+(m[0]===s.ym?' selected':'')+'>'+m[1]+'</option>'}).join('')+'</select></label>'
      :'<label for="rkpY">Tahun<select id="rkpY" data-rkp="y">'+yrs.map(function(y){return'<option value="'+y+'"'+(y===s.y?' selected':'')+'>'+y+'</option>'}).join('')+'</select></label>')+'</div>';
  var label=s.mode==='bulan'?BULAN[+s.ym.slice(5)-1]+' '+s.ym.slice(0,4):'Tahun '+s.y;
  var kp='<div class="s12"><div class="kpis">'+kpi('Cocok',res.ok+' dari '+res.n,'<span>'+label+'</span>',false)+kpi('Selisih kecil',String(res.kecil),'<span>Perlu dilihat sekilas</span>',false)+kpi('Perlu diperiksa',String(res.beda),'<span>Selisih berarti</span>',res.beda>0)+kpi('Status tutup buku',s.mode==='bulan'?(closedMap(D)[s.ym]?'Ditutup':'Terbuka'):rkpClosed(D,s).split(' ')[0]+'/12','<span>'+esc(rkpClosed(D,s))+'</span>',false)+'</div></div>';
  var cols=[{k:'s',l:'Hasil',v:function(c){return c.st==='beda'?0:c.st==='kecil'?1:c.st==='ok'?2:3},f:function(c){return rkpChip(c.st)},nw:1},
    {k:'n',l:'Yang dicocokkan',v:function(c){return c.n},f:function(c){return'<b>'+esc(c.n)+'</b><br><small class="dim">'+esc(c.h)+'</small>'}},
    {k:'a',l:'Sisi pertama',al:'r',n:1,v:function(c){return c.a},f:function(c){return rkpFmt(c,c.a)+'<br><small class="dim">'+esc(c.la)+'</small>'}},
    {k:'b',l:'Sisi kedua',al:'r',n:1,v:function(c){return c.b},f:function(c){return rkpFmt(c,c.b)+'<br><small class="dim">'+esc(c.lb)+'</small>'}},
    {k:'d',l:'Selisih',al:'r',n:1,v:function(c){return Math.abs(c.sel)},f:function(c){return c.st==='info'?'-':(c.sel?'<span style="color:var(--crit)">'+rkpFmt(c,c.sel)+'</span>':'-')}},
    {k:'g',l:'Buka',ns:1,v:function(){return''},f:function(c){return c.go&&TABS.indexOf(c.go)>=0&&canTab(c.go)?'<a href="#'+c.go+'">Lihat</a>':''}}];
  var matrix='';
  if(s.mode==='tahun'){
    var rows=[],ids=[],names={};
    for(var m=1;m<=12;m++){var r=rkpRun(D,{mode:'bulan',ym:s.y+'-'+pad(m),y:s.y});rows.push(r);r.L.forEach(function(c){if(ids.indexOf(c.id)<0){ids.push(c.id);names[c.id]=c.n}})}
    matrix='<section class="card s12"><div class="cardhead"><h2>Matriks bulanan tahun '+s.y+'</h2><span class="note">Setiap sel: hasil pencocokan bulan itu</span></div><div class="tbl"><table><thead><tr><th class="ns">Pencocokan</th>'+BULAN.map(function(b){return'<th class="ns">'+b.slice(0,3)+'</th>'}).join('')+'</tr></thead><tbody>'+
      ids.map(function(id){return'<tr><td>'+esc(names[id])+'</td>'+rows.map(function(r){var c=r.L.find(function(x){return x.id===id});var st=c?c.st:'';return'<td>'+(st==='ok'?'<span class="chip ok" title="Cocok">&#10003;</span>':st==='kecil'?'<span class="chip warn" title="Selisih kecil">~</span>':st==='beda'?'<span class="chip crit" title="Perlu diperiksa">!</span>':'<span class="dim">-</span>')+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="hint" style="margin-top:8px">&#10003; cocok, ~ selisih kecil, ! perlu diperiksa. Baris saldo (piutang, hutang, persediaan) hanya dinilai pada periode berjalan.</p></section>';
  }
  var sign='<section class="card s12"><h2>Pengesahan rekonsiliasi</h2>'+
    (sg?'<p>'+chip('Sudah disahkan','ok')+' oleh <b>'+esc(sg.by)+'</b> pada '+esc(sg.at)+(sg.note?'. Catatan: '+esc(sg.note):'')+'</p>':'<p class="hint">Belum disahkan. Setelah selisih dijelaskan atau diperbaiki, tandai sebagai selesai.</p>')+
    (ro?'':'<div class="form-grid" style="margin-top:8px"><label for="rkpNote">Catatan (opsional)<input id="rkpNote" type="text" placeholder="Contoh: selisih kas dari transfer yang belum masuk" autocomplete="off"></label></div><div class="actions" style="margin-top:8px"><button type="button" class="btn primary" data-rkp-act="sign"'+(S.busy?' disabled':'')+'>Tandai selesai direkonsiliasi</button></div>')+
    '<p class="msg'+(S.msg.rkpSign&&S.msg.rkpSign.err?' err':'')+'" data-for="rkpSign" style="margin-top:8px">'+esc(S.msg.rkpSign?S.msg.rkpSign.t:'')+'</p></section>';
  return'<div class="grid"><section class="card s12"><h2>Rekonsiliasi '+(s.mode==='bulan'?'bulanan':'tahunan')+'</h2>'+ctl+'<p class="hint" style="margin-top:8px">Mencocokkan faktur, pembelian, kas, stok, dan marketplace dengan jurnal serta pajak. Selisih kecil biasanya pembulatan. Selisih besar perlu ditelusuri sebelum tutup buku.</p></section>'+kp+
    '<section class="card s12"><div class="cardhead"><h2>Hasil pencocokan: '+esc(label)+'</h2></div>'+dlBtns('rekonperiode')+table('rkpTbl',cols,res.L,{nosort:true})+'</section>'+matrix+sign+'</div>';
}
function rRekonPeriode(D,o){
  var s=rkpState(),res=rkpRun(D,s),rep=R('rekonperiode','Rekonsiliasi '+(s.mode==='bulan'?'Bulanan':'Tahunan'),s.mode==='bulan'?BULAN[+s.ym.slice(5)-1]+' '+s.ym.slice(0,4):'Tahun '+s.y);rep.divisi='Accounting';
  rep.sections.push(SEC('Ringkasan',['Indikator','Hasil'],['l','r'],[4,2],[{c:['Cocok',res.ok+' dari '+res.n],b:1},{c:['Selisih kecil',String(res.kecil)]},{c:['Perlu diperiksa',String(res.beda)]},{c:['Status tutup buku',rkpClosed(D,s)]}]));
  rep.sections.push(SEC('Hasil pencocokan',['Pencocokan','Sisi pertama','Sisi kedua','Selisih','Hasil'],['l','r','r','r','l'],[5,2.2,2.2,2,1.6],res.L.map(function(c){return{c:[c.n,rkpFmt(c,c.a),rkpFmt(c,c.b),c.st==='info'?'-':rkpFmt(c,c.sel),c.st==='ok'?'Cocok':c.st==='kecil'?'Selisih kecil':c.st==='beda'?'Perlu diperiksa':'Informasi']}})));
  var sg=rkpSign(rkpKey(s));rep.notes.push(sg?'Disahkan oleh '+sg.by+' pada '+sg.at+(sg.note?'. '+sg.note:'')+'.':'Belum disahkan.');
  rep.notes.push('Pencocokan memakai data yang tercatat di dasbor. Baris saldo hanya dinilai pada periode berjalan.');
  return rep;
}
VIEWS.rekonperiode=viewRekonPeriode;
KIND_DIV.rekonperiode='Accounting';
REPORTS.push(['rekonperiode','Rekonsiliasi Bulanan dan Tahunan']);
(function(){var g=RPT_GROUPS.find(function(x){return x[0]==='Accounting'});if(g)g[1].push('rekonperiode');RPT_DESC.rekonperiode='Pencocokan faktur, pembelian, kas, stok, dan marketplace dengan jurnal dan pajak per bulan atau tahun.'})();
document.addEventListener('change',function(e){
  var t=e.target;if(!t||!t.getAttribute)return;var k=t.getAttribute('data-rkp');if(!k)return;
  var s=rkpState();if(k==='y')s.y=+t.value;else s[k]=t.value;renderView();
});
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-rkp-act="sign"]');if(!b)return;
  if(roHere())return;
  var s=rkpState(),n=$('rkpNote'),by=(S.auth&&S.auth.name)||(S.who&&S.who.u)||'Pengguna',map={};
  map['rkp_'+rkpKey(s)]=by+'|'+fd(TODAY)+'|'+(n?n.value.replace(/\|/g,'/'):'');
  saveSettings('rkpSign',map,'Rekonsiliasi ditandai selesai.').then(function(){renderView()});
});
