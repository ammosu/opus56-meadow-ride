// 固定鏡位：每輪同一批、同一亂數、同一時間點，前後對照用
import * as THREE from 'three'; import { U } from '../render/glsl.js'; import { DOCK } from '../world/layout.js'; import { RAMP } from '../world/skyway.js'; import { PAD } from './delivery.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// at:[x,z,yaw,速度] sim:秒 input  cam:相對車（右,上,後）與看點，或 world 絕對
export const VIEWS = {
  // 主線：tr＝草徑第幾段的幾成處，自動騎幾秒；way＝重力流第幾公尺；isl＝島上草徑第幾點；dock＝錨座充能中；crash＝撞上後第幾秒
  // 其他下山路：rt＝哪條路、全長的幾成處
  rA9: { rt: ['A', .99], n: 4 }, rA1: { rt: ['A', .2] }, rA2: { rt: ['A', .6] }, rW1: { rt: ['W', .16] }, rW2: { rt: ['W', .42] }, rW3: { rt: ['W', .58] }, rW4: { rt: ['W', .74] }, rE1: { rt: ['E', .10] }, rE2: { rt: ['E', .24] }, rE3: { rt: ['E', .46] }, rE4: { rt: ['E', .72] }, rD1: { rt: ['D', .36] }, rD2: { rt: ['D', .46] }, rD3: { rt: ['D', .56] }, rW0: { rt: ['W', 0] }, rE0: { rt: ['E', 0] },
  jRidge: { j: 1, tr: [0, .35], v: 8, hour: 6.2, sim: 3 }, jHair: { j: 1, tr: [1, .16], v: 6, hour: 7, sim: 3 }, jMid: { j: 1, tr: [1, .5], v: 6, hour: 7.4, sim: 1, off: [26, 15, 30] },
  jRest: { j: 1, tr: [2, .3], v: 8, hour: 8, sim: 2 }, jRock: { j: 1, tr: [3, .3], v: 6, hour: 9, sim: 2.5 }, jLong: { j: 1, tr: [4, .15], v: 9, hour: 10, sim: 3 }, jWood: { j: 1, tr: [5, .3], v: 6, hour: 11, sim: 2.5 },
  jLog: { j: 1, tr: [5, .865], v: 5, hour: 11, sim: 2 }, jCut2: { j: 1, tr: [1, .118], v: 5, hour: 9.5, sim: .6, off: [5, 5, 7] }, jCut3: { j: 1, tr: [4, .5], v: 5, hour: 10, sim: .6 }, jCut: { j: 1, tr: [1, .098], v: 5, hour: 7.2, sim: 1.6 }, jGully: { j: 1, tr: [6, .3], v: 7, hour: 12, sim: 2.5 }, jDown: { j: 1, tr: [0, .97], v: 6, hour: 6.6, sim: 1, off: [2, 9, 9] },
  jDitch: { j: 1, tr: [6, .295], v: 7, hour: 12, sim: .5 }, jDitchS: { j: 1, tr: [6, .32], v: 6, hour: 12, sim: .8, off: [13, 7, 9] }, jDitchL: { j: 1, tr: [6, .335], v: 4, hour: 15, sim: .3, off: [3.5, 1.5, 6] },
  jLogC: { j: 1, tr: [5, .895], v: 0, hour: 10, sim: .3, off: [.6, 1.0, -7], fov: 50 },
  jCrash1: { j: 1, hit: 1, hour: 9, sim: .25 }, jCrash2: { j: 1, hit: 1, hour: 9, sim: .7 }, jCrash3: { j: 1, hit: 1, hour: 9, sim: 1.5 }, jCrash4: { j: 1, hit: 1, hour: 9, sim: 3.3 },
  jDock: { j: 1, dock: 0, v: 7, hour: 13, sim: 9 }, jOpen: { j: 1, dock: 1, v: 6, hour: 14, sim: 1.5 }, jDockA: { j: 1, dock: 0, v: 7, ch: .62, hour: 13, sim: .1, world: [40, 5, 414], lookA: [8, 62, 374], fov: 62 }, jDockC: { j: 1, dock: 0, v: 7, ch: .45, hour: 13, sim: 3 }, jGate: { j: 1, dock: 1, v: 7, hour: 14, sim: 3.2 },
  jWay3: { j: 1, way: 420, v: 13, hour: 15.6, sim: 2 }, jWayC: { j: 1, way: 300, v: 12, hour: 15, sim: 1, cam: [1.5, 1.0, 2.6], look: [0, .4, -.6], fov: 50 },
  jRing: { j: 1, way: 1130, v: 12, hour: 15.4, sim: 1.6, cam: [-2.4, 1.5, 1.6], look: [14, -2.5, -16], fov: 60 }, jWay1: { j: 1, way: 250, v: 12, hour: 15, sim: 2 }, jWay2: { j: 1, way: 1150, v: 12, hour: 16.4, sim: 2 }, jWayS: { j: 1, way: 700, v: 12, hour: 16, sim: 1, world: [150, 5, 520], lookA: [-160, 330, 60], fov: 74 },
  jIsle1: { j: 1, isl: 3, v: 6, hour: 17.4, sim: 3 }, jIsle2: { j: 1, isl: 90, v: 6, hour: 17.8, sim: 3 }, jWell: { j: 1, isl: 88, v: 6, hour: 16.7, sim: 1.6 }, jWellD: { j: 1, isl: 92, v: 6, hour: 16.7, sim: 1.6, at3: [-632, 673, -366], to3: [-600, 636, -330], fov: 62 }, jBeam: { j: 1, isl: 112, v: 6, hour: 16.9, sim: 1.6 }, jBeam2: { j: 1, isl: 177, v: 6, hour: 17.6, sim: 1.8 }, jFord: { j: 1, isl: 170, v: 6, hour: 17.4, sim: 1.5 }, jBank: { j: 1, isl: 144, v: 6, hour: 17.2, sim: 1.6 }, jLip: { j: 1, isl: 170, v: 6, hour: 17.4, sim: 2, at3: [-790, 648, 10], to3: [-742, 628, -60], fov: 60 }, jLook: { j: 1, isl: 'end', v: 1, hour: 18.6, sim: 9 },
  // 《順風行》：gd＝第幾趟的綁貨近景；bell＝按鈴後幾秒；worn＝同一條線騎過幾次；pad＝交割台；back＝退回的箱子；rain＝雨中的山坡（付來的雨）；lawn＝島上草地
  gSeed: { gd: 0 }, gSeedX: { gd: 0, dmg: .5 }, gGlass: { gd: 1 }, gGlassX: { gd: 1, dmg: .5 }, gGlassB: { gd: 1, behind: 1 }, gGlassY: { gd: 1, dmg: .5, behind: 1 }, gEarthB: { gd: 2, behind: 1 }, gGlassF: { gd: 1, felt: 1 }, gEarthF: { gd: 2, felt: 1 }, gEarth: { gd: 2 }, gEarthX: { gd: 2, dmg: .5, more: 1 }, gBell: { gd: 3 }, gBox: { gd: 4 },
  sBell0: { bell: 0 }, sBell1: { bell: .9 }, sBell2: { bell: 2.4 }, sWorn0: { worn: 0 }, sWorn1: { worn: 1 }, sWorn3: { worn: 3 }, sWorn5: { worn: 5 },
  sPad: { pad: 1 }, sPadC: { pad: 2 }, sOld: { pad: 3 }, sLift: { pad: 4 }, sReply: { reply: 1 }, sBack: { back: 1 }, sRain1: { rain: 1.2 }, sRain0: { rain: .1 }, sRainG: { rain: 1.2, at: 7.6 }, sRainY: { rain: .1, at: 7.6 }, sNight: { rain: 1, n: 3 }, sLawn: { lawn: 1 }, sLawnC: { lawn: 2 }, sLawnR: { lawn: 3 }, sLawnW: { lawn: 4 }, sEnd: { end: 13 }, sRing: { end: 26 },
  open: { title: 1, j: 1, hour: 5.3, sim: 1.2 },
  ride: { at: [-20, 800, -.1, 6], hour: 7.2, sim: 3, input: { pedal: 1 } },
  side: { at: [-60, 760, 0, 5.5], hour: 8.5, sim: 1.6, input: { pedal: 1 }, cam: [2.7, .95, -.1], look: [0, .98, -.05], fov: 45 },
  pedal: { at: [-1200, 560, 0, 5], hour: 16.5, sim: 1.5, input: { pedal: 1 }, cam: [1.55, .8, 1.25], look: [0, .85, .05], fov: 48 },
  front: { at: [-1200, 560, 0, 5], hour: 8.5, sim: 1.5, input: { pedal: 1 }, cam: [1.1, 1.2, -2.6], look: [0, .95, 0], fov: 38 },
  grass: { at: [60, 640, .3, 0], hour: 17.8, sim: .5, world: [66, .42, 634], lookW: [50, .1, 600], fov: 50, hideRig: 1 },
  track: { at: [-60, 760, 0, 6], hour: 9, sim: 4.5, input: { pedal: 1, steer: .12 }, cam: [1.5, 2.3, -3.2], look: [-.2, .2, 5], fov: 60 },
  macro: { at: [-60, 690, .3, 0], hour: 10.5, sim: .5, world: [-52, .34, 700], lookW: [-53.2, .1, 698.8], fov: 42, hideRig: 1 },
  low: { at: [-60, 690, .3, 0], hour: 7.4, sim: .5, world: [-52, .75, 700], lookW: [-70, .15, 684], fov: 55, hideRig: 1 },
  slope: { at: [-150, 480, .3, 0], hour: 9, sim: .3, world: [-60, 26, 830], lookW: [-180, -8, 420], fov: 50 },
  isle: { at: [0, 700, 0, 0], hour: 8.2, sim: .5, world: [20, 6, 860], lookA: [600, 2050, -9000], fov: 46 },
  mainC: { at: [0, 700, 0, 0], hour: 8.2, sim: .5, world: [20, 40, 860], lookA: [1300, 2700, -9200], fov: 30, clear: 1 },
  hullC: { at: [0, 700, 0, 0], hour: 9.5, sim: .5, world: [20, 40, 860], lookA: [1500, 2350, -9200], fov: 11, clear: 1 },
  haloC: { at: [0, 700, 0, 0], hour: 16, sim: .5, world: [20, 40, 860], lookA: [-4700, 2950, -7600], fov: 20, clear: 1 },
  westC: { at: [0, 700, 0, 0], hour: 9, sim: .5, world: [20, 40, 860], lookA: [-8800, 2400, -2300], fov: 26, clear: 1 },
  nightC: { at: [0, 700, 0, 0], hour: 22.6, sim: .5, world: [20, 40, 860], lookA: [600, 2500, -9200], fov: 34, clear: 1, stage: 7 },
  terrC: { at: [0, 700, 0, 0], hour: 11, sim: .5, world: [20, 40, 860], lookA: [6300, 2350, -6400], fov: 20, clear: 1 },
  eastC: { at: [0, 700, 0, 0], hour: 15, sim: .5, world: [20, 40, 860], lookA: [9100, 3200, 2100], fov: 18, clear: 1 },
  southC: { at: [0, 700, 0, 0], hour: 15, sim: .5, world: [20, 40, 860], lookA: [-2600, 2900, 8200], fov: 22, clear: 1 },
  wandC: { at: [0, 700, 0, 0], hour: 9, sim: .5, shade: [-400, 300], world: [20, 40, 860], lookA: [2825, 3370, 1404], fov: 30, clear: 1 },
  ringC: { at: [0, 700, 0, 0], hour: 9, sim: 14, world: [20, 40, 860], lookA: [3600, 3100, -9200], fov: 9, clear: 1, stage: 7 },
  duskC: { at: [0, 700, 0, 0], hour: 19.4, sim: .5, world: [20, 40, 860], lookA: [600, 2300, -9200], fov: 38, stage: 4, clear: 1 },
  tele: { at: [0, 700, 0, 0], hour: 8.2, sim: .5, world: [20, 40, 860], lookA: [1100, 2300, -9200], fov: 15 },
  shadow: { at: [-60, 520, .2, 6], hour: 9.5, sim: 1, input: { pedal: 1 }, shade: [-560, 420], world: [120, 30, 780], lookW: [-60, 0, 380], fov: 62 },
  shadeC: { at: [-60, 520, .2, 6], hour: 9.5, sim: 1, shade: [-560, 420], world: [-300, 1150, 2100], lookW: [-480, 0, 420], fov: 62, clear: 1, hideRig: 1 },
  flowers: { at: [-420, 350, -.1, 5], hour: 8.4, sim: 2, input: { pedal: 1 } },
  creek: { at: [262, -484, .25, 4.5], hour: 15.5, sim: 1.6, input: { pedal: 1 }, world: [272, 2.1, -486], lookW: [252, .2, -499], fov: 62 },
  dusk: { at: [-120, 560, -.75, 6], hour: 19.15, sim: 2, input: { pedal: 1 } },
  night: { at: [-120, 640, 0, 5], hour: 23.4, sim: 2, input: { pedal: 1 } },
  dawnS: { at: [-20, 800, 0, 6], hour: 5.1, sim: 1, input: { pedal: 1 } },
  mornS: { at: [-20, 800, .9, 6], hour: 6.6, sim: 1, input: { pedal: 1 } },
  noonS: { at: [-20, 800, 0, 6], hour: 12.2, sim: 1, input: { pedal: 1 } },
  goldS: { at: [-20, 800, 0, 6], hour: 18.2, sim: 1, input: { pedal: 1 } },
  sunsS: { at: [-20, 800, -.95, 6], hour: 19.0, sim: 1, input: { pedal: 1 } },
  blueS: { at: [-20, 800, 0, 6], hour: 20.2, sim: 1, input: { pedal: 1 } },
  nightS: { at: [-20, 800, 0, 6], hour: 23.2, sim: 1, input: { pedal: 1 } },
  cloudS: { at: [0, 700, 0, 0], hour: 10, sim: .5, world: [20, 3, 860], lookA: [-5200, 2900, -6200], fov: 52, hideRig: 1 },
  brook: { at: [53, -431, 0, 3], hour: 11, sim: .5, world: [50.0, 1.6, -443.4], lookW: [40.1, .1, -440.4], fov: 62, hideRig: 1 },
  lake: { at: [-1010, -640, -1.15, 5], hour: 9.6, sim: 1.5, input: { pedal: 1 }, world: [-1052, 3.2, -640], lookW: [-1180, 2.5, -760], fov: 62 },
  herd: { at: [-1150, 545, .5, 5], hour: 8.6, sim: 1.5, input: { pedal: 1 } },
  tors: { at: [716, -1246, .4, 5], hour: 15.5, sim: 1.5, input: { pedal: 1 } },
  first: { at: [-40, 700, -.1, 7], hour: 8, sim: 2.5, input: { pedal: 1 }, mode: 'first' },
  phone: { at: [-20, 760, -.1, 7], hour: 18.6, sim: 2.5, input: { pedal: 1, steer: .5 }, size: [390, 844] },
};
// 主線鏡位的擺位：回傳 [x, z, 朝向, 速度]，並把流程設到那個階段
function place(g, v) { const W = g.W3, J = g.jn, T = J.T, f = (a, b, z = 1) => Math.atan2(b[0] - a[0], -(b[z] - a[z])); if (v.hit) { const o = [...W.t.obst.values()].flat().filter(o => o.kind === 'rock' && o.r > .6 && T.some(q => q[4] === 3 && Math.hypot(q[0] - o.x, q[1] - o.z) < 5.5)).sort((a, b) => b.r - a.r)[1], q = T.reduce((a, b) => Math.hypot(b[0] - o.x, b[1] - o.z) < Math.hypot(a[0] - o.x, a[1] - o.z) ? b : a), i = T.indexOf(q), a = T[i - 3], y = f(a, [o.x, o.z]); J.i = i - 3; return [o.x - Math.sin(y) * (o.r + 2.2), o.z + Math.cos(y) * (o.r + 2.2), y, 10]; }
  if (v.tr) { const L = T.map((q, i) => i).filter(i => T[i][4] === v.tr[0]), i = L[Math.floor(L.length * v.tr[1])]; J.i = i; J.sec = v.tr[0]; return [T[i][0], T[i][1], f(T[i], T[i + 1]), v.v]; }
  J.st = 'dock'; if (v.dock != null) { if (v.dock) { J.ch = 1; J.st = 'launch'; W.open = W.ramp = 1; return [RAMP.x, RAMP.z0 + 26, 0, v.v]; } if (v.ch) { J.ch = v.ch; J.seg0 = 8; J.segD = -1; } return [DOCK.x + DOCK.r, DOCK.z, 0, v.v]; }
  W.open = W.ramp = 1; J.ch = 1; if (v.way != null) { J.st = 'cross'; W.zone = 'way'; W.s = v.way; const a = W.way[v.way], b = W.way[v.way + 3]; return [a[0], a[2], f(a, b, 2), v.v]; }
  J.st = 'isle'; W.zone = 'isle'; const n = W.isle.length, i = v.isl === 'end' ? n - 3 : v.isl; J.ii = i; return [...W.isle[i], f(W.isle[i], W.isle[i + 1]), v.v]; }
