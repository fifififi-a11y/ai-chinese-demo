/* 将教材放在课堂内，站内练习负责记录学习进度。 */
let lessonPlayerMode = 'material';
const launchBeforePlayer = launchClass;
launchClass = function() {
  lessonPlayerMode = 'material';
  return launchBeforePlayer();
};
const classroomBeforePlayer = classroom;
classroom = function() {
  const item = selectedLevel === 1 ? levelOneData.lessons[selectedLesson-1] : null;
  if (!item?.h5) return classroomBeforePlayer();
  if (lessonPlayerMode !== 'material') {
    const tmp = document.createElement('template'); tmp.innerHTML = classroomBeforePlayer();
    tmp.content.querySelector('.class-head')?.insertAdjacentHTML('beforeend',
      '<button class="btn soft small" data-h5-action="material">查看课堂课件</button>');
    return tmp.innerHTML;
  }
  return `${header()}<main class="material-class">
    <header class="material-head"><button class="btn secondary small" data-v2="detail">返回课程</button>
      <div><p class="eyebrow">AI 老师课堂 · 第 ${item.number} 课</p><h1>${esc(item.title)}</h1></div>
      <button class="btn soft small" data-h5-action="fullscreen">全屏课件</button></header>
    <section class="material-frame-wrap" aria-label="课堂教材">
      <iframe class="material-frame" src="${esc(item.h5.url)}" title="${esc(item.h5.title)}"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
        allow="microphone; camera; autoplay; fullscreen" allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"></iframe>
    </section>
    <footer class="material-footer"><p>先观看课件，再完成站内互动练习。课件加载异常时可使用站内课堂。</p>
      <div class="row wrap"><button class="btn" data-h5-action="practice">进入站内练习</button></div></footer>
  </main>`;
};
window.addEventListener('click', e => {
  const b = e.target.closest('[data-h5-action]');
  if (!b) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (b.dataset.h5Action === 'fullscreen') {
    const frame = document.querySelector('.material-frame-wrap');
    if (frame?.requestFullscreen) frame.requestFullscreen().catch(()=>toast('当前浏览器无法全屏，请使用横屏查看。'));
    else toast('当前浏览器无法全屏，请使用横屏查看。');
  } else { lessonPlayerMode = b.dataset.h5Action === 'material' ? 'material' : 'practice'; render(); }
}, true);
