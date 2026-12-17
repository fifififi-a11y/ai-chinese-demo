/* 师生入口与教师形象。登录由托管平台处理，角色为当前会话的学习视角。 */
const headerBeforeRoles12=header;
const savedRole12=sessionStorage.getItem('中文课堂角色')||'';
let role12='', pendingRole12=sessionStorage.getItem('中文待选角色')||'', session12={loading:true,available:false,user:null};
const hosted12=location.hostname.endsWith('.chatgpt.site');
function teacherPortrait12(n) {
  return `<span class="teacher-portrait portrait-${Math.max(0,Math.min(2,Number(n)||0))}" aria-hidden="true"></span>`;
}
teacher=function(n=profile.teacher) {return teacherPortrait12(n);};
header=function() {
  const label=role12==='teacher'?'教师端':role12==='student'?'学生端':'师生登录';
  return headerBeforeRoles12().replace('<div class="top-actions">',
    `<div class="top-actions"><button class="role-header-btn" data-role12="open">${label}</button>`);
};
function roleLogin12() {
  const user=session12.user;
  return `${header()}<main class="role-login"><p class="eyebrow">国际中文课堂</p><h1>选择课堂入口</h1>
    <p class="muted">教师与学生可以分别进入课堂，镜头由本人控制。</p>
    <section class="card role-choices">
      ${[['teacher','教师端','查看课程并演示互动课件'],['student','学生端','进入学习地图与课堂']].map(([id,title,desc])=>
      `<button class="role-choice ${pendingRole12===id?'selected':''}" data-role-choice12="${id}">
        <strong>${title}</strong><span>${desc}</span></button>`).join('')}
    </section>
    <section class="card role-status"><p>${session12.loading?'正在读取登录状态……':user?'已登录：'+esc(user):session12.available?'请先登录，再选择角色进入。':'当前为静态体验模式，角色仅在本标签页有效。'}</p>
      ${session12.available&&!user?`<a class="btn" href="/signin-with-chatgpt?return_to=%2F%23role-login" target="_top">登录账号</a>`:
      `<button class="btn" data-role12="enter" ${pendingRole12&&!session12.loading&&(!hosted12||session12.user)?'':'disabled'}>进入所选课堂</button>`}
      <div class="row wrap"><button class="btn secondary" data-role12="back">返回</button>
      ${user?`<a class="btn secondary" href="/signout-with-chatgpt?return_to=%2F%23role-login" target="_top">退出账号</a>`:''}</div>
      <p class="small muted">角色用于切换课堂视图，教师身份尚未经过资质认证。</p>
    </section></main>`;
}
const accessBeforeRoles12=classAccess;
classAccess=function(l=selectedLevel,n=selectedLesson) {
  if(role12==='teacher'&&l===1&&n>=1&&n<=64) return {allowed:true,kind:'review',label:'教师演示',reason:''};
  return accessBeforeRoles12(l,n);
};
const finishBeforeRoles12=finishClass;
finishClass=function() {
  if(role12==='teacher') {go('home');return;}
  return finishBeforeRoles12();
};
const homeBeforeRoles12=home;
home=function() {
  if(role12!=='teacher') return homeBeforeRoles12();
  return shell(`<p class="eyebrow">教师端</p><h1>课程演示台</h1>
    <p class="muted">选择课程进入课堂，使用原始课件、练习和白板。</p>
    <div class="one-units">${Array.from({length:8},(_,u)=>{
      const items=levelOneData.lessons.slice(u*8,u*8+8);
      return `<section class="card one-unit"><h2>主题 ${u+1} · ${esc(items[0].unit)}</h2>
        <div class="one-lessons">${items.map(x=>`<button class="one-stop" data-teach12="${x.number}">
          <span>第 ${x.number} 课 · ${esc(x.type)}</span><strong>${esc(x.title)}</strong></button>`).join('')}</div></section>`;
    }).join('')}</div>`);
};
async function readSession12() {
  try {
    const r=await fetch('/api/session',{credentials:'same-origin',cache:'no-store'});
    if(!r.ok||!r.headers.get('content-type')?.includes('application/json')) throw Error('静态模式');
    const j=await r.json(); session12={loading:false,available:j.available===true,user:j.user||null};
  } catch {session12={loading:false,available:false,user:null};}
  if(!hosted12||session12.user) role12=savedRole12;
  else sessionStorage.removeItem('中文课堂角色');
  if(route==='role-login'||role12) render();
}
const renderBeforeRoles12=render;
render=function() {
  if(route==='role-login') {patchApp(roleLogin12());return;}
  renderBeforeRoles12();
};
window.addEventListener('click',e=>{
  const signout=e.target.closest('a[href^="/signout-with-chatgpt"]');
  if(signout) {sessionStorage.removeItem('中文课堂角色');role12='';stopCamera();return;}
  const b=e.target.closest('[data-role12],[data-role-choice12],[data-teach12]');if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(b.dataset.roleChoice12) {pendingRole12=b.dataset.roleChoice12;sessionStorage.setItem('中文待选角色',pendingRole12);render();return;}
  if(b.dataset.teach12) {
    selectedLevel=1;selectedLesson=+b.dataset.teach12;selectedWeek=weekOf(selectedLesson);launchClass();return;
  }
  if(b.dataset.role12==='open') {pendingRole12=role12;go('role-login');}
  else if(b.dataset.role12==='back') go(profile.onboarded?'home':'welcome');
  else if(b.dataset.role12==='enter'&&!session12.loading&&pendingRole12&&
    (session12.user||(!hosted12&&!session12.available))) {
    role12=pendingRole12;sessionStorage.setItem('中文课堂角色',role12);sessionStorage.removeItem('中文待选角色');
    if(role12==='teacher') go('home');
    else go(profile.onboarded?'home':'welcome');
  }
},true);
readSession12().then(()=>{
  if(route==='role-login'&&!pendingRole12) pendingRole12=role12;
});
