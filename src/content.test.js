import { describe, expect, it } from 'vitest';
import { facts, highlights, jobs, projects, shipped, skills, usedIn } from './data.js';

const tools = [
  ...new Set([
    ...skills.flatMap((s) => s.items),
    ...projects.flatMap((p) => p.tech),
    ...jobs.flatMap((j) => j.tech),
  ]),
];

describe('the content', () => {
  it('explains every tool that is shown', () => {
    expect(tools.filter((t) => !facts[t])).toEqual([]);
  });
  it('only claims to have used a tool that a project or a job lists', () => {
    expect(Object.keys(facts).filter((t) => facts[t][1] && !usedIn(t).length)).toEqual([]);
  });
  it('says what was done with every tool a project or a job lists', () => {
    expect(Object.keys(facts).filter((t) => !facts[t][1] && usedIn(t).length)).toEqual([]);
  });
  it('gives every project and job its own id', () => {
    const ids = [...projects, ...jobs].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('has figures for every job, and ships only projects that exist', () => {
    for (const j of jobs) expect(highlights[j.id].length).toBeGreaterThan(0);
    for (const id of Object.values(shipped).flat()) expect(projects.some((p) => p.id === id)).toBe(true);
  });
  it('writes job titles with capitals', () => {
    for (const j of jobs) expect(j.role).toMatch(/^[A-Z]\w+( [A-Z]\w+)*$/);
  });
});
