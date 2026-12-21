import test from 'node:test';
import assert from 'node:assert/strict';
import {buttonInk, proximityColor} from '../uiux-perception.mjs';

for (const rows of [false, true]) {
  test(`proximity along ${rows ? 'rows' : 'columns'} keeps the same colors when pairs split`, () => {
    // Each position colors one entire row or column of the 6 × 4 grid.
    const length = rows ? 4 : 6;
    const colors = mode => Array.from({length}, (_, i) => proximityColor(mode, i, rows));
    const single = colors('single');
    const grouped = colors('grouped');
    const interleaved = colors('interleaved');

    assert.ok(single.every(color => color && color === single[0]));
    assert.ok(grouped.every(Boolean));
    assert.equal(new Set(grouped).size, length / 2);
    assert.deepEqual([...interleaved].sort(), [...grouped].sort());
    for (let i = 0; i < length; i += 2) {
      assert.equal(grouped[i], grouped[i + 1]);
      assert.notEqual(interleaved[i], interleaved[i + 1]);
    }
  });
}

test('button ink uses the higher contrast color on dark, light and saturated backgrounds', () => {
  assert.equal(buttonInk('#333333'), '#ffffff');
  assert.equal(buttonInk('#d9d9d9'), '#000000');
  assert.equal(buttonInk('#78e3c6'), '#000000');
  assert.equal(buttonInk('#0000ff'), '#ffffff');
  assert.equal(buttonInk('#00ff00'), '#000000');
});

test('button ink switches between adjacent grays at the contrast crossover', () => {
  assert.equal(buttonInk('#757575'), '#ffffff');
  assert.equal(buttonInk('#767676'), '#000000');
});
