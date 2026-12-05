import { end, figures, record, roller, sectionOfPath, side } from './geometry.js';
import { mechanism } from './sequences.js';

const nearX = -1.94;
const farX = 2.09;
const filmZ = .448;
const beltThickness = .026;
const pulleyRadius = .29;
const pulleyY = 3.19;
const rampStart = 2.94;
const rampEnd = 3.86;
const rampSlope = Math.tan(Math.PI / 18);
const beltOuter = pulleyRadius + beltThickness;
const pulleyZ = filmZ - (pulleyY - beltOuter * Math.sin(Math.PI / 18) - rampStart) * rampSlope +
  beltOuter * Math.cos(Math.PI / 18);
const bellX = -2.86;
const bellZ = 1.07;
const fingerLength = 2.85;
const farRadius = .16;
const limit = (n) => Math.max(0, Math.min(1, n));

function contacts(stroke) {
  const near = limit(stroke / .32);
  const approach = limit((stroke - .32) / .32);
  const tension = limit((stroke - .64) / .36);
  return {
    tieBarZ: filmZ + beltThickness + .054 * (1 - near),
    cylinderZ: filmZ + farRadius + .30 * (1 - approach),
    cylinderX: farX + .105 * tension,
    datumShift: -.052 * near,
    tension,
  };
}

const trackZ = (y) => filmZ - .018 - Math.max(0, Math.abs(y) - rampStart) * rampSlope;

function platen(g, section) {
  const top = trackZ(0);
  const inner = 1.67;
  const sideRail = (sign, from, to) => {
    const profile = [[sign*(inner+.24),0],[sign*(sign<0?3.25:3.10),0],
      [sign*(sign<0?3.25:3.10),top],[sign*inner,top]];
    g.solid('base',profile.map(([x,z])=>[x,from,z]),profile.map(([x,z])=>[x,to,z]));
  };
  if (section) {
    for (const sign of [-1,1]) sideRail(sign,-.275,.275);
  } else {
    for (const sign of [-1,1]) sideRail(sign,-rampStart,rampStart);
    const edge = 2.49;
    for (const s of [-1,1]) {
      const profile = [[s*(edge+.20),0],[s*rampStart,0],[s*rampStart,top],[s*edge,top]];
      g.solid('base',profile.map(([y,z])=>[-1.88,y,z]),profile.map(([y,z])=>[1.88,y,z]));
    }
    for (const s of [-1,1]) {
      const profile = [[s*rampStart,0],[s*rampEnd,0],[s*rampEnd,trackZ(rampEnd)],[s*rampStart,trackZ(rampStart)]];
      g.solid('base',profile.map(([y,z]) => [-3.25,y,z]),profile.map(([y,z]) => [3.10,y,z]));
    }
  }
  const length = section ? .62 : 2*rampStart;
  g.box('support', -2.55,0,trackZ(0),.20,length,.115);
  g.box('support', 2.66,0,trackZ(0),.18,length,.115);
}

function transportBelt(g, feed) {
  const arc = (y, start, stop) => g.arc([nearX,y,pulleyZ],beltOuter,start,stop,20);
  const path = [
    ...arc(pulleyY,90,-100),
    [nearX,rampStart,filmZ], [nearX,-rampStart,filmZ],
    ...arc(-pulleyY,-80,-270),
  ];
  path.push(path[0]);
  g.ribbon('dark',path,.29);
  const innerPath = path.map(([x,y,z]) => {
    const center = Math.sign(y)*pulleyY;
    if (Math.abs(y) === rampStart) return [x,y,z+beltThickness];
    const radius = Math.hypot(y-center,z-pulleyZ);
    return [x,center+(y-center)*(radius-beltThickness)/radius,pulleyZ+(z-pulleyZ)*(radius-beltThickness)/radius];
  });
  g.ribbon('dark',innerPath,.29);
  for (const dx of [-.145,.145]) {
    for (let i = 1; i < path.length; i++) {
      g.face('dark',[path[i-1],path[i],innerPath[i],innerPath[i-1]].map(([x,y,z]) => [x+dx,y,z]),false);
    }
  }
  for (const y of [-pulleyY,pulleyY]) {
    roller(g,'steel',y,pulleyZ,pulleyRadius,.26,nearX);
    roller(g,'steel',y,pulleyZ,.084,.62,nearX);
    const x=nearX-.33;
    g.box('support',x,y,trackZ(y)-.18,.54,.56,.14);
    g.box('support',x,y,trackZ(y)-.04,.16,.38,pulleyZ-trackZ(y)+.04);
    g.cylinder('steel',[x-.13,y,pulleyZ],[x+.13,y,pulleyZ],.145,.087);
    for (const offset of [-.179,.179]) g.cylinder('steel',[x-.142,y+offset,trackZ(y)-.052],
      [x-.142,y+offset,trackZ(y)+.008],.045,0,12);
    const a = feed / beltOuter;
    const P = [nearX+.137,y+.16*Math.cos(a),pulleyZ+.16*Math.sin(a)];
    g.cylinder('drive',[nearX+.129,P[1],P[2]],P,.039,0,12);
  }
  roller(g,'drive',-pulleyY,pulleyZ,.27,.55,nearX-.72);
  roller(g,'steel',-pulleyY,pulleyZ,.082,.53,nearX-.30);
  const length = path.slice(1).reduce((total,p,i) => total + Math.hypot(p[1]-path[i][1],p[2]-path[i][2]),0);
  for (let i=0;i<12;i++) {
    const t = ((i+.7)*length/12 - feed + length) % length;
    if (t < .045) continue;
    const mark = sectionOfPath(path,t,.055).map(([x,y,z])=>[x+.148,y,z]);
    g.track('steel',mark,.026,.026);
  }
}

