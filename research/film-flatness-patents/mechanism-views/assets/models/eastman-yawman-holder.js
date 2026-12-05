import { figures, record, roller, plan } from './geometry.js';

const supply = 1.94;
const takeUp = -2.35;
const measuring = 3.45;
const guide = -3.64;
const spoolHeight = 1.39;
const guideHeight = 2.48;
const gearSide = 2.6;
const wall = 3.1;
const overview = [-56, 32, .94];
const mechanismSide = [-86, 16, 1];
const linkageDetail = [-53, 35, 1.06, [1.32, 3.17, 1.64, 2.67]];
const detentPivot = [2.82,3.07,.69];

function toothedWheel(g, material, x, y, z, radius, depth, teeth, angle = 0) {
  const center = [x, y, z];
  g.cylinder(material, center, [x + depth, y, z], radius * .9);
  for (let i = 0; i < teeth; i++) {
    const theta = (i / teeth * 360 + angle) * Math.PI / 180;
    const point = (r) => [x + depth / 2, y + r * Math.cos(theta), z + r * Math.sin(theta)];
    g.sweep(material, point(radius * .87), point(radius), depth, radius * 2.6 / teeth);
  }
}

function casing(g, closed) {
  // Front A, box B, removable back C and the handle of the dark slide A′.
  g.frame('base', 0, 0, 2.76, 6.6, 8.86, .32, .58, .77);
  g.box('support', -wall, 0, .13, .22, 8.45, 2.63);
  for (const y of [-4.12, 4.12]) g.box('support', 0, y, .13, 6.42, .22, 2.63);
  if (closed) {
    g.box('support', wall, 0, .13, .22, 8.02, 2.63);
    g.box('base', 0, 0, 0, 6.6, 8.64, .13);
    for (const y of [-3.6, 3.6]) g.box('spring', 0, y, -.07, 1.22, .36, .07);
    g.box('dark', 0, 0, 2.95, 5.57, 8.45, .05);
  } else {
    // Leave the mechanism-side wall open, keeping its bearing rails.
    for (const z of [.13, 2.57]) g.box('support', wall, 0, z, .22, 8.02, .19);
    for (const y of [-3.94, 3.94]) g.box('support', wall, y, .32, .22, .16, 2.25);
  }
  g.track('steel', [[-.42,4.2,2.95],[-.42,4.96,2.95],[-.29,5.13,2.95],
    [.29,5.13,2.95],[.42,4.96,2.95],[.42,4.2,2.95]], .075);
}

function filmPath(g) {
  // Film travels from D over measuring roller H, across G, over H′ and onto E.
  g.box('support', 0, -.09, 2.62, 5.13, 6.48, .18);
  roller(g, 'support', measuring, guideHeight, .33, 5.02);
  roller(g, 'support', guide, guideHeight, .27, 5.02);
  g.ribbon('film', [[0,2.26,2.11],[0,3.54,2.15],[0,3.72,2.35],[0,3.70,2.68],
    [0,3.47,2.82],[0,-3.64,2.82],[0,-3.86,2.66],[0,-3.9,2.48],
    [0,-3.71,2.23],[0,-2.62,2.14]], 4.65);
  for (const [y, z] of [[supply, spoolHeight], [takeUp, spoolHeight],
    [measuring, guideHeight], [guide, guideHeight]]) {
    roller(g, 'steel', y, z, .11, 6.22);
  }
  for (const y of [supply,takeUp]) {
    roller(g, 'film', y, spoolHeight, .79, 4.69);
    for (const x of [-2.4,2.4]) roller(g, 'dark', y, spoolHeight, .83, .11, x);
  }
}

