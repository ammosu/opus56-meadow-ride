import * as T from 'three';
import {rng} from '../core/noise.js';
import {floorY} from './ground.js';
import {crossings} from './bridges.js';

// 堤防後方的老公寓。從步道只看得到胸牆以上的幾層和屋頂。
// 陽台板與女兒牆是磚面，和外牆同批。用漆面材質會在低角度日光下反出整條白光。
const tiles=[0x9d9383,0xa88f7d,0x87908c,0xb0a591,0x8f8a80,0x9c8576];
const sheets=[0x3f6a55,0x8a4633,0x5f7684,0x7d7f79];
const storey=3;
export function riverHomes(land,a,b,frame){
  const r=land.route,R=rng(8831+a);
  for(let s=a+2+R()*7;s<b-5;){
    const wide=9+R()*7,mid=s+wide/2;
    s+=wide+(R()<.3?9+R()*12:1.2+R()*3);
    // 引道與橋台兩側留空，靠近邊界的留給下一段。
    if(mid+wide/2>b||R()<.16||crossings.some(c=>Math.abs(c-mid)<17+wide/2))continue;
    const deep=9+R()*3,u=-(56+R()*13),floors=4+(R()*2.3|0),h=floors*storey+.6;
    let low=Infinity;
    for(const x of [-1,0,1])for(const z of [-1,1])
      low=Math.min(low,floorY(r,-mid+x*wide/2,-r.bend(mid)-u+z*deep/2));
    const {at,box,rod,turn}=frame(land,mid,u,low-.3);
    const tile=tiles[R()*tiles.length|0];
    land.place('fitting','TOWER',at(0,h/2,0),wide,h,deep,tile,turn);
    // 臨河一面的陽台板與欄板，每層一道。
    const face=-deep/2;
    // 欄板與外牆同色磚，淋雨積灰後較深。西曬正照時才不會整條發白。
    const aged=(hex,f)=>[16,8,0].reduce((sum,n)=>sum|Math.round((hex>>n&255)*f)<<n,0);
    for(let k=1;k<floors;k++){
      box(0,k*storey+.3,face-.42,wide*.9,.14,.84,0x7d776c,'TOWER','fitting');
      box(0,k*storey+.72,face-.8,wide*.9,.72,.09,aged(tile,k%2?.86:.94),'TOWER','fitting');
    }
    // 住戶各自加裝的東西：遮雨棚、外推鐵窗和冷氣室外機。獨立亂數，不影響樓房排列。
    const D=rng(4153+Math.round(mid*4)),awnings=[0x4d7a63,0x9a4b38,0xb9b6a6,0x5d7f95];
    for(let k=0;k<floors;k++){
      const count=1+(D()*2.2|0);
      for(let i=0;i<count;i++){
        const x=(D()-.5)*wide*.78,pick=D(),base=k*storey+.6,out=k?face-.86:face;
        if(pick<.42)box(x,base+2.2,out-.34,1.5+D()*1.1,.05,.8,awnings[D()*4|0],'IRON','box',new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.32));
        else if(pick<.7&&k){
          // 鐵窗以上下兩道框和窗台表示，隔著樹影看得出一格凸出來。
          const w=1.5+D()*.8;
          for(const y of [.52,1.28,2.02])box(x,base+y,out-.2,w,.055,.44,0x868b88,'IRON');
          for(const e of [-1,0,1])box(x+e*w*.49,base+1.27,out-.41,.05,1.5,.05,0x868b88,'IRON');
        }else box(x,base+(k?.1:1.9),out-.2,.82,.56,.34,0xc4c3b8,'IRON');
      }
    }
    box(0,h+.28,0,wide+.2,.56,deep+.2,0x8d877b,'TOWER','fitting');
    // 樓梯間突出屋面，水塔架在旁邊。
    const side=R()<.5?-1:1;
    box(side*wide*.27,h+1.75,.6,3.1,2.4,3.4,0x99917f,'TOWER','fitting');
    const tanks=1+(R()*2.4|0);
    for(let i=0;i<tanks;i++)
      // 從堤下只看得到側面，水塔與欄杆共用開口管。
      land.place('tube','IRON',at(side*wide*.27+(i-.5)*1.5,h+3.85,.4),1.25,1.7,1.25,0xb4bbba,turn);
    if(R()<.62){
      // 鐵皮加蓋：四根細柱撐起單斜屋面。
      const x=-side*wide*.2,w=wide*.5,slope=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.14);
      box(x,h+2.72,.2,w+.5,.09,deep*.82,sheets[R()*sheets.length|0],'IRON','box',slope);
      box(x,h+1.35,deep*.33,w,2.1,.12,0x8b8c86,'IRON');
      for(const e of [-1,1])box(x+e*w*.48,h+1.35,-deep*.3,.12,2.2,.12,0x6a6e6b,'IRON');
    }
    if(R()<.5){
      const x=-side*wide*.42;
      rod([x,h,1],[x,h+4.6,1],.07,0x8a8f8d);
      for(const y of [3.5,4,4.4])rod([x-.7,h+y,1],[x+.7,h+y,1],.045,0x8a8f8d);
    }
  }
}
