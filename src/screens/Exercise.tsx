import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from '../Icon';
import { ProgressBar, TimeScene, TopBar } from '../Layout';
import { Sentence } from '../Sentence';
import { exerciseById, topicById } from '../lib/content';
import { sessionTitle, timesOf } from '../lib/labels';
import { normalise } from '../lib/session';
import type { Session } from '../lib/types';
import { RuleBody } from './Rule';

type Props = { session: Session; onSubmit: (value: string) => void; onNext: () => void };

export function Exercise({ session, onSubmit, onNext }: Props) {
  const item = session.items[session.index]!;
  const exercise = exerciseById.get(item.exerciseId)!;
  const topic = topicById.get(exercise.topicId)!;
  const checked = session.phase === 'feedback';
  const answer = checked ? session.answers[session.index] : undefined;
  const last = session.index === session.items.length - 1;

  const [draft, setDraft] = useState('');
  const prompt = useRef<HTMLParagraphElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const next = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (checked) next.current?.focus({ preventScroll: true });
    // On a phone, focusing the field would cover the sentence with the keyboard.
    else if (input.current && matchMedia('(pointer: fine)').matches) input.current.focus();
    else prompt.current?.focus({ preventScroll: true });
  }, [checked]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!checked) onSubmit(draft);
  };

  return (
    <form className="exercise" onSubmit={submit}>
      <TopBar back="Вийти">{sessionTitle(session)}</TopBar>
      <ProgressBar step={session.index + 1} total={session.items.length} />

      <p className={answer?.correct ? "sentence right-answer" : "sentence"} lang="en-GB" ref={prompt} tabIndex={-1}>
        <Sentence exercise={exercise} solved={checked} />
      </p>

      {!checked && item.options && (
        <fieldset className="options">
          <legend>Обери пропущений фрагмент</legend>
          {item.options.map((option) => (
            <label key={option} lang="en-GB">
              <input type="radio" name="answer" value={option} checked={draft === option} onChange={() => setDraft(option)} />
              {option}
            </label>
          ))}
        </fieldset>
      )}

      {!checked && !item.options && (
        <div className="field">
          <label htmlFor="answer">Впиши пропущений фрагмент</label>
          <p id="hint" className="muted">
            {exercise.hintUk}
          </p>
          <input
            id="answer"
            ref={input}
            lang="en-GB"
            aria-describedby="hint"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
          />
        </div>
      )}

      <div aria-live="polite">
        {answer && (
          <div className={answer.correct ? 'verdict right' : 'verdict wrong'}>
            <h2>
              <span className="badge">
                <Icon name={answer.correct ? 'check' : 'cross'} />
              </span>
              {answer.correct ? 'Правильно' : 'Неправильно, розберімося'}
            </h2>
            <p>
              Твоя відповідь:{' '}
              {answer.correct ? <b lang="en-GB">{answer.value}</b> : <del lang="en-GB">{answer.value}</del>}
            </p>
            {!answer.correct && (
              <p>
                Правильна форма: <b lang="en-GB">{exercise.answers[0]}</b>
              </p>
            )}
          </div>
        )}
      </div>

      {checked && (
        <>
          <p>{exercise.explanationUk}</p>
          <TimeScene {...timesOf(exercise)} moments={exercise.momentsUk} />
          <details>
            <summary>
              Правило: <span lang="en-GB">{topic.title}</span>
              <Icon name="plus" />
            </summary>
            <RuleBody topic={topic} />
          </details>
        </>
      )}

      <div className="dock">
        {checked ? (
          <button
            type="button"
            ref={next}
            className="button primary"
            onClick={onNext}
            // A held Enter that checked the answer must not also move on.
            onKeyDown={(e) => e.repeat && e.preventDefault()}
          >
            {last ? 'Результат' : 'Далі'} <Icon name="arrow" />
          </button>
        ) : (
          <button type="submit" className="button primary" disabled={normalise(draft) === ''}>
            Перевірити
          </button>
        )}
        {answer && !answer.correct && <p className="note">Помилки теж частина шляху.</p>}
      </div>
    </form>
  );
}
