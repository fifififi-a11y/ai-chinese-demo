/* 每个角色只控制本机镜头；浏览器必须由本人授权。 */
let cameraRequest12=0, cameraDevice12='';
const stopCameraBefore12=stopCamera;
stopCamera=function() {cameraRequest12++;stopCameraBefore12();cameraOn=false;cameraDevice12='';};
function cameraControls12() {
  return `<div class="local-camera-actions">
    <button data-cam12="toggle">${cameraStream?'关闭镜头':'打开镜头'}</button>
    ${cameraStream?'<button data-cam12="switch">切换镜头</button>':''}</div>`;
}
function localTile12(kind) {
  const teacherSide=kind==='teacher', label=teacherSide?(role12==='teacher'?'我 · 教师':'AI 教师'):esc(name())+' · 学生';
  const own=teacherSide?role12==='teacher':role12!=='teacher';
  const visual=own&&cameraStream?'<video class="local-camera-video" id="local-camera12" autoplay muted playsinline></video>':
    teacherSide?teacherPortrait12(profile.teacher):'<span class="local-camera-placeholder">🧑🏻‍🎓</span>';
  return `<div class="video-tile ${teacherSide?'teacher-media-tile':'student-tile'}" ${teacherSide?'id="teacher-tile"':''}>
    <span class="tile-badge">${own?'本机预览':teacherSide?'教师形象':'学生区域'}</span>
    ${visual}<span class="video-label">${label}</span>
    ${own?cameraControls12():'<span class="remote-camera-note">对方镜头由本人控制</span>'}</div>`;
}
const classroomBeforeMedia12=classroom;
classroom=function() {
  const html=classroomBeforeMedia12();
  if(!teacherSession8) return html;
  const t=document.createElement('template');t.innerHTML=html;
  const teacherTile=t.content.querySelector('#teacher-tile'), student=t.content.querySelector('.student-tile');
  if(teacherTile) teacherTile.outerHTML=localTile12('teacher');
  if(student) student.outerHTML=localTile12('student');
  return t.innerHTML;
};
const renderBeforeMedia12=render;
render=function() {
  renderBeforeMedia12();
  const video=document.getElementById('local-camera12');
  if(video&&cameraStream&&video.srcObject!==cameraStream) {video.srcObject=cameraStream;video.play().catch(()=>{});}
};
async function openCamera12(deviceId='') {
  if(!navigator.mediaDevices?.getUserMedia) {toast('镜头需要在安全连接且支持摄像头的浏览器中使用。');return;}
  const request=++cameraRequest12;
  try {
    const stream=await navigator.mediaDevices.getUserMedia({video:deviceId?{deviceId:{exact:deviceId}}:{facingMode:'user'},audio:false});
    if(request!==cameraRequest12||route!=='classroom') {stream.getTracks().forEach(t=>t.stop());return;}
    cameraStream?.getTracks().forEach(t=>t.stop());cameraStream=stream;cameraOn=true;
    cameraDevice12=stream.getVideoTracks()[0]?.getSettings().deviceId||'';render();
  } catch {if(request===cameraRequest12) toast('无法打开镜头，请检查浏览器权限或设备占用。');}
}
async function switchCamera12() {
  try {
    const devices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');
    if(route!=='classroom'||!cameraStream) return;
    if(devices.length<2) {toast('未发现其他摄像头。');return;}
    const i=devices.findIndex(d=>d.deviceId===cameraDevice12);
    const next=devices[(i+1)%devices.length].deviceId;
    stopCamera();render();
    await openCamera12(next);
  } catch {toast('无法读取摄像头列表。');}
}
window.addEventListener('click',e=>{
  const b=e.target.closest('[data-cam12],.lesson-controls [data-action="camera"]');
  if(!b||route!=='classroom') return;
  e.preventDefault();e.stopImmediatePropagation();
  if(b.dataset.cam12==='switch') {switchCamera12();return;}
  if(cameraStream) {stopCamera();render();} else openCamera12();
},true);
