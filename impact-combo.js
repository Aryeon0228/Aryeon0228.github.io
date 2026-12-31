// Free-play HUD. All motion uses the hit clock, independently of the camera and physics.
(() => {
  'use strict';

  const tiers = [
    // Starting count, number, lettering, rim, shadow
    { at: 2,  hot: '#86f6ff', base: '#41c7ff', edge: '#137edc', shade: '#072043' },
    { at: 3,  hot: '#ffe397', base: '#ffac4c', edge: '#f46620', shade: '#401609' },
    { at: 5,  hot: '#fff779', base: '#ffd143', edge: '#ff8b18', shade: '#481804' },
    { at: 10, hot: '#ffeb87', base: '#ff9063', edge: '#ff4054', shade: '#4e1023' },
    { at: 20, hot: '#ffe14b', base: '#7efffa', edge: '#20b8ff', shade: '#072657' }
  ];
  const unit = x => Math.max(0, Math.min(1, x));
  const easeOut = x => 1 - (1 - unit(x)) ** 3;
  const font = size => '600 ' + size + 'px "IBM Plex Sans KR", "IBM Plex Sans", sans-serif';

  function star(ctx, x, y, radius, color) {
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      ctx.quadraticCurveTo(x, y, x + dx * radius, y + dy * radius);
    }
    ctx.fillStyle = color;
    ctx.fill();
  }

  function glow(ctx, color, opacity) {
    ctx.save();
    ctx.globalAlpha *= opacity;
    ctx.scale(1, .32);
    const light = ctx.createRadialGradient(0, 0, 12, 0, 0, 144);
    light.addColorStop(0, color);
    light.addColorStop(.58, color + '99');
    light.addColorStop(1, color + '00');
    ctx.fillStyle = light;
    ctx.fillRect(-144, -144, 288, 288);
    ctx.restore();
  }

  // Short, tapered sparks. Vary the spread by count without touching the game's seeded random stream.
  function sparks(ctx, tier, count, age, palette) {
    const time = unit(age / .22);
    if (time === 1) return;
    const progress = easeOut(time);
    const rays = 2 + tier + (count >= tiers[tier].at + tier ? 1 : 0);
    ctx.save();
    ctx.globalAlpha *= 1 - time * time;
    for (const sign of [-1, 1]) {
      for (let i = 0; i < rays; i++) {
        const offset = (count * 7 + i * 13 + sign * 3) % 17 / 17;
        const angle = -.98 + 1.6 * (i + offset * .5) / rays;
        const reach = 45 + progress * (42 + tier * 12 + offset * 20);
        const x = sign * (26 + reach * Math.cos(angle));
        const y = -2 + reach * .52 * Math.sin(angle);
        const length = (13 + 16 * offset) * (1 - time);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - sign * length * .27, y + 2.4);
        ctx.lineTo(x - sign * length * 1.3, y - length * .76 * Math.sin(angle));
        ctx.lineTo(x - sign * length * .33, y - 2.4);
        ctx.closePath();
        ctx.fillStyle = [palette.edge, palette.hot, '#fffde2'][i % 3];
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // The milestone wave is allowed to finish even when automatic fire has already landed another hit.
  function wave(ctx, age, color, tilt) {
    if (age < 0 || age >= .46) return;
    const t = age / .46;
    const radius = 44 + 112 * easeOut(t);
    ctx.save();
    ctx.globalAlpha *= (1 - t) ** 2;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4 - 3 * t;
    ctx.beginPath();
    ctx.ellipse(0, -3, radius, radius * .26, tilt, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  // Gold flecks arc over the wings at the start of each top-tier wave.
  function shower(ctx, age, palette) {
    if (age >= .58) return;
    const t = age / .58;
    ctx.save();
    ctx.globalAlpha *= 1 - t * t;
    for (let i = 0; i < 14; i++) {
      const x = (i - 6.5) * (8 + 16 * easeOut(t));
      const y = -10 - (74 + i * 37 % 93) * t + 142 * t * t;
      const radius = (i % 3 === 0 ? 7 : 4) * (1 - t);
      star(ctx, x, y, radius, i % 2 ? palette.hot : '#fff');
    }
    ctx.restore();
  }

  function lettering(ctx, text, size, x, color, palette) {
    ctx.font = font(size);
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#0a0c14';
    ctx.strokeText(text, x, 17);
    ctx.lineWidth = 6;
    ctx.strokeStyle = palette.edge;
    ctx.strokeText(text, x, 16);
    ctx.lineWidth = 5;
    ctx.strokeStyle = palette.shade;
    ctx.strokeText(text, x, 13);
    const fill = ctx.createLinearGradient(0, 13 - size * .66, 0, 13);
    fill.addColorStop(0, '#fff');
    fill.addColorStop(.54, color);
    fill.addColorStop(1, color);
    ctx.lineWidth = size * .035;
    ctx.strokeStyle = ctx.fillStyle = fill;
    ctx.strokeText(text, x, 13);
    ctx.fillText(text, x, 13);
  }

  window.drawImpactCombo = (ctx, {count, text, age, waveAge, remaining, reduced, x, y, scale}) => {
    let tier = 0;
    while (tier + 1 < tiers.length && count >= tiers[tier + 1].at) tier++;
    const palette = tiers[tier];
    const digits = String(count);
    const suffix = text.slice(digits.length);
    const kick = reduced ? 0 : Math.exp(-age * 14) * Math.sin(36 * age + .27);
    const peak = tier === 4;
    const intensity = .84 + tier * .055;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = unit(remaining / .2);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (!reduced) {
      ctx.save();
      // On compact phones the outer rays compress before the type has to shrink.
      const spread = Math.min(1, (x - 2) / (scale * 178));
      ctx.scale(spread, Math.min(1, (y - 2) / (scale * 68)));
      if (tier >= 1) {
        glow(ctx, palette.edge, .1 * tier + .26 * (1 - unit(age / .22)));
        sparks(ctx, tier, count, age, palette);
      }
      if (tier >= 3) {
        wave(ctx, waveAge, palette.edge, -.10);
        if (peak) {
          wave(ctx, waveAge - .08, palette.hot, .08);
          shower(ctx, waveAge, palette);
        }
      }
      if (tier >= 2) {
        const glint = 1 - unit(age / .35);
        star(ctx, -41, -27, 4 + 6 * glint, '#fff');
        for (const sign of [-1, 1]) {
          const dx = sign * (tier * 7 + 69 + 10 * (1 - glint));
          star(ctx, dx, sign * -6 - 4, 6 + 9 * glint, palette.hot);
          star(ctx, dx, sign * -6 - 4, 3 + 5 * glint, '#fff');
          if (tier >= 3) star(ctx, dx + 12 * sign, 10 - sign * 6, 3 + 5 * glint, '#fff');
        }
      }
      if (peak) {
        // A gold crest framed by two ice-blue speed trails.
        for (const sign of [-1, 1]) {
          ctx.save();
          ctx.scale(sign, 1);
          const wing = ctx.createLinearGradient(55, 0, 129, 0);
          wing.addColorStop(0, '#126be0');
          wing.addColorStop(.8, palette.base);
          wing.addColorStop(1, '#fff');
          ctx.fillStyle = wing;
          ctx.beginPath();
          ctx.moveTo(49, 16); ctx.lineTo(124, -21); ctx.lineTo(91, 4);
          ctx.lineTo(115, 1); ctx.lineTo(73, 19); ctx.fill();
          ctx.restore();
        }
        star(ctx, 0, -25 - 6 * kick, 13 + 5 * kick, palette.hot);
        star(ctx, 0, -25 - 6 * kick, 6, '#fff');
      }
      ctx.restore();
    }

    // Size the number separately. Even a long streak fits inside the same safe area.
    ctx.font = font(54);
    const numberWidth = ctx.measureText(digits).width;
    ctx.font = font(32);
    const width = numberWidth + 2 + ctx.measureText(suffix).width;
    const size = Math.min(intensity, 175 / width) * (1 + .23 * kick);
    ctx.scale(size, size);
    ctx.transform(1, -.045, -.2, 1, 0, 0);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    lettering(ctx, digits, 54, -width / 2, palette.hot, palette);
    lettering(ctx, suffix, 32, -width / 2 + numberWidth + 2, palette.base, palette);
    ctx.restore();
  };
})();
