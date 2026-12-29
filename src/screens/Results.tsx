import { useEffect, useRef } from 'react';
import { Icon } from '../Icon';
import { TopBar } from '../Layout';
import { Hills } from '../Scenes';
import { Sentence } from '../Sentence';
import { sessionTitle } from '../lib/labels';
import { plural } from '../lib/plural';
import { summarise, type SessionRequest } from '../lib/session';
import type { Session } from '../lib/types';

const headline = (percent: number) =>
  percent === 100 ? 'Бездоганно!' : percent >= 80 ? 'Гарна робота!' : percent >= 50 ? 'Ще трохи впевненості' : 'Початок покладено';

export function Results({ session, onStart }: { session: Session; onStart: (request: SessionRequest) => void }) {
  const { correct, total, percent, wrong } = summarise(session);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  // A new session of the same kind; after a repeat there is no topic to return to.
  const again: SessionRequest =
    session.mode === 'topic' && session.topicId ? { mode: 'topic', topicId: session.topicId } : { mode: 'mixed' };

  return (
    <>
      <TopBar>{sessionTitle(session)}</TopBar>
      <div className="result-hero">
        <h1 ref={heading} tabIndex={-1}>
          {headline(percent)}
        </h1>
        <div className="result-sun">
          <p>
            <b>{correct}</b> з {total}
          </p>
          <span>{percent}% правильно</span>
        </div>
        <Hills />
      </div>
      <div className="dots" aria-hidden="true">
        {session.answers.map((a, i) => (
          <i key={i} className={a.correct ? '' : 'miss'}>
            <Icon name={a.correct ? 'check' : 'cross'} />
          </i>
        ))}
      </div>

      {wrong.length > 0 && (
        <div className="panel">
          <h2>Закріпимо вивчене?</h2>
          <p className="muted">
            {`${plural(wrong.length, 'помилка', 'помилки', 'помилок')}. Коротке повторення допоможе запам'ятати.`}
          </p>
          <button
            type="button"
            className="button primary"
            onClick={() => onStart({ mode: 'retry', ids: wrong.map((w) => w.exercise.id) })}
          >
            <Icon name="repeat" /> Повторити ці помилки
          </button>
        </div>
      )}
      <div className="actions stack">
        <button type="button" className={wrong.length ? 'button' : 'button primary'} onClick={() => onStart(again)}>
          Нове тренування
        </button>
        <a className="text-button" href="#/">
          На головну
        </a>
      </div>

      {wrong.length > 0 && (
        <section>
          <h2>Розбір помилок</h2>
          <ul className="review">
            {wrong.map(({ exercise, answer }) => (
              <li key={exercise.id}>
                <p className="english" lang="en-GB">
                  <Sentence exercise={exercise} solved />
                </p>
                <p className="given">
                  Твоя відповідь: <del lang="en-GB">{answer.value}</del>
                </p>
                <p className="muted">{exercise.explanationUk}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
