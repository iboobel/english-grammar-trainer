import { describe, expect, it } from 'vitest';
import { exerciseById, exercises, topics } from '../src/lib/content';
import {
  activeSession, advance, createSession, emptyProgress, isCorrect, normalise, percent, submitAnswer, summarise,
} from '../src/lib/session';
import type { Progress, Session } from '../src/lib/types';

const topicOf = (id: string) => exerciseById.get(id)!.topicId;
const current = (p: Progress) => exerciseById.get(p.session!.items[p.session!.index]!.exerciseId)!;
const answer = (p: Progress, right: boolean) => submitAnswer(p, right ? current(p).answers[0]! : 'nope');
const run = (p: Progress, session: Session, results: boolean[]) =>
  results.reduce<Progress>((acc, right) => advance(answer(acc, right)), { ...p, session });

describe('answer checking', () => {
  const regret = exerciseById.get('regret-001')!;

  it('normalises spaces, case and apostrophes', () => {
    expect(normalise('  Should’ve   CHECKED ')).toBe("should've checked");
    expect(isCorrect(regret, ' SHOULD  have checked ')).toBe(true);
    expect(isCorrect(regret, 'should’ve checked')).toBe(true);
  });

  it('rejects should of, near misses and unlisted forms', () => {
    for (const wrong of ['should of checked', 'should have check', 'should havechecked', 'checked']) {
      expect(isCorrect(regret, wrong)).toBe(false);
    }
  });
});

describe('session selection', () => {
  it('takes all 10 exercises of a topic without repeats', () => {
    const s = createSession({ mode: 'topic', topicId: 'third' }, [])!;
    expect(new Set(s.items.map((i) => i.exerciseId)).size).toBe(10);
    expect(s.items.every((i) => topicOf(i.exerciseId) === 'third')).toBe(true);
  });

  it('takes 2 exercises per topic in a mixed session, every time', () => {
    for (let n = 0; n < 50; n++) {
      const ids = createSession({ mode: 'mixed' }, [])!.items.map((i) => i.exerciseId);
      expect(new Set(ids).size).toBe(10);
      for (const t of topics) expect(ids.filter((id) => topicOf(id) === t.id)).toHaveLength(2);
    }
  });

  it('keeps the same options after shuffling them', () => {
    for (const item of createSession({ mode: 'mixed' }, [])!.items) {
      expect([...(item.options ?? [])].sort()).toEqual([...(exerciseById.get(item.exerciseId)!.options ?? [])].sort());
    }
  });

  it('repeats the 10 oldest mistakes, or nothing when there are none', () => {
    const queue = exercises.slice(0, 13).map((e) => e.id);
    expect(createSession({ mode: 'mistakes' }, queue)!.items.map((i) => i.exerciseId)).toEqual(queue.slice(0, 10));
    expect(createSession({ mode: 'mistakes' }, queue.slice(0, 3))!.items).toHaveLength(3);
    expect(createSession({ mode: 'mistakes' }, [])).toBeNull();
  });
});

describe('progress', () => {
  it('moves a repeated mistake to the end and removes a corrected one', () => {
    const ids = ['second-001', 'second-002', 'second-003'];
    const session = createSession({ mode: 'retry', ids }, [])!;
    const p = run({ ...emptyProgress(), mistakes: ids }, session, [false, true]);
    expect(p.mistakes).toEqual(['second-003', 'second-001']);
  });

  it('leaves the running session untouched when the queue changes', () => {
    const ids = ['second-001', 'second-002'];
    const session = createSession({ mode: 'mistakes' }, ids)!;
    const p = run({ ...emptyProgress(), mistakes: ids }, session, [true]);
    expect(p.mistakes).toEqual(['second-002']);
    expect(p.session!.items).toEqual(session.items);
  });

  it('counts a repeated click once and ignores blank answers', () => {
    const start = { ...emptyProgress(), session: createSession({ mode: 'topic', topicId: 'second' }, [])! };
    expect(submitAnswer(start, '   ')).toBe(start);
    const once = answer(start, true);
    expect(submitAnswer(once, 'had')).toBe(once);
    expect(once.stats.second).toEqual({ attempts: 1, correct: 1 });
    expect(advance(start)).toBe(start);
  });

  it('gives 80% for 8 of 10, then 10 of 12 once both mistakes are fixed', () => {
    let p = run(emptyProgress(), createSession({ mode: 'mixed' }, [])!, [
      true, true, false, true, true, true, false, true, true, true,
    ]);
    const summary = summarise(p.session!);
    expect(summary).toMatchObject({ correct: 8, total: 10, percent: 80 });
    expect(summary.wrong).toHaveLength(2);
    expect(p.session!.phase).toBe('results');
    expect(activeSession(p)).toBeNull();

    p = run(p, createSession({ mode: 'mistakes' }, p.mistakes)!, [true, true]);
    expect(p.mistakes).toEqual([]);
    const all = Object.values(p.stats);
    expect(all.reduce((n, s) => n + s.attempts, 0)).toBe(12);
    expect(all.reduce((n, s) => n + s.correct, 0)).toBe(10);
  });

  it('rounds the percentage and handles zero attempts', () => {
    expect(percent(2, 3)).toBe(67);
    expect(percent(0, 0)).toBe(0);
  });
});
