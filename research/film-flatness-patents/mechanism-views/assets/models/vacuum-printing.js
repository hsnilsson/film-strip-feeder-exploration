import { roller, shaft } from './geometry.js';

export function bufferedTransport(g,state,pose) {
  const load=pose.load ?? 0;
  const vacuum=pose.vacuum ?? 0;
  const advance=pose.advance ?? 0;
  const pivot=[0,-.17,.43];
  const theta=(90-19*load)*Math.PI/180;
  const pivotEnd=[0,pivot[1]+2.40*Math.cos(theta),pivot[2]+2.40*Math.sin(theta)];
  const skew = (8+6*load)*Math.PI/180;
  const center=s=>[0,pivotEnd[1]+s*.70*Math.cos(skew),pivotEnd[2]+s*.70*Math.sin(skew)];
  const inRoll=center(-1), outRoll=center(1);
  g.frame('base',0,0,0,6.20,9.40,.28,.46);
  for (const x of [-2.73,2.73]) g.box('support',x,-.32,.28,.251,8.35,.38);
  for (const [y,z,r] of [[-3.18,4.10,.86],[1.92,4.11,.84]]) {
    roller(g,'steel',y,z,.093,5.51);
    roller(g,'film',y,z,r,4.65);
    for (const x of [-2.42,2.42]) roller(g,'drive',y,z,r+.058,.13,x);
  }
  for (const x of [-2.47,2.47]) {
    g.sweep('moving',[x,pivot[1],pivot[2]],[x,pivotEnd[1],pivotEnd[2]],.205,.18);
    g.sweep('moving',[x,inRoll[1],inRoll[2]],[x,outRoll[1],outRoll[2]],.209,.17);
    g.spring('spring',[x,-1.31,1.08],[x,pivotEnd[1]-.037,1.55],.129,.034,6);
  }
  roller(g,'steel',pivot[1],pivot[2],.109,5.40);
  roller(g,'steel',pivotEnd[1],pivotEnd[2],.105,5.11);
  for (const [,y,z] of [inRoll,outRoll]) roller(g,'moving',y,z,.27,4.77);
  for (const [y,z,r] of [[-2.28,3.15,.22],[-2.65,2.05,.20],[3.58,.59,.22],[3.58,2.59,.23],[3.36,3.51,.21]])
    roller(g,'steel',y,z,r,4.82);
  roller(g,'drive',-2.28,3.50,.114,4.76);
  g.box('support',0,3.39, .70,4.91,.37,1.86);
  g.box('steel',0,3.616,.70,4.76,.196,1.86);
  for (const x of [-1.72,-.86,0,.86,1.72]) for (const z of [.85,1.29,1.73,2.17,2.46])
    g.cylinder('dark',[x,3.714,z],[x,3.727,z],.044,0,12);
  g.ribbon('film',[[0,-3.18,3.235],[0,-2.36,3.371],[0,-1.77,3.32],
    ...g.arc(inRoll,.275,90,-102,15),[0,-2.64,2.258],[0,-2.849,2.05],[0,-2.70,1.85],
    [0,3.58,.365],[0,3.801,.585],[0,3.727+.042*(1-vacuum),1.04],[0,3.727+.042*(1-vacuum),2.25],
    [0,3.810,2.59],[0,3.55,2.823],...g.arc(outRoll,.275,-80,-265,14),
    [0,3.36,3.725],[0,2.17,3.38]],4.63);
  for (const z of [.98,1.45,1.92]) {
    const h=z+advance%.37;
    if(h<2.35) g.sweep('paper',[-2.24,3.731+.042*(1-vacuum),h],
      [-1.85,3.731+.042*(1-vacuum),h],.027);
  }
  g.track('dark',[[0,3.12,1.36],[-2.48,3.11,1.31],[-2.86,2.33,.75],[-2.86,1.95,.49]],.120);
  g.box('support',-2.86,1.88,.28,.58,.68,.39);
  if(pose.expose>.03) {
    for (const x of [-1.99,1.99]) for (const z of [1.01,2.08])
      g.sweep('light',[x,3.74,z],[0,5.03,1.57],.063);
  }
  g.cylinder('drive',[0,4.20,1.57],[0,5.13,1.57],.49,.407);
  g.cylinder('glass',[0,4.61,1.57],[0,4.72,1.57],.401);
  if (state==='alternative') roller(g,'drive',1.92,4.11,.367,.54,-2.75);
  else {
    roller(g,'drive',1.92,4.11,.287,.18,-2.75);
    g.spring('spring',[-3.04,1.92,4.11],[-2.76,1.92,4.11],.139,.034,4);
    g.sweep('drive',[-2.79,-2.28,3.15],[-2.79,-1.54,3.68],.175);
  }
}