function winding(g, angle) {
  toothedWheel(g, 'drive', 2.53, takeUp, spoolHeight, .9, .18, 22, angle);
  g.track('moving', [[2.635,-3.31,.61],[2.635,-3.01,.48],[2.635,-2.62,.531]], .12);
  g.cylinder('steel', [2.53,-3.31,.61], [2.96,-3.31,.61], .1);
  g.track('spring',[[2.74,-3.22,.47],[2.73,-3.06,.40],[2.66,-2.82,.50]],.041);
  g.cylinder('steel', [2.94,takeUp,spoolHeight], [3.38,takeUp,spoolHeight], .35);
  g.around('x', [3.54,takeUp,spoolHeight], angle - 30, () => {
    g.box('drive', 3.54, takeUp, spoolHeight - .11, .33, 1.47, .22);
  });
}

function metering(g, angle, detent, marker, release) {
  const camY = 3.46;
  const camZ = 1.81;
  const [x,y,z] = detentPivot;
  const slide = .36 * release;
  const pivot = [x-slide,y,z];
  // Pinion 1 drives wheel 8, whose eccentric pin 10 and cam 19 trip both arms.
  toothedWheel(g, 'drive', gearSide, measuring, guideHeight, .22, .16, 12, -angle * 2);
  g.around('x', [0,camY,camZ], angle, () => {
    g.cylinder('drive', [2.71,camY,camZ], [2.81,camY,camZ], .48);
    toothedWheel(g, 'drive', 2.56, camY, camZ, .47, .15, 24);
    g.sweep('drive', [2.77,camY,camZ-.41], [2.77,camY,camZ-.63], .13);
    g.cylinder('steel', [2.43,camY,camZ+.24], [2.65,camY,camZ+.24], .055);
  });
  g.cylinder('steel', [2.55,camY,camZ], [3.26,camY,camZ], .075);
  g.around('x', pivot, detent, () => {
    g.track('moving', [[pivot[0],3.96,1.05],[pivot[0],3.55,1.27],pivot,
      [pivot[0],2.55,.42],[pivot[0],2.05,.29],[pivot[0],1.94,.35]], .15);
  });
  // Pin 18 slides in thimble 20. Its shoulder compresses spring 21 when pressed.
  g.cylinder('support',[2.93,y,z],[3.17,y,z],.194,.127);
  g.cylinder('steel',[2.61-slide,y,z],[3.43-slide,y,z],.087);
  g.cylinder('steel',[3.31-slide,y,z],[3.43-slide,y,z],.173);
  g.spring('spring',[2.88-slide,y,z],[3.04,y,z],.123,.027,4);
  g.around('x',[2.49,3.92,guideHeight-.13],-10*marker,() => {
    g.track('moving',[[2.49,3.92,guideHeight-.13],[2.49,3.68,guideHeight-.43],
      [2.49,camY,camZ+.24],[2.49,3.30,guideHeight-.10]],.075);
  });
  g.cylinder('steel',[2.40,3.92,guideHeight-.13],[2.93,3.92,guideHeight-.13],.070);
  g.around('x',[0,measuring,guideHeight],-2*angle,() => {
    const tip = guideHeight+.27+.102*marker;
    g.track('spring',[[2.50,measuring-.12,guideHeight-.09],[.86,measuring,guideHeight+.14],
      [-2.18,measuring,tip-.09]],.049);
    g.cylinder('moving',[-2.18,measuring,tip-.14],[-2.18,measuring,tip],.034);
    g.cylinder('steel',[2.27,measuring,guideHeight+.26],[2.27,measuring,guideHeight+.363],.031);
  });
}

