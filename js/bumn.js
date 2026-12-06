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
function apptName(i){ const f=FIRST[(i*7+3)%FIRST.length], l=LAST[(i*5+1)%LAST.length]; return f+' '+l; }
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
const byHid=h=>S.C.find(c=>c.hid===h);

/* ---------- January 1959: what the state holds after UU 86/1958 */
const SEED=[
  {hid:'ppn',name:'Pusat Perkebunan Negara Baru',form:'CV',reg:'1271',units:[['sawit','1207',1],['karet','1208',1],['tembakau','1207',1],['sawit','1209',0]]},
  {hid:'ppnj',name:'Perkebunan Negara Djawa',form:'CV',reg:'3578',units:[['tebu','3515',0],['tebu','3506',0],['kopi','3509',0],['teh','3204',1]]},
  {hid:'dharma',name:'Dharma Niaga',form:'CV',reg:'3171',units:[['dagang','3171',1],['dagang','3578',0],['dagang','1271',0]]},
  {hid:'bank',name:'Bank Umum Negara',form:'CV',reg:'3171',units:[['bank','3171',1],['bank','3578',0]],cash:12},
  {hid:'pln',name:'Listrik dan Gas',form:'CV',reg:'3171',units:[['listrik','3171',1],['listrik','3578',0],['gaskota','3171',0]]},
  {hid:'ka',name:'Kereta Api',form:'UD',reg:'3273',units:[['kereta','3273',1],['kereta','3578',0],['kereta','1271',0]]},
  {hid:'ptt',name:'Pos, Telegrap dan Telepon',form:'UD',reg:'3273',units:[['pos','3273',1],['pos','3578',0],['telekom','3171',0]]},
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

/* ---------- Historical changes to the portfolio */
function hlog(msg){ logm(msg,'news'); toast('Sejarah BUMN',msg.length>140?msg.slice(0,137)+'…':msg); }
function rename(hid,name,form,msg){ const c=byHid(hid); if(!c) return null; const old=coName(c); c.name=name; if(form&&form!==c.form) reform(c,form); const now=coName(c); hlog(now===old?(msg||now):`${old} becomes ${now}. ${msg||''}`); return c; }
function reform(c,form){
  c.form=form;
  if(form==='PT'&&!c.board.some(b=>b.role==='kom')) c.board.push(appointee('kom'));
  if(form==='UD') c.board=c.board.filter(b=>b.role!=='kom');
  if(form!=='PT'){ for(const k of Object.keys(c.own)) if(k!=='P'){ c.own.P=(c.own.P||0)+c.own[k]; delete c.own[k]; } }
}
// Move the units of some types out into a new state company.
function splitOff(hid,types,o){
  const c=byHid(hid); if(!c) return null; const us=c.units.filter(u=>types.includes(u.t)); if(!us.length) return null;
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
const usdAmt=m=>m*1e6*usd(S.h);

const HIST=[
  [19600101,()=>{ for(const c of S.C) if(c.form==='CV') logm(`${coName(c)} is now a Perusahaan Negara under UU 19 Prp/1960.`,'news'); }],
  [19610101,()=>{ rename('hutan','Perhutani','CV','PP 17–30/1961 turns the forestry service into PN Perhutani.'); rename('garam','Garam','CV','PN Garam takes over the old salt monopoly.'); rename('timah','Tambang Timah','CV','PN Tambang Timah unites the Bangka, Belitung and Singkep mines (PP 87/1961).'); rename('ptt','Postel','CV','PN Pos dan Telekomunikasi replaces the PTT service.'); }],
  [19610501,()=>{ rename('pln','Perusahaan Listrik Negara',null,'The BPU-PLN board takes over electricity and gas.'); }],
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
  [19980601,()=>{ rename('ka','Kereta Api Indonesia','PT','PP 19/1998: PT Kereta Api (Persero).'); }],
  [19981002,()=>{ const c=byHid('bank'); if(!c) return; c.name='Bank Mandiri'; for(const r of ['3171','3578','1271']) mkUnit(c,'bank',r,1,0.3); hitLoss('bank',0.7,'Bank Bumi Daya, Bank Dagang Negara, Bank Exim and Bapindo merge into Bank Mandiri, carrying the bad loans of the 1998 crisis.'); }],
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
];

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
const scoreP=()=>nwP()+S.stat.tax+S.stat.out-S.stat.pmn;
// The yardstick: the 1959 portfolio kept at its real value and earning 3% a year on top, roughly the economy's growth.
const benchS=()=>bench().inf*Math.pow(1.03,Math.max(0,(S.h-S.start)/8766));

/* ---------- Before the redenomination: money inputs are typed in old rupiah */
(()=>{ const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'); if(!d||!d.get) return;
  const money=el=>el.type==='number'&&(el.hasAttribute('data-money')||/^(fm-cap|div-|inj-|dep-amt|ln-amt|bd-amt|sal-|sd-cash|sp-cash|tk-buf|rp-amt|ip-v|ppl-|dir-|bs-|mf-f-|pmn-amt-)/.test(el.id));
  Object.defineProperty(HTMLInputElement.prototype,'value',{configurable:true,enumerable:d.enumerable,
    get(){ const v=d.get.call(this); if(v===''||!money(this)) return v; const m=DISP(); return m===1?v:String(+v/m); },
    set(x){ if(money(this)&&x!==''&&x!=null&&isFinite(+x)){ const m=DISP(); d.set.call(this,m===1?x:String(+x*m)); } else d.set.call(this,x); }});
  // Inputs written straight into the HTML with value="…" hold stored amounts: show them in the money of the day.
  new MutationObserver(ms=>{ if(DISP()===1) return; for(const m of ms) for(const n of m.addedNodes){ if(n.nodeType!==1) continue; const ins=n.matches?.('input')?[n]:n.querySelectorAll?.('input[type="number"]')||[]; for(const el of ins){ if(el._dm||!money(el)) continue; el._dm=1; const a=el.getAttribute('value'); if(a!==null&&a!==''&&isFinite(+a)) d.set.call(el,String(+a*DISP())); } } }).observe(document.documentElement,{childList:true,subtree:true});
})();
