import { cup, pile, roller, tray } from './shared.js';
import { feedSheet } from './sheet-path.js';

const radians = (degrees) => degrees * Math.PI / 180;
const mix = (a,b,t) => a+(b-a)*t;

const lowStock = .90;
const heelY = .06;
const radius = .56;
const freeLength = 1.94;
const edgeMargin = .37;
const nipY = 2.85;
const nipZ = lowStock+1.18;
const followerY = .50;
const followerZ = .35;
const followerRadius = .12;
const shelfHeight = (y) => 3.14 - .15 / 1.79 * (y + .29);
const hinge=[-.90,3.15];
const heelRadius=Math.hypot(heelY-hinge[0],lowStock+radius-hinge[1]);

function headPivot(stock,lift,angle,leveling) {
  const yAt=z=>hinge[0]+Math.sqrt(Math.max(0,heelRadius**2-(z-hinge[1])**2));
  const z0=stock+radius+lift;
  let z=z0;
  for(let i=0;i<5;i++) {
    const fy=yAt(z)+followerY*Math.cos(angle)-followerZ*Math.sin(angle);
    const fz=followerY*Math.sin(angle)+followerZ*Math.cos(angle);
    z=mix(z0,shelfHeight(fy)-fz,leveling);
  }
  return [0,yAt(z),z];
}

