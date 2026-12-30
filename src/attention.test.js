import { describe, expect, it } from 'vitest';
import { attention, endings, heads, sentence } from './attention.js';

const strongest = (row, list) => list[row.indexOf(Math.max(...row))];

describe('attention', () => {
  it('gives every word shares that add up to one', () => {
    for (const end of endings)
      for (const head of Object.keys(heads))
        for (const row of attention(sentence(end), head))
          expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });
  it('changes what "it" stands for with the last word', () => {
    for (const [end, meant] of [
      ['clumsy', 'robot'],
      ['slippery', 'cup'],
    ]) {
      const list = sentence(end),
        row = attention(list, 'Meaning')[list.indexOf('it')];
      expect(strongest(row, list)).toBe(meant);
      expect(Math.max(...row)).toBeGreaterThan(0.6);
    }
  });
  it('reads the grammar', () => {
    const list = sentence('clumsy'),
      map = attention(list, 'Grammar');
    expect(strongest(map[0], list)).toBe('robot');
    expect(strongest(map[3], list)).toBe('cup');
    expect(strongest(map[list.indexOf('it')], list)).toBe('was');
  });
  it('has a head that looks close by', () => {
    const list = sentence('clumsy');
    attention(list, 'Neighbours').forEach((row, i) => {
      const near = row.filter((_, j) => Math.abs(i - j) < 2).reduce((a, b) => a + b, 0);
      expect(near).toBeGreaterThan(0.6);
    });
  });
});