function chamberFace(g, side, cut) {
  const z = side*.205-.019;
  const half = cut ? 0 : -2.80;
  // Stagger the drilled pattern between the front and back faces.
  const pitch=.69, hole=.090, offset=side*.16;
  for (let x=half+.345;x<2.79;x+=pitch) {
    const w=Math.min(pitch,2*(2.80-x));
    g.box('support',x-(w+hole)/4,0,z,(w-hole)/2,6.70,.037);
    g.box('support',x+(w+hole)/4,0,z,(w-hole)/2,6.70,.037);
    let edge=-3.35;
    for (let y=-2.76+offset;y<3.30;y+=pitch) {
      g.box('support',x,(edge+y-hole/2)/2,z,hole,y-hole/2-edge,.037);
      edge=y+hole/2;
    }
    g.box('support',x,(edge+3.35)/2,z,hole,3.35-edge,.037);
  }
}

export function hoffmanDuplex(g,state,pose) {
  const cut = state==='section';
  const reverse = state==='reverse';
  const shield = pose.shield ?? (reverse ? .53 : 1);
  const hinge = pose.hinge ?? 0;
  const clearance = pose.clearance ?? 0;
  for (const x of cut?[3.05]:[-3.05,3.05]) {
    g.box('base',Math.sign(x)*3.12,0,-.59,.23,7.77,1.18);
    for (const s of [-1,1]) {
      for (const h of [.30,.52]) g.box('steel',Math.sign(x)*2.929,0,s*h-.039,.205,7.41,.077);
      g.box('steel',Math.sign(x)*2.693,0,s*.269-.027,.249,5.26,.054);
    }
  }
  g.box('base',0,3.62,-.33,6.31,.53,.66);
  for (const s of [-1,1]) g.box('base',0,3.62,s*.549-.054,6.31,.53,.108);
  g.box('base',0,-3.61,-.249,6.31,.63,.498);
  for (const x of [-2.45,-1.31,0,1.31,2.45]) for (const y of [-2.78,-1.28,0,1.28,2.78]) {
    if (!cut || x>=0) g.box('paper',x,y,-.184,.45,.58,.368);
  }
  if(cut) {
    g.box('air',1.4,0,-.185,2.80,6.77,.369);
    g.box('support',1.45,3.3,-.185,2.87,.091,.37);
  }
  for (const s of [-1,1]) {
    chamberFace(g,s,cut);
    const coverZ=s*.434;
    const pull = s<0 && reverse ? shield : (s>0 ? shield : 0);
    const baffle = [[-.17,coverZ+s*.11],[-.17,coverZ+s*.037],[.115,coverZ+s*.039],
      [.22,coverZ+s*(.047-.126*pull)]];
    g.track('spring',baffle.map(([d,h])=>[cut ? 1.65:0,3.64+d,h]),cut?2.82:5.86,.047);
    g.around('x',[0,-3.37,s*.306],s*(s>0?hinge:0),()=> {
      for (const h of [coverZ-s*.06,coverZ+s*.07]) g.box('support',0,-3.63,h-.037,6.25,.603,.075);
      g.box('steel',0,-3.22,s*.239-.038,5.73,.153,.076);
    });
    if (!cut) {
      const gap=s>0?clearance:0;
      const film=Array.from({length:15},(_,i) => {
        const q=i/7-1;
        return [0,q*3.23,s*(.226+gap*(.18+.82*(1-q*q)))];
      });
      g.ribbon('film',film,5.60);
      if (pull<.99) g.box('dark',0,6.82*pull,coverZ-.039,5.96,6.79,.077);
      if (pull<.99) g.box('moving',0,3.48+6.82*pull,coverZ-.091,5.85,.21,.182);
    }
  }
  for (const s of [-1,1]) g.cylinder('steel',[0,s*3.71,0],[0,s*4.44,0],.139,.081);
}

