import { cup, f, film, iso, plan, record, roller, side } from './shared.js';
import { sectionOfPath } from '../../../../film-flatness-patents/mechanism-views/assets/models/geometry.js';
import { mechanism } from '../../../../film-flatness-patents/mechanism-views/assets/models/sequences.js';

const tilt = 16 * Math.PI / 180;
const swingRange = Math.PI / 2 - tilt;
const filmWidth = 2.48;
const filmLength = 6.86;
const toe = [.50,1.04];
const stackDirection = [-Math.sin(tilt),Math.cos(tilt)];
const facing = [Math.cos(tilt),Math.sin(tilt)];
const exposedFace = .158;
const cupOffset = .65;
const nipY = 2.79;
const nipZ = 1.29;
const driveRadius = .252;
const lowerRadius = .25;

const alongStack = (distance, face = exposedFace) => [
  toe[0]+distance*stackDirection[0]+face*facing[0],
  toe[1]+distance*stackDirection[1]+face*facing[1],
];
const parkedCup = alongStack(cupOffset);
const delivery = [2.26,nipZ];
const halfTurnTangent = 2 * Math.tan(swingRange / 2);
const cupPivot = [
  (parkedCup[0]+delivery[0])/2 - (delivery[1]-parkedCup[1])/halfTurnTangent,
  (parkedCup[1]+delivery[1])/2 + (delivery[0]-parkedCup[0])/halfTurnTangent,
];
const degrees = (angle) => angle * 180 / Math.PI;

function rotatePoint(point, pivot, angle) {
  const [y,z] = point.map((value,i) => value-pivot[i]);
  return [
    pivot[0]+y*Math.cos(angle)-z*Math.sin(angle),
    pivot[1]+y*Math.sin(angle)+z*Math.cos(angle),
  ];
}

function hopper(g, selected, square, open) {
  const [y,z] = toe;
  g.around('x',[0,y,z],90+degrees(tilt),()=>{
    g.box('base',0,y+3.55,z+.23,3.24,7.23,.19);
    g.box('support',-1.39,y+3.55,z-.30,.20,7.23,.54);
    const edge=1.34+.23*(1-square);
    g.box('moving',edge,y+3.55,z-.26,.18,7.23,.49);
    // The adjustable outboard plate (112) is sprung toward the opposite side guide.
    for (const along of [1.42,4.66]) {
      g.box('support',1.70,y+along,z+.06,.15,.56,.39);
      g.track('steel',[[edge,y+along,z+.06],[1.82,y+along,z+.061]],.072);
      g.spring('spring',[edge+.094,y+along,z+.162],[1.762,y+along,z+.162],.063,.027,3);
    }
    for (let i=0;i<6;i++) {
      const face = exposedFace - .049 * (i+1);
      g.box('film',0,y+filmLength/2,z-face,filmWidth,filmLength,.017);
    }
    if (selected) g.box('film',0,y+filmLength/2,z-exposedFace,filmWidth,filmLength,.016);
    const guideAxis=[-1.45,y,z-.32];
    g.cylinder('steel',[guideAxis[0],y+1.12,guideAxis[2]],[guideAxis[0],y+6.46,guideAxis[2]],.075);
    g.around('y',guideAxis,open,()=>{
      g.box('support',0,y+4.46,z-.375,2.87,.28,.126);
      g.box('support',0,y+2.01,z-.375,2.87,.237,.126);
      roller(g,'steel',y+1.17,z-.34,.086,3.06);
      roller(g,'dark',y+1.16,z-.335,.165,2.64);
      for (const x of [-1.40,1.40])
        g.track('support',[[x,y+1.15,z-.34],[x,y+5.10,z-.38],[x,y+6.80,z-.11]],.17,.125);
    });
    for (const x of [-1.45,1.45]) {
      g.box('support',x*.79,y+.041,z-.16,.60,.118,.42);
    }
    g.box('dark',-1.41,y+1.58,z+.04,.188,.31,.169);
    g.sweep('light',[-1.40,y+1.58,z+.033],[-1.14,y+1.58,z+.02],.041);
  });
  for (const x of [-1.58,1.58]) g.sweep('support',[x,.13,.32],[x,-.62,4.03],.24,.25);
}

