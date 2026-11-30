import { end, figures, record, roller, sectionOfPath } from './geometry.js';
import { mechanism } from './sequences.js';

const axleHeight = 1.60;
const supportRadius = 1.54;
const filmRadius = supportRadius + .021;
const filmWidth = 4.65;
const stripLength = 4.95;
const wrap = Math.PI/6;
const contactY = filmRadius*Math.sin(wrap);
const contactZ = axleHeight + filmRadius*Math.cos(wrap);
const gateZ = axleHeight + filmRadius;
const clampTo = (n, a, b) => Math.max(a,Math.min(b,n));
const filmProfile = (y) => {
  const distance = Math.abs(y) - contactY;
  if (distance <= 0) return axleHeight+Math.sqrt(filmRadius**2-y*y);
  return contactZ - Math.tan(wrap)*distance/(1+.23*distance);
};
const track = Array.from({length: 85},(_,i)=>{
  const y=6.7*(i/42-1);
  return [0,y,filmProfile(y)];
});
const fullLength = track.slice(1).reduce((l,p,i)=>l+Math.hypot(p[1]-track[i][1],p[2]-track[i][2]),0);
const scanPosition = fullLength/2;

function edgeRollers(g, outer) {
  for (const s of [-1,1]) {
    roller(g,'support',0,axleHeight,supportRadius,.54,s*2.15);
    if (!outer) continue;
    roller(g,'steel',0,axleHeight,supportRadius+.08,.28,s*2.56);
    roller(g,'steel',0,axleHeight,.16,.80,s*2.92);
    g.box('base',s*3.13,0,.24,.28,.58,axleHeight-.19);
  }
}

function belts(g, complete) {
  for (const x of [-2.13,2.13]) {
    const arc = g.arc([x,0,axleHeight],filmRadius+.015,120,60,24);
    const [inlet,outlet] = [arc[0],arc.at(-1)];
    const idlers = [[x,-1.94,2.70],[x,-1.99,4.85],[x,1.99,4.85],[x,2.02,2.74]];
    if (complete) {
      for (const [,y,z] of idlers) roller(g,'steel',y,z,.20,.29,x);
      const path = [[x,-2.18,4.85],[x,-2.14,2.70],[x,-1.94,2.49],inlet,...arc.slice(1),
        [x,2.02,2.54],[x,2.22,2.74],[x,2.19,4.85],[x,1.99,5.05],[x,-1.99,5.05],[x,-2.18,4.85]];
      g.ribbon('dark',path,.24);
    } else {
      g.ribbon('dark',[[x,-2.12,3.46],[x,-2.04,2.58],[x,-1.89,2.51],...arc,
        [x,1.89,2.51],[x,2.04,2.58],[x,2.12,3.46]],.24);
    }
  }
  if (complete) {
    roller(g,'steel',2.02,2.74,.082,5.75);
    roller(g,'drive',2.02,2.74,.35,.74,3.10);
  }
}

function guides(g, inlet, outlet) {
  // Fixed guides 50/52 and inner-radius rail 54 stay out of the scan line at y=0.
  g.track('support',[[0,-2.32,filmProfile(-2.32)+.39],[0,-1.58,filmProfile(-1.58)+.28],
    [0,-.90,filmProfile(-.90)+.19]],1.17,.11);
  g.track('support',[[0,-2.35,filmProfile(-2.35)-.11],[0,-1.59,filmProfile(-1.59)-.10],
    [0,-.90,filmProfile(-.90)-.10]],1.17,.11);
  g.track('support',g.arc([0,0,axleHeight],filmRadius-.087,144,94,15),.65,.095);
  for (const [s,amount] of [[-1,inlet],[1,outlet]]) {
    const y=s*1.18, z=4.32;
    roller(g,'steel',y,z,.105,1.90);
    g.around('x',[0,y,z],-s*amount*32,()=>{
      g.track('moving',[[0,y,z+.25],[0,y,z],[0,s*.70,gateZ+.41],
        [0,s*.135,filmProfile(.135)+.085]],1.27,.112);
    });
  }
}

function optics(g, solid) {
  if (solid) {
    g.box('support',0,0,4.21,3.95,1.15,.50);
    roller(g,'glass',0,4.20,.18,3.77);
    g.cylinder('glass',[0,0,.92],[0,0,1.06],.37);
    g.box('support',0,0,.31,1.63,.27,.13);
    g.box('drive',0,0,.443,1.33,.091,.05);
  }
  g.face('light',[[-1.73,-.022,gateZ+.014],[1.73,-.022,gateZ+.014],[1.73,.022,gateZ+.014],[-1.73,.022,gateZ+.014]],false);
}

function film(g, lead, inlet, outlet) {
  const path = sectionOfPath(track,lead,stripLength);
  let at=0;
  const slices=path.map((p,i)=>{
    if(i) at+=Math.hypot(p[1]-path[i-1][1],p[2]-path[i-1][2]);
    const endDistance=Math.min(at,stripLength-at);
    const loose= .21*clampTo(1-endDistance/.98,0,1)**2
      - .033*Math.max(0,1-Math.abs(endDistance-1.25)/.24);
    const guide = Math.max(1-inlet,1-outlet);
    const weight = clampTo(1-Math.abs(p[1])/.56,0,1);
    const bow = loose*(1-weight*guide);
    return Array.from({length:13},(_,j)=>{
      const x=filmWidth*(j/12-.5);
      return [x,p[1],p[2]+bow*Math.max(0,1-(x/1.96)**2)];
    });
  });
  for(let i=1;i<slices.length;i++) {
    const [a,b]=[slices[i-1],slices[i]];
    for(let n=1;n<a.length;n++) g.face('film',[a[n-1],a[n],b[n],b[n-1]],false);
  }
}

