import { figures as f, record, sheet, roller, shaft, iso, plan, end, side, detail } from './geometry.js';
import { eastmanYawmanHolder } from './eastman-yawman-holder.js';
import { jonesHolder } from './jones-holder.js';
import { hopkins, ames, weiblen, simms } from './early-cameras.js';

function oval(g,material,x,y,z,rx,ry,holeX,holeY,rectangular=false) {
  const ring = (a,b,rectangle) => Array.from({length:32},(_,i) => {
    const theta=i*Math.PI/16, cos=Math.cos(theta), sin=Math.sin(theta);
    const scale=rectangle?1/Math.max(Math.abs(cos),Math.abs(sin)):1;
    return [x+a*cos*scale,y+b*sin*scale,z];
  });
  const outer=ring(rx,ry,rectangular);
  if (!holeX) {
    g.face(material,outer,false);
    return;
  }
  const inner=ring(holeX,holeY,false);
  for (let i=0;i<32;i++) {
    const j=(i+1)%32;
    g.face(material,[outer[i],outer[j],inner[j],inner[i]],false);
  }
}

export const models = {
  US432990A: eastmanYawmanHolder,
  US450794A: jonesHolder,
  US813531A: record('Spencer contact-printing frame', (g, state, pose) => {
    const angle = pose.angle ?? (state === 'closed' ? 0 : 78);
    const pintle = [0,-3.04,.47];
    const paperZ = .303;
    g.frame('base',0,0,0,5.55,6.04,.28,.46);
    g.frame('support',0,0,.11,4.91,5.46,.16,.13);
    g.box('glass',0,0,.11,4.65,5.18,.167);
    g.box('film',0,0,.278,4.30,4.80,.018);
    g.box('paper',0,0,.297,4.42,4.92,paperZ-.297);
    // Lugs G locate the paper independently of the lid.
    for (const s of [-1,1]) {
      g.box('steel',s*2.236,.76,.275,.051,.77,.080);
      g.box('steel',s*2.236,-.76,.275,.051,.77,.080);
      g.box('steel',s*1.52,-2.496,.273,.51,.063,.078);
    }
    const handle = (material, z) => {
      const shoulder = [[-1.42,3.00],[-.65,3.34],[-.48,3.66],[-.48,4.15],
        [.48,4.15],[.48,3.66],[.65,3.34],[1.42,3.00]];
      for (let i=1;i<4;i++) {
        const face = [shoulder[i-1],shoulder[i],shoulder[7-i],shoulder[8-i]];
        g.solid(material,face.map(([x,y])=>[x,y,z]),face.map(([x,y])=>[x,y,z+.21]),false);
      }
    };
    handle('base',.02);
    g.around('x',pintle,angle,() => {
      g.box('moving',0,0,.468,5.52,6.05,.21);
      g.box('dark',0,-.01,paperZ,4.80,5.34,.165);
      handle('moving',.468);
      // The fixed leg of F is seated through member B.
      g.track('spring',[[.58,-3.04,.618],[.58,-2.55,.61],[.58,-2.43,.56]],.046);
    });
    for (const x of [-2.44,-1.79,1.79,2.44]) {
      g.box('support',x,-2.96,.14,.49,.35,.32);
      roller(g,'steel',-3.04,.47,.165,.49,x);
    }
    g.cylinder('steel',[-2.84,-3.04,.47],[2.84,-3.04,.47],.082);
    const tipZ = Math.max(paperZ+.023,.326+(angle-32)*.0046);
    const coils = Array.from({length:41},(_,i) => {
      const t = i/40;
      const a = (90 + (1080+angle)*t) * Math.PI/180;
      return [-.37+.95*t,-3.04+.148*Math.cos(a),.47+.148*Math.sin(a)];
    });
    g.track('spring',coils,.042);
    g.track('spring',[coils[0],[-.37,-2.67,.51],[-.29,-1.86,tipZ],[-.18,-1.70,tipZ]],.046);
  }, f(1, [['drawing','Spencer’s torsion spring F wraps the hinge pintle. Its lid leg turns with B while the other leg holds the paper against locating lugs G.','open',iso]])),
  US1139079A: record('Film sheet with inclined edge slots', (g, state, pose) => {
    g.box('base',0,0,.12,5.19,6.9,.10);
    g.box('steel',0,3.35,.222,5.17,.12,.068);
    g.box('steel',0,3.29,.290,5.17,.24,.062);
    const seatedHeight = (x) => .226 + .137 * Math.max(0, (Math.abs(x)-2.59)/.28);
    for (const s of [-1,1]) {
      // Inclined metal 2 folds back to make parallel lip 3 and the slot 4.
      const rail = [[[2.59,.12],[2.96,.30],[2.96,.396],[2.59,.22]],
        [[2.93,.34],[2.96,.362],[2.95,.444],[2.90,.424]],
        [[2.92,.427],[2.70,.319],[2.70,.371],[2.92,.479]]];
      for (const profile of rail)
        g.solid('support',profile.map(([x,z])=>[s*x,-3.1,z]),profile.map(([x,z])=>[s*x,3.1,z]));
    }
    if (pose.travel === undefined) {
      g.ribbon('film',[-2.87,-2.59,2.59,2.87].map(x=>[x,0,seatedHeight(x)]),6.48,[0,1,0]);
    } else {
      const section = (y) => {
        const restrained = Math.max(0, Math.min(1, (y + 3.90) / .45));
        return [-2.87,-2.59,-2.13,-1.42,-.71,0,.71,1.42,2.13,2.59,2.87].map(x => {
          const free = .363 - .56 * (1 - (x / 2.87) ** 2);
          return [x, y, free + (seatedHeight(x) - free) * restrained];
        });
      };
      const end = [pose.travel - 3.24, pose.travel + 3.24];
      const rows = [end[0], ...[-3.90, -3.45].filter((y) => y > end[0] && y < end[1]), end[1]].map(section);
      for (let j = 1; j < rows.length; j++) for (let i = 1; i < rows[j].length; i++) {
        g.face('film', [rows[j - 1][i - 1], rows[j - 1][i], rows[j][i], rows[j][i - 1]], false);
      }
    }
    if (state === 'section') {
      const freeTrace = x => [x,3.47,.357-.60*(1-(x/2.87)**2)];
      for (let x=-2.85;x<2.8;x+=.29) g.sweep('air',freeTrace(x),freeTrace(x+.18),.029);
    }
  }, f(1, [
    ['1','The sheet slides lengthwise into two angled margins.','working'],
    ['2','Backing plate and end stop in plan.','working',plan],
    ['3','The doubled edges form slots 4. They tilt the margins while backing 1 prevents the rearward curvature indicated by the dashed trace.','section',end],
  ])),
  US1581999A: record('Gates enlargement and contact printer', (g, state, pose) => {
    if (state === 'paper') {
      sheet(g,'paper',0,0,.03,8,3.45);
      for (const x of [-2.45,0,2.45]) {
        oval(g,'moving',x,0,.045,.87,1.30,.72,1.12);
        oval(g,'film',x,0,.044,.71,1.11,0,0);
      }
      return;
    }
    if (state === 'mask' || state === 'negative') {
      g.frame('steel',0,0,0,6.2,6.9,.23,.57);
      oval(g,'dark',0,0,.231,2.69,2.91,1.43,2.14,true);
      if (state === 'negative') {
        g.box('glass',0,0,.13,5.02,5.69,.10);
        oval(g,'film',0,0,.123,1.66,2.37,1.43,2.14);
      }
      return;
    }
    const lift = pose.lift ?? Number(state !== 'raised' && state !== 'carriage');
    const hinge = pose.hinge ?? (state === 'raised' ? 43 : 0);
    const register = pose.register ?? 0;
    const linkAngle = (15+50*lift)*Math.PI/180;
    const pinZ = .37+.65*Math.sin(linkAngle);
    const offsetY = .65*Math.cos(linkAngle);
    const paperZ = pinZ+.21;
    g.box('base',0,0,0,8.75,7.85,.22);
    for (const x of [-4.25,4.25]) {
      g.box('support',x,0,.22,.21,7.85,.25);
      g.box('steel',x*.96,0,.43,.54,7.85,.076);
    }
    g.frame('base',0,0,.23,8.1,7.18,.13,.35);
    // Fig. III shows plate 17 raised by paired parallel links 18 from the sliding carrier.
    for (const x of [-2.83,2.83]) for (const y of [-2.31,1.92]) {
      const topY = y+offsetY;
      g.box('support',x,y,.29,.26,.38,.20);
      g.sweep('moving',[x,y,.37],[x,topY,pinZ],.155,.10);
      for (const [cy,cz] of [[y,.37],[topY,pinZ]]) roller(g,'steel',cy,cz,.080,.34,x);
    }
    g.box('support',0,offsetY-.36,pinZ,5.96,5.40,.10);
    g.box('moving',register,-.07,pinZ+.10,6.39,5.87,.11);
    sheet(g,'paper',register,-.08,paperZ+.004,6.22,5.72);
    for (const x of [-2.97,2.97]) {
      g.sweep('spring',[x+register,-2.47,paperZ+.07],[x*.87+register,-2.47,paperZ+.01],.15,.053);
      g.sweep('spring',[x+register,2.50,paperZ+.07],[x*.87+register,2.50,paperZ+.01],.15,.053);
    }
    g.box('steel',0,3.35,.35,7.92,.17,.12);
    g.box('steel',0,3.68,.35,7.92,.17,.12);
    g.box('moving',register,3.52,.40,6.48,.21,.15);
    for (let x=-2.5;x<=2.5;x+=1.25) shaft(g,register+x,3.52,.548,.052,.014,'dark');
    g.box('support',3.84,3.50,.38,.27,.54,.36);
    shaft(g,3.84,3.52,.56,.056,.25,'moving');
    g.spring('spring',[3.84,3.52,.57],[3.84,3.52,.75],.096,.030,4);
    g.box('moving',3.84,3.52,.81,.26,.18,.067);
    g.track('moving',[[3.01,1.92+offsetY,pinZ],[3.24,2.83,.72],[3.53,3.50,.85]],.097);
    g.cylinder('dark',[3.45,3.5,.85],[3.83,3.5,.85],.093);
    const lowerFace = .37+.65*Math.sin(65*Math.PI/180)+.217;
    g.around('x',[0,-3.47,lowerFace+.12],hinge,() => {
      g.frame('support',0,0,lowerFace,7.35,6.72,.23,.56);
      g.frame('steel',0,0,lowerFace+.021,6.21,6.0,.23,.47);
      g.box('glass',0,0,lowerFace+.025,5.21,5.02,.16);
      oval(g,'film',0,0,lowerFace+.003,1.66,2.24,1.43,2.01);
      oval(g,'dark',0,0,lowerFace+.192,2.59,2.48,1.67,2.25,true);
    });
    for (const x of [-3.27,3.27]) {
      g.box('base',x,-3.46,.24,.31,.38,lowerFace-.12);
      roller(g,'steel',-3.47,lowerFace+.12,.105,.43,x);
    }
    if (state === 'vertical-lock' || state === 'carriage') {
      shaft(g,4.11,.35,.42,.071,.42,'steel');
      g.cylinder('moving',[4.11,.35,.82],[4.11,.35,.92],.19);
    }
  }, f(1, [['I','Plan of the fixed printing-frame carrier and the laterally adjustable paper platen.','working',plan]]),
  f(2, [['II','The spring hinges raise the frame carrier to make room for loading paper.','raised',side],['III','Parallel links 18 lift plate 17 from below to press the paper against the negative.','working',detail]]),
  f(3, [['IV','Section through the assembled printing layers.','working',end],['V','An example mask with an oval opening.','mask',plan],['VI','The negative-bearing mask locates the image behind its border.','negative',iso],['VII','The carriage lock acts against its guide.','carriage',detail]]),
  f(4, [['VIII','Three projected areas paired with contact-printed frames on the paper.','paper',plan],['IX','The vertical position lock holds the support setting.','vertical-lock',end]])),
  US1829332A: record('Four-point stretching exposure frame', (g, state, pose) => {
    const isDetail = ['rim','screw','section','first-contact'].includes(state);
    const z = pose.z ?? ({open:1.26,section:1.26,'first-contact':.675}[state] ?? .617);
    const clearance = Math.min(.664,z-.011);
    const reach = 2.19;
    if (!isDetail) {
      for (const y of [-3.65,3.65]) {
        roller(g,'film',y,1.48,1.07,4.65);
        for (const x of [-2.40,2.40]) roller(g,'drive',y,1.48,1.12,.13,x);
        roller(g,'steel',y,1.48,.13,5.41);
        roller(g,'support',Math.sign(y)*2.54,.48,.127,4.76);
      }
      g.ribbon('film',[[0,-3.50,.43],[0,-2.69,.40],[0,-2.615,.585],[0,-2.54,.621],
        [0,-reach,clearance+.007],[0,reach,clearance+.007],[0,2.54,.621],[0,2.615,.585],
        [0,2.69,.40],[0,3.50,.43]],4.56);
    } else if (state !== 'rim') sheet(g,'film',0,0,clearance+.007,4.56,4.96);
    g.frame('base',0,0,0,5.4,5.4,.36,.58);
    g.frame('support',0,0,.36,4.9,5.0,.19,.39);
    // The stamped exposure rim is crowned along each side, with the corners low.
    for (const axis of ['x','y']) for (const sign of [-1,1]) {
      const toPoint = (t,i,h) => axis === 'x' ? [t,sign*(reach+i),h] : [sign*(reach+i),t,h];
      const profile = Array.from({length:13},(_,i) => {
        const t = reach*(i/6-1);
        const top = .548+.116*(1-(t/reach)**2);
        return [t, Math.min(top,clearance)];
      });
      for (let i=1;i<profile.length;i++) {
        const [a,h] = profile[i-1], [b,j] = profile[i];
        g.solid('spring',[toPoint(a,-.009,.544),toPoint(a,.216,.544),
          toPoint(a,.162,h),toPoint(a,-.009,h)], [toPoint(b,-.009,.544),
          toPoint(b,.216,.544),toPoint(b,.162,j),toPoint(b,-.009,j)],false);
      }
    }
    if (state === 'rim') return;
    g.box('moving',0,0,z+.11,4.88,4.88,.16);
    for (const axis of ['x','y']) for (const sign of [-1,1]) {
      const at = (t,n,h) => axis === 'x' ? [t,sign*n,z+h] : [sign*n,t,z+h];
      const bevel = t=>[at(t,2.11,.117),at(t,2.41,.117),at(t,2.48,0),at(t,2.30,0)];
      g.solid('moving',bevel(-2.395),bevel(2.395));
    }
    if (state!=='section' && state!=='first-contact') {
      g.frame('base',0,0,1.64,5.37,5.45,.18,.33);
      for (const x of [-1.83,1.83]) for (const y of [-1.59,1.59]) {
        g.cylinder('steel',[x,y,1.59],[x,y,1.89],.21,.13);
        shaft(g,x,y,z+.27,.089,1.94-z);
        shaft(g,x,y,1.94,.133,.079);
        g.spring('spring',[x,y,z+.28],[x,y,1.58],.129,.032,5);
      }
    }
    if (state === 'screw') {
      shaft(g,0,0,z+.27,.15,1.76-z,'drive');
      g.cylinder('drive',[0,0,2.04],[0,0,2.19],.41);
      for (const h of [1.32,1.40,1.48,1.56,1.64]) shaft(g,0,0,h,.18,.029);
    } else {
      const pivot = [0,0,1.54];
      const angle = 106*Math.max(0,Math.min(1,(1.26-z)/.643));
      roller(g,'steel',0,1.54,.10,5.35);
      g.around('x',pivot,angle,() => {
        roller(g,'drive',-.13,1.71,.32,3.98);
        g.sweep('moving',[2.57,0,1.54],[2.57,1.13,1.20],.105);
      });
      g.cylinder('steel',[2.51,1.23,.56],[2.84,1.23,.56],.09);
      g.sweep('moving',[2.71,1.23,.56],[2.71,1.83,.85],.117);
    }
  }, f(1, [['1','The pressure rim stands clear for film transport.','open',side],['2','The cam lowers the pressure assembly for exposure.','working',side]]),
  f(2, [['3','Section through the hollow studs and the undercut pressure rim 18.','section',end],['4','The four crowns 20 make the first grip. The shallow ends of each rim stay clear until pressure rises.','first-contact',end],['5','Each side of the struck-up rim crowns in the middle and tapers toward both corners.','rim',detail],['6','The alternate pressure screw 25 sets the same rim pressure independently of the shutter.','screw',iso]])),
  US2008982A: record('Hopkins enlarger with interlocked carrier', hopkins,
  f(1, [['1','Carrier and folded optical path on the enlarger.','machine'],
    ['9','Dog 61 locks the winding ratchet 64 until the positioning lever seats in notch 67.','winding',[-76,24,1.3,[3.79,1.86,.24,1.56]]]]),
  f(2, [['2','Plan with the negative gate and reeling arrangement.','working',plan],['3','The carriage drive is visible with the covers removed.','winding',plan]]),
  f(3, [['4','Glass carrier and projection optics in section.','optics',side],['5','Prism 31 turns the lamp beam down through the film and objective to the viewing screen.','optics',iso],
    ['6','Tongue 22 enters the fixed post 23 as the carriage reaches the winding stop, swinging the hinged glass clear of the strip.','winding',side]]),
  f(4, [['7','The film holder and reels share a carriage.','working',end],['8','The lower carriage plate locates the guide and drive.','winding',plan]])),
  US2063016A: record('Ames oscillating film gate', ames,
    f(1,[['1','Rear elevation shows the paired oscillators, guide leaves and transport-pin slide.','working',plan]]),
    f(2,[['2','Linkages move both leaves clear of the fixed register pins. Stops 87 and 88 turn the cross rails away for pull-down.','transport',side],
      ['5','The aperture frame carries the two fixed registration pins.','working',plan],
      ['6','Spring 49 couples the driven arm to the oscillator, allowing the guide to stop on the film.','transport',end]]),
    f(3,[['3','The leaf margins and spring-loaded cross rails surround the exposure opening while the fixed pins hold the film.','working',side],
      ['4','Bottom view of the gate and its supporting frame.','working',end]])),
  US2131926A: record('Camera magazine with moving vacuum back', weiblen,
    f(1,[['1','Plan section across the magazine, roller guides and flexible suction tube 45.','working',plan]]),
  f(2,[['2','The side cover is removed to expose the drive.','counter',side],['3','Supply and take-up are carried in the magazine.','winding',end]]),
  f(3,[['4','The timed valve opens only when the pressure plate has sealed against the film.','working',side],
    ['5','The positioning rollers hold the film clear of both faces during winding.','winding',detail]]),
  f(4,[['6','Rollers on shaft 19 rock the two levers, whose sprung plungers press the grooved vacuum back down to the film.','working',end]])),
  US2168688A: record('Simms enlarger with cruciform platen', simms,
    f(1,[['1','Side elevation with film reels and optical column.','machine',side]]),
  f(2,[['2','Film runs across the enlarger gate.','machine',plan],['3','The view removes reels and optics to expose the base and drive.','stripped',plan]]),
  f(3,[['4','Looking along the projection mechanism and film plane.','machine',end],['5','Pivot 51 lets the shutter swing between the condenser and the gate.','shutter',plan],
    ['6','Hairpin springs 47 load the platen against the perforated film margins.','working',end],
    ['7','Guide ribs 39 locate the strip. The interruptions at their centres receive the cross arms of the platen.','gate',detail],
    ['8','The cruciform platen registers its oblong slot with the slot in the gate.','working',detail],
    ['9','The return spring moves shutter 49 to the stop pin across the optical opening.','shutter',iso],
    ['10','Hook 53 catches the handle flange while the lens is focused.','working',side]])),
};
