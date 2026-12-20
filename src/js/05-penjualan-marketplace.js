/* ---------- Penjualan Marketplace ---------- */
var MP_SHEETS=['MpPesanan','MpCair','MpMutasi'];
var MP_ST={'Perlu Dikemas':'warn','Dikirim':'acc','Selesai':'ok','Dibatalkan':'crit','Belum Bayar':'','Pengembalian':'crit'};
function mpN(s){return String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]/g,'')}
function mpNum(v){
  if(typeof v==='number')return v;var s=String(v==null?'':v).replace(/rp|idr|\s/gi,'');if(!s)return 0;
  var neg=/^\(.*\)$/.test(s)||s.charAt(0)==='-';s=s.replace(/[()\-]/g,'');
  var c=s.lastIndexOf(','),d=s.lastIndexOf('.');
  if(c>=0&&d>=0){if(c>d)s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,/g,'')}
  else if(d>=0){if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'')}
  else if(c>=0){if(/,\d{1,2}$/.test(s))s=s.replace(',','.');else s=s.replace(/,/g,'')}
  var n=parseFloat(s);return isNaN(n)?0:(neg?-n:n);
}
function mpDate(v){
  if(v===''||v==null)return'';
  if(typeof v==='number'){var dt=new Date(Math.round((v-25569)*86400000));return dt.getUTCFullYear()+'-'+pad(dt.getUTCMonth()+1)+'-'+pad(dt.getUTCDate())+' '+pad(dt.getUTCHours())+':'+pad(dt.getUTCMinutes())}
  var s=String(v).trim(),m;
  if((m=s.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/))){
    var mi=['jan','feb','mar','apr','mei','may','jun','jul','agu','aug','sep','okt','oct','nov','des','dec'].indexOf(m[2].toLowerCase());
    if(mi>=0){var mo=[1,2,3,4,5,5,6,7,8,8,9,10,10,11,12,12][mi];return m[3]+'-'+pad(mo)+'-'+pad(+m[1])+' '+pad(+(m[4]||0))+':'+(m[5]||'00')}
  }
  if((m=s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/)))return m[1]+'-'+pad(+m[2])+'-'+pad(+m[3])+' '+pad(+(m[4]||0))+':'+(m[5]||'00');
  if((m=s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})(?:[ ,]+(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?)?/i))){
    var a=+m[1],b=+m[2],dd=a,mm=b;if(a<=12&&b>12){dd=b;mm=a}
    var h=+(m[4]||0);if(m[6]){if(/pm/i.test(m[6])&&h<12)h+=12;if(/am/i.test(m[6])&&h===12)h=0}
    return m[3]+'-'+pad(mm)+'-'+pad(dd)+' '+pad(h)+':'+(m[5]||'00');
  }
  return'';
}
function mpFind(rows,req){
  for(var i=0;i<Math.min(rows.length,40);i++){
    var h=(rows[i]||[]).map(mpN),ok=req.every(function(grp){return grp.some(function(a){return h.indexOf(a)>=0})});
    if(ok)return i;
  }
  return-1;
}
function mpCols(h,spec){
  var hn=h.map(mpN),o={};
  Object.keys(spec).forEach(function(k){
    var ix=-1;for(var j=0;j<spec[k].length&&ix<0;j++)ix=hn.indexOf(spec[k][j]);
    o[k]=ix;
  });return o;
}
function mpStatus(s){
  var x=norm(s);if(!x)return'';
  if(/batal|cancel/.test(x))return'Dibatalkan';
  if(/selesai|complet|delivered|diterima/.test(x))return'Selesai';
  if(/belum bayar|unpaid/.test(x))return'Belum Bayar';
  if(/return|pengembalian|refund/.test(x))return'Pengembalian';
  if(/perlu|to ship|awaiting|siap|ready|menunggu|pending/.test(x))return'Perlu Dikemas';
  if(/confirm/.test(x))return'@confirm';
  if(/kirim|ship|transit/.test(x))return'Dikirim';
  return String(s).trim();
}
var MP_ORD={no:['nopesanan','orderid','ordernumber','noinvoice','nomorpesanan','nomorinvoice'],status:['statuspesanan','orderstatus','status'],waktu:['waktupesanandibuat','waktupesanan','createdtime','createtime','tanggalpesanan','orderdate','waktudibuat'],
  sku:['nomorreferensisku','skuinduk','sellersku','sku','kodesku'],nama:['namaproduk','productname','itemname','namabarang'],vari:['namavariasi','variation','variasi'],qty:['jumlah','quantity','qty'],total:['totalpembayaran','totalpesanan','orderamount','paidprice','totalnilai','totalharga','totalpembayaranrp'],
  kurir:['opsipengiriman','shippingprovidername','shippingprovider','kurir','deliveryoption','ekspedisi'],resi:['noresi','nomorresi','trackingid','trackingnumber','trackingcode','resi'],user:['usernamepembeli','buyerusername','customername','namapembeli','namapenerima','recipient','pelanggan'],
  kota:['kotakabupaten','regencyandcity','billingcity','kabupatenkota','kota','city'],ong:['ongkoskirimdibayarolehpembeli','shippingfeeafterdiscount','shippingfee','ongkir'],met:['metodepembayaran','paymentmethod','paymethod']};
function mpParseOrders(sheets,ch,toko){
  var out={},list=[],res=null;
  for(var si=0;si<sheets.length&&!res;si++){
    var rows=sheets[si],hi=mpFind(rows,[MP_ORD.no,MP_ORD.nama.concat(MP_ORD.sku)]);if(hi<0)continue;res=rows;
    var c=mpCols(rows[hi],MP_ORD),skipped=0;
    for(var i=hi+1;i<rows.length;i++){
      var r=rows[i]||[],no=String(r[c.no]==null?'':r[c.no]).trim();
      if(!no||!/^[A-Za-z0-9_\-]+$/.test(no)){continue}
      var it={k:String(c.sku>=0&&r[c.sku]!=null?r[c.sku]:'').trim(),n:(String(c.nama>=0&&r[c.nama]!=null?r[c.nama]:'').trim()+(c.vari>=0&&r[c.vari]?' - '+String(r[c.vari]).replace(/^Varian:/i,'').trim():'')),q:c.qty>=0?(mpNum(r[c.qty])||1):1};
      var o=out[no];
      if(!o){
        var w=mpDate(c.waktu>=0?r[c.waktu]:'');if(!w)skipped++;
        o=out[no]={ch:ch,toko:toko,no:no,waktu:w,pelanggan:String(c.user>=0&&r[c.user]!=null?r[c.user]:'').trim(),kota:String(c.kota>=0&&r[c.kota]!=null?r[c.kota]:'').trim(),kurir:String(c.kurir>=0&&r[c.kurir]!=null?r[c.kurir]:'').trim(),resi:String(c.resi>=0&&r[c.resi]!=null?r[c.resi]:'').trim(),items:[],total:0,ong:c.ong>=0?mpNum(r[c.ong]):0,met:/cod|tempat/i.test(String(c.met>=0&&r[c.met]||''))?'COD':(c.met>=0&&r[c.met]?'Online':''),status:mpStatus(c.status>=0?r[c.status]:'')||'Perlu Dikemas'};
        list.push(o);
      }
      if(c.total>=0){if(String(rows[hi][c.total]).toLowerCase()==='paidprice')o.total+=mpNum(r[c.total]);else if(!o.total)o.total=mpNum(r[c.total])}
      if(it.k||it.n)o.items.push(it);
    }
  }
  if(!res)return null;
  list.forEach(function(o){if(o.status==='@confirm')o.status=o.resi?'Dikirim':'Perlu Dikemas'});
  return list.map(function(o){return{ch:o.ch,toko:o.toko,no:o.no,waktu:o.waktu,pelanggan:o.pelanggan,kota:o.kota,kurir:o.kurir,resi:o.resi,item:o.items.map(function(x){return[x.k,x.n,x.q].map(function(s){return String(s).replace(/[|~]/g,' ')}).join('~')}).join('|'),total:o.total,status:o.status,imp:iso(TODAY),ongkir:o.ong,metode:o.met,bayar:''}});
}
var MP_CAIR={no:['idpesananpenyesuaian','nopesanan','orderid','ordernumber','noinvoice','nomorpesanan'],tgl:['waktupembayaranpesanan','transactiondate','tanggaldanadilepaskan','tanggalpencairan','settlementtime','tanggaldanadicairkan','tanggalpenyelesaian','payouttime'],
  omzet:['totalpendapatan','hargaaslitproduk','hargaasliproduk','totalhargaproduk','totalrevenue','subtotalsebelumdiskon','subtotalbeforediscounts','omzet','gmv'],admin:['biayakomisiplatform','biayaadministrasi','biayaadmin','totalfees','totalbiayaadmin','transactionfee'],
  lain:['biayalayanan','biayaprosespesanan','biayalainnya','biayalain','otherfees'],aff:['biayakomisiams','komisiams','biayakomisiafiliasi','komisiafiliasi','komisiaffiliate','biayakomisiaffiliate','affiliatecommission','affiliatepartnercommission','komisimitra','komisiafiliator'],cair:['jumlahpenyelesaianpembayaran','jumlahdilepaskan','totalpenghasilan','totalsettlementamount','settlementamount','pencairandana','jumlahpencairan','penghasilan']};
function mpParseCair(sheets,ch,toko){
  for(var s0=0;s0<sheets.length;s0++){
    var R0=sheets[s0],h0=mpFind(R0,[['tanggaltransaksi'],['tipetransaksi'],['saldoakhir'],['nopesanan']]);if(h0<0)continue;
    var c0=mpCols(R0[h0],{tgl:['tanggaltransaksi'],tipe:['tipetransaksi'],no:['nopesanan'],jml:['jumlah']}),tot={};
    S.data.mpp.forEach(function(x){if(x.ch===ch)tot[x.no]=x.total});
    var o0=[];
    for(var i0=h0+1;i0<R0.length;i0++){
      var r0=R0[i0]||[];if(!/^penghasilan dari pesanan/.test(norm(r0[c0.tipe])))continue;
      var no0=String(r0[c0.no]==null?'':r0[c0.no]).trim(),cr0=mpNum(r0[c0.jml]),om0=tot[no0]||0;
      o0.push({ch:ch,toko:toko,no:no0,tgl:mpDate(r0[c0.tgl]).slice(0,10),omzet:om0,admin:om0?Math.max(0,om0-cr0):0,lain:0,cair:cr0,imp:iso(TODAY)});
    }
    return o0;
  }
  for(var si=0;si<sheets.length;si++){
    var rows=sheets[si],hi=mpFind(rows,[MP_CAIR.no,MP_CAIR.cair.concat(MP_CAIR.omzet)]);if(hi<0)continue;
    var c=mpCols(rows[hi],MP_CAIR),out=[];
    for(var i=hi+1;i<rows.length;i++){
      var r=rows[i]||[],no=String(r[c.no]==null?'':r[c.no]).trim();if(!no)continue;
      var om=c.omzet>=0?mpNum(r[c.omzet]):0,ad=c.admin>=0?Math.abs(mpNum(r[c.admin])):0,ln=c.lain>=0?Math.abs(mpNum(r[c.lain])):0,cr=c.cair>=0?mpNum(r[c.cair]):0,af=c.aff>=0?Math.abs(mpNum(r[c.aff])):0;
      /* lain = seluruh potongan selain admin (termasuk komisi affiliate); aff = bagian komisi affiliate saja */
      if(c.lain>=0)ln+=af;
      if(c.cair<0)cr=om-ad-ln;else if(c.lain<0&&om)ln=Math.max(0,om-ad-cr);
      if(af>ln)ln=af;
      out.push({ch:ch,toko:toko,no:no,tgl:mpDate(c.tgl>=0?r[c.tgl]:'').slice(0,10),omzet:om,admin:ad,lain:ln,aff:af,cair:cr,imp:iso(TODAY)});
    }
    return out;
  }
  return null;
}
var MP_MUT={tgl:['tanggal','waktu','tanggaltransaksi','date','tanggalwaktu'],tipe:['tipetransaksi','jenistransaksi','tipe','jenis','transactiontype'],ket:['keterangan','deskripsi','description','catatan'],no:['nopesanan','nomorpesanan','orderid'],
  jml:['jumlah','nominal','amount'],keluar:['danakeluar','keluar','debit'],masuk:['danamasuk','masuk','kredit','credit'],saldo:['saldoakhir','saldo','balance']};
