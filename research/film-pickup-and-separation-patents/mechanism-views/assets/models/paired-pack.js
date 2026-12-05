import { sectionOfPath } from '../../../../film-flatness-patents/mechanism-views/assets/models/geometry.js';
import { film, roller } from './shared.js';
import { sheetOnPath } from './sheet-path.js';

const width=4.8, sheetLength=6.01, nipY=3.96, nipZ=.738;
const printRoute=[[-2.97,.709],[3.07,.709],[nipY,.720],[11.5,.720]];

export function drawPairedPack(g,{pull=0,tear=0}={}) {
  const turn=g.arc([0,-3.00,1.138],.383,90,270,18).map(([,y,z])=>[y,z]);
  const route=[[3.06,1.521],...turn,[3.07,.755],[nipY,.756],[11.5,.756]];
  const register=6.06+Math.PI*.383+6.07;
  const photoLead=6.01+pull;
  const printLead=6.04+Math.max(0,photoLead-register);

  g.frame('base',0,-.23,0,5.47,7.44,.24,.21);
  g.frame('support',0,-.23,1.54,5.47,7.44,.16,.29);
  g.box('support',2.64,-.26,.24,.179,7.40,1.30);
  g.box('support',-2.64,-.26,.24,.179,7.40,.148);
  g.box('base',0,-3.85,.13,5.47,.142,1.47);
  for(const z of [.29,1.02]) g.box('base',0,3.41,z,5.29,.19,.395);
  const pressure=g.arc([0,-3,1.138],.314,90,270,16);
  g.ribbon('steel',[[0,3.23,1.452],...pressure],5.02);
  for(const x of [-2.28,2.28]) g.box('steel',x,-.09,1.402,.27,5.91,.049);
  for(let i=0;i<4;i++) {
    film(g,[[-3.00,1.495-i*.016],[3.04,1.495-i*.016]],width);
    film(g,[[-2.95,.681-i*.039],[3.06,.681-i*.039]],width,'paper');
  }
  sheetOnPath(g,route,photoLead,sheetLength,width);
  sheetOnPath(g,printRoute,printLead,sheetLength,width,'paper');

  const joint=Math.max(register-.07,photoLead+1.76);
  const photoConnector=sectionOfPath(route,joint,joint-photoLead).map(([y,z])=>[y,z-.009]);
  film(g,photoConnector,1.03,'steel');
  const pod=sectionOfPath(route,Math.min(joint,photoLead+1.07),.13);
  if(pod.length>1) {
    const [y,z]=pod[0], [frontY,frontZ]=pod.at(-1);
    g.sweep('spring',[0,y,z-.015],[0,frontY,frontZ-.015],3.89,.063);
  }
  const [ly,lz]=photoConnector.at(-1);
  const [py,pz]=sectionOfPath(printRoute,printLead,.09).at(-1);
  const fold=Math.min(ly-.095,py-2.52+pull*.33);
  film(g,[[py,pz+.004],[fold,pz+.004],[fold-.11,pz+.020],[fold,lz-.015],[ly,lz-.015]],1.03,'support');
  film(g,[[ly,lz],[Math.max(nipY+.53,ly+.67),nipZ+.018]],.89,'paper');

  // The next leader is threaded under the preceding unit and stops at its bead.
  const next=sectionOfPath(route,Math.min(register+.88,Math.max(6.15,photoLead-.72)),5.9)
    .map(([y,z])=>[y,z-.053]);
  if(tear>0) {
    film(g,[[nipY-.32,nipZ+.032],[nipY+.68,nipZ+.032]],.53,'moving');
    g.sweep('moving',[-.27,nipY-.04,nipZ+.043],[.27,nipY-.04,nipZ+.043],.087,.041);
  } else film(g,next,.33,'moving');
  for(const z of [nipZ-.24,nipZ+.24]) roller(g,'drive',nipY,z,.233,5.22);
}

export function drawLeaders(g,state) {
  const taper=(a,b,w1,w2,z,part='paper')=>g.face(part,[[-w1/2,a,z],[w1/2,a,z],
    [w2/2,b,z],[-w2/2,b,z]]);
  const z=.11;
  if(state==='leader-mask') {
    g.box('dark',0,-1.82,z,4.81,3.56,.024);
    taper(-.04,.63,4.81,.61,z+.027,'dark');
    g.box('paper',0,1.94,z,.61,2.61,.043);
    g.box('steel',0,3.10,z+.046,.61,.41,.026);
    return;
  }
  if(state==='leader-alt') {
    g.box('film',0,-1.70,z,4.25,3.50,.032);
    for (const x of [-1.97,1.97]) g.box('paper',x,-1.70,z+.035,.29,3.50,.024);
    taper(.05,1.15,4.25,.78,z+.060);
    g.box('paper',0,2.15,z+.060,.78,2.00,.025);
    g.sweep('moving',[-.36,2.92,z+.109],[.36,2.92,z+.109],.09,.043);
    return;
  }
  const eccentric=state==='leader-angled';
  g.box('film',0,-2.62,z,4.80,1.62,.027);
  taper(-1.81,-1.35,2.28,.72,z+.03);
  g.box('paper',0,-.52,z,.72,1.65,.048);
  for (const x of [-.313,-.157,0,.157,.313]) g.box('paper',x,.359,z,.055,.11,.048);
  taper(.411,.91,.72,1.43,z+.048);
  g.box('paper',0,1.81,z,1.43,1.8,.048);
  g.sweep('moving',[-.64,1.00,z+.097],[eccentric?-.08:.64,eccentric?1.26:1.00,z+.097],.12,.07);
  if(!eccentric) {
    for(const x of [-1.34,1.34]) g.box('support',x,-.47,z,.51,1.69,.035);
    g.box('spring',0,3.03,z,3.91,.24,.088);
  }
}
