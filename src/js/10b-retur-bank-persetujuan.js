/* ---------- Retur penjualan dan nota kredit pelanggan ---------- */
var RJ_SHEETS=['ReturJual'];
function rjOptions(){
  var seen={},out=[];
  S.data.penjualan.slice().sort(function(a,b){return b.tgl-a.tgl}).forEach(function(r){
    var st=S.data.stok.find(function(s){return s.nama===r.produk});if(!st)return;
    var key=r.faktur+'|'+st.kode;if(seen[key])return;seen[key]=1;
    var sold=sum(S.data.penjualan.filter(function(x){return x.faktur===r.faktur&&x.produk===r.produk}),function(x){return x.qty});
    var done=sum(S.data.returjual.filter(function(x){return x.faktur===r.faktur&&x.kode===st.kode}),function(x){return x.qty});
    if(sold-done<=0)return;
    out.push('<option value="'+esc(key)+'">'+esc(r.faktur+' - '+r.pelanggan+' - '+r.produk+' (terjual '+nf.format(sold)+(done?', sudah diretur '+nf.format(done):'')+')')+'</option>');
  });
  return out.slice(0,400).join('');
}
function viewReturJual(){
  var form=formCard('rjForm','Catat retur dari pelanggan',
    sel('rjItem','Faktur dan barang',rjOptions()||'<option value="">Belum ada penjualan yang bisa diretur</option>','wide')+
    inp('rjTgl','Tanggal retur','type="date" required value="'+iso(TODAY)+'"')+inp('rjQty','Jumlah diretur','type="number" min="1" step="1" required')+
    inp('rjHarga','Harga satuan (Rp)','type="number" min="0" step="1" placeholder="Kosong = harga jual bersih faktur"')+
    sel('rjKond','Kondisi barang','<option value="Baik">Baik, masuk stok lagi</option><option value="Rusak">Rusak, tidak masuk stok</option>')+
    gudInput('rjGud','Masuk ke gudang',GUDANG0)+
    sel('rjAkun','Akun kas bila ada dana dikembalikan',cashOptions())+
    inp('rjKet','Alasan retur','autocomplete="off" required','wide'),
    'Simpan retur','Jurnal: Dr Penjualan 4100 dan PPN Keluaran 2200; Cr Piutang 1300 sebesar sisa piutang faktur, selebihnya dikembalikan lewat akun kas. Untuk faktur COD tidak ada dana yang dikembalikan: seluruh nilai retur mengurangi piutang. Bila kondisi Baik: Dr Persediaan 1400, Cr HPP 5100 dan stok bertambah. Retur tidak melebihi jumlah terjual dan tidak mengembalikan ongkir.','s12');
  var rows=S.data.returjual.slice().sort(function(a,b){return b.tgl-a.tgl});
  var cols=[{k:'no',l:'No Nota Kredit',v:function(x){return x.no},nw:1},{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'fk',l:'Faktur',v:function(x){return x.faktur},nw:1},{k:'pl',l:'Pelanggan',v:function(x){return x.pelanggan}},
    {k:'b',l:'Barang',v:function(x){return x.kode},f:function(x){return esc(brgName(x.kode)||x.kode)}},{k:'q',l:'Qty',al:'r',n:1,v:function(x){return x.qty},f:function(x){return nf.format(x.qty)}},
    {k:'n',l:'Nilai',al:'r',n:1,v:function(x){return x.qty*x.harga+x.ppn},f:function(x){return rp(x.qty*x.harga+x.ppn)}},{k:'kd',l:'Kondisi',v:function(x){return x.kondisi},f:function(x){return chip(x.kondisi||'-',x.kondisi==='Rusak'?'warn':'')},nw:1},
    {k:'st',l:'Penyelesaian',v:function(x){return x.settle},dim:1},{k:'p',l:'',v:function(){return 0},f:function(x){return'<button type="button" class="btn sm" data-act="nj-pdf" data-k="'+esc(x.no)+'">PDF</button>'},nw:1}];
  return'<div class="grid">'+nxBanner(RJ_SHEETS,'Retur Penjualan')+form+'<section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> retur</span><span>Nilai <b>'+rp(sum(rows,function(x){return x.qty*x.harga+x.ppn}))+'</b></span></div>'+table('returjual',cols,rows,{empty:'Belum ada retur penjualan.'})+'</section></div>';
}
function onReturJual(){
  if(nxMissing(RJ_SHEETS))return fail('rjForm','Sheet ReturJual belum ada. Tekan "Buat sheet Retur Penjualan" di atas.');
  var it=String(v('rjItem')).split('|'),fk=it[0],kode=it[1],s=stokOf(kode),tgl=pdate(v('rjTgl')),g=v('rjGud').trim(),q=Math.floor(+v('rjQty'));
  if(!fk||!s||!tgl||!g)return fail('rjForm','Lengkapi faktur dan barang, tanggal, dan gudang.');
  if(!(q>0))return fail('rjForm','Jumlah harus lebih dari 0.');
  var rows=S.data.penjualan.filter(function(r){return r.faktur===fk&&r.produk===s.nama});
  if(!rows.length)return fail('rjForm','Barang itu tidak ada di faktur tersebut.');
  var sold=sum(rows,function(r){return r.qty}),done=sum(S.data.returjual.filter(function(x){return x.faktur===fk&&x.kode===kode}),function(x){return x.qty});
  if(q>sold-done)return fail('rjForm','Jumlah melebihi sisa yang bisa diretur ('+nf.format(sold-done)+').');
  var net=sum(rows,function(r){return r.total})/sold,hg=v('rjHarga').trim()===''?Math.round(net):Math.round(num(v('rjHarga')));
  if(hg>Math.round(net)+1)return fail('rjForm','Harga retur melebihi harga jual bersih '+rp(Math.round(net))+'.');
  var val=q*hg;if(!(val>0))return fail('rjForm','Nilai retur harus lebih dari 0.');
  var ppn=rows[0].kenaPpn==='Tidak'?0:Math.round(val*ppnEff(S.tax)),kr=val+ppn;
  var pi=S.data.piutang.find(function(p){return p.faktur===fk}),sisa=pi?sisaPiut(pi):0,cod=rows.some(function(r){return/^cod$/i.test(String(r.metode||'').trim())}),offPi=Math.min(kr,sisa),off=cod?kr:offPi,refund=cod?0:kr-off,ak=v('rjAkun')||'1100',baik=v('rjKond')==='Baik',cost=Math.round(q*s.hpp);
  var no=nextNo(S.data.returjual,'no','RJ-'+TODAY.getFullYear()+'-',4),mno=docNo('RTJ'),pel=rows[0].pelanggan,alasan=v('rjKet').trim();
  var settle=cod?'COD: tagihan dikurangi '+rp(kr)+', tidak ada dana dikembalikan':(off?'Kurangi piutang '+rp(off):'')+(off&&refund?' + ':'')+(refund?'Kembalikan dana '+rp(refund):'');
  var ket='Retur penjualan '+no+' atas '+fk+' - '+pel,apps=[['ReturJual',[{no:no,tgl:tgl,faktur:fk,pelanggan:pel,kode:kode,gudang:g,qty:q,harga:hg,ppn:ppn,kondisi:baik?'Baik':'Rusak',settle:settle,ket:alasan}]],
    ['Jurnal',jLines(tgl,ket,[['4100',val,0],['2200',ppn,0],['1300',0,off],[ak,0,refund],['1400',baik?cost:0,0],['5100',0,baik?cost:0]])]],ups=[];
  if(refund>0)apps.push(['Kas',[{tgl:tgl,ket:'Pengembalian dana '+no+' - '+pel,jenis:'Keluar',akun:accName(ak),jumlah:refund}]]);
  if(baik){apps.push(['Mutasi',[mutObj(mno,'Penerimaan',kode,g,q,ket,tgl)]]);ups.push({sheet:'Stok',obj:s,field:'stok',value:s.stok+q})}
  if(pi&&offPi>0){
    ups.push({sheet:'Piutang',obj:pi,field:'dibayar',value:pi.dibayar+offPi});
    if(sisa-offPi<0.5)S.data.penjualan.filter(function(r){return r.faktur===fk}).forEach(function(r){ups.push({sheet:'Penjualan',obj:r,field:'status',value:'Lunas'})});
  }
  commit('rjForm',{appends:apps,updates:ups,ok:'Retur '+no+' ('+rp(kr)+') tercatat. '+settle+'.'});
}
function njPdf(no){
  var x=S.data.returjual.find(function(r){return r.no===no});if(!x)throw new Error('Nota kredit tidak ditemukan');
  var pdf=makePdf(),M=40,CW=pdf.W-2*M,NAVY=[0.08,0.12,0.25],INK=[0.07,0.1,0.14],GRAY=[0.42,0.46,0.5],WHITE=[1,1,1],FILL=[0.95,0.97,0.98],y=34,val=x.qty*x.harga;
  pdf.addPage();pdf.rect(M,y,CW,46,NAVY);pdf.text(M+12,y+20,S.company||'',{size:12,bold:true,color:WHITE,maxW:CW-24-185});
  pdf.text(M+CW-10,y+20,'NOTA KREDIT PENJUALAN',{size:13,bold:true,color:WHITE,align:'r'});pdf.text(M+CW-10,y+34,'No. '+x.no,{size:8.5,color:[0.85,0.9,0.95],align:'r'});
  y+=62;pdf.rect(M,y,CW,50,FILL);
  pdf.text(M+8,y+13,'Kepada (Pelanggan)',{size:7.5,color:GRAY});pdf.text(M+8,y+27,x.pelanggan,{size:10,bold:true,color:INK,maxW:CW*.55});
  pdf.text(M+CW*.6,y+13,'Tanggal',{size:7.5,color:GRAY});pdf.text(M+CW*.6+60,y+13,fd(x.tgl),{size:8.5,color:INK});
  pdf.text(M+CW*.6,y+27,'Atas faktur',{size:7.5,color:GRAY});pdf.text(M+CW*.6+60,y+27,x.faktur,{size:8.5,color:INK});
  pdf.text(M+CW*.6,y+41,'Kondisi',{size:7.5,color:GRAY});pdf.text(M+CW*.6+60,y+41,x.kondisi||'-',{size:8.5,color:INK});
  y+=62;pdf.rect(M,y,CW,18,NAVY);
  var xs=[M+6,M+70,M+CW*.55,M+CW*.7,M+CW-6];['Kode','Nama Barang','Qty','Harga','Nilai'].forEach(function(t,i){pdf.text(xs[i],y+12,t,{size:8,bold:true,color:WHITE,align:i>=3?'r':'l'})});
  y+=18;pdf.text(xs[0],y+13,x.kode,{size:8.5,color:INK});pdf.text(xs[1],y+13,brgName(x.kode)||'',{size:8.5,color:INK,maxW:CW*.45});
  pdf.text(xs[2],y+13,nf.format(x.qty),{size:8.5,color:INK});pdf.text(M+CW*.7+50,y+13,rp(x.harga),{size:8.5,color:INK,align:'r'});pdf.text(xs[4],y+13,rp(val),{size:8.5,color:INK,align:'r'});
  y+=22;pdf.line(M,y,M+CW,y,.5,GRAY);y+=14;
  pdf.text(M+CW-120,y,'Subtotal',{size:8.5,color:GRAY});pdf.text(xs[4],y,rp(val),{size:8.5,color:INK,align:'r'});y+=13;
  pdf.text(M+CW-120,y,'PPN keluaran',{size:8.5,color:GRAY});pdf.text(xs[4],y,rp(x.ppn),{size:8.5,color:INK,align:'r'});y+=16;
  pdf.rect(M+CW-200,y-11,200,20,NAVY);pdf.text(M+CW-192,y+3,'TOTAL KREDIT',{size:9,bold:true,color:WHITE});pdf.text(xs[4]-4,y+3,rp(val+x.ppn),{size:10,bold:true,color:WHITE,align:'r'});
  y+=30;wrapText('Terbilang: '+terbilang(val+x.ppn),CW,8,false).slice(0,2).forEach(function(l,i){pdf.text(M,y+i*10,l,{size:8,color:INK})});
  y+=26;if(x.ket)wrapText('Alasan retur: '+x.ket,CW,8,false).slice(0,4).forEach(function(l,i){pdf.text(M,y+i*10,l,{size:8,color:INK})});
  y+=14;if(x.settle)pdf.text(M,y,'Penyelesaian: '+x.settle,{size:8,color:INK});
  y+=14;pdf.text(M,y,'Nota ini mengurangi tagihan pelanggan atas faktur di atas.',{size:7.5,color:GRAY});
  return pdf.finish();
}
async function printNj(no){var d;try{d=njPdf(no)}catch(e){toast('Nota kredit gagal disusun: '+shortMsg(e&&e.message),true);return}await nxSave('NotaKreditJual_'+String(no).replace(/[^A-Za-z0-9_-]/g,'')+'.pdf',d,'Cetak nota kredit')}

