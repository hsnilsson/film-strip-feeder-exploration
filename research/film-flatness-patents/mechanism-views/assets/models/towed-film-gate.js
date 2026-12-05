import { figures as f, record, sheet, shaft, perforatedStrip, iso, plan } from './geometry.js';
import { mechanism } from './sequences.js';

const apertureWidth = 4.10;
const apertureEnd = 1.77;
const plateEnd = 3.39;
const plateTop = .41;
const plateBottom = -.63;
const reliefRadius = apertureWidth*.53/2;
const reliefTip = .16;
const reliefDepth = .87;
const filmPlane = .425;
const sectionView = [0,11,1.14,[0,0,.49,3.8]];
const stripSections = [-1.95,-1.62,-1.21,-.81,-.40,0,.40,.81,1.21,1.62,1.95];

function reliefHeight(radius) {
  return plateTop - reliefDepth*Math.min(1,Math.max(0,(reliefRadius-radius)/(reliefRadius-reliefTip)));
}

function groovedEnd(g, sign) {
  const at = (x,y,z) => [x,y*sign,z];
  const halfWidth = apertureWidth/2;
  const tipZ = reliefHeight(reliefTip);
  const points = (radius,z) => Array.from({length:25},(_,i) => {
    const angle = Math.PI*i/24;
    return at(radius*Math.cos(angle),apertureEnd+radius*Math.sin(angle),z);
  });
  const rim = points(reliefRadius,plateTop);
  const floor = points(reliefTip,tipZ);
  g.face('base',floor,false);
  for (let i=1;i<rim.length;i++) {
    g.face('base',[rim[i-1],rim[i],floor[i],floor[i-1]],false);
    g.face('base',[rim[i-1],rim[i],at(rim[i][0],plateEnd,plateTop),
      at(rim[i-1][0],plateEnd,plateTop)],false);
  }
  for (const side of [-1,1]) {
    const wall = side*halfWidth;
    const lip = side*reliefRadius;
    g.face('base',[at(wall,apertureEnd,plateTop),at(lip,apertureEnd,plateTop),
      at(lip,plateEnd,plateTop),at(wall,plateEnd,plateTop)],false);
    g.face('base',[at(wall,apertureEnd,tipZ),at(side*reliefTip,apertureEnd,tipZ),
      at(lip,apertureEnd,plateTop),at(wall,apertureEnd,plateTop)]);
  }
  const wall = (y,z0,z1) => [at(-halfWidth,y,z0),at(halfWidth,y,z0),at(halfWidth,y,z1),at(-halfWidth,y,z1)];
  g.face('base',wall(apertureEnd,plateBottom,tipZ));
  g.face('base',wall(plateEnd,plateBottom,plateTop));
  g.face('base',[at(-halfWidth,apertureEnd,plateBottom),at(halfWidth,apertureEnd,plateBottom),
    at(halfWidth,plateEnd,plateBottom),at(-halfWidth,plateEnd,plateBottom)]);
}

function towWeb(g, center, z, length) {
  for (const x of [2.47,2.79]) sheet(g,'paper',x,center,z,.16,length);
  for (let y=center-length/2+.18;y<center+length/2-.16;y+=.42)
    sheet(g,'paper',2.63,y,z,.16,.28);
}

function filmSegment(g, offset, curl, seated) {
  const elevation = (y,x) => {
    const across = Math.max(0,1-(x/2.05)**2);
    const remaining = 1-.7*seated*Math.max(0,1-((y-offset)/2.30)**2);
    const z = filmPlane + curl*across*remaining;
    if (curl >= 0 || Math.abs(y) < apertureEnd) return z;
    const solidZ = reliefHeight(Math.hypot(x,Math.abs(y)-apertureEnd));
    return Math.max(z,solidZ+.012);
  };
  perforatedStrip(g,{width:4.45,length:6.48,center:offset,pitch:.42,edge:1.93,
    holeWidth:.112,holeLength:.125,elevation,crossSection:stripSections});
  towWeb(g,offset,filmPlane,8.36);
  sheet(g,'paper',2.27,offset,filmPlane+.006,.30,6.11);
}

