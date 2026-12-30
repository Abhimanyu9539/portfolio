import { describe, expect, it } from 'vitest';
import { Net, puzzles, seeded } from './net.js';

describe('the neural network', () => {
  it.each(Object.keys(puzzles))('learns %s', (name) => {
    const net = new Net([2, 6, 6, 1], 7);
    const points = puzzles[name](seeded(5), 170);
    let state = net.learn(points, 0.02);
    const before = state.loss;
    for (let i = 0; i < 1500 && state.right < 0.995; i++) state = net.learn(points, 0.02);
    expect(state.loss).toBeLessThan(before / 2);
    expect(state.right).toBeGreaterThan(0.95);
  });
});
