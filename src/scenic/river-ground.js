import {material} from './materials.js';

// 從共用材質取一份河濱專用的副本。找不到原段落就立即中止，避免默默退回舊畫面。
export function rework(source,from,to,code){
  const a=source.indexOf(from),b=source.indexOf(to,a);
  if(a<0||b<0)throw new Error('河濱材質找不到段落：'+from);
  if(source.indexOf(from,a+1)>=0)throw new Error('河濱材質的段落不只一處：'+from);
  return source.slice(0,a)+code+source.slice(b);
}

// 近樹的樹皮沿用共用材質。低角度日光掃過圓柱的明暗交界時，陰影圖的格子會露出來，
// 這裡把取樣點沿法線推出，並在背光前先柔和收暗。
export function mendBark(group){
  const from='csm(vW,g,d)',done=new Set();
  group.traverse(mesh=>{
    const m=mesh.material;
    if(!m?.fragmentShader?.includes(from)||done.has(m))return;
    done.add(m);
    m.fragmentShader=m.fragmentShader.replace(from,
      '(csm(vW+g*(.05+.0018*d)+.07*uSunDir,g,d)*smoothstep(.05,.36,dot(g,uSunDir)))');
  });
  if(!done.size)throw new Error('河濱找不到近樹的樹皮材質');
}

// 坡上第二排樹的樹冠。近處由兩層錯疊的小葉構成葉隙與明暗，遠處沿用共用材質的大塊枝葉。
export function crownMaterial(){
  const m=material('CROWN');
  m.fragmentShader=rework(m.fragmentShader,'float mask=canopy(vW);','#elif defined(SOIL)',`
    float mask=canopy(vW);
    float near=1.-smoothstep(24.,50.,dist);
    float cover=.5,tone=.5;
    vec2 tilt=vec2(0.);
    if(near>0.){
      vec3 side=abs(normalize(vN));
      vec2 face=side.y>max(side.x,side.z)?vW.xz:side.x>side.z?vW.zy:vW.xy;
      cover=0.;tone=.2;
      for(int i=0;i<2;i++){
        vec2 q=(i==0?face:mat2(.71,.70,-.70,.71)*face)*(3.4+1.5*float(i))+.35*speck.rg;
        vec2 cell=mod(floor(q),289.),f=fract(q)-.5;
        float id=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
        float a=id*6.283,c=cos(a),s=sin(a);
        vec2 r=vec2(c*f.x-s*f.y,s*f.x+c*f.y);
        // 葉身中段最寬，兩端收尖。
        float leaf=1.-smoothstep(.72,1.,abs(r.y)/(.27*(1.-3.6*r.x*r.x)+.001));
        leaf*=step(abs(r.x),.5);
        if(leaf>cover*.8){
          cover=max(cover,leaf);
          tone=mix(tone,.42+.58*fract(id*7.31)-.16*smoothstep(.03,0.,abs(r.y)),leaf);
          tilt=vec2(c,s)*(fract(id*3.7)-.5);
        }
      }
    }
    if(mask+near*(.085*cover-.05)<.466)discard;
    n=normalize(n+mix(1.55,.7,near)*(speck-.5)+near*vec3(tilt.x,.2*cover,tilt.y)*.9);
    col*=(.46+1.42*mask)*mix(1.,.38+1.02*tone,near);
    rough=.95;
  `);
  return m;
}

