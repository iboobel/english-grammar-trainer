import { describe, expect, it } from 'vitest';
import { decks, exercises, reference, topics } from '../src/lib/content';
import { normalise } from '../src/lib/session';

const unique = (ids: string[]) => new Set(ids).size === ids.length;

describe('exercises', () => {
  it('has 50 exercises with unique ids', () => {
    expect(exercises).toHaveLength(50);
    expect(unique(exercises.map((e) => e.id))).toBe(true);
    expect(unique(exercises.map((e) => e.prompt))).toBe(true);
  });

  it.each(topics.map((t) => t.id))('%s has 5 choice and 5 input exercises', (id) => {
    const own = exercises.filter((e) => e.topicId === id);
    expect(own.filter((e) => e.type === 'choice')).toHaveLength(5);
    expect(own.filter((e) => e.type === 'input')).toHaveLength(5);
  });

  it('splits mixed conditionals evenly between the two directions', () => {
    const directions = exercises.filter((e) => e.topicId === 'mixed').map((e) => e.direction);
    expect(directions.filter((d) => d === 'past-now')).toHaveLength(5);
    expect(directions.filter((d) => d === 'now-past')).toHaveLength(5);
  });

  it.each(exercises.map((e) => [e.id, e] as const))('%s is well formed', (_id, e) => {
    expect(topics.some((t) => t.id === e.topicId)).toBe(true);
    expect(e.prompt.match(/_+/g)).toEqual(['___']);
    expect(e.explanationUk.trim()).not.toBe('');
    expect(e.answers.length).toBeGreaterThan(0);
    expect(unique(e.answers.map(normalise))).toBe(true);
    expect(e.momentsUk.filter((m) => m.trim())).toHaveLength(2);
    expect(e.cues.length).toBeGreaterThan(0);
    for (const cue of e.cues) expect(e.prompt).toContain(cue);

    if (e.type === 'choice') {
      const options = e.options ?? [];
      expect(options).toHaveLength(4);
      expect(unique(options.map(normalise))).toBe(true);
      expect(options.filter((o) => e.answers.includes(o))).toEqual([e.answers[0]]);
    } else {
      expect(e.options).toBeUndefined();
      expect(e.hintUk?.trim()).toBeTruthy();
    }
  });
});

describe('cards and reference', () => {
  it('has unique ids and no empty fields', () => {
    const cards = decks.flatMap((d) => d.cards);
    expect(unique(cards.map((c) => c.id))).toBe(true);
    expect(unique(reference.map((r) => r.id))).toBe(true);
    for (const entry of [...cards, ...reference]) {
      for (const value of Object.values(entry)) expect(value.length).toBeGreaterThan(0);
    }
  });
});
