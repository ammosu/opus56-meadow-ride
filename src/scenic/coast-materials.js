import {material} from './materials.js';

// 海岸專用的表面。沿用共用材質的頂點與光照，只替換這條路線的著色段落，
// 其他三條路線取得的材質不變。
export const weepStep=3.2,weepStart=.8,weepHeight=.3;

function patch(kind,edits,helpers='',lane=true){
  const m=material(kind);
  if(lane)m.defines.LANE=1;
  let source=m.fragmentShader;
  for(const [from,to] of edits){
    if(source.split(from).length!==2)throw new Error('海岸材質無法銜接 '+kind);
    source=source.replace(from,()=>to);
  }
  m.fragmentShader=source.replace('void main(){',()=>helpers+'\nvoid main(){');
  m.needsUpdate=true;
  return m;
}
function block(source,start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a);
  if(a<0||b<0)throw new Error('找不到海岸材質段落 '+start);
  return source.slice(a+start.length,b);
}

// 亂石砌面。第一輪找最近的石心，第二輪量到相鄰石塊的砌縫，縫寬不隨石塊大小改變。
const rubble=`
  void rubble(vec2 p,out ivec2 id,out float edge,out vec2 rel){
    ivec2 base=ivec2(floor(p)),near=ivec2(0);
    vec2 f=fract(p);
    float best=9.;
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
      ivec2 o=ivec2(x,y);
      vec2 r=vec2(o)+.15+.7*h4i(base+o).xy-f;
      float d=dot(r,r);
      if(d<best){best=d;near=o;rel=r;}
    }
    edge=9.;
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
      ivec2 o=near+ivec2(x,y);
      if(o==near)continue;
      vec2 r=vec2(o)+.15+.7*h4i(base+o).xy-f;
      edge=min(edge,dot(.5*(rel+r),normalize(r-rel)));
    }
    id=base+near;
  }`;

// 遠處岩壁用的簡式：一輪找出最近與次近的石心，縫的位置幾乎相同，編譯快一半。
const boulders=`
  void rubble(vec2 p,out ivec2 id,out float edge,out vec2 rel){
    ivec2 base=ivec2(floor(p)),near=ivec2(0);
    vec2 f=fract(p),other=vec2(9.);
    float best=9.,next=9.;
    rel=vec2(9.);
    for(int k=0;k<9;k++){
      ivec2 o=ivec2(k%3-1,k/3-1);
      vec2 r=vec2(o)+.15+.7*h4i(base+o).xy-f;
      float d=dot(r,r);
      if(d<best){next=best;other=rel;best=d;near=o;rel=r;}
      else if(d<next){next=d;other=r;}
    }
    edge=dot(.5*(rel+other),normalize(other-rel));
    id=base+near;
  }`;

const masonry=`
    float cap=smoothstep(.945,.956,vLane.z);
    // 共用雜訊把高度併進水平座標，在直立面上會拉成斜絲，看起來像絨毛。
    // 牆面改用里程與高度、頂面用世界平面重新取樣。
    vec2 skin=abs(vN.y)>.6?vW.xz:vec2(vLane.x,vW.y);
    speck=texture(tN,skin*.83).xyz;
    grain=texture(tN,skin*2.3+.17).a;
    vec2 bend=texture(tN,vLane.xy*vec2(.31,.44)).rg-.5;
    // 石塊橫向較長，層高隨里程起伏，不讓砌縫連成水平直線。
    vec2 face=vec2(vLane.x*2.05,vLane.y*3.35+.42*sin(vLane.x*.83))+.34*bend;
    ivec2 id;float edge;vec2 rel;
    rubble(face,id,edge,rel);
    vec4 stone=h4i(id+ivec2(31,7));
    float px=length(fwidth(face)),far=smoothstep(.16,.62,px);
    float joint=(1.-smoothstep(.028,.082+px,edge+.05*(grain-.5)))*(1.-far);
    float bulge=1.-smoothstep(.04,.31,edge);
    vec3 wear=texture(tN,vLane.xy*vec2(.19,.11)).rgb;
    vec3 chip=texture(tN,vLane.xy*vec2(1.7,2.6)+stone.xy*7.).rgb;
    vec3 grey=mix(vec3(.17,.172,.165),vec3(.335,.32,.285),stone.x);
    grey=mix(grey,vec3(.285,.222,.158),step(.77,stone.y)*.72);
    grey=mix(grey,vec3(.118,.128,.137),step(.8,stone.z)*.7);
    col=mix(grey,vec3(.255,.247,.225),far*.55)*(.47+.5*chip.r+.32*grain+.3*speck.g);
    // 砌面微凸，石塊的上緣受光、下緣落在自己的暗面。
    vec3 along=normalize(vec3(-1.,0.,0.)-n*dot(n,vec3(-1.,0.,0.)));
    vec3 tilt=along*(stone.x-.5)+vec3(0.,1.,0.)*(stone.w-.5);
    n=normalize(n+(1.-far)*(tilt*.44-(along*rel.x*1.15+vec3(0.,rel.y*1.35,0.))*bulge)
      +(chip-.5)*.5*(1.-.6*far)+(speck-.5)*.22);
    vec3 mortar=vec3(.172,.16,.134)*(.5+.75*grain);
    col=mix(col,mortar,joint*.86);
    // 洩水孔下的水痕與鈣華，位置和管口使用同一組里程。
    float weep=abs(mod(vLane.x-${weepStart}+${weepStep/2},${weepStep})-${weepStep/2});
    float drip=1.-smoothstep(.025,.125,weep+.09*(wear.g-.5)-.06*(${weepHeight}-vLane.y));
    drip*=smoothstep(${weepHeight+.02},${weepHeight-.05},vLane.y);
    col=mix(col,vec3(.062,.056,.042)*(.6+.8*grain),drip*.72);
    float damp=1.-smoothstep(.02,.5,vLane.y+.32*(wear.r-.5));
    float moss=smoothstep(.55,.73,wear.r*.68+.24*speck.g+.2*damp+.07*joint+.12*drip);
    vec3 green=mix(vec3(.05,.068,.021),vec3(.128,.142,.045),chip.g)*(.45+.95*grain);
    col=mix(col,green,moss*(1.-cap)*.8);
    // 灰白的海岸地衣，只長在日照較久的上半面。
    float lichen=smoothstep(.6,.78,chip.b*.42+wear.b*.44+.2*smoothstep(.35,.95,vLane.y));
    col=mix(col,vec3(.36,.355,.3)*(.78+.24*grain),lichen*(1.-moss)*(1.-cap)*.34);
    col*=1.-.38*damp;
    // 壓頂分塊打鑿，接縫不等距，邊緣有缺角和鹽白。
    float slot=vLane.x/1.15,near=floor(slot+.5),gap=9.,slab=floor(slot);
    for(float j=near-1.;j<near+1.5;j++){
      float seam=j+.19*sin(j*2.4);
      gap=min(gap,abs(slot-seam)*1.15);
      if(j==near)slab=slot<seam?j-1.:j;
    }
    vec4 tone=h4i(ivec2(int(slab),53));
    float capJoint=1.-smoothstep(.008,.024+fwidth(vLane.x),gap+.012*(grain-.5));
    vec3 coping=mix(vec3(.232,.226,.208),vec3(.365,.35,.312),tone.x)*(.4+.52*speck.g+.5*grain+.25*wear.b);
    coping=mix(coping,vec3(.112,.123,.052)*(.5+grain),smoothstep(.56,.74,wear.r+.3*(speck.r-.5))*.6);
    // 頂面高度固定，鑿點與斑紋改取世界平面，才不會沿牆寬拉成條紋。
    vec3 pit=texture(tN,skin*1.9).rgb,patina=texture(tN,skin*.52+.3).rgb;
    coping*=.5+.62*pit.g+.42*patina.r;
    coping=mix(coping,vec3(.395,.385,.32)*(.7+.4*pit.b),smoothstep(.54,.64,patina.b*.62+pit.r*.38)*.5);
    coping=mix(coping,vec3(.088,.086,.074)*(.6+.8*pit.b),smoothstep(.56,.68,patina.g*.7+pit.b*.3)*.55);
    n=normalize(n+cap*((pit-.5)*.62+(patina-.5)*.3)*(1.-.7*far));
    coping*=1.-.7*capJoint*(1.-smoothstep(9.,34.,dist));
    col=mix(col,coping,cap);
    col*=1.-.46*exp(-abs(.934-vLane.z)*42.);
    rough=.9;
  `;

