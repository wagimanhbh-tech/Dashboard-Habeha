/* ---------- Modul lanjutan 2: jurnal berulang, bandingan, pelanggan, 3-way match, prakiraan stok ---------- */
/* ----- Jurnal berulang ----- */
var JB_SHEETS=['JurnalBerulang'];
function jbIdx(d){return d.getFullYear()*12+d.getMonth()}
function jbLastIdx(r,start){var t=String(r.terakhir||'');return/^\d{4}-\d{2}$/.test(t)?(+t.slice(0,4))*12+(+t.slice(5,7))-1:start-1}
function jbDue(){
  var out=[];
  S.data.jurnalberulang.forEach(function(r){
    if(String(r.aktif).toLowerCase()==='tidak'||!(r.jumlah>0)||!r.deb||!r.kre)return;
    var start=r.mulai?jbIdx(r.mulai):jbIdx(TODAY),from=Math.max(start,jbLastIdx(r,start)+1);
    for(var i=from;i<=jbIdx(TODAY);i++){
      var y=Math.floor(i/12),m=i%12,t=new Date(y,m,Math.min(Math.max(1,r.hari||1),new Date(y,m+1,0).getDate()));
      if(t>TODAY)break;if(r.akhir&&t>r.akhir)break;
      out.push({r:r,i:i,tgl:t});
    }
  });
  return out.sort(function(a,b){return a.tgl-b.tgl});
}
function viewJurnalBerulang(){
  var due=jbDue(),R=S.data.jurnalberulang,am=acctMap(S.data.akun);
  var kp=kpi('Aturan aktif',nf.format(R.filter(function(r){return String(r.aktif).toLowerCase()!=='tidak'}).length),'<span>Dari '+R.length+' aturan</span>')+kpi('Belum diposting',nf.format(due.length),'<span>'+rp(sum(due,function(x){return x.r.jumlah}))+'</span>',due.length>0)+kpi('Nilai per bulan',rpShort(sum(R.filter(function(r){return String(r.aktif).toLowerCase()!=='tidak'}),function(r){return r.jumlah})),'<span>Semua aturan aktif</span>');
  var cols=[{k:'n',l:'Nama',v:function(r){return r.nama}},{k:'h',l:'Tanggal',al:'r',n:1,v:function(r){return r.hari},f:function(r){return'tiap tgl '+r.hari}},
    {k:'d',l:'Debit',v:function(r){return r.deb},f:function(r){return esc(r.deb+' '+acct(am,r.deb).nama)}},{k:'c',l:'Kredit',v:function(r){return r.kre},f:function(r){return esc(r.kre+' '+acct(am,r.kre).nama)}},
    {k:'j',l:'Jumlah',al:'r',n:1,v:function(r){return r.jumlah},f:function(r){return rp(r.jumlah)}},
    {k:'t',l:'Terakhir',v:function(r){return r.terakhir||''},f:function(r){return r.terakhir?esc(r.terakhir):'<span class="dim">Belum pernah</span>'},nw:1},
    {k:'s',l:'Status',v:function(r){return String(r.aktif)},f:function(r){var n=due.filter(function(x){return x.r===r}).length;return String(r.aktif).toLowerCase()==='tidak'?chip('Nonaktif',''):n?chip(n+' bulan belum diposting','warn'):chip('Terkini','ok')},nw:1},
    {k:'a',l:'',v:function(){return 0},f:function(r){return'<button type="button" class="btn sm" data-act="jb-toggle" data-k="'+esc(r.nama)+'">'+(String(r.aktif).toLowerCase()==='tidak'?'Aktifkan':'Nonaktifkan')+'</button>'},nw:1}];
  var form=formCard('jbForm','Tambah jurnal berulang',inp('jbNama','Nama','autocomplete="off" placeholder="Sewa gudang" required','wide')+inp('jbHari','Tanggal posting (1 sampai 28)','type="number" min="1" max="28" step="1" required value="1"')+
    sel('jbDeb','Akun debit',acctOptions('6200')) + sel('jbKre','Akun kredit',acctOptions('1200'))+inp('jbJml','Jumlah per bulan (Rp)','type="number" min="1" step="1" required')+
    inp('jbMulai','Mulai','type="date" required value="'+iso(new Date(TODAY.getFullYear(),TODAY.getMonth(),1))+'"')+inp('jbAkhir','Berakhir (opsional)','type="date"'),'Simpan aturan','Contoh: sewa, gaji tetap, langganan. Tombol Posting membuat jurnal untuk semua bulan yang jatuh tempo dan belum diposting, termasuk bulan yang terlewat.','s4');
  var post=due.length?'<div class="actions" style="margin-bottom:10px"><button type="button" class="btn primary" data-act="jb-post"'+(S.busy?' disabled':'')+'>Posting '+due.length+' jurnal jatuh tempo</button></div>':'';
  return'<div class="grid">'+nxBanner(JB_SHEETS,'Jurnal Berulang')+'<div class="s12"><div class="kpis">'+kp+'</div></div><section class="card s8"><h2>Aturan</h2>'+post+table('jbtbl',cols,R,{nosort:true,empty:'Belum ada aturan.'})+'</section>'+form+'</div>';
}
function onJbForm(){
  if(nxMissing(JB_SHEETS))return fail('jbForm','Sheet JurnalBerulang belum ada. Tekan "Buat sheet Jurnal Berulang" di atas.');
  var n=v('jbNama').trim(),h=Math.floor(+v('jbHari')),d=v('jbDeb'),k=v('jbKre'),j=Math.round(num(v('jbJml'))),m=pdate(v('jbMulai')),e=pdate(v('jbAkhir'));
  if(!n||!m)return fail('jbForm','Isi nama dan tanggal mulai.');
  if(!(h>=1&&h<=28))return fail('jbForm','Tanggal posting harus 1 sampai 28.');
  if(!d||!k||d===k)return fail('jbForm','Akun debit dan kredit harus diisi dan berbeda.');
  if(!(j>0))return fail('jbForm','Jumlah harus lebih dari 0.');
  if(S.data.jurnalberulang.some(function(r){return r.nama===n}))return fail('jbForm','Nama aturan sudah dipakai.');
  commit('jbForm',{appends:[['JurnalBerulang',[{nama:n,hari:h,deb:d,kre:k,jumlah:j,mulai:m,akhir:e,aktif:'Ya',terakhir:''}]]],ok:'Aturan '+n+' disimpan.'});
}
function onJbPost(){
  var due=jbDue();if(!due.length)return toast('Tidak ada jurnal yang jatuh tempo.');
  var jr=[],last={};
  due.forEach(function(x){
    var ket='Jurnal berulang '+x.r.nama+' ('+MONTHS[x.tgl.getMonth()]+' '+x.tgl.getFullYear()+')';
    jr.push([x.tgl,ket,[[x.r.deb,x.r.jumlah,0],[x.r.kre,0,x.r.jumlah]]]);last[x.r.nama]={r:x.r,ym:ymOf(x.tgl)};
  });
  var ups=Object.keys(last).map(function(k){return{sheet:'JurnalBerulang',obj:last[k].r,field:'terakhir',value:last[k].ym}});
  commit('jbForm',{appends:[['Jurnal',jBatch(jr)]],updates:ups,ok:due.length+' jurnal berulang diposting.'});
}
function jbToggle(nama){
  var r=S.data.jurnalberulang.find(function(x){return x.nama===nama});if(!r)return;
  commit('jbForm',{updates:[{sheet:'JurnalBerulang',obj:r,field:'aktif',value:String(r.aktif).toLowerCase()==='tidak'?'Ya':'Tidak'}],ok:'Aturan '+nama+' diperbarui.'});
}

/* ----- Laba rugi dan neraca bandingan ----- */
function viewBandingan(){
  var r=range(),pr=prevRange();
  if(!r[0]||!pr)return'<div class="grid"><section class="card s12"><p class="empty">Pilih periode Bulan ini, Bulan lalu, 3 bulan, Tahun ini, atau Kustom di filter atas supaya ada periode pembanding.</p></section></div>';
  var am=acctMap(S.data.akun),J=S.data.jurnal,A=glBal(J,r[0],r[1]),B=glBal(J,pr[0],pr[1]),NA=glBal(J,null,r[1]),NB=glBal(J,null,pr[1]);
  function pctS2(a,b){return b?(a-b)/Math.abs(b)*100:null}
  function cell(a,b){var d=a-b,p=pctS2(a,b);return'<td class="r n">'+rp(a)+'</td><td class="r n">'+rp(b)+'</td><td class="r n'+(d<0?' neg':'')+'">'+(d>0?'+':'')+rp(d)+'</td><td class="r n">'+(p==null?'-':(p>0?'+':'')+dec(p)+'%')+'</td>'}
  function sect(title,tipe,X,Y,tot){
    var ks={};Object.keys(X).concat(Object.keys(Y)).forEach(function(k){if(acct(am,k).tipe===tipe)ks[k]=1});
    var items=Object.keys(ks).sort().map(function(k){var a=acct(am,k);return{n:a.nama,a:nat(a,X[k]),b:nat(a,Y[k])}}).filter(function(x){return Math.round(x.a)||Math.round(x.b)});
    var ta=sum(items,function(x){return x.a}),tb=sum(items,function(x){return x.b});
    tot.push([ta,tb]);
    return'<tr class="bgrp"><th class="ns" colspan="5">'+title+'</th></tr>'+items.map(function(x){return'<tr><td style="padding-left:18px">'+esc(x.n)+'</td>'+cell(x.a,x.b)+'</tr>'}).join('')+'<tr class="btot"><th class="ns">Total '+(title==='HPP'?title:title.toLowerCase())+'</th>'+cell(ta,tb).replace(/<td/g,'<td style="font-weight:600"')+'</tr>';
  }
  var t1=[],t2=[];
  var lr=sect('Pendapatan','Pendapatan',A,B,t1)+sect('HPP','HPP',A,B,t1)+sect('Beban','Beban',A,B,t1);
  var lk=[t1[0][0]-t1[1][0],t1[0][1]-t1[1][1]],lb=[lk[0]-t1[2][0],lk[1]-t1[2][1]];
  lr+='<tr class="btot"><th class="ns">Laba kotor</th>'+cell(lk[0],lk[1])+'</tr><tr class="btot"><th class="ns">Laba (rugi) bersih</th>'+cell(lb[0],lb[1])+'</tr>';
  var nr=sect('Aset','Aset',NA,NB,t2)+sect('Liabilitas','Liabilitas',NA,NB,t2)+sect('Ekuitas','Ekuitas',NA,NB,t2);
  var cum=function(N){var s=0;Object.keys(N).forEach(function(k){var a=acct(am,k);if(a.tipe==='Pendapatan')s+=nat(a,N[k]);else if(a.tipe==='HPP'||a.tipe==='Beban')s-=nat(a,N[k])});return s},ca=cum(NA),cb=cum(NB);
  nr+='<tr><td style="padding-left:18px">Laba (rugi) berjalan</td>'+cell(ca,cb)+'</tr><tr class="btot"><th class="ns">Total liabilitas dan ekuitas</th>'+cell(t2[1][0]+t2[2][0]+ca,t2[1][1]+t2[2][1]+cb)+'</tr>';
  var head='<thead><tr><th class="ns"></th><th class="ns r">Periode ini</th><th class="ns r">Pembanding</th><th class="ns r">Selisih</th><th class="ns r">%</th></tr></thead>';
  var kp=kpi('Pendapatan',rpShort(t1[0][0]),'<span>'+(pctS2(t1[0][0],t1[0][1])==null?'-':dec(pctS2(t1[0][0],t1[0][1]))+'% vs pembanding')+'</span>')+kpi('Laba bersih',rpShort(lb[0]),'<span>'+(pctS2(lb[0],lb[1])==null?'-':dec(pctS2(lb[0],lb[1]))+'% vs pembanding')+'</span>',lb[0]<0)+kpi('Total aset',rpShort(t2[0][0]),'<span>Pembanding '+rpShort(t2[0][1])+'</span>');
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div><p class="hint s12">Periode ini: '+esc(periodName())+'. Pembanding: '+esc(fd(pr[0])+' s.d. '+fd(addDays(pr[1],-1)))+'. Neraca per akhir tiap periode.</p>'+
    '<section class="card s12"><h2>Laba rugi bandingan</h2><div class="tbl"><table>'+head+'<tbody>'+lr+'</tbody></table></div></section>'+
    '<section class="card s12"><h2>Neraca bandingan</h2><div class="tbl"><table>'+head+'<tbody>'+nr+'</tbody></table></div></section></div>';
}

/* ----- Segmen pelanggan ----- */
function plRows(){
  var by={};
  S.data.penjualan.forEach(function(x){
    if(x.status==='Retur'||!x.pelanggan)return;
    var e=by[x.pelanggan]||(by[x.pelanggan]={p:x.pelanggan,hp:'',fk:{},tot:0,last:null,first:null});
    e.fk[x.faktur]=1;e.tot+=x.total;if(x.hp)e.hp=x.hp;
    if(!e.last||x.tgl>e.last)e.last=x.tgl;if(!e.first||x.tgl<e.first)e.first=x.tgl;
  });
  return Object.keys(by).map(function(k){
    var e=by[k];e.n=Object.keys(e.fk).length;e.avg=e.n?e.tot/e.n:0;e.ago=diffDays(TODAY,e.last);
    e.seg=e.ago>90?'Tidur':e.n>=3?'Setia':diffDays(TODAY,e.first)<=30?'Baru':'Aktif';return e;
  }).sort(function(a,b){return b.tot-a.tot});
}
function plMsg(e){
  var co=S.company||'kami';
  if(e.seg==='Tidur')return'Halo '+e.p+', sudah lama tidak belanja di '+co+'. Ada produk baru dan promo yang mungkin cocok untuk Anda. Boleh kami kabari?';
  if(e.seg==='Setia')return'Halo '+e.p+', terima kasih sudah setia berbelanja di '+co+'. Kami siapkan penawaran khusus untuk pelanggan setia. Boleh kami kirim infonya?';
  if(e.seg==='Baru')return'Halo '+e.p+', terima kasih sudah berbelanja di '+co+'. Bagaimana pesanan Anda? Kabari kami bila butuh bantuan.';
  return'Halo '+e.p+', terima kasih sudah berbelanja di '+co+'. Kabari kami bila ada kebutuhan berikutnya.';
}
function viewPelanggan(){
  var all=plRows(),sg=nxS().plSeg||'',R=all.filter(function(e){return(!sg||e.seg===sg)&&qmatch(e.p,e.hp)});
  var cnt=function(s){return all.filter(function(e){return e.seg===s}).length},tot=sum(all,function(e){return e.tot});
  var kp=kpi('Pelanggan',nf.format(all.length),'<span>Total belanja '+rpShort(tot)+'</span>')+kpi('Setia',nf.format(cnt('Setia')),'<span>3 faktur atau lebih, aktif</span>')+kpi('Baru',nf.format(cnt('Baru')),'<span>Pertama kali dalam 30 hari</span>')+kpi('Tidur',nf.format(cnt('Tidur')),'<span>Tidak belanja lebih dari 90 hari</span>',cnt('Tidur')>0);
  var cols=[{k:'p',l:'Pelanggan',v:function(e){return e.p}},{k:'n',l:'Faktur',al:'r',n:1,v:function(e){return e.n},f:function(e){return nf.format(e.n)}},{k:'t',l:'Total belanja',al:'r',n:1,v:function(e){return e.tot},f:function(e){return rp(e.tot)}},{k:'a',l:'Rata-rata',al:'r',n:1,v:function(e){return e.avg},f:function(e){return rp(e.avg)}},
    {k:'l',l:'Terakhir',v:function(e){return e.last},f:function(e){return esc(fd(e.last))+'<br><span class="dim">'+e.ago+' hari lalu</span>'},nw:1},
    {k:'s',l:'Segmen',v:function(e){return e.seg},f:function(e){return chip(e.seg,e.seg==='Setia'||e.seg==='Baru'?'ok':e.seg==='Tidur'?'warn':'')},nw:1},
    {k:'w',l:'Hubungi',v:function(){return 0},f:function(e){return e.hp?nxLink(nxWa(e.hp,plMsg(e)),'WhatsApp'):'<span class="dim">Tanpa No HP</span>'},nw:1}];
  var f=sel('plSeg','Segmen','<option value="">Semua</option>'+['Setia','Aktif','Baru','Tidur'].map(function(s){return'<option'+(s===sg?' selected':'')+'>'+s+'</option>'}).join(''));
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div><section class="card s12"><div class="cardhead ctl"><h2>Daftar pelanggan</h2><div class="form-grid" style="margin:0">'+f+'</div></div>'+table('pltbl',cols,R,{empty:'Belum ada penjualan.'})+'<p class="hint" style="margin-top:8px">Dihitung dari sheet Penjualan, faktur berstatus Retur tidak dihitung. Tombol WhatsApp membuka pesan siap kirim sesuai segmen.</p></section></div>';
}

/* ----- Pencocokan PO, penerimaan, dan faktur (3-way match) ----- */
function tmRows(){
  var g={},ord=[];
  S.data.po.forEach(function(p){if(!g[p.no]){g[p.no]=[];ord.push(p.no)}g[p.no].push(p)});
  var used={};
  var rows=ord.map(function(no){
    var L=g[no].filter(function(p){return p.status!=='Dibatalkan'});if(!L.length)return null;
    var q=sum(L,function(p){return p.qty}),qr=sum(L,function(p){return p.diterima}),ov=sum(L,function(p){return p.qty*p.harga}),rv=sum(L,function(p){return p.diterima*p.harga});
    var fk=(L.find(function(p){return p.faktur})||{}).faktur||'',b=fk?S.data.pembelian.find(function(x){return x.faktur===fk}):null;if(b)used[b.faktur]=1;
    var st,tone;
    if(b&&b.dibayar>0&&qr===0){st='Dibayar sebelum barang datang';tone='crit'}
    else if(!b){if(qr===0){st='Belum diterima';tone=''}else if(qr<q){st='Diterima sebagian, belum difakturkan';tone='warn'}else{st='Diterima, belum difakturkan';tone='warn'}}
    else{var d=b.dpp-rv;if(Math.abs(d)<=1){st=qr<q?'Cocok (diterima sebagian)':'Cocok';tone='ok'}else if(d>0){st='Faktur lebih besar '+rp(d);tone='crit'}else{st='Faktur lebih kecil '+rp(-d);tone='warn'}}
    return{no:no,sup:L[0].pemasok,q:q,qr:qr,ov:ov,rv:rv,fk:fk,bill:b?b.dpp:0,hasB:!!b,st:st,tone:tone,tgl:L[0].tgl};
  }).filter(Boolean);
  var orphan=S.data.pembelian.filter(function(b){return!used[b.faktur]&&b.faktur});
  return{rows:rows,orphan:orphan};
}
function viewMatchPo(){
  var M=tmRows(),bad=M.rows.filter(function(r){return r.tone==='crit'||(r.tone==='warn'&&r.hasB)}).length;
  var kp=kpi('PO aktif',nf.format(M.rows.length),'<span>Tidak termasuk yang dibatalkan</span>')+kpi('Cocok penuh',nf.format(M.rows.filter(function(r){return r.tone==='ok'}).length),'<span>PO, penerimaan, faktur sama</span>')+kpi('Selisih',nf.format(bad),'<span>Perlu ditelusuri</span>',bad>0)+kpi('Faktur tanpa PO',nf.format(M.orphan.length),'<span>Pembelian di luar PO</span>',M.orphan.length>0);
  var cols=[{k:'no',l:'No PO',v:function(r){return r.no},nw:1},{k:'sup',l:'Pemasok',v:function(r){return r.sup}},{k:'q',l:'Qty pesan',al:'r',n:1,v:function(r){return r.q},f:function(r){return nf.format(r.q)}},{k:'qr',l:'Qty terima',al:'r',n:1,v:function(r){return r.qr},f:function(r){return nf.format(r.qr)}},
    {k:'ov',l:'Nilai PO',al:'r',n:1,v:function(r){return r.ov},f:function(r){return rp(r.ov)}},{k:'rv',l:'Nilai diterima',al:'r',n:1,v:function(r){return r.rv},f:function(r){return rp(r.rv)}},
    {k:'fk',l:'Faktur',v:function(r){return r.fk},f:function(r){return r.fk?esc(r.fk):'<span class="dim">-</span>'},nw:1},{k:'b',l:'Nilai faktur (DPP)',al:'r',n:1,v:function(r){return r.bill},f:function(r){return r.hasB?rp(r.bill):'-'}},
    {k:'st',l:'Status',v:function(r){return r.st},f:function(r){return chip(r.st,r.tone)}}];
  var oc=[{k:'f',l:'Faktur',v:function(b){return b.faktur},nw:1},{k:'t',l:'Tanggal',v:function(b){return b.tgl},f:function(b){return esc(fd(b.tgl))},nw:1},{k:'s',l:'Pemasok',v:function(b){return b.pemasok}},{k:'d',l:'DPP',al:'r',n:1,v:function(b){return b.dpp},f:function(b){return rp(b.dpp)}},{k:'k',l:'Keterangan',v:function(b){return b.ket}}];
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div><section class="card s12"><h2>PO, penerimaan, dan faktur</h2>'+table('tmtbl',cols,M.rows,{empty:'Belum ada PO.'})+'<p class="hint" style="margin-top:8px">Nilai diterima = jumlah diterima dikali harga PO. Faktur dicocokkan lewat kolom No Faktur di PO. Selisih lebih dari Rp 1 ditandai sebelum hutang dibayar.</p></section>'+
    '<section class="card s12"><h2>Faktur pembelian tanpa PO</h2>'+table('tmor',oc,M.orphan,{empty:'Semua faktur terhubung ke PO.'})+'</section></div>';
}

/* ----- Prakiraan stok ----- */
function pkCfg(){return{lead:Math.max(0,Math.floor(+getSet('rkm.lead','7')||0)),cover:Math.max(0,Math.floor(+getSet('rkm.cover','14')||0)),win:Math.max(7,Math.floor(+getSet('rkm.win','60')||60))}}
function pkRows(){
  var c=pkCfg(),from=addDays(TODAY,-c.win),sold={},oo={};
  S.data.penjualan.forEach(function(x){if(x.status==='Retur'||!x.tgl||x.tgl<from||x.tgl>TODAY)return;sold[x.produk]=(sold[x.produk]||0)+x.qty});
  S.data.po.forEach(function(p){if(p.status==='Dibatalkan'||p.status==='Selesai')return;var s=Math.max(0,p.qty-p.diterima);if(s>0)oo[p.kode]=(oo[p.kode]||0)+s});
  return S.data.stok.map(function(s){
    var perDay=(sold[s.nama]||0)/c.win,left=perDay>0?s.stok/perDay:null,po=oo[s.kode]||0;
    var need=Math.ceil(perDay*(c.lead+c.cover)-s.stok-po);
    var st=perDay<=0?'Tanpa penjualan':left<=c.lead?'Kritis':left<=c.lead+c.cover?'Segera':'Aman';
    if((st==='Kritis'||st==='Segera')&&need<=0&&po>0)st='Sudah dipesan';
    return{s:s,perDay:perDay,left:left,po:po,sug:Math.max(0,need),st:st};
  }).sort(function(a,b){return(a.left==null?1e9:a.left)-(b.left==null?1e9:b.left)});
}
function viewPrakiraan(){
  var c=pkCfg(),R=pkRows(),kr=R.filter(function(x){return x.st==='Kritis'}).length,sg=R.filter(function(x){return x.st==='Segera'}).length;
  var kp=kpi('Kritis',nf.format(kr),'<span>Habis sebelum pesanan tiba ('+c.lead+' hari)</span>',kr>0)+kpi('Segera dipesan',nf.format(sg),'<span>Habis dalam '+(c.lead+c.cover)+' hari</span>',sg>0)+kpi('Saran pesan',nf.format(sum(R,function(x){return x.sug>0?1:0})),'<span>Barang perlu PO</span>');
  var cols=[{k:'k',l:'Kode',v:function(x){return x.s.kode},nw:1},{k:'n',l:'Barang',v:function(x){return x.s.nama}},{k:'st',l:'Stok',al:'r',n:1,v:function(x){return x.s.stok},f:function(x){return nf.format(x.s.stok)}},
    {k:'pd',l:'Terjual per hari',al:'r',n:1,v:function(x){return x.perDay},f:function(x){return x.perDay?dec(x.perDay):'-'}},{k:'lf',l:'Perkiraan habis',al:'r',n:1,v:function(x){return x.left==null?1e9:x.left},f:function(x){return x.left==null?'-':Math.floor(x.left)+' hari'}},
    {k:'po',l:'Di PO terbuka',al:'r',n:1,v:function(x){return x.po},f:function(x){return x.po?nf.format(x.po):'-'}},{k:'sg',l:'Saran pesan',al:'r',n:1,v:function(x){return x.sug},f:function(x){return x.sug?'<b>'+nf.format(x.sug)+'</b>':'-'}},
    {k:'s',l:'Status',v:function(x){return x.st},f:function(x){return chip(x.st,x.st==='Kritis'?'crit':x.st==='Segera'?'warn':x.st==='Aman'||x.st==='Sudah dipesan'?'ok':'')},nw:1},
    {k:'a',l:'',v:function(){return 0},f:function(x){return x.sug?'<button type="button" class="btn sm" data-act="po-from" data-k="'+esc(x.s.kode)+'" data-q="'+x.sug+'">Buat PO</button>':''},nw:1}];
  var form=formCard('pkForm','Asumsi prakiraan',inp('pkLead','Lama pengiriman pemasok (hari)','type="number" min="0" step="1" value="'+c.lead+'"')+inp('pkCover','Cadangan stok (hari)','type="number" min="0" step="1" value="'+c.cover+'"')+inp('pkWin','Rata-rata penjualan dari (hari terakhir)','type="number" min="7" step="1" value="'+c.win+'"'),'Simpan','Saran pesan = penjualan per hari dikali (lama kirim + cadangan), dikurangi stok dan sisa PO yang belum datang.','s4');
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div>'+form+'<section class="card s8"><h2>Prakiraan per barang</h2>'+table('pktbl',cols,R,{nosort:true,empty:'Belum ada barang.'})+'</section></div>';
}
function onPkForm(){
  saveSettings('pkForm',{'rkm.lead':String(Math.max(0,Math.floor(+v('pkLead')||0))),'rkm.cover':String(Math.max(0,Math.floor(+v('pkCover')||0))),'rkm.win':String(Math.max(7,Math.floor(+v('pkWin')||60)))},'Asumsi prakiraan disimpan.');
}

