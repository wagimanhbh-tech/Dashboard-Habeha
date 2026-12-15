const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
async function open(peran,hash){
  const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
  await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
  await pg.evaluate(([p,h])=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();
    S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'},{nama:'Rina Auditor',userId:'rina',peran:'Auditor Internal',akses:'',mode:'Lihat',aktif:'Ya',sandi:'demo'},{nama:'Tono',userId:'tono',peran:'Manager Operasional',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'},{nama:'Sari',userId:'sari',peran:'Staf Finance',akses:'finance,umum',mode:'Edit',aktif:'Ya',sandi:'demo'}];
    const d=new Date();S.data.audit=[{no:'AUD-0001',tgl:d,area:'Persediaan',risiko:'Tinggi',temuan:'Stok negatif pada gudang utama',rekom:'Koreksi penerimaan',pic:'Budi',tenggat:new Date(d.getTime()-5*864e5),status:'Terbuka',tl:'',tglSelesai:null,dibuat:'rina'},{no:'AUD-0002',tgl:d,area:'Penjualan',risiko:'Sedang',temuan:'Diskon besar',rekom:'',pic:'Sari',tenggat:new Date(d.getTime()+9*864e5),status:'Selesai',tl:'ok',tglSelesai:d,dibuat:'rina'}];
    S.data.auditprogram=[];S.data.log=[{waktu:'10 Des 2026 22:15:01',user:'sari',nama:'Sari',peran:'Staf Finance',aksi:'Hapus Kas',rinci:'x'},{waktu:'10 Des 2026 09:00:00',user:'tono',nama:'Tono',peran:'Manager Operasional',aksi:'Login',rinci:''}];
    S.who={u:p};try{localStorage.setItem('dasbor.tour.'+p,'1')}catch(e){}T.afterAccess();location.hash=h},[peran,hash]);
  await pg.waitForTimeout(700);return pg}
let pg=await open('admin','#audprogram');
console.log('menu audit:',await pg.evaluate(()=>[].map.call(document.querySelectorAll('#tabs a,#tabs button,.tabs a'),a=>a.textContent.trim()).filter(t=>/Program Audit|Pengujian|Review Akses|Laporan Audit/.test(t)).join(', ')));
await pg.fill('#apJudul','Audit persediaan');await pg.click('#apForm2 button[type=submit],#apForm2 .btn.primary');await pg.waitForTimeout(600);
console.log('program dibuat',await pg.evaluate(()=>window.__T.S.data.auditprogram.map(p=>p.no+':'+p.status).join(',')));
await pg.selectOption('#apNo','PA-0001');await pg.selectOption('#apSt','Selesai');await pg.click('#apUpd button[type=submit],#apUpd .btn.primary');await pg.waitForTimeout(500);
console.log('selesai tanpa kesimpulan ditolak',await pg.evaluate(()=>window.__T.S.data.auditprogram[0].status));
await pg.fill('#apKes','Kontrol cukup');await pg.selectOption('#apOp','Memadai dengan Catatan');await pg.click('#apUpd button[type=submit],#apUpd .btn.primary');await pg.waitForTimeout(500);
console.log('program selesai',await pg.evaluate(()=>{const p=window.__T.S.data.auditprogram[0];return p.status+'|'+p.opini}));
for(const h of ['#audsampel','#audakses','#audlaporan']){await pg.evaluate(x=>location.hash=x,h);await pg.waitForTimeout(500);console.log(h,'teks',await pg.evaluate(()=>document.getElementById('view').innerText.length>200))}
await pg.evaluate(()=>location.hash='#audsampel');await pg.waitForTimeout(400);
const smp=async()=>pg.evaluate(()=>[].map.call(document.querySelectorAll('#view table tbody tr'),r=>r.cells[2]&&r.cells[2].textContent).join(','));
await pg.fill('#audSmpN','5');await pg.click('#audSmpForm button[type=submit],#audSmpForm .btn.primary');await pg.waitForTimeout(400);const s1=await smp();
await pg.fill('#audSmpN','5');await pg.click('#audSmpForm button[type=submit],#audSmpForm .btn.primary');await pg.waitForTimeout(400);console.log('sampel sama dengan benih sama',s1===await smp(),s1.split(',').length);
await pg.evaluate(()=>location.hash='#audlaporan');await pg.waitForTimeout(500);
for(const k of ['audlap','audprog','audkontrol','audtemuanrpt','audtl','audrisiko','audakses','audjejak','audsampel']){
  const r=await pg.evaluate(k=>{const T=window.__T;const rep=T.buildReport(k,T.S.data,T.repOpts(k));return rep.sections.length+'|'+T.reportToCsv(rep).length},k);console.log('laporan',k,r)}
console.log('opini AUD',await pg.evaluate(()=>{const T=window.__T;return T.reportToCsv(T.buildReport('audlap',T.S.data,T.repOpts('audlap'))).split('\n').filter(l=>/Tingkat pengendalian|Skor kontrol/.test(l)).join(' / ')}));
console.log('akses konflik',await pg.evaluate(()=>{const T=window.__T;return T.reportToCsv(T.buildReport('audakses',T.S.data,T.repOpts('audakses'))).split('\n').filter(l=>/Tono|Sari|Rina/.test(l)).join(' // ')}));
await pg.click('[data-act=aud-rpt][data-k=audtl]');await pg.waitForTimeout(300);console.log('auditor bebas konflik',await pg.evaluate(()=>{const T=window.__T;return!/Rina Auditor;[^\n]*Mencatat/.test(T.reportToCsv(T.buildReport('audakses',T.S.data,T.repOpts('audakses'))))}));
console.log('ganti laporan',await pg.evaluate(()=>document.querySelector('.paper').innerText.includes('Umur keterlambatan')));
await pg.close();
// auditor: baca saja, kecuali audit
pg=await open('rina','#audtemuan');
console.log('auditor form temuan ada',await pg.locator('#audForm').count());
console.log('auditor grup',await pg.evaluate(()=>window.__T.S.who&&document.querySelectorAll('.side a,.side button').length>5));
await pg.evaluate(()=>location.hash='#kas');await pg.waitForTimeout(500);console.log('auditor form kas dihapus (baca saja)',await pg.locator('#view form[data-form]').count()===0);
await pg.evaluate(()=>location.hash='#setkurir');await pg.waitForTimeout(400);console.log('auditor tak punya Pengaturan',await pg.evaluate(()=>!/Daftar kurir/.test(document.getElementById('view').innerText)));
await pg.close();
console.log('ERR',errs.join('|')||'none');await b.close()})();