export const towedFilmGate = record('Two-stage flattening gate for a towed film segment',(g,state,pose) => {
  if (state==='web') {
    towWeb(g,0,.122,10);
    for (const y of [-3.24,0,3.24]) {
      perforatedStrip(g,{width:4.45,length:2.95,center:y,pitch:.42,edge:1.93,
        holeWidth:.112,holeLength:.125,elevation:()=>.122});
      sheet(g,'paper',2.27,y,.128,.30,2.70);
    }
    return;
  }
  const section = state.startsWith('section-');
  const mode = section ? state.slice(8) : state;
  const exploded = mode==='exploded';
  const travel = exploded ? 1.49 : 0;
  const noFilm = ['empty','nested','exploded'].includes(mode);
  const seated = pose.seated ?? (['nested','partial','working'].includes(mode) ? 1 : 0);
  const sideZ = pose.side ?? (seated ? filmPlane : .97)+travel;
  const endZ = pose.end ?? (['nested','working'].includes(mode) ? filmPlane : seated ? 1.105 : 1.65)+travel*1.74;

  for (const x of [-2.77,2.77]) g.box('base',x,0,plateBottom,1.44,2*plateEnd,plateTop-plateBottom);
  for (const sign of section ? [-1] : [-1,1]) groovedEnd(g,sign);
  if (mode==='relief') return;
  if (!noFilm) {
    const offset = pose.feed ?? (mode==='curlDown' ? -1.50 : 0);
    const curl = pose.curl ?? ({curlUp:.59,curlDown:-.52,partial:-.32}[mode]??0);
    filmSegment(g,offset,curl,seated);
  }

  const mountingZ = .97 + travel;
  const bridgeZ = endZ+.75;
  const outerAnchorZ = 2.50+travel*1.74;
  for (const x of [-2.08,2.08]) {
    for (const y of [-2.32,0,2.32]) g.box('moving',x,y,sideZ,.40,y===0?3.16:.67,.209);
    for (const y of [-1.85,1.85]) g.box('moving',x,y,sideZ+.119,.405,.41,.091);
    for (const y of [-1.47,1.47]) {
      const shoulder = bridgeZ+.09;
      shaft(g,x,y,sideZ+.17,.075,shoulder+.18-sideZ-.17,'steel');
      g.spring('spring',[x,y,sideZ+.21],[x,y,shoulder-.071],.115,.027,5);
      shaft(g,x,y,shoulder+.17,.123,.06,'steel');
    }
    g.box('support',x,0,bridgeZ,.91,5.17,.179);
    for (const sign of [-1,1]) {
      g.track('spring',[[x,sign*1.39,bridgeZ+.13],[x,sign*2.42,bridgeZ+.14],
        [x,sign*plateEnd,outerAnchorZ]],.162,.054);
      if (mode!=='nested') {
        const outboard = x + Math.sign(x)*.36;
        g.spring('spring',[outboard,sign*2.20,mountingZ+.08],
          [outboard,sign*2.20,bridgeZ],.098,.023,4);
        g.box('support',x,sign*plateEnd,mountingZ+.29,.27,.25,outerAnchorZ-mountingZ-.29);
      }
    }
    g.cylinder('moving',[x,0,bridgeZ+.17],[x,0,bridgeZ+.50],.233,.103);
    if (mode!=='nested') g.box('support',Math.sign(x)*2.87,0,mountingZ,1.03,7.52,.19);
  }
  for (const y of section ? [-1.85] : [-1.85,1.85]) {
    g.box('support',0,y,endZ,4.54,.271,.161);
    for (const x of [-2.08,2.08]) g.box('support',x,y,endZ+.156,.31,.27,.60);
  }
  if (!section) {
    g.box('moving',0,2.34,sideZ+.28,4.43,.37,.14);
    for (const x of [-1.23,1.23]) g.track('spring',[[x,2.34,sideZ+.38],[x,2.74,sideZ+.38],
      [x,3.48,mountingZ+.38]],.165,.052);
  }
  if (mode!=='nested') {
    for (const sign of section ? [-1] : [-1,1])
      g.box('support',0,sign*3.48,mountingZ+.27,4.72,.56,.14);
  }
},f(2,[['1','Negative segments are attached to a perforated tow web, with free ends between sections.','web',plan]]),
f(3,[['2','The thicker aperture base, two clamp members, guide posts and spring suspension in an exploded arrangement.','exploded']]),
f(4,[['3','Two nested members share guides. Flat springs suspend the bridges and coil springs separate the stages.','nested',iso],
  ['4','Truncated half-cone reliefs are cut into both end walls to funnel the down-curled leading edge out of the aperture.','relief',[0,33,1.17,[0,-1.82,.16,2.28]]]]),
f(5,[['5','The longitudinal bars are level with the support plate at rest. The transverse bars are raised farther to clear upward curl.','section-empty',sectionView],
  ['6','The film bows upward across its width. The long margins travel between the platen and the longitudinal bars.','section-curlUp',sectionView],
  ['7','The film bows toward the base across its width. The end-wall relief guides its low center out of the aperture.','section-curlDown',sectionView]]),
f(6,[['8','Force on the outer bridges travels through four coil springs. Both members descend together until the longitudinal bars seat.','section-partial',sectionView],
  ['9','Further travel compresses those springs. The transverse bars enter the notches and flatten the ends.','section-working',sectionView]]));

export const towedFilmGateMotion = mechanism('working',[35,30,1.15],[
  [0,'7','Index the down-curled segment',{side:.97,end:1.65,curl:-.52,feed:-1.50,seated:0},
    'The long margins stay in the guide gap while the leading center rides up the half-cone relief.'],
  [1.65,null,null,{feed:0,curl:-.33}],
  [3.0,'8','Seat the longitudinal bars',{side:filmPlane,end:1.105,seated:1},
    'The outer bridges push through the four separating springs. The two clamp members descend together until the long margins are held.'],
  [4.65,'9','Compress the springs and seat the transverse bars',{end:filmPlane,curl:0},
    'The end member continues into the recesses of the seated longitudinal bars and flattens the remaining curl.'],
],[0,0,.72,4.25]);
