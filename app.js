import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const SUPABASE_URL='https://nhyvlirknltrieuvaobb.supabase.co';
const SUPABASE_KEY='sb_publishable_W_uuAHSZuHlkiQnjRTDpfQ_f32IGWT-';
const supabase=createClient(SUPABASE_URL,SUPABASE_KEY);
const $=id=>document.getElementById(id);
const subjects=[
{id:'graphic',name:'Graphic Design',total:7,duration:120,target:'Dec 28, 2026',kind:'lectures'},
{id:'arabic',name:'Arabic',total:12,duration:120,target:'Jan 11, 2027',kind:'lectures'},
{id:'programming',name:'Programming',total:14,duration:90,target:'Jan 15, 2027',kind:'lessons'},
{id:'english',name:'English',total:34,duration:120,target:'Flexible',kind:'lectures'},
{id:'history',name:'History',total:12,duration:90,target:'Flexible',kind:'lessons'}
];
const dateAt=(start,span,index,total)=>new Date(Date.UTC(2026,11,start+Math.round(index*span/Math.max(1,total-1)))).toISOString().slice(0,10);
function makeDefaults(){const tasks=[];for(const s of subjects){for(let i=1;i<=s.total;i++){let date='';if(s.id==='graphic')date=dateAt(19,9,i-1,s.total);if(s.id==='arabic')date=dateAt(19,23,i-1,s.total);if(s.id==='programming')date=dateAt(20,26,i-1,s.total);if(s.id==='english')date=dateAt(19,27,i-1,s.total);if(s.id==='history')date=dateAt(19,27,i-1,s.total);tasks.push({id:s.id+'-'+i,title:s.name+' — '+(s.kind==='lessons'?'Lesson ':'Lecture ')+i,subject:s.id,date,duration:s.duration,done:false});}}return tasks;}
const defaultTasks=makeDefaults();
let state;try{state=JSON.parse(localStorage.getItem('study-planner-v1')||'null')}catch{}
if(!state||!Array.isArray(state.tasks)||!state.tasks.length)state={tasks:defaultTasks};
state.tasks=state.tasks.map(t=>{const s=subjects.find(x=>x.id===t.subject);if(!s)return t;const n=String(t.title||'').match(/(\d+)\s*$/)?.[1]||String(t.id||'').match(/(\d+)$/)?.[1]||'';const oldDone=!!t.done;return {...t,title:s.name+' — '+(s.kind==='lessons'?'Lesson ':'Lecture ')+n,done:oldDone,duration:t.duration||s.duration};});
for(const s of subjects){const present=state.tasks.filter(t=>t.subject===s.id);for(let i=present.length+1;i<=s.total;i++){const d=defaultTasks.find(t=>t.id===s.id+'-'+i);if(d)state.tasks.push(d);}}
let currentUser=null,activeFilter='all',searchTerm='',currentSubject=null,viewMode='subjects';
const completed=id=>state.tasks.filter(t=>t.subject===id&&t.done).length;
function persist(){localStorage.setItem('study-planner-v1',JSON.stringify(state));render();if(currentUser)syncCloud();}
function taskMarkup(t){return '<div class="task '+(t.done?'done':'')+'"><input type="checkbox" data-done="'+t.id+'" '+(t.done?'checked':'')+' aria-label="Mark '+escapeHtml(t.title)+' complete"><div class="task-main"><div class="task-title">'+escapeHtml(t.title)+'</div><div class="task-meta">'+(t.date?formatDate(t.date):'No date set')+' · '+t.duration+' min</div></div><div class="task-actions"><button data-edit="'+t.id+'" aria-label="Edit task">✎</button></div></div>';}
function render(){
const total=state.tasks.length,done=state.tasks.filter(t=>t.done).length,pct=total?Math.round(done/total*100):0;
$('overallPct').textContent=pct+'%';$('overallRing').style.setProperty('--progress',pct+'%');
$('todayLine').textContent='Plan period: December 19, 2026 — January 15, 2027';
$('summary').innerHTML=subjects.map(s=>'<div class="stat"><strong>'+completed(s.id)+'/'+state.tasks.filter(t=>t.subject===s.id).length+'</strong><span>'+s.name+'</span></div>').join('');
$('filters').style.display=viewMode==='subjects'&&!currentSubject?'flex':'none';document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===viewMode));
$('filters').innerHTML=[['all','All subjects'],...subjects.map(s=>[s.id,s.name])].map(([id,name])=>'<button class="filter '+(activeFilter===id?'active':'')+'" data-filter="'+id+'">'+name+'</button>').join('');
if(currentSubject){
const s=subjects.find(x=>x.id===currentSubject),tasks=state.tasks.filter(t=>t.subject===currentSubject).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||Number(String(a.id).match(/(\\d+)$/)?.[1]||0)-Number(String(b.id).match(/(\\d+)$/)?.[1]||0)),count=tasks.length,doneCount=completed(s.id);
$('subjectList').innerHTML='<div class="detail-top"><button class="ghost" data-back>← All subjects</button><div class="detail-title"><span class="eyebrow">SUBJECT DETAILS</span><h2>'+s.name+'</h2><p>'+count+' '+s.kind+' · '+s.duration+' minutes each · Target: '+s.target+'</p></div><div class="detail-count"><strong>'+doneCount+'/'+count+'</strong><span>completed</span></div></div><div class="bar detail-bar"><i style="width:'+(count?doneCount/count*100:0)+'%"></i></div><div class="subject-card detail-card"><div class="task-list">'+tasks.map(taskMarkup).join('')+'</div></div>';
return;
}
if(viewMode==='timeline'){
const dated=state.tasks.filter(t=>t.date).sort((a,b)=>a.date.localeCompare(b.date)||a.subject.localeCompare(b.subject)||Number(String(a.id).match(/(\\d+)$/)?.[1]||0)-Number(String(b.id).match(/(\\d+)$/)?.[1]||0));
const groups={};for(const t of dated)(groups[t.date]??=[]).push(t);
$('subjectList').innerHTML='<div class="detail-top"><div class="detail-title"><span class="eyebrow">DAY-BY-DAY SCHEDULE</span><h2>December 19 — January 15</h2><p>All planned lectures and lessons, arranged by date.</p></div><div class="detail-count"><strong>'+dated.filter(t=>t.done).length+'/'+dated.length+'</strong><span>completed</span></div></div>'+Object.entries(groups).map(([date,tasks])=>'<section class="date-group"><div class="date-heading"><strong>'+new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric'}).format(new Date(date+'T12:00:00'))+'</strong><span>'+tasks.filter(t=>t.done).length+'/'+tasks.length+' done</span></div><div class="task-list">'+tasks.map(taskMarkup).join('')+'</div></section>').join('');
return;
}
const visible=subjects.filter(s=>(activeFilter==='all'||activeFilter===s.id)&&((s.name+' '+s.id).toLowerCase().includes(searchTerm)));
$('subjectList').innerHTML='<div class="subject-grid">'+visible.map(s=>{const tasks=state.tasks.filter(t=>t.subject===s.id),count=tasks.length,doneCount=completed(s.id),first=tasks[0];return '<button class="subject-tile" data-open="'+s.id+'"><div class="tile-top"><span class="subject-name">'+s.name+'</span><span class="tile-arrow">↗</span></div><div class="subject-meta">'+count+' '+s.kind+' · '+s.duration+' min each</div><div class="bar"><i style="width:'+(count?doneCount/count*100:0)+'%"></i></div><div class="tile-bottom"><span>'+doneCount+' of '+count+' completed</span><strong>Open lectures →</strong></div><div class="subject-meta">Target: '+s.target+'</div></button>';}).join('')+'</div>';
}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function formatDate(v){const [y,m,d]=v.split('-').map(Number);return new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric'}).format(new Date(y,m-1,d));}
function openTask(t){$('dialogTitle').textContent=t?'Edit task':'Add a task';$('taskId').value=t?.id||'';$('taskTitle').value=t?.title||'';$('taskSubject').value=t?.subject||'english';$('taskDate').value=t?.date||'2026-12-19';$('taskDuration').value=t?.duration||120;$('deleteTask').style.display=t?'inline-block':'none';$('taskDialog').showModal();}
$('taskSubject').innerHTML=subjects.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('');
$('addTask').onclick=()=>openTask();
$('taskForm').addEventListener('submit',e=>{if(e.submitter?.value==='cancel')return;e.preventDefault();const id=$('taskId').value||crypto.randomUUID();const task={id,title:$('taskTitle').value.trim(),subject:$('taskSubject').value,date:$('taskDate').value,duration:+$('taskDuration').value,done:state.tasks.find(t=>t.id===id)?.done||false};const i=state.tasks.findIndex(t=>t.id===id);if(i>=0)state.tasks[i]=task;else state.tasks.push(task);$('taskDialog').close();persist();});
$('deleteTask').onclick=()=>{const id=$('taskId').value;if(id&&confirm('Delete this task?')){state.tasks=state.tasks.filter(t=>t.id!==id);$('taskDialog').close();persist();}};
document.addEventListener('change',e=>{if(e.target.dataset.done){const t=state.tasks.find(x=>x.id===e.target.dataset.done);if(t){t.done=e.target.checked;persist();}}});
document.addEventListener('click',e=>{const open=e.target.closest('[data-open]');if(open){currentSubject=open.dataset.open;viewMode='subjects';render();return;}const back=e.target.closest('[data-back]');if(back){currentSubject=null;render();return;}const mode=e.target.closest('[data-view]');if(mode){viewMode=mode.dataset.view;currentSubject=null;render();return;}const f=e.target.closest('[data-filter]');if(f){activeFilter=f.dataset.filter;render();}const edit=e.target.closest('[data-edit]');if(edit)openTask(state.tasks.find(t=>t.id===edit.dataset.edit));});
$('search').addEventListener('input',e=>{searchTerm=e.target.value.toLowerCase().trim();currentSubject=null;viewMode='subjects';render();$('search').focus();});
async function syncCloud(){if(!currentUser)return;const {error}=await supabase.from('study_plans').upsert({user_id:currentUser.id,plan:state},{onConflict:'user_id'});$('syncStatus').textContent=error?'Cloud save failed: '+error.message:'Cloud sync is on — your latest changes are saved.';}
$('signIn').onclick=async()=>{const email=$('email').value,password=$('password').value;if(!email||password.length<6){alert('Enter a valid email and a password with at least 6 characters.');return;}let res=await supabase.auth.signInWithPassword({email,password});if(res.error?.message?.includes('Invalid login'))res=await supabase.auth.signUp({email,password});if(res.error){$('syncStatus').textContent=res.error.message;return;}currentUser=res.data.user;if(currentUser){const {data}=await supabase.from('study_plans').select('plan').eq('user_id',currentUser.id).maybeSingle();if(data?.plan)state=data.plan;else await syncCloud();localStorage.setItem('study-planner-v1',JSON.stringify(state));render();$('syncStatus').textContent='Signed in. Your plan is synced.';}};
$('signOut').onclick=async()=>{await supabase.auth.signOut();currentUser=null;$('syncStatus').textContent='Signed out. Your plan remains saved on this device.';};
$('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='study-planner-backup.json';a.click();URL.revokeObjectURL(a.href);};
$('importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.tasks))throw Error();state=data;persist();$('syncStatus').textContent='Backup imported.';}catch{$('syncStatus').textContent='This backup file is not valid.';}};
supabase.auth.getSession().then(async({data})=>{currentUser=data.session?.user||null;if(currentUser){const {data:row}=await supabase.from('study_plans').select('plan').eq('user_id',currentUser.id).maybeSingle();if(row?.plan)state=row.plan;localStorage.setItem('study-planner-v1',JSON.stringify(state));render();$('syncStatus').textContent='Cloud sync is active.';}});
render();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/sw.js').catch(()=>{});
