const activities={
 wake:{title:'Get up',icon:'🌇',time:'6:00 PM',description:'Start your routine at 6 PM. Wake up, freshen up and prepare for the evening.',tip:'Begin calmly and get ready for your first block.'},
 homework:{title:'Home work + more',icon:'📚',time:'6:00 PM – 10:00 PM',description:'Use this four-hour block for homework, learning and other important tasks.',tip:'Choose your top tasks first and work through them one by one.'},
 work:{title:'Work hard',icon:'💻',time:'10:00 PM – 10:00 AM',description:'Your main focused-work block. Practice, build skills and make steady progress.',tip:'Take short breaks when needed and keep your focus on the next step.'},
 sleep:{title:'Sleep',icon:'🌙',time:'10:00 AM – 6:00 PM',description:'Your eight-hour sleep block. Give yourself time to rest and recharge.',tip:'Keep your sleep time consistent so the next cycle starts smoothly.'}
};
const $=id=>document.getElementById(id);
function getHour(){const d=new Date();return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600}
function activeId(){const h=getHour();if(h>=18&&h<18.25)return'wake';if(h>=18.25&&h<22)return'homework';if(h>=22||h<10)return'work';return'sleep'}
function updateClock(){const now=new Date();$('clock').textContent=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});$('dateText').textContent=now.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});const pct=(getHour()/24)*100;$('dayTrackFill').style.width=pct+'%';$('greeting').textContent=getHour()>=18?'YOUR EVENING, YOUR PACE':getHour()>=12?'YOUR AFTERNOON, YOUR PACE':'YOUR NIGHT, YOUR PACE';const id=activeId();const a=activities[id];$('liveLabel').textContent=`${a.title} · ${a.time}`;$('currentIcon').textContent=a.icon;$('currentTitle').textContent=a.title;$('currentTime').textContent=a.time;document.querySelectorAll('.routine-row').forEach(row=>row.classList.toggle('active',row.dataset.id===id));}
function updateProgress(){const checks=[...document.querySelectorAll('[data-practice]')];const done=checks.filter(c=>c.checked).length;const pct=Math.round(done/checks.length*100);$('progressNumber').textContent=pct+'%';$('progressFill').style.width=pct+'%';$('progressCaption').textContent=done===checks.length?'All daily practices completed. Great work!':done?`${done} of ${checks.length} practices completed. Keep going.`:'Mark a practice as complete to track your progress.';}
function openDetails(id){const a=activities[id];if(!a)return;$('dialogIcon').textContent=a.icon;$('dialogTitle').textContent=a.title;$('dialogTime').textContent=a.time;$('dialogDescription').textContent=a.description;$('dialogTip').textContent=a.tip;$('detailsDialog').showModal();}
document.querySelectorAll('[data-details]').forEach(btn=>btn.addEventListener('click',()=>openDetails(btn.dataset.details)));
$('closeDialog').addEventListener('click',()=>$('detailsDialog').close());$('dialogDone').addEventListener('click',()=>$('detailsDialog').close());$('detailsDialog').addEventListener('click',e=>{if(e.target===$('detailsDialog'))$('detailsDialog').close()});
const savedTheme=localStorage.getItem('myroutine-theme');if(savedTheme==='dark')document.body.classList.add('dark');$('themeToggle').addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem('myroutine-theme',document.body.classList.contains('dark')?'dark':'light')});
const savedChecks=JSON.parse(localStorage.getItem('myroutine-practice')||'{}');document.querySelectorAll('[data-practice]').forEach(c=>{c.checked=!!savedChecks[c.dataset.practice];c.addEventListener('change',()=>{const state={};document.querySelectorAll('[data-practice]').forEach(x=>state[x.dataset.practice]=x.checked);localStorage.setItem('myroutine-practice',JSON.stringify(state));updateProgress()})});$('resetProgress').addEventListener('click',()=>{if(confirm('Reset today’s practice progress?')){document.querySelectorAll('[data-practice]').forEach(c=>c.checked=false);localStorage.removeItem('myroutine-practice');updateProgress()}});
updateClock();updateProgress();setInterval(updateClock,15000);

// PWA: install prompt + offline service worker
let deferredInstallPrompt = null;
const installButtons = [$('installApp'), $('installCardButton')].filter(Boolean);
const appIsInstalled = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
if (appIsInstalled) setInstallButtonLabel('App installed ✓');
function setInstallButtonLabel(label){installButtons.forEach(button=>button.textContent=label);}
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  deferredInstallPrompt=event;
  setInstallButtonLabel('Install app ↧');
});
window.addEventListener('appinstalled',()=>{
  deferredInstallPrompt=null;
  setInstallButtonLabel('Installed ✓');
});
async function installRoutineApp(){
  if(deferredInstallPrompt){
    deferredInstallPrompt.prompt();
    const choice=await deferredInstallPrompt.userChoice;
    if(choice && choice.outcome==='accepted')setInstallButtonLabel('Installing…');
    deferredInstallPrompt=null;
  }else{
    alert('To install My Routine: open your browser menu (⋮) and choose “Install app” or “Add to Home screen”.');
  }
}
installButtons.forEach(button=>button.addEventListener('click',installRoutineApp));
if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost')){
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('Service worker registration failed:',error));
  });
}
