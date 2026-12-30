const key = 'slotdesk-demo-v1';
const q = selector => document.querySelector(selector);
const names = ['Maya Chen','Jon Bell','Nora Patel','Alex Reed','Lee Park'];
const initial = ['Scheduled','Scheduled','Confirmed','Missed','Confirmed'];
const services = ['Studio consultation','Design review','Studio consultation','Project review','Design review'];
function localDate(date) {
  const shifted = new Date(date.getTime() - date.getTimezoneOffset()*60000);
  return shifted.toISOString().slice(0,16);
}
function samples() {
  return names.map((name,i) => {
    const start = new Date();
    start.setDate(start.getDate() + (initial[i] === 'Missed' ? -1 : 1));
    start.setHours(9+i,30,0,0);
    return {name, status:initial[i], start:localDate(start), log:[], preview:''};
  });
}
let rows = samples();
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(saved) && saved.length===names.length && saved.every((r,i)=>r?.name===names[i] && initial.includes(r.status) && Number.isFinite(Date.parse(r.start)) && Array.isArray(r.log) && typeof r.preview==='string')) rows=saved;
} catch {}
let selected=0;
const pretty = value => new Date(value).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
function persist() {
  try { localStorage.setItem(key,JSON.stringify(rows)); }
  catch { q('.foot').textContent='Browser storage unavailable. Changes last for this session only. Messages are previews.'; }
}
function node(tag,text,cls) {
  const el=document.createElement(tag);
  el.textContent=text;
  if(cls) el.className=cls;
  return el;
}
function action(label,fn,primary=false) {
  const b=node('button',label,primary?'primary':'');
  b.onclick=fn;
  return b;
}
function record(index,event) {
  rows[index].log.unshift(new Date().toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})+' · '+event);
  persist();
  render();
}
function render() {
  const metrics=q('#metrics'),list=q('#list'),detail=q('#detail');
  metrics.replaceChildren(); list.replaceChildren(); detail.replaceChildren();
  for(const [status,label] of [['Scheduled','Awaiting confirmation'],['Confirmed','Confirmed'],['Missed','Need rebooking']]){
    const box=node('div',label,'metric'); box.append(node('b',rows.filter(r=>r.status===status).length)); metrics.append(box);
  }
  const visible=rows.map((r,i)=>i).filter(i=>q('#filter').selectedIndex===0 || rows[i].status===q('#filter').value).sort((a,b)=>rows[a].start.localeCompare(rows[b].start));
  if(!visible.length){list.append(node('p','No appointments with this status.'));return;}
  if(!visible.includes(selected)) selected=visible[0];
  for(const i of visible){
    const r=rows[i], b=action('',()=>{selected=i;render();}); b.className='row';b.setAttribute('aria-pressed',String(i===selected));
    const name=node('span',r.name);name.append(node('em',services[i]+' · '+pretty(r.start)));
    b.append(name,node('span',r.status,'pill '+r.status));list.append(b);
  }
  const i=selected,r=rows[i];
  detail.append(node('h2',r.name),node('p',services[i]+' · '+pretty(r.start),'time'));
  const actions=node('div','','actions');detail.append(actions);
  if(r.status==='Scheduled'){
    actions.append(action('Preview reminder',()=>{
      r.preview='Hi '+r.name.split(' ')[0]+', your '+services[i].toLowerCase()+' is booked for '+pretty(r.start)+'. Please confirm or contact the studio to reschedule.';
      record(i,'Reminder prepared');
    }),action('Mark confirmed',()=>{r.status='Confirmed';r.preview='';record(i,'Appointment confirmed');},true));
  }
  if(r.status==='Missed'){
    const label=node('label','New appointment time'); label.htmlFor='slot';
    const slot=node('input','');slot.type='datetime-local';slot.id='slot';slot.required=true;
    const next=new Date();next.setDate(next.getDate()+1);next.setHours(14,0,0,0);slot.value=localDate(next);
    detail.append(label,slot,action('Rebook',()=>{
      slot.setCustomValidity('');
      if(!slot.value || new Date(slot.value)<=new Date())slot.setCustomValidity('Choose a future appointment time.');
      if(rows.some((other,j)=>j!==i && other.status!=='Missed' && other.start===slot.value))slot.setCustomValidity('This time is already booked.');
      if(!slot.reportValidity())return;
      r.start=slot.value;r.status='Scheduled';r.preview='';record(i,'Rebooked for '+pretty(r.start));
    },true));
  }
  if(r.preview)detail.append(node('blockquote',r.preview));
  detail.append(node('h3','Activity'));
  const log=node('ol','');for(const line of r.log)log.append(node('li',line));log.append(node('li','Sample appointment loaded'));detail.append(log);
}
q('#filter').onchange=render;
q('#reset').onclick=()=>{rows=samples();selected=0;q('#filter').selectedIndex=0;persist();render();};
render();
