'use strict';
/* ============================================================
   HOUSE BANK · every account banks with a private bank or with
   one of the state banks in the portfolio. With a state bank the
   interest stays in the group and the bank lends the funds on.
   ============================================================ */
const PRIV_BANK='Bank Sentosa';
const SB_DISC=0.005;            // state banks price group credit a little below the market
const isBankCo=c=>!!c&&c.form!=='DP'&&c.units.some(u=>u.t==='bank');
const stateBanks=()=>S.C.filter(isBankCo);
// The bank an account uses now (null = the private bank). A bank cannot be its own house bank.
function bankOf(a){ if(!a||!a.bk||a.bk==='X') return null; const b=acct(a.bk); return isBankCo(b)&&b!==a?b:null; }
// The bank that holds a given loan or deposito (recorded when it was opened).
function lenderOf(x){ if(!x||!x.bk||x.bk==='X') return null; const b=acct(x.bk); return isBankCo(b)?b:null; }
const bankName=a=>{ const b=bankOf(a); return b?coName(b):PRIV_BANK; };
const lenderName=x=>{ const b=lenderOf(x); return b?coName(b):PRIV_BANK; };
const bankId=a=>bankOf(a)?.id||'X';
function bankGets(b,amt){ if(!b||!(amt>0)) return; b.cash+=amt; book(b,'rev',amt); }
function bankPays(b,amt){ if(!b||!(amt>0)) return; b.cash-=amt; book(b,'intx',amt); }
// Legal lending limit (BMPK) per borrower: none in practice before Pakto 27 (1988), then 20% of the bank's capital.
// State companies are not related parties of a state bank under BI rules, so the general limit applies.
const bmpkPct=h=>keyH(h)<19881027?0.5:0.2;
function bmpkRoom(b,a){ const used=a.loans.filter(l=>l.bk===b.id).reduce((s,l)=>s+l.bal,0); return Math.max(0,bmpkPct(S.h)*Math.max(0,equity(b))-used); }
// What a bank earns lending on the group's money each year, after the cost of bad loans and running the branches.
const lendOnRate=h=>Math.max(0,kmkRate(h)-savRate(h)-0.06)*0.7;
function groupFunds(b){ let f=0; for(const a of [S.P,...S.C]){ if(bankOf(a)===b&&a.cash>0) f+=a.cash; for(const d of a.deps) if(d.bk===b.id) f+=d.amt; } return f; }
function stateBankMonth(h){ for(const b of stateBanks()){ const f=groupFunds(b); if(f>0) bankGets(b,f*lendOnRate(h)/12); } }
// After a merger the accounts, loans and deposits follow the surviving bank.
function remapBank(fromId,toId){ for(const a of [S.P,...S.C]){ if(a.bk===fromId) a.bk=toId; for(const l of a.loans) if(l.bk===fromId) l.bk=toId; for(const d of a.deps) if(d.bk===fromId) d.bk=toId; } }

function setBank(a,id){
  if(id!=='X'&&!isBankCo(acct(id))) return 'Choose a state bank.';
  if(id===a.id) return 'A bank cannot be its own house bank.';
  a.bk=id; logm(`${acctName(a.id)} now banks with ${bankName(a)}. Existing loans and deposito stay where they were opened.`); return null;
}
function bankPanelHead(a){
  const b=bankOf(a), opts=[{id:'X',n:PRIV_BANK+' (private bank)'},...stateBanks().filter(x=>x!==a).map(x=>({id:x.id,n:coName(x)+' (state bank)'}))];
  return `<div class="fields" style="align-items:flex-end;margin-bottom:10px">
      <label class="f">House bank for ${esc(acctName(a.id))}<select data-chg="setbank">${opts.map(o=>`<option value="${o.id}" ${o.id===bankId(a)?'selected':''}>${esc(o.n)}</option>`).join('')}</select></label>
      ${stateBanks().length?`<label class="f">Move every state company to<select id="bk-all">${stateBanks().map(x=>`<option value="${x.id}">${esc(coName(x))}</option>`).join('')}</select></label><button class="btn sm" data-act="bankall">Apply</button>`:''}</div>
    <p class="note">${b?`${esc(coName(b))} is one of your state banks. Interest and fees paid here stay in the group, and the bank lends the money you park with it, earning about ${L(()=>pc(lendOnRate(S.h),1))} a year on it (${L(()=>rp(groupFunds(b)))} of group funds today). Group credit is priced ${pc(SB_DISC,1)} below market, up to the legal lending limit: ${L(()=>pc(bmpkPct(S.h),0))} of the bank's capital per borrower, ${L(()=>rp(bmpkRoom(b,a)))} still free for this account.`:`${PRIV_BANK} stands in for the private banks of the day. Interest it pays is a gain for the state, but the interest and fees you pay on its loans leave the group, and it lends your money on for its own profit.`}</p>`;
}
Object.assign(ACT,{
  bankall:()=>{ const id=document.getElementById('bk-all').value, b=acct(id); let n=0; for(const c of S.C){ if(c===b) continue; c.bk=id; n++; } logm(`${n} state companies now bank with ${coName(b)}.`,'good'); toast('House bank',`${n} companies moved to ${coName(b)}.`); render(); },
});
Object.assign(CHG,{ setbank:(d,el)=>{ const a=acct(S.sel.acct); if(err(setBank(a,el.value))) return; render(); } });