// 河濱的烤漆鋼件。斜看時映出黃昏天光，深色管件有少量鏽斑和掉漆，淺色牌面保持乾淨。
export function ironMaterial(){
  const m=material('IRON');
  m.fragmentShader=rework(m.fragmentShader,'rough=.43;','#elif defined(WOOD)',`
    rough=.43;
    col*=.87+.26*grain;
    vec3 gaze=normalize(vW-uCam),ray=reflect(gaze,n);
    float dark=1.-smoothstep(.05,.16,dot(col,vec3(.33)));
    float close=1.-smoothstep(9.,26.,dist);
    if(close*dark>0.){
      float scab=texture(tN,(vW.xz+vW.y*vec2(.73,-.41))*.83).r*.62+speck.g*.38;
      // 只鏽在中性灰的管件上，有顏色的牌面和車架不受影響。
      float hue=max(col.r,max(col.g,col.b))-min(col.r,min(col.g,col.b));
      float rust=smoothstep(.6,.72,scab)*dark*close*(1.-smoothstep(.023,.034,hue));
      col=mix(col,vec3(.135,.062,.028)*(.55+.9*speck.r),rust*.75);
      rough=mix(rough,.9,rust);
    }
    float glance=.11+.8*pow(1.-clamp(abs(dot(n,gaze)),0.,1.),3.);
    // 遠處的細管一個像素就跨過大半圈，輪廓的反光會斷成白點，依法線的變化率收弱並提高粗糙度。
    float thin=smoothstep(.12,.6,length(fwidth(vN)));
    glance*=1.-.85*thin;
    rough=mix(rough,.85,thin);
    // 漆面不是鏡子，正對落日的那一小片天空要壓低，遠處的面板才不會整塊發白。
    vec3 sheen=skyAt(normalize(vec3(ray.x,abs(ray.y)+.05,ray.z)));
    sheen/=1.+.9*max(sheen.r,max(sheen.g,sheen.b));
    emit+=sheen*glance*(1.-.7*smoothstep(25.,60.,dist))*smoothstep(-.35,.15,ray.y)*(1.-rough)*mix(.22,.95,dark);
  `);
  return m;
}

// 對岸樹叢。隔著河看，重點在碎開的輪廓、冠層的團塊和底部的陰影。
export function scrubMaterial(){
  const m=material('SCRUB');
  m.fragmentShader=rework(m.fragmentShader,'vec3 brush=','#elif defined(FOREST_RIDGE)',`
    vec3 brush=texture(tN,vW.xz*.081+vW.y*.05).rgb;
    vec2 face=vec2(vW.x+.43*vW.z,vW.y-.21*vW.z);
    vec3 clump=texture(tN,face*.115+.05*brush.rg).rgb;
    vec3 twig=texture(tN,face*vec2(.43,.47)+.07*clump.gb).rgb;
    float gaps=canopy(vW);
    // 側向的表面靠近輪廓，枝葉較疏，邊緣不再是一條平滑的弧線。
    float rim=1.-abs(dot(normalize(vN),normalize(uCam-vW)));
    if(gaps+.62*(twig.g-.5)+.3*(clump.r-.5)<.36+.17*smoothstep(.42,.92,rim))discard;
    float lobe=smoothstep(.33,.66,clump.r*.6+twig.b*.4);
    col*=(.31+brush.b*.63+gaps*.75)*mix(.5,1.3,lobe);
    col=mix(col,col*vec3(1.16,1.05,.72),smoothstep(.5,.7,brush.g));
    n=normalize(n+(speck-.5)*.8+(clump-.5)*1.7+(twig-.5)*1.1);
  `);
  return m;
}

// 路旁的混凝土與石塊。立面有雨水垂痕，貼地處留泥漬和青苔，頂面積灰。
export function stoneMaterial(){
  const m=material('ROCK');
  let vs=m.vertexShader;
  // 由頂點帶出離底面的實際高度，沿著底邊長青苔。
  // 里程碑、平台和擋牆由較矮的石塊疊成，看不出哪一塊落地，所以只算欄杆與路燈的整塊基座。
  vs=rework(vs,'out vec3 vColor,vW,vN;','void main(){','out vec3 vColor,vW,vN;\nout float vFoot;\n');
  vs=rework(vs,'vColor=tint;','#ifdef ICE_SHEET','vColor=tint;\n  vFoot=1.;\n  ');
  vs=rework(vs,'n=m*(n/vec3(','#ifdef USE_INSTANCING_COLOR','vFoot=length(m[1])>.388?(position.y+.5)*length(m[1]):1.;\n    n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));\n    ');
  m.vertexShader=vs;
  m.fragmentShader=rework('in float vFoot;\n'+m.fragmentShader,'float wet=1.-smoothstep(.3,1.75,vW.y+speck.r*.65);','#elif defined(TIMBER)',`
    float wet=1.-smoothstep(.3,1.75,vW.y+speck.r*.65);
    col*=1.-wet*.39;
    rough-=wet*.46;
    float detail=1.-smoothstep(12.,34.,dist);
    if(detail>0.){
      float wall=1.-smoothstep(.35,.8,abs(n.y));
      float run=vW.x*.73+vW.z*.69;
      float drip=texture(tN,vec2(run*.47+.014*speck.r,vW.y*.035)).r*.68+texture(tN,vec2(run*1.7,vW.y*.12)).r*.32;
      // 雜訊圖每一單位重複一次，倍率高了會在窄柱上疊成一節一節，所以用細密的 a 通道配低倍率。
      float pores=texture(tN,(vW.xz+vW.y*vec2(.8,-.6))*.83).a;
      col*=1.+detail*wall*(.42*smoothstep(.3,.62,drip)-.44);
      col*=1.-detail*.09*smoothstep(.5,.8,pores);
      float foot=1.-smoothstep(.015,.1+.13*speck.r,vFoot);
      col=mix(col,vec3(.062,.068,.031)*(.5+.9*grain),foot*wall*detail*.74);
      n=normalize(n+(pores-.5)*.07*detail);
    }
  `);
  return m;
}