function pickup(g, swing, sealed) {
  const theta = swing * swingRange;
  // The cup and arm share one fixed pivot. At pickup its rim is parallel to the hopper face.
  const rim = rotatePoint(parkedCup,cupPivot,theta);
  roller(g,'steel',cupPivot[0],cupPivot[1],.115,3.31);
  for (const x of [-1.63,1.63]) g.box('support',x,cupPivot[0],.31,.24,.34,cupPivot[1]-.31);
  const at=[1.49,cupPivot[0]-.21,cupPivot[1]+.38];
  const drivePoint=rotatePoint([cupPivot[0]-.29,cupPivot[1]+.29],cupPivot,theta);
  const end=[1.49,...drivePoint];
  const pin=at.map((n,i)=>n*.56+end[i]*.44);
  g.cylinder('drive',at,pin,.112,.057,16);
  g.cylinder('steel',pin,end,.047,0,14);
  g.track('air',[[1.10,cupPivot[0],cupPivot[1]+.24],[.24,cupPivot[0],cupPivot[1]+.24],
    [.04,rim[0]+.43*Math.sin(tilt+theta),rim[1]+.43*Math.cos(tilt+theta)]],.071);
  g.around('x',[0,...cupPivot],degrees(theta),()=>{
    const mount = [0,parkedCup[0]+facing[0]*.52,parkedCup[1]+facing[1]*.52];
    g.track('moving',[[0,...cupPivot],[0,cupPivot[0]-.48,cupPivot[1]-.16],mount],.28,.24);
    g.around('x',[0,...parkedCup],-degrees(swingRange),()=>{
      cup(g,0,parkedCup[0],parkedCup[1],.258,sealed?'spring':'support');
    });
  });
  return { rim, direction:[Math.sin(tilt+theta),-Math.cos(tilt+theta)] };
}

function receiver(g, jaw, advance, extended) {
  const closed = [nipY,nipZ-lowerRadius-.009];
  const hinge = [3.47,1.39];
  const bottom = rotatePoint(closed,hinge,(1-jaw)*.51);
  roller(g,'drive',nipY,nipZ+driveRadius+.009,driveRadius,2.82);
  roller(g,'moving',bottom[0],bottom[1],lowerRadius,2.82);
  roller(g,'steel',hinge[0],hinge[1],.114,3.22);
  for (const x of [-1.46,1.46]) {
    g.sweep('moving',[x,...hinge],[x,...bottom],.25,.16);
    g.box('support',x,hinge[0],.31,.23,.37,hinge[1]-.31);
  }
  const pin=[1.45,3.57,.62], arm=[1.45,...bottom];
  const tip=pin.map((n,i)=>n*.47+arm[i]*.53);
  g.cylinder('drive',pin,tip,.100,.053,16);
  g.cylinder('steel',tip,arm,.046,0,14);
  const rotation = advance/driveRadius;
  const witness = [nipY+.15*Math.cos(rotation),nipZ+driveRadius+.009+.15*Math.sin(rotation)];
  g.cylinder('steel',[1.409,...witness],[1.433,...witness],.039,0,12);
  const length = extended ? 5.58 : 2.68;
  for (const x of [-1.45,1.45]) g.box('base',x,3.61+length/2,nipZ-.30,.22,length,.27);
  const positions = extended ? [4.26,5.67,7.08,8.49] : [4.35,5.81];
  for (const y of positions) {
    roller(g,'steel',y,nipZ+.184,.17,2.77);
    roller(g,'support',y,nipZ-.184,.17,2.77);
    g.box('drive',1.61,y,.55,.36,.53,.39);
  }
}

