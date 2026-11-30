import { end, figures, record } from './geometry.js';
import { mechanism } from './sequences.js';

const signs = [-1, 1];
const camX = -.76;
const axleZ = .89;
const camRadius = .55;
const eccentricity = .45;
const rockerX = 3.43;
const rockerZ = 1.46;
const rockerHalfThickness = .11;
const shoeX = -1.27;
const rockerPositions = [-2.81, 2.81];
const rodX = 2.27;
const rodRise = .34;
const rodRadius = .12;
const openAngle = 10 * Math.PI / 180;
const apertureX = 1.70;
const apertureY = 2.55;
const endBarY = 2.72;
const filmHalfWidth = 2.49;
const filmHalfLength = 3.50;
const filmThickness = .023;
const perforationInner = 2.02;
const perforationOuter = 2.14;
const armEnds = [-3.15, 3.15];
const firstRodHeight = rodX * Math.sin(openAngle) + rodRise * Math.cos(openAngle);
const rodReach = Math.hypot(rodX, rodRise);
const rodAngle = Math.atan2(rodRise, rodX);
const maxSpread = rodX - rodReach * Math.cos(rodAngle + openAngle);

function driveAt(stroke) {
  // The rocker starts near its low point and reverses before the cam passes its lift peak.
  const phase = (-85 + 167 * stroke) * Math.PI / 180;
  const camCenterX = camX + eccentricity * Math.cos(phase);
  const camCenterZ = axleZ + eccentricity * Math.sin(phase);
  const dx = rockerX - camCenterX;
  const dz = rockerZ - camCenterZ;
  // The underside of each rocker is tangent to the circular eccentric.
  const rockerAngle = Math.asin((camRadius + rockerHalfThickness) / Math.hypot(dx, dz)) - Math.atan2(dz, dx);
  const carrierZ = rockerZ + (rockerX - shoeX) * Math.tan(rockerAngle) + rockerHalfThickness / Math.cos(rockerAngle);
  return { phase, camCenterX, camCenterZ, rockerAngle, carrierZ };
}

const closedPivot = driveAt(1).carrierZ + .43;
const gripZ = closedPivot + rodRise + rodRadius;
const platenZ = gripZ + filmThickness;
const platenTop = platenZ + .28;
const guideBottom = driveAt(0).carrierZ - .22;

function firstContact() {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i++) {
    const stroke = (low + high) / 2;
    if (driveAt(stroke).carrierZ + .43 + firstRodHeight + rodRadius < gripZ) low = stroke;
    else high = stroke;
  }
  return high;
}
const contactStroke = firstContact();

function clampingAt(drive) {
  const pivotZ = drive.carrierZ + .43;
  const angle = drive.carrierZ + .43 + firstRodHeight + rodRadius <= gripZ
    ? openAngle
    : Math.max(0, Math.asin((gripZ - pivotZ - rodRadius) / rodReach) - rodAngle);
  const rodTop = pivotZ + rodReach * Math.sin(rodAngle + angle) + rodRadius;
  const spread = rodReach * Math.cos(rodAngle + angle) - rodReach * Math.cos(rodAngle + openAngle);
  return { pivotZ, angle, rodTop, spread, endTop: Math.min(gripZ, pivotZ + firstRodHeight + rodRadius) };
}

