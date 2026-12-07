'use strict';
/* ============================================================
   PORTFOLIO VIEW · companies grouped into clusters by sector,
   search and filters, a "needs attention" list and bulk actions
   ============================================================ */
const CLUSTERS=[...Object.keys(SECTORS),'dapen','other'];
const clusterName=k=>k==='dapen'?'Pension funds':k==='other'?'Holding and other':SECTORS[k].n;
// A company sits in the cluster of its top-level state parent, so subsidiaries stay with their group.
function rootOf(c){ let x=c; const seen=new Set(); while(x&&x.parent&&x.parent!=='P'&&acct(x.parent)&&!seen.has(x.id)){ seen.add(x.id); x=acct(x.parent); } return x||c; }
function clusterOf(c){ const r=rootOf(c); if(c.form==='DP'&&r===c) return 'dapen'; return r.units.length?(mainSec(r)||'other'):'other'; }
const lastNet=c=>{ const h=c.hist[c.hist.length-1]; return h?h.net:0; };
const pmnOpen=c=>S.pmn.find(p=>p.cid===c.id&&!p.end);

function attention(c){
  const out=[];
  if(c.cash<0) out.push({lvl:'bad',t:`Overdrawn ${rp(c.cash)}${c.negM?`, ${c.negM} month${c.negM>1?'s':''} running`:''}${c.form!=='UD'&&c.parent==='P'&&!c.tbk?' (forced restructuring after 24)':''}`,act:c.own.P>0&&!pmnOpen(c)?['opencotab','money','Propose PMN']:['openco','','Open']});
  if(c.rupsPend) out.push({lvl:'bad',t:`${meetName(c)} waiting for your vote`,act:['rups','','Vote']});
  if(kol(c)>=3) out.push({lvl:'bad',t:`Loan arrears: ${KOL[kol(c)]}`,act:['opencotab','money','Open']});
  if(c.form==='DP'&&(c.ratio??1)<0.9) out.push({lvl:'warn',t:`Pension fund only ${pc(c.ratio,0)} funded`,act:['openco','','Open']});
  const h3=c.hist.slice(-3); if(h3.length===3&&h3.every(x=>x.net<0)) out.push({lvl:'warn',t:'Losses three months running',act:['openco','','Open']});
  const bs=boardShort(c); if(bs){ const a=[]; if(bs.d<bs.mD) a.push(`${bs.d} of ${bs.mD} ${oldJawatan(c)?'in the leadership':'directors'}`); if(bs.k<bs.mK) a.push(`${bs.k} of ${bs.mK} ${komWord(c,true)}`);
    out.push({lvl:'warn',t:`Board too small for a Usaha ${bs.Z.n}: ${a.join(', ')}`,act:['opencotab','org','Appoint']}); }
  const idle=c.units.filter(u=>u.wait).length; if(idle) out.push({lvl:'warn',t:`${idle} unit${idle>1?'s':''} idle, waiting for cash`,act:['openco','','Open']});
  return out;
}
const needsAttn=c=>attention(c).length>0;
const attnText=c=>attention(c).map(a=>a.t).join(' · ');
const attnRow=(i,showName)=>`<div class="row"><span class="k"><span class="chip ${i.lvl==='bad'?'bad':'acc'}" style="margin-right:6px">${i.lvl==='bad'?'Urgent':'Watch'}</span>${showName?`<b>${esc(coName(i.c))}</b> · `:''}${esc(i.t)}</span><span class="v"><button class="btn sm" data-act="${i.act[0]}" data-id="${i.c.id}" data-v="${i.act[1]}">${i.act[2]}</button></span></div>`;
// The reasons a company is flagged, shown at the top of its own page.
function attnPanel(c){ const a=attention(c); if(!a.length) return '';
  return `<section class="panel"><div class="panel-h"><h3>Needs attention</h3><span class="eyebrow">${a.length} item${a.length===1?'':'s'}</span></div><div class="panel-b"><div class="rows">${a.map(x=>attnRow({c,...x},false)).join('')}</div></div></section>`; }
const CF={all:['All',()=>true],attn:['Needs attention',needsAttn],loss:['Losing money',c=>lastNet(c)<0],pmn:['PMN in progress',c=>!!pmnOpen(c)]};
const CS={name:['Name',(a,b)=>coName(a).localeCompare(coName(b))],equity:['Equity',(a,b)=>equity(b)-equity(a)],net:['Last month net',(a,b)=>lastNet(a)-lastNet(b)]};
const qMatch=(c,q)=>!q||coName(c).toLowerCase().includes(q.toLowerCase());