// 路肩由貼近漆線的砂礫，過渡到矮草與坡下的礫石。遠處留下大塊草色。
const verge=`
    float side=abs(vLane.y)-vLane.z;
    vec3 field=texture(tN,ground*.041).rgb;
    vec3 patchy=texture(tN,ground*.19+.05*field.rg).rgb;
    vec2 lay=mat2(.8,.6,-.6,.8)*ground+.35*patchy.rg;
    float closeUp=1.-smoothstep(5.,19.,dist);
    // 倒伏的草稈只在近處有方向，中遠距離改取不分方向的草墩。
    vec3 thatch=mix(texture(tN,lay*.83).rgb,texture(tN,lay*vec2(5.2,1.25)).rgb,closeUp);
    float dry=smoothstep(.3,.68,field.g*.48+patchy.r*.52);
    vec3 stem=texture(tN,lay.yx*vec2(3.1,9.4)+.2*patchy.rb).rgb;
    vec3 fresh=mix(vec3(.047,.066,.017),vec3(.099,.118,.033),patchy.b);
    vec3 straw=mix(vec3(.142,.12,.047),vec3(.262,.215,.108),thatch.r);
    vec3 turf=mix(fresh,straw,smoothstep(.2,.95,dry*.8+.55*closeUp*(stem.g-.42)));
    // 近看有倒伏草稈和叢間陰影，遠處收成平均的草色。
    turf*=.36+.6*mix(.5,thatch.g,closeUp)+.4*grain+.28*speck.g;
    turf*=mix(1.,.5+.78*smoothstep(.36,.6,stem.r),closeUp*.8);
    if(vLane.y>0.){
      // 東岸常見的灰黑砂混著淡色礫石，沿路肩寬窄不一。
      float sandy=1.-smoothstep(.16,.86,side+1.25*(patchy.g-.5)+.32*(speck.r-.5));
      float pocket=smoothstep(.6,.72,patchy.r*.55+field.b*.45)*(1.-smoothstep(1.,4.2,side));
      sandy=max(sandy*.92,pocket*.8);
      vec3 sand=mix(vec3(.118,.108,.089),vec3(.262,.231,.177),patchy.b*.55+.45*speck.g)*(.56+.76*grain);
      if(dist<13.)sand=mix(sand,cobble(sand,vW.xz,.046,.4),1.-smoothstep(7.,13.,dist));
      turf=mix(turf,sand,sandy);
    }else{
      // 樹下的落葉與裸土，靠擋牆的一側比較潮。
      // 坡面陡，改以里程和斜長取樣，草屑與落葉不沿坡向拉成長條。
      vec2 run=ground;
      vec3 mat=texture(tN,run*.62+.12*field.rg).rgb,bits=texture(tN,run*2.7).rgb,dust=texture(tN,run*6.1+.2).rgb;
      float shadeSoil=smoothstep(.44,.6,mat.g*.55+field.r*.25+bits.r*.2);
      vec3 humus=mix(vec3(.047,.034,.02),vec3(.15,.1,.05),bits.b)*(.5+.9*dust.g);
      float leaf=smoothstep(.64,.7,dust.r*.6+bits.g*.4)*closeUp;
      humus=mix(humus,mix(vec3(.24,.15,.062),vec3(.17,.155,.06),mat.r),leaf*.75);
      vec3 low=mix(vec3(.04,.06,.017),vec3(.108,.132,.036),smoothstep(.34,.66,bits.g*.6+mat.b*.4))*(.5+.95*dust.b);
      turf=mix(low,humus,shadeSoil*.86);
      thatch=mix(thatch,bits*.5+dust*.5,.85);
    }
    col=mix(turf,col,smoothstep(.12,.6,bare));
    col*=mix(1.,.61+.51*outcrop.r+.25*schist.g,.5);
    if(vLane.y<0.&&bare>.05){
      // 露岩以斜傾的層面為底，節理切成大小不一的塊，剝落處露出較暖的新鮮面。
      vec2 face=vec2(vLane.x+.34*vW.y,vW.y*1.25-.22*vLane.x);
      vec3 big=texture(tN,face*vec2(.13,.21)).rgb,mid=texture(tN,face*vec2(.47,.83)+.1*big.xy).rgb;
      vec3 grit=texture(tN,face*vec2(2.1,3.3)).rgb;
      float joint=min(abs(big.r-.5),abs(mid.g-.5)*.8);
      float seam=(1.-smoothstep(.004,.026,joint))*(1.-smoothstep(14.,38.,dist));
      vec3 rock=mix(vec3(.066,.069,.07),vec3(.178,.162,.132),smoothstep(.34,.66,mid.r*.6+big.b*.4));
      rock=mix(rock,vec3(.205,.152,.096),smoothstep(.57,.7,big.g*.55+mid.b*.45)*.55);
      rock*=(.58+.86*grit.g+.6*mid.g)*(1.-.58*seam);
      float mossed=smoothstep(.5,.66,big.b*.45+grit.r*.25+mid.r*.3)*smoothstep(.1,.6,n.y);
      rock=mix(rock,vec3(.062,.082,.026)*(.5+grit.b),mossed*.7);
      float open=smoothstep(.2,.7,bare);
      col=mix(col,rock,open*.85);
      n=normalize(n+open*((mid-.5)*.95+(grit-.5)*.5*closeUp));
    }
    // 中景山坡是次生林與芒草交錯。近看的草屑在遠處會併成規則短劃，像鋪了毯子，改畫樹冠團塊。
    float wooded=vLane.y<-9.?smoothstep(38.,95.,dist)*smoothstep(9.,17.,-vLane.y):0.;
    if(wooded>0.){
      // 騎乘時幾乎都沿路看坡，里程方向被透視壓窄，紋理放寬三倍才不會拉成順坡的長條。
      vec2 hill=ground*vec2(.29,1.24);
      vec3 stand=texture(tN,hill*.021+.4).rgb,crowns=texture(tN,hill*.04+.08*stand.rg).rgb,boughs=texture(tN,hill*.13+.2).rgb;
      float mass=crowns.g*.62+boughs.r*.38,lit=smoothstep(.36,.62,mass);
      vec3 grove=mix(vec3(.038,.064,.02),vec3(.088,.122,.032),smoothstep(.38,.62,stand.g*.6+crowns.b*.4));
      grove*=.42+1.02*lit;
      // 稜線與崩塌舊痕留著淺色的芒草，林緣參差。
      float open=smoothstep(.55,.66,stand.r*.62+crowns.r*.38);
      grove=mix(grove,vec3(.165,.158,.062)*(.6+.75*boughs.g),open*.7);
      col=mix(col,grove,wooded*(1.-.55*smoothstep(.45,.9,bare)));
      n=normalize(n+wooded*((crowns-.5)*1.25*(1.-.6*open)+(boughs-.5)*.7));
    }
    n=normalize(n+(1.-bare)*closeUp*((thatch-.5)*.62+(patchy-.5)*.3));`;

