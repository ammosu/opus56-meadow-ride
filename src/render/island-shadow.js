// 深度比較在部分 ANGLE 後端會被轉成隱含導數的取樣。固定九點展開，
// 讓非一致分支內的島嶼自陰影仍使用相同的 3×3 濾波。
const taps=[-1,0,1].flatMap(y=>[-1,0,1].map(x=>
  `s+=textureLod(tIsl,vec3(u+vec2(${x}.,${y}.)*stepUV,z),0.);`
)).join('\n');

export const islandShadow=/* glsl */`
float isl(vec3 p,vec3 n,float dist){
  vec4 q=uIsM*vec4(p+n*uIsQ*2.2+uSunDir*uIsQ*1.5,1.);
  vec2 u=q.xy*.5+.5;
  if(any(lessThan(u,vec2(.004)))||any(greaterThan(u,vec2(.996))))return 1.;
  float r=max(1.1*uIsQ,dist*.0007)/uIsQ*uIsT.w;
  vec2 stepUV=r*vec2(1.,4./3.);
  u=uIsT.xy+u*uIsT2;
  #ifdef REVZ
    float z=q.z;
  #else
    float z=q.z*.5+.5;
  #endif
  float s=0.;
  ${taps}
  return s/9.;
}`;
