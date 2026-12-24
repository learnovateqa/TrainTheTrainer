{
const $=(s,r=document)=>r.querySelector(s), main=$('#main');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const clone=o=>JSON.parse(JSON.stringify(o));
const num=(v,a,b,d)=>{v=Math.round(Number(v));return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const KIND={open:'Open',input:'Input',practise:'Practise',check:'Check',break:'Break',close:'Close'};
const kindOf=k=>KIND[k]?k:'input';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

// ---- Storage: private database inside Claude, this browser's storage anywhere else ----
const LISTS=['progress','plans','teachbacks'], KEY='ttt-v1';
const S={progress:{},plans:{},teachbacks:{}};
let mode='loading', refs={}, answered=new Set(), curPlan=null, curBack=null, stale=false, dl=null, failed=false;
const dirty=new Set(), busy=new Set(), timers={};
const say=t=>{$('#status').textContent=t};
const stable=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:1)):x);
function save(list,id,now){
  const k=list+'/'+id; dirty.add(k);
  if(mode==='local'){try{localStorage.setItem(KEY,JSON.stringify(S));dirty.clear();say('Saved in this browser only.')}catch{say('This browser will not store your work. Copy anything you want to keep.')}return}
  if(mode==='db'){say('Saving…');clearTimeout(timers[k]);timers[k]=setTimeout(()=>push(k),now?0:600)}
}
async function push(k){
  const [list,id]=k.split('/');
  if(mode!=='db'||busy.has(k)||!dirty.has(k)||!answered.has(list))return;
  busy.add(k);dirty.delete(k);
  try{const d=S[list][id];d?await refs[list].doc(id).set(clone(d)):await refs[list].doc(id).delete();failed=false}
  catch(e){dirty.add(k);failed=true;
    if(e?.code==='unavailable'||e?.code==='resource_exhausted')timers[k]=setTimeout(()=>push(k),5000+Math.random()*3000)}
  busy.delete(k);
  if(failed)say('Your latest change is not saved. If this continues, ask the owner for Contributor access, and copy your work first.');
  else if(dirty.has(k))push(k);
  else if(!dirty.size&&!busy.size)say('Saved to your account. Only you can see your work.');
}
function flush(){for(const k of dirty)push(k)}
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>document.hidden&&flush());
function goLocal(){
  if(mode!=='loading')return;
  let old={};try{old=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
  for(const l of LISTS)for(const [id,d] of Object.entries(old[l]||{}))if(!dirty.has(l+'/'+id))S[l][id]=d;
  mode='local';LISTS.forEach(l=>answered.add(l));say('Your work is saved in this browser only.');
  if(dirty.size)save(...[...dirty][0].split('/'));render();
}
function receive(list,snap){
  const seen=new Set();let ch=false;
  for(const d of snap.docs){seen.add(d.id);const k=list+'/'+d.id;
    if(dirty.has(k)||busy.has(k)){ // edited before the first read: keep both sides
      if(list==='progress'&&!answered.has(list))S[list][d.id]={...clone(d.data()),...S[list][d.id]};continue}
    if(stable(S[list][d.id])!==stable(d.data())){S[list][d.id]=clone(d.data());ch=true}}
  for(const id of Object.keys(S[list]))if(!seen.has(id)&&!dirty.has(list+'/'+id)&&!busy.has(list+'/'+id)&&!snap.metadata.fromCache){delete S[list][id];ch=true}
  if(!snap.metadata.fromCache&&!answered.has(list)){answered.add(list);ch=true;
    if(answered.size===LISTS.length){say('Saved to your account. Only you can see your work.');flush()}}
  if(ch)refresh();
}
function refresh(){const a=document.activeElement;if(a&&main.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))stale=true;else render()}
main.addEventListener('focusout',()=>setTimeout(()=>{const a=document.activeElement;if(stale&&!(main.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))){stale=false;render()}}));
async function connect(){
  if(!window.claude?.use)return goLocal();
  window.claude.use('downloads').then(d=>{dl=d;if(d)refresh()}).catch(()=>{});
  try{
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
    const id=db&&user?await user.id():null;
    if(!id)return goLocal();
    mode='db';
    const slow=setTimeout(()=>{if(answered.size<LISTS.length)say('Still trying to reach your saved work. New changes will be saved once it answers.')},10000);
    for(const l of LISTS){refs[l]=db.collection('data/users/'+id+'/lists/'+l);
      refs[l].onSnapshot(s=>receive(l,s),()=>{clearTimeout(slow);failed=true;say('Lost the connection to your saved work. Reopen the page to continue saving.')})}
  }catch{goLocal()}
}

