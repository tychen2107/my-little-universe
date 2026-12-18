export const length=1640,height=580;
export const decks=[
 {id:"river",y:439,a:0,b:1640,label:"溪畔・下層",row:0},
 {id:"left",y:337,a:100,b:788,label:"山腰・中層",row:1},
 {id:"right",y:337,a:860,b:1640,label:"山腰・中層",row:1},
 {id:"crown",y:235,a:260,b:950,label:"樹梢・上層",row:2},
 {id:"lookout",y:235,a:1070,b:1600,label:"樹梢・上層",row:2},
];
export const ladders=[
 {id:"willow",x:240,lo:"river",hi:"left"},
 {id:"mill",x:704,lo:"river",hi:"left"},
 {id:"bridge",x:920,lo:"river",hi:"right"},
 {id:"pine",x:1415,lo:"river",hi:"right"},
 {id:"oak",x:365,lo:"left",hi:"crown"},
 {id:"nest",x:754,lo:"left",hi:"crown"},
 {id:"hill",x:905,lo:"right",hi:"crown"},
 {id:"sun",x:1093,lo:"right",hi:"lookout"},
 {id:"highpine",x:1510,lo:"right",hi:"lookout"},
];
export const deck=id=>decks.find(d=>d.id===id);
export const bound=(x,id)=>Math.max(deck(id).a+13,Math.min(x,deck(id).b-13));
export const mapY=id=>25-9*deck(id).row;
export function route(from,x,to,dest){
 if(!deck(from)||!deck(to))return null;
 const q=[{floor:from,x,steps:[],cost:0}],best=new Map();
 while(q.length){
  q.sort((a,b)=>a.cost-b.cost);const cur=q.shift();
  if(cur.floor===null)return cur.steps;
  const key=cur.floor+":"+cur.x;
  if(best.has(key)&&best.get(key)<=cur.cost)continue;best.set(key,cur.cost);
  if(cur.floor===to)q.push({floor:null,cost:cur.cost+Math.abs(dest-cur.x),steps:[...cur.steps,{x:bound(dest,to)}]});
  for(const l of ladders){
   const next=l.lo===cur.floor?l.hi:l.hi===cur.floor?l.lo:null;if(!next)continue;
   q.push({floor:next,x:l.x,cost:cur.cost+Math.abs(cur.x-l.x)+Math.abs(deck(next).y-deck(cur.floor).y)*1.4,steps:[...cur.steps,{x:l.x,ladder:l.id,to:next}]});
  }
 }
 return null;
}
