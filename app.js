'use strict';
{
const $=i=>document.getElementById(i),NUM='①②③④⑤',KEY='odap2.v1';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),day=t=>{const d=new Date(t);return d.getMonth()+1+'월 '+d.getDate()+'일'};
const GN=Object.fromEntries(GRADES),LOOKS=[['soda','소다','#a9dcff'],['cherry','체리','#ffc4d6'],['lemon','레몬','#ffe680']];
const Q=Object.fromEntries(BANK.map(q=>[q.id,q]));
let mt;const say=(t,keep)=>{$('msg').textContent=t;$('msg').hidden=!t;clearTimeout(mt);if(t&&!keep)mt=setTimeout(()=>$('msg').hidden=true,7000)};

/* 기록: 이 브라우저에만 저장한다. W=오답, S=풀이 세트, seen=문제별 푼 횟수 */
const blank=()=>({W:[],S:[],seen:{}}),str=v=>typeof v==='string'?v.slice(0,8000):'';
const clean=d=>{const o=blank();if(!d||typeof d!=='object')return o;
 if(Array.isArray(d.W))o.W=d.W.filter(w=>w&&typeof w==='object'&&w.id).map(w=>({id:str(w.id),at:+w.at||0,src:str(w.src),g:GN[w.g]?w.g:T[w.type]?.g||'m2',type:T[w.type]?w.type:'z0',q:str(w.q),answer:str(w.answer),steps:str(w.steps),concept:str(w.concept),mistake:str(w.mistake),mine:str(w.mine),n:Math.max(1,+w.n||1),ok:!!w.ok,flag:!!w.flag}));
 if(Array.isArray(d.S))o.S=d.S.filter(s=>s&&s.id&&Array.isArray(s.qs)).map(s=>({id:str(s.id),at:+s.at||0,kind:s.kind==='exam'?'exam':'set',type:T[s.type]?s.type:'exam',g:GN[s.g]?s.g:T[s.type]?.g||'m2',limit:+s.limit||0,end:+s.end||0,start:+s.start||0,used:+s.used||0,done:!!s.done,qs:s.qs.filter(q=>q&&Q[q.id]&&Array.isArray(q.m)&&[...q.m].sort().join()==='0,1,2,3,4').map(q=>({id:q.id,m:q.m,p:Number.isInteger(q.p)&&q.p>=0&&q.p<5?q.p:null,flag:!!q.flag}))})).filter(s=>s.qs.length);
 if(d.seen&&typeof d.seen==='object')for(const k in d.seen)if(Q[k])o.seen[k]=+d.seen[k]||0;return o};
let DB={look:'soda',cur:'u1',users:[{id:'u1',name:'나',g:'',off:{}}],data:{}},okStore=true;
const read=()=>{try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.users)&&d.users.length){DB={look:LOOKS.some(l=>l[0]===d.look)?d.look:'soda',users:d.users.map(u=>({id:str(u.id),name:str(u.name)||'이름 없음',g:GN[u.g]?u.g:'',off:u.off&&typeof u.off==='object'?u.off:{}})),cur:d.cur,data:{}};for(const u of DB.users){const x=DB.data[u.id]=clean(d.data?.[u.id]);if(!u.g&&(x.W.length||x.S.length))u.g='m2'}if(!DB.data[DB.cur])DB.cur=DB.users[0].id}}catch{}if(!DB.data[DB.cur])DB.data[DB.cur]=blank()};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB));okStore=true}catch{okStore=false;say('이 브라우저에 기록을 저장할 수 없습니다. 시크릿 모드이거나 저장 공간이 부족합니다.',true)}draw()};
read();const me=()=>DB.data[DB.cur],user=()=>DB.users.find(u=>u.id===DB.cur),GR=()=>user().g||'m2',MT=()=>TYPES.filter(t=>t[3]===GR()),mW=()=>me().W.filter(w=>w.g===GR()),mS=()=>me().S.filter(s=>s.g===GR());
// 다른 탭에서 바뀐 기록을 덮어쓰지 않도록 다시 읽는다
addEventListener('storage',e=>{if(e.key===KEY){read();cur=null;setup();go(view)}});

