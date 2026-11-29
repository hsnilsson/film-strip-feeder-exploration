// Fig. 3 shows the wedge-shaped frame edge mating with the recessed projector nose.
const frameY = -1.65;
const seat = .82;
const thickness = .18;
const halfWidth = 2.21;
const halfLength = 1.55;

function plate(g, y, z, selected = false) {
  const steps = [[0,.10],[.088,0],[thickness,.10]];
  const corners = (height, inset) => [
    [-halfWidth + inset,y - halfLength + inset,z + height],
    [halfWidth - inset,y - halfLength + inset,z + height],
    [halfWidth - inset,y + halfLength - inset,z + height],
    [-halfWidth + inset,y + halfLength - inset,z + height],
  ];
  const rings = steps.map(([height, inset]) => corners(height, inset));
  for (let row = 1; row < rings.length; row++) for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const inner = corners(row === 1 ? .027 : thickness, .25);
    g.face('steel', [rings[row-1][i],rings[row-1][j],rings[row][j],rings[row][i]], false);
    g.face('steel', [rings[row][i],rings[row][j],inner[j],inner[i]], false);
  }
  g.box(selected ? 'film' : 'glass',0,y,z+.038,3.92,2.61,.105);
}

export function drawDispenser(g, { stroke, advance }) {
  g.box('base',0,.73,0,5.94,12.4,.27);
  for (const side of [-1,1]) {
    const crossSection = [[1.45,.27],[2.95,.27],[2.95,.79],[2.22,.914],[2.02,.78],[1.45,.59]];
    const left = crossSection.map(([x,z]) => [side*x,-5.46,z]);
    const right = crossSection.map(([x,z]) => [side*x,6.90,z]);
    g.solid('support',left,right);
    g.box('steel',side*1.78,-4.34,.751,.61,2.24,.058); // Retaining straps 30 end before the stack.
    const edge = [[2.13,.988],[2.26,.912],[2.95,.917],[2.95,1.01]];
    g.solid('steel',edge.map(([x,z]) => [side*x,-.03,z]),edge.map(([x,z]) => [side*x,6.87,z]));
    for (const y of [-3.28,.02]) g.box('support',side*2.47,y,.90,.16,.25,1.5);
  }
  const nose = frameY - halfLength + stroke - .27;
  const profile = [[nose-2.09,.28],[nose-.24,.28],[nose-.24,.73],[nose+.08,.82],
    [nose+.001,.908],[nose+.09,1],[nose-.21,1],[nose-2.09,.76]];
  g.solid('moving',profile.map(([y,z])=>[-1.40,y,z]),profile.map(([y,z])=>[1.40,y,z]));
  g.box('moving',0,nose-1.16,.58,3.51,1.80,.16);
  for (let i = 1; i <= 5; i++) plate(g,frameY,seat + i*.185);
  plate(g,frameY + advance,seat,true);
  for (const [y, mat] of [[1.75,'glass'],[5.24,'support']]) {
    g.box(mat,-2.87,y,.91,.16,2.73,1.46);
    g.box(mat,2.87,y,.91,.16,2.73,1.46);
  }
}
