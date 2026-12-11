const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();
 S.data.pengguna=[{nama:'Rina',userId:'rina',peran:'Supervisor Sales & Marketing',akses:'finance,umum,executive',mode:'Edit',aktif:'Ya',sandi:'demo'},{nama:'Budi',userId:'budi',peran:'Manager Operasional',akses:'persetujuan,finance,umum',mode:'Edit',aktif:'Ya',sandi:'demo'}];
 S.data.pengaturan.push({kunci:'gate.sens.edit',nilai:'Ya'},{kunci:'gate.sens.hpp',nilai:'Ya'});
 S.who={u:'rina'};S.period='semua';T.afterAccess()});
const ps=()=>pg.evaluate(()=>window.__T.S.data.persetujuan.filter(a=>a.dok==='Ubah Data'||a.dok==='Hapus Data'||a.dok==='Harga di Bawah HPP').map(a=>a.dok+':'+a.status+':'+(a.cat||'')));
const as=(u)=>pg.evaluate(u=>{window.__T.S.who={u};window.__T.afterAccess()},u);
const msg=()=>pg.evaluate(()=>(document.querySelector('[data-for=edForm]')||{}).textContent||'');
// 1. ubah data oleh staf
await pg.evaluate(()=>window.__T.openEditor('Kas',0));await pg.waitForTimeout(300);
const k0=await pg.evaluate(()=>window.__T.S.data.kas[0].ket);
await pg.fill('#ed_ket',k0+' (revisi)');await pg.click('#edForm button[type=submit]');await pg.waitForTimeout(500);
console.log('1 ubah:',(await ps()).join(','),'| ket tetap',await pg.evaluate(()=>window.__T.S.data.kas[0].ket)===k0);
// 2. ulang -> menunggu
await pg.evaluate(()=>window.__T.openEditor('Kas',0));await pg.waitForTimeout(300);await pg.fill('#ed_ket',k0+' (revisi)');await pg.click('#edForm button[type=submit]');await pg.waitForTimeout(400);
console.log('2 pesan:',(await msg()).slice(0,70));
// 3. manager menyetujui
await pg.evaluate(()=>{const e=document.querySelector('.modal-back[data-act=ed-close]');if(e)e.click()});await pg.waitForTimeout(200);
await as('budi');await pg.evaluate(()=>{location.hash='#antrean'});await pg.waitForTimeout(500);
const btn=await pg.locator('[data-ap^="setuju|"]').count();console.log('3 tombol setuju',btn);
const no=await pg.evaluate(()=>window.__T.S.data.persetujuan.filter(a=>a.dok==='Ubah Data')[0].no);
await pg.evaluate(()=>{const e=document.getElementById('apCat');if(e)e.value='ok'});
await pg.click('[data-ap="setuju|'+no+'"]');await pg.waitForTimeout(500);console.log('3b status:',(await ps()).join(','));
// 4. staf simpan lagi -> lolos
await as('rina');await pg.evaluate(()=>window.__T.openEditor('Kas',0));await pg.waitForTimeout(300);await pg.fill('#ed_ket',k0+' (revisi)');await pg.click('#edForm button[type=submit]');await pg.waitForTimeout(500);
console.log('4 terapkan:',await pg.evaluate(()=>window.__T.S.data.kas[0].ket),'|',(await ps()).join(','));
// 5. hapus
await pg.evaluate(()=>window.__T.openEditor('Kas',1));await pg.waitForTimeout(300);
await pg.click('[data-act=ed-del]');await pg.waitForTimeout(200);await pg.click('[data-act=ed-del-yes]');await pg.waitForTimeout(500);
const n0=await pg.evaluate(()=>window.__T.S.data.kas.length);
console.log('5 hapus diminta:',(await ps()).filter(x=>x.startsWith('Hapus')).join(','),'kas tidak berkurang',n0);
// 6. admin tidak kena
await as('budi');
console.log('6 manager exempt: sensExempt via canDelete',await pg.evaluate(()=>window.__T.canDelete()));
// 7. harga di bawah HPP
await as('rina');await pg.evaluate(()=>{location.hash='#penjualan'});await pg.waitForTimeout(600);
const hp=await pg.evaluate(()=>{const p=window.__T.S.data.stok.find(s=>s.hpp>0&&s.stok>5);return p.kode});
await pg.selectOption('#fProd',hp);await pg.fill('#fQty','1');await pg.fill('#fHarga','1');
const pel=await pg.evaluate(()=>window.__T.S.data.penjualan[0].pelanggan);
await pg.fill('#fPel',pel);await pg.fill('#fHp','08123456789');
await pg.evaluate(()=>{const f=document.getElementById('saleForm');if(f&&f.requestSubmit)f.requestSubmit()});await pg.waitForTimeout(600);
console.log('7 hpp:',(await ps()).filter(x=>x.startsWith('Harga')).join(','),'|',(await pg.evaluate(()=>(document.querySelector('[data-for=saleForm]')||{}).textContent||'')).slice(0,90));
console.log('ERR',errs.join('|')||'none');await b.close()})();