function selectedStrip(g, rim, direction, advance, captured) {
  if (!captured) return;
  const approach = (distance) => rim.map((n,i) => n + distance*direction[i]);
  const lead = approach(cupOffset);
  const projection = (point) => point[0]*facing[0]+point[1]*facing[1];
  const clearance = Math.max(0,projection(rim)-projection(toe)-exposedFace);
  const outward = projection(direction);
  const tangent = outward > 1e-9 ? Math.min(.62,.78*clearance/outward) : .21;
  // The strip starts peeling downstream of the foam roller. Keep both curve controls clear of the pile.
  const exit = alongStack(.96);
  const from = alongStack(.86);
  const toward = approach(-tangent);
  const bend = Array.from({length: 13}, (_,i) => {
    const t = i/12;
    const v = 1-t;
    return exit.map((n,j) => n*v**3 + 3*from[j]*v*v*t + 3*toward[j]*v*t*t + rim[j]*t**3);
  });
  const route = [
    alongStack(filmLength+.08), ...bend, lead,
  ];
  if (advance > 0) route.push([lead[0]+advance,lead[1]]);
  const length = route.slice(1).reduce((sum,point,i) => sum + Math.hypot(point[0]-route[i][0],point[1]-route[i][1]),0);
  const strip = sectionOfPath(route.map(([y,z]) => [0,y,z]),length,filmLength);
  g.ribbon('film',strip,filmWidth);
  // The exposed edge stays visible when the camera looks squarely across the width of the strip.
  for (let i=1;i<strip.length;i++) {
    const [,aY,aZ] = strip[i-1];
    const [,bY,bZ] = strip[i];
    for (const x of [-filmWidth/2,filmWidth/2]) {
      g.face('film',[[x,aY,aZ],[x,bY,bZ],[x,bY,bZ-.024],[x,aY,aZ-.024]],false);
    }
  }
}

function stripHopper(g, pose, hopperOnly = false) {
  const { swing = -.11, picked = 0, jaw = 0, vent = 0, travel = 0, armReturn = 0,
    square=1, guide=hopperOnly?-12:0 } = pose;
  const active = picked >= .5;
  hopper(g,!active,square,guide);
  if (hopperOnly) return;
  g.box('base',0,1.90,0,3.63,4.28,.31);
  const cup = pickup(g,swing*(1-armReturn)-.11*armReturn,active && vent < .5);
  receiver(g,jaw,travel,true);
  // Once the nip has the strip, its route stays at the delivery position while the cup returns.
  selectedStrip(g,armReturn>0?delivery:cup.rim,armReturn>0?[1,0]:cup.direction,travel,active);
}

function reorderStation(g, state) {
  const desktop = state === 'station';
  if (desktop) {
    g.frame('base',0,2.2,0,6.76,15.32,.32,.39);
    for (const y of [-4.44,8.96]) for (const x of [-3.02,3.02]) g.box('support',x,y,.31,.43,.43,2.52);
    g.box('base',0,2.24,2.83,6.79,15.4,.25);
    g.box('support',1.78,3.13,.6,1.6,4.21,1.7);
    g.box('dark',2.12,6.86,3.16,1.38,.28,1.16);
    g.box('steel',2.12,6.80,3.32,1.10,.12,.79);
    g.box('steel',1.99,5.66,3.136,1.52,.67,.12);
    g.box('support',-1.90,7.69,3.10,1.48,1.62,.47);
  }
  const z=desktop?3.18:1.02;
  g.box('base',0,2.06,z-.22,2.79,13.28,.20);
  for (const y of [-4.13,-2.86,-1.55,-.24,2.86,4.97,6.60]) {
    roller(g,'drive',y,z+.19,.18,2.64);
    roller(g,'steel',y,z-.19,.18,2.64);
    g.box('support',1.43,y,z-.31,.23,.28,.37);
    if(y<0) {
      g.box('dark',1.27,y+.28,z-.265,.191,.221,.247);
      g.sweep('light',[1.27,y+.28,z-.024],[.84,y+.28,z+.017],.039);
    }
  }
  for (const dz of [-.22,.22]) roller(g,'dark',1.14,z+dz,.218,2.72);
  g.box('support',1.53,1.14,z-.35,.48,.65,.60);
  for (const y of [2.91,3.81]) {
    g.frame('support',0,y,z+.124,2.74,.71,.121,.19,.15);
    g.box('dark',1.12,y,z+.273,.46,.58,.227);
    g.sweep('light',[1.12,y,z+.277],[.91,y,z+.015],.085);
  }
  g.box('steel',0,5.72,z+1.48,2.86,1.02,.63);
  g.cylinder('dark',[0,5.72,z+.60],[0,5.72,z+1.60],.51);
  g.frame('steel',0,5.72,z-.22,2.55,1.19,.14,.42);
  g.box('light',0,5.72,z-.30,1.78,.93,.12);
  film(g,[[-3.75,z],[7.83,z]],filmWidth);
}