// 橋身混凝土。低角度的日光由河面反射上來，在樑底和橋墩映出緩慢流動的波光。
export function bridgeMaterial(){
  const m=material('BRIDGE');
  m.fragmentShader=rework(m.fragmentShader,'col*=1.-.29*(1.-smoothstep(.8,1.7,vW.y))','#elif defined(IRON)',`
    col*=1.-.29*(1.-smoothstep(.8,1.7,vW.y))*(.36+.64*stain);
    rough=.94;
    // 墩腳水線以上長一圈青苔，隨雨痕高低不齊。
    float moss=(1.-smoothstep(.5,1.15,vW.y+.9*(stain-.5)+.5*(speck.g-.5)))*(1.-abs(n.y));
    col=mix(col,vec3(.045,.058,.024)*(.6+.8*speck.r),moss*.7);
    float reachable=1.-smoothstep(45.,95.,dist);
    if(reachable>0.){
      // 陰影遮不到的反射光只照得到朝下的樑底，以及離水面不遠的墩身。
      float under=smoothstep(.6,.95,-n.y);
      float side=(1.-abs(n.y))*(1.-smoothstep(1.5,7.5,vW.y));
      vec2 p=under>.5?vW.xz*vec2(.115,.043):vec2(along*.05,vW.y*.115);
      vec2 warp=texture(tN,p*.31+vec2(.006,.009)*uTime).rg-.5;
      float a=texture(tN,p+.16*warp+vec2(.013,-.008)*uTime).r;
      float b=texture(tN,p*1.37-.13*warp.yx-vec2(.009,.012)*uTime).g;
      // 兩層起伏相交處聚成細亮的光紋。
      float web=1.-min(1.,abs(a-b)*4.6);
      web*=web*web*smoothstep(.3,.75,texture(tN,p*.37-vec2(.004,.006)*uTime).b);
      emit+=col*uSunCol*(.011+.026*web)*(under+.42*side)*reachable;
    }
  `);
  return m;
}

// 對岸樓房的立面。住宅有成列的陽台和淺色樓板，辦公樓有整層亮著的燈和直向分隔，外牆留雨痕。
export function facadeMaterial(){
  const m=material('TOWER');
  m.fragmentShader=rework(m.fragmentShader,'col*=1.-glass*.66;','emit+=landmark*',`
    float wall=facade*(1.-landmark);
    float home=wall*(1.-curtain);
    // 細部小於一個像素時退回平均值，遠處不閃動。
    float crisp=1.-smoothstep(.22,.62,max(size.x,size.y));
    float column=floor(vWindow.x)+floor(vBlock.y*3.);
    float bay=step(mod(column,4.),1.5);
    float slab=1.-smoothstep(.13-aa.y,.13+aa.y,cell.y);
    float rib=1.-smoothstep(.1-aa.x,.1+aa.x,cell.x);
    float soot=texture(tN,vec2((vW.x+vW.z)*.071+vBlock.y,vW.y*.011)).r;
    col*=1.+wall*(.52*soot-.3);
    col*=1.-glass*.66;
    col*=1.-home*bay*(1.-slab)*mix(.17,.44,crisp);
    col*=1.+home*slab*crisp*mix(.18,.75,bay);
    col*=1.+wall*curtain*rib*crisp*step(mod(column,3.),.5)*.8;
    // 窗玻璃映到落日旁的天空時保留金色，不讓整排窗戶變成白條。
    float peak=max(pane.r,max(pane.g,pane.b));
    pane*=mix(vec3(1.),vec3(1.,.78,.5),smoothstep(1.2,4.,peak))/(1.+.32*max(0.,peak-1.2));
    // 加班的樓層連成一排，兩端仍有熄燈的房間。
    float late=smoothstep(.6,.66,floorLight)*curtain*(1.-landmark);
    lit=max(lit,late*mix(smoothstep(.36,.44,room.g)*.5,.3,fade));
    inside=mix(inside,vec3(.6,.56,.43),late);
    emit=glass*(pane*(.085+.18*curtain)*(.65+.68*room.g)*(1.-.55*home*bay)+inside*lit*(.6+.75*room.b));
    `);
  return m;
}

