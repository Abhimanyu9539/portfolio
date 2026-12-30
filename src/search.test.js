import { describe, expect, it } from 'vitest';
import { jobs, projects } from './data.js';
import { passages, questions, search } from './search.js';

const top = (q) => search(q).hits[0]?.text ?? '';

describe('asking the robot', () => {
  it.each([
    ['what llm projects have you built', /support desk/],
    ['machine learning experience', /95% accuracy/],
    ['is he any good at data science?', /Data Scientist at AM\/NS/],
    ['how do you test your ai', /200 test cases|DeepEval/],
    ['is my data private', /hidden|Private|Ollama/],
    ['what runs locally', /Ollama/],
    ['tell me about select ai', /SQL/],
    ['resolvr', /complaint/],
    ['does the document portal use openrouter', /Only the public demo uses OpenRouter/],
    ['cms project', /complaint|department/],
    ['how many years of experience', /Over five/],
    ['where did you study', /Diploma|B\.Tech/],
    ['aws certified', /AWS/],
    ['are you available for hire', /74994 12049.*jobsforabhi1/],
    ['what is his phone number', /74994 12049/],
    ['kubernetes', /EKS/],
    ['vector databases', /Qdrant|Pinecone/],
  ])('answers "%s"', (question, answer) => {
    expect(top(question)).toMatch(answer);
  });
  it('admits it when nothing matches', () => {
    expect(search('do you like football').hits).toEqual([]);
  });
  it('gives each suggested question its own answer', () => {
    for (const f of questions) expect(top(f.q)).toBe(f.a);
  });
  it('only points at sources that are on the page', () => {
    const there = new Set([...projects, ...jobs].map((x) => x.id).concat('skills', 'education', 'contact'));
    for (const p of passages) for (const id of [p.to].flat()) expect(there).toContain(id);
  });
});

describe('Accenture', () => {
  it('was dashboards and analytics, and never comes up for machine learning', () => {
    for (const q of ['machine learning experience', 'do you know deep learning', 'can you do data science']) {
      const { text, to } = search(q).hits[0];
      expect(text).not.toMatch(/Accenture/);
      expect([to].flat()).not.toContain('accenture');
    }
    expect(search('what did you do at accenture').hits[0].text).toMatch(/Power BI|Analyst|business/);
  });
});
