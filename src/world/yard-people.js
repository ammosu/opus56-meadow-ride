// 屋簷下的人。在門口做事，說話只稍微回頭。草帽與包頭巾都把臉遮住。
import * as THREE from 'three';
import { Builder, V } from '../bike/mesh.js';
import { WORKERS, boot, HOUSE } from './yard.js';
import { smooth } from '../core/noise.js';
const m = (color,rough = .9) => ({ color,rough });
const q = (x,y,z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
const cloth = m(0x365d69), indigo = m(0x273c46), towel = m(0xf3d9ab), dye = m(0x964332), hair = m(0x292224), skin = m(0x965938), pants = m(0x293337), shoes = m(0x3b3029);
const ell = (b,p,r,c,o) => b.ball(V(...p),V(...r),c,o,12,9);
const limb = (b,a,d,r,s,c) => b.tube(V(...a),V(...d),r,s,c,9);
const group = (root,x,y,z) => { const o=new THREE.Group(); root.add(o); o.position.set(x,y,z); return o; };
function person(add,root,boss) {
  const w=WORKERS[boss?0:1], man=group(root,w.x,HOUSE.h+.006,w.z);
  man.rotation.y=w.yaw;
  man.scale.setScalar(w.size);
  const legs=new Builder(), torso=new Builder(), head=new Builder();
  const shirt=boss?cloth:dye, upper=group(man,0,.86,0), headRoot=group(upper,0,.585,-.047);
  for(const s of [-1,1]) {
    const foot=boot(s), x=foot.x, z=foot.z+.05;
    ell(legs,[x,.073,z-.058],[.069,.068,.152],shoes);
    legs.box(V(x,.021,z-.05),V(.13,.038,.255),m(0x242322));
    limb(legs,[x,.09,z],[x,.44,z-.03],.056,.082,pants);
    limb(legs,[x,.45,z-.03],[.09*s,.87,0],.084,.106,pants);
    ell(legs,[x,.45,z-.03],[.082,.097,.088],pants);
    limb(legs,[x,.136,z],[x,.18,z],.067,.075,indigo);
    const a=[.179*s,.441,0],e=[s*.255,.20,-.103], w=[s*.153,.115,-.343];
    ell(torso,a,[.084,.084,.097],shirt); limb(torso,a,e,.087,.072,shirt);
    ell(torso,e,[.073,.08,.085],shirt);
    limb(torso,e,w,.061,.038,skin); limb(torso,e,[s*.23,.167,-.18],.08,.075,towel);
    ell(torso,w,[.053,.045,.093],skin,q(.4,0,0));
    // 交叉的肩帶貼住背和腰，末端縫在前片。扣眼壓在兩條帶子的交點上。
    const strap=boss?m(0x67422c):towel;
    const line=[V(s*.123,.222,-.155),V(s*.162,.455,-.103),V(s*.141,.513,.021),
      V(s*.117,.457,.088),V(0,.311,.15+(s>0?.007:0)),V(-s*.145,.11,.109),V(-s*.179,.077,.025)];
    torso.curve(line,.016,strap,19,7);
    ell(torso,[s*.147,.111,.115],[.017,.019,.011],m(0xc58d49));
    if(s>0)ell(torso,[.005,.31,.162],[.03,.03,.01],m(0xb78245));
    for(let j=0;j<3;j++) limb(legs,[x-.043,.128-j*.009,z-.04-j*.026],[x+.043,.128-j*.009,z-.04-j*.026],.005,.005,m(0x94714e));

    ell(head,[.092*s,.079,0],[.018,.037,.023],skin);
  }
  ell(legs,[0,.852,0],[.205,.159,.132],pants);
  ell(torso,[0,.30,0],[.222,.25,.144],shirt);
  limb(torso,[0,.023,0],[0,.33,0],.15,.154,shirt);
  ell(torso,[0,.055,0],[.202,.146,.14],shirt);
  ell(torso,[0,.069,.006],[.205,.049,.154],boss?indigo:towel);
  torso.box(V(0,-.056,-.141),V(.328,.55,.046),boss?indigo:m(0xe4ba80),q(.058,0,0));
  ell(torso,[0,.459,-.01],[.214,.072,.13],shirt);
  limb(torso,[0,.486,0],[0,.61,-.044],.075,.068,skin);
  ell(torso,[0,.499,.01],[.12,.035,.098],towel);
  // 頭只做輪廓，髮際、帽簷和耳朵交代方向。
  ell(head,[0,.084,-.012],[.099,.144,.109],skin);
  ell(head,[0,.132,.029],[.108,.122,.11],hair);
  if(boss) {
    for (let i=0; i<4; i++) limb(head,[0,.136+i*.024,0],[0,.17+i*.024,0],.27-i*.042,.222-i*.042,m(i%2?0xbf9451:0xd6ab66));
    ell(head,[0,.239,.004],[.129,.06,.122],m(0xb38446));
    ell(head,[0,.16,0],[.271,.019,.274],m(0xae7438));
    limb(head,[0,.219,.0],[0,.244,0],.153,.135,indigo);
  } else {
    ell(head,[0,.124,.123],[.079,.083,.107],hair);
    ell(head,[0,.192,.02],[.122,.085,.146],towel);
    ell(head,[0,.134,.136],[.064,.09,.043],dye);
    for(const k of [-1,1]) limb(head,[0,.111,.137],[k*.063,-.037,.198],.03,.019,towel);
    // 陶缸邊的竹籃
    const C=m(0xbd8d52);
    limb(torso,[0,-.125,-.375],[0,.062,-.375],.139,.209,C);
    for(let j=0;j<6;j++) limb(torso,[0,-.12+j*.035,-.375],[0,-.106+j*.035,-.375],.149+j*.014,.151+j*.014,m(0x80512e));
    for(let i=0;i<7;i++) ell(torso,[Math.cos(i)*.105,.064,Math.sin(i)*.105-.37],[.068,.054,.061],m(i%2?0x92a946:0xdd9639));
  }
  add(legs,man);add(torso,upper);add(head,headRoot);
  return (t,scene,insert,turnIn=0) => {
    man.rotation.y=w.yaw+turnIn*1.6;
    // 特寫只拍桌面。在屋簷外的下一鏡才安排人站到桌邊。
    man.visible=!insert;
    if(insert)return;
    const working = Math.sin(t*(boss?2.3:1.4));
    const turn = scene && boss ? smooth(4.4,5.8,t)*(1-smooth(7.9,8.5,t)) : 0;
    headRoot.rotation.y = (boss?.21:-.3) + Math.sin(t*.81)*.16 + turn*.93;
    headRoot.rotation.x = -.21+.06*working+.21*turn;
    upper.rotation.x = -.137+(boss?.048*working:.026*Math.cos(.7*t))+.075*turn;
    upper.rotation.y = boss ? .05*working + .22*turn : .31*Math.sin(.75*t);
  };
}
// 鏡頭切到後架，收緊綁住種子袋的扁帶。手套抓著帶尾，扣環固定在袋子邊。
function bind(add,load) {
  const grip=group(load,0,0,0), sleeve=group(grip,0,0,0), rope=group(grip,0,0,0);
  const b=new Builder(), cord=new Builder(), buckle=new Builder();
  const glove=m(0xa68b5f,.97), sole=m(0x604b36), webbing=m(0x573c27);
  limb(b,[-.125,.036,-.024],[-.69,.244,-.25],.056,.125,cloth);
  limb(b,[-.104,.029,-.016],[-.156,.046,-.038],.067,.075,indigo);
  limb(b,[-.047,.022,0],[-.132,.03,-.022],.044,.053,glove);
  limb(b,[-.108,.031,-.018],[-.113,.033,-.02],.0675,.069,m(0xb5b288));
  limb(b,[-.147,.043,-.034],[-.150,.044,-.035],.076,.076,m(0x51777b));
  ell(b,[-.134,.048,.039],[.012,.012,.007],m(0xab763c,.47),q(0,.34,0));
  ell(b,[-.033,.009,0],[.058,.04,.057],glove);
  ell(b,[-.049,.034,.023],[.031,.011,.017],sole,q(.1,0,.02));
  for(let i=0;i<4;i++) {
    const z=-.038+i*.024,h=-.003+Math.sin(i)*.007;
    limb(b,[-.01,h,z],[.022,h-.01,z],.014,.013,glove);
    ell(b,[.019,h-.015,z],[.014,.016,.013],glove);
    limb(b,[.025,h-.012,z],[.003,h-.027,z],.012,.009,sole);
  }
  ell(b,[-.005,.015,.04],[.041,.017,.016],glove,q(0,.57,-.34));
  cord.box(V(.5,0,0),V(1,.006,.023),webbing);
  for(const s of [-1,1]) cord.box(V(.5,-.0033,s*.009),V(1,.001,.0012),m(0xd9b684));
  for(let i=0;i<19;i++)cord.box(V(.022+i*.052,-.0031,.006),V(.021,.001,.00092),m(0xdfaf78));
  const o=V(-.131,.181,.105);
  for (const k of [-1,1]) {
    buckle.box(o.clone().add(V(k*.018,0,0)),V(.005,.005,.042),m(0xcdab66,.4));
    buckle.box(o.clone().add(V(0,0,.018*k)),V(.04,.006,.006),m(0xc09b58,.4));
  }
  buckle.curve([V(.122,.036,.105),V(.106,.143,.105),V(.038,.185,.105),o,V(-.144,.044,.105),V(-.13,0,.105)],.010,webbing,26,8);
  add(b,sleeve);add(cord,rope);add(buckle,grip);
  const v=V(1,0,0);
  return t => {
    grip.visible = t>=8.99 && t<13.7;
    if (!grip.visible) return;
    const k = smooth(9.32,10.5,t) + .23*smooth(11.25,11.85,t), release = smooth(12,13.55,t);
    const d=V(-.053-.154*k,.001+.12*k,.036*k+.01).lerp(V(-.03,-.144,.07),release);
    sleeve.position.copy(o).add(d).add(V(-release*.62,release*.28,release*.05));
    sleeve.rotation.z = .16-.31*k;
    rope.position.copy(o); rope.scale.x=d.length(); rope.quaternion.setFromUnitVectors(v,d.normalize());
  };
}
export function villagers(g,root) {
  const add = (b,o) => g.story.world.add(b.build(),o,g.story.cargo.M.seed.m.material);
  const boss=person(add,root,true), aunt=person(add,root,false), tie=bind(add,g.story.cargo.load);
  const scoop=group(root,-2.96,HOUSE.h+.2,.98), dip=new Builder();
  ell(dip,[0,0,0],[.096,.06,.09],m(0xbc8547));
  limb(dip,[0,0,0],[-.36,.26,.04],.023,.018,m(0x86542a));
  add(dip,scoop);
  const bags=[.44,.91].map(z=>{
    const sack=group(root,-4.32,HOUSE.h,z), rim=group(sack,0,0,0);
    const cloth=new Builder(), edge=new Builder();
    limb(cloth,[0,0,0],[0,.51,0],.19,.15,m(0xb09263));
    ell(cloth,[0,.51,0],[.15,.018,.15],m(0x4d3220));
    for(let i=0;i<3;i++)limb(edge,[0,i*.032,0],[0,i*.032+.035,0],.17,.164,m(i===1?0xb89c70:0xddbf88));
    add(cloth,sack);add(edge,rim);
    return {sack,rim};
  });
  return (t,scene,insert) => {
    const {sc,lines,dl}=g.story, night=sc?.kind==='rain', f=sc?.t||0;
    boss(t,scene,insert);
    aunt(t,scene,insert,night && dl.n===3?smooth(7.6,9.3,f):0);
    tie(scene?t:-1);
    const a=dl.st==='order' && lines?.said===0?lines.t:20;
    scoop.position.y=HOUSE.h+.18+(dl.n===0 && !scene ?
      .12*Math.cos((Math.min(.695,Math.max(.235,a))-.235)*Math.PI/.115) :
      dl.n===1 && !night ? .29*(1-smooth(11,12,a)):0);
    bags.forEach(({sack,rim},i)=>{
      sack.visible=dl.n>=2 || night && dl.n===1;
      const k=dl.n>=2?1:smooth(5+i,6.6+i,f);
      sack.scale.y=1.27-.27*k;
      rim.position.y=.504-.09*k;
      rim.scale.y=.12+.88*k;
    });
  };
}