// 岬角由潮線往上分層：濕黑礁盤、灰褐岩壁、耐鹽的黃綠草帶、山腰灌叢，稜線轉成迎風枯草。
const cliff=`
    float green=smoothstep(.025,.075,vColor.g-vColor.b);
    // 依坡面朝向選水平軸。固定斜投影遇到平行的岩壁，會把岩塊拉成流水般的長紋。
    // 換軸處座標不連續，自動導數會選錯貼圖層級，留下一串亮點。
    // 三種投影都是世界座標的線性組合，梯度用同一組係數直接算出。
    // 岬角多是四十到六十度的斜坡，方位也不對齊座標軸。每六十度取一個方位、沿坡傾三十度，
    // 立面到緩坡的伸長都在一成五左右。交界以雜訊打散，不留一條直線。
    vec3 faceUp=vN.y<0.?-vN:vN;
    float turn=1.0472*floor(atan(faceUp.z,faceUp.x)*.9549+.5+.5*(texture(tN,vW.xz*.043).g-.5));
    float cosT=cos(turn),sinT=sin(turn),joints=.021;
    vec3 across=vec3(-sinT,0.,cosT),rise=vec3(-.5*cosT,.866,-.5*sinT);
    float reachAlong=dot(across,vW)+37.*turn,upward=dot(rise,vW);
    vec2 wall=vec2(reachAlong-.24*upward,.75*upward+.22*reachAlong);
    vec3 stepX=dFdx(vW),stepY=dFdy(vW);
    mat3x2 lean=mat3x2(across.x-.24*rise.x,.75*rise.x+.22*across.x,
      across.y-.24*rise.y,.75*rise.y+.22*across.y,across.z-.24*rise.z,.75*rise.z+.22*across.z);
    vec2 wallX=lean*stepX,wallY=lean*stepY;
    #define FACE(k,o) textureGrad(tN,wall*k+o,wallX*k,wallY*k)
    vec3 ridges=FACE(vec2(.011,.009),0.).rab;
    float remote=smoothstep(110.,430.,dist);
    // 權重收銳，斜面只留一兩個投影。三向平均會把岩塊糊成流紋。
    // 三軸各仰三十五度、相隔一百二十度。第一軸朝向車道與來車方向之間，正對騎乘時看得到的坡面。
    const mat3 tripod=mat3(.4082,-.8165,.4082, .5774,.5774,.5774, .7071,0.,-.7071);
    vec3 q=tripod*n,cube=tripod*vW;
    q*=q;q*=q*q;q/=q.x+q.y+q.z;
    #define LAYER(k) (texture(tN,cube.zy*k).rgb*q.x+texture(tN,cube.xz*k).rgb*q.y+texture(tN,cube.xy*k).rgb*q.z)
    // 五十公尺外先收斂這層深淺，否則混色在大片岩壁上連成斜流的紋路。
    vec3 shale=mix(LAYER(.079).brg,vec3(.5),max(.65*remote,.55*smoothstep(35.,80.,dist)));
    float bed=texture(tN,vec2(.0047*(vW.x-vW.z),(vW.y+.24*vW.x-.15*vW.z+5.*ridges.g)*.061)).g;
    vec3 stone=mix(vec3(.03,.034,.042),vec3(.172,.15,.112),shale.g*.55+bed*.5);
    stone*=(.24+.95*ridges.b+.5*shale.r+.2*speck.r)*(.54+.56*smoothstep(.25,.59,ridges.g+.28*(shale.b-.5)));
    vec3 stand=LAYER(.0105),clump=LAYER(.049),tuft=LAYER(.21);
    // 草緣順著岩縫伸縮，不沿著地形三角面切成平滑的弧線。
    green=smoothstep(.028,.07,vColor.g-vColor.b+.085*(clump.g-.5)+.06*(tuft.b-.5));
    float height=vW.y+15.*(stand.g-.5)+6.*(clump.r-.5);
    float thicket=smoothstep(.54,.42,stand.r*.56+clump.g*.44);
    vec3 heath=mix(vec3(.088,.117,.028),vec3(.03,.053,.017),thicket);
    heath=mix(heath,vec3(.142,.146,.047),smoothstep(17.,7.,height)*.8);
    float windswept=smoothstep(.45,.63,stand.b*.46+clump.r*.3+.24*smoothstep(12.,52.,height));
    heath=mix(heath,vec3(.198,.17,.077),windswept*(1.-.75*thicket)*.76);
    heath*=.4+.72*tuft.g+.42*clump.b;
    // 草叢墩與零星矮灌。近岬看得到一墩一墩的起伏，遠處收回平均值，不閃爍。
    vec3 tussock=mix(LAYER(.57),vec3(.5),smoothstep(70.,260.,dist));
    heath*=.46+1.08*tussock.g;
    float low=smoothstep(.54,.64,clump.b*.42+tuft.r*.4+tussock.b*.18);
    heath=mix(heath,vec3(.034,.052,.016)*(.6+.9*tussock.r),low*.62);
    float outcrop=smoothstep(.5,.34,abs(n.y)+.36*(clump.b-.5)+.17*(tuft.r-.5));
    green*=1.-.85*outcrop;
    // 岩階平緩處積了薄土，零星長草；高過浪花才有，越陡越少。
    float ledge=smoothstep(.53,.61,clump.r*.5+tuft.g*.3+tussock.b*.2)*smoothstep(.3,.62,abs(n.y))*smoothstep(5.,13.,height);
    green=max(green,.85*ledge);
    // 草緣一圈是乾草與風化土，草坡不會像剪貼在岩壁上。
    float hem=4.*green*(1.-green);
    heath=mix(heath,vec3(.15,.128,.062)*(.45+.95*tuft.r),.7*(1.-smoothstep(.45,1.,green)));
    stone=mix(stone,vec3(.105,.088,.054)*(.5+.9*tuft.b),.45*hem);
    col=mix(stone,heath,green);
    float surf=1.-smoothstep(.24,2.45,vW.y+shale.g*.87);
    float salt=smoothstep(1.6,3.4,vW.y+shale.g)*smoothstep(8.5,4.,vW.y+3.*(ridges.b-.5));
    col=mix(col,col*vec3(1.42,1.36,1.24)+.012,salt*(1.-green)*.6);
    col*=1.-surf*.6;
    rough=mix(.86,.93,green)-surf*.5;
    // 岩塊以不分方向的缺角為主，層理只留淡色帶，豎向節理切斷長橫紋。
    // 遠處把碎石收回平均值，保留大岩塊的陰陽面，不閃成白點。
    // 隔海的小島只看得到大塊明暗，節理與塊體保留全對比會擠成卵石堆。
    float hazy=smoothstep(190.,340.,dist);
    vec3 block=mix(LAYER(.027),vec3(.5),max(.55*remote,.88*hazy)),chip=mix(LAYER(.105),vec3(.5),remote);
    vec2 pace=vec2(.052,joints);
    float cleft=textureGrad(tN,vec2(reachAlong,upward)*pace+vec2(.04*block.r,0.),
      vec2(dot(across,stepX),dot(rise,stepX))*pace,vec2(dot(across,stepY),dot(rise,stepY))*pace).r;
    // 立面的節理高而窄。岩面越斜，同樣的長寬比越像垂流，逐漸換成接近等寬的缺角。
    cleft=mix(cleft,LAYER(.041).g,smoothstep(.22,.56,abs(normalize(vN).y)));
    float split=smoothstep(.44,.36,cleft+.16*(chip.g-.5))*(1.-green);
    col=mix(col,vec3(.079,.074,.062)*(.5+smoothstep(.36,.62,stand.r*.62+bed*.38)),.7*hazy*(1.-green)*(1.-surf));
    split*=1.-.8*hazy;
    col*=1.-.52*split;
    // 百餘公尺內補上細裂隙，塊體的邊才會俐落。再遠裂隙小於像素，直接收起。
    float hair=1.-smoothstep(.006,.034,abs(chip.r-.5+.3*(shale.g-.5)));
    col*=1.-.56*hair*(1.-green)*(1.-smoothstep(85.,170.,dist));
    // 近岬只隔幾十公尺，草面用過的兩層細雜訊也刻進岩面，不多取樣。
    float grainy=(1.-green)*(1.-smoothstep(65.,170.,dist));
    float nick=1.-smoothstep(.01,.05,abs(tuft.b-.5+.4*(tussock.b-.5)));
    col*=mix(1.,(.5+.62*tuft.g+.42*tussock.r)*(1.-.34*nick),grainy);
    col*=mix(.77+.46*block.g,1.,green);
    // 幾十公尺寬的風化帶，讓整面岩壁先分出明暗大塊，再看到小塊體。
    // 中距離另以同一層區分碎裂帶與完整的光滑面，小斑不再鋪滿整面。
    float massive=smoothstep(.46,.6,stand.g*.6+ridges.r*.4)*smoothstep(90.,170.,dist);
    col=mix(col,vec3(.098,.09,.075)*(.62+.5*ridges.b+.3*block.g),massive*.6*(1.-green)*(1.-surf));
    col*=mix(.54+.86*smoothstep(.38,.62,stand.r*.62+bed*.38),1.,green);
    // 岩壁依節理裂成大小兩級的塊體，每塊各有傾角，稜邊才會明暗分明。
    vec3 facet=vec3(0.);
    vec2 fw=wall*vec2(.17,.27)+.5*(ridges.xy-.5)+.22*(block.xy-.5);
    float w=length((abs(wallX)+abs(wallY))*vec2(.17,.27));
    // 大塊的稜面比碎石留得更遠，第二岬角隔著海灣仍看得到塊體。
    // 再遠就只留岩肋與風化帶，塊體大小一致時會看成一堆卵石。
    float solid=1.-smoothstep(140.,270.,dist);
    if(green<.9&&solid>.02){
      float keep=(1.-green)*solid;
      ivec2 id;float edge;vec2 rel;
      rubble(fw,id,edge,rel);
      vec4 lot=h4i(id+ivec2(211,5));
      float gap=(1.-smoothstep(.015,.06+w,edge))*smoothstep(.5,.12,w);
      facet=(lot.xyz-.5)*1.15;
      col*=mix(1.,(.74+.5*lot.w)*(1.-.5*gap),keep);
      // 第二級換方向、換長寬比，只出現在部分大塊上，其餘保留完整的面。
      rubble(mat2(.83,.56,-.56,.83)*fw*vec2(3.1,1.9)+.3*(shale.xy-.5)+3.,id,edge,rel);
      vec4 bit=h4i(id+ivec2(17,97));
      float small=smoothstep(.3,.08,w)*smoothstep(.3,.62,.5*lot.x+.5*ridges.g);
      facet=(facet+(bit.xyz-.5)*.6*small)*keep;
      col*=mix(1.,(.88+.24*bit.w)*(1.-.2*(1.-smoothstep(.02,.09+w*2.7,edge))),keep*small);
    }
    n=normalize(n+facet+mix((shale-.5)*.24+(ridges-.5)*.42*(1.-.6*hazy)+(block-.5)*.7+(chip-.5)*.7+grainy*((tuft-.5)*.75+(tussock-.5)*.45),
      (tuft-.5)*.78+(clump-.5)*.5+(tussock-.5)*.85,green));
  `;

