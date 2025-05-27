import test from 'node:test';
import assert from 'node:assert/strict';
import { Stopwatch, formatTime, formatFinishTime } from '../src/timer.js';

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

test('times show as minutes and seconds, up to 99:59', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(999), '0:00');
  assert.equal(formatTime(42_700), '0:42');
  assert.equal(formatTime(69_000), '1:09');
  assert.equal(formatTime(600_000), '10:00');
  assert.equal(formatTime(5_999_999), '99:59');
  assert.equal(formatTime(50_000_000), '99:59');
});

test('finishing times show tenths, in minutes after the first minute', () => {
  assert.equal(formatFinishTime(0), '0.0 seconds');
  assert.equal(formatFinishTime(42_380), '42.3 seconds');
  assert.equal(formatFinishTime(59_990), '59.9 seconds');
  assert.equal(formatFinishTime(60_000), '1:00.0');
  assert.equal(formatFinishTime(69_420), '1:09.4');
});
