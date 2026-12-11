const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';T.afterAccess()});
await pg.evaluate(()=>{location.hash='#returjual'});await pg.waitForTimeout(500);
const snap=()=>pg.evaluate(()=>{const D=window.__T.S.data;const bal=D.jurnal.reduce((a,j)=>a+j.debit-j.kredit,0);return{rj:D.returjual.length,jur:D.jurnal.length,bal:Math.round(bal),stok:D.stok.reduce((a,s)=>a+s.stok,0),pi:D.piutang.reduce((a,p)=>a+p.dibayar,0),kas:D.kas.length}});
const before=await snap();
// pilih opsi yang fakturnya punya piutang
const val=await pg.evaluate(()=>{const D=window.__T.S.data;const open=new Set(D.piutang.filter(p=>p.jumlah-p.dibayar>1).map(p=>p.faktur));const o=Array.from(document.querySelectorAll('#rjItem option')).find(o=>open.has(o.value.split('|')[0]));return o?o.value:document.querySelector('#rjItem option').value});
await pg.selectOption('#rjItem',val);await pg.fill('#rjQty','1');await pg.fill('#rjKet','Barang tidak sesuai');
await pg.click('#rjForm button[type=submit]');await pg.waitForTimeout(600);
const after=await snap();console.log(JSON.stringify({val,before,after}));
console.log('msg',await pg.locator('[data-for=rjForm]').textContent());
console.log('seimbang',after.bal===before.bal,'stok+1',after.stok-before.stok,'retur+1',after.rj-before.rj,'piutang berubah',after.pi!==before.pi||after.kas>before.kas);
// faktur lunas -> dana dikembalikan lewat kas
const v2=await pg.evaluate(()=>{const D=window.__T.S.data;const open=new Set(D.piutang.map(p=>p.faktur));const o=Array.from(document.querySelectorAll('#rjItem option')).find(o=>!open.has(o.value.split('|')[0]));return o?o.value:null});
if(v2){const b2=await snap();await pg.selectOption('#rjItem',v2);await pg.fill('#rjQty','1');await pg.fill('#rjKet','Rusak saat diterima');await pg.selectOption('#rjKond','Rusak');await pg.click('#rjForm button[type=submit]');await pg.waitForTimeout(600);const a2=await snap();
 console.log('refund: kas+',a2.kas-b2.kas,'stok sama',a2.stok===b2.stok,'seimbang',a2.bal===b2.bal);
 await pg.fill('#rjQty','99999');await pg.fill('#rjKet','x');await pg.selectOption('#rjItem',(await pg.evaluate(()=>document.querySelector('#rjItem option').value)));await pg.click('#rjForm button[type=submit]');await pg.waitForTimeout(300);
 console.log('over:',await pg.locator('[data-for=rjForm]').textContent())}
console.log('pdf ok',await pg.locator('[data-act=nj-pdf]').count());
console.log('ERR',errs.join('|')||'none');await b.close()})();
