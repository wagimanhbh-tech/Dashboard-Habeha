const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';T.afterAccess();
 const D=S.data;D.penjualan.push(Object.assign({},D.penjualan[0]));D.piutang.filter(x=>x.jumlah-x.dibayar>1).slice(0,2).forEach(x=>x.jatuhTempo=null);D.paket.filter(p=>p.status==='Diterima').slice(0,1).forEach(p=>p.tglTerima=null);if(!D.paket.some(p=>p.status==='Diterima')){D.paket[0].status='Diterima';D.paket[0].tglTerima=null}
 D.stok[0].stok=-3;location.hash='#kualdata'});await pg.waitForTimeout(700);
const txt=await pg.evaluate(()=>document.querySelector('main,#view,.content')?.innerText||document.body.innerText);
for(const k of['Skor kualitas data','Baris penjualan ganda','Stok negatif','tanggal jatuh tempo','tanpa tanggal terima'])console.log(k,/./.test(k)&&txt.includes(k));
console.log('tombol perbaiki',await pg.locator('[data-act=kd-fix]').count(),'csv',await pg.locator('[data-act=kd-csv]').count());
const n0=await pg.evaluate(()=>window.__T.S.data.piutang.filter(x=>x.jumlah-x.dibayar>0.5&&!x.jatuhTempo).length);
await pg.locator('[data-act=kd-fix][data-id=jtKosong]').click();await pg.waitForTimeout(800);
const n1=await pg.evaluate(()=>window.__T.S.data.piutang.filter(x=>x.jumlah-x.dibayar>0.5&&!x.jatuhTempo).length);
console.log('piutang tanpa jt sebelum',n0,'sesudah',n1);
await pg.locator('[data-act=kd-fix][data-id=terimaKosong]').click();await pg.waitForTimeout(800);
console.log('paket tanpa tgl terima',await pg.evaluate(()=>window.__T.S.data.paket.filter(p=>p.status==='Diterima'&&!p.tglTerima).length));
console.log('ERR',errs.join('|')||'none');await b.close()})();