/* ---------- Pencocokan mutasi bank otomatis ke piutang dan hutang ---------- */
function rbNorm(t){return String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function rbNameHit(ket,nama){
  var k=String(ket||'').toLowerCase();
  return String(nama||'').toLowerCase().split(/[^a-z0-9]+/).filter(function(w){return w.length>=4&&!/^(toko|pt|cv|ud|bapak|ibu)$/.test(w)}).some(function(w){return k.indexOf(w)>=0});
}
function rbSuggest(R){
  var left={},cand=[];
  S.data.piutang.forEach(function(p){var s=sisaPiut(p);if(s>0.5){left['p|'+p.faktur]=s;cand.push({t:'pi',o:p,key:'p|'+p.faktur,faktur:p.faktur,pihak:p.pelanggan})}});
  S.data.pembelian.forEach(function(b){var s=sisaHut(b);if(s>0.5){left['h|'+b.faktur]=s;cand.push({t:'hu',o:b,key:'h|'+b.faktur,faktur:b.faktur,pihak:b.pemasok})}});
  var out={};
  R.bank.filter(function(b){return!b.m}).sort(function(a,b){return a.tgl-b.tgl}).forEach(function(b){
    var masuk=b.amt>0,a=Math.abs(b.amt),nk=rbNorm(b.ket),list=cand.filter(function(c){return c.t===(masuk?'pi':'hu')&&left[c.key]>0.5}).map(function(c){
      var fh=rbNorm(c.faktur).length>=5&&nk.indexOf(rbNorm(c.faktur))>=0,nh=rbNameHit(b.ket,c.pihak),eq=Math.abs(left[c.key]-a)<1,part=a<left[c.key]-0.5;
      var sc=(fh?4:0)+(nh?2:0)+(eq?3:0)+(fh&&part?1:0);
      return{c:c,fh:fh,nh:nh,eq:eq,sc:sc};
    }).filter(function(x){return x.fh||(x.eq&&x.nh)||x.eq});
    if(!list.length)return;
    list.sort(function(x,y){return y.sc-x.sc});
    var top=list[0],eqCount=list.filter(function(x){return x.eq}).length;
    if(!top.fh&&!top.nh&&eqCount>1)return; /* hanya jumlah yang sama dan ada beberapa kandidat: terlalu ambigu */
    var conf=top.fh&&(top.eq||a<=left[top.c.key]+0.5)?'Tinggi':(top.eq&&top.nh)?'Tinggi':top.eq?'Sedang':'Cek';
    var jml=Math.min(a,left[top.c.key]);left[top.c.key]-=jml;
    out[b.i]={t:top.c.t,o:top.c.o,faktur:top.c.faktur,pihak:top.c.pihak,jml:Math.round(jml),conf:conf,why:(top.fh?'nomor faktur ada di berita':'')+(top.fh&&(top.eq||top.nh)?', ':'')+(top.eq?'nominal sama dengan sisa':'')+(top.eq&&top.nh?', ':'')+(top.nh?'nama cocok':'')};
  });
  return out;
}
function rbSugCard(R){
  var G=rbSuggest(R),ids=Object.keys(G);if(!ids.length)return'';
  var o=nxS();o.rbSg=o.rbSg||{};
  var chk=function(i){return o.rbSg[i]===undefined?G[i].conf==='Tinggi':!!o.rbSg[i]};
  var rows=R.bank.filter(function(b){return G[b.i]}).map(function(b){return{b:b,g:G[b.i]}});
  var cols=[{k:'ck',l:'',ns:1,v:function(){return 0},f:function(x){return'<input type="checkbox" data-act="rb-sg-ck" data-i="'+x.b.i+'"'+(chk(x.b.i)?' checked':'')+'>'},nw:1},
    {k:'tgl',l:'Tanggal',v:function(x){return x.b.tgl},f:function(x){return esc(fd(x.b.tgl))},nw:1},{k:'ket',l:'Berita bank',v:function(x){return x.b.ket}},
    {k:'amt',l:'Jumlah',al:'r',n:1,v:function(x){return x.b.amt},f:function(x){return(x.b.amt>0?'+':'')+rp(x.b.amt)}},
    {k:'sg',l:'Dicocokkan ke',v:function(x){return x.g.faktur},f:function(x){return'<b>'+esc(x.g.faktur)+'</b> <span class="dim">'+esc(x.g.pihak)+'</span><br><small class="dim">'+(x.g.t==='pi'?'Piutang':'Hutang')+' · '+esc(x.g.why)+'</small>'}},
    {k:'jm',l:'Dibukukan',al:'r',n:1,v:function(x){return x.g.jml},f:function(x){return rp(x.g.jml)}},
    {k:'cf',l:'Keyakinan',v:function(x){return x.g.conf},f:function(x){return chip(x.g.conf,x.g.conf==='Tinggi'?'ok':x.g.conf==='Sedang'?'warn':'crit')},nw:1}];
  var n=rows.filter(function(x){return chk(x.b.i)}).length,m=S.msg.rbSgForm;
  return'<section class="card s12"><div class="cardhead ctl"><h2>Saran pencocokan otomatis ('+rows.length+')</h2><button type="button" class="btn primary" data-act="rb-sg-post">Posting pelunasan terpilih ('+n+')</button></div>'+
    '<p class="hint">Mutasi bank yang belum ada di jurnal dicocokkan ke piutang (uang masuk) atau hutang (uang keluar) lewat nomor faktur di berita, nominal, dan nama. Yang berkeyakinan Tinggi sudah tercentang. Posting akan mengisi kas, jurnal, dan mengurangi sisa piutang atau hutangnya sekaligus. Periksa dulu sebelum posting.</p>'+
    table('rbsug',cols,rows,{nosort:true})+'<p class="msg'+(m&&m.err?' err':'')+'" data-for="rbSgForm" style="margin-top:8px">'+esc(m?m.t:'')+'</p></section>';
}
function onRbSg(){
  var R=rbCompute();if(!R||R.err)return;
  var G=rbSuggest(R),o=nxS();o.rbSg=o.rbSg||{};
  var use=R.bank.filter(function(b){return G[b.i]&&(o.rbSg[b.i]===undefined?G[b.i].conf==='Tinggi':o.rbSg[b.i])});
  if(!use.length)return fail('rbSgForm','Centang minimal satu saran.');
  var kas=[],jr=[],ups=[],paid={};
  use.forEach(function(b){
    var g=G[b.i],masuk=g.t==='pi',a=g.jml,ket=(masuk?'Pelunasan ':'Pembayaran ')+g.faktur+' - '+g.pihak+' (rekon bank)';
    kas.push({tgl:b.tgl,ket:ket,jenis:masuk?'Masuk':'Keluar',akun:accName(R.ak),jumlah:a});
    jr.push([b.tgl,ket,masuk?[[R.ak,a,0],['1300',0,a]]:[['2100',a,0],[R.ak,0,a]]]);
    var k=(masuk?'p|':'h|')+g.faktur;paid[k]=paid[k]||{g:g,jml:0};paid[k].jml+=a;
  });
  Object.keys(paid).forEach(function(k){
    var x=paid[k],g=x.g,ob=g.o;
    ups.push({sheet:g.t==='pi'?'Piutang':'Pembelian',obj:ob,field:'dibayar',value:ob.dibayar+x.jml});
    if(g.t==='pi'&&x.jml>=sisaPiut(ob)-0.5)S.data.penjualan.filter(function(r){return r.faktur===g.faktur}).forEach(function(r){ups.push({sheet:'Penjualan',obj:r,field:'status',value:'Lunas'})});
  });
  commit('rbSgForm',{appends:[['Kas',kas],['Jurnal',jBatch(jr)]],updates:ups,ok:use.length+' mutasi bank dibukukan sebagai pelunasan.',after:function(){o.rbSg={}}});
}
/* ---------- Persetujuan perubahan sensitif: ubah atau hapus data transaksi, harga di bawah HPP ---------- */
var SENS_SHEETS=['Penjualan','Piutang','Pembelian','Kas','Jurnal','Mutasi','ReturJual','ReturBeli','Pajak'];
function sensOn(k){return getSet('gate.sens.'+k,'Tidak')==='Ya'}
function sensExempt(){var A=access();return A.mode==='open'||A.mode!=='ok'||!!A.admin||A.peran==='Manager Operasional'||A.peran==='General Manager'}
function sensHash(t){var h=5381;t=String(t);for(var i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))>>>0;return h.toString(36)}
function sensSig(o){return Object.keys(o).filter(function(k){return k.charAt(0)!=='_'}).sort().map(function(k){var x=o[k];return k+'='+(x instanceof Date?+x:x)}).join('|')}
/* null = diblokir (pesan sudah tampil), array = pembaruan penanda izin terpakai yang harus ikut disimpan */
function sensGuard(fid,spec){
  if(fid!=='edForm'||!sensOn('edit')||sensExempt()||!gateOn())return[];
  var dels=spec.deletes.filter(function(d){return SENS_SHEETS.indexOf(d.sheet)>=0&&d.objs.length}),ups=spec.updates.filter(function(u){return SENS_SHEETS.indexOf(u.sheet)>=0});
  if(!dels.length&&!ups.length)return[];
  var sh,o,key,dok,ring;
  if(dels.length){
    dok='Hapus Data';sh=dels[0].sheet;o=dels[0].objs[0];
    key='DEL|'+sh+'|'+sensHash(dels.map(function(d){return d.sheet+':'+d.objs.map(sensSig).join('~')}).join('#'));
    ring='Hapus data '+sh+(dels.reduce(function(a,d){return a+d.objs.length},0)>1?' ('+dels.reduce(function(a,d){return a+d.objs.length},0)+' baris termasuk transaksi terkait)':'')+': '+(safeRingkas(sh,o));
  }else{
    dok='Ubah Data';sh=ups[0].sheet;o=ups[0].obj;
    key='EDT|'+sh+'|'+sensHash(ups.map(function(u){return u.sheet+':'+sensSig(u.obj)+'>'+u.field+'='+(u.value instanceof Date?+u.value:u.value)}).join('#'));
    ring='Ubah data '+sh+': '+safeRingkas(sh,o)+' ('+ups.map(function(u){return u.field+' → '+(u.value instanceof Date?fd(u.value):u.value)}).slice(0,3).join(', ')+')';
  }
  return gateCheck(fid,dok,key,ring,SHEET_DIV[sh]||'');
}
function safeRingkas(sh,o){var t='';try{t=ringkasDok(sh,o)}catch(_){}return t||sh}
function gateHpp(o){
  if(!sensOn('hpp')||sensExempt()||!gateOn())return[];
  var low=o.items.filter(function(x){var p=!x.bonus&&stokOf(x.kode);return p&&p.hpp>0&&x.harga<p.hpp});
  if(!low.length)return[];
  var key='HPP|'+String(o.pel).toLowerCase()+'|'+low.map(function(x){return x.kode+':'+x.qty+':'+x.harga}).join(';');
  return gateCheck('saleForm','Harga di Bawah HPP',key,'Harga di bawah HPP untuk '+o.pel+': '+low.map(function(x){var p=stokOf(x.kode);return p.nama+' jual '+rp(x.harga)+' vs HPP '+rp(p.hpp)}).slice(0,3).join('; '),'Penjualan');
}
