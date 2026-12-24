// The first and second beats are far enough apart to accommodate signed
// offsets in either direction without clipping the start or end of a loop.
export const firstBeat = 60;
export const returnBeat = 160;
export const maxShift = 24;
export const maxLength = 48;
export const defaultLengths = Object.freeze({gaze:6, blink:16, head:24, shoulders:24});

export function ease(t) {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

export function beat(frame, shift, duration) {
  return ease((frame - firstBeat - shift) / duration) -
    ease((frame - returnBeat - shift) / duration);
}

export function blinkAt(frame, shift, length = defaultLengths.blink) {
  // Scale the 5-frame close, 3-frame hold and 8-frame opening together.
  // Even the two-frame blink is completely closed on its middle frame.
  const blink = n => {
    const t = n * 16 / length;
    return ease(t / 5) - ease((t - 8) / 8);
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
