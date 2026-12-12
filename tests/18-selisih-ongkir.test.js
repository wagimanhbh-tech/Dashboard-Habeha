const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
const info=await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';T.afterAccess();
 const D=S.data,P=D.paket.filter(p=>p.resi).slice(0,5);P[0].tanggung='Pelanggan';P[1].tanggung='Pelanggan';
 D.pesanan=D.pesanan||[];D.pesanan.push({no:'PS-X1',faktur:P[1].faktur,resi:P[1].resi,ongkir:P[1].ongkir});
 location.hash='#pkongkir';return P.map(p=>({r:p.resi,o:p.ongkir,k:p.kurir,d:p.tgl.toISOString().slice(0,10)}))});
await pg.waitForTimeout(500);
const csv=['No Resi;Kurir;Tanggal;Tagihan',
 `${info[0].r};${info[0].k};${info[0].d};${info[0].o}`,          // sesuai tapi pelanggan menanggung, ongkir ditagih 0 -> tidak tertagih
 `${info[1].r};${info[1].k};${info[1].d};${info[1].o}`,          // pelanggan menanggung dan sudah ditagih -> sesuai
 `${info[2].r};${info[2].k};${info[2].d};${info[2].o+7000}`,     // di atas catatan
 `ZZZ999999;JNE;${info[0].d};12000`,                             // tanpa paket
 `${info[2].r};${info[2].k};${info[2].d};1`].join('\n');         // baris ganda
await pg.setInputFiles('#soFile',{name:'tagihan.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});await pg.waitForTimeout(700);
const r=await pg.evaluate(()=>{const o=window.__T.S.nx.so;return document.body.innerText.length>0});
const cnt=async t=>await pg.locator('.chip:has-text("'+t+'")').count();
console.log('di atas',await cnt('Tagihan di atas catatan'),'tidak tertagih',await cnt('Ongkir tidak tertagih penuh'),'tanpa paket',await cnt('Tagihan tanpa paket'),'sesuai',await cnt('Sesuai'));
console.log('ganda',await pg.locator('text=baris ganda diabaikan').count(),'baris tabel',await pg.locator('#soR tbody tr, table tbody tr').count());
await pg.click('[data-act=so-cat][data-m="Sesuai"]');await pg.waitForTimeout(300);
console.log('filter sesuai',await pg.locator('.chip:has-text("Tagihan di atas catatan")').count());
console.log('ERR',errs.join('|')||'none');await b.close()})();
