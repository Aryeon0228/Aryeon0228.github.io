export const SIZE = 32;
const arrows = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1]
};

function clamp(value) {
  return Math.max(0, Math.min(SIZE - 1, value));
}

export function setupDrawing(canvas, colorInput, eraserButton) {
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext('2d');
  const image = context.createImageData(SIZE, SIZE);
  let cursor = { x: 0, y: 0 };
  let pointer = null;
  let previous = null;

  function setEraser(active) {
    eraserButton.setAttribute('aria-pressed', String(active));
  }
  setEraser(false);
  eraserButton.addEventListener('click', () => {
    setEraser(eraserButton.getAttribute('aria-pressed') !== 'true');
  });
  colorInput.addEventListener('click', () => setEraser(false));
  colorInput.addEventListener('input', () => setEraser(false));

  function draw(showCursor = false) {
    context.putImageData(image, 0, 0);
    if (!showCursor) return;
    // Keep the keyboard marker out of the saved drawing.
    context.fillStyle = '#000';
    context.fillRect(cursor.x - 2, cursor.y - 2, 5, 5);
    context.fillStyle = '#fff';
    context.fillRect(cursor.x - 1, cursor.y - 1, 3, 3);
    context.putImageData(image, 0, 0, cursor.x, cursor.y, 1, 1);
  }

  function paint(point) {
    const erasing = eraserButton.getAttribute('aria-pressed') === 'true';
    const rgb = parseInt(colorInput.value.slice(1), 16);
    const from = previous || point;
    const dx = point.x - from.x;
    const dy = point.y - from.y;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    for (let i = 1; i <= steps; i++) {
      const x = from.x + Math.round(dx * i / steps);
      const y = from.y + Math.round(dy * i / steps);
      const offset = (y * SIZE + x) * 4;
      image.data[offset] = rgb >> 16;
      image.data[offset + 1] = (rgb >> 8) & 255;
      image.data[offset + 2] = rgb & 255;
      image.data[offset + 3] = erasing ? 0 : 255;
    }
  }

  function stroke(event) {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) * SIZE / rect.width);
    const y = Math.floor((event.clientY - rect.top) * SIZE / rect.height);
    const inside = x === clamp(x) && y === clamp(y);
    if (!inside && !previous) return;
    cursor = { x: clamp(x), y: clamp(y) };
    paint(cursor);
    previous = inside ? cursor : null;
    draw();
  }

  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointer !== null) return;
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    stroke(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerId === pointer) stroke(event);
  });
  function endStroke(event) {
    if (pointer !== event.pointerId) return;
    if (event.type === 'pointerup') stroke(event);
    pointer = null;
    previous = null;
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, endStroke);
  }

  canvas.addEventListener('focus', () => draw(canvas.matches(':focus-visible') && pointer === null));
  canvas.addEventListener('blur', () => draw());
  canvas.addEventListener('keydown', event => {
    if (pointer !== null || event.ctrlKey || event.altKey || event.metaKey) return;
    if (Object.hasOwn(arrows, event.key)) {
      const [dx, dy] = arrows[event.key];
      cursor = { x: clamp(cursor.x + dx), y: clamp(cursor.y + dy) };
    } else if (event.key === ' ' || event.key === 'Enter') {
      paint(cursor);
    } else {
      return;
    }
    event.preventDefault();
    draw(true);
  });

  function clear() {
    pointer = null;
    previous = null;
    cursor = { x: 0, y: 0 };
    setEraser(false);
    image.data.fill(0);
    draw();
  }

  function pixels() {
    // The marker distinguishes full RGB drawings from legacy 8×8 index lists.
    const result = [-1];
    let empty = true;
    for (let i = 0; i < image.data.length; i += 4) {
      if (!image.data[i + 3]) {
        result.push(0);
        continue;
      }
      empty = false;
      const rgb = (image.data[i] << 16) | (image.data[i + 1] << 8) | image.data[i + 2];
      result.push(rgb + 1);
    }
    return empty ? [] : result;
  }

  return { clear, pixels };
}