export function pressureShoe(g,state,pose) {
  const radius=1.84;
  const center=[0,0,1.88];
  const gap = pose.gap ?? .004;
  const air = pose.air ?? Number(state==='control');
  roller(g,'steel',0,1.88,.238,5.67);
  g.cylinder('drive',[-2.33,0,1.88],[2.33,0,1.88],radius,.13,48);
  for (const s of [-1,1]) {
    g.cylinder('steel',[s*2.33,0,1.88],[s*2.61,0,1.88],radius-.074,.16,40);
    roller(g,'support',0,1.88,.33,.23,s*2.71);
  }
  for (const s of [-1,1]) {
    const [lo,hi]=s>0?[25,68]:[112,155];
    const shoeBottom = g.arc(center,radius+.083,lo,hi,13);
    const outsideY = s*2.20;
    for (let i=1;i<shoeBottom.length;i++) {
      const [,y,z]=shoeBottom[i-1], [,b,h]=shoeBottom[i];
      const profile = [[y,z],[b,h],[b,4.23],[y,4.23]];
      g.solid('support',profile.map(([p,q])=>[-2.58,p,q]),profile.map(([p,q])=>[2.58,p,q]),false);
    }
    g.box('support',0,outsideY*.80,2.89,5.16,.65,1.35);
    g.cylinder('steel',[-2.61,s*1.38,3.82],[2.59,s*1.38,3.82],.235,.17);
    for (let j=0;j<5;j++) {
      const y=s*(.681+j*.093);
      g.box('dark',0,y,3.80+j*.07,4.85,.098,.049);
    }
    if (air>.02) {
      g.track('air',[[2.71,1.99,3.76],[2.63,s*1.38,3.82],[0,s*1.38,3.82],
        [0,s*.72,3.90],[0,s*.31,3.84],[0,s*.12,3.763]],.069);
    }
  }
  g.box('glass',0,0,4.075,4.95,1.43,.139);
  for (const x of [-2.49,2.49]) g.box('steel',x,0,3.69,.184,1.58,.51);
  g.cylinder('steel',[-2.76,1.99,3.76],[2.89,1.99,3.76],.254,.13);
  g.box('base',0,-1.99,2.56,5.63,.69,.36);
  for (const x of [-1.98,1.98]) {
    shaft(g,x,-1.99,2.84,.119,1.54);
    shaft(g,x,-1.99,4.24,.232,.149,'drive');
  }
  g.ribbon('paper',g.arc(center,radius+.010,18,162,28),4.54);
  const original=g.arc(center,1,18,162,28).map(([,y,z]) => {
    const r=radius+.028+gap*Math.max(0,1-1.6*Math.abs(y));
    return [0,y*r,1.88+z*r];
  });
  g.ribbon('film',original,4.56);
  if(state==='control') {
    g.track('dark',[[2.88,1.99,3.76],[3.39,1.99,3.76],[3.61,1.11,3.40],[3.63,1.11,2.76]],.125);
    g.box('moving',3.63,1.11,2.51,.53,.73,.28);
    g.track('dark',[[-2.79,0,1.88],[-3.06,0,1.88],[-3.27,-1.18,1.31]],.118);
    if(air>.02) g.sweep('light',[0,0,4.77],[0,0,4.22],.102);
    g.box('support',0,0,4.77,3.82,.82,.22);
  }
}
