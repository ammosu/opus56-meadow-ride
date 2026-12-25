// 硬表面共用的底色（ST 石、LT 陶瓷、DK 石墨、CU 銅、GL 發光件），以及「畫在雲之後」的半透明物件自己比深度用的片段
export const ST = [.42, .41, .38], LT = [.62, .61, .57], DK = [.16, .17, .18], CU = [.50, .24, .11], GL = [.30, .40, .45];
export const ZCUT = /* glsl */`{float zs=texelFetch(tZb,ivec2(gl_FragCoord.xy),0).r;
      #ifdef REVZ
      if(gl_FragCoord.z<zs)discard;
      #else
      if(gl_FragCoord.z>zs)discard;
      #endif
     }`;