function mpParseMut(sheets,ch,toko){
  for(var s0=0;s0<sheets.length;s0++){
    var R0=sheets[s0],h0=mpFind(R0,[['idreferensi'],['total'],['waktupermintaan']]);if(h0<0)continue;
    var c0=mpCols(R0[h0],{tgl:['waktuberhasil','waktupermintaan'],tipe:['jenistransaksi'],no:['idreferensi'],tot:['total'],st:['status']}),o0=[];
    for(var i0=h0+1;i0<R0.length;i0++){var r0=R0[i0]||[],tg0=mpDate(r0[c0.tgl]);if(!tg0)continue;
      o0.push({ch:ch,toko:toko,tgl:tg0.slice(0,10),tipe:'Penarikan Dana',ket:String(r0[c0.tipe]||'')+' '+String(r0[c0.st]||''),no:String(r0[c0.no]||''),keluar:Math.abs(mpNum(r0[c0.tot])),masuk:0,saldo:0,imp:iso(TODAY)})}
    return o0;
  }
  for(var si=0;si<sheets.length;si++){
    var rows=sheets[si],hi=mpFind(rows,[MP_MUT.tgl,MP_MUT.saldo.concat(MP_MUT.keluar,MP_MUT.masuk,MP_MUT.jml)]);if(hi<0)continue;
    var c=mpCols(rows[hi],MP_MUT),out=[];
    for(var i=hi+1;i<rows.length;i++){
      var r=rows[i]||[],tg=mpDate(c.tgl>=0?r[c.tgl]:'');if(!tg)continue;
      var kel=c.keluar>=0?Math.abs(mpNum(r[c.keluar])):0,mas=c.masuk>=0?Math.abs(mpNum(r[c.masuk])):0;
      if(c.keluar<0&&c.masuk<0&&c.jml>=0){var j=mpNum(r[c.jml]);if(j<0)kel=-j;else mas=j}
      out.push({ch:ch,toko:toko,tgl:tg.slice(0,10),tipe:String(c.tipe>=0&&r[c.tipe]!=null?r[c.tipe]:'').trim(),ket:String(c.ket>=0&&r[c.ket]!=null?r[c.ket]:'').trim(),no:String(c.no>=0&&r[c.no]!=null?r[c.no]:'').trim().replace(/^-$/,''),keluar:kel,masuk:mas,saldo:c.saldo>=0?mpNum(r[c.saldo]):0,imp:iso(TODAY)});
    }
    return out;
  }
  return null;
}
function mpS(){return S.mp||(S.mp={from:iso(new Date(TODAY.getTime()-89*864e5)),to:iso(TODAY),q:'',toko:'',tipe:'',open:{},prev:null,chC:'Shopee',chM:'Shopee'},S.sort.mpshopee={k:'w',d:-1},S.sort.mptiktok={k:'w',d:-1},S.sort.mplazada={k:'w',d:-1},S.sort.mpcair={k:'t',d:-1},S.sort.mpmut={k:'t',d:-1},S.mp)}
function mpMissing(){return!S.demo&&MP_SHEETS.some(function(n){return!S.idx[n]})}
function mpBanner(){
  if(!mpMissing())return'';
  return'<section class="card s12"><h2>Sheet Marketplace belum ada</h2><p class="hint">Data marketplace disimpan di sheet <b>MpPesanan</b>, <b>MpCair</b>, dan <b>MpMutasi</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="'+MP_SHEETS.join(',')+'"'+(S.busy?' disabled':'')+'>Buat sheet Marketplace</button></div></section>';
}
function mpInRange(d){var m=mpS(),x=String(d||'').slice(0,10);return x&&(!m.from||x>=m.from)&&(!m.to||x<=m.to)}
function mpTokos(){var o={};S.data.toko.forEach(function(x){if(x.alias&&norm(x.status)!=='nonaktif')o[x.alias]=1});S.data.mpp.concat(S.data.mpc,S.data.mpm).forEach(function(x){if(x.toko)o[x.toko]=1});return Object.keys(o).sort()}
function mpHead(cls,ico,title,sub,btnHtml){
  return'<div class="fphd mphd '+cls+'"><span class="fpico mpico" aria-hidden="true">'+ico+'</span><div style="flex:1;min-width:0"><h2>'+esc(title)+'</h2><p class="hint">'+sub+'</p></div><div class="actions">'+btnHtml+'</div></div>';
}
var MP_ICO={all:'<svg viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5"/></svg>',lz:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>',sh:'<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8zM9 8a3 3 0 016 0"/></svg>',tt:'<svg viewBox="0 0 24 24"><path d="M14 4v10a3.5 3.5 0 11-3.5-3.5M14 4c.5 2.5 2 3.8 4.5 4"/></svg>',cair:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/></svg>',mut:'<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/></svg>'};
function mpRefreshBtn(){return'<button type="button" class="btn" data-act="mp-refresh" aria-label="Muat ulang" title="Muat ulang data">&#8635;</button>'}
function mpToolbar(withToko,extra){
  var m=mpS();
  return'<div class="fptool"><label class="fpsearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="mpQ" type="search" placeholder="'+esc(withToko||'Cari Resi, Pelanggan, atau SKU...')+'" value="'+esc(m.q)+'" autocomplete="off"></label>'+
    (extra||'')+'<span class="mpdates"><input type="date" id="mpFrom" value="'+esc(m.from)+'" aria-label="Dari tanggal"> <span>&ndash;</span> <input type="date" id="mpTo" value="'+esc(m.to)+'" aria-label="Sampai tanggal"></span></div>';
}
function mpTokoSel(){var m=mpS();return'<select id="mpToko" aria-label="Toko"><option value="">Semua Toko</option>'+mpTokos().map(function(k){return'<option'+(k===m.toko?' selected':'')+'>'+esc(k)+'</option>'}).join('')+'</select>'}
function mpImportCard(kind,chs,label){
  var m=mpS(),o=m.open[kind];if(!o)return'';
  var pv=m.prev&&m.prev.kind===kind?m.prev:null;
  var chSel=chs.length>1?'<label for="mpCh">Channel<select id="mpCh">'+chs.map(function(c){return'<option'+((m.impCh||chs[0])===c?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select></label>':'';
  return'<section class="card s12 mpimp"><div class="cardhead"><h2>Modul Sinkronisasi Massal</h2><button type="button" class="btn sm" data-act="mp-close" data-k="'+kind+'" aria-label="Tutup">&times;</button></div>'+
    '<div class="mpf">'+chSel+'<label for="mpTokoIn">1. Pilih akun toko (wajib)<input id="mpTokoIn" list="mpTokoList" placeholder="Ketik atau pilih nama toko" value="'+esc(m.impToko||'')+'" autocomplete="off"><datalist id="mpTokoList">'+(function(){var pl=tokoActive(m.impCh||(kind==='shopee'?'Shopee':kind==='lazada'?'Lazada':kind==='tiktok'?'TikTok':chs[0])).map(function(x){return x.alias});return(pl.length?pl:mpTokos())})().map(function(k){return'<option value="'+esc(k)+'">'}).join('')+'</datalist></label>'+
    '<label class="mpdrop" for="mpFile"><span class="mpup" aria-hidden="true">&#8683;</span><b>Klik atau pilih file '+esc(label)+'</b><small>Upload laporan (.xlsx / .csv) dari Seller Centre. Boleh lebih dari satu file.</small><input id="mpFile" class="mpfile" type="file" multiple accept=".xlsx,.csv" data-kind="'+kind+'"></label></div>'+
    (pv?'<div class="sumline" style="margin-top:12px"><span>'+esc(pv.text)+'</span></div>'+(pv.err?'<p class="msg err">'+esc(pv.err)+'</p>':'')+'<div class="actions" style="margin-top:10px"><button type="button" class="btn primary" data-act="mp-save"'+(S.busy||!pv.n&&!pv.u?' disabled':'')+'>Simpan ke Sheet</button></div>':'')+
    '<p class="msg'+((S.msg.mpForm&&S.msg.mpForm.err)||m.msgErr?' err':'')+'" data-for="mpForm" style="margin-top:8px;white-space:pre-line">'+esc(S.msg.mpForm?S.msg.mpForm.t:(m.msg||''))+'</p></section>';
}
function mpOrdersView(kind,chs,title,sub,ico,cls,btn,fileLbl){
  var m=mpS(),q=m.q.trim().toLowerCase();
  var rows=S.data.mpp.filter(function(x){return chs.indexOf(x.ch)>=0&&mpInRange(x.waktu)&&(!m.toko||x.toko===m.toko)&&(!q||[x.no,x.pelanggan,x.resi,x.item,x.kota,x.kurir].join(' ').toLowerCase().indexOf(q)>=0)});
  var cols=[{k:'w',l:'ID & Waktu',v:function(x){return x.waktu},f:function(x){return'<div class="fptags"><span class="fptag mpch">'+esc(x.toko||x.ch)+'</span></div>'+mpLink(x,x.no,'b')+'<br><small class="dim">'+esc(x.waktu)+'</small>'}},
    {k:'p',l:'Detail Produk',v:function(x){return x.item},f:function(x){var it=String(x.item||'').split('|').filter(Boolean).map(function(s){var a=s.split('~');return{k:a[0],n:a[1],q:a[2]}});if(!it.length)return'<span class="dim">-</span>';return'<b>'+esc(it[0].q)+'x</b> '+esc(it[0].n||it[0].k)+'<br><small class="dim">'+esc(it[0].k)+(it.length>1?' &middot; +'+(it.length-1)+' item lain':'')+'</small>'}},
    {k:'c',l:'Pelanggan',v:function(x){return x.pelanggan},f:function(x){return'<b>'+esc(x.pelanggan||'-')+'</b><br><small class="dim">'+esc(x.kota||'')+'</small>'+(x.cat?'<br><small class="dim" title="'+esc(x.cat)+'">Catatan: '+esc(x.cat.length>60?x.cat.slice(0,60)+'…':x.cat)+'</small>':'')}},
    {k:'r',l:'Kurir & Resi',v:function(x){return x.kurir},f:function(x){return esc(x.kurir||'-')+'<br>'+(x.resi?mpLink(x,x.resi,'s'):'')}},
    {k:'t',l:'Total Nilai',al:'r',n:1,v:function(x){return x.total},f:function(x){return'<b>'+rp(x.total)+'</b>'}},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return chip(x.status,MP_ST[x.status]||'')}}];
  var tot=sum(rows,function(x){return x.status==='Dibatalkan'?0:x.total});
  var impBtn='<button type="button" class="btn primary mpbtn" data-act="mp-open" data-k="'+kind+'">Import '+esc(btn)+'</button>';
  return'<div class="grid">'+mpBanner()+'<section class="card s12 mpcard">'+mpHead(cls,ico,title,sub,mpRefreshBtn()+impBtn)+mpToolbar(null,mpTokoSel())+'</section>'+mpImportCard(kind,chs,fileLbl)+
    '<section class="card s12">'+table('mp'+kind,cols,rows,{empty:'Tidak ada pesanan ditemukan.'})+'<div class="sumline" style="margin-top:10px"><span><b>'+rows.length+'</b> pesanan</span><span>Total nilai (tanpa batal) <b>'+rp(tot)+'</b></span></div></section></div>';
}
function viewMpShopee(){return mpOrdersView('shopee',['Shopee'],'Pesanan Shopee','Kelola dan sinkronisasi pesanan khusus channel Shopee.',MP_ICO.sh,'mp-sh','Excel Shopee','pesanan Shopee')}
function viewMpTiktok(){return mpOrdersView('tiktok',['TikTok','Tokopedia'],'Pesanan TikTok & Tokopedia','Kelola dan sinkronisasi pesanan dari channel TikTok Shop / Tokopedia.',MP_ICO.tt,'mp-tt','CSV Pesanan','pesanan TikTok / Tokopedia')}
function viewMpLazada(){return mpOrdersView('lazada',['Lazada'],'Pesanan Lazada','Kelola dan sinkronisasi pesanan khusus channel Lazada.',MP_ICO.lz,'mp-lz','Excel Lazada','pesanan Lazada')}
function mpChTabs(act,cur){
  var T=[['Shopee','Shopee'],['TikTok','TikTok x Tokopedia'],['Lazada','Lazada']];
  return'<div class="mptabs" role="tablist">'+T.map(function(t){return'<button type="button" role="tab" class="mptab'+(t[0]===cur?' on':'')+'" aria-selected="'+(t[0]===cur)+'"'+(t[2]?' disabled':'')+' data-act="'+act+'" data-v="'+t[0]+'">'+esc(t[1])+(t[2]?' <i>SEGERA</i>':'')+'</button>'}).join('')+'</div>';
}
function mpChOk(sel,ch){return sel==='TikTok'?(ch==='TikTok'||ch==='Tokopedia'):ch===sel}
function viewMpCair(){
  var m=mpS(),q=m.q.trim().toLowerCase();
  var rows=S.data.mpc.filter(function(x){return mpChOk(m.chC,x.ch)&&mpInRange(x.tgl)&&(!m.toko||x.toko===m.toko)&&(!q||String(x.no).toLowerCase().indexOf(q)>=0)});
  var cols=[{k:'t',l:'Tanggal Pencairan',v:function(x){return x.tgl},f:function(x){return esc(x.tgl)}},{k:'c',l:'Saluran',v:function(x){return x.ch+x.toko},f:function(x){return esc(x.ch)+(x.toko?'<br><small class="dim">'+esc(x.toko)+'</small>':'')}},{k:'n',l:'No. Pesanan',v:function(x){return x.no},f:function(x){return'<span class="mono">'+esc(x.no)+'</span>'}},
    {k:'o',l:'Omzet (GMV)',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return rp(x.omzet)}},{k:'a',l:'Biaya Admin',al:'r',n:1,v:function(x){return x.admin},f:function(x){return'<span style="color:var(--crit)">'+rp(x.admin)+'</span>'}},
    {k:'l',l:'Biaya Layanan dan Lain',al:'r',n:1,v:function(x){return x.lain-(x.aff||0)},f:function(x){return'<span style="color:var(--warn)">'+rp(x.lain-(x.aff||0))+'</span>'}},{k:'af',l:'Komisi Affiliate',al:'r',n:1,v:function(x){return x.aff||0},f:function(x){return x.aff?'<span style="color:var(--crit)">'+rp(x.aff)+'</span>':'<span class="dim">-</span>'}},{k:'d',l:'Pencairan Dana',al:'r',n:1,v:function(x){return x.cair},f:function(x){return'<b>'+rp(x.cair)+'</b>'}}];
  var impBtn='<button type="button" class="btn" data-act="mp-sync">Sinkronisasi Status</button><button type="button" class="btn primary" data-act="mp-open" data-k="cair">Import Penghasilan</button>';
  return'<div class="grid">'+mpBanner()+'<section class="card s12 mpcard">'+mpHead('mp-bl',MP_ICO.cair,'Pencairan Dana','<span class="chip acc">FINANCE</span> Rekonsiliasi omzet dan biaya admin dari Marketplace.',impBtn)+mpChTabs('mp-chc',m.chC)+mpToolbar('Cari No. Pesanan...',mpTokoSel())+'</section>'+mpImportCard('cair',['Shopee','TikTok','Tokopedia','Lazada'],'Penghasilan / Income Released')+
    '<section class="card s12">'+table('mpcair',cols,rows,{empty:'Belum ada data pencairan pada periode ini.'})+'<div class="sumline" style="margin-top:10px"><span><b>'+rows.length+'</b> pesanan</span><span>Omzet <b>'+rp(sum(rows,function(x){return x.omzet}))+'</b></span><span>Biaya admin <b>'+rp(sum(rows,function(x){return x.admin}))+'</b></span><span>Biaya lain <b>'+rp(sum(rows,function(x){return x.lain}))+'</b></span><span>Pencairan <b>'+rp(sum(rows,function(x){return x.cair}))+'</b></span></div></section></div>';
}
function viewMpMutasi(){
  var m=mpS(),q=m.q.trim().toLowerCase();
  var rows=S.data.mpm.filter(function(x){return mpChOk(m.chM,x.ch)&&mpInRange(x.tgl)&&(!m.toko||x.toko===m.toko)&&(!m.tipe||(m.tipe==='masuk'?x.masuk>0:x.keluar>0))&&(!q||[x.no,x.ket,x.tipe].join(' ').toLowerCase().indexOf(q)>=0)});
  var cols=[{k:'t',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(x.tgl)}},{k:'y',l:'Tipe Transaksi',v:function(x){return x.tipe},f:function(x){return esc(x.tipe||'-')}},{k:'k',l:'Keterangan & No. Pesanan',v:function(x){return x.ket},f:function(x){return esc(x.ket||'')+(x.no?'<br><small class="mono dim">'+esc(x.no)+'</small>':'')}},
    {k:'o',l:'Dana Keluar',al:'r',n:1,v:function(x){return x.keluar},f:function(x){return x.keluar?'<span style="color:var(--crit)">'+rp(x.keluar)+'</span>':''}},{k:'i',l:'Dana Masuk',al:'r',n:1,v:function(x){return x.masuk},f:function(x){return x.masuk?'<span style="color:var(--ok)">'+rp(x.masuk)+'</span>':''}},{k:'s',l:'Saldo Akhir',al:'r',n:1,v:function(x){return x.saldo},f:function(x){return x.saldo?'<b>'+rp(x.saldo)+'</b>':''}}];
  var tp='<select id="mpTipe" aria-label="Tipe transaksi"><option value="">Semua Transaksi</option><option value="masuk"'+(m.tipe==='masuk'?' selected':'')+'>Dana Masuk</option><option value="keluar"'+(m.tipe==='keluar'?' selected':'')+'>Dana Keluar</option></select>';
  return'<div class="grid">'+mpBanner()+'<section class="card s12 mpcard">'+mpHead('mp-bl',MP_ICO.mut,'Audit Mutasi Saldo','<span class="chip acc">FINANCE</span> Lacak denda retur, kompensasi, dan penarikan dompet.','<button type="button" class="btn primary" data-act="mp-open" data-k="mut">Import Riwayat Saldo</button>')+mpChTabs('mp-chm',m.chM)+mpToolbar('Cari Pesanan / Deskripsi...',mpTokoSel()+tp)+'</section>'+mpImportCard('mut',['Shopee','TikTok','Tokopedia','Lazada'],'Riwayat Saldo')+
    '<section class="card s12">'+table('mpmut',cols,rows,{empty:'Tidak ada data mutasi ditemukan. Coba ubah filter tanggal atau pencarian Anda.'})+'<div class="sumline" style="margin-top:10px"><span><b>'+rows.length+'</b> data</span><span>Dana keluar <b>'+rp(sum(rows,function(x){return x.keluar}))+'</b></span><span>Dana masuk <b>'+rp(sum(rows,function(x){return x.masuk}))+'</b></span></div></section></div>';
}
function mpHdrText(sheets){var t='';sheets.forEach(function(R){(R||[]).slice(0,40).forEach(function(r){(r||[]).forEach(function(c){if(typeof c==='string'&&c.length<60)t+=' '+mpN(c)})})});return t+' '}
function mpGuessCh(sheets){
  var t=mpHdrText(sheets);
  if(/ ordernumber | orderitemid | lazadaid /.test(t))return'Lazada';
  if(/ trackingid | idpesananpenyesuaian | idreferensi | sellersku /.test(t)&&!/ nomorreferensisku /.test(t))return'TikTok';
  return'Shopee';
}
async function mpReadFiles(files,kind){
  var m=mpS(),toko=String(m.impToko||'').trim();m.msg='';m.msgErr=false;S.msg.mpForm=null;
  if(!toko){m.prev=null;m.msg='Isi akun toko lebih dulu (langkah 1), lalu pilih file lagi.';m.msgErr=true;renderView();return}
  var groups={},errs=[],lines=[];
  function G(n){return groups[n]||(groups[n]={apps:[],upds:[]})}
  var seen={};
  for(var i=0;i<files.length;i++){
    var f=files[i],sheets;
    try{sheets=/\.csv$/i.test(f.name)?[parseCsv(await f.text())]:(function(o){return Object.keys(o).map(function(k){return o[k]})})(await readXlsxAll(await f.arrayBuffer()))}
    catch(e){errs.push(f.name+': '+String(e&&e.message||e));continue}
    var jobs;
    if(kind==='uni'){var g=mpGuessCh(sheets);jobs=[['ord',g],['cair',g],['mut',g]]}
    else jobs=[[kind==='cair'?'cair':kind==='mut'?'mut':'ord',kind==='shopee'?'Shopee':kind==='lazada'?'Lazada':kind==='tiktok'?(m.impCh||'TikTok'):(m.impCh||'Shopee')]];
    var got=0;
    jobs.forEach(function(j){
      var ty=j[0],ch=j[1],r=(ty==='cair'?mpParseCair:ty==='mut'?mpParseMut:mpParseOrders)(sheets,ch,toko);
      if(!r||!r.length)return;got++;
      if(ty==='ord'){
        var ex=G('MpPesanan'),old={};S.data.mpp.forEach(function(x){old[x.ch+'|'+x.no]=x});var n0=0,u0=0,sn=seen.ord||(seen.ord={});
        r.forEach(function(x){var k=x.ch+'|'+x.no,o=old[k];if(sn[k])return;sn[k]=1;
          if(!o){ex.apps.push(x);n0++}else['status','resi'].forEach(function(fl){if(x[fl]&&String(o[fl])!==String(x[fl])){ex.upds.push({sheet:'MpPesanan',obj:o,field:fl,value:x[fl]});u0++}})});
        lines.push(f.name+': pesanan '+ch+' '+r.length+' dibaca, '+n0+' baru, '+u0+' perubahan');
      }else{
        var nm=ty==='cair'?'MpCair':'MpMutasi',arr=ty==='cair'?S.data.mpc:S.data.mpm,sn2=seen[ty]||(seen[ty]={});
        var kf=ty==='cair'?function(x){return[x.ch,x.toko,x.no,x.tgl,x.cair].join('|')}:function(x){return[x.ch,x.toko,x.tgl,x.tipe,x.ket,x.no,x.keluar,x.masuk].join('|')};
        arr.forEach(function(x){sn2[kf(x)]=1});var n1=0;
        r.forEach(function(x){var k=kf(x);if(!sn2[k]){sn2[k]=1;G(nm).apps.push(x);n1++}});
        lines.push(f.name+': '+(ty==='cair'?'pencairan ':'mutasi ')+ch+' '+r.length+' baris, '+n1+' baru');
      }
    });
    if(!got)errs.push(f.name+': format kolom tidak dikenali'+(kind==='uni'?'.':' untuk menu ini.'));
  }
  var n=0,u=0;Object.keys(groups).forEach(function(k){n+=groups[k].apps.length;u+=groups[k].upds.length});
  m.prev={kind:kind,groups:groups,n:n,u:u,text:lines.join(' | ')+(u>40?' (banyak pembaruan, penyimpanan bisa agak lama)':''),err:errs.join('\n')};renderView();
}
async function mpSave(){
  var m=mpS(),pv=m.prev;if(!pv||S.busy)return;
  var ap=[],ups=[],miss=[];
  Object.keys(pv.groups).forEach(function(k){var g=pv.groups[k];if(g.apps.length)ap.push([k,g.apps]);ups=ups.concat(g.upds);if(!S.demo&&!S.idx[k])miss.push(k)});
  if(miss.length){m.msg='Sheet '+miss.join(', ')+' belum ada. Klik "Buat sheet Marketplace" di atas.';m.msgErr=true;renderView();return}
  S.msg.mpForm=null;
  await commit('mpForm',{appends:ap,updates:ups,ok:pv.n+' data baru'+(pv.u?' dan '+pv.u+' pembaruan':'')+' dari marketplace diimpor.',after:function(){var dd=[];ap.forEach(function(a){a[1].forEach(function(x){var d=String(x.waktu||x.tgl||'').slice(0,10);if(d)dd.push(d)})});dd.sort();if(dd[0]&&dd[0]<m.from)m.from=dd[0];m.prev=null;m.open={}}});
}
/* ---------- Semua Pesanan (gabungan) ---------- */
function mpSA(){var m=mpS();return m.sa||(m.sa={tab:'Semua',ch:'',pay:'',sel:{},add:false,bulkSt:'Dikirim',bulkPay:'Cair',del:false})}
function mpKey(x){return x.ch+'|'+x.no}
/* Nomor pesanan atau resi yang bisa diklik untuk membuka rincian pesanan dan pencairan */
function mpLink(x,text,sz){return'<button type="button" class="mplink mono'+(sz==='s'?' sm':'')+'" data-act="mp-detail" data-ch="'+esc(x.ch)+'" data-no="'+esc(x.no)+'" title="Lihat rincian pesanan dan pencairan">'+esc(text)+'</button>'}
function mpFind(ch,no){return S.data.mpp.find(function(x){return x.ch===ch&&x.no===no})||S.data.mpp.find(function(x){return x.no===no})}
function mpDetailClose(){S.mpd=null;var el=$('mpDetail');if(el){el.hidden=true;el.innerHTML=''}}
function mpDetailOpen(ch,no){S.mpd={ch:ch,no:no};mpDetailRender()}
function mpDetailDelete(){
  if(!canDelete())return delDenied();
  var x=S.mpd&&mpFind(S.mpd.ch,S.mpd.no);if(!x||S.busy)return;
  var cr=S.data.mpc.filter(function(c){return c.no===x.no&&(!c.ch||c.ch===x.ch)}),dels=[{sheet:'MpPesanan',objs:[x]}];
  if(cr.length)dels.push({sheet:'MpCair',objs:cr});
  commit('mpdDel',{deletes:dels,ok:'Pesanan '+x.no+' dihapus.',after:function(){mpDetailClose();toast('Pesanan '+x.no+' dihapus.')}});
}
function mpDetailRender(){
  var el=$('mpDetail');if(!el)return;
  if(!S.mpd){mpDetailClose();return}
  var x=mpFind(S.mpd.ch,S.mpd.no);if(!x){mpDetailClose();return}
  var cr=S.data.mpc.filter(function(c){return c.no===x.no&&(!c.ch||c.ch===x.ch)});if(!cr.length)cr=S.data.mpc.filter(function(c){return c.no===x.no});
  var rs=String(x.resi||'').toLowerCase(),pc=rs?(S.data.pencairan||[]).filter(function(c){return String(c.resi||'').toLowerCase()===rs}):[],pg=rs?(S.data.pengiriman||[]).filter(function(c){return String(c.resi||'').toLowerCase()===rs}):[];
  var it=String(x.item||'').split('|').filter(Boolean).map(function(q){var a=q.split('~');return{k:a[0],n:a[1],q:+a[2]||0}});
  var cairNo={};cr.forEach(function(c){cairNo[c.no]=1});var pay=mpPay(x,cairNo);
  function kv(k,v){return'<div><dt>'+esc(k)+'</dt><dd>'+(v===''||v==null?'<span class="dim">-</span>':v)+'</dd></div>'}
  function money(k,v,cls){return'<div class="mpd-r'+(cls?' '+cls:'')+'"><span>'+esc(k)+'</span><b class="mono">'+rp(v)+'</b></div>'}
  var itemsH=it.length?'<table class="mpd-t"><thead><tr><th>Kode</th><th>Produk</th><th class="r">Qty</th></tr></thead><tbody>'+it.map(function(i){return'<tr><td class="mono">'+esc(i.k)+'</td><td>'+esc(i.n||'')+'</td><td class="r">'+nf.format(i.q)+'</td></tr>'}).join('')+'</tbody></table>':'<p class="dim">Rincian item tidak tersedia.</p>';
  var potong=0,bersih=0,pencairH;
  if(cr.length){
    var om=sum(cr,function(c){return c.omzet}),ad=sum(cr,function(c){return c.admin}),ln=sum(cr,function(c){return c.lain}),cs=sum(cr,function(c){return c.cair}),sel=om-ad-ln-cs;
    potong=ad+ln;bersih=cs;
    pencairH='<div class="mpd-box">'+money('Nilai pesanan (omzet)',om)+money('Biaya admin marketplace',-ad,'neg')+money('Biaya lain (voucher, ongkir, layanan)',-ln,'neg')+money('Total potongan',-(ad+ln),'neg sub')+money('Dana dicairkan',cs,'tot')+'</div>'+
      '<dl class="mpd-g">'+kv('Tanggal cair',esc(cr.map(function(c){return c.tgl}).filter(Boolean).join(', ')))+kv('Potongan terhadap omzet',om?dec((ad+ln)/om*100)+'%':'-')+'</dl>'+
      (Math.abs(sel)>1?'<p class="msg err" style="margin-top:8px">Selisih '+rp(sel)+' antara omzet dikurangi potongan dan dana yang dicairkan. Periksa file pencairan.</p>':'');
  }else pencairH='<p class="dim">Dana belum cair (ditahan). Import laporan pencairan dari Seller Centre untuk melihat potongan.</p>';
  var codH='';
  if(pc.length){
    var tg=sum(pc,function(c){return c.total}),og=sum(pc,function(c){return c.ongkir}),fe=sum(pc,function(c){return c.fee});
    codH='<section class="mpd-s"><h3>Pencairan COD kurir</h3><div class="mpd-box">'+money('Grand total (nilai ditagih)',tg)+money('Ongkir',-og,'neg')+money('Biaya COD',-fe,'neg')+money('Total potongan',-(og+fe),'neg sub')+money('Dana COD diterima',tg-og-fe,'tot')+'</div><dl class="mpd-g">'+kv('Tanggal cair',esc(pc.map(function(c){return fd(c.tglCair)}).join(', ')))+kv('Tgl kirim',pc[0].tglKirim?esc(fd(pc[0].tglKirim)):'')+kv('Tgl sampai',pc[0].tglSampai?esc(fd(pc[0].tglSampai)):'')+kv('Penerima',esc(pc[0].penerima||''))+'</dl></section>';
  }
  var pgH='';
  if(pg.length){var g=pg[0];pgH='<section class="mpd-s"><h3>Status pengiriman kurir</h3><dl class="mpd-g">'+kv('Ekspedisi',esc(g.eks||g.sumber||''))+kv('Status',chip(g.stPaket||g.status||'-',''))+kv('Tgl kirim',g.tglKirim?esc(fd(g.tglKirim)):'')+kv('Tgl status',g.tglStatus?esc(fd(g.tglStatus)):'')+kv('Nilai barang',g.nilai?rp(g.nilai):'')+kv('COD / tagihan',g.cod?rp(g.cod):'')+'</dl></section>'}
  el.innerHTML='<div class="modal-back" data-act="mpd-close"></div><section class="modal-card wide" role="dialog" aria-modal="true" aria-labelledby="mpdT">'+
    '<div class="cardhead"><div><h2 id="mpdT" style="margin:0">Pesanan <span class="mono">'+esc(x.no)+'</span></h2><div class="fptags" style="margin-top:6px"><span class="fptag mpch">'+esc(x.toko||x.ch)+'</span>'+chip(x.status||'-',MP_ST[x.status]||'')+chip(pay.toUpperCase(),pay==='Cair'?'ok':'warn')+'</div></div><button type="button" class="btn sm" data-act="mpd-close" aria-label="Tutup">&times;</button></div>'+
    '<section class="mpd-s"><h3>Rincian pesanan</h3><dl class="mpd-g">'+kv('Waktu',esc(x.waktu||''))+kv('Pelanggan',esc(x.pelanggan||''))+kv('Kota / kab.',esc(x.kota||''))+kv('Kurir',esc(x.kurir||''))+kv('No resi',x.resi?'<span class="mono">'+esc(x.resi)+'</span>':'')+kv('Metode bayar',esc(x.metode||''))+'</dl>'+itemsH+
      '<div class="mpd-box">'+money('Ongkir',x.ongkir||0)+money('Total pesanan',x.total,'tot')+'</div></section>'+
    '<section class="mpd-s"><h3>Pencairan marketplace dan potongan</h3>'+pencairH+'</section>'+codH+pgH+
    '<div class="actions" style="margin-top:14px">'+(S.mpd.conf?'<span class="warnline">Yakin menghapus pesanan ini'+(cr.length?' beserta '+cr.length+' data pencairannya':'')+'? Tidak bisa dibatalkan'+(S.demo?'':' dan mengosongkan baris di Google Sheets')+'.</span><button type="button" class="btn danger" data-act="mpd-del-yes"'+(S.busy?' disabled':'')+'>Ya, hapus</button><button type="button" class="btn" data-act="mpd-del-no">Batal</button>':'<button type="button" class="btn" data-act="mpd-close">Tutup</button>'+(canDelete()?'<button type="button" class="btn danger ml" data-act="mpd-del">Hapus pesanan</button>':''))+'<p class="msg" data-for="mpdDel" style="margin:0"></p></div></section>';
  el.hidden=false;
}
function mpPay(x,cairNo){return x.bayar||(cairNo[x.no]?'Cair':'Ditahan')}
function mpColsMissing(){var ix=S.idx.MpPesanan;return!S.demo&&ix&&(ix.ongkir===undefined||ix.metode===undefined||ix.bayar===undefined)}
async function mpAddCols(){
  if(S.busy||S.demo)return;S.busy=true;renderView();
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    var r=rowsOf(await call(m,'get_values',{spreadsheetId:S.sheetId,range:sheetRef('MpPesanan')+'!A1:AZ1'})),hd=r[0]||[],last=-1;
    for(var i=0;i<hd.length;i++)if(String(hd[i]==null?'':hd[i]).trim()!=='')last=i;
    var names=SCHEMA.MpPesanan.cols.filter(function(c){return S.idx.MpPesanan[c[1]]===undefined}).map(function(c){return c[0]});
    if(names.length)await call(m,'update_values',{spreadsheetId:S.sheetId,range:sheetRef('MpPesanan')+'!'+colLetter(last+1)+'1',values:[names]});
    toast('Kolom ditambahkan di sheet MpPesanan: '+names.join(', ')+'.');
  }catch(e){toast(errMsg(e),true)}
  finally{S.busy=false}
  await loadAll(true);renderAll();
}
function mpSemuaRows(){
  var m=mpS(),a=mpSA(),q=m.q.trim().toLowerCase(),cair={};S.data.mpc.forEach(function(x){cair[x.no]=1});
  return{cair:cair,rows:S.data.mpp.filter(function(x){
    if(!mpInRange(x.waktu))return false;
    if(a.ch&&x.ch!==a.ch)return false;if(m.toko&&x.toko!==m.toko)return false;
    if(a.pay&&mpPay(x,cair)!==a.pay)return false;
    var t=a.tab;
    if(t==='Pesanan Baru'&&!(x.status==='Belum Bayar'||(x.status==='Perlu Dikemas'&&!x.resi)))return false;
    if(t==='Perlu Dikemas'&&x.status!=='Perlu Dikemas')return false;
    if(t==='Dikirim'&&x.status!=='Dikirim')return false;
    if(t==='Selesai'&&x.status!=='Selesai')return false;
    if(t==='Batal / Retur'&&x.status!=='Dibatalkan'&&x.status!=='Pengembalian')return false;
    return!q||[x.no,x.pelanggan,x.resi,x.item,x.kota,x.kurir].join(' ').toLowerCase().indexOf(q)>=0;
  })};
}
function viewMpSemua(){
  var m=mpS(),a=mpSA(),R=mpSemuaRows(),rows=R.rows,cair=R.cair,selN=rows.filter(function(x){return a.sel[mpKey(x)]}).length,allOn=rows.length&&selN===rows.length;
  var tabs=['Semua','Pesanan Baru','Perlu Dikemas','Dikirim','Selesai','Batal / Retur'];
  var tb='<div class="mptabs" role="tablist">'+tabs.map(function(t){return'<button type="button" role="tab" class="mptab'+(t===a.tab?' on':'')+'" aria-selected="'+(t===a.tab)+'" data-act="mpa-tab" data-v="'+t+'">'+t+'</button>'}).join('')+'</div>';
  var chSel='<select id="mpaCh" aria-label="Channel"><option value="">Semua Channel</option>'+['Shopee','TikTok','Tokopedia','Lazada'].map(function(c){return'<option'+(a.ch===c?' selected':'')+'>'+c+'</option>'}).join('')+'</select>';
  var paySel='<select id="mpaPay" aria-label="Pembayaran"><option value="">Semua Pembayaran</option>'+['Ditahan','Cair'].map(function(c){return'<option'+(a.pay===c?' selected':'')+'>'+c+'</option>'}).join('')+'</select>';
  var cols=[{k:'c',l:'Pilih',ns:1,v:function(){return''},f:function(x){return'<input type="checkbox" data-act="mpa-ck" data-k="'+esc(mpKey(x))+'"'+(a.sel[mpKey(x)]?' checked':'')+' aria-label="Pilih '+esc(x.no)+'">'}},
    {k:'w',l:'ID & Waktu',v:function(x){return x.waktu},f:function(x){return'<div class="fptags"><span class="fptag mpch">'+esc(x.ch+(x.toko?' - '+x.toko:''))+'</span></div>'+mpLink(x,x.no,'b')+'<br><small class="dim">'+esc(x.waktu)+'</small>'}},
    {k:'p',l:'Detail Produk',v:function(x){return x.item},f:function(x){var it=String(x.item||'').split('|').filter(Boolean).map(function(s){var p=s.split('~');return{k:p[0],n:p[1],q:p[2]}});if(!it.length)return'<span class="dim">-</span>';return'<b>'+esc(it[0].q)+'x</b> '+esc(it[0].n||it[0].k)+'<br><small class="dim">'+esc(it[0].k)+(it.length>1?' &middot; +'+(it.length-1)+' item lain':'')+'</small>'}},
    {k:'u',l:'Pelanggan',v:function(x){return x.pelanggan},f:function(x){return'<b>'+esc(x.pelanggan||'-')+'</b><br><small class="dim">'+esc(x.kota||'')+'</small>'+(x.cat?'<br><small class="dim" title="'+esc(x.cat)+'">Catatan: '+esc(x.cat.length>60?x.cat.slice(0,60)+'…':x.cat)+'</small>':'')}},
    {k:'r',l:'Kurir & Resi',v:function(x){return x.kurir},f:function(x){return esc(x.kurir||'-')+'<br>'+(x.resi?mpLink(x,x.resi,'s'):'')}},
    {k:'o',l:'Ongkir',al:'r',n:1,v:function(x){return x.ongkir||0},f:function(x){return x.ongkir?rp(x.ongkir):'<span class="dim">-</span>'}},
    {k:'t',l:'Total',al:'r',n:1,v:function(x){return x.total},f:function(x){return'<b>'+rp(x.total)+'</b>'}},
    {k:'y',l:'Pembayaran',v:function(x){return mpPay(x,cair)},f:function(x){var p=mpPay(x,cair);return chip(p.toUpperCase(),p==='Cair'?'ok':'warn')+(x.metode?'<br><small class="dim">'+esc(x.metode)+'</small>':'')}},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return chip(x.status.toUpperCase(),MP_ST[x.status]||'')}}];
  var head='<section class="card s12 mpcard">'+mpHead('mp-bl',MP_ICO.all,'Semua Pesanan','<span class="chip acc">GABUNGAN</span> Pantau arus pesanan dari seluruh kanal penjualan.',mpRefreshBtn()+'<button type="button" class="btn dark" data-act="mp-open" data-k="uni">Import Universal</button><button type="button" class="btn primary" data-act="mpa-add">+ Tambah Pesanan</button>')+tb+mpToolbar(null,chSel+mpTokoSel()+paySel)+'</section>';
  var cd=mpColsMissing()?'<section class="card s12"><h2>Kolom baru diperlukan</h2><p class="hint">Sheet MpPesanan belum punya kolom Ongkir, Metode Bayar, dan Pembayaran.</p><div class="actions"><button type="button" class="btn primary" data-act="mp-addcols"'+(S.busy?' disabled':'')+'>Tambah kolom otomatis</button></div></section>':'';
  var addF='';
  if(a.add){
    var tl=mpTokos();
    addF=formCard('mpaForm','Tambah pesanan manual',
      sel('mpaCh2','Channel',['Shopee','TikTok','Tokopedia','Lazada','Lainnya'].map(function(c){return'<option>'+c+'</option>'}).join(''))+
      '<label for="mpaToko">Toko<input id="mpaToko" list="mpaTl" autocomplete="off"><datalist id="mpaTl">'+tl.map(function(k){return'<option value="'+esc(k)+'">'}).join('')+'</datalist></label>'+
      inp('mpaNo','No. Pesanan','required')+inp('mpaWkt','Waktu pesanan','type="datetime-local" value="'+iso(TODAY)+'T09:00"')+
      inp('mpaCust','Pelanggan','required')+inp('mpaKota','Kota / Kabupaten')+inp('mpaKurir','Kurir')+inp('mpaResi','No. Resi / AWB')+
      inp('mpaSku','SKU','')+inp('mpaNama','Nama produk','')+inp('mpaQty','Jumlah','type="number" min="1" value="1"')+
      inp('mpaOng','Ongkir','type="number" min="0" value="0"')+inp('mpaTot','Total (Rp)','type="number" min="0" required')+
      sel('mpaMet','Metode bayar','<option>Online</option><option>COD</option>')+
      sel('mpaSt','Status','<option>Perlu Dikemas</option><option>Belum Bayar</option><option>Dikirim</option><option>Selesai</option>'),
      'Simpan pesanan');
  }
  var bar=selN?'<div class="mpbulk" role="toolbar" aria-label="Aksi massal"><b class="mpbn">'+selN+'</b> Terpilih'+
    '<span class="mpsep"></span><select id="mpaBP" aria-label="Pembayaran">'+['Ditahan','Cair'].map(function(c){return'<option'+(a.bulkPay===c?' selected':'')+'>'+c+'</option>'}).join('')+'</select><button type="button" class="btn sm" data-act="mpa-bulk" data-w="bayar"'+(S.busy?' disabled':'')+'>Pembayaran</button>'+
    '<select id="mpaBS" aria-label="Logistik">'+['Perlu Dikemas','Dikirim','Selesai','Dibatalkan','Pengembalian'].map(function(c){return'<option'+(a.bulkSt===c?' selected':'')+'>'+c+'</option>'}).join('')+'</select><button type="button" class="btn sm" data-act="mpa-bulk" data-w="status"'+(S.busy?' disabled':'')+'>Logistik</button>'+
    (canDelete()?'<button type="button" class="btn sm mpdel" data-act="mpa-bulk" data-w="del"'+(S.busy?' disabled':'')+'>'+(a.del?'Yakin hapus '+selN+'?':'Hapus')+'</button>':'')+'<button type="button" class="btn sm" data-act="mpa-clear" aria-label="Batal pilih">&times;</button></div>':'';
  var mg=S.msg.mpSa;
  return'<div class="grid">'+mpBanner()+cd+head+mpImportCard('uni',['Shopee'],'laporan (pesanan, pencairan, atau saldo; jenis dikenali otomatis)')+addF+
    '<section class="card s12"><div class="sumline" style="margin:0 0 8px"><label class="chk"><input type="checkbox" data-act="mpa-all"'+(allOn?' checked':'')+'> Pilih semua ('+rows.length+')</label><span><b>'+selN+'</b> dipilih</span></div>'+(mg?'<p class="msg'+(mg.err?' err':'')+'" style="margin-bottom:8px">'+esc(mg.t)+'</p>':'')+
    table('mpsemua',cols,rows,{empty:'Tidak ada pesanan ditemukan.'})+'<div class="sumline" style="margin-top:10px"><span><b>'+rows.length+'</b> pesanan</span><span>Total nilai (tanpa batal) <b>'+rp(sum(rows,function(x){return x.status==='Dibatalkan'?0:x.total}))+'</b></span></div></section>'+bar+'</div>';
}
function mpaSave(){
  var a=mpSA(),no=v('mpaNo').trim(),ch=v('mpaCh2'),toko=v('mpaToko').trim()||ch;
  if(!no||!v('mpaCust').trim())return fail('mpaForm','Isi No. Pesanan dan pelanggan.');
  if(S.data.mpp.some(function(x){return x.ch===ch&&x.no===no}))return fail('mpaForm','No. Pesanan '+no+' sudah ada di '+ch+'.');
  if(!S.demo&&!S.idx.MpPesanan)return fail('mpaForm','Sheet MpPesanan belum ada. Klik "Buat sheet Marketplace".');
  var w=mpDate(v('mpaWkt').replace('T',' ')),it=(v('mpaSku').trim()||v('mpaNama').trim())?[v('mpaSku').trim(),v('mpaNama').trim(),Math.max(1,+v('mpaQty')||1)].map(function(x){return String(x).replace(/[|~]/g,' ')}).join('~'):'';
  commit('mpaForm',{appends:[['MpPesanan',[{ch:ch,toko:toko,no:no,waktu:w,pelanggan:v('mpaCust').trim(),kota:v('mpaKota').trim(),kurir:v('mpaKurir').trim(),resi:v('mpaResi').trim(),item:it,total:+v('mpaTot')||0,status:v('mpaSt'),imp:iso(TODAY),ongkir:+v('mpaOng')||0,metode:v('mpaMet'),bayar:''}]]],ok:'Pesanan '+no+' ditambahkan.',after:function(){a.add=false}});
}
async function mpaBulk(w){
  var a=mpSA(),R=mpSemuaRows(),sel=R.rows.filter(function(x){return a.sel[mpKey(x)]});if(!sel.length||S.busy)return;
  S.msg.mpSa=null;
  var done=function(){a.sel={};a.del=false};
  if(w==='del'&&!canDelete()){a.del=false;renderView();return delDenied()}
  if(w==='del'){if(!a.del){a.del=true;renderView();return}return commit('mpSa',{deletes:[{sheet:'MpPesanan',objs:sel}],ok:sel.length+' pesanan dihapus.',after:done})}
  var f=w==='status'?'status':'bayar',val=w==='status'?a.bulkSt:a.bulkPay;
  if(!S.demo&&S.idx.MpPesanan&&S.idx.MpPesanan[f]===undefined){S.msg.mpSa={t:'Kolom belum ada di sheet MpPesanan. Klik "Tambah kolom otomatis" dulu.',err:true};renderView();return}
  await commit('mpSa',{updates:sel.map(function(x){return{sheet:'MpPesanan',obj:x,field:f,value:val}}),ok:sel.length+' pesanan diubah ke '+val+'.',after:done});
}
/* ---------- Akun Toko (Pengaturan) ---------- */
var TOKO_PLAT=['Shopee','TikTok','Tokopedia','Lazada'];
function tokoMissing(){return!S.demo&&!S.idx.Toko}
function tokoActive(plat){return S.data.toko.filter(function(t){return norm(t.status)!=='nonaktif'&&(!plat||(plat==='TikTok'||plat==='Tokopedia'?(t.plat==='TikTok'||t.plat==='Tokopedia'):t.plat===plat))})}
function viewSetToko(){
  var T=S.data.toko,ed=S.tokoEd,cur=ed!=null&&ed>=0?T[ed]:null,gl=gudangList(S.data);
  var banner=tokoMissing()?'<section class="card s12"><h2>Sheet Toko belum ada</h2><p class="hint">Daftar akun toko disimpan di sheet <b>Toko</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="Toko"'+(S.busy?' disabled':'')+'>Buat sheet Toko</button></div></section>':'';
  var form=ed!=null?formCard('tokoForm',cur?'Ubah akun toko':'Tambah akun toko',
    sel('tkPlat','Platform',TOKO_PLAT.map(function(x){return'<option'+((cur?cur.plat:'Shopee')===x?' selected':'')+'>'+x+'</option>'}).join(''))+
    inp('tkAlias','Alias (nama pendek)','required value="'+esc(cur?cur.alias:'')+'" placeholder="Contoh: Official"')+
    inp('tkUser','Username / ID asli toko','value="'+esc(cur?cur.user:'')+'" placeholder="Nama toko di marketplace"')+
    sel('tkGud','Gudang default','<option value="">'+esc(GUDANG0)+' (default)</option>'+gl.map(function(g){return'<option'+(cur&&cur.gudang===g?' selected':'')+'>'+esc(g)+'</option>'}).join(''))+
    sel('tkStat','Status','<option'+(!cur||norm(cur.status)!=='nonaktif'?' selected':'')+'>Aktif</option><option'+(cur&&norm(cur.status)==='nonaktif'?' selected':'')+'>Nonaktif</option>'),
    cur?'Simpan perubahan':'Simpan toko','Alias dipakai sebagai nama toko saat impor laporan marketplace.'):'';
  var cols=[{k:'a',l:'Platform & Alias',v:function(t){return t.alias},f:function(t){return'<b>'+esc(t.alias)+'</b><br><span class="fptag mpch">'+esc(t.plat)+'</span>'}},
    {k:'u',l:'Username / ID Asli',v:function(t){return t.user},f:function(t){return esc(t.user||'-')}},
    {k:'g',l:'Gudang Default',v:function(t){return t.gudang},f:function(t){return'<span class="chip">'+esc(t.gudang||GUDANG0+' (default)')+'</span>'}},
    {k:'s',l:'Status',v:function(t){return t.status},f:function(t){return norm(t.status)==='nonaktif'?chip('NONAKTIF','crit'):chip('AKTIF','ok')}},
    {k:'x',l:'Aksi',ns:1,al:'r',v:function(t){return''},f:function(t){var i=T.indexOf(t);return'<button type="button" class="btn sm" data-act="toko-edit" data-i="'+i+'">Ubah</button> <button type="button" class="btn sm" data-act="toko-del" data-i="'+i+'"'+(S.busy?' disabled':'')+'>'+(S.tokoDel===i?'Yakin hapus?':'Hapus')+'</button>'}}];
  return'<div class="grid">'+banner+'<section class="card s12"><div class="fphd"><span class="fpico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 9l1-5h14l1 5M4 9v11h16V9M4 9c0 2 3 2 4 0 1 2 3 2 4 0 1 2 3 2 4 0 1 2 4 2 4 0"/></svg></span><div style="flex:1;min-width:0"><h2>Manajemen Akun Toko</h2><p class="hint">Kelola daftar toko marketplace untuk kebutuhan import laporan.</p></div><button type="button" class="btn primary" data-act="toko-add">+ Tambah Toko</button></div></section>'+form+
    '<section class="card s12">'+table('toko',cols,T,{empty:'Belum ada akun toko. Klik "Tambah Toko".',nosort:true})+'</section></div>';
}
function onToko(){
  var plat=v('tkPlat'),alias=v('tkAlias').trim(),user=v('tkUser').trim(),gud=v('tkGud'),st=v('tkStat'),cur=S.tokoEd>=0?S.data.toko[S.tokoEd]:null;
  if(!alias)return fail('tokoForm','Isi alias toko.');
  if(S.data.toko.some(function(t){return t!==cur&&t.plat===plat&&norm(t.alias)===norm(alias)}))return fail('tokoForm','Alias '+alias+' sudah dipakai untuk '+plat+'.');
  var after=function(){S.tokoEd=null};
  if(!cur)return commit('tokoForm',{appends:[['Toko',[{plat:plat,alias:alias,user:user,gudang:gud,status:st}]]],ok:'Toko '+alias+' ('+plat+') ditambahkan.',after:after});
  var nv={plat:plat,alias:alias,user:user,gudang:gud,status:st},ups=[];
  Object.keys(nv).forEach(function(f){if(String(cur[f]||'')!==String(nv[f]))ups.push({sheet:'Toko',obj:cur,field:f,value:nv[f]})});
  if(!ups.length){after();renderView();return}
  commit('tokoForm',{updates:ups,ok:'Toko '+alias+' diperbarui.',after:after});
}
/* ---------- Claim Paket ---------- */
var CL_JENIS=['Paket Hilang','Paket Rusak','Isi Tidak Sesuai','Retur Tidak Kembali','Selisih COD / Ongkir','Lainnya'],CL_ST=['Diajukan','Diproses','Disetujui','Ditolak','Cair'];
function clMissing(){return!S.demo&&!S.idx.ClaimPaket}
function clOpen(c){return c.status==='Diajukan'||c.status==='Diproses'||c.status==='Disetujui'}
function clChip(s){return chip(s,s==='Cair'?'ok':s==='Ditolak'?'crit':s==='Disetujui'?'acc':'warn')}
function viewPkClaim(){
  var r=range(),C=S.data.claim,rows=C.filter(function(x){return x.tgl&&x.tgl>=r[0]&&x.tgl<r[1]&&qmatch(x.no,x.resi,x.pelanggan,x.kurir,x.jenis,x.status)}).sort(function(a,b){return b.tgl-a.tgl});
  var open=C.filter(clOpen),nilOpen=sum(open,function(x){return x.nilai}),cair=sum(C.filter(function(x){return x.status==='Cair'}),function(x){return x.cair});
  var banner=clMissing()?'<section class="card s12"><h2>Sheet ClaimPaket belum ada</h2><p class="hint">Claim paket disimpan di sheet <b>ClaimPaket</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="ClaimPaket"'+(S.busy?' disabled':'')+'>Buat sheet ClaimPaket</button></div></section>':'';
  var pk=S.data.paket.slice().sort(function(a,b){return b.tgl-a.tgl}).slice(0,400),claimed={};open.forEach(function(x){claimed[x.resi]=1});
  var po=pk.filter(function(p){return!claimed[p.resi]}).map(function(p){return'<option value="'+esc(p.resi)+'">'+esc(p.resi+' - '+p.pelanggan+' ('+p.kurir+', '+p.status+')')+'</option>'}).join('')||'<option value="">Belum ada paket</option>';
  var f1=formCard('clForm','Input claim paket',
    inp('cTgl','Tanggal claim','type="date" required value="'+iso(TODAY)+'"')+sel('cJenis','Jenis claim',CL_JENIS.map(function(j){return'<option>'+j+'</option>'}).join(''))+
    sel('cResi','Paket (No resi)',po,'wide')+inp('cNilai','Nilai claim (Rp)','type="number" min="1" step="1" required placeholder="Nilai barang atau ongkir yang diklaim"')+inp('cKet','Keterangan / kronologi','autocomplete="off"'),
    'Ajukan claim','Paket yang diklaim otomatis berstatus Bermasalah (untuk Hilang, Rusak, dan Isi Tidak Sesuai) dan riwayat pelacakan ditambah satu baris. Nomor claim dibuat otomatis.','s6');
  var ops=open.map(function(c){return'<option value="'+esc(c.no)+'">'+esc(c.no+' - '+c.resi+' ('+c.status+', '+rp(c.nilai)+')')+'</option>'}).join('')||'<option value="">Tidak ada claim aktif</option>';
  var f2=formCard('clUpForm','Perbarui status claim',
    sel('uNo','Claim',ops,'wide')+sel('uSt','Status baru',CL_ST.filter(function(s){return s!=='Diajukan'}).map(function(s){return'<option>'+s+'</option>'}).join(''))+inp('uTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+
    inp('uCair','Nilai cair (Rp, bila Cair)','type="number" min="0" step="1" placeholder="Nilai yang diterima"')+sel('uAkun','Diterima di (bila Cair)',cashOptions())+inp('uKet','Catatan','autocomplete="off"','wide'),
    'Simpan status','Status Cair mencatat kas masuk dan jurnal Dr Kas atau Bank, Cr Beban Transportasi (6400) sebagai pemulihan biaya. Status Ditolak tidak membuat jurnal.','s6');
  var cols=[{k:'t',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'n',l:'No Claim',v:function(x){return x.no},nw:1},
    {k:'r',l:'Resi & Kurir',v:function(x){return x.resi},f:function(x){return'<b>'+esc(x.resi)+'</b><br><span class="dim">'+esc(x.kurir)+'</span>'}},
    {k:'p',l:'Pelanggan',v:function(x){return x.pelanggan}},{k:'j',l:'Jenis',v:function(x){return x.jenis}},
    {k:'v',l:'Nilai Claim',al:'r',n:1,v:function(x){return x.nilai},f:function(x){return rp(x.nilai)}},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return clChip(x.status)}},
    {k:'c',l:'Cair',al:'r',n:1,v:function(x){return x.cair},f:function(x){return x.status==='Cair'?rp(x.cair)+'<br><span class="dim">'+esc(fd(x.tglCair))+'</span>':'<span class="dim">-</span>'}}];
  return'<div class="grid">'+banner+'<div class="s12"><div class="kpis">'+kpi('Claim aktif',String(open.length),'<span>Diajukan, diproses, disetujui</span>',open.length>0)+kpi('Nilai claim aktif',rpShort(nilOpen),'<span>Belum cair</span>')+kpi('Total sudah cair',rpShort(cair),'<span>Semua periode</span>')+kpi('Claim ditolak',String(C.filter(function(x){return x.status==='Ditolak'}).length),'<span>Semua periode</span>')+'</div></div>'+f1+f2+
    '<section class="card s12"><div class="cardhead ctl"><h2>Daftar claim paket</h2><span class="note">'+periodName()+'</span>'+dlBtns('claim')+'</div><div style="margin-top:12px">'+table('pkclaim',cols,rows,{empty:'Belum ada claim pada periode ini.'})+'</div></section></div>';
}
function onClaim(){
  var tgl=pdate(v('cTgl')),resi=v('cResi'),jn=v('cJenis'),nil=Math.round(num(v('cNilai'))),p=S.data.paket.find(function(x){return x.resi===resi});
  if(clMissing())return fail('clForm','Sheet ClaimPaket belum ada. Tekan "Buat sheet ClaimPaket" di atas.');
  if(!tgl||!p)return fail('clForm','Pilih paket dan isi tanggal claim.');
  if(!(nil>0))return fail('clForm','Isi nilai claim.');
  if(S.data.claim.some(function(c){return c.resi===resi&&clOpen(c)}))return fail('clForm','Paket '+resi+' masih punya claim aktif.');
  var no=nextNo(S.data.claim,'no','CLM-'+TODAY.getFullYear()+'-',4),ap=[['ClaimPaket',[{tgl:tgl,no:no,resi:resi,faktur:p.faktur,pelanggan:p.pelanggan,kurir:p.kurir,jenis:jn,nilai:nil,status:'Diajukan',tglCair:null,cair:0,akun:'',ket:v('cKet').trim(),oleh:salesInfo().nama}]]],ups=[];
  if(['Paket Hilang','Paket Rusak','Isi Tidak Sesuai'].indexOf(jn)>=0&&['Diterima','Retur','Bermasalah'].indexOf(p.status)<0){
    ups.push({sheet:'Paket',obj:p,field:'status',value:'Bermasalah'});
    if(S.demo||S.idx.Lacak)ap.push(['Lacak',[{tgl:tgl,resi:resi,status:'Bermasalah',lokasi:p.kurir,ket:'Claim '+no+' diajukan ('+jn+').'}]]);
  }
  commit('clForm',{appends:ap,updates:ups,ok:'Claim '+no+' diajukan untuk resi '+resi+', nilai '+rp(nil)+'.',after:function(){}});
}
function onClaimUp(){
  var c=S.data.claim.find(function(x){return x.no===v('uNo')}),st=v('uSt'),tgl=pdate(v('uTgl')),cair=Math.round(num(v('uCair'))),ak=v('uAkun')||'1100';
  if(!c||!tgl)return fail('clUpForm','Pilih claim dan isi tanggal.');
  var ups=[{sheet:'ClaimPaket',obj:c,field:'status',value:st}],ap=[],ket=v('uKet').trim();
  if(ket)ups.push({sheet:'ClaimPaket',obj:c,field:'ket',value:(c.ket?c.ket+' | ':'')+ket});
  if(st==='Cair'){
    if(!(cair>0))return fail('clUpForm','Isi nilai cair (Rp).');
    var k='Claim cair '+c.no+' - '+c.resi;
    ap.push(['Kas',[{tgl:tgl,ket:k,jenis:'Masuk',akun:accName(ak),jumlah:cair}]]);ap.push(['Jurnal',jLines(tgl,k,[[ak,cair,0],['6400',0,cair]])]);
    ups.push({sheet:'ClaimPaket',obj:c,field:'tglCair',value:tgl},{sheet:'ClaimPaket',obj:c,field:'cair',value:cair},{sheet:'ClaimPaket',obj:c,field:'akun',value:ak});
  }
  commit('clUpForm',{appends:ap,updates:ups,ok:'Claim '+c.no+' menjadi '+st+(st==='Cair'?', kas masuk '+rp(cair)+' dijurnal':'')+'.'});
}
function rClaim(D,o){
  var rep=R('claim','Laporan Claim Paket',perLabel(o));rep.divisi='Monitoring Paket';
  var L=(D.claim||[]).filter(function(x){return x.tgl&&(!o.from||x.tgl>=o.from)&&x.tgl<o.to}).sort(function(a,b){return a.tgl-b.tgl}),tn=0,tc=0;
  var rows=L.map(function(x){tn+=x.nilai;if(x.status==='Cair')tc+=x.cair;return{c:[fd(x.tgl),x.no,x.resi,x.kurir,x.jenis,fmtN(x.nilai),x.status,x.status==='Cair'?fmtN(x.cair):'-']}});
  rows.push({c:['Total '+L.length+' claim','','','','',fmtN(tn),'',fmtN(tc)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['Tanggal','No Claim','No Resi','Kurir','Jenis','Nilai Claim (Rp)','Status','Cair (Rp)'],['l','l','l','l','l','r','l','r'],[1.5,1.8,2.3,1.6,2.1,1.8,1.4,1.6],rows));
  return rep;
}

/* ---------- Kasir Petty Cash ---------- */
var PC_AKUN='1260';
function pcMissing(){return!S.demo&&!S.idx.PettyCash}
function pcPlafon(){return Math.round(num(getSet('pc.plafon','0')))||0}
function pcRun(){
  var L=S.data.petty.map(function(x,i){return{x:x,i:i}}).sort(function(a,b){return((a.x.tgl||0)-(b.x.tgl||0))||(a.i-b.i)}),s=0,m=new Map();
  L.forEach(function(e){s+=e.x.jenis==='Isi Ulang'?e.x.jumlah:-e.x.jumlah;m.set(e.x,s)});
  return{saldo:s,of:m};
}
function viewPetty(){
  var r=range(),run=pcRun(),pl=pcPlafon(),P=S.data.petty;
  var rows=P.filter(function(x){return x.tgl&&x.tgl>=r[0]&&x.tgl<r[1]&&qmatch(x.no,x.ket,x.pihak,x.akun,x.bukti,x.jenis)}).sort(function(a,b){return(b.tgl-a.tgl)||(b.no<a.no?-1:1)});
  var keluar=sum(P.filter(function(x){return x.tgl&&x.tgl>=r[0]&&x.tgl<r[1]&&x.jenis==='Pengeluaran'}),function(x){return x.jumlah}),masuk=sum(P.filter(function(x){return x.tgl&&x.tgl>=r[0]&&x.tgl<r[1]&&x.jenis==='Isi Ulang'}),function(x){return x.jumlah});
  var banner=pcMissing()?'<section class="card s12"><h2>Sheet PettyCash belum ada</h2><p class="hint">Transaksi kas kecil disimpan di sheet <b>PettyCash</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="PettyCash"'+(S.busy?' disabled':'')+'>Buat sheet PettyCash</button></div></section>':'';
  var low=pl>0&&run.saldo<pl*0.2,isi=pl>0?Math.max(0,pl-run.saldo):0;
  var kp=kpi('Saldo kas kecil',rpShort(run.saldo),'<span>Per hari ini</span>',run.saldo<0||low)+kpi('Plafon',pl?rpShort(pl):'-','<span>'+(pl?'Dana tetap (imprest)':'Belum diatur')+'</span>')+kpi('Pengeluaran periode',rpShort(keluar),'<span>'+periodName()+'</span>')+kpi('Perlu isi ulang',pl?rpShort(isi):'-','<span>'+(low?'Saldo di bawah 20% plafon':'Plafon dikurangi saldo')+'</span>',low);
  var bebanOpts=acctOptions('6300',function(a){return a.tipe==='Beban'});
  var form=formCard('pcForm','Catat transaksi kas kecil',
    sel('pcJenis','Jenis transaksi','<option value="Pengeluaran">Pengeluaran kas kecil</option><option value="Isi Ulang">Isi ulang kas kecil</option>')+inp('pcTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+inp('pcJml','Jumlah (Rp)','type="number" min="1" step="1" required')+
    '<label for="pcAkun" id="pcAkunL">Akun beban<select id="pcAkun">'+bebanOpts+'</select></label>'+'<label for="pcSumber" id="pcSumberL" hidden>Sumber dana isi ulang<select id="pcSumber">'+cashOptions()+'</select></label>'+
    inp('pcKet','Uraian','required autocomplete="off" placeholder="Contoh: Beli ATK, bensin kurir, konsumsi rapat"','wide')+inp('pcPihak','Penerima / pemohon','autocomplete="off"')+inp('pcBukti','No. nota / bukti','autocomplete="off"'),
    'Simpan transaksi','Pengeluaran: Dr akun beban, Cr Kas Kecil (1260). Isi ulang: Dr Kas Kecil (1260), Cr Kas atau Bank sumber dan tercatat sebagai kas keluar. Pengeluaran tidak boleh melebihi saldo kas kecil.','s8');
  var plForm=formCard('pcPlForm','Plafon kas kecil',inp('pcPlafon','Dana tetap kas kecil (Rp)','type="number" min="0" step="1" value="'+(pl||'')+'" placeholder="Contoh: 2000000"'),'Simpan plafon','Plafon dipakai untuk menghitung jumlah isi ulang dan peringatan saldo menipis.','s4');
  var cols=[{k:'t',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'n',l:'No',v:function(x){return x.no},nw:1},
    {k:'j',l:'Jenis',v:function(x){return x.jenis},f:function(x){return chip(x.jenis,x.jenis==='Isi Ulang'?'ok':'warn')}},
    {k:'u',l:'Uraian',v:function(x){return x.ket},f:function(x){return esc(x.ket)+(x.pihak||x.bukti?'<br><span class="dim">'+esc([x.pihak,x.bukti?'Nota '+x.bukti:''].filter(Boolean).join(' | '))+'</span>':'')}},
    {k:'a',l:'Akun',v:function(x){return x.akun},f:function(x){return x.jenis==='Isi Ulang'?'<span class="dim">'+esc(accName(x.akun||'1100'))+'</span>':esc(x.akun+' '+accName(x.akun))}},
    {k:'m',l:'Masuk',al:'r',n:1,v:function(x){return x.jenis==='Isi Ulang'?x.jumlah:0},f:function(x){return x.jenis==='Isi Ulang'?rp(x.jumlah):'-'}},
    {k:'o',l:'Keluar',al:'r',n:1,v:function(x){return x.jenis==='Pengeluaran'?x.jumlah:0},f:function(x){return x.jenis==='Pengeluaran'?rp(x.jumlah):'-'}},
    {k:'s',l:'Saldo',al:'r',n:1,v:function(x){return run.of.get(x)||0},f:function(x){return rp(run.of.get(x)||0)}}];
  return'<div class="grid">'+banner+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+form+plForm+
    '<section class="card s12"><div class="cardhead ctl"><h2>Buku kas kecil</h2><span class="note">'+periodName()+' - masuk '+rp(masuk)+', keluar '+rp(keluar)+'</span>'+dlBtns('petty')+'</div><div style="margin-top:12px">'+table('petty',cols,rows,{empty:'Belum ada transaksi kas kecil pada periode ini.'})+'</div></section></div>';
}
function pcToggle(){var ul=v('pcJenis')==='Isi Ulang';[['pcAkunL',ul],['pcSumberL',!ul]].forEach(function(z){var e=$(z[0]);if(e)e.hidden=z[1]})}
function onPetty(){
  if(pcMissing())return fail('pcForm','Sheet PettyCash belum ada. Tekan "Buat sheet PettyCash" di atas.');
  var jn=v('pcJenis'),tgl=pdate(v('pcTgl')),jml=Math.round(num(v('pcJml'))),ket=v('pcKet').trim(),run=pcRun();
  if(!tgl||!ket)return fail('pcForm','Isi tanggal dan uraian.');
  if(!(jml>0))return fail('pcForm','Isi jumlah.');
  var no=nextNo(S.data.petty,'no','PC-'+TODAY.getFullYear()+'-',4),ap=[],row,k;
  if(jn==='Pengeluaran'){
    var ab=v('pcAkun');
    if(jml>run.saldo)return fail('pcForm','Saldo kas kecil hanya '+rp(run.saldo)+'. Isi ulang dulu atau kurangi jumlah.');
    row={tgl:tgl,no:no,jenis:jn,akun:ab,ket:ket,pihak:v('pcPihak').trim(),jumlah:jml,bukti:v('pcBukti').trim(),oleh:salesInfo().nama};
    ap.push(['PettyCash',[row]]);ap.push(['Jurnal',jLines(tgl,'Petty cash '+no+' - '+ket,[[ab,jml,0],[PC_AKUN,0,jml]])]);
  }else{
    var ak=v('pcSumber')||'1100';k='Isi ulang kas kecil '+no;
    row={tgl:tgl,no:no,jenis:jn,akun:ak,ket:ket,pihak:v('pcPihak').trim(),jumlah:jml,bukti:v('pcBukti').trim(),oleh:salesInfo().nama};
    ap.push(['PettyCash',[row]]);ap.push(['Kas',[{tgl:tgl,ket:k+' - '+ket,jenis:'Keluar',akun:accName(ak),jumlah:jml}]]);ap.push(['Jurnal',jLines(tgl,k+' - '+ket,[[PC_AKUN,jml,0],[ak,0,jml]])]);
  }
  commit('pcForm',{appends:ap,ok:(jn==='Isi Ulang'?'Isi ulang ':'Pengeluaran ')+no+' sebesar '+rp(jml)+' tersimpan dan dijurnal.',after:function(){renderView()}});
}
async function onPcPlafon(){var n=Math.max(0,Math.round(num(v('pcPlafon'))));var m={};m['pc.plafon']=String(n);await saveSettings('pcPlForm',m,'Plafon kas kecil disimpan.')}
function rPetty(D,o){
  var rep=R('petty','Laporan Kas Kecil (Petty Cash)',perLabel(o));rep.divisi='Accounting';
  var all=(D.petty||[]).slice().sort(function(a,b){return(a.tgl||0)-(b.tgl||0)}),aw=0,msk=0,klr=0,rows=[],per={};
  all.forEach(function(x){if(o.from&&x.tgl<o.from)aw+=x.jenis==='Isi Ulang'?x.jumlah:-x.jumlah});
  var s=aw;rows.push({c:['','','Saldo awal','','','',fmtN(aw)],b:1,fill:1});
  all.filter(function(x){return x.tgl&&(!o.from||x.tgl>=o.from)&&x.tgl<o.to}).forEach(function(x){
    var ul=x.jenis==='Isi Ulang';s+=ul?x.jumlah:-x.jumlah;if(ul)msk+=x.jumlah;else{klr+=x.jumlah;per[x.akun]=(per[x.akun]||0)+x.jumlah}
    rows.push({c:[fd(x.tgl),x.no,x.ket+(x.pihak?' ('+x.pihak+')':''),ul?'Isi ulang':x.akun+' '+accNameD(D,x.akun),ul?fmtN(x.jumlah):'-',ul?'-':fmtN(x.jumlah),fmtN(s)]});
  });
  rows.push({c:['','','Total / saldo akhir','',fmtN(msk),fmtN(klr),fmtN(s)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Buku kas kecil',['Tanggal','No','Uraian','Akun','Masuk (Rp)','Keluar (Rp)','Saldo (Rp)'],['l','l','l','l','r','r','r'],[1.4,2.1,3.2,2.6,1.6,1.6,1.7],rows));
  var pr=Object.keys(per).sort().map(function(k){return{c:[k+' '+accNameD(D,k),fmtN(per[k])]}});
  if(pr.length){pr.push({c:['Total pengeluaran',fmtN(klr)],b:1,rule:1,fill:1});rep.sections.push(SEC('Pengeluaran per akun beban',['Akun','Jumlah (Rp)'],['l','r'],[6,2],pr))}
  rep.notes.push('Saldo awal dihitung dari seluruh transaksi kas kecil sebelum tanggal awal periode. Pengeluaran dijurnal ke akun beban masing-masing dan isi ulang ke Kas Kecil (1260).');
  return rep;
}
function accNameD(D,k){var a=(D.akun&&D.akun.length?D.akun:defaultAkun()).find(function(x){return x.kode===k});return a?a.nama:''}

/* ---------- Laporan Harian Gudang & Pengiriman ---------- */
var GL_PF=['KA','Shopee','Lazada','POS','Tiki','TikTok','SPX Reguler','Pribadi','Reseller','Pabrik','Offline','JNE Reguler'],GL_HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
function glName(raw){
  var t=String(raw||'').trim(),l=t.toLowerCase();if(!t)return'';
  if(/kiriminaja/.test(l)||l==='ka')return'KA';
  if(/\bpos\b/.test(l))return'POS';if(/tiki/.test(l))return'Tiki';
  if(/spx|shopee express/.test(l))return'SPX Reguler';if(/jne/.test(l))return'JNE Reguler';
  if(/ambil sendiri|kurir toko|offline|toko/.test(l))return'Offline';
  if(/pribadi/.test(l))return'Pribadi';if(/reseller/.test(l))return'Reseller';if(/pabrik/.test(l))return'Pabrik';
  if(/shopee/.test(l))return'Shopee';if(/lazada/.test(l))return'Lazada';if(/tiktok|tokopedia/.test(l))return'TikTok';
  return t;
}
function glCalc(D,o){
  var sent={},ret={},cnt=function(m,k){if(k)m[k]=(m[k]||0)+1},inR=function(d){return d&&(!o.from||d>=o.from)&&d<o.to};
  (D.paket||[]).forEach(function(p){if(!inR(p.tgl))return;var k=glName(p.kurir);cnt(sent,k);if(p.status==='Retur')cnt(ret,k)});
  (D.pesanan||[]).forEach(function(p){if(p.status!=='Dikirim'||!inR(p.tglKirim))return;if(KURIR.indexOf(p.ekspedisi)>=0)return;cnt(sent,glName(p.ekspedisi))});
  (D.mpp||[]).forEach(function(x){var d=pdate(String(x.waktu||'').slice(0,10));if(!inR(d))return;var st=String(x.status||'').toLowerCase();if(/batal|cancel|belum bayar|unpaid/.test(st))return;var k=glName(x.ch);cnt(sent,k);if(/retur|return|rts/.test(st))cnt(ret,k)});
  var names=GL_PF.slice();Object.keys(sent).concat(Object.keys(ret)).forEach(function(k){if(names.indexOf(k)<0)names.push(k)});
  var after={},masuk={},keluar={};
  (D.mutasi||[]).forEach(function(m){if(isTransfer(m.jenis)||!m.tgl)return;if(m.tgl>=o.to)after[m.kode]=(after[m.kode]||0)+m.qty;else if(inR(m.tgl)){if(m.qty>0)masuk[m.kode]=(masuk[m.kode]||0)+m.qty;else keluar[m.kode]=(keluar[m.kode]||0)-m.qty}});
  var st=(D.stok||[]).map(function(s){var ak=s.stok-(after[s.kode]||0),mi=masuk[s.kode]||0,ke=keluar[s.kode]||0;return{brand:brandOfKat(D,s.kategori)||s.kategori||'-',varian:s.nama,awal:ak-mi+ke,masuk:mi,keluar:ke,akhir:ak}}).sort(function(a,b){return a.brand<b.brand?-1:a.brand>b.brand?1:a.varian<b.varian?-1:a.varian>b.varian?1:0});
  var tS=0,tR=0;names.forEach(function(k){tS+=sent[k]||0;tR+=ret[k]||0});
  return{names:names,sent:sent,ret:ret,stok:st,tS:tS,tR:tR};
}
function rGudangLap(D,o){
  var one=o.from&&diffDays(o.to,o.from)===1,d0=o.from||addDays(o.to,-1),c=glCalc(D,o);
  var rep=R('gudanglap',one?'LAPORAN HARIAN GUDANG & PENGIRIMAN':'LAPORAN GUDANG & PENGIRIMAN',one?'Tanggal Laporan: '+GL_HARI[d0.getDay()]+', '+fd(d0).replace(/-/g,'/'):perLabel(o));
  rep.divisi='Warehouse';rep.signers=[{lbl:'Dibuat oleh',role:'Admin / Gudang',name:'',tgl:''},{lbl:'Diperiksa oleh',role:'Penanggung Jawab',name:'',tgl:''}];
  rep.kpis=[[nfv(c.tS),'TOTAL KIRIMAN (ALAMAT)'],[nfv(c.tR),'RETUR / RTS (ALAMAT)'],[nfv(c.tS-c.tR),'KIRIMAN BERSIH (ALAMAT)']];
  var dash=function(n){return n?nfv(n):'-'},h=Math.ceil(c.names.length/2),rows=[];
  for(var i=0;i<h;i++){var a=c.names[i],b=c.names[i+h];rows.push({c:[a,dash(c.sent[a]),b||'',b?dash(c.sent[b]):'']})}
  rep.sections.push(SEC('1. KIRIMAN PER PLATFORM / EKSPEDISI',['Platform / Ekspedisi','Jumlah (Alamat)','Platform / Ekspedisi','Jumlah (Alamat)'],['l','r','l','r'],[3,1.6,3,1.6],rows));
  var T={awal:0,masuk:0,keluar:0,akhir:0},mr=c.stok.map(function(s){['awal','masuk','keluar','akhir'].forEach(function(k){T[k]+=s[k]});return{c:[s.brand,s.varian,nfv(s.awal),dash(s.masuk),dash(s.keluar),nfv(s.akhir)]}});
  mr.push({c:['TOTAL','',nfv(T.awal),dash(T.masuk),dash(T.keluar),nfv(T.akhir)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('2. MUTASI STOK BARANG',['Brand','Varian','Stok Awal','Barang Masuk','Barang Keluar','Stok Akhir'],['l','l','r','r','r','r'],[2,2.2,1.4,1.5,1.5,1.4],mr));
  var rr=c.names.filter(function(k){return c.ret[k]||['KA','Shopee','Lazada','TikTok','POS','SPX Reguler','JNE Reguler'].indexOf(k)>=0}).map(function(k){return{c:[k,nfv(c.ret[k]||0)]}});rr.push({c:['TOTAL RETUR',nfv(c.tR)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('3. RETUR (RTS) - KETERANGAN DARI PLATFORM',['Platform / Ekspedisi','Jumlah Retur (Alamat)'],['l','r'],[6,2.4],rr));
  rep.notes.push('Tanda (-) berarti belum ada data atau tidak ada transaksi pada kolom tersebut. Kiriman dihitung per alamat (satu paket atau satu pesanan marketplace) dari data Paket, Pesanan yang sudah Dikirim, dan Pesanan Marketplace. Stok awal dan akhir dihitung dari Stok dan mutasi gudang, tidak termasuk transfer antar gudang.');
  return rep;
}
function nfv(n){return Math.round(n||0).toLocaleString('id-ID')}
function viewGudangLap(){
  var rep=rGudangLap(S.data,repOpts('gudanglap'));
  var kp=rep.kpis.map(function(k){return'<div class="kpi"><div class="l">'+esc(k[1])+'</div><div class="v">'+esc(k[0])+'</div></div>'}).join('');
  return'<div class="grid"><section class="card s12"><div class="cardhead ctl"><h2>Laporan Gudang &amp; Pengiriman</h2><span class="note">'+periodName()+'</span>'+dlBtns('gudanglap')+'</div><p class="hint" style="margin-top:6px">Pilih rentang tanggal di bagian atas (hari ini, bulan, atau kustom). Satu hari menghasilkan Laporan Harian, rentang lebih panjang menghasilkan rekap periode.</p></section><div class="s12"><div class="kpis">'+kp+'</div></div><section class="card s12">'+reportHtml(rep)+'</section></div>';
}
/* ---------- Rekap PIC Sales ---------- */
var PIC_ROLES=['CS Deal Maker','CRM','CS DL'];
function picOnly(){var A=access();return A.mode==='ok'&&PIC_ROLES.indexOf(A.peran)>=0}
function tpMissing(){return!S.demo&&!S.idx.TargetPIC}
function picCalc(D,o){
  var r0=o.from,r1=o.to,inR2=function(d){return d&&(!r0||d>=r0)&&(!r1||d<r1)};
  var names=[],role={},alias={},nk=function(t){return String(t||'').trim().toLowerCase()};
  (D.pengguna||[]).forEach(function(u){if(u.nama){alias[nk(u.nama)]=u.nama;if(u.userId)alias[nk(u.userId)]=u.nama}if(PIC_ROLES.indexOf(u.peran)>=0&&u.aktif!=='Tidak'&&u.nama){if(names.indexOf(u.nama)<0)names.push(u.nama);role[u.nama]=u.peran}});
  var who=function(x){return alias[nk(x.sales)]||x.sales};
  var sales=(D.penjualan||[]).filter(function(x){return x.status!=='Retur'&&inR2(x.tgl)});
  sales.forEach(function(x){var n=who(x);if(n&&names.indexOf(n)<0&&(!o.only||o.only===n)){names.push(n)}});
  if(o.only)names=names.filter(function(n){return n===o.only});
  var pk={};(D.paket||[]).forEach(function(p){if(p.faktur)(pk[p.faktur]||(pk[p.faktur]=[])).push(p)});
  var rows=names.map(function(n){
    var L=sales.filter(function(x){return who(x)===n}),fk={},cod=0,non=0,fcod={},fnon={};
    L.forEach(function(x){fk[x.faktur]=1;if(x.metode==='COD'){cod+=x.total;fcod[x.faktur]=1}else{non+=x.total;fnon[x.faktur]=1}});
    var kir=0,ret=0;Object.keys(fk).forEach(function(f){(pk[f]||[]).forEach(function(p){kir++;if(p.status==='Retur')ret++})});
    var tg=sum((D.targetpic||[]).filter(function(t){return t.pic===n&&t.tgl&&(!r0||t.tgl>=monthStart(r0))&&(!r1||t.tgl<r1)}),function(t){return t.target});
    var om=cod+non;
    return{nama:n,peran:role[n]||'-',target:tg,omzet:om,capai:tg?om/tg:null,faktur:Object.keys(fk).length,kir:kir,ret:ret,pRet:kir?ret/kir:0,cod:cod,non:non,pCod:om?cod/om:0,pNon:om?non/om:0,nCod:Object.keys(fcod).length,nNon:Object.keys(fnon).length};
  }).sort(function(a,b){return b.omzet-a.omzet});
  var T={target:sum(rows,function(x){return x.target}),omzet:sum(rows,function(x){return x.omzet}),faktur:sum(rows,function(x){return x.faktur}),kir:sum(rows,function(x){return x.kir}),ret:sum(rows,function(x){return x.ret}),cod:sum(rows,function(x){return x.cod}),non:sum(rows,function(x){return x.non}),nCod:sum(rows,function(x){return x.nCod}),nNon:sum(rows,function(x){return x.nNon})};
  T.capai=T.target?T.omzet/T.target:null;T.pRet=T.kir?T.ret/T.kir:0;T.pCod=T.omzet?T.cod/T.omzet:0;T.pNon=T.omzet?T.non/T.omzet:0;
  return{rows:rows,T:T};
}
function viewJualPic(){
  var r=range(),only=picOnly()?salesInfo().nama:'',c=picCalc(S.data,{from:r[0],to:r[1],only:only}),T=c.T,A=access();
  var banner=tpMissing()?'<section class="card s12"><h2>Sheet TargetPIC belum ada</h2><p class="hint">Target omzet per PIC disimpan di sheet <b>TargetPIC</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="TargetPIC"'+(S.busy?' disabled':'')+'>Buat sheet TargetPIC</button></div></section>':'';
  var kp=kpi('Target omzet',T.target?rpShort(T.target):'-','<span>'+(only?'Target Anda':'Total semua PIC')+'</span>')+kpi('Omzet',rpShort(T.omzet),'<span>'+(T.capai==null?'Target belum diisi':dec(T.capai*100)+'% dari target')+'</span>',T.capai!=null&&T.capai<0.5)+kpi('Total kiriman',nf.format(T.kir),'<span>'+nf.format(T.faktur)+' faktur, '+nf.format(T.ret)+' retur ('+pctS(T.pRet)+')</span>')+kpi('COD / Non COD',pctS(T.pCod)+' / '+pctS(T.pNon),'<span>Porsi omzet</span>');
  var bars=c.rows.filter(function(x){return x.target||x.omzet}).map(function(x){var pc=x.capai==null?0:x.capai;return{l:x.nama+(x.capai==null?'':' ('+dec(pc*100)+'%)'),v:Math.min(pc,1.2),t:rpShort(x.omzet)+(x.target?' / '+rpShort(x.target):''),c:pc>=1?'var(--c1)':'var(--c2)'}});
  var cols=[{k:'n',l:'PIC Sales',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama)+'</b><br><span class="dim">'+esc(x.peran)+'</span>'}},
    {k:'t',l:'Target',al:'r',n:1,v:function(x){return x.target},f:function(x){return x.target?rp(x.target):'<span class="dim">-</span>'}},
    {k:'o',l:'Omzet',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return rp(x.omzet)}},
    {k:'c',l:'Capaian',al:'r',n:1,v:function(x){return x.capai==null?-1:x.capai},f:function(x){return x.capai==null?'<span class="dim">-</span>':'<b>'+pctS(x.capai)+'</b>'}},
    {k:'k',l:'Total Kiriman',al:'r',n:1,v:function(x){return x.kir},f:function(x){return nf.format(x.kir)}},
    {k:'r',l:'Retur',al:'r',n:1,v:function(x){return x.ret},f:function(x){return nf.format(x.ret)}},
    {k:'pr',l:'% Retur',al:'r',n:1,v:function(x){return x.pRet},f:function(x){return x.ret?'<b>'+pctS(x.pRet)+'</b>':'0%'}},
    {k:'pc',l:'% COD',al:'r',n:1,v:function(x){return x.pCod},f:function(x){return pctS(x.pCod)+'<br><span class="dim">'+nf.format(x.nCod)+' faktur</span>'}},
    {k:'pn',l:'% Non COD',al:'r',n:1,v:function(x){return x.pNon},f:function(x){return pctS(x.pNon)+'<br><span class="dim">'+nf.format(x.nNon)+' faktur</span>'}}];
  var form='';
  if(!only&&!roHere()){
    var pics=[];(S.data.pengguna||[]).forEach(function(u){if(PIC_ROLES.indexOf(u.peran)>=0&&u.nama&&pics.indexOf(u.nama)<0)pics.push(u.nama)});
    form=formCard('tpForm','Atur target omzet PIC',
      inp('tpBln','Bulan target','type="month" required value="'+iso(TODAY).slice(0,7)+'"')+sel('tpPic','PIC Sales',pics.map(function(n){return'<option>'+esc(n)+'</option>'}).join('')||'<option value="">Belum ada pengguna CS Deal Maker, CRM, atau CS DL</option>')+inp('tpNom','Target omzet (Rp)','type="number" min="0" step="1" required'),
      'Simpan target','Satu target per PIC per bulan. Menyimpan lagi untuk bulan dan PIC yang sama menggantikan target sebelumnya. Omzet dihitung dari faktur penjualan dengan nama sales yang sama.','s4');
  }
  return'<div class="grid">'+banner+'<div class="s12"><div class="kpis">'+kp+'</div></div>'+
    '<section class="card '+(form?'s8':'s12')+'"><h2>Pencapaian terhadap target</h2>'+(bars.length?hbars(bars):'<p class="empty">Belum ada target atau penjualan pada periode ini.</p>')+'</section>'+form+
    '<section class="card s12"><div class="cardhead ctl"><h2>Rekap penjualan per PIC</h2><span class="note">'+periodName()+'</span>'+dlBtns('jualpic')+'</div><div style="margin-top:12px">'+table('jualpic',cols,c.rows,{empty:'Belum ada data PIC pada periode ini.'})+'</div>'+
    '<p class="hint" style="margin-top:10px">Total kiriman dan retur dihitung dari paket yang tertaut ke faktur PIC itu. Persentase COD dan Non COD adalah porsi omzet (nilai faktur tanpa PPN dan ongkir). Persentase retur = paket berstatus Retur dibagi total kiriman.</p></section></div>';
}
function onTargetPic(){
  if(tpMissing())return fail('tpForm','Sheet TargetPIC belum ada. Tekan "Buat sheet TargetPIC" di atas.');
  var bl=v('tpBln'),pic=v('tpPic'),nom=Math.round(num(v('tpNom'))),tgl=pdate(bl+'-01');
  if(!tgl||!pic)return fail('tpForm','Pilih bulan dan PIC.');
  if(!(nom>=0))return fail('tpForm','Isi target omzet.');
  var ex=S.data.targetpic.find(function(t){return t.pic===pic&&t.tgl&&t.tgl.getFullYear()===tgl.getFullYear()&&t.tgl.getMonth()===tgl.getMonth()});
  if(ex)commit('tpForm',{updates:[{sheet:'TargetPIC',obj:ex,field:'target',value:nom}],ok:'Target '+pic+' bulan '+bl+' diperbarui menjadi '+rp(nom)+'.'});
  else commit('tpForm',{appends:[['TargetPIC',[{tgl:tgl,pic:pic,target:nom,oleh:salesInfo().nama}]]],ok:'Target '+pic+' bulan '+bl+' sebesar '+rp(nom)+' tersimpan.'});
}
function rJualPic(D,o){
  var only=picOnly()?salesInfo().nama:'',c=picCalc(D,{from:o.from,to:o.to,only:only}),T=c.T,rep=R('jualpic','Rekap Penjualan per PIC Sales',perLabel(o));rep.divisi='Umum';
  var rows=c.rows.map(function(x){return{c:[x.nama,x.peran,x.target?fmtN(x.target):'-',fmtN(x.omzet),x.capai==null?'-':pctS(x.capai),nfv(x.kir),nfv(x.ret),pctS(x.pRet),pctS(x.pCod),pctS(x.pNon)]}});
  rows.push({c:['Total','',T.target?fmtN(T.target):'-',fmtN(T.omzet),T.capai==null?'-':pctS(T.capai),nfv(T.kir),nfv(T.ret),pctS(T.pRet),pctS(T.pCod),pctS(T.pNon)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('',['PIC Sales','Jabatan','Target (Rp)','Omzet (Rp)','Capaian','Kiriman','Retur','% Retur','% COD','% Non COD'],['l','l','r','r','r','r','r','r','r','r'],[2.2,1.8,1.8,1.8,1.1,1,.9,1.1,1,1.2],rows));
  rep.notes.push('Omzet dari faktur penjualan per nama sales. Kiriman dan retur dari paket tertaut faktur. Persentase COD dan Non COD adalah porsi omzet.');
  return rep;
}

/* ---------- Laporan per Divisi: CS Deal Maker, CRM, CS DL, Shopee, Lazada, TikTok ---------- */
var DIV_CS=['CS Deal Maker','CRM','CS DL'],DIV_MP=[['Shopee',['Shopee']],['Lazada',['Lazada']],['TikTok',['TikTok','Tokopedia']]];
function divCalc(D,o){
  var r0=o.from,r1=o.to,inR2=function(d){return d&&(!r0||d>=r0)&&(!r1||d<r1)},nk=function(t){return String(t||'').trim().toLowerCase()};
  var role={},names={};
  (D.pengguna||[]).forEach(function(u){[u.nama,u.userId].forEach(function(k){if(k)role[nk(k)]=u.peran});if(u.nama&&u.aktif!=='Tidak')(names[u.peran]||(names[u.peran]=[])).push(u.nama)});
  var sales=(D.penjualan||[]).filter(function(x){return x.status!=='Retur'&&inR2(x.tgl)});
  var pk={};(D.paket||[]).forEach(function(q){if(q.faktur)(pk[q.faktur]||(pk[q.faktur]=[])).push(q)});
  function cs(label,L,pic){
    var fk={},pl={},cod=0,non=0;
    L.forEach(function(x){fk[x.faktur]=1;if(x.pelanggan)pl[x.pelanggan]=1;if(x.metode==='COD')cod+=x.total;else non+=x.total});
    var kir=0,ret=0;Object.keys(fk).forEach(function(f){(pk[f]||[]).forEach(function(q){kir++;if(q.status==='Retur')ret++})});
    var om=cod+non;
    return{nama:label,pic:pic,omzet:om,faktur:Object.keys(fk).length,pelanggan:Object.keys(pl).length,avg:Object.keys(fk).length?om/Object.keys(fk).length:0,pCod:om?cod/om:0,kir:kir,ret:ret,pRet:kir?ret/kir:0};
  }
  var csRows=DIV_CS.map(function(d){return cs(d,sales.filter(function(x){return role[nk(x.sales)]===d}),(names[d]||[]).join(', '))});
  var other=sales.filter(function(x){return DIV_CS.indexOf(role[nk(x.sales)])<0});
  if(other.length)csRows.push(cs('Lainnya (di luar tiga divisi)',other,''));
  var lo=r0?iso(r0):'',hi=r1?iso(addDays(r1,-1)):'',cair={},cr={};
  (D.mpc||[]).forEach(function(c){cair[c.no]=1;(cr[c.no]||(cr[c.no]=[])).push(c)});
  var mpRows=DIV_MP.map(function(d){
    var L=(D.mpp||[]).filter(function(x){var t=String(x.waktu||'').slice(0,10);return d[1].indexOf(x.ch)>=0&&t&&(!lo||t>=lo)&&(!hi||t<=hi)});
    var live=L.filter(function(x){return x.status!=='Dibatalkan'&&x.status!=='Pengembalian'}),batal=L.filter(function(x){return x.status==='Dibatalkan'}).length,ret=L.filter(function(x){return x.status==='Pengembalian'}).length;
    var om=sum(live,function(x){return x.total}),cr2=[];live.forEach(function(x){if(cr[x.no])cr2=cr2.concat(cr[x.no])});
    var adm=sum(cr2,function(c){return c.admin}),ln=sum(cr2,function(c){return c.lain}),cc=sum(cr2,function(c){return c.cair}),oc=sum(cr2,function(c){return c.omzet});
    var held=sum(live.filter(function(x){return!cair[x.no]&&x.bayar!=='Cair'}),function(x){return x.total});
    return{nama:d[0],pesanan:L.length,omzet:om,avg:live.length?om/live.length:0,batal:batal,ret:ret,pBR:L.length?(batal+ret)/L.length:0,adm:adm,lain:ln,pPot:oc?(adm+ln)/oc:0,cair:cc,held:held};
  });
  var T={csOm:sum(csRows,function(x){return x.omzet}),csFk:sum(csRows,function(x){return x.faktur}),mpOm:sum(mpRows,function(x){return x.omzet}),mpPs:sum(mpRows,function(x){return x.pesanan}),mpBR:sum(mpRows,function(x){return x.batal+x.ret}),mpCair:sum(mpRows,function(x){return x.cair}),mpPot:sum(mpRows,function(x){return x.adm+x.lain}),mpHeld:sum(mpRows,function(x){return x.held}),kir:sum(csRows,function(x){return x.kir}),ret:sum(csRows,function(x){return x.ret})};
  T.all=T.csOm+T.mpOm;
  if(picOnly()){var me=access().peran;csRows=csRows.filter(function(x){return x.nama===me});mpRows=[]}
  return{cs:csRows,mp:mpRows,T:T};
}
function viewLapDivisi(){
  var r=range(),c=divCalc(S.data,{from:r[0],to:r[1]}),T=c.T,own=picOnly();
  var kp=kpi('Omzet semua divisi',rpShort(T.all),'<span>'+periodName()+'</span>')+kpi('Divisi CS',rpShort(T.csOm),'<span>'+nf.format(T.csFk)+' faktur</span>')+kpi('Marketplace',rpShort(T.mpOm),'<span>'+nf.format(T.mpPs)+' pesanan</span>')+kpi('Batal atau retur',nf.format(T.mpBR+T.ret),'<span>'+nf.format(T.mpBR)+' marketplace, '+nf.format(T.ret)+' paket CS</span>',(T.mpBR+T.ret)>0);
  var all=c.cs.map(function(x){return{l:x.nama,v:x.omzet,t:rpShort(x.omzet),c:'var(--c1)'}}).concat(c.mp.map(function(x){return{l:x.nama,v:x.omzet,t:rpShort(x.omzet),c:'var(--c2)'}})),mx=Math.max.apply(null,all.map(function(b){return b.v}).concat([1]));
  var bars=all.filter(function(b){return b.v>0}).map(function(b){return{l:b.l,v:b.v/mx,t:b.t,c:b.c}});
  var cc=[{k:'n',l:'Divisi',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama)+'</b>'+(x.pic?'<br><span class="dim">'+esc(x.pic)+'</span>':'')}},
    {k:'o',l:'Omzet',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return rp(x.omzet)}},
    {k:'f',l:'Faktur',al:'r',n:1,v:function(x){return x.faktur},f:function(x){return nf.format(x.faktur)}},
    {k:'p',l:'Pelanggan',al:'r',n:1,v:function(x){return x.pelanggan},f:function(x){return nf.format(x.pelanggan)}},
    {k:'a',l:'Rata-rata faktur',al:'r',n:1,v:function(x){return x.avg},f:function(x){return rp(x.avg)}},
    {k:'c',l:'% COD',al:'r',n:1,v:function(x){return x.pCod},f:function(x){return pctS(x.pCod)}},
    {k:'k',l:'Kiriman',al:'r',n:1,v:function(x){return x.kir},f:function(x){return nf.format(x.kir)}},
    {k:'r',l:'Retur',al:'r',n:1,v:function(x){return x.ret},f:function(x){return nf.format(x.ret)}},
    {k:'pr',l:'% Retur',al:'r',n:1,v:function(x){return x.pRet},f:function(x){return x.ret?'<b>'+pctS(x.pRet)+'</b>':'0%'}}];
  var mc=[{k:'n',l:'Marketplace',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama)+'</b>'}},
    {k:'ps',l:'Pesanan',al:'r',n:1,v:function(x){return x.pesanan},f:function(x){return nf.format(x.pesanan)}},
    {k:'o',l:'Omzet',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return rp(x.omzet)}},
    {k:'a',l:'Rata-rata pesanan',al:'r',n:1,v:function(x){return x.avg},f:function(x){return rp(x.avg)}},
    {k:'b',l:'Batal',al:'r',n:1,v:function(x){return x.batal},f:function(x){return nf.format(x.batal)}},
    {k:'r',l:'Retur',al:'r',n:1,v:function(x){return x.ret},f:function(x){return nf.format(x.ret)}},
    {k:'pb',l:'% Batal+Retur',al:'r',n:1,v:function(x){return x.pBR},f:function(x){return pctS(x.pBR)}},
    {k:'ad',l:'Biaya admin',al:'r',n:1,v:function(x){return x.adm},f:function(x){return rp(x.adm)}},
    {k:'ln',l:'Biaya lain',al:'r',n:1,v:function(x){return x.lain},f:function(x){return rp(x.lain)}},
    {k:'pp',l:'% Potongan',al:'r',n:1,v:function(x){return x.pPot},f:function(x){return pctS(x.pPot)}},
    {k:'c',l:'Dana cair',al:'r',n:1,v:function(x){return x.cair},f:function(x){return'<b>'+rp(x.cair)+'</b>'}},
    {k:'h',l:'Ditahan',al:'r',n:1,v:function(x){return x.held},f:function(x){return rp(x.held)}}];
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Omzet per divisi</h2><span class="note">'+periodName()+'</span>'+dlBtns('lapdivisi')+'</div>'+(bars.length?hbars(bars):'<p class="empty">Belum ada penjualan pada periode ini.</p>')+'</section>'+
    '<section class="card s12"><h2>Divisi CS: CS Deal Maker, CRM, CS DL</h2><div style="margin-top:12px">'+table('lapdivcs',cc,c.cs,{nosort:true,empty:'Belum ada data.'})+'</div><p class="hint" style="margin-top:10px">Divisi ditentukan dari jabatan pengguna yang tercatat sebagai sales pada faktur. Omzet adalah nilai faktur tanpa PPN dan ongkir, tidak termasuk faktur retur.</p></section>'+
    (own?'':'<section class="card s12"><h2>Marketplace: Shopee, Lazada, TikTok</h2><div style="margin-top:12px">'+table('lapdivmp',mc,c.mp,{nosort:true,empty:'Belum ada data.'})+'</div><p class="hint" style="margin-top:10px">Omzet tidak termasuk pesanan batal dan retur. Biaya admin, biaya lain, dan dana cair diambil dari data pencairan pesanan yang sama. Ditahan adalah omzet pesanan yang dananya belum cair. TikTok mencakup Tokopedia.</p></section>')+'</div>';
}
function rLapDivisi(D,o){
  var c=divCalc(D,{from:o.from,to:o.to}),T=c.T,rep=R('lapdivisi','Laporan Penjualan per Divisi',perLabel(o));rep.divisi='Umum';
  rep.kpis=[[fmtN(T.all),'OMZET SEMUA DIVISI'],[fmtN(T.csOm),'OMZET DIVISI CS'],[fmtN(T.mpOm),'OMZET MARKETPLACE']];
  var r1=c.cs.map(function(x){return{c:[x.nama,fmtN(x.omzet),nfv(x.faktur),nfv(x.pelanggan),fmtN(x.avg),pctS(x.pCod),nfv(x.kir),nfv(x.ret),pctS(x.pRet)]}});
  r1.push({c:['Total',fmtN(T.csOm),nfv(T.csFk),'','','',nfv(T.kir),nfv(T.ret),T.kir?pctS(T.ret/T.kir):'0%'],b:1,rule:1,fill:1});
  rep.sections.push(SEC('1. DIVISI CS',['Divisi','Omzet (Rp)','Faktur','Pelanggan','Rata-rata (Rp)','% COD','Kiriman','Retur','% Retur'],['l','r','r','r','r','r','r','r','r'],[2.6,1.8,.9,1.1,1.6,.9,1,.9,1],r1));
  if(!picOnly()){
    var r2=c.mp.map(function(x){return{c:[x.nama,nfv(x.pesanan),fmtN(x.omzet),nfv(x.batal),nfv(x.ret),pctS(x.pBR),fmtN(x.adm),fmtN(x.lain),pctS(x.pPot),fmtN(x.cair),fmtN(x.held)]}});
    r2.push({c:['Total',nfv(T.mpPs),fmtN(T.mpOm),nfv(sum(c.mp,function(x){return x.batal})),nfv(sum(c.mp,function(x){return x.ret})),T.mpPs?pctS(T.mpBR/T.mpPs):'0%',fmtN(sum(c.mp,function(x){return x.adm})),fmtN(sum(c.mp,function(x){return x.lain})),'',fmtN(T.mpCair),fmtN(T.mpHeld)],b:1,rule:1,fill:1});
    rep.sections.push(SEC('2. MARKETPLACE',['Marketplace','Pesanan','Omzet (Rp)','Batal','Retur','% Batal+Retur','Biaya Admin','Biaya Lain','% Potongan','Dana Cair','Ditahan'],['l','r','r','r','r','r','r','r','r','r','r'],[1.8,1,1.8,.8,.8,1.2,1.5,1.4,1.1,1.6,1.5],r2));
  }
  rep.notes.push('Divisi CS dari jabatan pengguna pada nama sales di faktur penjualan. Marketplace dari sheet MpPesanan; potongan dan dana cair dari MpCair pada pesanan yang sama. TikTok mencakup Tokopedia.');
  return rep;
}
/* ---------- Rekonsiliasi Pencairan Marketplace ---------- */
function rkS(){var m=mpS();if(!m.rk)m.rk={ch:'Semua',hari:7,pot:20,semua:false};return m.rk}
function rkCk(ch){return ch==='Tokopedia'?'TikTok':ch}
function rkBuild(){
  var m=mpS(),R=rkS(),q=m.q.trim().toLowerCase(),today=iso(TODAY),td=TODAY.getTime();
  var chOk=function(ch){return R.ch==='Semua'||mpChOk(R.ch,ch)};
  var cairBy={};S.data.mpc.forEach(function(x){var k=rkCk(x.ch)+'|'+x.no;var o=cairBy[k]||(cairBy[k]={omzet:0,admin:0,lain:0,cair:0,tgl:x.tgl,n:0});o.omzet+=x.omzet;o.admin+=x.admin;o.lain+=x.lain;o.cair+=x.cair;o.n++;if(x.tgl>o.tgl)o.tgl=x.tgl});
  var seen={},rows=[];
  S.data.mpp.forEach(function(x){
    if(!chOk(x.ch)||!mpInRange(x.waktu)||(m.toko&&x.toko!==m.toko)||(q&&String(x.no).toLowerCase().indexOf(q)<0))return;
    var k=rkCk(x.ch)+'|'+x.no,c=cairBy[k],f=[],sel=0;seen[k]=1;
    var tg=String(x.waktu||'').slice(0,10),age=tg?Math.floor((td-new Date(tg+'T00:00:00').getTime())/864e5):0;
    if(x.status==='Dibatalkan'||x.status==='Pengembalian'){if(c&&c.cair>0){f.push(['Cair untuk pesanan '+(x.status==='Dibatalkan'?'batal':'retur'),'crit']);sel=c.cair}}
    else if(!c){if(x.status==='Selesai'&&age>=R.hari){f.push(['Belum cair '+age+' hari','crit']);sel=x.total}}
    else{
      if(x.total>0&&Math.abs(c.omzet-x.total)>Math.max(1,x.total*0.01)){f.push(['Omzet beda dari pesanan','warn']);sel=c.omzet-x.total}
      var pot=c.admin+c.lain,pp=c.omzet>0?pot/c.omzet*100:0;
      if(pp>R.pot)f.push(['Potongan '+dec(pp)+'%','warn']);
      if(Math.abs(c.omzet-pot-c.cair)>Math.max(1000,c.omzet*0.01)){f.push(['Hitungan tidak sinkron','crit']);sel=c.omzet-pot-c.cair}
    }
    rows.push({ch:x.ch,toko:x.toko,no:x.no,tgl:c?c.tgl:tg,status:x.status,total:x.total,omzet:c?c.omzet:0,pot:c?c.admin+c.lain:0,cair:c?c.cair:0,sel:sel,f:f,has:!!c});
  });
  S.data.mpc.forEach(function(x){
    var k=rkCk(x.ch)+'|'+x.no;
    if(seen[k]||!chOk(x.ch)||!mpInRange(x.tgl)||(m.toko&&x.toko!==m.toko)||(q&&String(x.no).toLowerCase().indexOf(q)<0))return;
    seen[k]=1;var c=cairBy[k];
    rows.push({ch:x.ch,toko:x.toko,no:x.no,tgl:c.tgl,status:'-',total:0,omzet:c.omzet,pot:c.admin+c.lain,cair:c.cair,sel:c.cair,f:[['Cair tanpa data pesanan','warn']],has:true});
  });
  var tot={n:rows.length,omzet:sum(rows,function(r){return r.omzet}),cair:sum(rows,function(r){return r.cair}),pot:sum(rows,function(r){return r.pot})};
  var blm=rows.filter(function(r){return r.f.some(function(z){return z[0].indexOf('Belum cair')===0})});
  tot.blm=blm.length;tot.blmNil=sum(blm,function(r){return r.total});
  tot.bad=rows.filter(function(r){return r.f.length}).length;
  var tk={};rows.forEach(function(r){var o=tk[r.toko||r.ch]||(tk[r.toko||r.ch]={toko:r.toko||r.ch,n:0,omzet:0,pot:0,cair:0,bad:0,blm:0});o.n++;o.omzet+=r.omzet;o.pot+=r.pot;o.cair+=r.cair;if(r.f.length)o.bad++;if(r.f.some(function(z){return z[0].indexOf('Belum cair')===0}))o.blm+=r.total});
  return{rows:rows,tot:tot,toko:Object.keys(tk).map(function(k){return tk[k]}).sort(function(a,b){return b.omzet-a.omzet})};
}
function viewMpRekon(){
  var m=mpS(),R=rkS(),B=rkBuild(),T=B.tot,dis='';
  var show=R.semua?B.rows:B.rows.filter(function(r){return r.f.length});
  var cols=[{k:'n',l:'No. Pesanan',v:function(x){return x.no},f:function(x){return mpLink(x,x.no,'b')+'<br><small class="dim">'+esc(x.toko||x.ch)+'</small>'}},
    {k:'t',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(x.tgl||'-')}},
    {k:'p',l:'Nilai pesanan',al:'r',n:1,v:function(x){return x.total},f:function(x){return x.total?rp(x.total):'-'}},
    {k:'o',l:'Omzet cair',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return x.has?rp(x.omzet):'-'}},
    {k:'b',l:'Potongan',al:'r',n:1,v:function(x){return x.pot},f:function(x){return x.has?rp(x.pot):'-'}},
    {k:'d',l:'Dana cair',al:'r',n:1,v:function(x){return x.cair},f:function(x){return x.has?'<b>'+rp(x.cair)+'</b>':'-'}},
    {k:'x',l:'Selisih',al:'r',n:1,v:function(x){return Math.abs(x.sel)},f:function(x){return x.sel?'<span style="color:var(--crit)">'+rp(x.sel)+'</span>':'-'}},
    {k:'m',l:'Temuan',v:function(x){return x.f.length?x.f[0][0]:''},f:function(x){return x.f.length?x.f.map(function(z){return chip(z[0],z[1])}).join(' '):chip('Cocok','ok')}}];
  var tcols=[{k:'t',l:'Toko / channel',v:function(x){return x.toko},f:function(x){return'<b>'+esc(x.toko)+'</b>'}},{k:'n',l:'Pesanan',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},
    {k:'o',l:'Omzet',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return rp(x.omzet)}},{k:'p',l:'Potongan',al:'r',n:1,v:function(x){return x.pot},f:function(x){return rp(x.pot)+(x.omzet?' <small class="dim">('+dec(x.pot/x.omzet*100)+'%)</small>':'')}},
    {k:'c',l:'Dana cair',al:'r',n:1,v:function(x){return x.cair},f:function(x){return rp(x.cair)}},{k:'bl',l:'Belum cair',al:'r',n:1,v:function(x){return x.blm},f:function(x){return x.blm?'<span style="color:var(--crit)">'+rp(x.blm)+'</span>':'-'}},{k:'bd',l:'Temuan',al:'r',n:1,v:function(x){return x.bad},f:function(x){return x.bad?chip(x.bad,'warn'):chip('0','ok')}}];
  var chs=[['Semua','Semua'],['Shopee','Shopee'],['TikTok','TikTok x Tokopedia'],['Lazada','Lazada']];
  var tabs='<div class="mptabs" role="tablist">'+chs.map(function(t){return'<button type="button" role="tab" class="mptab'+(t[0]===R.ch?' on':'')+'" aria-selected="'+(t[0]===R.ch)+'" data-act="rk-ch" data-v="'+t[0]+'">'+esc(t[1])+'</button>'}).join('')+'</div>';
  var set='<div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-top:10px">'+inp('rkHari','Belum cair jika lewat (hari)','type="number" min="1" step="1" value="'+R.hari+'"')+inp('rkPot','Potongan wajar maksimal (%)','type="number" min="1" step="1" value="'+R.pot+'"')+'</div>'+
    '<label for="rkSemua" style="display:flex;align-items:center;gap:8px;margin-top:10px"><input id="rkSemua" type="checkbox"'+(R.semua?' checked':'')+'> Tampilkan juga pesanan yang cocok</label>';
  return'<div class="grid">'+mpBanner()+'<section class="card s12 mpcard">'+mpHead('mp-bl',MP_ICO.cair,'Rekonsiliasi Pencairan','<span class="chip acc">FINANCE</span> Cocokkan pesanan dengan dana yang benar-benar cair, tandai selisih dan potongan janggal.','<button type="button" class="btn" data-act="mp-sync">Sinkronisasi Status</button>')+tabs+mpToolbar('Cari No. Pesanan...',mpTokoSel())+set+'</section>'+
    '<div class="s12"><div class="kpis">'+kpi('Pesanan dicek',nf.format(T.n),'<span>Omzet cair '+rpShort(T.omzet)+'</span>')+kpi('Dana cair',rpShort(T.cair),'<span>Potongan '+rpShort(T.pot)+(T.omzet?' ('+dec(T.pot/T.omzet*100)+'%)':'')+'</span>')+kpi('Belum cair',nf.format(T.blm)+' pesanan','<span>Nilai '+rpShort(T.blmNil)+'</span>',T.blm>0)+kpi('Temuan perlu dicek',nf.format(T.bad),'<span>'+(T.n?dec(T.bad/T.n*100):0)+'% dari pesanan</span>',T.bad>0)+'</div></div>'+
    '<section class="card s12"><h2>Ringkasan per toko</h2>'+table('rktoko',tcols,B.toko,{empty:'Belum ada data pada periode ini.'})+'</section>'+
    '<section class="card s12"><h2>'+(R.semua?'Semua pesanan':'Pesanan bermasalah')+' <small class="dim">('+show.length+')</small></h2>'+table('rkrows',cols,show,{empty:'Tidak ada temuan. Semua pesanan pada periode ini cocok dengan pencairan.'})+'<p class="hint" style="margin-top:8px">Aturan: pesanan Selesai tanpa pencairan lewat batas hari, pencairan untuk pesanan batal atau retur, omzet pencairan beda dari nilai pesanan lebih dari 1%, potongan di atas batas wajar, dan dana cair yang tidak sama dengan omzet dikurangi potongan.</p></section></div>';
}
function rkInput(t){
  var R=rkS();
  if(t.id==='rkHari'){R.hari=Math.max(1,+t.value||7);renderView();return true}
  if(t.id==='rkPot'){R.pot=Math.max(1,+t.value||20);renderView();return true}
  if(t.id==='rkSemua'){R.semua=t.checked;renderView();return true}
  return false;
}