// 堤坡草皮。近處有草莖與裸土，遠處收成大塊的明暗，不再沿單一方向拖出條紋。
export function bankMaterial(){
  const m=material('BANK');
  m.fragmentShader=rework(m.fragmentShader,'vec3 patchTone=','#elif defined(MORAINE)',`
    vec2 g=vW.xz;
    vec3 broad=texture(tN,g*.047+.016*speck.rg).rgb;
    vec3 clump=texture(tN,mat2(.8,.6,-.6,.8)*g*.33+.06*broad.xy).rgb;
    vec3 fine=texture(tN,mat2(.54,-.84,.84,.54)*g*1.73+.13*clump.rg).rgb;
    float stem=texture(tN,g*vec2(5.7,4.3)+.24*fine.rg).a;
    float near=1.-smoothstep(7.,31.,dist);
    float tufts=.43*clump.g+.25*broad.r+.32*mix(.5,fine.b,near);
    col*=mix(vec3(.36,.45,.23),vec3(1.38,1.23,.79),smoothstep(.31,.67,tufts));
    // 坡上混生的草種：偏冷的三葉草一片片長，乾草多在較高的疏處。
    float clover=smoothstep(.53,.6,broad.b*.7+clump.b*.3),dry=smoothstep(.55,.66,broad.r*.55+clump.r*.45);
    col*=mix(vec3(1.),vec3(.74,.93,1.12),clover*.8);
    col*=mix(vec3(1.),vec3(1.34,1.1,.86),dry*(1.-clover)*.7);
    col*=mix(1.,.43+1.12*stem,near*.82);
    // 低頭時看得到貼地的短草莖。兩層格子各放一根，方向不同，七公尺外交回平均色。
    float low=1.-smoothstep(2.6,7.,dist);
    if(low>0.){
      float lawn=0.;
      for(int i=0;i<2;i++){
        vec2 q=(i==0?g:mat2(.62,.78,-.78,.62)*g)*(15.+8.*float(i))+.45*fine.rb+2.6*clump.rb;
        vec2 cell=mod(floor(q),289.),f=fract(q)-.5;
        float id=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
        float a=(id-.5)*2.3,c=cos(a),s=sin(a);
        vec2 r=vec2(c*f.x-s*f.y,s*f.x+c*f.y);
        float line=(1.-smoothstep(.035,.12,abs(r.x+.4*r.y*r.y)))*(1.-smoothstep(.27,.46,abs(r.y)));
        lawn=max(lawn,line*fract(id*7.31)*step(.24,fract(id*31.7)));
      }
      // 草密處草莖明顯，薄草和裸土處逐漸看不見。
      col*=mix(1.,.86+.92*lawn,low*smoothstep(.3,.62,fine.g*.5+clump.g*.5));
    }
    // 人踩和樹蔭下的草皮較薄，露出帶砂的褐土。
    float bare=smoothstep(.565,.7,broad.g*.52+clump.r*.33+fine.g*.15);
    col=mix(col,vec3(.123,.092,.054)*(.45+.72*fine.r+.46*stem),bare*.72);
    // 靠近水線是壓實的濕泥。
    float wet=1.-smoothstep(.06,.92,vW.y+.5*(clump.b-.5));
    col=mix(col,vec3(.052,.044,.027)*(.6+.8*fine.b),wet*.8);
    n=normalize(n+.42*(clump-.5)+.56*near*(fine-.5));
    rough=mix(.91,.52,wet);
  `);
  return m;
}
