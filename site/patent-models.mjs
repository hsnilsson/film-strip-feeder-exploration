import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import * as flatnessModels from '../research/film-flatness-patents/mechanism-views/assets/models/index.js';
import { playbackPerspectives } from '../research/film-flatness-patents/mechanism-views/assets/models/playback.js';

const sharedAssets = 'research/film-flatness-patents/mechanism-views/assets/';
const filePreview = sharedAssets + 'models/file-preview.js';
const renderMode = '<label class="render-mode"><input name="realistic" type="checkbox"> Materials</label>';
const fullscreenButton = '<button type="button" class="model-fullscreen" aria-label="Enter fullscreen" title="Enter fullscreen" hidden>⛶</button>';

const key = (page, label) => 'model-view-' + page + '-' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const labelOf = (label) => label === 'drawing' ? 'Unnumbered drawing' :
  label === 'drawing cover' ? 'Cover drawing' : 'Fig. ' + label.replace(/ cover$/, ' on cover');
const versionFor = async (root, path) => '?v=' + createHash('sha256')
  .update(await readFile(resolve(root, path))).digest('hex').slice(0, 12);

export async function modelAssets(root, directories) {
  const files = (await Promise.all(directories.map(async (directory) => {
    const models = directory + '/assets/models/';
    return (await readdir(resolve(root, models))).filter((name) => name.endsWith('.js'))
      .map((name) => models + name);
  }))).flat().sort();
  const modules = await Promise.all(files.map((file) => readFile(resolve(root, file), 'utf8')));
  const hash = createHash('sha256');
  files.forEach((file, i) => hash.update(file).update('\0').update(modules[i]).update('\0'));
  const query = '?v=' + hash.digest('hex').slice(0, 12);
  return {
    query,
    write(out) {
      if (!files.length) return;
      const sources = Object.fromEntries(files.map((file, i) => [file, modules[i]]));
      const preview = `(() => {
  const sources = ${JSON.stringify(sources)};
  const urls = new Map();
  const root = new URL(${JSON.stringify('../'.repeat(filePreview.split('/').length - 1))}, document.currentScript.src);
  function moduleUrl(path) {
    if (urls.has(path)) return urls.get(path);
    const code = sources[path].replace(/(from\\s+['"])(\\.{1,2}\\/[^'"\\s]+\\.js)(['"])/g,
      (match, start, target, end) => {
        const dependency = new URL(target, new URL(path, root)).href.slice(root.href.length);
        return start + moduleUrl(dependency) + end;
      });
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    urls.set(path, url);
    return url;
  }
  const target = document.querySelector('.patent-model, .mechanism-overview');
  const registry = new URL(target.dataset.modelModule, document.baseURI);
  registry.search = '';
  target.dataset.modelModule = moduleUrl(registry.href.slice(root.href.length));
  const entry = target.matches('.patent-model') ? 'viewer.js' : 'overview.js';
  import(moduleUrl(${JSON.stringify(sharedAssets + 'models/')} + entry));
})();`;
      return Promise.all([
        writeFile(resolve(out, filePreview), preview),
        ...files.map((file, i) => writeFile(resolve(out, file),
          modules[i].replace(/(from\s+['"])(\.{1,2}\/[^'"\s]+\.js)(['"])/g, '$1$2' + query + '$3'))),
      ]);
    },
  };
}

function validateMesh(faces, context) {
  if (!faces.length || faces.some(({ vertices, fill }) =>
    !/^#[0-9a-f]{6}$/i.test(fill) || vertices.length < 3 ||
    vertices.some((point) => point.length !== 3 || !point.every(Number.isFinite)))) {
    throw new Error('Invalid model geometry for ' + context);
  }
}

