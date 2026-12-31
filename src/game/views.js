// 固定鏡位：每輪同一批、同一亂數、同一時間點，前後對照用
import { LIFT_RATE } from './city-ride.js';
import * as THREE from 'three'; import { U } from '../render/glsl.js'; import { DOCK } from '../world/layout.js'; import { RAMP } from '../world/skyway.js'; import { PAD } from './delivery.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// at:[x,z,yaw,速度] sim:秒 input  cam:相對車（右,上,後）與看點，或 world 絕對
export const VIEWS = {
  // 固定取相同樓層、時間點與訂單。沒有另加測試用燈光。
  cVillage: { intro: 2.3, ui: 1 }, cBoss: { intro: 6.8, ui: 1 }, cBind: { intro: 11.5, ui: 1 },
  cEaves: {intro:.36,ui:1}, cFarm: {intro:4.13,ui:1}, cTools:{intro:8.31,ui:1},
  cFrontPortrait: { intro:3.5,ui:1,size:[390,844] }, cDoorPortrait: { intro:7,ui:1,size:[390,844] },
  cPorchPortrait: { intro:4.24,ui:1,size:[390,844] }, cCratePortrait: { intro:8.78,ui:1,size:[390,844] },
  cLoose: { intro:9.2,ui:1 }, cRibbonPortrait: { intro:11.2,ui:1,size:[390,844] }, cTied: { intro:13.5,ui:1 },
  cShoulderPortrait: { intro:16.6,ui:1,size:[390,844] }, cRoof: { intro:21.6,ui:1 }, cHeadUpPortrait: { intro:25.8,ui:1,size:[390,844] },
  cRider: { intro: 15, ui: 1 }, cLook: { intro: 25.4, ui: 1 }, cOrder: { order: 0, ui: 1 },
  cRain: { checkIn:0, advance:0, ui:1 }, cTip: { checkIn:0, advance:67, ui:1 }, cTipPortrait: { checkIn:1, advance:62, ui:1, size:[390,844] },
  cWorkbench: { checkIn:0, advance:63, at:1.71, ui:1 }, cUnwrap: { checkIn:1,advance:48,at:2.54,ui:1 },
  cRubber: { checkIn:2,advance:62,at:2.15,ui:1 }, cPartsPortrait: { checkIn:2,advance:43,at:2.73,ui:1,size:[390,844] },
  cFourth: { checkIn:3, advance:41, ui:1, at:5.45 }, cNightField: { checkIn:1, advance:41, ui:1 }, cNightHome: { checkIn:2, advance:68, ui:1 }, cLate: { checkIn:2, advance:-41, damage:.57, ui:1 },
  cDry: { checkIn:0, advance:0, after:1 }, cWet: { checkIn:0, advance:67, after:1 },
  cDrySlope: { checkIn:0, advance:0, after:1, slope:18 }, cWetSlope: { checkIn:0, advance:67, after:1, slope:18 },
  cDried: { checkIn:0, advance:0, after:1, slope:58 }, cSprout: { checkIn:0, advance:67, after:1, slope:58 },
  cAsked: { checkIn:1, advance:67, after:1, ui:1 }, cRequestPortrait: { checkIn:1, advance:67, after:1, ui:1, size:[390,844] },
  cPads: { gear:1 }, cTies: { gear:2 }, cBoth: { gear:2,more:1 }, cTiedBell: { gear:3, close:1 }, cExtra: { gear:3,close:1,more:1 }, cTires: { gear:3 }, cStrapped: { gear:4 },
  cGiftOne: { clue:0, gift:1 }, cGiftTwo: { clue:1, gift:1 }, cGiftThree: { clue:2, gift:1 },
  cLamp: { clue:0 }, cCurtain: { clue:1 }, cPassing: { clue:2, at:4.13 }, cClue: { clue:3 },
  cSkyPortrait: { clue:3, size:[390,844] }, cCloudy: { clue:3, late:1 }, cPackage: { clue:1, table:1,ui:1 },
   cShut: { city: -23, door:0 }, cGate: { city: -11, door:.22 }, cThreshold: { city: -5, door:.55 },
   cBridge: { city: -2, door: .84 }, cShaft: { city: 38, ribs: 1 }, cWellHigh: { city: 50 },
  cHeart: { city: 149 }, cWindows: { city: 224.7, windows: 1 }, cRing: { city: 201, ring: 1.42 }, cWellLow: { city: 281 }, cHall: { city: 412 }, cGarden: { city: 527 },
  cSluice:{ city:62.76, windows:1 }, cJet:{ city:55.9 },
  cWash: { city:51.6, windows:1 }, cRainPipe:{ city:159.3, windows:1 }, cSill:{city:168.12,windows:1},
  cTeapot:{city:234.7,windows:1}, cLettersBox:{city:308.1,windows:1}, cBalcony:{city:199.6,ring:1.844},
  cFreight: { city:360.5 }, cLampRow: { city:383, glass:1 }, cBroken: { city:383, glass:0 },
  cTruck: {city:392.15, aboveTrack:1}, cShade:{city:394.77, closeLamp:1, glass:1}, cSort: {city:392.22, windows:-1}, cBay:{city:451.1, windows:-1}, cWarehouse: {city:392.28, windows:1}, cChute: {city:421.163, windows:-1}, cHallRing: { city:408, glass:.12, ring:1.72 },
  cSkylight: { city: 564, skylight:1 }, cCap: { city: 566, cap: 1 }, cYoung: { city: 501 }, cSeeds: { city: 498.2, windows:1 }, cSoil: { city: 551.4, windows:-1 }, cWorker: { city: 674, windows:1 }, cBloom: { city: 744 }, cBeds: { city: 688 }, cGallery: { city: 830 }, cDeck: { city: 894 },
  cTap: {city:806.74,visit:2.68}, cTapPortrait: {city:806.74,visit:2.68,size:[390,844]}, cNeighbor:{city:810.67,windows:1,visit:2.69},
  cKnob:{city:810.75,visit:2.68,knob:1}, cWait:{city:810.66,windows:1,visit:1.23}, cWalk:{city:810.63,windows:1,visit:5.12},
  cSeat: {city:820.63, windows:-1}, cCorner: {city:846}, cAtHome:{city:840,ring:1.37},
  cBackwards:{city:399.11,turnBike:3.14,ui:1,ring:1.45}, cWrong:{city:163.67,turnBike:3.1416,ring:1.65,mode:'first'},
  cAcross:{city:737.7,turnBike:1.67,ui:1,ring:1.56,mode:'first'}, cFernBell:{city:602.6,ring:1.47}, cViewBell:{city:892.19,ring:1.535},
  cUpBell:{city:969.85,lift:2.69,ring:1.21}, cBridgeBell:{city:3.53,ring:1.813,mode:'first'},
  cKeel: { city: 896, keel:[-668,568,-24],fov:37 }, cLanding: { city: 875 }, cCounter: { city:905.5 }, cWaiting: { city:892.46, windows:1 }, cReturnBin: { city:896.92, windows:1 },
  cReceiptDesk:{city:882.95,windows:1}, cPacking:{city:890.21,windows:1}, cHandcart:{city:895.35,windows:1},
  cBench:{city:902.83,windows:1}, cStaffSide:{city:900.2,turnBike:3.14},
  cOverlook: { city: 897.2, hour:18.37 }, cOverlookPortrait:{city:897.2,hour:18.37,size:[390,844]}, cFlank:{city:898,windows:-1},
  cBelow: { city: 897, below: true,h:2.94,l:-2.73,sight:[-184,201,702],fov:56 }, cUnload: { city:910.6,meet:1.81,ui:1 }, cSlide: { city:910.6,meet:3.81,ui:1 },
  cHatch: { city:910.6,meet:5.48,ui:1 }, cNod: { city:910.6,meet:6.12,ui:1 }, cMeet: { city: 910.8, meet: 7.1, ui: 1 },
  cEye: { city:910.6,meet:8.1,mode:'first',ui:1 }, cTurn: { city:910.7, meet:10.3,mode:'orbit',ui:1 },
  cFarewell:{city:922.2}, cRainTiles:{city:934.1}, cMural:{city:941.4,windows:1}, cJacket:{city:937.12,windows:-1}, cTilesBell:{city:941.7,ring:1.277}, cWhite:{city:947},
  cExit: { city: 939 }, cSouthGate: {city:951.3}, cLobby:{city:958.15}, cBoard:{city:965.2},
  cLiftIn:{city:960.2,mode:'first'}, cApproachPortrait:{city:961.47,ui:1,size:[390,844]},
  cLower: {city:970, lift:.68}, cUp:{city:970,lift:3.67}, cHalf:{city:970,lift:4.976}, cVent:{city:970,lift:7.206},
  cUpper:{city:970,lift:9.64}, cDay:{city:970,lift:10.2}, cSlideOut:{city:970,lift:11.35},
  cPulley:{city:970,lift:11.38,outer:[-740,663,-119],sight:[-739,661.79,-128.5],fov:53},
  cFreeBypass:{city:970,lift:11.91,freePort:1}, cPortAway:{city:970,lift:11.91,freePort:2}, cArchBack:{city:970,lift:11.81,outer:[-733,660,-144]},
  cLandingDay:{city:970,lift:11.548,outer:[-724,662,-113]}, cTower:{city:970,lift:11.587,outer:[-746,658,-108]},  cLift: { city: 970, lift: 8.8 }, cReturn: { city: 970, lift: 11.7 },
  cOldBike:{pad:3}, cHill:{lawn:3,li:175,hour:18.42}, cCoat:{lawn:3,li:178,hour:18.42},
  cCoatPortrait:{lawn:3,li:178,hour:18.42,size:[390,844]}, cLampPost:{lawn:1,hour:18.42},
  cLearner:{lawn:2}, cLowWindow:{lawn:4,hour:18.42}, cDusk:{lawn:1,hour:19.5},
  cLetters:{end:13,ui:1}, cCliffBell:{end:23.4,ui:1},
  cEnd: { end: 30.5, ui: 1 }, cPortrait: { city: 910.8, meet: 7.1, ui: 1, size: [390, 844] },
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
  // 《回聲驛》：gd＝第幾趟的綁貨近景；bell＝按鈴後幾秒；worn＝同一條線騎過幾次；pad＝交割台；back＝退回的箱子；rain＝雨中的山坡；lawn＝島上草地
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
// 《回聲驛》的鏡位：直接把故事擺到那一刻
function storyView(g, name, v) {
  let T = g.jn.T; const S = g.story, d = S.dl, c = g.camera, p = g.phys, run = (s, o = { pedal: 0, brake: 1, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }) => { g.simInput = o; for (let i = 0; i < Math.round(s * 60); i++) g.update(1 / 60); }, H = (x, z) => g.W3.height(x, z), look = (a, b, f) => { c.position.set(...a); c.lookAt(...b); c.fov = f; c.updateProjectionMatrix(); c.updateMatrixWorld(); }, face = i => Math.atan2(T[i + 1][0] - T[i][0], -(T[i + 1][1] - T[i][1])), put = (i, sp = 0) => { g.jn.i = i; p.reset(T[i][0], T[i][1], face(i), sp); g.cam.snap(); }, rel = (r, u, b) => { const C = Math.cos(p.yaw), s = Math.sin(p.yaw); return [p.x + C * r - s * b, p.y - .79 + u, p.z + s * r + C * b]; };
  const trip = (n, m = 0, k = 0) => { d.n = n; d.lush = .6; d.setup(); g.jn.setRoute(v.route || 'A'); T = g.jn.T; d.more = m; d.felt = v.felt || 0; d.dmg = k; if (k) d.sh = { x: .03, z: 0, r: .16 }; d.apply(); S.stand(); S.sync(true); };
  g.manual = true; g.hideUI = !v.ui; g.mode = 'journey'; g.reset(8); g.time = 100; g.state = 'ride'; S.worn.clear(); S.enter(null); g.islands.wz = -1500; g.islands.wx = 1500; g.auto = false; g.rig.root.visible = true; S.wx.rain = S.wx.dim = 0; S.world.uAns.value = 0; S.B = null; U.uBell.value.w = 0; S.world.uR.value = U.uRn.value = 0;
  g.ui.ln.classList.remove('show','chapter'); g.ui.lT = 0; g.ui.hT = 0;
  g.ui.hq.length = 0; g.ui.hint.classList.remove('show'); g.fade = 1;
  g.cam.ox = 0; g.cam.oy = .1; g.cam.dist = 4; g.cam.fov = 58;
  const tracks=()=>{ const line = T => { const L = []; for (let i = 0; i < T.length; i++) { const a = T[Math.max(0, i - 1)], b = T[Math.min(T.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = 5 * Math.sin(i * .11); L.push([T[i][0] + (b[1] - a[1]) / l * k, T[i][1] - (b[0] - a[0]) / l * k]); } return [L]; }; S.worn.rides = ['A', 'W', 'E', 'D', 'A'].map(r => line(g.data.routes[r])); S.worn.build(); };
  if (v.intro != null || v.order != null) {
    trip(v.order || 0); S.open();
    S.sc.t = (v.intro ?? 26) - .1; run(.1); if (v.order != null) { S.sc && run(.1); run(1); }
  }
  if (v.checkIn != null) {
    trip(v.checkIn);
    for (let n = 0; n <= v.checkIn; n++) {
      d.n = n; d.t = d.trip.par - v.advance; d.dmg = v.damage || 0; d.settle();
    }
    d.st = 'paid'; S.scene(d.res); run(v.at ?? (v.after ? 9.3 : 3.6));
    if (v.after) { g.cam.snap(); run(.12); }
    if (v.slope) { d.go(); T=g.jn.T; put(v.slope,5); run(.2); }
  }
  if (v.gear) {
    trip(v.gear,v.more); d.log = Array.from({length:v.gear},()=>({early:true})); d.apply();
    d.go(); g.hour=9.6; run(.28);
    const [from,point]=v.gear===1 ? [[-1.16,.47,-.55],[0,.48,-.52]] : v.gear===3 && !v.close ? [[-2.76,.79,1.12],[0,.72,0]] : [[-.79,1.49,1.49],[0,1.09,.62]];
    look(rel(...from),rel(...point),v.gear===1?29:37);
  }
  if (v.clue != null) {
    trip(v.clue); d.log=Array.from({length:v.clue},()=>({early:true}));d.apply(); d.go();
    g.hour = v.gift?9.7:d.trip.hour+d.trip.span; g.jn.st = 'pad'; p.reset(PAD.stop.x, PAD.stop.z + 13, -.73); d.t = d.trip.par + (v.late?5:-56);
    d.st = 'leave'; d.settle(); d.apply(); S.event('drop'); g.cam.snap(); run(2);
    const a=S.world.table.position;
    if(v.gift) { run(3.20);look([a.x+.05,a.y+1.24,a.z+1.05],[a.x,a.y+.73,a.z],28); }
    else if(v.table) run(v.at??2.96);
    else if(v.late) {run(.76);S.window.look(c,1);}
    else run((v.at??5.81)-2,{pedal:0,brake:0,steer:0,rear:0,hop:true,pitch:0,sprint:false});
  }
  if (v.city != null) {
    trip(4); d.go(); g.hour = v.hour ?? 17.8; g.ui.slip(null);
    const j = g.jn, W = g.W3, r = j.city, a = W.city, s = v.city;
    if(s>a.deck-48)tracks();
    // 走完光路與螺旋道的承環已對準結局角度。從井裡直接取景也要在同一個位置。
    g.islands.aim={a:W.ringAt,now:true};g.islands.update(g.time,0,p,g.stage);
    d.log = [{ q:1 }, { q:v.glass ?? .85 }, { q:.88, more:v.more ?? 1 }, { q:1 }];
    W.open = W.ramp = j.ch = 1;
    if (s < 0) {
      const q = a.at(s); W.zone = j.st = 'isle'; j.ii = 87;
      p.reset(q.x, q.z, q.yaw); a.door = v.door ?? .44; g.cam.snap(); run(.4);
    } else {
      r.enter(s,v.lat,v.turnBike!=null?a.at(s).yaw+v.turnBike:undefined); r.received = s > a.desk;
      if (v.visit) r.visit=v.visit-.45;
      if (v.meet) r.meet = v.meet - .45;
      const warm = v.lift ? Math.min(.45,(v.lift-.001)/LIFT_RATE) : .45;
      if (v.lift) r.lift = v.lift - warm*LIFT_RATE;
      g.cam.mode = v.mode || 'chase'; g.cam.snap(); run(warm);
      if (v.ring) { S.ring(); run(v.ring); }
      if (v.cap) {
        const m=a.lights[1], x=m.x-16,z=m.z+8;
        W.zone=j.st='isle';j.ii=65;p.reset(x,z,-1.82);run(.2);
        look([x+1,m.top+5.1,z],[m.x,m.top+.43,m.z],63);
      }
      if (v.skylight) {
        const b=a.at(s,1), d=a.at(s+2);
        look([b.x,b.y+1.4,b.z],[d.x,b.y+12,d.z],92);
      }
      if (v.ribs) {
        const b=a.at(s,-1.07);
        look([b.x,b.y+1.48,b.z],[-604,W.wellY+20,-338],92);
      }
      if (v.windows) {
        const bed=s>a.garden, b=a.at(s-(bed?2.27:1.08),-1.9*v.windows), e=a.at(s+.4,4.6*v.windows);
        look([b.x,b.y+(bed?2.99:2.51),b.z],[e.x,e.y+2.04,e.z],bed?(s>600?61:48):58);
      }
      if(v.knob){
        const b=a.at(a.chime-.75,2.479), e=a.at(a.chime,3.798);
        look([b.x,b.y+2.341,b.z],[e.x,e.y+1.794,e.z],25);
      }
      if(v.closeLamp){
        const b=a.at(s,-2.663),e=a.at(a.shades[2].s,-3.72);
        look([b.x,b.y+2.606,b.z],[e.x,e.y+a.shades[2].h-.03,e.z],37);
      }
      if (v.aboveTrack) {
        const b=a.at(s,-1.427), e=a.at(s+5.75,1.13);
        look([b.x,b.y+4.14,b.z],[e.x,e.y+5.36,e.z],37);
      }
      if(v.freePort){
        const i=v.freePort===1?162:168, [x,z]=W.isle[i], [x1,z1]=W.isle[i+1];
        W.story=false; W.zone=j.st='isle'; j.ii=i;
        p.reset(x,z,Math.atan2(x1-x,z-z1));g.cam.snap();run(.23);
      }
      if (v.outer)look(v.outer,v.sight||[-739,656.63,-125.5],v.fov??57);
      if (v.keel)look(v.keel, v.sight || [-696,603,-156],v.fov ?? 52);
      if (v.below) {
        const b=a.at(s,v.l ?? -1.75);
        look([b.x,b.y+(v.h ?? 2.6),b.z],v.sight??[-320,228,715],v.fov??56);
      }
    }
  }
  if (v.rt) { const n = v.n ?? { A: 0, W: 1, E: 2, D: 3 }[v.rt[0]]; v = { ...v, route: v.rt[0] }; trip(n); const i = Math.floor((T.length - 40) * v.rt[1]); if (i) { d.go(); g.jn.i = i; put(i, 7); } const [h, s] = [d.trip.hour, d.trip.span]; g.hour = h + s * v.rt[1]; S.wx && Object.assign(U, U); if (i) for (let k = 0; k < 150; k++) { g.simInput = g.jn.auto('careful'); g.update(1 / 60); } else run(1); }
  if (v.gd != null) { trip(v.gd, v.more, v.dmg); d.go(); put(26, 5); g.hour = 9.5; run(1.2, { pedal: .6, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }); if (v.behind) look(rel(.35, 2.0, 2.5), rel(0, .95, .3), 40); else look(rel(1.35, 1.35, 1.75), rel(0, .86, .26), 46); }
  if (v.bell != null) { trip(0); d.go(); put(300); g.hour = 7.2; run(1); if (v.bell) { S.ring(); run(v.bell); } const q = rel(-.6, 0, 6); look([q[0], H(q[0], q[2]) + 4.4, q[2]], rel(1, .2, -22), 58); }
  if (v.worn != null) { trip(0); const L = [], n0 = T.length - 34, a = T[n0], y = face(n0); for (let i = 0; i < 34; i++) { const s = i * 1.6 - 8, k = 7 + 1.8 * Math.sin(i * .27); L.push([a[0] + Math.sin(y) * s + Math.cos(y) * k, a[1] - Math.cos(y) * s + Math.sin(y) * k]); } S.worn.rides = Array.from({ length: v.worn }, () => [L]); S.worn.build(); S.sync(true); g.hour = 9; put(n0 - 9); run(.4); g.rig.root.visible = false; const b = L[2], e = L[15]; look([b[0], H(b[0], b[1]) + 1.7, b[1]], [e[0], H(e[0], e[1]) + .1, e[1]], 58); }
  if (v.pad) { trip(0); d.go(); g.jn.st = 'pad'; put(T.length - 6); p.reset(PAD.stop.x, PAD.stop.z, face(T.length - 6)); g.hour = 10; run(1.6); if (v.pad === 2) look([PAD.stop.x + .4, H(PAD.stop.x, PAD.stop.z) + 1.7, PAD.stop.z + 1.6], [PAD.x + .6, H(PAD.x, PAD.z) + .6, PAD.z], 52); if (v.pad === 4) { const y = face(T.length - 6), x = PAD.stop.x - Math.sin(y) * 14, z = PAD.stop.z + Math.cos(y) * 14; p.reset(PAD.stop.x - Math.sin(y) * 10.6, PAD.stop.z + Math.cos(y) * 10.6, y + Math.PI, 3.5); g.cam.snap(); run(v.at ?? 2.2); } if (v.pad === 3) { const o = S.world.old.position; look([o.x + 2.24, o.y + 1.16, o.z + 1.94], [o.x - .603, o.y + .294, o.z - .19], 42); } }
  if (v.reply) { trip(4); d.go(); put(v.ri ?? 403); run(.6); S.ring(); run(v.at ?? 6.4); }
  if (v.back) { trip(2); g.hour = 14.2; run(.5); const o = S.world.back.position, y = S.world.back.rotation.y; look([o.x + Math.sin(y + .35) * 1.9, o.y + .95, o.z + Math.cos(y + .35) * 1.9], [o.x, o.y + .16, o.z], 40); }
  if (v.rain) { trip(v.n ?? 1); d.res = { n: d.n, good: d.trip.good, rain: v.rain, q: v.rain > .5 ? 1 : .2, late: false }; S.scene(d.res); run(v.at ?? (v.n === 3 ? 6.2 : 4.4)); }
  if (v.lawn) { trip(4); d.go(); g.hour = v.hour ?? 17.8; g.jn.city.exited = g.jn.city.received = true; g.jn.st = 'isle'; g.W3.zone = 'isle'; g.W3.open = g.W3.ramp = 1; const L = g.W3.isle, i = v.lawn === 3 ? v.li ?? 177 : L.length - 9; g.jn.ii = i; p.reset(L[i][0], L[i][1], Math.atan2(L[i + 1][0] - L[i][0], -(L[i + 1][1] - L[i][1]))); run(.5); g.cam.snap(); run(.3); if (v.lawn === 3) { p.vx = Math.sin(p.yaw) * 6; p.vz = -Math.cos(p.yaw) * 6; run(1.1, { pedal: .5, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }); for (let i = 0; i < 16; i++) g.draw(0); return name; } const A = S.world.lawnAt, f = (x, y, z) => [A.x + Math.cos(A.yaw) * x + Math.sin(A.yaw) * z, A.y + y, A.z - Math.sin(A.yaw) * x + Math.cos(A.yaw) * z], w = v.lawn === 1 ? f(4, 3.4, 15) : v.lawn === 4 ? f(-1.2, 1.7, -3.2) : f(3.2, 1.7, 4.4); w[1] = Math.max(w[1], g.W3.isleH(w[0], w[2]) + 1.5); look(w, v.lawn === 1 ? f(0, 1.4, -4) : v.lawn === 4 ? f(-1.4, 2.1, -8) : f(-.4, .9, -1.5), v.lawn === 1 ? 50 : 46); g.sky3.update(0, g.jn, c, g.islands, g.grass); }
  if (v.end) { /* 五趟各騎各的路：四條線都在山上，第一條騎兩次 */ tracks(); trip(4); d.go(); g.jn.st = 'isle'; g.W3.zone = 'isle'; g.W3.open = g.W3.ramp = 1; g.jn.city.exited = g.jn.city.received = true; g.hour = 18.3; const K = g.W3.look; p.reset(K[0] - 6, K[1], 1.57, 3); run(v.end + 1.5); }
  for (let i = 0; i < 16; i++) g.draw(0); return name;
}
export function runView(g, name, o = {}) {
  if (['intro', 'gear', 'checkIn', 'clue', 'order', 'city', 'rt', 'gd', 'bell', 'worn', 'pad', 'back', 'rain', 'lawn', 'end', 'reply'].some(k => VIEWS[name]?.[k] != null)) return storyView(g, name, { ...VIEWS[name], ...o }); if (g.story.on) { g.story.leave(); g.rig.root.visible = true; }
  const v = { ...VIEWS[name], ...o }; g.manual = true; g.hideUI = v.title ? false : true; g.mode = v.j ? 'journey' : 'roam'; g.reset(v.hour); g.time = 100; if (v.stage != null) g.setStage(v.stage, true); g.islands.wz = v.shade ? v.shade[1] : -1500; g.islands.wx = v.shade ? v.shade[0] : 1500; g.override = null; if (v.title) { g.state = 'title'; } else { g.state = 'ride'; const [x, z, y, s] = v.at || place(g, v); g.phys.reset(x, z, y, s); g.cam.mode = v.mode || 'chase'; g.cam.snap(); }
  g.rig.root.visible = !v.hideRig; g.simInput = { pedal: 0, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0, ...(v.input || {}) }; if (v.j && !v.title && !v.hit) { g.simInput = null; g.auto = true; } g.cam.ox = 0; g.cam.oy = .1; g.P.sky.update(g.hour, g.wx, g.time); const n = Math.max(1, Math.round(v.sim * 60)); for (let i = 0; i < n; i++) g.update(1 / 60); g.auto = false; if (v.off) { const p = g.phys, c = Math.cos(p.yaw), s = Math.sin(p.yaw); const w = [p.x + c * v.off[0] - s * v.off[2], p.z + s * v.off[0] + c * v.off[2]]; v.world = [w[0], v.off[1], w[1]]; v.lookA = [p.x + s * 30, p.y - 6, p.z - c * 30]; v.fov = 60; } if (v.pose) Object.assign(g.phys, v.pose);
  if (v.at3) { const c = g.camera; c.position.set(...v.at3); c.lookAt(...v.to3); c.fov = v.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); g.sky3.update(0, g.jn, c, g.islands, g.grass); }
  if (v.cam || v.world) { const c = g.camera, p = g.phys; if (v.cam) { const m = new THREE.Matrix4().makeRotationY(-p.yaw), f = a => V(a[0], a[1], a[2]).applyMatrix4(m).add(V(p.x, p.y - .79, p.z)); c.position.copy(f(v.cam)); c.position.y = Math.max(c.position.y, g.data.height(c.position.x, c.position.z) + .2); c.lookAt(f(v.look)); } else { const [x, y, z] = v.world; c.position.set(x, g.data.height(x, z) + y, z); if (v.lookA) c.lookAt(...v.lookA); else c.lookAt(v.lookW[0], g.data.height(v.lookW[0], v.lookW[2]) + v.lookW[1], v.lookW[2]); } c.fov = v.fov || 50; c.updateProjectionMatrix(); c.updateMatrixWorld(); }
  const cl = g.wx.cloud; if (v.clear) g.wx.cloud = .05; g.fx.beamScene.visible = !v.clear; /* 連畫幾格讓抗鋸齒收斂，和玩家停下來看到的一樣 */ for (let i = 0; i < 16; i++) g.draw(0); g.wx.cloud = cl; g.fx.beamScene.visible = true; return name;
}