// Tree of one cluster: top-level companies sorted, their subsidiaries folded under them.
function clusterRows(key){
  const sort=CS[S.sel.cs||'name'][1], open=S.sel.open||(S.sel.open={}), rows=[];
  const walk=(c,depth,vis)=>{ const kids=S.C.filter(x=>x.parent===c.id).sort(sort); rows.push({c,depth,kids:kids.length,open:!!open[c.id],vis}); for(const k of kids) walk(k,depth+1,vis&&!!open[c.id]); };
  S.C.filter(c=>rootOf(c)===c&&clusterOf(c)===key).sort(sort).forEach(c=>walk(c,0,true));
  return rows;
}
function sidebar(selId){
  const f=S.sel.cf||'all', q=S.sel.q||'', flat=f!=='all'||!!q, cl=S.sel.cl||(S.sel.cl={});
  const sel=acct(selId); if(sel){ let p=sel.parent; const seen=new Set(); while(p&&p!=='P'&&!seen.has(p)){ seen.add(p); (S.sel.open||(S.sel.open={}))[p]=true; p=acct(p)?.parent; } cl[clusterOf(sel)]=true; }
  const attnN=S.C.filter(needsAttn).length;
  const item=r=>{ const x=r.c, show=flat?(CF[f][1](x)&&qMatch(x,q)):r.vis;
    return `<div class="pf-row" data-name="${esc(coName(x).toLowerCase())}" data-def="${r.vis?1:0}" data-f="${CF[f][1](x)?1:0}" style="display:${show?'flex':'none'};align-items:stretch">${r.kids&&!flat?`<button class="btn ghost sm" data-act="fold" data-id="${x.id}" aria-expanded="${r.open}" aria-label="${r.open?'Hide':'Show'} subsidiaries" style="margin-left:${r.depth*14}px;padding:0 6px;min-width:24px">${r.open?'▾':'▸'}</button>`:`<span style="display:inline-block;width:${flat?6:24+r.depth*14}px;flex:none"></span>`}<button class="co-item" data-act="openco" data-id="${x.id}" aria-current="${x.id===selId}" style="flex:1;min-width:0;padding-left:8px"><span class="nm">${esc(coName(x))}${r.kids&&!r.open&&!flat?` <span class="muted" style="font-size:.75rem">+${r.kids}</span>`:''}${needsAttn(x)?` <span class="chip bad" style="font-size:.68rem;padding:0 5px" title="${esc(attnText(x))}" aria-label="Needs attention: ${esc(attnText(x))}">!</span>`:''}</span>${f==='attn'&&needsAttn(x)?`<span class="sub down">${esc(attnText(x))}</span>`:`<span class="sub">${L(()=>'equity '+rp(equity(x))+' · '+(lastNet(x)<0?'':'+')+rp(lastNet(x)))}</span>`}</button></div>`; };
  const groups=CLUSTERS.map(k=>{ const rows=clusterRows(k); if(!rows.length) return '';
    const tops=rows.filter(r=>r.depth===0).map(r=>r.c), net=rows.reduce((s,r)=>s+lastNet(r.c),0), isOpen=flat||!!cl[k];
    const anyShown=!flat||rows.some(r=>CF[f][1](r.c)&&qMatch(r.c,q));
    return `<div class="pf-group" data-cl="${k}" style="display:${anyShown?'block':'none'};border-top:1px solid var(--line,rgba(0,0,0,.08));padding:4px 0">
      <button class="pf-head" data-act="ctog" data-v="${k}" aria-expanded="${isOpen}" style="display:flex;justify-content:space-between;width:100%;background:none;border:0;padding:6px 4px;cursor:pointer;font:inherit;color:inherit"><span><b>${isOpen?'▾':'▸'} ${esc(clusterName(k))}</b> <span class="muted">· ${tops.length}${rows.length>tops.length?` (+${rows.length-tops.length})`:''}</span></span><span class="${net<0?'down':'up'}" style="font-size:.8rem">${net<0?'':'+'}${rp(net)}</span></button>
      <div class="pf-body" data-def="${cl[k]?1:0}" style="display:${isOpen?'block':'none'}">${rows.map(item).join('')}</div></div>`; }).join('');
  return `<aside class="panel"><div class="panel-h"><h3>Portfolio</h3><button class="btn pri sm" data-act="found">Found</button></div>
    <div class="panel-b" style="display:flex;flex-direction:column;gap:8px">
      <button class="co-item" data-act="openport" aria-current="${selId==='PORT'}"><span class="nm">Portfolio overview</span><span class="sub">${S.C.length} companies${attnN?` · <span class="down">${attnN} need attention</span>`:''}</span></button>
      <input type="search" id="co-q" placeholder="Search companies" value="${esc(q)}" autocomplete="off">
      <div style="display:flex;flex-wrap:wrap;gap:6px">${Object.entries(CF).map(([k,[n]])=>`<button class="btn sm ${k===f?'pri':'ghost'}" data-act="cfilt" data-v="${k}">${n}${k==='attn'&&attnN?' '+attnN:''}</button>`).join('')}</div>
      <label class="f" style="font-size:.8rem">Sort by<select data-chg="csort">${Object.entries(CS).map(([k,[n]])=>`<option value="${k}" ${k===(S.sel.cs||'name')?'selected':''}>${n}</option>`).join('')}</select></label>
      <div class="co-list" id="pf-list">${groups}</div>
      <div class="btns"><button class="btn ghost sm" data-act="clall" data-v="1">Open all clusters</button><button class="btn ghost sm" data-act="clall" data-v="0">Close all</button></div>
    </div></aside>`;
}
// Searching filters the list in place, so typing never re-renders the page.
document.addEventListener('input',e=>{ if(e.target.id!=='co-q'||!S) return; const q=e.target.value.trim().toLowerCase(); S.sel.q=q; const f=S.sel.cf||'all', flat=f!=='all'||!!q;
  for(const g of document.querySelectorAll('#pf-list .pf-group')){ let any=false;
    for(const r of g.querySelectorAll('.pf-row')){ const show=flat?(r.dataset.f==='1'&&r.dataset.name.includes(q)):r.dataset.def==='1'; r.style.display=show?'flex':'none'; if(show) any=true; }
    const body=g.querySelector('.pf-body'); body.style.display=flat?'block':(body.dataset.def==='1'?'block':'none'); g.style.display=flat&&!any?'none':'block'; } });