// 岬角灌叢：依法線三向取樣，枝葉聚成大小兩級的團塊，叢底留陰影，輪廓邊緣碎開。
const scrub=`
    vec3 dome=normalize(vN),q=dome*dome;
    #define TUFTS(k) (texture(tN,vW.zy*k+.3).rgb*q.x+texture(tN,vW.xz*k).rgb*q.y+texture(tN,vW.xy*k+.6).rgb*q.z)
    // 近岬看得到葉團，遠處的細層收回平均值，不閃爍。
    float leafy=1.-smoothstep(60.,210.,dist);
    vec3 brush=TUFTS(.115),bough=TUFTS(.33),spray=mix(vec3(.5),TUFTS(.95),leafy);
    // 背向鏡頭的面為負值，一併去除，否則會從缺口透出一圈深色虛線。
    float rim=dot(dome,normalize(uCam-vW));
    float mass=brush.g*.4+bough.r*.38+spray.g*.22;
    // 只在輪廓附近鏤空。正對鏡頭的面若有小孔，會露出後方亮草坡的碎點。
    // 近岬的叢子大，輪廓改由枝團決定，多面體的直邊才藏得住。
    float ragged=bough.g*.45+spray.b*.35+brush.b*.2;
    if(rim<mix(.62*smoothstep(.6,.38,mass),.16+.62*smoothstep(.6,.4,ragged),leafy))discard;
    // 叢間凹處背光，朝天的葉團受光偏黃，品種深淺依叢變化。
    float open=smoothstep(.36,.62,mass);
    // 底緣承接草坡的反光，留得太黑會像一顆顆浮在坡上的球。
    col*=(.42+.94*open)*mix(.64,1.08,smoothstep(-.35,.75,dome.y))*(.76+.48*spray.r);
    // 團與團的交界再壓深一層，球面讀成好幾蓬枝葉。
    col*=1.-.5*leafy*smoothstep(.07,.0,abs(bough.g-.5+.5*(brush.r-.5)));
    col=mix(col,col*vec3(1.36,1.16,.7),smoothstep(.5,.66,bough.b*.6+brush.r*.4)*.6);
    n=normalize(n+(brush-.5)*1.5+(bough-.5)*1.7+(spray-.5)*1.1);
    rough=.94;
  `;

