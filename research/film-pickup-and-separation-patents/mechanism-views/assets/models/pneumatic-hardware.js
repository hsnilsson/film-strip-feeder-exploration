import { jet, roller } from './shared.js';

export function airKnife(g,y,z,{ auxiliary=false, fluffer=true, away=-1, alternative=false, output=1 }={}) {
  const plate=y+away*.265, outlet=y+away*.37;
  for (const x of [-2.49,2.49]) g.box('support',x,y,z-.33,.137,.61,.523);
  for (const h of [z-.33,z+.142]) g.box('support',0,y,h,4.87,.61,.064);
  g.box('support',0,y-away*.292,z-.267,4.87,.057,.408);
  g.cylinder('steel',[2.33,y,z-.112],[2.83,y,z-.112],.17,.113,16);
  g.box('air',0,y,z-.19,4.68,.37,.277);
  if(alternative) {
    for (const s of [-1,1]) {
      g.track('support',[[s*1.72,plate,z],[s*1.38,outlet,z],[s*.48,outlet+away*.16,z+.061]],.22,.19);
      g.sweep('steel',[0,y,z-.026],[s*.48,outlet+away*.16,z+.061],.131,.159);
      if(output>.01) jet(g,[s*1.35,outlet,z],[s*.48,outlet+away*1.17,z+.32],.113);
    }
  } else {
    for(const x of [-1.97,-1.19,-.39,.39,1.19,1.97]) {
      const start=[x,plate,z-.025], end=[x*.952,outlet,z+.027];
      g.cylinder('steel',start,end,.095,.049,12);
      if(output>.01) jet(g,end,[x*.31,y+away*(.43+output*1.05),z+.04+output*.31],.074);
    }
  }
  if(fluffer) for (const x of [-2.32,2.32]) {
    const tip=[x,outlet,z-.161];
    g.cylinder('support',[x,plate,z-.20],tip,.125,.073,14);
    if(output>.01) jet(g,tip,[x*.91,outlet+away*.73,z-.017],.091);
  }
  if(auxiliary) for(const x of [-1.50,1.50]) {
    const start=[x,plate,z-.207], end=[x*.91,outlet+away*.096,z-.176];
    const profile=[[-.16,-.058],[.16,-.058],[.16,.058],[-.16,.058]];
    const outline=(at)=>profile.map(([dx,dz])=>[at[0]+dx,at[1],at[2]+dz]);
    g.solid('steel',outline(start),outline(end));
    g.box('dark',end[0],end[1],end[2]-.033,.234,.019,.066);
    if(output>.01) jet(g,end,[x*.53,y+away*1.07,z+.017],.112);
  }
}

// The return run is visible through the housing. The pickup run has real holes.
function piercedBelt(g,x,a,b,z,r,width,deflection,phase) {
  const crosswise=(u,v,s,t)=>{
    if (t<=s) return;
    const height=y=>z-r-deflection*Math.sin(Math.PI*(y-a)/(b-a));
    g.face('dark',[[x+u,s,height(s)],[x+v,s,height(s)],[x+v,t,height(t)],[x+u,t,height(t)]],false);
  };
  const pitch=.256, hole=.058, margin=width*.25;
  let start=a;
  for (let y=a+phase%pitch;y<b+hole;y+=pitch) {
    const s=Math.max(a,y-hole), t=Math.min(b,y+hole);
    crosswise(-width/2,width/2,start,s);
    crosswise(-width/2,-margin-hole,s,t);
    crosswise(-margin+hole,margin-hole,s,t);
    crosswise(margin+hole,width/2,s,t);
    start=t;
  }
  crosswise(-width/2,width/2,start,b);
  g.ribbon('dark',g.arc([x,a,z],r,90,270,16),width);
  g.ribbon('dark',g.arc([x,b,z],r,-90,90,16),width);
  g.ribbon('dark',[[x,a,z+r],[x,b,z+r]],width);
}

export function vacuumDeck(g,y,z,{ lanes=[-1.76,-1.02,1.02,1.76], width=.63,length=1.2,
  radius=.28, corrugate=true, flow=1, phase=0 }={}) {
  const a=y-length/2, b=y+length/2;
  for(const yy of [a,b]) {
    roller(g,'steel',yy,z,.082,4.98);
    for(const x of lanes) roller(g,'drive',yy,z,radius-.019,width-.015,x);
  }
  const side=2.28;
  g.box('support',0,y,z+.158,4.67,length-.32,.094);
  for(const yy of [a+.24,b-.24]) g.box('support',0,yy,z-.244,4.67,.092,.408);
  let edge=-side;
  for(const x of lanes) {
    const left=x-width*.34, right=x+width*.34;
    g.box('steel',(edge+left)/2,y,z-radius+.045,left-edge,length-.47,.093);
    g.box('support',left-.061,y,z-.12,.108,length-.46,.265);
    g.box('support',right+.061,y,z-.12,.108,length-.46,.265);
    if(flow>.02) g.box('air',x,y,z-.141,width*.67,length-.47,.12);
    const dip=corrugate&&x===0?.12:0;
    piercedBelt(g,x,a,b,z,radius,width,dip,phase);
    edge=right;
  }
  g.box('steel',(edge+side)/2,y,z-radius+.045,side-edge,length-.47,.093);
  if(corrugate) {
    const shoe=[[y-length*.38,z-radius+.065],[y-length*.31,z-radius-.088],
      [y+length*.27,z-radius-.132],[y+length*.39,z-radius+.028]];
    g.solid('spring',shoe.map(([yy,h])=>[-.27,yy,h]),shoe.map(([yy,h])=>[.27,yy,h]));
  }
  g.cylinder('steel',[.65,y,z+.233],[.65,y,z+.669],.193,.114,18);
}

export function corrugatedSheet(g,route,width,depth) {
  const across=[-width/2,-1.19,-.56,0,.56,1.19,width/2];
  const point=([y,z],x)=>[x,y,z-depth(y)*Math.max(0,1-Math.abs(x)/1.19)];
  for(let i=1;i<route.length;i++) for(let j=1;j<across.length;j++) {
    const a=route[i-1], b=route[i], x=across[j-1], next=across[j];
    g.face('paper',[point(a,x),point(a,next),point(b,next),point(b,x)],false);
  }
}