/* ---------- Target per PIC dan marketplace + papan peringkat ---------- */
function picEntities(){
  var out=[],seen={};
  (S.data.pengguna||[]).forEach(function(u){if(u.aktif!=='Tidak'&&PIC_ROLES.indexOf(u.peran)>=0&&u.nama&&!seen['u:'+u.nama]){seen['u:'+u.nama]=1;out.push({k:'u:'+u.nama,n:u.nama,g:u.peran,t:'pic',uid:u.userId})}});
  DIV_MP.forEach(function(d){out.push({k:'c:'+d[0],n:d[0],g:'Marketplace',t:'mp',ch:d[1]})});
  return out;
}
function picActual(ms){
  var a=mtParse(ms),res={};if(!a)return res;
  var b=new Date(a.getFullYear(),a.getMonth()+1,1),lo=iso(a),hi=iso(addDays(b,-1)),nk=function(t){return String(t||'').trim().toLowerCase()};
  var sales=(S.data.penjualan||[]).filter(function(x){return x.status!=='Retur'&&x.tgl&&x.tgl>=a&&x.tgl<b});
  picEntities().forEach(function(e){
    if(e.t==='pic'){var a1=nk(e.n),a2=nk(e.uid);res[e.k]=sum(sales.filter(function(x){var s=nk(x.sales);return s&&(s===a1||s===a2)}),function(x){return x.total})}
    else res[e.k]=sum((S.data.mpp||[]).filter(function(x){var t=String(x.waktu||'').slice(0,10);return e.ch.indexOf(x.ch)>=0&&t>=lo&&t<=hi&&x.status!=='Dibatalkan'&&x.status!=='Pengembalian'}),function(x){return x.total});
  });
  return res;
}
function picBoard(ms){
  var M=mtState(),pl=M.plans[ms||M.bulan];if(!pl||!pl.pic)return[];
  var act=picActual(ms||M.bulan);
  return picEntities().filter(function(e){return pl.pic[e.k]>0}).map(function(e){var t=pl.pic[e.k],a=act[e.k]||0;return{e:e,t:t,a:a,p:a/t}}).sort(function(x,y){return y.p-x.p});
}
function picBarHtml(r,i){
  var tone=r.p>=1?'ok':r.p>=0.7?'warn':'crit';
  return'<li style="display:grid;grid-template-columns:28px minmax(110px,1.1fr) 3fr auto;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line)"><b class="mono dim">'+(i+1)+'</b><span><b>'+esc(r.e.n)+'</b><br><small class="dim">'+esc(r.e.g)+'</small></span>'+
    '<div class="bar"><div class="tr"><i style="width:'+Math.min(100,r.p*100).toFixed(1)+'%;background:var(--'+tone+')"></i></div><small class="dim">'+rpShort(r.a)+' dari '+rpShort(r.t)+'</small></div><span class="chip '+tone+'">'+dec(r.p*100)+'%</span></li>';
}
function picBoardCard(cls){
  var ms=mtStr(TODAY),B=picBoard(ms);
  if(!B.length)return'';
  return'<section class="card '+(cls||'s12')+'"><div class="cardhead"><h2>Peringkat pencapaian target '+esc(mtLabel(ms))+'</h2>'+(canTab('mgtpic')?'<a class="btn sm" href="#mgtpic">Atur target</a>':'')+'</div><ul class="lst" style="list-style:none;padding:0;margin:0">'+B.slice(0,8).map(picBarHtml).join('')+'</ul></section>';
}
function viewMgtPic(){
  var M=mtState(),P=mtPlan(),ro=roHere(),dis=ro?' disabled':'',E=picEntities(),bs=picActual(P.basis),ac=picActual(M.bulan),msg=S.msg.mgtForm;
  P.pic=P.pic||{};
  var rows=E.map(function(e,i){
    var t=P.pic[e.k]||0,a=ac[e.k]||0,p=t>0?a/t:null,tone=p==null?'':p>=1?'ok':p>=0.7?'warn':'crit';
    return'<tr><td><b>'+esc(e.n)+'</b><br><small class="dim">'+esc(e.g)+'</small></td><td class="r n">'+rp(bs[e.k]||0)+'</td><td class="r"><input id="mgtQ_'+i+'" class="kal-rp" type="number" min="0" step="1000" value="'+(t||'')+'" placeholder="0" aria-label="Target '+esc(e.n)+'"'+dis+'></td><td class="r n" id="mgtQa_'+i+'">'+rp(a)+'</td><td id="mgtQp_'+i+'">'+(p==null?'<span class="chip">Belum ada target</span>':'<span class="chip '+tone+'">'+dec(p*100)+'%</span>')+'</td></tr>';
  }).join('');
  var B=picBoard(M.bulan);
  return'<div class="grid"><section class="card s4"><div class="cardhead"><h2>Target per PIC dan marketplace</h2></div><div class="form-grid" style="grid-template-columns:1fr">'+inp('mgtBulan','Bulan target','type="month" value="'+esc(M.bulan)+'"'+dis)+inp('mgtBasis','Basis data (bulan lalu)','type="month" value="'+esc(P.basis)+'"'+dis)+inp('mgtPicPct','Naik / turun dari basis (%)','type="number" step="0.5" value="'+(P.picPct||0)+'"'+dis)+'</div>'+
    '<p class="hint" style="margin:6px 0 10px">PIC dihitung dari nama sales pada faktur penjualan (CS Deal Maker, CRM, CS DL). Marketplace dari pesanan Shopee, Lazada, dan TikTok yang tidak batal atau retur.</p>'+
    '<div class="actions">'+(ro?'':'<button type="button" class="btn" data-act="mgt-picfill">Isi dari bulan lalu</button><button type="button" class="btn primary" data-act="mgt-save">Simpan target</button>')+'</div><p class="msg'+(msg&&msg.err?' err':'')+'" data-for="mgtForm" style="margin-top:8px">'+esc(msg?msg.t:'')+'</p></section>'+
    '<section class="card s8"><h2>Papan peringkat '+esc(mtLabel(M.bulan))+'</h2>'+(B.length?'<ul class="lst" style="list-style:none;padding:0;margin:0" id="mgtBoard">'+B.map(picBarHtml).join('')+'</ul>':'<p class="empty" id="mgtBoard">Isi target di tabel bawah untuk melihat peringkat.</p>')+'</section>'+
    '<section class="card s12"><h2>Target dan realisasi</h2><div class="tbl"><table class="kal-t"><thead><tr><th class="ns">PIC / marketplace</th><th class="ns r">Penjualan bulan lalu ('+esc(mtLabel(P.basis))+')</th><th class="ns r">Target</th><th class="ns r">Realisasi</th><th class="ns">Pencapaian</th></tr></thead><tbody>'+rows+'</tbody></table></div></section></div>';
}
function picUpdate(){
  var M=mtState(),P=mtPlan(),E=picEntities(),ac=picActual(M.bulan);P.pic=P.pic||{};
  E.forEach(function(e,i){var t=P.pic[e.k]||0,a=ac[e.k]||0,p=t>0?a/t:null,tone=p==null?'':p>=1?'ok':p>=0.7?'warn':'crit',x=$('mgtQp_'+i);
    if(x)x.innerHTML=p==null?'<span class="chip">Belum ada target</span>':'<span class="chip '+tone+'">'+dec(p*100)+'%</span>'});
  var B=picBoard(M.bulan),bd=$('mgtBoard');if(bd)bd.outerHTML=B.length?'<ul class="lst" style="list-style:none;padding:0;margin:0" id="mgtBoard">'+B.map(picBarHtml).join('')+'</ul>':'<p class="empty" id="mgtBoard">Isi target di tabel bawah untuk melihat peringkat.</p>';
}

