import { cup, pile, roller, tray } from './shared.js';
import { sheetOnPath } from './sheet-path.js';

export function swingingStrip(g, { swing, take, gap, release, lead }) {
  const p = [0,.94,2.19];
  const nip = 1.96;
  const z = 1.04;
  const radians = swing * Math.PI / 180;
  const a = Math.cos(radians), b = Math.sin(radians);
  const y = p[1] - .74*a + 1.06*b;
  const rim = p[2] - .74*b - 1.06*a;
  g.frame('base',0,.29,0,5.35,7.80,.24,.43);
  g.around('x',[0,.20,1.13],-23,() => {
    tray(g,{y:-1.44,z:.64,width:3.19,length:3.28,wall:.28,back:false});
    pile(g,{y:-1.35,z:.87,width:2.81,length:3,height:.239,part:'glass'});
    g.box('support',0,.25,.81,3.03,.13,.28);
    for (const x of [-1.5,1.5]) g.spring('spring',[x,-2.15,.85],[x,-2.15,1.22],.115);
    roller(g,'support',-.98,1.30,.18,3.00);
  });
  for (const x of [-1.73,1.73]) g.box('support',x,p[1],.24,.21,.36,2.12);
  roller(g,'steel',p[1],p[2],.10,3.61);
  g.around('x',p,swing,() => {
    g.track('moving',[p,[0,.49,1.85],[0,.20,1.62]],.22,.19);
  });
  cup(g,0,y,rim+release,.28);
  const headY = .45 + take * (y + .47 - .45);
  const headZ = 1.035 + take * (rim - 1.035);
  const contactY = .20 + take * (y - .20);
  const contactZ = 1.13 + take * (rim - 1.13);
  const guide = [[-3.48,2.68],[-2.43,2.25],[-1.54,1.88],[-.93,1.62]];
  const yNear = Math.min(contactY-.05, contactY-.63);
  const route = [...guide,[yNear,contactZ+(1-take)*.25],[contactY,contactZ],[headY,headZ]];
  let length = 0;
  for (let i=1;i<route.length;i++) length += Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]);
  if (lead > 0) route.push([headY + lead, headZ]);
  sheetOnPath(g,route,length + lead,3.08,2.77);
  roller(g,'drive',nip,z+.245,.244,3.04);
  roller(g,'moving',nip,z-.245-gap,.244,3.04);
  for(const top of [false,true]) roller(g,'steel',3.39,z+(top?.17:-.17),.168,3.02);
}
