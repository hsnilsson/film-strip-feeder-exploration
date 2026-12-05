// Fig. 3 shows the wedge-shaped frame edge mating with the recessed projector nose.
const frameY = -1.65;
const seat = .82;
const thickness = .18;
const halfWidth = 2.21;
const halfLength = 1.55;

export function drawFramedPlate(g, y, z, selected = false) {
  const steps = [[0,.10],[.088,0],[thickness,.10]];
  const corners = (height, inset) => [
    [-halfWidth + inset,y - halfLength + inset,z + height],
    [halfWidth - inset,y - halfLength + inset,z + height],
    [halfWidth - inset,y + halfLength - inset,z + height],
    [-halfWidth + inset,y + halfLength - inset,z + height],
  ];
  const rings = steps.map(([height, inset]) => corners(height, inset));
  const recess = corners(thickness, .25);
  const floor = corners(.043, .25);
  g.box('support',0,y,z+.004,4.223,2.904,.039);
  for (let row = 1; row < rings.length; row++) for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    g.face('steel', [rings[row-1][i],rings[row-1][j],rings[row][j],rings[row][i]], false);
    if(row===2) {
      g.face('steel', [rings[row][i],rings[row][j],recess[j],recess[i]], false);
      g.face('support', [recess[i],recess[j],floor[j],floor[i]], false);
    }
  }
  g.box(selected ? 'film' : 'glass',0,y,z+.044,3.92,2.60,.060);
}

export function drawDispenser(g, { stroke, advance, stations = true }) {
  g.box('base',0,.73,0,5.94,12.4,.27);
  for (const side of [-1,1]) {
    const crossSection = [[1.45,.27],[2.95,.27],[2.95,.79],[2.22,.914],[2.02,.78],[1.45,.59]];
    const left = crossSection.map(([x,z]) => [side*x,-5.46,z]);
    const right = crossSection.map(([x,z]) => [side*x,6.90,z]);
    g.solid('support',left,right);
    g.box('steel',side*1.78,-4.34,.751,.61,2.24,.058); // Retaining straps 30 end before the stack.
    for (const y of [-5.17,-4.36,-3.56]) {
      g.box('support',side*1.976,y,.725,.34,.15,.035);
      g.cylinder('steel',[side*1.984,y,.788],[side*1.984,y,.837],.049,0,12);
    }
    const edge = [[2.13,.988],[2.26,.912],[2.95,.917],[2.95,1.01]];
    g.solid('steel',edge.map(([x,z]) => [side*x,-.03,z]),edge.map(([x,z]) => [side*x,6.87,z]));
    for (const y of [-3.28,.02]) g.box('support',side*2.47,y,.90,.16,.25,1.5);
  }
  const nose = frameY - halfLength + stroke - .27;
  const profile = [[nose-2.09,.28],[nose-.24,.28],[nose-.24,.73],[nose+.08,.82],
    [nose+.001,.908],[nose+.09,1],[nose-.21,1],[nose-2.09,.76]];
  g.solid('moving',profile.map(([y,z])=>[-1.40,y,z]),profile.map(([y,z])=>[1.40,y,z]));
  g.box('moving',0,nose-1.16,.58,3.51,1.80,.16);
  for (let i = 1; i <= 5; i++) drawFramedPlate(g,frameY,seat + i*.185);
  drawFramedPlate(g,frameY + advance,seat,true);
  if(stations) for (const [y, mat] of [[1.75,'glass'],[5.24,'support']]) {
    g.box(mat,-2.87,y,.91,.16,2.73,1.46);
    g.box(mat,2.87,y,.91,.16,2.73,1.46);
  }
  if(stroke===0 && stations) {
    const tail=[0,nose-1.81,.765], pivot=[0,-5.75,.65], joint=[0,-5.03,1.45];
    g.sweep('steel',pivot,joint,.25,.102);
    g.sweep('moving',joint,tail,.134,.125);
    g.cylinder('steel',[-.27,pivot[1],pivot[2]],[.27,pivot[1],pivot[2]],.10,0,12);
  }
}
