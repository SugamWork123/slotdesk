const clients = [
  {name:'Isha',service:'Full balayage',minutes:120,price:7500,notice:60,from:780,until:1020,colour:true},
  {name:'Meera',service:'Root tint',minutes:75,price:3200,notice:60,from:810,until:960,colour:true},
  {name:'Tara',service:'Gloss treatment',minutes:60,price:2400,notice:30,from:840,until:930,colour:true},
  {name:'Riya',service:'Colour refresh',minutes:90,price:4100,notice:180,from:780,until:960,colour:true},
  {name:'Dev',service:'Scissor cut',minutes:45,price:1200,notice:15,from:780,until:960,colour:false},
  {name:'Anya',service:'Root tint',minutes:75,price:3200,notice:30,from:900,until:1020,colour:true}
];
const start=840, end=930, key='slotdesk-colour-shift-1';
const fresh=()=>({now:720,hold:null,booked:null,passed:[],history:['12:00 · Cancellation received for chair 2.']});
const time=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const el=id=>document.getElementById(id);
let shift=fresh();
try {const saved=JSON.parse(localStorage.getItem(key));if(saved && Number.isInteger(saved.now)&&Array.isArray(saved.history)&&Array.isArray(saved.passed))shift=saved;}catch{}
function reason(c,i){
  if(shift.booked===i)return 'Replacement booking confirmed';
  if(shift.passed.includes(i))return 'Offer closed this shift';
  if(!c.colour)return 'Different service specialty';
  if(c.minutes>end-start)return 'Needs '+c.minutes+' min; only 90 available';
  if(c.from>start || c.until<start+c.minutes)return 'Available '+time(c.from)+'–'+time(c.until);
  if(start-shift.now<c.notice)return 'Needs '+c.notice+' min advance notice';
  return '';
}
function record(message){shift.history.unshift(time(shift.now)+' · '+message);}
function save(){try{localStorage.setItem(key,JSON.stringify(shift));}catch{}render();}
function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;el('actions').append(b);}
function closeOffer(why){const i=shift.hold.i;shift.passed.push(i);shift.hold=null;record(clients[i].name+' · '+why);}
el('restart').onclick=()=>{shift=fresh();save();};
el('advance').onclick=()=>{
  if(shift.now>=start || shift.booked!==null)return;
  shift.now+=15;
  if(shift.hold && shift.hold.until<=shift.now)closeOffer('hold expired');
  if(shift.now===start)record('Opening closed without a booking.');
  save();
};
function render(){
  const booked=shift.booked===null?null:clients[shift.booked];
  const open=shift.now<start && !booked;
  const next=clients.findIndex((c,i)=>!reason(c,i));
  el('clock').textContent='Shift time '+time(shift.now);
  el('advance').disabled=!open;
  const totals=[['Chair time filled',(booked?booked.minutes:0)+' min'],['Chair time unfilled',(90-(booked?booked.minutes:0))+' min'],['Booked service value','₹'+(booked?booked.price:0).toLocaleString('en-IN')]];
  el('metrics').replaceChildren();
  for(const [label,value] of totals){const box=document.createElement('div');box.className='metric';box.textContent=label;const b=document.createElement('b');b.textContent=value;box.append(b);el('metrics').append(box);}
  el('queue').replaceChildren();
  clients.forEach((c,i)=>{const row=document.createElement('div');row.className='row';const title=document.createElement('span');title.textContent=c.name+' · '+c.service;const info=document.createElement('em');info.textContent=c.minutes+' min · '+(reason(c,i)||(shift.hold?.i===i?'Offer on hold':open?'Fits this appointment':'Request still waiting'));title.append(info);row.append(title);el('queue').append(row);});
  el('actions').replaceChildren();
  let stage,info;
  if(booked){stage='Chair booked';info=booked.name+' · '+booked.service+' · '+time(start)+'–'+time(start+booked.minutes)+'.';}
  else if(!open || next<0){stage='No eligible replacement';info='The remaining requests cannot fill this opening under their stated constraints.';}
  else if(shift.hold){const {i,until}=shift.hold;stage='Holding for '+clients[i].name;info='One offer is active until '+time(until)+'. Simulate a client reply or advance the shift clock.';
    button('Client accepts',()=>{shift.booked=i;shift.hold=null;record(clients[i].name+' accepted. Chair 2 booked.');save();});
    button('Client declines',()=>{closeOffer('declined');save();});
  }else{stage='Offer to '+clients[next].name;info='Earliest eligible request. Hold the chair for 15 minutes while this client decides.';
    button('Create 15-minute hold',()=>{shift.hold={i:next,until:shift.now+15};record('Offer held for '+clients[next].name);save();});
  }
  el('stage').textContent=stage;el('instruction').textContent=info;
  el('history').replaceChildren(...shift.history.map(line=>{const li=document.createElement('li');li.textContent=line;return li;}));
}
render();
