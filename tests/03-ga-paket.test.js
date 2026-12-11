const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:1300}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';T.afterAccess()});
for(const h of ['gastok','gamasuk','gakeluar','gariwayat']){await pg.evaluate(h=>{location.hash='#'+h},h);await pg.waitForTimeout(500);await pg.screenshot({path:SP+'ga_'+h+'.png'})}
// GA flows
await pg.evaluate(()=>{location.hash='#gakeluar'});await pg.waitForTimeout(400);
await pg.selectOption('#gkBrg',{index:0});await pg.fill('#gkQty','2');await pg.fill('#gkPen','Tes Staf');await pg.fill('#gkDiv','Finance');
await pg.click('#gkForm button[type=submit], #gkForm .btn.primary');await pg.waitForTimeout(500);
await pg.evaluate(()=>{location.hash='#gastok'});await pg.waitForTimeout(400);
await pg.fill('#gsNama','Stabilo');await pg.fill('#gsStok','10');await pg.click('#gsForm button[type=submit], #gsForm .btn.primary');await pg.waitForTimeout(500);
console.log(await pg.evaluate(()=>{const S=window.__T.S;return JSON.stringify({n:S.data.gastok.length,last:S.data.gastok.slice(-1),mut:S.data.gamutasi.slice(-2),first:S.data.gastok[0]})}));
// Paket flow
const r=await pg.evaluate(async()=>{const S=window.__T.S;const b=S.data.paket.find(p=>p.status==='Bermasalah');return b?b.resi:'none'});console.log('bad',r);
await pg.evaluate(()=>{location.hash='#pklacak'});await pg.waitForTimeout(500);
await pg.click('[data-act=pk-pick]');await pg.waitForTimeout(400);
await pg.selectOption('#tSt','Diterima');await pg.fill('#tPen','Budi');await pg.click('#pkTrackForm button[type=submit], #pkTrackForm .btn.primary');await pg.waitForTimeout(600);
await pg.screenshot({path:SP+'pk_lock.png',fullPage:true});
console.log(await pg.evaluate(()=>{const S=window.__T.S;const p=S.data.paket.find(x=>x.resi===S.pkResi);return JSON.stringify({st:p.status,log:S.data.lacak.filter(l=>l.resi===p.resi).slice(-1)})}));
console.log('locked form present:',await pg.$('#pkTrackForm')?'yes(bad)':'no(ok)');
console.log('ERR',errs.join('|')||'none');await b.close()})();
