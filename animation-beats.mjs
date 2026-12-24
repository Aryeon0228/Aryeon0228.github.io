// The first and second beats are far enough apart to accommodate signed
// offsets in either direction without clipping the start or end of a loop.
export const firstBeat = 60;
export const returnBeat = 160;
export const maxShift = 24;
export const maxLength = 48;
export const defaultLengths = Object.freeze({gaze:6, blink:16, head:24, shoulders:24});

export function sampleEase(t, kind='smooth') {
  const p = Math.max(0, Math.min(1, t));
  switch (kind) {
    case 'linear': return p;
    case 'in': return p ** 3;
    case 'out': return 1 - (1-p) ** 3;
    case 'strong': return p < .5 ? 4 * p ** 3 : 1 - 4 * (1-p) ** 3;
    default: return p * p * (3 - 2 * p);
  }
}

export function ease(t) {
  return sampleEase(t);
}

export function beat(frame, shift, duration, kind) {
  return sampleEase((frame - firstBeat - shift) / duration,kind) -
    sampleEase((frame - returnBeat - shift) / duration,kind);
}

export function blinkAt(frame, shift, length = defaultLengths.blink, kind) {
  // Ease the close and open separately so the 5:3:8 timing stays fixed.
  // Even the two-frame blink is completely closed on its middle frame.
  const blink = n => {
    const t = n * 16 / length;
    return sampleEase(t / 5,kind) - sampleEase((t - 8) / 8,kind);
  };
  return blink(frame - firstBeat - shift) + blink(frame - returnBeat - shift);
}

export function breathAt(frame, shift) {
  return ease((frame - firstBeat - shift) / 46) -
    ease((frame - returnBeat - shift) / 32);
}

// The midpoint of two eased transitions exposes the offset in either direction.
// A blink is a pulse: show the earlier eyelids closing instead of the midpoint.
export function comparisonFrame(lesson, shift) {
  if (lesson.id === 'blink') return firstBeat + Math.min(0, shift) + (Math.abs(shift) <= 3 ? 3 : 5);
  return firstBeat + Math.round((lesson.span + shift) / 2);
}

export function cueList(id, anchor, part, shift) {
  const cues = [{part:anchor, frame:firstBeat}, {part, frame:firstBeat + shift}];
  if (id === 'turn') cues.push({part:'고개', frame:firstBeat + Math.round(shift / 2)});
  if (id === 'grip') {
    cues.push({part:'중지', frame:firstBeat + Math.round(shift / 3)});
    cues.push({part:'약지', frame:firstBeat + Math.round(2 * shift / 3)});
  }
  return cues.sort((a,b) => a.frame - b.frame);
}