// 礁石的潮間帶：水線黑濕、其上一道藤壺的灰白帶，頂部曬乾並有溶蝕凹孔。
const reef=`
    float tide=vW.y+.42*(layers.g-.5)+.2*(speck.r-.5);
    float barnacle=smoothstep(.42,.62,tide)*smoothstep(1.12,.8,tide);
    float shells=smoothstep(.48,.62,texture(tN,plane*vec2(1.35,1.1)).g);
    col=mix(col,vec3(.31,.295,.25)*(.45+.8*grain),barnacle*(.24+.5*shells));
    float weed=smoothstep(.5,.2,tide)*smoothstep(.46,.6,pits.g*.5+speck.b*.5);
    col=mix(col,vec3(.045,.058,.017),weed*.6);
    float crust=smoothstep(1.5,2.5,tide)*smoothstep(.55,.7,layers.b*.6+pits.r*.4);
    col=mix(col,vec3(.262,.225,.142)*(.55+.7*grain),crust*.38);
    // 平緩礁頂的低窪處積著潮池：池緣一圈濕黑，池水映著天色。
    float basin=texture(tN,plane*vec2(.029,.037)+.4).b+.05*(speck.g-.5)
      -.45*smoothstep(.56,.44,texture(tN,plane*.0125+.15).g);
    float flatTop=smoothstep(.86,.95,way.y)*smoothstep(.7,1.1,vW.y);
    float brim=smoothstep(.62,.68,basin)*flatTop,pool=smoothstep(.68,.7,basin)*flatTop;
    col*=1.-.45*brim;
    col=mix(col,vec3(.016,.034,.03),pool*.85);
    n=normalize(mix(n,vec3(0.,1.,0.),pool*.8));
    rough=mix(rough,.42,pool);`;

// 礁石依面的朝向取樣，頂面、側面的溶蝕孔與裂隙各自延續，不拉成木紋。
const reefPlane='vec2 plane=vec2(vW.x*.87+vW.z*.53-vW.y*.31,vW.y+vW.z*.24+vW.x*.12);';
const facing=`vec3 way=abs(normalize(vN));
    vec2 plane=way.y>.62?mat2(.87,.5,-.5,.87)*vW.xz:way.x>way.z?vec2(vW.z+19.,vW.y*1.1+.18*vW.z):vec2(vW.x,vW.y*1.1+.18*vW.x);
    speck=texture(tN,plane*.47).xyz;`;
const erosion=`
    float closeRock=1.-smoothstep(14.,46.,dist);
    vec3 cavity=texture(tN,plane*1.15+.2*layers.xy).rgb;
    float hollow=smoothstep(.47,.36,cavity.r*.6+cavity.b*.4)*closeRock;
    col*=(1.-.5*hollow)*mix(1.,.72+.56*cavity.g,closeRock);
    float crack=1.-smoothstep(.004,.022,abs(texture(tN,plane*vec2(.19,.13)+.06*pits.xy).g-.5));
    col*=1.-.5*crack*(1.-smoothstep(30.,90.,dist));
    n=normalize(n+(cavity-.5)*.9*closeRock);`;