function portfolioView(){
  const st=S.C.filter(c=>c.form!=='DP'&&rootOf(c).form!=='DP'), losing=S.C.filter(c=>lastNet(c)<0).length, pmnN=S.pmn.filter(p=>!p.end).length, meet=S.C.filter(c=>c.rupsPend).length;
  const items=S.C.flatMap(c=>attention(c).map(a=>({c,...a}))).sort((a,b)=>(a.lvl==='bad'?0:1)-(b.lvl==='bad'?0:1));
  const card=(l,v,cls)=>`<div class="panel" style="padding:10px 12px"><div class="eyebrow">${l}</div><div class="big ${cls||''}" style="font-size:1.5rem">${v}</div></div>`;
  const bulk=k=>`<div class="fields" style="align-items:flex-end">
      <label class="f" style="font-size:.8rem">Payout ratio at the annual meeting<select id="bp-${k}">${[0,0.25,0.5,0.75,1].map(v=>`<option value="${v}" ${v===0.5?'selected':''}>${pc(v,0)}</option>`).join('')}</select></label>
      <button class="btn sm" data-act="bulkpay" data-v="${k}">Apply to cluster</button>
      <button class="btn sm ghost" data-act="bulkumr" data-v="${k}">UMR raises: all on</button>
      <button class="btn sm ghost" data-act="bulkauto" data-v="${k}">Auto-approve meetings: all on</button>
      <button class="btn sm ghost" data-act="bulkab" data-v="${k}">Auto-appoint board: all on</button></div>`;
  const tables=CLUSTERS.map(k=>{ const rows=clusterRows(k); if(!rows.length) return ''; const cl=S.sel.pc||(S.sel.pc={}), open=!!cl[k];
    const eq=rows.filter(r=>r.depth===0).reduce((s,r)=>s+equity(r.c),0), net=rows.reduce((s,r)=>s+lastNet(r.c),0);
    return `<section class="panel"><div class="panel-h"><button data-act="pctog" data-v="${k}" style="background:none;border:0;font:inherit;color:inherit;cursor:pointer;padding:0"><h3>${open?'▾':'▸'} ${esc(clusterName(k))}</h3></button><span class="eyebrow">${rows.length} companies · equity ${rp(eq)} · last month <span class="${net<0?'down':'up'}">${net<0?'':'+'}${rp(net)}</span></span></div>
      ${open?`<div class="panel-b">${k!=='dapen'?bulk(k):''}<div class="tbl-wrap"><table><thead><tr><th>Company</th><th class="n">Cash</th><th class="n">Equity</th><th class="n">Last month net</th><th>Status</th></tr></thead><tbody>
      ${rows.map(({c,depth})=>{ const a=attention(c); return `<tr class="click" data-act="openco" data-id="${c.id}"><td style="padding-left:${8+depth*16}px">${depth?'↳ ':''}${esc(coName(c))}</td><td class="n ${c.cash<0?'down':''}">${rp(c.cash)}</td><td class="n">${rp(equity(c))}</td><td class="n ${cls(lastNet(c))}">${rp(lastNet(c))}</td><td>${a.length?a.map(x=>`<span class="chip ${x.lvl==='bad'?'bad':'acc'}" style="margin:1px 2px">${esc(x.t)}</span>`).join(''):pmnOpen(c)?'<span class="chip acc">PMN in progress</span>':'<span class="chip good">OK</span>'}</td></tr>`; }).join('')}
      </tbody></table></div></div>`:''}</section>`; }).join('');
  return `<section class="panel"><div class="panel-h"><h2>Portfolio overview</h2><span class="eyebrow">${fdate(S.h)}</span></div><div class="panel-b">
      <div class="grid3" style="grid-template-columns:repeat(4,minmax(0,1fr))">${card('State companies',st.length)}${card('Lost money last month',losing,losing?'down':'')}${card('PMN in the pipeline',pmnN)}${card('Meetings waiting',meet,meet?'down':'')}</div></div></section>
    <section class="panel"><div class="panel-h"><h3>Needs attention</h3><span class="eyebrow">${items.length} item${items.length===1?'':'s'}</span></div><div class="panel-b">
      ${items.length?`<div class="rows">${items.slice(0,25).map(i=>attnRow(i,true)).join('')}</div>${items.length>25?`<p class="note">And ${items.length-25} more. Use the Needs attention filter in the list.</p>`:''}`:'<p class="note">Nothing needs you right now.</p>'}
    </div></section>
    ${tables}`;
}
const clusterMembers=k=>clusterRows(k).map(r=>r.c).filter(c=>c.form!=='DP');
Object.assign(ACT,{
  openport:()=>{ S.sel.co='PORT'; S.tab='biz'; render(); window.scrollTo({top:0}); },
  opencotab:d=>{ S.sel.co=d.id; S.tab='biz'; if(d.v) S.sel.cotab=d.v; render(); window.scrollTo({top:0}); },
  cfilt:d=>{ S.sel.cf=d.v; render(); },
  ctog:d=>{ const cl=S.sel.cl||(S.sel.cl={}); cl[d.v]=!cl[d.v]; render(); },
  clall:d=>{ S.sel.cl={}; if(d.v==='1') for(const k of CLUSTERS) S.sel.cl[k]=true; render(); },
  pctog:d=>{ const cl=S.sel.pc||(S.sel.pc={}); cl[d.v]=!cl[d.v]; render(); },
  bulkpay:d=>{ const v=+document.getElementById('bp-'+d.v).value, cs=clusterMembers(d.v); for(const c of cs){ c.rups=c.rups||RUPS_DEF(); c.rups.pay=v; } logm(`Payout ratio set to ${pc(v,0)} for ${cs.length} companies in ${clusterName(d.v)}.`); toast('Cluster policy',`${clusterName(d.v)}: payout ${pc(v,0)}`); render(); },
  bulkumr:d=>{ const cs=clusterMembers(d.v); for(const c of cs) c.autoUMR=true; logm(`Automatic UMR raises switched on for ${cs.length} companies in ${clusterName(d.v)}.`); render(); },
  bulkab:d=>{ const cs=clusterMembers(d.v); for(const c of cs){ c.ab=c.ab||AB_DEF(); c.ab.on=true; } logm(`Automatic board appointments switched on for ${cs.length} companies in ${clusterName(d.v)}; each keeps its own minimum record and professional share (default: mixed references or better, 50%).`); render(); },
  bulkauto:d=>{ const cs=clusterMembers(d.v); for(const c of cs){ c.rups=c.rups||RUPS_DEF(); c.rups.auto=true; } logm(`Annual meetings approve automatically for ${cs.length} companies in ${clusterName(d.v)}.`); render(); },
});
Object.assign(CHG,{ csort:(d,el)=>{ S.sel.cs=el.value; render(); } });
