/* 一级课程适配。课程表字段见 level-one-data.js；示例句为课堂练习编写。 */
lang = 'zh';
teacherNames.splice(0, teacherNames.length, '林老师', '乐老师', '米老师');
header = function() {
  return `<header class="topbar"><div class="logo"><span class="logo-mark">竹</span><span>AI <em>中文</em></span></div>
    <div class="top-actions"><span class="demo-tag">国际中文学习</span>
    <button class="avatar-small" data-route="profile" aria-label="个人中心">🧑🏻‍🚀</button></div></header>`;
};
const levelOneExamples = [
  '我|爱|爸爸；她|是|我|妹妹；他|有|哥哥；我|有|一个|妹妹；我|六|岁；我家|有|五口人|，爸爸|和|我',
  '你好|，我|叫|王小明；这|是|谁的|书；桌子|上|有|铅笔；椅子|在|我|前面；教室|里|有|老师；我的|书|在哪儿',
  '爸爸的|手|大；妈妈的|头发|长；我的|耳朵|不|长；它的|牙|也|不大；我的|腿|很|长；哥哥|个子|高',
  '你|是|哪国人；他|是|我的|新朋友；我姐姐|穿|旗袍；她|戴|帽子；我的|鞋|不见了；她的|裙子|真|漂亮',
  '我|喜欢|画画儿；你|在|做什么；我|喜欢|踢足球|，你呢；你|在|画|中国画|吗；我爸爸|最|喜欢|打篮球；我|一边弹琴|一边唱歌',
  '豆豆|是|一只|白色的鸟；我们|去|动物园；那儿|有|两只|狮子；猴子|有|长长的|尾巴；我的|小鱼|会|游泳；我|比|妹妹|高',
  '我的|苹果|多；我们|都|喜欢|喝牛奶；你们|想|吃|什么；我们|吃|中国菜|吧；你|想吃|香蕉|还是|芒果；我|每天|都|喝茶',
  '多吃|水果|对|身体|好；先|刷牙|再|睡觉；请问|冰激凌店|在|哪儿；对不起|，我|忘了|安静；欢迎|你们|来|我家；你们|都是|好孩子'
].map(unit => unit.split('；'));

const legacyLessonOne = lesson;
function oneExample(n) {
  const item = levelOneData.lessons[n - 1];
  if (item.type === '对话课') return levelOneExamples[Math.floor((n - 1) / 8)][(n - 1) % 8];
  return levelOneExamples[Math.floor((n - 1) / 8)][0];
}
function oneSentence(n) {
  const raw = oneExample(n).replaceAll('|', '');
  return /[？。！]$/.test(raw) ? raw : raw + '。';
}
function onePinyinItems(item) {
  const raw = item.sourceVocabulary || '';
  const symbols = [...new Set(raw.match(/[a-züāáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜ]+/gi) || [])];
  return symbols.length >= 3 ? symbols : ['a', 'o', 'e'];
}
lesson = function(l = selectedLevel, n = selectedLesson) {
  if (l !== 1 || !levelOneData.lessons[n - 1]) return legacyLessonOne(l, n);
  const item = levelOneData.lessons[n - 1], unit = Math.floor((n - 1) / 8);
  const source = item.type === '拼音' ? onePinyinItems(item) : item.type === '总复习'
    ? levelOneData.lessons[unit * 8].vocabulary : item.vocabulary;
  const words = source.slice(0, 3);
  const py = item.type === '拼音' ? words.map(w => '拼音：' + w) :
    words.map(w => (item.type === '总复习' ? levelOneData.lessons[unit * 8].pinyin : item.pinyin)[source.indexOf(w)]);
  const sentence = item.type === '拼音' ? onePinyinItems(item).join('、') : oneSentence(n);
  const parts = item.type === '拼音' ? words.slice() : oneExample(n).split('|');
  const correctIndex = n % 3;
  const choices = item.type === '拼音' ? [words[1], words[2], words[0]] : ['今天是晴天。', '我们去公园。'];
  if (item.type !== '拼音') choices.splice(correctIndex, 0, sentence);
  return {title: item.title, emoji: item.type === '拼音' ? '🔤' : item.type === '总复习' ? '🧩' : '💬',
    words, py, sentence, greet: words[0], intro: sentence, question: item.type === '拼音' ? '请读出本课拼音。' : '请说一说本课示例句。',
    chooseQuestion: item.type === '拼音' ? '请选择本课列出的第一个拼音。' : '哪一句是本课示例句？',
    choices,
    right: item.type === '拼音' ? 2 : correctIndex,
    tokens: () => parts.slice(), source: item};
};