// 退浪留下相連的泡沫網紋，貼近礁石時收攏，往外海散開。
const lace=`
        // 淺水下的礁盤與藻叢透出暗影，邊緣隨波折射晃動，離岸後沒入深藍。
        // 外海與遠處看不到這些層次，整段略過取樣。梯度先在外面算好，分支內的層級才正確。
        vec2 seaX=dFdx(p),seaY=dFdy(p);
        if(d<420.){
        vec2 bed=p+1.6*(wave.xy+.6*fine.xy);
        float shelf=textureGrad(tN,bed*vec2(.0125,.017),seaX*vec2(.0125,.017),seaY*vec2(.0125,.017)).g*.58
          +textureGrad(tN,bed*.051+.3,seaX*.051,seaY*.051).r*.42;
        float inshore=max(smoothstep(.04,.26,coast),.8*smoothstep(-150.,-45.,p.y+30.*(wave.r+shelf-.5)));
        float sunk=smoothstep(.49,.6,shelf)*inshore*(1.-smoothstep(150.,420.,d));
        // 砂底處水色偏淺綠，與暗礁相間，離岸後交還原本的深藍。
        col=mix(col,uSunCol*vec3(.0045,.079,.08),.27*inshore*(1.-sunk)*(1.-.8*fres));
        col=mix(col,col*vec3(.3,.46,.5)+uSunCol*vec3(.0012,.0035,.002),sunk*.72*(1.-.7*fres));
        }
        if(d<190.&&coast>.03&&surge<1.15){
        vec2 drift=p+vec2(.5,1.3)*sin(uTime*.31+wave.r*3.);
        float web=min(abs(textureGrad(tN,drift*.118+.03*fine.xy,seaX*.118,seaY*.118).r-.5),
          abs(textureGrad(tN,drift*.163-.05*wave.xy,seaX*.163,seaY*.163).g-.5));
        float net=1.-smoothstep(.006,.034+.0004*d,web);
        float reach=smoothstep(.03,.4,coast)*(1.-smoothstep(.75,1.15,surge));
        foam=max(foam,net*reach*(.2+.42*smoothstep(.1,.8,surge))*(1.-smoothstep(75.,190.,d)));
        }`;

export function coastWater(m){
  const from='float bubbles=smoothstep(';
  if(m.fragmentShader.split(from).length!==2)throw new Error('海面泡沫無法銜接');
  m.fragmentShader=m.fragmentShader.replace(from,()=>lace+'\n        '+from);
  // 白浪隨陣風聚成斜帶，帶與帶之間留出較平靜的深藍，不再均勻撒點。
  const crest='float crest=smoothstep(.76,.99,roll)*';
  if(m.fragmentShader.split(crest).length!==2)throw new Error('海面白浪無法銜接');
  m.fragmentShader=m.fragmentShader.replace(crest,()=>`
        vec2 squall=vec2(p.x+.45*p.y,p.y-.45*p.x)*vec2(.0024,.0085)+vec2(.0012,-.0021)*uTime;
        float gust=.12+1.13*smoothstep(.43,.6,texture(tN,squall).g+.12*wave.b);
        float crest=gust*smoothstep(.76,.99,roll)*`);
  return m;
}

// 朝天面曬成銀灰，縱向乾裂隨木紋走，背陰處留一點苔。
const timber=`
    float top=smoothstep(.3,.88,vN.y),nearRail=1.-smoothstep(3.,13.,dist);
    float weather=texture(tN,vW.xz*.23+vW.y*.41).g;
    vec3 silver=vec3(dot(col,vec3(.36,.42,.22)))*vec3(1.12,1.07,.98);
    col=mix(col,silver,.16+.4*weather+.18*top)*(1.24+.24*top);
    float crack=smoothstep(.635,.7,texture(tN,uv*vec2(5.7,.19)+.41).r);
    col*=1.-.6*crack*nearRail;
    // 每兩公尺半換一根木料。新舊不一，柱位正好落在 X 軸的整數倍。
    // 立柱跨在交界上，另取一個編號，整根同色。
    float post=abs(fract(-vW.x/2.5+.5)-.5)*2.5;
    float bay=post<.092?floor(-vW.x/2.5+.5)+1700.:floor(-vW.x/2.5);
    float board=h1(uint(int(bay)+4096));
    col*=.84+.34*board;
    col=mix(col,col*vec3(1.13,.99,.84),step(.8,board));
    // 朝路的一面有螺栓滲下的鏽水，只留在柱心附近。
    float rust=(1.-smoothstep(.012,.034,post))*step(.6,abs(vN.z))*smoothstep(.45,.62,weather*.6+speck.g*.4);
    col=mix(col,vec3(.128,.067,.031)*(.6+.7*grain),rust*nearRail*.55);
    float knot=length(vec2(uv.x*3.1+.21*sin(uv.y*2.3),fract(uv.y*.83)-.5)*vec2(1.,3.4));
    col*=1.-.36*nearRail*smoothstep(.2,.05,knot)*step(.45,fract(floor(uv.y*.83)*.619));
    // 青苔沿著木紋的縫隙蔓延，邊界由細雜訊打散，不成整塊色斑。
    float tuft=texture(tN,uv*vec2(3.7,2.1)+.13).b;
    float growth=smoothstep(.53,.74,speck.g*.27+weather*.38+tuft*.35+.05*top);
    col=mix(col,vec3(.1,.112,.05)*(.5+grain),growth*.5);`;

// 排水溝沿牆腳積著細沙，低處潮濕，靠近格柵的一段特別深。
const gutter=`
        float silt=texture(tN,vec2(vLane.x*.11,vLane.y*.9)).g;
        float heap=smoothstep(.43,.66,silt+.55*(shoulder-.2)+.2*(speck.g-.5));
        col=mix(col,vec3(.152,.127,.088)*(.45+.95*grain),heap*strip*(1.-grate)*.72);
        float seep=smoothstep(.52,.68,texture(tN,vec2(vLane.x*.043,.31)).r)+.7*smoothstep(3.6,.4,drain);
        col*=1.-.36*min(1.,seep)*strip*(1.-heap);
        rough=mix(rough,.52,min(1.,seep)*strip*(1.-heap)*.7);`;

// 海風裡的草葉多有枯尖。用世界座標分叢，葉面加上細脈，避免整片亮成同一種黃綠。
const leaf=`
    float drying=texture(tN,vW.xz*.37+vW.y*.21).g;
    float vein=texture(tN,vec2(dot(vW.xz,vec2(5.3,4.1)),vW.y*.45)).a;
    col*=.72+.5*vein;
    col=mix(col,vec3(dot(col,vec3(.42,.46,.12)))*vec3(1.2,1.03,.55),.26+.48*smoothstep(.46,.68,drying));`;