function counter(g, angle, release, detent) {
  // The ratchet is inside the end wall, with the pointer and scale outside.
  const x = 2.35;
  const z = 1.17;
  g.cylinder('steel', [x,3.78,z], [x,4.33,z], .08);
  g.around('y', [x,0,z], angle, () => {
    g.cylinder('moving', [x,3.83,z], [x,3.98,z], .36);
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      g.sweep('moving', [x+.33*Math.cos(a),3.91,z+.33*Math.sin(a)],
        [x+.39*Math.cos(a),3.91,z+.39*Math.sin(a)], .085);
    }
    g.sweep('dark', [x,4.34,z], [x-.32,4.34,z-.23], .065);
  });
  g.cylinder('steel', [x,4.23,z], [x,4.31,z], .47);
  for (let i = 0; i < 30; i++) {
    const a = i * Math.PI / 15;
    g.sweep('dark', [x+.42*Math.cos(a),4.32,z+.42*Math.sin(a)],
      [x+.46*Math.cos(a),4.32,z+.46*Math.sin(a)], .014);
  }
  const a = (angle+48)*Math.PI/180;
  const tip = [x+.38*Math.cos(a),3.91,z+.38*Math.sin(a)];
  const d = detent*Math.PI/180;
  const tail = [2.82-.36*release,3.07+.89*Math.cos(d)-.36*Math.sin(d),.69+.89*Math.sin(d)+.36*Math.cos(d)];
  g.track('moving',[tail,[2.73-.18*release,3.91,1.51],tip],.075);
  g.track('dark',[[1.81,3.92,1.61],[2.00,3.91,1.54],[2.11,3.91,1.44]],.075);
  g.cylinder('steel',[1.81,3.87,1.61],[1.81,4.14,1.61],.068);
  g.spring('spring',[1.97,3.88,1.555],[2.68-.18*release,3.89,1.47],.071,.024,5);
}

export const eastmanYawmanHolder = record('Eastman and Yawman roller holder', (g, state, pose) => {
  const locked = ['locked','marker','marker-section'].includes(state);
  const release = pose.release ?? Number(state === 'released' || state === 'counter');
  const closed = state === 'assembled';
  const wholeHolder = closed || state === 'working' || state === 'section';
  if (wholeHolder) {
    casing(g, closed);
    filmPath(g);
    winding(g, pose.spool ?? 0);
  } else {
    // Local section of the case and the measuring roller in figures 4–11.
    g.box('support', .2, 4.12, .48, 5.9, .22, 2.28);
    g.box('support', .2, 2.16, 2.62, 5.13, 2.54, .18);
    if (state === 'marker-section') {
      roller(g,'support',measuring,guideHeight,.33,1.17,-1.92);
      roller(g,'support',measuring,guideHeight,.33,1.17,1.92);
    } else roller(g, 'support', measuring, guideHeight, .33, 5.02);
  }
  toothedWheel(g, 'moving', 2.59, supply, spoolHeight, .92, .18, 24, pose.spool ?? 0);
  const detent = pose.detent ?? (locked ? -7 : 0);
  metering(g, pose.cam ?? (locked || release ? 0 : -95), detent,
    pose.marker ?? Number(locked), release);
  counter(g,pose.count ?? 0,release,detent);
}, figures(1, [
  ['1','Assembled case A–C, with the dark-slide handle, winding key F and release pin 18.','assembled',mechanismSide],
  ['2','Open holder showing supply D, take-up E, winding key F and the paired guide rollers.','working',overview],
  ['3','Cutaway showing how the film wraps around H and H′ and crosses the support G.','section',mechanismSide],
]), figures(2, [
  ['4','The released detent leaves the supply spool free to turn.','released',linkageDetail],
  ['5','Cam 19 trips detent 17 into the teeth of the supply disk.','locked',linkageDetail],
  ['6','Pinion 1 on measuring roller H drives the cam wheel and its marking linkage.','marker',plan],
  ['7','A section through H exposes the spring arm. The moving prick point marks the exposure boundary opposite the fixed point.','marker-section',linkageDetail],
  ['8','Pressing pin 18 slides the detent out of the cam plane and pulls pawl 23 across one tooth of counter wheel 24.','counter',[-115,29,1.06,[2.45,4.02,1.18,1.06]]],
  ['9','The pointer and dial sit outside the end wall.','assembled',[0,10,1.08,[2.31,4.15,1.31,1.7]]],
  ['10','The detent nose engages the toothed supply disk.','locked',[-78,29,1.08,[2.72,2.21,.70,1.26]]],
  ['11','The detent slides inward clear of both the supply disk and cam, while the cam wheel stays at its exposure position.','released',[-78,29,1.08,[2.72,2.21,.70,1.26]]],
]));
