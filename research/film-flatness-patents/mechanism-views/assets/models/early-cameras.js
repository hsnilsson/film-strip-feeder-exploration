import { perforatedStrip, roller, shaft } from './geometry.js';

function windingInterlock(g, z, open) {
  const y = 2.77;
  const axle = [3.95,y,z+.10];
  g.cylinder('steel',[3.59,y,z+.10],[4.14,y,z+.10],.108);
  g.cylinder('drive',[3.67,y,z+.10],[3.82,y,z+.10],.45);
  for (let i=0;i<18;i++) {
    const theta=i*Math.PI/9;
    const end=r=>[3.75,y+r*Math.cos(theta),z+.10+r*Math.sin(theta)];
    g.sweep('drive',end(.421),end(.48),.17,.103);
  }
  g.sweep('moving',axle,[4.27,y+.49,z+.32],.115);
  g.cylinder('dark',[4.25,y+.49,z+.32],[4.50,y+.49,z+.32],.090);
  const pivot=[3.75,2.0,z-.045];
  g.around('x',pivot,-23*open,()=> {
    g.track('moving',[[3.75,1.63,z+.12],pivot,[3.75,2.24,z+.30],[3.75,2.40,z+.325]],.115);
  });
  g.cylinder('steel',[3.63,2.0,z-.045],[3.91,2.0,z-.045],.096);
  g.spring('spring',[3.75,1.64,z-.30],[3.75,1.64,z+.09+.16*open],.085,.024,4);
  g.track('steel',[[3.88,-1.62,z-.16],[3.88,.84,z-.19],[3.88,1.33+.36*open,z+.095]],.112);
}

