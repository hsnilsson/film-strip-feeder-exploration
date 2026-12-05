import { film } from './shared.js';
import { sectionOfPath } from '../../../../film-flatness-patents/mechanism-views/assets/models/geometry.js';

// Select a fixed arc length of the guide path. Moving the lead does not stretch the sheet.
export function sheetOnPath(g, route, lead, length, width, part = 'film') {
  film(g, sectionOfPath(route, lead, length), width, part);
}

// Follow a route from the leading edge. Consuming arc length keeps the same sheet in view.
export function feedSheet(g, route, width, length) {
  const path = [route[0]];
  let left = length;
  for (let i = 1; i < route.length && left > 0; i++) {
    const [a, b] = [route[i - 1], route[i]];
    const distance = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (distance <= 1e-8) continue;
    const ratio = Math.min(1, left / distance);
    path.push([a[0]+(b[0]-a[0])*ratio, a[1]+(b[1]-a[1])*ratio]);
    left -= distance;
  }
  film(g, path, width);
}
