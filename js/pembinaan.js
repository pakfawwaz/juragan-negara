'use strict';
/* ============================================================
   PEMBINAAN · one policy per size class for board appointments
   and team structure; any company can still be set by hand
   ============================================================ */
// 'bz' in a template stands for every business-line team the company needs (one per sector it runs).
const PB_TPL=[
  [{name:'Kantor Usaha',jobs:['acct','tax','sales','proc','bz']}],
  [{name:'Keuangan & SDM',jobs:['acct','tax','treasury','payroll','recruit']},
   {name:'Operasional & Pemasaran',jobs:['sales','proc','logi','qc','legal']},
   {name:'Bisnis',jobs:['bz']}],
  [{name:'Keuangan',jobs:['acct','tax','treasury','audit']},
   {name:'SDM',jobs:['payroll','recruit','ir']},
   {name:'Operasional',jobs:['proc','logi','qc','ga']},
   {name:'Pemasaran',jobs:['sales','brand']},
   {name:'Hukum & TI',jobs:['legal','regrep','it']},
   {name:'Bisnis',jobs:['bz']}],
  [{name:'Akuntansi & Pajak',jobs:['acct','tax']},
   {name:'Treasury & Risiko',jobs:['treasury','risk']},
   {name:'Audit Internal',jobs:['audit']},
   {name:'SDM',jobs:['payroll','recruit','ir']},
   {name:'Pengadaan & Logistik',jobs:['proc','logi']},
   {name:'Mutu & K3',jobs:['qc']},
   {name:'Pemasaran & Penjualan',jobs:['sales','brand']},
   {name:'Teknologi Informasi',jobs:['it']},
   {name:'Umum',jobs:['ga']},
   {name:'Hukum & Kepatuhan',jobs:['legal','regrep']},
   {name:'Sekretariat Perusahaan',jobs:['cs','csr','strategy']},
   {name:'Bisnis',jobs:['bz']}],
];
const pbDefault=()=>({cls:LEVELS.map((_,i)=>({ab:AB_DEF(),tm:{on:false,teams:PB_TPL[i].map(t=>({name:t.name,jobs:[...t.jobs]}))}}))});
const pbOf=c=>c.pb||(c.pb={board:'cls',teams:'cls'});
const PB=()=>S.pb||(S.pb=pbDefault());
const pbCls=c=>PB().cls[c.level||0];
const pbSkip=c=>c.form==='DP';
// Effective automatic-appointment setting: the class policy unless the company has its own.
const abOf=c=>pbSkip(c)||pbOf(c).board==='own'?(c.ab||AB_DEF()):pbCls(c).ab;
// Switch a company's board automation to its own settings, starting from the class policy.
function abOwn(c){ const P=pbOf(c); if(P.board!=='own'){ c.ab={...pbCls(c).ab}; P.board='own'; } return c.ab||(c.ab=AB_DEF()); }
// A hand edit to teams takes the company off the class template, but only while that template is in force.
function teamsTouched(c){ const P=pbOf(c); if(P.teams==='cls'&&!pbSkip(c)&&pbCls(c).tm.on){ P.teams='own'; logm(`${coName(c)} now keeps its own team structure; the Pembinaan template for Usaha ${SZ(c).n} no longer applies to it.`); } }
const pbJobName=j=>j==='bz'?'Business lines (one team per sector run)':JOBS[j].n;
const pbJobsAt=lv=>[...Object.keys(JOBS).filter(j=>!JOBS[j].sec&&JOBS[j].lv<=lv),'bz'];

// The teams the class template asks of this company: business lines become one team per sector it runs.
function pbWanted(c){
  const lv=c.level||0, bz=Object.keys(SECTORS).filter(k=>hasSec(c,k)).map(k=>'bz_'+k);
  const ts=pbCls(c).tm.teams.map(t=>({name:t.name,bz:t.jobs.includes('bz'),jobs:[...t.jobs.filter(j=>j!=='bz'&&JOBS[j]&&needJob(c,j)),...(t.jobs.includes('bz')?bz:[])]})).filter(t=>t.jobs.length).slice(0,DEPT_MAX[lv]);
  // A team that only runs business lines splits into one team per sector while team slots last.
  const out=[]; let free=DEPT_MAX[lv]-ts.length;
  for(const t of ts){ const solo=t.bz&&t.jobs.every(j=>JOBS[j].sec);
    if(solo&&t.jobs.length>1&&free>=t.jobs.length-1){ free-=t.jobs.length-1; for(const j of t.jobs) out.push({name:`${t.name} ${SECTORS[JOBS[j].sec].n.split(/[ ,&]/)[0]}`,jobs:[j]}); }
    else out.push({name:t.name,jobs:t.jobs}); }
  return out;
}
const sameJobs=(a,b)=>a.length===b.length&&a.every(j=>b.includes(j));
/* Outsourcing in a template: 'x:0..2' an outside vendor of that tier, 'g:best' the best group company with room,
   'g:<id>' that group company. Returns the offer to sign, or null to keep the contract in place. */