/* ---------- Aturan Peringatan otomatis ---------- */
var AL_RULES=[
 ['piutang','Piutang terlambat lebih dari','hari',7,'piutang'],
 ['stok','Barang di bawah stok minimum, minimal','barang',1,'stok'],
 ['biaya','Serapan biaya Kalkulator Bisnis melebihi','%',100,'kalbisnis'],
 ['retur','Tingkat retur paket 30 hari terakhir melebihi','%',8,'pkretur'],
 ['belumcair','Pesanan marketplace belum cair, minimal','pesanan',5,'mprekon'],
 ['target','Penjualan tertinggal dari laju target bulan ini di bawah','%',80,'mgtarget']
];
function alCfg(){
  if(S.alc)return S.alc;
  var j=opnJson('alert.cfg'),c={on:{},th:{},wa:String(j.wa||''),email:String(j.email||'')};
  AL_RULES.forEach(function(r){c.on[r[0]]=j.on&&j.on[r[0]]!=null?!!j.on[r[0]]:true;c.th[r[0]]=j.th&&+j.th[r[0]]>0?+j.th[r[0]]:r[3]});
  S.alc=c;return c;
}
function mtTargetFor(ms){var M=mtState(),p=M.plans[ms];if(!p||!p.pct)return 0;var B=mtActual(p.basis);return Math.round(B.jual*(1+(+p.pct.jual||0)/100))}
function alertList(){
  var C=alCfg(),D=S.data,out=[];
  function add(r,lv,txt){var rr=AL_RULES.find(function(x){return x[0]===r});out.push({id:'al|'+r+'|'+txt.length,rule:r,lv:lv,txt:txt,tab:rr[4]})}
  try{
    if(C.on.piutang){var od=D.piutang.filter(function(p){return sisaPiut(p)>0&&late(p)>C.th.piutang});if(od.length)add('piutang','crit',od.length+' piutang terlambat lebih dari '+C.th.piutang+' hari, total '+rp(sum(od,sisaPiut)))}
    if(C.on.stok){var lw=reorderList(D);if(lw.length>=C.th.stok)add('stok','warn',lw.length+' barang di bawah stok minimum: '+lw.slice(0,5).map(function(e){return e.s.nama}).join(', '))}
    if(C.on.biaya){var K=kalCalc();K.rows.forEach(function(r){if(r.lim>0&&r.ser*100>C.th.biaya)add('biaya','crit','Biaya '+r.p.nama+' sudah '+dec(r.ser*100)+'% dari batas aman ('+rp(r.p.real)+' dari '+rp(r.lim)+')')})}
    if(C.on.retur){var lo=addDays(TODAY,-30),pk=D.paket.filter(function(p){return p.tgl&&p.tgl>=lo}),rt=pk.filter(function(p){return p.status==='Retur'}).length;if(pk.length>=10&&rt/pk.length*100>C.th.retur)add('retur','crit','Retur paket '+dec(rt/pk.length*100)+'% ('+rt+' dari '+pk.length+' kiriman) dalam 30 hari terakhir')}
    if(C.on.belumcair&&D.mpp.length){var bl=rkBuild().rows.filter(function(r){return r.f.some(function(z){return z[0].indexOf('Belum cair')===0})});if(bl.length>=C.th.belumcair)add('belumcair','warn',bl.length+' pesanan marketplace belum cair, nilai '+rp(sum(bl,function(r){return r.total})))}
    if(C.on.target){var ms=mtStr(TODAY),t=mtTargetFor(ms);if(t>0){var ac=mtActual(ms).jual,dim=new Date(TODAY.getFullYear(),TODAY.getMonth()+1,0).getDate(),pace=t*TODAY.getDate()/dim;if(ac<pace*C.th.target/100)add('target','warn','Penjualan '+rpShort(ac)+' tertinggal dari laju target ('+rpShort(pace)+' dari target '+rpShort(t)+' pada hari ke-'+TODAY.getDate()+')')}}
  }catch(e){}
  return out;
}
function alDigest(L){return(S.company||'Dasbor Usaha')+' - ringkasan peringatan '+fd(TODAY)+':\n'+(L.length?L.map(function(x,i){return(i+1)+'. '+x.txt}).join('\n'):'Tidak ada peringatan.')}
function viewAlert(){
  var C=alCfg(),ro=roHere(),dis=ro?' disabled':'',L=alertList(),msg=S.msg.alForm;
  var rows=AL_RULES.map(function(r){return'<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)"><input type="checkbox" id="alOn_'+r[0]+'"'+(C.on[r[0]]?' checked':'')+dis+' style="flex:none"><span style="flex:1;min-width:0">'+esc(r[1])+'</span><input id="alTh_'+r[0]+'" type="number" min="1" step="1" value="'+C.th[r[0]]+'" aria-label="Batas '+esc(r[1])+'"'+dis+' style="width:76px;flex:none"><span class="dim" style="width:52px;flex:none">'+esc(r[2])+'</span></div>'}).join('');
  var txt=alDigest(L);
  var lst=L.length?'<ul class="lst">'+L.map(function(x){return'<li><div class="a"><a href="#'+x.tab+'"><b>'+esc(x.txt)+'</b></a></div>'+chip(x.lv==='crit'?'Segera':'Perhatian',x.lv)+'</li>'}).join('')+'</ul>':'<p class="empty">Tidak ada peringatan aktif. Semua indikator di bawah batas.</p>';
  return'<div class="grid"><section class="card" style="grid-column:span 5"><h2>Aturan peringatan</h2>'+rows+''+
    '<div class="form-grid" style="grid-template-columns:1fr;margin-top:10px">'+inp('alWa','Nomor WhatsApp penerima ringkasan','value="'+esc(C.wa)+'" placeholder="08xxxxxxxxxx"'+dis)+inp('alEmail','Email penerima ringkasan','type="email" value="'+esc(C.email)+'" placeholder="nama@perusahaan.com"'+dis)+'</div>'+
    '<div class="actions" style="margin-top:10px">'+(ro?'':'<button type="button" class="btn primary" data-act="al-save">Simpan aturan</button>')+'</div><p class="msg'+(msg&&msg.err?' err':'')+'" data-for="alForm" style="margin-top:8px">'+esc(msg?msg.t:'')+'</p></section>'+
    '<section class="card" style="grid-column:span 7"><div class="cardhead ctl"><h2>Peringatan aktif ('+L.length+')</h2><span class="actions">'+(L.length?nxLink(nxWa(C.wa,txt),'Kirim lewat WhatsApp')+(C.email?nxLink('mailto:'+C.email+'?subject='+encodeURIComponent('Ringkasan peringatan '+fd(TODAY))+'&body='+encodeURIComponent(txt),'Kirim lewat email'):''):'')+'</span></div>'+lst+
    '<p class="hint" style="margin-top:8px">Peringatan juga muncul di lonceng notifikasi dan Ringkasan Executive. Tombol kirim membuka pesan siap kirim di aplikasi Anda. Untuk email otomatis terjadwal, lihat menu Pengaturan, Laporan Terjadwal.</p></section></div>';
}
function alInput(t){
  var C=alCfg(),m;
  if((m=t.id.match(/^alOn_(\w+)$/))){C.on[m[1]]=t.checked;return true}
  if((m=t.id.match(/^alTh_(\w+)$/))){C.th[m[1]]=Math.max(1,+t.value||1);return true}
  if(t.id==='alWa'){C.wa=t.value;return true}
  if(t.id==='alEmail'){C.email=t.value;return true}
  return false;
}