function platen(g, front, retainingHardware) {
  const width = 6.88;
  const depth = 6.80;
  const sideWidth = width / 2 - apertureX;
  for (const sign of signs) {
    g.box('base', sign * (apertureX + sideWidth / 2), 0, platenZ, sideWidth, depth, .28);
    if (sign < 0 || front) {
      g.box('base', 0, sign * (depth / 2 + apertureY) / 2, platenZ, 2 * apertureX, depth / 2 - apertureY, .28);
    }
  }
  if (!retainingHardware) return;
  // The two sprung retainers and the opposite quick-release knob sit above the removable platen.
  for (const y of [-1.91, 1.91]) {
    g.cylinder('steel', [-2.85,y,platenTop], [-2.85,y,platenTop+.50], .085);
    g.spring('spring', [-2.85,y,platenTop+.07], [-2.85,y,platenTop+.40], .15, .045, 3);
    g.cylinder('support', [-2.85,y,platenTop+.44], [-2.85,y,platenTop+.56], .24);
  }
  g.box('support', 3.34,0,platenTop-.015,1.23,.57,.10);
  g.cylinder('steel', [2.99,0,platenTop], [2.99,0,platenTop+.20], .10);
  g.cylinder('dark', [2.99,0,platenTop+.18], [2.99,0,platenTop+.45], .30);
}

function housing(g, full) {
  for (const x of [-3.55, 3.55]) {
    for (const y of [-2.97, 2.97]) g.box('base', x,y,.48,.48,.80,platenTop-.48);
    g.box('support', x,0,.48,.48,6.74,.24);
    g.box('base', x,0,platenZ-.23,.48,6.74,.23);
  }
  if (full) {
    g.box('base', 0,-3.38,.48,6.64,.39,platenZ-.48);
    // The inlet remains open across the strip immediately below the platen (16).
    g.box('base', 0,3.38,.48,6.64,.39,1.38);
  }
}

function carrier(g, drive, clamp, { posts, section }) {
  const z = drive.carrierZ;
  if (section) g.box('support', 0,3.25,z,5.86,.48,.27);
  else {
    g.frame('support', 0,0,z,5.86,6.98,.27,.59,.48);
    for (const y of rockerPositions) g.box('support', shoeX,y+.12*Math.sign(y),z,.24,.56,.27);
  }
  const spring = (x,y,bottom,top,radius) =>
    g.spring('spring', [x,y,bottom], [x,y,top], radius, .038, 3);
  for (const y of section ? [armEnds[1]] : armEnds) {
    g.box('support', 0,y,z+.25,.49,.25,.29);
    g.cylinder('steel', [0,y-.30,clamp.pivotZ], [0,y+.30,clamp.pivotZ], .092);
    for (const sign of signs) {
      const x = sign * 2.73;
      if (posts) {
        g.cylinder('steel', [x,y,guideBottom], [x,y,platenZ-.10], .071);
        spring(x,y,z+.28,platenZ-.12,.12);
      }
      spring(sign * rodX,y,z+.265,clamp.pivotZ + rodX * Math.sin(clamp.angle) - .03,.094);
    }
  }
}

function longArms(g, clamp, section) {
  const rodStart = section ? 2.65 : -2.98;
  const rodEnd = 2.98;
  const centre = (rodStart + rodEnd) / 2;
  const length = rodEnd - rodStart;
  for (const sign of signs) {
    // Two rigid U-shaped arms straddle the aperture and pivot at both carrier ends (90, 92).
    g.around('y', [0,0,clamp.pivotZ], -sign * clamp.angle * 180 / Math.PI, () => {
      const z = clamp.pivotZ;
      const x = sign * rodX;
      g.box('moving', x,centre+(section ? .085 : 0),z-.035,.38,length+.22,.24);
      g.box('moving', x,centre,z+.13,.34,length,rodRise-rodRadius-.13);
      g.box('moving', x+sign*.159,centre,z+.207,.057,length,.193);
      g.cylinder('dark', [x,rodStart,z+rodRise], [x,rodEnd,z+rodRise], rodRadius, 0, 16);
      for (const y of section ? [armEnds[1]] : armEnds) {
        // Offset the two eyes along the pin to make their shared axis readable.
        const eyeY = y + sign * .092;
        g.sweep('moving', [0,eyeY,z], [x,y,z+.075], .163,.215);
        g.cylinder('moving', [0,eyeY-.077,z], [0,eyeY+.077,z], .139,.094,14);
      }
    });
  }
}