const pbOut=lv=>{ const T=PB().cls[lv].tm; return T.out||(T.out={}); };
function pbVendor(c,j,spec){
  const cur=(c.outs||{})[j];
  if(spec[0]==='x'){ const i=+spec.slice(2); return cur&&cur.v==='X'&&cur.m===VT[i].m?null:vendorOffers(c,j)[i]; }
  const grp=groupVendors(c,j).filter(o=>o.used<o.cap||(cur&&cur.v===o.v));
  if(spec==='g:best'&&cur&&cur.v!=='X'&&grp.some(o=>o.v===cur.v)) return null;
  const pick=spec==='g:best'?grp.sort((a,b)=>b.q-a.q)[0]:grp.find(o=>o.v===spec.slice(2));
  if(pick) return cur&&cur.v===pick.v?null:pick;
  // The chosen group company cannot take the job yet: keep any contract in place, else a Standard outside vendor.
  return cur?null:vendorOffers(c,j)[1];
}
function pbSpecName(spec){ if(spec[0]==='x') return `${VT[+spec.slice(2)].k} outside vendor`; if(spec==='g:best') return 'best group company with room'; const v=acct(spec.slice(2)); return v?coName(v):'a company no longer in the group'; }
function autoOuts(c){
  for(const [j,spec] of Object.entries(pbOut(c.level||0))){ if(!JOBS[j]||!needJob(c,j)) continue;
    const o=pbVendor(c,j,spec); if(!o) continue;
    const e=outsource(c,j,o); if(e&&(c.pbWarn??-Infinity)<S.h-24*180){ c.pbWarn=S.h; logm(`${coName(c)} · Pembinaan: ${e}`,'bad'); } }
}
// Monthly: bring the company's teams and outsourcing in line with the class template.
function autoTeams(c){
  if(pbSkip(c)||pbOf(c).teams!=='cls'||!pbCls(c).tm.on) return;
  autoOuts(c);
  const want=pbWanted(c), lc=s=>s.toLowerCase(), names=new Set(want.map(w=>lc(w.name))), covered=new Set([...want.flatMap(w=>w.jobs),...Object.keys(pbOut(c.level||0)).filter(j=>(c.outs||{})[j])]);
  const depts=c.depts||(c.depts=[]), byName=n=>depts.find(d=>lc(d.name)===lc(n));
  const extra=depts.filter(d=>!names.has(lc(d.name))), drop=extra.filter(d=>d.jobs.every(j=>covered.has(j)||!needJob(c,j)));
  const missing=want.filter(w=>!byName(w.name)), changed=want.filter(w=>{ const d=byName(w.name); return d&&!sameJobs(d.jobs,w.jobs); });
  if(!missing.length&&!changed.length&&!drop.length) return;
  const cost=missing.reduce((s,w)=>s+deptPlan(c,w.jobs).setup,0)+drop.reduce((s,d)=>s+2*(d.head?d.head.sal:0)+d.staff*d.staffSal,0);
  if(c.cash<cost){ if((c.pbWarn??-Infinity)<S.h-24*180){ c.pbWarn=S.h; logm(`${coName(c)} cannot yet afford the team structure set for Usaha ${SZ(c).n} in Pembinaan: about ${rp(cost)} in recruitment and severance, ${rp(c.cash)} available.`,'bad'); } return; }
  // Teams outside the template give up the jobs the template now covers; empty ones close.
  for(const d of extra) d.jobs=d.jobs.filter(j=>!covered.has(j));
  for(const d of drop) closeDept(c,d);
  for(const w of want){ const d=byName(w.name); if(d&&sameJobs(d.jobs,w.jobs)) continue; const e=saveDept(c,w.name,w.jobs,d||null); if(e&&(c.pbWarn??-Infinity)<S.h-24*180){ c.pbWarn=S.h; logm(`${coName(c)} · Pembinaan: ${e}`,'bad'); } }
  S.dirty=true;
}

