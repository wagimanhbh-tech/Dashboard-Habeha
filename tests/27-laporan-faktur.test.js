const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};
 // tambahkan retur contoh bila belum ada
 const f=S.data.penjualan[0];if(!(S.data.returjual||[]).length)S.data.returjual=[{no:'RJ-001',tgl:new Date(f.tgl.getTime()+864e5),faktur:f.faktur,pelanggan:f.pelanggan,kode:S.data.stok[0].kode,gudang:'Gudang Utama',qty:1,harga:100000,ppn:11000,kondisi:'Baik',settle:'Potong piutang',ket:'Salah ukuran'}];
 T.afterAccess();location.hash='#laporan'});
await pg.waitForTimeout(800);
const out=await pg.evaluate(()=>{const T=window.__T,S=T.S,r=[];
 ['fakpenjual','fakbrand','fakhari','jualbulan','rinciretur'].forEach(k=>{
  const o=Object.assign(T.repOpts(k),{from:null,to:new Date(Date.now()+864e5)});const rep=T.buildReport(k,S.data,o);
  const txt=JSON.stringify(rep.sections);let pdf=0,csv=0;
  try{pdf=T.pdfFromReport(rep,{company:'X',printedAt:'',sign:{}}).length}catch(e){pdf='ERR '+e.message}
  try{csv=T.reportToCsv(rep,'X',[]).length}catch(e){csv='ERR '+e.message}
  r.push([k,rep.title,'sect='+rep.sections.length,'rows='+rep.sections.reduce((a,s)=>a+s.rows.length,0),'chart='+(rep.charts?rep.charts.length:0),'nan='+/NaN|undefined/.test(txt),'pdf='+pdf,'csv='+csv].join(' | '))});
 return r});
out.forEach(x=>console.log(x));
for(const k of ['fakpenjual','jualbulan','rinciretur']){
 await pg.selectOption('#rptKind',k);await pg.waitForTimeout(500);
 console.log(k,'di layar: judul',await pg.locator('.paper .rt').innerText(),'| grafik',await pg.locator('.rchart svg').count(),'| tabel',await pg.locator('.paper table').count());
}
await pg.selectOption('#rptKind','jualbulan');await pg.waitForTimeout(400);await pg.locator('.paper').screenshot({path:SP+'lap_bulan.png'});
await pg.selectOption('#rptKind','fakpenjual');await pg.waitForTimeout(400);await pg.locator('.paper').screenshot({path:SP+'lap_penjual.png'});
console.log('ERR',errs.join('|')||'none');await b.close()})();