function film(g, grip, feed, section, diagram = false) {
  const extent = 2.49;
  const bowHeight = (diagram ? -.26 : .26) * Math.sqrt(1-grip.tension);
  const position = (x,y) => {
    const u = (x + extent) / (2 * extent);
    const worldY = y+feed;
    const bow = bowHeight * Math.max(0,1-(x/1.65)**2);
    return [x+grip.datumShift+u*.105*grip.tension,worldY,trackZ(worldY)+.018+bow];
  };
  const quad = (part, a,b,y1,y2,rise=0) => {
    const corners = [[a,y1],[b,y1],[b,y2],[a,y2]].map(([x,y]) => position(x,y));
    g.face(part,corners.map(([x,y,z]) => [x,y,z+rise]),false);
  };
  const columns = [-extent,-2.10,-1.90,-1.65,-1.24,-.82,-.41,0,.41,.82,1.24,1.65,1.90,2.10,extent];
  const half = 3.62;
  if (section) {
    if (Math.abs(feed) > half) return;
    for (let i=1;i<columns.length;i++) {
      const a=position(columns[i-1],-feed), b=position(columns[i],-feed);
      g.face('film',[a,b,[b[0],b[1],b[2]-.018],[a[0],a[1],a[2]-.018]],false);
    }
    return;
  }

  const perforations = Array.from({length: 12}, (_,i) => [-3.36+i*.58,-3.11+i*.58]);
  const rows = [-half,...perforations.flat(),half];
  for (const y of [-rampStart,rampStart]) if (Math.abs(y-feed)<half) rows.push(y-feed);
  rows.sort((a,b)=>a-b);
  for (let j=1;j<rows.length;j++) {
    const y1=rows[j-1],y2=rows[j];
    const hole = !diagram && perforations.some(([a,b]) => (y1+y2)/2>a && (y1+y2)/2<b);
    for (let i=1;i<columns.length;i++) {
      if (hole && (i===2 || i===columns.length-2)) continue;
      quad('film',columns[i-1],columns[i],y1,y2);
    }
  }
  for (const y of [-2.45,2.45]) quad('dark',-1.65,1.65,y-.016,y+.016,.004);
}

function clamps(g, stroke, grip, section) {
  const theta = 6.9 * stroke;
  const sine = Math.sin(theta*Math.PI/180);
  const cosine = Math.cos(theta*Math.PI/180);
  const length = section ? .31 : 5.31;
  const barHeight = pulleyZ + beltOuter - .032 - grip.tieBarZ;
  g.box('moving',nearX,0,grip.tieBarZ,.18,length,barHeight);
  g.box('moving',grip.cylinderX,0,grip.cylinderZ+.10,.29,length,.15);
  g.cylinder('dark',[grip.cylinderX,-length/2,grip.cylinderZ],[grip.cylinderX,length/2,grip.cylinderZ],farRadius);
  const armYs = section ? [0] : [-2.34,2.34];
  const shaftHalf = section ? .26 : 2.71;
  g.cylinder('steel',[bellX,-shaftHalf,bellZ],[bellX,shaftHalf,bellZ],.083);
  for (const y of armYs) {
    g.box('support',bellX,y,trackZ(y),.29,.30,bellZ-trackZ(y));
    const crest = bellZ + .37*cosine - fingerLength*sine - .052;
    const leaf = [
      [bellX,y,.78],[nearX-.39,y,.78+.04*stroke],[nearX+.14,y,grip.tieBarZ+barHeight*.54],
      [nearX+.43,y,grip.tieBarZ+barHeight*.58], [bellX+fingerLength*cosine+.37*sine,y,crest],
      [grip.cylinderX-.34,y,grip.cylinderZ+.28],[grip.cylinderX,y,grip.cylinderZ+.23],
    ];
    g.track('spring',leaf,.237,.047);
    g.box('steel',bellX+.16,y,.741,.41,.327,.072);
    for (const x of [bellX+.057,bellX+.288]) g.cylinder('steel',[x,y,.809],[x,y,.842],.055,0,12);
    g.cylinder('steel',[nearX,y,grip.tieBarZ+.018],[nearX,y,grip.tieBarZ+barHeight],.052,0,12);
    g.around('y',[bellX,y,bellZ],theta,()=>{
      g.box('moving',bellX+fingerLength/2,y,bellZ+.37-.053,fingerLength,.26,.125);
      g.box('moving',bellX,y,bellZ-.12,.23,.28,.62);
    });
  }
  if (!section) {
    const pushY=-2.60;
    g.around('y',[bellX,pushY,bellZ],theta,()=>{
      g.box('moving',bellX,pushY,bellZ,.20,.22,1.16);
    });
    g.cylinder('drive',[bellX-1.05,pushY,bellZ+.96],[bellX-.43,pushY,bellZ+.96],.34);
    g.cylinder('steel',[bellX-.47,pushY,bellZ+.96],[bellX+.96*sine,pushY,bellZ+.96],.068);
  }
}