/* ----- Tambahan Pusat Pengingat: pajak, tutup buku, jurnal berulang ----- */
function pengingatExtra(){
  var dl=deadlines(S.tax,TODAY).filter(function(x){return!S.done[x.id]&&diffDays(x.date,TODAY)<=14}).sort(function(a,b){return a.date-b.date});
  var cm=closedMap(S.data),ms={},unc=[];
  S.data.jurnal.forEach(function(l){if(l.tgl instanceof Date&&l.tgl<new Date(TODAY.getFullYear(),TODAY.getMonth(),1))ms[ymOf(l.tgl)]=1});
  Object.keys(ms).sort().reverse().slice(0,3).forEach(function(k){if(!cm[k])unc.push(k)});
  var jb=jbDue();
  var pc=[{k:'d',l:'Batas',v:function(x){return x.date},f:function(x){return esc(fd(x.date))},nw:1},{k:'l',l:'Kewajiban',v:function(x){return x.label}},{k:'m',l:'Masa',v:function(x){return x.masa},nw:1},{k:'s',l:'Status',v:function(x){return x.date},f:function(x){var d=diffDays(x.date,TODAY);return d<0?chip('Terlewat '+(-d)+' hari','crit'):d===0?chip('Hari ini','crit'):chip(d+' hari lagi',d<=7?'warn':'')},nw:1}];
  var tc=[{k:'p',l:'Periode',v:function(k){return k},f:function(k){return esc(ymLabel(k))}},{k:'s',l:'Status',v:function(){return 0},f:function(){return chip('Belum ditutup buku','warn')}}];
  var jc=[{k:'n',l:'Aturan',v:function(x){return x.r.nama}},{k:'t',l:'Bulan',v:function(x){return x.tgl},f:function(x){return esc(MONTHS[x.tgl.getMonth()]+' '+x.tgl.getFullYear())},nw:1},{k:'j',l:'Jumlah',al:'r',n:1,v:function(x){return x.r.jumlah},f:function(x){return rp(x.r.jumlah)}}];
  function sec(t,b){return'<section class="card s12"><h2>'+t+'</h2>'+b+'</section>'}
  return sec('Pajak: jatuh tempo 14 hari ke depan dan terlewat (Pajak, Kalender Pajak)',table('pgpjk',pc,dl,{nosort:true,empty:'Tidak ada kewajiban pajak dalam 14 hari ke depan.'}))+
    sec('Bulan yang belum ditutup buku (Accounting, Tutup Buku)',table('pgtb',tc,unc,{nosort:true,empty:'Semua bulan yang lalu sudah ditutup buku.'}))+
    sec('Jurnal berulang yang belum diposting (Accounting, Jurnal Berulang)',table('pgjb',jc,jb,{nosort:true,empty:'Semua jurnal berulang sudah diposting.'}));
}
/* ---------- Peta area paket: sukses dan retur per provinsi ---------- */
var PKP_POS={'Aceh':[0,0,'ACE'],'Sumatera Utara':[1,1,'SUT'],'Sumatera Barat':[1,2,'SBR'],'Riau':[2,2,'RIA'],'Kepulauan Riau':[4,2,'KEP'],'Jambi':[2,3,'JAM'],'Sumatera Selatan':[3,3,'SSL'],'Bangka Belitung':[4,3,'BBL'],'Bengkulu':[2,4,'BKL'],'Lampung':[3,4,'LPG'],
  'Banten':[3,5,'BTN'],'DKI Jakarta':[4,5,'JKT'],'Jawa Barat':[5,5,'JBR'],'Jawa Tengah':[6,5,'JTG'],'DI Yogyakarta':[6,6,'DIY'],'Jawa Timur':[7,5,'JTM'],'Bali':[8,5,'BAL'],'Nusa Tenggara Barat':[9,5,'NTB'],'Nusa Tenggara Timur':[10,5,'NTT'],
  'Kalimantan Barat':[6,1,'KBR'],'Kalimantan Tengah':[7,2,'KTG'],'Kalimantan Selatan':[7,3,'KSL'],'Kalimantan Timur':[8,1,'KTM'],'Kalimantan Utara':[8,0,'KTR'],
  'Sulawesi Utara':[11,0,'SLU'],'Gorontalo':[10,1,'GOR'],'Sulawesi Tengah':[10,2,'STG'],'Sulawesi Barat':[9,3,'SBA'],'Sulawesi Selatan':[10,3,'SSE'],'Sulawesi Tenggara':[11,3,'STR'],
  'Maluku':[13,3,'MAL'],'Maluku Utara':[12,1,'MUT'],'Papua Barat Daya':[14,1,'PBD'],'Papua Barat':[15,1,'PBR'],'Papua':[17,1,'PAP'],'Papua Tengah':[16,2,'PTG'],'Papua Pegunungan':[17,2,'PPG'],'Papua Selatan':[17,3,'PSL']};
var PKP_KOTA=('jakarta:DKI Jakarta|bekasi:Jawa Barat|depok:Jawa Barat|bogor:Jawa Barat|bandung:Jawa Barat|cirebon:Jawa Barat|sukabumi:Jawa Barat|tasikmalaya:Jawa Barat|karawang:Jawa Barat|cimahi:Jawa Barat|garut:Jawa Barat|purwakarta:Jawa Barat|tangerang:Banten|serang:Banten|cilegon:Banten|'+
  'semarang:Jawa Tengah|solo:Jawa Tengah|surakarta:Jawa Tengah|magelang:Jawa Tengah|pekalongan:Jawa Tengah|tegal:Jawa Tengah|kudus:Jawa Tengah|salatiga:Jawa Tengah|purwokerto:Jawa Tengah|cilacap:Jawa Tengah|klaten:Jawa Tengah|'+
  'yogyakarta:DI Yogyakarta|jogja:DI Yogyakarta|sleman:DI Yogyakarta|bantul:DI Yogyakarta|surabaya:Jawa Timur|malang:Jawa Timur|sidoarjo:Jawa Timur|kediri:Jawa Timur|jember:Jawa Timur|banyuwangi:Jawa Timur|madiun:Jawa Timur|gresik:Jawa Timur|mojokerto:Jawa Timur|pasuruan:Jawa Timur|'+
  'denpasar:Bali|badung:Bali|gianyar:Bali|singaraja:Bali|mataram:Nusa Tenggara Barat|lombok:Nusa Tenggara Barat|sumbawa:Nusa Tenggara Barat|bima:Nusa Tenggara Barat|kupang:Nusa Tenggara Timur|labuan bajo:Nusa Tenggara Timur|maumere:Nusa Tenggara Timur|'+
  'medan:Sumatera Utara|binjai:Sumatera Utara|pematangsiantar:Sumatera Utara|deli serdang:Sumatera Utara|banda aceh:Aceh|lhokseumawe:Aceh|padang:Sumatera Barat|bukittinggi:Sumatera Barat|pekanbaru:Riau|dumai:Riau|batam:Kepulauan Riau|tanjung pinang:Kepulauan Riau|jambi:Jambi|'+
  'palembang:Sumatera Selatan|pangkal pinang:Bangka Belitung|pangkalpinang:Bangka Belitung|bengkulu:Bengkulu|bandar lampung:Lampung|lampung:Lampung|metro:Lampung|'+
  'pontianak:Kalimantan Barat|singkawang:Kalimantan Barat|palangkaraya:Kalimantan Tengah|palangka raya:Kalimantan Tengah|banjarmasin:Kalimantan Selatan|banjarbaru:Kalimantan Selatan|balikpapan:Kalimantan Timur|samarinda:Kalimantan Timur|bontang:Kalimantan Timur|tarakan:Kalimantan Utara|'+
  'manado:Sulawesi Utara|bitung:Sulawesi Utara|gorontalo:Gorontalo|palu:Sulawesi Tengah|mamuju:Sulawesi Barat|makassar:Sulawesi Selatan|parepare:Sulawesi Selatan|kendari:Sulawesi Tenggara|bau-bau:Sulawesi Tenggara|ambon:Maluku|ternate:Maluku Utara|sorong:Papua Barat Daya|manokwari:Papua Barat|jayapura:Papua|timika:Papua Tengah|merauke:Papua Selatan|wamena:Papua Pegunungan').split('|').map(function(x){var p=x.split(':');return[p[0],p[1]]}).sort(function(a,b){return b[0].length-a[0].length});
