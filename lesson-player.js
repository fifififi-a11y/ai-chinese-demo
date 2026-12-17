/* 课堂工作区：课件、练习和白板共用教师与学生区域。 */
const classroomBeforeWorkspace=classroom, launchBeforeWorkspace=launchClass;
let workspaceMode11='practice', materialPick12=null, board11={ops:[],tool:'pen',color:'#453ba7',stroke:null};
function currentMaterial11() {
  const n=materialPick12??(selectedLevel===1?selectedLesson:null);
  return n ? levelOneData.lessons[n-1]?.h5 : null;
}
launchClass=function() {
  materialPick12=null; workspaceMode11='material';
  board11={ops:[],tool:'pen',color:'#453ba7',stroke:null};
  return launchBeforeWorkspace();
};
function boardMarkup11() {
  return `<div class="board-tools" aria-label="白板工具">
    <button data-board11="pen">画笔</button><button data-board11="eraser">橡皮</button>
    ${['#453ba7','#dc495b','#16866c','#25283c'].map((c,i)=>`<button class="board-color" style="--pen:${c}" data-board-color11="${c}" aria-label="${['紫色','红色','绿色','深灰色'][i]}"></button>`).join('')}
    <button data-board11="undo">撤销</button><button data-board11="clear">清空</button>
    </div><div class="board-surface"><canvas id="class-board11" width="1200" height="720"
      aria-label="课堂白板，可用鼠标或触控书写"></canvas></div>
    <p class="workspace-note">在白板上书写或画图。笔迹在本次课堂中保留。</p>`;
}
classroom=function() {
  const html=classroomBeforeWorkspace();
  if(!teacherSession8) return html;
  const tmp=document.createElement('template'); tmp.innerHTML=html;
  const stage=tmp.content.querySelector('.lesson-stage');
  if(!stage) return html;
  const material=currentMaterial11(), b=lesson();
  let safeUrl=null;
  try {const u=new URL(material?.url);if(u.protocol==='https:'&&u.hostname==='ccs.51talkjr.com') safeUrl=u.href;} catch {}
  const workspace=document.createElement('section');
  workspace.className='class-workspace';
  workspace.innerHTML=`<div class="workspace-heading"><div><p class="eyebrow">师生互动大屏</p>
    <h2>${esc(b.title)}</h2></div><button class="btn secondary small" data-work11="fullscreen">全屏</button></div>
    <div class="workspace-tabs" role="group" aria-label="大屏内容">
      <button data-work11="material">原始互动课件</button>
      <button data-work11="practice">课堂练习</button><button data-work11="board">互动白板</button></div>
    <div data-work-panel11="material">
      <label class="material-picker">选择原始课件
        <select data-material12><option value="" ${!material?'selected':''}>请选择课件</option>
        ${levelOneData.lessons.filter(x=>x.h5).map(x=>`<option value="${x.number}"
          ${(materialPick12??(selectedLevel===1?selectedLesson:null))===x.number?'selected':''}>
          第 ${x.number} 课 · ${esc(x.h5.title)}</option>`).join('')}</select></label>
      ${safeUrl?`<iframe class="workspace-frame" src="${esc(safeUrl)}" title="${esc(material.title)}"
        allow="microphone; camera; autoplay; fullscreen; storage-access" allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"></iframe>
        <p class="workspace-note">课件加载异常时，浏览器可能阻止跨站存储。
        <a href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer">打开原始课件</a>，或切换至课堂练习。</p>`:
        '<p class="workspace-note">本课暂无关联的原始课件。可选择已有课件演示，或使用本课练习。</p>'}
    </div>
    <div data-work-panel11="practice"></div>
    <div data-work-panel11="board">${boardMarkup11()}</div>`;
  stage.replaceWith(workspace);
  workspace.querySelector('[data-work-panel11="practice"]').append(stage);
  workspace.querySelectorAll('[data-work-panel11]').forEach(p=>p.hidden=p.dataset.workPanel11!==workspaceMode11);
  workspace.querySelectorAll('[data-work11]').forEach(t=>{
    if(t.dataset.work11!=='fullscreen') t.setAttribute('aria-pressed',String(t.dataset.work11===workspaceMode11));
  });
  tmp.content.querySelector('.classroom')?.setAttribute('data-workspace-mode',workspaceMode11);
  return tmp.innerHTML;
};
function paintBoard11() {
  const canvas=document.getElementById('class-board11'); if(!canvas) return;
  const ctx=canvas.getContext('2d'); if(!ctx) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(const op of [...board11.ops,...(board11.stroke?[board11.stroke]:[])]) {
    if(op.type==='clear') {ctx.clearRect(0,0,canvas.width,canvas.height);continue;}
    if(!op.points.length) continue;
    ctx.save(); ctx.globalCompositeOperation=op.tool==='eraser'?'destination-out':'source-over';
    ctx.strokeStyle=op.color; ctx.fillStyle=op.color; ctx.lineCap='round';ctx.lineJoin='round';
    ctx.lineWidth=op.tool==='eraser'?36:5;
    const pts=op.points.map(p=>[p.x*canvas.width,p.y*canvas.height]);
    if(pts.length===1) {ctx.beginPath();ctx.arc(pts[0][0],pts[0][1],ctx.lineWidth/2,0,Math.PI*2);ctx.fill();}
    else {ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1)) ctx.lineTo(...p);ctx.stroke();}
    ctx.restore();
  }
}
function syncWorkspace11() {
  const main=document.querySelector('.classroom'), w=document.querySelector('.class-workspace');
  if(!main||!w) return;
  main.dataset.workspaceMode=workspaceMode11;
  w.querySelectorAll('[data-work-panel11]').forEach(p=>p.hidden=p.dataset.workPanel11!==workspaceMode11);
  w.querySelectorAll('[data-work11]').forEach(b=>{
    if(b.dataset.work11!=='fullscreen') b.setAttribute('aria-pressed',String(b.dataset.work11===workspaceMode11));
  });
  w.querySelectorAll('[data-board11="pen"],[data-board11="eraser"]').forEach(b=>
    b.setAttribute('aria-pressed',String(b.dataset.board11===board11.tool)));
  w.querySelectorAll('[data-board-color11]').forEach(b=>
    b.setAttribute('aria-pressed',String(b.dataset.boardColor11===board11.color)));
  paintBoard11();
}
const renderBeforeWorkspace11=render;
render=function() {renderBeforeWorkspace11(); syncWorkspace11();};
window.addEventListener('click',e=>{
  const b=e.target.closest('[data-work11],[data-board11],[data-board-color11]'); if(!b) return;
  e.preventDefault();e.stopImmediatePropagation();
  const action=b.dataset.work11;
  if(action==='fullscreen') {
    const w=b.closest('.classroom');
    if(document.fullscreenElement) document.exitFullscreen?.().catch(()=>{});
    else if(w?.requestFullscreen) w.requestFullscreen().catch(()=>toast('当前浏览器无法全屏。'));
    else toast('当前浏览器无法全屏。');
  } else if(action) workspaceMode11=action;
  else if(b.dataset.boardColor11) {board11.color=b.dataset.boardColor11;board11.tool='pen';}
  else if(b.dataset.board11==='undo') board11.ops.pop();
  else if(b.dataset.board11==='clear') board11.ops.push({type:'clear'});
  else board11.tool=b.dataset.board11;
  syncWorkspace11();
},true);
function boardPoint11(canvas,e) {
  const r=canvas.getBoundingClientRect();
  return {x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))};
}
window.addEventListener('pointerdown',e=>{
  const c=e.target;if(c.id!=='class-board11'||board11.stroke||e.button!==0) return;
  e.preventDefault();c.setPointerCapture(e.pointerId);
  board11.stroke={pointer:e.pointerId,tool:board11.tool,color:board11.color,points:[boardPoint11(c,e)]};paintBoard11();
});
window.addEventListener('pointermove',e=>{
  const c=e.target,s=board11.stroke;
  if(c.id!=='class-board11'||!s||s.pointer!==e.pointerId) return;
  e.preventDefault();s.points.push(boardPoint11(c,e));paintBoard11();
});
function endBoardStroke11(e) {
  const s=board11.stroke;if(!s||s.pointer!==e.pointerId) return;
  board11.ops.push(s);board11.stroke=null;paintBoard11();
}
window.addEventListener('pointerup',endBoardStroke11);
window.addEventListener('pointercancel',endBoardStroke11);
window.addEventListener('change',e=>{
  if(!e.target.matches('[data-material12]')) return;
  materialPick12=e.target.value?Number(e.target.value):null; render();
});