/* 제미나이 요청문과 답변 읽기 */
const promptText=()=>`너는 한국 ${GN[GR()]} 수학 선생님이다. 첨부한 사진 속 문제를 읽고 풀어라.
학생이 적은 답: ${$('mine').value.trim()||'(없음)'}

규칙
- 수식은 반드시 $...$ 안에 LaTeX로 쓴다. 순환소수는 $0.\\dot{3}$처럼 쓴다. 굵은 글씨, 제목, 표는 쓰지 않는다.
- ${GN[GR()]} 학생이 배운 방법만 쓰고, 존댓말로 짧고 쉽게 설명한다.
- 사진에 문제가 여러 개면 가장 크게 보이는 한 문제만 푼다. 채점 표시와 손글씨는 문제의 일부가 아니다.
- 흐려서 확신할 수 없으면 추측하지 말고 상태를 unclear로 쓴다.
- 답을 낸 뒤 원래 조건에 넣어 검산하고 나서 정답을 쓴다.
- 유형은 다음 코드 중 하나: ${[...MT(),['z0','그 밖','목록에 없음']].map(t=>t[0]+'='+t[1]+'/'+t[2]).join(', ')}

답변 전체를 코드 블록 하나 안에, 아래 형식 그대로만 쓴다.
[[상태]] ok 또는 unclear
[[문제]]
문제 전문. 그림이 있으면 그림의 조건을 글로 덧붙인다
[[유형]] 코드
[[정답]] 정답만
[[풀이]]
한 줄에 한 단계씩, 번호 없이
[[개념]] 꼭 필요한 개념 한두 문장
[[실수]] 학생의 답이 있으면 어디서 틀렸는지, 없으면 흔한 실수 한 문장`;
const parts=t=>{const o={};let k=null;for(const l of t.replace(/^\s*```.*$/gm,'').split('\n')){const m=l.match(/^\s*\**\\?\[\\?\[(.+?)\\?\]\\?\]\**\s*(.*)$/);if(m){k=m[1].trim();o[k]=m[2]}else if(k)o[k]+='\n'+l}for(const i in o)o[i]=o[i].trim();return o};
$('mine').oninput=()=>$('prompt').value=promptText();
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(promptText());say('복사했습니다. 제미나이에 사진과 함께 붙여넣으세요.')}catch{$('prompt').closest('details').open=true;$('prompt').select();say('자동 복사가 막혀 있습니다. 선택된 요청문을 직접 복사해 주세요.',true)}};
const addW=d=>{me().W.unshift({at:Date.now(),g:GR(),concept:'',mistake:'',mine:'',n:1,ok:false,flag:false,...d,id:d.id||uid()});save();return me().W[0]};
$('save').onclick=()=>{const p=parts($('reply').value),code=(p['유형']||'').match(/\b(?:[emh]\d)?[a-lz]\d\b/)?.[0];
 if(!$('reply').value.trim())return say('제미나이 답변을 먼저 붙여넣어 주세요.');
 if(/unclear/i.test(p['상태']||''))return say('제미나이가 사진을 또렷하게 읽지 못했습니다. 문제 하나만 보이게 다시 찍어 보내 주세요.',true);
 if(!p['문제']||!p['정답']||!p['풀이'])return say('답변에서 문제, 정답, 풀이를 찾지 못했습니다. [[상태]]부터 끝까지 모두 복사했는지 확인해 주세요.',true);
 const dup=mW().find(w=>w.q===p['문제']);if(dup){showW(dup);return say('이미 저장된 문제입니다.')}
 say('');showW(addW({src:'photo',type:T[code]?.g===GR()?code:'z0',q:p['문제'],answer:p['정답'],steps:p['풀이'],concept:p['개념']||'',mistake:p['실수']||'',mine:$('mine').value.trim()}));$('reply').value=$('mine').value='';$('prompt').value=promptText();$('out').scrollIntoView({block:'nearest'})};
$('msave').onclick=()=>{const q=$('mq').value.trim(),a=$('ma').value.trim();if(!q||!a)return say('문제와 정답을 적어 주세요.');showW(addW({src:'photo',type:$('mtype').value,q,answer:a,steps:$('ms').value.trim()}));$('mq').value=$('ma').value=$('ms').value='';$('out').scrollIntoView({block:'nearest'})};

const steps=s=>'<ol class="steps">'+(Array.isArray(s)?s:String(s||'').split('\n')).filter(x=>x.trim()).map(x=>`<li><div class="math">${esc(x.trim())}</div></li>`).join('')+'</ol>';
const body=d=>`<section><h3>정답</h3><p class="ans math">${esc(d.answer)}</p></section>${d.steps?`<section><h3>풀이</h3>${steps(d.steps)}</section>`:''}${d.concept?`<section><h3>꼭 알아둘 개념</h3><p class="math">${esc(d.concept)}</p></section>`:''}${d.mistake?`<section><h3>${d.mine?'틀린 까닭':'흔한 실수'}</h3><p class="math">${esc(d.mistake)}</p></section>`:''}`;
const opts=(sel,all)=>{const L=MT(),u=[...new Set(L.map(t=>t[1]))],o=t=>`<option value="${t[0]}"${t[0]===sel?' selected':''}>${t[2]}</option>`;return u.map(x=>`<optgroup label="${x}">${L.filter(t=>t[1]===x).map(o).join('')}</optgroup>`).join('')+(all?o(TYPES.find(t=>t[0]==='z0')):'')};
const showW=d=>{$('out').innerHTML=`<div class="row"><span class="tag">${esc(tn(d.type))}</span><span class="soft">오답 노트에 저장했습니다</span></div><p class="pre math" style="font-size:17px">${esc(d.q)}</p>${body(d)}<section class="stackg">${d.type==='z0'?'':`<div><button class="go" data-prac="${esc(d.type)}">유사 문제 5개 풀기</button></div>`}<label class="f">유형이 다르면 바꾸기<select data-type="${esc(d.id)}">${opts(d.type,1)}</select></label></section>`;math($('out'))};


/* 분석 */
const count=()=>{const m={};for(const w of mW())m[w.type]=(m[w.type]||0)+w.n;return Object.entries(m).sort((a,b)=>b[1]-a[1])};
const weight=()=>{const m={};for(const w of mW())m[w.type]=(m[w.type]||0)+w.n*(w.ok?.5:1);return m}; // 다시 맞힌 문제는 절반만 반영
const right=q=>q.p!=null&&q.m[q.p]===0,got=s=>{const v=s.qs.filter(q=>!q.flag);return{v:v.length,k:v.filter(right).length}},pct=g=>g.v?Math.round(g.k/g.v*100):0;
const score=c=>{let n=0,k=0;for(const s of mS())if(s.done)for(const q of s.qs)if(!q.flag&&Q[q.id].t===c){n++;if(right(q))k++}return n?`연습 ${n}문제 중 ${k}개 맞힘`:'아직 연습하지 않음'};
let flt='',view='solve',cur=null;const curBy={practice:null,exam:null},open=new Set(),BOX=v=>$(v==='exam'?'equiz':'quiz'),find=i=>me().S.find(s=>s.id===i);
const draw=()=>{const W=mW(),S=mS(),c=count(),mx=c[0]?.[1]||1,top=c.filter(x=>x[1]===mx);
 $('whobtn').textContent=user().name+'의 기록';$('grade').value=GR();week();$('nc').textContent=W.length||'';$('listwrap').hidden=!W.length;
 $('stat').innerHTML=!W.length?'<div class="empty"><h2>아직 저장된 오답이 없어요</h2><p>오답을 넣거나 문제를 풀다가 틀리면 유형별로 나뉘어 여기에 쌓입니다.</p><button class="go" data-go="exam">모의고사로 약한 유형 찾기</button></div>':
 `<h2>${top.length>1?'가장 많이 틀린 유형이 '+top.length+'개입니다':'가장 많이 틀린 유형은 ‘'+esc(tn(top[0][0]))+'’입니다'}</h2><div>${c.map(([k,n])=>`<div class="bar"><span>${esc(tn(k))}<small>${esc((T[k]||T.z0).unit)}<br>${score(k)}</small></span><span class="t"><i style="width:${n/mx*100}%"></i></span><b>${n}번</b>${k==='z0'?'<span></span>':`<button class="sm" data-prac="${esc(k)}">5문제 연습</button>`}</div>`).join('')}</div>`;
 if(flt&&!c.some(x=>x[0]===flt))flt='';
 $('filter').innerHTML='<option value="">모든 유형</option>'+c.map(([k,n])=>`<option value="${esc(k)}"${k===flt?' selected':''}>${esc(tn(k))}</option>`).join('');
 $('list').innerHTML=W.filter(w=>!flt||w.type===flt).map(w=>`<details data-id="${esc(w.id)}"${open.has(w.id)?' open':''}><summary><span class="tag">${esc(tn(w.type))}</span> <span class="soft">${day(w.at)}${w.n>1?' · '+w.n+'번 틀림':''}${w.ok?' · 다시 맞힘':''}${w.flag?' · <b class="mk" style="font-size:14px">풀이 확인 필요</b>':''}</span><p class="pre math">${esc(w.q)}</p></summary><div class="stackg">${w.mine?`<p class="math">내가 쓴 답: ${esc(w.mine)}</p>`:''}${body(w)}<div class="row"><button class="sm" data-ok="${esc(w.id)}">${w.ok?'다시 맞힘 취소':'이제 풀 수 있어요'}</button><button class="sm" data-flag="${esc(w.id)}">${w.flag?'표시 지우기':'풀이가 이상해요'}</button><button class="sm" data-del="${esc(w.id)}">삭제</button></div></div></details>`).join('');math($('list'));
 const keep=$('ptype').value;$('ptype').innerHTML=opts(T[keep]?.g===GR()?keep:c.find(x=>x[0]!=='z0')?.[0]);
 const old=(L,box,wrap)=>{$(wrap).hidden=!L.length;$(box).innerHTML=L.map(s=>{const g=got(s);return`<button data-set="${esc(s.id)}"><span>${s.kind==='exam'?'모의고사 '+s.qs.length+'문제':esc(tn(s.type))} <span class="soft">${day(s.at)}</span></span><b>${!s.done?'푸는 중':s.kind==='exam'?pct(g)+'점':g.k+' / '+g.v}</b></button>`}).join('')};
 old(S.filter(s=>s.kind!=='exam'),'sets','setwrap');old(S.filter(s=>s.kind==='exam'),'esets','esetwrap');mix();
 $('users').innerHTML=DB.users.map(u=>`<div class="urow"><span><b>${esc(u.name)}</b> <span class="soft">${GN[u.g]||'학년 미정'} · 오답 ${DB.data[u.id]?.W.length||0}개</span></span>${u.id===DB.cur?'<span class="tag" style="flex:none">사용 중</span>':`<button class="sm" data-user="${esc(u.id)}">바꾸기</button>`}<button class="sm" data-udel="${esc(u.id)}">삭제</button></div>`).join('')};
$('list').addEventListener('toggle',e=>{const i=e.target.dataset?.id;if(i)e.target.open?open.add(i):open.delete(i)},true);
$('filter').onchange=e=>{flt=e.target.value;draw()};

/* 출제: 덜 풀어 본 문제부터, 보기 순서는 매번 섞는다 */
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(t,n)=>{const s=me().seen;return shuffle(BANK.filter(q=>q.t===t)).sort((a,b)=>(s[a.id]||0)-(s[b.id]||0)).slice(0,n)};
const byId=(a,b)=>a.t<b.t?-1:a.t>b.t?1:a.id.localeCompare(b.id,'en',{numeric:true});
const newSet=(v,d,qs)=>{const s={id:uid(),at:Date.now(),g:GR(),kind:'set',limit:0,start:0,used:0,done:false,...d,qs:qs.sort(byId).map(q=>({id:q.id,m:shuffle([0,1,2,3,4]),p:null,flag:false}))};me().S.unshift(s);curBy[v]=s.id;save();go(v);BOX(v).scrollIntoView()};
const make=t=>{const qs=pick(t,5);if(!qs.length)return say('이 유형에는 아직 문제가 없습니다.');const again=qs.filter(q=>me().seen[q.id]).length;newSet('practice',{type:t},qs);$('ptype').value=t;say(again?`${again}문제는 전에 풀어 본 문제입니다. 보기 순서를 바꾸어 다시 냅니다.`:'')};
let UN=[];const HI=()=>GR()[0]==='h'?3:2;
const setup=()=>{const u=user();document.documentElement.dataset.look=DB.look;UN=[...new Set(MT().map(t=>t[1]))];const off=u.off[GR()]||[];
 $('units').innerHTML=UN.map((x,i)=>`<label><input type="checkbox" id="u${i}"${off.includes(x)?'':' checked'}>${x}</label>`).join('');
 $('en').innerHTML=[10,20].map(n=>`<option value="${n}">${n}문제, ${n*HI()}분</option>`).join('');$('mtype').innerHTML=opts('',1);$('prompt').value=promptText();
 $('looks').innerHTML=LOOKS.map(([k,n,c])=>`<button data-look="${k}" aria-pressed="${k===DB.look}"><i style="background:${c}"></i>${n}</button>`).join('');draw()};
$('grade').innerHTML=GRADES.map(([g,n])=>`<option value="${g}">${n}</option>`).join('');$('grades').innerHTML=GRADES.map(([g,n])=>`<button data-grade="${g}">${n}</button>`).join('');
const setGrade=g=>{user().g=g;cur=curBy.practice=curBy.exam=null;flt='';$('out').innerHTML='';save();setup()};
$('grade').onchange=e=>{setGrade(e.target.value);go(view==='hello'?'exam':view)};
const range=()=>MT().filter(t=>$('u'+UN.indexOf(t[1]))?.checked).map(t=>t[0]);
const mix=()=>{const R=range(),c=count().filter(x=>R.includes(x[0]));$('mixmsg').textContent=!R.length?'시험 범위를 하나 이상 골라 주세요.':c.length?`‘${c.slice(0,3).map(x=>tn(x[0])).join('’, ‘')}’처럼 많이 틀린 유형을 더 많이 냅니다. 나머지는 범위 안에서 고르게 냅니다.`:'이 범위에는 저장된 오답이 없어 모든 유형에서 고르게 냅니다.';$('allu').textContent=UN.every((u,i)=>$('u'+i).checked)?'모두 해제':'모두 선택'};
const keepOff=()=>{user().off[GR()]=UN.filter((u,i)=>!$('u'+i).checked);save()};
$('units').onchange=keepOff;$('allu').onclick=()=>{const on=!UN.every((u,i)=>$('u'+i).checked);UN.forEach((u,i)=>$('u'+i).checked=on);keepOff()};
/* 이번 주 도장: 연습이나 시험을 끝내거나 오답을 넣은 날 */
const week=()=>{const n=new Date(),d0=new Date(n.getFullYear(),n.getMonth(),n.getDate()-(n.getDay()+6)%7),key=t=>new Date(t).toDateString(),on=new Set([...me().S.filter(s=>s.done).map(s=>key(s.end||s.at)),...me().W.map(w=>key(w.at))]);let k=0;
 const L=[...'월화수목금토일'].map((x,i)=>{const d=new Date(d0);d.setDate(d.getDate()+i);const y=on.has(d.toDateString());k+=y;return`<li class="${y?'on':''}${key(d)===key(n)?' now':''}" aria-label="${x}요일${y?' 도장 있음':''}">${y?'콩':x}</li>`}).join('');
 $('week').innerHTML=`<ol>${L}</ol><span class="soft">${k?`이번 주 도장 ${k}개`:'오늘 한 문제 풀고 첫 도장을 찍어 보세요'}</span>`};
$('emake').onclick=()=>{const R=range();if(!R.length)return say('시험 범위를 하나 이상 골라 주세요.');
 const have=Object.fromEntries(R.map(t=>[t,BANK.filter(q=>q.t===t).length])),n=Math.min(+$('en').value,R.reduce((a,t)=>a+have[t],0)),w=weight(),g={};let k=0;const add=t=>{g[t]=(g[t]||0)+1;k++};
 for(let i=0;i<Math.round(n*.7);i++){const t=R.filter(t=>w[t]&&(g[t]||0)<Math.min(4,have[t])).sort((a,b)=>w[b]/((g[b]||0)+1)-w[a]/((g[a]||0)+1))[0];if(!t)break;add(t)}
 const S=shuffle(R);while(k<n){const t=S.filter(t=>(g[t]||0)<have[t]).sort((a,b)=>(g[a]||0)-(g[b]||0))[0];if(!t)break;add(t)}
 newSet('exam',{kind:'exam',type:'exam',limit:n*HI()},Object.entries(g).flatMap(([t,m])=>pick(t,m)));say(n<+$('en').value?`이 범위에는 문제가 ${n}개뿐이어서 ${n}문제로 만들었습니다.`:'')};

/* 풀이 화면 */
const stamp=p=>`<div class="stamp">${p>=90?'참<br>잘했어요':p>=70?'잘하고<br>있어요':p>=40?'한 걸음<br>더':'다시<br>도전'}</div>`;
const render=()=>{if(view!=='practice'&&view!=='exam')return;const E=view==='exam',B=BOX(view),s=find(cur);BOX(E?'practice':'exam').innerHTML='';
 if(!s){B.innerHTML=E?'':'<div class="empty"><h2>연습하고 싶은 유형을 골라 보세요</h2><p>틀린 문제는 오답 노트에 저장됩니다.</p></div>';return}
 if(E&&!s.done&&!s.start){B.innerHTML=`<div class="empty"><h2>${s.qs.length}문제, ${s.limit}분</h2><p>시작을 누르면 시간이 흐릅니다. 시간이 지나도 계속 풀 수 있습니다.</p><button class="go" id="estart">시험 시작</button></div>`;return}
 const g=got(s),by={};if(E&&s.done)for(const q of s.qs)if(!q.flag){const b=by[Q[q.id].t]??=[0,0];b[1]++;if(right(q))b[0]++}
 B.innerHTML=(E?s.done?`<h2>모의고사 결과</h2><div class="score"><p class="big">${pct(g)}점</p>${stamp(pct(g))}</div><p>${g.v}문제 중 ${g.k}개 맞힘 · 걸린 시간 ${Math.max(1,Math.round(s.used/60))}분</p><div style="margin:14px 0 28px">${Object.entries(by).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([t,[x,n]])=>`<div class="bar"><span>${esc(tn(t))}<small>${esc(T[t].unit)}</small></span><span class="t" ><i style="width:${x/n*100}%;background:var(--ok)"></i></span><b>${x}/${n}</b>${x<n?`<button class="sm" data-prac="${t}">5문제 연습</button>`:'<span></span>'}</div>`).join('')}</div>`:'<div id="clock" role="timer" aria-live="off">남은 시간</div>':`<h2 style="margin-bottom:14px">${esc(tn(s.type))}${s.done?` <span style="color:var(--at)">${g.v}문제 중 ${g.k}개 맞힘</span>`:''}</h2>`)+
 s.qs.map((x,i)=>{const q=Q[x.id];return`<div class="q" role="radiogroup" aria-label="${i+1}번"><h3>${i+1}번 ${s.done?`<span class="mk">${x.flag?'채점 제외':right(x)?'○ 맞음':'╱ 틀림'}</span>${E?` <span class="tag">${esc(tn(q.t))}</span>`:''}`:''}</h3><p class="pre math">${esc(q.q)}</p>${x.m.map((o,j)=>`<label class="opt${s.done&&o===0?' r':s.done&&j===x.p?' x':''}"><input type="radio" name="q${i}" value="${j}"${x.p===j?' checked':''}${s.done?' disabled':''}><span class="math">${NUM[j]} ${esc(q.o[o])}</span></label>`).join('')}${s.done?`<div class="exp"><b>정답 ${NUM[x.m.indexOf(0)]}</b>${steps(q.s)}<div class="row"><button class="sm" data-qflag="${i}">${x.flag?'다시 채점에 넣기':'문제가 이상해요'}</button><span class="soft">문제 번호 ${esc(x.id)}</span></div></div>`:''}</div>`}).join('')+
 (s.done?E?'':`<div class="row"><button class="go" data-prac="${esc(s.type)}">같은 유형 5문제 더</button></div>`:'<div class="row"><button class="go" id="mark">채점하기</button><span class="soft" id="left"></span></div>');math(B);left()};
const left=()=>{const s=find(cur);if($('left')&&s){const n=s.qs.filter(q=>q.p==null).length;$('left').textContent=n?`${n}문제를 아직 풀지 않았습니다. 채점하면 틀린 것으로 처리됩니다.`:''}};
$('quiz').onchange=$('equiz').onchange=e=>{if(e.target.type==='radio'){const s=find(cur);if(s&&!s.done){s.qs[+e.target.name.slice(1)].p=+e.target.value;save();left()}}};
setInterval(()=>{const c=$('clock'),s=c&&find(cur);if(!s)return;const t=s.limit*60-Math.floor((Date.now()-s.start)/1000),a=Math.abs(t);c.textContent=(t<0?'시간이 지났습니다. 초과 ':'남은 시간 ')+Math.floor(a/60)+':'+String(a%60).padStart(2,'0')},500);
const wrong=x=>{const q=Q[x.id],id='b-'+q.id,W=me().W,i=W.findIndex(w=>w.id===id),n=i<0?1:W[i].n+1;if(i>=0)W.splice(i,1);
 W.unshift({id,at:Date.now(),src:'bank',g:T[q.t].g,type:q.t,q:q.q+'\n'+x.m.map((o,j)=>NUM[j]+' '+q.o[o]).join('\n'),answer:NUM[x.m.indexOf(0)]+' '+q.o[0],steps:q.s.join('\n'),concept:'',mistake:'',mine:x.p==null?'':NUM[x.p]+' '+q.o[x.m[x.p]],n,ok:false,flag:false})};
const unwrong=x=>{const W=me().W,i=W.findIndex(w=>w.id==='b-'+x.id);if(i>=0&&--W[i].n<1)W.splice(i,1)};
const grade=()=>{const s=find(cur);if(!s||s.done)return;s.done=true;s.end=Date.now();if(s.start)s.used=Math.round((Date.now()-s.start)/1000);
 for(const x of s.qs){me().seen[x.id]=(me().seen[x.id]||0)+1;if(right(x)){const w=me().W.find(w=>w.id==='b-'+x.id);if(w)w.ok=true}else wrong(x)}save();render();BOX(view).scrollIntoView()};
$('make').onclick=()=>make($('ptype').value);

/* 별명, 내보내기, 불러오기 */
const swap=()=>{cur=curBy.practice=curBy.exam=null;flt='';$('out').innerHTML='';save();setup();if(!user().g)go('hello')};
$('whobtn').onclick=()=>go('me');
$('addu').onsubmit=e=>{e.preventDefault();const n=$('nick').value.trim();if(!n)return;if(DB.users.some(u=>u.name===n))return say('이미 있는 별명입니다.');const id=uid();DB.users.push({id,name:n,g:'',off:{}});DB.data[id]=blank();DB.cur=id;$('nick').value='';swap()};
$('exp').onclick=()=>{if(window.claude)return say('미리보기 화면에서는 파일로 저장할 수 없습니다. GitHub에 올린 사이트에서 써 주세요.');const u=DB.users.find(u=>u.id===DB.cur),d=new Date(),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'odap2',name:u.name,data:me()})],{type:'application/json'}));a.download=`오답기록-${u.name.replace(/[^\p{L}\p{N}]/gu,'')}-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);say('기록 파일을 저장했습니다.')};
$('imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d;try{d=JSON.parse(await f.text());if(d.app!=='odap2')throw 0}catch{return say('이 사이트에서 저장한 기록 파일이 아닙니다.',true)}
 const n=clean(d.data),m=me(),add=(a,b)=>{const s=new Set(a.map(x=>x.id)),x=b.filter(y=>!s.has(y.id));a.push(...x);a.sort((p,q)=>q.at-p.at);return x.length},w=add(m.W,n.W);add(m.S,n.S);for(const k in n.seen)m.seen[k]=Math.max(m.seen[k]||0,n.seen[k]);save();say(`‘${DB.users.find(u=>u.id===DB.cur).name}’ 기록에 오답 ${w}개를 더했습니다.`)};