function endBars(g, drive, clamp, section) {
  for (const sign of section ? [1] : signs) {
    const y = sign * endBarY;
    const top = clamp.endTop;
    const profile = [[y-.17,top], [y+.17,top], [y+.25,top-.18], [y-.25,top-.18]];
    // Chamfered entrance/exit faces (72, 74) guide a curled leading edge through the gap.
    g.solid('steel', profile.map(([y,z]) => [-1.99,y,z]), profile.map(([y,z]) => [1.99,y,z]));
    for (const x of [-1.40, 1.40]) {
      g.box('support', x,y,drive.carrierZ,.34,.82,.24);
      g.cylinder('steel', [x,y,top-.71], [x,y,top-.155], .068,0,12);
      g.spring('spring', [x,y,drive.carrierZ+.24], [x,y,top-.185], .106,.032,3);
    }
  }
}

function lifter(g, drive, motor) {
  const angle = drive.rockerAngle * 180 / Math.PI;
  g.cylinder('steel', [camX,-3.50,axleZ], [camX,3.98,axleZ], .091);
  g.cylinder('steel', [rockerX,-3.50,rockerZ], [rockerX,3.50,rockerZ], .105);
  for (const y of rockerPositions) {
    g.cylinder('drive', [drive.camCenterX,y-.20,drive.camCenterZ], [drive.camCenterX,y+.20,drive.camCenterZ], camRadius);
    g.cylinder('support', [rockerX,y-.26,rockerZ], [rockerX,y+.26,rockerZ], .225);
    g.around('y', [rockerX,y,rockerZ], angle, () => {
      const bottom = rockerZ - rockerHalfThickness;
      const top = rockerZ + rockerHalfThickness;
      const profile = [[-1.56,bottom+.06],[rockerX,bottom],[rockerX,top],[-1.40,top],[-1.56,top-.08]];
      g.solid('moving',profile.map(([x,z]) => [x,y-.20,z]),profile.map(([x,z]) => [x,y+.20,z]));
    });
  }
  if (!motor) return;

  const motorX = -3.54;
  const driveY = 3.77;
  const motorRadius = .37;
  const pulleyRadius = .64;
  g.cylinder('support', [motorX,4.26,axleZ], [motorX,6.34,axleZ], .86);
  g.cylinder('steel', [motorX,6.29,axleZ], [motorX,6.40,axleZ], .88);
  g.cylinder('dark', [motorX,6.40,axleZ], [motorX,6.47,axleZ], .29);
  g.box('support', motorX,4.25,.12,2.11,.16,1.76);
  g.cylinder('steel', [motorX,driveY-.14,axleZ], [motorX,4.31,axleZ], .105);

  for (const [x,radius] of [[motorX,motorRadius],[camX,pulleyRadius]]) {
    g.cylinder('drive', [x,driveY-.18,axleZ], [x,driveY+.18,axleZ], radius);
    const phase = drive.phase * pulleyRadius / radius;
    const mark = [x + .67*radius*Math.cos(phase), driveY+.187, axleZ + .67*radius*Math.sin(phase)];
    g.cylinder('steel', [mark[0],driveY+.178,mark[2]], mark, .041,0,12);
  }
  const tangent = Math.acos((motorRadius - pulleyRadius) / (camX - motorX));
  const wrap = (x, radius, start, finish) => Array.from({ length: 15 }, (_, i) => {
    const a = start + (finish - start) * i / 14;
    return [x + radius * Math.cos(a), driveY, axleZ + radius * Math.sin(a)];
  });
  const belt = [
    ...wrap(motorX,motorRadius,tangent,2*Math.PI-tangent),
    ...wrap(camX,pulleyRadius,-tangent,tangent),
  ];
  g.ribbon('dark', [...belt, belt[0]], .212, [0,1,0]);
}