function negative(g) {
  const half=filmWidth/2;
  const pitch=.427;
  const rows=16;
  const y0=-rows*pitch/2;
  g.box('film',0,0,.38,1.81,rows*pitch,.018);
  for (let i=0;i<rows;i++) {
    const y=y0+(i+.5)*pitch;
    for (const sign of [-1,1]) {
      g.box('film',sign*(half-.065),y,.38,.13,pitch,.018);
      g.box('film',sign*(half-.202),y-pitch*.33,.38,.15,pitch*.34,.018);
    }
  }
  for (const y of [-2.24,0,2.24]) g.frame('dark',0,y,.401,1.76,2.18,.014,.047);
  for (const y of [-2.24,0,2.24]) for (const offset of [-.72,-.55,-.31,-.17,.02,.22,.46,.59,.78])
    g.box('dark',-1.009,y+offset,.403,.141,offset>.40?.07:.042,.012);
}

const perspective = [61,28,1.30,[0,2.25,3.55,5.95]];
const cross = [83,8,1.36,[0,2.45,3.58,6.1]];
const hopperView = [178,74,1.36,[0,-.5,3.75,2.9]];

export const gretagHopper = record('Gretag hopper with pivoting vacuum arm and closing nip',(g,state,pose)=>{
  if (state === 'negative') negative(g);
  else if (state === 'path' || state === 'station') reorderStation(g,state);
  else stripHopper(g,pose,state === 'guide');
}, f(1,[['3 cover','The reorder feeder, cleaner and scan stations viewed along the strip path.','path',side]]),
  f(2,[['1','The feeder supplies the film track on the operator station.','station',iso],
    ['2','The cabinet, feed track and operator work area viewed from above.','station',plan]]),
  f(3,[['3','The downstream track uses roller pairs and presence sensors before the cleaning and scanning stations.','path',side]]),
  f(4,[['4A','The inclined hopper presents the exposed strip to cup 125. Pivot 124 takes it to the opening beneath driven roller 126.','hopper',perspective],
    ['4B','The width-adjustable plate 112, spring 114 and the hinged upper guide 116 constrain the stack.','guide',hopperView],
    ['5','The three framed images and perforations illustrate the film format.','negative',plan]]));

const cycle = mechanism('hopper',perspective,[
  [0,'4B','Square the stack',{ swing:-.11,picked:0,jaw:0,vent:0,travel:0,armReturn:0,square:0,guide:-12 },
    'The spring-loaded plate aligns the pile laterally. The foam roller helps bring the strip ends to stop 120.'],
  [.86,null,null,{ square:1,guide:0 }],
  [1.60,'4A','Seal on the exposed strip',{ swing:0,picked:0 },
    'Cup 125 turns into the stack and seats with its rim parallel to the presented strip.'],
  [1.92,null,null,{ picked:1 }],
  [2.05,'4A','Swing the strip out',{},
    'The vacuum arm pivots away from the pile, peeling the end from the stack. The lower exit roller remains open.'],
  [4.18,'4A','Present the end in the nip',{ swing:1 },
    'The leading end reaches between the two rollers while the cup still holds it.'],
  [5.28,'4A','Close the lower roller',{ jaw:1 },
    'Roller 128 pivots up to close against driven roller 126 and take the strip.'],
  [5.48,null,null,{ vent:0 }],
  [5.98,'3','Feed into the strip track',{ vent:1 },
    'The cup releases. The drive rollers pull the same strip forward into the existing feeder.'],
  [8.48,'4A','Return the pickup',{ travel:6.55 },
    'Once the strip clears the cup, the vacuum arm returns to its starting position.'],
  [9.45,null,null,{ armReturn:1,travel:6.8 }],
],perspective[3]);

export const gretagHopperMotion = {
  ...cycle,
  views: [
    { label:'Assembly',state:'hopper',camera:perspective,focus:perspective[3] },
    { label:'Handoff from the side',state:'hopper',camera:cross,focus:cross[3] },
  ],
};