document.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,W=me().W,sure=t=>{if(d.sure)return true;d.sure=1;b.textContent=t;b.style.color='var(--at)'};
 if(d.go)go(d.go);else if(d.grade){setGrade(d.grade);go('exam');say(GN[d.grade]+' 다이어리를 열었습니다. 모의고사로 약한 유형부터 찾아보세요.')}else if(d.look){DB.look=d.look;save();setup()}else if(d.prac)make(d.prac);
 else if(d.ok){const w=W.find(w=>w.id===d.ok);w.ok=!w.ok;save()}
 else if(d.flag){const w=W.find(w=>w.id===d.flag);w.flag=!w.flag;save()}
 else if(d.del){if(sure('한 번 더 누르면 삭제')){me().W=W.filter(w=>w.id!==d.del);save()}}
 else if(d.user){DB.cur=d.user;swap()}
 else if(d.udel){if(sure('기록까지 모두 삭제')){DB.users=DB.users.filter(u=>u.id!==d.udel);delete DB.data[d.udel];if(!DB.users.length)DB.users=[{id:uid(),name:'나',g:'',off:{}}];if(!DB.users.some(u=>u.id===DB.cur))DB.cur=DB.users[0].id;DB.data[DB.cur]??=blank();swap()}}
 else if(d.set){cur=curBy[view]=d.set;render();BOX(view).scrollIntoView()}
 else if(b.id==='estart'){find(cur).start=Date.now();save();render();BOX(view).scrollIntoView()}
 else if(b.id==="mark")grade();
 else if(d.qflag){const x=find(cur).qs[+d.qflag];x.flag=!x.flag;if(!right(x))x.flag?unwrong(x):wrong(x);save();render()}};
document.addEventListener('change',e=>{const i=e.target.dataset?.type,w=i&&me().W.find(w=>w.id===i);if(w){w.type=e.target.value;save();showW(w)}});
const go=v=>{const V=['hello','solve','notes','practice','exam','me'];view=!user().g&&v!=='me'?'hello':V.includes(v)&&(v!=='hello')?v:'solve';$('week').hidden=view==='hello'||view==='me';$('who').hidden=$('grade').hidden=!user().g;for(const i of V){$(i).hidden=i!==view}$('solve').style.display=view==='solve'?'grid':'none';
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(view!=='hello'&&location.hash!=='#'+view)history.replaceState(null,'','#'+view);cur=curBy[view]||null;render()};
addEventListener('hashchange',()=>go(location.hash.slice(1)));
try{navigator.storage?.persist?.()}catch{}
setup();go(location.hash.slice(1));
}
