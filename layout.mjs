import {resolveSkin} from "./station-skins.mjs";
export const layoutKey="starsea-homes-v1";
export function appUrl(raw){
 try{const u=new URL(raw.trim()); if(u.protocol!=="https:"&&u.protocol!=="http:")return null;if(u.username||u.password)return null;return u.href;}catch{return null;}
}
export function decodeLayout(raw,stock,slots){
 let obj;
 try{obj=JSON.parse(raw||"null");}catch{}
 const own=new Map();
 for(const a of Array.isArray(obj?.own)?obj.own.slice(0,slots.length):[]){
  if(typeof a?.id!=="string"||!/^own-[\da-z-]+$/.test(a.id)||typeof a.name!=="string"||typeof a.url!=="string")continue;
  const name=a.name.trim().slice(0,20),url=appUrl(a.url);
  const skin=resolveSkin(a.skin);
  if(name&&url)own.set(a.id,{id:a.id,name,url,skin:skin.id,art:skin.art,desc:(typeof a.desc==="string"?a.desc.trim().slice(0,80):"")||"你自己加入的太空小站。",category:["財務管理","日常生活","旅遊與健康","其他"].includes(a.category)?a.category:"其他",icon:typeof a.icon==="string"?appUrl(a.icon)||"":"",custom:true});
 }
 const known=new Set([...stock.map(s=>s.path),...own.keys()]);
 const saved=obj?.positions&&typeof obj.positions==="object"?obj.positions:{};
 const result={},used=new Set();
 for(const s of slots){if(Object.hasOwn(saved,s.id)){const id=saved[s.id];if(id===null||(known.has(id)&&!used.has(id))){result[s.id]=id;if(id)used.add(id);}}}
 for(const s of stock){
  if(used.has(s.path))continue;
  const target=slots.find(t=>t.id===s.path&&!result[t.id])??slots.find(t=>!result[t.id]);
  if(target){result[target.id]=s.path;used.add(s.path);}
 }
 for(const s of slots)if(!Object.hasOwn(result,s.id))result[s.id]=null;
 return {positions:result,own};
}
export function swapSlots(positions,from,to){
 if(!Object.hasOwn(positions,from)||!Object.hasOwn(positions,to)||!positions[from]||from===to)return positions;
 return {...positions,[from]:positions[to],[to]:positions[from]};
}

export function readPlaces(raw,lots,decks){
 let data;try{data=JSON.parse(raw||"null")?.places;}catch{}
 const sites=new Map(decks.map(d=>[d.id,d])), allowed=new Set(lots.map(l=>l.id)), out={};
 for(const [id,point] of Object.entries(data??{})){
  const d=sites.get(point?.floor);
  if(allowed.has(id)&&d&&Number.isFinite(point.x)&&point.x>=d.a+45&&point.x<=d.b-45)out[id]={x:point.x,floor:d.id};
 }
 return out;
}
export function landing(x,y,decks,neighbors,lot,gap=158){
 if(!Number.isFinite(x)||!Number.isFinite(y))return {reason:"ground"};
 const options=decks.filter(d=>x>=d.a+45&&x<=d.b-45&&Math.abs(y-d.y)<=50).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y));
 const d=options[0];if(!d)return {reason:"ground"};
 if(neighbors.some(n=>n.lot!==lot&&n.floor===d.id&&Math.abs(n.x-x)<gap))return {reason:"overlap",floor:d.id,x};
 return {floor:d.id,x:Math.round(x)};
}
export function vacancySites(lots,state,places,decks,gap=158,canPlace=()=>true){
 const active=lots.filter(l=>state[l.id]).map(l=>({...l,...places[l.id],lot:l.id}));
 const offers={};
 for(const l of lots.filter(l=>!state[l.id])){
  const choices=[{...l,...places[l.id]},l,...decks.flatMap(d=>Array.from({length:Math.floor((d.b-d.a-120)/30)+1},(_,i)=>({floor:d.id,x:d.a+60+30*i})))];
  const d=choices.find(c=>{const g=decks.find(d=>d.id===c.floor);return g&&c.x>=g.a+45&&c.x<=g.b-45&&!active.some(a=>a.floor===c.floor&&Math.abs(a.x-c.x)<gap)&&canPlace(c);});
  if(d){offers[l.id]={x:d.x,floor:d.floor};active.push(d);}
 }
 return offers;
}

export const protectedOverlap=(p,width,others,padding=4)=>others.some(a=>a.floor===p.floor&&Math.abs(a.x-p.x)<(a.width+width)/2+padding);

// Choose a vacant site for a newly introduced default home without moving
// stored houses or animals. Prefer the designed location and avoid ladders.
export function clinicSite(clinicLot,lots,state,places,decks,ladders,pets,gap=166){
 const occupied=lots.filter(l=>l.id!==clinicLot.id&&state[l.id]).map(l=>({...l,...places[l.id]}));
 const possible=[clinicLot,...decks.flatMap(d=>Array.from({length:Math.max(0,Math.floor((d.b-d.a-100)/20)+1)},(_,i)=>({x:d.a+50+i*20,floor:d.id})))];
 const eligible=p=>{const d=decks.find(v=>v.id===p.floor);return d&&p.x>=d.a+45&&p.x<=d.b-45&&!occupied.some(v=>v.floor===p.floor&&Math.abs(v.x-p.x)<gap)&&!protectedOverlap(p,78,pets,6)};
 const location=possible.find(p=>eligible(p)&&!ladders.some(l=>(l.lo===p.floor||l.hi===p.floor)&&Math.abs(l.x-p.x)<65))??possible.find(eligible);
 return location?{x:location.x,floor:location.floor}:null;
}