// 闊葉與蕨葉的近看斑駁：一片葉子內有深淺，老葉偏黃褐。
const mottle=`
    vec3 spots=texture(tN,vW.xz*2.7+vec2(vW.y*1.9,-vW.y*2.3)).rgb;
    float near=1.-smoothstep(8.,26.,dist);
    col*=mix(1.,.6+.8*spots.g,near);
    col=mix(col,vec3(dot(col,vec3(.4,.48,.12)))*vec3(1.3,1.08,.48),smoothstep(.55,.7,spots.r)*.4*near);
    n=normalize(n+(spots-.5)*.4*near);`;

// 路面保留均勻的柏油，只在近處看得到補縫、零星修補塊與臨海側的飛砂。
const asphalt=`
      {
        float s=vLane.x,across=vLane.y,nearRoad=1.-smoothstep(9.,30.,dist);
        vec2 duneX=dFdx(vW.xz),duneY=dFdy(vW.xz);
        // 補縫只畫到三十公尺，飛砂只在臨海的路緣，其餘路面不取樣。
        if(dist<30.){
        float cell=floor(s/37.),lot=h1(uint(int(cell)+61)),drift=h1(uint(int(cell)+907));
        // 橫向補縫蜿蜒越過半幅到全幅，寬度不等。
        float run=s-cell*37.-7.-22.*lot-1.7*(textureLod(tN,vec2(across*.055,cell*.37),0.).r-.5)
          -.13*(textureLod(tN,vec2(across*.42,cell*.61),0.).g-.5);
        float span=smoothstep(.1,.5,across*(drift-.5>0.?1.:-1.)+1.7+drift);
        float tar=(1.-smoothstep(.012,.026+aa.x,abs(run)+.012*(grain-.5)))*span;
        // 修補塊沿著車道一側，新鋪的碎石較細、顏色稍深。
        float lot2=floor(s/118.),place=h1(uint(int(lot2)+233));
        vec2 q=vec2(s-lot2*118.-30.-60.*place,across-(place-.5)*2.3);
        vec2 box=abs(q)-vec2(1.1+1.5*place,.46);
        float rim=max(box.x,box.y),mend=1.-smoothstep(-aa.y,aa.y,rim);
        col*=1.-.15*mend*nearRoad;
        tar=max(tar,(1.-smoothstep(.012,.024+aa.y,abs(rim)))*.8);
        col*=1.-.42*tar*nearRoad*(1.-paint);
        rough=mix(rough,.52,tar*nearRoad*.6);
        }
        if(across>0.&&edge<.72){
        float sandy=smoothstep(.42,-.02,edge-.5*(textureGrad(tN,vW.xz*.31,duneX*.31,duneY*.31).g-.42));
        sandy*=smoothstep(.42,.62,textureGrad(tN,vW.xz*.083,duneX*.083,duneY*.083).r*.6+grain*.4);
        col=mix(col,vec3(.235,.204,.15)*(.5+.8*grain),sandy*.6*(1.-.6*paint));
        }
      }`;

// 山坡遠樹改為海岸林的深綠。冠頂留日照，冠底與葉團間隙壓暗，遠近的綠色才接得上。
const crown=`
    vec3 mass=texture(tN,vW.xz*.17+vW.y*.11).rgb;
    float shine=smoothstep(-.35,.85,normalize(vN).y);
    float hue=texture(tN,vW.xz*.013).g;
    vec3 wood=mix(vec3(.062,.092,.026),vec3(.128,.142,.044),smoothstep(.36,.64,hue*.6+mass.r*.4));
    col=mix(col,wood*(.46+1.42*mask),.68)*(.52+.62*mass.g)*mix(.58,1.12,shine);`;

// 靠路的山壁換成一叢叢樹冠與露岩，五百公尺外交還原本的霧藍色山影。
const ridge=`
    float close=1.-smoothstep(270.,640.,dist);
    if(close>0.){
      vec3 q=n*n;
      #define HILL(k) (texture(tN,vW.zy*k).rgb*q.x+texture(tN,vW.xz*k).rgb*q.y+texture(tN,vW.xy*k).rgb*q.z)
      vec3 stand=HILL(.0083),grove=HILL(.034),bough=HILL(.14);
      vec3 forest=mix(vec3(.03,.05,.019),vec3(.094,.113,.036),smoothstep(.36,.63,stand.g*.45+grove.r*.55));
      forest=mix(forest,vec3(.155,.146,.064),smoothstep(.56,.7,stand.b*.6+grove.g*.4)*.6);
      forest*=.3+.72*grove.b+.68*bough.g;
      float bluff=smoothstep(.5,.72,crag*.5+.55*grove.r);
      forest=mix(forest,vec3(.13,.12,.1)*(.35+1.1*bough.r),bluff*.75);
      col=mix(col,forest,close*.88);
      n=normalize(n+close*((grove-.5)*1.3+(bough-.5)*.95));
    }`;

// 坡上的老水泥。立面有雨痕，平面積苔，邊角磨白，不與路旁碎石共用。
// 螺栓、管口與遠處漁船共用這支著色器，少編譯一支。漁船在兩百公尺外，不加苔與雨痕。
const cement=`
    if(dist<150.){
    // 管口的黑洞不長苔。鍍鋅鐵件偏冷灰，與暖灰的水泥以藍綠比分開。
    float solid=smoothstep(.012,.05,vColor.g)*smoothstep(.91,.86,vColor.b/max(vColor.g,.001));
    float flat_=smoothstep(.45,.85,abs(vN.y));
    vec2 wash=vec2(dot(vW.xz,vec2(1.3,.75)),vW.y*.42);
    float streak=texture(tN,wash).g*.72+texture(tN,wash*vec2(2.3,1.9)+.3).r*.28;
    // 雨痕只在部分位置往下淌。整面等距的直條會像木板。
    vec3 pour=texture(tN,vec2(dot(vW.xz,vec2(.41,.3)),vW.y*.47)).rgb;
    float pit=texture(tN,vW.xz*2.3+vW.y*1.7).r;
    col*=(.62+.42*pit)*(.8+.4*pour.b);
    col*=.76-.3*(1.-flat_)*smoothstep(.42,.68,streak)*smoothstep(.4,.6,pour.r);
    float mossy=smoothstep(.5,.66,texture(tN,vW.xz*.61+vW.y*.37).g*.7+.3*speck.r+.07*flat_);
    col=mix(col,mix(vec3(.042,.058,.018),vec3(.105,.125,.04),pit)*(.55+.8*grain),mossy*.82*solid);
    rough=.92;
    }`;