const classroomBeforeOne = classroom;
classroom = function() {
  const html = classroomBeforeOne();
  if (selectedLevel !== 1 || !teacherSession8) return html;
  const b = lesson(), item = b.source, tmp = document.createElement('template');
  tmp.innerHTML = html;
  const stage = tmp.content.querySelector('.stage-body');
  if (!stage) return html;
  if (lessonStep === 0 && item.knowledge) {
    stage.insertAdjacentHTML('beforeend', `<p class="meaning">知识点：${esc(item.knowledge)}</p>`);
  }
  if (lessonStep === 1) {
    stage.insertAdjacentHTML('beforeend', item.type === '拼音'
      ? `<p class="meaning">${esc(item.sourceVocabulary)}</p>`
      : `<p class="meaning">本课词汇：${esc(item.sourceVocabulary || b.words.join('、'))}</p>
        <p class="meaning">示例：${esc(b.sentence)}</p>`);
  }
  if (item.type === '总复习' && lessonStep === 0) {
    const start = Math.floor((selectedLesson - 1) / 8) * 8;
    stage.insertAdjacentHTML('beforeend', `<div class="meaning">本主题复习：
      ${levelOneData.lessons.slice(start,start+6).map(x=>esc(x.title)).join(' · ')}</div>`);
  }
  return tmp.innerHTML;
};
const nextNumberBeforeOne = nextNumber;
nextNumber = function(l = learning.currentLevel) {
  if (l !== 1) return nextNumberBeforeOne(l);
  for (let n = 1; n <= 64; n++) if (!rec(l, n).completed) return n;
  return 64;
};

function oneMap() {
  const completed = Array.from({length:64}, (_, i) => !!rec(1, i + 1).completed).filter(Boolean).length;
  return shell(`<div class="adventure-heading"><div><p class="eyebrow">国际中文课程 · 级别 1</p>
    <h1>我的中文学习地图</h1><p class="muted">8 个主题 · 64 课 · 48 节对话课、8 节拼音课、8 节总复习</p></div></div>
    <section class="card"><div class="row between"><strong>学习进度</strong><span>${completed} / 64 课</span></div>
    <div class="progress"><span style="width:${completed / 64 * 100}%"></span></div>
    <button class="btn" data-map-open="${nextNumber(1)}" data-map-level="1">${completed === 64 ? '复习课程' : '继续学习'}</button></section>
    <div class="one-units">${Array.from({length:8}, (_, u) => {
      const items = levelOneData.lessons.slice(u * 8, u * 8 + 8);
      const done = items.filter(x => rec(1, x.number).completed).length;
      return `<section class="card one-unit"><div class="row between"><div><p class="eyebrow">主题 ${u + 1}</p>
        <h2>${esc(items[0].unit)}</h2></div><span class="pill">${done} / 8</span></div>
        <div class="one-lessons">${items.map(x => `<button class="one-stop ${rec(1,x.number).completed ? 'done' : ''}"
          data-map-open="${x.number}" data-map-level="1" ${canEnter8(1,x.number) ? '' : 'disabled'}>
          <span>第 ${x.number} 课 · ${esc(x.type)}</span><strong>${esc(x.title)}</strong></button>`).join('')}</div>
        <div class="row wrap">${[u*2,u*2+1].map(c=>`<button class="btn soft small" data-unit-treasure="${c}">
          🎁 第 ${c*4+1}–${c*4+4} 课宝箱 · ${chestDone8(1,c)}/4</button>`).join('')}</div></section>`;
    }).join('')}</div>`);
}
const homeBeforeOne = home, coursesBeforeOne = courses;
home = function() { return learning.currentLevel === 1 ? oneMap() : homeBeforeOne(); };
courses = function() { return learning.currentLevel === 1 ? oneMap() : coursesBeforeOne(); };

