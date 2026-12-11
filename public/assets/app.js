import {escapeHtml as esc, renderHeader, renderFooter, focusMain} from './ui/shell.js?v=20261211-unify';
import {renderAuth, renderWaiting, roomState} from './ui/entry.js?v=20261211-unify';
import {assignmentStatistics, scoreLabels} from './ui/reporting.js?v=20261211-unify';
import * as views from './ui/workspace.js?v=20261211-unify';
import {formatDate as fmt, button as btn, link as href, pageHeading as title} from './ui/components.js?v=20261211-unify';

'use strict';
(()=>{
const $=selector=>document.querySelector(selector);
const basePath=document.querySelector('meta[name=vizo-base]')?.content||'';
let examUI=null,richRenderer=null,richTools=null,examAssetsPromise=null,confirmingSubmit=false,submissionError=null,startingAttempt=false,returnRoute='',dashboardAssignment=null,roomRefreshing=false,waitingRenderedKind='';
let sessionReady=false,session={user:null,csrf:''},data=null,room=null,attempt=null,saver=null,questionIndex=0,chart=null,table=null,lastServerMs=Date.now(),lastPerf=performance.now(),timerInterval,toastTimer,loadingRoute=0,submitting=false;
const api=async(path,body)=>{
 let response;try{response=await fetch(basePath+path,{method:body===undefined?'GET':'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':session.csrf},body:body===undefined?undefined:JSON.stringify(body)});}catch{throw Object.assign(new Error('Chưa kết nối được với Vizo. Kiểm tra kết nối mạng rồi thử lại.'),{code:'NETWORK'});}
 let json;try{json=await response.json();}catch{throw new Error('Máy chủ trả về dữ liệu chưa hợp lệ. Thử lại sau.');}
 if(json.server_now){lastServerMs=Date.parse(json.server_now);lastPerf=performance.now();}
 if(!response.ok){const e=Object.assign(new Error(json.error?.message||'Thao tác chưa thành công.'),json.error);if(response.status===401&&session.user){returnRoute=location.hash;session.user=null;toast('Phiên đăng nhập đã kết thúc. Đăng nhập lại để tiếp tục.');location.hash='#/login';}throw e;}
 return json.data;
};

const route=()=>location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);
function toast(text){$('#toast').textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',5500);}
function mount(html){if(chart){chart.destroy();chart=null;}if(table){table.destroy();table=null;}const hadPage=!$('#main')?.hasAttribute('data-boot');$('#app').innerHTML=renderHeader({user:session.user,page:route()[0]})+`<main class="shell page-main" id="main" tabindex="-1">${html}</main>`+renderFooter();if(hadPage){focusMain({preventScroll:true});window.scrollTo({top:0,behavior:'auto'});}const pageTitles={login:'Đăng nhập',register:'Đăng ký'};document.title=(pageTitles[route()[0]]||$('#main h1')?.textContent||'Không gian học tập')+' · Vizo';}
// Load before a new attempt is charged, and reuse the same renderer for review.
async function loadExamAssets(){
 if(examAssetsPromise)return examAssetsPromise;
 const revision=document.querySelector('meta[name=vizo-ui-revision]')?.content||'tsk05';
 const asset=path=>basePath+'/assets/'+path+'?v='+encodeURIComponent(revision);
 const style=path=>new Promise((resolve,reject)=>{const link=document.createElement('link');link.rel='stylesheet';link.href=asset(path);link.onload=resolve;link.onerror=()=>{link.remove();reject(new Error('Chưa tải được giao diện bài thi. Kiểm tra kết nối rồi thử lại.'));};document.head.append(link);});
 examAssetsPromise=Promise.all([import(asset('ui/exam.js')),import(asset('ui/rich-content.js')),import(asset('vendor/exam-content.mjs')),style('exam.css'),style('vendor/katex.min.css')]).then(([ui,tools,vendor])=>{examUI=ui;richTools=tools;richRenderer=tools.createRichRenderer({...vendor,basePath});}).catch(error=>{examAssetsPromise=null;throw error;});
 return examAssetsPromise;
}
const vendorPromises=new Map();
function loadVendorFile(file,kind='script'){
 if(vendorPromises.has(file))return vendorPromises.get(file);
 const promise=new Promise((resolve,reject)=>{const element=document.createElement(kind==='style'?'link':'script');const revision=document.querySelector('meta[name=vizo-ui-revision]').content;const url=basePath+'/assets/vendor/'+file+'?v='+encodeURIComponent(revision);
 if(kind==='style'){element.rel='stylesheet';element.href=url;}else{element.src=url;element.async=true;}
 element.onload=resolve;element.onerror=()=>{element.remove();vendorPromises.delete(file);reject(new Error('Chưa tải được công cụ hiển thị. Kiểm tra kết nối rồi thử lại.'));};if(kind==='style')document.head.insertBefore(element,document.querySelector('link[href*="fonts.css"]'));else document.head.append(element);
 });vendorPromises.set(file,promise);return promise;
}
async function loadReportingTools(kind){
 if(kind==='chart'){if(!window.Chart)await loadVendorFile('chart.min.js');return;}
 await loadVendorFile('datatables.min.css','style');
 if(!window.jQuery)await loadVendorFile('jquery.min.js');
 if(!window.DataTable)await loadVendorFile('datatables.min.js');
}
const deadlineWarnings={current:null};
function home(){mount(views.renderHome(session.user));}
function authPage(register=false){mount(renderAuth({register,role:route()[1],returning:Boolean(returnRoute)}));}

function dashboard(){if(dashboardAssignment&&!data.assignments.some(a=>a.id===dashboardAssignment))dashboardAssignment=null;mount(views.renderDashboard(data,session.user,dashboardAssignment,serverTime()));updateDashboardChart();}
function updateDashboardChart(){if(chart){chart.destroy();chart=null;}const stats=dashboardAssignment?assignmentStatistics(data.attempts,dashboardAssignment):data.statistics;$('#dashboard-chart-content').innerHTML=views.renderChartContent(stats,dashboardAssignment);histogram(stats.histogram);}
function histogram(bins){if(!$('#histogram'))return;const css=getComputedStyle(document.documentElement);chart=new Chart($('#histogram'),{type:'bar',data:{labels:scoreLabels,datasets:[{label:'Số lượt thi',data:bins,backgroundColor:css.getPropertyValue('--primary').trim(),borderRadius:4}]},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{display:false},tooltip:{callbacks:{title:items=>'Khoảng điểm '+items[0].label,label:item=>item.raw+' lượt thi'}}},scales:{y:{beginAtZero:true,ticks:{precision:0,color:css.getPropertyValue('--muted')},grid:{color:css.getPropertyValue('--border')}},x:{ticks:{color:css.getPropertyValue('--muted')},grid:{display:false}}}}});}
function student(){mount(views.renderStudent(data,session.user,serverTime()));}
function results(filter=null){mount(views.renderResults(data,session.user,filter));table=new DataTable('#results-table',{pageLength:10,order:[],language:{search:'Tìm kiếm:',lengthMenu:'Hiển thị _MENU_ lượt',info:'_START_–_END_ trong _TOTAL_ lượt',infoEmpty:'Chưa có lượt thi',zeroRecords:'Không có kết quả phù hợp.',emptyTable:'Chưa có lượt thi. Kết quả sẽ xuất hiện sau khi học sinh bắt đầu.',aria:{orderable:'Nhấn để sắp xếp',orderableReverse:'Nhấn để đảo thứ tự',orderableRemove:'Nhấn để bỏ sắp xếp'},paginate:{first:'Đầu',previous:'Trước',next:'Sau',last:'Cuối'}}});}
function exams(){mount(views.renderExamList(data));}
function classPage(){mount(views.renderClassPage(data,session.user));}
function serverTime(){return lastServerMs+(performance.now()-lastPerf);}
function wait(){waitingRenderedKind=roomState(room,serverTime()).kind;mount(renderWaiting({room,user:session.user,serverMs:serverTime(),format:fmt}));}
async function refreshRoom(){
 if(roomRefreshing||startingAttempt||route()[0]!=='wait')return;
 const roomId=room.id,ticket=loadingRoute,check=$('#ready-check')?.checked;roomRefreshing=true;
 const feedback=$('#room-refresh-status');if(feedback)feedback.textContent='Đang kiểm tra với máy chủ…';
 try{const updated=await api(`/api/assignments/${roomId}`);if(ticket!==loadingRoute)return;
  const previous=waitingRenderedKind;room=updated;const current=roomState(room,serverTime()).kind;
  if(current!==previous){wait();if($('#ready-check'))$('#ready-check').checked=Boolean(check);toast('Đã cập nhật trạng thái phòng.');}
  else if(feedback)feedback.textContent='Đã kiểm tra lại trạng thái phòng.';
 }catch(error){if(ticket===loadingRoute&&feedback)feedback.textContent=error.message;}
 finally{roomRefreshing=false;}
}
function watchRoom(){
 let lastCheck=performance.now();
 timerInterval=setInterval(()=>{if(route()[0]!=='wait'||document.hidden||startingAttempt)return;
  const hasBoundary=[room.opens_at,room.closes_at,...room.attempts.map(a=>a.deadline_at)].some(v=>v&&Date.parse(v)>lastServerMs&&Date.parse(v)<=serverTime());
  if(hasBoundary||performance.now()-lastCheck>=30000){lastCheck=performance.now();void refreshRoom();}
 },1000);
}
function examPage(){const a=attempt;if(a.status!=='in_progress'){resultPage();return;}
 if(!saver||saver.attempt.id!==a.id){submissionError=null;saver=new VizoAutosave({attempt:a,userId:Number(session.user.id),api,storage:(()=>{try{return localStorage;}catch{return null;}})(),onChange:(state,a)=>{if(saver?.attempt.id===a.id)saveChanged(state,a);}});}
 questionIndex=Math.max(0,Math.min(questionIndex,a.exam.questions.length-1));
 mount(examUI.renderExam({attempt:a,index:questionIndex,answers:saver.answers(),renderRich:richRenderer}));
 richTools.hydrateImages($('#main'));saveChanged(saver.state(),saver.attempt);tick();
}
function saveChanged(state,a){attempt=a;if(!$('#save-status'))return;const messages={saved:'Đã lưu trên máy chủ',saving:'Đang lưu đáp án…',pending:'Đang chờ đồng bộ',offline:state.cached?'Mất mạng · Đã lưu tạm':'Mất mạng · Chưa lưu được trên thiết bị',error:'Chưa lưu được lên máy chủ',closed:'Lượt thi đã kết thúc'};const el=$('#save-status');el.dataset.state=state.phase;const statusHtml=`<strong>${messages[state.phase]}</strong>${state.phase==='offline'?'<p>Bạn vẫn có thể làm bài. Vizo sẽ thử đồng bộ khi có mạng.</p>':''}${state.error?`<p>${esc(state.error)}</p>`:''}${!state.cached?'<p class="error">Không thể lưu tạm trên thiết bị này. Giữ trang mở và kết nối mạng để tránh mất đáp án.</p>':''}${state.submitRequested?`<p>${submitting?'Đang chờ máy chủ xác nhận nộp bài…':'Đã ghi nhớ yêu cầu nộp. Chưa có xác nhận nộp từ máy chủ.'}</p>`:''}${submissionError?`<p>${esc(submissionError.message)}</p>${btn('Thử nộp lại','retry-submit','','small-btn')}`:state.phase==='error'?btn('Thử lưu lại','retry-save','','small-btn'):''}`;if(el.innerHTML!==statusHtml)el.innerHTML=statusHtml;document.querySelectorAll('input[name=answer]').forEach(input=>input.disabled=state.submitRequested||Date.parse(a.deadline_at)<=lastServerMs+performance.now()-lastPerf);document.querySelectorAll('[data-action=submit]').forEach(button=>button.disabled=state.submitRequested||confirmingSubmit||Date.parse(a.deadline_at)<=lastServerMs+performance.now()-lastPerf);const answers=saver.answers();const count=Object.keys(answers).length;$('#answered-count').textContent=count+'/'+a.exam.questions.length;if($('#mobile-exam-progress'))$('#mobile-exam-progress').textContent=`Đã trả lời ${count}/${a.exam.questions.length} câu`;$('#answer-progress').value=count;if($('#unanswered-button'))$('#unanswered-button').textContent='Đến câu chưa trả lời ('+(a.exam.questions.length-count)+')';document.querySelectorAll('[data-qid]').forEach(b=>{const answered=!!answers[b.dataset.qid];b.classList.toggle('answered',answered);b.setAttribute('aria-label',`Câu ${Number(b.dataset.index)+1}, ${answered?'đã trả lời':'chưa trả lời'}`);});if(a.status!=='in_progress'){queueMicrotask(()=>{if(route()[0]==='attempt')resultPage();});}else if(state.submitRequested&&state.phase==='saved'&&!submissionError)void completeSubmit();}
function tick(){if(!attempt||attempt.status!=='in_progress'||!$('#timer'))return;
 const ms=Date.parse(attempt.deadline_at)-(lastServerMs+performance.now()-lastPerf),seconds=Math.max(0,Math.ceil(ms/1000));
 $('#timer').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');$('#timer').classList.toggle('warning',seconds<=60);
 deadlineWarnings.current??=new examUI.DeadlineWarnings();const warning=deadlineWarnings.current.next(attempt,seconds);if(warning)toast(warning);
 if(seconds===0){document.querySelectorAll('input[name=answer],[data-action=submit]').forEach(i=>i.disabled=true);const notice=$('#deadline-status');notice.hidden=false;notice.textContent='Đã hết thời gian. Đang chờ máy chủ xác nhận kết quả; chỉ đáp án đã nhận trước hạn được tính.';
 if(navigator.onLine&&!tick.checking&&(!tick.lastCheck||performance.now()-tick.lastCheck>5000)){tick.checking=true;tick.lastCheck=performance.now();const id=attempt.id;api(`/api/attempts/${id}`).then(a=>{if(attempt?.id!==id||route()[0]!=='attempt')return;attempt=a;if(a.status!=='in_progress'){saver.attempt=a;saver.clear();resultPage();}}).catch(()=>{}).finally(()=>tick.checking=false);}}
}
function resultPage(){if(attempt.status!=='in_progress')clearInterval(timerInterval);mount(views.renderAttemptResult(attempt,session.user,examUI.renderReview,richRenderer));richTools.hydrateImages($('#main'));}
function newClass(){mount(views.renderNewClass());}
function assignPage(){mount(views.renderAssignmentForm(data,route(),serverTime()));}


