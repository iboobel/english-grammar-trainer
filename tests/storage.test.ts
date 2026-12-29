import { describe, expect, it } from 'vitest';
import { advance, createSession, emptyProgress, submitAnswer } from '../src/lib/session';
import { STORAGE_KEY, clearProgress, loadProgress, parseProgress, saveProgress } from '../src/lib/storage';

const start = () => ({
  ...emptyProgress(),
  session: createSession({ mode: 'retry', ids: ['second-001', 'second-006', 'third-006'] }, [])!,
});

function memoryStore() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

describe('storage', () => {
  it('restores a checked answer without counting it again', () => {
    const checked = submitAnswer(start(), 'have');
    const restored = parseProgress(JSON.stringify(checked));
    expect(restored).toEqual(checked);
    expect(restored.session!.phase).toBe('feedback');
    expect(submitAnswer(restored, 'had')).toBe(restored);
  });

  it('restores the next question and finished results', () => {
    let p = advance(submitAnswer(start(), 'had'));
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
    p = advance(submitAnswer(advance(submitAnswer(p, 'spoke')), 'x'));
    expect(p.session!.phase).toBe('results');
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
  });

  it('starts clean on damaged data', () => {
    for (const bad of [null, '', '{oops', 'null', '[]', '5', '{"stats":5,"mistakes":{},"session":[],"cards":null}']) {
      expect(parseProgress(bad)).toEqual(emptyProgress());
    }
    expect(parseProgress('{"session":{"mode":"mixed","phase":"question","items":[null],"answers":[]}}').session).toBeNull();
    expect(parseProgress('{"stats":{"second":{"attempts":1,"correct":4}}}').stats).toEqual({});
  });

  it('ignores removed exercises in the queue and the session', () => {
    const p = advance(submitAnswer(start(), 'had'));
    const raw = JSON.parse(JSON.stringify(p));
    raw.mistakes = ['gone-1', 'third-001', 'third-001'];
    raw.session.items[0].exerciseId = 'gone-2';
    const restored = parseProgress(JSON.stringify(raw));
    expect(restored.mistakes).toEqual(['third-001']);
    expect(restored.session).toMatchObject({ index: 0, phase: 'question', answers: [] });
    expect(restored.session!.items.map((i) => i.exerciseId)).toEqual(['second-006', 'third-006']);
  });

  it('works in memory when storage throws and clears only its own key', () => {
    const broken = { getItem: () => null, setItem: () => { throw new Error('quota'); }, removeItem: () => {} };
    expect(loadProgress(broken).ok).toBe(false);
    expect(loadProgress(null).ok).toBe(false);

    const saved = submitAnswer(start(), 'had');
    const full = { ...broken, getItem: () => JSON.stringify(saved) };
    expect(loadProgress(full)).toEqual({ progress: saved, ok: false });
    expect(saveProgress(broken, emptyProgress())).toBe(false);

    const store = memoryStore();
    store.setItem('other', '1');
    saveProgress(store, start());
    expect(store.data.has(STORAGE_KEY)).toBe(true);
    clearProgress(store);
    expect([...store.data.keys()]).toEqual(['other']);
  });
});
