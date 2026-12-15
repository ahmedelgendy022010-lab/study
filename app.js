import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Capacitor } from 'https://esm.sh/@capacitor/core';
const SUPABASE_URL='https://nhyvlirknltrieuvaobb.supabase.co';
const SUPABASE_KEY='sb_publishable_W_uuAHSZuHlkiQnjRTDpfQ_f32IGWT-';
const supabase=createClient(SUPABASE_URL,SUPABASE_KEY);
const $=id=>document.getElementById(id);
const subjects=[
{id:'graphic',name:'جرافيك',total:7,duration:120,target:'2026-12-28',priority:'عالية'},
{id:'arabic',name:'عربي',total:12,duration:120,target:'2027-01-11',priority:'عالية'},
{id:'programming',name:'برمجة',total:14,duration:90,target:'2027-01-15',priority:'عالية'},
{id:'english',name:'إنجليزي',total:34,duration:120,target:null,priority:'عادية'},
{id:'history',name:'تاريخ',total:12,duration:90,target:null,priority:'عادية'}
];
const defaultTasks=[];
for(const s of subjects){for(let i=1;i<=s.total;i++){let date=s.id==='graphic'?new Date(2026,11,19+Math.floor((i-1)*9/6)):s.id==='arabic'?new Date(2026,11,19+Math.floor((i-1)*23/11)):s.id==='programming'?new Date(2026,11,20+Math.floor((i-1)*26/13)):null;defaultTasks.push({id:s.id+'-'+i,title:s.name+' - '+(s.id==='programming'?'الدرس ':'المحاضرة ')+i,subject:s.id,date:date?date.toISOString().slice(0,10):'',duration:s.duration,priority:s.priority==='عالية'?'high':'medium',done:false});}}
const recurring=[
{day:'السبت',time:'10:00–13:00',title:'إنجليزي',note:'مسودة للتأكيد'},
{day:'السبت',time:'16:00–18:00',title:'برمجة',note:'مسودة للتأكيد'},
{day:'السبت',time:'20:00–22:00',title:'جرافيك',note:'مسودة للتأكيد'},
{day:'الأحد',time:'يُحدد لاحقًا',title:'عربي',note:'أدخل الوقت'},
{day:'الاثنين',time:'10:00–13:30',title:'تاريخ',note:'مسودة للتأكيد'},
{day:'الاثنين',time:'16:00–18:30',title:'عربي',note:'مسودة للتأكيد'},
{day:'الاثنين',time:'20:00–22:00',title:'جرافيك',note:'مسودة للتأكيد'},
{day:'الثلاثاء',time:'10:00–13:00',title:'إنجليزي',note:'مسودة للتأكيد'},
{day:'الثلاثاء',time:'16:00–18:00',title:'برمجة',note:'مسودة للتأكيد'},
{day:'الأربعاء',time:'يُحدد لاحقًا',title:'عربي',note:'أدخل الوقت'},
{day:'الخميس',time:'10:00–13:30',title:'تاريخ',note:'مسودة للتأكيد'},
{day:'الجمعة',time:'16:00–18:30',title:'عربي',note:'مسودة للتأكيد'}
];
const stored=localStorage.getItem('study-planner-v1');
let state=stored?JSON.parse(stored):{tasks:defaultTasks,schedules:[],sleep:'23:00',wake:'08:00'};
let currentUser=null;
const subjectName=id=>subjects.find(s=>s.id===id)?.name||'أخرى';
function persist(){localStorage.setItem('study-planner-v1',JSON.stringify(state));render();if(currentUser)syncCloud();}
function completed(id){return state.tasks.filter(t=>t.subject===id&&t.done).length;}
function render(){
const total=state.tasks.length,done=state.tasks.filter(t=>t.done).length,pct=total?Math.round(done/total*100):0;
$('overallPct').textContent=pct+'%';$('overallRing').style.setProperty('--progress',pct+'%');
$('todayLine').textContent=new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
$('todayDate').textContent=new Date().toLocaleDateString('ar-EG');
$('stats').innerHTML=subjects.map(s=>'<div class="stat"><strong>'+completed(s.id)+'/'+s.total+'</strong><span>'+s.name+'</span></div>').join('');
$('goals').innerHTML=subjects.slice(0,3).map(s=>'<div class="goal"><div class="rowline"><b>'+s.name+'</b><span class="muted">'+completed(s.id)+' من '+s.total+' · '+(s.target?new Date(s.target+'T12:00:00').toLocaleDateString('ar-EG'):'مرن')+'</span></div><div class="bar"><i style="width:'+Math.round(completed(s.id)/s.total*100)+'%"></i></div></div>').join('');
const today=new Date().toISOString().slice(0,10);$('todayTasks').innerHTML=taskMarkup(state.tasks.filter(t=>t.date===today));
$('subjectList').innerHTML=subjects.map(s=>'<div class="panel subject"><div class="rowline"><div><b>'+s.name+'</b><div class="muted">'+s.total+' '+(s.id==='programming'?'درس':'محاضرة')+' · '+s.duration+' دقيقة لكل واحدة</div></div><span class="pill">'+completed(s.id)+' / '+s.total+'</span></div><div class="bar"><i style="width:'+Math.round(completed(s.id)/s.total*100)+'%"></i></div><div class="muted">الهدف: '+(s.target?new Date(s.target+'T12:00:00').toLocaleDateString('ar-EG'):'على مهلك')+'</div></div>').join('');
const date=$('dayPicker').value||today;$('dayPicker').value=date;
const list=[...state.tasks.filter(t=>t.date===date),...state.schedules.filter(t=>t.date===date)];
$('dayList').innerHTML=list.length?list.map(t=>'<div class="task"><div class="task-main"><b>'+t.title+'</b><div class="muted">'+(t.time||'')+' · '+t.duration+' دقيقة</div></div>'+(t.subject?'<span class="pill">'+subjectName(t.subject)+'</span>':'')+'</div>').join(''):'<div class="empty">مفيش مهام مسجلة لليوم ده.</div>';
$('recurring').innerHTML=recurring.map((r,i)=>'<div class="rowline task"><div class="task-main"><b>'+r.day+' · '+r.title+'</b><div class="muted">'+r.time+' — '+r.note+'</div></div><button data-edit-rec="'+i+'" aria-label="تعديل">✎</button></div>').join('');
$('sleepTime').value=state.sleep;$('wakeTime').value=state.wake;
}
function taskMarkup(tasks){return tasks.length?tasks.map(t=>'<div class="task '+(t.done?'done':'')+'"><input type="checkbox" data-done="'+t.id+'" '+(t.done?'checked':'')+'><div class="task-main"><b>'+t.title+'</b><div class="muted">'+subjectName(t.subject)+' · '+t.duration+' دقيقة</div></div><button data-edit="'+t.id+'">✎</button></div>').join(''):'<div class="empty">مفيش مهام لليوم. خُد وقتك أو أضف مهمة جديدة.</div>'}
function showView(id){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('hidden',v.id!==id));document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===id));}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
function openTask(t){$('taskId').value=t?.id||'';$('taskTitle').value=t?.title||'';$('taskSubject').value=t?.subject||'arabic';$('taskDate').value=t?.date||new Date().toISOString().slice(0,10);$('taskDuration').value=t?.duration||120;$('taskPriority').value=t?.priority||'medium';$('taskDialog').showModal();}
$('taskSubject').innerHTML=subjects.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('');
$('addTask').onclick=()=>openTask();$('taskForm').addEventListener('submit',e=>{if(e.submitter?.value==='cancel')return;e.preventDefault();const id=$('taskId').value||crypto.randomUUID();const t={id,title:$('taskTitle').value,subject:$('taskSubject').value,date:$('taskDate').value,duration:+$('taskDuration').value,priority:$('taskPriority').value,done:state.tasks.find(x=>x.id===id)?.done||false};const i=state.tasks.findIndex(x=>x.id===id);if(i>=0)state.tasks[i]=t;else state.tasks.push(t);$('taskDialog').close();persist();});
document.addEventListener('change',e=>{if(e.target.dataset.done){const t=state.tasks.find(x=>x.id===e.target.dataset.done);if(t){t.done=e.target.checked;persist();}}});
document.addEventListener('click',e=>{const edit=e.target.closest('[data-edit]');if(edit)openTask(state.tasks.find(t=>t.id===edit.dataset.edit));const rec=e.target.closest('[data-edit-rec]');if(rec){const r=recurring[+rec.dataset.editRec];const value=prompt('عدّل موعد '+r.day+' - '+r.title,r.time);if(value!==null){r.time=value;r.note='تم التعديل محليًا';render();}}});
$('dayPicker').addEventListener('change',render);
$('addSchedule').onclick=()=>{$('scheduleDate').value=$('dayPicker').value||new Date().toISOString().slice(0,10);$('scheduleDialog').showModal();};
$('scheduleForm').addEventListener('submit',e=>{if(e.submitter?.value==='cancel')return;e.preventDefault();state.schedules.push({title:$('scheduleTitle').value,date:$('scheduleDate').value,time:$('scheduleTime').value,duration:+$('scheduleDuration').value});$('scheduleDialog').close();persist();});
$('savePrefs').onclick=()=>{state.sleep=$('sleepTime').value;state.wake=$('wakeTime').value;persist();alert('تم حفظ إعدادات النوم.');};
$('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='study-planner-backup.json';a.click();URL.revokeObjectURL(a.href);};
$('importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.tasks))throw Error();state={...state,...data};persist();alert('تم استيراد النسخة.');}catch{alert('ملف النسخة غير صالح.');}};
$('resetBtn').onclick=()=>{if(confirm('متأكد إنك عايز ترجع الخطة من البداية؟')){state={tasks:defaultTasks,schedules:[],sleep:'23:00',wake:'08:00'};persist();}};
async function syncCloud(){if(!currentUser)return;const {error}=await supabase.from('study_plans').upsert({user_id:currentUser.id,plan:state},{onConflict:'user_id'});$('syncStatus').textContent=error?'تعذر الحفظ السحابي: '+error.message:'متصل — آخر حفظ سحابي الآن.';}
$('signIn').onclick=async()=>{const email=$('email').value,password=$('password').value;if(!email||password.length<6){alert('اكتب بريدًا صحيحًا وكلمة مرور 6 أحرف على الأقل.');return;}let res=await supabase.auth.signInWithPassword({email,password});if(res.error?.message?.includes('Invalid login'))res=await supabase.auth.signUp({email,password});if(res.error){$('syncStatus').textContent=res.error.message;return;}currentUser=res.data.user;if(currentUser){const {data}=await supabase.from('study_plans').select('plan').eq('user_id',currentUser.id).maybeSingle();if(data?.plan)state=data.plan;else await syncCloud();persist();$('syncStatus').textContent='تم تسجيل الدخول والمزامنة.';}};
$('signOut').onclick=async()=>{await supabase.auth.signOut();currentUser=null;$('syncStatus').textContent='تم تسجيل الخروج. بيانات هذا الجهاز محفوظة.';};
supabase.auth.getSession().then(async({data})=>{currentUser=data.session?.user||null;if(currentUser){const {data:row}=await supabase.from('study_plans').select('plan').eq('user_id',currentUser.id).maybeSingle();if(row?.plan)state=row.plan;persist();$('syncStatus').textContent='المزامنة مفعّلة.';}});
window.addEventListener('beforeunload',()=>{if(currentUser)syncCloud();});
render();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/sw.js').catch(()=>{});