export function hopkins(g,state,pose) {
  const open = pose.open ?? Number(state === 'winding');
  const enterStop = Math.max(0,(open-.52)/.48);
  const angle = 17*enterStop;
  const offset = -.61*open;
  const shift = pose.shift ?? 0;
  const overall = state === 'machine' || state === 'optics';
  const z = overall ? 5.26 : 0;
  if (overall) {
    g.box('base',0,0,0,8.48,8.25,.25);
    g.box('paper',0,0,.255,6.70,6.45,.055);
    g.box('base',-4.04,0,.25,.25,8.25,z);
    g.box('base',0,-4.0,.25,8.47,.24,z);
    g.frame('base',0,0,z-.26,8.45,8.25,.24,.64);
    g.box('support',-2.91,0,z+.20,1.58,2.32,2.32);
    g.cylinder('glass',[-2.11,0,z+1.85],[-1.95,0,z+1.85],.54);
    const prism = [[-.65,z+1.59],[.64,z+1.59],[.64,z+2.35]];
    g.solid('glass',prism.map(([x,h]) => [x,-.55,h]),prism.map(([x,h]) => [x,.55,h]));
    g.track('support',[[-2.10,.68,z+2.34],[.51,.68,z+2.34],[.70,.68,z+1.46]],.16);
    shaft(g,0,0,z+.97,.65,.63,'dark');
    shaft(g,0,0,z-.54,.60,.39,'drive');
    shaft(g,0,0,z-.56,.44,.071,'glass');
    if (state === 'optics') {
      g.sweep('light',[-2.0,0,z+1.85],[0,0,z+1.85],.13);
      g.sweep('light',[0,0,z+1.85],[0,0,z-.56],.13);
      for (const x of [-2.7,2.7]) for (const y of [-2.5,2.5])
        g.sweep('light',[0,0,z-.56],[x,y,.32],.068);
    }
  }
  g.frame('base',0,0,z,6.8,7.36,.18,.51);
  for (const y of [-2.12,2.12]) g.box('steel',0,y,z+.14,6.49,.18,.14);
  g.frame('support',shift,0,z+.22,6.45,6.44,.14,.56);
  for (const x of [-2.22,2.22]) g.box('steel',x+shift,0,z+.32,.16,6.51,.11);
  g.frame('moving',shift,offset,z+.395,5.63,6.03,.13,.48);
  g.frame('support',shift,offset,z+.49,4.52,3.98,.14,.38);
  g.box('glass',shift,offset,z+.53,3.78,3.21,.097);
  const path = [[shift,-3.18+offset,z+1.29],[shift,-2.36+offset,z+.64],
    [shift,2.36+offset,z+.64],[shift,3.18+offset,z+1.29]];
  g.ribbon('film',path,3.63);
  if (pose.reel !== undefined) {
    for (let y=-1.38+pose.reel;y<1.6;y+=.74) g.sweep('paper',[shift-1.65,y+offset,z+.645],
      [shift+1.65,y+offset,z+.645],.026);
  }
  for (const s of [-1,1]) {
    const y = 3.36*s+offset;
    const distance = pose.reel ?? 0;
    roller(g,'steel',y,z+1.44,.092,4.67,shift);
    roller(g,'film',y,z+1.44,.53,3.69,shift);
    roller(g,'drive',y,z+1.44,.637,.115,shift+s*1.91);
    if (s > 0) roller(g,'drive',y,z+1.44,.637,.115,shift-1.91);
    else g.around('x',[shift,y,z+1.44],-distance*96,()=> {
      g.box('drive',shift+1.92,y,z+1.399,.13,1.18,.082);
    });
    roller(g,'support',s*2.35+offset,z+.445,.187,3.93,shift);
    g.box('support',shift-2.45,y,z+.48,.24,.46,.99);
    roller(g,'drive',y,z+1.44,.27,.25,shift-2.25);
  }
  const pulleys = [[shift-2.25,3.36+offset,z+1.44],[shift-2.25,-3.36+offset,z+1.44]];
  const belt = [...g.arc(pulleys[0],.28,90,-90,12),...g.arc(pulleys[1],.28,-90,-270,12)];
  g.ribbon('dark',[...belt,belt[0]],.19);
  const hinge = [shift,-1.84+offset,z+.76];
  roller(g,'steel',hinge[1],hinge[2],.090,4.59,shift);
  g.around('x',hinge,angle,() => {
    g.frame('moving',shift,offset,z+.688,4.47,3.87,.18,.40);
    g.box('glass',shift,offset,z+.646,3.71,3.19,.095);
    g.track('moving',[[shift+2.11,hinge[1],z+.77],[shift+2.38,hinge[1],z+.75],
      [shift+2.38,hinge[1],z+.22]],.113);
  });
  g.spring('spring',[shift-1.83,hinge[1],hinge[2]],[shift-.90,hinge[1],hinge[2]],.14,.033,5);
  shaft(g,2.38,-2.29,z+.14,.105,.29);
  windingInterlock(g,z,enterStop);
}