/* ---------- Page */
function vPb(){
  const lv=clamp(+(S.sel.pbl??0),0,3), P=PB().cls[lv], Z=LEVELS[lv], A=P.ab, T=P.tm, cos=S.C.filter(c=>!pbSkip(c));
  const jobs=pbJobsAt(lv), OUT=pbOut(lv), teamOf=j=>T.teams.findIndex(t=>t.jobs.includes(j)), unassigned=jobs.filter(j=>teamOf(j)<0&&!OUT[j]);
  const jobSel=j=>{ const cur=OUT[j]?OUT[j]:teamOf(j)>=0?'t:'+teamOf(j):'', o=(v,l)=>`<option value="${v}" ${cur===v?'selected':''}>${esc(l)}</option>`, kind=OUTSRC[j]&&vendorKind(j);
    const vs=kind?S.C.filter(v=>v.units.some(u=>u.t===kind)):[];
    return `<select data-chg="pbjob" data-l="${lv}" data-j="${j}" aria-label="Who handles ${esc(pbJobName(j))}" style="width:auto;max-width:260px;padding:3px 6px;font-size:.8rem">${o('','Nobody (leave it)')}
      <optgroup label="Own team">${T.teams.map((t,i)=>o('t:'+i,t.name)).join('')}</optgroup>
      ${OUTSRC[j]?`<optgroup label="Outsource to an outside ${esc(OUTSRC[j][1])}">${VT.map((t,i)=>o('x:'+i,`${t.k} vendor`)).join('')}</optgroup>`:''}
      ${kind?`<optgroup label="Outsource to a group company (${esc(BIZ[kind].n)})">${o('g:best','Best group company with room')}${vs.map(v=>o('g:'+v.id,coName(v))).join('')}${OUT[j]&&OUT[j].startsWith('g:')&&OUT[j]!=='g:best'&&!vs.some(v=>'g:'+v.id===OUT[j])?o(OUT[j],pbSpecName(OUT[j])):''}</optgroup>`:''}</select>`; };
  const vendorsNow=[...new Set(Object.values(OUTSRC).map(x=>x[0]).filter(Boolean))].flatMap(kind=>S.C.filter(v=>v.units.some(u=>u.t===kind)).map(v=>`${coName(v)} (${BIZ[kind].n}, ${vendorUsed(v,kind)} of ${vendorCap(v,kind)} client jobs)`));
  const n=k=>cos.filter(c=>(c.level||0)===k).length;
  const modeSel=(c,k)=>`<select data-chg="pbmode" data-id="${c.id}" data-k="${k}" aria-label="${k==='board'?'Board':'Teams'} policy for ${esc(coName(c))}" style="width:auto;padding:3px 6px;font-size:.8rem"><option value="cls" ${pbOf(c)[k]==='cls'?'selected':''}>Class policy</option><option value="own" ${pbOf(c)[k]==='own'?'selected':''}>Own settings</option></select>`;
  return `<section class="panel"><div class="panel-h"><div><h2>Pembinaan Badan Usaha</h2><div class="note">One policy per size class for how boards are filled and how head offices are organised. Each company follows the policy for its class and moves to the next policy as it grows. Any company can be taken off the policy: its board automation in the table below, its teams and vendors by hand from its Organisation tab.</div></div></div>
  <div class="panel-b">
    <div class="acct-tabs" role="tablist" aria-label="Size class">${LEVELS.map((L,i)=>`<button role="tab" data-act="pbl" data-v="${i}" aria-pressed="${i===lv}">Usaha ${L.n} <span class="muted">· ${n(i)}</span></button>`).join('')}</div>

    <div class="eyebrow" style="margin-top:12px">Automatic appointments · Usaha ${Z.n}</div>
    <div class="fields" style="align-items:flex-end">
      <label class="check"><input type="checkbox" data-chg="pbab" data-l="${lv}" data-k="on" ${A.on?'checked':''}> Fill empty board seats automatically</label>
      <label class="f">Minimum record<select data-chg="pbab" data-l="${lv}" data-k="rec">${Object.entries(REC_N).map(([k,nm])=>`<option value="${k}" ${A.rec===k?'selected':''}>${nm}</option>`).join('')}</select></label>
      <label class="f">Professionals (%)<input type="number" data-chg="pbab" data-l="${lv}" data-k="pro" min="0" max="100" step="10" value="${A.pro}" style="width:90px"></label>
    </div>
    <p class="note">On the 1st of each month, empty seats up to half the class maximum (${Math.ceil(Z.dirs/2)} of ${Z.dirs} directors, ${Math.ceil(Z.koms/2)} of ${Z.koms} supervisors where the legal form has them) are filled from that month's candidates with at least the chosen record, keeping the board's professional share near the target. Political appointees fill in when no professional qualifies.</p>

    <div class="eyebrow" style="margin-top:12px">Team structure & outsourcing · Usaha ${Z.n} (up to ${DEPT_MAX[lv]} team${DEPT_MAX[lv]>1?'s':''}, led by a ${HEADT[lv].t})</div>
    <label class="check"><input type="checkbox" data-chg="pbtm" data-l="${lv}" ${T.on?'checked':''}> Set up and keep these teams and vendors automatically</label>
    <div class="grid3" style="margin-top:8px;align-items:start">
      <div class="rows">${T.teams.map((t,i)=>`<div class="row" style="gap:6px"><input type="text" data-chg="pbtname" data-l="${lv}" data-t="${i}" value="${esc(t.name)}" maxlength="40" aria-label="Team ${i+1} name" style="flex:1"><span class="muted" style="font-size:.78rem">${t.jobs.length} job${t.jobs.length===1?'':'s'}</span><button class="btn sm ghost" data-act="pbdel" data-l="${lv}" data-v="${i}" aria-label="Remove ${esc(t.name)}">✕</button></div>`).join('')||'<p class="note">No teams in this template.</p>'}
        <div class="btns">${T.teams.length<DEPT_MAX[lv]?`<button class="btn sm" data-act="pbadd" data-l="${lv}">Add a team</button>`:''}<button class="btn sm ghost" data-act="pbreset" data-l="${lv}">Restore the default</button></div>
      </div>
      <div class="tbl-wrap" style="grid-column:span 2"><table><thead><tr><th>Job</th><th>Area</th><th>Handled by</th></tr></thead><tbody>
        ${jobs.map(j=>`<tr><td>${esc(pbJobName(j))}${j!=='bz'&&JOBS[j].lv===lv&&lv?' <span class="chip acc">new at this size</span>':''}${OUT[j]?`<div class="muted" style="font-size:.75rem">Outsourced · ${esc(pbSpecName(OUT[j]))}</div>`:''}</td><td class="muted">${j==='bz'?JOB_FN.biz:JOB_FN[JOBS[j].fn]}</td><td>${jobSel(j)}</td></tr>`).join('')}
      </tbody></table></div>
    </div>
    <p class="note">Each month a company following this template gets the teams listed here, with jobs it does not need yet left out; the business-line team splits into one team per sector the company runs while slots last. Its other teams hand over the jobs the template covers and close once empty, with severance. A job set to a team is brought back in-house, ending any vendor contract; a job left to nobody is not touched. ${unassigned.length?`<b class="warn">${unassigned.length} job${unassigned.length>1?'s are':' is'} left to nobody.</b>`:''} Staff numbers are set by workload, as for any team.</p>
    <p class="note">Outsourcing: an outside vendor costs a monthly fee by company size and tier (Budget, Standard, Premium), with no head or staff to recruit. Payroll, recruitment, logistics and general affairs can go to a state company running a Jasa SDM & Alih Daya unit, and IT work to one running an IT consultancy, so the fee stays inside the group. A group company only takes jobs it has a team for (general affairs excepted) and only as many clients as its units can serve; until it can, the company keeps its current vendor or signs a Standard outside vendor. Accounting, tax, legal and audit work goes only to licensed outside firms. ${vendorsNow.length?`Group companies offering this work now: ${esc(vendorsNow.join('; '))}.`:'No state company in your group runs an outsourcing or IT consultancy unit yet.'}</p>
  </div></section>

  <section class="panel"><div class="panel-h"><div><h3>Companies</h3><div class="note">"Class policy" follows the settings above for the company's current size. "Own settings" leaves it as you run it. Hiring, dismissing or changing a team by hand on a company that follows an active template moves it to its own settings.</div></div>
    <div class="btns"><button class="btn sm" data-act="pball" data-v="cls">All follow class policy</button></div></div>
    <div class="panel-b">${cos.length?`<div class="tbl-wrap"><table><thead><tr><th>Company</th><th>Class</th><th>Board</th><th>Board seats</th><th>Teams</th><th class="n">Teams in use</th><th></th></tr></thead><tbody>
      ${cos.map(c=>{ const d=c.board.filter(b=>b.role==='dir').length, k=c.board.filter(b=>b.role==='kom').length, Zc=SZ(c), ab=abOf(c);
        return `<tr><td><b>${esc(coName(c))}</b><div class="muted" style="font-size:.75rem">${esc(FORMS[c.form]?FORMS[c.form].short:c.form)}</div></td><td>Usaha ${Zc.n}</td>
        <td>${modeSel(c,'board')}${pbOf(c).board==='own'?`<div style="display:flex;gap:6px;align-items:center;margin-top:4px;flex-wrap:wrap;font-size:.78rem"><label class="check"><input type="checkbox" data-chg="abon" data-id="${c.id}" ${ab.on?'checked':''}> auto</label><select data-chg="abrec" data-id="${c.id}" aria-label="Minimum record for ${esc(coName(c))}" style="width:auto;padding:2px 4px;font-size:.78rem">${Object.entries(REC_N).map(([k,nm])=>`<option value="${k}" ${ab.rec===k?'selected':''}>${nm}</option>`).join('')}</select><input type="number" data-chg="abpro" data-id="${c.id}" min="0" max="100" step="10" value="${ab.pro}" aria-label="Professionals (%) for ${esc(coName(c))}" style="width:64px;padding:2px 4px;font-size:.78rem">% pro</div>`:`<div class="muted" style="font-size:.75rem">${ab.on?`auto · ${REC_N[ab.rec].toLowerCase()} · ${ab.pro}% pro`:'by hand'}</div>`}</td>
        <td>${d}/${Zc.dirs} dir${hasSupervisors(c)?` · ${k}/${Zc.koms} sup`:''}</td>
        <td>${modeSel(c,'teams')}<div class="muted" style="font-size:.75rem">${pbOf(c).teams==='cls'&&pbCls(c).tm.on?'template':'by hand'}</div></td>
        <td class="n">${(c.depts||[]).length} / ${DEPT_MAX[c.level||0]}</td>
        <td><button class="btn sm" data-act="opencotab" data-id="${c.id}" data-v="org">Organisation</button></td></tr>`; }).join('')}
    </tbody></table></div>`:'<p class="note">You run no companies yet.</p>'}</div></section>`;
}

