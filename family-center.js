/* 家长中心：按真实学习记录汇总，支持导出和打印。 */
let familyRange = 'all', familySettingsOpen = false;
function familyDate(value) {
  if (!value) return '未记录日期';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '未记录日期' : d.toLocaleDateString('zh-CN');
}
function familyCutoff() {
  if (familyRange === 'all') return -Infinity;
  const d = new Date(); d.setHours(0,0,0,0);
  d.setDate(d.getDate() - (familyRange === '7' ? 6 : 29));
  return d.getTime();
}
function familyEvidence(r) {
  const e = (r.questEvidence || []).filter(x=>typeof x.correct === 'boolean');
  return {right:e.filter(x=>x.correct).length, total:e.length};
}
function familyRows() {
  const saved = learning.familySessions || [];
  const keys = new Set(saved.map(s=>s.l+':'+s.n));
  const legacy = Object.entries(learning.records).flatMap(([key,r])=>{
    const [l,n] = key.split(':').map(Number);
    if (!r.completed || !l || !n || keys.has(key)) return [];
    return [{l,n,at:r.questAt || r.finishedAt || null,seconds:r.actualSeconds || null,
      first:true,...familyEvidence(r)}];
  });
  return [...saved,...legacy].filter(s=>familyRange==='all' || (s.at && new Date(s.at).getTime() >= familyCutoff()))
    .sort((a,b)=>(new Date(b.at||0).getTime()||0)-(new Date(a.at||0).getTime()||0));
}
function familyQuizRows() {
  const cutoff = familyCutoff();
  return Object.entries(learning.records).flatMap(([key,r])=>{
    const [l,n] = key.split(':').map(Number);
    if (!l || !n) return [];
    const list = [...(r.reviewQuizHistory || []),...(r.reviewQuiz ? [r.reviewQuiz] : [])];
    const seen = new Set();
    return list.filter(q=>{
      if (!Number.isFinite(q.score) || !q.total || seen.has(q.finishedAt)) return false;
      seen.add(q.finishedAt);
      return familyRange==='all' || (q.finishedAt && new Date(q.finishedAt).getTime() >= cutoff);
    }).map(q=>({l,n,at:q.finishedAt,score:q.score,total:q.total,items:q.items||[]}));
  });
}
const finishBeforeFamily = finishClass;
finishClass = function() {
  const l=selectedLevel, n=selectedLesson, old={...rec(l,n)}, before=completionReceipt12;
  finishBeforeFamily();
  if (!completionReceipt12 || completionReceipt12 === before || !rec(l,n).completed) return;
  const sessions = learning.familySessions || [];
  if (old.completed && !sessions.some(s=>s.l===l && s.n===n)) {
    sessions.push({l,n,at:old.questAt || old.finishedAt || null,seconds:old.actualSeconds || null,
      first:true,...familyEvidence(old)});
  }
  const r=rec(l,n);
  sessions.push({l,n,at:new Date().toISOString(),seconds:r.actualSeconds || null,
    first:!old.completed,...familyEvidence(r)});
  learning.familySessions=sessions; saveLearning();
};
function familyUnit(l,n) {
  return l===1 ? levelOneData.lessons[n-1]?.unit || '主题' :
    unitThemes[l-1]?.[Math.floor((n-1)/10)]?.[0] || '主题';
}
function familyTitle(l,n) { return lesson(l,n).title; }
function familyMinutes(rows) {
  const timed=rows.filter(r=>Number.isFinite(r.seconds) && r.seconds>0);
  return timed.length ? Math.max(1,Math.round(timed.reduce((a,r)=>a+r.seconds,0)/60)) : null;
}
function familyDashboard() {
  const rows=familyRows(), quizzes=familyQuizRows().sort((a,b)=>new Date(b.at||0)-new Date(a.at||0)), unique=new Set(rows.map(r=>r.l+':'+r.n));
  const minutes=familyMinutes(rows), total=quizzes.reduce((a,q)=>a+q.total,0);
  const accuracy=total ? Math.round(quizzes.reduce((a,q)=>a+q.score,0)/total*100)+'%' : '暂无';
  const units=new Map();
  rows.forEach(r=>{
    const key=r.l+' · '+familyUnit(r.l,r.n);
    if (!units.has(key)) units.set(key,new Set());
    units.get(key).add(r.n);
  });
  const days=Array.from({length:familyRange==='7'?7:30},(_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-(familyRange==='7'?6:29)+i);
    return {label:familyDate(d),count:rows.filter(r=>familyDate(r.at)===familyDate(d)).length};
  });
  const max=Math.max(1,...days.map(d=>d.count));
  const weak=new Map();
  quizzes.forEach(q=>q.items.filter(x=>x.correct===false && x.skill?.label).forEach(x=>{
    const key=q.l+':'+x.skill.label, old=weak.get(key)||{label:x.skill.label,l:q.l,n:q.n,count:0};
    old.count++; weak.set(key,old);
  }));
  const suggestions=[...weak.values()].sort((a,b)=>b.count-a.count).slice(0,3);
  const levels=[...new Set(Object.keys(learning.records).map(k=>+k.split(':')[0]).filter(Boolean).concat(learning.currentLevel))].sort((a,b)=>a-b);
  return shell(`<div id="family-center">
    <header class="family-heading"><div><p class="eyebrow">家长中心</p><h1>${esc(name())}的学习档案</h1>
      <p class="muted">查看孩子的学习进度、测验表现和学习记录。</p></div>
      <button class="btn secondary" data-family-action="settings">个人设置</button></header>
    <div class="family-toolbar"><div class="row wrap" aria-label="报告时间范围">
      ${[['7','近 7 天'],['30','近 30 天'],['all','全部']].map(([v,label])=>`<button class="btn ${familyRange===v?'':'soft'} small"
        data-family-range="${v}" aria-pressed="${familyRange===v}">${label}</button>`).join('')}</div>
      <div class="row wrap family-actions"><button class="btn secondary small" data-family-action="export" ${rows.length?'':'disabled'}>导出表格</button>
      <button class="btn secondary small" data-family-action="print">打印报告</button></div></div>
    <div class="family-metrics">
      ${[['学习课程',unique.size+' 课'],['记录用时',minutes===null?'暂无':minutes+' 分钟'],
        ['课后测验正确率',accuracy],['课堂次数',rows.length+' 次']].map(([k,v])=>`<article class="card"><p class="muted">${k}</p><strong>${v}</strong></article>`).join('')}
    </div>
    <section class="card family-progress"><h2>总体课程进度</h2>
      ${levels.map(l=>{
        const total=l===1?64:100, done=Array.from({length:total},(_,i)=>rec(l,i+1).completed).filter(Boolean).length;
        return `<div><div class="row between"><span>级别 ${l}</span><strong>${done} / ${total} 课</strong></div>
          <div class="progress" role="progressbar" aria-label="级别 ${l} 进度" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}">
          <span style="width:${done/total*100}%"></span></div></div>`;
      }).join('')}</section>
    <div class="family-panels"><section class="card"><h2>近期学习频次</h2>
      <p class="muted small">最近 ${days.length} 天的课堂次数</p>
      <div class="family-chart" role="img" aria-label="最近学习频次：${esc(days.filter(d=>d.count).map(d=>d.label+' '+d.count+' 次').join('，')||'暂无记录')}">
        ${days.map(d=>`<span title="${esc(d.label)}：${d.count} 次" style="--bar:${d.count/max*100}%"></span>`).join('')}</div>
      <div class="row between muted small"><span>${days[0].label}</span><span>${days.at(-1).label}</span></div>
    </section><section class="card"><h2>主题学习情况</h2>
      ${units.size ? [...units].map(([k,v])=>`<p class="family-unit"><span>级别 ${esc(k)}</span><strong>${v.size} 课</strong></p>`).join('') :
        '<p class="muted">暂无已完成课程。</p>'}
    </section></div>
    <section class="card family-suggestions"><h2>复习建议</h2>
      ${suggestions.length ? suggestions.map(x=>`<div class="family-unit"><span>${esc(x.label)} · 错答 ${x.count} 次</span>
        <button class="btn soft small" data-family-lesson="${x.l}:${x.n}">查看对应课程</button></div>`).join('') :
        '<p class="muted">暂无可用于生成建议的错题记录。完成带知识点记录的课后测验后可查看建议。</p>'}
    </section>
    <section class="card family-records"><h2>学习记录</h2><p class="muted small">用时来自课堂记录，正确率按已完成课后测验的题数计算。</p>
      ${rows.length ? `<div class="family-table-wrap"><table><thead><tr><th>日期</th><th>课程</th><th>类型</th><th>用时</th><th>课堂答题</th></tr></thead>
      <tbody>${rows.map(r=>`<tr><td>${familyDate(r.at)}</td><td>${esc(familyTitle(r.l,r.n))}<small>级别 ${r.l} · 第 ${r.n} 课</small></td>
      <td>${r.first?'首次学习':'复习'}</td><td>${r.seconds?Math.max(1,Math.round(r.seconds/60))+' 分钟':'—'}</td>
      <td>${r.total?r.right+'/'+r.total:'—'}</td></tr>`).join('')}</tbody></table></div>` :
      '<p class="family-empty">完成课堂后，学习记录会显示在这里。</p>'}
    </section>
    <section class="card family-records"><h2>课后测验记录</h2>
      <p class="muted small">每课保留最近的测验记录。</p>
      ${quizzes.length ? `<div class="family-table-wrap"><table><thead><tr><th>日期</th><th>课程</th><th>答对</th><th>正确率</th></tr></thead>
        <tbody>${quizzes.map(q=>`<tr><td>${familyDate(q.at)}</td><td>${esc(familyTitle(q.l,q.n))}<small>级别 ${q.l} · 第 ${q.n} 课</small></td>
          <td>${q.score} / ${q.total}</td><td>${Math.round(q.score/q.total*100)}%</td></tr>`).join('')}</tbody></table></div>` :
        '<p class="family-empty">暂无课后测验记录。</p>'}
    </section>
  </div>`);
}
const profileBeforeFamily = profilePage;
profilePage = function() {
  if (!familySettingsOpen) return familyDashboard();
  return profileBeforeFamily().replace('<main class="main screen-in">',
    '<main class="main screen-in"><button class="back-link" data-family-action="back">返回家长中心</button>');
};
const goBeforeFamily = go;
go = function(routeName) {
  if (routeName === 'profile') familySettingsOpen=false;
  return goBeforeFamily(routeName);
};
const reportBeforeFamily = weeklyReport;
weeklyReport = function() {
  return reportBeforeFamily().replace('<main class="main screen-in">',
    '<main class="main screen-in"><button class="btn soft small family-actions" data-family-action="report">家长学习报告</button>');
};
function familyExport() {
  const rows=familyRows(), quizzes=familyQuizRows();
  const safe=x=>{
    let s=String(x??'');
    if (/^[=+@\-\t\r]/.test(s)) s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  };
  const data=[['记录类型','日期','级别','课号','主题','课程','用时秒数','答对题数','总题数'],
    ...rows.map(r=>[r.first?'首次学习':'复习',familyDate(r.at),r.l,r.n,familyUnit(r.l,r.n),familyTitle(r.l,r.n),r.seconds??'',r.right??'',r.total??'']),
    ...quizzes.map(q=>['课后测验',familyDate(q.at),q.l,q.n,familyUnit(q.l,q.n),familyTitle(q.l,q.n),'',q.score,q.total])];
  const blob=new Blob(['\uFEFF'+data.map(row=>row.map(safe).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download='学习报告-'+new Date().toISOString().slice(0,10)+'.csv'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
window.addEventListener('click',e=>{
  const b=e.target.closest('[data-family-range],[data-family-action],[data-family-lesson],[data-route="profile"]');
  if (!b) return;
  if (b.dataset.route==='profile') { familySettingsOpen=false; return; }
  e.preventDefault(); e.stopImmediatePropagation();
  if (b.dataset.familyLesson) {
    const [l,n]=b.dataset.familyLesson.split(':').map(Number); openLesson(l,n); return;
  }
  if (b.dataset.familyRange) { familyRange=b.dataset.familyRange; render(); return; }
  const a=b.dataset.familyAction;
  if (a==='settings' || a==='back') { familySettingsOpen=a==='settings'; render(); }
  else if (a==='report') { familySettingsOpen=false; go('profile'); }
  else if (a==='export') familyExport();
  else if (a==='print') window.print();
},true);
