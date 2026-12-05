function arrow(g,from,to) {
  const direction=to.map((v,i)=>v-from[i]);
  const norm=Math.hypot(...direction);
  const [x,y,z]=direction.map(v=>v/norm);
  const across=Math.abs(z)<.91?[-y,x,0]:[z,0,-x];
  const radius=Math.hypot(...across);
  const u=across.map(v=>v/radius);
  const v=[y*u[2]-z*u[1],z*u[0]-x*u[2],x*u[1]-y*u[0]];
  const neck=from.map((n,i)=>n+direction[i]*.80);
  const ring=Array.from({length:8},(_,i)=>neck.map((n,j)=>n+.092*(u[j]*Math.cos(i*Math.PI/4)+v[j]*Math.sin(i*Math.PI/4))));
  g.sweep('drive',from,neck,.044,.044);
  g.face('drive',ring,false);
  for(let i=0;i<ring.length;i++) g.face('drive',[ring[i],ring[(i+1)%ring.length],to],false);
}

export function clampForces(g,mode,{plane=.36,halfWidth=1.55,halfLength=1.47}={}) {
  const press=mode==='press', oneSide=mode==='one-side', upward=mode==='upward';
  const signZ=upward?-1:1, outerX=halfWidth+.82, outerY=halfLength+.72;
  const zEdge=plane-signZ*.299;
  const xContact=halfWidth+.192, yContact=halfLength+.176;
  for(const s of [-1,1]) {
    const side=[[s*(halfWidth-.14),zEdge],[s*outerX,zEdge],[s*outerX,plane],[s*halfWidth,plane]];
    const end=[[s*(halfLength-.14),zEdge],[s*outerY,zEdge],[s*outerY,plane],[s*halfLength,plane]];
    g.solid('base',side.map(([x,z])=>[x,-outerY,z]),side.map(([x,z])=>[x,outerY,z]));
    g.solid('base',end.map(([y,z])=>[-halfWidth+.14,y,z]),end.map(([y,z])=>[halfWidth-.14,y,z]));
    for (const y of [-halfLength*.71,0,halfLength*.71]) {
      const pulls=!press&&(!oneSide||s>0);
      arrow(g,[s*(xContact-(pulls?.29:0)),y,plane+signZ*.691],[s*xContact,y,plane+signZ*.038]);
      if(pulls) arrow(g,[s*(xContact+.13),y,plane+signZ*.039],[s*(xContact+.63),y,plane+signZ*.039]);
    }
    if(!oneSide) for (const x of [-halfWidth*.66,0,halfWidth*.66]) {
      arrow(g,[x,s*(yContact-(mode==='four'?.21:0)),plane+signZ*.687],[x,s*yContact,plane+signZ*.038]);
      if(mode==='four') arrow(g,[x,s*(yContact+.08),plane+.043],[x,s*(yContact+.54),plane+.043]);
    }
  }
  const border=halfWidth+.54, length=halfLength+1.63;
  const xs=Array.from({length:23},(_,i)=>border*(i/11-1));
  const elevation=(x,y)=>plane+.015-signZ*(press?.214:0)*Math.max(0,1-(x/halfWidth)**2)*Math.max(0,1-(y/length)**2);
  const yValues=[-length,-halfLength,0,halfLength,length];
  for(let i=1;i<xs.length;i++) for(let j=1;j<yValues.length;j++) {
    const x=xs[i-1],b=xs[i],y=yValues[j-1],t=yValues[j];
    g.face('film',[[x,y,elevation(x,y)],[b,y,elevation(b,y)],[b,t,elevation(b,t)],[x,t,elevation(x,t)]],false);
  }
  for(const y of [-halfLength+.084,halfLength-.084]) {
    const points=xs.filter(x=>Math.abs(x)<halfWidth);
    g.track('film',points.map(x=>[x,y,elevation(x,y)+.006]),.028,.01);
  }
}
