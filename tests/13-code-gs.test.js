const vm=require('vm'),fs=require('fs'),crypto=require('crypto');
const src=fs.readFileSync(require('path').join(__dirname,'..','Code.gs'),'utf8');
const store={},cache={};let props={};
const sandbox={console,Date,JSON,Math,String,Object,Array,
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperty:(k,v)=>{props[k]=v},setProperties:o=>Object.assign(props,o),deleteProperty:k=>{delete props[k]}})},
 CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,put:(k,v)=>{cache[k]=v},remove:k=>{delete cache[k]}})},
 Utilities:{getUuid:()=>crypto.randomUUID(),computeHmacSha256Signature:(m,k)=>Array.from(crypto.createHmac('sha256',k).update(m).digest()).map(x=>x>127?x-256:x),base64Encode:a=>Buffer.from(a.map(x=>x&255)).toString('base64'),formatDate:()=>'x'},
 SpreadsheetApp:{},ContentService:{createTextOutput:s=>({s,setMimeType(){return this}}),MimeType:{JSON:1}},LockService:{getScriptLock:()=>({tryLock:()=>true,waitLock(){},releaseLock(){}})}};
vm.createContext(sandbox);vm.runInContext(src,sandbox);
const salt=crypto.randomBytes(16),hash=crypto.pbkdf2Sync('rahasia1',salt,100000,32,'sha256').toString('base64');
const rec='pbkdf2$100000$'+salt.toString('base64')+'$'+hash;
const sheetRows=[['Nama','Email','ID Claude','Peran','Akses','Mode','Aktif','User ID','Sandi'],['Adi','','','Admin','','Edit','Ya','adi',rec],['Sari','','','Staf','','Edit','Ya','sari',rec]];
vm.runInContext('tabel_=function(ss,n){var v=this.__rows,h=v[0];return v.slice(1).map(function(r){var o={};h.forEach(function(k,i){o[k]=r[i]});return o})}',sandbox);
sandbox.__rows=sheetRows;
let r=sandbox.authSalt_({},{userId:'adi'});console.log('salt ok',r.payload.iter===100000&&r.payload.salt===salt.toString('base64'));
let f=sandbox.authSalt_({},{userId:'hantu'});let f2=sandbox.authSalt_({},{userId:'hantu'});console.log('fake stable',f.payload.salt===f2.payload.salt&&f.payload.salt!==r.payload.salt);
let l=sandbox.authLogin_({},{userId:'adi',hash});console.log('login ok',l.ok,!!l.payload.token,l.payload.peran);
const ses=sandbox.sesi_(l.payload.token);console.log('sesi',ses&&ses.u);
let bad=null;for(let i=0;i<6;i++)bad=sandbox.authLogin_({},{userId:'sari',hash:'salah'});console.log('lock after 5:',bad.message);
let again=sandbox.authLogin_({},{userId:'sari',hash});console.log('still locked:',!again.ok);
sandbox.SECURE_=true;console.log('mask',JSON.stringify(sandbox.maskSandi_(sheetRows)[1].slice(7)));
console.log('sesi invalid',sandbox.sesi_('x'));
console.log('ERR none');