function loadDiagram(g, prior, section) {
  platen(g,section);
  film(g,contacts(prior?0:1),0,section,true);
  for (const s of [-1,1]) for (const y of section ? [0] : [-1.76,-.57,.57,1.76]) {
    const x=s*2.02;
    g.sweep('drive',[x,y,filmZ+.57],[x,y,filmZ+.025],.053);
    if (!prior && s>0) g.sweep('drive',[x,y,filmZ+.125],[x+.65,y,filmZ+.125],.053);
  }
  if (prior && !section) for (const sign of [-1,1]) for (const x of [-1.23,-.4,.40,1.23]) {
    g.sweep('drive',[x,sign*2.63,filmZ+.57],[x,sign*2.63,filmZ+.025],.053);
  }
}

function build(g,state,pose) {
  if (state.startsWith('forces') || state.startsWith('prior')) {
    loadDiagram(g,state.startsWith('prior'),state.endsWith('section'));
    return;
  }
  const section = state.endsWith('section');
  const wrap = state === 'wrap';
  const stroke = pose.stroke ?? (state === 'clamped-section' ? 1 : 0);
  const feed = pose.feed ?? 0;
  const grip = contacts(stroke);
  platen(g,section);
  film(g,grip,feed,section);
  if (section) {
    g.box('dark',nearX,0,filmZ,.29,.48,beltThickness);
    g.box('dark',nearX,0,pulleyZ+beltOuter-beltThickness,.29,.48,beltThickness);
  } else transportBelt(g,feed);
  if (!wrap) clamps(g,stroke,grip,section);
}

const assembly = [-36,35,1.27,[-.49,0,.67,4.32]];
const cross = [0,5,1.38,[-.15,0,.64,3.56]];

export const beltClamp = record('Kodak belt-fed transverse clamp',build,
  figures(2,[
    ['1','Prior art. Four downward loads hold the frame edges.','prior'],
    ['2','Prior art. The aperture section shows residual transverse bow.','prior-section',end],
    ['3','Kodak locates one long edge and applies an outward load only at the opposite edge.','forces'],
    ['4','The anchored edge stays against the datum while the far contact combines normal and transverse forces.','forces-section',end],
  ]),
  figures(3,[
    ['5','The actuator moves the bell crank. Both resilient arms carry tie bars 17 and 18. Motor 20 drives the edge belt independently.','assembly',assembly],
    ['6','The belt bends around both pulleys and onto the sloping entrances of the track.','wrap',[87,10,1.24,[0,0,.44,4.35]]],
  ]),
  figures(4,[
    ['7A','With the bell crank released, the belt advances the strip. Tie bar 18 and cylinder 15 are clear.','open-section',cross],
    ['7B','Tie bar 18 anchors the belt side against guide 6. Cylinder 15 travels outwards into the clearance at guide 7.','clamped-section',cross],
  ]),
);

const cycle = mechanism('assembly',assembly,[
  [0,'6','Feed on one belt',{ stroke:0, feed:1.62 },'The lower belt run drives the near margin along track 4. The opposite grip stays clear.'],
  [1.7,'7A','Stop for registration',{ feed:0 },'The belt stops with the frame above aperture 5.'],
  [3.0,'7B','Anchor the belt edge',{ stroke:.32 },'Actuator 27 turns bell crank 23. Tie bar 18 loads the belt first and draws the strip to guide 6, leaving clearance at guide 7.'],
  [4.25,'7B','Land the far cylinder',{ stroke:.64 },'Continued motion flexes both arms and brings cylinder 15 onto the far margin.'],
  [5.50,'7B','Tension the held frame',{ stroke:1 },'The cylinder travels outward while the near margin stays fixed. The transverse bow flattens across the open aperture.'],
  [6.65,'7B','Release the actuator',{},'The elastic arms unload and lift both contacts before the belt runs again.'],
  [8.25,'7A','Advance to the next frame',{ stroke:0 },'The belt can advance the strip with both clamps released.'],
  [9.55,null,null,{ feed:-1.70 }],
],assembly[3]);

export const beltClampMotion = {
  ...cycle,
  views: [
    { label:'Assembly', state:'assembly', camera:assembly, focus:assembly[3] },
    { label:'Across the film', state:'open-section', camera:cross, focus:cross[3] },
  ],
};