function bowHeight(spread) {
  const halfSpan = perforationInner * (1 + spread / filmHalfWidth);
  const slack = 2 * Math.max(0,maxSpread - spread);
  if (slack < 1e-6) return 0;
  // Take up the transverse slack as the rods spread. Hold the arc length fixed at mid-frame.
  let low = 0;
  let high = .8;
  for (let i = 0; i < 14; i++) {
    const rise = (low + high) / 2;
    const slope = 2 * rise / halfSpan;
    const arcExtra = halfSpan * (Math.hypot(1,slope) + Math.asinh(slope)/slope - 2);
    if (arcExtra < slack) low = rise;
    else high = rise;
  }
  return (low + high) / 2;
}

function film(g, clamp, feed, scan, lit, section) {
  const bow = bowHeight(clamp.spread);
  const point = (x,y) => {
    const worldY = y + feed;
    const curl = bow * Math.max(0, 1 - (x/perforationInner)**2);
    const tip = .22 * Math.max(0, (Math.abs(worldY) - endBarY) / 1.15)**2;
    const edgeZ = Math.max(gripZ - .135, clamp.rodTop + filmThickness/2);
    const fromBar = Math.abs(Math.abs(worldY) - endBarY);
    const atEnd = Math.min(1, Math.max(0, (.44 - fromBar) / .26));
    const freeZ = edgeZ - curl - Math.min(.40, tip);
    const supportedZ = Math.max(freeZ, clamp.endTop + filmThickness/2);
    return [x + x/filmHalfWidth*clamp.spread, worldY, freeZ + (supportedZ - freeZ) * atEnd];
  };
  const panel = (part, x1, x2, y1, y2, dz = 0) => {
    if (y2 <= y1) return;
    const surface = [[x1,y1],[x2,y1],[x2,y2],[x1,y2]].map(([x,y]) => {
      const p = point(x,y);
      p[2] += dz;
      return p;
    });
    g.face(part, surface, false);
  };
  if (section) {
    // A narrow slice at B–B prevents the rest of the bowed strip from obscuring its profile.
    const y = apertureY - .31 - feed;
    if (Math.abs(y) > filmHalfLength) return;
    const xAt = (i) => filmHalfWidth * (i/12 - 1);
    for (let i = 1; i <= 24; i++) {
      const a = point(xAt(i-1),y);
      const b = point(xAt(i),y);
      g.face('film',[a,b,[b[0],b[1],b[2]-filmThickness],[a[0],a[1],a[2]-filmThickness]],false);
    }
    return;
  }
  const sections = Array.from({ length: 17 }, (_, i) => (2 * i / 16 - 1) * filmHalfLength);
  for (const y of [-endBarY-.18, -endBarY, -endBarY+.18, endBarY-.18, endBarY, endBarY+.18]) {
    if (Math.abs(y - feed) < filmHalfLength) sections.push(y - feed);
  }
  const holes = Array.from({ length: 11 }, (_, i) => {
    const start = -filmHalfLength + .42 + i * .626;
    return [start,start+.25];
  });
  sections.push(...holes.flat());
  sections.sort((a,b) => a-b);
  const columns = Array.from({ length: 11 }, (_, i) => perforationInner * (i/5 - 1));
  for (let row = 1; row < sections.length; row++) {
    for (let i = 1; i < columns.length; i++) {
      panel('film',columns[i-1],columns[i],sections[row-1],sections[row]);
    }
    panel('film',-filmHalfWidth,-perforationOuter,sections[row-1],sections[row]);
    panel('film',perforationOuter,filmHalfWidth,sections[row-1],sections[row]);
    // Leave open perforations on both edges.
    const middle = (sections[row-1] + sections[row]) / 2;
    if (!holes.some(([a,b]) => middle > a && middle < b)) {
      panel('film',-perforationOuter,-perforationInner,sections[row-1],sections[row]);
      panel('film',perforationInner,perforationOuter,sections[row-1],sections[row]);
    }
  }
  for (const y of [-apertureY, apertureY]) panel('dark',-1.67,1.67,y-.018,y+.018,.002);
  if (lit) {
    const y = (2 * scan - 1) * (apertureY - .065) - feed;
    panel('light',-apertureX+.02,apertureX-.02,y-.04,y+.04,.025);
  }
}

