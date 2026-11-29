import { cup, pile, roller, shaft, tray } from './shared.js';

const across = 1.06;
const pitch = .42;
const plane = 3.01;
const rim = pitch * 7 / (2 * Math.PI);

function perforatedStrip(g, y, z) {
  g.ribbon('film', [[0,y-2.95,z],[0,y+2.95,z]], 1.98);
  for (const side of [-1,1]) {
    g.ribbon('film', [[side*1.21,y-2.95,z],[side*1.21,y+2.95,z]], .18);
    for (let i = -7; i < 7; i++) {
      g.ribbon('film', [[side*across,y+i*pitch+.10,z],[side*across,y+(i+1)*pitch-.10,z]], .19);
    }
  }
}

export function registeredLift(g, { lift, backing, release, feed }) {
  tray(g, { y:0,z:0,width:3.12,length:6.40,wall:.46,back:false });
  pile(g, { y:0,z:.24,width:2.58,length:5.90,height:.62,part:'glass' });
  const z = .884 + lift;
  perforatedStrip(g, feed, z);
  for (const side of [-1,1]) {
    for (const y of [-2.10,2.10]) shaft(g,side*across,y,.235,.061,2.72);
    cup(g,side*.51,-.34,z+release,.28);
  }
  g.box('moving',0,-.42,z+release+.56,2.31,.63,.23);
  shaft(g,0,-.42,z+release+.76,.14,3.92-z-release);
  const phase = feed * 180 / (Math.PI * rim);
  for (const y of [1.68,3.78]) {
    const center = plane + rim;
    roller(g,'steel',y,center,.11,3.40);
    for (const side of [-1,1]) {
      roller(g,'moving',y,center,rim,.32,side*across);
      for (let tooth=0;tooth<7;tooth++) {
        g.around('x',[0,y,center],180*2*tooth/7+phase,()=>{
          g.box('moving',side*across,y,plane-.043,.12,.119,.077);
        });
      }
    }
  }
  const pivot = [0,2.48,3.06];
  roller(g,'steel',pivot[1],pivot[2],.085,3.57);
  g.around('x',pivot,backing,() => {
    const y = 1.68, r = .23;
    for (const x of [-across,across]) {
      g.track('support',[[x,pivot[1],pivot[2]],[x,2.12,2.88],[x,y,plane-r]],.12,.11);
      roller(g,'drive',y,plane-r,r,.31,x);
    }
  });
  for (const x of [-across,across]) roller(g,'drive',3.78,plane-.24,.238,.31,x);
}
