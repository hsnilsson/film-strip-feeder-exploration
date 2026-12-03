export function setupFullscreen(viewport) {
  const button = viewport.querySelector('.model-fullscreen');
  const expanded = () => document.fullscreenElement === viewport || viewport.classList.contains('is-expanded');

  function updateButton() {
    const label = expanded() ? 'Exit fullscreen' : 'Enter fullscreen';
    button.textContent = expanded() ? '×' : '⛶';
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  button.addEventListener('click', async () => {
    if (document.fullscreenElement === viewport) {
      await document.exitFullscreen();
    } else if (expanded()) {
      viewport.classList.remove('is-expanded');
    } else {
      try {
        await viewport.requestFullscreen();
      } catch {
        viewport.classList.add('is-expanded');
      }
    }
    updateButton();
  });
  viewport.addEventListener('fullscreenchange', updateButton);
  viewport.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && viewport.classList.contains('is-expanded')) {
      viewport.classList.remove('is-expanded');
      updateButton();
      button.focus({ preventScroll: true });
    }
  });
  button.hidden = false;
}