const pbL=d=>PB().cls[clamp(+d.l||0,0,3)];
Object.assign(ACT,{
  pbl:d=>{ S.sel.pbl=+d.v; render(); },
  pbfollow:d=>{ const c=acct(d.id); pbOf(c)[d.v]='cls'; logm(`${coName(c)} follows the Pembinaan policy for Usaha ${SZ(c).n} again (${d.v==='board'?'board appointments':'team structure'}).`); render(); },
  pbadd:d=>{ const lv=+d.l, T=pbL(d).tm; if(T.teams.length>=DEPT_MAX[lv]) return; T.teams.push({name:`Tim ${T.teams.length+1}`,jobs:[]}); render(); },
  pbdel:d=>{ pbL(d).tm.teams.splice(+d.v,1); render(); },
  pbreset:d=>{ const lv=+d.l; pbL(d).tm.teams=PB_TPL[lv].map(t=>({name:t.name,jobs:[...t.jobs]})); pbL(d).tm.out={}; render(); },
  pball:d=>{ for(const c of S.C){ const P=pbOf(c); P.board='cls'; P.teams='cls'; } logm('Every company now follows the Pembinaan policy for its size class.'); render(); },
});
Object.assign(CHG,{
  pbab:(d,el)=>{ const A=pbL(d).ab; if(d.k==='on'){ A.on=el.checked; logm(`Pembinaan: automatic board appointments for Usaha ${LEVELS[+d.l].n} ${el.checked?'on':'off'}.`); } else if(d.k==='rec') A.rec=el.value; else A.pro=clamp(Math.round(+el.value||0),0,100); render(); },
  pbtm:(d,el)=>{ pbL(d).tm.on=el.checked; logm(`Pembinaan: team template for Usaha ${LEVELS[+d.l].n} ${el.checked?'on; companies following it are reorganised on the 1st of next month':'off'}.`); render(); },
  pbtname:(d,el)=>{ const T=pbL(d).tm, t=T.teams[+d.t], v=el.value.trim(); if(!t) return; if(!v||T.teams.some((x,i)=>i!==+d.t&&x.name.toLowerCase()===v.toLowerCase())){ err(v?`Another team in this template is already called ${v}.`:'Give the team a name.'); render(); return; } t.name=v; render(); },
  pbjob:(d,el)=>{ const T=pbL(d).tm, O=pbOut(+d.l), v=el.value; for(const t of T.teams) t.jobs=t.jobs.filter(j=>j!==d.j); delete O[d.j];
    if(v.startsWith('t:')) T.teams[+v.slice(2)].jobs.push(d.j); else if(v) O[d.j]=v; render(); },
  pbmode:(d,el)=>{ const c=acct(d.id), P=pbOf(c); if(d.k==='board'&&el.value==='own') abOwn(c); else P[d.k]=el.value; render(); },
});
