import { exerciseById, exercises, topics } from './content';
import type { Exercise, Progress, Session, SessionItem, SessionMode } from './types';

export const SESSION_SIZE = 10;
export const PER_TOPIC_IN_MIXED = 2;

export type Rng = () => number;

export function shuffle<T>(list: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function normalise(text: string): string {
  return text
    .replace(/[\u2018\u2019\u02BC\u02B9\u2032`\u00B4]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function isCorrect(exercise: Exercise, value: string): boolean {
  const given = normalise(value);
  return exercise.answers.some((answer) => normalise(answer) === given);
}

export function percent(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

export const emptyProgress = (): Progress => ({ stats: {}, mistakes: [], session: null, cards: {} });

function toItem(exercise: Exercise, rng: Rng): SessionItem {
  return exercise.options
    ? { exerciseId: exercise.id, options: shuffle(exercise.options, rng) }
    : { exerciseId: exercise.id };
}

export type SessionRequest =
  | { mode: 'topic'; topicId: string }
  | { mode: 'mixed' }
  | { mode: 'mistakes' }
  | { mode: 'retry'; ids: string[] };

/** Returns null when the request has nothing to practise. */
export function createSession(
  request: SessionRequest,
  mistakes: readonly string[],
  rng: Rng = Math.random,
): Session | null {
  const ofTopic = (id: string) => shuffle(exercises.filter((e) => e.topicId === id), rng);
  const byIds = (ids: readonly string[]) =>
    [...new Set(ids)].flatMap((id) => exerciseById.get(id) ?? []);

  let picked: Exercise[];
  switch (request.mode) {
    case 'topic':
      picked = ofTopic(request.topicId).slice(0, SESSION_SIZE);
      break;
    case 'mixed':
      picked = shuffle(topics.flatMap((t) => ofTopic(t.id).slice(0, PER_TOPIC_IN_MIXED)), rng);
      break;
    case 'mistakes':
      picked = byIds(mistakes).slice(0, SESSION_SIZE);
      break;
    case 'retry':
      picked = byIds(request.ids);
      break;
  }
  if (picked.length === 0) return null;

  const mode: SessionMode = request.mode;
  return {
    id: `${Date.now().toString(36)}-${rng().toString(36).slice(2, 8)}`,
    mode,
    ...(request.mode === 'topic' ? { topicId: request.topicId } : {}),
    items: picked.map((e) => toItem(e, rng)),
    index: 0,
    answers: [],
    phase: 'question',
  };
}

/** Counts an answer once: outside the question phase it changes nothing. */
export function submitAnswer(progress: Progress, value: string): Progress {
  const { session } = progress;
  if (!session || session.phase !== 'question' || normalise(value) === '') return progress;
  const exercise = exerciseById.get(session.items[session.index]?.exerciseId ?? '');
  if (!exercise) return progress;

  const correct = isCorrect(exercise, value);
  const before = progress.stats[exercise.topicId] ?? { attempts: 0, correct: 0 };
  const rest = progress.mistakes.filter((id) => id !== exercise.id);
  return {
    ...progress,
    stats: {
      ...progress.stats,
      [exercise.topicId]: {
        attempts: before.attempts + 1,
        correct: before.correct + (correct ? 1 : 0),
      },
    },
    mistakes: correct ? rest : [...rest, exercise.id],
    session: { ...session, answers: [...session.answers, { value: value.trim(), correct }], phase: 'feedback' },
  };
}

export function advance(progress: Progress): Progress {
  const { session } = progress;
  if (!session || session.phase !== 'feedback') return progress;
  const last = session.index === session.items.length - 1;
  return {
    ...progress,
    session: last
      ? { ...session, phase: 'results' }
      : { ...session, index: session.index + 1, phase: 'question' },
  };
}

export function summarise(session: Session) {
  const correct = session.answers.filter((a) => a.correct).length;
  const total = session.answers.length;
  const wrong = session.items.flatMap((item, i) => {
    const answer = session.answers[i];
    const exercise = exerciseById.get(item.exerciseId);
    return answer && !answer.correct && exercise ? [{ exercise, answer }] : [];
  });
  return { correct, total, percent: percent(correct, total), wrong };
}

export const activeSession = (progress: Progress): Session | null =>
  progress.session && progress.session.phase !== 'results' ? progress.session : null;
