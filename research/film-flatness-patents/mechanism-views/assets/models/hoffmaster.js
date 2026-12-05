import { makeScene } from './geometry.js';

// All geometry is illustrative. X runs across the film, Y along it, and Z up.
export function holderFaces(degrees, lift = 0, insert = 1) {
  const scene = makeScene();

  function prism(section, fromY, toY, material) {
    const near = section.map(([x, z]) => [x, fromY, z]);
    const far = section.map(([x, z]) => [x, toY, z]);
    scene.solid(material,near,far);
  }

  function box(left, right, front, back, bottom, top, material) {
    prism([[left, bottom], [right, bottom], [right, top], [left, top]], front, back, material);
  }

  // The strip is trapped between a rough foot and the base, under the free flange lip.
  const surfaceZ = .045;
  const halfAngle = degrees * Math.PI / 180;
  const cos = Math.cos(halfAngle);
  const sin = Math.sin(halfAngle);
  const grip = [[2.12, -.06], [2.49, -.06], [2.53, .16], [2.42, .27], [2.12, .21]];
  const strut = [[.30, -.06], [2.30, -.06], [2.30, .20], [.30, .20]];
  const jointEnd = [[-.09, -.06], [.30, -.06], [.30, .20], [-.09, .15]];
  const jointZ = surfaceZ - Math.min(...grip.map(([x, z]) => -x * sin + z * cos));
  const orient = ([x, z]) => [x * cos + z * sin, jointZ - x * sin + z * cos];
  const rigidSide = (section, side, from, to) => {
    const oriented = section.map(orient).map(([x, z]) => [side * x, z+lift]);
    prism(side < 0 ? oriented.reverse() : oriented, from, to, 'moving');
  };

  // The flange lip meets the bar bevel at its inner tip in both poses.
  const tipX = 2.42;
  const [outerX, outerZ] = orient(grip[2]);
  const [innerX, innerZ] = orient(grip[3]);
  const contactZ = innerZ + (outerZ - innerZ) * (tipX - innerX) / (outerX - innerX);
  const lipZ = Math.max(.179,contactZ-Math.min(.091,lift));

  // Four rails form the base. The free end of each spring flange yields under the bevel.
  for (const side of [-1, 1]) {
    const rail = [side * 1.75, side * 3.12].sort((a, b) => a - b);
    const end = [side * 2.42, side * 3.50].sort((a, b) => a - b);
    const belowPin = [side * 2.42, side * 2.77].sort((a, b) => a - b);
    box(...rail, -3.50, 3.50, -.22, 0, 'base');
    box(-1.75, -.25, ...end, -.22, 0, 'base');
    box(.25, 1.75, ...end, -.22, 0, 'base');
    box(-.25, .25, ...belowPin, -.22, 0, 'base');
    const flange = [
      [[tipX, lipZ], [2.51, lipZ], [2.54, lipZ + .055], [tipX, lipZ + .055]],
      [[2.51, lipZ], [2.73, .06], [2.76, .12], [2.54, lipZ + .055]],
      [[2.73, .06], [3.00, .06], [3.00, .12], [2.76, .12]],
    ];
    for (const section of flange) {
      const mirrored = section.map(([x, z]) => [side * x, z]);
      prism(side < 0 ? mirrored.reverse() : mirrored, -2.92, 2.92, 'spring');
    }
    rigidSide(grip, side, -2.88, 2.88);
    rigidSide([[2.128,-.061],[2.464,-.061],[2.464,-.040],[2.128,-.040]],side,-2.86,2.86);
    for (let y=-2.51;y<=2.52;y+=1.01) {
      scene.cylinder('steel',[side*2.88,y,.116],[side*2.88,y,.161],.102,0,14);
      scene.sweep('dark',[side*2.88-.051,y-.045,.162],[side*2.88+.051,y+.045,.162],.018);
    }
  }

  // The integral handle and pile-fabric light seal are on one side of the base.
  const handle=[[-3.04,-.66],[-4.31,-.58],[-4.60,-.34],[-4.67,0],[-4.60,.34],
    [-4.31,.58],[-3.04,.66]];
  scene.solid('base',handle.map(([x,y])=>[x,y,-.22]),handle.map(([x,y])=>[x,y,0]));
  scene.box('steel',-3.04,0,0,.24,7.11,.092);
  scene.box('dark',-3.04,0,.086,.36,7.13,.195);
  for (const y of [-2.27,0,2.27]) scene.cylinder('steel',[-3.04,y,-.258],[-3.04,y,-.217],.082);

  const bow = degrees / 18;
  const filmWidth = orient(grip[1])[0]+.114;
  const filmZ = (x) => surfaceZ + .16 * bow * Math.max(0, 1 - (x / 2.15) ** 2);

  for (let column = 0; column < 24; column++) {
    const left = filmWidth * (column / 12 - 1);
    const right = filmWidth * ((column + 1) / 12 - 1);
    const y = -2.60*(1-insert);
    scene.face('film',[[left,y-2.94,filmZ(left)],[right,y-2.94,filmZ(right)],
      [right,y+2.94,filmZ(right)],[left,y+2.94,filmZ(left)]],false);
  }

  for (const y of [-2.65, 2.65]) {
    for (const side of [-1, 1]) rigidSide(strut, side, y - .22, y + .22);
    rigidSide(jointEnd, -1, y - .07, y + .07);
    rigidSide(jointEnd, 1, y - .22, y - .08);
    rigidSide(jointEnd, 1, y + .08, y + .22);
    // The pin axis lies close to the underside, below the flange reaction once seated.
    const pin = Array.from({ length: 12 }, (_, i) => {
      const angle = i * Math.PI / 6;
      return [.055 * Math.cos(angle), jointZ + lift + .055 * Math.sin(angle)];
    });
    prism(pin, y - (y < 0 ? .49 : .23), y + (y > 0 ? .49 : .23), 'steel');
  }

  return scene.faces;
}
