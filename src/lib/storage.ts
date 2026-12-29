import { cardIds, exerciseById, topicById } from './content';
import { emptyProgress, isCorrect, shuffle } from './session';
import type { Answer, Phase, Progress, Session, SessionItem, SessionMode } from './types';

export const STORAGE_KEY = 'grammar-trainer:v1';

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;
const MODES: SessionMode[] = ['topic', 'mixed', 'mistakes', 'retry'];
const PHASES: Phase[] = ['question', 'feedback', 'results'];

/** Drops removed exercises together with their answers, keeping the learner's place. */
function readSession(raw: unknown): Session | null {
  if (!isObj(raw) || !Array.isArray(raw.items) || !Array.isArray(raw.answers)) return null;
  if (!MODES.includes(raw.mode as SessionMode) || !PHASES.includes(raw.phase as Phase)) return null;

  const items: SessionItem[] = [];
  const answers: Answer[] = [];
  const seen = new Set<string>();
  for (const [i, item] of raw.items.entries()) {
    const id = isObj(item) && typeof item.exerciseId === 'string' ? item.exerciseId : '';
    const exercise = exerciseById.get(id);
    if (!exercise || seen.has(id)) continue;
    const answer: unknown = raw.answers[i];
    const answered = i < raw.answers.length;
    if (answered && !(isObj(answer) && typeof answer.value === 'string')) return null;
    seen.add(id);

    if (exercise.options) {
      const saved: unknown[] = isObj(item) && Array.isArray(item.options) ? item.options : [];
      const same = saved.length === exercise.options.length && exercise.options.every((o) => saved.includes(o));
      items.push({ exerciseId: id, options: same ? (saved as string[]) : shuffle(exercise.options) });
    } else {
      items.push({ exerciseId: id });
    }
    if (answered) {
      const { value, correct } = answer as Obj;
      answers.push({
        value: value as string,
        correct: typeof correct === 'boolean' ? correct : isCorrect(exercise, value as string),
      });
    }
  }
  if (items.length === 0) return null;

  // Place and phase follow from the answers, so they can never disagree with them.
  const wasLastAnswered = raw.phase === 'feedback' && isObj(raw.items[raw.answers.length - 1])
    && exerciseById.has(String((raw.items[raw.answers.length - 1] as Obj).exerciseId));
  const done = answers.length === items.length;
  const phase: Phase =
    wasLastAnswered && answers.length > 0 ? 'feedback' : done ? 'results' : 'question';
  const index = phase === 'question' ? answers.length : answers.length - 1;
  const topicId = typeof raw.topicId === 'string' && topicById.has(raw.topicId) ? raw.topicId : undefined;
  const id = typeof raw.id === 'string' ? raw.id : '';
  return { id, mode: raw.mode as SessionMode, ...(topicId ? { topicId } : {}), items, answers, index, phase };
}

export function parseProgress(json: string | null): Progress {
  const progress = emptyProgress();
  if (!json) return progress;
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return progress;
  }
  if (!isObj(raw)) return progress;

  if (isObj(raw.stats)) {
    for (const [id, s] of Object.entries(raw.stats)) {
      if (topicById.has(id) && isObj(s) && isCount(s.attempts) && isCount(s.correct) && s.correct <= s.attempts) {
        progress.stats[id] = { attempts: s.attempts, correct: s.correct };
      }
    }
  }
  if (Array.isArray(raw.mistakes)) {
    progress.mistakes = [...new Set(raw.mistakes)].filter(
      (id): id is string => typeof id === 'string' && exerciseById.has(id),
    );
  }
  if (isObj(raw.cards)) {
    for (const [id, status] of Object.entries(raw.cards)) {
      if (cardIds.has(id) && (status === 'known' || status === 'learning')) progress.cards[id] = status;
    }
  }
  progress.session = readSession(raw.session);
  return progress;
}

export function browserStore(): Store | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** ok = false means the progress lives in memory only. */
export function loadProgress(store: Store | null): { progress: Progress; ok: boolean } {
  if (!store) return { progress: emptyProgress(), ok: false };
  let progress = emptyProgress();
  try {
    progress = parseProgress(store.getItem(STORAGE_KEY));
    const probe = `${STORAGE_KEY}:probe`;
    store.setItem(probe, '1');
    store.removeItem(probe);
    return { progress, ok: true };
  } catch {
    // Full storage can still be readable: keep what was loaded.
    return { progress, ok: false };
  }
}

export function saveProgress(store: Store | null, progress: Progress): boolean {
  if (!store) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(store: Store | null): void {
  try {
    store?.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was stored, so there is nothing to clear.
  }
}