const detailBeforeOne = lessonDetail;
lessonDetail = function() {
  if (selectedLevel !== 1) return detailBeforeOne();
  const b = lesson(), x = b.source, r = rec(), access = classAccess();
  return shell(`<button class="back-link" data-adventure="map">返回学习地图</button>
    <section class="quest-detail-hero"><span>${b.emoji}</span><div><p class="eyebrow">主题 ${Math.ceil(x.number / 8)} · 第 ${x.number} 课 · ${esc(x.type)}</p>
    <h1>${esc(x.title)}</h1><p>${esc(x.unit)}</p></div></section>
    <section class="card one-content"><h2>本课内容</h2>
    <p><strong>词汇：</strong>${esc(x.sourceVocabulary || '复习本主题内容')}</p>
    <p><strong>知识点：</strong>${esc(x.knowledge || (x.type === '拼音' ? '拼音拼读' : '主题复习'))}</p>
    <p><strong>课堂示例：</strong>${esc(b.sentence)}</p>
    ${[['儿歌/朗读',x.reading],['笔画',x.strokes],['汉字书写',x.writing]].filter(([,v])=>v).map(([k,v])=>`<p><strong>${k}：</strong>${esc(v)}</p>`).join('')}
    <div class="row wrap"><button class="btn" data-v2="attend" ${access.allowed ? '' : 'disabled'}>${esc(access.label)}</button>
    ${x.h5 ? `<a class="btn secondary" href="${esc(x.h5.url)}" target="_blank" rel="noopener noreferrer">打开 H5 教材</a>` : ''}
    <button class="btn soft" data-v2="preview">课前预习</button>
    <button class="btn secondary" data-v2="revise" ${r.completed ? '' : 'disabled'}>课后测验</button></div></section>`);
};

const chestDoneBeforeOne = chestDone8, chestClaimedBeforeOne = chestClaimed8;
chestDone8 = function(l,c) {
  return l === 1 ? Array.from({length:4},(_,i)=>rec(1,c*4+i+1).completed).filter(Boolean).length
    : chestDoneBeforeOne(l,c);
};
chestClaimed8 = function(l,c) {
  return l === 1 ? game7().claims.some(x=>x.id==='chest:1:'+c) : chestClaimedBeforeOne(l,c);
};
const claimBeforeOne = claim7;
claim7 = function(kind,c) {
  if (kind !== 'unit' || learning.currentLevel !== 1) return claimBeforeOne(kind,c);
  if (c < 0 || c >= 16 || chestDone8(1,c) !== 4 || chestClaimed8(1,c)) return;
  game7().claims.push({id:'chest:1:'+c,kind:'chest',value:c,amount:10,at:new Date().toISOString()});
  saveLearning(); render(); toast('已领取 · +10 星光');
};
const treasureBeforeOne = treasureModal7;
treasureModal7 = function(c) {
  if (learning.currentLevel !== 1) return treasureBeforeOne(c);
  const done = chestDone8(1,c), claimed = chestClaimed8(1,c);
  modal('探险宝箱', `<div class="treasure-modal"><span>🎁</span><h2>第 ${c*4+1}–${c*4+4} 课 · ${done}/4</h2>
    <p>每完成 4 课可领取 10 星光。</p></div>`,
    btn(t('cancel'),'close-modal','secondary')+`<button class="btn" data-modal-claim-unit="${c}" ${claimed||done<4?'disabled':''}>${claimed?'已领取':'领取'}</button>`);
};
const rewardsBeforeOne = rewardPage7;
rewardPage7 = function() {
  if (learning.currentLevel !== 1) return rewardsBeforeOne();
  const g = game7(), streak = streak7();
  return shell(`<button class="back-link" data-adventure="map">返回学习地图</button>
    <h1>学习奖励</h1>${gameStrip7()}
    <section class="card reward-section"><h2>🔥 连续学习徽章</h2><div class="reward-grid">
    ${[3,7,14].map((n,i)=>{
      const claimed=g.claims.some(c=>c.id==='streak:'+n), ready=streak.best>=n;
      return `<article class="reward-card"><span>${['🌱','🌟','🦋'][i]}</span><h3>连续 ${n} 天</h3>
        <p>${Math.min(n,streak.best)} / ${n}</p><p>+${[10,30,60][i]} 星光</p>
        ${claimed ? `<button class="btn soft" data-equip-badge="${n}">${g.equipped===n?'已装备':'装备'}</button>` :
          `<button class="btn" data-claim-streak="${n}" ${ready?'':'disabled'}>领取</button>`}</article>`;
    }).join('')}</div></section>
    <section class="card reward-section"><h2>🎁 探险宝箱</h2><p class="muted">每完成 4 课可领取 10 星光。</p>
    <div class="treasure-grid">${Array.from({length:16},(_,c)=>{
    const done=chestDone8(1,c), claimed=chestClaimed8(1,c);
    return `<article class="treasure-card"><span>🎁</span><h3>第 ${c*4+1}–${c*4+4} 课</h3><p>${done}/4</p>
      <button class="btn soft small" data-claim-unit="${c}" ${claimed||done<4?'disabled':''}>${claimed?'已领取':'领取'}</button></article>`;
    }).join('')}</div></section>`);
};

