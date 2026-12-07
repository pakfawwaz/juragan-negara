'use strict';
/* ============================================================
   THE STATE AS OWNER · seized Dutch firms, outside partners,
   PMN (state capital) through the minister of finance and the DPR,
   and the historical hand-overs of state enterprises
   ============================================================ */

/* ---------- Who you are */
function myTitle(h){ const k=keyH(h??S.h);
  return k<19600101?'Ketua BANAS (Badan Nasionalisasi Perusahaan Belanda)':k<19660311?'Menteri Koordinator, pembina perusahaan negara':k<19730401?'Pembina BUMN, Departemen Keuangan':k<H_MBUMN_K?'Dirjen Pembinaan BUMN, Departemen Keuangan':'Menteri Negara BUMN'; }
const H_MBUMN_K=19980316;

/* ---------- Second founders and outside shareholders */
// F = a private Indonesian partner; X: = a foreign state; D: = a regional government.
const NATIONS={
  'X:JP':{n:'Pemerintah Jepang (reparations, later OECF/JBIC)',from:19580120},
  'X:SU':{n:'Uni Soviet',from:19560101,to:19651001},
  'X:CN':{n:'Republik Rakyat Tiongkok',from:19580101,to:19671030,from2:19900808},
  'X:DE':{n:'Jerman Barat (KfW)',from:19580101},
  'X:FR':{n:'Prancis',from:19580101},
  'X:US':{n:'Amerika Serikat (USAID)',from:19660801},
  'X:NL':{n:'Kerajaan Belanda',from:19680101},
  'X:KR':{n:'Korea Selatan (POSCO, KEPCO)',from:19730918},
  'X:SA':{n:'Arab Saudi',from:19750101},
  'X:SG':{n:'Singapura (Temasek)',from:19740101},
  'X:MY':{n:'Malaysia (Khazanah)',from:19670101},
  'X:AE':{n:'Uni Emirat Arab (Mubadala)',from:19760101},
};
const isExt=k=>k==='F'||(typeof k==='string'&&(k.startsWith('X:')||k.startsWith('D:')));
function extName(k){
  if(k==='F') return 'Swasta nasional';
  if(k.startsWith('X:')) return (NATIONS[k]||{n:k.slice(2)}).n;
  if(k.startsWith('D:P:')) return 'Pemprov '+k.slice(4);
  if(k.startsWith('D:K:')){ const r=REG[k.slice(4)]; return r?'Pemda '+r.n:'Pemerintah daerah'; }
  return k;
}
function nationOpen(k,h){ const N=NATIONS[k], d=keyH(h??S.h); if(!N) return false; if(d<N.from) return false; if(N.to&&d>=N.to) return !!(N.from2&&d>=N.from2); return true; }
// The outside founders on offer for a company registered in this regency.
function extPartners(reg){
  const out=['F'], prov=provOf(reg);
  out.push('D:P:'+prov); if(REG[reg].type!=='M') out.push('D:K:'+reg);
  if(prov!=='DKI Jakarta') out.push('D:P:DKI Jakarta');
  for(const k in NATIONS) if(nationOpen(k)) out.push(k);
  return out;
}

/* ---------- Building companies by decree */
function apptName(i){ const N=eraNames(), f=N.first[(i*7+3)%N.first.length], l=N.last[(i*5+1)%N.last.length]; return f+' '+l; }
function appointee(role,skill){ const i=S.nid; const pay=role==='dir'?umr('3171',S.h)*12:umr('3171',S.h)*4;
  return {id:nid('B'),who:'X',role,src:'pro',name:(role==='kom'?'Mr. ':'Ir. ')+apptName(i),bg:role==='dir'?'Appointed by the government on nationalisation':'A senior official sitting ex officio',skill:skill||Math.round(52+rnd()*16),integ:Math.round(55+rnd()*35),sal:rmoney(pay,1000),mkt:rmoney(pay,1000),since:S.h}; }
function mkUnit(c,t,reg,lv,bookF){
  const b=BIZ[t], L=b.lv[lv], cost=L.setup*cpi(S.h)*landAdj(reg), bk=cost*(bookF??0.6);
  const u={id:nid('U'),t,reg,lv,w:L.staff,sal:rmoney(umr(reg,S.h)*(b.wage||1),1000),book:bk,cap:bk,auto:true,ph:'idle',d:0,df:1};
  c.units.push(u); return u;
}
// spec: {hid,name,form,reg,units:[[t,reg,lv],...],cash (months of running costs),own}
function mkCo(o){
  const c=Object.assign(newAcct(),{id:nid('C'),hid:o.hid,name:o.name,form:o.form,reg:o.reg,parent:o.parent||'P',own:{},shares:1,paidIn:0,retained:0,dir:0,autoUMR:true,units:[],mon:blankPL(),ytd:blankPL(),hist:[],taxDue:0,prevTurnover:null,founded:S.h});
  for(const [t,reg,lv] of o.units||[]) mkUnit(c,t,reg,lv,o.bookF);
  const run=c.units.reduce((s,u)=>{ const L=BIZ[u.t].lv[u.lv]; return s+(L.opex+(L.input||0)+L.staff*umr(u.reg,S.h)/cpi(S.h)*(BIZ[u.t].wage||1))*cpi(S.h); },0);
  const inp=c.units.reduce((s,u)=>{ const B=BIZ[u.t]; return s+(B.kind==='cycle'?(B.lv[u.lv].input||0)*cpi(S.h)*(B.land?landAdj(u.reg):1)*1.5:0); },0);
  c.cash=run*(o.cash??4)+inp+(o.extra||0);
  const total=c.cash+unitBook(c); c.paidIn=total; c.shares=Math.max(1,Math.round(total/parVal()));
  const own=o.own||{P:1}; let left=c.shares; const ks=Object.keys(own);
  ks.forEach((k,i)=>{ const n=i===ks.length-1?left:Math.round(c.shares*own[k]); c.own[k]=n; left-=n; });
  c.board=[{...appointee('dir',o.skill),fn:'ceo'}]; if(o.form!=='UD') c.board.push(appointee('kom'));
  c.hired=[]; c.rups=RUPS_DEF(); c.depts=[]; c.divs=[]; c.pay=PAY_DEF(); c.mfees={};
  S.C.push(c); updateLevel(c,true);
  for(const u of c.units) if(BIZ[u.t].kind==='cycle') tryStart(c,u,true);
  return c;
}
// While a history event runs, a company whose legal form you changed yourself is left out: history no longer applies to it.
let inHist=false; const histSkip=new Set();
const byHid=h=>{ const c=S.C.find(c=>c.hid===h); if(!c||!inHist||!c.selfForm) return c;
  if(!histSkip.has(c.id)){ histSkip.add(c.id); logm(`History moves on without ${coName(c)}: you already changed its legal form yourself, so the government's later plans for it do not apply.`,'news'); }
  return undefined; };
