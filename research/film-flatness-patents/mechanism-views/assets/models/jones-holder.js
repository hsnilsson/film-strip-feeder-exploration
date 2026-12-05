import { figures, record, roller, sectionOfPath, end, side, detail } from './geometry.js';

const drumY = -.06;
const drumZ = 4.17;
const drumRadius = .49;
const drumEnds = [-2.06, 2.06];
const beltRadius = .30;
const beltAxles = [[-.25,.68],[1.61,1.31]];
const beltSlope = Math.atan2(.63,1.86) * 180/Math.PI;

function markingShaft(g, angle, withDial) {
  roller(g,'steel',drumY,drumZ,.10,5.74);
  g.around('x',[0,drumY,drumZ],angle,() => {
    for (const x of drumEnds) {
      g.cylinder('moving',[x-.16,drumY,drumZ],[x+.16,drumY,drumZ],drumRadius,drumRadius-.075);
      roller(g,'steel',drumY,drumZ,.177,.34,x);
      g.sweep('steel',[x,drumY-drumRadius,drumZ],[x,drumY+drumRadius,drumZ],.09);
      g.cylinder('steel',[x,drumY,drumZ],[x,drumY,drumZ-.42],.060);
      for (let i=0;i<5;i++) {
        const z=drumZ-.21-i*.042;
        g.cylinder('drive',[x,drumY,z],[x,drumY,z-.018],.078,0,10);
      }
      g.solid('steel',[[x-.046,drumY-.04,drumZ-.40],[x+.046,drumY-.04,drumZ-.40],
        [x,drumY-.04,drumZ-drumRadius-.058]],[[x-.046,drumY+.04,drumZ-.40],
        [x+.046,drumY+.04,drumZ-.40],[x,drumY+.04,drumZ-drumRadius-.058]]);
    }
    if (withDial) g.sweep('dark',[3.00,drumY,drumZ],[3.00,drumY,drumZ+.42],.046);
  });
  if (!withDial) return;
  g.cylinder('steel',[2.79,drumY,drumZ],[2.94,drumY,drumZ],.495);
  for (const [x,y,z] of g.arc([2.951,drumY,drumZ],.426,0,352.5,47)) {
    g.sweep('dark',[x,y,z],[x,drumY+(y-drumY)*1.10,drumZ+(z-drumZ)*1.10],.013);
  }
}

function winding(g, travel, inCase) {
  const [a,b] = beltAxles;
  // The two shafts sit at different heights in Fig. 2. The belt lies on their common tangents.
  const front = g.arc([0,...a],beltRadius+.018,beltSlope-90,beltSlope-270,16);
  const back = g.arc([0,...b],beltRadius+.018,beltSlope-270,beltSlope-450,16);
  const loop = [...front,...back,front[0]];
  g.ribbon('dark',loop,4.62);
  for (const [y,z] of beltAxles) {
    roller(g,'drive',y,z,beltRadius,4.64);
    roller(g,'steel',y,z,.097,5.74);
    for (const x of [-2.39,2.39]) roller(g,'steel',y,z,beltRadius+.054,.11,x);
  }
  const leaderEnd = 1.65 + travel;
  const flap = sectionOfPath(loop,leaderEnd,.58)
    .map(([x,y,z]) => [x,y,z+.027]);
  g.ribbon('paper',flap,4.14);
  for (const distance of [.08,.24,.40]) {
    const [point] = sectionOfPath(loop,leaderEnd-distance,.025).slice(-1);
    g.sweep('steel',[-2,point[1],point[2]+.038],[2,point[1],point[2]+.038],.063,.044);
  }
  // As the handle turns, the strip winds onto the band behind the attached flap.
  g.ribbon('paper',sectionOfPath(loop,leaderEnd-.58,leaderEnd-.58)
    .map(([x,y,z]) => [x,y,z+.032]),4.22);
  if (inCase) {
    g.around('x',[0,...b],-travel/beltRadius*180/Math.PI,() => {
      g.sweep('drive',[2.92,...b],[2.92,b[0],b[1]+.55],.15);
      g.cylinder('dark',[2.92,b[0],b[1]+.55],[3.27,b[0],b[1]+.55],.10);
    });
  }
  return front[0];
}

export const jonesHolder = record('Jones roll-paper holder',(g,state,pose) => {
  const travel = pose.travel ?? 0;
  const angle = -travel/drumRadius*180/Math.PI;
  if (state === 'marker') {
    markingShaft(g,0,false);
    return;
  }
  const inCase = state === 'case' || pose.travel !== undefined;
  g.box('base',0,.64,0,5.8,3.54,.21);
  g.box('base',-2.79,.64,.21,.22,3.54,4.62);
  for (const z of [.21,4.53]) g.box('support',2.79,.64,z,.22,3.54,.25);
  if (state === 'case') {
    g.box('base',2.79,.64,.46,.22,3.54,4.07);
    g.box('base',0,2.35,.21,5.60,.14,4.62);
    g.box('base',0,.64,4.81,5.8,3.54,.15);
  }
  const radius = pose.radius ?? .76;
  const y = 1.45, z = 3.76;
  // Shelf 6 carries the roll. Plate 9 hinges at its back and follows the roll diameter.
  g.box('support',0,1.46,2.91,4.91,1.69,.13);
  g.box('support',0,.57,3.04,4.91,.13,1.56);
  g.box('steel',0,.77,4.59,4.92,.48,.087);
  roller(g,'paper',y,z,radius,4.52);
  const hingeY = 2.22, hingeZ = 3.05;
  const plateY = y+radius*.93;
  const plateZ = z+.29;
  roller(g,'steel',hingeY,hingeZ,.072,4.94);
  const section = [[hingeY,hingeZ],[plateY,plateZ],[plateY+.091,plateZ],
    [hingeY+.091,hingeZ]];
  g.solid('moving',section.map(([p,q])=>[-2.35,p,q]),section.map(([p,q])=>[2.35,p,q]));
  for (const x of [-1.77,1.77]) g.spring('spring',[x,2.38,3.52],[x,(hingeY+plateY)/2+.05,3.55],.095,.032,5);

  // Frame 3 has a removable rabbeted backing; the front frame leaves the exposure opening clear.
  g.frame('support',0,-.52,1.09,5.03,.22,2.97,.23,.041);
  g.box('steel',0,-.58,1.13,4.56,.078,2.91);
  g.box('steel',0,-.52,.98,4.93,.36,.09);
  for (const x of [-2.42,2.42]) g.box('base',x,-.89,1.07,.22,.15,3.00);
  markingShaft(g,angle,inCase);
  const beltEntry = winding(g,travel,inCase);
  g.ribbon('paper',[[0,y,z+radius],[0,.78,4.69],[0,.56,4.65],[0,.38,4.29],
    ...g.arc([0,drumY,drumZ],drumRadius+.008,-19,-116,13),[0,-.68,3.73],[0,-.68,1.12],
    [0,-.63,.98],beltEntry],4.20);
  for (let z = 3.64 - travel; z > 1.17; z -= 2*Math.PI*drumRadius) {
    for (const x of [-2.06,2.06]) g.box('dark',x,-.686,z,.047,.012,.046);
  }
}, figures(1, [
  ['1','The rear compartment has sliding covers, a winding handle 27 and a dial for measuring one exposure.','case'],
  ['2','Shelf 6 supports the roll. Film passes over flange 8, under drums 13 and down the exposure backing to belt 24.','working',side],
  ['3','Section through the removable backing 28 and across both tension drums.','working',end],
  ['4','Adjusting threaded pins 16 changes how far their points project past the drums.','marker',detail],
]));
