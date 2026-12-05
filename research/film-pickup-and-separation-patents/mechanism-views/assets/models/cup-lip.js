// The thin half of the sealing lip rises while the thicker half holds its shape.
export function asymmetricCup(g, x, y, z, radius, scale = 1, bend = 0) {
  const stages=[[1,0,false,1],[.81,.145,false,.42],[.43,.433,false,0],[.43,.595,false,0],
    [.22,.595,false,0],[.20,.276,false,0],[.66,.194,true,.10],[.85,0,true,1],[1,0,false,1]];
  const rings=stages.map(([size,height,cut,flex])=>Array.from({length:36},(_,i)=>{
    const theta=i*Math.PI/18;
    const dy=Math.sin(theta)*size;
    const chord=cut?Math.max(-.30,dy):dy;
    return [x+radius*Math.cos(theta)*size,y+radius*chord,
      z+scale*(height+(cut&&height>0?.109*(chord+.30):0))+flex*Math.max(0,dy)*bend];
  }));
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < 36; i++) {
      const next = (i + 1) % 36;
      g.face('spring', [rings[j - 1][i], rings[j - 1][next], rings[j][next], rings[j][i]], false);
    }
  }
  g.cylinder('steel',[x,y,z+.227*scale],[x,y,z+.901*scale],radius*.208,radius*.106,24);
  g.cylinder('steel',[x,y,z+.414*scale],[x,y,z+.487*scale],radius*.277,radius*.206,24);
  for(let i=0;i<5;i++) {
    const h=z+(.661+.048*i)*scale;
    g.cylinder('steel',[x,y,h],[x,y,h+.018*scale],radius*.242,radius*.17,18);
  }
}