function runHist(e){ inHist=true; histSkip.clear(); try{ e[1](); }catch(x){ console.error(x); } finally{ inHist=false; } }

/* ---------- January 1959: what the state holds after UU 86/1958 */
const SEED=[
  {hid:'ppn',name:'Pusat Perkebunan Negara Baru',form:'CV',reg:'1271',units:[['sawit','1207',1],['karet','1208',1],['tembakau','1207',1],['sawit','1209',0]]},
  {hid:'ppnj',name:'Perkebunan Negara Djawa',form:'CV',reg:'3578',units:[['tebu','3515',0],['tebu','3506',0],['kopi','3509',0],['teh','3204',1]]},
  {hid:'dharma',name:'Dharma Niaga',form:'CV',reg:'3171',units:[['dagang','3171',1],['dagang','3578',0],['dagang','1271',0]]},
  {hid:'bank',name:'Bank Umum Negara',form:'CV',reg:'3171',units:[['bank','3171',1],['bank','3578',0]],cash:12},
  {hid:'pln',name:'Listrik dan Gas',form:'UD',reg:'3171',units:[['listrik','3171',1],['listrik','3578',0],['gaskota','3171',0]]},
  {hid:'ka',name:'Kereta Api',form:'UD',reg:'3273',units:[['kereta','3273',1],['kereta','3578',0],['kereta','1271',0]]},
  {hid:'ptt',name:'Pos, Telegrap dan Telepon',form:'UD',reg:'3273',units:[['pos','3273',1],['pos','3578',0],['telekom','3171',0]]},
  {hid:'bni',name:'Bank Negara Indonesia',form:'CV',reg:'3171',units:[['bank','3171',1],['bank','3578',0],['bank','1271',0],['bank','7371',0]],cash:10},
  {hid:'bri',name:'Bank Rakyat Indonesia',form:'CV',reg:'3171',units:[['bank','3171',0],['bank','3374',0],['bank','3578',0],['bank','3273',0]],cash:10},
  {hid:'btn',name:'Bank Tabungan Pos',form:'UD',reg:'3171',units:[['bank','3171',0]],cash:8},
  {hid:'bin',name:'Bank Industri Negara',form:'CV',reg:'3171',units:[['bank','3171',0]],cash:6},
  {hid:'ppd',name:'Pengangkutan Djakarta',form:'CV',reg:'3171',units:[['bis','3171',1]]},
  {hid:'damri',name:'DAMRI',form:'UD',reg:'3171',units:[['bis','3273',0],['bis','3578',0],['bis','1271',0]]},
  {hid:'pegadaian',name:'Pegadaian',form:'UD',reg:'3171',units:[['pegadaian','3171',1],['pegadaian','3578',0]]},
  {hid:'timah',name:'Tambang Timah Bangka',form:'UD',reg:'1901',units:[['timah','1901',0],['timah','1902',0]]},
  {hid:'hutan',name:'Kehutanan',form:'UD',reg:'3374',units:[['hutan','3316',0],['hutan','3522',0]]},
  {hid:'garam',name:'Regie Garam',form:'UD',reg:'3529',units:[['garam','3529',1],['garam','3527',0]]},
  {hid:'permina',name:'Permina',form:'PT',reg:'1271',units:[['minyak','1205',0]]},
  {hid:'pelni',name:'Pelni',form:'PT',reg:'3171',units:[['pelayaran','3171',0],['pelayaran','7371',0]]},
  {hid:'garuda',name:'Garuda Indonesian Airways',form:'PT',reg:'3171',units:[['penerbangan','3171',0]]},
  {hid:'semen',name:'Semen Padang',form:'CV',reg:'1371',units:[['semen','1371',0]]},
  {hid:'kf',name:'Farmasi Bhinneka Kina',form:'CV',reg:'3273',units:[['farmasi','3273',1],['farmasi','3171',0]]},
  {hid:'hk',name:'Hutama Karya',form:'CV',reg:'3171',units:[['konstruksi','3171',1]]},
  {hid:'honet',name:'Hotel dan Tourisme',form:'CV',reg:'3171',units:[['hotel','3171',0],['hotel','3273',0],['hotel','3578',0]]},
];
function seedPortfolio(){ for(const o of SEED) mkCo(o); S.sel.co=S.C[0]?.id||null; }
// Saves from early 1959 made before a company joined the starting list get it too.
function seedMissing(){ if(keyH(S.h)>=19590301) return; let n=0; for(const o of SEED) if(!byHid(o.hid)){ const c=mkCo(o); n++; logm(`${coName(c)} is added to the starting portfolio.`,'news'); }
  // Companies added after a save was made were missing from its yardstick; rebase it while the game is still at its start.
  if(S.bench&&(n||!S.benchV)) S.bench=newBench(Math.max(1,nwP()+upliftP())); S.benchV=1; }