/* ---------- Laba per Pesanan dan per SKU (setelah semua biaya) ---------- */
function lpBuild(){
  var r=range(),lo=r[0]?iso(r[0]):'',hi=r[1]?iso(addDays(r[1],-1)):'',h=hppMap(),byK={};
  S.data.stok.forEach(function(s){byK[s.kode]=s.hpp});
  var hppOf=function(n,k){return h[n]!=null?h[n]:(byK[k]!=null?byK[k]:0)};
  var cair={};S.data.mpc.forEach(function(c){var o=cair[rkCk(c.ch)+'|'+c.no]||(cair[rkCk(c.ch)+'|'+c.no]={om:0,pot:0});o.om+=c.omzet;o.pot+=c.admin+c.lain});
  var inR2=function(t){t=String(t||'').slice(0,10);return t&&(!lo||t>=lo)&&(!hi||t<=hi)};
  var rate={};
  var spend={},omz={};
  S.data.iklan.filter(function(x){return inR(x.tgl,r)}).forEach(function(x){var k=rkCk(x.platform||'');spend[k]=(spend[k]||0)+x.spend});
  var mpo=S.data.mpp.filter(function(x){return inR2(x.waktu)&&x.status!=='Dibatalkan'&&x.status!=='Pengembalian'});
  mpo.forEach(function(x){var c=cair[rkCk(x.ch)+'|'+x.no];omz[rkCk(x.ch)]=(omz[rkCk(x.ch)]||0)+(c?c.om:x.total)});
  Object.keys(spend).forEach(function(k){rate[k]=omz[k]>0?spend[k]/omz[k]:0});
  var orders=[],sku={};
  function addSku(n,q,rev,hpp,pot,ik){var e=sku[n]||(sku[n]={p:n,q:0,rev:0,hpp:0,pot:0,ik:0});e.q+=q;e.rev+=rev;e.hpp+=hpp;e.pot+=pot;e.ik+=ik}
  mpo.forEach(function(x){
    var ck=rkCk(x.ch),c=cair[ck+'|'+x.no],rev=c?c.om:x.total,pot=c?c.pot:0,ik=rev*(rate[ck]||0);
    var it=String(x.item||'').split('|').filter(Boolean).map(function(q){var a=q.split('~');return{k:a[0],n:a[1]||a[0],q:+a[2]||0}}),hpp=sum(it,function(i){return i.q*hppOf(i.n,i.k)}),tq=sum(it,function(i){return i.q})||1;
    var lb=rev-pot-hpp-ik;
    orders.push({src:x.toko||x.ch,no:x.no,tgl:String(x.waktu||'').slice(0,10),rev:rev,pot:pot,hpp:hpp,ik:ik,laba:lb,est:!c,mp:x.ch,item:it});
    it.forEach(function(i){var sh=i.q/tq;addSku(i.n,i.q,rev*sh,i.q*hppOf(i.n,i.k),pot*sh,ik*sh)});
  });
  var fk={};
  S.data.penjualan.filter(function(x){return x.status!=='Retur'&&inR(x.tgl,r)}).forEach(function(x){var o=fk[x.faktur]||(fk[x.faktur]={no:x.faktur,tgl:iso(x.tgl),rev:0,hpp:0,src:'Faktur '+(x.metode||'')});o.rev+=x.total;o.hpp+=x.qty*hppOf(x.produk,'');addSku(x.produk,x.qty,x.total,x.qty*hppOf(x.produk,''),0,0)});
  Object.keys(fk).forEach(function(k){var o=fk[k];orders.push({src:o.src.trim(),no:o.no,tgl:o.tgl,rev:o.rev,pot:0,hpp:o.hpp,ik:0,laba:o.rev-o.hpp,est:false,mp:'',item:[]})});
  var SK=Object.keys(sku).map(function(k){var e=sku[k];e.laba=e.rev-e.hpp-e.pot-e.ik;e.pct=e.rev>0?e.laba/e.rev:0;return e});
  orders.forEach(function(o){o.pct=o.rev>0?o.laba/o.rev:0});
  var T={n:orders.length,rev:sum(orders,function(o){return o.rev}),hpp:sum(orders,function(o){return o.hpp}),pot:sum(orders,function(o){return o.pot}),ik:sum(orders,function(o){return o.ik}),laba:sum(orders,function(o){return o.laba}),rugi:orders.filter(function(o){return o.laba<0}).length};
  return{orders:orders,sku:SK,T:T};
}
function viewLabaPesanan(){
  var B=lpBuild(),T=B.T,v=S.lpv||'order';
  var seg='<div class="seg" role="group" aria-label="Tampilan">'+[['order','Per pesanan'],['rugi','Pesanan rugi'],['sku','Per SKU']].map(function(m){return'<button type="button" class="'+(v===m[0]?'on':'')+'" data-act="lp-v" data-v="'+m[0]+'" aria-pressed="'+(v===m[0])+'">'+m[1]+'</button>'}).join('')+'</div>';
  var lc=function(x){return'<span style="color:'+(x<0?'var(--crit)':'var(--ok)')+'">'+rp(x)+'</span>'};
  var oc=[{k:'n',l:'Pesanan / faktur',v:function(o){return o.no},f:function(o){return'<b class="mono">'+esc(o.no)+'</b><br><small class="dim">'+esc(o.src)+' · '+esc(o.tgl)+'</small>'}},
    {k:'r',l:'Omzet',al:'r',n:1,v:function(o){return o.rev},f:function(o){return rp(o.rev)}},{k:'h',l:'HPP',al:'r',n:1,v:function(o){return o.hpp},f:function(o){return rp(o.hpp)}},
    {k:'p',l:'Potongan platform',al:'r',n:1,v:function(o){return o.pot},f:function(o){return o.mp?(o.est?'<small class="dim">belum cair</small>':rp(o.pot)):'-'}},{k:'i',l:'Alokasi iklan',al:'r',n:1,v:function(o){return o.ik},f:function(o){return o.ik?rp(o.ik):'-'}},
    {k:'l',l:'Laba bersih',al:'r',n:1,v:function(o){return o.laba},f:function(o){return'<b>'+lc(o.laba)+'</b>'}},{k:'c',l:'Margin',al:'r',n:1,v:function(o){return o.pct},f:function(o){return chip(dec(o.pct*100)+'%',o.pct<0?'crit':o.pct<0.1?'warn':'ok')}}];
  var sc=[{k:'p',l:'Produk',v:function(e){return e.p}},{k:'q',l:'Qty',al:'r',n:1,v:function(e){return e.q},f:function(e){return nf.format(e.q)}},{k:'r',l:'Omzet',al:'r',n:1,v:function(e){return e.rev},f:function(e){return rp(e.rev)}},{k:'h',l:'HPP',al:'r',n:1,v:function(e){return e.hpp},f:function(e){return rp(e.hpp)}},
    {k:'o',l:'Potongan platform',al:'r',n:1,v:function(e){return e.pot},f:function(e){return rp(e.pot)}},{k:'i',l:'Alokasi iklan',al:'r',n:1,v:function(e){return e.ik},f:function(e){return rp(e.ik)}},{k:'l',l:'Laba bersih',al:'r',n:1,v:function(e){return e.laba},f:function(e){return'<b>'+lc(e.laba)+'</b>'}},{k:'c',l:'Margin',al:'r',n:1,v:function(e){return e.pct},f:function(e){return chip(dec(e.pct*100)+'%',e.pct<0?'crit':e.pct<0.1?'warn':'ok')}}];
  if(!S.sort.lporder)S.sort.lporder={k:'l',d:1};if(!S.sort.lpsku)S.sort.lpsku={k:'l',d:1};
  var body=v==='sku'?table('lpsku',sc,B.sku,{empty:'Belum ada penjualan pada periode ini.'}):table('lporder',oc,v==='rugi'?B.orders.filter(function(o){return o.laba<0}):B.orders,{empty:v==='rugi'?'Tidak ada pesanan rugi pada periode ini.':'Belum ada penjualan pada periode ini.'});
  return'<div class="grid"><div class="s12"><div class="kpis">'+kpi('Omzet',rpShort(T.rev),'<span>'+nf.format(T.n)+' pesanan dan faktur</span>')+kpi('Laba bersih',rpShort(T.laba),'<span>'+(T.rev>0?dec(T.laba/T.rev*100)+'% dari omzet':'-')+'</span>',T.laba<0)+kpi('Biaya',rpShort(T.hpp+T.pot+T.ik),'<span>HPP '+rpShort(T.hpp)+' · potongan '+rpShort(T.pot)+' · iklan '+rpShort(T.ik)+'</span>')+kpi('Pesanan rugi',nf.format(T.rugi),'<span>'+(T.n?dec(T.rugi/T.n*100):0)+'% dari total</span>',T.rugi>0)+'</div></div>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Laba bersih '+(v==='sku'?'per SKU':'per pesanan')+' ('+esc(periodName())+')</h2>'+seg+'</div>'+body+
    '<p class="hint" style="margin-top:8px">Laba = omzet dikurangi HPP, potongan platform (admin dan biaya lain dari data pencairan), dan alokasi iklan. Alokasi iklan = spending iklan platform dibagi omzet platform, dikalikan omzet pesanan. Pesanan yang belum cair dihitung tanpa potongan. HPP memakai harga pokok terkini di sheet Stok.</p></section></div>';
}

