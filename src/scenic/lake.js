import {DataTexture,LinearFilter,RedFormat} from 'three';
import {groundCuts,meshHeight} from './ground.js';

// 以水面反射方向查冰壁剖面。彎道可能先看到側面的冰岬，
// 不把同里程正對的崖壁當成唯一的反射面。
export const lakeReflection=`
  const vec2 atlasSize=vec2(1600.,380.);
  vec2 uv=(vec2(128.5,60.5)-p)/atlasSize;
  vec4 profile=texture(tIce,uv);
  float gap=profile.r*392.30769-60.+p.y;
  float ripple=texture(tN,p*vec2(.038,.23)+vec2(.01,.021)*uTime).a-.5;
  float chop=ripple*.48+wave.g*.32+fine.x*.21;
  float slope=max(.023,eye.y+.15*chop);
  vec2 dir=eye.xz+.057*vec2(fine.g+wave.r,ripple-wave.g);
  float wall=0.,floe=0.,cliff=0.;
  float waterline=texture(tShore,vec2(uv.x,.5/32.)).r*102.-36.;
  float bank=-p.y-waterline;
  // 浮冰只佔近處幾公尺的反射高度，較遠的取樣留給冰舌。
  for(int i=1;i<=14;i++){
    float y=i<=7?.12*float(i*i)+.08:6.+.68*float((i-7)*(i-7));
    y*=1.+.52*chop;
    vec2 shift=dir*(y/slope);
    vec2 sampleUV=uv+shift/atlasSize;
    vec4 hit=textureLod(tIce,sampleUV,0.);
    float run=shift.y-p.y-(hit.r*392.30769-60.);
    float shade=smoothstep(-4.,4.,run)*(1.-smoothstep(-4.,4.,y-hit.g*85.));
    wall=max(wall,shade*smoothstep(0.,.015,min(sampleUV.x,1.-sampleUV.x)));
    if(i<=7)floe=max(floe,smoothstep(.52*y,1.4*y+.43,hit.a*10.625));
    if(i>=4&&y<28.&&bank<86.){
      float rim=textureLod(tShore,vec2(sampleUV.x,(y+.5)/32.),0.).r*102.-36.;
      cliff=max(cliff,smoothstep(-1.8,1.8,rim+p.y-shift.y));
    }
  }
  vec3 flour=texture(tN,p*.0016+wave.rg*.009).rgb;
  float sediment=smoothstep(.43,.83,flour.g+.26*coast+.14*flour.r-.12);
  vec3 mineral=mix(vec3(.028,.135,.154),vec3(.15,.155,.121),sediment);
  vec3 lake=mix(mineral,vec3(.092,.166,.169),.35*coast);
  col=lake*uSunCol*(.24+.21*chop+.07*wave.g);
  vec3 mirror=mix(sky*vec3(.54,.7,.83),uSunCol*vec3(.048,.094,.14)*(.93+chop),wall);
  col=mix(col,mirror,.086+.31*fres)+uSunCol*glint;
  vec3 stone=vec3(.014,.018,.025)*uSunCol*(.73+chop+wave.g*.32);
  col=mix(col,stone,cliff*(.41+.48*fres));
  float curl=sin(5.2*bank+wave.g*4.2+fine.g*2.6-1.4*uTime);
  float lip=smoothstep(.45,.97,curl)*(1.-smoothstep(.25,2.1,bank));
  col*=mix(.61,1.,smoothstep(.0,4.4,bank));
  col+=vec3(.033,.051,.052)*uSunCol*lip*(.72+chop);
  col*=mix(vec3(.24,.35,.46),vec3(1.),smoothstep(1.,21.,gap+chop*3.));
  col=mix(col,uSunCol*vec3(.066,.103,.134),floe*(.19+.16*fres+.29*chop));
  // 彎入冰灣的兩股碎冰，外緣的雪泥混回湖水。紋理隨水面定位，避免跟著車頭平移。
  vec2 stream=p+13.*(flour.rg-.5);
  vec3 fragments=texture(tN,stream*.043).rgb;
  float reach=clamp(.53+.38*sin(.018*stream.x+.66)+.21*cos(.045*stream.x),0.,1.);
  float bay=(1.-smoothstep(8.,82.,gap+18.*(flour.g-.46)))*reach;
  float slush=smoothstep(.4,.68,bay+.49*(fragments.r-.5)+.32*wave.r);
  float shards=smoothstep(.6,.87,fragments.b+.29*bay+.18*fragments.g-.21);
  vec3 brash=uSunCol*vec3(.119,.171,.21)*(.77+.41*fragments.g+.19*ripple);
  brash*=.52+.48*smoothstep(.8,16.,gap);
  col=mix(col,brash,slush*.67+(1.-slush*.67)*shards*bay);
  // 水下的冰根把日光散回湖面，浮冰外圍先透出一圈青綠，貼著冰緣才轉暗。
  float root=smoothstep(.03,.42,profile.b+.1*(fine.g+wave.r))*(1.-smoothstep(.5,.92,profile.b));
  col=mix(col,vec3(.036,.142,.158)*uSunCol*(.82+.5*chop),root*(.62-.4*fres));
  // 岩岸外幾公尺的淺灘，粉砂在水下映出較暖的底色。
  float shoal=(1.-smoothstep(.4,7.5,bank+2.4*(flour.g-.5)))*smoothstep(-.2,.7,bank);
  vec3 cobbles=texture(tN,p*.31+.02*wave.rg).rgb;
  col=mix(col,vec3(.062,.078,.066)*uSunCol*(.42+.9*cobbles.b),shoal*(.5-.42*fres));
  // 下坡風掠過湖面，吹皺的長帶顏色深、布滿細波，夾在中間的平靜水面映著天色。
  float gust=texture(tN,p*vec2(.0047,.0118)+vec2(.0007,.0019)*uTime+.02*flour.rg).r+.3*(fragments.g-.5);
  float calm=smoothstep(.44,.6,gust),open=smoothstep(2.,9.,bank)*(1.-slush)*(1.-floe);
  // 兩層細波各轉一個角度，並以大尺度雜訊扭曲座標，貼圖的重複週期才不會排成格子。
  vec2 bent=p+vec2(7.*fragments.r+3.*fine.g,5.*fragments.g+3.*wave.r);
  vec2 tilt=texture(tN,mat2(.93,.37,-.37,.93)*bent*vec2(.11,.29)+vec2(.021,.043)*uTime).rg
    +texture(tN,mat2(.81,-.59,.59,.81)*bent*vec2(.23,.41)-vec2(.03,.05)*uTime).gr-1.;
  float close=1.-smoothstep(60.,210.,d);
  col*=1.+open*(1.-calm)*((tilt.x>0.?.95:.5)*tilt.x*close-.13);
  col=mix(col,mirror,open*calm*(.06+.2*fres));
  vec3 facet=normalize(vec3(n.x+.34*tilt.x,1.,n.z+.34*tilt.y));
  col+=uSunCol*pow(max(0.,dot(reflect(-eye,facet),uTrueSun)),210.)*open*(1.-.8*calm)*close*.34;
  // 雲影掃過冰舌和岸坡時，湖面也一起轉暗。天空倒影仍亮，暗部收在三成左右。
  col*=(1.-.5*smoothstep(.45,1.,profile.b))*(.83+.17*csm(vW,n,d))*mix(.7,1.,farShade(vW));
`;

// 從湖面起每公尺取一次最外側的岸坡。水線與倒影使用相同地形，
// 包括崖腳前的小平台。未繪製的範圍填 0，遠端不延伸出假岸線。
export function shoreProfile(route){
  const data=new Uint8Array(1600*32),cuts=groundCuts(route).filter(u=>u>=3&&u<=50);
  for(let s=-80;s<=route.length+80;s++){
    const z=route.bend(s);
    for(let i=cuts.length-1;i>0;i--){
      const a=cuts[i-1],b=cuts[i],top=meshHeight(route,s,a)-.08,base=meshHeight(route,s,b)-.08;
      for(let y=Math.max(0,Math.ceil(base));y<=Math.min(31,top);y++){
        const j=y*1600+s+128;
        if(data[j]||top<=base)continue;
        const u=b+(a-b)*(y-base)/(top-base);
        data[j]=Math.round((z+u+36)*2.5);
      }
    }
  }
  const tex=new DataTexture(data,1600,32,RedFormat);
  tex.magFilter=tex.minFilter=LinearFilter;
  tex.needsUpdate=true;
  return tex;
}
