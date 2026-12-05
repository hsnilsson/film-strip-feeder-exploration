import { film, roller } from './shared.js';

function receptacle(g,y,z,stock=true) {
  g.box('base',0,y,z+.25,3.82,2.14,.102);
  for (const x of [-1.824,1.824]) g.box('support',x,y,z+.351,.114,2.15,.354);
  g.box('support',0,y+.984,z+.351,3.58,.119,.351);
  for(const x of [-1.05,1.05]) {
    g.box('support',x,y,z-.19,.205,.813,.438);
    for (const py of [y-.27,y+.27]) for (const h of [z-.174,z+.061]) {
      roller(g,'steel',py,h,.111,.17,x);
    }
  }
  g.box('steel',0,y+.302,z-.251,1.91,.158,.15);
  g.box('support',0,y,z+.086,3.34,1.61,.086);
  for (const x of [-1.54,1.54]) g.box('steel',x,y,z+.17,.115,1.63,.092);
  if(stock) {
    for(let i=0;i<5;i++) g.box('paper',-.17,y-.04,z+.36+i*.038,3.04,1.73,.029);
    g.box('film',.11,y+.02,z+.184,2.67,1.40,.061);
  }
}

function rotaryRetainer(g,angle,down) {
  const y=.42, z=.81, x=-.58;
  g.cylinder('steel',[x,y-1.11,z],[x,y+1.91,z],.076,0,18);
  for (const p of [y-.76,y+.74]) g.box('support',x,p,z+.063,.28,.184,.174);
  g.around('y',[x,y,z],angle,()=>{
    g.sweep('moving',[x,y,z],[x+.249,y,z+.075],.139,.091);
    roller(g,'steel',y,z+.077,.109,.264,x+.265);
    for (const a of [-38,41]) g.around('y',[x,y+1.82,z],a,()=>{
      g.sweep('moving',[x,y+1.82,z],[x+.31,y+1.82,z-.18],.099);
    });
  });
  const guide=[[-.90,1.91],[-.81,2.18],[-.57,2.57]];
  g.track('steel',guide.map(([x,y])=>[x,y,.70-.09*down]),.106,.108);
}

function slidingRetainer(g,down) {
  const x=-.62, y=.39+down*.281, z=.827;
  g.cylinder('steel',[x,y-1.21,z],[x,y+1.71,z],.079,0,18);
  g.cylinder('steel',[x-.24,y+.62,z+.062],[x-.24,y+1.73,z+.062],.054,0,14);
  for(const p of [-.35,.17,.69]) {
    const ring=(at,r)=>Array.from({length:18},(_,i)=>[x+r*Math.cos(i*Math.PI/9),at,z+r*Math.sin(i*Math.PI/9)]);
    g.solid('moving',ring(y+p-.17,.095),ring(y+p,.223),false);
    g.solid('moving',ring(y+p,.223),ring(y+p+.17,.095),false);
    roller(g,'steel',p+.39,.993-.084*down,.073,.27,x+.134);
  }
  g.sweep('moving',[x,y+1.57,z],[x-.24,y+1.57,z+.062],.091);
  g.sweep('steel',[x-.24,2.37,.91],[x-.12,2.83,.78],.092);
}