function newExam(){mount(views.renderNewExam());}
async function navigate(){const ticket=++loadingRoute;clearInterval(timerInterval);const [page,id]=route();if(!page){home();return;}if(['login','register'].includes(page)){authPage(page==='register');return;}if(!session.user){returnRoute=location.hash;authPage(false);return;}const teacher=session.user.role==='teacher';const teacherRoutes=['dashboard','classes','exams','results','new-class','new-exam','assign'];if(!teacher&&teacherRoutes.includes(page)&&page!=='classes'){location.hash='#/student';return;}mount('<div role="status" aria-live="polite" aria-busy="true"><h1>Đang mở trang…</h1><p>Vizo đang lấy thông tin mới nhất của bạn.</p><div class="skeleton" aria-hidden="true"></div><div class="skeleton short" aria-hidden="true"></div></div>');
 try{
  if(page==='attempt'){const loadedAttempt=await api(`/api/attempts/${Number(id)}`);if(ticket!==loadingRoute)return;await loadExamAssets();if(ticket!==loadingRoute)return;attempt=loadedAttempt;questionIndex=0;if(teacher){resultPage();return;}if(saver?.attempt.id!==attempt.id)saver=null;examPage();timerInterval=setInterval(tick,1000);if(saver&&attempt.status==='in_progress')void saver.flush();return;}
  if(page==='wait'){if(teacher){location.hash='#/dashboard';return;}const loadedRoom=await api(`/api/assignments/${Number(id)}`);if(ticket!==loadingRoute)return;room=loadedRoom;wait();watchRoom();return;}
  const tools=(teacher&&['dashboard','student'].includes(page))?loadReportingTools('chart'):['results','history'].includes(page)?loadReportingTools('table'):Promise.resolve();
  const [overview]=await Promise.all([api('/api/overview'),tools]);if(ticket!==loadingRoute)return;data=overview;
  switch(page){case'dashboard':if(teacher)dashboard();else student();break;case'student':if(teacher)dashboard();else student();break;case'classes':classPage();break;case'exams':exams();break;case'new-class':newClass();break;case'new-exam':newExam();break;case'assign':assignPage();break;case'results':case'history':results(id);break;default:mount(title('Trang chưa tồn tại','Chọn sảnh để tiếp tục.',href('Về sảnh',teacher?'dashboard':'student','primary')));}
 }catch(e){if(ticket!==loadingRoute)return;mount(title('Chưa tải được dữ liệu',esc(e.message),btn('Thử lại','reload','','primary')+href('Về sảnh',teacher?'dashboard':'student')));}
}
async function confirm(title,text,confirmText='Xác nhận'){return (await Swal.fire({title,text,showCancelButton:true,confirmButtonText:confirmText,cancelButtonText:'Quay lại',reverseButtons:true,focusCancel:true})).isConfirmed;}
async function completeSubmit(){if(submitting||submissionError||!saver||saver.attempt.status!=='in_progress'||saver.busy||Object.keys(saver.pending).length)return;
 const activeSaver=saver,id=activeSaver.attempt.id;submitting=true;activeSaver.notify();
 try{const submitted=await api(`/api/attempts/${id}/submit`,{});activeSaver.attempt=submitted;activeSaver.clear();if(attempt?.id===id){attempt=submitted;if(route()[0]==='attempt')resultPage();}}
 catch(e){if(e.attempt){activeSaver.attempt=e.attempt;activeSaver.notify();}else if(saver===activeSaver){submissionError={code:e.code,message:e.message};toast(e.message);}}
 finally{submitting=false;if(saver===activeSaver&&route()[0]==='attempt'&&attempt?.status==='in_progress')activeSaver.notify();}
}
async function submit(){if(!saver||confirmingSubmit||submitting||saver.submitRequested||attempt.status!=='in_progress')return;
 confirmingSubmit=true;const activeSaver=saver,id=attempt.id,answered=Object.keys(saver.answers()).length,total=attempt.exam.questions.length;
 try{if(!await confirm('Kiểm tra trước khi nộp',`Đã trả lời: ${answered}/${total}. Chưa trả lời: ${total-answered}. Câu chưa trả lời được tính 0 điểm. Sau khi xác nhận, bạn không thể sửa đáp án; Vizo sẽ chờ máy chủ xác nhận nộp bài.`,'Xác nhận nộp bài'))return;
 if(saver!==activeSaver||attempt?.id!==id||attempt.status!=='in_progress')return;submissionError=null;activeSaver.requestSubmit();await activeSaver.flush();if(activeSaver.state().phase==='saved')await completeSubmit();
 }finally{confirmingSubmit=false;if(saver===activeSaver&&route()[0]==='attempt'&&attempt?.status==='in_progress'){activeSaver.notify();tick();}}
}
async function zoomImage(button){
 const src=richTools?.internalImagePath(button.dataset.imageSrc,basePath);if(!src)return;
 const figure=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption');img.src=src;img.alt=button.dataset.imageAlt;caption.textContent=button.dataset.imageAlt;figure.append(img,caption);
 await Swal.fire({title:'Xem ảnh trong đề',html:figure,showCloseButton:true,confirmButtonText:'Đóng ảnh',customClass:{popup:'exam-image-modal'},returnFocus:true});
}
document.addEventListener('click',async e=>{if(e.target.closest('[data-skip-main]')){e.preventDefault();focusMain();return;}const b=e.target.closest('[data-action]');if(!b){const option=e.target.closest('.answer-option');if(option&&!e.target.closest('button,input,label,a,code,.math-content')){const input=option.querySelector('input');if(!input.disabled)input.click();}return;}if(b.disabled)return;const action=b.dataset.action;try{switch(action){
 case'settings':{const p=VizoPreferences.get();$('#theme-choice').value=p.theme;$('#large-choice').checked=p.large;$('#motion-choice').checked=p.reduced;$('#settings').showModal();break;}
 case'close-settings':$('#settings').close();break;
 case'logout':if(saver&&Object.keys(saver.pending).length&&!await confirm('Đáp án chưa đồng bộ',saver.cached?'Bản lưu tạm vẫn giữ trên thiết bị này. Bạn cần đăng nhập lại để đồng bộ trước hạn thi.':'Thiết bị chưa lưu tạm được. Đăng xuất sẽ làm mất đáp án chưa đồng bộ. Giữ trang mở và kết nối mạng để lưu bài.','Đăng xuất'))return;await api('/api/logout',{});session={user:null,csrf:''};saver=null;returnRoute='';session=await api('/api/session');location.hash='#/';home();break;
 case'new-class':location.hash='#/new-class';break;
 case'assign':location.hash=`#/assign/${b.dataset.class||''}/${b.dataset.exam||''}`;break;
 case'join-class':{const r=await Swal.fire({title:'Tham gia lớp học',input:'text',inputLabel:'Mã lớp do giáo viên cung cấp',showCancelButton:true,confirmButtonText:'Tham gia',cancelButtonText:'Hủy',inputValidator:v=>v.trim()?undefined:'Nhập mã lớp.'});if(r.isConfirmed){await api('/api/classes/join',{code:r.value});toast('Đã tham gia lớp.');await navigate();}break;}
 case'zoom-image':e.preventDefault();e.stopPropagation();await zoomImage(b);break;
 case'toggle-password':{const input=document.getElementById(b.dataset.target);const visible=input.type==='password';input.type=visible?'text':'password';b.setAttribute('aria-pressed',String(visible));b.setAttribute('aria-label',visible?'Ẩn '+(input.name==='password_confirmation'?'mật khẩu nhập lại':'mật khẩu'):'Hiện '+(input.name==='password_confirmation'?'mật khẩu nhập lại':'mật khẩu'));break;}
 case'refresh-room':await refreshRoom();break;
 case'copy-room':{try{await navigator.clipboard.writeText(b.dataset.code);toast('Đã sao chép mã phòng: '+b.dataset.code);}catch{await Swal.fire({title:'Mã phòng thi',text:b.dataset.code,confirmButtonText:'Đóng'});}break;}
 case'start':{
  if(startingAttempt)return;
  if(!$('#ready-check')?.checked){$('#wait-error').textContent='Xác nhận đã đọc thời gian và cách lưu bài trước khi bắt đầu.';$('#ready-check')?.focus();return;}
  startingAttempt=true;b.disabled=true;const label=b.innerHTML;b.textContent='Đang mở bài thi…';$('#wait-error').textContent='';
  const ticket=loadingRoute;
  try{await loadExamAssets();if(ticket!==loadingRoute)return;attempt=await api('/api/attempts',{class_exam_id:Number(b.dataset.id)});if(ticket===loadingRoute)location.hash=`#/attempt/${attempt.id}`;}
  catch(error){if(ticket===loadingRoute){$('#wait-error').textContent=error.message;$('#wait-error').focus();}}
  finally{startingAttempt=false;if(b.isConnected){b.disabled=false;b.innerHTML=label;}}break;
 }
 case'next-unanswered':{const questions=attempt.exam.questions,answers=saver.answers();const next=Array.from({length:questions.length},(_,i)=>(questionIndex+i+1)%questions.length).find(i=>!answers[questions[i].id]);if(next===undefined){toast('Bạn đã trả lời tất cả câu hỏi. Kiểm tra trạng thái lưu trước khi nộp.');return;}questionIndex=next;examPage();$('#question-title').focus({preventScroll:true});window.scrollTo({top:0});break;}
 case'question':questionIndex=Number(b.dataset.index);examPage();$('#question-title').focus({preventScroll:true});window.scrollTo({top:0});break;
 case'submit':await submit();break;
 case'retry-submit':submissionError=null;await saver.flush();if(saver.state().phase==='saved')await completeSubmit();break;
 case'retry-save':await saver.flush();break;
 case'add-question':$('#questions-editor').insertAdjacentHTML('beforeend',views.questionEditor(document.querySelectorAll('[data-question-editor]').length));break;
 case'remove-question':b.closest('[data-question-editor]').remove();document.querySelectorAll('[data-question-editor] h2').forEach((h,i)=>h.textContent='Câu '+(i+1));break;
 case'reload':if(sessionReady)await navigate();else await bootstrap();break;
 case'help':await Swal.fire({title:'Hướng dẫn & dữ liệu',html:'<p>Mã lớp dùng để tham gia một lớp. Mã phòng dùng để mở bài đã giao trong lớp đó.</p><p>Thông tin tài khoản, lớp và bài làm được lưu trong cơ sở dữ liệu của máy chủ. Đáp án chưa đồng bộ được lưu tạm tại trình duyệt theo tài khoản và lượt thi.</p><p>Đóng hoặc xóa dữ liệu trình duyệt có thể làm mất phần chưa đồng bộ. Đồng hồ vẫn chạy khi mất mạng; máy chủ chỉ nhận đáp án trước hạn.</p><p>Các tài khoản và câu hỏi cài sẵn là dữ liệu minh họa. Chưa triển khai hệ thống gửi email hoặc khôi phục mật khẩu.</p>',confirmButtonText:'Đã hiểu'});break;
 }}catch(error){toast(error.message);}});
