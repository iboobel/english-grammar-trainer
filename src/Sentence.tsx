import type { Exercise } from './lib/types';

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function withCues(text: string, cues: string[]) {
  const pattern = cues.map((c) => `${/^\w/.test(c) ? '\\b' : ''}${escape(c)}\\b`).join('|');
  return text.split(new RegExp(`(${pattern})`)).map((part, i) =>
    i % 2 ? (
      <mark key={i} className="cue">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/** The prompt with an empty slot, or after checking with the answer and its evidence marked. */
export function Sentence({ exercise, solved }: { exercise: Exercise; solved: boolean }) {
  const [before = '', after = ''] = exercise.prompt.split('___');
  if (!solved) {
    return (
      <>
        {before}
        <span className="slot">
          <span className="sr-only">пропуск</span>
        </span>
        {after}
      </>
    );
  }
  return (
    <>
      {withCues(before, exercise.cues)}
      <strong className="fill">{exercise.answers[0]}</strong>
      {withCues(after, exercise.cues)}
    </>
  );
}
