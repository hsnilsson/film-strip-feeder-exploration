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

const curlSamples=[[0,.272],[.98,0],[1.24,-.064],[1.59,0]];
function freeCurl(distance) {
  const index=curlSamples.findIndex(([end])=>end>=distance);
  if(index<0) return 0;
  if(index===0) return curlSamples[0][1];
  const [a,b]=curlSamples.slice(index-1,index+1);
  const ratio=.5-.5*Math.cos(Math.PI*(distance-a[0])/(b[0]-a[0]));
  return a[1]+(b[1]-a[1])*ratio;
}

function edgeRollers(g, outer) {
  for (const s of [-1,1]) {
    roller(g,'support',0,axleHeight,supportRadius,.54,s*2.15);
    if (!outer) continue;
    roller(g,'steel',0,axleHeight,supportRadius+.08,.28,s*2.56);
    g.cylinder('drive',[s*2.686,0,axleHeight],[s*2.72,0,axleHeight],1.22,.41,40);
    g.cylinder('steel',[s*2.68,0,axleHeight],[s*2.78,0,axleHeight],.413,.163);
    roller(g,'steel',0,axleHeight,.16,.80,s*2.92);
    g.box('base',s*3.13,0,.24,.28,.73,axleHeight-.19);
    g.cylinder('steel',[s*3.00,0,axleHeight],[s*3.30,0,axleHeight],.27,.166);
    g.box('steel',s*3.13,0,.15,.65,.82,.10);
  }
}

function belts(g, complete) {
  for (const x of [-2.13,2.13]) {
    const arc = g.arc([x,0,axleHeight],filmRadius+.015,120,60,24);
    const [inlet,outlet] = [arc[0],arc.at(-1)];
    const idlers = [[x,-1.94,2.70],[x,-1.99,4.85],[x,1.99,4.85],[x,2.02,2.74]];
    if (complete) {
      for (const [,y,z] of idlers) {
        roller(g,'steel',y,z,.20,.29,x);
        for (const offset of [-.157,.157]) roller(g,'drive',y,z,.229,.045,x+offset);
        roller(g,'steel',y,z,.069,.71,x);
      }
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
    g.cylinder('drive',[2.91,2.02,2.74],[4.01,2.02,2.74],.381);
    g.cylinder('steel',[3.00,2.02,2.74],[3.14,2.02,2.74],.471);
    g.cylinder('support',[4.00,2.02,2.74],[4.09,2.02,2.74],.386);
    g.box('support',3.09,2.02,1.58,.22,.85,1.16);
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
    roller(g,'steel',y,z,.105,3.99);
    g.cylinder('drive',[1.65,y,z],[2.12,y,z],.234);
    g.cylinder('steel',[1.58,y,z],[1.68,y,z],.278,.113);
    g.box('support',1.80,y,z+.18,.20,.49,.67);
    g.around('x',[0,y,z],-s*amount*32,()=>{
      g.track('moving',[[0,y,z+.25],[0,y,z],[0,s*.70,gateZ+.41],
        [0,s*.135,filmProfile(.135)+.085]],1.27,.112);
      const bevel=[[s*.09,filmProfile(.135)+.061],[s*.28,gateZ+.036],
        [s*.38,gateZ+.136],[s*.10,gateZ+.157]];
      g.solid('moving',bevel.map(([y,z])=>[-.665,y,z]),bevel.map(([y,z])=>[.665,y,z]));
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
    const loose=freeCurl(endDistance);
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

function curlSection(g,distance) {
  const z=.66;
  for (const s of [-1,1]) {
    g.box('support',s*2.32,0,z-.27,.34,.82,.27);
    g.box('support',s*2.02,0,z-.188,.26,.82,.188);
    g.box('support',s*2.41,0,z,.16,.82,.073);
    g.box('dark',s*2.13,0,z+.033,.33,.79,.087);
  }
  const points=y=>Array.from({length:19},(_,i)=>{
    const x=filmWidth*(i/18-.5);
    return [x,y,z+.016+freeCurl(distance+y)*Math.max(0,1-(x/1.97)**2)];
  });
  const rows=[-.32,-.16,0,.16,.32].filter(y=>distance+y>=0).map(points);
  for(let i=1;i<rows.length;i++) for(let j=1;j<rows[i].length;j++) {
    g.face('film',[rows[i-1][j-1],rows[i-1][j],rows[i][j],rows[i][j-1]],false);
  }
}

function build(g,state,pose) {
  const curl = { 'curl-a':0, 'curl-b':.98, 'curl-c':1.24, 'curl-d':1.59 };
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
    ['3','Fixed guides 50 and 52 feed the strip into the nip. The two pivot shafts carry independently actuated guides 60 and 62 beside the scan line.','guides',cutaway],
    ['4','The entrance guide 60 is shown engaged. The opposite guide 62 is raised until the trailing end approaches.','guides',[87,8,1.24,[0,0,2.55,3.85]]],
  ]),
  figures(4,[
    ['5','The edge belts confine the film to a 60° arc on the inner shoulders of the support rollers.','wrap',[87,9,1.24,[0,0,2.55,3.7]]],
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