const outlineBeforeOne = outline;
outline = function() {
  if (outlineLevel !== 1) return outlineBeforeOne();
  return shell(`<button class="back-link" data-v2="levels">返回教材中心</button><h1>国际中文 · 级别 1 大纲</h1>
    <div class="one-units">${Array.from({length:8}, (_, u) => {
      const items = levelOneData.lessons.slice(u*8,u*8+8);
      return `<section class="card one-content"><h2>主题 ${u+1} · ${esc(items[0].unit)}</h2>
        ${items.map(x=>`<details><summary>第 ${x.number} 课 · ${esc(x.title)} · ${esc(x.type)}</summary>
          <p>词汇：${esc(x.sourceVocabulary || '主题复习')}</p><p>知识点：${esc(x.knowledge || '—')}</p>
          <p>朗读：${esc(x.reading || '—')}；笔画：${esc(x.strokes || '—')}；书写：${esc(x.writing || '—')}</p>
          ${x.h5 ? `<a href="${esc(x.h5.url)}" target="_blank" rel="noopener noreferrer">打开教材</a>` : ''}</details>`).join('')}</section>`;
    }).join('')}</div>`);
};

// 课前测问卷记录原表选项；教材匹配表仅提供样例，不能据此推断评分规则。
let oneSurvey = null;
const beginPlacementBeforeOne = beginPlacement8;
beginPlacement8 = function() {
  oneSurvey = {index:0, answers:[], choice:null};
  go('placement');
};
const placementBeforeOne = placementPage8;
placementPage8 = function() {
  if (!oneSurvey) return placementBeforeOne();
  const s = oneSurvey, q = levelOneData.placementQuestions[s.index];
  return `${header()}<main class="adventure-onboarding"><p class="eyebrow">课前测问卷 · ${s.index+1} / 4</p>
    <h1>了解学习需求</h1><section class="card placement-question"><h2>${esc(q.title)}</h2>
    <div class="test-options">${q.options.map((o,i)=>`<button class="${s.choice===i?'selected':''}" data-one-survey="${i}">${esc(o)}</button>`).join('')}</div>
    <button class="btn" data-one-survey-next ${s.choice===null?'disabled':''}>继续</button></section>
    <p class="muted">问卷用于记录学习需求，后续答题用于原型定级。</p></main>`;
};
window.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.action === 'onboard-next' && step === 2) {
    e.preventDefault(); e.stopImmediatePropagation();
    profile.name = profile.name.trim().slice(0,16); persist(); beginPlacement8(); return;
  }
  if (oneSurvey && (b.hasAttribute('data-one-survey') || b.hasAttribute('data-one-survey-next'))) {
    e.preventDefault(); e.stopImmediatePropagation();
    if (b.hasAttribute('data-one-survey')) oneSurvey.choice = +b.dataset.oneSurvey;
    else if (oneSurvey.choice !== null) {
      oneSurvey.answers.push(oneSurvey.choice); oneSurvey.index++; oneSurvey.choice = null;
      if (oneSurvey.index === levelOneData.placementQuestions.length) {
        learning.courseSurvey = oneSurvey.answers.map((i,n)=>({
          question:levelOneData.placementQuestions[n].title,
          answer:levelOneData.placementQuestions[n].options[i]
        }));
        oneSurvey = null; saveLearning(); beginPlacementBeforeOne(); return;
      }
    }
    render(); return;
  }
  if (selectedLevel === 1 && route === 'classroom' && b.dataset.action === 'demo-answer') {
    e.preventDefault(); e.stopImmediatePropagation();
    canAdvance = true; lessonInteractions++; render(); speak(lesson().sentence);
  }
}, true);