/* ---------- Historical changes to the portfolio */
function hlog(msg){ logm(msg,'news'); toast('Sejarah BUMN',msg.length>140?msg.slice(0,137)+'…':msg); }
function rename(hid,name,form,msg){ const c=byHid(hid); if(!c) return null; const old=coName(c); c.name=name; if(form&&form!==c.form) reform(c,form); const now=coName(c); hlog(now===old?(msg||now):`${old} becomes ${now}. ${msg||''}`); return c; }
function reform(c,form){
  c.form=form;
  if(form==='PT'&&!c.board.some(b=>b.role==='kom')) c.board.push(appointee('kom'));
  if(form==='UD'&&!perjanDireksi(c)) c.board=c.board.filter(b=>b.role!=='kom');
  if(form!=='PT'){ for(const k of Object.keys(c.own)) if(k!=='P'){ c.own.P=(c.own.P||0)+c.own[k]; delete c.own[k]; } }
}
// Move the units of some types out into a new state company.
function splitOff(hid,types,o){
  const c=byHid(hid); if(!c) return null; const us=c.units.filter(u=>typeof types==='function'?types(u):types.includes(u.t)); if(!us.length) return null;
  const share=us.reduce((s,u)=>s+u.book,0)/Math.max(1,unitBook(c)), cash=Math.max(0,c.cash*share);
  c.units=c.units.filter(u=>!us.includes(u)); c.cash-=cash; c.paidIn=Math.max(0,c.paidIn*(1-share));
  const n=mkCo({hid:o.hid,name:o.name,form:o.form,reg:o.reg||c.reg,units:[],cash:0});
  n.units=us; n.cash=cash; n.paidIn=cash+unitBook(n); n.shares=Math.max(1,Math.round(n.paidIn/parVal())); n.own={P:n.shares}; updateLevel(n,true);
  hlog(`${o.msg} ${coName(n)} takes over ${us.length} unit${us.length>1?'s':''} from ${coName(c)}.`); return n;
}
// The state hands a company to another institution: it leaves the portfolio, its value is credited as a transfer.
function handOver(hid,msg){
  const c=byHid(hid); if(!c) return;
  if(S.C.some(s=>s.own[c.id]>0)) for(const s of S.C) if(s.own[c.id]>0){ s.own.P=(s.own.P||0)+s.own[c.id]; delete s.own[c.id]; s.parent='P'; }
  const v=ownPct(c,'P')*(c.tbk?mcap(c):equity(c)); S.stat.out+=Math.max(0,v);
  S.C.splice(S.C.indexOf(c),1); if(S.sel.co===c.id) S.sel.co=S.C[0]?.id||null;
  hlog(`${msg} ${coName(c)} leaves the state-enterprise portfolio; its ${rp(Math.max(0,v))} of state equity is transferred, not lost.`);
}
// The state sells its stake to an outside buyer.
function sellOff(hid,buyer,price,msg){
  const c=byHid(hid); if(!c) return; const v=price(c); S.P.cash+=v; S.stat.div+=v;
  S.C.splice(S.C.indexOf(c),1); if(S.sel.co===c.id) S.sel.co=S.C[0]?.id||null;
  hlog(`${msg} The treasury receives ${rp(v)} for ${coName(c)} from ${buyer}.`);
}
// The state brings a company into the portfolio (bought or created by the government, not from your budget).
function bringIn(o,msg){ const c=mkCo(o); S.stat.pmn+=c.paidIn; hlog(`${msg} ${coName(c)} joins the portfolio with ${rp(c.paidIn)} of state capital.`); return c; }
// Losses are sized to the company in the game (frac of its assets), not to the historical dollar figure.
const assetsOf=c=>Math.max(0,c.cash)+depSum(c)+unitBook(c);
function hitLoss(hid,frac,msg){ const c=byHid(hid); if(!c) return; const amt=rmoney(frac*Math.max(assetsOf(c),1),1e3); c.cash-=amt; book(c,'loss',amt); hlog(`${msg} ${coName(c)} books a loss of ${rp(amt)}.`); }
// One state company swallows another (by its history id).
function absorb(intoHid,fromHid){ const A=byHid(intoHid), B=byHid(fromHid); if(!A||!B) return false; const r=mergeCos(A,B,{fee:0,label:'merger'}); if(r){ A.cash+=B.cash; B.cash=0; A.units.push(...B.units); B.units=[]; S.C.splice(S.C.indexOf(B),1); } remapBank(B.id,A.id); if(S.sel.co===B.id) S.sel.co=A.id; return true; }
const usdAmt=m=>m*1e6*usd(S.h);