function arrow(g, from, to) {
  const point = (t) => from.map((start,i) => start + (to[i]-start)*t);
  const neck = point(.73);
  g.cylinder('drive',from,neck,.026,0,10);
  const vector = to.map((value,i) => value - from[i]);
  const length = Math.hypot(...vector);
  const [x,y,z] = vector.map((value) => value/length);
  const transverse = Math.abs(z) > .99 ? [0,1,0] : [-y/Math.hypot(x,y),x/Math.hypot(x,y),0];
  const normal = [y*transverse[2]-z*transverse[1],z*transverse[0]-x*transverse[2],x*transverse[1]-y*transverse[0]];
  const edge = Array.from({ length: 8 }, (_, i) => {
    const a = i * Math.PI/4;
    return neck.map((value,j) => value + .105*(transverse[j]*Math.cos(a)+normal[j]*Math.sin(a)));
  });
  g.face('drive',edge,false);
  edge.forEach((p,i) => g.face('drive',[p,edge[(i+1)%edge.length],to],false));
}

function forceDiagram(g, state) {
  const pressOnly = state === 'prior-press';
  const oneSide = state === 'prior-single';
  const bow = pressOnly ? .24 : 0;
  g.frame('base',0,0,platenZ-.28,6.38,6.28,.28,3.19-apertureX,3.14-apertureY);
  for (const s of signs) {
    for (const y of [-1.94,-.65,.65,1.94]) {
      arrow(g,[s*2.13,y,platenZ+.72],[s*2.13,y,platenZ+.05]);
      if (!pressOnly && (!oneSide || s > 0)) {
        arrow(g,[s*2.17,y,platenZ+.12],[s*2.91,y,platenZ+.12]);
      }
    }
    if (oneSide) continue;
    for (const x of [-1.2,0,1.2]) {
      arrow(g,[x,s*endBarY,platenZ+.72],[x,s*endBarY,platenZ+.05]);
      if (state === 'prior-four') arrow(g,[x,s*endBarY,platenZ+.12],[x,s*3.41,platenZ+.12]);
    }
  }
  const steps = Array.from({ length: 13 }, (_, i) => 2.48 * (i / 6 - 1));
  for (let i = 1; i < steps.length; i++) {
    const point = (x,y) => [x,y,platenZ+.019-bow*Math.max(0,1-(x/apertureX)**2)];
    const a = steps[i-1], b = steps[i];
    g.face('film', [point(a,-3.5),point(b,-3.5),point(b,3.5),point(a,3.5)], false);
  }
}

function gate(g, state, pose) {
  if (state.startsWith('prior') || state === 'forces') return forceDiagram(g,state);
  const full = state === 'assembly';
  const exposed = state === 'drive';
  const bearingSection = state === 'bearing-section';
  const section = !bearingSection && state.endsWith('-section');
  const drive = driveAt(pose.stroke ?? (state === 'clamped-section' ? 1 : 0));
  const clamp = clampingAt(drive);
  if (full || bearingSection || state === 'cycle') housing(g,full);
  if (section) {
    const width = 3.44 - apertureX;
    for (const s of signs) g.box('base',s*(apertureX+width/2),3.04,platenZ,width,.56,.28);
  } else if (!exposed) platen(g, full, full || state === 'cycle');
  if (!section) lifter(g, drive, !bearingSection);
  carrier(g, drive, clamp, { posts:!exposed && !section, section });
  longArms(g, clamp, section);
  endBars(g, drive, clamp, section);
  if (!exposed) film(g, clamp, pose.feed ?? (full ? 1.22 : 0), pose.scan ?? 0, (pose.light ?? 0) > .5, section);
}