function pkpNorm(s){
  var t=String(s||'').toLowerCase().trim();if(!t)return'';
  var i,hit=PROVINSI.find(function(p){return p.toLowerCase()===t});if(hit)return hit;
  if(/^(dki|jakarta)/.test(t))return'DKI Jakarta';if(/yogya|jogja|^diy$/.test(t))return'DI Yogyakarta';
  hit=PROVINSI.slice().sort(function(a,b){return b.length-a.length}).find(function(p){return t.indexOf(p.toLowerCase())>=0});
  return hit||'';
}
function pkpProv(pk,pj,ps){
  var j=pj[pk.faktur],o=ps[pk.faktur],pv=pkpNorm(j&&j.prov)||pkpNorm(o&&o.prov)||pkpNorm(pk.tujuan);
  if(pv)return pv;
  var txt=String((j&&j.kota)||(o&&o.kota)||'')+' '+String(pk.tujuan||''),low=txt.toLowerCase();
  for(var i=0;i<PKP_KOTA.length;i++)if(low.indexOf(PKP_KOTA[i][0])>=0)return PKP_KOTA[i][1];
  return'';
}
/* Pengelompokan kota dan kabupaten. Awalan "Kota" atau "Kab." di data dipakai bila ada; tanpa awalan, nama yang termasuk 98 kota di Indonesia dianggap Kota, selainnya Kabupaten. */
var PKP_KOTA=('banda aceh,langsa,lhokseumawe,sabang,subulussalam,medan,binjai,tebing tinggi,pematangsiantar,pematang siantar,tanjungbalai,tanjung balai,sibolga,padangsidimpuan,padang sidempuan,gunungsitoli,padang,bukittinggi,payakumbuh,padang panjang,padangpanjang,sawahlunto,solok,pariaman,pekanbaru,dumai,batam,tanjungpinang,tanjung pinang,jambi,sungai penuh,palembang,prabumulih,pagar alam,lubuklinggau,lubuk linggau,pangkalpinang,pangkal pinang,bengkulu,bandar lampung,metro,jakarta pusat,jakarta utara,jakarta barat,jakarta selatan,jakarta timur,jakarta,serang,cilegon,tangerang,tangerang selatan,tangsel,bandung,bekasi,bogor,cimahi,cirebon,depok,sukabumi,tasikmalaya,banjar,semarang,surakarta,solo,salatiga,magelang,pekalongan,tegal,yogyakarta,jogja,surabaya,malang,batu,kediri,blitar,madiun,mojokerto,pasuruan,probolinggo,denpasar,mataram,bima,kupang,pontianak,singkawang,palangka raya,palangkaraya,banjarmasin,banjarbaru,banjar baru,samarinda,balikpapan,bontang,tarakan,manado,bitung,tomohon,kotamobagu,gorontalo,palu,makassar,parepare,palopo,kendari,baubau,bau-bau,ambon,tual,ternate,tidore,jayapura,sorong').split(',');
function pkpKotaInfo(raw){
  var t=String(raw||'').trim().replace(/\s+/g,' '),m=/^(kota\s+administrasi|kota|kab\.?|kabupaten|kt\.?)\s+(.+)$/i.exec(t),jenis,nama;
  if(m){jenis=/^kab/i.test(m[1])?'Kabupaten':'Kota';nama=m[2]}
  else{nama=t;jenis=PKP_KOTA.indexOf(t.toLowerCase())>=0?'Kota':'Kabupaten'}
  nama=nama.replace(/\b\w/g,function(c){return c.toUpperCase()}).replace(/\bDki\b/,'DKI');
  if(/^\(tanpa/i.test(t)){nama='(tanpa kota)';jenis='Belum diketahui'}
  return{key:jenis+'|'+nama.toLowerCase(),nama:nama,jenis:jenis};
}
var PKP_PULAU=[['Sumatera',['Aceh','Sumatera Utara','Sumatera Barat','Riau','Kepulauan Riau','Jambi','Sumatera Selatan','Bangka Belitung','Bengkulu','Lampung']],['Jawa',['DKI Jakarta','Banten','Jawa Barat','Jawa Tengah','DI Yogyakarta','Jawa Timur']],['Bali dan Nusa Tenggara',['Bali','Nusa Tenggara Barat','Nusa Tenggara Timur']],['Kalimantan',['Kalimantan Barat','Kalimantan Tengah','Kalimantan Selatan','Kalimantan Timur','Kalimantan Utara']],['Sulawesi',['Sulawesi Utara','Gorontalo','Sulawesi Tengah','Sulawesi Barat','Sulawesi Selatan','Sulawesi Tenggara']],['Maluku dan Papua',['Maluku','Maluku Utara','Papua','Papua Barat','Papua Selatan','Papua Tengah','Papua Pegunungan','Papua Barat Daya']]];
function pkpKotaShort(c){return String(c.k).replace(/^(kota|kab\.?|kabupaten)\s+/i,'')}
function pkpKotaTip(p,c){return c.jenis+' '+c.k+', '+p+': '+nf.format(c.tot)+' paket, '+nf.format(c.ok)+' diterima, '+nf.format(c.ret)+' retur'+(c.done?' ('+dec(c.rate*100)+'% sukses, '+dec(c.rrate*100)+'% retur)':'')}
function pkpBoard(C,mode,sel,pul){
  var all=[];PROVINSI.forEach(function(p){Object.keys(C.by[p].kota).forEach(function(k){all.push(C.by[p].kota[k])})});
  var mx=Math.max.apply(null,all.map(function(c){return c.tot}).concat([1])),out='',none=[];
  PKP_PULAU.forEach(function(P){
    if(pul&&pul!=='all'&&P[0]!==pul)return;
    var blocks=P[1].map(function(p){
      var e=C.by[p];if(!e.tot){none.push(p);return''}
      var ks=Object.keys(e.kota).map(function(k){return e.kota[k]}).sort(function(a,b){return b.tot-a.tot||String(a.k).localeCompare(b.k)});
      var grp=['Kota','Kabupaten','Belum diketahui'].map(function(j){
        var L=ks.filter(function(c){return c.jenis===j});if(!L.length)return'';
        return'<div class="kt-sub"><span class="kt-j">'+esc(j)+' <i>'+L.length+'</i></span><div class="kt-row">'+L.map(function(c){
          var lv=pkpLevel(mode,c,mx),vv=pkpVal(mode,c),tip=pkpKotaTip(p,c);
          return'<button type="button" class="kt '+lv+'" data-act="pkp-sel" data-k="'+esc(p)+'" data-tip="'+esc(tip)+'" aria-label="'+esc(tip)+'"><b>'+esc(pkpKotaShort(c))+'</b><span>'+esc(vv||'-')+'</span></button>'}).join('')+'</div></div>';
      }).join('');
      return'<div class="kt-prov'+(p===sel?' sel':'')+'"><div class="kt-ph"><button type="button" class="linkbtn" data-act="pkp-sel" data-k="'+esc(p)+'">'+esc(p)+'</button><span class="dim">'+nf.format(e.tot)+' paket'+(e.done?', '+dec(e.rate*100)+'% sukses':'')+'</span></div>'+grp+'</div>';
    }).join('');
    if(blocks)out+='<div class="kt-pulau"><h3>'+esc(P[0])+'</h3>'+blocks+'</div>';
  });
  if(!out)out='<p class="empty">Belum ada paket pada periode ini.</p>';
  return out+(none.length&&(!pul||pul==='all')?'<p class="hint" style="margin-top:10px">Belum ada paket: '+esc(none.join(', '))+'.</p>':'');
}
function pkpCalc(){
  var r=range(),pj={},ps={},by={},unk={tot:0},all={tot:0,ok:0,ret:0};
  S.data.penjualan.forEach(function(x){if(x.faktur&&!pj[x.faktur]&&(x.prov||x.kota))pj[x.faktur]=x});
  (S.data.pesanan||[]).forEach(function(x){if(x.faktur&&!ps[x.faktur])ps[x.faktur]=x});
  PROVINSI.forEach(function(p){by[p]={p:p,tot:0,ok:0,ret:0,proses:0,bm:0,nilai:0,kota:{},kurir:{},rets:[]}});
  S.data.paket.forEach(function(pk){
    if(!inR(pk.tgl,r))return;
    var pv=pkpProv(pk,pj,ps),e=pv?by[pv]:null;all.tot++;
    if(pk.status==='Diterima')all.ok++;else if(pk.status==='Retur')all.ret++;
    if(!e){unk.tot++;return}
    e.tot++;
    var kt=String((pj[pk.faktur]&&pj[pk.faktur].kota)||pk.tujuan||'(tanpa kota)').trim()||'(tanpa kota)',kn=pkpKotaInfo(kt),ko=e.kota[kn.key]||(e.kota[kn.key]={k:kn.nama,jenis:kn.jenis,n:0,ok:0,ret:0}),ku=e.kurir[pk.kurir||'-']||(e.kurir[pk.kurir||'-']={k:pk.kurir||'-',n:0,ok:0,ret:0});
    ko.n++;ku.n++;
    if(pk.status==='Diterima'){e.ok++;ku.ok++;ko.ok++}
    else if(pk.status==='Retur'){e.ret++;ko.ret++;ku.ret++;e.rets.push(pk)}
    else if(pk.status==='Bermasalah')e.bm++;else e.proses++;
  });
  Object.keys(by).forEach(function(k){var e=by[k],d=e.ok+e.ret;e.done=d;e.rate=d?e.ok/d:null;e.rrate=d?e.ret/d:null;
    Object.keys(e.kota).forEach(function(q){var c=e.kota[q],cd=c.ok+c.ret;c.tot=c.n;c.done=cd;c.rate=cd?c.ok/cd:null;c.rrate=cd?c.ret/cd:null})});
  return{by:by,unk:unk,all:all};
}
function pkpLevel(mode,e,maxTot){
  if(!e.tot)return'none';
  if(mode==='vol'){var q=e.tot/maxTot;return q>.75?'v4':q>.5?'v3':q>.25?'v2':'v1'}
  if(!e.done)return'none';
  if(mode==='ret'){var x=e.rrate*100;return x<=5?'g2':x<=10?'g1':x<=20?'mid':x<=30?'b1':'b2'}
  var s=e.rate*100;return s>=95?'g2':s>=90?'g1':s>=80?'mid':s>=70?'b1':'b2';
}
function pkpVal(mode,e){
  if(!e.tot)return'';
  if(mode==='vol')return nf.format(e.tot);
  if(!e.done)return'-';
  return Math.round((mode==='ret'?e.rrate:e.rate)*100)+'%';
}
/* Batas provinsi: Indonesia GeoJSON & TopoJSON Maps (38 Provinces), CC BY 4.0, github.com/denyherianto/indonesia-geojson-topojson-maps-with-38-provinces. Disederhanakan dan diproyeksikan ke koordinat SVG. */
var PKP_GEO={w:1016,h:385,p:{"Sulawesi Tengah":{"d":"M542.5 157.3L543.3 163.3L539.6 168.1L545.3 170.3L545.0 172.6L549.4 177.8L549.3 183.0L553.8 181.5L558.6 183.5L561.4 182.1L568.5 187.9L576.6 188.8L576.5 191.4L584.5 191.7L591.5 196.7L588.9 202.4L601.9 206.8L603.0 210.6L606.9 208.6L601.7 205.2L603.3 202.9L596.4 198.4L592.4 189.1L586.3 186.3L583.3 180.7L581.7 182.3L580.9 178.1L589.1 181.4L592.8 176.0L604.8 171.5L613.9 159.3L620.5 157.0L623.9 161.4L625.9 161.4L627.8 154.4L624.0 151.4L619.5 151.0L612.6 153.5L617.3 155.2L600.6 155.9L598.4 159.8L595.0 160.5L590.0 159.6L588.1 156.4L581.6 162.0L576.4 170.2L570.3 168.4L567.1 169.7L563.4 160.5L561.3 158.9L559.0 159.9L554.1 153.8L552.9 140.3L555.2 134.4L560.4 128.5L566.4 127.1L576.0 129.8L581.6 128.2L581.4 125.9L577.8 123.9L579.0 121.2L593.2 116.8L596.5 118.6L600.5 115.8L586.3 115.2L583.4 112.5L584.4 109.9L579.8 111.5L572.1 108.8L570.0 109.4L570.0 116.0L566.2 117.9L565.2 122.0L561.0 121.2L558.5 116.9L557.3 121.2L553.1 122.9L553.2 127.3L549.6 128.5L550.0 133.8L547.4 133.6L549.5 136.9L548.7 140.8L543.5 138.9L545.0 141.2L548.0 141.6L546.9 149.4L549.5 157.6L546.1 153.1ZM588.9 151.2L590.4 149.5L593.7 150.5L594.3 148.3L590.8 148.0ZM595.7 147.9L597.5 146.3L593.1 146.9ZM604.6 146.6L604.6 144.8L601.2 143.3ZM620.9 218.1L621.7 216.9L619.2 217.7ZM615.6 173.8L621.2 167.2L622.3 171.9L620.4 173.8L623.5 174.9L623.8 170.3L628.3 172.0L630.4 166.7L626.2 165.6L623.6 169.2L622.3 163.9L616.3 164.6L613.5 170.4ZM629.0 176.1L631.7 176.0L630.2 171.3Z","c":[575.7,160.5],"w":88.2,"h":101.8},"Sulawesi Barat":{"d":"M542.5 157.3L536.9 166.6L536.4 175.8L538.2 179.5L534.9 182.5L533.2 193.1L528.5 197.1L526.3 196.3L524.9 199.9L525.1 201.7L527.6 202.0L525.3 206.4L528.1 216.2L530.1 217.0L537.0 214.0L540.6 215.6L538.7 209.4L544.1 207.0L542.9 199.2L546.7 198.3L547.0 195.4L545.1 188.7L549.3 183.0L549.4 177.8L545.0 172.6L545.3 170.3L539.6 168.1L543.3 163.3Z","c":[537.9,192.6],"w":24.5,"h":59.7},"Sulawesi Selatan":{"d":"M569.2 295.2L565.8 292.7L566.2 295.4ZM561.9 274.8L562.8 281.4L564.7 271.8L563.1 265.5ZM540.6 215.6L540.2 220.3L544.1 225.9L544.2 233.6L540.8 243.1L541.7 246.9L538.0 255.8L539.4 260.9L545.7 264.1L550.7 260.6L555.1 261.5L559.1 259.8L562.4 262.0L558.2 251.7L558.9 245.7L562.1 241.1L559.8 236.0L559.6 228.6L561.9 221.0L561.5 210.4L557.8 208.1L556.4 204.1L568.7 196.3L576.0 198.0L574.4 201.7L576.0 199.6L582.8 204.9L588.9 202.4L591.5 196.7L584.5 191.7L576.5 191.4L576.6 188.8L568.5 187.9L561.4 182.1L558.6 183.5L553.8 181.5L549.3 183.0L545.1 188.7L547.0 195.4L546.7 198.3L542.9 199.2L544.1 207.0L538.7 209.4ZM576.4 301.3L577.8 300.3L576.0 299.3Z","c":[555.6,218.8],"w":53.5,"h":82.6},"Papua Tengah":{"d":"M879.7 232.2L886.8 236.8L902.6 237.5L941.1 253.4L945.9 243.8L943.1 240.9L946.5 239.6L944.5 237.7L947.6 231.5L945.5 232.7L944.9 231.1L942.3 231.4L942.4 229.3L946.6 230.8L948.2 224.3L956.0 222.8L953.9 221.6L954.1 218.4L949.9 217.5L949.9 209.9L948.4 208.7L949.2 204.3L945.4 206.4L934.2 206.1L928.6 207.5L926.3 211.6L925.1 210.8L927.1 209.2L924.1 208.1L925.3 213.2L924.0 213.5L922.9 210.2L920.6 210.5L918.9 207.6L918.8 209.6L916.7 210.2L916.8 205.6L911.7 205.2L908.7 200.2L904.5 198.1L902.5 203.7L893.3 212.4L889.8 213.2L884.7 213.0L879.1 210.1L878.8 202.4L875.3 203.9L874.8 199.2L873.1 200.3L873.6 207.4L876.2 212.5L880.4 214.3L882.5 217.8L886.6 217.7L882.6 220.4L884.2 225.9Z","c":[917.7,224.6],"w":82.9,"h":55.3},"Papua Barat":{"d":"M845.6 228.8L848.3 232.1L850.5 231.9ZM854.3 194.8L853.5 196.1L854.8 196.2L854.8 197.1L855.5 197.0L855.3 195.5ZM829.4 187.0L830.3 188.9L837.3 189.0L842.1 186.9L851.8 187.7L859.0 184.4L860.2 187.9L859.1 189.7L859.9 190.7L859.9 191.2L859.1 191.3L859.6 193.1L858.0 193.2L856.4 192.4L855.4 193.4L855.9 196.8L855.1 197.2L852.8 197.1L852.3 194.3L847.3 197.9L846.4 193.8L842.9 191.7L832.3 200.3L829.2 197.9L821.3 197.0L815.1 199.6L817.4 199.8L816.2 200.8L818.1 203.7L822.5 203.0L826.5 205.3L830.8 211.6L834.0 210.3L834.2 214.4L836.8 216.7L832.3 219.6L836.4 228.4L843.7 228.2L848.3 223.5L847.2 219.8L851.3 216.2L849.1 212.8L852.1 213.8L852.5 207.3L856.6 203.2L857.5 205.6L852.8 210.0L853.6 213.5L851.9 215.1L853.4 219.4L856.2 220.6L856.6 216.9L859.0 223.2L863.3 221.0L864.4 222.9L862.8 224.5L866.9 227.7L866.2 225.4L867.9 225.8L867.9 224.3L871.3 227.6L875.1 224.8L881.4 225.5L874.8 226.2L875.6 228.1L874.0 229.2L879.7 232.2L884.2 225.9L882.6 220.4L886.6 217.7L882.5 217.8L880.4 214.3L876.2 212.5L873.6 207.4L873.1 200.3L874.8 199.2L874.3 193.7L871.9 192.5L870.3 201.6L862.8 186.1L861.7 175.5L866.3 168.0L860.5 159.8L863.2 157.7L859.6 154.4L848.9 154.9L847.7 164.5L843.7 164.6L838.7 168.3L836.3 166.9L832.4 179.3L830.1 180.6L831.5 184.2ZM856.5 191.6L854.2 192.3L855.3 193.2L856.3 192.3L857.2 192.9ZM858.8 189.8L856.7 190.6L859.9 191.2ZM862.4 224.8L862.0 226.2L864.3 226.8ZM864.1 180.7L865.5 177.0L863.4 178.9ZM869.1 184.0L868.2 182.6L867.9 186.3ZM872.5 191.5L872.9 189.5L871.4 191.2Z","c":[852.3,197.0],"w":71.4,"h":77.7},"Gorontalo":{"d":"M581.6 128.2L585.7 126.5L592.1 129.4L604.9 127.2L619.6 127.5L624.1 131.5L628.6 131.6L629.9 125.9L624.2 123.2L624.2 120.9L620.9 118.3L616.9 117.5L614.5 120.6L606.2 115.9L600.5 115.8L596.5 118.6L593.2 116.8L579.0 121.2L577.8 123.9L581.4 125.9Z","c":[604.1,123.3],"w":52.1,"h":15.8},"Riau":{"d":"M116.2 121.8L118.5 123.4L116.6 124.8L118.3 129.5L122.3 129.5L122.5 131.7L127.3 134.5L130.7 133.7L129.3 136.8L131.2 137.6L128.6 139.7L130.8 146.1L134.0 145.5L135.7 149.7L152.3 160.1L155.9 158.0L162.3 158.7L170.1 163.3L178.3 155.2L186.0 156.2L187.9 154.7L187.5 150.1L195.3 146.2L188.2 142.6L191.7 138.7L196.0 138.8L193.8 132.0L185.4 126.6L180.6 130.1L176.3 122.9L168.7 122.3L165.5 121.0L161.2 116.7L159.5 108.3L151.0 102.1L142.8 100.9L140.9 93.7L135.2 88.2L129.2 88.4L129.0 92.7L124.7 91.2L120.9 87.5L119.3 82.6L120.4 89.7L118.4 98.7L120.8 99.9L121.8 105.2L113.4 108.2L115.9 112.9L114.9 120.5ZM168.7 121.7L175.1 121.1L178.6 123.5L179.4 121.4L172.3 116.1L165.2 119.0L165.8 120.4ZM175.9 117.5L181.6 119.9L175.9 113.8L172.4 113.2L169.9 116.2L172.6 115.7ZM167.0 117.1L169.6 116.5L168.0 113.7L166.4 114.8ZM161.2 111.3L162.3 116.5L164.8 118.5L166.8 117.6L165.8 115.0L166.9 111.4L162.2 107.4L160.8 107.8ZM158.8 106.5L162.5 107.1L167.4 110.8L166.3 105.2L156.2 103.5ZM143.5 98.6L145.8 101.1L149.8 100.2L151.5 95.9L149.7 92.5L143.1 94.1ZM182.7 127.2L184.8 125.5L182.7 123.1L181.2 126.1Z","c":[151.0,128.6],"w":82.6,"h":80.8},"Papua Selatan":{"d":"M966.3 317.8L963.1 318.3L960.6 322.4L967.9 323.1ZM942.0 323.7L957.8 322.5L963.2 317.8L965.9 317.5L966.6 316.2L968.2 316.3L967.9 312.4L970.1 311.3L972.0 305.1L964.4 300.7L953.1 302.9L945.3 311.4L940.8 321.2L940.3 323.9ZM962.6 287.0L963.1 289.7L965.7 288.9ZM963.8 284.5L963.0 286.5L966.8 288.8L969.0 288.3L966.8 288.2L966.3 287.7L966.1 286.0ZM941.1 253.4L942.4 256.8L945.2 256.3L950.9 260.3L949.2 261.6L949.7 264.5L954.3 267.1L957.5 278.2L966.3 285.9L966.5 287.8L969.1 288.1L968.9 289.2L960.6 291.1L963.7 294.2L963.3 297.7L972.6 305.1L970.5 311.5L968.2 313.1L968.6 316.0L966.5 317.3L968.2 320.3L974.8 316.7L977.7 319.1L991.1 316.8L1011.8 338.4L1014.6 339.4L1014.6 290.2L1012.3 289.6L1010.8 285.7L1014.2 277.7L1014.2 256.2L1000.7 253.3L997.4 249.6L993.5 249.7L994.8 251.9L993.2 252.5L991.8 250.6L991.0 253.5L988.2 252.2L990.4 253.1L991.9 249.9L971.9 248.3L973.8 242.9L971.3 245.2L967.0 242.0L961.2 242.0L960.8 244.1L957.0 244.5L955.4 241.3L952.4 242.3L950.2 239.1L943.1 240.9L945.9 243.8Z","c":[985.4,282.3],"w":73.5,"h":100.3},"DI Yogyakarta":{"d":"M332.3 312.1L350.6 319.1L348.8 315.1L349.5 310.6L343.0 309.5L342.0 304.5L338.2 308.0L334.7 307.4Z","c":[341.8,312.0],"w":18.3,"h":14.6},"Sumatera Barat":{"d":"M96.3 174.7L88.2 158.6L83.3 159.7L81.3 165.0L86.4 174.1L92.9 178.4L95.5 178.1L95.0 174.7L96.3 177.0ZM114.9 201.0L117.1 199.1L111.6 193.9L112.5 201.2ZM108.1 189.3L105.4 184.3L102.5 183.7L103.4 188.8L109.2 191.2ZM117.9 205.7L122.4 212.2L120.5 208.3L122.5 207.8L122.3 204.9L116.4 200.0ZM116.2 121.8L108.6 119.0L108.5 123.3L111.4 126.6L110.2 128.2L101.5 126.8L93.9 133.6L98.1 133.6L106.3 139.1L108.2 145.2L119.5 157.5L121.0 166.6L124.7 168.0L126.2 174.0L131.3 181.4L130.3 186.5L134.7 193.1L140.6 189.0L137.2 175.6L144.7 175.5L149.2 171.6L149.6 166.6L153.6 163.5L152.3 160.1L135.7 149.7L134.0 145.5L130.8 146.1L128.6 139.7L131.2 137.6L129.3 136.8L130.7 133.7L127.3 134.5L122.5 131.7L122.3 129.5L118.3 129.5L116.6 124.8L118.5 123.4Z","c":[126.5,153.7],"w":59.8,"h":74.1},"DKI Jakarta":{"d":"M260.1 272.6L259.3 274.4L261.4 277.6L264.4 278.3L265.5 272.6Z","c":[262.6,275.0],"w":6.2,"h":5.7},"Maluku":{"d":"M731.2 320.6L733.4 320.6L733.1 319.2L730.2 319.2ZM729.3 319.7L731.0 318.0L723.1 317.0L724.2 319.0ZM680.0 314.8L685.8 312.1L694.4 314.0L696.3 310.7L702.7 308.7L697.8 304.9L688.3 308.6L683.0 307.2ZM714.0 306.9L716.7 303.9L714.2 303.6ZM742.9 296.1L741.6 294.0L739.8 295.8L742.0 297.3ZM731.0 221.7L734.8 219.9L734.0 218.2L736.0 218.4L735.7 215.6L726.5 219.6L728.2 221.8L733.3 218.4ZM737.5 218.5L740.7 217.0L738.1 215.8ZM742.8 217.9L744.3 218.2L744.3 215.9L740.7 215.6ZM699.4 223.5L711.1 219.1L711.9 212.8L707.8 212.6L707.0 210.4L708.6 209.8L701.6 205.9L684.6 208.4L684.4 212.5L688.2 218.1ZM720.0 211.4L716.9 211.2L720.6 212.7ZM727.0 205.0L728.0 202.9L724.7 205.2ZM789.7 322.2L797.9 317.2L792.8 317.4ZM763.0 312.2L766.8 315.8L769.3 312.5L765.1 309.9ZM791.1 303.7L790.5 304.8L793.6 305.0ZM725.9 215.4L727.3 216.2L730.2 207.5L732.3 206.0L732.2 209.7L734.0 209.1L738.6 214.7L743.0 214.1L747.7 209.1L749.5 209.6L748.8 212.4L762.0 214.9L761.7 211.2L770.6 212.0L772.7 215.2L790.3 223.7L791.6 218.1L789.9 213.6L786.4 212.9L785.4 207.8L780.6 204.3L772.8 204.6L761.8 199.6L753.0 203.9L751.4 200.1L732.3 201.7L730.0 203.7L730.7 206.0L724.7 208.2L726.9 212.3ZM797.1 302.8L797.8 301.5L793.5 303.4ZM801.5 313.6L808.1 306.3L808.1 298.2L810.6 297.2L808.7 295.3L806.0 295.7L804.0 300.1L799.5 303.0L797.6 307.4L799.3 308.4L796.5 308.1L796.5 314.5L800.5 312.9L800.8 315.1ZM804.1 228.0L803.5 225.6L802.3 226.0ZM815.3 296.2L809.9 296.0L815.1 298.2ZM832.5 269.5L834.1 267.3L831.8 261.7L830.2 263.3ZM835.0 270.4L840.4 261.8L841.6 254.6ZM865.7 290.2L871.9 283.4L862.8 274.1L862.8 279.9L865.0 281.4L862.8 280.5L861.4 287.6L864.5 291.1ZM866.7 276.9L867.6 275.6L865.3 273.4L865.2 271.0L863.3 270.9L862.7 272.8ZM870.3 276.7L868.2 278.6L870.8 280.4L871.9 278.1ZM867.7 271.2L875.4 266.9L875.3 265.6L872.2 262.9L871.8 261.0L870.2 260.7L867.8 264.6L864.9 264.4L868.9 266.0L866.7 268.8ZM873.2 280.8L871.7 278.7L871.6 282.3ZM866.5 273.7L873.7 278.8L876.2 277.2L877.4 272.7L872.0 268.8L869.9 270.9L866.4 271.7ZM873.4 261.1L875.6 259.9L871.2 257.8L871.3 260.8ZM875.9 286.6L875.7 283.3L873.9 287.2ZM875.9 280.7L874.3 281.1L875.2 283.0L877.0 282.2ZM876.0 266.9L874.0 268.8L876.3 270.1ZM872.1 262.6L873.8 264.5L875.6 264.6L877.0 263.3L872.4 261.0L871.9 261.2ZM879.4 276.9L877.7 279.1L878.8 281.1Z","c":[760.4,209.1],"w":66.9,"h":24.1},"Bengkulu":{"d":"M160.5 257.7L164.5 259.3L164.6 257.1L159.2 255.1L158.1 256.1ZM134.7 193.1L141.2 198.8L147.9 210.0L161.4 219.6L162.9 226.3L185.4 244.4L191.3 246.9L195.6 243.7L193.1 242.4L191.8 238.3L188.8 239.3L187.1 237.6L187.9 233.9L179.7 232.3L176.4 228.6L178.1 227.0L170.1 222.4L173.2 220.2L174.0 216.3L176.2 218.2L178.1 216.1L177.9 212.7L167.1 210.5L166.6 206.5L162.1 205.5L157.6 199.5L153.1 198.7L149.1 194.3L146.1 195.2L146.4 192.5L140.6 189.0Z","c":[164.1,216.5],"w":60.9,"h":57.9},"Lampung":{"d":"M191.3 246.9L198.2 251.4L198.2 253.7L213.0 269.3L216.2 269.1L212.5 259.9L215.8 260.1L225.5 266.4L226.9 265.6L225.9 261.9L228.6 258.4L238.0 268.5L242.0 246.9L242.3 236.3L240.4 234.3L240.3 230.1L236.5 228.5L233.7 223.1L229.2 220.7L222.7 230.3L208.7 234.2L206.7 241.1L207.6 245.8L197.2 246.8L195.6 243.7Z","c":[222.5,246.6],"w":51.0,"h":48.6},"Papua":{"d":"M879.8 163.7L881.8 160.9L880.6 162.2L880.9 159.9L878.7 159.1L877.7 161.3ZM892.6 154.9L896.3 158.1L898.6 154.9L890.2 152.5L893.0 156.3ZM893.2 175.6L909.7 180.3L924.0 177.9L892.2 173.8ZM899.2 157.9L901.1 164.3L907.2 165.0L912.7 162.4L907.7 161.3L900.1 153.7L898.1 156.1ZM904.5 198.1L908.7 200.2L911.7 205.2L916.8 205.6L916.7 210.2L918.8 209.6L918.9 207.6L920.6 210.5L922.9 210.2L924.0 213.5L925.3 213.2L924.1 208.1L927.1 209.2L925.1 210.8L926.3 211.6L928.6 207.5L934.2 206.1L945.4 206.4L949.2 204.3L948.4 208.7L949.9 209.9L951.1 204.4L953.6 205.7L956.1 203.3L959.7 203.2L961.3 203.7L961.1 209.5L962.8 211.4L964.6 208.5L968.2 210.2L967.4 213.9L971.6 210.7L973.3 214.0L980.6 214.7L983.3 220.5L986.8 215.8L992.2 220.0L998.1 219.3L999.3 221.0L1007.3 222.1L1007.6 224.1L1010.4 223.7L1009.3 225.7L1004.1 225.9L1004.1 222.8L1001.3 221.8L1001.6 225.1L1005.1 229.1L1007.5 227.6L1006.7 226.3L1014.2 227.0L1014.2 195.9L1007.7 196.4L1007.5 193.1L1000.8 191.4L999.9 192.8L994.6 189.6L987.0 190.6L967.5 181.9L963.2 178.3L949.7 173.8L946.7 170.7L928.9 177.7L928.1 179.3L931.2 183.8L929.7 184.7L920.7 188.2L912.8 187.5L909.1 196.1Z","c":[964.1,198.2],"w":109.8,"h":58.4},"Kepulauan Riau":{"d":"M188.4 124.4L189.4 121.8L186.5 118.9L186.1 122.6ZM187.8 116.9L185.9 113.6L185.4 116.2ZM199.4 117.3L196.6 116.2L198.9 118.6ZM199.0 116.4L203.1 115.8L203.3 112.9L198.5 113.5ZM206.0 121.0L204.1 121.5L205.8 123.4ZM205.4 119.6L201.9 117.8L204.2 121.4ZM205.9 149.1L208.2 153.6L209.9 151.5L211.3 152.8L213.4 148.9L210.7 146.0L207.4 148.2L207.4 146.3ZM205.3 115.4L207.5 116.7L210.1 115.4L209.8 118.6L212.4 120.7L214.6 118.6L213.1 111.6L207.8 112.5ZM211.8 144.5L215.7 143.1L218.6 145.5L221.7 144.8L218.4 141.5L216.7 142.8L212.6 138.2L209.6 142.6ZM239.5 74.7L240.4 72.9L237.5 71.6L238.2 76.6ZM248.7 69.5L250.5 70.4L249.3 67.5ZM311.0 83.9L312.8 83.1L309.7 82.4ZM290.4 54.5L293.8 55.9L290.7 56.4L291.5 58.7L294.7 58.1L296.9 54.4L297.1 51.5L293.0 45.5L287.6 50.3Z","c":[292.9,52.2],"w":9.4,"h":13.1},"Nusa Tenggara Barat":{"d":"M466.6 333.8L472.5 335.6L473.2 333.1L474.6 332.8L473.8 334.8L476.7 334.2L475.1 332.5L480.0 322.3L471.9 319.2L466.4 322.6L464.9 324.4L465.9 330.6L460.3 331.4L464.3 334.5ZM485.1 337.9L487.5 338.9L511.0 333.9L516.9 328.2L517.3 333.7L524.7 332.1L528.1 333.1L528.2 331.4L523.9 330.9L528.2 329.6L533.0 331.1L534.3 327.5L531.0 328.7L530.3 321.5L525.8 320.9L522.7 326.3L522.4 321.0L518.4 320.1L514.4 322.6L511.4 317.7L506.5 316.4L501.4 319.8L513.2 326.7L514.2 329.0L503.9 330.6L498.7 323.6L494.8 325.0L488.5 322.8L480.9 329.4L482.1 332.6L480.5 336.5ZM501.3 318.7L496.8 318.7L496.6 322.5L497.8 323.2ZM531.8 317.5L530.2 318.5L531.3 320.4L532.9 318.8Z","c":[505.0,328.6],"w":53.8,"h":22.5},"Jambi":{"d":"M152.3 160.1L153.6 163.5L149.6 166.6L149.2 171.6L144.7 175.5L137.2 175.6L140.6 189.0L146.4 192.5L146.1 195.2L149.1 194.3L153.1 198.7L157.6 199.5L162.2 196.3L169.0 197.5L173.3 194.8L175.0 189.9L182.8 189.6L183.3 185.6L188.2 190.5L190.6 183.5L189.2 181.7L191.1 179.6L209.1 174.4L211.0 175.3L208.1 161.0L196.0 160.9L187.9 154.7L186.0 156.2L178.3 155.2L170.1 163.3L162.3 158.7L155.9 158.0Z","c":[172.0,175.9],"w":73.8,"h":44.8},"Bali":{"d":"M440.6 325.0L445.8 330.1L444.1 333.0L446.0 333.3L448.1 329.0L457.8 322.9L446.2 316.0L439.2 318.9L429.9 316.7L433.1 323.4ZM452.9 331.3L456.0 331.5L454.6 329.4Z","c":[444.3,322.6],"w":28.0,"h":17.3},"Jawa Timur":{"d":"M352.0 319.2L363.6 320.3L369.2 322.8L371.7 320.2L390.5 324.4L403.4 320.9L419.3 328.2L425.7 327.8L428.4 329.5L427.8 330.9L433.3 331.1L428.0 326.3L430.2 310.3L422.4 308.1L421.2 306.0L414.7 308.8L401.5 308.9L395.8 306.2L394.8 298.9L390.7 297.2L388.4 289.2L378.9 290.5L375.3 287.3L369.4 287.2L366.9 290.8L367.7 295.6L364.2 298.3L364.2 300.8L357.5 298.3L358.2 307.8L360.7 311.9L357.6 312.9L356.7 316.0L353.2 316.0ZM389.3 267.4L392.0 267.1L392.2 264.8L389.7 265.1ZM404.8 324.4L404.1 325.5L407.2 325.2ZM391.4 296.0L409.5 298.2L411.5 295.4L417.7 295.5L417.8 293.9L422.9 292.1L418.2 289.6L395.1 290.3L391.2 293.3ZM450.0 291.3L454.8 291.3L447.6 288.8L446.7 291.2L451.1 292.3ZM459.6 295.1L458.8 296.4L461.9 296.8L462.0 295.4Z","c":[389.6,310.5],"w":81.3,"h":43.9},"Papua Barat Daya":{"d":"M767.6 165.2L771.7 164.4L766.3 164.8ZM768.5 178.8L766.3 180.4L775.2 183.8L781.9 182.2L780.0 180.8L781.9 178.8L779.9 175.3ZM785.7 149.3L787.5 148.5L783.3 148.3L782.5 150.0ZM787.4 158.2L792.4 155.8L782.8 156.0L781.9 157.8ZM788.7 165.8L791.0 168.2L794.0 168.0L796.0 161.3L794.9 158.7L786.4 159.6ZM777.3 143.0L779.6 144.4L783.6 143.9L784.7 147.5L785.0 145.6L787.5 145.2L788.7 148.3L792.7 145.9L788.6 145.0L786.2 140.7L793.9 146.5L796.5 145.4L799.6 147.0L801.7 144.9L797.1 140.2L789.7 138.7L778.4 141.1L782.0 142.8L780.7 143.7ZM810.5 170.6L809.9 170.0L807.1 171.3L808.8 172.6L810.3 171.8ZM848.9 154.9L837.2 148.6L825.4 146.2L819.7 148.2L812.8 154.2L799.4 156.9L799.7 162.4L793.0 170.3L800.4 171.7L802.0 167.6L804.0 171.8L810.0 169.9L810.6 171.5L809.9 173.3L813.0 173.1L814.4 176.4L816.8 176.3L814.5 178.5L815.6 182.0L818.1 183.3L817.1 184.2L823.2 188.8L829.4 187.0L831.5 184.2L830.1 180.6L832.4 179.3L836.3 166.9L838.7 168.3L843.7 164.6L847.7 164.5Z","c":[823.3,164.5],"w":55.9,"h":42.7},"Sumatera Utara":{"d":"M57.5 118.7L61.8 126.3L65.7 125.2L66.4 116.1L61.3 112.6L56.9 106.2L53.9 104.7L52.4 107.2L47.5 107.7ZM76.1 150.6L79.3 150.5L77.9 144.0ZM75.8 139.5L80.0 146.3L78.6 140.7L76.6 138.4ZM81.4 136.5L87.0 136.0L79.8 135.5ZM73.8 44.2L69.8 45.1L70.0 51.6L66.0 52.6L63.8 56.7L68.8 65.3L66.2 67.1L67.8 70.0L67.1 74.9L70.6 77.5L70.0 83.2L72.5 87.7L71.0 90.9L86.4 101.8L84.3 105.0L91.5 122.3L93.9 133.6L101.5 126.8L110.2 128.2L111.4 126.6L108.5 123.3L108.6 119.0L116.2 121.8L114.9 120.5L115.9 112.9L113.4 108.2L121.8 105.2L120.8 99.9L118.4 98.7L120.4 89.7L119.3 82.6L117.0 79.1L111.9 77.9L112.0 73.9L106.9 68.9L83.7 55.6L80.1 50.3L72.0 48.1Z","c":[93.8,88.1],"w":57.9,"h":89.4},"Sulawesi Tenggara":{"d":"M592.7 256.0L595.0 259.2L597.2 258.6L597.6 253.1L595.3 249.9L592.7 251.0ZM574.4 201.7L576.2 202.9L575.4 208.7L571.2 214.2L571.6 216.2L581.8 226.3L587.6 228.1L584.5 241.4L589.3 245.3L596.7 246.2L598.2 244.7L597.7 239.5L601.0 237.1L609.2 235.3L612.5 237.8L611.0 233.8L614.3 236.4L615.8 235.4L615.0 228.2L611.1 230.1L610.7 226.8L608.0 225.9L610.8 224.3L607.8 224.3L606.0 221.1L600.5 218.0L602.3 216.8L602.4 212.6L604.6 214.5L601.9 206.8L588.9 202.4L582.8 204.9L576.0 199.6ZM603.5 257.3L604.7 255.7L606.4 257.5L607.7 254.7L607.7 258.2L610.3 256.4L609.1 252.1L613.1 246.4L611.5 240.2L603.2 244.9L604.6 250.5L602.1 255.8ZM608.8 260.4L610.2 263.9L611.6 262.5L613.5 264.1L615.9 261.0L615.4 258.6L623.0 255.2L619.1 251.7L616.5 252.4L618.8 243.4L621.3 242.5L622.9 245.5L620.0 234.7L615.3 238.2L612.7 249.3L612.6 253.4L614.0 253.5L610.6 255.7ZM631.2 257.1L632.4 255.1L629.9 254.1ZM616.9 228.9L620.9 232.3L623.9 228.6L618.5 226.1ZM638.8 265.7L640.1 265.5L638.1 264.4Z","c":[592.3,222.3],"w":44.6,"h":46.6},"Nusa Tenggara Timur":{"d":"M540.4 324.2L538.7 328.3L539.8 331.1L542.8 325.7ZM544.3 328.0L543.5 331.2L545.5 332.4L547.7 328.1L545.0 329.7ZM537.5 353.4L545.0 353.8L555.9 363.8L562.2 365.5L570.6 360.7L565.3 352.7L562.3 350.1L557.6 350.5L556.8 347.4L553.9 346.8L550.8 342.7L547.9 345.3L536.8 344.5L529.4 347.2L528.6 348.7L530.8 351.4ZM552.4 332.6L565.4 332.6L568.8 334.2L570.6 332.8L574.9 335.6L581.7 334.5L582.7 331.9L591.2 334.0L598.7 330.6L604.5 331.1L614.2 327.7L613.4 324.1L615.8 324.4L618.6 320.8L615.2 316.0L612.3 319.4L616.0 318.5L615.8 320.7L607.0 325.0L606.7 327.9L602.7 328.7L596.2 324.5L587.8 325.0L585.6 328.1L573.7 322.2L561.6 319.9L556.6 321.3L554.7 324.2L552.7 323.0L549.5 324.7L547.8 331.4L549.8 333.5ZM590.8 372.1L595.9 370.7L596.2 368.4L592.9 368.3L589.3 371.3ZM614.5 379.1L623.1 376.8L627.0 373.7L627.1 368.6L622.9 371.4L625.0 371.6L614.0 375.8ZM617.0 327.4L621.8 324.1L617.7 324.2L615.3 327.5ZM618.2 323.5L624.7 323.1L625.5 320.4L621.3 319.8ZM625.9 365.3L627.1 366.1L626.9 363.1L629.3 362.6L628.1 361.1L624.8 364.6ZM629.5 366.1L635.6 366.4L643.3 362.2L650.7 361.3L661.8 350.6L664.1 346.8L661.8 340.8L666.0 340.4L666.2 337.1L664.8 335.9L661.8 338.1L660.6 335.9L650.7 340.5L648.0 347.3L645.0 344.6L642.4 345.6L641.9 343.8L635.7 347.4L630.9 357.4L631.1 359.4L635.2 359.6L629.0 363.5L628.2 366.3ZM624.6 326.7L630.5 327.0L631.8 323.6L638.5 320.0L635.6 318.4L633.3 320.3L631.6 319.5L630.7 322.6L629.2 322.3L630.5 319.9L626.8 320.3L628.4 322.2L622.9 325.8ZM642.4 326.6L646.8 321.9L647.3 318.7L642.2 322.8L641.5 321.0L639.4 322.3L638.3 324.2L640.9 323.9ZM650.6 324.2L664.9 322.0L665.2 319.4L664.1 317.8L653.6 318.9L653.4 317.3L650.6 317.5L649.2 320.6L652.1 319.8L647.6 323.8Z","c":[577.4,327.8],"w":70.8,"h":19.6},"Kalimantan Selatan":{"d":"M427.9 214.8L433.7 218.9L434.3 230.4L463.5 218.0L464.9 212.6L470.1 207.0L466.2 204.3L467.3 200.9L467.5 203.2L470.1 204.7L473.2 195.6L471.2 194.3L475.4 195.0L476.4 191.6L467.8 189.3L460.6 191.2L460.0 183.9L457.5 183.5L458.2 178.1L455.8 171.3L458.9 167.5L450.8 172.1L449.0 179.3L451.9 181.3L451.4 182.9L448.7 187.4L440.8 192.3L437.0 198.4L433.3 200.5ZM466.4 227.9L471.0 224.7L469.9 209.2L466.7 211.4L464.3 218.6ZM473.1 217.7L473.2 212.5L471.1 216.7L472.2 218.9Z","c":[450.8,203.8],"w":48.5,"h":63.0},"Aceh":{"d":"M9.4 11.6L9.9 9.1L7.0 8.6ZM19.9 80.6L26.0 82.1L31.8 87.1L35.2 86.6L34.2 84.1L26.6 80.6L26.2 78.1L19.5 74.2L17.4 77.6ZM50.1 89.5L48.7 89.9L53.7 93.4L52.8 89.9ZM73.8 44.2L74.5 41.4L67.9 38.9L66.1 31.0L57.1 23.1L50.7 25.5L43.1 22.5L32.8 24.0L26.0 22.2L21.7 17.5L15.6 14.8L11.7 14.2L6.5 17.0L7.0 22.4L14.1 36.2L35.3 56.2L43.6 57.7L54.2 72.7L59.2 75.2L60.9 86.0L63.5 89.5L67.1 88.7L71.0 90.9L72.5 87.7L70.0 83.2L70.6 77.5L67.1 74.9L67.8 70.0L66.2 67.1L68.8 65.3L63.8 56.7L66.0 52.6L70.0 51.6L69.8 45.1Z","c":[44.7,44.4],"w":68.1,"h":76.7},"Kalimantan Tengah":{"d":"M348.3 204.5L353.7 206.1L363.3 202.5L366.4 204.8L370.0 201.2L372.3 205.7L371.2 215.8L372.7 216.5L381.8 211.5L388.6 214.4L398.4 208.1L397.0 206.9L399.2 204.0L405.6 210.6L411.4 208.2L412.0 214.8L421.2 211.6L427.9 214.8L433.3 200.5L437.0 198.4L440.8 192.3L448.7 187.4L451.4 182.9L451.9 181.3L449.0 179.3L450.8 172.1L458.9 167.5L460.7 162.7L459.1 163.6L454.4 157.5L450.5 157.9L448.5 156.1L450.6 151.2L448.6 150.8L447.3 146.6L449.0 140.4L445.9 140.5L441.8 144.7L439.8 139.2L435.8 137.0L440.1 131.6L444.9 130.5L441.9 122.5L434.7 123.2L428.2 126.9L424.7 126.7L422.9 123.3L416.7 124.1L410.4 131.3L404.5 133.1L408.0 140.0L403.1 145.9L403.0 149.7L401.1 148.5L388.6 153.9L383.0 154.5L380.9 152.1L380.1 154.6L378.0 154.0L368.3 159.9L366.3 165.2L358.6 171.0L351.7 173.8L354.7 176.3L353.4 180.6L356.4 182.3L354.8 187.6L356.7 189.8L358.0 197.7Z","c":[407.5,173.9],"w":112.4,"h":94.0},"Papua Pegunungan":{"d":"M946.5 239.6L950.2 239.1L952.4 242.3L955.4 241.3L957.0 244.5L960.8 244.1L961.2 242.0L967.0 242.0L971.3 245.2L973.8 242.9L971.9 248.3L991.9 249.9L990.4 253.1L988.2 252.2L991.0 253.5L991.8 250.6L993.2 252.5L994.8 251.9L993.5 249.7L997.4 249.6L1000.7 253.3L1014.2 256.2L1014.2 227.0L1006.7 226.3L1007.5 227.6L1005.1 229.1L1001.6 225.1L1001.3 221.8L1004.1 222.8L1004.1 225.9L1009.3 225.7L1010.4 223.7L1007.6 224.1L1007.3 222.1L999.3 221.0L998.1 219.3L992.2 220.0L986.8 215.8L983.3 220.5L980.6 214.7L973.3 214.0L971.6 210.7L967.4 213.9L968.2 210.2L964.6 208.5L962.8 211.4L961.1 209.5L961.3 203.7L959.7 203.2L956.1 203.3L953.6 205.7L951.1 204.4L949.9 209.9L949.9 217.5L954.1 218.4L953.9 221.6L956.0 222.8L948.2 224.3L946.6 230.8L942.4 229.3L942.3 231.4L944.9 231.1L945.5 232.7L947.6 231.5L944.5 237.7Z","c":[980.1,231.7],"w":71.9,"h":53.0},"Bangka Belitung":{"d":"M231.0 185.4L234.1 184.3L239.5 186.3L239.9 190.7L242.8 193.2L243.1 200.6L253.7 204.0L255.5 207.1L260.4 206.5L260.4 204.7L257.2 202.8L259.8 196.7L262.7 195.2L250.8 191.9L245.2 173.8L241.7 171.6L238.0 172.5L240.0 178.5L236.6 177.0L238.0 175.0L235.5 172.3L230.9 173.9L230.7 178.2L224.6 183.1L228.8 186.0ZM262.8 202.8L260.0 203.9L263.6 205.3ZM275.6 203.0L276.5 200.7L274.6 201.3ZM280.9 209.3L284.6 208.1L284.7 206.0L287.9 210.6L289.9 210.0L294.7 201.9L294.1 199.1L288.0 195.2L280.7 194.9L277.8 202.9L279.4 203.1L279.3 209.5Z","c":[244.3,188.3],"w":38.1,"h":35.5},"Sumatera Selatan":{"d":"M157.6 199.5L162.1 205.5L166.6 206.5L167.1 210.5L177.9 212.7L178.1 216.1L176.2 218.2L174.0 216.3L173.2 220.2L170.1 222.4L178.1 227.0L176.4 228.6L179.7 232.3L187.9 233.9L187.1 237.6L188.8 239.3L191.8 238.3L193.1 242.4L195.6 243.7L197.2 246.8L207.6 245.8L206.7 241.1L208.7 234.2L222.7 230.3L229.2 220.7L233.7 223.1L236.5 228.5L240.3 230.1L243.3 222.7L240.3 218.6L242.4 213.1L246.3 209.8L245.2 204.5L240.1 202.9L239.4 197.8L235.6 195.7L235.9 191.2L223.2 190.9L220.0 188.7L215.6 190.6L220.0 184.9L218.4 182.7L214.6 181.8L213.6 182.7L212.9 182.7L211.3 181.9L210.6 179.6L211.8 176.3L211.0 175.3L209.1 174.4L191.1 179.6L189.2 181.7L190.6 183.5L188.2 190.5L183.3 185.6L182.8 189.6L175.0 189.9L173.3 194.8L169.0 197.5L162.2 196.3ZM212.4 179.4L211.2 181.4L213.5 182.6L214.3 180.8Z","c":[203.9,209.4],"w":88.7,"h":72.3},"Banten":{"d":"M228.0 282.1L224.9 283.6L225.9 285.2ZM260.1 272.6L259.1 270.9L254.9 271.7L251.9 269.8L247.9 271.2L244.6 268.2L241.6 272.3L239.2 282.0L236.5 281.2L232.5 288.8L230.5 285.0L227.3 287.2L228.1 289.2L234.0 289.8L244.0 288.5L252.9 292.1L255.8 287.5L253.6 285.6L253.6 278.3L261.4 277.6L259.3 274.4Z","c":[246.5,280.8],"w":34.1,"h":23.9},"Sulawesi Utara":{"d":"M628.6 131.6L651.5 128.2L654.3 121.2L659.7 117.2L663.9 108.5L667.2 106.4L665.8 101.5L661.8 100.1L657.9 103.9L658.1 106.5L651.9 108.8L652.9 112.5L648.6 112.6L646.7 116.4L638.8 120.2L620.9 118.3L624.2 120.9L624.2 123.2L629.9 125.9ZM670.4 79.8L671.7 80.3L671.7 76.9ZM673.2 62.3L675.5 64.4L677.1 63.2L674.5 58.0L671.6 56.4ZM701.4 56.1L702.9 56.0L700.8 53.8ZM699.4 50.6L701.6 50.2L704.2 44.6L703.0 40.0L700.4 38.6L699.2 43.2L701.6 45.9Z","c":[646.5,118.8],"w":46.4,"h":31.4},"Kalimantan Utara":{"d":"M432.6 107.2L436.1 109.7L440.0 107.4L444.4 112.2L450.6 114.0L452.9 111.0L459.0 110.9L465.1 104.4L467.8 100.2L469.0 92.6L471.8 91.0L470.6 89.4L474.7 88.2L475.3 84.6L479.9 86.0L481.7 83.4L485.8 85.1L487.3 82.5L490.9 82.2L491.3 84.0L494.7 82.3L499.7 83.2L502.6 87.4L507.9 85.0L501.4 77.3L501.4 73.5L498.9 73.0L500.0 71.5L495.8 71.5L496.0 69.0L493.3 69.0L497.7 66.0L491.0 61.8L491.2 59.3L486.6 59.5L495.6 58.9L496.9 56.8L500.9 59.1L504.0 57.1L501.3 55.7L503.4 56.0L501.7 53.7L496.3 52.1L495.4 47.5L497.6 48.4L499.3 46.8L496.5 46.8L491.6 42.4L486.7 43.6L476.6 42.0L473.9 44.3L471.9 42.0L468.1 42.2L465.8 44.5L461.5 42.0L454.7 52.4L456.7 62.9L454.1 64.7L454.6 69.3L450.9 73.0L448.5 71.6L444.4 76.4L445.6 77.2L444.1 81.0L447.7 83.4L436.5 90.4L439.6 96.4L435.7 98.5L435.7 102.6ZM491.8 59.7L491.3 61.7L497.6 62.0ZM499.1 66.1L500.5 67.3L500.8 63.5L498.3 62.9ZM498.0 50.0L496.0 50.5L496.4 52.1L501.2 53.1ZM502.6 49.6L500.9 47.4L499.2 48.8L500.9 51.3ZM506.5 49.3L506.0 46.9L501.2 46.9Z","c":[468.7,75.1],"w":75.3,"h":72.0},"Kalimantan Timur":{"d":"M416.7 124.1L422.9 123.3L424.7 126.7L428.2 126.9L434.7 123.2L441.9 122.5L444.9 130.5L440.1 131.6L435.8 137.0L439.8 139.2L441.8 144.7L445.9 140.5L449.0 140.4L447.3 146.6L448.6 150.8L450.6 151.2L448.5 156.1L450.5 157.9L454.4 157.5L459.1 163.6L460.7 162.7L458.9 167.5L455.8 171.3L458.2 178.1L457.5 183.5L460.0 183.9L460.6 191.2L467.8 189.3L476.4 191.6L477.1 186.4L473.0 187.3L472.1 185.0L474.3 184.0L474.1 177.6L469.6 177.7L476.5 173.8L476.4 170.5L481.0 168.6L480.1 161.5L482.1 166.8L483.7 166.7L491.7 158.6L492.3 151.3L496.2 148.8L495.4 143.3L497.6 139.3L498.5 129.4L502.7 122.0L506.3 120.2L508.7 121.5L505.9 113.9L509.6 118.7L516.3 120.9L525.7 121.0L529.9 116.9L506.2 98.5L504.3 94.4L501.6 93.8L501.4 90.6L508.7 90.2L510.4 88.3L507.9 85.0L502.6 87.4L499.7 83.2L494.7 82.3L491.3 84.0L490.9 82.2L487.3 82.5L485.8 85.1L481.7 83.4L479.9 86.0L475.3 84.6L474.7 88.2L470.6 89.4L471.8 91.0L469.0 92.6L467.8 100.2L465.1 104.4L459.0 110.9L452.9 111.0L450.6 114.0L444.4 112.2L440.0 107.4L436.1 109.7L428.7 105.2L424.7 107.6L423.0 113.2L417.8 115.6L418.6 120.1ZM494.5 154.4L492.8 152.4L495.8 157.8ZM497.3 150.6L498.4 151.8L499.1 150.1ZM503.9 91.2L502.3 90.9L502.3 92.6Z","c":[473.9,128.6],"w":113.2,"h":109.4},"Jawa Tengah":{"d":"M307.3 308.1L305.6 307.9L311.3 309.6ZM305.8 307.4L310.2 309.0L316.6 308.0L332.3 312.1L334.7 307.4L338.2 308.0L342.0 304.5L343.0 309.5L349.5 310.6L348.8 315.1L350.6 319.1L352.0 319.2L353.2 316.0L356.7 316.0L357.6 312.9L360.7 311.9L358.2 307.8L357.5 298.3L364.2 300.8L364.2 298.3L367.7 295.6L366.9 290.8L369.4 287.2L365.0 284.3L362.6 286.0L357.6 285.1L355.2 280.0L352.0 279.5L347.9 280.7L342.2 291.6L339.3 291.9L336.1 289.3L331.6 290.9L321.3 288.0L316.9 289.8L312.4 289.0L311.7 287.3L306.5 287.9L305.1 295.1L300.6 296.4L300.4 298.9L303.1 300.5Z","c":[336.6,298.2],"w":69.0,"h":39.8},"Maluku Utara":{"d":"M685.8 192.1L683.4 186.6L684.0 183.2L682.2 182.1L681.6 187.3L684.0 192.3ZM677.6 181.0L691.3 179.1L669.5 178.8L671.5 181.5ZM649.8 183.2L659.2 180.2L669.0 180.2L669.3 177.8L667.5 176.6L666.2 177.9L665.2 175.7L663.7 177.6L655.0 174.8L649.0 175.1L647.6 180.2ZM711.6 155.4L713.6 155.9L711.1 151.9L709.8 155.1ZM711.2 149.9L712.6 145.0L709.5 144.3L708.8 149.3ZM713.9 170.1L714.6 168.7L712.4 169.7ZM713.8 131.7L715.3 132.4L715.8 130.9ZM713.3 122.0L714.8 121.2L713.3 119.5ZM717.2 166.5L720.9 167.0L721.5 165.6L717.4 164.5ZM713.9 150.8L716.8 152.5L716.6 156.7L720.1 154.9L723.0 157.7L726.0 155.5L719.4 152.2L721.4 148.8L718.7 145.5L716.3 147.8L713.5 146.3ZM716.4 175.9L728.7 176.6L731.9 174.6L720.3 167.9L715.7 170.2L715.0 174.4ZM715.6 115.6L720.2 120.7L717.8 126.4L722.4 131.8L721.3 144.5L725.2 146.7L728.5 153.5L737.5 158.4L729.3 147.8L725.8 138.7L725.4 131.8L726.4 128.6L730.0 128.1L747.3 133.3L743.1 131.2L743.1 126.5L735.2 124.2L732.6 121.2L743.3 115.1L744.1 104.0L738.6 104.5L731.9 108.5L730.1 110.9L732.5 113.0L727.9 114.6L725.6 120.4L720.9 119.4L720.5 116.1L726.1 113.3L728.4 109.7L728.4 100.4L724.7 97.9L729.6 90.8L727.7 90.0L718.8 100.0L715.2 111.4ZM732.5 88.5L734.8 93.8L739.7 93.1L743.3 83.6L740.7 80.4Z","c":[728.5,119.2],"w":32.1,"h":68.3},"Kalimantan Barat":{"d":"M309.1 173.0L305.8 173.2L306.5 175.2L309.3 174.7ZM313.1 143.1L311.4 143.6L312.3 145.9L312.0 144.5L314.4 143.4ZM318.3 157.9L316.9 158.4L319.1 159.1ZM315.5 156.6L316.8 158.4L319.6 157.4L322.5 158.1L325.2 160.9L326.6 158.4L322.5 155.1L315.7 153.1ZM325.2 165.2L327.4 163.8L326.8 160.9L326.0 160.4L325.3 161.0L324.2 160.3L322.4 160.7L320.9 160.0L318.6 166.2L321.3 167.4ZM424.7 107.6L419.6 106.7L412.1 111.8L410.0 109.5L397.8 107.6L399.0 104.1L386.9 103.8L380.9 106.7L379.3 113.6L374.8 113.9L372.2 116.9L368.9 115.7L365.7 117.5L365.0 115.8L359.3 114.7L344.4 119.7L338.3 116.7L336.4 112.6L333.6 112.0L331.4 107.7L328.6 107.3L324.8 103.0L325.3 99.4L323.1 99.2L322.1 96.2L324.0 93.2L317.6 95.8L315.7 102.1L311.1 105.9L309.7 112.5L308.1 113.0L309.5 117.9L306.7 120.7L308.6 124.9L308.3 131.1L312.1 133.1L314.5 137.3L314.5 143.5L312.2 144.6L312.7 149.7L324.9 153.6L324.2 156.1L326.9 158.5L326.3 160.3L330.9 163.3L330.2 165.1L333.3 167.7L332.9 175.2L330.0 178.9L334.5 182.4L334.1 187.9L337.9 203.6L344.6 201.1L346.0 205.2L348.3 204.5L358.0 197.7L356.7 189.8L354.8 187.6L356.4 182.3L353.4 180.6L354.7 176.3L351.7 173.8L358.6 171.0L366.3 165.2L368.3 159.9L378.0 154.0L380.1 154.6L380.9 152.1L383.0 154.5L388.6 153.9L401.1 148.5L403.0 149.7L403.1 145.9L408.0 140.0L404.5 133.1L410.4 131.3L416.7 124.1L418.6 120.1L417.8 115.6L423.0 113.2Z","c":[357.5,140.3],"w":118.0,"h":112.1},"Jawa Barat":{"d":"M252.9 292.1L256.1 292.2L252.4 298.8L255.7 301.6L275.9 303.8L284.8 308.8L295.8 310.6L299.1 310.1L299.6 308.0L305.8 307.4L303.1 300.5L300.4 298.9L300.6 296.4L305.1 295.1L306.5 287.9L301.4 287.3L300.0 281.2L296.2 276.3L292.8 275.8L290.3 277.8L286.0 274.7L281.1 275.8L276.6 273.9L273.8 270.0L266.4 268.9L264.4 278.3L261.4 277.6L253.6 278.3L253.6 285.6L255.8 287.5Z","c":[279.6,290.8],"w":54.1,"h":41.7}}};
function viewPkPeta(){
  var C=pkpCalc(),o=nxS(),mode=o.pkpMode||'ok',lvl=o.pkpLvl==='kota'?'kota':'prov',pul=o.pkpPulau||'all',R=36,W=Math.sqrt(3)*R;
  var provs=PROVINSI.map(function(p){return C.by[p]}),maxTot=Math.max.apply(null,provs.map(function(e){return e.tot}).concat([1]));
  var selN=o.pkpSel&&C.by[o.pkpSel]?o.pkpSel:provs.slice().sort(function(a,b){return b.tot-a.tot})[0].p,E=C.by[selN];
  var G=PKP_GEO,tiles=PROVINSI.map(function(p){
    var g=G.p[p],pos=PKP_POS[p],e=C.by[p];if(!g)return'';
    var lv=pkpLevel(mode,e,maxTot),tip=p+': '+(e.tot?nf.format(e.tot)+' paket, '+nf.format(e.ok)+' diterima, '+nf.format(e.ret)+' retur'+(e.done?' ('+dec(e.rate*100)+'% sukses, '+dec(e.rrate*100)+'% retur)':''):'belum ada paket');
    var big=g.w>=30&&g.h>=15,vv=pkpVal(mode,e);
    var lab=big&&pos?'<text class="a" x="'+g.c[0]+'" y="'+(g.c[1]-(vv?1:-3))+'">'+pos[2]+'</text>'+(vv?'<text class="v" x="'+g.c[0]+'" y="'+(g.c[1]+10)+'">'+vv+'</text>':''):'';
    return'<g class="pkp-t pkp-g '+lv+(p===selN?' sel':'')+'" data-act="pkp-sel" data-k="'+esc(p)+'" data-tip="'+esc(tip)+'" tabindex="0" role="button" aria-label="'+esc(tip)+'"><path d="'+g.d+'"/>'+lab+'</g>';
  }).join('');
  var Wt=G.w,H=G.h,regLab='';
  var legend={ok:[['g2','95% atau lebih'],['g1','90 sampai 94%'],['mid','80 sampai 89%'],['b1','70 sampai 79%'],['b2','di bawah 70%']],ret:[['g2','5% atau kurang'],['g1','6 sampai 10%'],['mid','11 sampai 20%'],['b1','21 sampai 30%'],['b2','di atas 30%']],vol:[['v1','sampai 25% dari terbanyak'],['v2','26 sampai 50%'],['v3','51 sampai 75%'],['v4','di atas 75%']]}[mode];
  var lg='<div class="pkp-leg">'+legend.map(function(l){return'<span><i class="pkp-sw pkp-t '+l[0]+'"></i>'+l[1]+'</span>'}).join('')+'<span><i class="pkp-sw pkp-t none"></i>belum ada data</span></div>';
  var seg='<div class="seg" role="group" aria-label="Tampilan peta">'+[['ok','Sukses'],['ret','Retur'],['vol','Volume']].map(function(m){return'<button type="button" class="'+(m[0]===mode?'on':'')+'" data-act="pkp-mode" data-m="'+m[0]+'" aria-pressed="'+(m[0]===mode)+'">'+m[1]+'</button>'}).join('')+'</div>';
  var lvSeg='<div class="seg" role="group" aria-label="Tingkat wilayah">'+[['prov','Provinsi'],['kota','Kota / Kabupaten']].map(function(m){return'<button type="button" class="'+(m[0]===lvl?'on':'')+'" data-act="pkp-lvl" data-m="'+m[0]+'" aria-pressed="'+(m[0]===lvl)+'">'+m[1]+'</button>'}).join('')+'</div>';
  var puSeg=lvl==='kota'?'<div class="seg kt-pu" role="group" aria-label="Kelompok pulau">'+[['all','Semua']].concat(PKP_PULAU.map(function(x){return[x[0],x[0]]})).map(function(m){return'<button type="button" class="'+(m[0]===pul?'on':'')+'" data-act="pkp-pulau" data-m="'+esc(m[0])+'" aria-pressed="'+(m[0]===pul)+'">'+esc(m[1])+'</button>'}).join('')+'</div>':'';
  var kp=kpi('Paket pada periode',nf.format(C.all.tot),'<span>'+periodName()+'</span>')+kpi('Sukses diterima',nf.format(C.all.ok),'<span>'+((C.all.ok+C.all.ret)?dec(C.all.ok/(C.all.ok+C.all.ret)*100)+'% dari paket selesai':'-')+'</span>')+kpi('Retur',nf.format(C.all.ret),'<span>'+((C.all.ok+C.all.ret)?dec(C.all.ret/(C.all.ok+C.all.ret)*100)+'% dari paket selesai':'-')+'</span>',C.all.ret>0)+kpi('Tanpa provinsi',nf.format(C.unk.tot),'<span>Isi kolom Provinsi di Penjualan</span>',C.unk.tot>0);
  var rank=provs.filter(function(e){return e.done>=3});
  var worst=rank.slice().sort(function(a,b){return b.rrate-a.rrate}).slice(0,5),best=rank.slice().sort(function(a,b){return b.rate-a.rate||b.done-a.done}).slice(0,5);
  function rl(L,key,tone){return L.length?L.map(function(e){var pc=Math.round((key==='r'?e.rrate:e.rate)*100);return'<button type="button" class="pkp-rk" data-act="pkp-sel" data-k="'+esc(e.p)+'"><span>'+esc(e.p)+'</span><span class="bar"><span class="tr"><i style="width:'+Math.max(3,pc)+'%;background:var(--'+tone+')"></i></span><b>'+pc+'%</b></span></button>'}).join(''):'<p class="empty">Belum cukup data (minimal 3 paket selesai per provinsi).</p>'}
  var kot=Object.keys(E.kota).map(function(k){return E.kota[k]}).sort(function(a,b){return b.n-a.n}),kur=Object.keys(E.kurir).map(function(k){return E.kurir[k]}).sort(function(a,b){return b.n-a.n});
  var kc=[{k:'k',l:'Kota / Kabupaten',v:function(x){return x.k}},{k:'j',l:'Jenis',v:function(x){return x.jenis},f:function(x){return chip(x.jenis,x.jenis==='Kota'?'':'acc')},nw:1},{k:'n',l:'Paket',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},{k:'r',l:'Retur',al:'r',n:1,v:function(x){return x.ret},f:function(x){return x.ret?'<b>'+nf.format(x.ret)+'</b>':'-'}},{k:'p',l:'% sukses',al:'r',n:1,v:function(x){return x.done?x.rate:-1},f:function(x){return x.done?dec(x.rate*100)+'%':'-'}}];
  var uc=[{k:'k',l:'Kurir',v:function(x){return x.k}},{k:'n',l:'Paket',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},{k:'o',l:'Sukses',al:'r',n:1,v:function(x){return x.ok},f:function(x){return nf.format(x.ok)}},{k:'r',l:'Retur',al:'r',n:1,v:function(x){return x.ret},f:function(x){return x.ret?'<b>'+nf.format(x.ret)+'</b>':'-'}},
    {k:'p',l:'% sukses',al:'r',n:1,v:function(x){return x.ok+x.ret?x.ok/(x.ok+x.ret):0},f:function(x){return x.ok+x.ret?dec(x.ok/(x.ok+x.ret)*100)+'%':'-'}}];
  var rc=[{k:'t',l:'Tanggal',v:function(p){return p.tgl},f:function(p){return esc(fd(p.tgl))},nw:1},{k:'r',l:'No Resi',v:function(p){return p.resi},nw:1},{k:'p',l:'Pelanggan',v:function(p){return p.pelanggan}},{k:'u',l:'Kurir',v:function(p){return p.kurir}},{k:'c',l:'Catatan',v:function(p){return p.ket},dim:1}];
  var detail='<section class="card s12 pkp-detail"><div class="cardhead"><h2>'+esc(selN)+'</h2><span class="note">'+(E.tot?nf.format(E.tot)+' paket':'Belum ada paket')+'</span></div>'+
    (E.tot?'<div class="kpis" style="margin-bottom:14px">'+kpi('Diterima',nf.format(E.ok),'<span>'+(E.done?dec(E.rate*100)+'% dari selesai':'-')+'</span>')+kpi('Retur',nf.format(E.ret),'<span>'+(E.done?dec(E.rrate*100)+'% dari selesai':'-')+'</span>',E.ret>0)+kpi('Dalam perjalanan',nf.format(E.proses),'<span>Dikemas, Dikirim, Transit</span>')+kpi('Bermasalah',nf.format(E.bm),'<span>Perlu ditindak</span>',E.bm>0)+'</div>'+
    '<div class="grid"><div class="s6" style="overflow-x:auto"><h3 class="pkp-h">Per kota dan kabupaten</h3>'+table('pkpk',kc,kot,{nosort:true})+'</div><div class="s6" style="overflow-x:auto"><h3 class="pkp-h">Per kurir</h3>'+table('pkpu',uc,kur,{nosort:true})+'</div><div class="s12"><h3 class="pkp-h">Paket retur terbaru</h3>'+table('pkpr',rc,E.rets.slice().sort(function(a,b){return b.tgl-a.tgl}).slice(0,8),{nosort:true,empty:'Tidak ada retur.'})+'</div></div>':'<p class="empty">Belum ada paket ke provinsi ini pada periode terpilih.</p>')+'</section>';
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div>'+
    '<section class="card s12 pkp"><div class="cardhead ctl"><h2>Peta area pengiriman</h2><span class="actions">'+lvSeg+seg+'</span></div>'+puSeg+
    '<p class="readout" id="pkpRead" aria-live="polite" data-default="Arahkan kursor ke wilayah, klik untuk melihat rincian.">Arahkan kursor ke wilayah, klik untuk melihat rincian.</p>'+
    (lvl==='kota'?'<div class="kt-board">'+pkpBoard(C,mode,selN,pul)+'</div>':'<svg viewBox="0 0 '+Wt.toFixed(0)+' '+H.toFixed(0)+'" role="group" aria-label="Peta provinsi Indonesia">'+regLab+tiles+'</svg>')+lg+
    (lvl==='kota'?'<p class="hint" style="margin-top:8px">Batas wilayah kota dan kabupaten tidak tersedia, jadi tiap petak mewakili satu kota atau kabupaten, dikelompokkan per pulau dan provinsi. Klik petak untuk membuka rincian provinsinya. Tulis "Kota ..." atau "Kab. ..." di kolom Kota agar pengelompokan pasti; tanpa awalan, nama yang termasuk 98 kota di Indonesia dianggap Kota dan selainnya Kabupaten.</p>':'')+'<p class="hint" style="margin-top:8px">Peta memakai batas 38 provinsi; provinsi kecil (Jakarta, Banten, Yogyakarta, Bali) tanpa label di peta, klik wilayahnya atau pilih dari daftar peringkat. Persentase dihitung dari paket selesai (Diterima ditambah Retur). Provinsi diambil dari kolom Provinsi di Penjualan, atau dikenali dari nama kota tujuan. Data batas: Indonesia GeoJSON &amp; TopoJSON Maps (38 Provinces), lisensi CC BY 4.0, disederhanakan untuk tampilan.</p></section>'+
    '<section class="card s6"><h2>Retur tertinggi</h2><div class="pkp-rks">'+rl(worst,'r','crit')+'</div></section><section class="card s6"><h2>Sukses tertinggi</h2><div class="pkp-rks">'+rl(best,'s','ok')+'</div></section>'+detail+'</div>';
}
/* ---------- Form tanda tangan per transaksi ---------- */
var SHEET_DIV={Brand:'Marketing',Target:'Marketing',Iklan:'Marketing',Paket:'Monitoring Paket',Penjualan:'Finance',Piutang:'Finance',Kas:'Finance',Anggaran:'Finance',Pembelian:'Purchasing',PO:'Purchasing',Pemasok:'Purchasing',Stok:'Warehouse',Mutasi:'Warehouse',Jurnal:'Accounting',Akun:'Accounting',Aset:'Accounting',Pajak:'Tax'};
function fmtField(f,val){
  var t=f[2]||'str';
  if(val==null||val==='')return'-';
  if(t==='date')return fd(val);
  if(t==='num')return/\(Rp\)/.test(f[1])?rp(val):f[0]==='tarif'?String(val)+'%':nf.format(val);
  if(f[0]==='akun'&&EC&&/^\d+$/.test(String(val))){return String(val)+' '+accName(String(val))}
  if(f[0]==='kode'&&S.data.stok.some(function(s){return s.kode===val}))return val+' '+brgName(val);
  return String(val);
}
function buildForm(sheet,o){
  var c=EC[sheet],idf=o.no||o.faktur||o.kode||'',rep=R('form',c.t,'No. '+(idf||'-')+(o.tgl?' | '+fd(o.tgl):'')+(SHEET_DIV[sheet]?' | '+SHEET_DIV[sheet]:''));
  rep.divisi=SHEET_DIV[sheet]||'';
  var rows=c.f.map(function(f){return{c:[f[1],fmtField(f,o[f[0]])]}}).filter(function(r){return r.c[1]!=='-'});
  if(sheet==='Jurnal'){
    var ls=S.data.jurnal.filter(function(l){return l.no===o.no}),td=0,tk=0;
    rep.sections.push(SEC('Data jurnal',['Isian','Keterangan'],['l','l'],[2,6],[{c:['No Jurnal',o.no]},{c:['Tanggal',fd(o.tgl)]},{c:['Keterangan',o.ket||'-']}]));
    var lr=ls.map(function(l){td+=l.debit;tk+=l.kredit;return{c:[String(l.akun),accName(String(l.akun)),l.debit?fmtN(l.debit):'',l.kredit?fmtN(l.kredit):'']}});
    lr.push({c:['','Total',fmtN(td),fmtN(tk)],b:1,rule:1,fill:1});
    rep.sections.push(SEC('Rincian',['Akun','Nama akun','Debit (Rp)','Kredit (Rp)'],['l','l','r','r'],[1.2,4,2,2],lr));
  }else if(sheet==='Mutasi'&&o.no){
    var ms=S.data.mutasi.filter(function(m){return m.no===o.no});
    rep.sections.push(SEC('Rincian',['Isian','Keterangan'],['l','l'],[2,6],[{c:['No Dokumen',o.no]},{c:['Jenis',o.jenis]},{c:['Tanggal',fd(o.tgl)]}]));
    rep.sections.push(SEC('Rincian barang',['Barang','Gudang','Jenis','Qty','Keterangan'],['l','l','l','r','l'],[3.5,2,2,1,3],ms.map(function(m){return{c:[m.kode+' '+brgName(m.kode),m.gudang,m.jenis,fmtN(m.qty),m.ket||'']}})));
  }else if(sheet==='PO'&&o.no){
    var pl=S.data.po.filter(function(x){return x.no===o.no}),tv=0;
    rep.sections.push(SEC('Rincian',['Isian','Keterangan'],['l','l'],[2.4,5.6],[{c:['No PO',o.no]},{c:['Tanggal',fd(o.tgl)]},{c:['Pemasok',o.pemasok]},{c:['Perkiraan kirim',o.tglKirim?fd(o.tglKirim):'-']},{c:['Keterangan',o.ket||'-']}]));
    var pr=pl.map(function(x,i){var jm=x.qty*x.harga;tv+=jm;return{c:[String(i+1),x.kode+' '+brgName(x.kode),fmtN(x.qty),fmtN(x.harga),fmtN(jm),fmtN(x.diterima),x.status]}});
    pr.push({c:['','Total nilai pesanan','','',fmtN(tv),'',''],b:1,rule:1,fill:1});
    rep.sections.push(SEC('Rincian barang',['No','Barang','Qty','Harga (Rp)','Jumlah (Rp)','Diterima','Status'],['l','l','r','r','r','r','l'],[.7,3.6,1,1.8,2,1.2,2],pr));
  }else{
    rep.sections.push(SEC('',['Isian','Keterangan'],['l','l'],[2.4,5.6],rows));
    if(sheet==='Penjualan'||sheet==='Pembelian'){
      var t=sheet==='Penjualan'?o.total+salePpn(o,ppnEff(S.tax)):o.dpp+o.ppn;
      rep.sections.push(SEC('',['Ringkasan','Rp'],['l','r'],[5,3],[{c:[sheet==='Penjualan'?(o.kenaPpn==='Tidak'?'Total (tanpa PPN)':'Perkiraan total termasuk PPN'):'Total termasuk PPN',fmtN(Math.round(t))],b:1,fill:1}]));
    }
  }
  rep.sections.forEach(function(s){if(s.head[0]==='Isian'||s.head[0]==='Ringkasan'){s.lab=1;if(!s.heading&&s.head[0]==='Isian')s.heading='Rincian'}});
  var al=apLast(sheet,docRef(sheet,o,S.data[keyOf(sheet)].indexOf(o)));
  if(al)rep.notes.push('Status persetujuan: '+al.status+' ('+al.no+')'+(al.cat?'. Catatan: '+al.cat:'')+'.');
  rep.notes.push('Dicetak dari Dasbor Usaha, '+fd(TODAY)+'.');
  return rep;
}
async function printForm(sheet,i){
  var o=S.data[keyOf(sheet)][i];if(!o)return;
  if(sheet==='Penjualan'&&o.faktur)return printNota(o.faktur);
  var dl=await getDl();
  if(!dl){toast('Unduhan hanya tersedia saat halaman ini dibuka di Claude.',true);return}
  var name='form-'+sheet.toLowerCase()+'-'+String(o.no||o.faktur||o.kode||i+1).replace(/[^A-Za-z0-9_-]/g,'')+'.pdf',data;
  try{data=pdfFromReport(buildForm(sheet,o),apSignMeta(sheet,docRef(sheet,o,i)))}catch(e){toast('Form gagal disusun: '+shortMsg(e&&e.message),true);return}
  try{await dl.save({filename:name,data:data});toast('File siap: '+name)}
  catch(e){var c=e&&e.code;toast(c==='declined'?'Unduhan dibatalkan.':'Unduhan tidak bisa dilakukan di tampilan ini ('+(c||'galat')+').',c!=='declined')}
}

/* ---------- Persetujuan ---------- */
S.role=lsGet('dasbor.role','Staf');
function apReady(fid){
  if(!S.demo&&!S.idx.Persetujuan){fail(fid,'Sheet Persetujuan belum ada. Pilih "Siapkan sheet kosong" di Pengaturan > Database lebih dulu.');return false}
  return true;
}
function docRef(sheet,o,i){return String(o.no||o.faktur||o.kode||('Baris '+(i+1)))}
function apFor(sheet,ref){
  var l=S.data.persetujuan.filter(function(a){return a.dok===sheet&&a.ref===ref&&a.status!=='Ditolak'});
  return l.length?l[l.length-1]:null;
}
function apLast(sheet,ref){
  var l=S.data.persetujuan.filter(function(a){return a.dok===sheet&&a.ref===ref});
  return l.length?l[l.length-1]:null;
}
function apChip(a){
  if(!a)return chip('Belum diajukan','');
  return chip(a.status,a.status==='Disetujui'?'ok':a.status==='Ditolak'?'crit':'warn');
}
function ringkasDok(sheet,o){
  switch(sheet){
    case'Penjualan':return o.pelanggan+' - '+rp(o.total);
    case'Pembelian':return o.pemasok+' - '+rp(o.dpp+o.ppn);
    case'PO':return o.pemasok+' - '+rp(o.qty*o.harga);
    case'Mutasi':return o.jenis+' '+o.kode+' x '+nf.format(Math.abs(o.qty))+' di '+o.gudang;
    case'Jurnal':return o.ket+' - '+rp(sum(S.data.jurnal.filter(function(l){return l.no===o.no}),function(l){return l.debit}));
    case'Kas':return o.jenis+' '+rp(o.jumlah)+' - '+o.ket;
    case'Piutang':return o.pelanggan+' - '+rp(o.jumlah);
    case'Stok':return o.nama+' (stok '+nf.format(o.stok)+')';
    case'Aset':return o.nama+' - '+rp(o.harga);
    case'Pajak':return o.jenis+' - '+rp(o.jumlah);
    case'Anggaran':return o.akun+' - '+rp(o.jumlah);
    case'Iklan':return o.brand+' '+o.platform+' '+rp(o.spend);
    case'Target':return o.brand+' '+rp(o.jual);
    case'Brand':return o.nama;
    case'Paket':return o.resi+' - '+o.pelanggan+' ke '+o.tujuan;
    case'Pemasok':case'Akun':return o.nama;
  }
  return'';
}
function onAjukan(){
  if(!S.ed)return;
  var sheet=S.ed.sheet,o=S.ed.obj,ref=docRef(sheet,o,S.ed.i);
  if(sheet==='Persetujuan')return;
  if(!apReady('edForm'))return;
  var cur=apFor(sheet,ref);
  if(cur&&apAktif(cur))return fail('edForm','Dokumen ini sudah diajukan ('+cur.status+').');
  if(cur&&cur.status==='Disetujui')return fail('edForm','Dokumen ini sudah disetujui.');
  var no=nextNo(S.data.persetujuan,'no','APR-'+TODAY.getFullYear()+'-',4);
  commit('edForm',{appends:[['Persetujuan',[{tgl:TODAY,no:no,dok:sheet,ref:ref,divisi:SHEET_DIV[sheet]||'',ring:ringkasDok(sheet,o),oleh:S.signBuat||('Staf '+(SHEET_DIV[sheet]||'')),status:'Menunggu Manager',mgr:'',tglMgr:null,gm:'',tglGm:null,cat:''}]]],ok:'Diajukan sebagai '+no+'.',after:function(){closeEditor();toast('Diajukan ke Manager Operasional: '+no)}});
}
function apAct(act,no){
  var a=S.data.persetujuan.find(function(x){return x.no===no});
  if(!a||!apReady('apForm'))return;
  var cat=v('apCat').trim(),ups=[];
  if(act==='tolak'){
    if(!cat)return fail('apForm','Isi catatan alasan penolakan.');
    ups=[{sheet:'Persetujuan',obj:a,field:'status',value:'Ditolak'},{sheet:'Persetujuan',obj:a,field:'cat',value:cat}];
    if(curRole()==='Manager Operasional'){ups.push({sheet:'Persetujuan',obj:a,field:'mgr',value:S.signMgr||'Manager Operasional'},{sheet:'Persetujuan',obj:a,field:'tglMgr',value:TODAY})}
    else{ups.push({sheet:'Persetujuan',obj:a,field:'gm',value:S.signGm||'General Manager'},{sheet:'Persetujuan',obj:a,field:'tglGm',value:TODAY})}
  }else if(act==='setuju'){
    var sd=SENS_DOK.indexOf(a.dok)>=0,solo=sd&&getSet('gate.sens.level','Manager')!=='GM';
    if(!(curRole()==='Manager Operasional'||(sd&&curRole()==='General Manager'))||a.status!=='Menunggu Manager')return fail('apForm','Hanya Manager Operasional yang dapat menyetujui dokumen berstatus Menunggu Manager.');
    ups=[{sheet:'Persetujuan',obj:a,field:'status',value:solo?'Disetujui':'Menunggu GM'},{sheet:'Persetujuan',obj:a,field:'mgr',value:S.signMgr||'Manager Operasional'},{sheet:'Persetujuan',obj:a,field:'tglMgr',value:TODAY}];
    if(cat)ups.push({sheet:'Persetujuan',obj:a,field:'cat',value:cat});
  }else{
    if(curRole()!=='General Manager'||a.status!=='Menunggu GM')return fail('apForm','Hanya General Manager yang dapat mengetahui dokumen berstatus Menunggu GM.');
    ups=[{sheet:'Persetujuan',obj:a,field:'status',value:'Disetujui'},{sheet:'Persetujuan',obj:a,field:'gm',value:S.signGm||'General Manager'},{sheet:'Persetujuan',obj:a,field:'tglGm',value:TODAY}];
    if(cat)ups.push({sheet:'Persetujuan',obj:a,field:'cat',value:cat});
  }
  commit('apForm',{updates:ups,ok:(act==='tolak'?'Ditolak':act==='setuju'?'Disetujui Manager Operasional':'Diketahui General Manager')+': '+a.no+'.',after:function(){var e=$('apCat');if(e)e.value=''}});
}
function apCols(act){
  var c=[
    {k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No Pengajuan',v:function(x){return x.no},nw:1},
    {k:'dok',l:'Dokumen',v:function(x){return x.dok+x.ref},f:function(x){return esc(x.dok+' '+x.ref)},nw:1},{k:'div',l:'Divisi',v:function(x){return x.divisi}},
    {k:'ring',l:'Ringkasan',v:function(x){return x.ring}},{k:'oleh',l:'Diajukan oleh',v:function(x){return x.oleh},dim:1},
    {k:'st',l:'Status',v:function(x){return x.status},f:function(x){return apChip(x)},nw:1},
    {k:'mgr',l:'Manager Operasional',v:function(x){return x.tglMgr||0},f:function(x){return x.tglMgr?esc(x.mgr)+'<br><span class="dim">'+esc(fd(x.tglMgr))+'</span>':'-'}},
    {k:'gm',l:'General Manager',v:function(x){return x.tglGm||0},f:function(x){return x.tglGm?esc(x.gm)+'<br><span class="dim">'+esc(fd(x.tglGm))+'</span>':'-'}},
    {k:'cat',l:'Catatan',v:function(x){return x.cat},dim:1}
  ];
  if(act)c.push({k:'a',l:'',ns:1,v:function(){return 0},f:function(x){
    var b='';
    if((curRole()==='Manager Operasional'||(SENS_DOK.indexOf(x.dok)>=0&&curRole()==='General Manager'))&&x.status==='Menunggu Manager')b='<button type="button" class="btn sm primary" data-ap="setuju|'+esc(x.no)+'">Setujui</button> <button type="button" class="btn sm danger" data-ap="tolak|'+esc(x.no)+'">Tolak</button>';
    else if(curRole()==='General Manager'&&x.status==='Menunggu GM')b='<button type="button" class="btn sm primary" data-ap="tahu|'+esc(x.no)+'">Ketahui</button> <button type="button" class="btn sm danger" data-ap="tolak|'+esc(x.no)+'">Tolak</button>';
    else b='<span class="dim">'+esc(x.status==='Menunggu Manager'?'Menunggu Manager':'Menunggu GM')+'</span>';
    return b+' <button type="button" class="btn sm" data-apform="'+esc(x.no)+'">Form</button>';
  }});
  else c.push(editCol('Persetujuan'));
  return c;
}
function roleBar(){
  var A=access();if(A.mode==='ok'&&!A.admin)return'<p>Anda masuk sebagai <b>'+esc(A.nama)+'</b> ('+esc(A.peran)+'). Tombol persetujuan mengikuti peran ini.</p>';
  return'<div class="form-grid" style="max-width:640px">'+sel('apRole','Anda membuka sebagai','<option'+(S.role==='Staf'?' selected':'')+'>Staf</option><option'+(S.role==='Manager Operasional'?' selected':'')+'>Manager Operasional</option><option'+(S.role==='General Manager'?' selected':'')+'>General Manager</option>')+'</div>';
}
function viewAntrean(){
  var rows=S.data.persetujuan.filter(apAktif).sort(function(a,b){return a.tgl-b.tgl});
  var mine=rows.filter(function(a){return(S.role==='Manager Operasional'&&a.status==='Menunggu Manager')||(S.role==='General Manager'&&a.status==='Menunggu GM')});
  var cat=formCard('apForm','Catatan persetujuan',inp('apCat','Catatan (wajib bila menolak)','autocomplete="off"','wide'),null,'Isi sebelum menekan Setujui, Ketahui, atau Tolak. Kolom ini dipakai oleh tombol di tabel.','s12');
  return'<div class="grid"><section class="card s12"><h2>Peran</h2>'+roleBar()+'<p class="hint" style="margin-top:8px">Peran ini hanya pengatur tombol di halaman ini, bukan pengaman akses. Siapa pun yang bisa mengedit Google Sheets dapat mengubah sheet Persetujuan. Ajukan dokumen dari tombol Ubah di tabel mana pun, lalu Ajukan persetujuan.</p></section>'+
    '<section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> menunggu</span><span><b>'+mine.length+'</b> menunggu '+(curRole()==='Staf'?'persetujuan atasan':'tindakan Anda')+'</span><span>'+rows.filter(function(a){return a.status==='Menunggu Manager'}).length+' di Manager, '+rows.filter(function(a){return a.status==='Menunggu GM'}).length+' di General Manager</span></div>'+table('apAntrean',apCols(true),rows,{nosort:true,empty:'Tidak ada dokumen yang menunggu persetujuan.'})+'</section>'+cat+'</div>';
}
function viewRiwayat(){
  var r=range(),rows=S.data.persetujuan.filter(function(a){return inR(a.tgl,r)&&qmatch(a.no,a.dok,a.ref,a.ring,a.divisi,a.status)});
  var cnt=function(s){return rows.filter(function(a){return a.status===s}).length};
  return'<section class="card"><div class="sumline"><span><b>'+rows.length+'</b> pengajuan</span><span>'+cnt('Disetujui')+' disetujui</span><span>'+cnt('Ditolak')+' ditolak</span><span>'+(cnt('Menunggu Manager')+cnt('Menunggu GM'))+' menunggu</span><span>'+periodName()+'</span></div>'+table('apRiwayat',apCols(false),rows,{empty:'Belum ada pengajuan pada periode ini.'})+'</section>';
}
function apSignMeta(sheet,ref){
  var m=signMeta(),a=apFor(sheet,ref);
  if(a){
    m.sign.tglBuat=a.tgl?fd(a.tgl):'';
    if(a.tglMgr){m.sign.mgr=a.mgr||m.sign.mgr;m.sign.tglMgr=fd(a.tglMgr)}
    if(a.tglGm){m.sign.gm=a.gm||m.sign.gm;m.sign.tglGm=fd(a.tglGm)}
    if(a.oleh&&!m.sign.buat)m.sign.buat=a.oleh;
  }
  return m;
}

/* ---------- pencairan COD, saldo kurir, impor ---------- */
var pcCache={n:-1,a:null,m:null};
function pcByResi(){
  var a=S.data.pencairan||[];
  if(pcCache.a===a&&pcCache.n===a.length)return pcCache.m;
  var m={};a.forEach(function(x){m[String(x.resi).toLowerCase()]=x});
  pcCache={a:a,n:a.length,m:m};return m;
}
function pcFiltered(){
  var r=range(),km=kabMap(S.data.pencairan||[]);
  return pcIn(S.data,r[0],r[1]).filter(function(x){return(!S.fx.cs||x.cs===S.fx.cs)&&(!S.fx.kab||km[normKab(x.kab)]===S.fx.kab)&&qmatch(x.resi,x.penerima,x.kab,x.isi,x.cs,x.alamat)});
}
function cairEmpty(){
  return'<section class="card"><p class="empty">Belum ada data pencairan. Buka tab <a href="#pkimpor">Impor Data</a> untuk mengunggah file paket cair dan riwayat saldo KiriminAja.</p></section>';
}
function cairDayBuckets(days){
  if(!days.length)return[];
  var map={};days.forEach(function(e){map[e.k]=e});
  var a=days[0].d,b=days[days.length-1].d,span=diffDays(b,a);
  var out=[];
  if(span<=45){
    for(var d=new Date(a);d<=b;d=addDays(d,1)){var e=map[iso(d)];out.push({label:String(d.getDate()),tip:fd(d)+(e?' · '+e.n+' paket':''),v:e?e.bersih:0})}
  }else{
    var mm={};days.forEach(function(e){var k=e.d.getFullYear()+'-'+pad(e.d.getMonth()+1,2),o=mm[k]||(mm[k]={label:MONTHS[e.d.getMonth()].slice(0,3),tip:MONTHS[e.d.getMonth()]+' '+e.d.getFullYear(),v:0,n:0,k:k});o.v+=e.bersih;o.n+=e.n});
    Object.keys(mm).sort().forEach(function(k){mm[k].tip+=' · '+mm[k].n+' paket';out.push(mm[k])});
  }
  return out;
}
function viewPkCair(){
  if(!S.data.pencairan.length)return cairEmpty();
  var rows=pcFiltered(),st=pcStats(rows),T=st.t,pm=pcByResi(),pk=pcPaketMap(S.data),linked=rows.filter(function(x){return pk[String(x.resi).toLowerCase()]}).length;
  var kp='<div class="kpis">'+kpi('Paket cair',String(T.n),'<span>'+periodName()+'</span>')+kpi('Grand total COD',rpShort(T.total),'<span>Nilai tagihan ke pembeli</span>')+
    kpi('Potongan',rpShort(T.ongkir+T.fee),'<span>Ongkir '+rpShort(T.ongkir)+'</span><span>Biaya COD '+rpShort(T.fee)+'</span>')+
    kpi('Bersih diterima',rpShort(T.bersih),'<span>'+(T.total?dec(T.bersih/T.total*100)+'% dari grand total':'-')+'</span>')+
    kpi('Kirim ke cair',st.avgKC!=null?dec(st.avgKC)+' hari':'-','<span>Sampai ke cair '+(st.avgSC!=null?dec(st.avgSC)+' hari':'-')+'</span>')+
    kpi('Tertaut ke Paket',linked+' / '+T.n,'<span>Cocok lewat nomor resi</span>')+'</div>';
  function top(a,n,k){return a.slice(0,n).map(function(e,i){return{l:e.l,v:e[k||'n'],t:(k==='bersih'?rpShort(e.bersih)+' · ':'')+e.n+' paket',c:'var(--c'+(i%3+1)+')'}})}
  var cols=[
    {k:'tgl',l:'Tgl cair',v:function(x){return x.tglCair},f:function(x){return esc(fd(x.tglCair))},nw:1},
    {k:'resi',l:'No Resi',v:function(x){return x.resi},nw:1},
    {k:'pen',l:'Penerima',v:function(x){return x.penerima},f:function(x){return esc(x.penerima)+' <span class="dim">'+esc(x.kab)+'</span>'}},
    {k:'isi',l:'Isi paket',v:function(x){return x.isi},f:function(x){return esc(x.isi)}},
    {k:'cs',l:'CS',v:function(x){return x.cs},nw:1},
    {k:'tot',l:'Grand total',al:'r',n:1,v:function(x){return x.total},f:function(x){return rp(x.total)}},
    {k:'pot',l:'Potongan',al:'r',n:1,v:function(x){return x.ongkir+x.fee},f:function(x){return rp(x.ongkir+x.fee)}},
    {k:'bs',l:'Bersih',al:'r',n:1,v:function(x){return pcBersih(x)},f:function(x){return rp(pcBersih(x))}},
    {k:'hr',l:'Kirim→cair',al:'r',n:1,v:function(x){return x.tglKirim?diffDays(x.tglCair,x.tglKirim):-1},f:function(x){return x.tglKirim?diffDays(x.tglCair,x.tglKirim)+' hr':'-'}},
    {k:'pk',l:'Paket',ns:1,v:function(){return 0},f:function(x){var p=pk[String(x.resi).toLowerCase()];return p?'<button type="button" class="btn sm" data-act="pk-track" data-r="'+esc(x.resi)+'">Lacak</button>'+(p.faktur?' <span class="dim">'+esc(p.faktur)+'</span>':''):'<span class="dim">-</span>'}}
  ];
  return'<div class="grid"><div class="s12">'+kp+'</div>'+
    '<section class="card s8"><div class="cardhead"><h2>Pencairan bersih per '+(st.day.length&&diffDays(st.day[st.day.length-1].d,st.day[0].d)>45?'bulan':'hari')+'</h2><span class="note">Berdasarkan tanggal cair</span></div>'+(st.day.length?vchart(cairDayBuckets(st.day),{h:190,every:st.day.length>20?3:1,readout:'Total '+rp(T.bersih)}):'<p class="empty">Tidak ada pencairan pada periode ini.</p>')+'</section>'+
    '<section class="card s4"><div class="cardhead"><h2>Per CS</h2><span class="note">Bersih</span></div>'+hbars(top(st.cs,8,'bersih'),{empty:'Belum ada data.'})+'</section>'+
    '<section class="card s6"><div class="cardhead"><h2>Kabupaten teratas</h2><span class="note">Jumlah paket</span></div>'+hbars(top(st.kab,8),{empty:'Belum ada data.'})+'</section>'+
    '<section class="card s6"><div class="cardhead"><h2>Produk teratas</h2><span class="note">Jumlah paket</span></div>'+hbars(top(st.isi,8),{empty:'Belum ada data.'})+'</section>'+
    '<section class="card s12"><div class="cardhead ctl"><div class="sumline" style="margin:0"><span><b>'+rows.length+'</b> paket cair</span><span>Bersih <b>'+rp(T.bersih)+'</b></span></div>'+dlBtns('pencairan')+'</div><div style="margin-top:12px">'+table('pkcair',cols,rows,{empty:'Tidak ada paket cair pada filter ini.'})+'</div></section></div>';
}
function viewPkSaldo(){
  if(!S.data.saldok.length&&!S.data.pencairan.length)return cairEmpty();
  var r=range(),rows=skIn(S.data,r[0],r[1]),K=skStats(rows),T=K.t;
  var kp='<div class="kpis">'+kpi('Pencairan COD cair',rpShort(T.pencairan),'<span>'+T.nPencairan+' baris, termasuk menunggu</span>')+kpi('Menunggu cair',rpShort(T.pending),'<span>Status Pending</span>')+
    kpi('Cashback ongkir',rpShort(T.cashback),'<span>Cashback Shipping</span>')+kpi('Retur dan penyesuaian',rpShort(T.retur+T.penyesuaian,0),'<span>Retur '+rpShort(T.retur)+'</span><span>Penyesuaian '+rpShort(T.penyesuaian)+'</span>',T.retur+T.penyesuaian<0)+
    kpi('Penarikan saldo',rpShort(T.penarikan),'<span>Ke rekening bank</span>')+kpi('Saldo (Release)',rpShort(T.release),'<span>Semua mutasi berstatus Release</span>',T.release<0)+'</div>';
  var kc=[{k:'kat',l:'Kategori',v:function(x){return x.l}},{k:'n',l:'Baris',al:'r',n:1,v:function(x){return x.n},f:function(x){return String(x.n)}}].concat(SK_ST.map(function(s){return{k:'s'+s,l:s,al:'r',n:1,v:function(x){return x.st[s]||0},f:function(x){return x.st[s]?rp(x.st[s]):'<span class="dim">-</span>'}}}));
  var rc=pcRecon(S.data,r[0],r[1]),rcols=[
    {k:'d',l:'Tanggal',v:function(x){return x.d},f:function(x){return esc(fd(x.d))},nw:1},
    {k:'pn',l:'Paket di data cair',al:'r',n:1,v:function(x){return x.pn},f:function(x){return String(x.pn)}},
    {k:'pb',l:'Bersih data cair',al:'r',n:1,v:function(x){return x.pb},f:function(x){return x.pn?rp(x.pb):'<span class="dim">-</span>'}},
    {k:'sn',l:'Pencairan di saldo',al:'r',n:1,v:function(x){return x.sn},f:function(x){return String(x.sn)}},
    {k:'sv',l:'Nilai di saldo',al:'r',n:1,v:function(x){return x.sv},f:function(x){return x.sn?rp(x.sv):'<span class="dim">-</span>'}},
    {k:'cv',l:'Cakupan',al:'r',n:1,v:function(x){return x.sn?x.pn/x.sn:-1},f:function(x){return x.sn?Math.round(x.pn/x.sn*100)+'%':'-'}}];
  var pn=skPenarikan(S.data).filter(function(e){return inR(e.x.tgl,r)}),pcols=[
    {k:'d',l:'Tanggal',v:function(e){return e.x.tgl},f:function(e){return esc(fd(e.x.tgl))},nw:1},{k:'ref',l:'Referensi',v:function(e){return e.x.ref||e.x.ket},nw:1},
    {k:'n',l:'Nominal',al:'r',n:1,v:function(e){return-e.x.nom},f:function(e){return rp(-e.x.nom)}},
    {k:'st',l:'Status saldo',v:function(e){return e.x.st},nw:1},
    {k:'kas',l:'Di Kas dan Bank',v:function(e){return e.kas?1:0},f:function(e){return e.kas?chip('Tercatat '+fd(e.kas.tgl),'ok'):chip('Belum tercatat','warn')},nw:1}];
  return'<div class="grid"><div class="s12">'+kp+'</div>'+
    '<section class="card s12"><div class="cardhead"><h2>Mutasi per kategori dan status</h2><span class="note">'+periodName()+'</span></div>'+table('sk_kat',kc,K.kat,{nosort:true,empty:'Belum ada mutasi saldo. Impor file riwayat saldo di tab Impor Data.'})+'</section>'+
    '<section class="card s12"><div class="cardhead"><h2>Rekonsiliasi harian: data paket cair dan saldo KiriminAja</h2></div>'+table('sk_rc',rcols,rc,{empty:'Belum ada data pada periode ini.'})+
    '<p class="hint" style="margin-top:8px">Cakupan = jumlah paket di data cair dibanding jumlah baris Pencairan COD pada hari yang sama di saldo. Nilai per paket tidak dicocokkan karena saldo KiriminAja memakai potongan dan nomor OID sendiri, bukan nomor resi.</p></section>'+
    '<section class="card s12"><div class="cardhead"><h2>Penarikan saldo ke bank</h2></div>'+table('sk_pn',pcols,pn,{empty:'Tidak ada penarikan saldo pada periode ini.'})+
    '<p class="hint" style="margin-top:8px">Penarikan dicocokkan dengan kas masuk bernominal sama (selisih tanggal paling lama 5 hari). Yang belum tercatat bisa dicatat di Finance, menu Kas dan Bank.</p></section></div>';
}
var CAIR_SHEETS=['Pengiriman','Pencairan','SaldoKurir','Paket','Lacak'];
function impOpt(){return S.impOpt||(S.impOpt={post:true,akun:'1200',stok:true})}
function impPlan(){
  var o=impOpt(),items=(S.imp&&S.imp.items)||[],fPc=[],fSk=[],pgIn_=[],pgUp=[],pgFresh=[],pgOver={};
  items.forEach(function(x){
    if(x.err)return;
    if(x.kind==='Pencairan')fPc=fPc.concat(x.fresh);
    else if(x.kind==='SaldoKurir')fSk=fSk.concat(x.fresh);
    else if(x.kind==='Pengiriman'){pgFresh=pgFresh.concat(x.fresh);pgUp=pgUp.concat(x.upd);x.all.forEach(function(r){pgOver[pgKey(r)]=r})}
  });
  var D=S.data,D2={stok:D.stok,paket:D.paket,penjualan:D.penjualan,piutang:D.piutang,jurnal:D.jurnal,mutasi:D.mutasi,kas:D.kas,pencairan:D.pencairan.concat(fPc),saldok:D.saldok.concat(fSk)};
  var allPg=D.pengiriman.map(function(r){return pgOver[pgKey(r)]||r}).concat(pgFresh);
  var pp=pgPlan(D.paket,allPg,D2.pencairan,TODAY),pl=planPosting(D2,allPg,{post:o.post,akunNon:o.akun,newPaket:pp.add,nameOf:accName,year:TODAY.getFullYear(),stok:o.stok!==false});
  var A=pl.appends,apps=[['Pengiriman',pgFresh],['Pencairan',fPc],['SaldoKurir',fSk],['Paket',pp.add.concat(A.Paket)],['Lacak',pp.lac],['Penjualan',A.Penjualan],['Piutang',A.Piutang],['Kas',A.Kas],['Jurnal',A.Jurnal],['Mutasi',A.Mutasi]].filter(function(a){return a[1].length});
  var upds=[];
  pgUp.forEach(function(e){e.ch.forEach(function(c){upds.push({sheet:'Pengiriman',obj:e.obj,field:c[0],value:c[1]})})});
  pp.upd.forEach(function(e){upds.push({sheet:'Paket',obj:e.obj,field:e.field,value:e.value})});
  pl.updates.forEach(function(e){upds.push(e)});
  var jf=jualFillPlan(D,allPg);jf.ups.forEach(function(e){upds.push(e)});
  return{nFill:jf.n,apps:apps,upds:upds,pp:pp,pl:pl,st:pl.stats,nPg:pgFresh.length,nPgUp:pgUp.length,nPc:fPc.length,nSk:fSk.length};
}
function planText(P){
  var s=P.st,t=[];
  if(P.nPg)t.push(P.nPg+' baris rekap pengiriman');if(P.nPgUp)t.push(P.nPgUp+' status pengiriman diperbarui');
  if(P.nPc)t.push(P.nPc+' paket cair');if(P.nSk)t.push(P.nSk+' mutasi saldo');
  if(P.nFill)t.push('rincian '+P.nFill+' faktur diisi dari data master');
  var pb=P.pp.add.length+P.pl.appends.Paket.length;if(pb)t.push(pb+' paket baru');
  var pu=P.pp.upd.filter(function(e){return e.field==='status'}).length;if(pu)t.push(pu+' status paket diperbarui');
  if(s.jual)t.push(s.jual+' penjualan ('+rp(s.jualNilai)+') masuk jurnal');if(s.stokFaktur)t.push('stok dipotong '+nf.format(s.stokQty)+' pcs dari '+s.stokFaktur+' faktur');if(s.cair)t.push(s.cair+' pencairan ('+rp(s.cairNilai)+' bersih, potongan '+rp(s.potongan)+') masuk jurnal');
  return t.join(', ');
}
function viewPkImpor(){
  var imp=S.imp&&S.imp.items||[],miss=S.conn.state==='ok'&&CAIR_SHEETS.some(function(n){return S.missing.indexOf(n)>=0}),o=impOpt();
  var P=impPlan(),jl=P.pl.appends.Jurnal.length,work=P.apps.length||P.upds.length;
  var last=function(a,f){var m=null;a.forEach(function(x){if(x[f]&&(!m||x[f]>m))m=x[f]});return m};
  var plan=work?'<section class="card s12"><h2>Rencana penyimpanan</h2><div class="sumline" style="margin-top:10px"><span>'+esc(planText(P)||'-')+'</span></div>'+(function(){var w=P.st.why,t=[];if(w.noResi)t.push(w.noResi+' baris tanpa nomor resi tidak dibaca');if(w.off)t.push(w.off+' paket tidak dijadikan penjualan karena opsi otomatis dimatikan');if(P.st.belum)t.push(P.st.belum+' paket belum Diterima: penjualannya sudah dicatat, sedangkan piutang, kas, dan jurnal pendapatan menyusul otomatis setelah paket Diterima (stok sudah dipotong bila paket berstatus terkirim)');return t.length?'<p class="hint" style="margin-top:8px"><b>Catatan:</b> '+esc(t.join('; '))+'.</p>':''})()+(P.st.stokTanpa&&P.st.stokTanpa.length?'<p class="hint" style="margin-top:8px"><b>'+P.st.stokTanpa.length+' penjualan tidak cocok dengan barang di sheet Stok</b>, jadi stoknya tidak dipotong. Samakan nama atau kode barang di Stok dengan isi paket. Contoh: '+P.st.stokTanpa.slice(0,5).map(function(z){return esc(z.faktur+' ('+String(z.isi||'-').slice(0,40)+')')}).join('; ')+(P.st.stokTanpa.length>5?', dan lainnya':'')+'.</p>':'')+
    '<div class="kpis" style="margin-top:12px">'+kpi('Penjualan baru',String(P.st.jual),'<span>'+rpShort(P.st.jualNilai)+'</span>')+kpi('Pencairan diposting',String(P.st.cair),'<span>Bersih '+rpShort(P.st.cairNilai)+'</span>')+kpi('Potongan ongkir dan COD',rpShort(P.st.potongan),'<span>Ke akun 6400</span>')+kpi('Baris jurnal',String(jl),'<span>'+(o.post?'Akan dibuat':'Posting dimatikan')+'</span>')+kpi('COD selesai belum cair',String(P.st.lewat),'<span>Tetap di piutang 1300</span>')+'</div></section>':'';
  var form=formCard('impForm','Impor rekap pengiriman, pencairan, dan saldo',
    '<label class="wide" for="impFiles">File (.xlsx atau .csv), boleh beberapa sekaligus<input id="impFiles" type="file" multiple accept=".xlsx,.csv"></label>'+
    '<fieldset class="wide chks"><legend>Posting ke jurnal</legend><label class="chk"><input type="checkbox" id="impPost"'+(o.post?' checked':'')+'> Otomatis buat penjualan, piutang, dan jurnal untuk paket selesai, lalu jurnal pencairan untuk yang sudah cair</label><label class="chk"><input type="checkbox" id="impStok"'+(o.stok!==false?' checked':'')+'> Potong stok barang otomatis (isi paket dicocokkan dengan kode atau nama barang di Stok, jurnal HPP ikut dibuat)</label></fieldset>'+
    sel('impAkun','Akun penerimaan dan ongkir untuk penjualan Non-COD',cashOptions().replace('value="'+o.akun+'"','value="'+o.akun+'" selected'),'wide'),
    work?'Simpan':'Simpan',
    'Dikenali otomatis: Data Pengiriman (kolom RESI, STATUS, NILAI BARANG, TAGIHAN), Export KiriminAja (ID, AWB, Pencairan COD), DATA PAKET CAIR, Riwayat Saldo, serta format massal JNE: Data Pengiriman JNE (kolom RESI, HARGA COD, ONGKOS KIRIM, STATUS TRANSAKSI) dan Data Pencairan JNE (CNOTE NO, COD AMT, NET AWB AMT). Untuk JNE, unggah Data Pengiriman lebih dulu agar nama pelanggan terisi. Status paket diperbarui lewat nomor resi. Baris yang sudah ada dilewati, jadi file yang sama aman diimpor ulang, dan file baru dengan status yang lebih baru memperbarui status. File dibaca di browser Anda dan hanya dikirim ke Google Sheets Anda. Tanpa file baru, tombol Simpan tetap memposting data yang belum masuk jurnal.','s12');
  var prev=imp.length?'<section class="card s12"><h2>Hasil baca file</h2>'+table('imp',[
    {k:'f',l:'File',v:function(x){return x.name}},{k:'j',l:'Jenis',v:function(x){return x.kind==='Pencairan'?(x.src==='K'?'Uang COD (laporan kurir)':x.src==='J'?'Pencairan COD JNE':'Paket cair'):x.kind==='SaldoKurir'?'Saldo kurir':x.kind==='Pengiriman'?(x.src==='E'?'Export KiriminAja':x.src==='J'?'Pengiriman JNE (CSS)':'Data pengiriman'):'-'},nw:1},
    {k:'t',l:'Dibaca',al:'r',n:1,v:function(x){return x.total||0},f:function(x){return x.err?'':String(x.total)}},{k:'b',l:'Baru',al:'r',n:1,v:function(x){return x.fresh?x.fresh.length:0},f:function(x){return x.err?'':'<b>'+x.fresh.length+'</b>'}},
    {k:'u',l:'Diperbarui',al:'r',n:1,v:function(x){return x.upd?x.upd.length:0},f:function(x){return x.err?'':String(x.upd?x.upd.length:0)}},
    {k:'d',l:'Sudah ada',al:'r',n:1,v:function(x){return x.dupe||0},f:function(x){return x.err?'':String(x.dupe)}},{k:'s',l:'Catatan',v:function(x){return x.err||''},f:function(x){return x.err?'<span class="chip crit">'+esc(x.err)+'</span>':(x.skipped?'<span class="chip crit">'+esc(x.skipped+' baris dilewati')+'</span> <span class="dim">lihat rincian di bawah</span>':'<span class="chip ok">Siap disimpan</span>')}}
  ],imp,{nosort:true})+'</section>':'';

  var detail=imp.filter(function(x){return!x.err&&((x.skips&&x.skips.length)||(x.sameList&&x.sameList.length))}).map(function(x){
    function rowsT(arr,h){var L=arr.slice(0,300);return'<div class="tbl"><table><thead><tr>'+h.map(function(c){return'<th class="ns">'+c+'</th>'}).join('')+'</tr></thead><tbody>'+L.map(function(z){return'<tr>'+(z.baris!==undefined?'<td class="n">'+z.baris+'</td>':'')+'<td>'+esc(z.id||'-')+'</td><td>'+esc(z.alasan)+'</td><td class="dim">'+esc(z.isi||'')+'</td></tr>'}).join('')+'</tbody></table></div>'+(arr.length>300?'<p class="hint">Menampilkan 300 pertama dari '+arr.length+'.</p>':'')}
    var h='<section class="card s12"><h2>Rincian: '+esc(x.name)+'</h2>';
    if(x.skips&&x.skips.length)h+='<h3 style="margin:10px 0 4px">Baris tidak terbaca ('+x.skips.length+')</h3><p class="hint">Baris ini tidak dimasukkan. Perbaiki di file (nomor baris sesuai nomor baris di Excel) lalu unggah ulang.</p>'+rowsT(x.skips,['Baris','ID / Resi','Alasan','Isi baris']);
    if(x.sameList&&x.sameList.length)h+='<h3 style="margin:14px 0 4px">Tidak diperbarui ('+x.sameList.length+')</h3><p class="hint">Baris ini sudah ada dan tidak ada perubahan, jadi tidak ditulis ulang.</p>'+rowsT(x.sameList,['ID / Resi','Alasan','Keterangan']);
    return h+'</section>'}).join('');
  var cnt=[['Rekap pengiriman',S.data.pengiriman,'tglKirim'],['Paket cair',S.data.pencairan,'tglCair'],['Mutasi saldo',S.data.saldok,'tgl']].map(function(e){return'<span>'+e[0]+' <b>'+e[1].length+'</b> baris'+(last(e[1],e[2])?' · terakhir '+esc(fd(last(e[1],e[2]))):'')+'</span>'}).join('');
  var st='<section class="card s12"><h2>Data yang sudah tersimpan</h2><div class="sumline" style="margin-top:10px">'+cnt+'</div>'+
    (miss?'<div class="actions" style="margin-top:12px"><button type="button" class="btn primary" data-act="mk-cair"'+(S.busy?' disabled':'')+'>Buat sheet yang belum ada</button><span class="hint">Sheet Pengiriman, Pencairan, SaldoKurir, Paket, dan Lacak dibuat berisi judul kolom saja, tanpa menyentuh sheet lain.</span></div>':'')+'</section>';
  return'<div class="grid">'+(nxColMissing('Pengiriman')?nxColBanner('Pengiriman','Alamat, kecamatan, provinsi, dan kode pos dari file platform disimpan di kolom baru sheet Pengiriman, lalu dipakai untuk mengisi rincian faktur.'):'')+(nxColMissing('Penjualan')?nxColBanner('Penjualan','Rincian faktur (sales, divisi, alamat, metode bayar, ekspedisi) memakai kolom opsional di sheet Penjualan.'):'')+form+plan+prev+detail+tgFixCard()+custCard()+st+'</div>';
}
async function onImpFiles(files){
  var items=[];
  for(var i=0;i<files.length;i++){
    var f=files[i],rows;
    try{rows=/\.csv$/i.test(f.name)?parseCsv(await f.text()):await readXlsx(await f.arrayBuffer())}
    catch(e){items.push({name:f.name,err:String(e&&e.message||e)});continue}
    var kind=detectKind(rows);
    if(!kind){items.push({name:f.name,err:'Format tidak dikenali. Butuh kolom RESI dan TGL CAIR, RESI dan NILAI BARANG, AWB dan Pencairan COD, Tanggal, Keterangan, Kategori, Nominal, format JNE (RESI dan HARGA COD, CNOTE NO dan NET AWB AMT), atau laporan Uang COD kurir (No Resi, Nominal COD, Dana COD Bersih).'});continue}
    if(kind==='PengirimanG'||kind==='PengirimanE'||kind==='PengirimanJ'){
      var pg=kind==='PengirimanE'?parsePengirimanE(rows):kind==='PengirimanJ'?parsePengirimanJ(rows):parsePengirimanG(rows),up=pgUpsert(S.data.pengiriman,pg.objs);
      items.push({name:f.name,kind:'Pengiriman',src:kind==='PengirimanE'?'E':kind==='PengirimanJ'?'J':'G',total:pg.objs.length,all:pg.objs,fresh:up.fresh,upd:up.upd,dupe:up.same,sameList:up.sameList,skips:pg.skips||[],skipped:pg.skipped});continue;
    }
    var pk=kind==='PencairanK',pj=kind==='PencairanJ'||pk;if(pj)kind='Pencairan';
    var pr=pk?parsePencairanK(rows):pj?parsePencairanJ(rows):kind==='Pencairan'?parsePencairan(rows):parseSaldo(rows),dd=pcDedupe(kind,S.data[kind==='Pencairan'?'pencairan':'saldok'],pr.objs);
    items.push({name:f.name,src:pk?'K':pj?'J':'',kind:kind,total:pr.objs.length,fresh:dd.fresh,upd:[],dupe:dd.dupe,sameList:dd.dupeList||[],skips:[],skipped:pr.skipped});
  }
  S.imp={items:items};S.msg.impForm=null;renderView();
}
async function onImpor(){
  var P=impPlan();
  if(!P.apps.length&&!P.upds.length)return fail('impForm',S.imp?'Tidak ada perubahan baru untuk disimpan.':'Tidak ada yang perlu diposting. Pilih file lebih dulu.');
  if(!S.demo){
    var need={};P.apps.forEach(function(a){need[a[0]]=1});P.upds.forEach(function(u){need[u.sheet]=1});
    var miss=Object.keys(need).filter(function(n){return n!=='Lacak'&&n!=='Paket'&&n!=='Penjualan'&&n!=='Piutang'&&n!=='Kas'&&n!=='Jurnal'&&!S.idx[n]});
    if(P.apps.some(function(a){return a[0]==='Paket'})&&!S.idx.Paket)miss.push('Paket');
    if(miss.length)return fail('impForm','Sheet '+miss.join(', ')+' belum ada. Klik "Buat sheet yang belum ada" di bawah, lalu simpan lagi.');
    if(P.st.jual>0&&S.idx.Penjualan&&S.idx.Penjualan.kenaPpn===undefined)return fail('impForm','Sheet Penjualan belum punya kolom "Kena PPN". Tambahkan judul kolom itu di sebelah kanan kolom Status (baris 1), muat ulang data, lalu simpan lagi.');
  }
  (function(){
    var nm=[];(S.imp&&S.imp.items||[]).forEach(function(it){(it.all||it.fresh||[]).forEach(function(o){if(o&&o.sumber){nm.push(o.sumber==='Data Pengiriman'?(o.eks||''):o.sumber)}})});
    var nw=agregatorBaru(S.data,nm);
    if(nw.length&&(S.demo||S.idx.Agregator))P.apps.push(['Agregator',nw]);
  })();
  var txt='Tersimpan: '+planText(P)+'.';
  await commit('impForm',{appends:P.apps,updates:P.upds,ok:txt});
  if(S.msg.impForm&&!S.msg.impForm.err){S.imp=null;pcCache={n:-1,a:null,m:null};renderView();setMsg('impForm',txt,false)}
}
var PGST_CHIP={Diterima:'ok',Transit:'',Dikirim:'',Dikemas:'',Bermasalah:'warn',Retur:'crit'};
function viewPkPlg(){
  if(!S.data.pengiriman.length)return'<section class="card"><p class="empty">Belum ada rekap pengiriman. Buka tab <a href="#pkimpor">Impor Data</a> untuk mengunggah Data Pengiriman atau Export KiriminAja.</p></section>';
  var r=range(),res=kirimPlg(S.data,r[0],r[1],S.q),T=res.tot;
  var kp='<div class="kpis">'+kpi('Pelanggan',nf.format(T.pelanggan),'<span>'+periodName()+'</span>')+kpi('Pengiriman',nf.format(T.n),'<span>'+nf.format(T.qty)+' unit</span>')+kpi('Nilai barang',rpShort(T.nilai),'<span>'+T.selesai+' selesai diterima</span>')+
    kpi('COD cair (bersih)',rpShort(T.cairNom),'<span>'+T.cair+' paket</span>')+kpi('COD belum cair',rpShort(T.belumNom),'<span>'+T.belum+' paket</span>',T.belum>0)+'</div>';
  var cols=[{k:'nama',l:'Pelanggan',v:function(g){return g.nama},f:function(g){return esc(g.nama)+(g.kab?' <span class="dim">'+esc(g.kab)+'</span>':'')}},
    {k:'n',l:'Kirim',al:'r',n:1,v:function(g){return g.n},f:function(g){return String(g.n)}},
    {k:'nilai',l:'Nilai barang',al:'r',n:1,v:function(g){return g.nilai},f:function(g){return rp(g.nilai)}},
    {k:'sel',l:'Selesai',al:'r',n:1,v:function(g){return g.selesai},f:function(g){return String(g.selesai)}},
    {k:'rm',l:'Retur / masalah',al:'r',n:1,v:function(g){return g.retur+g.masalah},f:function(g){var a=g.retur+g.masalah;return a?chip(String(a),'crit'):'<span class="dim">0</span>'}},
    {k:'cair',l:'Cair bersih',al:'r',n:1,v:function(g){return g.cairNom},f:function(g){return g.cair?rp(g.cairNom)+' <span class="dim">'+g.cair+'×</span>':'<span class="dim">-</span>'}},
    {k:'belum',l:'Belum cair',al:'r',n:1,v:function(g){return g.belumNom},f:function(g){return g.belum?chip(rp(g.belumNom),'crit'):'<span class="dim">-</span>'}},
    {k:'last',l:'Terakhir kirim',v:function(g){return g.last},f:function(g){return esc(fd(g.last))},nw:1}];
  var top=res.list.slice(0,8).map(function(g,i){return{l:g.nama,v:g.nilai,t:rpShort(g.nilai)+' · '+g.n+' kirim',c:'var(--c'+(i%3+1)+')'}});
  return'<div class="grid"><div class="s12">'+kp+'</div>'+
    '<section class="card s12"><div class="cardhead"><h2>Pelanggan terbesar</h2><span class="note">Menurut nilai barang</span></div>'+hbars(top,{empty:'Belum ada data.'})+'</section>'+
    '<section class="card s12"><div class="cardhead ctl"><div class="sumline" style="margin:0"><span><b>'+res.list.length+'</b> pelanggan</span><span>Nilai <b>'+rp(T.nilai)+'</b></span></div>'+dlBtns('kirimplg')+'</div><div style="margin-top:12px">'+table('pkplg',cols,res.list,{empty:'Tidak ada pelanggan pada filter ini.'})+'</div></section></div>';
}
function viewPkKirim(){
  if(!S.data.pengiriman.length)return'<section class="card"><p class="empty">Belum ada rekap pengiriman. Buka tab <a href="#pkimpor">Impor Data</a> untuk mengunggah Data Pengiriman atau Export KiriminAja.</p></section>';
  var r=range(),M=pgMaps(S.data),pk=pcPaketMap(S.data);
  var rows=pgIn(S.data,r[0],r[1]).filter(function(x){return(!S.fx.cs||x.cs===S.fx.cs)&&(!S.fx.stp||x.stPaket===S.fx.stp)&&qmatch(x.resi,x.id,x.penerima,x.kab,x.isi,x.cs)});
  var st=pgStats(rows,M),T=st.t;
  var kp='<div class="kpis">'+kpi('Pengiriman',String(T.n),'<span>'+periodName()+'</span>')+kpi('Nilai barang',rpShort(T.nilai),'<span>'+T.selesai+' selesai diterima</span>')+
    kpi('COD sudah cair',String(T.cair),'<span>Bersih '+rpShort(T.cairNom)+'</span>')+kpi('COD menunggu cair',String(T.tunggu),'<span>'+rpShort(T.tungguNom)+'</span>')+
    kpi('COD selesai belum cair',String(T.belum),'<span>'+rpShort(T.belumNom)+'</span>',T.belum>0)+kpi('Retur dan bermasalah',String(T.retur+T.masalah),'<span>Retur '+T.retur+' · Bermasalah '+T.masalah+'</span>',T.retur+T.masalah>0)+'</div>';
  var cols=[
    {k:'tgl',l:'Tgl kirim',v:function(x){return x.tglKirim},f:function(x){return esc(fd(x.tglKirim))},nw:1},
    {k:'resi',l:'No Resi',v:function(x){return x.resi},nw:1},
    {k:'pen',l:'Penerima',v:function(x){return x.penerima},f:function(x){return esc(x.penerima)+' <span class="dim">'+esc(x.kab)+'</span>'}},
    {k:'isi',l:'Isi paket',v:function(x){return x.isi},f:function(x){return esc(x.isi)+(x.qty>1?' <span class="dim">×'+x.qty+'</span>':'')}},
    {k:'cs',l:'CS',v:function(x){return x.cs},nw:1},{k:'jn',l:'Jenis',v:function(x){return x.jenis},nw:1},
    {k:'nl',l:'Nilai',al:'r',n:1,v:function(x){return x.jenis==='COD'&&x.cod?x.cod:x.nilai},f:function(x){return rp(x.jenis==='COD'&&x.cod?x.cod:x.nilai)}},
    {k:'st',l:'Status',v:function(x){return x.stPaket},f:function(x){return chip(x.stPaket||x.status,PGST_CHIP[x.stPaket]||'')},nw:1},
    {k:'cr',l:'Pencairan',v:function(x){return pgCair(x,M).k},f:function(x){var c=pgCair(x,M),cls={cair:'ok',tunggu:'warn',belum:'crit',retur:'crit',masalah:'warn',na:'',jalan:''}[c.k];return chip(c.t,cls)},nw:1},
    {k:'pk',l:'Faktur',ns:1,v:function(){return 0},f:function(x){var p=pk[String(x.resi).toLowerCase()];return p?'<button type="button" class="btn sm" data-act="pk-track" data-r="'+esc(x.resi)+'">Lacak</button>'+(p.faktur?' <span class="dim">'+esc(p.faktur)+'</span>':''):'<span class="dim">-</span>'}}
  ];
  function bars(a,k,n){return a.slice(0,n||8).map(function(e,i){return{l:e.l,v:e[k||'n'],t:(k==='nilai'?rpShort(e.nilai)+' · ':'')+e.n+' pengiriman',c:'var(--c'+(i%3+1)+')'}})}
  return'<div class="grid"><div class="s12">'+kp+'</div>'+
    '<section class="card s4"><div class="cardhead"><h2>Per status</h2></div>'+hbars(bars(st.st),{empty:'Belum ada data.'})+'</section>'+
    '<section class="card s4"><div class="cardhead"><h2>Per CS</h2><span class="note">Nilai barang</span></div>'+hbars(bars(st.cs,'nilai'),{empty:'Belum ada data.'})+'</section>'+
    '<section class="card s4"><div class="cardhead"><h2>Per sumber</h2></div>'+hbars(bars(st.src),{empty:'Belum ada data.'})+'</section>'+
    '<section class="card s12"><div class="cardhead ctl"><div class="sumline" style="margin:0"><span><b>'+rows.length+'</b> pengiriman</span><span>Nilai <b>'+rp(T.nilai)+'</b></span></div>'+dlBtns('pengiriman')+'</div><div style="margin-top:12px">'+table('pkkirim',cols,rows,{empty:'Tidak ada pengiriman pada filter ini.'})+'</div></section></div>';
}
async function makeCairSheets(){
  if(S.busy)return;
  S.busy=true;renderSource();renderView();
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    var meta=payloadOf(await call(m,'get_spreadsheet',{spreadsheetId:S.sheetId,fields:['sheets.properties.title']}));
    var titles=((meta&&meta.sheets)||[]).map(function(s){return s.properties&&s.properties.title}).filter(Boolean);
    var add=CAIR_SHEETS.filter(function(n){return!titles.some(function(t){return norm(t)===norm(n)})});
    if(add.length)await call(m,'update_spreadsheet',{spreadsheetId:S.sheetId,requests:add.map(function(n){return{addSheet:{properties:{title:n}}}})});
    for(var i=0;i<add.length;i++)await writeChunks(m,add[i],rowsFor(add[i],[]));
    toast('Sheet '+(add.join(', ')||'yang diperlukan')+' siap.');
  }catch(e){toast((isAmbiguous(e)?'Hasil belum pasti, periksa sheet. ':'')+errMsg(e),true)}
  finally{S.busy=false}
  await loadAll(true);
}

/* ---------- Pengajuan anggaran ---------- */
var PA_SHEETS=['Pengajuan','PengajuanItem'];
function paMissing(){return!S.demo&&(!S.idx.Pengajuan||!S.idx.PengajuanItem)}
function paReady(fid){
  if(paMissing()){fail(fid,'Sheet Pengajuan dan PengajuanItem belum ada. Tekan "Buat sheet pengajuan" di atas halaman ini.');return false}
  return true;
}
function paSetupCard(){
  if(S.demo||!paMissing())return'';
  return'<section class="card s12"><h2>Sheet pengajuan belum ada</h2><p class="hint">Menu ini memakai dua sheet di Google Sheets Anda: <b>Pengajuan</b> (satu baris per pengajuan) dan <b>PengajuanItem</b> (satu baris per barang atau jasa).</p><div class="actions" style="margin-top:10px"><button type="button" class="btn primary" data-act="mk-pa"'+(S.busy?' disabled':'')+'>Buat sheet pengajuan</button></div></section>';
}
async function makePaSheets(){
  if(S.busy)return;
  S.busy=true;renderSource();renderView();
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    var meta=payloadOf(await call(m,'get_spreadsheet',{spreadsheetId:S.sheetId,fields:['sheets.properties.title']}));
    var titles=((meta&&meta.sheets)||[]).map(function(s){return s.properties&&s.properties.title}).filter(Boolean);
    var add=PA_SHEETS.filter(function(n){return!titles.some(function(t){return norm(t)===norm(n)})});
    if(add.length)await call(m,'update_spreadsheet',{spreadsheetId:S.sheetId,requests:add.map(function(n){return{addSheet:{properties:{title:n}}}})});
    for(var i=0;i<add.length;i++)await writeChunks(m,add[i],rowsFor(add[i],[]));
    toast('Sheet pengajuan siap.');
  }catch(e){toast((isAmbiguous(e)?'Hasil belum pasti, periksa sheet. ':'')+errMsg(e),true)}
  finally{S.busy=false}
  await loadAll(true);renderAll();
}
function paRole(){
  var A=access();
  if(A.mode==='ok'&&!A.admin){var p=A.peran;if(p==='Head Finance, Accounting & Tax')return'Head FAT';return p==='Staf Accounting'?'Accounting':p==='Staf Finance'?'Finance':(p==='Manager Operasional'||p==='General Manager')?p:'Staf'}
  return'Admin';
}
function paCan(step){
  var r=paRole();if(r==='Admin')return true;
  return step==='periksa'?(r==='Accounting'||r==='Head FAT'):step==='setuju'?r==='Manager Operasional':step==='tahu'?r==='General Manager':step==='cair'?(r==='Finance'||r==='Head FAT'):false;
}
function paNama(step){
  var A=access(),own=(A.mode==='ok'&&!A.admin&&A.nama)?A.nama:'';
  if(own)return own;
  var fb=step==='setuju'?(S.signMgr||'Manager Operasional'):step==='tahu'?(S.signGm||'General Manager'):step==='periksa'?(S.signAcc||'Accounting'):(S.signFin||'Finance');
  return(A.mode==='ok'&&A.nama)?A.nama:fb;
}
function paDivDef(){
  var A=access();if(A.mode!=='ok')return'';
  var MP={'Supervisor Sales & Marketing':'Marketing','Head Finance, Accounting & Tax':'Finance','Admin Warehouse':'Warehouse','CS Deal Maker':'Penjualan','CRM':'Penjualan','CS DL':'Penjualan'};var d=MP[A.peran]||String(A.peran||'').replace(/^Staf /,'');return PA_DIV.indexOf(d)>=0?d:'';
}
var PA_STEP={'Menunggu Accounting':'Accounting','Menunggu Manager':'Manager Operasional','Menunggu GM':'General Manager'};
function paChip(h){
  var c=paCair(S.data,h),l=c.label;
  return chip(l,l==='Selesai cair'||l==='Disetujui'?'ok':l==='Ditolak'?'crit':l==='Siap dicairkan'||l==='Sebagian cair'?'warn':'');
}
function paLineHtml(n){
  function f(c,l,inner){return'<label class="pf '+c+'"><span>'+l+'</span>'+inner+'</label>'}
  return'<div class="pal"><span class="pan">'+n+'</span>'+
    f('pfD','Deskripsi Barang / Jasa','<input class="paD" placeholder="Deskripsi barang / jasa" aria-label="Deskripsi Barang / Jasa" autocomplete="off">')+
    f('pfQ','Qty','<input class="paQ" type="number" min="0" step="any" placeholder="Qty" aria-label="Qty">')+
    f('pfH','Harga Satuan (Rp)','<input class="paH" type="number" min="0" step="1" placeholder="Harga satuan" aria-label="Harga Satuan (Rp)">')+
    '<div class="pf pfT"><span>Total Biaya (Rp)</span><output class="paT">0</output></div>'+
    f('pfW','Tanggal Dibutuhkan','<input class="paW" type="date" aria-label="Tanggal Dibutuhkan">')+
    f('pfM','Manfaat','<input class="paM" placeholder="Manfaat" aria-label="Manfaat" autocomplete="off">')+
    '<button type="button" class="btn sm" data-act="pa-rm" aria-label="Hapus baris">Hapus</button></div>';
}
function paLinesHtml(){
  return'<div class="pablock"><div class="pah"><span>No</span><span>Deskripsi Barang / Jasa</span><span>Qty</span><span>Harga Satuan (Rp)</span><span>Total Biaya (Rp)</span><span>Tanggal Dibutuhkan</span><span>Manfaat</span><span></span></div><div id="paLines">'+paLineHtml(1)+'</div><div class="polact"><button type="button" class="btn sm" data-act="pa-add">+ Tambah barang / jasa</button><b id="paTot" class="dim"></b></div></div>';
}
function paRead(){
  return[].slice.call(document.querySelectorAll('#paLines .pal')).map(function(r,i){
    var q=+r.querySelector('.paQ').value,hs=r.querySelector('.paH').value.trim(),h=hs===''?NaN:Math.round(+hs);
    return{n:i+1,d:r.querySelector('.paD').value.trim(),q:q,h:h,t:(q>0&&h>=0)?Math.round(q*h):0,w:r.querySelector('.paW').value,m:r.querySelector('.paM').value.trim(),el:r};
  });
}
function updatePaTot(){
  var L=paRead(),tot=0;
  L.forEach(function(x){x.el.querySelector('.paT').textContent=nf.format(x.t);x.el.querySelector('.pan').textContent=x.n;tot+=x.t});
  var el=$('paTot');if(el)el.textContent=L.length+' item · Total Biaya '+rp(tot);
}
function viewPaBuat(){
  var no=nextNo(S.data.pengajuan,'no','PA-'+TODAY.getFullYear()+'-',4),dd=paDivDef();
  var A=access(),nm=(A.mode==='ok'&&A.nama)?A.nama:'';
  var form=formCard('paForm','Form pengajuan anggaran',
    inp('paNo','No Pengajuan (otomatis)','readonly value="'+esc(no)+'"')+inp('paTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+
    sel('paDiv','Divisi','<option value="">Pilih divisi</option>'+PA_DIV.map(function(d){return'<option'+(d===dd?' selected':'')+'>'+esc(d)+'</option>'}).join(''))+
    inp('paPem','Pemohon','required autocomplete="off" value="'+esc(nm)+'"')+
    paLinesHtml(),
    'Ajukan','Satu pengajuan bisa berisi beberapa barang atau jasa. Nomor pengajuan dibuat otomatis dan total biaya dijumlahkan otomatis. Alur: diperiksa Accounting, disetujui Manager Operasional, diketahui General Manager, lalu dicairkan Finance.','s12');
  var mine=S.data.pengajuan.slice().sort(function(a,b){return b.tgl-a.tgl}).slice(0,6);
  var cols=[{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No Pengajuan',v:function(x){return x.no},nw:1},{k:'dv',l:'Divisi',v:function(x){return x.divisi}},
    {k:'tot',l:'Total biaya',al:'r',n:1,v:function(x){return paTotal(paItems(S.data,x.no))},f:function(x){return rp(paTotal(paItems(S.data,x.no)))}},{k:'st',l:'Status',v:function(x){return x.status},f:paChip,nw:1}];
  return'<div class="grid">'+paSetupCard()+form+'<section class="card s12"><h2>Pengajuan terbaru</h2>'+table('paRecent',cols,mine,{nosort:true,empty:'Belum ada pengajuan.'})+'</section></div>';
}
function onPa(){
  var tgl=pdate(v('paTgl')),dv=v('paDiv'),pem=v('paPem').trim(),L=paRead();
  if(!tgl||!dv||!pem)return fail('paForm','Lengkapi tanggal, divisi, dan pemohon.');
  if(!paReady('paForm'))return;
  for(var i=0;i<L.length;i++){
    var x=L[i],n='baris '+x.n;
    if(!x.d)return fail('paForm','Deskripsi pada '+n+' belum diisi.');
    if(!(x.q>0))return fail('paForm','Qty pada '+n+' harus lebih dari 0.');
    if(!(x.h>=0))return fail('paForm','Harga satuan pada '+n+' belum diisi.');
    if(!pdate(x.w))return fail('paForm','Tanggal dibutuhkan pada '+n+' belum diisi.');
  }
  var no=nextNo(S.data.pengajuan,'no','PA-'+TODAY.getFullYear()+'-',4);
  var h={no:no,tgl:tgl,divisi:dv,pemohon:pem,status:'Menunggu Accounting',periksa:'',tglPeriksa:null,setuju:'',tglSetuju:null,tahu:'',tglTahu:null,pencair:'',tglCair:null,cat:''};
  var rows=L.map(function(x){return{no:no,item:x.n,desk:x.d,qty:x.q,harga:x.h,total:x.t,tglButuh:pdate(x.w),manfaat:x.m,tglCair:null,noCair:'',pencair:''}});
  commit('paForm',{appends:[['Pengajuan',[h]],['PengajuanItem',rows]],ok:'Pengajuan '+no+' ('+L.length+' item, '+rp(sum(L,function(x){return x.t}))+') dibuat dan menunggu pemeriksaan Accounting.',after:function(){S.paSel=no}});
}
function paSteps(h){
  var S4=[['Diajukan',h.pemohon,h.tgl,1],['Diperiksa Accounting',h.periksa,h.tglPeriksa,!!h.tglPeriksa],['Disetujui Manager Operasional',h.setuju,h.tglSetuju,!!h.tglSetuju],['Mengetahui General Manager',h.tahu,h.tglTahu,!!h.tglTahu],['Dicairkan Finance',h.pencair,h.tglCair,!!h.tglCair]];
  return'<ol class="pasteps">'+S4.map(function(s){return'<li class="'+(s[3]?'done':'')+'"><b>'+esc(s[0])+'</b><span>'+(s[3]?esc(s[1]||'-')+(s[2]?' · '+esc(fd(s[2])):''):'Belum')+'</span></li>'}).join('')+'</ol>';
}
function paDetail(h){
  var it=paItems(S.data,h.no),c=paCair(S.data,h);
  var cols=[{k:'i',l:'No',v:function(x){return x.item},nw:1},{k:'d',l:'Deskripsi Barang / Jasa',v:function(x){return x.desk}},{k:'q',l:'Qty',al:'r',n:1,v:function(x){return x.qty},f:function(x){return nf.format(x.qty)}},
    {k:'h',l:'Harga Satuan',al:'r',n:1,v:function(x){return x.harga},f:function(x){return rp(x.harga)}},{k:'t',l:'Total Biaya',al:'r',n:1,v:function(x){return x.total},f:function(x){return rp(x.total)}},
    {k:'w',l:'Tgl Dibutuhkan',v:function(x){return x.tglButuh||0},f:function(x){return x.tglButuh?esc(fd(x.tglButuh)):'-'},nw:1},{k:'m',l:'Manfaat',v:function(x){return x.manfaat}},
    {k:'c',l:'Pencairan',v:function(x){return paCairAmt(x)},f:function(x){var a=paCairAmt(x);return x.noCair&&a>=x.total-0.5?chip('Cair '+fd(x.tglCair),'ok')+' <span class="dim">'+esc(x.noCair)+'</span>':a>0?chip('Sebagian '+rp(a),'warn')+'<br><span class="dim">sisa '+rp(x.total-a)+'</span>':'<span class="dim">Belum</span>'}},{k:'cf',l:'Catatan Finance',v:function(x){return paCatTxt(x)},f:function(x){return esc(paCatTxt(x)||'-')}}];
  return'<section class="card s12"><div class="cardhead ctl"><h2>'+esc(h.no)+' · '+esc(h.divisi)+'</h2><div class="actions"><button type="button" class="btn sm primary" data-pa="print|'+esc(h.no)+'">Cetak form PDF</button><button type="button" class="btn sm" data-pa="lihat|'+esc(h.no)+'">Tutup</button></div></div>'+
    '<div class="sumline"><span>'+paChip(h)+'</span><span><b>'+c.n+'</b> item</span><span>Total <b>'+rp(c.total)+'</b></span><span>Cair <b>'+rp(c.totalCair)+'</b></span><span>Sisa <b>'+rp(c.sisa)+'</b></span></div>'+paSteps(h)+
    (nxColMissing('Pengajuan')?nxColBanner('Pengajuan','Catatan per tahap (Accounting, Manager, GM) memakai kolom baru di sheet Pengajuan.'):'')+table('paDet'+h.no,cols,it,{nosort:true,empty:'Tidak ada item.'})+paNotesBox(h)+'</section>';
}
var PA_NOTE={periksa:['catAcc','Catatan Accounting (pemeriksa)','periksa','tglPeriksa'],setuju:['catMgr','Catatan Manager Operasional','setuju','tglSetuju'],tahu:['catGm','Catatan General Manager','tahu','tglTahu']};
function paNotesBox(h){
  var items=Object.keys(PA_NOTE).map(function(k){var n=PA_NOTE[k],t=h[n[0]];return t?'<div class="clitem"><b>'+esc(n[1])+'</b><small>'+esc([h[n[2]],h[n[3]]?fd(h[n[3]]):''].filter(Boolean).join(' · '))+'</small><p>'+esc(t)+'</p></div>':''}).join('');
  if(!items&&h.cat&&(h.status==='Ditolak'||!PA_NOTE.periksa[0]||true))items='<div class="clitem"><b>Catatan</b><p>'+esc(h.cat)+'</p></div>';
  var s=paNextStep(h.status),act='';
  if(s&&paCan(s)){var lbl=s==='periksa'?'Periksa':s==='setuju'?'Setujui':'Ketahui';
    act='<div class="pacat" id="paCatDForm"><label for="paCatD" class="pacat-l">'+esc(PA_NOTE[s][1])+'<small>Wajib diisi bila menolak</small></label><textarea id="paCatD" rows="4" maxlength="900" placeholder="Tulis hasil pemeriksaan atau alasan. Catatan ini tampil di bawah rincian pengajuan."></textarea><div class="pacat-a"><button type="button" class="btn danger" data-pa="tolak|'+esc(h.no)+'">Tolak</button><button type="button" class="btn primary" data-pa="'+s+'|'+esc(h.no)+'">'+lbl+' pengajuan</button></div><p class="msg" data-for="paCatForm"></p></div>'}
  return'<div class="clbox" style="margin-top:12px"><div class="signh">Catatan pemeriksaan</div>'+(items||'<p class="dim">Belum ada catatan.</p>')+act+'</div>';
}
function paNoteUps(h,step,text){
  var u=[{sheet:'Pengajuan',obj:h,field:'cat',value:text}],n=PA_NOTE[step],ix=S.idx&&S.idx.Pengajuan;
  if(S.demo||(ix&&ix[n[0]]!==undefined))u.push({sheet:'Pengajuan',obj:h,field:n[0],value:text});
  return u;
}
function paActBtns(h){
  var st=h.status,s=paNextStep(st),b='';
  if(s){
    var lbl=s==='periksa'?'Periksa':s==='setuju'?'Setujui':'Ketahui';
    if(paCan(s))b='<button type="button" class="btn sm primary" data-pa="'+s+'|'+esc(h.no)+'">'+lbl+'</button> <button type="button" class="btn sm danger" data-pa="tolak|'+esc(h.no)+'">Tolak</button> ';
    else b='<span class="dim">Menunggu '+esc(PA_STEP[st])+'</span> ';
  }
  return b+'<button type="button" class="btn sm" data-pa="lihat|'+esc(h.no)+'">Rincian</button> <button type="button" class="btn sm" data-pa="print|'+esc(h.no)+'">Cetak</button>';
}
function viewPaDaftar(){
  var r=range(),all=S.data.pengajuan,rows=all.filter(function(h){return inR(h.tgl,r)&&qmatch(h.no,h.divisi,h.pemohon,h.status,paItems(S.data,h.no).map(function(x){return x.desk}).join(' '))}).sort(function(a,b){return b.tgl-a.tgl||(a.no<b.no?1:-1)});
  var cnt=function(s){return all.filter(function(h){return h.status===s}).length};
  var role=paRole(),mine=all.filter(function(h){var s=paNextStep(h.status);return s&&paCan(s)}).length;
  var kp='<div class="kpis">'+kpi('Menunggu Accounting',String(cnt('Menunggu Accounting')),'<span>Diperiksa dulu</span>')+kpi('Menunggu Manager',String(cnt('Menunggu Manager')),'<span>Manager Operasional</span>')+kpi('Menunggu GM',String(cnt('Menunggu GM')),'<span>General Manager</span>')+
    kpi('Disetujui',String(cnt('Disetujui')),'<span>Siap atau sedang dicairkan</span>')+kpi('Menunggu tindakan Anda',String(mine),'<span>'+(role==='Admin'?'Admin dapat bertindak di semua tahap':esc(role))+'</span>',mine>0)+'</div>';
  var cols=[{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No Pengajuan',v:function(x){return x.no},nw:1},{k:'dv',l:'Divisi',v:function(x){return x.divisi}},{k:'pm',l:'Pemohon',v:function(x){return x.pemohon},dim:1},
    {k:'n',l:'Item',al:'r',n:1,v:function(x){return paItems(S.data,x.no).length},f:function(x){return String(paItems(S.data,x.no).length)}},
    {k:'tot',l:'Total biaya',al:'r',n:1,v:function(x){return paTotal(paItems(S.data,x.no))},f:function(x){return rp(paTotal(paItems(S.data,x.no)))}},
    {k:'st',l:'Status',v:function(x){return x.status},f:paChip,nw:1},
    {k:'cr',l:'Cair',al:'r',n:1,v:function(x){return paCair(S.data,x).totalCair},f:function(x){var c=paCair(S.data,x);return c.cair?rp(c.totalCair)+' <span class="dim">('+c.cair+'/'+c.n+')</span>':'<span class="dim">-</span>'}},
    {k:'a',l:'',ns:1,v:function(){return 0},f:paActBtns}];
  var sel0=S.paSel&&all.find(function(h){return h.no===S.paSel});
  var cat=formCard('paCatForm','Catatan',inp('paCat','Catatan (wajib bila menolak)','autocomplete="off"','wide'),null,'Isi sebelum menekan Tolak. Pada Periksa, Setujui, dan Ketahui, catatan bersifat opsional.','s12');
  return'<div class="grid">'+paSetupCard()+'<div class="s12">'+kp+'</div>'+(sel0?paDetail(sel0):'')+
    '<section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> pengajuan</span><span>Nilai <b>'+rp(sum(rows.filter(function(h){return h.status!=='Ditolak'}),function(h){return paTotal(paItems(S.data,h.no))}))+'</b></span><span>'+periodName()+'</span></div>'+table('paDaftar',cols,rows,{nosort:true,empty:'Belum ada pengajuan pada periode ini.'})+'</section>'+cat+'</div>';
}
function paAct(act,no){
  var h=S.data.pengajuan.find(function(x){return x.no===no});if(!h)return;
  if(act==='lihat'){S.paSel=S.paSel===no?'':no;renderView();return}
  if(act==='print'){paPrint(no);return}
  if(!paReady('paCatForm'))return;
  var cat=(($('paCatD')||$('paCat')||{value:''}).value||'').trim(),s=paNextStep(h.status),ups=[];
  if(!s)return fail('paCatForm','Pengajuan '+no+' sudah tidak dalam tahap persetujuan.');
  if(act==='tolak'){
    if(!paCan(s))return fail('paCatForm','Pengajuan ini menunggu '+PA_STEP[h.status]+'.');
    if(!cat)return fail('paCatForm','Isi catatan alasan penolakan.');
    ups=[{sheet:'Pengajuan',obj:h,field:'status',value:'Ditolak'}].concat(paNoteUps(h,s,'Ditolak oleh '+paNama(s)+' ('+PA_STEP[h.status]+'): '+cat));
  }else{
    if(act!==s)return fail('paCatForm','Tahap pengajuan ini adalah '+PA_STEP[h.status]+'.');
    if(!paCan(s))return fail('paCatForm','Hanya '+PA_STEP[h.status]+' yang dapat melakukan tahap ini.');
    var nm=paNama(s);
    if(s==='periksa')ups=[{sheet:'Pengajuan',obj:h,field:'status',value:patSkipMgr(h)?'Disetujui':'Menunggu Manager'},{sheet:'Pengajuan',obj:h,field:'periksa',value:nm},{sheet:'Pengajuan',obj:h,field:'tglPeriksa',value:TODAY}];
    else if(s==='setuju')ups=[{sheet:'Pengajuan',obj:h,field:'status',value:patSkipGm(h)?'Disetujui':'Menunggu GM'},{sheet:'Pengajuan',obj:h,field:'setuju',value:nm},{sheet:'Pengajuan',obj:h,field:'tglSetuju',value:TODAY}];
    else ups=[{sheet:'Pengajuan',obj:h,field:'status',value:'Disetujui'},{sheet:'Pengajuan',obj:h,field:'tahu',value:nm},{sheet:'Pengajuan',obj:h,field:'tglTahu',value:TODAY}];
    var fin=(s==='periksa'&&patSkipMgr(h))||(s==='setuju'&&patSkipGm(h));
    if(fin&&!cat)cat='Selesai di tahap '+PA_STEP[h.status]+' (nominal di bawah batas jenjang persetujuan).';
    if(cat)ups=ups.concat(paNoteUps(h,s,cat));
  }
  commit('paCatForm',{updates:ups,ok:(act==='tolak'?'Ditolak':act==='periksa'?'Diperiksa Accounting'+(patSkipMgr(h)?', nominal di bawah batas sehingga siap dicairkan Finance':''):act==='setuju'?'Disetujui Manager Operasional'+(patSkipGm(h)?', nominal di bawah batas GM sehingga siap dicairkan Finance':''):'Diketahui General Manager, siap dicairkan Finance')+': '+no+'.',after:function(){var e=$('paCat');if(e)e.value=''}});
}
function paOpenItems(){
  var ok={};S.data.pengajuan.forEach(function(h){if(h.status==='Disetujui')ok[h.no]=h});
  return S.data.pengajuanItem.filter(function(x){return ok[x.no]&&!x.noCair&&paCairAmt(x)<x.total-0.5}).map(function(x){return{h:ok[x.no],x:x}});
}
function paSelRead(){
  return[].slice.call(document.querySelectorAll('#paCairForm .pck:checked')).map(function(c){return c.value});
}
function paSisa(x){return Math.max(0,x.total-paCairAmt(x))}
function paNomEl(k){return document.querySelector('#paCairForm .pnom[data-k="'+String(k).replace(/"/g,'')+'"]')}
function paNomRead(k,x){var el=paNomEl(k),n=el&&el.value!==''?Math.round(+el.value):paSisa(x);return isNaN(n)?0:n}
function paRwParse(x){return String(x.rwCair||'').split(';').filter(Boolean).map(function(s){var a=s.split('|');return{tgl:pdate(a[0]),no:a[1],nom:+a[2]||0,oleh:a[3]||'',cat:a[4]||'',catAll:a[5]||''}})}
function paCl(t,n){return String(t==null?'':t).replace(/[|;\r\n]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n||200)}
function paCatTxt(x){return paRwParse(x).map(function(r){return[r.cat,r.catAll&&'('+r.catAll+')'].filter(Boolean).join(' ')}).filter(Boolean).join(' | ')}
function paRiwayat(){
  var hm={};S.data.pengajuan.forEach(function(h){hm[h.no]=h});var out=[];
  S.data.pengajuanItem.forEach(function(x){
    var rw=paRwParse(x);
    if(rw.length)rw.forEach(function(r){out.push({tgl:r.tgl,pc:r.no,no:x.no,item:x.item,desk:x.desk,nom:r.nom,total:x.total,oleh:r.oleh,cat:r.cat,catAll:r.catAll,divisi:(hm[x.no]||{}).divisi||''})});
    else if(x.noCair)out.push({tgl:x.tglCair,pc:x.noCair,no:x.no,item:x.item,desk:x.desk,nom:x.total,total:x.total,oleh:x.pencair,divisi:(hm[x.no]||{}).divisi||''});
  });
  return out;
}
function updatePaSel(){
  var el=$('paSelTot');if(!el)return;
  var keys=paSelRead(),t=0,m={};paOpenItems().forEach(function(e){m[e.x.no+'|'+e.x.item]=e.x});
  keys.forEach(function(k){if(m[k])t+=paNomRead(k,m[k])});
  el.textContent=keys.length?keys.length+' item terpilih · '+rp(t):'Belum ada item dipilih';
}
function viewPaCair(){
  var open=paOpenItems(),can=paCan('cair'),divs={};
  open.forEach(function(e){(divs[e.h.divisi||'Tanpa divisi']=divs[e.h.divisi||'Tanpa divisi']||[]).push(e)});
  var names=Object.keys(divs).sort();
  var paid=paRiwayat();
  var hmap={};S.data.pengajuan.forEach(function(h){hmap[h.no]=h});
  // ringkasan per divisi
  var sm={};S.data.pengajuan.filter(function(h){return h.status==='Disetujui'}).forEach(function(h){var d=h.divisi||'Tanpa divisi',o=sm[d]||(sm[d]={d:d,n:0,tot:0,cair:0});o.n++;paItems(S.data,h.no).forEach(function(x){o.tot+=x.total;o.cair+=paCairAmt(x)})});
  var scols=[{k:'d',l:'Divisi',v:function(x){return x.d}},{k:'n',l:'Pengajuan disetujui',al:'r',n:1,v:function(x){return x.n},f:function(x){return String(x.n)}},{k:'t',l:'Nilai disetujui',al:'r',n:1,v:function(x){return x.tot},f:function(x){return rp(x.tot)}},{k:'c',l:'Sudah cair',al:'r',n:1,v:function(x){return x.cair},f:function(x){return rp(x.cair)}},{k:'s',l:'Sisa belum cair',al:'r',n:1,v:function(x){return x.tot-x.cair},f:function(x){return rp(x.tot-x.cair)}}];
  var sums=Object.keys(sm).sort().map(function(k){return sm[k]});
  var totOpen=sum(open,function(e){return e.x.total});
  var secs=names.map(function(d){
    var L=divs[d].sort(function(a,b){return(a.x.tglButuh||0)-(b.x.tglButuh||0)||(a.x.no<b.x.no?-1:1)||a.x.item-b.x.item}),sub=sum(L,function(e){return e.x.total});
    return'<section class="card s12 pacd" data-d="'+esc(d)+'"><div class="cardhead ctl"><h2>'+esc(d)+'</h2><span class="note">'+L.length+' item · '+rp(sub)+' belum cair</span>'+(can?'<label class="chk"><input type="checkbox" data-act="pa-all" data-d="'+esc(d)+'"> Pilih semua divisi ini</label>':'')+'</div>'+
      '<div class="tbl"><table><thead><tr>'+(can?'<th class="ns" scope="col">Cair</th>':'')+'<th class="ns" scope="col">Deskripsi Barang / Jasa</th><th class="ns" scope="col">Pengajuan</th><th class="ns r" scope="col">Qty</th><th class="ns r" scope="col">Total Biaya</th><th class="ns r" scope="col">Sisa belum cair</th>'+(can?'<th class="ns r" scope="col">Nominal cair (Rp)</th><th class="ns" scope="col">Catatan Finance</th>':'')+'<th class="ns" scope="col">Dibutuhkan</th><th class="ns" scope="col">Manfaat</th></tr></thead><tbody>'+
      L.map(function(e){var k=e.x.no+'|'+e.x.item;return'<tr>'+(can?'<td><input type="checkbox" class="pck" value="'+esc(k)+'" aria-label="Cairkan '+esc(e.x.desk)+'"></td>':'')+'<td>'+esc(e.x.desk)+'</td><td class="nw">'+esc(e.x.no)+' <span class="dim">#'+e.x.item+'</span></td><td class="r n">'+nf.format(e.x.qty)+'</td><td class="r n">'+rp(e.x.total)+'</td><td class="r n">'+rp(paSisa(e.x))+(paCairAmt(e.x)>0?'<br><small class="dim">sudah cair '+rp(paCairAmt(e.x))+'</small>':'')+'</td>'+(can?'<td class="r"><input class="pnom" type="number" min="1" max="'+paSisa(e.x)+'" step="1" data-k="'+esc(k)+'" value="'+paSisa(e.x)+'" aria-label="Nominal cair '+esc(e.x.desk)+'" style="width:130px;text-align:right"></td><td><input class="pcat" type="text" maxlength="200" data-k="'+esc(k)+'" placeholder="Catatan untuk item ini" aria-label="Catatan Finance '+esc(e.x.desk)+'" autocomplete="off" style="min-width:190px"></td>':'')+'<td class="nw">'+(e.x.tglButuh?esc(fd(e.x.tglButuh)):'-')+'</td><td class="dim">'+esc(e.x.manfaat)+'</td></tr>'}).join('')+'</tbody></table></div></section>';
  }).join('');
  var pcols=[{k:'tc',l:'Tgl cair',v:function(x){return x.tgl||0},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'pc',l:'No Pencairan',v:function(x){return x.pc},nw:1},{k:'no',l:'Pengajuan',v:function(x){return x.no},nw:1},{k:'dv',l:'Divisi',v:function(x){return x.divisi}},
    {k:'d',l:'Deskripsi',v:function(x){return x.desk}},{k:'t',l:'Total biaya',al:'r',n:1,v:function(x){return x.total},f:function(x){return rp(x.total)}},{k:'nm',l:'Nominal cair',al:'r',n:1,v:function(x){return x.nom},f:function(x){return rp(x.nom)+(x.nom<x.total-0.5?'<br><small class="dim">sebagian</small>':'')}},{k:'o',l:'Dicairkan oleh',v:function(x){return x.oleh},dim:1},{k:'ci',l:'Catatan Finance (item)',v:function(x){return x.cat||''},f:function(x){return esc(x.cat||'-')}},{k:'ca',l:'Catatan pencairan',v:function(x){return x.catAll||''},f:function(x){return esc(x.catAll||'-')}}];
  var bar=can?'<div class="pacat" style="background:var(--surface)"><label for="paCairCat" class="pacat-l">Catatan Finance untuk pencairan ini (keseluruhan)<small>Opsional. Tampil di Riwayat pencairan dan pada form pengajuan.</small></label><textarea id="paCairCat" rows="3" maxlength="400" placeholder="Contoh: Dicairkan via transfer BCA, sisanya menunggu invoice vendor."></textarea></div><div class="pabar"><b id="paSelTot">Belum ada item dipilih</b><button class="btn primary" type="submit"'+(S.busy?' disabled':'')+'>Cairkan item terpilih</button></div>':'<p class="hint">Hanya Finance (atau Admin) yang dapat mencairkan. Anda dapat melihat daftar tunggu pencairan di sini.</p>';
  var m=S.msg.paCairForm;
  return'<div class="grid">'+paSetupCard()+(nxColMissing('PengajuanItem')?nxColBanner('PengajuanItem','Pencairan sebagian (nominal cair) memakai kolom baru di sheet PengajuanItem.'):'')+
    '<section class="card s12"><div class="cardhead"><h2>Pencairan bertahap</h2><span class="note">Pengajuan berstatus Disetujui</span></div><div class="sumline"><span><b>'+open.length+'</b> item belum cair</span><span>Nilai <b>'+rp(totOpen)+'</b></span><span><b>'+names.length+'</b> divisi</span></div>'+
    '<p class="hint">Item dikelompokkan per divisi dari semua pengajuan yang sudah disetujui dan diurutkan menurut tanggal dibutuhkan. Centang item yang dicairkan terlebih dahulu, lalu tekan Cairkan. Sisanya tetap menunggu untuk tahap berikutnya.</p>'+(sums.length?table('paSum',scols,sums,{nosort:true}):'')+'</section>'+
    '<form id="paCairForm" data-form="paCairForm" class="s12 paform">'+(secs||'<section class="card s12"><p class="empty">Tidak ada item yang menunggu pencairan.</p></section>')+(names.length?bar:'')+'<p class="msg'+(m&&m.err?' err':'')+'" data-for="paCairForm" style="margin-top:8px">'+esc(m?m.t:'')+'</p></form>'+
    '<section class="card s12"><div class="cardhead"><h2>Riwayat pencairan</h2><span class="note">'+paid.length+' pencairan · '+rp(sum(paid,function(x){return x.nom}))+'</span></div>'+table('paPaid',pcols,paid.sort(function(a,b){return(b.tgl||0)-(a.tgl||0)}),{nosort:true,empty:'Belum ada pencairan.'})+'</section></div>';
}
function onPaCair(){
  if(!paCan('cair'))return fail('paCairForm','Hanya Finance atau Admin yang dapat mencairkan.');
  if(!paReady('paCairForm'))return;
  var keys=paSelRead();if(!keys.length)return fail('paCairForm','Centang minimal satu item.');
  var map={};paOpenItems().forEach(function(e){map[e.x.no+'|'+e.x.item]=e});
  var sel0=keys.map(function(k){return{k:k,e:map[k]}}).filter(function(z){return z.e});
  if(!sel0.length)return fail('paCairForm','Item yang dipilih sudah tidak tersedia. Muat ulang halaman.');
  if(!S.demo&&(!S.idx.PengajuanItem||S.idx.PengajuanItem.sudahCair===undefined||S.idx.PengajuanItem.rwCair===undefined))return fail('paCairForm','Kolom "Sudah Cair" dan "Riwayat Cair" belum ada di sheet PengajuanItem. Tekan "Tambah kolom otomatis" di halaman ini.');
  var bad='';
  sel0.forEach(function(z){var sisa=paSisa(z.e.x),n=paNomRead(z.k,z.e.x);z.n=n;if(!(n>0))bad=bad||'Nominal "'+z.e.x.desk+'" harus lebih dari 0.';else if(n>sisa+0.5)bad=bad||'Nominal "'+z.e.x.desk+'" melebihi sisa ('+rp(sisa)+').'});
  if(bad)return fail('paCairForm',bad);
  var catAll=paCl(($('paCairCat')||{value:''}).value,400);
  var pool=[];S.data.pengajuanItem.forEach(function(x){if(x.noCair)pool.push({n:x.noCair});paRwParse(x).forEach(function(r){if(r.no)pool.push({n:r.no})})});
  var no=nextNo(pool,'n','PC-'+TODAY.getFullYear()+'-',4),nm=paNama('cair'),ups=[],seen={},tot=0,part=0;
  sel0.forEach(function(z){
    var x=z.e.x,baru=paCairAmt(x)+z.n,full=baru>=x.total-0.5;tot+=z.n;if(!full)part++;
    var ce=document.querySelector('#paCairForm .pcat[data-k="'+String(z.k).replace(/"/g,'')+'"]'),rw=(x.rwCair?String(x.rwCair)+';':'')+iso(TODAY)+'|'+no+'|'+z.n+'|'+paCl(nm,60)+'|'+paCl(ce&&ce.value,200)+'|'+catAll;
    ups.push({sheet:'PengajuanItem',obj:x,field:'sudahCair',value:full?x.total:baru},{sheet:'PengajuanItem',obj:x,field:'rwCair',value:rw},{sheet:'PengajuanItem',obj:x,field:'pencair',value:nm},{sheet:'PengajuanItem',obj:x,field:'tglCair',value:TODAY});
    if(full)ups.push({sheet:'PengajuanItem',obj:x,field:'noCair',value:no});
    if(!seen[z.e.h.no]){seen[z.e.h.no]=1;ups.push({sheet:'Pengajuan',obj:z.e.h,field:'pencair',value:nm},{sheet:'Pengajuan',obj:z.e.h,field:'tglCair',value:TODAY})}
  });
  commit('paCairForm',{updates:ups,ok:'Pencairan '+no+': '+sel0.length+' item, '+rp(tot)+' dari '+Object.keys(seen).length+' pengajuan'+(part?' ('+part+' item dicairkan sebagian, sisanya tetap menunggu)':'')+'.'});
}
function paRep(h){
  var it=paItems(S.data,h.no),c=paCair(S.data,h),rep=R('form','Form Pengajuan Anggaran','No. '+h.no+' | '+fd(h.tgl)+' | '+h.divisi);
  rep.divisi=h.divisi;
  var info=SEC('',['Isian','Keterangan'],['l','l'],[2.4,5.6],[{c:['No Pengajuan',h.no]},{c:['Tanggal',fd(h.tgl)]},{c:['Divisi',h.divisi||'-']},{c:['Pemohon',h.pemohon||'-']},{c:['Status',c.label]}]);
  info.lab=1;rep.sections.push(info);
  var rows=it.map(function(x){return{c:[String(x.item),x.desk,fmtN(x.qty),fmtN(x.harga),fmtN(x.total),x.tglButuh?fd(x.tglButuh):'-',x.manfaat||'-',x.noCair?'Cair':'-']}});
  rows.push({c:['','Total Biaya','','',fmtN(c.total),'','',''],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Rincian pengajuan',['No','Deskripsi Barang / Jasa','Qty','Harga Satuan (Rp)','Total Biaya (Rp)','Tgl Dibutuhkan','Manfaat','Cair'],['l','l','r','r','r','l','l','l'],[.6,3.2,.8,1.6,1.8,1.7,2.4,.9],rows));
  var pn=Object.keys(PA_NOTE).filter(function(k){return h[PA_NOTE[k][0]]});if(pn.length)pn.forEach(function(k){rep.notes.push(PA_NOTE[k][1]+': '+h[PA_NOTE[k][0]])});else if(h.cat)rep.notes.push('Catatan: '+h.cat);
  if(c.cair||c.totalCair>0){
    var g={};it.filter(function(x){return x.noCair}).forEach(function(x){(g[x.noCair]=g[x.noCair]||[]).push(x)});
    Object.keys(g).sort().forEach(function(k){rep.notes.push('Pencairan '+k+' ('+fd(g[k][0].tglCair)+'): item '+g[k].map(function(x){return x.item}).join(', ')+', '+rp(sum(g[k],function(x){return x.total}))+'.')});
    it.forEach(function(x){paRwParse(x).forEach(function(w){if(w.cat)rep.notes.push('Catatan Finance '+w.no+', item '+x.item+': '+w.cat)})});
    var seenA={};it.forEach(function(x){paRwParse(x).forEach(function(w){if(w.catAll&&!seenA[w.no]){seenA[w.no]=1;rep.notes.push('Catatan Finance '+w.no+' (keseluruhan): '+w.catAll)}})});
    rep.notes.push('Sudah cair '+rp(c.totalCair)+' dari '+rp(c.total)+(c.sisa>0?'; sisa '+rp(c.sisa)+' belum cair.':'.'));
  }
  rep.notes.push('Dicetak dari Dasbor Usaha, '+fd(TODAY)+'.');
  rep.signers=paSigners(h,{});
  return rep;
}
async function paPrint(no){
  var h=S.data.pengajuan.find(function(x){return x.no===no});if(!h)return;
  var dl=await getDl();
  if(!dl){toast('Unduhan hanya tersedia saat halaman ini dibuka di Claude.',true);return}
  var name='form-pengajuan-'+String(no).replace(/[^A-Za-z0-9_-]/g,'')+'.pdf',data;
  try{data=pdfFromReport(paRep(h),signMeta())}catch(e){toast('Form gagal disusun: '+shortMsg(e&&e.message),true);return}
  try{await dl.save({filename:name,data:data});toast('File siap: '+name)}
  catch(e){var c=e&&e.code;toast(c==='declined'?'Unduhan dibatalkan.':'Unduhan tidak bisa dilakukan di tampilan ini ('+(c||'galat')+').',c!=='declined')}
}

/* ---------- Pengguna dan hak akses ---------- */
S.auth={ready:false,isOwner:false,uid:null,email:null,name:'',api:null};
S.asUser=null;
var GROUP_LABEL={hr:'HR Generalist',sdm:'Karyawan',agenda:'Agenda & Pengingat',executive:'Ringkasan Executive',umum:'Umum',master:'Master Data',finance:'Finance',accounting:'Accounting',warehouse:'Warehouse',fulfillment:'Fulfillment',marketplace:'Penjualan Marketplace',purchasing:'Purchasing',paket:'Monitoring Paket',marketing:'Marketing',creative:'Creative (Divisi Creative)',ga:'General Affairs (GA)',mgtarget:'Management Target',kalk:'Kalkulator',ai:'Konsultan AI',kol:'KOL dan Affiliate',pengajuan:'Pengajuan Anggaran',persetujuan:'Persetujuan',pajak:'Pajak',audit:'Audit Internal',laporan:'Laporan',pengguna:'Pengguna',pengaturan:'Pengaturan'};
function splitAkses(x){return String(x||'').split(/[,;\s]+/).filter(Boolean)}
function findUser(uid){
  uid=normUid(uid);if(!uid)return null;
  return S.data.pengguna.find(function(u){
    if(String(u.aktif||'Ya').toLowerCase()==='tidak')return false;
    return normUid(u.userId)===uid;
  })||null;
}
/* Jabatan Admin dikenali tanpa peduli huruf besar-kecil dan spasi, agar data sheet yang diketik manual tetap membuka menu Pengaturan dan Pengguna. */
function isAdm(p){if(arguments.length===0||p===undefined){var A=access();return!!(A.admin||(S.auth&&S.auth.isOwner))}return String(p==null?"":p).trim().toLowerCase()==="admin"}
function accessOf(rec,why){
  var raw=splitAkses(rec.akses),g=[],full={},part={},admin=isAdm(rec.peran);
  raw.forEach(function(t){var i=t.indexOf('/');if(i>0){var gid=t.slice(0,i);if(g.indexOf(gid)<0)g.push(gid);(part[gid]=part[gid]||[]).push(t.slice(i+1))}else{full[t]=1;if(g.indexOf(t)<0)g.push(t)}});
  Object.keys(full).forEach(function(k){delete part[k]});
  if(full.ga&&g.indexOf('sdm')<0)g.push('sdm');/* akun lama dengan menu GA penuh tetap bisa membuka data karyawan */
  if(admin||rec.peran==='General Manager'||rec.peran==='Manager Operasional'||rec.peran==='Auditor Internal'){GROUP_IDS.forEach(function(x){if(g.indexOf(x)<0)g.push(x)})}
  if(admin){['pengguna','pengaturan'].forEach(function(x){if(g.indexOf(x)<0)g.push(x);delete part[x]})}
  else{g=g.filter(function(x){return x!=='pengguna'&&x!=='pengaturan'});delete part.pengguna;delete part.pengaturan}
  if(g.indexOf('pengajuan')<0)g.push('pengajuan');delete part.pengajuan;
  var hrFull=g.indexOf('hr')>=0;
  if(!hrFull){g.push('hr');part.hr=['cutiku','struktur']}else if(part.hr&&part.hr.indexOf('cutiku')<0)part.hr=part.hr.concat(['cutiku','struktur']);/* semua karyawan memakai Cuti dan Izin Saya serta Struktur Tim di menu HR */
  if(g.indexOf('agenda')<0)g.push('agenda');delete part.agenda;
  if(g.indexOf('kalk')<0)g.push('kalk');delete part.kalk;
  if(g.indexOf('kol')<0&&g.some(function(x){return x==='marketing'||x==='finance'||x==='accounting'||x==='marketplace'}))g.push('kol');delete part.kol;
  if(g.indexOf('ai')<0&&g.some(function(x){return x==='finance'||x==='accounting'||x==='pajak'||x==='mgtarget'}))g.push('ai');delete part.ai;
  if(g.indexOf('umum')<0&&g.some(function(x){return x==='accounting'||x==='finance'||x==='fulfillment'||x==='warehouse'})){g.push('umum');part.umum=['kirimulang']}/* Claim Customer ada di menu Umum: Accounting dan Fulfillment hanya perlu tab itu */
  if(g.indexOf('creative')<0&&g.some(function(x){return x==='marketing'||x==='marketplace'||x==='umum'}))g.push('creative');delete part.creative;
  if(g.indexOf('mgtarget')<0&&g.some(function(x){return x==='finance'||x==='marketing'}))g.push('mgtarget');delete part.mgtarget;
  if(g.indexOf('master')<0&&(admin||g.some(function(x){return x==='finance'||x==='accounting'||x==='paket'||x==='purchasing'})))g.push('master');
  var fullA=admin||rec.peran==='General Manager'||rec.peran==='Manager Operasional'||rec.peran==='Auditor Internal',aud=rec.peran==='Auditor Internal';
  return{mode:'ok',rec:rec,groups:g,tabs:admin?{}:part,admin:admin,ro:aud||String(rec.mode).toLowerCase()==='lihat',edits:aud?['audit']:splitAkses(rec.aksesEdit),peran:rec.peran,nama:rec.nama,full:fullA,hrFull:hrFull,why:why||''};
}
function openAccess(note){return{mode:'open',groups:GROUP_IDS.concat(['pengguna','pengaturan']),admin:true,ro:false,peran:'Admin',full:true,note:note||''}}
var LOGIN={mode:'login',groups:[],admin:false,ro:true,full:false};
/* S.who: {u:'userid'} sesudah sandi cocok, atau {t:'owner'} (pemilik halaman, jalur pemulihan). Tersimpan per tab. */
S.who=null;
try{S.who=JSON.parse(ssGet('dasbor.who')||'null')}catch(_){S.who=null}
function access(){
  if(S.asUser)return accessOf(S.asUser,'preview');
  if(!S.who)return LOGIN;
  if(S.who.t==='owner')return S.auth.isOwner?openAccess('owner'):LOGIN;
  if(S.conn.state==='loading')return{mode:'wait',groups:[],admin:false,ro:true,full:false};
  var rec=findUser(S.who.u);
  return rec?accessOf(rec):LOGIN;
}
function canEditTab(t){var A=access();if(!(A.mode==='ok'&&A.ro))return true;var g=groupOf(t).id,E=A.edits||[];return E.indexOf(g)>=0||E.indexOf(g+'/'+t)>=0}
function roHere(){var A=access();return!!(A.ro&&!canEditTab(S.tab))}
function canGroup(id){var A=access();return A.groups.indexOf(id)>=0}
function canTab(t){var A=access(),gid=groupOf(t).id;if(A.groups.indexOf(gid)<0)return false;var r=A.tabs&&A.tabs[gid],u=tabAl(t);return!r||r.indexOf(u)>=0||r.indexOf(t)>=0}
function visibleGroups(){return GROUPS.filter(function(g){return canGroup(g.id)})}
function firstTab(){var g=visibleGroups()[0];return g?gtabs(g)[0][0]:null}
function curRole(){
  var A=access();
  if(A.mode==='ok'&&!A.admin)return A.peran==='Manager Operasional'||A.peran==='General Manager'?A.peran:'Staf';
  return S.role;
}
function allowedReport(kind){
  var A=access();if(A.mode!=='ok'||A.full)return true;
  var dv=KIND_DIV[kind];if(dv==='Umum')return true;return A.groups.some(function(g){return GROUP_DIV[g]===dv});
}
function reportsAllowed(){return REPORTS.filter(function(r){return allowedReport(r[0])})}
function blockedHtml(A){return'<section class="card"><p class="hint">Memeriksa akses Anda…</p></section>'}
function applyReadOnly(){
  var A=access();if(!(A.mode==='ok'&&roHere()))return;
  Array.prototype.forEach.call($('view').querySelectorAll('form[data-form]'),function(f){
    if(f.id==='apForm'||f.id==='paCatForm')return;
    var c=f.closest('.card');if(c)c.remove();else f.remove();
  });
  Array.prototype.forEach.call($('view').querySelectorAll('[data-edit]'),function(b){b.remove()});
}
function initAuth(){
  var p=(window.claude&&window.claude.use)?Promise.resolve(window.claude.use('user')).catch(function(){return null}):Promise.resolve(null);
  var to=new Promise(function(r){setTimeout(function(){r('timeout')},4000)});
  Promise.race([p,to]).then(function(u){
    if(!u||u==='timeout')return null;
    return u.me().then(function(me){return{api:u,me:me}},function(){return null});
  }).then(function(r){
    if(r){S.auth={ready:true,isOwner:!!r.me.isOwner,uid:r.me.id,email:r.me.email,name:r.me.name||'',api:r.api}}
    else S.auth={ready:true,isOwner:false,uid:null,email:null,name:'',api:null};
    afterAccess();
  });
}
function afterAccess(){
  var A=access();
  if(A.mode==='ok'||A.mode==='open'){
    if(!canTab(S.tab)){var t=firstTab();if(t){S.tab=t;S.last[groupOf(t).id]=t;if(location.hash.slice(1)!==t)history.replaceState(null,'','#'+t)}}
    if(S.rpt&&!allowedReport(S.rpt)){var rl=reportsAllowed();if(rl.length)S.rpt=rl[0][0]}
  }
  renderAll();
}