const HIST=[
  [19600430,()=>{ for(const c of S.C) if(c.form==='CV') logm(`${coName(c)} is now a Perusahaan Negara under Perpu 19/1960.`,'news'); }],
  [19610101,()=>{ rename('hutan','Perhutani','CV','PP 17–30/1961 turns the forestry service into PN Perhutani.'); rename('garam','Garam','CV','PN Garam takes over the old salt monopoly.'); rename('timah','Tambang Timah','CV','PN Tambang Timah unites the Bangka, Belitung and Singkep mines (PP 87/1961).'); rename('ptt','Postel','CV','PN Pos dan Telekomunikasi replaces the PTT service.'); }],
  [19610501,()=>{ rename('pln','Perusahaan Listrik Negara','CV','The BPU-PLN board takes over electricity and gas from the Djawatan.'); }],
  [19630525,()=>{ rename('ka','Kereta Api','CV','PP 22/1963 turns the railway service into PN Kereta Api (PNKA).'); }],
  [19640101,()=>{ const c=byHid('ppn'); if(!c) return; for(const [t,r] of [['karet','1209'],['sawit','1218']]) mkUnit(c,t,r,0,0.5); S.dirty=true; hlog(`Konfrontasi: British estates in North Sumatra are put under state supervision and handed to ${coName(c)}.`); }],
  [19650101,()=>{ splitOff('pln',['gaskota'],{hid:'pgn',name:'Perusahaan Gas Negara',form:'CV',msg:'PP 19/1965 splits the gas business from PLN.'}); }],
  [19651001,()=>{ splitOff('ptt',['telekom'],{hid:'telkom',name:'Telekomunikasi',form:'CV',msg:'PP 30/1965 splits telecommunications from the post.'}); }],
  [19651230,()=>{ const c=byHid('permina'); if(!c) return; mkUnit(c,'minyak','1606',1,0.5); mkUnit(c,'bbm','1671',0,0.5); hlog(`Permina buys Shell's Indonesian business (the Plaju refinery and its fields) for US$ 110 million. The purchase is paid over years; ${coName(c)} gains a field and a depot.`); }],
  [19670315,()=>{ const c=byHid('ppn'); if(!c) return; const us=c.units.filter(u=>u.cap<u.book+1&&u.book<=c.units[0].book*0.6).slice(-2); if(us.length>=2){ c.units=c.units.filter(u=>!us.includes(u)); hlog(`The British estates taken during Konfrontasi go back to their owners under the New Order's foreign-investment opening.`); } }],
  [19680101,()=>{ rename('bank','Bumi Daya',null,'UU 17/1968: Bank Negara Indonesia unit IV becomes Bank Bumi Daya.'); }],
  [19680715,()=>{ bringIn({hid:'askes',name:'Askes',form:'CV',reg:'3171',units:[['asuransi','3171',0]],cash:4},'PP 22/1968: the civil-servant health fund BPDPK is founded (later Perum Husada Bhakti and PT Askes).'); }],
  [19680820,()=>{ rename('permina','Pertamina','CV','PP 27/1968 merges Permina and Pertamin into PN Pertamina.'); }],
  [19690801,()=>{ hlog('UU 9/1969: every state enterprise must become a Perjan, a Perum or a Persero. The PNs now carry the Perum name.'); }],
  [19710915,()=>{ rename('ka','Kereta Api','UD','PP 61/1971: PNKA becomes the department enterprise PJKA (Perjan).'); rename('semen','Semen Padang','PT','Semen Padang becomes a Persero.'); rename('dharma','Dharma Niaga','PT','Dharma Niaga becomes a Persero.'); rename('kf','Kimia Farma','PT','PN Farmasi Kimia Farma becomes a Persero.'); }],
  [19711215,()=>{ rename('permina','Pertamina','CV','UU 8/1971 makes Pertamina the sole state oil and gas enterprise, answering to the president.'); }],
  [19720101,()=>{ rename('hutan','Perhutani','CV','PP 15/1972: Perum Perhutani.'); }],
  [19750301,()=>{ const c=byHid('permina'); if(c) hitLoss('permina',1.15,'The Pertamina crisis: US$ 10,5 billion of short-term debt falls due and the government has to step in.'); }],
  [19750401,()=>{ rename('garuda','Garuda Indonesia','PT','Garuda becomes a Persero.'); rename('pelni','Pelni','PT','Pelni becomes a Persero.'); rename('ppn','Perkebunan','PT','The state estates are reorganised into PT Perkebunan (Persero).'); }],
  [19761001,()=>{ rename('timah','Tambang Timah','PT','PP 3/1976: PT Tambang Timah (Persero).'); }],
  [19771205,()=>{ bringIn({hid:'astek',name:'Astek',form:'CV',reg:'3171',units:[['asuransi','3171',0],['asuransi','3578',0]],cash:4},'PP 33/1977 starts compulsory workers\' insurance: Perum Astek is founded.'); }],
  [19801218,()=>{ bringIn({hid:'indosat',name:'Indosat',form:'PT',reg:'3171',units:[['telekom','3171',1]],cash:3,bookF:0.9},'The government buys Indosat from ITT for US$ 43,6 million.'); }],
  [19901010,()=>{ rename('pegadaian','Pegadaian','CV','PP 10/1990 turns the Perjan into Perum Pegadaian.'); }],
  [19910102,()=>{ rename('ka','Kereta Api','CV','PP 57/1990: Perum Kereta Api (Perumka).'); rename('garam','Garam','PT','PT Garam (Persero).'); }],
  [19910624,()=>{ rename('telkom','Telekomunikasi Indonesia','PT','PP 25/1991: Perumtel becomes PT Telkom (Persero).'); }],
  [19920101,()=>{ rename('bank','Bank Bumi Daya','PT','UU 7/1992: state banks become Persero.'); rename('askes','Askes','PT','PP 6/1992: Perum Husada Bhakti becomes PT Askes (Persero).'); rename('astek','Jamsostek','PT','UU 3/1992: Perum Astek becomes PT Jamsostek (Persero).'); }],
  [19940616,()=>{ rename('pln','PLN','PT','PP 23/1994: Perum Listrik Negara becomes PT PLN (Persero).'); rename('pgn','Perusahaan Gas Negara','PT','PT PGN (Persero).'); }],
  [19950620,()=>{ rename('ptt','Pos Indonesia','PT','PP 5/1995: PT Pos Indonesia (Persero).'); }],
  [19960311,()=>{ rename('ppn','Perkebunan Nusantara III','PT','The estate companies are regrouped into the PTPNs.'); rename('ppnj','Perkebunan Nusantara XI','PT','The Java sugar estates become PTPN.'); }],
  [19990601,()=>{ rename('ka','Kereta Api Indonesia','PT','PP 19/1998 and the deed of 1 June 1999: PT Kereta Api (Persero).'); }],
  [19981002,()=>{ const c=byHid('bank'); if(!c) return; absorb('bank','bdn'); absorb('bank','bktn'); absorb('bank','bin'); c.name='Bank Mandiri'; for(const r of ['3171','3578','1271']) mkUnit(c,'bank',r,1,0.3); hitLoss('bank',0.7,'Bank Bumi Daya, Bank Dagang Negara, Bank Exim and Bapindo merge into Bank Mandiri, carrying the bad loans of the 1998 crisis.'); }],
  [20001201,()=>{ for(const [hid,nm,reg] of [['rscm','RSUP Dr. Cipto Mangunkusumo','3171'],['rsf','RSUP Fatmawati','3174'],['rshs','RSUP Dr. Hasan Sadikin','3273'],['rsk','RSUP Dr. Kariadi','3374'],['rss','RSUP Dr. Sardjito','3404'],['rsws','RSUP Dr. Wahidin Sudirohusodo','7371']]) if(REG[reg]) mkCo({hid,name:nm,form:'UD',reg,units:[['rs',reg,reg==='3171'?2:1]],cash:2,bookF:0.7}); hlog('PP 116–125/2000: thirteen central hospitals become Perusahaan Jawatan (RS Perjan) under the state-enterprise portfolio.'); }],
  [20021215,()=>{ sellOff('indosat','STT of Singapore',c=>ownPct(c,'P')*(c.tbk?mcap(c):equity(c))*1.3*0.42,'Divestment: 41,94% of Indosat is sold to Singapore Technologies Telemedia, and the state keeps only a minority.'); }],
  [20030917,()=>{ rename('permina','Pertamina','PT','PP 31/2003: Pertamina becomes PT Pertamina (Persero).'); }],
  [20050613,()=>{ for(const h of ['rscm','rsf','rshs','rsk','rss','rsws']) handOver(h,'PP 23/2005: the RS Perjan become public-service agencies (BLU) of the Ministry of Health.'); }],
  [20050701,()=>{ for(const c of [...S.C]) if(c.form==='UD'){ const old=coName(c); reform(c,'CV'); hlog(`UU 19/2003 abolishes the Perjan: ${old} becomes ${coName(c)}.`); } }],
  [20100101,()=>{ rename('ka','Kereta Api Indonesia',null,'The railway takes the KAI name.'); }],
  [20120401,()=>{ rename('pegadaian','Pegadaian','PT','PP 51/2011: PT Pegadaian (Persero).'); }],
  [20131101,()=>{ bringIn({hid:'inalum',name:'Indonesia Asahan Aluminium',form:'PT',reg:'1219',units:[['aluminium','1219',0]],cash:3,bookF:0.8},'The Asahan contract with Japan\'s NAA consortium ends: the state buys its 58,9% for US$ 556,7 million.'); }],
  [20140101,()=>{ handOver('askes','UU 24/2011: PT Askes becomes BPJS Kesehatan, a public legal body answering to the president.'); handOver('astek','UU 24/2011: PT Jamsostek becomes BPJS Ketenagakerjaan.'); }],
  [20181221,()=>{ const c=byHid('inalum'); if(!c) return; mkUnit(c,'emas','9404',2,1); const amt=rmoney(1.2*c.units[c.units.length-1].book,1e3); c.loans.push({id:nid('L'),name:'Global bonds for Freeport',prod:'KMK',P:amt,bal:amt,r:0.06,n:120,left:120,pay:annuity(amt,0.06,120),due:addMonths(S.h,1),miss:0}); hlog(`Inalum buys 51,2% of PT Freeport Indonesia (Grasberg) for US$ 3,85 billion, raised with global bonds. ${coName(c)} adds a large gold and copper mine and the debt.`); }],
  [19600301,()=>{ bringIn({hid:'bdn',name:'Bank Dagang Negara',form:'CV',reg:'3171',units:[['bank','3171',1],['bank','3578',0]],cash:8},'The Dutch Escomptobank is nationalised and becomes Bank Dagang Negara.'); }],
  [19600302,()=>{ const c=byHid('bri'); if(!c) return; let v=0; for(const r of ['3171','1271']){ const u=mkUnit(c,'bank',r,0,0.6); u.tag='nhm'; v+=u.book; } S.stat.pmn+=v; rename('bri','Bank Koperasi Tani dan Nelayan',null,'The Indonesian branches of the Nederlandsche Handel-Maatschappij (NHM) are nationalised and merged with BRI and Bank Tani Nelayan.'); }],
  [19650717,()=>{ hlog('Penpres 8/1965 folds the state banks into one Bank Negara Indonesia. BNI 1946, BKTN, the Bank Umum Negara and BDN keep working as its numbered units until 1968.'); }],
  [19600401,()=>{ bringIn({hid:'jiwasraya',name:'Pertanggungan Djiwa Sedjahtera',form:'CV',reg:'3171',units:[['asuransi','3171',1],['asuransi','3578',0]],cash:6},'NILLMIJ, the oldest life insurer in the Indies (1859), is nationalised.'); }],
  [19600402,()=>{ bringIn({hid:'bendasraya',name:'Asuransi Bendasraya',form:'CV',reg:'3171',units:[['asuransi','3171',0]],cash:6},'The seized Dutch general insurers are gathered into Asuransi Bendasraya.'); }],
  [19600501,()=>{ bringIn({hid:'tjipta',name:'Tjipta Niaga',form:'CV',reg:'3171',units:[['dagang','3171',1],['dagang','3578',0]]},'The Dutch trading house Internatio, one of the "Big Five", becomes PN Tjipta Niaga.'); }],
  [19600502,()=>{ bringIn({hid:'pantja',name:'Pantja Niaga',form:'CV',reg:'3171',units:[['dagang','3171',0],['dagang','3273',0]]},'Another of the seized "Big Five" trading houses becomes PN Pantja Niaga.'); }],
  [19630101,()=>{ rename('btn','Bank Tabungan Negara',null,'The postal savings bank becomes Bank Tabungan Negara.'); }],
  [19650301,()=>{ rename('jiwasraya','Asuransi Djiwasraya',null,'The nationalised life insurer becomes Asuransi Djiwasraya.'); }],
  [19681205,()=>{ splitOff('bri',u=>u.tag==='nhm',{hid:'bktn',name:'Bank Ekspor Impor Indonesia',form:'CV',msg:'UU 22/1968: the export-import business of the old NHM branches becomes Bank Ekspor Impor Indonesia (Bank Exim).'}); rename('bri','Bank Rakyat Indonesia',null,'UU 21/1968 re-establishes Bank Rakyat Indonesia for the villages and small business.'); rename('bni','Bank Negara Indonesia 1946',null,'UU 17/1968 restores BNI 1946 as a state commercial bank.'); }],
  [19730101,()=>{ rename('bendasraya','Asuransi Jasa Indonesia','PT','Bendasraya merges with Umum Internasional Underwriters into Asuransi Jasa Indonesia (Jasindo).'); }],
  [19840101,()=>{ rename('damri','DAMRI','CV','DAMRI becomes a Perum.'); rename('ppd','Pengangkutan Penumpang Djakarta',null,'PPD becomes Perum PPD.'); }],
  [19840701,()=>{ rename('jiwasraya','Asuransi Jiwasraya','PT','Jiwasraya becomes a Persero.'); }],
  [19601029,()=>{ rename('bin','Bank Pembangunan Indonesia',null,'Perpu 21/1960: Bank Industri Negara becomes Bapindo, the state development bank for industry and estates.'); }],
  [19920102,()=>{ for(const [h,n] of [['btn','Bank Tabungan Negara'],['bdn','Bank Dagang Negara'],['bktn','Bank Ekspor Impor Indonesia'],['bin','Bank Pembangunan Indonesia'],['bri','Bank Rakyat Indonesia'],['bni','Bank Negara Indonesia']]) rename(h,n,'PT','UU 7/1992: the state banks become Persero.'); }],
  [20030801,()=>{ const c=byHid('dharma'); if(!c) return; absorb('dharma','tjipta'); absorb('dharma','pantja'); rename('dharma','Perusahaan Perdagangan Indonesia','PT','Dharma Niaga, Tjipta Niaga and Pantja Niaga merge into PT Perusahaan Perdagangan Indonesia (PPI).'); }],
  [20181010,()=>{ hitLoss('jiwasraya',1.3,'Jiwasraya cannot pay its maturing savings-plan policies: years of investments in illiquid "fried" stocks come to light.'); }],
];

