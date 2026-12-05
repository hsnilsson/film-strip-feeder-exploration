import { makeScene } from '../../../../film-flatness-patents/mechanism-views/assets/models/geometry.js';
import { cassetteCarriage, curlingLip } from './cassette-pickup.js';
import { heelBend } from './heel-pickup.js';

const mix = (a, b, t) => a + (b - a) * t;

function cycle(camera, focus, chapters, changes, draw) {
  const stages = chapters.map(([time, figure, title, caption]) => ({ time, figure, title, caption }));
  let pose = {};
  const keyframes = changes.map(([time, values]) => [time, pose = { ...pose, ...values }]);
  const duration = keyframes.at(-1)[0];
  return {
    camera, focus, stages, duration,
    frame(time) {
      const index = Math.max(0, keyframes.findLastIndex(([start]) => start <= time));
      const [start, from] = keyframes[index];
      const [end, to] = keyframes[index + 1] ?? [start + 1, from];
      const t = Math.max(0, Math.min(1, (time - start) / (end - start)));
      const eased = t * t * (3 - 2 * t);
      const current = Object.fromEntries(Object.keys(from).map((part) => [part, mix(from[part], to[part], eased)]));
      const scene = makeScene();
      draw(scene, current, time);
      return scene.faces;
    },
  };
}

export const playback = {
  EP0512084B1: cycle([73,34,1.13], [0,.30,1.32,4.06], [
    [0,'2','Pickup','The carriage runs down the curved guide. The electromagnet places the cups against the film.'],
    [2.5,'3','Peel','With vacuum applied, spring 35 tilts plate 11. The patent gives 35° as an example. The far end still rests in the cassette.'],
    [4.25,'4','Carry','The drive reverses and the cups carry the loosened sheet up towards transport rollers 14.'],
    [6.9,'4','Handoff','The film reaches the roller pair. The cups vent and lift clear so the rollers can draw the film onward.'],
  ], [
    [0,{ y:-1.93,tilt:-22,held:0,release:0,feed:0,trailingLift:0 }],
    [1.45,{ y:-.80,tilt:-9 }],
    [2.10,{ y:.44,tilt:0 }],
    [2.45,{ held:1 }],
    [2.60,{}],
    [3.64,{ tilt:-35 }],
    [4.25,{}],
    [5.53,{ y:-.84,tilt:-25,trailingLift:.55 }],
    [6.34,{ y:-1.58,tilt:-22,trailingLift:1.04 }],
    [6.90,{ y:-1.93 }],
    [7.22,{}],
    [7.75,{ release:.39 }],
    [9.20,{ feed:1.74 }],
  ], cassetteCarriage),

  EP0467203B1: cycle([76,32,1.08], [0,.56,1.45,4.35], [
    [0,'4','Pickup','The relaxed suction lip lands near the leading edge of the film.'],
    [1.64,'5','Curl','Vacuum lifts the thin part of the lip. This opens a gap between the film edge and the support.'],
    [2.95,'6','Clear the wall','The carrier draws the captured film back from the cassette wall before lifting higher.'],
    [4.19,'7','Lift','The suction assembly raises the same sheet over the obstruction.'],
    [5.80,'8','Handoff','The leading edge enters the feed-roll nip. The roller path carries the film onward.'],
  ], [
    [0,{ y:1.57,z:.91,bend:0,held:0,trailingLift:0,release:0,feed:0 }],
    [1.34,{ z:.27 }],
    [1.60,{ held:1 }],
    [1.82,{}],
    [2.72,{ bend:.18 }],
    [2.95,{}],
    [4.01,{ y:1.01 }],
    [4.19,{}],
    [5.58,{ z:1.16,trailingLift:.79 }],
    [5.80,{}],
    [6.61,{ y:2.56,z:1.23,bend:0,trailingLift:.96 }],
    [7.58,{ y:3.19 }],
    [7.89,{}],
    [8.28,{ release:.36 }],
    [9.51,{ feed:1.63 }],
  ], curlingLip),

  WO2004079448A1: cycle([75,28,1.15], [0,.20,1.75,4.14], [
    [0,'5','Heel contact','The pickup descends until the heel pads rest on the film pack.'],
    [1.62,'6','Plant the cups','The heel has stopped on the pack. Further cable payout lets the pivot spring turn the cups onto the film.'],
    [2.34,'7','Pre-pump','The cup carriage makes a short bend and returns toward the pack.'],
    [3.87,'8','Separate','The carriage rotates approximately 90°. The cups slide toward the pivot as the edge bends up.'],
    [6.43,'10','Lift and align','The heel leaves the pack. The pivot rollers meet the angled shelf, which levels the leading edge above the open nip.'],
    [8.87,'11','Handoff','The upper idler closes on the film, then the cups release. The back of the sheet still rests against the pack as the rollers start pulling.'],
  ], [
    [0,{ tilt:82,lift:.72,leveling:0,filmTilt:0,filmLift:0,gap:.28,release:0,feed:0 }],
    [1.62,{ lift:0 }],
    [2.34,{ tilt:0 }],
    [3.11,{ tilt:26,filmTilt:26 }],
    [3.87,{ tilt:0,filmTilt:0 }],
    [5.42,{ tilt:90,filmTilt:90 }],
    [6.43,{}],
    [7.56,{ lift:1.18,filmLift:1.18,leveling:1 }],
    [8.87,{ tilt:0,filmTilt:0 }],
    [9.28,{}],
    [9.83,{ gap:0 }],
    [10.07,{}],
    [10.57,{ release:.17 }],
    [12.10,{ feed:1.62 }],
  ], heelBend),

  WO2007019045A1: cycle([75,27,1.14], [0,.20,1.75,4.14], [
    [0,'5','Heel contact','The spring-loaded heel comes down to the film pack, setting the pickup reference.'],
    [1.65,'6','Engage suction','The cups seal on the presented film edge while the heel still holds the pack.'],
    [3.1,'8','Bend and oscillate','Motor reversals rock the captured film about the heel. The patent relates the drive frequency to the film’s vibration response. Playback slows this motion for inspection.'],
    [6.7,'10','Lift and level','After the oscillation stops, the heel releases the pack and the film edge rises above the open nip.'],
    [9.3,'11','Close the idler and hand off','The idler closes onto the strip at the drive roller. Vacuum then releases so the transport can advance it.'],
  ], [
    [0,{ tilt:82,lift:.72,leveling:0,filmTilt:0,filmLift:0,gap:.28,release:0,feed:0,oscillate:0 }],
    [1.65,{ lift:0 }],
    [2.34,{ tilt:0 }],
    [3.1,{ tilt:90,filmTilt:90 }],
    [3.6,{ oscillate:4 }],
    [6.15,{}],
    [6.7,{ oscillate:0 }],
    [7.9,{ lift:1.18,filmLift:1.18,leveling:1 }],
    [9.3,{ tilt:0,filmTilt:0 }],
    [10.05,{ gap:0 }],
    [10.63,{ release:.17 }],
    [12.1,{ feed:1.5 }],
  ], (g, pose, time) => {
    const swing = pose.oscillate * Math.sin((time - 3.1) * Math.PI * 4.2);
    heelBend(g, { ...pose, tilt:pose.tilt + swing, filmTilt:pose.filmTilt + swing, oscillating:true });
  }),
};
