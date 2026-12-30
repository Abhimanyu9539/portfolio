import { expect, it } from 'vitest';
import { Net, seeded, spiral } from './net.js';

it('the network learns to tell the two arms of the spiral apart', () => {
  const net = new Net([2, 6, 6, 1], 7);
  const points = spiral(seeded(5), 170);
  let state = net.learn(points, 0.02);
  const before = state.loss;
  for (let i = 0; i < 1500 && state.right < 0.995; i++) state = net.learn(points, 0.02);
  expect(state.loss).toBeLessThan(before / 2);
  expect(state.right).toBeGreaterThan(0.95);
});