export function drawReceptacle(g,state,pose={}) {
  if(state==='single') { receptacle(g,0,.29); return; }
  const alternate=state.startsWith('retainerB');
  const angle=pose.angle ?? (state.endsWith('open')?-60:18);
  const down=(18-angle)/78;
  receptacle(g,0,.37,false);
  g.box('base',0,0,.18,2.47,4.35,.081);
  for(const x of [-1.08,1.08]) g.box('support',x,0,.24,.14,4.32,.132);
  g.box('base',-.727,0,.99,2.22,2.17,.094);
  for(const x of [-1.56,1.62]) g.box('steel',x,-.72,.88,.173,.628,.11);
  for(const x of [1.01,1.53]) g.sweep('support',[x,-.99,.91],[x,.89,.91],.165,.122);
  const holderShift=pose.lift ?? 0;
  for(let i=0;i<4;i++) g.box('film',.78+holderShift,0,.926+i*.034,1.77,1.53,.022);
  const hinge=[-1.42,.40,.807];
  g.cylinder('steel',[-1.42,-.33,.807],[-1.42,.87,.807],.089);
  g.around('y',hinge,down*11.3,()=>{
    g.track('moving',[hinge,[-.62,.40,.726],[.38,.40,.749],[1.31,.40,.862]],.26,.103);
    g.box('spring',1.31,.40,.867,.215,.329,.065);
  });
  g.spring('spring',[-1.58,.41,.976],[-1.20,.41,.780-.06*down],.079,.024,4);
  if(alternate) slidingRetainer(g,down);
  else rotaryRetainer(g,angle,down);
}

const circuit=[[-4.5,2.99],[-4.77,2.49],[-3.40,.83],[-1.99,.60],[1.19,.47],
  [2.41,.63],[4.30,1.30],[4.59,1.84],[3.93,2.62],[2.30,3.83],
  [1.27,4.16],[-1.38,3.96],[-3.53,3.64],[-4.5,2.99]];

export function drawSorter(g,state) {
  const local=['release','waiting','sensors'].includes(state);
  const path=local?[[-4.04,1.78],[-2.63,1.41],[0,.91],[2.63,.45],[4.18,.40]]:circuit;
  for(const x of [-1.06,1.06]) g.track('support',path.map(([y,z])=>[x,y,z]),.151,.132);
  if(local) {
    for (const [y,z] of [[-2.67,1.566],[-.01,1.068],[2.34,.66]]) {
      g.around('x',[0,y,z],-11,()=>receptacle(g,y,z));
    }
  } else {
    for (const [y,z,a] of [[-3.54,1.12,-36],[-1.84,.77,-7],[.52,.62,-5],[3.09,1.02,21],
      [3.33,3.15,-147],[.25,4.21,-175],[-2.69,3.94,-167]])
      g.around('x',[0,y,z],a,()=>receptacle(g,y,z));
    for (const [y,z] of [[-4.56,2.70],[-3.43,1.13],[4.22,1.74],[1.37,3.90]]) {
      roller(g,'drive',y,z,.49,.188,1.54);
      for (let n=0;n<12;n++) g.around('x',[1.58,y,z],n*30,()=>g.box('steel',1.58,y,z+.434,.23,.102,.140));
    }
    g.track('dark',circuit.map(([y,z])=>[1.53,y,z-.13]),.117);
    g.frame('base',0,.02,0,4.72,10.36,.231,.34);
  }
  const waiting=state==='waiting', stationY=waiting?.49:2.44;
  const hingeZ=.46;
  g.around('x',[0,stationY,hingeZ],state==='release'?-27:13,()=>{
    const pins=waiting?[-.71,.71]:[.71];
    g.sweep('moving',[0,stationY-.72,hingeZ],[0,stationY+.73,hingeZ],.30,.111);
    for(const d of pins) roller(g,'steel',stationY+d,hingeZ+.102,.085,.42);
  });
  roller(g,'steel',stationY,hingeZ,.105,.28);
  g.box('drive',0,stationY-.48,hingeZ-.30,.41,.592,.19);
  g.spring('spring',[0,stationY-.69,hingeZ],[0,stationY-.81,hingeZ-.21],.081,.027,4);
  if(state==='sensors') for(const x of [-1.95,1.95]) {
    g.box('dark',x,1.52,.89,.177,.30,.319);
    g.sweep('light',[x,1.52,1.13],[0,1.52,1.13],.044);
  }
  if(state==='exposure') {
    film(g,[[-3.8,4.38],[-1.40,4.38],[.55,4.38]],2.34);
    g.box('dark',0,-2.16,4.52,2.39,.94,.33);
  }
}
