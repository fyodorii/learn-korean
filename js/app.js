/* منطق التطبيق: التقدّم، الاختبارات، المراجعة المتباعدة، الصفحات */
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const app=document.getElementById('app');
const today=()=>{const t=new Date();return Math.floor((t.getTime()-t.getTimezoneOffset()*60000)/86400000)};
const IV=[0,1,3,7,14,30];
let S={done:{},test:{},rev:{},srs:{},vp:{},streak:0,last:''};
try{
  const s=JSON.parse(localStorage.getItem('ko-path')||'null');
  if(s&&typeof s==='object')Object.assign(S,s);
  else{const o=JSON.parse(localStorage.getItem('ko30s')||'null');if(o&&o.done)Object.keys(o.done).forEach(k=>{S.done['l1-'+k]=o.done[k]})}
}catch(e){}
const norm=()=>['done','test','rev','srs','vp'].forEach(k=>{if(!S[k]||typeof S[k]!=='object')S[k]={}});norm();delete S.box;
let CL={ref:null,on:false},pushing=false,pend=false,ptm;
const push=async()=>{if(!CL.ref)return;if(pushing){pend=true;return}pushing=true;try{await CL.ref.set({s:JSON.stringify(S),t:S.ts||0})}catch(e){if(e&&e.code==='invalid_argument'){CL.ref=null;CL.on=false;const f=document.getElementById('cloudSt');if(f)f.textContent=cloudTxt()}}pushing=false;if(pend){pend=false;push()}};
const save=(bump=true)=>{if(bump)S.ts=Date.now();try{localStorage.setItem('ko-path',JSON.stringify(S))}catch(e){}if(bump){clearTimeout(ptm);ptm=setTimeout(push,1200)}};
const isDone=o=>S.done[o.id]!=null;
const doneN=()=>ALL.filter(isDone).length;
const key=w=>w.ko+'|'+w.ar;
const uniq=list=>{const m=new Map();list.forEach(w=>{if(!m.has(key(w)))m.set(key(w),w)});return[...m.values()]};
const learned=()=>uniq(ALL.filter(isDone).flatMap(o=>o.V.filter(w=>!w.L)));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const dkey=t=>t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate();
const WM=new Map();ALL.forEach(o=>o.V.forEach(w=>{if(!WM.has(key(w)))WM.set(key(w),w)}));LV.forEach(lv=>lv.vpw.forEach(w=>{if(!WM.has(key(w)))WM.set(key(w),w)}));
const addW=ws=>{const d=today();ws.forEach(w=>{const k=key(w);if(!S.srs[k])S.srs[k]={b:1,d:d+1}})};
const hang=s=>[...(s||'')].filter(c=>c>='가'&&c<='힣');
const hasEo=s=>hang(s).some(c=>{const v=Math.floor((c.charCodeAt(0)-0xAC00)/28)%21;return v===4||v===6});
const addCards=o=>{const d=today();o.V.forEach(w=>{const k=key(w);if(!S.srs[k])S.srs[k]={b:1,d:d+1}})};
if(!Object.keys(S.srs).length&&doneN()){const d=today();ALL.filter(isDone).forEach(o=>o.V.forEach(w=>{S.srs[key(w)]={b:1,d}}))}
save(false);
const dueKeys=()=>{const d=today();return Object.keys(S.srs).filter(k=>S.srs[k].d<=d&&WM.has(k))};
const dueN=()=>dueKeys().length;
const stage=k=>(S.srs[k]||{b:0}).b;
const lvMastery=lv=>{const ws=uniq(lv.les.flatMap(o=>o.V));const ok=ws.filter(w=>stage(key(w))>=2).length;return{ok,n:ws.length,need:Math.ceil(ws.length*.8)}};

