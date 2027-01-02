const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
const r=await pg.evaluate(()=>{const T=window.__T;
 const hd=['No','ID','Penerima','AWB','Expedisi','Type','COD','Biaya COD','Status','Tgl. Dibuat','Tgl. Dikirim','Tgl. Diterima/Selesai','Pencairan COD'];
 const rows=[hd,[1,'OID-A1','Uji Satu','AW1','JNE','COD','Y',0,'Selesai','14 December 2026 10:43:38','14 December 2026 19:56:00','26 December 2026 19:38:00','Y'],
  [2,'OID-A2','Uji Dua','AW2','JNE','COD','Y',0,'Pending','14 December 2026 10:43:38','-','-','N'],
  [3,'OID-A3','Uji Tiga','AW3','JNE','COD','Y',0,'Pending','rusak','-','-','N'],
  ['1.994 Paket','','','','','','','','','','','',''],
  ['Summary','51 Paket',0,'','','','','','','','','','']];
 const P=T.parsePengirimanE(rows);const up=T.pgUpsert(P.objs.slice(0,1),P.objs);
 return{n:P.objs.length,sk:P.skipped,skips:P.skips,same:up.sameList.length}});
console.log(JSON.stringify(r));
chk('footer total diabaikan, baris rusak dilaporkan',r.n===2&&r.sk===1&&r.skips[0].baris===4&&/Tgl/.test(r.skips[0].alasan));
chk('daftar sudah ada berisi alasan',r.same===1);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();
S.imp={items:[{name:'uji.xlsx',kind:'Pengiriman',src:'E',total:3,all:[],fresh:[],upd:[],dupe:1,skipped:1,skips:[{baris:4,id:'OID-A3',alasan:'Tanggal rusak',isi:'x'}],sameList:[{id:'OID-A1',alasan:'Sudah tersimpan',isi:'Uji'}]}]};location.hash='#pkimpor';T.renderView()});
await pg.waitForTimeout(600);
const tx=await pg.evaluate(()=>document.getElementById('view').innerText);
chk('kartu rincian tampil',/Baris tidak terbaca \(1\)/.test(tx)&&/Tidak diperbarui \(1\)/.test(tx)&&/Tanggal rusak/.test(tx));
console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
