const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#kolbiayarpt'});
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
const r=await pg.evaluate(()=>{const T=window.__T,S=T.S,D=S.data,d=s=>new Date(s+'T00:00:00');
 D.brand=[{kode:'B1',nama:'Alfa',kategori:'Herbal',pic:''},{kode:'B2',nama:'Beta',kategori:'Kopi',pic:''}];
 D.stok=[{kode:'S1',nama:'Produk H',kategori:'Herbal',hpp:40,min:0,stok:10},{kode:'S2',nama:'Produk K',kategori:'Kopi',hpp:10,min:0,stok:10}];
 D.penjualan=[{tgl:d('2026-12-05'),faktur:'F1',kategori:'Herbal',produk:'Produk H',qty:10,harga:100,total:1000,status:'Lunas'},
  {tgl:d('2026-12-06'),faktur:'F2',kategori:'Herbal',produk:'Produk H',qty:2,harga:100,total:200,status:'Retur'},
  {tgl:d('2026-12-07'),faktur:'F3',kategori:'Kopi',produk:'Produk K',qty:5,harga:50,total:250,status:'Lunas'},
  {tgl:d('2026-12-08'),faktur:'F4',kategori:'Lain',produk:'Produk X',qty:1,harga:80,total:80,status:'Lunas'}];
 D.iklan=[{tgl:d('2026-12-05'),no:'I1',brand:'alfa',platform:'Meta',spend:150,omz:600,ket:''}];
 D.kolkamp=[];
 const o=T.repOpts('brandfin');o.from=d('2026-12-01');o.to=d('2027-01-01');
 const rep=T.buildReport('brandfin',D,o);return{rows:rep.sections[0].rows.map(x=>x.c),r2:rep.sections[1]?rep.sections[1].rows.map(x=>x.c):[],kp:rep.kpis}});
console.log(JSON.stringify(r.rows));
const A=r.rows.find(x=>x[0]==='Alfa'),B=r.rows.find(x=>x[0]==='Beta'),N=r.rows.find(x=>/Tanpa brand/.test(x[0])),Tt=r.rows[r.rows.length-1];
chk('Alfa: kotor 1.200, retur 200, bersih 1.000, HPP 400, laba kotor 600',A[1]==='1.200'&&A[2]==='200'&&A[3]==='1.000'&&A[4]==='400'&&A[5]==='600');
chk('Alfa: biaya iklan (nama beda huruf besar) 150, laba setelah 450',A[7]==='150'&&A[8]==='450');
chk('Beta: bersih 250, HPP 50, laba kotor 200',B[3]==='250'&&B[4]==='50'&&B[5]==='200');
chk('Tanpa brand muncul (80)',N&&N[3]==='80');
chk('Total bersih 1.330',Tt[0]==='Total'&&Tt[3]==='1.330');
chk('seksi biaya pemasaran ada, ROAS Alfa 4x',r.r2.some(x=>x[0]==='Alfa'&&/^4/.test(x[3])));
chk('KPI label-first terformat',r.kp.length===4);
console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