let tt;
const toast=m=>{const t=document.getElementById('toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
const koVoice=()=>{try{return speechSynthesis.getVoices().find(v=>/^ko/i.test(v.lang))}catch(e){return null}};
let warned=false;
const say=txt=>{
  try{
    if(!('speechSynthesis' in window)){toast('متصفحك لا يدعم الصوت');return}
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(txt.replace(/[→←]/g,', '));u.lang='ko-KR';u.rate=.8;
    const v=koVoice();if(v)u.voice=v;else if(!warned){warned=true;toast('إن لم تسمع صوتًا: أضف اللغة الكورية من إعدادات جهازك')}
    speechSynthesis.speak(u);
  }catch(e){toast('تعذّر تشغيل الصوت')}
};
try{speechSynthesis.getVoices()}catch(e){}
const cloudTxt=()=>CL.on?'تقدّمك محفوظ في حسابك تلقائيًا، ويعود إليك على أي جهاز تفتح منه التطبيق.':'تقدّمك محفوظ في هذا المتصفح فقط الآن. احفظ نسخة احتياطية حتى لا يضيع.';
const cloudInit=async()=>{try{const c=window.claude;if(!c||!c.use)return;const u=await c.use('user');const db=await c.use('db');if(!u||!db)return;const id=await u.id();if(!id)return;const ref=db.doc('data/users/'+id+'/progress');const snap=await ref.get();CL.ref=ref;CL.on=true;const d=snap.exists?snap.data():null;
  if(d&&typeof d.s==='string'&&(!S.ts||(d.t||0)>S.ts)){const r=JSON.parse(d.s);if(r&&typeof r==='object'){S={done:{},test:{},rev:{},srs:{},vp:{},streak:0,last:''};Object.assign(S,r);norm();save(false);toast('استعدت تقدّمك من حسابك');route();return}}
  if(!d||(d.t||0)<(S.ts||0)){if(!S.ts)S.ts=Date.now();push()}
  const f=document.getElementById('cloudSt');if(f)f.textContent=cloudTxt()}catch(e){}};
setTimeout(cloudInit,0);
let DIC=null;const SP={i:0,busy:false,txt:'',items:[]};
const reasonTxt=c=>({not_granted:'لم يُسمح باستخدام الميكروفون لهذه الصفحة. فعّله من قائمة الأذونات ثم حاول.',unavailable:'التعرّف على الكلام الكوري غير متاح هنا. جرّب متصفح Chrome على الكمبيوتر.',dismissed:'أُغلق طلب الإذن. اضغط الزر مرة أخرى.',rate_limited:'الخدمة مشغولة، انتظر قليلًا ثم حاول.',no_gesture:'اضغط الزر مرة أخرى.'}[c]||'تعذّر الاستماع، حاول مرة أخرى.');
const spMsg=m=>{const h=document.getElementById('spHeard');if(h)h.textContent=m};
const lev=(a,b)=>{const m=a.length,n=b.length,d=[];for(let i=0;i<=m;i++){d[i]=[i]}for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]};
function spEval(){const w=SP.items[SP.i];if(!w)return;const heard=SP.txt.trim();SP.txt='';const a=hang(w.ko),b=hang(heard);const sc=b.length?Math.max(0,Math.round(100*(1-lev(a,b)/Math.max(a.length,b.length)))):0;spMsg(heard?'سمعتُ: '+heard:'لم أسمع كلامًا واضحًا.');const r=document.getElementById('spRes');if(r)r.innerHTML=`<div class="spsc ${sc>=90?'g':sc>=70?'m':'b'}"><b>${ar(sc)}٪</b><span>${sc>=90?'ممتاز! نطقك واضح ومفهوم.':sc>=70?'جيد وقريب. اسمع النموذج مرة وكرّر.':'حاول مرة أخرى: اسمع النموذج ببطء، ثم قلها مقطعًا مقطعًا.'}</span></div>`}
function spRender(){const w=SP.items[SP.i];if(!w)return;document.querySelectorAll('[data-sp]').forEach(b=>b.classList.toggle('on',+b.dataset.sp===SP.i));const t=document.getElementById('spWord');if(t){t.textContent=w.ko;document.getElementById('spP').textContent=w.p+' · '+w.ar;document.getElementById('spSay').dataset.say=w.ko;spMsg('');document.getElementById('spRes').innerHTML=''}}
const spShow=()=>document.querySelectorAll('.spk').forEach(e=>{e.querySelector('.spOn').hidden=!DIC;e.querySelector('.spOff').hidden=!!DIC});
const mkWebDic=()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return null;let rec=null;const hp=[],hf=[],hs=[];const emit=(a,x)=>a.forEach(f=>{try{f(x)}catch(e){}});
  return{start(o){return new Promise((res,rej)=>{try{rec=new R();rec.lang=o&&o.language==='ko'?'ko-KR':'ko-KR';rec.interimResults=true;rec.continuous=false;let reason='stopped';
    rec.onstart=()=>{emit(hs,{state:'listening'});res()};
    rec.onresult=e=>{let fin='',part='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=t;else part+=t}if(part)emit(hp,{text:part});if(fin)emit(hf,{text:fin})};
    rec.onerror=e=>{reason=e.error==='not-allowed'||e.error==='service-not-allowed'?'not_granted':e.error==='language-not-supported'?'unavailable':e.error==='no-speech'||e.error==='aborted'?'stopped':'upstream_error';if(reason!=='stopped')rej({code:reason})};
    rec.onend=()=>{rec=null;emit(hs,{state:'idle',reason})};
    emit(hs,{state:'starting'});rec.start()}catch(e){rej({code:'upstream_error'})}})},
  stop(){try{rec&&rec.stop()}catch(e){}return Promise.resolve()},active(){return!!rec},onPartial(f){hp.push(f)},onFinal(f){hf.push(f)},onState(f){hs.push(f)}}};
setTimeout(async()=>{try{const c=window.claude;if(c&&c.use)DIC=await c.use('dictation')}catch(e){DIC=null}if(!DIC)DIC=mkWebDic();
  if(DIC){DIC.onPartial(({text})=>{if(text)spMsg('أسمع: '+text)});DIC.onFinal(({text})=>{SP.txt+=text;DIC.stop().catch(()=>{})});DIC.onState(({state,reason})=>{SP.busy=state!=='idle';const b=document.getElementById('spMic');if(b){b.textContent=SP.busy?'أستمع... اضغط للإيقاف':'اضغط وتكلّم';b.classList.toggle('on',SP.busy)}if(state==='idle'){if(SP.txt.trim())spEval();else if(reason&&reason!=='stopped'&&reason!=='viewer_stopped')spMsg(reasonTxt(reason))}})}
  spShow()},0);

/* قواعد الإتقان */
const PASS=.8;
const CPS=[];LV.forEach(lv=>{const n=Math.floor((lv.les.length-1)/6);for(let j=1;j<=n;j++)CPS.push({lv,j,id:'cp-'+lv.k+'-'+j,from:(j-1)*6+1,to:j*6})});
const cpLes=c=>c.lv.les.slice(c.from-1,c.to);
const cpReq=o=>o.i>1&&(o.i-1)%6===0?CPS.find(c=>c.lv.k===o.lv&&c.to===o.i-1):null;
const levelOpen=k=>k===1||S.test[k-1]!=null;
const lvDone=lv=>lv.les.every(isDone);
const lessonOpen=o=>{if(!levelOpen(o.lv))return false;if(o.i===1)return true;if(!isDone(ALL[o.g-1]))return false;const c=cpReq(o);return !c||S.rev[c.id]!=null};
const cpOpen=c=>levelOpen(c.lv.k)&&cpLes(c).every(isDone);
const nextStep=()=>{for(const lv of LV){if(!levelOpen(lv.k))return null;for(const o of lv.les){const c=cpReq(o);if(c&&S.rev[c.id]==null&&cpOpen(c))return{c};if(!isDone(o))return{o}}if(S.vp[lv.k]==null)return{vp:lv};if(S.test[lv.k]==null)return{lv}}return null};
const stepHref=()=>{if(dueN())return'#review';const n=nextStep();return !n?'#review':n.o?'#'+n.o.id:n.c?'#'+n.c.id:n.vp?'#vocab-'+n.vp.k:'#test-'+n.lv.k};
const cpName=c=>'مراجعة الدروس '+ar(c.from)+'–'+ar(c.to);

function home(){
  const n=nextStep(),dn=doneN(),due=dueN();
  const track=LV.map(lv=>{const d=lv.les.filter(isDone).length,open=levelOpen(lv.k),on=n&&((n.o&&n.o.lv===lv.k)||(n.c&&n.c.lv.k===lv.k)||(n.vp&&n.vp.k===lv.k)||(n.lv&&n.lv.k===lv.k));return `<a class="tk ${on?'on':''} ${open?'':'lk'}" href="#lvl-${lv.k}"><b>${ar(lv.k)}. ${lv.t}</b><small>${!open?'مقفل':S.test[lv.k]!=null?'أتقنته':ar(d)+' من '+ar(lv.les.length)+' درسًا'}</small><i><u style="width:${S.test[lv.k]!=null?100:d/lv.les.length*90}%"></u></i></a>`}).join('');
  const lvls=LV.map(lv=>{
    const open=levelOpen(lv.k);
    const cells=lv.les.map(o=>{const st=isDone(o)?'done':(n&&n.o===o)?'cur':lessonOpen(o)?'todo':'todo lock';return `<a class="cell ${st}" href="#${o.id}" aria-label="الدرس ${ar(o.i)}: ${o.t}"><span class="n">${ar(o.i)}</span><span class="ch" lang="ko">${o.c}</span></a>`}).join('');
    const titles=lv.les.map(o=>`<a class="${isDone(o)?'done':lessonOpen(o)?'':'lk'}" href="#${o.id}">${ar(o.i)}. ${o.t}</a>`).join('');
    const cps=CPS.filter(c=>c.lv===lv).map(c=>{const p=S.rev[c.id]!=null,op=cpOpen(c);return `<a class="btn ${p?'alt':op?'red':'alt dim'}" href="#${c.id}">${cpName(c)}${p?' · اجتزتها':''}</a>`}).join('');
    const passed=S.test[lv.k]!=null,ms=lvMastery(lv);
    const tinfo=passed?`<span>أتقنت المستوى</span>`:lvDone(lv)?`<span>${ms.ok>=ms.need?'جاهز: ١٥ سؤالًا بدون نطق مكتوب، تنجح بـ ١٢':'ثبّت '+ar(ms.need)+' كلمة بالمراجعة (ثبّتّ '+ar(ms.ok)+')'}</span>`:`<span style="color:var(--mut);font-weight:400">يُفتح بعد ختم الدروس الـ ${ar(lv.les.length)} وتثبيت كلماتها</span>`;
    return `<div class="lvl ${open?'':'lkd'}" id="lvl-${lv.k}"><div class="lh"><h2>المستوى ${ar(lv.k)}: ${lv.t}${open?'':' <small class="lockt">مقفل</small>'}</h2><p>${lv.s} · ${lv.g} · ${lv.d}</p></div>${open?'':`<p class="lockm">يُفتح عندما تجتاز اختبار المستوى ${ar(lv.k-1)}.</p>`}<div class="sheet ${lv.les.length===12?'s12':''}">${cells}</div><div class="ltitles">${titles}</div><div class="ltest">${cps}<a class="btn ${S.vp[lv.k]!=null?'alt':lvDone(lv)?'red':'alt'}" href="#vocab-${lv.k}">حزمة المفردات (${ar(lv.vpw.length)} كلمة)${S.vp[lv.k]!=null?' · اجتزتها':''}</a><a class="btn ${passed||!lvDone(lv)||S.vp[lv.k]==null?'alt':'red'}" href="#test-${lv.k}">اختبار المستوى ${ar(lv.k)}</a>${tinfo}</div></div>`}).join('');
  let go;
  if(due)go=`<a class="go" href="#review"><div><span>قبل أي درس جديد</span><b>مراجعة اليوم: ${ar(due)} بطاقة</b></div><em>راجع الآن</em></a>`;
  else if(!n)go=`<a class="go" href="#review"><div><span>أتقنت المستويات الستة</span><b>تابع المراجعة اليومية</b></div><em>المراجعة</em></a>`;
  else if(n.o)go=`<a class="go" href="#${n.o.id}"><div><span>${dn?'خطوتك التالية':'درسك الأول'} · المستوى ${ar(n.o.lv)}</span><b>${ar(n.o.i)}. ${n.o.t}</b></div><em>ابدأ</em></a>`;
  else if(n.c)go=`<a class="go" href="#${n.c.id}"><div><span>محطة مراجعة · المستوى ${ar(n.c.lv.k)}</span><b>${cpName(n.c)}</b></div><em>ابدأ</em></a>`;
  else if(n.vp)go=`<a class="go" href="#vocab-${n.vp.k}"><div><span>أنهيت دروس المستوى ${ar(n.vp.k)}</span><b>حزمة مفردات المستوى ${ar(n.vp.k)}</b></div><em>ابدأ</em></a>`;
  else go=`<a class="go" href="#test-${n.lv.k}"><div><span>أنهيت دروس المستوى ${ar(n.lv.k)}</span><b>اختبار المستوى ${ar(n.lv.k)}</b></div><em>افتح</em></a>`;
  app.innerHTML=`
<section class="hero band"><div class="wrap">
<div class="hhead"><div><h1>الكورية من الصفر إلى الإتقان</h1><p>٩٠ درسًا بشرح مفصّل في ٦ مستويات، ومراجعة يومية إلزامية. لا تنتقل حتى تتقن.</p></div>
<div class="stats"><div class="st"><b>${ar(dn)} / ${ar(ALL.length)}</b><span>درسًا مختومًا</span></div><div class="st"><b>${ar(learned().length)}</b><span>كلمة تعرفها</span></div><div class="st"><b>${ar(S.streak||0)}</b><span>أيام متتالية</span></div></div></div>
${go}
<div class="track">${track}</div>
</div></section>
<section class="band" style="padding-bottom:0"><div class="wrap"><h2>منهج الإتقان</h2><div class="rules">
<div><b>١</b><h3>الدروس بالترتيب</h3><p>كل درس يُفتح بعد ختم الذي قبله، وختمه يحتاج ٨٠٪.</p></div>
<div><b>٢</b><h3>المراجعة اليومية أولًا</h3><p>كل كلمة تعود إليك بعد يوم، ثم ٣ أيام، ثم أسبوع، ثم أسبوعين، ثم شهر. لا درس جديد قبل إنهاء بطاقات اليوم.</p></div>
<div><b>٣</b><h3>محطة كل ٦ دروس</h3><p>اختبار قصير يجمع الدروس الستة السابقة، ولا يُفتح ما بعده حتى تجتازه.</p></div>
<div><b>٤</b><h3>مفردات وتثبيت</h3><p>بعد الدروس تدرس حزمة مفردات المستوى، ثم تثبّت ٨٠٪ من كلمات الدروس بالمراجعة قبل الاختبار.</p></div>
<div><b>٥</b><h3>اختبار بلا مساعدة</h3><p>نص قراءة وأسئلة بدون نطق مكتوب، تنجح بـ ٨٠٪، ثم يُفتح المستوى التالي.</p></div>
</div></div></section>
<section class="band"><div class="wrap">${lvls}
<div class="note"><h3>كم يحتاج الإتقان؟</h3><p>المدد بجانب كل مستوى تقريبية لمن يدرس نحو نصف ساعة يوميًا. الوصول إلى المستوى المتقدم يحتاج عادةً سنة ونصف إلى سنتين، مع سماع الكورية والتحدث بها خارج التطبيق.</p></div>
</div></section>
<section class="band" style="padding-top:0"><div class="wrap"><div class="note"><h3>حفظ التقدّم</h3><p id="cloudSt">${cloudTxt()}</p><div class="row" style="justify-content:flex-start"><button class="btn alt" id="bkCopy">انسخ نسخة احتياطية</button><button class="btn alt" id="bkShow">استعد من نسخة</button></div><div id="bkBox" hidden><textarea id="bkTxt" rows="3" placeholder="الصق النسخة الاحتياطية هنا"></textarea><div class="row" style="justify-content:flex-start"><button class="btn" id="bkLoad">استعد التقدّم</button></div></div></div></div></section>
<footer class="band"><div class="wrap">النطق المكتوب بالعربي والإنجليزي تقريبي، والمرجع هو زر الصوت.</div></footer>`;
}

/* الاختبارات */
let Q=null;
const DG={'١':'واحد','٢':'اثنان','٣':'ثلاثة','٤':'أربعة','٥':'خمسة','٦':'ستة','٧':'سبعة','٨':'ثمانية','٩':'تسعة','١٠':'عشرة'};
const tok=a=>(a||'').replace(/\([^)]*\)/g,'').split(/[\/،,]/).map(t=>t.trim().replace(/^أنا /,'')).filter(Boolean).map(t=>DG[t]||t);
const ovl=(a,b)=>{const x=tok(a);return tok(b).some(t=>x.includes(t))};
const mk=(it,ty,pool)=>{const ds=[],seen=new Set([it.ko,it.ar,it.p]);for(const p of shuf(pool)){if(ds.length>=2)break;if(p.nq||p.L!==it.L||!!p.S!==!!it.S||seen.has(p.ko)||seen.has(p.p)||(!it.L&&(seen.has(p.ar)||ovl(p.ar,it.ar)||ds.some(d=>ovl(d.ar,p.ar)))))continue;ds.push(p);seen.add(p.ko);seen.add(p.p);if(!it.L)seen.add(p.ar)}return ds.length?{it,ty,opts:shuf([it,...ds])}:null};
const mkOrd=it=>{const tk=it.ko.split(' ');let ch=tk.map((t,i)=>i);for(let n=0;n<6&&ch.every((v,i)=>v===i);n++)ch=shuf(ch);return {it,ty:'ord',tk,ch,sel:[]}};
const canOrd=x=>!x.nq&&x.ko.split(' ').length>=2&&!x.ko.includes('→');
const mkDic=(w,pool,mx)=>{const t=hang(w.ko);if(t.length<2||t.length>(mx||6)||w.ko.includes('→'))return null;const extra=shuf([...new Set(pool.flatMap(x=>hang(x.ko)))].filter(c=>!t.includes(c))).slice(0,2);const tk=t.concat(extra);return {it:w,ty:'dic',tk,ch:shuf(tk.map((x,i)=>i)),sel:[],target:t.join('')}};
const rqs=id=>(RD[id]?RD[id].q:[]).map(a=>({ty:'rq',q:a[0],it:a[1],opts:shuf(a.slice(1))}));
const types=()=>koVoice()?['ka','ak','lk']:['ka','ak'];
const wordQs=(ws,pool,n)=>{const T=types();let i=0;const out=[];for(const w of shuf(ws)){if(out.length>=n)break;const q=mk(w,w.L?'kp':T[i%T.length],pool);if(q){out.push(q);if(!w.L)i++}}return out};
const pack=(qs,extra)=>Object.assign({qs,need:Math.ceil(qs.length*PASS),i:0,score:0,ans:null,res:[]},extra);
function buildQuiz(o){
  const near=uniq(ALL.slice(Math.max(0,o.g-2),o.g+2).flatMap(x=>x.V.concat(x.X)));
  const qs=wordQs(o.V,near,3);
  const mx=o.lv===1?4:6,dw=shuf(o.V.filter(w=>!w.L&&hang(w.ko).length>=2&&hang(w.ko).length<=mx))[0];const dq=dw&&mkDic(dw,near,mx);if(dq)qs.push(dq);else qs.push(...wordQs(o.V.filter(w=>!qs.some(q=>q.it===w)),near,1));
  const os=shuf(o.X.filter(canOrd))[0];if(os)qs.push(mkOrd(os));
  for(const x of shuf(o.X.filter(x=>x!==os&&!x.nq))){if(qs.length>=5)break;const q=mk(x,'ka',near);if(q)qs.push(q)}
  if(qs.length<5)qs.push(...wordQs(o.V.filter(w=>!qs.some(q=>q.it===w)),near,5-qs.length));
  const prev=uniq(ALL.slice(0,o.g).filter(isDone).flatMap(x=>x.V.filter(w=>!w.L))),big=uniq(ALL.slice(0,o.g+1).flatMap(x=>x.V));
  wordQs(prev,big,2).forEach(q=>{q.ty='ka';q.rev=true;qs.push(q)});
  return pack(qs,{o});
}
function buildMix(ls,n,nm,no,extra,pre){
  const words=uniq(ls.flatMap(x=>x.V)),sents=uniq(ls.flatMap(x=>x.X)).filter(x=>!x.nq&&!x.ko.includes('→'));
  const ss=shuf(sents),os=ss.filter(canOrd).slice(0,no),ms=[];
  for(const x of ss){if(ms.length>=nm)break;if(os.includes(x))continue;const q=mk(x,'ka',sents);if(q)ms.push(q)}
  return pack((pre||[]).concat(shuf(wordQs(words,words,n-os.length-ms.length).concat(ms,os.map(mkOrd)))),extra);
}
const buildCp=c=>buildMix(cpLes(c),10,2,2,{cp:c},rqs(c.id));
const buildTest=lv=>buildMix(lv.les.map(o=>({V:o.V.filter(w=>!w.L),X:o.X})),15,3,3,{lv,noP:true},rqs('test-'+lv.k));
const buildVp=lv=>{const ws=lv.vpw,T=types();let i=0;const qs=[];for(const w of shuf(ws)){if(qs.length>=12)break;const q=mk(w,T[i%T.length],ws);if(q){qs.push(q);i++}}return pack(qs,{vp:lv})};
function renderQuiz(){
  const el=document.getElementById('quiz');if(!el||!Q)return;
  const dots=Q.qs.map((q,k)=>`<i class="${k<Q.res.length?(Q.res[k]?'r':'w'):k===Q.i?'c':''}"></i>`).join('');
  if(Q.i>=Q.qs.length){
    const pass=Q.score>=Q.need;let msg,next='';
    if(Q.lv){const nl=LV[Q.lv.k];msg=pass?(nl?'مبروك! أتقنت المستوى '+ar(Q.lv.k)+' وفُتح المستوى '+ar(nl.k)+'.':'مبروك! أتقنت المستويات الستة.'):'تحتاج '+ar(Q.need)+' إجابة صحيحة على الأقل. راجع الشرح المفصّل للدروس التي أخطأت فيها ثم أعد المحاولة.';if(pass)next=`<a class="btn red" href="${stepHref()}">خطوتك التالية</a>`}
    else if(Q.vp){msg=pass?'ممتاز! دخلت كلمات الحزمة المراجعة اليومية.':'تحتاج '+ar(Q.need)+' من '+ar(Q.qs.length)+'. راجع المواضيع ثم أعد المحاولة.';if(pass)next=`<a class="btn red" href="${stepHref()}">خطوتك التالية</a>`}
    else if(Q.cp){msg=pass?'ممتاز! اجتزت محطة المراجعة وفُتح الدرس '+ar(Q.cp.to+1)+'.':'تحتاج '+ar(Q.need)+' من '+ar(Q.qs.length)+'. أعد قراءة الشرح المفصّل للدروس '+ar(Q.cp.from)+'–'+ar(Q.cp.to)+' ثم حاول مرة أخرى.';if(pass)next=`<a class="btn red" href="${stepHref()}">خطوتك التالية</a>`}
    else{msg=pass?'ممتاز! خُتم هذا الدرس، ودخلت كلماته بطاقات المراجعة من الغد.':'تحتاج '+ar(Q.need)+' من '+ar(Q.qs.length)+' لختم الدرس. اقرأ الشرح المفصّل مرة أخرى ثم أعد المحاولة.';if(pass)next=`<a class="btn red" href="${stepHref()}">خطوتك التالية</a>`}
    el.innerHTML=`<div class="res"><div class="dots" style="justify-content:center;margin-bottom:12px">${dots}</div><div class="big">${ar(Q.score)} من ${ar(Q.qs.length)}</div><p>${msg}</p><div class="row"><button class="btn alt" id="qRe">أعد الاختبار</button>${next}</div></div>`;
    return;
  }
  const q=Q.qs[Q.i],it=q.it,done=Q.ans!=null;
  const tag=q.rev?'<span class="tag">مراجعة من درس سابق</span>':'';
  let pr='',body='';
  if(q.ty==='rq'){
    pr=`<span class="tag">سؤال عن النص</span><div class="qp"><span class="qa" style="font-size:clamp(20px,4vw,26px)">${q.q}</span></div>`;
    body=`<div class="opts">${q.opts.map((w,k)=>{let c='opt'+(/[가-힣]/.test(w)?' ko':'');if(done){if(w===it)c+=' right';else if(!q.ok&&k===Q.ans)c+=' wrong'}return `<button class="${c}" data-opt="${k}" ${done?'disabled':''}>${w}</button>`}).join('')}</div>`;
  }else if(q.ty==='ord'||q.ty==='dic'){
    const tts=!!koVoice(),need=q.ty==='dic'?q.target.length:q.tk.length;
    pr=q.ty==='ord'?`<p class="qt">رتّب الكلمات لتكوّن هذه الجملة:</p><div class="qp"><span class="qa" style="font-size:clamp(20px,4vw,26px)">${it.ar}</span></div>`:`<p class="qt">إملاء: ${tts?'اسمع الكلمة ثم':''} ركّبها من المقاطع</p><div class="qp">${tts?`<button class="play" data-say="${it.ko}" aria-label="شغّل الصوت">${SPK}</button>`:''}<span class="qa" style="font-size:22px">${tts?it.ar:it.p+' · '+it.ar}</span></div>`;
    body=`<div class="build ko">${q.sel.map((c,k)=>`<button class="chip on" data-un="${k}" ${done?'disabled':''}>${q.tk[c]}</button>`).join('')||'<span class="ph">اضغط الكلمات بالترتيب</span>'}</div><div class="pool ko">${q.ch.map(c=>q.sel.includes(c)?'':`<button class="chip" data-ch="${c}" ${done?'disabled':''}>${q.tk[c]}</button>`).join('')}</div>${done?'':`<div class="row"><button class="btn alt" id="qClr">امسح</button><button class="btn" id="qChk" ${q.sel.length<need?'disabled':''}>تحقّق</button></div>`}`;
  }else{
    if(q.ty==='kp')pr=`<p class="qt">كيف يُنطق هذا؟</p><div class="qp"><span class="qk ko">${it.ko}</span></div>`;
    if(q.ty==='ka')pr=`${tag}<p class="qt">${it.S?'ما معنى هذه الجملة؟':'ما معنى هذه الكلمة؟'}</p><div class="qp"><span class="qk ko" ${it.S?'style="font-size:clamp(24px,5vw,34px)"':''}>${it.ko}</span><button class="say" data-say="${it.ko}" aria-label="استمع">${SPK}</button></div>`;
    if(q.ty==='ak')pr=`<p class="qt">كيف تقول بالكورية:</p><div class="qp"><span class="qa">${it.ar}</span></div>`;
    if(q.ty==='lk')pr=`<p class="qt">اضغط واسمع، ثم اختر ما سمعته</p><div class="qp"><button class="play" data-say="${it.ko}" aria-label="شغّل الصوت">${SPK}</button></div>`;
    const lab=w=>q.ty==='kp'?`${w.p}<span class="r">${w.r}</span>`:q.ty==='ka'?w.ar:Q.noP?`<span class="k ko">${w.ko}</span>`:`<span class="k ko">${w.ko}</span><span class="p">${w.p}</span><span class="r">${w.r}</span>`;
    body=`<div class="opts">${q.opts.map((w,k)=>{let c='opt';if(done){if(w===it)c+=' right';else if(!q.ok&&k===Q.ans)c+=' wrong'}return `<button class="${c}" data-opt="${k}" ${done?'disabled':''}>${lab(w)}</button>`}).join('')}</div>`;
  }
  let fb='';
  if(done&&q.ty==='rq')fb=`<p class="fb" style="color:var(${q.ok?'--blue':'--red'})">${q.ok?'صح!':'الصحيح: '+it}</p><div class="row"><button class="btn" id="qNext">${Q.i+1<Q.qs.length?'التالي':'النتيجة'}</button></div>`;
  else if(done)fb=`<p class="fb" style="color:var(${q.ok?'--blue':'--red'})">${q.ok?'صح!':'الصحيح:'} <span class="ko">${it.ko}</span> = ${it.p} <span class="r">(${it.r})</span>${it.ar?' · '+it.ar:''}</p><div class="row"><button class="btn" id="qNext">${Q.i+1<Q.qs.length?'التالي':'النتيجة'}</button></div>`;
  el.innerHTML=`<div class="qtop"><span>سؤال ${ar(Q.i+1)} من ${ar(Q.qs.length)}</span><div class="dots">${dots}</div></div>${pr}${body}${fb}`;
}
const answer=(ok,k)=>{const q=Q.qs[Q.i];q.ok=ok;Q.ans=k==null?-1:k;if(ok)Q.score++;Q.res.push(ok);renderQuiz();const nb=document.getElementById('qNext');if(nb)nb.focus()};
function streak(){const t=new Date(),k=dkey(t),y=new Date(t);y.setDate(t.getDate()-1);if(S.last!==k){S.streak=S.last===dkey(y)?(S.streak||0)+1:1;S.last=k}}
function finishQuiz(){
  if(Q.score<Q.need)return;
  const s=document.querySelector('.seal');
  const stampIt=()=>{if(s){s.classList.add('on');s.classList.remove('stamp');void s.offsetWidth;s.classList.add('stamp')}};
  if(Q.lv){const first=S.test[Q.lv.k]==null;S.test[Q.lv.k]=Math.max(S.test[Q.lv.k]||0,Q.score);streak();save();if(first){stampIt();toast(LV[Q.lv.k]?'فُتح المستوى '+ar(Q.lv.k+1)+'!':'أتقنت المستويات الستة!')}return}
  if(Q.vp){const first=S.vp[Q.vp.k]==null;S.vp[Q.vp.k]=Q.score;addW(Q.vp.vpw);streak();save();if(first)toast('أحسنت! دخلت كلمات الحزمة المراجعة');return}
  if(Q.cp){const first=S.rev[Q.cp.id]==null;S.rev[Q.cp.id]=Q.score;streak();save();if(first){stampIt();toast('اجتزت محطة المراجعة!')}return}
  const o=Q.o,first=!isDone(o);
  S.done[o.id]=Q.score;addCards(o);streak();save();
  if(first){stampIt();toast('أحسنت! خُتم الدرس')}
}
function lockPage(back,meta,title,msg,href,btn){
  app.innerHTML=`<section class="dhead band"><div class="narrow dh"><div><a class="back" href="${back[0]}">‹ ${back[1]}</a><p class="meta">${meta}</p><h1>${title}</h1></div><div class="seal lockseal" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div></div></section>
<section class="band"><div class="narrow"><div class="idea"><p>${msg}</p></div><div class="row" style="justify-content:flex-start"><a class="btn red" href="${href}">${btn}</a>${href!=='#review'?'<a class="btn alt" href="#review">المراجعة</a>':''}</div></div></section>`;
}
const dueMsg=()=>'عندك '+ar(dueN())+' بطاقة للمراجعة اليوم. أنهِها أولًا (تأخذ دقائق قليلة)، فالمراجعة شرط لكي لا تنسى ما تعلمته.';
const rdBlock=id=>{const r=RD[id];if(!r)return'';return `<div class="read panel"><h2>اقرأ: ${r.t}</h2><p class="hint" style="margin:0 0 10px">اقرأ النص بالكورية أولًا. اضغط على الجملة لتسمع نطقها، وافتح «المساعدة» فقط عند الحاجة. بعده سؤالان عن النص في أول الاختبار.</p>${r.x.map(P).map(x=>`<div class="rl"><button class="rk ko" data-say="${x.ko}">${x.ko}</button><details><summary>المساعدة</summary><span class="p">${x.p}</span><span class="r">${x.r}</span><span class="m">${x.ar}</span></details></div>`).join('')}</div>`};
function quizPage(back,meta,title,seal,intro,rid){
  app.innerHTML=`<section class="dhead band"><div class="narrow dh"><div><a class="back" href="${back[0]}">‹ ${back[1]}</a><p class="meta">${meta}</p><h1>${title}</h1></div><div class="seal ${seal[1]?'on':''}" lang="ko" style="font-size:clamp(28px,4vw,42px)">${seal[0]}</div></div></section>
<section class="band"><div class="narrow"><div class="idea">${intro}</div>${rid?'<div style="margin-top:24px">'+rdBlock(rid)+'</div>':''}<div class="quiz" id="quiz" style="margin-top:24px"></div></div></section>`;
}
function testPage(lv){
  const back=['#lvl-'+lv.k,'المستوى '+ar(lv.k)+': '+lv.t],t='اختبار المستوى '+ar(lv.k);
  if(!levelOpen(lv.k))return lockPage(back,lv.g,t,'هذا المستوى مقفل. اجتز اختبار المستوى '+ar(lv.k-1)+' أولًا.',stepHref(),'خطوتك التالية');
  if(!lvDone(lv)){const left=lv.les.filter(x=>!isDone(x));return lockPage(back,lv.g,t,'يُفتح الاختبار بعد ختم كل دروس المستوى. الدروس الباقية: '+ar(left.length)+' من '+ar(lv.les.length)+'.',stepHref(),'خطوتك التالية')}
  if(dueN())return lockPage(back,lv.g,t,dueMsg(),'#review','ابدأ المراجعة');
  const ms=lvMastery(lv);
  if(S.vp[lv.k]==null)return lockPage(back,lv.g,t,'قبل الاختبار ادرس حزمة مفردات المستوى واجتز اختبارها القصير.','#vocab-'+lv.k,'حزمة المفردات');
  if(ms.ok<ms.need)return lockPage(back,lv.g,t,'قبل الاختبار ثبّت كلمات المستوى بالمراجعة اليومية: الكلمة «تثبت» عندما تتذكرها في يوم لاحق. ثبّتّ '+ar(ms.ok)+' من '+ar(ms.n)+'، وتحتاج '+ar(ms.need)+'. تابع المراجعة يوميًا وسيُفتح الاختبار خلال أيام قليلة.','#review','المراجعة');
  const passed=S.test[lv.k]!=null;Q=buildTest(lv);
  quizPage(back,lv.g,t,['시험',passed],`<p>نص قراءة، ثم ${ar(Q.qs.length)} سؤالًا: أسئلة عن النص، وكلمات، ومعاني جمل، وترتيب جمل، <b>بدون النطق المكتوب</b>، لتتأكد أنك تقرأ الكورية بنفسك.</p><p>تنجح بـ ${ar(Q.need)} إجابة صحيحة، وعندها يُفتح ${LV[lv.k]?'المستوى '+ar(lv.k+1):'لقب الإتقان'}.${passed?' اجتزته من قبل، ويمكنك إعادته للتدريب.':''}</p>`,'test-'+lv.k);
  renderQuiz();
}
function cpPage(c){
  const back=['#lvl-'+c.lv.k,'المستوى '+ar(c.lv.k)+': '+c.lv.t],meta='محطة مراجعة',t=cpName(c);
  if(!levelOpen(c.lv.k))return lockPage(back,meta,t,'هذا المستوى مقفل بعد.',stepHref(),'خطوتك التالية');
  if(!cpOpen(c))return lockPage(back,meta,t,'تُفتح هذه المحطة بعد ختم الدروس '+ar(c.from)+'–'+ar(c.to)+'.',stepHref(),'خطوتك التالية');
  if(dueN())return lockPage(back,meta,t,dueMsg(),'#review','ابدأ المراجعة');
  const passed=S.rev[c.id]!=null;Q=buildCp(c);
  quizPage(back,meta,t,['복습',passed],`<p>نص قراءة، ثم ${ar(Q.qs.length)} سؤالًا تجمع الدروس الستة الماضية. تنجح بـ ${ar(Q.need)}.</p><p>قبل أن تبدأ: افتح الدروس وأعد قراءة «القاعدة في سطر» لكل درس.</p><p class="cpl">${cpLes(c).map(o=>`<a href="#${o.id}">${ar(o.i)}. ${o.t}</a>`).join('')}</p>`,c.id);
  renderQuiz();
}
function vpPage(lv){
  const back=['#lvl-'+lv.k,'المستوى '+ar(lv.k)+': '+lv.t],t='حزمة مفردات المستوى '+ar(lv.k);
  if(!levelOpen(lv.k))return lockPage(back,lv.g,t,'هذا المستوى مقفل بعد.',stepHref(),'خطوتك التالية');
  const passed=S.vp[lv.k]!=null;EOH=lv.k<=2;Q=buildVp(lv);
  app.innerHTML=`<section class="dhead band"><div class="narrow dh"><div><a class="back" href="${back[0]}">‹ ${back[1]}</a><p class="meta">${lv.g}</p><h1>${t}</h1></div><div class="seal ${passed?'on':''}" lang="ko" style="font-size:clamp(28px,4vw,42px)">단어</div></div></section>
<section class="band"><div class="narrow"><div class="idea"><p>${ar(lv.vpw.length)} كلمة إضافية في ${ar(lv.vp.length)} مواضيع، تكمّل كلمات الدروس. اسمع كل كلمة وكرّرها، ثم اجتز الاختبار (${ar(Q.qs.length)} سؤالًا، تنجح بـ ${ar(Q.need)}).</p><p>عند النجاح تدخل الكلمات المراجعة اليومية، وهذه الحزمة شرط قبل اختبار المستوى.${passed?' اجتزتها من قبل.':''}</p></div>
${lv.vp.map(th=>`<h2 style="margin-top:28px">${th.t}</h2><div class="words">${th.W.map(wcard).join('')}</div>`).join('')}
<h2 style="margin-top:32px">اختبار الحزمة</h2><div class="quiz" id="quiz"></div></div></section>`;
  renderQuiz();
}