function curlSection(g,bow) {
  const z=.66;
  for (const x of [-2.08,2.08]) {
    g.box('support',x,0,z-.29,.45,.76,.29);
    g.box('dark',x,0,z+.025,.31,.75,.11);
  }
  const points=Array.from({length:17},(_,i)=>{
    const x=filmWidth*(i/16-.5);
    return [x,0,z+.015+bow*Math.max(0,1-(x/1.96)**2)];
  });
  g.ribbon('film',points,.61,[0,1,0]);
}

function build(g,state,pose) {
  const curl = { 'curl-a':.26, 'curl-b':0, 'curl-c':-.075, 'curl-d':0 };
  if (state in curl) return curlSection(g,curl[state]);
  const lead = pose.lead ?? scanPosition + 1.5;
  const inlet = pose.inlet ?? (state === 'guides' ? 0 : 1);
  const outlet = pose.outlet ?? 1;
  if (state === 'free-tip') return film(g,scanPosition+.17,1,1);
  const complete = state === 'optics' || state === 'cycle';
  edgeRollers(g,state !== 'wrap');
  belts(g,complete);
  if (state === 'guides' || state === 'cycle' || state === 'cutaway') guides(g,inlet,outlet);
  film(g,lead,inlet,outlet);
  if (state !== 'wrap') optics(g,complete);
}

const overview=[57,29,1.20,[0,0,2.6,6.1]];
const cutaway=[71,18,1.25,[0,0,2.45,6.1]];
const close=[0,8,1.19,[0,0,.57,2.48]];

export const rollingScanner = record('Kodak continuous rolling scan gate',build,
  figures(2,[
    ['1','Two edge belts carry film between the cylindrical light integrator and lens.','optics',overview],
    ['2','The stepped rollers support opposite film margins and leave the optical path in the middle open.','optics',[0,8,1.33,[0,0,2.57,3.85]]],
  ]),
  figures(3,[
    ['3','Fixed guides 50 and 52 feed the strip into the nip. Guides 60 and 62 can pivot independently beside the scan line.','guides',cutaway],
    ['4','The entrance guide 60 is shown engaged. The opposite guide 62 is raised until the trailing end approaches.','guides',[87,8,1.24,[0,0,2.55,3.85]]],
  ]),
  figures(4,[
    ['5','The film margin follows a 60° belt wrap around its support roller.','wrap',[87,9,1.24,[0,0,2.55,3.7]]],
    ['6','Without the guides, curl changes sign over a short distance from the free edge.','free-tip',overview],
    ['7A','At the unsupported end, the centre bows above the supported margins.','curl-a',close],
    ['7B','In the next section, the film is locally flat.','curl-b',close],
    ['7C','Farther from the end, the curl is reversed.','curl-c',close],
    ['7D','In this section, the film is flat again.','curl-d',close],
  ]),
);

const initialLead = scanPosition-1.9;
const speed = 1.24;
const phase = (lead)=>[(lead-initialLead)/speed,{lead}];
const t0=phase(initialLead);
const t1=phase(scanPosition-.66);
const t2=phase(scanPosition+.18);
const t3=phase(scanPosition+1.14);
const t4=phase(scanPosition+stripLength-.65);
const t5=phase(scanPosition+stripLength+.24);
const t6=phase(scanPosition+stripLength+1.03);
const cycle = mechanism('cycle',overview,[
  [t0[0],'5','Feed at scanning speed',{...t0[1],inlet:1,outlet:1},'The two edge belts advance the film around the support rollers at a steady speed.'],
  [t1[0],'4','Engage the entrance guide',{...t1[1],inlet:0},'Guide 60 lowers ahead of the scan line to support the leading end. Guide 62 stays retracted.'],
  [t2[0],'3','Scan the leading edge',t2[1],'The fixed light line reads the moving film between the two guides.'],
  [t3[0],'1','Scan the strip',{...t3[1],inlet:1},'The entrance guide lifts. The strip continues at the same speed under the stationary optics.'],
  [t4[0],'3','Support the trailing end',{...t4[1],outlet:0},'As the trailing end approaches, guide 62 pivots into place on the other side of the scan line.'],
  [t5[0],'3','Scan the trailing edge',t5[1],'The trailing edge passes the light line while the exit guide controls its curl.'],
  [t6[0],'5','Clear the gate',{...t6[1],outlet:1},'The strip leaves the scanning station and guide 62 retracts.'],
],overview[3]);

export const rollingScannerMotion = {
  ...cycle,
  linear: ['lead'],
  views: [
    { label:'Scanner and optics',state:'cycle',camera:overview,focus:overview[3] },
    { label:'Film and guides',state:'cutaway',camera:cutaway,focus:cutaway[3] },
  ],
};