const assemblyCamera = [-33,29,1.40,[-1,.86,1.64,5.75]];
const driveCamera = [-35,28,1.45,[-.92,.82,1.43,5.6]];
const sectionCamera = [0,3,1.40,[0,2.95,2.24,3.45]];
const cycleCamera = [-28,24,1.44,[-1,.70,1.60,5.35]];
const forceCamera = [34,52,1.10,[0,0,platenZ,3.65]];

export const scanGate = record('Kodak upward-lifting film clamp', gate,
  figures(14,[
    ['1','Prior art. Downward clamping force acts around all four edges.','prior-press',forceCamera],
    ['2','Prior art. In cross section the margins are seated while the image area can still bow.','prior-press',end],
    ['3','Prior art. One long edge is held while the opposite edge is pulled outward.','prior-single',forceCamera],
    ['4','Prior art. F1 holds one side down, while F2 on the other side also has an outward component.','prior-single',end],
  ]),
  figures(15,[
    ['5','Prior art. The compliant picture-frame clamp applies downward and outward loads on all four edges.','prior-four',forceCamera],
    ['6','Prior art. A sloping contact resolves the force into downward pressure and outward tension.','prior-four',end],
    ['7','The load diagram shows outward force at the long edges (F2) and normal pressure at the ends (F1). In the assembled gate the contacts press upward.','forces',forceCamera],
  ]),
  figures(16,[['8','The assembled gate. Film enters slot 16 beneath the removable platen 20. Motor 31 drives pulley 32 through belt 34.','assembly',assemblyCamera]]),
  figures(17,[['9','With the stationary frame removed, the paired eccentrics 56 and lifting arms 52 are visible below carrier 60.','drive',driveCamera]]),
  figures(18,[['10','Section A–A. The eccentric lifts a rocker under the carrier, which slides on posts guided by the stationary frame. The end bars have their own spring-loaded posts.','bearing-section',[0,7,1.2,[0,0,1.78,3.90]]]]),
  figures(19,[
    ['11','Section B–B, retracted. The platen is above the film. The two arms are angled up at the outside, with room for film to pass over the rods.','open-section',sectionCamera],
    ['12','Section B–B, clamped. The carrier has risen. Both rods are farther apart and remain pressed against the film under the platen.','clamped-section',sectionCamera],
  ]),
);

const cycle = mechanism('cycle', cycleCamera, [
  [0, '8', 'Feed through the gap', { stroke:0, feed:2.45, scan:0, light:0 },
    'The fixed platen is above the film. The carrier stays down while the strip enters and the image frame centres under aperture 22.'],
  [1.65, '10', 'Raise the carrier', { feed:0 },
    'The motor turns both eccentrics on a common shaft. The two rockers lift the carrier on its guide posts. The strip is stationary.'],
  [3.05, '12', 'Contact all four edges', { stroke:contactStroke },
    'The rods and end bars meet the film together in the preferred embodiment, initially pressing it against the underside of the platen.'],
  [4.7, '12', 'Spread the long rods', { stroke:1 },
    'The same upward stroke pivots both U-shaped arms. The rods travel outward while the loaded end bars stay at the same height.'],
  [5.15, '12', 'Scan the held frame', { light:1 },
    'The motor stalls by design. The light line shows the relative scan across the frame as the patent’s scanner moves the whole gate. Film stays fixed within the clamp.'],
  [6.8, null, null, { scan:1 }],
  [7.1, '10', 'Reverse and release', { light:0 },
    'The motor reverses. The rockers lower the carrier and the springs return the arms and end bars to their retracted positions.'],
  [8.75, '11', 'Advance the strip', { stroke:0 },
    'All four contacts have cleared the path. The transport can move the strip again.'],
  [9.8, null, null, { feed:-2.45 }],
], cycleCamera[3]);

export const scanGateMotion = {
  ...cycle,
  views: [
    { label:'Cutaway', state:'cycle', camera:cycleCamera, focus:cycleCamera[3] },
    { label:'Across the film', state:'cycle-section', camera:sectionCamera, focus:sectionCamera[3] },
  ],
};
