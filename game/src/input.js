// Keyboard and mouse, read the same way by the game loop and by the
// screenshot stager: one shared input state, no hidden globals.
export function createInput(canvas) {
  const input = {
    up: false, down: false, left: false, right: false,
    scanPressed: false, // edge-triggered: consumed by the loop
    launchPressed: false, // edge-triggered: Enter / click to start or restart
    mutePressed: false,
    mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
  };
  const keys = new Set();
  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };
  window.addEventListener('keydown', (e) => {
    if (KEYMAP[e.code]) {
      input[KEYMAP[e.code]] = true;
      keys.add(e.code);
      e.preventDefault();
    }
    if (e.code === 'Space') { input.scanPressed = true; e.preventDefault(); }
    if (e.code === 'Enter') { input.launchPressed = true; }
    if (e.code === 'KeyM') { input.mutePressed = true; }
    if (e.code === 'KeyR') { input.launchPressed = true; }
  });
  window.addEventListener('keyup', (e) => {
    if (KEYMAP[e.code]) {
      keys.delete(e.code);
      // Still held via another key for the same direction? Recompute.
      input[KEYMAP[e.code]] = [...keys].some((k) => KEYMAP[k] === KEYMAP[e.code]);
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = e.clientX - rect.left;
    input.mouse.y = e.clientY - rect.top;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = e.clientX - rect.left;
    input.mouse.y = e.clientY - rect.top;
    input.mouse.clicked = true;
    input.mouse.clickX = input.mouse.x;
    input.mouse.clickY = input.mouse.y;
    input.launchPressed = true;
  });
  return input;
}

export function consumeScan(input) {
  const pressed = input.scanPressed;
  input.scanPressed = false;
  return pressed;
}

export function consumeLaunch(input) {
  const pressed = input.launchPressed;
  input.launchPressed = false;
  input.mouse.clicked = false;
  return pressed;
}