/* ---------- Fixed-asset revaluations. Book values lag far behind prices after each inflation shock;
   the government lets (later tells) state companies restate them to depreciated replacement cost. */
const REVAL_F=0.6; // condition of a working plant against a new one, as at nationalisation
const replCost=(u,h)=>BIZ[u.t].lv[u.lv].setup*cpi(h)*landAdj(u.reg);
function revalueAll(msg){
  let tot=0, n=0;
  for(const c of S.C){ let s=0; for(const u of c.units){ const t=replCost(u,S.h)*REVAL_F; if(t>u.book){ s+=t-u.book; u.book=t; } }
    if(s>0){ c.revRes=(c.revRes||0)+s; n++; if(c.own.P>0) tot+=ownPct(c,'P')*s; } }
  hlog(`${msg} ${n} state companies restate their plant at replacement cost; the state's share of the surplus is ${rp(tot)}.`);
}
HIST.push(
  [19680102,()=>revalueAll('After the hyperinflation and the new rupiah, the minister of finance orders state enterprises to restate their balance sheets.')],
  [19790301,()=>revalueAll('After the Kenop 15 devaluation, companies may revalue fixed assets (KMK 1979).')],
  [19870101,()=>revalueAll('After the September 1986 devaluation, a new round of fixed-asset revaluation is allowed.')],
  [19990401,()=>revalueAll('After the 1998 crisis, the minister of finance allows fixed-asset revaluation to rebuild balance sheets.')],
  [20081001,()=>revalueAll('PMK 79/2008 allows fixed-asset revaluation for tax purposes.')],
  [20151021,()=>revalueAll('PMK 191/2015: a discounted tax on revaluation, and state companies are told to restate their assets. PLN alone books some Rp 650 T.')],
);