/* الدرس */
let noPron=false,EOH=false;
const wcard=v=>`<button class="wc" data-say="${v.ko}" aria-label="استمع: ${v.r}"><span class="k ko">${v.ko}</span><span class="p">${v.p}</span><span class="r">${v.r}</span>${v.ar?`<span class="m">${v.ar}</span>`:''}${EOH&&hasEo(v.ko)?'<span class="eo">فيها ㅓ: «أو» بفم مفتوح</span>':''}${SPK}</button>`;
const scard=x=>`<div class="sc"><div><span class="k ko">${x.ko}</span><span class="p">${x.p}</span><span class="r">${x.r}</span><span class="m">${x.ar}</span></div><button class="say" data-say="${x.ko}" aria-label="استمع">${SPK}</button></div>`;
const bk=s=>{const m=s.match(/^(.+)=(.+)\|(.+)$/);if(!m)return'';const parts=m[1].split('+').map((p,i)=>{const a=p.split(':');return `<span class="pc c${i%3}"><b class="ko">${a[0]}</b><small>${a[1]}</small></span>`}).join('<i>+</i>');return `<div class="bd"><div class="bdr" dir="ltr">${parts}<i>=</i><span class="pc res"><b class="ko">${m[2]}</b><small>${m[3]}</small></span></div></div>`};
function lesson(o){
  const lv=LV[o.lv-1],pv=ALL[o.g-1],nx=ALL[o.g+1],d=o.d,back=['#lvl-'+o.lv,'المستوى '+ar(o.lv)+': '+lv.t],meta='الدرس '+ar(o.i)+' من '+ar(lv.les.length);
  if(!levelOpen(o.lv))return lockPage(back,meta,o.t,'هذا المستوى مقفل حتى تجتاز اختبار المستوى '+ar(o.lv-1)+'. الإتقان قبل الانتقال.',stepHref(),'خطوتك التالية');
  if(!lessonOpen(o)){const c=cpReq(o);return lockPage(back,meta,o.t,!isDone(pv)?'هذا الدرس يُفتح بعد ختم الدرس الذي قبله: «'+pv.t+'».':'قبل هذا الدرس اجتز «'+cpName(c)+'»، وهي محطة تثبّت ما تعلمته.',stepHref(),'خطوتك التالية')}
  if(!isDone(o)&&dueN())return lockPage(back,meta,o.t,dueMsg(),'#review','ابدأ المراجعة');
  EOH=o.lv<=2;SP.i=0;SP.items=o.V.filter(w=>!w.L).concat(o.X.filter(x=>!x.ko.includes('→')));
  const nxtLink=nx&&nx.lv===o.lv?(cpReq(nx)?`<a class="btn alt" href="#${cpReq(nx).id}">${cpName(cpReq(nx))} ›</a>`:`<a class="btn alt" href="#${nx.id}">التالي ›</a>`):`<a class="btn alt" href="#test-${o.lv}">اختبار المستوى ${ar(o.lv)} ›</a>`;
  app.innerHTML=`
<section class="dhead band"><div class="narrow dh"><div><a class="back" href="${back[0]}">‹ ${back[1]}</a><p class="meta">${meta}</p><h1>${o.t}</h1></div><div class="seal ${isDone(o)?'on':''}" lang="ko">${o.c}</div></div></section>
<section class="band"><div class="narrow">
<div class="step"><span>١</span><h2>الفكرة باختصار</h2></div>
<div class="idea">${o.n.map(p=>`<p>${p}</p>`).join('')}</div>
<div class="step" style="margin-top:32px"><span>٢</span><h2>الشرح المفصّل</h2></div>
<details class="deep" open><summary>خطوة بخطوة، مع الأمثلة والأخطاء الشائعة</summary>
<ol class="steps">${d.s.map(p=>`<li>${p}</li>`).join('')}</ol>
${d.b&&d.b.length?`<h3>فكّ الكلمة</h3><p class="hint" style="margin:0 0 10px">كل كلمة كورية قطع، ولكل قطعة معنى. اقرأها من اليسار إلى اليمين.</p>${d.b.map(bk).join('')}`:''}
<h3>أمثلة إضافية</h3><div class="sent">${d.e.map(e=>scard(P(e))).join('')}</div>
<div class="cmp"><div><h3>مقارنة بالعربية</h3><p>${d.c}</p></div><div><h3>أخطاء شائعة</h3><ul>${d.m.map(x=>`<li>${x}</li>`).join('')}</ul></div></div>
<div class="rulebox"><b>القاعدة في سطر</b><p>${d.k}</p></div>
</details>
<div class="step" style="margin-top:32px"><span>٣</span><h2>شاهد الشرح بالفيديو</h2></div>
<div class="vid"><svg viewBox="0 0 48 34" aria-hidden="true"><rect width="48" height="34" rx="9" fill="#e62117"/><path d="M19 10l12 7-12 7z" fill="#fff"/></svg><div><p>شرح مصوّر لموضوع هذا الدرس على يوتيوب. تفتح نتائج البحث في نافذة جديدة؛ اختر فيديو قصيرًا من قناة تعليمية معروفة.</p><div class="row" style="justify-content:flex-start;margin-top:8px"><a class="btn" href="${ytUrl('شرح '+o.t+' اللغة الكورية')}" target="_blank" rel="noopener">شرح بالعربي</a><a class="btn alt" href="${ytUrl(o.yt)}" target="_blank" rel="noopener">شرح بالإنجليزي</a></div></div></div>
<div class="step" style="margin-top:32px"><span>٤</span><h2>اسمع وكرّر</h2></div>
<p class="hint">اضغط كل بطاقة واسمعها ثم قلها مرتين. بعدها أخفِ النطق واقرأ الكورية وحدك.</p>
<div class="row" style="justify-content:flex-start;margin:-4px 0 14px"><button class="btn alt" id="hideP">${noPron?'أظهر النطق':'أخفِ النطق واختبر قراءتك'}</button></div>
<div class="words ${noPron?'nop':''}">${o.V.map(wcard).join('')}</div>
${SP.items.length?`<div class="spk panel" style="margin-top:16px"><h3 style="margin:0 0 6px">قيّم نطقك</h3>
<div class="spOn" ${DIC?'':'hidden'}><p class="hint" style="margin:0 0 10px">اختر كلمة أو جملة، اسمع النموذج، ثم اضغط الزر وقلها بوضوح. تحصل على نسبة تطابق بين ما قلته والصحيح.</p>
<div class="chips2">${SP.items.map((w,i)=>`<button class="chip ${i===0?'on':''}" data-sp="${i}">${w.ko}</button>`).join('')}</div>
<div class="sptarget"><b class="ko" id="spWord">${SP.items[0].ko}</b><span id="spP">${SP.items[0].p} · ${SP.items[0].ar}</span></div>
<div class="row" style="justify-content:flex-start"><button class="btn alt" id="spSay" data-say="${SP.items[0].ko}">اسمع النموذج</button><button class="btn red" id="spMic">اضغط وتكلّم</button></div>
<p id="spHeard" class="hint" style="margin:10px 0 0"></p><div id="spRes"></div></div>
<p class="spOff hint" style="margin:0" ${DIC?'hidden':''}>متصفحك لا يدعم تقييم النطق بالميكروفون. جرّب متصفح Chrome أو Edge، أو اسمع النموذج وقارن صوتك به.</p></div>`:''}
<div class="step" style="margin-top:32px"><span>٥</span><h2>${o.X.length>2?'المحادثة':'جمل الدرس'}</h2></div>
<div class="sent">${o.X.map(scard).join('')}</div>
<div class="step" style="margin-top:32px"><span>٦</span><h2>اختبر نفسك</h2></div>
<p class="hint">تحتاج ٨٠٪ لختم الدرس. بعد الختم تدخل كلماته بطاقات المراجعة اليومية.</p>
<div class="quiz" id="quiz"></div>
<div class="pn" style="margin-top:28px">${pv?`<a class="btn alt" href="#${pv.id}">‹ السابق</a>`:'<span></span>'}${nxtLink}</div>
</div></section>`;
  Q=buildQuiz(o);renderQuiz();
}

