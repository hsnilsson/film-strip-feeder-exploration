import { figures as f, record, sheet, roller, shaft, iso, plan, end, side, detail } from './geometry.js';
import { holderFaces } from './hoffmaster.js';
import { scanGate } from './kodak-scan-gate.js';
import { beltClamp } from './kodak-belt-clamp.js';
import { rollingScanner } from './kodak-rolling-scanner.js';

const wideFilm = (g,state) => {
  g.frame('base',0,0,0,6.83,6.11,.36,.81);
  const shift = state==='tension' || state==='four' ? .18 : 0;
  sheet(g,'film',shift/2,0,.37,4+shift,6.22);
  for (const s of [-1,1]) {
    g.sweep('moving',[s*1.82,0,1.20],[s*(1.82+shift),0,.37],.12);
    if (state==='four') g.sweep('moving',[0,s*1.94,1.20],[0,s*(1.94+shift),.37],.12);
  }
};

export const models = {
  US2824491A: {
    title: 'Hoffmaster toggle with tongue-and-slot pins',
    build: (state, pose = {}) => holderFaces(pose.angle ?? (state === 'seated' ? 0 : 18)),
    figures: f(1, [
      ['1','The two transverse hinges couple the oblong gripping bars. Each bar rotates as one rigid half with its two arms.','seated',plan],
      ['2','The toggle is raised and the rough undersides make the first film contact. Each rigid half is shown at an illustrative 18° tilt.','raised',[0,20,1]],
      ['3','The film is flat under the end arms. The long bars have wedged beneath the spring lips.','seated',[0,15,1]],
      ['4','The bar is tilted at initial contact. Rotate to look along the free edge of the flange.','raised',[0,16,1.10,[2.48,-1.9,.30,1.75]]],
      ['5','The bevel and flange meet above the pin axis with the bar pressing the film against the base.','seated',[0,13,1.10,[2.48,-1.9,.27,1.75]]],
    ]),
  },
  US4835555A: record('Progressive tensioning blade with pinned datum', (g,state,pose) => {
    const released=state==='released' || state==='exploded' || state==='open';
    const mid=state==='first';
    const alternate=state.startsWith('alternate');
    const dz=pose.travel ?? (released ? .91 : mid ? .22 : 0);
    if (state==='cam') {
      g.cylinder('drive',[0,0,.23],[0,0,.54],1.33,.24);
      g.cylinder('moving',[.54,0,.54],[.54,0,.72],.74,.17);
      g.track('spring',[[1.31,0,.4],[1.62,0,.4],[2.38,.93,.4]],.14);
      shaft(g,1.31,0,.16,.16,.44);
      return;
    }
    g.frame('base',0,0,0,6.78,7.16,.39,.79);
    sheet(g,'film',0,0,.395,4.81,7.56);
    for (const y of [-1.42,1.42]) {
      const h=pose.pin ?? (released?.19:.44);
      shaft(g,-1.93,y,.15,.098,h,'moving');
    }
    g.around('x',[0,2.88,1.6],state==='open'?61:0,() => {
      g.frame('support',0,0,1.52+dz,5.38,5.4,.33,.51);
      g.box('moving',-1.95,0,.405+dz,.39,4.15,1.14-dz*.14);
      const edge=pose.edge ?? (alternate?2.01:mid?1.97:2.21);
      const blade=[[1.49,1.56+dz],[1.75,1.28+dz],[2.13,.95+dz],[2.31,.74+dz],[edge,.398+(pose.gap ?? (released?dz:0))]];
      for (let i=1;i<blade.length;i++) {
        const [[a,b],[x,z]]=blade.slice(i-1,i+1);
        const section=[[a,b],[x,z],[x+.075,z+.04],[a+.075,b+.04]];
        g.solid('spring',section.map(([x,z])=>[x,-2.06,z]),section.map(([x,z])=>[x,2.06,z]),false);
      }
    });
    if (['advance','exploded','open'].includes(state)) {
      for (const y of [-3.22,3.22]) roller(g,'drive',y,1.27,.39,4.88);
      g.track('steel',[[2.70,-3.02,1.15],[2.70,3.00,1.15],[3.07,3.45,1.15]],.18);
    }
  }, f(2,[['1','The film transport and projection group in elevation.','advance',side],['5','Drive gears of the transport are seen from the side.','advance',end]]),
  f(3,[['2','The hinged projection head opens to expose pin and blade.','open'],['2A','The projection head is closed and the pins start to register the film.','first',side]]),
  f(4,[['3','The projection head surrounds the positioned film.','working']]),
  f(5,[['4','Separated transport and projection head parts.','exploded',iso]]),
  f(6,[['6','The blade pulls laterally against the registered edge.','working',end],['7','The face plate withdraws to let the strip move.','released',end],['8','The outer tip of the curved blade makes the first blade contact.','first',end]]),
  f(7,[['9','Cam and follower locate the phases of the clamp.','cam',plan],['10','Timing diagram for the actuation. The scene shows the cam and follower it describes.','cam',iso]]),
  f(8,[['11','Alternative face member arrangement at the gate.','alternate'],['12','Section of the alternative member at the film.','alternate',end],['13','Second section through the alternative edge contact.','alternate',side]]),
  f(9,[['14','The alternative shuttle-type advance is separate from the flattening blade.','advance']]),
  f(10,[['15','Perspective of the second transport clamp.','alternate',iso]]),
  f(11,[['16','Section through the second clamp while pressing the film.','alternate',end],['17','The second clamp clears the film for advance.','released',end],['18','Cross section over the aperture and opposed contact edges.','alternate',side]])),
  US5028956A: beltClamp,
  US5088813A: rollingScanner,
  US5111241A: record('Bernoulli scan gate', (g,state,pose) => {
    g.frame('base',0,0,0,5.80,5.07,.47,.60);
    // Keep the narrow line opening clear. The film rides just above the two faces.
    for (const y of [-1.04,1.04]) g.box('support',0,y,.47,4.69,1.95,.27);
    sheet(g,'film',0,pose.travel ?? 0,.81,4.35,6.22);
    if (pose.travel !== undefined) {
      g.box('film',0,pose.travel,.812,4.32,.13,.003);
    }
    g.frame('glass',0,0,1.37,5.50,4.73,.16,.29);
    for (const x of [-1.48,1.48]) for (const y of [-.77,.77]) {
      shaft(g,x,y,.70,.11,.11,'air');
      for (const sx of [-1,1]) g.sweep('air',[x,y,.80],[x+.46*sx,y,.81],.07,.046);
      if (state==='supply') g.track('air',[[x,y,.68],[x,y,.21],[0,y,.21],[0,2.65,.21]],.14);
    }
    if (state==='supply') g.track('air',[[0,2.64,.21],[1.3,2.70,.21],[2.10,3.14,.21]],.19);
    else for (const y of [-2.63,2.63]) roller(g,'moving',y,.54,.27,4.42);
  },f(2,[['1','The line aperture sits between four air outlets and the feed rollers.','working',plan]]),
  f(3,[['2','Side section shows gas turning along the film to create the thin air bearing.','working',side]]),
  f(4,[['3','The air supply branches to the four orifices below the platen.','supply',iso]])),
  US5258807A: record('Gimballed clamp with four outward strips', (g,state,pose) => {
    if (['press','tension','four'].includes(state)) return wideFilm(g,state);
    const z=pose.height ?? (state==='open'?2.16:.40);
    const aperture=state==='plate';
    const insert=state==='insert';
    if (!insert) {
      g.frame('base',0,0,0,6.49,6.18,.39,1.35);
      for (const x of [-1.82,1.82]) for (const y of [-1.65,1.65]) shaft(g,x,y,.39,.13,.38);
      if (!aperture) sheet(g,'film',0,0,.40,3.34,5.79);
    }
    if (aperture) return;
    g.around('x',[0,-2.84,z+.13],pose.angle ?? (state==='open'?34:0),() => {
      g.frame('moving',0,0,z,5.92,5.61,.32,1.06);
      for (const s of [-1,1]) {
        const x = s * (1.57 + (pose.side ?? .14));
        const y = s * (1.59 + (pose.end ?? .10));
        g.sweep('spring',[x,-1.47,z+.07],[x,1.47,z+.07],.33,.14);
        g.sweep('spring',[-1.59,y,z+.07],[1.59,y,z+.07],.33,.14);
      }
    });
    if (!insert) roller(g,'steel',-2.84,z+.13,.14,6.16);
  },f(2,[['1','Prior-art pressure diagram in perspective.','press'],['2','Prior-art trace through the aperture.','press',end],['3','Prior-art forces across two margins.','tension'],['4','Prior-art vertical and transverse force components.','tension',end]]),
  f(3,[['5','The new force arrangement grips four sides of the frame.','four'],['6','Outward grip and downward pressure act together in section.','four',end],['7','The gimballed clamp opens away from the aperture plate.','open']]),
  f(4,[['8','The selected insert lies flat in the closed position.','working'],['9','Removable aperture plate with its positioning pins.','plate']]),
  f(5,[['10','The insert carries outwardly inclined strips on four edges.','insert',iso]])),
  US5406352A: record('Two-stage flattening gate for a towed film segment', (g,state,pose) => {
    if (state==='web') {
      sheet(g,'paper',2.38,0,.12,.67,9.95);
      for (const y of [-3.24,0,3.24]) {
        sheet(g,'film',0,y,.12,4.04,2.95);
        g.box('moving',1.89,y,.12,.68,.54,.07);
      }
      return;
    }
    const relief=state==='relief';
    const explode=state==='exploded'?1.49:0;
    const sideZ=pose.side ?? (['partial','working'].includes(state)?.43:.97)+explode;
    const endZ=pose.end ?? (state==='working'?.44:1.11)+explode*1.74;
    g.frame('base',0,0,0,7.0,6.78,.41,1.03,1.21);
    for(const s of [-1,1]) {
      g.sweep('support',[-2.47,s*2.77,.45],[-2.12,s*2.21,.38],.30,.13);
      g.sweep('support',[2.47,s*2.77,.45],[2.12,s*2.21,.38],.30,.13);
    }
    if (relief) return;
    const a=pose.curl ?? ({curlUp:.72,curlDown:-.52,partial:-.22}[state]??0);
    if (state!=='empty' && state!=='exploded') {
      const film=Array.from({length:17},(_,i)=>{const t=i/8-1;const rise = pose.free === undefined ? Math.abs(t) : Math.max(0, (Math.abs(t) - pose.free) / (1 - pose.free)); return [0,3.24*t,.424+a*rise*rise];});
      g.ribbon('film',film,4.45);
      sheet(g,'paper',2.68,0,.425,.55,6.66);
    }
    for (const x of [-2.00,2.00]) {
      g.box('moving',x,0,sideZ,.31,5.26,.19);
      for (const y of [-1.47,1.47]) {
        shaft(g,x,y,sideZ+.17,.106,.99,'steel');
        g.spring('spring',[x,y,sideZ+.19],[x,y,1.64+explode],.17);
      }
    }
    for (const y of [-2.02,2.02]) {
      g.box('support',0,y,endZ,3.81,.31,.21);
      g.spring('spring',[0,y,endZ+.21],[0,y,endZ+.79],.21);
    }
    g.frame('support',0,0,1.67+explode,5.39,5.58,.18,.45);
  },f(2,[['1','Negative segments are attached to a narrow tow web, with free ends between sections.','web',plan]]),
  f(3,[['2','The nest, two clamp members, guide posts and springs in an exploded arrangement.','exploded']]),
  f(4,[['3','Assembled gate and strip path.','empty',iso],['4','Reliefs at the aperture end let a curled edge pass.','relief',end]]),
  f(5,[['5','The empty gate with both members retracted.','empty',side],['6','Retracted gate with the film curled toward the clamp.','curlUp',side],['7','Retracted gate with the film curled toward the base.','curlDown',side]]),
  f(6,[['8','The longitudinal members make the first contact.','partial',side],['9','The second member finishes flattening the ends while the first keeps contact.','working',side]])),
  EP0660170A1: scanGate,
};
