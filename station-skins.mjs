export const classicSkin={id:"classic",name:"原本的舷窗艙",art:"station-empty.svg"};
export const stationSkins=[
 {id:"dome",name:"紫霧圓頂",art:"skin-1.webp"},
 {id:"capsule",name:"海鹽舷窗艙",art:"skin-2.webp"},
 {id:"ring",name:"蜜桃環星塔",art:"skin-3.webp"},
 {id:"garden",name:"粉晶溫室",art:"skin-4.webp"},
 {id:"dish",name:"金色電波站",art:"skin-5.webp"},
 {id:"comet",name:"霧藍彗星艙",art:"skin-6.webp"},
 classicSkin,
];
export const resolveSkin=id=>stationSkins.find(s=>s.id===id)??classicSkin;
export function suggestSkin(own){
 const used=new Set([...own.values()].map(x=>x.skin));
 return stationSkins.find(s=>!used.has(s.id))??stationSkins[0];
}