HIST.sort((a,b)=>a[0]-b[0]);

/* ---------- PMN: state capital needs the minister of finance and the DPR */
function pmnEra(h){ const k=keyH(h);
  if(k<19660311) return {mk:0.6,dpr:0.95,n:'DPR-GR (Guided Democracy)'};
  if(k<19740101) return {mk:0.6,dpr:0.97,n:'DPR (New Order)'};
  if(k<19820101) return {mk:0.85,dpr:0.97,n:'DPR (New Order, oil boom)'};
  if(k<19980521) return {mk:0.7,dpr:0.97,n:'DPR (New Order)'};
  if(k<20000101) return {mk:0.5,dpr:0.8,n:'DPR (Reformasi, IMF programme)'};
  return {mk:0.65,dpr:0.75,n:'DPR (Reformasi)'}; }
const PMN_WHY={rugi:'Restore capital after losses',ekspansi:'Expansion / new capacity',penugasan:'Government assignment (PSO)'};
function pmnCheck(c,amt,why){
  if(!c) return 'Choose a company.';
  if(!(c.own.P>0)) return `${coName(c)} is not held directly by the state: its parent company can inject capital itself.`;
  if(!(amt>0)) return 'Enter the amount of state capital you ask for.';
  if(S.pmn.some(p=>p.cid===c.id&&!p.end)) return `A PMN for ${coName(c)} is already in the pipeline.`;
  if(!PMN_WHY[why]) return 'Choose the reason for the PMN.';
  return null;
}
function pmnPropose(c,amt,why){
  const e=pmnCheck(c,amt,why); if(e) return e;
  const p={id:nid('M'),cid:c.id,name:coName(c),amt,why,h:S.h,stage:'menkeu',due:S.h+(30+Math.floor(rnd()*20))*24};
  S.pmn.push(p);
  logm(`PMN proposal for ${coName(c)}: ${rp(amt)} (${PMN_WHY[why].toLowerCase()}). The minister of finance reviews it first; then it needs the DPR in the next budget round.`,'good');
  return null;
}
function nextBudgetVote(h){ // APBN-P votes around mid-July, APBN around late October
  const y=yearOf(h), opts=[hOf(y,6,15),hOf(y,9,28),hOf(y+1,6,15),hOf(y+1,9,28)]; return opts.find(t=>t>=h+30*24); }
function pmnScore(c,p){
  const last=c.hist.slice(-12), net=last.reduce((s,e)=>s+(e.net||0),0), eq=equity(c);
  let f=1;
  if(p.why==='rugi'&&net>=0) f*=0.6;                    // no losses to cover
  if(p.why==='ekspansi'&&net<0) f*=0.6;                  // asking to grow while losing money
  if(p.why==='penugasan'&&!c.units.some(u=>BIZ[u.t].pso)) f*=0.7;
  if(eq>0&&p.amt>eq*2) f*=0.6;                           // far larger than the company
  f*=0.75+0.35*gov(c)/100;                               // commissioners and governance
  return f;
}
function pmnDay(){
  for(const p of S.pmn){
    if(p.end||S.h<p.due) continue;
    const c=acct(p.cid);
    if(!c){ p.end='gone'; p.stage='dropped'; continue; }
    const E=pmnEra(S.h);
    if(p.stage==='menkeu'){
      if(rnd()<Math.min(0.97,E.mk*pmnScore(c,p))){ p.stage='dpr'; p.due=nextBudgetVote(S.h); logm(`The minister of finance supports the PMN for ${coName(c)} (${rp(p.amt)}). It goes to the ${E.n} in the budget vote of ${fdate(p.due)}.`,'good'); }
      else { p.stage='rejected'; p.end=S.h; logm(`The minister of finance turns down the PMN for ${coName(c)}: ${pmnReason(c,p)}`,'bad'); toast('PMN rejected',`Menkeu said no to ${coName(c)}.`); }
    } else if(p.stage==='dpr'){
      if(rnd()<Math.min(0.98,E.dpr*(0.8+0.25*pmnScore(c,p)))){ const cut=rnd()<0.35?0.6+0.35*rnd():1; p.ok=rmoney(p.amt*cut,1e6); p.stage='pp'; p.due=S.h+(30+Math.floor(rnd()*45))*24; logm(`The ${E.n} approves the PMN for ${coName(c)}${cut<1?`, cut to ${rp(p.ok)}`:''}. The money flows once the PP on the capital injection is signed.`,'good'); toast('PMN approved by the DPR',coName(c)); }
      else { p.stage='rejected'; p.end=S.h; logm(`The ${E.n} rejects the PMN for ${coName(c)} in the budget debate. You can propose again next round.`,'bad'); toast('PMN rejected by the DPR',coName(c)); }
    } else if(p.stage==='pp'){
      const amt=p.ok, bvps=shareVal(c), ns=Math.round(amt/bvps);
      c.cash+=amt; c.paidIn+=amt; c.shares+=ns; c.own.P=(c.own.P||0)+ns; S.stat.pmn+=amt;
      p.stage='done'; p.end=S.h;
      logm(`PP signed: ${rp(amt)} of state capital (PMN) paid into ${coName(c)} from the state budget.`,'good'); toast('PMN disbursed',`${rp(amt)} into ${coName(c)}`);
    }
    S.dirty=true;
  }
  if(S.pmn.length>60) S.pmn=S.pmn.filter(p=>!p.end||S.h-p.end<3*8766);
}
function pmnReason(c,p){ const net=c.hist.slice(-12).reduce((s,e)=>s+(e.net||0),0);
  if(p.why==='rugi'&&net>=0) return 'the company made money over the last year, so there are no losses to cover.';
  if(p.why==='ekspansi'&&net<0) return 'a loss-making company should restructure before it expands.';
  if(gov(c)<50) return 'the board of commissioners is too weak to be trusted with the money.';
  return 'the budget has no room for it this year.'; }
