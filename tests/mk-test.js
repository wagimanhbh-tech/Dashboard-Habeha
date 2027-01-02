/* Membuat tests/test.html dari index.html dengan membuka objek window.__T (hanya untuk pengujian). */
const fs = require('fs'), path = require('path');
const s = fs.readFileSync(path.join(__dirname, '..', 'dasbor-lengkap.html'), 'utf8');
const i = s.lastIndexOf('})();');
const inj = "window.__T={REPORTS,GROUPS,integritas,kuPdf,pgPdf,notifList,tgDue,suratGudangPdf,detectKind,impPlan,custUp,custScan,audNoJurnal,tgFixScan,canTab,dtFlex,prText,stokMatch,planPosting,pgUpsert,salesMaster,jualFillPlan,parsePengirimanE,parsePengirimanJ,parsePengirimanG,pdateId,jdate,onCutiBaru,onHrData,onRekBaru,hrDue,hrSisaCuti,onBkMetrik,bkM,bkAll,rModal,onCatatanLap,renderView,clFor,clCan,lkKpis,parsePencairanK,parsePencairan,parseSaldo,readXlsx,access,crDue,stPdf,stSubs,stTree,stMe,stTeamNames,stLeader,kryOf,kolKuitansiPdf,invoicePdf,lkCalc,lkBuild,lkPdf,lkPptx,lkSvg,genData,S,commit,afterAccess,renderAll,defaultAkun,openEditor,renderEditor,onEdSave,canDelete,buildReport,kbCalc,reportToCsv,pdfFromReport,repOpts,paAct:paAct,patCfg:patCfg,patRoute:patRoute,shipSpec:shipSpec,onRekonNon:onRekonNon,buktiBuild,buktiFilter,buktiPagesHtml,buktiCss,parseApps,appsShim,migrasiBtn,isSupabase};";
fs.writeFileSync(path.join(__dirname, 'test.html'), s.slice(0, i) + inj + s.slice(i));
console.log('tests/test.html dibuat');
