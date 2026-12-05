import { roller, shaft } from './geometry.js';

const radius=4.75;
const pivotZ=5.84;
const datum=y=>pivotZ-Math.sqrt(radius*radius-y*y);

function curvedRail(g, material, x0, x1, y0, y1, offset, depth) {
  const steps=12;
  for(let i=0;i<steps;i++) {
    const a=y0+(y1-y0)*i/steps, b=y0+(y1-y0)*(i+1)/steps;
    g.face(material,[[x0,a,datum(a)+offset],[x1,a,datum(a)+offset],
      [x1,b,datum(b)+offset],[x0,b,datum(b)+offset]],false);
    g.face(material,[[x0,a,datum(a)+offset+depth],[x1,a,datum(a)+offset+depth],
      [x1,b,datum(b)+offset+depth],[x0,b,datum(b)+offset+depth]],false);
    for (const x of [x0,x1]) g.face(material,[[x,a,datum(a)+offset],[x,b,datum(b)+offset],
      [x,b,datum(b)+offset+depth],[x,a,datum(a)+offset+depth]],false);
  }
  for(const y of [y0,y1]) g.face(material,[[x0,y,datum(y)+offset],[x1,y,datum(y)+offset],
    [x1,y,datum(y)+offset+depth],[x0,y,datum(y)+offset+depth]],false);
}

export function arcClamp(g,state,pose) {
  const yoke=state.startsWith('yoke');
  const separated=state.includes('exploded');
  const strip=state.startsWith('strip');
  const isolated=strip || ['laminate','flexure'].includes(state);
  const opening=pose.angle ?? (state==='open'||separated?13:0);
  const scan=pose.scan ?? 0;
  const compression=pose.compression ?? Number(opening<.01);
  const feed=pose.feed ?? 0;
  const lens = ['machine','rear','yoke-drive'].includes(state);
  if(lens || pose.scan !== undefined) {
    g.frame('base',0,0,-.46,6.53,9.81,.27,.54);
    g.box('support',-2.90,0,-.24,.39,.62,pivotZ+.34);
    g.sweep('steel',[-2.90,0,pivotZ],[0,0,pivotZ],.204);
    g.cylinder('steel',[-.31,0,pivotZ],[.31,0,pivotZ],.225,.112);
    shaft(g,0,0,.29,.43,.377,'glass');
    g.box('light',0,0,2.52,3.54,.12,.19);
    for (const y of [-3.45,3.45]) roller(g,'steel',y,2.30,.283,4.76);
  }
  g.around('x',[0,0,pivotZ],scan,()=>{
    if(!isolated) {
      for (const s of [-1,1]) {
        const x=s*2.00;
        curvedRail(g,'support',x-.39,x+.39,-2.62,2.62,0,.241);
        curvedRail(g,'steel',-1.63,1.63,s<0?-2.62:1.55,s<0?-1.55:2.62,0,.24);
        roller(g,'steel',s*2.64,datum(s*2.64)+.22,.215,4.75);
        g.sweep('support',[x,s*2.51,datum(2.51)+.20],[.29*s,.26*s,pivotZ-.062],.27,.23);
      }
      g.cylinder('steel',[-.37,0,pivotZ],[.37,0,pivotZ],.19,.079);
    }
    if(state!=='flexure' && state!=='laminate') {
      const ys=Array.from({length:25},(_,i)=>-2.46+4.92*i/24);
      g.ribbon('film',ys.map(y=>[0,y,datum(y)-.010]),3.94);
      for(let y=-2.35+feed%.50;y<2.35;y+=.50) for(const x of [-1.76,1.76]) {
        g.box('dark',x,y,datum(y)-.015,.169,.177,.012);
      }
      if(state==='strip-paper') g.ribbon('paper',ys.map(y=>[2.30,y,datum(y)-.022]),.68);
    }
    if(state==='gate') return;
    const pivot=[0,2.63,1.39];
    g.around('x',pivot,opening,()=>{
      const drop=separated?.65:0;
      const pad=(x0,x1,y0,y1,width)=> {
        curvedRail(g,'spring',x0,x1,y0,y1,-.032-drop,-.115);
        curvedRail(g,'dark',x0-width,x1+width,y0,y1,-.146-drop,-.096);
      };
      for(const x of [-1.53,1.53]) pad(x-.15,x+.15,-1.47,1.47,.062);
      for(const s of [-1,1]) pad(-1.39,1.39,s<0?-1.54:1.37,s<0?-1.37:1.54,0);
      if(state==='strip-paper') pad(1.99,2.59,-1.55,1.55,.034);
      if(strip || state==='laminate') return;
      g.frame('steel',0,0,.851-drop-.051*compression,4.75,3.79,.069,.28);
      g.box('steel',0,1.43,.852-drop-.053*compression,1.21,.93,.062);
      for(const x of [-1.38,1.38]) {
        g.spring('spring',[x,.94,.674-drop],[x,.94,.838-drop-.050*compression],.104,.020,4);
        shaft(g,x,.94,.573-drop,.072,.44);
      }
      if(state==='flexure') return;
      for(const x of [-1.92,1.92]) {
        g.box('support',x,.13,.635,.37,1.0,.22);
        g.track('moving',[[x,-1.69,.713],[x,1.48,.735],[x,2.63,1.39],
          [yoke?x*.18:x,3.64,1.53]],.220,.170);
      }
      g.box('moving',0,3.65,1.51,yoke?1.13:4.08,.29,.181);
    });
    if(isolated) return;
    roller(g,'steel',2.63,1.39,.102,4.66);
    for(const x of [-1.89,1.89]) g.box('support',x,2.61,1.15,.42,.49,.37);
    g.box('support',0,3.66,1.92,4.52,.47,.23);
    shaft(g,0,3.66,2.14,.381,.64,'drive');
    shaft(g,0,3.66,1.61,.091,.65);
    for(const x of [-1.54,1.54]) g.spring('spring',[x,3.68,1.51-.30*opening/13],
      [x,3.68,1.93],.089,.024,5);
  });
}
