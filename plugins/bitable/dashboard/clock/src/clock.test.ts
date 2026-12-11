import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, formatClock, nextTickDelay, normalizeConfig } from './clock.ts';

test('matches the required Chinese format including full-width colons', () => {
  assert.equal(formatClock(new Date('2026-10-11T04:12:00Z')), '2026年10月11日 12：12：00');
});
test('Beijing midnight uses 00 and rolls the date and year correctly', () => {
  assert.equal(formatClock(new Date('2026-12-31T15:59:59Z')), '2026年12月31日 23：59：59');
  assert.equal(formatClock(new Date('2026-12-31T16:00:00Z')), '2027年01月01日 00：00：00');
});
test('leap day and single digit components retain zero padding', () => {
  assert.equal(formatClock(new Date('2028-02-28T17:02:03Z')), '2028年02月29日 01：02：03');
});
test('schedule realigns to the next wall-clock second after a delayed callback', () => {
  assert.equal(nextTickDelay(999), 1);
  assert.equal(nextTickDelay(1000), 1000);
  assert.equal(nextTickDelay(45678), 322);
});
test('invalid saved config falls back safely, retaining explicit false and empty title', () => {
  assert.deepEqual(normalizeConfig(null), defaults);
  assert.deepEqual(normalizeConfig({ theme: 'invalid', scale: -1, showTitle: 'false' }), defaults);
  assert.equal(normalizeConfig({ showTitle: false }).showTitle, false);
  assert.equal(normalizeConfig({ title: '<script>text</script>' }).title, '<script>text</script>');
  assert.equal(normalizeConfig({ title: 'a'.repeat(50) }).title.length, 40);
});