/* ---------- Analisis CRM pelanggan ---------- */
function crmBuild(){
  var by={},tot=0;
  S.data.penjualan.forEach(function(x){
    if(x.status==='Retur'||!x.pelanggan||!x.tgl)return;
    var e=by[x.pelanggan]||(by[x.pelanggan]={p:x.pelanggan,hp:'',fk:{},tot:0,last:null,first:null,prod:{}});
    e.fk[x.faktur]=x.tgl;e.tot+=x.total;if(x.hp)e.hp=x.hp;e.prod[x.produk]=(e.prod[x.produk]||0)+x.total;
    if(!e.last||x.tgl>e.last)e.last=x.tgl;if(!e.first||x.tgl<e.first)e.first=x.tgl;tot+=x.total;
  });
  var L=Object.keys(by).map(function(k){
    var e=by[k],d=Object.keys(e.fk).map(function(f){return+e.fk[f]}).sort(function(a,b){return a-b}),n=d.length;
    e.n=n;e.ago=diffDays(TODAY,e.last);e.gap=n>1?(d[n-1]-d[0])/864e5/(n-1):0;e.fav=Object.keys(e.prod).sort(function(a,b){return e.prod[b]-e.prod[a]})[0]||'';
    e.risk=n>=2&&e.gap>0&&e.ago>Math.max(30,e.gap*1.5)&&e.ago<=180;
    return e;
  });
  var rep=L.filter(function(e){return e.n>=2}),s=function(f){return L.slice().sort(f)};
  return{L:L,tot:tot,rep:rep,rate:L.length?rep.length/L.length:0,top:s(function(a,b){return b.tot-a.tot}).slice(0,20),risk:L.filter(function(e){return e.risk}).sort(function(a,b){return b.tot-a.tot}),
    clv:L.length?tot/L.length:0,avgGap:rep.length?sum(rep,function(e){return e.gap})/rep.length:0};
}
function viewCrm(){
  var C=crmBuild(),co=S.company||'kami';
  var topSh=C.tot?sum(C.top,function(e){return e.tot})/C.tot:0;
  var wa=function(e,t){return e.hp?nxLink(nxWa(e.hp,t),'WhatsApp'):'<span class="dim">Tanpa No HP</span>'};
  var tc=[{k:'i',l:'#',ns:1,v:function(){return 0},f:function(e){return C.top.indexOf(e)+1}},{k:'p',l:'Pelanggan',v:function(e){return e.p}},{k:'t',l:'Total belanja',al:'r',n:1,v:function(e){return e.tot},f:function(e){return rp(e.tot)+' <small class="dim">('+dec(C.tot?e.tot/C.tot*100:0)+'%)</small>'}},{k:'n',l:'Faktur',al:'r',n:1,v:function(e){return e.n}},{k:'f',l:'Produk andalan',v:function(e){return e.fav},f:function(e){return esc(e.fav)}},{k:'a',l:'Terakhir beli',al:'r',n:1,v:function(e){return e.ago},f:function(e){return e.ago+' hari lalu'}}];
  var rc=[{k:'p',l:'Pelanggan',v:function(e){return e.p}},{k:'t',l:'Total belanja',al:'r',n:1,v:function(e){return e.tot},f:function(e){return rp(e.tot)}},{k:'g',l:'Biasa beli tiap',al:'r',n:1,v:function(e){return e.gap},f:function(e){return Math.round(e.gap)+' hari'}},{k:'a',l:'Sudah tidak beli',al:'r',n:1,v:function(e){return e.ago},f:function(e){return'<span style="color:var(--crit)">'+e.ago+' hari</span>'}},{k:'f',l:'Produk andalan',v:function(e){return e.fav},f:function(e){return esc(e.fav)}},
    {k:'w',l:'Follow-up',ns:1,v:function(){return 0},f:function(e){return wa(e,'Halo '+e.p+', sudah lama kami tidak mendapat kabar dari Kakak. Kami ada stok '+(e.fav||'produk favorit')+' dan promo terbaru. Mau kami kirimkan info? Terima kasih. - '+co)}}];
  if(!S.sort.crmtop)S.sort.crmtop={k:'t',d:-1};if(!S.sort.crmrisk)S.sort.crmrisk={k:'t',d:-1};
  return'<div class="grid"><div class="s12"><div class="kpis">'+kpi('Pelanggan',nf.format(C.L.length),'<span>Rata-rata belanja '+rpShort(C.clv)+' per pelanggan</span>')+kpi('Pembeli ulang',dec(C.rate*100)+'%',C.rep.length+' dari '+C.L.length+' pelanggan membeli 2 kali atau lebih')+
    kpi('Jarak antar pembelian',C.avgGap?Math.round(C.avgGap)+' hari':'-','<span>Rata-rata pelanggan yang membeli ulang</span>')+kpi('Pelanggan berisiko pergi',nf.format(C.risk.length),'<span>Rp '+nf.format(Math.round(sum(C.risk,function(e){return e.tot})/1e6))+' jt total belanjanya</span>',C.risk.length>0)+'</div></div>'+
    '<section class="card s12"><h2>Perlu di-follow-up CRM ('+C.risk.length+')</h2><p class="hint">Pelanggan yang biasanya membeli berkala tetapi sudah melewati 1,5 kali jarak belinya (maksimal 180 hari). Tombol WhatsApp membuka pesan siap kirim.</p>'+table('crmrisk',rc,C.risk,{empty:'Tidak ada pelanggan berisiko pergi.'})+'</section>'+
    '<section class="card s12"><div class="cardhead"><h2>20 pelanggan terbesar</h2><span class="note">Menyumbang '+dec(topSh*100)+'% dari total belanja</span></div>'+table('crmtop',tc,C.top,{empty:'Belum ada data penjualan.'})+'</section></div>';
}
/* ---------- Skenario Arus Kas mingguan ---------- */
var KS_PRESET={konservatif:{tagih:80,tunda:1,jual:-20,opex:5,hut:0,stokAmt:0,stokWk:1},dasar:{tagih:100,tunda:0,jual:0,opex:0,hut:0,stokAmt:0,stokWk:1},optimis:{tagih:100,tunda:0,jual:15,opex:0,hut:0,stokAmt:0,stokWk:1}};
function ksS(){return S.ks||(S.ks=Object.assign({},KS_PRESET.dasar))}
function ksCalc(){
  var K=ksS(),b=balAll(),open=balOf(b,'1100')+balOf(b,'1200'),wk=8,am=acctMap(S.data.akun),base=projection();
  var from=addDays(TODAY,-84),cash=sum(S.data.penjualan.filter(function(x){return x.status==='Lunas'&&x.tgl&&x.tgl>=from&&x.tgl<=TODAY}),function(x){return x.total})/12;
  var weekly=base.weekly*(1+K.opex/100),jual=cash*(1+K.jual/100),inc=[],out=[],i;
  for(i=0;i<wk;i++){inc.push(0);out.push(0)}
  S.data.piutang.forEach(function(p){var s=sisaPiut(p);if(s<=0)return;var d=p.jatuhTempo<TODAY?addDays(TODAY,7):p.jatuhTempo,w=Math.floor(diffDays(d,TODAY)/7)+Math.max(0,K.tunda);if(w>=0&&w<wk)inc[w]+=s*K.tagih/100});
  S.data.pembelian.forEach(function(x){var s=sisaHut(x);if(s<=0)return;var d=x.jatuhTempo<TODAY?TODAY:x.jatuhTempo,w=Math.floor(diffDays(d,TODAY)/7)+Math.max(0,K.hut);if(w>=0&&w<wk)out[w]+=s});
  var rows=[],run=open;
  for(i=0;i<wk;i++){var a=addDays(TODAY,i*7),z=addDays(a,6),stok=(K.stokAmt>0&&K.stokWk===i+1)?K.stokAmt:0;run=run+inc[i]+jual-out[i]-weekly-stok;rows.push({w:i+1,label:fd(a)+' - '+fd(z),inc:inc[i],jual:jual,out:out[i],opex:weekly,stok:stok,end:run,base:base.rows[i].end})}
  return{open:open,rows:rows,cash:cash,K:K};
}
function viewKasSkenario(){
  var C=ksCalc(),K=C.K,low=C.rows.reduce(function(m,r){return r.end<m.end?r:m},C.rows[0]);
  var pre='<div class="seg" role="group" aria-label="Preset skenario">'+[['konservatif','Konservatif'],['dasar','Dasar'],['optimis','Optimis']].map(function(m){return'<button type="button" data-act="ks-pre" data-v="'+m[0]+'">'+m[1]+'</button>'}).join('')+'</div>';
  var buckets=C.rows.map(function(r){return{label:'M'+r.w,tip:'Minggu '+r.w+' ('+r.label+')',v:Math.max(0,r.end),real:r.end,neg:r.end<0}});
  var cols=[{k:'w',l:'Minggu',v:function(r){return r.w},f:function(r){return'<b>'+r.w+'</b> <span class="hint">'+esc(r.label)+'</span>'},nw:1},{k:'i',l:'Piutang',al:'r',n:1,v:function(r){return r.inc},f:function(r){return rp(r.inc)}},{k:'j',l:'Penjualan',al:'r',n:1,v:function(r){return r.jual},f:function(r){return rp(r.jual)}},
    {k:'o',l:'Hutang',al:'r',n:1,v:function(r){return r.out},f:function(r){return rp(-r.out)}},{k:'x',l:'Operasional',al:'r',n:1,v:function(r){return r.opex},f:function(r){return rp(-r.opex)}},{k:'s',l:'Stok',al:'r',n:1,v:function(r){return r.stok},f:function(r){return r.stok?rp(-r.stok):'-'}},
    {k:'e',l:'Saldo',al:'r',n:1,v:function(r){return r.end},f:function(r){return'<b'+(r.end<0?' style="color:var(--crit)"':'')+'>'+rp(r.end)+'</b>'}},{k:'b',l:'Proyeksi kas',al:'r',n:1,v:function(r){return r.base},f:function(r){return'<span class="dim">'+rp(r.base)+'</span>'}}];
  return'<div class="grid"><section class="card s4"><div class="cardhead ctl"><h2>Skenario arus kas</h2></div>'+pre+'<div class="form-grid" style="grid-template-columns:1fr;margin-top:10px">'+
    inp('kasnTagih','Piutang yang tertagih (%)','type="number" min="0" max="100" step="1" value="'+K.tagih+'"')+inp('kasnTunda','Penagihan mundur (minggu)','type="number" min="0" step="1" value="'+K.tunda+'"')+
    inp('kasnJual','Penjualan tunai naik / turun (%)','type="number" step="1" value="'+K.jual+'"')+inp('kasnOpex','Biaya operasional naik / turun (%)','type="number" step="1" value="'+K.opex+'"')+inp('kasnHut','Pembayaran hutang mundur (minggu)','type="number" min="0" step="1" value="'+K.hut+'"')+
    inp('kasnStok','Rencana beli stok sekali bayar (Rp)','type="number" min="0" step="1000" value="'+(K.stokAmt||'')+'" placeholder="0"')+inp('kasnStokWk','Dibayar pada minggu ke','type="number" min="1" max="8" step="1" value="'+K.stokWk+'"')+'</div>'+
    '<p class="hint" style="margin-top:8px">Penjualan tunai dasar '+rp(C.cash)+' per minggu (rata-rata faktur Lunas 12 minggu terakhir). Kolom Proyeksi kas adalah menu Proyeksi Kas biasa, yang belum memasukkan penjualan baru.</p></section>'+
    '<div class="s8"><div class="kpis" style="--cols:3">'+kpi('Saldo sekarang',rpShort(C.open),'<span>Kas Besar dan Bank</span>',C.open<0)+kpi('Saldo terendah',rpShort(low.end),low.end<0?'<span class="chip crit">Negatif minggu '+low.w+'</span>':'<span class="chip ok">Tetap positif</span>',low.end<0)+kpi('Saldo minggu ke-8',rpShort(C.rows[7].end),'<span>Dasar '+rpShort(C.rows[7].base)+'</span>',C.rows[7].end<0)+'</div>'+
    '<section class="card" style="margin-top:14px"><h2>Saldo per akhir minggu (skenario)</h2><div id="kasnChart">'+vchart(buckets,{h:170,readout:'Arahkan kursor ke batang untuk melihat saldo tiap minggu.'})+'</div></section></div>'+
    '<section class="card s12"><h2>Rincian per minggu</h2><div id="kasnTbl">'+table('kasn',cols,C.rows,{nosort:true})+'</div></section></div>';
}
function kasnInput(t){
  var K=ksS(),m={kasnTagih:['tagih',0,100],kasnTunda:['tunda',0,52],kasnJual:['jual',-100,1000],kasnOpex:['opex',-100,1000],kasnHut:['hut',0,52],kasnStok:['stokAmt',0,1e12],kasnStokWk:['stokWk',1,8]}[t.id];
  if(!m)return false;K[m[0]]=Math.max(m[1],Math.min(m[2],+t.value||0));
  var id0=t.id;renderView();var e0=$(id0);if(e0){e0.focus();try{e0.setSelectionRange(e0.value.length,e0.value.length)}catch(_){}}
  return true;
}