export function ames(g,state,pose) {
  const open = pose.open ?? Number(state === 'transport');
  const pull = pose.pull ?? 0;
  const returnStroke = pose.returnStroke ?? 0;
  const theta = (-55+33*open)*Math.PI/180;
  const arm = .78;
  const dy = arm*(Math.cos(theta)-Math.cos(-55*Math.PI/180));
  const rise = arm*(Math.sin(theta)-Math.sin(-55*Math.PI/180));
  const filmZ = .545+rise;
  g.frame('base',0,0,0,5.77,6.90,.34,.72);
  g.frame('steel',0,0,.34,4.32,4.78,.197,.62,1.43);
  for (const x of [-2.82,2.82]) g.box('base',x,0,.23,.26,6.30,.64);
  for (const x of [-1.76,1.76]) {
    shaft(g,x,0,.48,.064,.17);
    g.solid('steel',[[x-.061,-.053,.65],[x+.061,-.053,.65],[x+.061,.053,.65],[x-.061,.053,.65]],
      [[x-.026,-.027,.69],[x+.026,-.027,.69],[x+.026,.027,.69],[x-.026,.027,.69]]);
  }
  // Oscillators 35 and 36 form parallel linkages, carrying both recessed guide leaves.
  for (const y of [-2.35,1.47]) {
    const endY=y+arm*Math.cos(theta);
    const pivotZ=1.36;
    const endZ=pivotZ+arm*Math.sin(theta);
    roller(g,'steel',y,pivotZ,.096,5.53);
    for (const x of [-2.41,2.41]) {
      g.box('support',x,y,.34,.28,.39,pivotZ-.34);
      roller(g,'drive',y,pivotZ,.173,.27,x);
      g.sweep('moving',[x,y,pivotZ],[x,endY,endZ],.202,.14);
      roller(g,'steel',endY,endZ,.096,.32,x);
      g.sweep('support',[x,endY,endZ],[x*.86,endY,filmZ+.084],.145);
    }
  }
  for (const s of [-1,1]) {
    const x = 1.975*s;
    g.box('moving',x,dy,filmZ-.098,.204,5.11,.090);
    g.box('steel',x,dy,filmZ+.027,.203,5.11,.077);
    for (const y of [-2.37,2.37]) g.box('support',x,y+dy,filmZ-.098,.28,.22,.209);
  }
  perforatedStrip(g,{width:4.08,length:6.42,center:pull,pitch:.62,edge:1.76,
    holeWidth:.192,holeLength:.221,elevation:()=>filmZ});
  for (const s of [-1,1]) {
    const y = s*.957+dy;
    const shaftZ=filmZ+.122;
    const pivot=[0,y,shaftZ];
    roller(g,'steel',y,shaftZ,.061,4.24);
    g.around('x',pivot,-s*36*open,() => {
      const profile = [[y-s*.21,filmZ+.005],[y+.025*s,shaftZ-.052],
        [y+.065*s,shaftZ+.065],[y-s*.16,shaftZ+.039]];
      g.solid('moving',profile.map(([a,b])=>[-1.60,a,b]),profile.map(([a,b])=>[1.60,a,b]));
      g.sweep('drive',[2.10,y,shaftZ],[2.10,y-s*.267,shaftZ-.144],.10,.08);
    });
    g.box('dark',2.10,s*.957+.18,.44,.18,.20,.36);
    for (const x of [-1.83,1.83]) g.spring('spring',[x-.12,y,shaftZ],[x+.12,y,shaftZ],.105,.023,3);
  }
  const transportY = pull-returnStroke;
  const transportZ = .545+.78*(Math.sin(-22*Math.PI/180)-Math.sin(-55*Math.PI/180));
  g.cylinder('steel',[2.63,-1.07,1.17],[2.63,1.25,1.17],.094);
  for (const y of [-1.02,1.20]) g.box('support',2.63,y,.67,.29,.26,.56);
  g.box('drive',2.63,transportY,1.06,.27,.26,.23);
  g.sweep('drive',[-1.76,transportY,1.17],[2.63,transportY,1.17],.105);
  for (const x of [-1.76,1.76]) shaft(g,x,transportY,transportZ-.044,.060,1.17-transportZ+.044,'moving');
  g.sweep('drive',[2.63,-2.35,1.36],[2.63,-1.81,1.94],.151);
  g.spring('spring',[2.61,-2.03,1.44],[2.61,-1.90,1.85-.12*open],.102,.031,4);
}

