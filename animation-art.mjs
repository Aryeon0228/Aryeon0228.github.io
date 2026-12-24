// The courier is drawn at the origin in a 100 × 86 box. The face can turn
// independently of its silhouette for the volume and secondary-action studies.
const tau = Math.PI * 2;
export function ellipse(ctx, x, y, a, b, color, angle = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, a, b, angle, 0, tau);
  ctx.fill();
}

export function courier(ctx, {blink = 0, turn = .58, gaze = 0, smile = 0, volume = 1, plain = 0} = {}) {
  ctx.save();
  const box = (x, y, w, h, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  const gradient = (a, b, ...colors) => {
    const g = ctx.createLinearGradient(0, a, 0, b);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  };
  const white = gradient(-43, 42, '#fffef2', '#fff9e8', '#e7eef1', '#bed0e4', '#829bbe');
  const ink = '#10223e';
  const glass = gradient(-28, 27, '#345270', '#162b49', '#0c1c38', '#183454');
  const orange = gradient(-18, 16, '#ffca74', '#ff8a43', '#e9532c');
  box(-50, -43, 100, 86, 34 - 21 * plain, ink);
  box(-47, -40, 94, 80, 31 - 21 * plain, '#f5f2e7');
  ctx.globalAlpha *= volume;
  box(-47, -40, 94, 80, 31 - 21 * plain, white);
  ctx.restore();
  ctx.save();
  const side = turn * volume;
  const fx = 14 * turn;
  const fw = 78 - 15 * Math.abs(side);
  const visor = 22 - plain * 13;
  ctx.save();
  ctx.translate(fx, 0);
  box(-fw / 2 - 2, -27, fw + 4, 56, visor + 2, '#f9ffff');
  box(-fw / 2, -27, fw, 54, visor, ink);
  box(-fw / 2 + 2, -25, fw - 4, 50, visor - 1, glass);
  ctx.save();
  ctx.globalAlpha *= volume;
  box(-fw / 2 + 10, -22, fw * .42, 3, 1.5, '#6989a1');
  ctx.restore();
  for (const dir of [-1, 1]) {
    const x = dir * fw * .195 + side * 4 + gaze * 5;
    const y = 1 - Math.abs(gaze) * 3;
    const h = (18 - 7 * plain) * (1 - blink) + 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1 - Math.max(0, dir * side) * .34, 1);
    ctx.shadowColor = '#26f3fc';
    ctx.shadowBlur = 6;
    if (smile > 0) {
      ctx.beginPath();
      ctx.moveTo(-6, 3);
      ctx.quadraticCurveTo(0, 3 - 17 * smile, 6, 3);
      ctx.strokeStyle = '#8ffffb';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    } else {
      box(-4.5, -h / 2, 9, h, 5, '#87ffff');
    }
    ctx.restore();
  }
  ctx.restore();
  const dir = turn < 0 ? 1 : -1;
  ctx.save();
  ctx.scale(dir, 1);
  ctx.globalAlpha *= Math.min(1, Math.abs(turn) * 4) * (1 - plain);
  const ear = 46 - 10 * Math.abs(side);
  box(ear - 10, -15, 18, 32, 8, ink);
  box(ear - 8, -13, 15, 27, 7, orange);
  box(ear - 5, -8, 3, 14, 1.5, '#ffdda3');
  ctx.restore();
  ctx.save();
  ctx.globalAlpha *= 1 - plain;
  box(fx - 8, 32, 16, 3, 1.5, '#6d89aa');
  ctx.restore();
  ctx.restore();
}