document.addEventListener('change',e=>{if(e.target.matches('input[name=role]')){$('#role-hint').textContent=e.target.value==='teacher'?'Gói Free dành cho giáo viên bắt đầu với 20 credit.':'Tham gia lớp bằng mã giáo viên chia sẻ sau khi đăng ký.';const alternate=$('.auth-bottom a');if(alternate)alternate.href='#/login/'+e.target.value;}if(e.target.id==='histogram-assignment'){dashboardAssignment=e.target.value?Number(e.target.value):null;updateDashboardChart();}if(e.target.id==='theme-choice')VizoPreferences.update({theme:e.target.value});if(e.target.id==='large-choice')VizoPreferences.update({large:e.target.checked});if(e.target.id==='motion-choice')VizoPreferences.update({reduced:e.target.checked});if(e.target.matches('input[name=answer]'))saver.select(Number(e.target.dataset.question),Number(e.target.value));});
function clearFieldError(input){
 input.removeAttribute('aria-invalid');input.setCustomValidity('');
 const error=document.getElementById(input.id+'-error');if(error)error.textContent='';
}
function validateWorkspaceForm(form){
 let first=null;
 for(const input of form.querySelectorAll('input,select,textarea')){
  clearFieldError(input);let message='';
  const label=Array.from(input.labels?.[0]?.childNodes||[]).filter(node=>node.nodeType===Node.TEXT_NODE).map(node=>node.textContent.trim()).join(' ').trim()||'Thông tin này';
  if(input.required&&!input.value.trim())message='Bạn chưa nhập '+label.toLocaleLowerCase('vi-VN')+'.';
  else if(input.validity.rangeUnderflow||input.validity.rangeOverflow)message=label+' cần nằm trong khoảng '+input.min+'–'+input.max+'.';
  else if(!input.validity.valid)message='Kiểm tra lại '+label.toLocaleLowerCase('vi-VN')+'.';
  if(message){if(!input.id){const number=Number(form.dataset.fieldCounter||0)+1;form.dataset.fieldCounter=number;input.id=form.id+'-field-'+number;}
   let error=document.getElementById(input.id+'-error');if(!error){error=document.createElement('small');error.id=input.id+'-error';error.className='field-error';input.closest('.field')?.append(error);const description=input.getAttribute('aria-describedby');input.setAttribute('aria-describedby',[description,error.id].filter(Boolean).join(' '));}
   error.textContent=message;input.setAttribute('aria-invalid','true');first??=input;
  }
 }
 if(first){first.focus();return false;}return true;
}
function validateAuth(form){
 let first=null;form.querySelectorAll('input[aria-invalid]').forEach(input=>input.removeAttribute('aria-invalid'));form.querySelectorAll('.field-error').forEach(error=>error.textContent='');
 for(const input of form.querySelectorAll('input:not([type=radio])')){
  if(['email','full_name'].includes(input.name))input.value=input.value.trim();let message='';
  if(!input.value)message=input.name==='email'?'Nhập email của bạn.':input.name==='full_name'?'Nhập họ và tên của bạn.':'Nhập mật khẩu.';
  else if(input.type==='email'&&input.validity.typeMismatch)message='Nhập email hợp lệ, ví dụ ban@example.com.';
  else if(form.dataset.mode==='register'&&input.name==='password'&&Array.from(input.value).length<12)message='Mật khẩu cần ít nhất 12 ký tự.';
  else if(form.dataset.mode==='register'&&input.name==='password'&&new TextEncoder().encode(input.value).length>72)message='Mật khẩu quá dài. Rút ngắn cụm mật khẩu, nhất là khi dùng ký tự có dấu.';
  else if(input.name==='password_confirmation'&&input.value!==form.elements.password.value)message='Hai mật khẩu chưa khớp. Nhập lại mật khẩu giống bên trên.';
  if(message){input.setAttribute('aria-invalid','true');document.getElementById(input.id+'-error').textContent=message;first??=input;}
 }
 if(first){first.focus();return false;}return true;
}
document.addEventListener('input',e=>{if(e.target.matches('#class-form input,#class-form textarea,#assign-form input,#assign-form select,#exam-form input,#exam-form textarea,#exam-form select'))clearFieldError(e.target);if(e.target.closest('#auth-form')&&e.target.matches('input')){e.target.removeAttribute('aria-invalid');const error=document.getElementById(e.target.id+'-error');if(error)error.textContent='';$('#auth-error').textContent='';}});
for(const type of ['keydown','keyup'])document.addEventListener(type,e=>{if(e.target.matches('#auth-password,#auth-confirm'))$('#caps-warning').hidden=!e.getModifierState('CapsLock');});
document.addEventListener('focusout',e=>{if(e.target.matches('#auth-password,#auth-confirm')&&$('#caps-warning'))$('#caps-warning').hidden=true;});
document.addEventListener('submit',async e=>{const form=e.target;if(!['auth-form','room-form','class-form','assign-form','exam-form'].includes(form.id))return;e.preventDefault();if(form.dataset.pending==='true')return;if(form.id==='auth-form'?!validateAuth(form):!validateWorkspaceForm(form))return;form.dataset.pending='true';const values=Object.fromEntries(new FormData(form)),submitButton=form.querySelector('[type=submit]'),error=form.querySelector('.form-error');if(error)error.textContent='';submitButton.disabled=true;form.setAttribute('aria-busy','true');const oldText=submitButton.textContent;submitButton.textContent='Đang xử lý…';try{switch(form.id){
 case'auth-form':{const body={email:values.email.trim(),password:values.password};if(form.dataset.mode==='register'){body.full_name=values.full_name.trim();body.role=values.role;}
 session=await api(form.dataset.mode==='register'?'/api/register':'/api/login',body);
 const destination=session.user.role==='student'&&/^#\/(wait|attempt)\/\d+$/.test(returnRoute)?returnRoute:session.user.role==='teacher'?'#/dashboard':'#/student';returnRoute='';if(form.isConnected){const unchanged=location.hash===destination;location.hash=destination;if(unchanged)await navigate();}break;}
 case'room-form':room=await api('/api/room?code='+encodeURIComponent(values.code.trim().toUpperCase()));location.hash=`#/wait/${room.id}`;break;
 case'class-form':await api('/api/classes',values);toast('Đã tạo lớp. Chia sẻ mã lớp để mời học sinh.');location.hash='#/classes';break;
 case'assign-form':{const body={class_id:Number(values.class_id),exam_id:Number(values.exam_id),opens_at:new Date(values.opens_at+':00+07:00').toISOString(),closes_at:new Date(values.closes_at+':00+07:00').toISOString()};const c=data.classes.find(c=>c.id===body.class_id),ex=data.exams.find(x=>x.id===body.exam_id);if(!await confirm('Xác nhận giao bài',`${ex.title} → ${c.name}. Mở ${fmt(body.opens_at)}, đóng ${fmt(body.closes_at)}.`,'Giao bài'))return;const assigned=await api('/api/assignments',body);toast('Đã giao bài. Mã phòng: '+assigned.room_code);location.hash='#/dashboard';break;}
 case'exam-form':{const questions=Array.from(form.querySelectorAll('[data-question-editor]')).map(q=>({content:q.querySelector('[name=content]').value,options:[0,1,2,3].map(i=>q.querySelector(`[name=option${i}]`).value),correct:Number(q.querySelector('[name=correct]').value)}));if(!await confirm('Xuất bản đề thi?',`${values.title} · ${questions.length} câu · ${values.duration_minutes} phút. Đề sẽ được giao cho học sinh ở bước tiếp theo.`,'Lưu và xuất bản'))return;await api('/api/exams',{title:values.title,duration_minutes:Number(values.duration_minutes),questions});toast('Đã lưu và xuất bản đề thi.');location.hash='#/exams';break;}

 }}catch(err){if(error){error.textContent=err.message;if(form.isConnected){error.tabIndex=-1;error.focus();}if(form.id==='auth-form'&&err.code==='INVALID_CREDENTIALS'){form.elements.email.setAttribute('aria-invalid','true');form.elements.password.setAttribute('aria-invalid','true');}}else toast(err.message);}finally{form.dataset.pending='false';form.removeAttribute('aria-busy');if(submitButton.isConnected){submitButton.disabled=false;submitButton.textContent=oldText;}}});
window.addEventListener('hashchange',()=>void navigate());window.addEventListener('online',()=>{if(submissionError?.code==='NETWORK')submissionError=null;if(saver)void saver.flush();});window.addEventListener('offline',()=>saver?.notify());window.addEventListener('beforeunload',e=>{if(saver&&Object.keys(saver.pending).length){e.preventDefault();e.returnValue='';}});window.addEventListener('vizo-theme',()=>{if(chart){const p=getComputedStyle(document.documentElement);chart.data.datasets[0].backgroundColor=p.getPropertyValue('--primary').trim();chart.options.scales.x.ticks.color=p.getPropertyValue('--muted');chart.options.scales.y.ticks.color=p.getPropertyValue('--muted');chart.update();}});
setInterval(()=>{if(saver&&session.user&&attempt?.status==='in_progress')void saver.flush();},8000);
async function bootstrap(){try{session=await api('/api/session');sessionReady=true;await navigate();}catch(e){mount(title('Vizo chưa kết nối được máy chủ',esc(e.message),btn('Thử lại','reload','','primary')+href('Trang chủ','')));}}
// This parser-inserted module registers before DOMContentLoaded; vendor defer scripts finish first.
if(document.readyState==='complete')void bootstrap();
else document.addEventListener('DOMContentLoaded',()=>void bootstrap(),{once:true});
})();