// 燈塔的白漆長年受鹽霧：環廊鐵件往下滲鏽，塔身有淡灰雨痕，塔腳返潮生苔。
// 只作用於塔心五公尺內的白色面，路旁的其他零件不受影響。
const tower=(x,y,z)=>`
  {
    vec2 off=vW.xz-vec2(${x.toFixed(2)},${z.toFixed(2)});
    float paintwork=smoothstep(.3,.55,col.g)*step(dot(off,off),25.);
    if(paintwork>0.){
      float h=vW.y-${y.toFixed(2)},turn=atan(off.y,off.x)*2.4;
      float wash=texture(tN,vec2(turn*.31,h*.021)).g*.6+texture(tN,vec2(turn*.93,h*.05)+.4).r*.4;
      float blotch=texture(tN,vec2(turn*.12,h*.1)).b;
      // 白塔要從遠處維持醒目，雨痕只比底色略深。
      col*=1.-paintwork*(.02+.11*smoothstep(.38,.72,wash)+.07*smoothstep(.4,.7,blotch));
      float iron=smoothstep(.5,.64,texture(tN,vec2(turn*.77,h*.013)+.7).g)*smoothstep(9.5,16.4,h)*step(h,16.9);
      col=mix(col,vec3(.3,.17,.085),iron*paintwork*.24);
      float foot=smoothstep(3.4,.8,h+1.6*(blotch-.5));
      col=mix(col,vec3(.15,.17,.095)*(.6+.8*grain),foot*paintwork*.4);
    }
  }`;

// 共用灌叢的白花只有一兩個像素大，在海岸的樹蔭裡像雜點。改成比葉色略亮的嫩芽。
// 材質由每條路線各自的 Props 建立，只改這一份，共用程式與其他路線不受影響。
export function coastShrubs(group){
  const blossom='a=mix(a,vec3(.78,.75,.68)/',seen=new Set();
  group.traverse(o=>{
    const m=o.material;
    if(!m?.fragmentShader?.includes(blossom)||seen.has(m))return;
    seen.add(m);
    m.fragmentShader=m.fragmentShader.replace(blossom,'a=mix(a,vec3(.2,.235,.075)/');
    m.needsUpdate=true;
  });
  if(seen.size!==1)throw new Error('海岸灌叢材質數量不符 '+seen.size);
}

export function coastMaterials(route){
  const beam='vec3 back=vec3(0.);',ts=1499,tz=-route.bend(ts)-17;
  const haze='n=normalize(n+(ridge-.5)*.48+(crown-.5)*.45*nearK);';
  const damp='rough-=wet*.46;',lane='float shoulder=-vLane.y-vLane.z;';
  const blade='col*=.69+.45*speck.x+.22*grain;';
  const source=material('MASONRY').fragmentShader;
  const fiber='col*=.33+.52*stripe+.78*fiber+.12*grain;';
  const dry='rough-=wet*.42;',iron='rough=mix(rough,.48,grate);';
  const bluff='n=normalize(n+(outcrop-.5)*.52+(schist-.5)*(.33+.68*bare));';
  return {
    MASONRY:patch('MASONRY',[[block(source,'#elif defined(MASONRY)','#elif defined(REEF)'),'\n'+masonry]],rubble),
    // 陡坡不沿用原本的斜投影，露岩範圍與法線都改取沿坡面的座標。
    BLUFF:patch('BLUFF',[[bluff,`
    // 山側坡度由緩到陡都有。水平與高度依五十度坡合成，二十到八十度之間都接近實際斜長。
    // 海側從平坦的路肩一路降到海面，水平與高度都要計入，陡處的草紋才不會拉長。
    vec2 ground=vec2(vLane.x,(vLane.y<0.?.64:1.)*vLane.y-.77*vW.y);
    // 原本的斜投影在海側坡面水平與高度互相抵消，大小斑塊都改取沿坡座標。
    outcrop=texture(tN,ground*vec2(.03,.055)).rgb;
    speck=texture(tN,ground*.47).xyz;
    vec3 along=texture(tN,ground*.55).rgb;
    bare=smoothstep(.49,.85,1.-abs(n.y)+.97*(outcrop.g-.39)+.25*(along.g-.5));
    schist=along;
    n=normalize(n+(outcrop-.5)*.52+(along-.5)*(.33+.4*bare));`+verge]]),
    CLIFF:patch('CLIFF',[[block(source,'#elif defined(CLIFF)','#elif defined(GROVE)'),'\n'+cliff]],boulders,false),
    SCRUB:patch('SCRUB',[[block(source,'#elif defined(SCRUB)','#elif defined(FOREST_RIDGE)'),'\n'+scrub]],'',false),
    LEAF:patch('LEAF',[[blade,blade+leaf]],'',false),
    FERN:patch('FERN',[[blade,blade+mottle]],'',false),
    // 遠山同樣改依法線取樣，斜投影在緩坡上會拉成布料般的垂褶。
    FAR:patch('FAR',[['vec2 face=vec2(vW.x+vW.z*.73,vW.y*.84+vW.z*.11);',`vec3 side=n*n;
    #define SLOPE(k) (texture(tN,vW.zy*k).rgb*side.x+texture(tN,vW.xz*k).rgb*side.y+texture(tN,vW.xy*k).rgb*side.z)`],
      ['vec3 ridge=texture(tN,face*.0037).rgb;','vec3 ridge=SLOPE(.0041);'],
      ['vec3 crown=texture(tN,face*.035+ridge.xy*.13).rgb;','vec3 crown=SLOPE(.023);'],
      [haze,haze+ridge]],'',false),
    CROWN:patch('CROWN',[['rough=.95;','rough=.95;'+crown]],'',false),
    // 必須在陰影計算之後銜接，前面那段會依路線切換。
    CONCRETE:patch('CONCRETE',[[beam,tower(-ts,route.ground(ts,17),tz)+'\n  '+beam]],'',false),
    CEMENT:patch('ROCK',[[damp,damp+cement]],'',false),
    // 孔洞層的座標扭曲過大時會摺成迴紋，平緩的礁頂看起來像沙紋。
    REEF:patch('REEF',[[reefPlane,facing],
      ['vec3 pits=texture(tN,plane*vec2(.23,.09)+.29*layers.xy).bar;','vec3 pits=texture(tN,plane*vec2(.19,.145)+.05*layers.xy).bar;'],[dry,dry+erosion+reef]],'',false),
    COAST_ROAD:patch('COAST_ROAD',[[iron,iron+gutter],[lane,lane+asphalt]]),
    TIMBER:patch('TIMBER',[[fiber,fiber+timber]],'',false)
  };
}
