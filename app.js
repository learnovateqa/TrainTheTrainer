{
const $=(s,r=document)=>r.querySelector(s), main=$('#main');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const clone=o=>JSON.parse(JSON.stringify(o));
const num=(v,a,b,d)=>{v=Math.round(Number(v));return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const KIND={open:'Open',input:'Input',practise:'Practise',check:'Check',break:'Break',close:'Close'};
const kindOf=k=>KIND[k]?k:'input';
const nice=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):String(d||'')};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

// ---- Storage: private database inside Claude, this browser's storage anywhere else ----
const LISTS=['progress','plans','teachbacks'], KEY='ttt-v1';
const S={progress:{},plans:{},teachbacks:{}};
let mode='loading', refs={}, answered=new Set(), curPlan=null, curBack=null, stale=false, dl=null, failed=false;
const dirty=new Set(), busy=new Set(), timers={};
const say=t=>{$('#status').textContent=t};
const stable=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:1)):x);
function save(list,id,now){
  const k=list+'/'+id; dirty.add(k);badgeCheck();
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
const canSave=()=>!!dl||!window.claude;
async function download(filename,data){
  if(!dl){const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'text/plain;charset=utf-8'})),l=document.createElement('a');l.href=u;l.download=filename;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);return}
  try{await dl.save({filename,data});}catch(e){if(e?.code!=='declined')toast('The file could not be saved here.')}}

// ---- Course ----
const prog=id=>S.progress[id]||{};
const right=m=>m.quiz.filter((q,i)=>prog(m.id)['a'+i]===q[2]).length;
const done=m=>right(m)===m.quiz.length;
const tick=on=>`<svg class="tick" viewBox="0 0 32 32" role="img" aria-label="${on?'Complete':'Not complete'}">${on?'<path d="M6 17l7 7L27 6"/>':''}</svg>`;
function course(){
  const n=MODULES.filter(done).length,next=MODULES.find(m=>!done(m)),all=n===MODULES.length;
  return `<section class="band wall hero"><div><h1>Learn to run training that people use</h1><p>A three-day course: learn the skills, plan a session, then teach it and get feedback. Also called training of trainers (TOT).</p>
  <div class="row"><a class="btn" href="#${all?'planner':'module-'+next.id}">${all?'Plan a session':(n?'Continue: ':'Start: ')+next.title}</a><a class="btn ghost" href="#games">Play a warm-up game</a></div></div>${SCENE}</section>
  <section class="band tint"><div class="head"><h2 style="margin:0">Play before you start</h2><span class="note">5 to 7 minutes, while people arrive</span></div><div class="tools">${gameCards(GAMES.filter(g=>g[5]))}</div></section>
  <section class="band path"><h2>From course to real session</h2><div class="steps">${steps(n)}</div></section>
  <section class="band" style="padding-top:0"><div class="head"><h2 style="margin:0">${n} of ${MODULES.length} modules complete</h2><span class="note">Three days, 2 hours a day</span></div>
  <div class="days">${DAYS.map((d,i)=>`<div class="day"><div class="pic" style="background:var(--${['open','input','check'][i]})">${ART[['learn','design','evaluate'][i]]()}</div><h3>${d.name}</h3>${strip(d.blocks.map(([title,min,kind])=>({title,min,kind})))}<ul class="mods">${d.modules.map(id=>MODULES.find(m=>m.id===id)).map(m=>`<li><a href="#module-${m.id}">${tick(done(m))}<div><h3>${m.title}</h3><p>${m.out}</p></div><span>${m.min} min</span></a></li>`).join('')}${i===2?`<li><a href="#teachback">${tick(Object.values(S.teachbacks).some(x=>score(x).n===RUBRIC.length))}<div><h3>Teach-back</h3><p>Teach for 10 minutes, then get 5 minutes of feedback.</p></div><span>15 min each</span></a></li>`:''}</ul><p><strong>Warm-up game:</strong> <a href="#games-${GAMES.find(g=>g[5]===i+1)[0]}">${GAMES.find(g=>g[5]===i+1)[1]}</a></p><p><strong>Before class:</strong> ${d.modules.reduce((n,id)=>n+MODULES.find(m=>m.id===id).min,0)} minutes in the app. ${d.end}</p><a class="btn pri" href="#class-${i+1}">Open day ${i+1} slides</a> <button data-a="day" data-i="${i}">Open day ${i+1} schedule</button></div>`).join('')}</div>
  <p class="note" style="margin:24px 0 0">Read the modules and take the quizzes before class, so that you can use the 2 hours together for practice. Day 3 has room for four teach-backs. With more people, run groups of four at the same time.</p></section>
  <section class="band tint"><h2>Optional practice day</h2><p>About a week after day 3, teach a real session while someone observes. Then get feedback and try the weak part again. Allow 3 hours and 15 minutes for one person.</p><button data-a="day" data-i="3">Open practice day schedule</button></section>
  <section class="band"><div class="head"><h2 style="margin:0">Your trainer tools</h2><a class="btn" href="#tools">See all tools</a></div><div class="tools">${toolCards(['flashcards','questions','names','templates','live','activities'])}</div></section>
  ${n?`<section class="band tint"><h2>Quick review</h2><p>Up to five questions from the modules you have finished. Try it at the start of the next day and again a week after the course.${prog('review').date?` Last time: ${esc(prog('review').score)} of ${esc(prog('review').of)} on ${esc(nice(prog('review').date))}.`:''}</p><a class="btn pri" href="#review">Start review</a></section>`:''}
  ${all?`<section class="band"><h2>You finished the course</h2><p>Write your name to make a completion record. It lists the modules you completed; it is not an accredited qualification.</p><div class="row"><input id="cname" aria-label="Your name" placeholder="Your name" style="max-width:320px"><button class="pri" data-a="${canSave()?'cert':'certcopy'}">${canSave()?'Download record':'Copy record'}</button></div></section>`:''}`;
}
// ---- Tools ----
const I=p=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const TOOLS=[
 ['flashcards','Flashcards','Learn the key training words. Turn the card, then test yourself.','input','<path d="M4 8h12v12H4zM8 8V4h12v12h-4"/>','Learn'],
 ['glossary','Glossary','Every training word explained in plain English.','check','<path d="M5 4h11l3 3v13H5zM9 9h6M9 13h6"/>','Learn'],
 ['review','Quick review','Five questions from the modules you have finished.','practise','<path d="M9 9a3 3 0 1 1 4 3q-1 .6-1 2M12 18h.01"/><circle cx="12" cy="12" r="9.500"/>','Learn'],
 ['module-outcomes','Outcome builder','Turn an idea into a clear outcome, piece by piece.','close','<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12l7-7"/>','Prepare'],
 ['planner','Session planner','Build a timed plan and see if it has enough practice.','input','<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>','Prepare'],
 ['templates','Word templates','Six forms and checklists to download and edit.','open','<path d="M6 3h9l4 4v14H6zM9 17h6M12 9v5M9.500 12l2.500 2.500 2.500-2.500"/>','Prepare'],
 ['activities','Activity library','Sixteen activities with steps, time and group size.','practise','<path d="M12 3l2.600 5.800 6.400.7-4.800 4.300 1.400 6.200-5.600-3.200L6.400 20l1.400-6.200L3 9.500l6.400-.7z"/>','Prepare'],
 ['class','Class discussion','Slides and a handout for each 2-hour class.','input','<path d="M3 4h18v12H3zM12 16v4M8 20h8M7 8h10M7 12h6"/>','In the room'],
 ['games','Warm-up games','Five quick games to play before class starts.','close','<path d="M7 8h10q4 0 4 6t-3 5q-2 0-4-4h-4q-2 4-4 4-3 0-3-5t4-6zM8 10.500v4M6 12.500h4M16 11h.01M17.500 13.500h.01"/>','In the room'],
 ['live','Live timer','Run your plan with a big countdown for each block.','check','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>','In the room'],
 ['names','Groups and name picker','Make fair groups in one tap, or pick a name.','close','<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 19q0-6 5-6t5 6M13 14q8-3 8 5"/>','In the room'],
 ['questions','Question cards','Draw a good question for any moment in the session.','open','<path d="M4 5h16v11H11l-4 4v-4H4zM9 10h6"/>','In the room'],
 ['teachback','Teach-back','Time a practice session, score it and give feedback.','input','<path d="M4 12l5 5L20 6"/>','Improve'],
 ['progress','My progress','See your badges and save a backup of your work.','practise','<path d="M5 20V11M12 20V4M19 20v-6"/>','Improve']];
