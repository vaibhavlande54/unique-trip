import {cities,recommend,estimate,total,report} from './engine.mjs?v=3';
const $=s=>document.querySelector(s), money=n=>'₹'+Number(n).toLocaleString('en-IN');
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const validItem=x=>x&&typeof x.label==='string'&&typeof x.kind==='string'&&typeof x.to==='string'&&Number.isSafeInteger(x.amount)&&x.amount>=0;
let items=read('ut-plan-v1',[]);items=Array.isArray(items)?items.filter(validItem).slice(0,100):[];
let budget=Number(read('ut-total-budget',100000));if(!Number.isFinite(budget)||budget<0)budget=100000;
const getForm=f=>Object.fromEntries(new FormData(f));
const add=(type,cls,text,container)=>{const e=document.createElement(type);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;if(container)container.append(e);return e;};
let toastTimer;
function toast(msg){const el=$('#toast');el.textContent=msg;el.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',2500)}
function renderPlan(){const sum=total(items);$('#count').textContent=items.length;$('#total').textContent=money(sum);$('#balance').textContent=money(budget-sum);$('#balance').classList.toggle('over',sum>budget);
const wrap=$('#items');wrap.replaceChildren();if(!items.length)add('p','muted','No options saved yet. Add a destination or travel estimate above.',wrap);
items.forEach((it,i)=>{const row=add('div','item',undefined,wrap),desc=add('div','',undefined,row);add('b','',it.label,desc);add('div','muted',it.kind+' · '+(it.from?it.from+' → ':'')+it.to,desc);add('strong','',money(it.amount),row);const rm=add('button','ghost','Remove',row);rm.addEventListener('click',()=>{items.splice(i,1);save('ut-plan-v1',items);renderPlan()})});}
function saveItem(it){if(items.length>=100){toast('Plan is full. Remove an option first.');return}items.push(it);save('ut-plan-v1',items);renderPlan();toast('Added to your plan')}
const acts=['beaches','mountains','culture','food','shopping','adventure','wildlife','nightlife'];
for(const a of acts){const l=add('label','',undefined,$('#activities')),i=document.createElement('input');i.type='checkbox';i.name='activities';i.value=a;l.append(i,document.createTextNode(a))}
function showRecommendations(){const f=$('#prefs'),p=getForm(f);p.activities=new FormData(f).getAll('activities');const wrap=$('#results');wrap.replaceChildren();let list;
try{list=recommend(p)}catch(e){add('div','empty',e.message,wrap);return}if(!list.length){add('div','empty','No destinations fit that budget and duration. Try changing one filter.',wrap);return;}
for(const d of list){const c=add('article','card',undefined,wrap);add('span','score',d.score+'% preference match',c);add('h3','',d.name,c);add('p','',d.description,c);add('p','metric',money(d.basePrice)+' / person',c);add('p','muted',d.duration+' nights · '+d.climate,c);const details=add('details','',undefined,c);add('summary','','Why this match?',details);add('p','',`Style ${d.why.style}/30 · Activities ${d.why.activities}/40 · Climate ${d.why.climate}/15 · Budget ${d.why.budget}/15`+(d.why.matched.length?' · Matches: '+d.why.matched.join(', '):''),details);
const b=add('button','primary','Add destination estimate',c);b.addEventListener('click',()=>saveItem({kind:'Destination',label:d.name,to:d.name,amount:d.basePrice}));}}
$('#prefs').addEventListener('submit',e=>{e.preventDefault();showRecommendations()});
for(const c of cities){for(const sel of [$('#from'),$('#to')]){const o=add('option','',c,sel);o.value=c}}$('#from').value='Mumbai';$('#to').value='Goa';
function showEstimates(){const p=getForm($('#estimate')),wrap=$('#estimates');wrap.replaceChildren();try{for(const it of estimate(p)){const c=add('article','card',undefined,wrap);add('span','score','Sample estimate',c);add('h3','',it.label,c);add('p','metric',money(it.amount),c);add('p','muted',money(it.rate)+' × '+it.quantity+' '+it.unit+(it.quantity>1?'s':''),c);add('p','',it.from?it.from+' → '+it.to:it.to,c);if(it.distanceKm)add('p','muted','Approx. '+it.distanceKm+' km straight line',c);const b=add('button','primary','Add to plan',c);b.addEventListener('click',()=>saveItem(it))}}catch(e){add('div','empty',e.message,wrap)}}
$('#estimate').addEventListener('submit',e=>{e.preventDefault();showEstimates()});
$('#kind').addEventListener('change',()=>{$('#from-label').hidden=['Hotel','Holiday'].includes($('#kind').value);$('#estimates').replaceChildren()});
$('#plan-budget').value=budget;$('#plan-budget').addEventListener('input',e=>{const v=Number(e.target.value);if(e.target.value!==''&&Number.isFinite(v)&&v>=0&&v<=1e9){budget=v;save('ut-total-budget',budget);renderPlan()}});
$('#clear').addEventListener('click',()=>{if(!items.length){toast('Plan is already empty');return}if(confirm('Clear all saved options?')){items=[];save('ut-plan-v1',items);renderPlan();toast('Plan cleared')}});
$('#export').addEventListener('click',()=>{if(!items.length){toast('Add a travel option first');return}const text=report(items,budget);if(window.UniqueTripAndroid?.saveText){window.UniqueTripAndroid.saveText('UniqueTrip-Plan.txt',text);return}const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.href=u;a.download='UniqueTrip-Plan.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
let theme=read('ut-theme','light');if(theme!=='dark')theme='light';document.documentElement.dataset.theme=theme;$('#theme').addEventListener('click',()=>{theme=theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;save('ut-theme',theme)});
if(window.UniqueTripAndroid)$('#apk-link').hidden=true;
showRecommendations();showEstimates();renderPlan();
