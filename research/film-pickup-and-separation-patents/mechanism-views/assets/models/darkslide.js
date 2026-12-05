import { film, roller, pile } from './shared.js';
import { sheetOnPath } from './sheet-path.js';

const width=4.62, height=.65, trayY=-.62, deck=1.89;
const route=[[-2.93,.529],[.38,.529],[1.68,.529],[2.30,.528],[2.76,.487],
  [3.18,.439],[3.57,.437],[4.57,.435],[6.06,.435]];

function filmExit(g,y,angle,interfaceBlock) {
  g.box('support',0,y+.04,.329,5.25,.592,.091);
  g.box('spring',0,y+.09,.420,4.92,.261,.027);
  roller(g,'steel',y+.108,1.02,.079,5.16);
  g.around('x',[0,y+.108,1.02],angle,()=>{
    g.track('dark',[[0,y+.11,1.02],[0,y-.08,.839],[0,y-.13,.585],[0,y+.03,.444]],4.90,.077);
    for (const x of [-2.06,2.06]) g.sweep('steel',[x,y+.01,.47],[x,y-.31,.433],.093,.052);
    g.sweep('moving',[2.46,y+.11,1.02],[2.46,y+.51,.92],.106);
  });
  g.box('drive',2.52,y+.52,.74,.27,.25,.23);
  if(interfaceBlock) {
    for(const z of [.22,.53]) g.box('spring',0,y+.77,z,5.59,.77,.24);
    for(const x of [-2.51,2.51]) g.box('spring',x,y+.77,.45,.58,.77,.20);
    for(const z of [.385,.488]) g.box('support',0,y+.58,z,4.63,.93,.025);
  }
}

function magazine(g,base,sleeve,deep,cutaway=false) {
  const y=-.60;
  const top=base+(deep?1.27:.66);
  if(cutaway) {
    g.box('support',2.51,y,base,.161,4.93,top-base);
    for (const d of [-2.39,2.39]) g.box('support',1.31,y+d,base,2.59,.15,top-base);
  } else g.frame('support',0,y,base,5.19,4.93,top-base,.161,.15);
  g.box('support',cutaway?1.31:0,y,top,cutaway?2.61:5.22,4.93,.129);
  g.box('moving',0,y-2.66,top-.10,1.15,.62,.139);
  g.box('dark',0,y+sleeve,base-.112,5.42,5.01,.111);
  g.box('dark',0,y+sleeve-2.54,base,5.34,.14,top-base+.01);
  for(const x of [-2.645,2.645]) g.box('dark',x,y+sleeve,base,.126,5.02,top-base+.02);
}

export function drawDarkslide(g,state,pose) {
  if(state==='seal') { filmExit(g,0,9,true); return; }
  if(state==='magazine'||state==='tall') {
    magazine(g,.49,-1.21,state==='tall');
    pile(g,{y:trayY,z:.49,width,length:4.59,height:state==='tall'?1.21:height,part:'film'});
    return;
  }
  const loading=state==='insert'||state==='drop', cycle=pose.drawer!==undefined;
  const slide=pose.drawer ?? (state==='drop'||state==='open'?-5.46:-.62);
  const drop=pose.drop ?? (state==='insert'?1.48:0);
  const stack=loading||cycle||state==='feed'||state==='interface'||state==='machine';
  const load=pose.arm ?? (state==='feed'||state==='interface'?1:0);
  const lead=pose.lead ?? (state==='feed'||state==='interface'?6.62:4.59);
  const near=cycle||state==='feed';
  g.box('base',0,-.06,.06,5.75,7.44,.169);
  for (const x of [-2.76,2.76]) {
    g.box('support',x,-.32,.22,.187,6.54,near&&x<0?.36:1.75);
    g.box('steel',x*.942,-.35,deck-.056,.438,6.36,.097);
  }
  g.box('support',0,-.70,.242,5.17,4.92,.279);
  g.box('support',0,2.58,1.01,5.38,.295,.85);
  g.box('spring',0,2.19,deck-.014,5.19,.25,.164);
  g.box('dark',near?1.33:0,slide,deck,near?2.66:5.32,4.93,.109);
  for(const x of [-2.10,2.10]) g.box('moving',x,slide-1.42,deck+.11,.182,.58,.12);
  g.box('moving',0,slide-2.455,deck+.077,1.23,.166,.38);
  roller(g,'steel',slide-2.56,deck+.456,.066,1.23);
  if(loading||cycle) magazine(g,deck+.125,slide+.62,false,near);
  if(state==='machine'||loading||cycle) {
    g.around('x',[0,2.48,2.68],state==='machine'?-62:0,()=>{
      g.frame('base',0,-.48,2.68,5.79,6.06,.126,.23);
      g.sweep('spring',[0,-2.59,2.68],[0,-3.04,2.43],.24,.081);
    });
    roller(g,'steel',2.48,2.68,.086,5.70);
  }
  if(stack) {
    pile(g,{y:trayY,z:.59+drop,width,length:4.58,height:height-(drop>0?0:.066),sheets:8,part:'film'});
    if(drop<.025) sheetOnPath(g,route,lead,4.59,width);
    else film(g,[[-2.93,.55+drop],[1.66,.55+drop]],width);
  }
  const cy=1.93,cz=.299,r=.229;
  roller(g,'support',cy,cz,r,4.16);
  roller(g,'steel',cy,cz,.090,5.40);
  for(const x of [-2.33,2.33]) roller(g,'steel',cy,cz,r,.233,x);
  const knife=[[1.99,.558],[2.14,.595],[2.26,.824],[2.18,1.009],[2.04,1.009]];
  g.solid('steel',knife.map(([y,z])=>[-2.34,y,z]),knife.map(([y,z])=>[2.34,y,z]));
  for(const x of [-2.35,2.35]) g.sweep('support',[x,2.08,.61],[x,2.61,1.01],.181);
  for(const x of [-1.52,1.52]) {
    g.around('x',[0,-2.50,.388],-17*load,()=>{
      g.track('moving',[[x,-2.50,.388],[x,-2.67,.770],[x,-2.72,1.31]],.18,.15);
    });
    const py=-.71+.20*load, pz=deck-.17;
    g.sweep('support',[x,py,pz],[x,.90,1.45-.29*load],.223,.139);
    roller(g,'steel',.92,1.438-.29*load,.139,.482,x);
    g.spring('spring',[x,.16,pz],[x,.44,1.57-.19*load],.081,.031,4);
  }
  g.around('x',[0,1.33,.417],-load*15,()=>{
    g.track('moving',[[2.18,1.32,.417],[2.18,1.89,.438],[2.18,1.93,.542]],.097,.058);
  });
  g.sweep('moving',[2.50,-2.43,.317],[2.50,1.29,.407],.102,.088);
  filmExit(g,3.15,lead>5.95?-11:0,state==='interface'||cycle);
  if(state==='machine'||state==='interface'||cycle) {
    roller(g,'drive',2.91,.54,.27,.48,2.99);
    const drive=[[2.83,1.93,.445],[2.83,2.89,.81],[2.83,3.17,.54],[2.83,2.93,.29],
      [2.83,1.89,.15],[2.83,1.75,.28],[2.83,1.93,.445]];
    g.ribbon('dark',drive,.136);
  }
}