const PMN_STAGE={menkeu:'Under review at the Ministry of Finance',dpr:'Waiting for the DPR budget vote',pp:'Approved, waiting for the PP',done:'Disbursed',rejected:'Rejected',dropped:'Dropped'};
function pmnBlock(c){
  const mine=S.pmn.filter(p=>p.cid===c.id).slice(-4).reverse();
  return `<div class="callout"><b>PMN · penyertaan modal negara.</b> State capital comes from the budget, not from the Kas Negara account: the minister of finance must back it and the DPR must vote it in the APBN or APBN-P, then a PP is signed. Losses alone are a reason; a weak board is a reason to say no.</div>
    <div class="fields">
      <label class="f">PMN amount<input type="number" id="pmn-amt-${c.id}" min="0" step="any" data-money></label>
      <label class="f">Reason<select id="pmn-why-${c.id}">${Object.entries(PMN_WHY).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
      <button class="btn pri" data-act="pmn" data-id="${c.id}">Propose PMN</button>
    </div>
    ${mine.length?`<div class="rows">${mine.map(p=>`<div class="row"><span class="k">${fdate(p.h)} · ${rp(p.ok||p.amt)} · ${esc(PMN_WHY[p.why])}</span><span class="v ${p.stage==='done'?'up':p.stage==='rejected'?'down':''}">${PMN_STAGE[p.stage]}${!p.end&&p.due?' · '+fdate(p.due):''}</span></div>`).join('')}</div>`:''}`;
}
function pmnPipeline(){
  const open=S.pmn.filter(p=>!p.end);
  if(!open.length) return '<p class="note">No PMN in the pipeline. Propose one from a company\'s Money tab.</p>';
  return `<div class="rows">${open.map(p=>`<div class="row"><span class="k">${esc(p.name)} · ${rp(p.ok||p.amt)}</span><span class="v">${PMN_STAGE[p.stage]} · ${fdate(p.due)}</span></div>`).join('')}</div>`;
}
// Value to the state: holdings and the treasury account, plus taxes paid and companies handed to other institutions, less PMN received.
// The score counts working plant at depreciated replacement cost, as an appraiser would, so value
// does not melt away on paper in an inflation. Company books stay at historical cost until a revaluation.
function upliftOf(c,depth=0){ let v=0; const h=S.h; for(const u of c.units){ const f=replCost(u,h)*REVAL_F; if(f>u.book) v+=f-u.book; }
  if(depth<8) for(const s of S.C) if(s!==c&&s.own[c.id]>0&&!s.tbk) v+=ownPct(s,c.id)*upliftOf(s,depth+1); return v; }
function upliftP(){ let v=0; for(const c of S.C) if(c.own.P>0&&!c.tbk) v+=ownPct(c,'P')*upliftOf(c); return v; }
const scoreP=()=>nwP()+upliftP()+S.stat.tax+S.stat.out-S.stat.pmn;
// The yardstick: the 1959 portfolio kept at its real value and earning 3,5% a year on top, roughly the economy's growth per head.
// Calibrated so that a player who changes nothing ends close to 1x (full 1959-2024 run).
const benchS=()=>bench().inf*Math.pow(1.035,Math.max(0,(S.h-S.start)/8766));

/* ---------- Dana pensiun: the employer's pension fund and its "grey" companies
   The fund belongs to the employees' benefits, not to the state: its assets and
   the companies it owns sit outside the BUMN balance sheet and outside your score. */
