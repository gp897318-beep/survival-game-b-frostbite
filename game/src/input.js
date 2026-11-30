// Frostbite Ridge — keyboard + mouse input. Tracks held keys and fires
// one-shot actions (gather, build, craft, swing, eat, pause) once per press.
export function createInput() {
  const keys = {};
  const pressed = new Set();
  const handlers = { key: [], click: [] };
  function onKey(e, down) {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    keys[k] = down;
    if (down && !e.repeat) { pressed.add(k); handlers.key.forEach((f) => f(k)); }
    if (!down) pressed.delete(k);
  }
  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));
  return {
    keys,
    onKeyPress(fn) { handlers.key.push(fn); },
    onClick(fn) { handlers.click.push(fn); },
    attachClick(el) { el.addEventListener('click', (e) => handlers.click.forEach((f) => f(e))); },
  };
}
