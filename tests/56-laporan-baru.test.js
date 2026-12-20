const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#kolbiayarpt'});
await pg.waitForTimeout(800);
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
await pg.evaluate(()=>{const S=window.__T.S,D=S.data,d=new Date(),tg=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');S.period='semua';
 D.koldata=[{kode:'KOL-001',nama:'Rina',tipe:'KOL',status:'Aktif'}];
 D.kolbiaya=[{tgl:d,no:'KB-1',kode:'KOL-001',nama:'Rina',kampanye:'x',jenis:'Fee Tetap',jumlah:1000000,pph:'',pphJml:20000,dibayar:400000,sumber:'Manual',ket:'',jr:'JU-1'},{tgl:d,no:'KB-2',kode:'KOL-001',nama:'Rina',kampanye:'x',jenis:'Komisi Penjualan',jumlah:300000,pph:'',pphJml:0,dibayar:0,sumber:'Manual',ket:'',jr:'JU-2'}];
 D.kolkamp=[{no:'K1',tgl:d,kode:'KOL-001',nama:'Rina',kampanye:'Promo',fee:1000000,komisi:5,sampel:0,omzet:10000000,status:'Selesai'}];
 D.iklan=[{tgl:d,no:'I1',brand:'A',platform:'Shopee',spend:1000000,omz:9000000,ket:''}];
 D.mpp=[];D.mpc=[{ch:'Shopee',toko:'Toko A',no:'X1',tgl:tg,omzet:1000000,admin:80000,lain:70000,cair:850000,imp:'t',aff:20000,jr:'JU-9'},{ch:'Shopee',toko:'Toko A',no:'X2',tgl:tg,omzet:500000,admin:40000,lain:10000,cair:450000,imp:'t',aff:0,jr:''}];
 D.jurnal=D.jurnal.concat([{tgl:d,no:'JU-9',ket:'Pencairan',akun:'1280',debit:850000,kredit:0},{tgl:d,no:'JU-9',ket:'Pencairan',akun:'4100',debit:0,kredit:850000},{tgl:d,no:'JU-20',ket:'Penyesuaian - Beban: listrik',akun:'6100',debit:1000000,kredit:0},{tgl:d,no:'JU-20',ket:'Penyesuaian - Beban: listrik',akun:'2100',debit:0,kredit:1000000},{tgl:new Date(d.getFullYear(),d.getMonth()+1,1),no:'JU-21',ket:'Pembalik JU-20 (listrik)',akun:'6100',debit:0,kredit:1000000},{tgl:new Date(d.getFullYear(),d.getMonth()+1,1),no:'JU-21',ket:'Pembalik JU-20 (listrik)',akun:'2100',debit:1000000,kredit:0}]);
 D.pnjres=[{tgl:d,faktur:'RSL-1',pelanggan:'Toko Maju',kode:D.stok[0].kode,produk:D.stok[0].nama,qty:5,harga:50000,total:250000,diskon:0,status:'Lunas'}];D.hargares=[{kode:D.stok[0].kode,harga:50000,minQty:1,ket:''}]});
const kinds=['kolbiayarpt','kolkamprpt','kolhutang','mpbiaya','mpjurnalrpt','jurnalbalikrpt','resjual','roirpt'];
for(const k of kinds){
 const r=await pg.evaluate((k)=>{try{const T=window.__T,o=T.repOpts(k);o.to=new Date(2100,0,1);o.from=null;const rep=T.buildReport(k,T.S.data,o);const bad=rep.sections.some(s=>s.rows.some(r=>r.c.length!==s.head.length));const csv=T.reportToCsv(rep,'PT',[]);const pdf=T.pdfFromReport?T.pdfFromReport(rep,'PT',[]).length:1;return{t:rep.title,n:rep.sections.reduce((a,s)=>a+s.rows.length,0),bad:bad,csv:csv.length,pdf:pdf,rg:true}}catch(e){return{err:e.message}}},k);
 console.log(k,JSON.stringify(r));chk('laporan '+k+' terbentuk',!r.err&&r.n>0&&!r.bad&&r.rg&&r.csv>50);
}
const t=await pg.evaluate(()=>{const T=window.__T,o=T.repOpts('kolhutang');o.to=new Date(2100,0,1);const rep=T.buildReport('kolhutang',T.S.data,o);return JSON.stringify(rep.sections[0].rows.slice(-1))});chk('hutang KOL total 880.000 (580.000+300.000)',/880\.000/.test(t));
await pg.evaluate(()=>{location.hash='#laporan'});await pg.waitForTimeout(700);
const html=await pg.evaluate(()=>document.getElementById('view').innerText+[...document.querySelectorAll('option')].map(o=>o.textContent).join('|'));
chk('menu Laporan memuat laporan baru',/Rekap Biaya KOL/.test(html)&&/Analisis ROI Promosi/.test(html)&&/Jurnal Penyesuaian dan Pembalik/.test(html));
console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
