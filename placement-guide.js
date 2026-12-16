/* 级别测试：分阶段引导，使用现有题库并保留本次答题记录。 */
const beginnerPlacement11 = [
  ['见到新朋友时，应该说什么？',['你好','再见','晚安'],0],
  ['“我有两个苹果”有几个苹果？',['一个','两个','三个'],1],
  ['介绍妈妈时，哪句话合适？',['这是我的妈妈。','我想喝水。','今天下雨。'],0],
  ['“我喜欢画画”表达的是？',['爱好','年龄','时间'],0]
];
function placementIntro11() { return {phase:'intro',band:1,index:0,choice:null,answers:[],recommended:1,done:false}; }
const surveyBeforeGuide11=beginPlacement8;
function startPlacementGuide11() { placement8=placementIntro11(); go('placement'); }
beginPlacement8 = function() {
  if(!profile.onboarded) return surveyBeforeGuide11();
  return startPlacementGuide11();
};
function placementQuestion11(s) {
  const raw=s.band===1 ? beginnerPlacement11[s.index] :
    s.band===2&&s.index===1 ? ['“我叫小明”是在做什么？',['介绍姓名','表达喜好','描述天气'],0] :
    testBanks[s.band-2][s.index];
  const shift=(s.band+s.index)%3, order=[0,1,2].map(i=>(i+shift)%3);
  return {q:raw[0],options:order.map(i=>raw[1][i]),right:order.indexOf(raw[2])};
}
function advancePlacement11(unknown) {
  const s=placement8;
  if(!s || s.phase!=='question') return;
  if(!unknown && s.choice===null) return;
  const q=placementQuestion11(s);
  s.answers.push({band:s.band,index:s.index,answer:unknown?null:s.choice,
    correct:!unknown&&s.choice===q.right,question:q.q,expected:q.options[q.right]});
  s.choice=null;
  if(s.index===0) { s.index=1; render(); return; }
  const passed=s.answers.filter(a=>a.band===s.band).every(a=>a.correct);
  if(passed) {
    s.recommended=s.band;
    if(s.band<9) { s.band++; s.index=0; render(); return; }
  }
  s.done=true; s.phase='result'; render();
}
const surveyPageBeforeGuide11=placementPage8;
placementPage8 = function() {
  if(oneSurvey) return surveyPageBeforeGuide11();
  if(!placement8) placement8=placementIntro11();
  const s=placement8;
  const top=`${header()}<main class="adventure-onboarding placement-guide"><p class="eyebrow">学习起点 · 级别测试</p>`;
  if(s.phase==='intro') return top+`<section class="card"><h1>找到适合孩子的中文起点</h1>
    <p class="muted">通过简短的分阶段答题，推荐适合开始学习的级别。</p>
    <div class="placement-guide-steps"><article><b>01 · 了解流程</b><p>从基础题开始，每阶段两题。</p></article>
    <article><b>02 · 自主答题</b><p>两题都答对可挑战下一阶段；不会的题可以跳过。</p></article>
    <article><b>03 · 查看建议</b><p>结合实际答题结果查看推荐起点。</p></article></div>
    <p class="small muted">共 9 个级别，最多 18 题。建议让孩子独立作答。此测试仅供学习起点参考。</p>
    <div class="row wrap"><button class="btn" data-place11="start">开始测试</button>
    <button class="btn secondary" data-place11="exit">稍后再测</button></div></section></main>`;
  if(s.phase==='result') {
    const bands=[...new Set(s.answers.map(a=>a.band))];
    return top+`<section class="card placement-result"><p class="eyebrow">测试已完成</p>
      <h1>推荐从级别 ${s.recommended} 开始</h1><p>${esc(v('levelTitles')[s.recommended-1])}</p>
      <p>共答 ${s.answers.length} 题，答对 ${s.answers.filter(a=>a.correct).length} 题。</p>
      <div class="placement-guide-steps">${bands.map(b=>{const a=s.answers.filter(x=>x.band===b);
        return `<article><b>级别 ${b}</b><p>${a.filter(x=>x.correct).length} / ${a.length} 题正确</p></article>`;}).join('')}</div>
      <p class="muted small">推荐依据为连续通过的阶段；基础阶段未通过时从级别 1 开始。测试不能替代正式能力评估。</p>
      <div class="row wrap"><button class="btn" data-place11="apply">使用推荐级别</button>
      <button class="btn secondary" data-place11="restart">重新测试</button></div></section></main>`;
  }
  const q=placementQuestion11(s);
  return top+`<h1>级别 ${s.band} · 第 ${s.index+1} / 2 题</h1>
    <div class="placement-bands" aria-label="级别阶段">${Array.from({length:9},(_,i)=>
      `<span class="${i+1===s.band?'current':i+1<s.band?'passed':''}" ${i+1===s.band?'aria-current="step"':''}>${i+1}</span>`).join('')}</div>
    <section class="card placement-question"><p class="eyebrow">选择一个答案</p><h2>${esc(q.q)}</h2>
      <div class="test-options">${q.options.map((o,i)=>`<button class="${s.choice===i?'selected':''}" aria-pressed="${s.choice===i}" data-place-choice11="${i}">${String.fromCharCode(65+i)} · ${esc(o)}</button>`).join('')}</div>
      <div class="row wrap"><button class="btn" data-place11="next" ${s.choice===null?'disabled':''}>继续</button>
      <button class="btn secondary" data-place11="unknown">我还不会</button>
      <button class="text-btn" data-place11="back" ${s.answers.length?'':'disabled'}>上一题</button></div></section>
    <p class="muted small">已完成 ${s.answers.length} 题 · 通过当前阶段后才会进入下一阶段。</p></main>`;
};
window.addEventListener('click',e=>{
  const b=e.target.closest('[data-place11],[data-place-choice11]'); if(!b) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const s=placement8, a=b.dataset.place11;
  if(b.dataset.placeChoice11!==undefined) {
    if(s?.phase==='question') {s.choice=+b.dataset.placeChoice11; render();} return;
  }
  if(a==='start'||a==='restart') {placement8={...placementIntro11(),phase:'question'}; render();}
  else if(a==='next'||a==='unknown') advancePlacement11(a==='unknown');
  else if(a==='back' && s?.answers.length) {
    const last=s.answers.pop(); s.band=last.band; s.index=last.index; s.choice=last.answer;
    s.recommended=Math.max(1,...[...new Set(s.answers.map(x=>x.band))].filter(b=>
      s.answers.filter(x=>x.band===b).length===2&&s.answers.filter(x=>x.band===b).every(x=>x.correct)));
    s.phase='question'; s.done=false; render();
  } else if(a==='apply') applyPlacement8();
  else if(a==='exit') {placement8=null; if(profile.onboarded) go('profile'); else {step=2; go('onboarding');}}
},true);
