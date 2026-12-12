// Juice: floating damage numbers, hit flashes, screen shake, spray bursts.
export function floatText(stage, anchorEl, text, cls = '', persist = false) {
  if (!stage || !anchorEl) return;
  const stageRect = stage.getBoundingClientRect();
  const rect = anchorEl.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = `float-text ${cls}`;
  el.textContent = text;
  el.style.left = `${rect.left - stageRect.left + rect.width / 2 + (Math.random() * 36 - 18)}px`;
  el.style.top = `${rect.top - stageRect.top + rect.height * 0.28}px`;
  stage.appendChild(el);
  if (!persist) setTimeout(() => el.remove(), 1150);
}

export function burst(stage, anchorEl, glyph = '✦', count = 10) {
  if (!stage || !anchorEl) return;
  const stageRect = stage.getBoundingClientRect();
  const rect = anchorEl.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'burst-particle';
    el.textContent = glyph;
    el.style.left = `${rect.left - stageRect.left + rect.width / 2}px`;
    el.style.top = `${rect.top - stageRect.top + rect.height / 2}px`;
    el.style.setProperty('--dx', `${Math.random() * 190 - 95}px`);
    el.style.setProperty('--dy', `${Math.random() * -150 - 20}px`);
    stage.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }
}

export function shake(stage, big = false) {
  if (!stage) return;
  stage.classList.remove('shake', 'shake-big');
  void stage.offsetWidth; // restart the animation
  stage.classList.add(big ? 'shake-big' : 'shake');
  setTimeout(() => stage.classList.remove('shake', 'shake-big'), 480);
}

export function flash(el, cls = 'hit-flash') {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 420);
}
