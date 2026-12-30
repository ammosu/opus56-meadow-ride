import * as T from 'three';

// 河上的小碼頭、舢舨與遠處的遊河船。水面著色器用同一份尺寸計算倒影。
// 每筆為里程、離岸距離、半長、半寬、水線以上高度、艙頂高度與種類。
export const vessels=[
  {s:462,u:27,half:3.1,beam:.72,rim:.52,roof:0,kind:'sampan'},
  {s:458,u:31.5,half:3.4,beam:.78,rim:.55,roof:1.55,kind:'awning'},
  {s:872,u:58,half:9.5,beam:2.1,rim:1.15,roof:3.9,kind:'ferry'},
  {s:236,u:74,half:9,beam:2,rim:1.1,roof:3.8,kind:'ferry'},
  {s:1046,u:33,half:3.2,beam:.75,rim:.54,roof:1.5,kind:'awning'}
];
export const jetty={s:844,u0:3.4,u1:21,deck:1.05};

// 船殼由五個橫斷面組成，船頭收尖微翹，船尾較寬。
const hull=(()=>{
  const p=[],index=[],stations=[[-1,.05,1.38],[-.95,.23,1.31],[-.87,.42,1.22],[-.76,.62,1.12],[-.6,.8,1.04],
    [-.38,.94,1],[-.1,1,1],[.4,.99,1],[.72,.9,1.03],[.94,.78,1.07]];
  for(const [x,w,h] of stations)for(const [z,y] of [[-1,1],[-.82,.05],[0,-.35],[.82,.05],[1,1]])
    p.push(x,y>0?y*h:y,z*w);
  for(let i=1;i<stations.length;i++)for(let j=1;j<5;j++){
    const a=(i-1)*5+j-1,b=i*5+j-1;
    index.push(a,b,a+1,a+1,b,b+1);
  }
  const s=(stations.length-1)*5;
  // 船尾板朝 +x，頂點獨立，與船側之間保留一道硬邊。
  const e=p.length/3;
  p.push(...p.slice(s*3));
  index.push(e,e+4,e+1,e+1,e+4,e+3,e+1,e+3,e+2);
  // 船艙底板稍低於舷緣，從堤上往下看不會看穿。
  const d=p.length/3;
  for(const [x,w] of stations)p.push(x,.45,-.9*w,x,.45,.9*w);
  for(let i=1;i<stations.length;i++){
    const a=d+(i-1)*2;
    index.push(a,a+1,a+2,a+1,a+3,a+2);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(index);
  g.computeVertexNormals();
  g.userData.reach=420;
  return g;
})();
export const vesselHull=hull;

export function riverBoats(land,a,b,frame){
  const r=land.route;
  for(const v of vessels){
    if(v.s<a||v.s>=b)continue;
    const {at,box,rod,turn}=frame(land,v.s,v.u,0);
    const paint=v.kind==='ferry'?0xd9dcd6:v.kind==='awning'?0x3f6f73:0x7c4a2f;
    land.place('hull','CONCRETE',at(0,0,0),v.half,v.rim,v.beam,paint,turn);
    const band=v.kind==='ferry'?0x28536b:0xb9b096;
    for(const side of [-1,1])box(.1*v.half,v.rim*.92,side*v.beam*.985,v.half*1.25,.09,.05,band);
    if(v.kind==='sampan'){
      for(const x of [-.35,.3])box(x*v.half,v.rim*.82,0,.24,.05,v.beam*1.75,0x9b7650,'WOOD');
      rod([-.8,.55,.2],[1.7,.86,-.35],.045,0x9b7650,'WOOD');
    }else if(v.kind==='awning'){
      for(const x of [-.32,.5])for(const side of [-1,1])
        rod([x*v.half,v.rim*.8,side*v.beam*.84],[x*v.half,v.roof,side*v.beam*.8],.05,0x676d69);
      box(.09*v.half,v.roof,0,v.half*1.02,.05,v.beam*1.9,0xb7a67c);
      box(.09*v.half,v.roof+.045,0,v.half*1.04,.04,v.beam*1.2,0xc7b68b);
      box(.3*v.half,v.rim*.9,0,.7,.42,.62,0x565c57);
      box(.96*v.half,v.rim+.08,0,.3,.55,.26,0x2c3133);
    }else{
      // 兩段式艙房，窗帶內透出船燈。
      box(.12*v.half,v.rim+.62,0,v.half*1.38,1.24,v.beam*1.62,0xe3e2d8);
      land.place('fitting','RIVER_LAMP',at(.12*v.half,v.rim+.82,0),v.half*1.26,.42,v.beam*1.64,0x9a7038,turn);
      for(let i=-6;i<=6;i++)box(.12*v.half+i*v.half*.105,v.rim+.82,0,.11,.46,v.beam*1.66,0xe3e2d8);
      box(.12*v.half,v.rim+1.3,0,v.half*1.5,.09,v.beam*1.86,0x28536b);
      box(-.24*v.half,v.rim+1.86,0,v.half*.42,1.02,v.beam*1.16,0xe3e2d8);
      land.place('fitting','RIVER_LAMP',at(-.24*v.half,v.rim+2.02,0),v.half*.428,.36,v.beam*1.12,0x8a7a5a,turn);
      box(-.24*v.half,v.rim+2.42,0,v.half*.5,.08,v.beam*1.3,0x28536b);
      rod([-.1*v.half,v.rim+2.4,0],[-.1*v.half,v.rim+4,0],.07,0xc9ccc6);
      for(const side of [-1,1]){
        rod([.32*v.half,v.rim+2,side*v.beam*.86],[.84*v.half,v.rim+2,side*v.beam*.86],.045,0xc9ccc6);
        for(let i=0;i<5;i++){
          const x=(.32+.13*i)*v.half;
          rod([x,v.rim+1.3,side*v.beam*.86],[x,v.rim+2,side*v.beam*.86],.035,0xc9ccc6);
        }
      }
    }
  }
  if(jetty.s<a||jetty.s>=b)return;
  // 浮動碼頭：棧橋由堤坡下到水面，末端接一座浮台，旁邊立著繫船樁。
  const s=jetty.s,level=r.level(s),top=level-.52;
  const {box,rod}=frame(land,s,0,0);
  const slope=u=>top+(jetty.deck-top)*Math.min(1,Math.max(0,(u-jetty.u0)/8.6));
  for(let u=jetty.u0;u<12.2;u+=.3)box(0,slope(u),-u,1.7,.05,.265,(u*10|0)%2?0x9b8465:0x8a7558,'WOOD');
  for(const side of [-1,1]){
    rod([side*.8,slope(3.4)-.12,-3.4],[side*.8,slope(12.2)-.12,-12.2],.13,0x4a5254);
    for(let u=3.6;u<12.2;u+=1.7){
      rod([side*.84,slope(u)-.1,-u],[side*.84,slope(u)+.92,-u],.05,0x4a5254);
      rod([side*.84,slope(u)+.92,-u],[side*.84,slope(Math.min(12.2,u+1.7))+.92,-Math.min(12.2,u+1.7)],.055,0x4a5254);
      rod([side*.84,slope(u)+.48,-u],[side*.84,slope(Math.min(12.2,u+1.7))+.48,-Math.min(12.2,u+1.7)],.03,0x4a5254);
    }
  }
  // 棧橋口的柵門關著，緊貼步道欄杆外側。黃黑橫板提醒此處不能騎下去。
  for(const side of [-1,1])rod([side*.86,level-.2,-2.86],[side*.86,level+1.22,-2.86],.09,0x4a5254);
  for(let i=0;i<9;i++)rod([-.72+i*.18,level+.12,-2.86],[-.72+i*.18,level+.98,-2.86],.026,0x4a5254);
  for(let i=0;i<8;i++)box(-.7+i*.2,level+1.12,-2.86,.2,.13,.03,i%2?0x24241f:0xdca92b);
  for(let i=0;i<33;i++)box(-4.8+i*.3,jetty.deck,-14.6,.27,.055,4.8,i%3?0x9b8465:0x84704f,'WOOD');
  for(const u of [12.5,14.6,16.7])box(0,jetty.deck-.36,-u,9.6,.62,1.15,0x4e5450);
  for(const x of [-4.7,0,4.7]){
    rod([x,-.6,-17.3],[x,2.9,-17.3],.27,0x6d5a46,'WOOD');
    box(x,2.93,-17.3,.32,.08,.32,0xd8d4c6);
  }
  for(const x of [-3.4,3.4]){
    rod([x,jetty.deck,-12.5],[x,jetty.deck+2.3,-12.5],.07,0x4a5254);
    land.place('fitting','RIVER_LAMP',frame(land,s,0,0).at(x,jetty.deck+2.34,-12.5),.24,.15,.24,0xffffff);
  }
  for(let i=0;i<4;i++)box(-2.7+i*1.8,jetty.deck-.1,-17.06,.3,.36,.14,0x22272a);
}

// 倒影在著色器中逐艘相交。遠離視線方向的船直接略過。
export function vesselGLSL(route){
  const list=[...vessels.map(v=>({x:-v.s,z:-route.bend(v.s)-v.u,half:v.half,rim:v.rim+.05,roof:v.roof,
    cabin:v.kind==='ferry'?.75:v.roof?.5:0})),
    {x:-jetty.s,z:-route.bend(jetty.s)-17,half:4.9,rim:jetty.deck+.05,roof:0,cabin:0}];
  const n=list.length,f=x=>x.toFixed(3);
  return /* glsl */`
  float vesselMask(vec2 p,vec2 dir,float slope,float wobble){
    const vec4 hulls[${n}]=vec4[${n}](${list.map(v=>`vec4(${f(v.x)},${f(v.z)},${f(v.half)},${f(v.rim)})`).join(',')});
    const vec2 cabins[${n}]=vec2[${n}](${list.map(v=>`vec2(${f(v.roof)},${f(v.cabin)})`).join(',')});
    float mask=0.;
    for(int i=0;i<${n};i++){
      float dz=hulls[i].y-p.y;
      if(dz*dir.y<=0.||abs(hulls[i].x-p.x)>90.)continue;
      float t=dz/dir.y,h=t*slope,x=abs(p.x+dir.x*t-hulls[i].x)+wobble*min(1.2,t*.2);
      float body=(1.-smoothstep(hulls[i].z-.5,hulls[i].z+.2,x))*(1.-smoothstep(hulls[i].w*.8,hulls[i].w*1.3,h));
      float cabin=(1.-smoothstep(hulls[i].z*cabins[i].y-.4,hulls[i].z*cabins[i].y+.3,x))*(1.-smoothstep(cabins[i].x*.85,cabins[i].x*1.15+.01,h))*step(.1,cabins[i].x);
      mask=max(mask,max(body,cabin*.85));
    }
    return mask;
  }`;
}