export function weiblen(g,state,pose) {
  const face = pose.face ?? (state === 'winding' ? 1.10 : .561);
  const preload = pose.preload ?? Number(state !== 'winding');
  const vent = pose.vent ?? Number(state !== 'winding');
  g.frame('base',0,0,0,6.58,8.56,.43,.47,.71);
  g.frame('steel',0,0,.43,4.96,4.36,.117,.52,.45);
  for (const x of [-2.69,2.69]) g.box('support',x,0,.38,.20,8.34,2.30);
  for (const s of [-1,1]) {
    const y = s*2.99;
    roller(g,'film',y,1.87,1.15,4.76);
    roller(g,'steel',y,1.87,.104,5.48);
    for (const x of [-2.42,2.42]) roller(g,'dark',y,1.87,1.20,.10,x);
    roller(g,'steel',s*2.35,.86,.216,5.31);
  }
  const z = Math.min(.650,face-.008);
  g.ribbon('film',[[0,-3.84,1.15],[0,-2.55,.69],[0,-2.35,.644],
    [0,-1.83,z],[0,1.83,z],[0,2.35,.644],[0,2.55,.69],[0,3.84,1.15]],4.66);
  if (pose.travel !== undefined) {
    for (const y of [-1.31,-.42,.47,1.36]) g.sweep('paper',[-2.18,y+pose.travel,z+.002],
      [-1.95,y+pose.travel,z+.002],.038);
  }
  // Four bearing studs lift the vacuum back. Two separate spring plungers finish the seal.
  g.frame('moving',0,0,face,4.56,3.82,.095,.15);
  g.box('moving',0,0,face+.105,4.56,3.82,.174);
  for (const y of [-1.32,-.66,0,.66,1.32]) {
    g.box('steel',0,y,face+.001,4.31,.45,.104);
    for (const x of [-1.30,1.30]) shaft(g,x,y+.316,face+.080,.065,.028,'dark');
  }
  for (const x of [-2,2]) for (const y of [-1.52,1.52]) {
    const head = face+1.24;
    shaft(g,x,y,face+.22,.084,1.02);
    g.cylinder('steel',[x,y,1.49],[x,y,1.64],.171,.091);
    shaft(g,x,y,head,.135,.063);
    g.spring('spring',[x,y,1.65],[x,y,head],.127,.031,5);
  }
  g.box('support',0,0,1.44,4.89,3.88,.103);
  g.cylinder('steel',[-2.82,0,1.89],[2.82,0,1.89],.109);
  for (const s of [-1,1]) {
    const x=s*1.41;
    const plunger=face+1.04-.10*preload;
    g.cylinder('moving',[x,.67,face+.23],[x,.67,face+.79],.163,.126);
    shaft(g,x,.67,face+.44,.081,plunger-face-.44);
    g.spring('spring',[x,.67,face+.28],[x,.67,plunger-.15],.105,.022,5);
    g.box('support',x,1.40,1.54,.25,.27,.26);
    g.sweep('drive',[x,1.40,1.73],[x,.67,plunger],.132,.117);
    const camY = .49-.32*preload, camZ = 1.94-.26*preload;
    g.sweep('drive',[x,0,1.89],[x,camY,camZ],.153);
    roller(g,'steel',camY,camZ,.112,.23,x);
  }
  shaft(g,0,0,face+.27,.35,.19,'support');
  g.track('dark',[[0,0,face+.42],[.53,-.42,face+.48],[1.38,-.75,1.48],
    [2.91,-.80,1.33]],.112);
  g.cylinder('drive',[2.74,-.80,1.18],[3.16,-.80,1.18],.255);
  shaft(g,3,-.80,1.25,.085,.59-.11*vent,'steel');
  if (vent>.01) g.track('air',[[0,0,face+.46],[.53,-.42,face+.52],[1.38,-.75,1.52],
    [2.91,-.80,1.37]],.038);
  if (state === 'counter' || state === 'winding') {
    for (const [y,zz,r] of [[2.34,.86,.26],[1.91,1.13,.26],[1.36,1.55,.47],[.72,1.95,.31]]) {
      const angle = -(pose.travel ?? 0)*190;
      g.around('x',[0,y,zz],angle,() => {
        g.cylinder('drive',[2.82,y,zz],[2.99,y,zz],r*.90);
        for (let i=0;i<16;i++) {
          const a=i*Math.PI/8, at=k=>[2.90,y+k*r*Math.cos(a),zz+k*r*Math.sin(a)];
          g.sweep('drive',at(.88),at(1),.17,.077);
        }
      });
    }
  }
}