const dapenOf=c=>S.C.find(x=>x.form==='DP'&&x.founder===c.id);
const wageBill=c=>c.units.reduce((s,u)=>s+u.w*u.sal,0)+(c.depts||[]).reduce((s,d)=>s+d.staff*(d.staffSal||0),0);
function foundDapen(c,amt){
  if(!c||c.form==='DP') return 'Choose a state company as founder.';
  if(dapenOf(c)) return `${coName(c)} already has a pension fund.`;
  if(!(amt>0)) return 'Enter the initial contribution.';
  const fee=formFee('DP',S.h); if(c.cash<amt+fee) return `${coName(c)} needs ${rp(amt+fee)} (initial contribution plus ${rp(fee)} for the deed and approval) and holds ${rp(c.cash)}.`;
  c.cash-=amt+fee; book(c,'wage',amt); book(c,'opex',fee);
  const d=Object.assign(newAcct(),{id:nid('C'),name:c.name,form:'DP',reg:c.reg,parent:c.id,founder:c.id,own:{},shares:1,paidIn:amt,retained:0,dir:0,autoUMR:false,units:[],mon:blankPL(),ytd:blankPL(),hist:[],taxDue:0,prevTurnover:null,founded:S.h,cash:amt,liab:amt,rate:0.1});
  d.board=[{...appointee('dir'),fn:'ceo',bg:'A former director of the founder, now running its pension fund'},appointee('kom')];
  d.hired=[]; d.rups=RUPS_DEF(); d.depts=[]; d.divs=[]; d.pay=PAY_DEF(); d.mfees={};
  S.C.push(d); updateLevel(d,true);
  logm(`${coName(c)} founds ${coName(d)} with ${rp(amt)}. ${keyH(S.h)<19920420?'Until UU 11/1992 a pension fund is set up as a foundation with little supervision.':'Its rules are approved by the minister of finance under UU 11/1992.'} Each month the founder pays ${pc(d.rate,0)} of its payroll in.`,'good');
  return null;
}
function dapenMonth(h){
  const first=dOf(h).getUTCMonth()===0;
  for(const d of S.C.filter(x=>x.form==='DP')){
    const f=acct(d.founder), age=(h-d.founded)/8766;
    d.liab*=1+depRate(h,12)/12;
    const ratio=d.liab>0?equity(d)/d.liab:2; d.ratio=ratio;
    if(f){
      d.holiday=ratio>1.25;
      const con=d.holiday?0:wageBill(f)*(d.rate??0.1);
      if(con>0){ f.cash-=con; book(f,'wage',con); d.cash+=con; book(d,'rev',con); d.liab+=con; }
      for(const u of f.units) u.pen=ratio>=0.9;
      if(first&&age>=1&&ratio<0.9){ const top=(0.9*d.liab-equity(d))/5; if(top>0){ f.cash-=top; book(f,'wage',top); d.cash+=top; book(d,'rev',top); logm(`${coName(d)} is underfunded at ${pc(ratio,0)} of its liabilities. ${coName(f)} pays ${rp(top)} extra (iuran tambahan) under the actuary's five-year plan.`,'bad'); } }
    }
    const pay=d.liab*0.007*Math.min(1,age/10); if(pay>0){ d.cash-=pay; book(d,'opex',pay); d.liab-=pay; }
    // Speculation in thin stocks when the board is weak.
    const dir=d.board.find(b=>b.role==='dir'); if(holdMV(d)>0&&dir&&dir.integ<60&&rnd()<0.012){ const lost=holdMV(d)*0.35; for(const k in d.hold) d.hold[k].sh*=0.65; book(d,'loss',lost); logm(`${coName(d)}: an audit finds the fund bought illiquid "fried" shares through friendly brokers. ${rp(lost)} of value is gone.`,'bad'); toast('Pension fund scandal',coName(d)); }
    // Supply contracts between the founder and the fund's companies.
    for(const s of S.C){ if(!s.captive||!(s.own[d.id]>0)||!f) continue;
      const v=0.03*avgRev3(f); if(!(v>0)) continue;
      f.cash-=v; book(f,'opex',v); s.cash+=v*0.4; book(s,'rev',v); book(s,'cogs',v*0.6);
      if(rnd()<0.006){ const back=Math.min(Math.max(0,s.cash),v*0.4*12); s.cash-=back; f.cash+=back; book(s,'fine',back); book(f,'other',back); s.captive=false; const dd=f.board.find(b=>b.role==='dir'&&b.who==='X'); if(dd) dd.integ=Math.max(15,dd.integ-15);
        logm(`BPK audit: ${coName(f)} paid above market to ${coName(s)}, a company of its own pension fund. The contract is cancelled and ${rp(back)} is recovered; the board's record suffers.`,'bad'); toast('BPK finding',`${coName(f)} · ${coName(s)}`); }
    }
  }
}
function dapenBlock(c){
  if(c.form==='DP') return '';
  const d=dapenOf(c);
  if(!d) return `<div class="callout"><b>Dana pensiun.</b> Most state companies set up a pension fund. It costs ${pc(0.1,0)} of the payroll a month, but staff with a funded pension work better, and the fund can own companies of its own that are not BUMN.</div>
    <div class="fields"><label class="f">Initial contribution<input type="number" id="dpf-${c.id}" min="0" step="any" data-money></label><button class="btn" data-act="dpfound" data-id="${c.id}">Found a pension fund</button></div>`;
  return `<div class="rows"><div class="row"><span class="k">Pension fund · <a href="#" data-act="openco" data-id="${d.id}">${esc(coName(d))}</a></span>${L(()=>[pc(d.ratio??1,0)+' funded',(d.ratio??1)<0.9?'down':'up'],'span','v')}</div></div>`;
}
function dapenDetail(d){
  const f=acct(d.founder), subs=S.C.filter(s=>s.own[d.id]>0);
  return `<section class="panel"><div class="panel-h"><div><h2>${esc(coName(d))}</h2><div class="note">${esc(FORMS.DP.n)} · founded ${fdate(d.founded)} by ${f?esc(coName(f)):'a company that no longer exists'}</div></div>
    <div class="btns"><button class="btn sm" data-act="dpbank" data-id="${d.id}">Invest its money</button><button class="btn sm pri" data-act="found" data-parent="${d.id}">Found a company under it</button></div></div>
    <div class="panel-b"><div class="grid2"><div class="rows">
      <div class="row"><span class="k">Assets (cash, deposito, bonds, shares, companies)</span>${L(()=>rp(equity(d)),'span','v')}</div>
      <div class="row"><span class="k">Pension liabilities (actuarial)</span>${L(()=>rp(d.liab),'span','v')}</div>
      <div class="row total"><span class="k">Funded ratio</span>${L(()=>[pc(d.ratio??1,0),(d.ratio??1)<0.9?'down':'up'],'span','v')}</div>
      <div class="row"><span class="k">Founder contribution</span>${L(()=>d.holiday?'paused, the fund is over 125% funded':pc(d.rate??0.1,0)+' of payroll','span','v')}</div>
    </div><div>
      <div class="fields"><label class="f">Contribution (% of payroll)<input type="number" id="dpr-${d.id}" min="0" max="25" value="${Math.round((d.rate??0.1)*100)}"></label><button class="btn" data-act="dprate" data-id="${d.id}">Set</button></div>
      <p class="note">Below 90% funded the founder must pay extra each January; above 125% contributions pause. Contributions come out of ${f?esc(coName(f)):'the founder'}'s results and lower the state's value; what the fund earns stays with the employees. A fund with a weak board tends to gamble on thin stocks.</p>
    </div></div></div></section>
  <section class="panel"><div class="panel-h"><h3>Companies owned by the fund</h3><span class="eyebrow">Not BUMN · outside your score</span></div><div class="panel-b">
    ${subs.length?`<div class="rows">${subs.map(s=>`<div class="row"><span class="k"><a href="#" data-act="openco" data-id="${s.id}">${esc(coName(s))}</a> · ${pc(ownPct(s,d.id),0)} · equity ${rp(equity(s))}</span><span class="v"><button class="btn sm ${s.captive?'bad':''}" data-act="captive" data-id="${s.id}">${s.captive?'End supply contract':'Supply contract with founder'}</button></span></div>`).join('')}</div>`:'<p class="note">None yet. A company owned by the fund is not a state enterprise: no PMN, no DPR, no BUMN rules.</p>'}
    <p class="note">A supply contract sends 3% of the founder's revenue to the company each month at a 40% margin. It strengthens the fund, but it moves value out of the state company, and a BPK audit can cancel it and claw money back.</p>
  </div></section>`;
}

/* ---------- Before the redenomination: money inputs are typed in old rupiah */
(()=>{ const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'); if(!d||!d.get) return;
  const money=el=>el.type==='number'&&(el.hasAttribute('data-money')||/^(fm-cap|div-|inj-|dep-amt|ln-amt|bd-amt|sal-|sd-cash|sp-cash|ss-cash|tk-buf|rp-amt|ip-v|ppl-|dir-|bs-|mf-f-|pmn-amt-|dpf-)/.test(el.id));
  Object.defineProperty(HTMLInputElement.prototype,'value',{configurable:true,enumerable:d.enumerable,
    get(){ const v=d.get.call(this); if(v===''||!money(this)) return v; const m=DISP(); return m===1?v:String(+v/m); },
    set(x){ if(money(this)&&x!==''&&x!=null&&isFinite(+x)){ const m=DISP(); d.set.call(this,m===1?x:String(+x*m)); } else d.set.call(this,x); }});
  // Inputs written straight into the HTML with value="…" hold stored amounts: show them in the money of the day.
  new MutationObserver(ms=>{ if(DISP()===1) return; for(const m of ms) for(const n of m.addedNodes){ if(n.nodeType!==1) continue; const ins=n.matches?.('input')?[n]:n.querySelectorAll?.('input[type="number"]')||[]; for(const el of ins){ if(el._dm||!money(el)) continue; el._dm=1; const a=el.getAttribute('value'); if(a!==null&&a!==''&&isFinite(+a)) d.set.call(el,String(Math.round(+a*DISP()*100)/100)); } } }).observe(document.documentElement,{childList:true,subtree:true});
})();
