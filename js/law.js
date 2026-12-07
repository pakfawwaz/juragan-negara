'use strict';
/* ============================================================
   INDONESIAN LAW & POLICY, BY DATE
   ============================================================ */
const H_UU40=hK(20070816), H_CIPTA=hK(20201102), H_PTP=hK(20210202), H_KUR=hK(20071105), H_IDX=hK(20071203), H_LOT=hK(20140106), H_LPS=hK(20050922);
function lotSize(h){ return h<H_LOT?500:100; }
function exName(h){ return keyH(h)<19770810?'Bursa Efek Jakarta (old board, PPUE 1952)':h<H_IDX?'Bursa Efek Jakarta (BEJ)':'Bursa Efek Indonesia (BEI / IDX)'; }
// State enterprise law by date. UU 19 Prp/1960 made the seized Dutch firms Perusahaan Negara (PN);
// UU 9/1969 replaced PN with three forms: Perjan, Perum and Persero. UU 19/2003 kept only Perum and Persero.
const H_PN=hK(19600430), H_UU9=hK(19690801), H_UU1=hK(19960307), H_BUMN03=hK(20030619), H_MBUMN=hK(19980316);
const kNow=()=>keyH((typeof S!=='undefined'&&S)?S.h:hK(19590102));
function lawPT(h){
  if(h<H_UU9) return {law:'KUHD Art. 36–56 (the colonial commercial code) and ICW for state capital', minAuth:0, minPaid:0, founders:2, note:'A state PT (NV) is founded by notarial deed under the old commercial code. The state\'s stake is capital separated from the budget. The state can hold every share; a second founder can be a regional government, a foreign state or another state company.'};
  if(h<H_UU1) return {law:'UU 9/1969 and PP 12/1969 on the Persero · KUHD', minAuth:0, minPaid:0, founders:2, note:'A Persero is a PT whose shares are held wholly or mostly (at least 51%) by the state, founded by PP and notarial deed. The minister of finance holds the state\'s shares.'};
  if(h<H_UU40) return {law:'UU No. 1/1995 tentang Perseroan Terbatas'+(h>=H_BUMN03?' · UU 19/2003 tentang BUMN':''), minAuth:20e6, minPaid:5e6, founders:2, note:'Authorised capital ≥ Rp 20 juta, at least 25% paid up. Minimum two founders, except a Persero whose shares are all held by the state; the state keeps at least 51% of a Persero.'};
  if(h<H_CIPTA) return {law:'UU No. 40/2007 tentang PT · UU 19/2003 tentang BUMN', minAuth:50e6, minPaid:12.5e6, founders:2, note:'Authorised capital ≥ Rp 50 juta, at least 25% paid up. Minimum two founders, except a Persero wholly owned by the state (Art. 7(7)); the state keeps at least 51% of a Persero. 20% statutory reserve before full dividend payout (Art. 70).'};
  return {law:'UU 40/2007 as amended by UU 11/2020 (Cipta Kerja) · UU 19/2003 tentang BUMN', minAuth:0, minPaid:0, founders:2, note:'Capital set by the founders. Minimum two founders, except a Persero wholly owned by the state (Art. 7(7)); the state keeps at least 51% of a Persero.'};
}
const FORMS={
  UD:{get n(){ return kNow()<19690801?'Djawatan (department enterprise, IBW 1927)':'Perusahaan Jawatan (Perjan)'; }, get short(){ return kNow()<19690801?'Djawatan':'Perjan'; }, fee:0.5e6, legal:false},
  CV:{get n(){ return kNow()<19690801?'Perusahaan Negara (PN, UU 19 Prp/1960)':'Perusahaan Umum (Perum)'; }, get short(){ return kNow()<19690801?'PN':'Perum'; }, fee:3e6, legal:true},
  DP:{get n(){ return kNow()<19920420?'Yayasan Dana Pensiun (a foundation set up by the employer)':'Dana Pensiun Pemberi Kerja (DPPK, UU 11/1992)'; }, get short(){ return kNow()<19920420?'Yayasan Dana Pensiun':'Dapen'; }, fee:1e6, legal:true},
  PT:{n:'Perusahaan Perseroan (PT Persero)', short:'PT', fee:8e6, legal:true},
  PTP:{n:'PT Perorangan', short:'PT', fee:0, legal:true},
};
const FORM_BLURB={UD:'A department-run enterprise. No separate legal entity: the ministry carries its debts and its surplus goes straight to the treasury, untaxed.',CV:'A public-service corporation wholly owned by the state. Separate legal entity, capital not split into shares, pays corporate tax.',PT:'A limited company with at least 51% state shares. The state can hold all of them; a second founder can be a foreign state, a regional government or another BUMN. Can own subsidiaries and list on the exchange.'};
function formFee(form,h){ if(form==='PTP') return 50000; return rmoney(FORMS[form].fee*cpi(h),1000); }
function citRate(y){ return y<=2008?null : y===2009?0.28 : y<2020?0.25 : 0.22; }
function cit(y,taxable,annualRev){
  if(taxable<=0) return 0;
  if(y<1970) return taxable*0.4; // Ordonansi Pajak Perseroan 1925, wartime surcharges (approximate)
  if(y<1984){ const c1=25e6; return Math.min(taxable,c1)*0.2+Math.max(0,taxable-c1)*0.45; } // UU 8/1970
  if(y<1995){ let t=Math.min(taxable,10e6)*0.15; if(taxable>10e6) t+=Math.min(taxable-10e6,40e6)*0.25; if(taxable>50e6) t+=(taxable-50e6)*0.35; return t; } // UU 7/1983
  if(y<=2008){ const c1=y<=2000?25e6:50e6; let t=Math.min(taxable,c1)*0.10; if(taxable>c1) t+=Math.min(taxable-c1,c1)*0.15; if(taxable>2*c1) t+=(taxable-2*c1)*0.30; return t; } // UU 10/1994 until 2000, UU 17/2000 from 2001
  const r=citRate(y);
  if(annualRev<=4.8e9) return taxable*r*0.5;
  if(annualRev<=50e9){ const f=4.8e9/annualRev; return taxable*f*r*0.5+taxable*(1-f)*r; }
  return taxable*r;
}
function ptkp(y){ return y<=2000?1.728e6 : y<=2004?2.88e6 : y<=2005?12e6 : y<=2008?13.2e6 : y<=2012?15.84e6 : y<=2014?24.3e6 : y===2015?36e6 : 54e6; }
function pitBrackets(y){
  if(y<=2000) return [[25e6,.10],[50e6,.15],[Infinity,.30]];
  if(y<=2008) return [[25e6,.05],[50e6,.10],[100e6,.15],[200e6,.25],[Infinity,.35]];
  if(y<=2021) return [[50e6,.05],[250e6,.15],[500e6,.25],[Infinity,.30]];
  return [[60e6,.05],[250e6,.15],[500e6,.25],[5e9,.30],[Infinity,.35]];
}
function pit(y,pkp){ if(pkp<=0) return 0; let t=0,prev=0; for(const [cap,r] of pitBrackets(y)){ if(pkp>prev){ t+=(Math.min(pkp,cap)-prev)*r; } prev=cap; } return t; }
function pph21(h,monthly){ const y=yearOf(h); return pit(y,monthly*12-ptkp(y))/12; }
function divTaxIndiv(h){ return yearOf(h)<2009?0.15:0.10; }
function divTaxCorp(h,pct){ if(h>=H_CIPTA) return 0; return pct>=0.25?0:0.15; }
function bpjsRate(h){ const k=keyH(h); return k<19771201?0 : k<19920217?0.03 : k<20140101?0.0624 : k<20150701?0.0824 : 0.1024; }
function bpjsLabel(h){ const k=keyH(h); return k<19771201?'None compulsory yet (Astek starts with PP 33/1977)':k<19920217?'Astek (PP 33/1977): accident, death and old-age savings':k<20140101?'Jamsostek (JKK, JKM, JHT, JPK)':k<20150701?'BPJS Kesehatan 4% + Jamsostek/BPJS TK':'BPJS Kesehatan 4% + BPJS TK (JKK, JKM, JHT 3,7%, JP 2%)'; }
function lpsCap(h){ const k=keyH(h); return k<19980126?'None: there is no deposit guarantee before 1998':k<20050922?'Government blanket guarantee (pre-LPS)':k<20060322?'Full guarantee (LPS transition)':k<20060922?'Rp 5 miliar':k<20070322?'Rp 1 miliar':k<20081013?'Rp 100 juta':'Rp 2 miliar'; }
function umkmRegime(c,y,m){
  if(c&&c.id) return {k:'normal',label:c.form==='UD'?'Perjan surplus goes to the treasury':'Corporate income tax (BUMN)'};
  const ym=y*100+m+1, prev=c.prevTurnover, small=(prev==null||prev<=4.8e9);
  if(ym<201307||!small) return {k:'normal',label:'Normal (profit-based)'};
  if(ym<201807) return {k:'final',r:0.01,label:'PP 46/2013 · 1% final on turnover'};
  const startY=Math.max(2018,yearOf(c.founded)), lim=c.form==='UD'?7:c.form==='CV'?4:c.form==='PTP'?4:3;
  if(y-startY<lim) return {k:'final',r:0.005,label:`PP 23/2018 · 0,5% final (until end of ${startY+lim-1})`};
  return {k:'normal',label:'Normal (PP 23 period ended)'};
}
function kurTerms(h){
  if(h<H_KUR) return null; const y=yearOf(h);
  const r = y<2015?null : y===2015?0.12 : y<=2017?0.09 : y<=2019?0.07 : 0.06;
  return {mikroMax: y<2015?20e6 : y<2020?25e6 : y<2023?50e6 : 100e6, mikroRate: r??0.22, kecilMax:500e6, kecilRate: r??0.13};
}
const savRate = h => Math.max(0.005, biRate(h)*0.25);
// Final tax on deposit interest starts with Pakto 27 (October 1988); the deposito minimum moves with prices.
const intTaxed = h => keyH(h)>=19881027;
const depMin = h => rmoney(1e6*cpi(h)/cpi(H2005),1);
const depRate = (h,m) => Math.max(0.01, biRate(h)-0.0075+({1:0,3:0.0025,6:0.004,12:0.005}[m]||0));
const kmkRate = h => biRate(h)+0.055;
const ktaRate = h => biRate(h)+0.13;

