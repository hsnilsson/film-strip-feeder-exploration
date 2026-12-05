import { perforatedStrip } from '../../../../film-flatness-patents/mechanism-views/assets/models/geometry.js';
import { belt, cup, gear, roller, shaft, tray } from './shared.js';

const across = 1.06;
const pitch = .42;
const plane = 3.01;
const rim = pitch * 7 / (2 * Math.PI);

export function registeredFilm(g,center,z,part='film') {
  perforatedStrip(g,{width:2.56,length:5.90,center,pitch,edge:across,
    holeWidth:.169,holeLength:.19,elevation:()=>z,part});
}

export function gravityRegistration(g,state) {
  const door=state.includes('door'), station=state.startsWith('station');
  const entered=state.endsWith('enter'), exit=state.endsWith('release');
  const mating=state.includes('roller'), engaged=state.endsWith('closed')||state.endsWith('feed');
  const base=.70, bottom=entered?1.26:exit?.28:base+.034;
  const widen=entered?.28:.02, plateY=exit?.93:0;
  for(const s of [-1,1]) {
    const x=s*(1.32+widen);
    g.box('support',x,.04,.48,.187,.36,5.43);
    g.sweep('steel',[x,0,5.68],[x+s*.283,0,6.15],.174,.122);
    g.sweep('steel',[s*1.52,0,.49],[s*1.49,0,5.93],.127,.122);
    if(station) g.box('moving',x,plateY,base,.181,.681,.309);
  }
  g.box('moving',0,plateY,base-.157,2.88,.611,.157);
  for(const x of [-1.47,1.47]) g.box('support',x,.63,.54,.24,1.72,.159);
  g.box('support',0,.01,0,3.54,2.93,.137);
  g.box('glass',0,1.64,.13,3.22,1.52,.194);
  g.sweep('support',[-1.53,.39,base-.16],[1.53,.39,base-.16],.211);
  g.around('x',[0,0,bottom],entered&&!door&&!station?-74:-90,()=>{
    registeredFilm(g,-2.944,bottom);
    if(entered) {
      cup(g,0,-1.34,bottom,.303);
      g.track('moving',[[0,-1.34,bottom+.44],[0,-.90,bottom+1.12],[0,-.60,bottom+1.57]],.213,.167);
      roller(g,'steel',-.60,bottom+1.57,.108,1.99);
    }
  });
  const beamX=1.062, sensorZ=5.20;
  for(const y of [-.40,.41]) g.box('dark',beamX,y,sensorZ,.225,.21,.232);
  g.sweep('light',[beamX,-.30,sensorZ+.115],[beamX,.31,sensorZ+.115],.052);
  if(door) {
    const z=entered?1.17:2.08;
    g.box('support',0,.361,.72,2.77,.125,1.05);
    g.box('support',0,.361,3.84,2.77,.125,1.14);
    g.box('dark',0,.251,z,2.73,.107,1.92);
    for (const x of [-1.17,1.17]) g.spring('spring',[x,.252,.69],[x,.252,z],.086,.027,5);
  }
  if(mating||station) {
    const position=state.endsWith('feed')?2.16:1.88;
    for(const x of [-across,across]) {
      gear(g,x,.332,position,.265,.27,'moving');
      roller(g,'spring',engaged?-.252:-.48,position,.244,.269,x);
    }
  } else {
    g.box('support',0,-.77,3.41,1.59,.334,1.35);
    g.cylinder('glass',[0,-.719,4.14],[0,-.21,4.14],.347);
    g.box('light',0,.652,3.69,1.62,.175,.958);
  }
}

export function registeredLift(g,{ lift=0,backing=130,release=0,feed=0,single=false,detail=false }={}) {
  const first=1.68, second=3.78;
  const posts=single?[across]:[-across,across];
  tray(g, { y:0,z:0,width:3.12,length:6.40,wall:.46,back:false });
  for(let i=0;i<8;i++) registeredFilm(g,0,.276+i*.073,'glass');
  const postTop=single?1.18:2.95;
  for (const x of posts) {
    shaft(g,x,first,.235,.061,postTop-.235);
    shaft(g,x,first,postTop,.045,.070);
  }
  if(single) { registeredFilm(g,0,.86); return; }
  const z = .884 + lift;
  registeredFilm(g,feed,z);
  for (const side of [-1,1]) {
    cup(g,side*.51,-.34,z+release,.28);
  }
  g.box('moving',0,-.42,z+release+.56,2.31,.63,.23);
  g.track('air',[[-.51,-.34,z+.69+release],[.51,-.34,z+.69+release],
    [1.50,-.43,z+.69+release],[1.84,-.81,3.63]],.066);
  if(!detail) {
    g.box('support',1.81,-.68,.22,.29,.45,3.87);
    for (const y of [-.99,-.37]) g.cylinder('steel',[1.59,y,.31],[1.59,y,4.07],.071);
    g.around('x',[1.72,-.68,2.20],90,()=>belt(g,{
      x:1.75,from:-2.245,to:.927,z:2.20,radius:.127,width:.11,
    }));
    g.box('moving',1.43,-.46,z+release+.542,.62,.58,.227);
    g.box('drive',2.08,-.66,3.81,.50,.53,.42);
  }
  const phase = feed * 180 / (Math.PI * rim);
  for (const y of [first,second]) {
    const center = plane + rim;
    roller(g,'steel',y,center,.11,3.40);
    for (const side of [-1,1]) {
      roller(g,'moving',y,center,rim,.32,side*across);
      for (let tooth=0;tooth<7;tooth++) {
        g.around('x',[0,y,center],180*2*tooth/7+phase,()=>{
          g.box('moving',side*across,y,plane-.043,.12,.119,.077);
        });
      }
    }
  }
  const pivot = [0,2.48,3.06];
  roller(g,'steel',pivot[1],pivot[2],.085,3.57);
  g.around('x',pivot,backing,() => {
    const y=first, r=.23;
    for (const x of [-across,across]) {
      g.track('support',[[x,pivot[1],pivot[2]],[x,2.12,2.88],[x,y,plane-r]],.12,.11);
      roller(g,'drive',y,plane-r,r,.31,x);
    }
  });
  for (const x of [-across,across]) {
    roller(g,'drive',second,plane-.24,.238,.31,x);
    for(const s of [-1,1]) {
      g.track('steel',[[x,1.94,plane+s*.153],[x,2.23,plane+s*.051],
        [x,3.19,plane+s*.051],[x,3.57,plane+s*.143]],.239,.044);
    }
  }
  if(!detail) {
    g.frame('support',0,2.71,plane-.34,3.46,1.20,.174,.35,.27);
    g.box('light',0,2.70,plane-.369,1.55,.53,.172);
    shaft(g,0,2.70,plane+.548,.43,.472,'glass');
    g.sweep('light',[0,2.70,plane-.21],[0,2.70,plane+.55],.061);
    g.box('dark',0,2.70,plane+1.02,1.33,.81,.373);
  }
}