// 《順風行》的鏡位：直接把故事擺到那一刻
function storyView(g, name, v) {
  let T = g.jn.T; const S = g.story, d = S.dl, c = g.camera, p = g.phys, run = (s, o = { pedal: 0, brake: 1, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }) => { g.simInput = o; for (let i = 0; i < Math.round(s * 60); i++) g.update(1 / 60); }, H = (x, z) => g.W3.height(x, z), look = (a, b, f) => { c.position.set(...a); c.lookAt(...b); c.fov = f; c.updateProjectionMatrix(); c.updateMatrixWorld(); }, face = i => Math.atan2(T[i + 1][0] - T[i][0], -(T[i + 1][1] - T[i][1])), put = (i, sp = 0) => { g.jn.i = i; p.reset(T[i][0], T[i][1], face(i), sp); g.cam.snap(); }, rel = (r, u, b) => { const C = Math.cos(p.yaw), s = Math.sin(p.yaw); return [p.x + C * r - s * b, p.y - .79 + u, p.z + s * r + C * b]; };
  const trip = (n, m = 0, k = 0) => { d.n = n; d.lush = .6; d.setup(); g.jn.setRoute(v.route || 'A'); T = g.jn.T; d.more = m; d.felt = v.felt || 0; d.dmg = k; if (k) d.sh = { x: .03, z: 0, r: .16 }; d.apply(); S.stand(); S.sync(true); };
  g.manual = true; g.hideUI = !v.ui; g.mode = 'journey'; g.reset(8); g.time = 100; g.state = 'ride'; S.worn.clear(); S.enter(null); g.islands.wz = -1500; g.islands.wx = 1500; g.auto = false; g.rig.root.visible = true; S.wx.rain = S.wx.dim = 0; S.world.uAns.value = 0; S.B = null; U.uBell.value.w = 0; S.world.uR.value = U.uRn.value = 0;
  if (v.rt) { const n = v.n ?? { A: 0, W: 1, E: 2, D: 3 }[v.rt[0]]; v = { ...v, route: v.rt[0] }; trip(n); const i = Math.floor((T.length - 40) * v.rt[1]); if (i) { d.go(); g.jn.i = i; put(i, 7); } const [h, s] = [d.trip.hour, d.trip.span]; g.hour = h + s * v.rt[1]; S.wx && Object.assign(U, U); if (i) for (let k = 0; k < 150; k++) { g.simInput = g.jn.auto('careful'); g.update(1 / 60); } else run(1); }
  if (v.gd != null) { trip(v.gd, v.more, v.dmg); d.go(); put(26, 5); g.hour = 9.5; run(1.2, { pedal: .6, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }); if (v.behind) look(rel(.35, 2.0, 2.5), rel(0, .95, .3), 40); else look(rel(1.35, 1.35, 1.75), rel(0, .86, .26), 46); }
  if (v.bell != null) { trip(0); d.go(); put(300); g.hour = 7.2; run(1); if (v.bell) { S.ring(); run(v.bell); } const q = rel(-.6, 0, 6); look([q[0], H(q[0], q[2]) + 4.4, q[2]], rel(1, .2, -22), 58); }
  if (v.worn != null) { trip(0); const L = [], n0 = T.length - 34, a = T[n0], y = face(n0); for (let i = 0; i < 34; i++) { const s = i * 1.6 - 8, k = 7 + 1.8 * Math.sin(i * .27); L.push([a[0] + Math.sin(y) * s + Math.cos(y) * k, a[1] - Math.cos(y) * s + Math.sin(y) * k]); } S.worn.rides = Array.from({ length: v.worn }, () => [L]); S.worn.build(); S.sync(true); g.hour = 9; put(n0 - 9); run(.4); g.rig.root.visible = false; const b = L[2], e = L[15]; look([b[0], H(b[0], b[1]) + 1.7, b[1]], [e[0], H(e[0], e[1]) + .1, e[1]], 58); }
  if (v.pad) { trip(0); d.go(); g.jn.st = 'pad'; put(T.length - 6); p.reset(PAD.stop.x, PAD.stop.z, face(T.length - 6)); g.hour = 10; run(1.6); if (v.pad === 2) look([PAD.stop.x + .4, H(PAD.stop.x, PAD.stop.z) + 1.7, PAD.stop.z + 1.6], [PAD.x + .6, H(PAD.x, PAD.z) + .6, PAD.z], 52); if (v.pad === 4) { const y = face(T.length - 6), x = PAD.stop.x - Math.sin(y) * 14, z = PAD.stop.z + Math.cos(y) * 14; p.reset(PAD.stop.x - Math.sin(y) * 10.6, PAD.stop.z + Math.cos(y) * 10.6, y + Math.PI, 3.5); g.cam.snap(); run(v.at ?? 2.2); } if (v.pad === 3) { const o = S.world.old.position; look([o.x - 2.2, o.y + .9, o.z - 1.7], [o.x, o.y + .1, o.z], 48); } }
  if (v.reply) { trip(4); d.go(); put(v.ri ?? 403); run(.6); S.ring(); run(v.at ?? 6.4); }
  if (v.back) { trip(2); g.hour = 14.2; run(.5); const o = S.world.back.position, y = S.world.back.rotation.y; look([o.x + Math.sin(y + .35) * 1.9, o.y + .95, o.z + Math.cos(y + .35) * 1.9], [o.x, o.y + .16, o.z], 40); }
  if (v.rain) { trip(v.n ?? 1); d.res = { n: d.n, good: d.trip.good, rain: v.rain, q: v.rain > .5 ? 1 : .2, late: false }; S.scene(d.res); run(v.at ?? (v.n === 3 ? 6.2 : 4.4)); }
  if (v.lawn) { trip(4); d.go(); g.hour = 17.8; g.jn.st = 'isle'; g.W3.zone = 'isle'; g.W3.open = g.W3.ramp = 1; const L = g.W3.isle, i = v.lawn === 3 ? v.li ?? 177 : L.length - 9; g.jn.ii = i; p.reset(L[i][0], L[i][1], Math.atan2(L[i + 1][0] - L[i][0], -(L[i + 1][1] - L[i][1]))); run(.5); g.cam.snap(); run(.3); if (v.lawn === 3) { p.vx = Math.sin(p.yaw) * 6; p.vz = -Math.cos(p.yaw) * 6; run(1.1, { pedal: .5, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }); for (let i = 0; i < 16; i++) g.draw(0); return name; } const A = S.world.lawnAt, f = (x, y, z) => [A.x + Math.cos(A.yaw) * x + Math.sin(A.yaw) * z, A.y + y, A.z - Math.sin(A.yaw) * x + Math.cos(A.yaw) * z], w = v.lawn === 1 ? f(4, 3.4, 15) : v.lawn === 4 ? f(-1.2, 1.7, -3.2) : f(3.2, 1.7, 4.4); w[1] = Math.max(w[1], g.W3.isleH(w[0], w[2]) + 1.5); look(w, v.lawn === 1 ? f(0, 1.4, -4) : v.lawn === 4 ? f(-1.4, 2.1, -8) : f(-.4, .9, -1.5), v.lawn === 1 ? 50 : 46); g.sky3.update(0, g.jn, c, g.islands, g.grass); }
  if (v.end) { /* 五趟各騎各的路：四條線都在山上，第一條騎兩次 */ const line = T => { const L = []; for (let i = 0; i < T.length; i++) { const a = T[Math.max(0, i - 1)], b = T[Math.min(T.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = 5 * Math.sin(i * .11); L.push([T[i][0] + (b[1] - a[1]) / l * k, T[i][1] - (b[0] - a[0]) / l * k]); } return [L]; }; S.worn.rides = ['A', 'W', 'E', 'D', 'A'].map(r => line(g.data.routes[r])); S.worn.build(); trip(4); d.go(); g.jn.st = 'isle'; g.W3.zone = 'isle'; g.W3.open = g.W3.ramp = 1; g.hour = 18.3; const K = g.W3.look; p.reset(K[0] - 6, K[1], 1.57, 3); run(v.end + 1.5); }
  for (let i = 0; i < 16; i++) g.draw(0); return name;
}
export function runView(g, name, o = {}) {
  if (['rt', 'gd', 'bell', 'worn', 'pad', 'back', 'rain', 'lawn', 'end', 'reply'].some(k => VIEWS[name]?.[k] != null)) return storyView(g, name, { ...VIEWS[name], ...o }); if (g.story.on) { g.story.leave(); g.rig.root.visible = true; }
  const v = { ...VIEWS[name], ...o }; g.manual = true; g.hideUI = v.title ? false : true; g.mode = v.j ? 'journey' : 'roam'; g.reset(v.hour); g.time = 100; if (v.stage != null) g.setStage(v.stage, true); g.islands.wz = v.shade ? v.shade[1] : -1500; g.islands.wx = v.shade ? v.shade[0] : 1500; g.override = null; if (v.title) { g.state = 'title'; } else { g.state = 'ride'; const [x, z, y, s] = v.at || place(g, v); g.phys.reset(x, z, y, s); g.cam.mode = v.mode || 'chase'; g.cam.snap(); }
  g.rig.root.visible = !v.hideRig; g.simInput = { pedal: 0, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0, ...(v.input || {}) }; if (v.j && !v.title && !v.hit) { g.simInput = null; g.auto = true; } g.cam.ox = 0; g.cam.oy = .1; g.P.sky.update(g.hour, g.wx, g.time); const n = Math.max(1, Math.round(v.sim * 60)); for (let i = 0; i < n; i++) g.update(1 / 60); g.auto = false; if (v.off) { const p = g.phys, c = Math.cos(p.yaw), s = Math.sin(p.yaw); const w = [p.x + c * v.off[0] - s * v.off[2], p.z + s * v.off[0] + c * v.off[2]]; v.world = [w[0], v.off[1], w[1]]; v.lookA = [p.x + s * 30, p.y - 6, p.z - c * 30]; v.fov = 60; } if (v.pose) Object.assign(g.phys, v.pose);
  if (v.at3) { const c = g.camera; c.position.set(...v.at3); c.lookAt(...v.to3); c.fov = v.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); g.sky3.update(0, g.jn, c, g.islands, g.grass); }
  if (v.cam || v.world) { const c = g.camera, p = g.phys; if (v.cam) { const m = new THREE.Matrix4().makeRotationY(-p.yaw), f = a => V(a[0], a[1], a[2]).applyMatrix4(m).add(V(p.x, p.y - .79, p.z)); c.position.copy(f(v.cam)); c.position.y = Math.max(c.position.y, g.data.height(c.position.x, c.position.z) + .2); c.lookAt(f(v.look)); } else { const [x, y, z] = v.world; c.position.set(x, g.data.height(x, z) + y, z); if (v.lookA) c.lookAt(...v.lookA); else c.lookAt(v.lookW[0], g.data.height(v.lookW[0], v.lookW[2]) + v.lookW[1], v.lookW[2]); } c.fov = v.fov || 50; c.updateProjectionMatrix(); c.updateMatrixWorld(); }
  const cl = g.wx.cloud; if (v.clear) g.wx.cloud = .05; g.fx.beamScene.visible = !v.clear; /* 連畫幾格讓抗鋸齒收斂，和玩家停下來看到的一樣 */ for (let i = 0; i < 16; i++) g.draw(0); g.wx.cloud = cl; g.fx.beamScene.visible = true; return name;
}