const tile=j=>`<button class="jt" data-say="${j[1]}"><b>${j[0]}</b><span>${j[2]}</span><span class="r">${j[3]}</span></button>`;
function hangul(){
  app.innerHTML=`
<section class="hband band"><div class="wrap"><h1>جدول الحروف</h1><p>الأبجدية الكورية بترتيبها الرسمي المستخدم في القواميس. اضغط على أي حرف لتسمعه، واحفظ الـ ٢٤ الأساسية أولًا.</p></div></section>
<section class="band"><div class="wrap">
<div class="chant panel"><h2>سلسلة 가나다: الأبجدية بالترتيب</h2><p class="hint" style="margin:0 0 12px">كما نحفظ «أبجد هوز»، يحفظ الكوريون الحروف الساكنة بإضافة «آ» لكل حرف. اسمعها وردّدها حتى تحفظها.</p>
<div class="chain ko" dir="ltr">${CON.map(j=>`<button class="cc" data-say="${j[1]}"><b>${j[1]}</b><small>${j[0]}</small></button>`).join('')}</div>
<div class="row" style="justify-content:flex-start"><button class="btn red" data-say="${CON.map(j=>j[1]).join(', ')}">اسمع السلسلة كاملة</button></div>
<p class="hint" style="margin:16px 0 10px">والمتحركات بالترتيب أزواج: الحرف ثم أخوه بصوت «ي».</p>
<div class="chain ko" dir="ltr">${VOW.map(j=>`<button class="cc" data-say="${j[1]}"><b>${j[1]}</b><small>${j[0]}</small></button>`).join('')}</div>
<div class="row" style="justify-content:flex-start"><button class="btn alt" data-say="${VOW.map(j=>j[1]).join(', ')}">اسمع المتحركات بالترتيب</button></div></div>
<h2 style="margin-top:30px">الحروف الساكنة (١٤) بالترتيب الرسمي</h2><p class="hint" style="margin:-6px 0 12px">مرتبة من اليسار إلى اليمين، كما تُكتب الكورية.</p><div class="jamo" dir="ltr">${CON.map(tile).join('')}</div>
<h2 style="margin-top:30px">الحروف المتحركة (١٠) بالترتيب الرسمي</h2><div class="jamo" dir="ltr">${VOW.map(tile).join('')}</div>
<details><summary>حروف إضافية (١٦): مركّبة من الأساسية، بالترتيب الرسمي</summary><div class="jamo" dir="ltr">${EXT.map(tile).join('')}</div></details></div></section>`;
}

