const view=document.getElementById("view");
const layers=[...document.querySelectorAll("#wash > .sky-composite")];
const scrollTimeline=CSS.supports("animation-timeline: --starsea-pan")&&CSS.supports("timeline-scope: --starsea-pan");
const factors=[.53,.77,1];
let width=0,scale=1,lastX=NaN;
function size(){
 width=view.clientWidth;scale=view.clientHeight/580||1;
 const distance=-Math.max(100,1140-width/scale)*scale;
 layers.forEach((layer,i)=>{
  layer.style.width=Math.ceil(1240*scale)+"px";
  layer.style.setProperty("--sky-end",distance*factors[i]+"px");
 });
 lastX=NaN;
}
new ResizeObserver(size).observe(view);size();
export function shiftSky(cam,max,reduced){
 if(scrollTimeline||cam===lastX)return;
 lastX=cam;
 const progress=max>0?cam/max:0,distance=-progress*Math.max(100,1140-width/scale)*scale;
 for(let i=0;i<layers.length;i++){
  const pos=distance*(i===2?1:reduced?0:i===0?.53:.77);
  layers[i].style.transform="translate3d("+pos+"px,0,0)";
 }
}
