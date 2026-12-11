const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:1500}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';T.afterAccess()});
await pg.evaluate(()=>{location.hash='#penjualan'});await pg.waitForTimeout(500);
const pn=await pg.evaluate(()=>window.__T.S.data.stok[0].nama);require('fs').writeFileSync(SP+'fixtures/isl_nores2.csv',require('fs').readFileSync(SP+'fixtures/isl_nores.csv','utf8').replace('@@PROD@@',pn));await pg.setInputFiles('#islFile',SP+'fixtures/isl_nores2.csv');await pg.waitForTimeout(1200);
const sel=await pg.$('select[id^=islMap_]');if(sel){await sel.selectOption({index:1});await pg.waitForTimeout(500)}
await pg.screenshot({path:SP+'g_isl.png',fullPage:true});
await pg.click('[data-act=isl-save]');await pg.waitForTimeout(1200);
console.log(await pg.evaluate(()=>{const S=window.__T.S;return JSON.stringify({pes:S.data.pesanan.filter(p=>/Impor/.test(p.cat)).map(p=>[p.no,p.metode,p.status,p.eksp]),pj:S.data.penjualan.slice(-3).map(x=>[x.faktur,x.metode,x.status]),pi:S.data.piutang.slice(-3).map(x=>[x.faktur,x.jumlah,x.dibayar]),msg:(S.msg&&S.msg.islForm)||''})}));
// ship first imported pesanan, then receive
const r=await pg.evaluate(async()=>{const T=window.__T,S=T.S;const p=S.data.pesanan.filter(p=>/Impor/.test(p.cat)&&p.status==='Perlu Dikemas')[0];if(!p)return'nopes';const sp=T.shipSpec(p,'JN'+Date.now().toString().slice(-8));if(sp.err)return sp.err;await T.commit('x',{appends:sp.apps,updates:sp.ups,ok:'ok'});const pk=S.data.paket.find(x=>x.faktur===sp.faktur);if(pk){pk.status='Diterima';pk.tglTerima=new Date()}return sp.faktur+' '+!!pk});
console.log('ship',r);
await pg.evaluate(()=>{location.hash='#rekonnon'});await pg.waitForTimeout(600);
await pg.screenshot({path:SP+'g_nn.png',fullPage:true});
const n=await pg.$$('[data-act=nn-ck]');console.log('rows',n.length);
await pg.click('[data-act=nn-all]');await pg.waitForTimeout(300);
await pg.click('#nnForm button[type=submit], form[data-form=nnForm] button, #nnForm .btn.primary').catch(e=>console.log('clickfail'));await pg.waitForTimeout(1000);
console.log(await pg.evaluate(()=>{const S=window.__T.S;return JSON.stringify({open:S.data.piutang.filter(p=>p.jumlah-p.dibayar>0.5).length,kas:S.data.kas.slice(-2).map(k=>k.ket)})}));
await pg.evaluate(()=>{location.hash='#penjualan'});await pg.waitForTimeout(500);await pg.screenshot({path:SP+'g_pj.png'});
console.log('ERR',errs.join('|')||'none');await b.close()})();