// ---- Undo ----
let undoFn=null,tt;
function toast(t,fn){$('#toast span').textContent=t;undoFn=fn;$('#undo').hidden=!fn;$('#toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('#toast').hidden=true,7000)}
$('#undo').onclick=()=>{undoFn?.();$('#toast').hidden=true};
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copied.')}catch{toast('Copying was blocked by the browser.')}}
async function download(filename,data){try{await dl.save({filename,data});}catch(e){if(e?.code!=='declined')toast('The file could not be saved here.')}}

// ---- Course ----
const prog=id=>S.progress[id]||{};
const right=m=>m.quiz.filter((q,i)=>prog(m.id)['a'+i]===q[2]).length;
const done=m=>right(m)===m.quiz.length;
const tick=on=>`<svg class="tick" viewBox="0 0 32 32" role="img" aria-label="${on?'Complete':'Not complete'}">${on?'<path d="M6 17l7 7L27 6"/>':''}</svg>`;
const SCENE=`<svg viewBox="0 0 640 430" role="img" aria-label="A smiling trainer points to a flipchart showing the cycle hook, input, practise and check, while three participants listen and one raises a hand">
<defs><linearGradient id="gSkin" x1="0" x2="1"><stop offset="0" stop-color="#b9744a"/><stop offset="1" stop-color="#a3603a"/></linearGradient><linearGradient id="gCoat" x1="0" x2="1"><stop offset="0" stop-color="#3553ee"/><stop offset="1" stop-color="#2039c4"/></linearGradient></defs>
<path d="M0 346H1600V430H0Z" fill="#eba62a"/><path d="M0 346H1600V352H0Z" fill="#c98512"/>
<path d="M22 26h124v128H22z" fill="#fff0b0"/><path d="M22 154L146 40V26H92L22 92Z" fill="#fff9de"/><path d="M81 26h6v128h-6zM22 86h124v6H22z" fill="#e9b93a"/><path d="M14 154h140v9H14z" fill="#c98512"/>
<ellipse cx="438" cy="366" rx="150" ry="10" fill="#c07f12"/><ellipse cx="212" cy="376" rx="66" ry="9" fill="#c07f12"/>
<path d="M330 290L306 364M546 290L570 364M438 290V356" stroke="#7b4a12" stroke-width="9" stroke-linecap="round"/>
<path d="M318 36H572V288Q520 298 448 291T318 294Z" fill="#c98512"/><path d="M310 28H564V280Q506 288 436 282T310 286Z" fill="#fff"/><path d="M310 264Q376 274 436 268T564 258V280Q506 288 436 282T310 286Z" fill="#e8e6ee"/><rect x="302" y="17" width="270" height="17" rx="4" fill="#1d1b2e"/><path d="M340 17v-7h12v7M522 17v-7h12v7" fill="#1d1b2e"/>
<g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M400 86Q436 64 472 82M461 69l12 13-17 4" stroke="#2340d9"/><path d="M526 122Q538 152 524 184M514 172l9 14 13-10" stroke="#c9252d"/><path d="M476 230Q440 246 406 230M416 222l-12 8 9 13" stroke="#19703f"/><path d="M372 186Q360 154 372 124M362 136l11-14 9 14" stroke="#1d1b2e"/></g>
<g font-family="Shantell Sans,cursive" font-weight="700" font-size="25" text-anchor="middle"><text x="366" y="109" fill="#1d1b2e">Hook</text><text x="516" y="109" fill="#2340d9">Input</text><text x="503" y="218" fill="#c9252d">Practise</text><text x="370" y="218" fill="#19703f">Check</text></g>
<path d="M174 284H250L246 374H219L213 312L203 374H176Z" fill="#2b2940"/><path d="M213 312L219 374H246L250 284H226Z" fill="#1d1b2e"/>
<path d="M174 372h30v7h-39q0-6 9-7zM219 372h27q12 2 13 7h-40z" fill="#fff"/>
<path d="M188 180Q206 172 230 180L240 290H182Z" fill="#fff"/><path d="M200 178L212 196L224 178L223 148H202Z" fill="url(#gSkin)"/><path d="M202 158Q214 172 223 160V170Q212 182 202 170Z" fill="#8a4d2c"/>
<path d="M198 172L188 180L204 206L212 194ZM226 172L236 180L220 206L212 194Z" fill="#fff" stroke="#d8d5e2" stroke-width="1.5"/>
<path d="M192 174Q166 180 162 204L168 304Q186 310 201 304L206 226Z" fill="url(#gCoat)"/><path d="M232 174Q258 180 262 204L256 304Q238 310 224 304L218 226Z" fill="#2039c4"/>
<path d="M192 174L184 204L194 209L190 216L206 238L200 200ZM232 174L240 204L230 209L234 216L218 238L224 200Z" fill="#1a2fa3"/>
<path d="M197 192Q202 232 212 246Q222 232 227 192" fill="none" stroke="#c9252d" stroke-width="3"/><rect x="201" y="244" width="22" height="29" rx="3" fill="#fff" stroke="#c9252d" stroke-width="2.5"/><circle cx="212" cy="254" r="4" fill="#a3603a"/><path d="M206 266h12" stroke="#1d1b2e" stroke-width="2.5"/>
<path d="M244 178Q264 182 278 200L322 172L332 188L288 226Q276 234 264 224L246 208Z" fill="#2844d8"/><path d="M288 226L332 188L328 181L284 214Q274 222 262 212L246 200V208L264 224Q276 234 288 226Z" fill="#1a2fa3"/><path d="M321 171l5-4 12 17-6 6z" fill="#fff"/>
<path d="M327 168Q331 157 343 156L352 155Q357 156 354 160L346 163L358 163Q362 166 357 169L349 171Q352 174 348 177L338 184Z" fill="#b06c43"/><path d="M340 170L364 146" stroke="#1d1b2e" stroke-width="7" stroke-linecap="round"/><path d="M359 151L365 145" stroke="#c9252d" stroke-width="8" stroke-linecap="round"/><path d="M345 163l11 1M345 170l10-1" stroke="#8a4d2c" stroke-width="1.8" stroke-linecap="round"/>
<path d="M142 226l44-10 12 50-44 10z" fill="#1d1b2e"/><path d="M147 229l36-8 10 41-36 8z" fill="#fff"/><path d="M154 236l22-5M156 244l24-5M158 252l16-4" stroke="#8fa2ff" stroke-width="3" stroke-linecap="round"/>
<path d="M176 180Q160 184 152 204L136 246Q132 262 146 270L174 280L180 262L157 249L178 214Z" fill="#3553ee"/><path d="M146 270L174 280L180 262L172 257L168 268L142 258Q140 266 146 270Z" fill="#2039c4"/><path d="M175 261l6 2-6 18-6-2z" fill="#fff"/><path d="M180 264Q190 260 197 264Q201 268 196 270Q201 273 196 276Q198 281 191 283Q182 285 175 280Z" fill="#b06c43"/>
<path d="M180 118Q168 66 204 58Q250 46 254 92Q256 110 248 124L184 132Z" fill="#241f33"/>
<ellipse cx="184" cy="124" rx="7" ry="10" fill="#a3603a"/><path d="M186 98Q188 78 216 78Q244 78 247 102Q249 126 241 144Q231 163 217 163Q202 163 192 146Q185 130 186 98Z" fill="url(#gSkin)"/>
<path d="M183 122Q178 92 194 82Q206 100 236 90Q246 94 248 112Q258 82 240 66Q222 50 200 60Q172 72 178 112Z" fill="#241f33"/><path d="M196 70Q212 58 232 68" fill="none" stroke="#4a4260" stroke-width="4" stroke-linecap="round"/>
<path d="M199 109q7-5 14-1M225 108q7-4 13 1" fill="none" stroke="#241f33" stroke-width="3.2" stroke-linecap="round"/>
<ellipse cx="207" cy="120" rx="5.5" ry="4.6" fill="#fff"/><ellipse cx="231" cy="120" rx="5.5" ry="4.6" fill="#fff"/><circle cx="208.500" cy="120" r="3.300" fill="#1d1b2e"/><circle cx="232.500" cy="120" r="3.300" fill="#1d1b2e"/><circle cx="209.700" cy="118.700" r="1" fill="#fff"/><circle cx="233.700" cy="118.700" r="1" fill="#fff"/>
<path d="M220 122l3 11q-2 3-6 2" fill="none" stroke="#7d4425" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M205 141Q219 146 233 140Q230 154 219 154Q208 154 205 141Z" fill="#7a2323"/><path d="M207 142.500Q219 146.500 231 141.500L229 146Q219 149 209 146.500Z" fill="#fff"/><ellipse cx="199" cy="135" rx="6" ry="4" fill="#d5714f" opacity=".45"/><ellipse cx="239" cy="134" rx="4.500" ry="4" fill="#d5714f" opacity=".45"/>
<path d="M4 430Q2 372 36 362L62 354H88L114 362Q146 372 146 430Z" fill="#d8323a"/><path d="M100 358L114 362Q146 372 146 430H118Q124 388 100 358Z" fill="#a91d25"/><path d="M60 336h30v20q-15 12-30 0z" fill="#e0a67c"/><path d="M58 353q17 14 34 0v7q-17 12-34 0z" fill="#fff"/><ellipse cx="46" cy="318" rx="6" ry="9" fill="#e0a67c"/><ellipse cx="104" cy="318" rx="6" ry="9" fill="#e0a67c"/><path d="M47 320Q40 276 75 274Q110 276 103 320Q100 342 88 345H62Q50 342 47 320Z" fill="#3a2a25"/><path d="M62 284Q76 276 90 286" fill="none" stroke="#634a40" stroke-width="4" stroke-linecap="round"/>
<path d="M258 430Q258 380 290 370L316 363H344L370 370Q402 380 402 430Z" fill="#fff"/><path d="M356 366L370 370Q402 380 402 430H374Q378 392 356 366Z" fill="#dcd8e6"/><path d="M317 346h26v20q-13 10-26 0z" fill="#7a4326"/><circle cx="330" cy="289" r="17" fill="#17141f"/><path d="M319 301q11 6 22 0v7h-22z" fill="#ff8a5c"/><path d="M299 332Q298 301 330 300Q362 301 361 332Q358 355 330 356Q302 355 299 332Z" fill="#17141f"/><path d="M308 322Q316 310 328 308M352 322Q344 310 332 308" fill="none" stroke="#3b3550" stroke-width="3" stroke-linecap="round"/><ellipse cx="299" cy="334" rx="4" ry="8" fill="#7a4326"/><ellipse cx="361" cy="334" rx="4" ry="8" fill="#7a4326"/><circle cx="298" cy="344" r="3.500" fill="#ffd23f"/><circle cx="362" cy="344" r="3.500" fill="#ffd23f"/>
<path d="M578 372Q596 350 594 302L616 300Q624 364 602 400Z" fill="#19703f"/><path d="M593 304h24v-8h-24z" fill="#fff"/><path d="M596 297Q592 278 594 264Q597 260 599 265L601 274V254Q604 249 607 254L608 273L611 256Q615 252 617 257L615 275L620 266Q625 264 624 270Q620 288 615 297Z" fill="#c98a62"/>
<path d="M474 430Q474 378 508 368L532 361H562L588 368Q620 378 622 430Z" fill="#1f8049"/><path d="M572 364L588 368Q620 378 622 430H594Q598 390 572 364Z" fill="#125532"/>
<path d="M504 326Q500 280 547 278Q594 280 590 326Q590 366 582 380Q548 394 512 380Q504 366 504 326Z" fill="#8a3f1d"/><path d="M522 300Q514 340 522 374M546 294V380M570 300Q580 340 572 374" fill="none" stroke="#a9552b" stroke-width="3.500" stroke-linecap="round"/><path d="M580 330Q588 354 580 380L566 385Q580 356 580 330Z" fill="#6b2e13"/>
</svg>`;
function course(){
  const n=MODULES.filter(done).length,next=MODULES.find(m=>!done(m)),all=n===MODULES.length;
  return `<section class="band wall hero"><div><h1>Learn to run training that people use</h1><p>A three-day course: learn the skills, plan a session, then teach it and get feedback. Also called training of trainers (TOT).</p>
  <div class="row"><a class="btn" href="#${all?'planner':'module-'+next.id}">${all?'Plan a session':(n?'Continue: ':'Start: ')+next.title}</a></div></div>${SCENE}</section>
  <section class="band path"><h2>From course to real session</h2><div class="steps">${steps(n)}</div></section>
  <section class="band" style="padding-top:0"><div class="head"><h2 style="margin:0">${n} of ${MODULES.length} modules complete</h2><span class="note">Three days, 2 hours a day</span></div>
  <div class="days">${DAYS.map((d,i)=>`<div class="day"><h3>${d.name}</h3>${strip(d.blocks.map(([title,min,kind])=>({title,min,kind})))}<ul class="mods">${d.modules.map(id=>MODULES.find(m=>m.id===id)).map(m=>`<li><a href="#module-${m.id}">${tick(done(m))}<div><h3>${m.title}</h3><p>${m.out}</p></div><span>${m.min} min</span></a></li>`).join('')}${i===2?`<li><a href="#teachback">${tick(Object.values(S.teachbacks).some(x=>score(x).n===RUBRIC.length))}<div><h3>Teach-back</h3><p>Teach for 10 minutes, then get 5 minutes of feedback.</p></div><span>15 min each</span></a></li>`:''}</ul><p><strong>Before class:</strong> ${d.modules.reduce((n,id)=>n+MODULES.find(m=>m.id===id).min,0)} minutes in the app. ${d.end}</p><button data-a="day" data-i="${i}">Open day ${i+1} schedule</button></div>`).join('')}</div>
  <p class="note" style="margin:24px 0 0">Read the modules and take the quizzes before class, so the 2 hours together are for practice. Day 3 has room for four teach-backs. With more people, run groups of four at the same time.</p></section>
  <section class="band tint"><h2>Optional practice day</h2><p>About a week after day 3, teach a real session while someone observes. Then get feedback and try the weak part again. Allow 3 hours 15 minutes for one person.</p><button data-a="day" data-i="3">Open practice day schedule</button></section>
  ${n?`<section class="band tint"><h2>Quick review</h2><p>Up to five questions from the modules you finished. Try it at the start of the next day, and again a week after the course.${prog('review').date?` Last time: ${esc(prog('review').score)} of ${esc(prog('review').of)} on ${esc(prog('review').date)}.`:''}</p><a class="btn pri" href="#review">Start review</a></section>`:''}
  ${all?`<section class="band"><h2>You finished the course</h2><p>Write your name to make a completion record. It lists the modules you completed; it is not an accredited qualification.</p><div class="row"><input id="cname" aria-label="Your name" placeholder="Your name" style="max-width:320px"><button class="pri" data-a="${dl?'cert':'certcopy'}">${dl?'Download record':'Copy record'}</button></div></section>`:''}`;
}
function steps(n){
  const p=plan(),b=back(),pn=Object.keys(S.plans).length,bn=Object.keys(S.teachbacks).length;
  return [['course','Learn',n===MODULES.length?'All modules complete':n+' of '+MODULES.length+' modules done',MODULES.find(m=>!done(m))],
   ['planner','Plan',pn?`${pn} ${pn===1?'plan':'plans'}, open: ${p.name||'Untitled plan'}`:'Build a timed session'],
   ['live','Run',p?.blocks.length?'Time each block as you teach':'Needs a plan first'],
   ['teachback','Improve',bn?`${bn} scored, open: ${b.who||'Unnamed'}`:'Score a practice session']]
  .map(([h,t,d,m])=>`<a href="#${m?'module-'+m.id:h==='course'?'review':h}"><h3>${t}</h3><span>${esc(d)}</span></a>`).join('');
}
// Outcome checks are hints from simple word matching, not a judgement.
const VAGUE=/\b(understand|know|learn|appreciate|be aware|become familiar|be familiar|grasp|realise|realize)\b/i;
const CHECKS=[['An action you can watch',s=>s.trim().split(/\s+/).length>1&&!VAGUE.test(s),'Replace words like “understand” or “know” with something people do.'],
 ['A condition',s=>/\b(using|given|with|from|after|during|when|without)\b/i.test(s),'Say what they have to hand, such as “using the checklist”.'],
 ['A standard',s=>/\d|\b(no|without|within|correctly|accurately|all|every|at least|error-free|one|two|three|four|five|ten)\b/i.test(s),'Say how well, such as “with no missing fields”.']];
const hints=s=>s.trim()?`<ul class="chk">${CHECKS.map(([n,f,h])=>{const ok=f(s);return `<li class="${ok?'good':''}">${ok?'Found: '+n.toLowerCase():`<b>${n}?</b> ${h}`}</li>`}).join('')}</ul>`:'';
const built=()=>{const o=prog('outcomes'),t=v=>(v||'').trim().replace(/[.,]$/,'');const s=[t(o.b1),[t(o.b0),t(o.b2)].filter(Boolean).join(' ')].filter(Boolean).join(', ');return s?s[0].toUpperCase()+s.slice(1):''};
const builtView=()=>built()?`<p class="big">${esc(built())}.</p>${hints(built())}<button data-a="usegoal" class="pri">Use in my plan</button>`:'<p class="note">Your outcome appears here as you type.</p>';
const builder=()=>{const o=prog('outcomes');return `<section class="band"><h2>Build an outcome</h2><div class="three">${[['Condition','Using the price list'],['Action','build a customer quote'],['Standard','with no errors in ten minutes']].map(([l,ph],k)=>{const i=[1,0,2][k];return `<label>${l}<input id="b${i}" data-o="${i}" value="${esc(o['b'+i])}" placeholder="${ph}"></label>`}).join('')}</div><div id="built">${builtView()}</div></section>`};

// ---- Quick review ----
let V={qs:[],ans:[]};
const shuffle=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
function newReview(){V={qs:shuffle(MODULES.filter(done).flatMap(m=>m.quiz.map((q,j)=>[m.id,j]))).slice(0,5).map(([m,j])=>[m,j,shuffle([0,1,2])]),ans:[]}}
function review(){
  if(!MODULES.some(done))return `<section class="band wall"><h1>Quick review</h1><p>${answered.has('progress')?'Finish one module first, then come back to test your memory.':'Loading your progress…'}</p><a class="btn" href="#course">Go to the course</a></section>`;
  if(!V.qs.length)newReview();
  const i=V.ans.length,mod=id=>MODULES.find(m=>m.id===id),ok=k=>V.ans[k]===mod(V.qs[k][0]).quiz[V.qs[k][1]][2],pts=V.ans.filter((_,k)=>ok(k)).length;
  const top=t=>`<section class="band wall"><h1>Quick review</h1><p style="margin:0">${t}</p></section>`;
  if(V.end){const miss=[...new Set(V.qs.filter((_,k)=>!ok(k)).map(q=>q[0]))];return top(`${pts} of ${V.qs.length} correct from memory.`)+`<section class="band">${miss.length?`<h2>Worth another look</h2><ul class="tips">${miss.map(x=>`<li><a href="#module-${x}">${mod(x).title}</a></li>`).join('')}</ul>`:'<h2>Everything stuck</h2><p>Try again in a week to keep it that way.</p>'}<div class="row"><button class="pri" data-a="again">Review again</button><a class="btn" href="#course">Back to the course</a></div></section>`}
  const shown=V.show?i-1:i,[id,j,ord]=V.qs[shown],q=mod(id).quiz[j],a=V.show?V.ans[shown]:null;
  return top(`Question ${shown+1} of ${V.qs.length}. Answer without looking back.`)+`<section class="band"><h2>${q[0]}</h2>${ord.map(k=>`<button class="opt ans ${a!==null?(k===q[2]?'right':k===a?'wrong':''):''}" id="v${k}" data-a="answer" data-i="${k}" ${a!==null?'disabled':''}>${q[1][k]}</button>`).join('')}
  ${a!==null?`<p class="${a===q[2]?'good':'bad'}" role="status">${a===q[2]?'Correct.':'Not quite. The right answer is outlined in green.'}</p><p>${q[3]}</p><button class="pri" id="vnext" data-a="nextq">${i===V.qs.length?'See my result':'Next question'}</button>`:''}</section>`;
}
function moduleView(m){
  const i=MODULES.indexOf(m),nx=MODULES[i+1];
  return `<section class="band wall"><p style="margin-bottom:6px"><a href="#course">All modules</a></p><h1>${m.title}</h1><p style="margin:0">By the end you can: ${m.out[0].toLowerCase()+m.out.slice(1)}</p></section>
  <div class="band lesson"><article>${m.body.map(([h,t])=>`<section><h2>${h}</h2><p>${t}</p></section>`).join('')}</article><aside class="sheet" aria-label="Key points">${m.sheet.map(s=>`<div>${s}</div>`).join('')}</aside></div>
  ${m.id==='outcomes'?builder():''}<section class="band tint"><h2>Try it</h2><label for="note" style="max-width:68ch;font-size:17px;margin-bottom:10px">${m.task}</label><textarea id="note" data-m="${m.id}" style="max-width:760px" placeholder="Write your answer. Only you can see it.">${esc(prog(m.id).note)}</textarea></section>
  <section class="band"><h2>Check yourself</h2>${m.quiz.map((q,j)=>{const a=prog(m.id)['a'+j],has=typeof a==='number',ok=a===q[2];
    return `<fieldset><legend>${q[0]}</legend>${q[1].map((o,k)=>`<label class="opt ${a===k?(ok?'right':'wrong'):''}"><input type="radio" id="q${j}-${k}" name="q${j}" data-q="${j}" data-m="${m.id}" value="${k}" ${a===k?'checked':''}>${o}</label>`).join('')}
    ${has?`<p class="${ok?'good':'bad'}" role="status">${ok?'Correct. '+q[3]:'Not this one. Try another answer.'}</p>`:''}</fieldset>`}).join('')}
  <div class="row"><strong>${done(m)?'Module complete.':right(m)+' of '+m.quiz.length+' correct. Get all three to complete the module.'}</strong></div>
  <div class="row" style="margin-top:18px">${nx?`<a class="btn ${done(m)?'pri':''}" href="#module-${nx.id}">Next: ${nx.title}</a>`:'<a class="btn pri" href="#planner">Plan a session</a>'}<a class="btn" href="#course">All modules</a></div></section>`;
}

// ---- Planner ----
const byNew=l=>Object.entries(S[l]).sort((a,b)=>(b[1].created||0)-(a[1].created||0));
const total=p=>(p.blocks||[]).reduce((a,b)=>a+(b.min||0),0);
const hm=n=>n<60?n+' min':Math.floor(n/60)+' h'+(n%60?' '+n%60+' min':'');
const clock=(s,add)=>{const [h,m]=(/^\d\d:\d\d$/.test(s)?s:'09:00').split(':').map(Number),t=(h*60+m+add)%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
const strip=(bs,names)=>`<div class="bar" aria-hidden="true">${bs.map(b=>`<div style="flex:${b.min||0} 1 0;padding-inline:${names&&b.min/(bs.reduce((a,x)=>a+x.min,0)||1)>.07?8:0}px;background:var(--${kindOf(b.kind)})">${names&&b.min/(bs.reduce((a,x)=>a+x.min,0)||1)>.07?`<span>${esc(b.title)}</span>`:''}</div>`).join('')}</div>`;
const ICON={up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',dup:'<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>',del:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'};
const ib=(a,i,l,off)=>`<button type="button" data-a="${a}" data-i="${i}" aria-label="${esc(l)}" title="${esc(l)}" ${off?'disabled':''}><svg viewBox="0 0 24 24">${ICON[a]}</svg></button>`;
function addPlan(t){const id=uid();S.plans[id]={name:t.name,target:t.target,start:'09:00',goal:t.goal||'',...(t.id&&{day:t.id}),created:Date.now(),blocks:t.blocks.map(([title,min,kind])=>({title,min,kind}))};curPlan=id;save('plans',id,1);return id}
const plan=()=>{if(!S.plans[curPlan])curPlan=byNew('plans')[0]?.[0]??null;return S.plans[curPlan]};
function summary(p){
  const T=total(p),work=p.blocks.filter(b=>b.kind!=='break').reduce((a,b)=>a+b.min,0),act=p.blocks.filter(b=>/practise|check/.test(b.kind)).reduce((a,b)=>a+b.min,0),pc=work?Math.round(act/work*100):0,d=T-p.target,tips=[];
  if(d>0)tips.push(`You are ${hm(d)} over. Shorten input before you shorten practice.`);if(d<0)tips.push(`You have ${hm(-d)} left to plan.`);
  if(work&&pc<50)tips.push('Practice and checks take less than half the working time. Swap some input for something people do.');
  p.blocks.filter(b=>b.kind==='input'&&b.min>15).forEach(b=>tips.push(`“${b.title||'Untitled'}” is ${b.min} minutes of input. Split it with a short task.`));
  let run=0,far=0;p.blocks.forEach(b=>{run=b.kind==='break'&&b.min>=5?0:run+b.min;far=Math.max(far,run)});if(far>90)tips.push(`People work for ${hm(far)} without a break. Add one within 90 minutes.`);
  if(p.blocks.length&&!p.blocks.some(b=>b.kind==='check'))tips.push('Nothing checks whether people can do it. Add a check.');
  if(p.blocks.length&&p.blocks.at(-1).kind!=='close')tips.push('End with a close, so people leave with an action.');
  if(!p.goal)tips.push('Write the outcome first. It decides what stays in the plan.');
  return `${p.blocks.length?strip(p.blocks,1):''}<div class="key">${Object.keys(KIND).map(k=>[k,p.blocks.filter(b=>kindOf(b.kind)===k).reduce((a,b)=>a+b.min,0)]).filter(x=>x[1]).map(([k,n])=>`<span><i class="dot" style="background:var(--${k})"></i>${KIND[k]} <b>${hm(n)}</b></span>`).join('')}</div>
  <p><strong>${hm(T)} planned of ${hm(p.target)}. ${pc}% of working time is practice or checks.</strong></p>${tips.length?`<ul class="tips">${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'<p class="good">The plan fits the time and has enough practice.</p>'}`;
}
function planner(){
  if(!answered.has('plans')&&!Object.keys(S.plans).length)return `<section class="band wall"><h1>Session planner</h1><p>Loading your plans…</p></section>`;
  const p=plan(),card=(t,a,i)=>`<button data-a="${a}" data-i="${i}"><h3>${t.name}</h3>${strip(t.blocks.map(([title,min,kind])=>({title,min,kind})))}<span class="note">${hm(t.target)}, ${t.blocks.length} blocks</span></button>`,tpl=`<h3>The three-day course</h3><div class="pick">${DAYS.map((t,i)=>card(t,'day',i)).join('')}</div><h3 style="margin-top:26px">Other sessions</h3><div class="pick duo">${card(PRACTICE,'day',3)}${TEMPLATES.map((t,i)=>card(t,'tpl',i)).join('')}<button data-a="blank"><h3>Empty plan</h3><span class="note">Add your own blocks</span></button></div>`;
  if(!p)return `<section class="band wall"><h1>Session planner</h1><p>Choose a starting point. You can change every block.</p></section><section class="band">${tpl}</section>`;
  let t=0;
  return `<section class="band"><div class="head"><h1>Session planner</h1><div class="row"><select id="which" aria-label="Open a plan">${byNew('plans').map(([id,x])=>`<option value="${esc(id)}" ${id===curPlan?'selected':''}>${esc(x.name||'Untitled plan')}</option>`).join('')}</select>${p.blocks.length?'<a class="btn pri" href="#live">Run this session</a>':''}<button data-a="copyplan">Copy plan</button>${dl?'<button data-a="csv">Download CSV</button>':''}<button data-a="delplan">Delete plan</button></div></div>
  <div class="set"><label>Session name<input id="p-name" data-p="name" value="${esc(p.name)}"></label><label>Starts at<input id="p-start" type="time" data-p="start" value="${esc(p.start)}"></label><label>Time available, minutes<input id="p-target" type="number" min="5" max="960" data-p="target" value="${esc(p.target)}"></label><label class="w">Outcome: participants will be able to…<input id="p-goal" data-p="goal" value="${esc(p.goal)}" placeholder="Using the checklist, complete a handover with no missing fields"></label></div><div id="goal">${hints(p.goal||'')}</div>
  <div id="sum">${summary(p)}</div>
  <div>${p.blocks.map((b,i)=>{const at=clock(p.start,t);t+=b.min;const n=b.title||'block '+(i+1);return `<div class="blk"><time>${at}</time><input id="b-t${i}" aria-label="Block title" data-b="title" data-i="${i}" value="${esc(b.title)}"><select id="b-k${i}" aria-label="Type of ${esc(n)}" data-b="kind" data-i="${i}">${Object.entries(KIND).map(([k,l])=>`<option value="${k}" ${k===b.kind?'selected':''}>${l}</option>`).join('')}</select><input id="b-m${i}" class="min" type="number" min="1" max="480" aria-label="Minutes for ${esc(n)}" data-b="min" data-i="${i}" value="${esc(b.min)}"><div class="ic">${ib('up',i,'Move '+n+' up',!i)}${ib('down',i,'Move '+n+' down',i===p.blocks.length-1)}${ib('dup',i,'Duplicate '+n)}${ib('del',i,'Delete '+n)}</div></div>`}).join('')}
  <p style="margin-top:12px">Ends at <strong id="ends">${clock(p.start,t)}</strong></p></div><div class="row"><button class="pri" data-a="addblock">Add block</button><a class="btn" href="#activities">Choose an activity</a></div></section>
  <section class="band tint"><h2>Start another plan</h2>${tpl}</section>`;
}
function retime(p){let t=0;document.querySelectorAll('.blk time').forEach((e,i)=>{e.textContent=clock(p.start,t);t+=p.blocks[i]?.min||0});$('#ends').textContent=clock(p.start,t);$('#sum').innerHTML=summary(p)}
function planText(p){let t=0;return `${p.name}\nOutcome: ${p.goal||'not written yet'}\n\n`+p.blocks.map(b=>{const l=`${clock(p.start,t)}  ${b.title} (${KIND[kindOf(b.kind)]}, ${b.min} min)`;t+=b.min;return l}).join('\n')+`\n${clock(p.start,t)}  End`}

// ---- Live session ----
let R=null,tick2=0;
try{R=JSON.parse(localStorage.getItem('ttt-live'))}catch{}
const keepR=()=>{try{R?localStorage.setItem('ttt-live',JSON.stringify(R)):localStorage.removeItem('ttt-live')}catch{}};
const rleft=()=>R.end?Math.ceil((R.end-Date.now())/1000):R.left;
const mmss=l=>(l<0?'+':'')+Math.floor(Math.abs(l)/60)+':'+String(Math.abs(l)%60).padStart(2,'0');
const tod=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function paintLive(){const c=$('#lclock');if(!c||!R)return;const p=S.plans[R.plan];if(!p?.blocks[R.i])return;const l=rleft(),fin=Date.now()+(Math.max(0,l)+p.blocks.slice(R.i+1).reduce((a,b)=>a+b.min,0)*60)*1000,late=Math.round((fin-R.t0-R.total*60000)/60000);
  c.textContent=mmss(l);c.classList.toggle('over',l<0);$('#fin').textContent=`Finishing about ${tod(fin)}, ${late>0?hm(late)+' behind plan':late<0?hm(-late)+' ahead of plan':'on time'}.`}
function live(){
  if(R&&!S.plans[R.plan]&&answered.has('plans')){R=null;keepR()}
  const p=R?S.plans[R.plan]:plan(),head=(t,x)=>`<section class="band wall"><h1>${t}</h1>${x}</section>`;
  if(!p?.blocks.length)return head('Run a session',answered.has('plans')?'<p>Build a plan first, then run it from here.</p><a class="btn" href="#planner">Open the planner</a>':'<p>Loading your plans…</p>');
  if(!R)return head('Run a session',`<p>${esc(p.name||'Untitled plan')}, ${hm(total(p))}. Start when the group is ready. Each block counts down, and you decide when to move on.</p><button class="btn" id="lstart" data-a="lstart">Start session</button>`)+`<section class="band">${strip(p.blocks,1)}<p><a href="#planner">Change the plan</a></p></section>`;
  if(R.i>=p.blocks.length)return head('Session finished',`<p>It took ${hm(Math.max(1,Math.round((R.done-R.t0)/60000)))}; you planned ${hm(R.total)}.</p><div class="row"><a class="btn" href="#teachback">Reflect with a teach-back</a><button class="btn" data-a="lend">Close session</button></div>`)+`<section class="band"><h2>While it is fresh</h2><ul class="tips"><li>What ran over, and why?</li><li>Where did people look confused?</li><li>What one thing will you change next time?</li></ul></section>`;
  const b=p.blocks[R.i],n=p.blocks[R.i+1];
  return `<section class="band live" style="background:var(--${kindOf(b.kind)})"><p style="margin:0 0 6px">${KIND[kindOf(b.kind)]}, block ${R.i+1} of ${p.blocks.length}</p><h1>${esc(b.title||'Untitled block')}</h1><div class="clock huge" id="lclock" role="timer"></div><p id="fin"></p>
  <div class="row"><button class="btn" id="lnext" data-a="lnext">${n?'Next block':'Finish session'}</button><button class="btn" id="lpause" data-a="lpause">${R.end?'Pause':'Resume'}</button><button class="btn" id="lplus" data-a="lplus">Add 1 minute</button><button class="btn" id="lback" data-a="lback" ${R.i?'':'disabled'}>Previous</button></div></section>
  <section class="band"><h2>${n?'Next: '+esc(n.title||'Untitled block')+', '+hm(n.min):'This is the last block'}</h2>${p.goal?`<p>Outcome: ${esc(p.goal)}</p>`:''}<ol class="runlist">${p.blocks.map((x,i)=>`<li class="${i<R.i?'past':i===R.i?'now':''}" ${i===R.i?'aria-current="step"':''}><i class="dot" style="background:var(--${kindOf(x.kind)})"></i>${esc(x.title||'Untitled block')}<span>${hm(x.min)}</span></li>`).join('')}</ol><button data-a="lend">End session</button></section>`;
}
function goTo(i){const p=S.plans[R.plan];R.i=i;if(i>=p.blocks.length){R.done=Date.now();R.end=0}else{R.left=p.blocks[i].min*60;R.end=Date.now()+R.left*1000}keepR();render()}

// ---- Teach-back ----
const T={len:600,left:600,end:0};let tick1=0;
const left=()=>T.end?Math.ceil((T.end-Date.now())/1000):T.left;
function paint(){const c=$('#clock');if(!c)return;const l=left(),a=Math.abs(l);c.textContent=(l<0?'+':'')+Math.floor(a/60)+':'+String(a%60).padStart(2,'0');c.classList.toggle('over',l<0);$('#go').textContent=T.end?'Pause':'Start'}
const run=()=>{clearInterval(tick1);if(T.end)tick1=setInterval(paint,250)};
const back=()=>{if(!S.teachbacks[curBack])curBack=byNew('teachbacks')[0]?.[0]??null;return S.teachbacks[curBack]};
const score=r=>{const v=RUBRIC.map(c=>r.scores?.[c[0]]).filter(Boolean);return{n:v.length,sum:v.reduce((a,b)=>a+b,0)}};
function verdict(r){const s=score(r);if(!s.n)return 'Choose a level for each row while you watch.';
  const all=RUBRIC.filter(c=>r.scores[c[0]]),hi=Math.max(...all.map(c=>r.scores[c[0]])),lo=Math.min(...all.map(c=>r.scores[c[0]])),L=v=>all.filter(c=>r.scores[c[0]]===v).map(c=>c[1].toLowerCase()).slice(0,3).join(', ');
  return `${s.sum} of ${s.n*4} points${s.n<RUBRIC.length?` (${RUBRIC.length-s.n} rows left)`:''}. ${hi===lo?'All rated rows are level.':`Strongest: ${L(hi)}. Work on next: ${L(lo)}.`}`}
function compare(r){
  const nm=(r.who||'').trim().toLowerCase();if(!nm)return '';
  const old=byNew('teachbacks').map(x=>x[1]).find(x=>x!==r&&(x.created||0)<(r.created||0)&&(x.who||'').trim().toLowerCase()===nm&&score(x).n);
  const rows=old?RUBRIC.filter(c=>r.scores?.[c[0]]&&old.scores[c[0]]):[];if(!rows.length)return '';
  return `<h2>Compared with ${esc(old.date||'last time')}</h2><div class="cmp">${rows.map(c=>{const n=r.scores[c[0]],o=old.scores[c[0]],d=n-o;return `<div><span>${c[1]}</span><i><b style="width:${n*25}%"></b><u style="left:${o*25}%"></u></i><strong class="${d>0?'good':d<0?'bad':''}">${d>0?'Up '+d:d<0?'Down '+-d:'Same'}</strong></div>`}).join('')}</div><p class="note">The bar is this session. The dark line marks the earlier score.</p>`}
function teachback(){
  const r=back(),top=`<section class="band wall tb"><div><h1 style="margin-bottom:6px">Teach-back</h1><p style="margin:0">One person teaches, you time it and score what you see.</p></div><div class="row"><span class="clock" id="clock" role="timer"></span><button class="btn" id="go" data-a="go">Start</button><button class="btn" data-a="reset">Reset</button><select id="len" aria-label="Timer length">${[5,10,15,20,30].map(n=>`<option value="${n}" ${n*60===T.len?'selected':''}>${n} min</option>`).join('')}</select></div></section>`;
  if(!r)return top+`<section class="band"><h2>${answered.has('teachbacks')?'No teach-backs yet':'Loading your teach-backs…'}</h2>${answered.has('teachbacks')?`<p>Score eight skills on a four-point rubric, and leave one thing to keep and one to change.</p><button class="pri" data-a="newback">Score a teach-back</button>`:''}</section>`;
  const list=byNew('teachbacks');
  return top+`<section class="band"><div class="set"><label>Trainer<input id="r-who" data-r="who" value="${esc(r.who)}" placeholder="Who is teaching?"></label><label>Topic<input id="r-topic" data-r="topic" value="${esc(r.topic)}"></label><label>Date<input id="r-date" type="date" data-r="date" value="${esc(r.date)}"></label></div>
  ${RUBRIC.map(c=>`<fieldset class="crit"><legend>${c[1]}</legend><div class="sc">${[1,2,3,4].map(v=>`<label><input type="radio" id="s-${c[0]}-${v}" name="${c[0]}" data-s="${c[0]}" value="${v}" ${r.scores?.[c[0]]===v?'checked':''}><b>${v}</b>${c[v+1]}</label>`).join('')}</div></fieldset>`).join('')}
  <p style="margin:20px 0;font-size:19px"><strong id="verdict" role="status">${verdict(r)}</strong></p><div id="cmp">${compare(r)}</div>
  <div class="two"><label>One thing to keep<textarea id="r-keep" data-r="keep" placeholder="When you…, the group…">${esc(r.keep)}</textarea></label><label>One thing to change<textarea id="r-change" data-r="change" placeholder="Next time, try…">${esc(r.change)}</textarea></label></div>
  <div class="row" style="margin-top:16px"><button data-a="copyback">Copy feedback</button><button data-a="delback">Delete</button><button class="pri" data-a="newback">Score another</button></div></section>
  <section class="band tint"><h2>Your teach-backs</h2><table class="recs"><thead><tr><th>Trainer</th><th>Topic</th><th>Points</th><th></th></tr></thead><tbody>${list.map(([id,x])=>{const s=score(x);return `<tr><td>${esc(x.who||'Unnamed')}</td><td>${esc(x.topic||'No topic')}</td><td>${s.sum}/${s.n*4}</td><td>${id===curBack?'Open now':`<button data-a="openback" data-i="${esc(id)}">Open</button>`}</td></tr>`}).join('')}</tbody></table><p class="note" style="margin:14px 0 0">Only you can see these scores. Copy the feedback to share it with the trainer.</p></section>`;
}

// ---- Activities ----
const F={q:'',kind:'',max:''};
const found=()=>ACTIVITIES.filter(a=>(!F.kind||a.kind===F.kind)&&(!F.max||a.min<=+F.max)&&(a.t+a.use+a.steps.join(' ')).toLowerCase().includes(F.q.toLowerCase().trim()));
const actList=()=>{const l=found();return l.length?l.map(a=>`<article class="act"><h3>${a.t}</h3><p style="margin-bottom:8px"><span class="kind" style="--c:var(--${a.kind})">${KIND[a.kind]}</span><span class="note">${a.min} min, group: ${a.size.toLowerCase()}${a.online?', works online':', in person'}</span></p><p>${a.use}</p><ol>${a.steps.map(s=>`<li>${s}</li>`).join('')}</ol><button data-a="use" data-i="${a.id}">Add to plan</button></article>`).join(''):'<p>No activity matches. Try a longer time or another word.</p>'};
function activities(){return `<section class="band wall"><h1>Activities</h1><p style="margin:0">Sixteen ways to get people working. Add one to your open session plan.</p></section><section class="band"><div class="filters"><label>Search<input id="f-q" type="search" data-f="q" value="${esc(F.q)}" placeholder="Feedback, pairs, energy…"></label><label>Purpose<select id="f-kind" data-f="kind"><option value="">Any</option>${Object.entries(KIND).map(([k,l])=>`<option value="${k}" ${F.kind===k?'selected':''}>${l}</option>`).join('')}</select></label><label>Time<select id="f-max" data-f="max"><option value="">Any</option>${[5,10,20,30].map(n=>`<option ${F.max==n?'selected':''} value="${n}">Up to ${n} min</option>`).join('')}</select></label></div><div class="acts" id="acts">${actList()}</div></section>`}

// ---- Routing and events ----
let last='';
function render(){
  const h=location.hash.slice(1)||'course',m=MODULES.find(x=>'module-'+x.id===h),v=m?'course':['planner','teachback','activities','live','review'].includes(h)?h:'course',nav={live:'planner',review:'course'}[v]||v;
  const f=document.activeElement?.id;
  main.innerHTML=m?moduleView(m):{course,planner,teachback,activities,live,review}[v]();
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  paint();paintLive();clearInterval(tick2);if(v==='live'&&R)tick2=setInterval(paintLive,500);
  if(last&&last!==h){scrollTo(0,0);main.focus({preventScroll:true})}else if(f)document.getElementById(f)?.focus({preventScroll:true});
  last=h;
}
addEventListener('hashchange',()=>{if(V.end)V={qs:[],ans:[]};render()});
const record=n=>`Completion record\n\n${n} completed the three-day Train the trainer course on ${today()}.\n\nModules:\n${MODULES.map(m=>'- '+m.title).join('\n')}\n\nThis is a personal record, not an accredited qualification.\n`;
const A={
  day:i=>{if(!answered.has('plans'))return toast('Your plans are still loading. Try again in a moment.');const t=[...DAYS,PRACTICE][i],old=byNew('plans').find(([,p])=>p.day===t.id);if(old)curPlan=old[0];else addPlan(t);if(location.hash==='#planner'){render();scrollTo(0,0)}else location.hash='planner'},
  tpl:i=>{addPlan(TEMPLATES[i]);render();scrollTo(0,0)}, blank:()=>{addPlan({name:'New session',target:60,blocks:[]});render();scrollTo(0,0)},
  addblock:()=>{const p=plan();p.blocks.push({title:'',min:10,kind:'practise'});save('plans',curPlan);render();$('#b-t'+(p.blocks.length-1)).focus()},
  up:i=>move(+i,-1), down:i=>move(+i,1),
  dup:i=>{const p=plan();p.blocks.splice(+i+1,0,clone(p.blocks[i]));save('plans',curPlan);render()},
  del:i=>{const id=curPlan,p=plan(),[b]=p.blocks.splice(+i,1);save('plans',id);render();toast('Block deleted.',()=>{const q=S.plans[id];if(q){q.blocks.splice(+i,0,b);save('plans',id);render()}})},
  delplan:()=>gone('plans',curPlan,'Plan deleted.',id=>curPlan=id), delback:()=>gone('teachbacks',curBack,'Teach-back deleted.',id=>curBack=id),
  copyplan:()=>copy(planText(plan())),
  csv:()=>{const p=plan();let t=0;const q=v=>{v=String(v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};download('session-plan.csv','Start,Block,Type,Minutes\n'+p.blocks.map(b=>{const l=[clock(p.start,t),b.title,KIND[kindOf(b.kind)],b.min].map(q).join(',');t+=b.min;return l}).join('\n'))},
  lstart:()=>{const p=plan();R={plan:curPlan,t0:Date.now(),total:total(p)};goTo(0)}, lnext:()=>goTo(R.i+1), lback:()=>goTo(R.i-1),
  lpause:()=>{if(R.end){R.left=rleft();R.end=0}else R.end=Date.now()+R.left*1000;keepR();render()},
  lplus:()=>{if(R.end)R.end+=60000;else R.left+=60;keepR();paintLive()},
  lend:()=>{const old=R;R=null;keepR();render();if(!old.done)toast('Session ended.',()=>{R=old;keepR();render()})},
  usegoal:()=>{if(!answered.has('plans'))return toast('Your plans are still loading. Try again in a moment.');if(!plan())addPlan({name:'New session',target:60,blocks:[]});const id=curPlan,p=plan(),old=p.goal;p.goal=built();save('plans',id);toast(`Outcome added to ${p.name||'your plan'}.`,()=>{if(S.plans[id]){S.plans[id].goal=old;save('plans',id);render()}})},
  answer:i=>{V.ans.push(+i);V.show=true;render();$('#vnext').focus()}, again:()=>{newReview();render();scrollTo(0,0)},
  nextq:()=>{V.show=false;if(V.ans.length===V.qs.length){V.end=true;const s=V.qs.filter(([m,j],k)=>V.ans[k]===MODULES.find(x=>x.id===m).quiz[j][2]).length;S.progress.review={score:s,of:V.qs.length,date:today()};save('progress','review',1)}render();main.focus({preventScroll:true});scrollTo(0,0)},
  go:()=>{if(T.end){T.left=left();T.end=0}else T.end=Date.now()+T.left*1000;run();paint()}, reset:()=>{T.end=0;T.left=T.len;run();paint()},
  newback:()=>{const id=uid();S.teachbacks[id]={who:'',topic:'',date:today(),scores:{},keep:'',change:'',created:Date.now()};curBack=id;save('teachbacks',id,1);render();$('#r-who').focus()},
  openback:i=>{curBack=i;render();$('#r-who').focus()},
  copyback:()=>{const r=back();copy(`Teach-back feedback for ${r.who||'trainer'}${r.topic?': '+r.topic:''} (${r.date})\n\n${RUBRIC.filter(c=>r.scores?.[c[0]]).map(c=>`${c[1]}: ${r.scores[c[0]]}/4, ${c[r.scores[c[0]]+1]}`).join('\n')}\n\nKeep: ${r.keep||'-'}\nChange: ${r.change||'-'}`)},
  use:i=>{if(!answered.has('plans'))return toast('Your plans are still loading. Try again in a moment.');const a=ACTIVITIES.find(x=>x.id===i);if(!plan())addPlan({name:'New session',target:60,blocks:[]});const id=curPlan,p=plan(),b={title:a.t,min:a.min,kind:a.kind};p.blocks.push(b);save('plans',id);toast(`Added to ${p.name||'your plan'}.`,()=>{const q=S.plans[id],k=q?.blocks.map(x=>x.title).lastIndexOf(a.t);if(k>=0){q.blocks.splice(k,1);save('plans',id)}})},
  cert:()=>name(n=>download('completion-record.txt',record(n))), certcopy:()=>name(n=>copy(record(n)))
};
function name(f){const n=$('#cname').value.trim();n?f(n):(toast('Write your name first.'),$('#cname').focus())}
function move(i,d){const p=plan(),[b]=p.blocks.splice(i,1);p.blocks.splice(i+d,0,b);save('plans',curPlan);render();const g=document.querySelectorAll('.blk')[i+d];(g.querySelector(`[data-a=${d<0?'up':'down'}]:not(:disabled)`)||g.querySelector('.ic button:not(:disabled)')).focus()}
function gone(list,id,msg,set){const old=S[list][id];delete S[list][id];save(list,id,1);render();toast(msg,()=>{S[list][id]=old;set(id);save(list,id,1);render()})}
main.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.i)});
main.addEventListener('input',e=>{const t=e.target,d=t.dataset;
  if(t.id==='note'){S.progress[d.m]={...prog(d.m),note:t.value};save('progress',d.m)}
  else if(d.p){const p=plan();p[d.p]=d.p==='target'?num(t.value,5,960,p.target):t.value;save('plans',curPlan);retime(p);if(d.p==='goal')$('#goal').innerHTML=hints(t.value)}
  else if(d.o){S.progress.outcomes={...prog('outcomes'),['b'+d.o]:t.value};save('progress','outcomes');$('#built').innerHTML=builtView()}
  else if(d.b){const p=plan(),b=p.blocks[d.i];b[d.b]=d.b==='min'?num(t.value,1,480,b.min):t.value;save('plans',curPlan);retime(p)}
  else if(d.r){back()[d.r]=t.value;if(d.r==='who')$('#cmp').innerHTML=compare(back());save('teachbacks',curBack)}
  else if(d.f){F[d.f]=t.value;$('#acts').innerHTML=actList()}
});
main.addEventListener('change',e=>{const t=e.target,d=t.dataset;
  if(d.q){S.progress[d.m]={...prog(d.m),['a'+d.q]:+t.value};save('progress',d.m,1);render()}
  else if(d.s){const r=back();r.scores={...r.scores,[d.s]:+t.value};save('teachbacks',curBack);$('#verdict').textContent=verdict(r);$('#cmp').innerHTML=compare(r)}
  else if(t.id==='which'){curPlan=t.value;render()}
  else if(t.id==='len'){T.len=T.left=t.value*60;T.end=0;run();paint()}
  else if(d.p==='target')t.value=plan().target; else if(d.b==='min')t.value=plan().blocks[d.i].min;
});
function start(d){
  d=d||{};if(d.T)Object.assign(T,d.T);curPlan=d.curPlan??null;curBack=d.curBack??null;if(d.F)Object.assign(F,d.F);if(d.V)V=d.V;if(d.R)R=d.R;
  for(const k of d.dirty||[]){const [l,id]=k.split('/');dirty.add(k);if(d.S?.[l]?.[id])S[l][id]=d.S[l][id]}
  run();render();connect();
}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({S:clone(S),dirty:[...dirty,...busy],curPlan,curBack,T:{...T},F:{...F},V:clone(V),R:R&&clone(R)}));
hot?.ready?hot.ready(start):start(hot?.data);
}
