// Both views sample the same clock. The derivative of the integral is smoothstep.
export const duration = 4;
export const fps = 60;
export const trackLength = 120;
export const topSpeed = trackLength / (.5 + 1.4 + .4);
const integral = t => t ** 3 * (1 - t / 2);
const smoothstep = t => t * t * (3 - 2 * t);

export function drive(time) {
  if (time <= .25) return { distance: 0, speed: 0 };
  if (time < 1.25) {
    const t = time - .25;
    return { distance: topSpeed * integral(t), speed: smoothstep(t) };
  }
  if (time <= 2.65) return { distance: topSpeed * (time - .75), speed: 1 };
  if (time < 3.45) {
    const t = (3.45 - time) / .8;
    return { distance: trackLength - topSpeed * .8 * integral(t), speed: smoothstep(t) };
  }
  return { distance: trackLength, speed: 0 };
}

// A skid extends the same braking curve in time. Its integral adds exactly
// half the top speed times the additional braking time to the run.
export const brakeStart = 2.65;
export const extraTime = amount => .2 * amount;
export const extraDistance = amount => topSpeed * extraTime(amount) / 2;
export function withSkid(time, amount) {
  if (!amount || time <= brakeStart) return drive(time);
  const scale = 1 + extraTime(amount) / .8;
  const brake = drive(brakeStart);
  const sample = drive(brakeStart + (time - brakeStart) / scale);
  return {
    speed: sample.speed,
    distance: brake.distance + (sample.distance - brake.distance) * scale
  };
}
