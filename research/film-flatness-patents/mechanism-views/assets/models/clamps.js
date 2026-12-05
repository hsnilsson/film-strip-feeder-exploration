import { figures as f, record, sheet, roller, shaft, perforatedStrip, iso, plan, end, side } from './geometry.js';
import { holderFaces } from './hoffmaster.js';
import { scanGate } from './kodak-scan-gate.js';
import { beltClamp } from './kodak-belt-clamp.js';
import { rollingScanner } from './kodak-rolling-scanner.js';
import { clampForces } from './clamp-forces.js';
import { towedFilmGate } from './towed-film-gate.js';

export const models = {
  US2824491A: {
    title: 'Hoffmaster toggle with tongue-and-slot pins',
    build: (state, pose = {}) => holderFaces(pose.angle ?? (state === 'seated' ? 0 : 18),
      pose.lift, pose.insert),
    figures: f(1, [
      ['1','The pile seal wraps a metal strip on the handle side. Two transverse hinges connect the removable gripping halves.','seated',plan],
      ['2','The toggle is raised and the rough undersides make the first film contact. Each rigid half is shown at an illustrative 18° tilt.','raised',[0,20,1]],
      ['3','The film is flat under the end arms. The long bars have wedged beneath the spring lips.','seated',[0,15,1]],
      ['4','The bar is tilted at initial contact. Rotate to look along the free edge of the flange.','raised',[0,16,1.10,[2.48,-1.9,.30,1.75]]],
      ['5','The bevel and flange meet above the pin axis with the bar pressing the film against the base.','seated',[0,13,1.10,[2.48,-1.9,.27,1.75]]],
    ]),
  },
  US4835555A: record('Progressive tensioning blade with pinned datum', (g,state,pose) => {
    const released=state==='released' || state==='exploded' || state==='open';
    const mid=state==='first';
    const twin=state==='alternate';
    const shuttle=state==='shuttle' || state==='shuttle-open';
    const travel=pose.feed ?? 0;
    const phase=pose.phase ?? 185;
    const dz=pose.travel ?? (released ? .91 : mid ? .22 : 0);
    if (state==='cam' || pose.phase!==undefined) {
      const location=state==='cam'?[0,0,.42]:[3.14,-2.16,.94];
      g.around('y',location,phase,()=> {
        const [cx,cy,cz]=location;
        const rings=Array.from({length:41},(_,i) => {
          const a=i/40*Math.PI*2;
          const f=(Math.cos(a-.14)+1)/2;
          const r=.51+.17*f;
          const point=(k,y)=>[cx+k*Math.cos(a),cy+y,cz+k*Math.sin(a)];
          return [point(r,-.14),point(r,.16),point(.44,.16),point(.34+.054*f,.105),point(.26,.17),point(.12,.17)];
        });
        for(let i=1;i<rings.length;i++) for(let j=1;j<rings[i].length;j++)
          g.face(j===4?'moving':'drive',[rings[i-1][j-1],rings[i][j-1],rings[i][j],rings[i-1][j]],false);
      });
      const [x,y,z]=location;
      g.cylinder('steel',[x,y-.39,z],[x,y+.32,z],.086);
      g.cylinder('steel',[x+.61,y-.16,z-.16],[x+.61,y+.19,z-.16],.105);
      g.cylinder('steel',[x+.25,y+.15,z+.21],[x+.25,y+.31,z+.21],.081);
      g.sweep('moving',[x+.61,y+.12,z-.16],[x+.81,y+.54,z+.04],.107);
      g.sweep('moving',[x+.25,y+.26,z+.21],[x-.4,y+.51,z+.43],.096);
      if(state==='cam') return;
    }
    g.frame('base',0,0,0,6.78,7.16,.39,.79);
    const edge=pose.edge ?? (twin?2.16:mid?1.97:2.21);
    const tension=Math.max(0,edge-1.97);
    perforatedStrip(g,{width:4.65+.74*tension,length:6.93,center:travel,pitch:.71,
      edge:1.93,holeWidth:.222,holeLength:.245,elevation:()=>.397});
    if(twin) perforatedStrip(g,{width:4.72,length:6.93,center:travel,pitch:.71,
      edge:1.93,holeWidth:.222,holeLength:.245,elevation:()=>.420});
    for (const y of [-1.42,1.42]) {
      const h=pose.pin ?? (released?.19:.44);
      g.box('moving',-1.93,y,h-.130,.203,y>0?.121:.202,.182);
    }
    g.around('x',[0,2.88,1.6],state==='open'?61:0,() => {
      g.frame('support',0,0,1.52+dz,5.38,5.4,.33,.51);
      g.box('support',-2.24,0,.62+dz,.45,4.59,.90);
      g.box('spring',-1.93,0,.408+(pose.gap??dz),.35,4.16,.247);
      const z= .403+(pose.gap ?? (released?dz:0));
      const drawn = (from,to,invert=false) => {
        const points=Array.from({length:13},(_,i) => {
          const t=i/12;
          const x=1.48+(.77+.27*tension)*Math.sin(t*Math.PI*.85)+(edge-2.14)*t*t;
          const h=1.555+dz+(z-1.555-dz)*t;
          return [i===12?edge:x,invert?.401-.34*(h-.401):h];
        });
        for (let i=1;i<points.length;i++) {
          const [a,b]=points[i-1], [c,d]=points[i];
          const section=[[a,b],[c,d],[c+.066,d+.025],[a+.066,b+.025]];
          g.solid('spring',section.map(([x,z])=>[x,from,z]),section.map(([x,z])=>[x,to,z]),false);
        }
      };
      if (twin) {
        for (let i=0;i<8;i++) {
          const y=-2.08+i*.52;
          drawn(y,y+.36,i%2===1);
          g.box('steel',edge,y+.19,i%2?.43:.374,.29,.37,.025);
        }
      } else {
        drawn(-2.06,2.06);
        g.box('steel',2.24,0,1.22+dz,.48,4.25,.25);
      }
    });
    if(shuttle) {
      const lift=state==='shuttle-open'?.45:.03;
      g.frame('steel',0,0,.435+lift,5.29,5.27,.14,.51);
      for (const x of [-2.7,2.7]) {
        g.cylinder('steel',[x,-3.15,.85],[x,3.15,.85],.081);
        g.sweep('moving',[x,2.52,.62],[x,1.9,1.51],.186);
        g.box('moving',x,0,.54+lift,.17,4.77,.27);
        for(const y of [-1.18,1.18]) shaft(g,x*.71,y,.44+lift,.065,.161,'moving');
      }
    }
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
  f(8,[['11','The two-film embodiment alternates short blades on the facing plates so each film is tensioned against its own reaction pads.','alternate'],
    ['12','A blade on the face plate presses the film against a pad on the aperture plate.','alternate',end],
    ['13','The staggered position reverses which plate carries the blade and which carries the pad.','alternate',side]]),
  f(9,[['14','The third embodiment uses a separate U-shaped shuttle to advance the film after the guide lifts it off fixed pins.','shuttle-open']]),
  f(10,[['15','Paired guide plates and the side-mounted shuttle surround the separate pad and tensioning blade.','shuttle',iso]]),
  f(11,[['16','Section through the second clamp while pressing the film.','shuttle',end],
    ['17','The guide and presser lift clear so the transfer pins can advance the film.','shuttle-open',end],
    ['18','Cross section over the aperture and opposed contact edges.','shuttle',side]])),
  US5028956A: beltClamp,
  US5088813A: rollingScanner,
  US5111241A: record('Bernoulli scan gate', (g,state,pose) => {
    const flow=pose.flow ?? 1;
    const travel=pose.travel ?? 0;
    const nozzles=[-1.56,-.63,.63,1.56];
    g.frame('base',0,0,0,5.83,5.10,.35,.52,1.28);
    for (const x of [-1.23,1.23]) {
      for (const y of [-1.25,1.25]) g.box('support',x,y,.35,2.19,2.38,.414);
      g.box('steel',x*1.93,0,.646,.271,4.79,.139);
    }
    let start=-2.44;
    for (const y of [...nozzles.slice(0,2),0,...nozzles.slice(2)]) {
      const width=y===0?.080:.139;
      g.box('support',0,(start+y-width)/2,.35,.27,y-width-start,.414);
      start=y+width;
      if(y!==0) g.cylinder('steel',[0,y,.587],[0,y,.764],.134,.090,20);
    }
    g.box('support',0,(start+2.44)/2,.35,.27,2.44-start,.414);
    g.box('glass',0,0,.944,4.96,4.74,.087);
    for (const x of [-2.57,2.57]) g.box('support',x,0,.35,.22,4.73,.681);
    const profile=y=>.790+(1-flow)*.071*Math.max(0,1-Math.abs(y)/2.40);
    g.ribbon('film',[-3.13,-2.32,-1.58,-.63,0,.63,1.58,2.32,3.13]
      .map(y=>[0,y+travel,profile(y+travel)]),4.34);
    for (const y of [-2.78,2.78]) {
      roller(g,'moving',y,.517,.273,4.47);
      roller(g,'steel',y,.517,.076,5.32);
    }
    g.box('drive',0,0,.191,3.21,.097,.100);
    g.box('light',0,0,.77,3.94,.027,.014);
    for (const y of nozzles) {
      if(flow>.02) {
        for (const x of [-1,1]) g.track('air',[[0,y,.758],[x*.084,y,.776],
          [x*.48,y+.08,.773],[x*1.27,y+.16,.775]],.032);
      }
      if(state==='supply') g.track('air',[[0,y,.59],[0,y-.14,.22],[1.87,y-.14,.22]],.121);
    }
    if (state==='supply') {
      g.track('air',[[1.87,-1.70,.22],[1.87,1.70,.22],[3.16,1.76,.22],[3.43,1.76,.78]],.161);
      shaft(g,3.91,1.76,0,.49,.79,'support');
    }
  },f(2,[['1','Four orifices lie in sequence along the length of the film, with two upstream and two downstream of the line aperture.','working',plan]]),
    f(3,[['2','Deflector 21 keeps the strip near the plane of the orifices. The high-velocity flow escapes below the film, leaving a thin air bearing.','working',side]]),
    f(4,[['3','The tank feeds a manifold with four branches to supply the orifices at similar velocities.','supply',iso]])),
  US5258807A: record('Gimballed clamp with four outward strips', (g,state,pose) => {
    if (['press','tension','four'].includes(state)) return clampForces(g,state==='tension'?'one-side':state);
    const z=.41;
    const aperture=state==='plate';
    const insert=state==='insert';
    const angle=pose.angle ?? (state==='open'?47:0);
    const pressure=pose.pressure ?? Number(state==='working');
    const lean=angle/47;
    const halfFilm=1.79, locator=1.88;
    if (!insert) {
      if(!aperture) {
        g.frame('base',0,0,0,6.96,6.71,.26,1.22);
        for(const y of [-2.84,2.84]) shaft(g,-2.61,y,.25,.24,.14,'dark');
      }
      g.frame('steel',0,0,.26,5.24,5.26,.144,.99,1.13);
      for (const x of [-locator,locator]) for (const y of [-1.72,1.72]) shaft(g,x,y,.38,.081,.235);
      if (!aperture) {
        perforatedStrip(g,{width:2*halfFilm,length:7.78,pitch:.47,edge:1.55,
          holeWidth:.115,holeLength:.166,elevation:()=>.407});
        for(const x of [-1.92,1.92]) for(const y of [-3.61,3.61]) {
          g.box('support',x,y,.30,.441,1.77,.165);
          g.box('steel',x*.945,y,.44,.22,1.71,.075);
        }
      }
    }
    if (aperture) return;
    g.around('x',[0,-2.98,z+.42],angle,() => {
      if(!insert) {
        g.frame('moving',0,0,z+.31,6.73,6.39,.242,.50);
        for(const x of [-2.82,2.82]) {
          g.cylinder('steel',[x-.34,0,z+.41],[x+.34,0,z+.41],.095);
          g.box('steel',x,2.84,z+.54,.47,.38,.087);
        }
      }
      g.around('x',[0,0,z+.41],4.6*lean,() => {
        if(!insert) {
          g.frame('steel',0,0,z+.295,5.52,5.29,.226,.29);
          for(const y of [-2.52,2.52]) g.cylinder('steel',[0,y-.27,z+.411],[0,y+.27,z+.411],.084);
        }
        g.around('y',[0,0,z+.41],-5.8*lean,() => {
          if(!insert) g.frame('support',0,0,z+.266,4.87,4.58,.202,.24);
          g.frame('moving',0,0,z+.248-.076*pressure,4.60,4.32,.137,.77,.71);
          for(const s of [-1,1]) {
            const x=s*locator;
            for(const y of [-1.72,1.72]) g.cylinder('steel',[x,y,z+.193],[x,y,z+.344],.147,.100);
            const footZ=.425;
            const x0=s*1.52, y0=s*1.59;
            const x1=x0+s*(.16+.10*pressure), y1=y0+s*(.16+.10*pressure);
            const root=z+.254-.076*pressure;
            g.solid('spring',[[x0,-1.37,root],[x0+s*.116,-1.37,root],
              [x1+s*.113,-1.37,footZ],[x1,-1.37,footZ]],
            [[x0,1.37,root],[x0+s*.116,1.37,root],[x1+s*.113,1.37,footZ],[x1,1.37,footZ]],false);
            g.solid('spring',[[-1.51,y0,root],[-1.51,y0+s*.115,root],
              [-1.51,y1+s*.112,footZ],[-1.51,y1,footZ]],
            [[1.51,y0,root],[1.51,y0+s*.115,root],[1.51,y1+s*.112,footZ],[1.51,y1,footZ]],false);
          }
        });
      });
    });
    if(!insert) {
      roller(g,'steel',-2.98,z+.42,.091,6.90);
      for(const x of [-3.03,3.03]) g.box('support',x,-2.98,.26,.282,.47,.59);
      const knob=pose.knob ?? 180*pressure;
      shaft(g,0,3.06,.25,.111,.56);
      g.around('z',[0,3.06,.84],knob,()=> {
        g.cylinder('drive',[0,3.06,.753],[0,3.06,.926],.344);
        g.box('moving',0,3.40,.803,.31,.74,.127);
      });
    }
  },f(2,[['1','Vertical pressure holds the margins against the platen all around the opening.','press'],['2','The film may still sag within the bevelled aperture.','press',end],['3','The near margin stays down while the far contact also pulls outward.','tension'],['4','The slanted resultant combines normal pressure and outward tension at the far edge.','tension',end]]),
  f(3,[['5','The four-sided force pattern grips and tensions both dimensions of the frame.','four'],['6','The sloping contacts distribute outward grip and downward pressure together.','four',end],['7','The gimballed clamp opens away from the aperture plate.','open']]),
  f(4,[['8','Two perpendicular gimbal axes let the insert settle on the aperture plate before the knob applies load.','working'],
    ['9','Four pins locate the film on the removable aperture plate.','plate']]),
  f(5,[['10','Four inclined rubber strips compress and buckle outward around the aperture. The locating pins pass through the insert openings.','insert',iso]])),
  US5406352A: towedFilmGate,
  EP0660170A1: scanGate,
};
