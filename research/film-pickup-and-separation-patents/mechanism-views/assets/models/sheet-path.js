import { film } from './shared.js';
import { sectionOfPath } from '../../../../film-flatness-patents/mechanism-views/assets/models/geometry.js';

// Select a fixed arc length of the guide path. Moving the lead does not stretch the sheet.
export function sheetOnPath(g, route, lead, length, width, part = 'film') {
  film(g, sectionOfPath(route, lead, length), width, part);
}
