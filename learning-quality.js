/* Compact, learned-only diagnosis and contextual language-use questions. */
const Q10={pending:['待巩固','Keep practicing','بحاجة إلى تدريب'],improved:['巩固有进步','Improving','تحسّن'],more:['查看其余 {n} 个','Show {n} more','عرض {n} إضافية'],less:['收起','Show less','طيّ'],practice:['针对性练习','Targeted practice','تدريب موجّه'],count:['{n} 个知识点','{n} knowledge points','{n} معارف'],allLearned:['还没有已学知识点。完成课程后会显示在这里。','No learned points yet. Complete a lesson to see them here.','لا توجد معارف متعلّمة بعد. أكمل درساً لعرضها هنا.']};
function q10(k,args={}){return Q10[k][{zh:0,en:1,ar:2}[lang]].replace(/\{(\w+)\}/g,(_,n)=>args[n]??'')}
R9.unitRule=['每完成一个完整单元（10节课），领取20星光。','Complete a full 10-lesson unit to claim 20 starlight.','أكمل وحدة كاملة من ١٠ دروس لتحصل على ٢٠ نجمة.'];
const expandedDiagnosis10=new Set();
function compactPoints10(scope){const learned=new Set((scope.ns||(scope.kind==='lesson'?[scope.lesson]:weekLessons(scope.week))).filter(n=>rec(scope.level,n).completed)),grouped=new Map();for(const p of diagnose(scope)){const sources=[...new Set(p.sources||[p.lesson])].filter(n=>learned.has(n));if(!sources.length)continue;const ranked=sources.map(n=>({n,time:Date.parse(rec(scope.level,n).finishedAt)||0})).sort((a,b)=>b.time-a.time||b.n-a.n),last=ranked[0],id=normalizedKnowledge(p.label),existing=grouped.get(id);if(!existing){grouped.set(id,{...p,lesson:last.n,learnedAt:last.time,statuses:[p.status]})}else{existing.statuses.push(p.status);if(last.time>existing.learnedAt||last.time===existing.learnedAt&&last.n>existing.lesson){existing.label=p.label;existing.lesson=last.n;existing.learnedAt=last.time}}}return [...grouped.values()].map(p=>({...p,status:p.statuses.includes('weak')?'weak':p.statuses.every(s=>s==='strong')?'strong':p.statuses.includes('pending')?'pending':'improved'})).sort((a,b)=>b.learnedAt-a.learnedAt||b.lesson-a.lesson)}
function compactStatus10(status){return status==='strong'?k5('strong'):status==='weak'?k5('weak'):q10(status)}
diagnosticPanel=function(scope){const points=compactPoints10(scope),id=scope.kind+':'+scope.level+':'+(scope.lesson||0),expanded=expandedDiagnosis10.has(id),shown=expanded?points:points.slice(0,12);return `<section class="knowledge-diagnosis card compact-diagnosis"><div class="section-head"><div class="compact-diagnosis-title"><h2>${k5('diagnosis')}</h2>${points.length?`<span class="muted small">${q10('count',{n:points.length})}</span>`:''}</div>${points.length?`<button class="btn soft small" data-diagnostic-start="${scope.kind}">${q10('practice')}</button>`:''}</div>${points.length?`<div class="compact-knowledge-grid">${shown.map(p=>`<div class="compact-knowledge-point"><span dir="ltr">${esc(p.label)}</span><small class="diagnosis-status ${p.status}">${compactStatus10(p.status)}</small></div>`).join('')}</div>${points.length>12?`<button class="text-btn compact-diagnosis-toggle" data-diagnosis-toggle10="${id}">${expanded?q10('less'):q10('more',{n:points.length-12})}</button>`:''}`:`<p class="muted">${q10('allLearned')}</p>`}</section>`};
const wordSituations10={
'你好':'第一次见到新同学，你挥挥手说：“____！”',
'再见':'朋友准备回家了，你在门口说：“____，明天见！”',
'谢谢':'同学帮你捡起掉在地上的书，你应该说：“____！”',
'我':'你要介绍自己，请补全：“____叫小星。”',
'叫':'你想告诉朋友自己的姓名，请补全：“我____小星。”',
'名字':'你想知道怎么称呼新同学，可以问：“你的____是什么？”',
'好':'朋友问你最近怎么样，你想说状态不错：“我很____。”',
'很':'想加强“开心”的程度，请补全：“我____开心。”',
'你':'你想问面前这位同学的姓名，请补全：“____叫什么名字？”',
'一':'桌上只有 🍎，应该填：“____个苹果。”',
'二':'桌上有 🍎🍎，应该填：“____个苹果。”',
'三':'桌上有 🍎🍎🍎，应该填：“____个苹果。”',
'爸爸':'你想向朋友介绍自己的父亲，可以说：“这是我的____。”',
'妈妈':'你想向朋友介绍自己的母亲，可以说：“这是我的____。”',
'家':'放学后，你想回到和家人一起生活的地方，可以说：“我要回____。”',
'苹果':'你想向店员买这种水果 🍎，应该说：“我想买____。”',
'喜欢':'苹果是你爱吃的水果，可以说：“我____吃苹果。”',
'吃':'你拿起一个苹果，准备把它当点心，可以说：“我想____苹果。”',
'老师':'在课堂上教同学们知识的人是____。',
'同学':'和你在同一个班里学习的小朋友，是你的____。',
'学校':'每天上课、读书、和同学学习的地方是____。',
'红色':'你想买一支像草莓 🍓 一样颜色的笔，应选____。',
'蓝色':'你想把大海画出来，最适合选择的颜色是____。',
'黄色':'你想把香蕉 🍌 画出来，最适合选择的颜色是____。',
'足球':'你想约朋友一起踢 ⚽，应该说：“我们去踢____吧。”',
'看书':'你在图书馆里打开一本故事书，这个活动叫____。',
'游泳':'你穿好泳衣，在泳池里运动，这个活动叫____。',
'点':'问别人钟表上的时刻，请补全：“现在几____？”',
'现在':'你想知道此刻的时刻，应该问：“____几点？”',
'时间':'你问朋友几点钟，是想了解____。',
'晴天':'窗外有太阳，天空明亮，没有下雨，今天是____。',
'下雨':'窗外滴滴答答，大家出门带着伞，外面正在____。',
'今天':'你想问当天的天气，应该说：“____天气怎么样？”',
'公园':'你想找一个能看树木、散步和玩耍的地方，可以约朋友去____。',
'去':'你准备前往公园，请补全：“我____公园。”',
'一起':'你想邀请朋友与你同行，可以说：“我们____走吧。”'
};
function sentenceSituation10(expression,b){const s=normalizedKnowledge(expression),person=name();if(s.startsWith('我叫'))return {prompt:'新同学问：“你叫什么名字？”哪一句能直接回答？',distractors:['我今年八岁。','我来自北京。']};if(s==='你好很高兴认识你')return {prompt:'第一次参加兴趣小组，你想向新朋友表示友好，哪句话最合适？',distractors:['请问，图书馆怎么走？','请把铅笔放在桌上。']};if(s==='我很好谢谢你')return {prompt:'朋友问：“你好吗？”你想说自己状态不错，并感谢他的关心，应怎样回答？',distractors:['我叫'+person+'。','我们明天见。']};if(s==='我有三个苹果')return {prompt:'你面前有 🍎🍎🍎，你要告诉朋友自己有几个苹果，应怎样说？',distractors:['我有两个苹果。','我有四个苹果。']};if(s==='这是我的妈妈')return {prompt:'你把自己的妈妈介绍给第一次见面的朋友，哪句话合适？',distractors:['这是我的爸爸。','这是我的老师。']};if(s==='我喜欢吃苹果')return {prompt:'朋友问你爱吃什么水果，你想回答苹果，应怎样说？',distractors:['我不喜欢吃苹果。','我喜欢吃香蕉。']};if(s==='老师您好')return {prompt:'上课前见到老师，你想礼貌地打招呼，应怎样说？',distractors:['老师，再见！','明天见！']};if(s==='我喜欢蓝色')return {prompt:'你想告诉朋友自己最喜欢大海一样的颜色，应怎样说？',distractors:['我喜欢红色。','我喜欢黄色。']};if(s==='我喜欢踢足球')return {prompt:'你想介绍自己的爱好是踢足球，哪句话能表达这个意思？',distractors:['我喜欢看书。','我喜欢游泳。']};if(s==='现在是三点')return {prompt:'钟表的时针指向3，分针指向12。现在几点？',distractors:['现在是两点。','现在是四点。']};if(s==='今天是晴天')return {prompt:'窗外有太阳，没有下雨。怎样描述今天的天气？',distractors:['今天下雨了。','今天下雪了。']};if(s==='我们一起去公园')return {prompt:'周末，你想邀请朋友和你去公园，怎样说最合适？',distractors:['我昨天去了公园。','你不要去公园。']};return {prompt:`朋友问：“${b.question}”请选择能回答这个问题的表达。`,distractors:b.choices}}
function semanticTask10(p,b){const expected=p.kind==='word'?p.label:p.kind==='pattern'?b.tokens().join(''):b.sentence;if(p.kind==='word')return {expected,prompt:wordSituations10[expected]||`听到“${p.py}”这个读音，应该选择哪个词语？`,distractors:b.words};return {expected,...sentenceSituation10(expected,b)}}
contextPrompt9=function(p,b){return semanticTask10(p,b).prompt};
buildIntegratedTasks=function(targets){return targets.flatMap((p,i)=>{const b=lesson(p.level,p.lesson),context=semanticTask10(p,b),options=choiceOptions9(context.expected,context.distractors,i);return [{id:p.id+':context-choice',type:'context-choice',skillId:p.id,label:p.label,prompt:context.prompt,expected:context.expected,options,skill:p},{id:p.id+':audio-choice',type:'audio-choice',skillId:p.id,label:p.label,prompt:r9('listenHint'),expected:context.expected,options:choiceOptions9(context.expected,context.distractors,i+1),skill:p}]})};
const reviewQuestionsBefore10=reviewQuestions;reviewQuestions=function(){const qs=reviewQuestionsBefore10(),b=lesson(),target=b.words[1];qs[2]={q:wordSituations10[target],options:choiceOptions9(target,b.words,2),right:2,explain:target};qs[4].q='听一听，选择你听到的句子。';return qs};
const integratedPageBefore10=integratedPage;integratedPage=function(){const html=integratedPageBefore10();if(!integratedFinished)return html;const temp=document.createElement('template');temp.innerHTML=html;temp.content.querySelectorAll('main .report-note').forEach(n=>n.remove());return temp.innerHTML};
window.addEventListener('click',e=>{const b=e.target.closest('[data-diagnosis-toggle10]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const id=b.dataset.diagnosisToggle10;expandedDiagnosis10.has(id)?expandedDiagnosis10.delete(id):expandedDiagnosis10.add(id);render()},true);
