const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#exec'});
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
await pg.waitForTimeout(700);
const sb=await pg.evaluate(()=>[...document.querySelectorAll('.sbsec')].map(e=>e.textContent));console.log(sb.join('|'));
chk('sidebar 8 kelompok menurut fungsi',sb.length===8&&sb[0]==='Ringkasan'&&sb.includes('Gudang, Pembelian dan Pengiriman')&&sb.includes('Persetujuan dan Audit'));
const menu=await pg.evaluate(()=>window.__T.GROUPS.reduce((a,g)=>a.concat(g.tabs.map(t=>t[0])),[]));
chk('menu duplikat sudah dilebur (reorder, saldobank, stok, proyeksi)',['reorder','saldobank','stok','proyeksi'].every(t=>!menu.includes(t))&&['rekom','kasbank','stokgudang','kasskenario'].every(t=>menu.includes(t)));
for(const [lama,baru] of [['reorder','rekom'],['saldobank','kasbank'],['stok','stokgudang'],['proyeksi','kasskenario']]){
  await pg.evaluate(h=>{location.hash='#'+h},lama);await pg.waitForTimeout(500);
  const r=await pg.evaluate(()=>({tab:window.__T.S.tab,hash:location.hash,len:document.getElementById('view').innerText.length}));
  chk('tautan lama #'+lama+' membuka '+baru,r.tab===baru&&r.hash==='#'+baru&&r.len>100);
}
chk('lonceng stok minimum tetap menaut ke Stok per Gudang',await pg.evaluate(()=>{const n=window.__T.notifList().find(x=>/stok minimum/.test(x.txt));return !n||['stok','stokgudang'].includes(n.tab)}));
console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
