const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='bulan';T.afterAccess()});
await pg.evaluate(()=>{location.hash='#fpcetak'});await pg.waitForTimeout(500);
await pg.evaluate(()=>{const S=window.__T.S;const k=S.data.stok[0].kode;const t=new Date();t.setHours(0,0,0,0);S.data.pesanan.push({no:'ORD-9001',tgl:t,tglKirim:t,status:'Dikirim',resi:'JNE0001234',pelanggan:'Budi',hp:'0812',alamat:'Jl Mawar 1',kota:'Bandung',prov:'Jabar',metode:'cod',ekspedisi:'JNE',item:k+'*2*10000',ongkir:0,diskon:0,ppn:'Tidak'},{no:'ORD-9002',tgl:t,tglKirim:t,status:'Dikirim',resi:'JNT0009',pelanggan:'Sari',hp:'0813',alamat:'Jl Melati 2',kota:'Jakarta',metode:'transfer',ekspedisi:'J&T',item:k+'*1*5000',ongkir:0,diskon:0,ppn:'Tidak'});window.__T.renderAll()});
const info=await pg.evaluate(()=>{const S=window.__T.S;const ps=S.data.pesanan.filter(p=>p.status==='Dikirim'||p.resi);return ps.slice(0,3).map(p=>[p.no,p.resi,p.status,String(p.tglKirim||p.tgl)])});console.log(JSON.stringify(info));
const d=null;console.log('tglKirim sample',d);
if(d){await pg.fill('#mfTgl',d);await pg.dispatchEvent('#mfTgl','change');await pg.waitForTimeout(400);}
console.log('sum',await pg.locator('.sumline').first().textContent());
await pg.evaluate(()=>{const o=HTMLIFrameElement;});
for(const k of ['mf-label','mf-sj']){
 if(await pg.locator('[data-act='+k+']:not([disabled])').count()){await pg.click('[data-act='+k+']');await pg.waitForTimeout(700);
 console.log(k,'iframe html len',await pg.evaluate(()=>{const f=document.getElementById('prFrame');return f?f.contentDocument.body.innerHTML.length+' / '+f.contentDocument.body.textContent.slice(0,140):'none'}))}
 else console.log(k,'disabled')}
console.log('ERR',errs.join('|')||'none');await b.close()})();
