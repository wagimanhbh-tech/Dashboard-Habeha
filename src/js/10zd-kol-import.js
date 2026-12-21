/* ===== Import laporan platform (TikTok, Shopee, Lazada, Instagram, dll) ke KOL dan Affiliate ===== */
TSUB.kol=[['Ringkasan',['koldash']],['Data',['koldata','kolprofil','kolkamp','kolimport']],['Biaya',['kolbiaya','kolmp']]];
TF.kolimport='';
if(typeof DEMO_DESC!=='undefined')DEMO_DESC.kolimport='Impor laporan kreator atau affiliate dari TikTok, Shopee, Lazada, atau Instagram menjadi metrik kampanye.';
S.ki=S.ki||{files:[],opt:{plat:'TikTok',dari:'',sampai:'',nama:'',mode:'ringkas',baru:'1',kol:''},msg:'',err:false};
var KI_SPEC={
  komisi:{ex:['commission','estimatedcommission','estcommission','komisi','estimasikomisi','totalkomisi','commissionamount','actualcommission','komisiaktual','affiliatecommission','totalcommission','estimatedcommissionrp','komisiaffiliate','estimasikomisiaffiliate'],has:['commission','komisi']},
  gmv:{ex:['gmv','totalgmv','orderamount','nilaipesanan','penjualan','nilaipenjualan','omzet','totalpenjualan','ordervalue','purchasevalue','salesamount','revenue','paidamount','gmvidr','estimatedgmv','totalnilaipesanan','nilaipembelian','pembelian'],has:['gmv','omzet','ordervalue','orderamount','nilaipenjualan']},
  pesanan:{ex:['orders','totalorders','jumlahpesanan','pesanan','ordercount','itemssold','produkterjual','jumlahorder','paidorders','ordersplaced','totalpesanan','jumlahtransaksi','transaksi'],has:[]},
  orderid:{ex:['orderid','nopesanan','ordernumber','nomorpesanan','idpesanan','noorder','ordersn'],has:[]},
  views:{ex:['views','videoviews','tayangan','penayangan','jumlahtayangan','impressions','impresi','totalviews','playcount','plays','viewcount','tontonan','jumlahpenayangan'],has:[]},
  klik:{ex:['clicks','klik','productclicks','linkclicks','jumlahklik','totalclicks','jumlahkunjungan','visitors','pengunjung','productpageviews'],has:['clicks','klik']},
  likes:{ex:['likes','suka','jumlahlike','totallikes','like','jumlahsuka'],has:[]},
  komen:{ex:['comments','komentar','jumlahkomentar','totalcomments','comment'],has:[]},
  share:{ex:['shares','share','bagikan','jumlahshare','dibagikan','totalshares','jumlahbagikan'],has:[]},
  tgl:{ex:['orderdate','ordertime','createtime','waktupesanan','waktupesanandibuat','tanggalpesanan','tanggal','date','purchasetime','waktupembelian','clicktime','tanggaltransaksi','waktu','orderpaidtime','waktubayar'],has:[]},
  status:{ex:['status','orderstatus','statuspesanan','settlementstatus','statusorder'],has:[]},
  creator:{ex:['creatorusername','creatorname','creator','affiliatename','affiliate','affiliateusername','usernamekreator','namakreator','kreator','namaaffiliate','akun','username','influencer','kol','namaakun','handle','creatorid','affiliateid','nama','name','creatorhandle','accountname'],has:['creator','kreator','influencer','affiliate','username']}
};
var KI_ORDER=['komisi','gmv','pesanan','orderid','views','klik','likes','komen','share','tgl','status','creator'];
function kiMapCols(hdr){
  var hn=hdr.map(mpN),used={},o={};
  KI_ORDER.forEach(function(f){
    var sp=KI_SPEC[f],ix=-1,j;
    for(j=0;j<sp.ex.length&&ix<0;j++){var p=hn.indexOf(sp.ex[j]);if(p>=0&&!used[p])ix=p}
    if(ix<0&&sp.has.length)for(j=0;j<hn.length&&ix<0;j++){
      if(used[j]||!hn[j])continue;if(/rate|persen|rasio|ctr|tarif|percent/.test(hn[j]))continue;
      if(sp.has.some(function(h){return hn[j].indexOf(h)>=0}))ix=j}
    if(ix>=0)used[ix]=1;o[f]=ix;
  });
  return o;
}
function kiFindHeader(rows){
  for(var i=0;i<Math.min(rows.length,40);i++){
    var h=rows[i]||[];if(h.filter(function(c){return typeof c==='string'&&c.trim()}).length<2)continue;
    var c=kiMapCols(h),m=['komisi','gmv','pesanan','views','klik','likes','komen','share'].filter(function(f){return c[f]>=0}).length;
    if(m>=1&&(c.creator>=0||c.views>=0||c.klik>=0||c.gmv>=0))return{i:i,c:c};
  }
  return null;
}
var KI_NOTE={};
function kiAgg(files,opt){
  var by={},skip=0,rowsN=0,seenOrd={},noKol=false,minD='',maxD='',from=opt.dari?pdate(opt.dari):null,to=opt.sampai?addDays(pdate(opt.sampai),1):null,errs=[],unk=0;
  files.forEach(function(f){
    var found=false;
    f.sheets.forEach(function(rows){
      var H=kiFindHeader(rows);if(!H)return;found=true;var c=H.c;
      if(c.creator<0&&!opt.kol){noKol=true}
      for(var i=H.i+1;i<rows.length;i++){
        var r=rows[i]||[];if(!r.some(function(x){return x!==''&&x!=null}))continue;
        var raw=c.creator>=0?String(r[c.creator]==null?'':r[c.creator]).trim():'';
        if(c.creator>=0&&!raw){continue}
        if(/^(total|jumlah|grand total|summary)/i.test(raw))continue;
        if(c.status>=0&&/batal|cancel|refund|return|gagal|pengembalian|invalid|fail/i.test(String(r[c.status]||'')))continue;
        var dt='';if(c.tgl>=0){dt=mpDate(r[c.tgl]).slice(0,10);if(dt){if(!minD||dt<minD)minD=dt;if(!maxD||dt>maxD)maxD=dt;var d=pdate(dt);if((from&&d<from)||(to&&d>=to)){skip++;continue}}}
        var key=c.creator>=0?kiKey(raw):'@'+opt.kol,lab=c.creator>=0?raw:'';
        var o=by[key]||(by[key]={key:key,label:lab,gmv:0,komisi:0,pes:0,views:0,klik:0,likes:0,komen:0,share:0,ord:{},n:0});
        if(c.orderid>=0&&c.pesanan<0){var oid=String(r[c.orderid]||'').trim(),sk=f.name+'|'+oid;if(oid){if(seenOrd[key+'|'+oid]){continue}seenOrd[key+'|'+oid]=1;o.pes++}}
        o.gmv+=c.gmv>=0?mpNum(r[c.gmv]):0;o.komisi+=c.komisi>=0?mpNum(r[c.komisi]):0;
        if(c.pesanan>=0)o.pes+=mpNum(r[c.pesanan]);
        ['views','klik','likes','komen','share'].forEach(function(k){if(c[k]>=0)o[k]+=mpNum(r[c[k]])});
        o.n++;rowsN++;
      }
    });
    if(!found)errs.push(f.name+': kolom laporan tidak dikenali (butuh kolom seperti creator/affiliate, GMV, komisi, views, klik, atau pesanan).');
  });
  return{by:by,skip:skip,rows:rowsN,minD:minD,maxD:maxD,errs:errs,noKol:noKol};
}
function kiKey(s){return String(s||'').toLowerCase().replace(/^@/,'').replace(/[^a-z0-9]/g,'')}
function kiMatch(key,label){
  var k=kiKey(key);if(!k)return null;
  return kD('koldata').find(function(x){return[x.akun,x.nama,x.ref].some(function(v){return v&&kiKey(v)===k})})||(label?kD('koldata').find(function(x){return kiKey(x.nama)===kiKey(label)}):null)||null;
}
function kiSeq(list,field,prefix,width,n){
  var first=nextNo(list,field,prefix,width),m=/^(.*?)(\d+)$/.exec(first),out=[];
  for(var i=0;i<n;i++)out.push(m[1]+String(+m[2]+i).padStart(m[2].length,'0'));return out;
}
function kiPlan(){
  var A=S.ki,o=A.opt,g=kiAgg(A.files,o),from=o.dari?pdate(o.dari):(g.minD?pdate(g.minD):TODAY),to=o.sampai?pdate(o.sampai):(g.maxD?pdate(g.maxD):TODAY);
  var nama=o.nama.trim()||('Affiliate '+o.plat+' '+iso(from).slice(0,7));
  var rows=Object.keys(g.by).map(function(k){return g.by[k]}).sort(function(a,b){return b.gmv-a.gmv});
  rows.forEach(function(x){
    var kol=x.key.charAt(0)==='@'?kolBy(x.key.slice(1)):kiMatch(x.key,x.label);
    x.kol=kol;x.nama=kol?kol.nama:(x.label||x.key);
    x.rate=x.gmv>0&&x.komisi>0?Math.round(x.komisi/x.gmv*1000)/10:(kol&&kol.komisi)||0;
    var camp=null;
    if(kol){
      camp=kD('kolkamp').find(function(k){return k.kode===kol.kode&&k.kampanye===nama});
      if(!camp&&o.mode==='berjalan')camp=kD('kolkamp').filter(function(k){return k.kode===kol.kode&&k.status!=='Batal'&&k.tgl<=to&&(!k.selesai||k.selesai>=from)}).sort(function(a,b){return b.tgl-a.tgl})[0]||null;
    }
    x.camp=camp;
    x.aksi=!kol?(o.baru==='1'?'KOL baru + kampanye baru':'Dilewati (tidak cocok)'):camp?'Perbarui '+camp.no:'Kampanye baru';
    x.skip=!kol&&o.baru!=='1';
  });
  return{g:g,rows:rows,from:from,to:to,nama:nama};
}
function kiRender(){
  var A=S.ki,o=A.opt,has=A.files.length,P=has?kiPlan():null;
  var op=function(a,cur){return a.map(function(x){return'<option'+(x===cur?' selected':'')+'>'+esc(x)+'</option>'}).join('')};
  var ban=kolMissingBanner()+kolColBanner();
  var form='<section class="card s12"><h2>Import laporan platform</h2><p class="hint">Unggah laporan kreator atau affiliate dari <b>TikTok Shop Affiliate</b>, <b>Shopee Affiliate</b>, <b>Lazada</b>, atau laporan performa konten (Instagram, TikTok, YouTube). Format .xlsx atau .csv, boleh banyak file. Kolom dikenali otomatis: nama kreator, GMV atau penjualan, komisi, pesanan, views, klik, likes, komentar, share. Hasilnya diisi ke Kampanye per KOL, sehingga ROAS, ROI, dan CPA terhitung.</p>'+
    '<div class="form-grid">'+sel('kiPlat','Platform',op(['TikTok','Shopee','Lazada','Instagram','YouTube','Lainnya'],o.plat))+inp('kiDari','Periode dari (kosong = baca dari file)','type="date" value="'+esc(o.dari)+'"')+inp('kiSampai','Periode sampai','type="date" value="'+esc(o.sampai)+'"')+
    inp('kiNama','Nama kampanye ringkasan (kosong = otomatis)','autocomplete="off" value="'+esc(o.nama)+'" placeholder="mis. Affiliate TikTok Desember"','wide')+
    sel('kiMode','Cara mengisi kampanye','<option value="ringkas"'+(o.mode==='ringkas'?' selected':'')+'>Satu kampanye ringkasan per KOL untuk periode ini (disarankan)</option><option value="berjalan"'+(o.mode==='berjalan'?' selected':'')+'>Isi ke kampanye KOL yang sedang berjalan pada periode itu</option>','wide')+
    sel('kiBaru','Kreator yang belum ada di Data KOL','<option value="1"'+(o.baru==='1'?' selected':'')+'>Buat otomatis sebagai Affiliate baru</option><option value="0"'+(o.baru==='0'?' selected':'')+'>Lewati</option>','wide')+
    sel('kiKol','Laporan tanpa kolom kreator: semua baris milik KOL ini','<option value="">- (tidak dipakai)</option>'+kD('koldata').map(function(k){return'<option value="'+esc(k.kode)+'"'+(o.kol===k.kode?' selected':'')+'>'+esc(k.nama)+'</option>'}).join(''),'wide')+'</div>'+
    '<label class="mpdrop" for="kiFile" style="margin-top:12px"><span class="mpup" aria-hidden="true">&#8683;</span><b>Klik atau pilih file laporan</b><small>.xlsx atau .csv, boleh lebih dari satu. Pilih ulang file bila pengaturan di atas diubah.</small><input id="kiFile" class="mpfile" type="file" multiple accept=".xlsx,.csv"></label>'+
    (has?'<p class="hint" style="margin-top:8px">File dibaca: '+esc(A.files.map(function(f){return f.name}).join(', '))+' <button type="button" class="btn sm" data-ki-act="clear">Hapus file</button></p>':'')+
    '<p class="msg'+(A.err?' err':'')+'" data-for="kiForm" style="white-space:pre-line;margin-top:8px">'+esc(A.msg||(S.msg.kiForm?S.msg.kiForm.t:''))+'</p></section>';
  var prev='';
  if(P){
    var G=P.g,cols=[{k:'n',l:'Kreator',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama)+'</b>'+(x.kol?'<br><small class="dim">'+esc(x.kol.kode)+'</small>':'<br><small class="dim">belum ada di Data KOL</small>')}},
      {k:'g',l:'GMV',al:'r',n:1,v:function(x){return x.gmv},f:function(x){return rp(x.gmv)}},{k:'p',l:'Pesanan',al:'r',n:1,v:function(x){return x.pes},f:function(x){return x.pes?nf.format(x.pes):'-'}},{k:'c',l:'Komisi',al:'r',n:1,v:function(x){return x.komisi},f:function(x){return x.komisi?rp(x.komisi)+'<br><small class="dim">'+dec(x.rate)+'%</small>':'-'}},
      {k:'v',l:'Views',al:'r',n:1,v:function(x){return x.views},f:function(x){return x.views?nf.format(x.views):'-'}},{k:'kl',l:'Klik',al:'r',n:1,v:function(x){return x.klik},f:function(x){return x.klik?nf.format(x.klik):'-'}},{k:'e',l:'Like/Komen/Share',al:'r',v:function(x){return x.likes+x.komen+x.share},f:function(x){return x.likes||x.komen||x.share?nf.format(x.likes)+' / '+nf.format(x.komen)+' / '+nf.format(x.share):'-'}},
      {k:'a',l:'Aksi',v:function(x){return x.aksi},f:function(x){return chip(x.aksi,x.skip?'crit':x.kol?(x.camp?'warn':'ok'):'ok')}}];
    var use=P.rows.filter(function(x){return!x.skip});
    prev='<section class="card s12"><h2>Pratinjau ('+nf.format(P.rows.length)+' kreator)</h2><div class="sumline"><span>Periode <b>'+esc(fd(P.from)+' s.d. '+fd(P.to))+'</b></span><span>Kampanye <b>'+esc(P.nama)+'</b></span><span>Baris dibaca <b>'+nf.format(G.rows)+'</b></span>'+(G.skip?'<span>Di luar periode <b>'+nf.format(G.skip)+'</b></span>':'')+'<span>Total GMV <b>'+rp(sum(P.rows,function(x){return x.gmv}))+'</b></span><span>Total komisi <b>'+rp(sum(P.rows,function(x){return x.komisi}))+'</b></span></div>'+
      (G.errs.length?'<p class="msg err" style="white-space:pre-line">'+esc(G.errs.join('\n'))+'</p>':'')+(G.noKol?'<p class="msg err">Laporan ini tidak punya kolom nama kreator. Pilih KOL pemilik laporan di pengaturan atas, lalu pilih file lagi.</p>':'')+
      table('kolimp',cols,P.rows,{empty:'Tidak ada baris yang bisa dibaca.'})+
      '<div class="actions" style="margin-top:10px"><button type="button" class="btn primary" data-ki-act="save"'+(S.busy||!use.length?' disabled':'')+'>Simpan '+nf.format(use.length)+' kreator ke Kampanye</button></div>'+
      '<p class="hint" style="margin-top:8px">Memakai kampanye dengan nama yang sama untuk periode yang sama berarti angkanya diganti, bukan ditambah, sehingga aman bila file yang sama diimpor dua kali. Komisi dari TikTok dan Shopee Affiliate dipotong platform saat pencairan dan dijurnal lewat Marketplace &gt; Jurnal Marketplace (akun 6840), jadi impor ini tidak membuat jurnal baru.</p></section>';
  }
  return'<div class="grid">'+ban+form+prev+'</div>';
}
function viewKolImport(){return kiRender()}
VIEWS.kolimport=viewKolImport;
async function kiRead(files){
  var A=S.ki,add=[],errs=[];
  for(var i=0;i<files.length;i++){
    var f=files[i];
    try{var sheets=/\.csv$/i.test(f.name)?[parseCsv(await f.text())]:(function(o){return Object.keys(o).map(function(k){return o[k]})})(await readXlsxAll(await f.arrayBuffer()));add.push({name:f.name,sheets:sheets})}
    catch(e){errs.push(f.name+': '+String(e&&e.message||e))}
  }
  A.files=A.files.concat(add);A.msg=errs.join('\n');A.err=!!errs.length;renderView();
}
function kiSave(){
  var A=S.ki;if(!A.files.length)return;
  if(!mkReady('kiForm',['KolData','KolKampanye']))return;
  if(!kolColOk('kiForm',['KolData','KolKampanye']))return;
  var P=kiPlan(),use=P.rows.filter(function(x){return!x.skip});if(!use.length)return fail('kiForm','Tidak ada kreator yang bisa disimpan.');
  var newKol=use.filter(function(x){return!x.kol}),newCamp=use.filter(function(x){return!x.camp}),kc=kiSeq(kD('koldata'),'kode','KOL-',3,newKol.length),nc=kiSeq(kD('kolkamp'),'no','KMP-'+TODAY.getFullYear()+'-',3,newCamp.length),ap=[],ups=[],kolRows=[],campRows=[],ik=0,ic=0,nU=0,o=A.opt;
  use.forEach(function(x){
    var kol=x.kol;
    if(!kol){kol={kode:kc[ik++],nama:x.nama,tipe:'Affiliate',platform:o.plat,akun:x.label,hp:'',rek:'',npwp:'',tarifFee:0,komisi:x.rate,ref:'',status:'Aktif',cat:'Dibuat otomatis dari import '+o.plat,followers:0,er:0,niche:'',kota:'',kMulai:null,kAkhir:null,link:'',manajer:'',rating:0};kolRows.push(kol)}
    if(x.camp){
      [['omzet',Math.round(x.gmv)],['pesanan',Math.round(x.pes)],['views',Math.round(x.views)],['klik',Math.round(x.klik)],['likes',Math.round(x.likes)],['komen',Math.round(x.komen)],['share',Math.round(x.share)]].forEach(function(p){ups.push({sheet:'KolKampanye',obj:x.camp,field:p[0],value:p[1]})});
      if(x.rate>0&&!(x.camp.komisi>0)&&x.camp.fee===0)ups.push({sheet:'KolKampanye',obj:x.camp,field:'komisi',value:x.rate});
      nU++;
    }else campRows.push({no:nc[ic++],tgl:P.from,selesai:P.to,kode:kol.kode,nama:kol.nama,brand:'',kampanye:P.nama,deliv:'Laporan '+o.plat,fee:0,komisi:x.rate,sampel:0,omzet:Math.round(x.gmv),status:'Selesai',link:'',cat:'Import '+o.plat,tayang:P.to,konten:'Affiliate',platform:o.plat,views:Math.round(x.views),likes:Math.round(x.likes),komen:Math.round(x.komen),share:Math.round(x.share),klik:Math.round(x.klik),pesanan:Math.round(x.pes),voucher:'',linkKonten:''});
  });
  if(kolRows.length)ap.push(['KolData',kolRows]);if(campRows.length)ap.push(['KolKampanye',campRows]);
  commit('kiForm',{appends:ap,updates:ups,ok:use.length+' kreator diimpor: '+campRows.length+' kampanye baru, '+nU+' diperbarui'+(kolRows.length?', '+kolRows.length+' KOL baru':'')+'.',after:function(){A.files=[];A.msg='';A.err=false;renderView()}});
}
document.addEventListener('change',function(e){
  var t=e.target;if(!t||!t.id)return;
  if(t.id==='kiFile'){kiRead(t.files);return}
  var map={kiPlat:'plat',kiDari:'dari',kiSampai:'sampai',kiNama:'nama',kiMode:'mode',kiBaru:'baru',kiKol:'kol'};
  if(map[t.id]){S.ki.opt[map[t.id]]=t.value;if(S.tab==='kolimport')renderView()}
});
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-ki-act]');if(!b)return;var a=b.getAttribute('data-ki-act');
  if(a==='clear'){S.ki.files=[];S.ki.msg='';renderView()}else if(a==='save'){if(!roHere())kiSave()}
});
window.__ki={agg:kiAgg,find:kiFindHeader,plan:kiPlan};
