// 主線的實體：谷底錨座、錨索、跳板、重力流，以及登島後把地形與草換成島面的「補丁」。
import { slideVS, travelVS, housingFS, guidePressure, waterBounce } from '../render/guide.js';
import { coilLight, rampPanels } from '../render/coil.js';
import { coreLight } from '../render/core-light.js';
import { reducedMotion } from '../render/motion.js';
import * as THREE from 'three'; import { U, worldMat } from '../render/glsl.js'; import { DOCK } from './layout.js'; import { ANCHOR, RAMP, GATE } from './skyway.js'; import { rng, lerp, smooth, sat, damp, clamp } from '../core/noise.js';
import { V, TAU, Build } from './build.js'; import { buildDock, LT, DK } from './dock.js'; import { buildStream, buildHoops, Motes } from './stream.js'; import { buildHeart, buildFall, buildGlow, gimbal } from './heart.js';
/* aE 的代碼：0 不發光；1–8 線圈塔的第 k 圈；10+k 石環第 k 段；9 開通後常亮；20+k 會升起的零件、30+k 會升起且發光、40+k 電弧（第 k 段充滿才出現）；50+i 引道燈、60+i/2 跳板；±(100+s) 光帶上 s 公尺處的導流環，負的不發光 */
const VS = /* glsl */`${slideVS}in vec3 aCol;in float aE;out vec3 vW,vN,vC,vL,vO;flat out float vE;uniform float uCh,uRev,uLen;uniform vec2 uSeg;void main(){vec3 q=position;vE=aE;${travelVS}if(aE>10.5&&aE<49.5){/* 從騎士前方那一段開始、照騎的方向依序點亮 */float k=mod((mod(aE,10.)-uSeg.x)*uSeg.y+80.,8.)+1.;vE=floor(aE/10.)*10.+k;}if(aE>19.5&&aE<49.5){float k=mod(vE,10.),l=smoothstep(k-1.,k,uCh*8.);if(aE<39.5)q.y+=1.75*l;else if(l<.98)q*=0.;}if(abs(aE)>99.&&uRev*uLen<abs(aE)-100.)q*=0.;/* 流頭還沒到，環就還沒放出來 */vec4 w=modelMatrix*vec4(q,1.);vW=w.xyz;vL=position;vO=normal;vN=mat3(modelMatrix)*normal;vC=aCol;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS = /* glsl */`in vec3 vW,vN,vC,vL,vO;flat in float vE;uniform float uExposure,uCh,uOn,uRev,uLen,uY;uniform vec4 uBk;uniform vec4 uEntry;
${housingFS}
${coilLight}
${coreLight}
void main(){
 /* 井底的西側出口，切開舊維修道與井壁。上面的井欄與巨肋仍是原來的網格。 */
 if(uY>600.){
   vec3 p=vW-uEntry.xyz;
   float l=abs(p.z),h=p.y+p.x*uEntry.w;
   if(p.x< -4. && p.x> -36. && l<4.53 && h>-.37 && h<6.24-max(0.,l-3.12))discard;
 }
 Surf s;vec3 n=normalize(vN);if(dot(n,uCam-vW)<0.)n=-n;float dist=distance(vW,uCam);vec3 an=abs(vO);bool top=an.y>.65,sx=an.x>an.z;vec2 q=top?vL.xz:sx?vL.zy:vL.xy;vec3 Tx=top?vec3(1,0,0):sx?vec3(0,0,1):vec3(1,0,0),By=top?vec3(0,0,1):vec3(0,1,0);
 vec4 a=nz(q/2.7),b=nz(q/.61),c=nz(vec2(q.x/.5,q.y/4.3)+.3);float gh=abs(vW.y-uY);bool st=vC.r>.35&&vC.r<.48,cu=vC.r>.48&&vC.b<.2;s.metal=0.;s.trans=vec3(0);s.emi=vec3(0);
 if(st){/* 石：風化的顆粒、凹孔、裂縫、雨痕，縫裡與朝上的面長苔 */float pt=smoothstep(.60,.80,nz(q/.37).b)*(1.-smoothstep(8.,30.,dist)),ck=1.-smoothstep(.0,.018,abs(a.g-.5+(b.r-.5)*.16));vec3 al=mix(vec3(.25,.235,.21),vec3(.40,.38,.345),smoothstep(.25,.75,a.r*.75+b.g*.25))*(.74+.52*nz(q/9.).g);al*=(1.-.12*pt)*(1.-.45*ck);al*=1.-.42*smoothstep(.48,.72,c.r)*(top?0.:1.);float ms=smoothstep(.44,.78,a.b*.40+nz(q/6.1).r*.60+(top?.10:-.02)+.16*(1.-smoothstep(0.,.5,gh)));al=mix(al,mix(vec3(.060,.075,.024),vec3(.120,.135,.050),b.r),ms*.80);al=mix(al,vec3(.10,.085,.055),(1.-smoothstep(.05,.45,gh+(b.g-.5)*.5))*.7);s.alb=al;vec2 g=(b.rg-.5)*.15+(a.ra-.5)*.30-vec2(pt*.04);n=normalize(n+(Tx*g.x+By*g.y)*(1.-smoothstep(25.,90.,dist)));s.rough=.88;}
 else{/* 陶瓷外殼與石墨骨架：分模線、鉚釘、雨痕、邊角磨亮 */vec2 S=cu?vec2(9.,.115):vec2(1.35,.74),f=(fract(q/S)-.5)*S,id=floor(q/S);vec4 h=h4(uvec2(ivec2(id)+9000));vec2 ed=S*.5-abs(f);float fw=max(length(fwidth(q)),1e-4),sm=(1.-smoothstep(.007,.007+fw,min(ed.x,ed.y)))*min(1.,.02/fw);float bt=(1.-smoothstep(.016,.016+fw,length(ed-.07)))*sat(1.3-fw/.03)*(cu?0.:1.);float wr=smoothstep(.55,.75,b.a*.6+a.g*.4);
  s.alb=vC*(cu?1.:.80+.30*h.x)*(.70+.42*a.r)*(1.-.30*smoothstep(.5,.75,c.r)*(top?.3:1.));s.alb*=(1.-.62*sm)*(1.-.4*bt);if(!cu)s.alb=mix(s.alb,vC.r>.5?vec3(.42,.36,.27):vec3(.24,.23,.21),wr*.35);s.alb=mix(s.alb,vec3(.10,.085,.055),(1.-smoothstep(.0,.6,gh+(b.g-.5)*.6))*.5);n=normalize(n+(Tx*(h.y-.5)+By*(h.z-.5))*(cu?.0:.05)+(Tx*(b.r-.5)+By*(b.g-.5))*.06);s.rough=cu?.36:mix(.36,.62,b.g)+.15*wr;s.metal=cu?.8:vC.r>.5?.05:.45;}
 s.ao=abs(vE)>99.||gh>9.?.95:mix(.50,.95,smoothstep(0.,1.6,gh));
 #ifdef GUIDE
   if(vE>99. && vE-100.>uLen-150.){
     s.alb=vec3(.05,.065,.075);s.rough=.31;
     s.emi=vec3(.40,.76,1.)*(.99+1.35*smoothstep(uLen-44.,uLen-13.,uBk.x))/uExposure;
   }
 #else
   if(uY<500.)coil(s,dist);
   else wellLight(s,n);
 #endif
 #ifdef GUIDE
 housing(s,dist);
 #endif
 s.n=n;s.shade=farShade(vW)*csm(vW,s.n,dist);oC=vec4(aerial(light(s,vW),vW),1.);}`;
export class SkyProps {
  constructor(W, P, fx) {
    this.W = W; this.group = new THREE.Group(); const u = this.u = { uPull: { value: new THREE.Vector4(-100,0,0,0) }, uStill: { value: 0 }, uHeart: { value: null }, uRotor: { value: 0 }, uCh: { value: 0 }, uOn: { value: 0 }, uSeg: { value: new THREE.Vector2(1, 1) }, uRev: { value: 0 }, uLen: { value: W.len }, uTide: {value:0}, uBk: { value: new THREE.Vector4(-99, 0, 0, 0) }, uY: { value: W.y0 } };
    const solid = worldMat({ side: THREE.DoubleSide, uniforms: { ...u, uExposure: U.uExposure }, vs: VS, fs: FS }), shade = worldMat({ side: THREE.DoubleSide, uniforms: u, vs: VS, fs: 'void main(){oC=vec4(0);}' }), y0 = W.y0;
    this.valley = new THREE.Group(); this.well = new THREE.Group();
    this.group.add(this.valley, this.well);
    const add = (g, pos, cast = true) => { const m = new THREE.Mesh(g, solid); m.frustumCulled = false; m.renderOrder = 8; if (pos) m.position.copy(pos); this.valley.add(m); if (cast) { const c = new THREE.Mesh(g, shade); c.frustumCulled = false; P.shScene.add(c); (this.sh ??= []).push([m, c]); } return m; };
    const D = buildDock(W), C = V(DOCK.x, y0, DOCK.z); this.C = C; add(D.base); this.fly = D.fly.map(g => add(g, C)); this.gate = add(D.gate, V(RAMP.x, y0 - 12, GATE.z));
    const hoops=add(buildHoops(W),null,false);
    hoops.material=worldMat({vs:VS,fs:FS,uniforms:u,defines:{GUIDE:1},side:THREE.DoubleSide});
    // 錨島的心臟
    { const port = W.city.at(W.city.turn), uh = { ...u, uY: { value: W.wellY }, uEntry:{value: new THREE.Vector4(port.x, port.y, port.z, port.sl)} }, s2 = worldMat({ side: THREE.DoubleSide, uniforms: { ...uh, uExposure: U.uExposure }, vs: VS, fs: FS }), c2 = worldMat({ side: THREE.DoubleSide, uniforms: uh, vs: VS, fs: 'void main(){oC=vec4(0);}' }), put = (g, pos) => { const m = add(g, pos); this.well.add(m); m.material = s2; this.sh[this.sh.length - 1][1].material = c2; return m; }; const H = buildHeart(W); put(H.geo); this.core = put(H.core, H.C.clone().add(V(0,-64,0))); this.gim = [[13.5, 1.15, 13], [9.6, .85, 17], [10.8, .8, -46]].map(([r, w, y]) => put(gimbal(r, w), H.C.clone().add(V(0, y, 0)))); const v = { ...uh, ...fx.beamU }; this.water = new THREE.Group(); this.water.add(buildFall(W, v), buildGlow(H.C, v)); fx.beamScene.add(this.water); }
    u.uHeart.value = this.core.position;
    // 跳板：平時躺平在草裡，開通後尾端抬起
    { const N = rampPanels, g = new Build(), L = RAMP.z0 - RAMP.z1; for (let i = 0; i < N; i++) for (const s of [-1, 0, 1]) g.box(V(s * RAMP.w * .665, 0, -(i + .5) / N * L), V(RAMP.w * .325, 0, 0), V(0, .10, 0), V(0, 0, L / N * .47), s ? [.30, .31, .32] : LT, s === 0 ? 60 + i * .5 : 0); /* 兩側導邊 */ for (let i = 0; i < N; i++) for (const s of [-1, 1]) g.box(V(s * RAMP.w * 1.01, .07, -(i + .5) / N * L), V(.05, 0, 0), V(0, .16, 0), V(0, 0, L / N * .5), DK, 0); /* 底樑與尾端的唇 */ for (const q of [-1, 1]) g.box(V(q * RAMP.w * .72, -.16, -L / 2), V(.12, 0, 0), V(0, .10, 0), V(0, 0, L / 2), DK, 0); this.rampG = g.geo(); this.rampP = Float32Array.from(this.rampG.attributes.position.array); this.rampM = add(this.rampG, V(RAMP.x, y0, RAMP.z0)); this.L = L; }
    { const v = { ...u, ...fx.beamU }; this.way = buildStream(W, v); this.motes = new Motes(W, v); fx.beamScene.add(this.way, this.motes.m); } this.spin = 0;
    // 島面補丁：高度＋坡度＋範圍，覆蓋圖
    { const n = W.IN, c = 2 * W.HALFW / n, a = new Float32Array(n * n * 4), cv = new Uint8Array(n * n * 4), h = W.ih, o = {}; const z0 = W.zone; W.zone = 'isle'; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, k4 = k * 4; o.grass = .5; o.moist = .45; const g = (x, y) => h[clamp(y, 0, n - 1) * n + clamp(x, 0, n - 1)]; a[k4] = h[k]; a[k4 + 1] = (g(i + 1, j) - g(i - 1, j)) / (2 * c); a[k4 + 2] = (g(i, j + 1) - g(i, j - 1)) / (2 * c); a[k4 + 3] = W.im[k]; if (W.im[k] < 1.05) { W.coverAt(ANCHOR.x - W.HALFW + (i + .5) * c, ANCHOR.z - W.HALFW + (j + .5) * c, o); cv[k4] = o.pathDist / 12 * 255; } else cv[k4] = 255; cv[k4 + 1] = o.moist * 262; cv[k4 + 2] = o.grass * 300; cv[k4 + 3] = 40 * (.5 + .5 * Math.sin(i * .09 + Math.sin(j * .05) * 2)); } W.zone = z0;
      const tx = (d, t) => { const x = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, t); x.minFilter = x.magFilter = THREE.LinearFilter; x.needsUpdate = true; return x; }; U.tIH.value = tx(a, THREE.FloatType); U.tIC.value = tx(cv, THREE.UnsignedByteType); }
  }
  rooms(deep,vista,shaft) {
    // 光路上的雨瀑、井核心與地面的錨座彼此獨立。留著觀景台真能看到的那一組。
    this.valley.visible = !deep || vista;
    this.way.visible = this.valley.visible && this.W.open > 0;
    this.water.visible = this.well.visible = !deep || shaft;
    for (const [m,c] of this.sh) c.visible = m.visible && m.parent.visible;
  }
  update(dt, j, cam, isl, grass) {
    this.u.uStill.value = +reducedMotion();
    this.u.uTide.value=this.W.tideClock || 0;
    guidePressure(this.u.uPull.value,this.W,this.u.uStill.value);
    const W = this.W, u = this.u; u.uCh.value = j.st === 'down' || j.st === 'dock' ? j.ch : 1; u.uOn.value = W.open; u.uSeg.value.set(j.seg0 || 1, j.segD || 1); u.uRev.value = smooth(0, 1, W.open); { const p = j.p, on = W.zone === 'way', q0 = on ? W.near(p.x, p.z) : null, hs = on ? .79 * q0.sl / Math.hypot(1, q0.sl) : 0, q = on ? W.near(p.x + Math.sin(p.yaw) * hs, p.z - Math.cos(p.yaw) * hs) : null; /* 上坡時車輪著地點在重心前方 */ u.uBk.value.set(on ? q.s : -99, on ? q.lat / Math.cos(W.bankAt(q.s)) : 0, p.speed, on ? sat(1.6 - (p.y - .79 - q0.y) * 1.6) * (Math.abs(q.lat) < 3.9 ? 1 : 0) : 0); if (on && !u.uBk.value.w) u.uBk.value.w = .001; } this.way.visible = W.open > 0; this.motes.update(dt, U.uTime.value, W.zone === 'way' && !u.uStill.value);
    waterBounce(W,j.p,u.uPull.value,u.uBk.value.w,u.uStill.value);
    { const o = smooth(0, 1, W.open), [f, f2] = this.fly, C = this.C, t = U.uTime.value; f.rotation.y -= j.spin * dt * 1.1; f2.rotation.y += j.spin * dt * 1.7; const w = .035 * sat(Math.abs(j.spin)); f.rotation.x = w * Math.sin(t * 1.3); f.rotation.z = w * Math.cos(t * 1.1); f2.rotation.x = -.10 * o * Math.sin(t * .8) - w; f2.rotation.z = .10 * o * Math.cos(t * .7); f.position.set(C.x, C.y + 5.6 + 1.6 * u.uCh.value + .8 * o, C.z); f2.position.set(C.x, C.y + 9.6 + 1.2 * u.uCh.value + 2.2 * o, C.z); this.gate.position.y = C.y - 12 * (1 - smooth(0, 1, W.ramp)); this.gate.visible = W.ramp > 0; }
    // 減少動態只停配重環與表面流紋。吊軸照原時序升降，切換偏好時也沿用當下的角度。
    const now=U.uTime.value;
    if (this.lastTurn===undefined) u.uRotor.value=now;
    else if (!u.uStill.value) u.uRotor.value+=now-this.lastTurn;
    this.lastTurn=now;
    { const t = u.uRotor.value, o = smooth(0, 1, W.open), g = this.gim; g[0].rotation.set(.16 * Math.sin(t * .11) + .10, t * .10 * o, .12 * Math.cos(t * .13)); g[1].rotation.set(.42 * Math.sin(t * .17), -t * .17 * o, .30 * Math.cos(t * .12)); const k = W.zone === 'city' ? j.city.core : 0;
      this.core.position.y = W.wellY - 64 + 47.5*k;
      g[2].position.y = W.wellY - 46 + 29.5*k;
      g[2].rotation.set(.5 * Math.sin(t * .3), t * .4, .5 * Math.cos(t * .23)); }
    for (const [m, c] of this.sh) { c.position.copy(m.position); c.rotation.copy(m.rotation); c.visible = m.visible; } const k = smooth(0, 1, W.ramp);
    if (this.rk !== k) { this.rk = k; const a = this.rampG.attributes.position, P = this.rampP; for (let i = 0; i < a.count; i++) { const t = sat(-P[i * 3 + 2] / this.L); a.setY(i, P[i * 3 + 1] - .08 + RAMP.h * k * Math.pow(t, 1.55)); } a.needsUpdate = true; this.rampG.computeVertexNormals(); }
    // 鏡頭高過島緣：地形與草改畫島面，島模型的頂面收起來
    const c = cam.position, on = c.y > ANCHOR.y - 45 && Math.hypot(c.x - ANCHOR.x, c.z - ANCHOR.z) < 900; U.uIh.value.set(ANCHOR.x, ANCHOR.z, W.HALFW, on ? 1 : 0); isl.topOff.value = on ? 1 : 0; if (!this.jf) { this.jf = true; isl.joinFall(W); } grass.isle = on ? W : null;
  }
}
