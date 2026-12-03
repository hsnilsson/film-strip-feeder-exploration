import { makeRenderer } from './renderer.js';
import { playbackPerspectives } from './playback.js';
import { setupFullscreen } from './fullscreen.js';

async function start(overview) {
  const form = overview.querySelector('form');
  const grid = overview.querySelector('.mechanism-grid');
  const status = overview.querySelector('.overview-status');
  const toggle = form.querySelector('.overview-toggle');
  const { speed, position, size, zoom, rotation, tilt, realistic } = form.elements;
  const speedOutput = form.querySelector('output');
  function showSpeed() {
    speedOutput.value = speed.value + '×';
    speed.setAttribute('aria-valuetext', speedOutput.value);
  }
  const clampZoom = (value) => Math.max(Number(zoom.min), Math.min(Number(zoom.max), value));
  const surface = document.createElement('canvas');
  let renderer = makeRenderer(surface);
  if (!renderer) throw new Error('WebGL is unavailable');

  const { getModel } = await import(new URL(overview.dataset.modelModule, document.baseURI));
  const cards = new Map([...grid.querySelectorAll('.mechanism-card')].map((card) => {
    const canvas = card.querySelector('canvas');
    const { playback } = getModel(card.dataset.patent);
    return [canvas, {
      playback, view: playbackPerspectives(playback)[0], context: canvas.getContext('2d'),
      yawOffset: 0, pitchOffset: 0, zoomOffset: 0,
    }];
  }));
  const duration = Math.max(...[...cards.values()].map(({ playback }) => playback.duration));
  const visible = new Set();
  const preview = new URLSearchParams(location.search);
  realistic.checked = preview.get('materials') === 'realistic';
  let phase = 0;
  let playing = preview.get('playback') !== 'paused' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastFrame;
  let request;

  function draw(canvas) {
    const { playback, view, context, yawOffset, pitchOffset, zoomOffset } = cards.get(canvas);
    const { clientWidth, clientHeight } = canvas;
    if (!renderer || !clientWidth || !clientHeight) return;
    const [yaw, pitch, scale] = view.camera;
    renderer.mesh(playback.frame(phase * playback.duration, 0), view.focus);
    renderer.draw(yaw + rotation.valueAsNumber + yawOffset,
      Math.max(-89, Math.min(89, pitch + tilt.valueAsNumber + pitchOffset)),
      scale * clampZoom(zoom.valueAsNumber + zoomOffset) / 100, clientWidth, clientHeight, realistic.checked);
    if (canvas.width !== surface.width) canvas.width = surface.width;
    if (canvas.height !== surface.height) canvas.height = surface.height;
    context.drawImage(surface, 0, 0);
  }

  function schedule() {
    if (request === undefined && playing && renderer && !document.hidden) {
      request = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    request = undefined;
    if (lastFrame === undefined || now - lastFrame >= 1000 / 30) {
      const elapsed = lastFrame === undefined ? 0 : (now - lastFrame) / 1000;
      phase = (phase + elapsed * Number(speed.value) / duration) % 1;
      position.valueAsNumber = phase * 100;
      lastFrame = now;
      visible.forEach(draw);
    }
    schedule();
  }

  function stopClock() {
    cancelAnimationFrame(request);
    request = undefined;
    lastFrame = undefined;
  }

  function setPlaying(next) {
    playing = next;
    toggle.textContent = playing ? 'Pause all' : 'Play all';
    stopClock();
    schedule();
  }

  const intersection = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        visible.add(target);
        draw(target);
      } else {
        visible.delete(target);
      }
    }
  });
  const resize = new ResizeObserver((entries) => {
    for (const { target } of entries) if (visible.has(target)) draw(target);
  });
  for (const [canvas, card] of cards) {
    setupFullscreen(canvas.parentElement);
    let drag;
    canvas.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      canvas.focus({ preventScroll: true });
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (drag?.id !== event.pointerId) return;
      card.yawOffset = (card.yawOffset + (event.clientX - drag.x) * .8) % 360;
      const basePitch = card.view.camera[1] + tilt.valueAsNumber;
      const pitch = Math.max(-89, Math.min(89, basePitch + card.pitchOffset));
      card.pitchOffset = Math.max(-89, Math.min(89, pitch + (event.clientY - drag.y) * .65)) - basePitch;
      drag.x = event.clientX;
      drag.y = event.clientY;
      draw(canvas);
    });
    canvas.addEventListener('lostpointercapture', () => { drag = undefined; });
    canvas.addEventListener('wheel', (event) => {
      if (document.activeElement !== canvas || event.ctrlKey || event.metaKey || !event.deltaY) return;
      event.preventDefault();
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 :
        event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? canvas.clientHeight : 1;
      const step = Math.max(1, Math.round(Math.abs(event.deltaY * unit) * .12));
      const current = clampZoom(zoom.valueAsNumber + card.zoomOffset);
      card.zoomOffset = clampZoom(current - Math.sign(event.deltaY) * step) - zoom.valueAsNumber;
      draw(canvas);
    }, { passive: false });
    canvas.hidden = false;
    intersection.observe(canvas);
    resize.observe(canvas);
  }

  toggle.addEventListener('click', () => setPlaying(!playing));
  form.addEventListener('input', ({ target }) => {
    if (target === speed) showSpeed();
    if (target === position) {
      setPlaying(false);
      phase = position.valueAsNumber / 100;
    }
    if (target === size) {
      const widths = { 27: 'max(10rem, (100% - .75rem) / 2)', 28: '100%' };
      const labels = { 27: 'Up to two columns', 28: 'One column' };
      grid.style.setProperty('--mechanism-size', widths[size.value] ?? size.value + 'rem');
      size.setAttribute('aria-valuetext', labels[size.value] ?? size.value + ' rem minimum');
    }
    visible.forEach(draw);
  });
  form.querySelector('.overview-reset').addEventListener('click', () => {
    form.reset();
    showSpeed();
    grid.style.removeProperty('--mechanism-size');
    size.removeAttribute('aria-valuetext');
    phase = 0;
    lastFrame = undefined;
    for (const card of cards.values()) {
      card.yawOffset = 0;
      card.pitchOffset = 0;
      card.zoomOffset = 0;
    }
    visible.forEach(draw);
  });
  document.addEventListener('visibilitychange', () => {
    stopClock();
    schedule();
  });
  surface.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    stopClock();
    renderer = undefined;
    status.textContent = '3D playback is temporarily unavailable.';
    status.hidden = false;
  });
  surface.addEventListener('webglcontextrestored', () => {
    renderer = makeRenderer(surface);
    if (!renderer) return;
    status.hidden = true;
    visible.forEach(draw);
    schedule();
  });
  form.hidden = false;
  setPlaying(playing);
}

const overview = document.querySelector('.mechanism-overview');
if (overview) start(overview).catch((error) => {
  console.error(error);
  const status = overview.querySelector('.overview-status');
  status.textContent = '3D playback could not start. Open a mechanism or patent below.';
  status.hidden = false;
});