export function simms(g,state,pose) {
  const overall = state === 'machine' || state === 'stripped';
  const z = overall ? 2.61 : 0;
  const angle = pose.shutter ?? (state === 'shutter' ? 0 : 69);
  if (overall) {
    g.box('base',0,0,0,6.24,8.20,.23);
    g.box('paper',0,-.47,.25,5.24,4.48,.065);
    g.box('support',-2.55,0,.22,.30,6.38,4.94);
    g.box('support',-1.22,0,z+.94,2.74,.44,.19);
    shaft(g,0,0,z-.68,.54,.39,'drive');
    shaft(g,0,0,z-.70,.43,.061,'glass');
    if (state !== 'stripped') {
      g.frame('base',0,0,z+.59,2.67,3.10,1.66,.25);
      shaft(g,0,0,z+.485,.61,.41,'dark');
      shaft(g,0,0,z+.47,.50,.083,'glass');
      shaft(g,0,0,z+1.02,.40,.71,'light');
      for (const s of [-1,1]) {
        const y=s*3.13;
        roller(g,'drive',y,z+1.66,1.21,.115,-1.16);
        roller(g,'film',y,z+1.66,.81,2.13);
        roller(g,'steel',y,z+1.66,.090,2.93);
        roller(g,'support',y,z+.67,.21,2.49);
        g.track('steel',[[-1.52,y,z+1.62],[-1.64,y,z+1.85],[-2.50,s*2.60,z+1.89]],.16);
      }
    }
  }
  g.frame('base',0,0,z,3.89,4.35,.31,.89,1.50);
  g.frame('steel',0,0,z+.31,2.46,3.62,.12,.43,1.175);
  for (const x of [-1.15,1.15]) for (const y of [-1.18,1.18]) {
    g.box('support',x,y,z+.43,.142,1.30,.27);
    g.sweep('steel',[x*.75,y*1.47,z+.428],[x*.75,y*1.78,z+.50],.57,.087);
  }
  const filmZ=z+.432;
  if (state!=='gate') {
    perforatedStrip(g,{width:2.13,length:5.76,center:pose.travel ?? 0,pitch:.36,
      edge:.943,holeWidth:.111,holeLength:.147,elevation:y=>filmZ+.17*Math.max(0,Math.abs(y)-1.81)});
  }
  if (state!=='gate' && state!=='stripped') {
    // The cross arms pass through the notches in the guide ribs; the two long arms carry hairpin springs.
    g.frame('moving',0,0,filmZ+.013,2.12,1.58,.116,.27,.183);
    for (const s of [-1,1]) {
      const x=s*1.14, y=s*1.24;
      g.box('moving',x,0,filmZ+.015,.59,.403,.108);
      g.box('moving',0,y,filmZ+.013,.43,.92,.104);
      g.box('steel',s*.955,0,filmZ,.104,1.59,.033);
      const bend=g.arc([-.137,y,filmZ+.455],.112,0,-180,9);
      g.track('spring',[[.138,y+.112,filmZ+.455],...bend,
        [-.133,y-.112,filmZ+.174],[.06,y-.112,filmZ+.103]],.033);
      g.box('support',0,y,filmZ+.433,.385,.30,.15);
    }
  }
  if (state !== 'gate' && state !== 'stripped') {
    const pivot=[1.49,1.22,z+.79];
    g.around('z',pivot,angle,()=> {
      g.box('dark',0,0,z+.765,2.06,1.47,.066);
      g.track('moving',[[0,.61,z+.80],pivot,[2.19,1.39,z+.80],[2.63,1.39,z+.85]],.096);
    });
    shaft(g,pivot[0],pivot[1],z+.61,.088,.29);
    shaft(g,1.13,-.94,z+.66,.066,.217,'steel');
    g.track('steel',[[2.41,1.85,z+.76],[2.26,1.68,z+.82],[2.31,1.51,z+.90]],.075);
    const attach=[.87,.39,z+.809];
    const a=angle*Math.PI/180;
    const dx=attach[0]-pivot[0], dy=attach[1]-pivot[1];
    g.spring('spring',[2.21,-.57,z+.82],[pivot[0]+dx*Math.cos(a)-dy*Math.sin(a),
      pivot[1]+dx*Math.sin(a)+dy*Math.cos(a),attach[2]],.074,.020,5);
  }
  if (pose.light>.02) g.box('light',0,0,z+.443,1.49,1.18,.014);
}