/* المراجعة اليومية بالتكرار المتباعد */
let R={k:null,flip:false,free:false,n:0};
const STG=['جديدة','تثبت','جيدة','قوية','ثابتة'];
function rpick(){
  const pool=R.free?Object.keys(S.srs).filter(k=>WM.has(k)):dueKeys();
  if(!pool.length){R.k=null;return}
  const mn=Math.min(...pool.map(k=>S.srs[k].b));let c=R.free?pool:pool.filter(k=>S.srs[k].b===mn);
  if(c.length>1&&R.k)c=c.filter(k=>k!==R.k);
  R.k=c[Math.floor(Math.random()*c.length)];R.flip=false;
}
function review(){
  const total=Object.keys(S.srs).filter(k=>WM.has(k)),due=dueKeys();
  if(R.k&&!(R.free?S.srs[R.k]:due.includes(R.k)))R.k=null;
  if(!R.k)rpick();
  const cnt=[1,2,3,4,5].map(b=>total.filter(k=>S.srs[k].b===b).length),mx=Math.max(1,...cnt);
  const bars=`<div class="panel" style="margin-top:22px"><h2>مراحل الحفظ</h2><div class="bars">${cnt.map((c,i)=>`<div><span>${STG[i]}</span><i style="width:${c/mx*100}%"></i><span>${ar(c)}</span></div>`).join('')}</div><p class="hint" style="margin:10px 0 0">كل مرة تتذكر الكلمة تنتقل مرحلة، وتعود بعد مدة أطول: يوم، ٣ أيام، أسبوع، أسبوعان، شهر. وإذا نسيتها تعود للبداية.</p></div>`;
  let body;
  if(!total.length)body=`<div class="idea"><p>لا توجد بطاقات بعد. اختم أول درس، وستدخل كلماته المراجعة من اليوم التالي.</p></div><div class="row" style="justify-content:flex-start"><a class="btn red" href="${stepHref()}">خطوتك التالية</a></div>`;
  else if(!R.k){const tm=Object.keys(S.srs).filter(k=>S.srs[k].d===today()+1).length;body=`<div class="idea"><p><b>أنهيت مراجعة اليوم.</b> ${tm?'غدًا تنتظرك '+ar(tm)+' بطاقة.':''}</p><p>الآن تستطيع متابعة الدروس، أو التدريب الحر على كل كلماتك (لا يغيّر مواعيد المراجعة).</p></div><div class="row" style="justify-content:flex-start"><a class="btn red" href="${stepHref()}">خطوتك التالية</a><button class="btn alt" id="free">تدريب حر</button></div>`}
  else{const w=WM.get(R.k);body=`<p class="tip" style="text-align:start;margin-bottom:12px">${R.free?'تدريب حر · لا يغيّر مواعيد المراجعة':'باقي اليوم: <b>'+ar(due.length)+'</b> بطاقة'}</p>
<button class="fc" id="fc" aria-label="اقلب البطاقة"><div><div class="f ko">${w.ko}</div>${R.flip?`<span class="p">${w.p}</span><span class="r">${w.r}</span>${w.ar?`<span class="m">${w.ar}</span>`:''}`:''}</div><span class="h">${R.flip?'':'تذكّر المعنى، ثم اضغط لترى الجواب'}</span></button>
<div class="row">${R.flip?`<button class="btn red" data-k="0">ما عرفتها</button><button class="btn" data-k="1">عرفتها</button>`:''}<button class="btn alt" data-say="${w.ko}">اسمع</button>${R.free?'<button class="btn alt" id="endFree">إنهاء التدريب</button>':''}</div>`}
  app.innerHTML=`<section class="hband band"><div class="wrap"><h1>المراجعة اليومية</h1><p>شرط قبل أي درس جديد: راجع البطاقات التي حان موعدها اليوم. كن صادقًا مع نفسك في «عرفتها».</p></div></section>
<section class="band"><div class="narrow">${body}${total.length?bars:''}</div></section>`;
}
function rate(ok){
  const k=R.k;if(!k)return;
  if(!R.free){const c=S.srs[k],t=today();if(ok){const nb=Math.min(5,c.b+1);c.d=t+(c.b===5?60:IV[nb]);c.b=nb}else{c.b=1;c.d=t}if(!dueN())streak();save()}
  rpick();review();
}