const toolCards=ids=>TOOLS.filter(t=>!ids||ids.includes(t[0])).map(t=>`<a class="tool" href="#${t[0]}"><span class="tic" style="background:var(--${t[3]})">${I(t[4])}</span><span><b>${t[1]}</b>${t[2]}</span></a>`).join('');
const wall=(t,p,x='')=>`<section class="band wall withpal"><div><p style="margin-bottom:6px"><a href="#tools">All tools</a></p><h1>${t}</h1><p style="margin:0">${p}</p>${x}</div>${PAL()}</section>`;
const tools=()=>`<section class="band wall mh"><div><h1>Trainer tools</h1><p style="margin:0">Tap a tool to open it. They work on your phone, tablet or computer.</p></div>${ART.design()}</section><section class="band">${['Learn','Prepare','In the room','Improve'].map(g=>`<h2>${g}</h2><div class="tools">${toolCards(TOOLS.filter(t=>t[5]===g).map(t=>t[0]))}</div>`).join('')}</section>`;

// Flashcards
const FC={left:null,flip:false,seen:0};
const known=()=>prog('cards').known||[];
function dealt(){FC.left=shuffle(GLOSSARY.map(g=>g[0]).filter(t=>!known().includes(t)));FC.flip=false}
function flashcards(){
  if(!FC.left)dealt();
  const k=known().length,top=wall('Flashcards',`${k} of ${GLOSSARY.length} words known.`,`<div class="meter"><i style="width:${k/GLOSSARY.length*100}%"></i></div>`),t=FC.left[0],g=GLOSSARY.find(x=>x[0]===t);
  if(!g)return top+`<section class="band"><h2>You know every word</h2><p>Come back in a week and test yourself again.</p><button class="pri" data-a="fcreset">Start again</button></section>`;
  return top+`<section class="band"><button class="card ${FC.flip?'flip':''}" id="fc" data-a="fcflip"><span>${FC.flip?esc(g[1]):esc(g[0])}</span><small>${FC.flip?esc(g[0]):'Say what it means, then tap to check'}</small></button><div class="row">${FC.flip?'<button class="pri" id="fcyes" data-a="fcyes">I knew it</button><button id="fcno" data-a="fcno">Show me again later</button>':''}${k?'<button data-a="fcreset">Reset all cards</button>':''}<a class="btn" href="#glossary">Open the glossary</a></div></section>`;
}
// Class discussion: slides for the screen, a slide timer and trainee handouts.
// Speaking notes load only inside Claude, from a private file that is not on the website.
if(window.claude){const s=document.createElement('script');s.src='notes.js';s.onload=()=>{if(last.startsWith('class'))render()};document.head.append(s)}
const C={day:0,i:[0,0,0],full:false,notes:false,left:null,end:0};let ct=0;
const slideArt=s=>s.art?`<div class="sart ${s.art}">${s.art==='scene'?SCENE:ART[s.art]()}</div>`:'';
function slide(s,d){
  const li=(l,t)=>`<${t}>${l.map(x=>{const m=t==='ul'&&x.match(/^([A-Z]\w+): (.+)$/);return `<li>${m?`<b>${m[1]}:</b> ${m[2]}`:x}</li>`}).join('')}</${t}>`;
  const kind=DAYS[d].blocks[s.b][2];
  return `<div class="slide ${s.art&&!s.pair?'has':''} ${s.l?.length>5?'many':''}" style="--k:var(--${kind})"><div class="sbody"><h2>${s.t}</h2>${s.l?li(s.l,'ul'):''}${s.steps?li(s.steps,'ol'):''}${s.pair?`<div class="spair">${s.pair.map(p=>`<div><b>${p[0]}</b><span>${p[1]}</span></div>`).join('')}</div>`:''}${s.task?`<p class="stask">${s.task}</p>`:''}</div>${s.pair?'':slideArt(s)}</div>`;
}
const cleft=()=>C.end?Math.max(0,Math.ceil((C.end-Date.now())/1000)):C.left??SLIDES[C.day][C.i[C.day]].min*60;
function paintClass(){const e=$('#ctime');if(!e)return;const n=cleft();e.textContent=mmss(n);e.classList.toggle('zero',!n);if(C.end&&!n){C.end=0;C.left=0;clearInterval(ct);$('#cplay').textContent='Time is up'}}
function goSlide(n){const l=SLIDES[C.day].length;n=Math.max(0,Math.min(l-1,n));if(n===C.i[C.day])return;C.i[C.day]=n;stopClass();render()}
function stopClass(){clearInterval(ct);C.end=0;C.left=null}
function classView(){
  const m=location.hash.match(/^#class-([123])$/);
  if(!m){C.full=false;return wall('Class discussion','Slides for your screen and a handout for your trainees, matched to each 2-hour class.')+`<section class="band">${DAYS.map((d,i)=>`<div class="doc"><div><h3>${d.name}</h3><p style="margin:0">${SLIDES[i].length} slides, 2 hours. ${d.end}</p></div><div class="row"><a class="btn pri" href="#class-${i+1}">Open slides</a>${canSave()?`<button data-a="handout" data-i="${i}">Download handout</button>${window.NOTES?`<button data-a="notesword" data-i="${i}">Download my notes</button>`:''}`:`<button data-a="handcopy" data-i="${i}">Copy handout</button>`}</div></div>`).join('')}</section>`}
  if(C.day!==m[1]-1){C.day=m[1]-1;stopClass()}
  const d=C.day,i=C.i[d],s=SLIDES[d][i],n=SLIDES[d].length,b=DAYS[d].blocks[s.b],at=SLIDES[d].slice(0,i).reduce((t,x)=>t+x.min,0),nt=window.NOTES?.[d]?.[i];
  return `<section class="deck ${C.full?'full':''}"><div class="dtop"><a href="#class">All days</a><span>${DAYS[d].name}</span><span>${b[0]} · minute ${at} to ${at+s.min}</span></div>
  ${slide(s,d)}
  <div class="dbar"><button id="cprev" data-a="cprev" ${i?'':'aria-disabled="true"'}>Back</button><span class="dn">${i+1} of ${n}</span><button class="pri" id="cnext" data-a="cnext" ${i<n-1?'':'aria-disabled="true"'}>Next</button><span class="dtime"><b id="ctime" role="timer">${mmss(cleft())}</b><button id="cplay" data-a="cplay">${C.end?'Pause':C.left===0?'Time is up':C.left!==null?'Continue':'Start timer'}</button></span><button id="cfull" data-a="cfull">${C.full?'Exit full screen':'Full screen'}</button></div>
  ${nt&&!C.full?`<div class="mynotes"><button id="cnotes" data-a="cnotes" aria-expanded="${C.notes}">${C.notes?'Hide my notes':'Show my notes'}</button>${C.notes?`<h3>Say</h3><p>${nt.say}</p>${nt.ask.length?`<h3>Ask</h3><dl>${nt.ask.map(q=>`<dt>${q[0]}</dt><dd>Possible answer: ${q[1]}</dd>`).join('')}</dl>`:''}<h3>Do</h3><p>${nt.do}</p>`:''}</div>`:''}</section>`;
}
const notesDoc=d=>[['p',`Outcome: ${DAYS[d].goal}.`],['p',`${SLIDES[d].length} slides, 2 hours. Play the warm-up game before the clock starts.`],...SLIDES[d].flatMap((s,i)=>{const n=window.NOTES[d][i],at=SLIDES[d].slice(0,i).reduce((t,x)=>t+x.min,0);return [['h',`${i+1}. ${s.t}`],['p',`Minute ${at} to ${at+s.min} (${s.min} min). ${DAYS[d].blocks[s.b][0]}.`],['p','SAY: '+n.say],...n.ask.map(q=>['p',`ASK: ${q[0]}  Possible answer: ${q[1]}`]),['p','DO: '+n.do]]})];
addEventListener('keydown',e=>{if(!/^#class-[123]$/.test(location.hash)||e.altKey||e.ctrlKey||e.metaKey)return;const k=e.key;if(k==='ArrowRight'||k==='PageDown'){e.preventDefault();goSlide(C.i[C.day]+1)}else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();goSlide(C.i[C.day]-1)}else if(k==='Escape'&&C.full&&!document.fullscreenElement){C.full=false;render()}});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&C.full){C.full=false;render()}});

// Warm-up games. A game in progress is kept only while the page is open.
const gameIcon={wheel:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400"/>',match:'<path d="M3 5h8v14H3zM13 5h8v14h-8zM5.500 12l1.500 1.500 2-3M15.500 12l1.500 1.500 2-3"/>',myth:'<path d="M9 9a3 3 0 1 1 4 3q-1 .6-1 2M12 18h.01"/><circle cx="12" cy="12" r="9.500"/>',choose:'<path d="M12 21v-7M12 14L5 7M12 14l7-7M5 12V7h5M14 7h5v5"/>',scramble:'<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>'};
const gameCards=l=>l.map(g=>`<a class="tool" href="#games-${g[0]}"><span class="tic" style="background:var(--${g[3]})">${I(gameIcon[g[0]])}</span><span><b>${g[1]}</b>${g[2]}<small>${g[5]?`Day ${g[5]} · `:'Any day · '}about ${g[4]} min</small></span></a>`).join('');
const G={};let gt=0;
const mix=w=>{const u=w.toUpperCase();let s;do s=shuffle([...u]).join('');while(s===u);return s};
function deal(k){
  clearTimeout(gt);
  if(k==='wheel')G.wheel={turn:G.wheel?.turn||0,i:null,busy:false,left:shuffle(WHEEL.map((_,i)=>i))};
  if(k==='match')G.match={cards:shuffle(shuffle(PAIRS).slice(0,6).flatMap(([a,b])=>[{t:a,p:a},{t:b,p:a,m:1}])),up:[],won:{},team:0,pts:[0,0]};
  if(k==='myth')G.myth={q:shuffle(MYTHS).slice(0,8),i:0,ans:null,pts:0};
  if(k==='choose')G.choose={q:shuffle(CHOICES),i:0,n:[0,0]};
  if(k==='scramble')G.scramble={q:shuffle(SCRAMBLE).slice(0,6).map(w=>[w,mix(w)]),i:0,hint:0,show:0,pts:[0,0]};
}
function won(){if(!prog('games').best){S.progress.games={best:1};save('progress','games',1)}else confetti()}
const teams=(p,on)=>`<div class="teams">${[0,1].map(t=>`<div class="${on===t?'on':''}"><b>Team ${t+1}</b><span>${p[t]}</span>${on===t?'<small>Your turn</small>':''}</div>`).join('')}</div>`;
const winner=p=>p[0]===p[1]?'It is a draw!':`Team ${p[0]>p[1]?1:2} wins!`;
const over=(h,p,k)=>`<div class="card flip still"><span>${h}</span><small>${p}</small></div><div class="row"><button class="pri" id="gagain" data-a="gagain" data-i="${k}">Play again</button><a class="btn" href="#games">Choose another game</a></div>`;
const PLAY={
  wheel(g){
    const cols=Object.keys(KIND),pt=(a,r)=>`${(100+r*Math.sin(a)).toFixed(1)} ${(100-r*Math.cos(a)).toFixed(1)}`,s=Math.PI/4;
    return `<div class="wheelbox"><div class="wheel"><svg viewBox="0 0 200 200" aria-hidden="true"><g id="wh" style="transform:rotate(${g.turn}deg)">${WHEEL.map((_,i)=>`<path d="M100 100L${pt((i-.5)*s,92)}A92 92 0 0 1 ${pt((i+.5)*s,92)}Z" fill="var(--${cols[i%6]})" stroke="#1d1b2e" stroke-width="2.500"/><text x="${pt(i*s,66).split(' ')[0]}" y="${pt(i*s,66).split(' ')[1]}" text-anchor="middle" dominant-baseline="central" transform="rotate(${i*45} ${pt(i*s,66)})">${i+1}</text>`).join('')}</g><circle cx="100" cy="100" r="23" fill="#fff" stroke="#1d1b2e" stroke-width="2.500"/>${face(100,99,.9)}<path d="M88 2h24l-12 20z" fill="#d8323a" stroke="#1d1b2e" stroke-width="2.500" stroke-linejoin="round"/></svg></div>
    <div><div class="card flip still" aria-live="polite"><span>${g.i===null?(g.busy?'Spinning…':'Who goes first?'):WHEEL[g.i]}</span>${g.i===null?'':`<small>Number ${g.i+1}</small>`}</div><button class="pri" id="gspin" data-a="gspin" ${g.busy?'aria-disabled="true"':''}>Spin the wheel</button></div></div>`},
  match(g){
    const all=Object.keys(g.won).length===6;
    return teams(g.pts,all?-1:g.team)+(all?over(winner(g.pts),`${g.pts[0]} to ${g.pts[1]}`,'match'):`<div class="pairs">${g.cards.map((c,i)=>{const up=g.up.includes(i)||c.p in g.won;return `<button id="mc${i}" data-a="gflip" data-i="${i}" class="${up?'up':''} ${c.p in g.won?'won':''} ${c.m?'mean':''}" ${up?'':`aria-label="Card ${i+1}, face down"`}>${up?c.t:`<svg viewBox="-24 -20 48 40" aria-hidden="true">${face(0,0,1)}</svg>`}</button>`}).join('')}</div>`)},
  myth(g){
    if(g.i>=g.q.length)return over(`${g.pts} of ${g.q.length} correct`,g.pts>5?'You are ready for day 3.':'Good discussion! You will hear more about these today.','myth');
    const q=g.q[g.i],a=g.ans;
    return `<p class="note">Statement ${g.i+1} of ${g.q.length}. Score: ${g.pts}</p><div class="card flip still"><span>${q[0]}</span></div>${a===null?'<div class="row big"><button id="gmyth" data-a="gmyth" data-i="0">Myth</button><button id="gfact" data-a="gmyth" data-i="1">Fact</button></div>':`<p role="status" class="why"><strong>${a===q[1]?'Correct':'Not this time'}. It is a ${q[1]?'fact':'myth'}.</strong> ${q[2]}</p><button class="pri" id="gnext" data-a="gnext" data-i="myth">${g.i+1<g.q.length?'Next statement':'See the score'}</button>`}`},
  choose(g){
    if(g.i>=g.q.length)return over('That was the last one','What did you learn about each other?','choose');
    const t=g.n[0]+g.n[1];
    return `<p class="note">Choice ${g.i+1} of ${g.q.length}. Tap a card once for each person.</p><div class="versus">${g.q[g.i].map((c,k)=>`<button id="gv${k}" data-a="gvote" data-i="${k}" style="background:var(--${k?'input':'open'})"><span>${c}</span><b>${g.n[k]}</b><i style="width:${t?g.n[k]/t*100:0}%"></i></button>`).join('')}</div><div class="row"><button class="pri" id="gnext" data-a="gnext" data-i="choose">Next choice</button>${t?'<button data-a="gzero">Clear the count</button>':''}</div>`},
  scramble(g){
    if(g.i>=g.q.length)return teams(g.pts,-1)+over(winner(g.pts),`${g.pts[0]} to ${g.pts[1]}`,'scramble');
    const [w,m]=g.q[g.i];
    return teams(g.pts,-1)+`<p class="note">Word ${g.i+1} of ${g.q.length}</p><div class="tiles ${g.show?'ok':''}" role="img" aria-label="${g.show?w:'Mixed letters: '+[...m].join(' ')}">${[...(g.show?w.toUpperCase():m)].map(l=>`<i>${l}</i>`).join('')}</div>${g.hint||g.show?`<p class="why">${GLOSSARY.find(x=>x[0]===w)[1]}</p>`:''}<div class="row">${g.show?`<button class="pri" id="gnext" data-a="gnext" data-i="scramble">${g.i+1<g.q.length?'Next word':'See the score'}</button>`:`<button class="pri" id="gp0" data-a="gpoint" data-i="0">Team 1 got it</button><button class="pri" id="gp1" data-a="gpoint" data-i="1">Team 2 got it</button>${g.hint?'':'<button data-a="ghint">Show a hint</button>'}<button data-a="gpoint" data-i="2">Show the answer</button>`}</div>`}
};
function games(){
  const g=GAMES.find(x=>'games-'+x[0]===location.hash.slice(1));
  if(!g)return wall('Warm-up games','Play one while people arrive. It wakes the group up and does not use your 2-hour class time.')+`<section class="band">${[1,2,3,0].map(d=>`<h2>${d?DAYS[d-1].name:'Any day'}</h2><div class="tools">${gameCards(GAMES.filter(x=>x[5]===d))}</div>`).join('')}</section>`;
  if(!G[g[0]])deal(g[0]);
  return `<section class="band wall withpal"><div><p style="margin-bottom:6px"><a href="#games">All games</a></p><h1>${g[1]}</h1><p style="margin:0">${g[6]}</p></div>${PAL()}</section><section class="band game">${PLAY[g[0]](G[g[0]])}</section>`;
}
// Glossary
let gq='';
const glossList=()=>{const q=gq.trim().toLowerCase(),l=GLOSSARY.filter(g=>g.join(' ').toLowerCase().includes(q));return l.length?`<dl class="gloss">${l.map(g=>`<div><dt>${g[0]}</dt><dd>${g[1]}</dd></div>`).join('')}</dl>`:'<p>No word matches. Try a shorter one.</p>'};
const glossary=()=>wall('Glossary','Training words in plain English.')+`<section class="band"><label style="max-width:420px;margin-bottom:22px">Search<input id="g-q" type="search" data-g="1" value="${esc(gq)}" placeholder="debrief, outcome…"></label><div id="gl">${glossList()}</div></section>`;
// Questions
const Q={k:Object.keys(QUESTIONS)[0],i:0};
const questions=()=>wall('Question cards','Choose the moment, then draw a question to ask your group.')+`<section class="band"><div class="chips" role="group" aria-label="Moment">${Object.keys(QUESTIONS).map((k,i)=>`<button id="qk${i}" data-a="qk" data-i="${i}" aria-pressed="${k===Q.k}">${k}</button>`).join('')}</div><div class="card flip still" aria-live="polite"><span>${QUESTIONS[Q.k][Q.i]}</span></div><div class="row"><button class="pri" id="qdraw" data-a="qdraw">Draw another</button><button data-a="qcopy">Copy question</button></div></section>`;
// Groups and name picker
const N={size:3,groups:null,pick:'',used:[]};let spin=0;
const names=()=>[...new Set((prog('names').text||'').split(/[\n,;]+/).map(s=>s.trim()).filter(Boolean))].slice(0,200);
const groupView=()=>N.groups?`<div class="groups">${N.groups.map((g,i)=>`<div style="background:var(--${Object.keys(KIND)[i%6]})"><b>Group ${i+1}</b>${g.map(n=>`<span>${esc(n)}</span>`).join('')}</div>`).join('')}</div><button data-a="gcopy">Copy groups</button>`:'';
const namesView=()=>wall('Groups and name picker','Type the names once, then make groups or pick someone.')+`<section class="band two wide"><div><label>Names, one on each line<textarea id="nm" data-n="1" style="min-height:230px" placeholder="Amal&#10;Joseph&#10;Priya&#10;Sam">${esc(prog('names').text||'')}</textarea></label><p class="note" id="ncount" style="margin-top:8px">${names().length} names</p></div>
 <div><h2>Pick a name</h2><div class="pickname" id="pn" aria-live="polite">${esc(N.pick||'Ready?')}</div><div class="row" style="margin-bottom:30px"><button class="pri" id="npick" data-a="npick">Pick a name</button><button data-a="nreset">Start the round again</button></div>
 <h2>Make groups</h2><div class="row"><select id="gsize" aria-label="Group size" style="width:auto">${[2,3,4,5,6].map(n=>`<option value="${n}" ${n===N.size?'selected':''}>About ${n} in each</option>`).join('')}</select><button class="pri" id="gmake" data-a="gmake">Make groups</button></div><div id="gv" style="margin-top:18px">${groupView()}</div></div></section>`;
// Templates
const docText=d=>d.name+'\n\n'+d.blocks.map(([k,v])=>k==='c'?v.map(i=>'[ ] '+i).join('\n'):k==='t'?v.map(r=>r.join(' | ')).join('\n'):v).join('\n\n');
const docHtml=d=>d.blocks.map(([k,v])=>k==='h'?`<h3>${v}</h3>`:k==='p'?`<p>${v}</p>`:k==='c'?`<ul class="ck">${v.map(i=>`<li>${i}</li>`).join('')}</ul>`:`<div class="scroll"><table class="form">${v.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`).join('');
const templates=()=>wall('Word templates','Download a form, change what you need, and print it.')+`<section class="band">${DOCS.map((d,i)=>`<div class="doc"><div><h3>${d.name}</h3><p style="margin:0">${d.use}</p></div><div class="row">${canSave()?`<button class="pri" data-a="docword" data-i="${i}">Download Word</button>`:''}<button data-a="doccopy" data-i="${i}">Copy</button></div><details><summary>Preview</summary>${docHtml(d)}</details></div>`).join('')}</section>`;

// ---- Progress and badges ----
const full=r=>score(r).n===RUBRIC.length;
const BADGES=[
 ['First step','Finish one module',()=>MODULES.some(done)],
 ...DAYS.map((d,i)=>[['Strong start','Course designer','People reader'][i],`Finish the day ${i+1} modules`,()=>d.modules.every(id=>done(MODULES.find(m=>m.id===id)))]),
 ['Planner','Make a plan with an outcome and five blocks',()=>Object.values(S.plans).some(p=>p.goal&&p.blocks?.length>=5)],
 ['In the room','Run a live session to the end',()=>!!prog('flags').live],
 ['Brave trainer','Score all eight teach-back skills',()=>Object.values(S.teachbacks).some(full)],
 ['Sharp memory','Get five out of five in a review',()=>prog('review').best===5],
 ['Good sport','Finish a warm-up game',()=>!!prog('games').best],
 ['Word master','Know every flashcard',()=>known().length>=GLOSSARY.length]];
const earned=()=>BADGES.filter(b=>b[2]()).map(b=>b[0]);
let had=null,bt;
function badgeCheck(){if(!had)return;const now=earned(),fresh=now.filter(b=>!had.includes(b));had=now;if(!fresh.length)return;$('#badge b').textContent=fresh.join(' and ');$('#badge').hidden=false;clearTimeout(bt);bt=setTimeout(()=>$('#badge').hidden=true,5000);confetti()}
function confetti(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=document.createElement('div');c.className='confetti';c.setAttribute('aria-hidden','true');c.innerHTML=Array.from({length:36},(_,i)=>`<i style="left:${Math.random()*100}%;background:var(--${Object.keys(KIND)[i%6]});animation-delay:${Math.random()*.5}s;--x:${Math.round(Math.random()*160-80)}px"></i>`).join('');document.body.append(c);setTimeout(()=>c.remove(),3200)}
const ring=(n,t)=>`<svg class="ring" viewBox="0 0 120 120" role="img" aria-label="${n} of ${t} modules complete"><circle cx="60" cy="60" r="50"/><circle class="on" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${n/t*100} 100" transform="rotate(-90 60 60)" ${n?'':'style="display:none"'}/><text x="60" y="72" text-anchor="middle">${n}/${t}</text></svg>`;
const medal=on=>`<svg class="medal ${on?'on':''}" viewBox="0 0 48 56" aria-hidden="true"><path d="M14 30L8 54l16-8 16 8-6-24z" class="rib"/><circle cx="24" cy="21" r="19"/><path d="M24 9l3.600 7.600 8.400 1-6.200 5.700 1.700 8.200-7.500-4.100-7.500 4.100 1.700-8.200-6.200-5.700 8.400-1z" class="st"/></svg>`;
function progress(){
  const n=MODULES.filter(done).length,e=earned(),next=MODULES.find(m=>!done(m)),r=prog('review');
  return `<section class="band wall prog">${ring(n,MODULES.length)}<div><h1>My progress</h1><p>${e.length} of ${BADGES.length} badges earned.${r.date?` Last review: ${esc(r.score)} of ${esc(r.of)}.`:''}</p><a class="btn" href="#${next?'module-'+next.id:'planner'}">${next?'Next: '+next.title:'Plan a session'}</a></div>${PAL('#7ed3a4')}</section>
  <section class="band"><h2>By day</h2>${DAYS.map(d=>{const k=d.modules.filter(id=>done(MODULES.find(m=>m.id===id))).length;return `<div class="dayrow"><b>${d.name}</b><div class="meter"><i style="width:${k/d.modules.length*100}%"></i></div><span>${k} of ${d.modules.length}</span></div>`}).join('')}</section>
  <section class="band tint"><h2>Badges</h2><ul class="badges">${BADGES.map(b=>{const on=e.includes(b[0]);return `<li>${medal(on)}<b>${b[0]}</b><span>${on?'Earned':b[1]}</span></li>`}).join('')}</ul></section>
  <section class="band"><h2>Keep your work safe</h2><p>${mode==='db'?'Your work is saved to your account.':'Your work is saved only in this browser.'} Download a backup to keep a copy or to move to another device.</p><div class="row">${canSave()?'<button class="pri" data-a="backup">Download backup</button>':''}<label class="btn filebtn">Open a backup<input type="file" id="restore" accept=".json,application/json"></label></div></section>`;
}
// A backup file is outside data: keep only known fields, in the right types.
function clean(list,d){
  const s=(v,n=5000)=>String(v??'').slice(0,n);if(!d||typeof d!=='object')return null;
  if(list==='plans')return {name:s(d.name,200),target:num(d.target,5,960,60),start:/^\d\d:\d\d$/.test(d.start)?d.start:'09:00',goal:s(d.goal,500),created:Number(d.created)||Date.now(),...(d.day&&{day:s(d.day,40)}),blocks:(Array.isArray(d.blocks)?d.blocks:[]).slice(0,100).map(b=>({title:s(b?.title,200),min:num(b?.min,1,480,10),kind:kindOf(b?.kind)}))};
  if(list==='teachbacks')return {who:s(d.who,200),topic:s(d.topic,200),date:/^\d{4}-\d\d-\d\d$/.test(d.date)?d.date:today(),keep:s(d.keep),change:s(d.change),created:Number(d.created)||Date.now(),scores:Object.fromEntries(RUBRIC.filter(c=>d.scores?.[c[0]]).map(c=>[c[0],num(d.scores[c[0]],1,4,1)]))};
  const o={};for(const [k,v] of Object.entries(d)){if(/^(a\d|score|of|best|live)$/.test(k)&&Number.isFinite(v))o[k]=v;else if(/^(note|text|date|b[012])$/.test(k))o[k]=s(v);else if(k==='known'&&Array.isArray(v))o[k]=v.filter(t=>GLOSSARY.some(g=>g[0]===t))}return o;
}
async function restore(file){
  let d;try{if(file.size>5e6)throw 0;d=JSON.parse(await file.text());if(d?.app!=='train-the-trainer'||!d.data)throw 0}catch{return toast('That file is not a Train the Trainer backup.')}
  if(answered.size<LISTS.length)return toast('Your saved work is still loading. Try again in a moment.');
  const old=clone(S),ids=[];
  for(const l of LISTS)for(const [id,v] of Object.entries(d.data[l]||{})){if(!/^[\w-]{1,60}$/.test(id)||id==='__proto__'||ids.length>400)continue;const c=clean(l,v);if(c){S[l][id]=c;ids.push([l,id])}}
  had=null;ids.forEach(([l,id])=>save(l,id));render();
  toast(`Backup opened: ${ids.length} items.`,()=>{had=null;ids.forEach(([l,id])=>{if(old[l][id])S[l][id]=old[l][id];else delete S[l][id];save(l,id)});render()});
}

// ---- Help ----
let installer=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;if(last==='help')render()});
const help=()=>`<section class="band wall mh"><div><h1>How to use this site</h1><p style="margin:0">Three steps for each training day.</p></div>${ART.learn()}</section>
 <section class="band"><ol class="how"><li><h3>Before class, learn</h3><p>Open the modules for the day. Read, answer the three questions, and practise the words with flashcards.</p><a href="#course">Open the course</a></li><li><h3>In class, practise</h3><p>Follow the 2-hour schedule. Build your outcome and your plan with the tools.</p><a href="#tools">Open the tools</a></li><li><h3>After class, improve</h3><p>Record a teach-back, read your feedback and check your progress.</p><a href="#progress">See my progress</a></li></ol></section>
 <section class="band tint"><h2>Good to know</h2><dl class="gloss"><div><dt>Is my work saved?</dt><dd>${mode==='db'?'Yes. It is saved to your account, and only you can see it.':'Yes, but only in this browser. Use the same device each time, or download a backup from My progress.'}</dd></div><div><dt>Can I make the text bigger?</dt><dd>Yes. Tap AA at the top of the page.</dd></div>${canSpeak?'<div><dt>Can I listen instead of reading?</dt><dd>Yes. Tap Listen at the top of any module.</dd></div>':''}${window.claude?'':`<div><dt>Can I put it on my phone like an app?</dt><dd>${installer?'<button class="pri" data-a="install">Install the app</button>':'Yes. On iPhone, open this page in Safari, tap Share, then Add to Home Screen. On Android, open it in Chrome, tap the menu, then Install app or Add to Home screen.'} After your first visit, it also opens without the internet.</dd></div>`}</dl></section>`;

// ---- Listen ----
const canSpeak=!window.claude&&'speechSynthesis' in window;let speaking=false;
function hush(){if(speaking){speaking=false;speechSynthesis.cancel()}}
addEventListener('pagehide',hush);
function speak(id){
  if(speaking){hush();return render()}
  const m=MODULES.find(x=>x.id===id),parts=[m.title,...m.body.flat()];speaking=true;speechSynthesis.cancel();
  parts.forEach((t,i)=>{const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.95;if(i===parts.length-1)u.onend=()=>{if(speaking){speaking=false;refresh()}};speechSynthesis.speak(u)});render();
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
  if(V.end){const miss=[...new Set(V.qs.filter((_,k)=>!ok(k)).map(q=>q[0]))];return top(`${pts} of ${V.qs.length} correct from memory.`)+`<section class="band">${miss.length?`<h2>Worth another look</h2><ul class="tips">${miss.map(x=>`<li><a href="#module-${x}">${mod(x).title}</a></li>`).join('')}</ul>`:'<h2>You remembered everything</h2><p>Try again in a week to keep it fresh.</p>'}<div class="row"><button class="pri" data-a="again">Review again</button><a class="btn" href="#course">Back to the course</a></div></section>`}
  const shown=V.show?i-1:i,[id,j,ord]=V.qs[shown],q=mod(id).quiz[j],a=V.show?V.ans[shown]:null;
  return top(`Question ${shown+1} of ${V.qs.length}. Answer without looking back.`)+`<section class="band"><h2>${q[0]}</h2>${ord.map(k=>`<button class="opt ans ${a!==null?(k===q[2]?'right':k===a?'wrong':''):''}" id="v${k}" data-a="answer" data-i="${k}" ${a!==null?'disabled':''}>${q[1][k]}</button>`).join('')}
  ${a!==null?`<p class="${a===q[2]?'good':'bad'}" role="status">${a===q[2]?'Correct.':'Not quite. The right answer is outlined in green.'}</p><p>${q[3]}</p><button class="pri" id="vnext" data-a="nextq">${i===V.qs.length?'See my result':'Next question'}</button>`:''}</section>`;
}
function moduleView(m){
  const i=MODULES.indexOf(m),nx=MODULES[i+1];
  return `<section class="band wall mh"><div><p style="margin-bottom:6px"><a href="#course">All modules</a></p><h1>${m.title}</h1><p style="margin:0">By the end, you will be able to ${m.out[0].toLowerCase()+m.out.slice(1)}</p>${canSpeak?`<button class="btn" id="listen" style="margin-top:16px" data-a="speak" data-i="${m.id}">${speaking?'Stop listening':'Listen'}</button>`:''}</div>${ART[m.id]?.()||''}</section>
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
  return `<section class="band"><div class="head"><h1>Session planner</h1><div class="row"><select id="which" aria-label="Open a plan">${byNew('plans').map(([id,x])=>`<option value="${esc(id)}" ${id===curPlan?'selected':''}>${esc(x.name||'Untitled plan')}</option>`).join('')}</select>${p.blocks.length?'<a class="btn pri" href="#live">Run this session</a>':''}<button data-a="copyplan">Copy plan</button>${canSave()?'<button data-a="planword">Download Word</button><button data-a="csv">Download CSV</button>':''}<button data-a="delplan">Delete plan</button></div></div>
  <div class="set"><label>Session name<input id="p-name" data-p="name" value="${esc(p.name)}"></label><label>Starts at<input id="p-start" type="time" data-p="start" value="${esc(p.start)}"></label><label>Time available, minutes<input id="p-target" type="number" min="5" max="960" data-p="target" value="${esc(p.target)}"></label><label class="w">Outcome: what participants will be able to do<input id="p-goal" data-p="goal" value="${esc(p.goal)}" placeholder="Using the checklist, complete a handover with no missing fields"></label></div><div id="goal">${hints(p.goal||'')}</div>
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
  if(!R)return head('Run a session',`<p>${esc(p.name||'Untitled plan')}, ${hm(total(p))}. Start when the group is ready. Each block has a countdown, and you decide when to move on.</p><button class="btn" id="lstart" data-a="lstart">Start session</button>`)+`<section class="band">${strip(p.blocks,1)}<p><a href="#planner">Change the plan</a></p></section>`;
  if(R.i>=p.blocks.length)return head('Session finished',`<p>The session took ${hm(Math.max(1,Math.round((R.done-R.t0)/60000)))}; you planned ${hm(R.total)}.</p><div class="row"><a class="btn" href="#teachback">Reflect with a teach-back</a><button class="btn" data-a="lend">Close session</button></div>`)+`<section class="band"><h2>While it is fresh</h2><ul class="tips"><li>What ran over, and why?</li><li>Where did people look confused?</li><li>What one thing will you change next time?</li></ul></section>`;
  const b=p.blocks[R.i],n=p.blocks[R.i+1];
  return `<section class="band live" style="background:var(--${kindOf(b.kind)})"><p style="margin:0 0 6px">${KIND[kindOf(b.kind)]}, block ${R.i+1} of ${p.blocks.length}</p><h1>${esc(b.title||'Untitled block')}</h1><div class="clock huge" id="lclock" role="timer"></div><p id="fin"></p>
  <div class="row"><button class="btn" id="lnext" data-a="lnext">${n?'Next block':'Finish session'}</button><button class="btn" id="lpause" data-a="lpause">${R.end?'Pause':'Resume'}</button><button class="btn" id="lplus" data-a="lplus">Add 1 minute</button><button class="btn" id="lback" data-a="lback" ${R.i?'':'disabled'}>Previous</button></div></section>
  <section class="band"><h2>${n?'Next: '+esc(n.title||'Untitled block')+', '+hm(n.min):'This is the last block'}</h2>${p.goal?`<p>Outcome: ${esc(p.goal)}</p>`:''}<ol class="runlist">${p.blocks.map((x,i)=>`<li class="${i<R.i?'past':i===R.i?'now':''}" ${i===R.i?'aria-current="step"':''}><i class="dot" style="background:var(--${kindOf(x.kind)})"></i>${esc(x.title||'Untitled block')}<span>${hm(x.min)}</span></li>`).join('')}</ol><button data-a="lend">End session</button></section>`;
}
function goTo(i){const p=S.plans[R.plan];R.i=i;if(i>=p.blocks.length){R.done=Date.now();R.end=0;if(!prog('flags').live){S.progress.flags={live:1};save('progress','flags',1)}}else{R.left=p.blocks[i].min*60;R.end=Date.now()+R.left*1000}keepR();render()}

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
  return `<h2>Compared with ${esc(nice(old.date)||'last time')}</h2><div class="cmp">${rows.map(c=>{const n=r.scores[c[0]],o=old.scores[c[0]],d=n-o;return `<div><span>${c[1]}</span><i><b style="width:${n*25}%"></b><u style="left:${o*25}%"></u></i><strong class="${d>0?'good':d<0?'bad':''}">${d>0?'Up '+d:d<0?'Down '+-d:'Same'}</strong></div>`}).join('')}</div><p class="note">The bar is this session. The dark line marks the earlier score.</p>`}
function teachback(){
  const r=back(),top=`<section class="band wall tb"><div><h1 style="margin-bottom:6px">Teach-back</h1><p style="margin:0">One person teaches while you time it and score what you see.</p></div><div class="row"><span class="clock" id="clock" role="timer"></span><button class="btn" id="go" data-a="go">Start</button><button class="btn" data-a="reset">Reset</button><select id="len" aria-label="Timer length">${[5,10,15,20,30].map(n=>`<option value="${n}" ${n*60===T.len?'selected':''}>${n} min</option>`).join('')}</select></div></section>`;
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
function activities(){return `<section class="band wall mh"><div><h1>Activities</h1><p style="margin:0">Sixteen ways to get people working. Add one to your open session plan.</p></div>${ART.activities()}</section><section class="band"><div class="filters"><label>Search<input id="f-q" type="search" data-f="q" value="${esc(F.q)}" placeholder="Feedback, pairs, energy…"></label><label>Purpose<select id="f-kind" data-f="kind"><option value="">Any</option>${Object.entries(KIND).map(([k,l])=>`<option value="${k}" ${F.kind===k?'selected':''}>${l}</option>`).join('')}</select></label><label>Time<select id="f-max" data-f="max"><option value="">Any</option>${[5,10,20,30].map(n=>`<option ${F.max==n?'selected':''} value="${n}">Up to ${n} min</option>`).join('')}</select></label></div><div class="acts" id="acts">${actList()}</div></section>`}

// ---- Routing and events ----
let last='';
const VIEWS={course,games,class:classView,planner,teachback,activities,live,review,tools,flashcards,glossary,questions,names:namesView,templates,progress,help};
function render(){
  if(!had&&answered.size===LISTS.length)had=earned();
  const h=location.hash.slice(1)||'course',m=MODULES.find(x=>'module-'+x.id===h),v=m?'course':h.startsWith('games')?'games':/^class(-[123])?$/.test(h)?'class':Object.hasOwn(VIEWS,h)?h:'course',nav={games:'tools',class:'tools',live:'planner',review:'tools',activities:'tools',flashcards:'tools',glossary:'tools',questions:'tools',names:'tools',templates:'tools',help:''}[v]??v;
  const f=document.activeElement?.id;
  main.innerHTML=m?moduleView(m):VIEWS[v]();
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  paint();paintLive();if(v!=='class'){stopClass();C.full=false;if(document.fullscreenElement)document.exitFullscreen()}document.documentElement.classList.toggle('presenting',C.full);clearInterval(tick2);if(v==='live'&&R)tick2=setInterval(paintLive,500);
  if(last&&last!==h){scrollTo(0,0);main.focus({preventScroll:true})}else if(f)document.getElementById(f)?.focus({preventScroll:true});
  last=h;
}
addEventListener('hashchange',()=>{hush();clearInterval(spin);if(G.match)G.match.up=[];if(G.wheel?.busy)deal('wheel');clearTimeout(gt);if(V.end)V={qs:[],ans:[]};render()});
const record=n=>`Completion record\n\n${n} completed the three-day Train the trainer course on ${nice(today())}.\n\nModules:\n${MODULES.map(m=>'- '+m.title).join('\n')}\n\nThis is a personal record, not an accredited qualification.\n`;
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
  cprev:()=>goSlide(C.i[C.day]-1), cnext:()=>goSlide(C.i[C.day]+1), cnotes:()=>{C.notes=!C.notes;render()},
  cplay:()=>{if(C.end){C.left=cleft();C.end=0;clearInterval(ct)}else{const n=cleft()||SLIDES[C.day][C.i[C.day]].min*60;C.left=null;C.end=Date.now()+n*1000;clearInterval(ct);ct=setInterval(paintClass,250)}render()},
  cfull:()=>{C.full=!C.full;render();if(C.full)document.documentElement.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen()},
  handout:i=>download(`day-${+i+1}-handout.docx`,makeDocx(DAYS[i].name,HANDOUTS[i])), handcopy:i=>copy(docText({name:DAYS[i].name,blocks:HANDOUTS[i]})),
  notesword:i=>download(`day-${+i+1}-my-speaking-notes.docx`,makeDocx(DAYS[i].name+': my speaking notes',notesDoc(+i))),
  gagain:k=>{deal(k);render();main.querySelector('.game button')?.focus()},
  gspin:()=>{const g=G.wheel;if(g.busy)return;if(!g.left.length)g.left=shuffle(WHEEL.map((_,i)=>i).filter(i=>i!==g.i));const i=g.left.pop(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;g.i=null;g.busy=true;render();const el=$('#wh');el.getBoundingClientRect();g.turn+=(still?0:1440)+((360-i*45-g.turn%360)%360+360)%360;el.style.transform=`rotate(${g.turn}deg)`;gt=setTimeout(()=>{g.i=i;g.busy=false;render();won()},still?50:2700)},
  gflip:i=>{const g=G.match;i=+i;const c=g.cards[i];if(g.up.length===2||g.up.includes(i)||c.p in g.won)return;g.up.push(i);
    if(g.up.length===2){const [a,b]=g.up.map(x=>g.cards[x]);if(a.p===b.p){g.won[a.p]=g.team;g.pts[g.team]++;g.up=[];if(Object.keys(g.won).length===6)won()}else gt=setTimeout(()=>{g.up=[];g.team=1-g.team;render()},1600)}render()},
  gmyth:i=>{const g=G.myth;if(g.ans!==null)return;g.ans=i==='1';if(g.ans===g.q[g.i][1])g.pts++;render();$('#gnext').focus()},
  gnext:k=>{const g=G[k];g.i++;g.ans=null;g.n=[0,0];g.hint=g.show=0;render();if(g.i>=g.q.length){won();$('#gagain').focus()}else if(k!=='choose')main.querySelector('.game button').focus()},
  gvote:i=>{G.choose.n[i]++;render()}, gzero:()=>{G.choose.n=[0,0];render();$('#gv0').focus()},
  ghint:()=>{G.scramble.hint=1;render();$('#gp0').focus()}, gpoint:t=>{const g=G.scramble;if(t<2)g.pts[t]++;g.show=1;render();$('#gnext').focus()},
  fcflip:()=>{FC.flip=!FC.flip;render()}, fcyes:()=>{const t=FC.left.shift();S.progress.cards={known:[...new Set([...known(),t])]};FC.flip=false;save('progress','cards');render();$('#fc')?.focus()},
  fcno:()=>{FC.left.push(FC.left.shift());FC.flip=false;render();$('#fc').focus()}, fcreset:()=>{const old=known();S.progress.cards={known:[]};save('progress','cards',1);dealt();render();toast('Cards reset.',()=>{S.progress.cards={known:old};save('progress','cards',1);dealt();render()})},
  qk:i=>{Q.k=Object.keys(QUESTIONS)[i];Q.i=0;render()}, qdraw:()=>{const n=QUESTIONS[Q.k].length;Q.i=(Q.i+1+Math.floor(Math.random()*(n-1)))%n;render()}, qcopy:()=>copy(QUESTIONS[Q.k][Q.i]),
  gmake:()=>{const l=shuffle(names());if(l.length<2)return toast('Type at least two names first.');const c=Math.max(1,Math.round(l.length/N.size));N.groups=Array.from({length:c},(_,i)=>l.filter((_,k)=>k%c===i));$('#gv').innerHTML=groupView()},
  gcopy:()=>copy(N.groups.map((g,i)=>`Group ${i+1}: ${g.join(', ')}`).join('\n')),
  npick:()=>{const l=names();if(!l.length)return toast('Type some names first.');let pool=l.filter(n=>!N.used.includes(n));if(!pool.length){N.used=[];pool=l}const w=pool[Math.floor(Math.random()*pool.length)];N.used.push(w);N.pick=w;clearInterval(spin);const el=$('#pn'),stop=()=>{clearInterval(spin);el.textContent=w;el.classList.remove('spin');$('#ncount').textContent=`${l.length} names, ${l.filter(n=>!N.used.includes(n)).length} still to pick`};
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return stop();let k=0;el.classList.add('spin');spin=setInterval(()=>{if(++k>16)return stop();el.textContent=l[Math.floor(Math.random()*l.length)]},80)},
  nreset:()=>{clearInterval(spin);N.used=[];N.pick='';render()},
  docword:i=>download(DOCS[i].name.toLowerCase().replace(/ /g,'-')+'.docx',makeDocx(DOCS[i].name,DOCS[i].blocks)), doccopy:i=>copy(docText(DOCS[i])),
  planword:()=>{const p=plan();let t=0;download('session-plan.docx',makeDocx(p.name||'Session plan',[['p','Outcome: '+(p.goal||'not written yet')],['t',[['Time','Activity','Type','Minutes'],...p.blocks.map(b=>{const l=[clock(p.start,t),b.title,KIND[kindOf(b.kind)],String(b.min)];t+=b.min;return l})]],['p','Ends at '+clock(p.start,t)]]))},
  backup:()=>download('train-the-trainer-backup.json',JSON.stringify({app:'train-the-trainer',saved:today(),data:S},null,1)),
  speak, install:async()=>{const e=installer;installer=null;await e?.prompt();render()},
  lstart:()=>{const p=plan();R={plan:curPlan,t0:Date.now(),total:total(p)};goTo(0)}, lnext:()=>goTo(R.i+1), lback:()=>goTo(R.i-1),
  lpause:()=>{if(R.end){R.left=rleft();R.end=0}else R.end=Date.now()+R.left*1000;keepR();render()},
  lplus:()=>{if(R.end)R.end+=60000;else R.left+=60;keepR();paintLive()},
  lend:()=>{const old=R;R=null;keepR();render();if(!old.done)toast('Session ended.',()=>{R=old;keepR();render()})},
  usegoal:()=>{if(!answered.has('plans'))return toast('Your plans are still loading. Try again in a moment.');if(!plan())addPlan({name:'New session',target:60,blocks:[]});const id=curPlan,p=plan(),old=p.goal;p.goal=built();save('plans',id);toast(`Outcome added to ${p.name||'your plan'}.`,()=>{if(S.plans[id]){S.plans[id].goal=old;save('plans',id);render()}})},
  answer:i=>{V.ans.push(+i);V.show=true;render();$('#vnext').focus()}, again:()=>{newReview();render();scrollTo(0,0)},
  nextq:()=>{V.show=false;if(V.ans.length===V.qs.length){V.end=true;const s=V.qs.filter(([m,j],k)=>V.ans[k]===MODULES.find(x=>x.id===m).quiz[j][2]).length;S.progress.review={score:s,of:V.qs.length,date:today(),best:Math.max(s,prog('review').best||0)};save('progress','review',1)}render();main.focus({preventScroll:true});scrollTo(0,0)},
  go:()=>{if(T.end){T.left=left();T.end=0}else T.end=Date.now()+T.left*1000;run();paint()}, reset:()=>{T.end=0;T.left=T.len;run();paint()},
  newback:()=>{const id=uid();S.teachbacks[id]={who:'',topic:'',date:today(),scores:{},keep:'',change:'',created:Date.now()};curBack=id;save('teachbacks',id,1);render();$('#r-who').focus()},
  openback:i=>{curBack=i;render();$('#r-who').focus()},
  copyback:()=>{const r=back();copy(`Teach-back feedback for ${r.who||'trainer'}${r.topic?': '+r.topic:''} (${nice(r.date)})\n\n${RUBRIC.filter(c=>r.scores?.[c[0]]).map(c=>`${c[1]}: ${r.scores[c[0]]}/4, ${c[r.scores[c[0]]+1]}`).join('\n')}\n\nKeep: ${r.keep||'-'}\nChange: ${r.change||'-'}`)},
  use:i=>{if(!answered.has('plans'))return toast('Your plans are still loading. Try again in a moment.');const a=ACTIVITIES.find(x=>x.id===i);if(!plan())addPlan({name:'New session',target:60,blocks:[]});const id=curPlan,p=plan(),b={title:a.t,min:a.min,kind:a.kind};p.blocks.push(b);save('plans',id);toast(`Added to ${p.name||'your plan'}.`,()=>{const q=S.plans[id],k=q?.blocks.map(x=>x.title).lastIndexOf(a.t);if(k>=0){q.blocks.splice(k,1);save('plans',id)}})},
  cert:()=>name(n=>download('completion-record.docx',makeDocx('Completion record',[['p',`${n} completed the three-day Train the Trainer course on ${nice(today())}.`],['h','Modules completed'],...MODULES.map(m=>['p','✓  '+m.title]),['p','This is a personal record, not an accredited qualification.']]))), certcopy:()=>name(n=>copy(record(n)))
};
function name(f){const n=$('#cname').value.trim();n?f(n):(toast('Write your name first.'),$('#cname').focus())}
function move(i,d){const p=plan(),[b]=p.blocks.splice(i,1);p.blocks.splice(i+d,0,b);save('plans',curPlan);render();const g=document.querySelectorAll('.blk')[i+d];(g.querySelector(`[data-a=${d<0?'up':'down'}]:not(:disabled)`)||g.querySelector('.ic button:not(:disabled)')).focus()}
function gone(list,id,msg,set){const old=S[list][id];delete S[list][id];save(list,id,1);render();toast(msg,()=>{S[list][id]=old;set(id);save(list,id,1);render()})}
main.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.i)});
main.addEventListener('input',e=>{const t=e.target,d=t.dataset;
  if(d.g){gq=t.value;$('#gl').innerHTML=glossList()}
  else if(d.n){S.progress.names={text:t.value};save('progress','names');$('#ncount').textContent=names().length+' names'}
  else if(t.id==='note'){S.progress[d.m]={...prog(d.m),note:t.value};save('progress',d.m)}
  else if(d.p){const p=plan();p[d.p]=d.p==='target'?num(t.value,5,960,p.target):t.value;save('plans',curPlan);retime(p);if(d.p==='goal')$('#goal').innerHTML=hints(t.value)}
  else if(d.o){S.progress.outcomes={...prog('outcomes'),['b'+d.o]:t.value};save('progress','outcomes');$('#built').innerHTML=builtView()}
  else if(d.b){const p=plan(),b=p.blocks[d.i];b[d.b]=d.b==='min'?num(t.value,1,480,b.min):t.value;save('plans',curPlan);retime(p)}
  else if(d.r){back()[d.r]=t.value;if(d.r==='who')$('#cmp').innerHTML=compare(back());save('teachbacks',curBack)}
  else if(d.f){F[d.f]=t.value;$('#acts').innerHTML=actList()}
});
main.addEventListener('change',e=>{const t=e.target,d=t.dataset;
  if(d.q){S.progress[d.m]={...prog(d.m),['a'+d.q]:+t.value};save('progress',d.m,1);render()}
  else if(d.s){const r=back();r.scores={...r.scores,[d.s]:+t.value};save('teachbacks',curBack);$('#verdict').textContent=verdict(r);$('#cmp').innerHTML=compare(r)}
  else if(t.id==='gsize')N.size=+t.value;
  else if(t.id==='restore'){if(t.files[0])restore(t.files[0]);t.value=''}
  else if(t.id==='which'){curPlan=t.value;render()}
  else if(t.id==='len'){T.len=T.left=t.value*60;T.end=0;run();paint()}
  else if(d.p==='target')t.value=plan().target; else if(d.b==='min')t.value=plan().blocks[d.i].min;
});
function start(d){
  d=d||{};if(d.T)Object.assign(T,d.T);curPlan=d.curPlan??null;curBack=d.curBack??null;if(d.F)Object.assign(F,d.F);if(d.V)V=d.V;if(d.R)R=d.R;
  for(const k of d.dirty||[]){const [l,id]=k.split('/');dirty.add(k);if(d.S?.[l]?.[id])S[l][id]=d.S[l][id]}
  run();render();connect();
}
// ---- Text size, and the installable app (only on the website) ----
let z=1;try{z=[1,1.15,1.3].includes(+localStorage.getItem('ttt-size'))?+localStorage.getItem('ttt-size'):1}catch{}
const size=()=>{main.style.zoom=z;$('#aa').setAttribute('aria-label',`Text size: ${z===1?'normal':z===1.15?'large':'extra large'}. Change it`)};size();
$('#aa').onclick=()=>{z=z===1?1.15:z===1.15?1.3:1;try{localStorage.setItem('ttt-size',z)}catch{}size()};
if(!window.claude&&/^http/.test(location.protocol)){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l);navigator.serviceWorker?.register('sw.js').catch(()=>{})}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({S:clone(S),dirty:[...dirty,...busy],curPlan,curBack,T:{...T},F:{...F},V:clone(V),R:R&&clone(R)}));
hot?.ready?hot.ready(start):start(hot?.data);
}
