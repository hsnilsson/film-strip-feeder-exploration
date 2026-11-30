export const mix = (a, b, t) => a + (b - a) * t;

export function mechanism(state, camera, frames, focus) {
  return { state, camera, frames, focus };
}

export function attachPlayback(model, specification) {
  if (!specification) throw new Error('Missing playback for ' + model.title);
  const source = (figure) => {
    const view = model.figures.find(({ label }) => label === figure);
    if (!view) throw new Error('Unknown figure ' + figure + ' for ' + model.title);
    return view;
  };
  const stage = (time, figure, title, caption) => ({
    time, figure, title, caption: caption ?? source(figure).caption,
  });

  const { state, camera, focus, frames, views, linear } = specification;
  const constantRate = new Set(linear);
  const stages = frames.filter(([, figure]) => figure)
    .map(([time, figure, title, , caption]) => stage(time, figure, title, caption));
  let previous = {};
  const poses = frames.map(([time, , , changes]) => {
    previous = { ...previous, ...changes };
    return [time, previous];
  });

  return {
    label: 'mechanism', camera, focus, views, stages, duration: poses.at(-1)[0] + 1.2,
    frame(time, viewIndex = 0) {
      const index = poses.findLastIndex(([start]) => time >= start);
      const [start, from] = poses[index];
      const [end, to] = poses[index + 1] ?? [start + 1, from];
      const p = Math.min(1, (time - start) / (end - start));
      const eased = p * p * (3 - 2 * p);
      const pose = Object.fromEntries(Object.entries(from).map(([part, value]) =>
        [part, mix(value, to[part], constantRate.has(part) ? p : eased)]));
      return model.build(views?.[viewIndex]?.state ?? state, pose);
    },
  };
}
