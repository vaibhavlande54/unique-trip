import {destinations} from './catalog.mjs';
const related={adventure:['culture','family'],relaxation:['romantic','luxury','beach'],culture:['adventure','family'],luxury:['romantic','relaxation'],budget:['family','adventure'],family:['adventure','culture'],romantic:['luxury','relaxation']};
const order=['low','medium','high','luxury'];
export const cities=['Mumbai','Pune','Delhi','Goa','Bengaluru','Hyderabad','Chennai','Kolkata','Jaipur','Ahmedabad','Kochi','Nagpur','Nashik','Beed','Indore','Lucknow','Surat','Amritsar','Varanasi','Chandigarh'];
const coords=[[19.076,72.877],[18.52,73.856],[28.614,77.209],[15.299,74.124],[12.972,77.595],[17.385,78.487],[13.083,80.271],[22.573,88.364],[26.912,75.787],[23.023,72.571],[9.932,76.267],[21.145,79.088],[19.997,73.789],[18.99,75.76],[22.72,75.86],[26.85,80.95],[21.17,72.83],[31.63,74.87],[25.32,82.97],[30.73,76.78]];
const radians=x=>x*Math.PI/180;
export function distance(a,b){const x=coords[cities.indexOf(a)],y=coords[cities.indexOf(b)];if(!x||!y||a===b)throw Error('Choose two different listed cities.');const d=radians(y[0]-x[0]),e=radians(y[1]-x[1]);const h=Math.sin(d/2)**2+Math.cos(radians(x[0]))*Math.cos(radians(y[0]))*Math.sin(e/2)**2;return Math.round(6371*2*Math.asin(Math.sqrt(Math.min(1,h))));}
export function recommend(p){const budget=Number(p.budget);if(!Number.isFinite(budget)||budget<0)throw Error('Enter a valid budget.');const nights=Number(p.nights||0);if(!Number.isFinite(nights)||nights<0)throw Error('Enter a valid duration.');const category=budget<50000?'low':budget<100000?'medium':budget<200000?'high':'luxury';
return destinations.filter(d=>d.basePrice<=budget&&(!nights||d.duration<=nights)).map(d=>{
const style=d.style.includes(p.style)?30:d.style.some(x=>(related[p.style]||[]).includes(x))?15:0;
const activities=p.activities||[], matched=activities.filter(a=>d.activities.includes(a));
const act=activities.length?40*matched.length/activities.length:40;
const climate=p.climate==='any'||d.climate===p.climate?15:0;
const b=d.budget===category?15:Math.abs(order.indexOf(d.budget)-order.indexOf(category))===1?8:0;
return {...d,score:Math.round(style+act+climate+b),why:{style,activities:Math.round(act),climate,budget:b,matched}};
}).sort((a,b)=>b.score-a.score||a.basePrice-b.basePrice||a.name.localeCompare(b.name));}
const round=x=>Math.ceil(x/50)*50;
export function estimate({kind,from,to,people,nights}){people=Number(people);nights=Number(nights);if(!Number.isInteger(people)||people<1||people>12||!Number.isInteger(nights)||nights<1||nights>30||!cities.includes(to))throw Error('Enter 1–12 travelers, 1–30 nights and a listed destination.');
let nums, labels, unit, qty=people, d=null;
if(kind==='Hotel'){labels=['Budget stay','Mid-range stay','Premium stay'];nums=[1500,3000,6500];qty=Math.ceil(people/2)*nights;unit='room-night';}
else if(kind==='Holiday'){labels=['Essentials plan','Comfort plan','Premium plan'];nums=[3500,6500,12000];qty=people*nights;unit='person-night';}
else {d=distance(from,to);const map={Flight:[['Budget flight estimate','Standard flight estimate','Flexible flight estimate'],[1200+d*4,1800+d*5,2700+d*7]],Train:[['Economy rail estimate','AC rail estimate','Premium rail estimate'],[70+d*.65,120+d*1.4,250+d*2.4]],Bus:[['Regular bus estimate','AC bus estimate','Sleeper bus estimate'],[120+d*.8,180+d*1.2,250+d*1.5]],Cab:[['Small car estimate','Comfort car estimate','Large vehicle estimate'],[400+d*13*1.3,600+d*16*1.3,900+d*22*1.3]]};if(!map[kind])throw Error('Unknown travel category.');[labels,nums]=map[kind];unit=kind==='Cab'?'vehicle':'person';if(kind==='Cab')qty=Math.ceil(people/4);}
return labels.map((label,i)=>({kind,label,from:kind==='Hotel'||kind==='Holiday'?null:from,to,unit,quantity:qty,rate:round(nums[i]),amount:round(nums[i])*qty,distanceKm:d}));}
export function total(items){return items.reduce((sum,item)=>sum+item.amount,0);}
export function report(items,budget){return ['UniqueTrip — Saved travel plan','Published by Vaibhav Lande','Illustrative estimates only; no reservations, fares or payment.','',...items.map(i=>i.kind+' | '+i.label+' | '+(i.from?i.from+' → ':'')+i.to+' | INR '+i.amount),'','Total estimate: INR '+total(items),'Budget: INR '+budget,'Balance: INR '+(budget-total(items))].join('\n');}