export function heelBend(g,{tilt=0,lift=0,leveling=0,filmTilt=0,filmLift=0,gap=.28,release=0,feed=0,
  full=false,oscillating=false,system=false}={}) {
  const width = 5.08;
  const stock=full?1.26:lowStock;
  tray(g, { y: -.56, length: 6.05, width: 5.76, wall: .47, back: false });
  pile(g, { y: -.52, z:.27, width: width + .02, length: 5.63, height:stock-.27,
    sheets:full?12:8,part:'glass' });
  const angle = radians(tilt);
  const pivot=headPivot(stock,lift,angle,leveling);
  const pivotY=pivot[1], heelZ=pivot[2]-radius;
  roller(g,'steel',hinge[0],hinge[1],.131,5.63);
  for (const x of [-2.79, 2.79]) {
    for (const y of [-2.84, 2.53]) g.box('support',x,y,.24,.19,.29,3.05);
    g.box('support',x,-.155,3.21,.24,5.38,.19);
    const root=[x,hinge[0],hinge[1]];
    const arm=[x,hinge[0]+.63*(pivot[2]-hinge[1])/heelRadius,hinge[1]-.63*(pivotY-hinge[0])/heelRadius];
    g.sweep('moving',root,arm,.151,.170);
    g.spring('spring',arm,[x,-2.14,3.23],.084,.033,6);
    g.track('moving',[root,[x,pivotY-.58,pivot[2]+.16],[x,pivotY,pivot[2]]],.197,.205);
    const shelfX = Math.sign(x) * 2.69;
    g.track('steel', [-.32,1.60].map((y) => [shelfX,y,shelfHeight(y)+followerRadius+.05]), .16, .10);
    g.around('x', pivot, tilt, () => {
      const pinY = pivotY + followerY;
      const pinZ = pivot[2] + followerZ;
      g.sweep('moving', [shelfX,pivotY,pivot[2]], [shelfX,pinY,pinZ], .14);
      roller(g, 'drive', pinY, pinZ, followerRadius, .14, shelfX);
    });
  }
  roller(g, 'steel', pivot[1], pivot[2], .127, 5.66);
  for (const x of [-1.81, 1.81]) {
    g.box('moving',x,pivot[1]-.32,heelZ,.53,.46,.18);
    g.sweep('support',[x,pivotY-.30,heelZ+.18],[x,pivotY-.25,pivot[2]],.169,.122);
  }

  const lengthOnCarriage = freeLength - radius * angle;
  const cupY = pivot[1] + lengthOnCarriage - edgeMargin;
  const cupZ = pivot[2] - radius;
  g.around('x', pivot, tilt, () => {
    for(const x of [-1.295,1.295]) g.frame('moving',x,cupY-.11,cupZ+.50,2.38,.53,.156,.143,.075);
    for (const x of [-1.94, -.65, .65, 1.94]) {
      cup(g,x,cupY,cupZ+release,.315);
      g.cylinder('steel',[x,pivot[1]+.09,cupZ+.57],[x,pivot[1]+1.83,cupZ+.57],.063);
      g.cylinder('steel',[x,pivot[1]+1.79,cupZ+.57],[x,pivot[1]+1.84,cupZ+.57],.103,.062,16);
      g.spring('spring',[x,pivot[1]+.13,cupZ+.57],[x,cupY-.17,cupZ+.57],.091,.028,5);
      g.track('air',[[x,cupY,cupZ+.75+release],[x,cupY-.15,cupZ+.90],[x,pivotY+.13,pivot[2]+.17]],.059);
    }
    for (const x of [-1.23, 1.23]) {
      g.track('spring',[[x,cupY+.075,cupZ+.45],[x,cupY+.27,cupZ+.24],
        [x,cupY+.26,cupZ+.04],[x,cupY+.18,cupZ+.013],[x,cupY+.085,cupZ+.028]],.061);
    }
  });
  const cableArm=()=>{
    const guide=[0,pivotY-.31,pivot[2]+.27];
    g.track('moving',[pivot,[0,pivotY-.09,pivot[2]+.21],guide],.195,.132);
    roller(g,'steel',guide[1],guide[2],.109,.192);
  };
  g.around('x',pivot,tilt,cableArm);
  const cableY=pivotY-.31*Math.cos(angle)-.27*Math.sin(angle);
  const cableZ=pivot[2]-.31*Math.sin(angle)+.27*Math.cos(angle);
  const motor=[0,-2.62,3.57], idler=[0,-1.08,3.54], takeup=[0,-1.37+.11*Math.sin(angle),3.14];
  roller(g,'steel',-.235,3.57,.091,.221);
  roller(g,'steel',motor[1],motor[2],.133,.182);
  roller(g,'steel',idler[1],idler[2],.102,.182);
  roller(g,'steel',takeup[1],takeup[2],.091,.182);
  g.track('dark',[[0,cableY,cableZ+.074],[0,-.224,3.63],[0,-1.08,3.642],[0,-2.57,3.68],
    [0,-2.74,3.56],[0,-2.62,3.47],[0,takeup[1],takeup[2]-.081],[0,-2.01,3.12]],.049);
  g.sweep('moving',idler,takeup,.115,.104);
  g.spring('spring',[-.14,-2.01,3.12],[-.14,-2.68,3.12],.086,.027,5);
  g.spring('spring',[.14,-.91,3.25],[.14,takeup[1],takeup[2]],.063,.022,4);
  g.spring('spring',[.20,pivotY-.68,pivot[2]+.30],[.20,cableY,cableZ],.067,.023,4);
  g.cylinder('drive',[.11,motor[1],motor[2]],[.78,motor[1],motor[2]],.253);
  if(oscillating||system) {
    g.box('dark',1.31,-2.38,3.13,.78,.75,.290);
    g.track('air',[[.78,motor[1],motor[2]],[1.04,-2.58,3.55],[1.31,-2.41,3.402]],.052);
    if(system) g.box('support',0,-2.38,-.55,5.74,2.05,.51);
  }

  const bent = radians(filmTilt);
  const [,root,filmZ]=headPivot(stock,filmLift,bent,leveling);
  const height=filmZ-radius;
  const bendEnd = [root + radius*Math.sin(bent), height + radius*(1 - Math.cos(bent))];
  const straight = freeLength - radius*bent;
  const front = [bendEnd[0] + straight*Math.cos(bent), bendEnd[1] + straight*Math.sin(bent)];
  const route = [front, bendEnd];
  for (let i = 9; i >= 0; i--) {
    const a = bent * i / 10;
    route.push([root + radius*Math.sin(a), height + radius*(1 - Math.cos(a))]);
  }
  // Fig. 11 shows the rear of the film still resting on the pack at handoff.
  for (let i = 1; i <= 12; i++) {
    const t = i / 12;
    route.push([root - 2.65 * t, mix(height, stock, t * t * (3 - 2 * t))]);
  }
  route.push([root - 6, stock]);
  if (feed > 0) route.unshift([front[0] + feed, front[1]]);
  feedSheet(g, route, width, 5.37);

  roller(g,'drive',nipY,nipZ-.235,.231,5.30);
  const idlerPivot=[0,3.47,nipZ+.44];
  roller(g,'steel',idlerPivot[1],idlerPivot[2],.096,5.53);
  g.around('x',idlerPivot,-gap*81,()=>{
    roller(g,'moving',nipY,nipZ+.235,.231,5.30);
    for(const x of [-2.41,2.41]) g.sweep('support',[x,idlerPivot[1],idlerPivot[2]],
      [x,nipY,nipZ+.235],.160,.139);
  });
  g.box('support',0,3.18,nipZ-.15,5.54,.39,.13);
}