export async function createPatentModels({ root, archive, directory, patents, href, escape, modelVersion, registry = flatnessModels }) {
  const { getModel, modelIds } = registry;
  const modelModulePath = directory + '/assets/models/index.js';
  const styleVersion = await versionFor(root, sharedAssets + 'mechanisms.css');
  let count = 0;
  const records = new Map();
  const suffix = (patent, page) => {
    const original = patent.figures.find((image) => image.page === page);
    if (original) return archive + '/figures/' + original.file;
    return directory + '/assets/model-plates/' + patent.id + '-p' + String(page).padStart(2, '0') + '.webp';
  };
  if (new Set(patents.map((patent) => patent.id)).size !== modelIds.length) {
    throw new Error('The atlas must contain a model for each patent.');
  }
  for (const patent of patents) {
    const model = getModel(patent.id);
    const labelKeys = new Set(model?.figures.map(({ page, label }) => key(page, label)));
    const pages = new Set(model?.figures.map(({ page }) => page));
    if (!model || !labelKeys.size || labelKeys.size !== model.figures.length ||
        patent.figures.some(({ page }) => !pages.has(page))) {
      throw new Error('Missing or repeated source views for ' + patent.id);
    }
    const states = new Set(model.figures.map(({ state }) => state));
    for (const state of states) validateMesh(model.build(state), patent.id + ' (' + state + ')');
    const { stages, duration, frame, views } = model.playback;
    if (stages.length < 2 || stages[0]?.time !== 0 || !Number.isFinite(duration) || duration <= stages.at(-1).time ||
        stages.some(({ time, figure }, i) => !Number.isFinite(time) ||
          !model.figures.some(({ label }) => label === figure) || (i > 0 && time <= stages[i - 1].time))) {
      throw new Error('Invalid playback stages for ' + patent.id);
    }
    for (const [index, view] of (views ?? [undefined]).entries()) {
      const context = view ? patent.id + ' (' + view.label + ')' : patent.id;
      for (const [i, { time }] of stages.entries()) {
        validateMesh(frame(time, index), context + ' at ' + time + 's');
        validateMesh(frame((time + (stages[i + 1]?.time ?? duration)) / 2, index), context + ' in stage ' + (i + 1));
      }
      validateMesh(frame(duration, index), context + ' at the end of playback');
    }
    for (const page of pages) await stat(resolve(root, suffix(patent, page)));
    records.set(patent.id, model);
    count += model.figures.length;
  }

  function render(from, patent) {
    const model = records.get(patent.id);
    const views = model.figures.map((view) => {
      const { page, label } = view;
      return {
        ...view, id: key(page, label), name: labelOf(label),
        image: href(from, suffix(patent, page)),
        pdf: href(from, archive + '/sources/' + patent.id + '.pdf') + '#page=' + page,
      };
    });
    const first = views[model.start];
    const options = views.map(({ id, name, image, pdf, page }, i) =>
      `<option value="${id}" data-image="${image}" data-pdf="${pdf}"${i === model.start ? ' selected' : ''}>${escape(name)} · PDF p. ${page}</option>`).join('');
    const list = views.map(({ id, name, page, pdf, caption }, i) =>
      `<li id="${id}"><a href="${pdf}">${escape(name)} · PDF p. ${page}</a>
        <button type="button" data-model-view="${i}">Show in 3D</button>
        <p>${escape(caption)}</p></li>`).join('');
    const modelModule = ` data-model-module="${href(from, modelModulePath)}${modelVersion}"`;
    const { label = 'pickup cycle' } = model.playback;
    const playbackViews = playbackPerspectives(model.playback);
    const playbackView = `<label class="playback-view">Playback view <select>${playbackViews.map(({ label }) => `<option>${escape(label)}</option>`).join('')}</select></label>`;
    const playback = `<div class="model-playback" hidden role="group" aria-label="${label}">
      <div class="playback-controls">
        <button type="button" class="playback-toggle">Play ${label}</button>
        <label>${model.playback.label ? 'Playback position' : 'Cycle position'} <input type="range" class="playback-position" min="0" max="${model.playback.duration}" step="0.01" value="0"></label>
        ${playbackView}
      </div>
      <div class="playback-stages" role="group" aria-label="Playback steps">${model.playback.stages.map(({ title }, i) =>
        `<button type="button" data-playback-stage="${i}" aria-pressed="false">${escape(title)}</button>`).join('')}</div>
      <p>Timing and movement between the patent figures are illustrative.</p>
    </div>`;
    return `<section class="patent-model" id="patent-model" data-patent="${escape(patent.id)}"${modelModule} aria-labelledby="patent-model-heading">
      ${patent.id === 'US2824491A' ? '<span id="hoffmaster-model"></span>' : ''}
      <h2 id="patent-model-heading">Explore in 3D</h2>
      <p>Use the figure list to switch between documented configurations and viewpoints. Reconstruction dimensions, unlisted angles and clearances are schematic.</p>
      <p class="model-alternative">The figure guide below pairs each illustration with its PDF page and a description. Interactive rotation requires WebGL.</p>
      <div class="model-interactive">
        <form class="model-controls" aria-label="Patent model controls">
          <label class="model-figure">Patent figure <select name="figure">${options}</select></label>
          <label>Rotation <input name="rotation" type="range" min="-180" max="180" value="33" aria-label="Horizontal rotation"></label>
          <label>Tilt <input name="tilt" type="range" min="-87" max="87" value="49"></label>
          <label>Zoom <input name="zoom" type="range" min="55" max="185" value="100"></label>
          ${renderMode}
          <button type="button" class="model-reset">Reset view</button>
        </form>
        ${playback}
        <div class="model-display">
          <div class="model-render">
            <div class="model-viewport">
              <canvas width="800" height="600" role="img" aria-describedby="model-state"></canvas>
              ${fullscreenButton}
            </div>
            <p id="model-state" class="model-state" role="status">${escape(first.caption)}</p>
            <p class="model-help">Drag to rotate. Scroll over the model to zoom.</p>
            <ul class="model-colors" aria-label="Model colours">
              <li class="color-film">Film</li><li class="color-moving">Moving parts</li>
              <li class="color-spring">Springs and pads</li><li class="color-glass">Glass and air</li>
            </ul>
          </div>
          <figure class="model-original">
            <a href="${first.image}"><img src="${first.image}" loading="lazy" decoding="async" alt="${escape('Original patent plate for ' + first.name)}"></a>
            <figcaption><a class="model-pdf" href="${first.pdf}">Open original PDF, page ${first.page}</a></figcaption>
          </figure>
        </div>
      </div>
      <details class="model-index"><summary>Figure guide · ${views.length} source views</summary><ol>${list}</ol></details>
    </section>`;
  }

  return {
    count,
    render,
    index(from) {
      const cards = patents.map(({ id, title }) => {
        const detail = href(from, archive + '/patents/' + id + '.md');
        const pdf = href(from, archive + '/sources/' + id + '.pdf');
        return `<figure class="mechanism-card" data-patent="${escape(id)}">
          <div class="model-viewport">
            <canvas width="320" height="240" tabindex="0" role="img" aria-label="${escape('Animated 3D model of ' + title)}" hidden></canvas>
            ${fullscreenButton}
          </div>
          <figcaption><a href="${detail}#patent-model">${escape(title)}</a>
            <a class="mechanism-patent" href="${pdf}" aria-label="${escape('Patent PDF ' + id)}">${escape(id)}</a></figcaption>
        </figure>`;
      }).join('');
      return `<section class="mechanism-overview" id="browse-by-publication-date"
        data-model-module="${href(from, modelModulePath)}${modelVersion}">
        <form class="model-controls overview-controls" aria-label="Controls for all mechanisms" hidden>
          <button type="button" class="overview-toggle">Pause all</button>
          <label for="overview-speed">Speed <output for="overview-speed" aria-hidden="true">1×</output><input id="overview-speed" name="speed" type="range" min="0.25" max="8" step="0.25" value="1" aria-label="Playback speed" aria-valuetext="1×"></label>
          <label>Cycle position <input name="position" type="range" min="0" max="100" step="0.1" value="0"></label>
          <label>Card size <input name="size" type="range" min="10" max="28" value="16"></label>
          <label>Zoom <input name="zoom" type="range" min="60" max="320" value="100"></label>
          <label>Rotation <input name="rotation" type="range" min="-180" max="180" value="0"></label>
          <label>Tilt <input name="tilt" type="range" min="-90" max="90" value="0"></label>
          ${renderMode}
          <button type="button" class="overview-reset">Reset</button>
        </form>
        <p class="overview-status" role="status" hidden></p>
        <noscript><p>Enable JavaScript to play the 3D models.</p></noscript>
        <div class="mechanism-grid">${cards}</div>
      </section>`;
    },
    resources(from, patent) {
      if (!patent && from !== directory + '/index.md') return '';
      const stylesheet = `<link rel="stylesheet" href="${href(from, sharedAssets + 'mechanisms.css')}${styleVersion}">`;
      const module = patent ? 'viewer.js' : 'overview.js';
      const entry = href(from, sharedAssets + 'models/' + module) + modelVersion;
      const localEntry = href(from, filePreview) + modelVersion;
      const script = `<script type="module">
        if (location.protocol === 'file:') {
          const script = document.createElement('script');
          script.src = ${JSON.stringify(localEntry)};
          document.head.append(script);
        } else {
          import(${JSON.stringify(entry)});
        }
      </script>`;
      return stylesheet + script;
    },
  };
}