function setNav(r){
  const h=stepHref();
  document.getElementById('navDay').href=h;document.getElementById('tabDay').href=h;
  document.querySelectorAll('a[data-r]').forEach(a=>a.classList.toggle('on',a.dataset.r===r));
}
function route(){
  const h=location.hash.slice(1);let r='home';
  const o=/^l\d-\d+$/.test(h)&&ALL.find(x=>x.id===h),c=/^cp-\d-\d$/.test(h)&&CPS.find(x=>x.id===h);
  if(o){r='day';lesson(o)}
  else if(c){r='day';cpPage(c)}
  else if(/^test-[1-6]$/.test(h)){r='day';testPage(LV[+h.slice(5)-1])}
  else if(/^vocab-[1-6]$/.test(h)){r='day';vpPage(LV[+h.slice(6)-1])}
  else if(h==='hangul'){r='hangul';hangul()}
  else if(h==='review'){r='review';R.free=false;R.k=null;review()}
  else{home();const el=/^lvl-\d$/.test(h)&&document.getElementById(h);if(el){el.scrollIntoView();setNav(r);return}}
  window.scrollTo(0,0);setNav(r);
}

document.addEventListener('click',e=>{
  const s=e.target.closest('[data-say]');if(s){say(s.dataset.say);return}
  if(Q&&Q.ans==null&&Q.i<Q.qs.length&&e.target.closest('#quiz')){
    const q=Q.qs[Q.i];
    const op=e.target.closest('[data-opt]');if(op){const k=+op.dataset.opt;answer(q.opts[k]===q.it,k);return}
    const ch=e.target.closest('[data-ch]');if(ch){const need=q.ty==='dic'?q.target.length:q.tk.length;if(q.sel.length<need){q.sel.push(+ch.dataset.ch);renderQuiz()}return}
    const un=e.target.closest('[data-un]');if(un){q.sel.splice(+un.dataset.un,1);renderQuiz();return}
    if(e.target.closest('#qClr')){q.sel=[];renderQuiz();return}
    if(e.target.closest('#qChk')){answer(q.ty==='dic'?q.sel.map(c=>q.tk[c]).join('')===q.target:q.sel.map(c=>q.tk[c]).join(' ')===q.tk.join(' '));return}
  }
  if(e.target.closest('#qNext')){Q.i++;Q.ans=null;if(Q.i>=Q.qs.length)finishQuiz();renderQuiz();return}
  if(e.target.closest('#qRe')){Q=Q.lv?buildTest(Q.lv):Q.cp?buildCp(Q.cp):Q.vp?buildVp(Q.vp):buildQuiz(Q.o);renderQuiz();return}
  const spb=e.target.closest('[data-sp]');if(spb){SP.i=+spb.dataset.sp;spRender();return}
  if(e.target.closest('#spMic')){if(!DIC)return;if(SP.busy){DIC.stop().catch(()=>{});return}SP.txt='';spMsg('');const r=document.getElementById('spRes');if(r)r.innerHTML='';DIC.start({language:'ko'}).catch(er=>{if(er&&er.code!=='stopped')spMsg(reasonTxt(er&&er.code))});return}
  if(e.target.closest('#bkCopy')){const code='KO1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));const box=document.getElementById('bkBox'),ta=document.getElementById('bkTxt');try{navigator.clipboard.writeText(code).then(()=>toast('نُسخت النسخة الاحتياطية. احفظها في ملاحظاتك.'),()=>{box.hidden=false;ta.value=code;ta.select();toast('انسخ النص الظاهر واحفظه.')})}catch(er){box.hidden=false;ta.value=code;ta.select()}return}
  if(e.target.closest('#bkShow')){const box=document.getElementById('bkBox');box.hidden=!box.hidden;return}
  if(e.target.closest('#bkLoad')){try{const v=document.getElementById('bkTxt').value.trim();const r=JSON.parse(decodeURIComponent(escape(atob(v.replace(/^KO1:/,'')))));if(!r||typeof r!=='object'||!r.done)throw 0;S={done:{},test:{},rev:{},srs:{},vp:{},streak:0,last:''};Object.assign(S,r);norm();save();toast('استعدت تقدّمك');route()}catch(er){toast('النسخة غير صالحة. تأكد أنك لصقتها كاملة.')}return}
  if(e.target.closest('#hideP')){noPron=!noPron;document.querySelector('.words').classList.toggle('nop',noPron);e.target.closest('#hideP').textContent=noPron?'أظهر النطق':'أخفِ النطق واختبر قراءتك';return}
  if(e.target.closest('#fc')){R.flip=!R.flip;review();return}
  const k=e.target.closest('[data-k]');if(k){rate(k.dataset.k==='1');return}
  if(e.target.closest('#free')){R.free=true;R.k=null;review();return}
  if(e.target.closest('#endFree')){R.free=false;R.k=null;review();return}
});
window.addEventListener('hashchange',route);
route();

if('serviceWorker' in navigator&&location.protocol==='https:')window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
