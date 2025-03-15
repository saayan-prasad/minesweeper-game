import test from 'node:test';
import assert from 'node:assert/strict';
import { Stopwatch, formatSeconds } from '../src/timer.js';

function fakeStopwatch() {
  let time = 0;
  return { stopwatch: new Stopwatch(() => time), advance: (ms) => { time += ms; } };
}

test('a stopwatch reads zero until it starts', () => {
  const { stopwatch, advance } = fakeStopwatch();
  advance(5000);
  assert.equal(stopwatch.elapsedMs(), 0);
  assert.equal(stopwatch.running, false);
});

test('a stopwatch counts from start to stop', () => {
  const { stopwatch, advance } = fakeStopwatch();
  stopwatch.start();
  advance(1200);
  assert.equal(stopwatch.running, true);
  assert.equal(stopwatch.elapsedMs(), 1200);
  stopwatch.stop();
  advance(9000);
  assert.equal(stopwatch.running, false);
  assert.equal(stopwatch.elapsedMs(), 1200);
});

test('starting again does not reset a stopwatch', () => {
  const { stopwatch, advance } = fakeStopwatch();
  stopwatch.start();
  advance(1000);
  stopwatch.start();
  advance(1000);
  assert.equal(stopwatch.elapsedMs(), 2000);
  stopwatch.stop();
  stopwatch.start();
  advance(1000);
  assert.equal(stopwatch.elapsedMs(), 2000);
});

test('times show as three digits of whole seconds, up to 999', () => {
  assert.equal(formatSeconds(0), '000');
  assert.equal(formatSeconds(999), '000');
  assert.equal(formatSeconds(42_700), '042');
  assert.equal(formatSeconds(999_999), '999');
  assert.equal(formatSeconds(5_000_000), '999');
});
