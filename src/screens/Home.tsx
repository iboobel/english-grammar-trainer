import { useEffect, useState } from 'react';
import { Icon } from '../Icon';
import { DeckScene, HeroScene, Sun, TopicScene } from '../Scenes';
import { decks, topics } from '../lib/content';
import { sessionTitle } from '../lib/labels';
import { plural } from '../lib/plural';
import { activeSession, percent, type SessionRequest } from '../lib/session';
import { go } from '../lib/useRoute';
import type { Progress } from '../lib/types';

type Props = { progress: Progress; onStart: (request: SessionRequest) => void; onReset: () => void };

export function Home({ progress, onStart, onReset }: Props) {
  const active = activeSession(progress);
  const count = progress.mistakes.length;
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    let mounted = true;
    void navigator.serviceWorker?.ready.then(() => mounted && setOffline(true));
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <header className="brand">
        <Sun />
        <h1>Grammar Trainer</h1>
        <span className="level">B1 → B2</span>
      </header>
      <div>
        <p className="greeting">Час для маленького відкриття</p>
        <p className="muted">Трохи англійської, і день світліший.</p>
      </div>

      <section className="hero" aria-label={active ? 'Незавершене тренування' : 'Нове тренування'}>
        <HeroScene />
        <h2>{active ? sessionTitle(active) : 'Змішане тренування'}</h2>
        <p>{active ? `Вправа ${active.index + 1} з ${active.items.length}` : '10 вправ з усіх тем'}</p>
        <button type="button" className="button primary" onClick={() => (active ? go('train') : onStart({ mode: 'mixed' }))}>
          {active ? 'Продовжити' : 'Почати'} <Icon name="arrow" />
        </button>
      </section>

      <div className="actions quick">
        {active && (
          <button type="button" className="button leaf" onClick={() => onStart({ mode: 'mixed' })}>
            Нове змішане тренування
          </button>
        )}
        <button type="button" className="button sand" disabled={count === 0} onClick={() => onStart({ mode: 'mistakes' })}>
          <Icon name="repeat" /> {`Повторити помилки (${count})`}
        </button>
      </div>

      <section>
        <h2>Граматика</h2>
        <ul className="list">
          {topics.map((t) => {
            const s = progress.stats[t.id];
            const accuracy = s ? percent(s.correct, s.attempts) : 0;
            return (
              <li key={t.id}>
                <a href={`#/topic/${t.id}`}>
                  <TopicScene id={t.id} />
                  <span>
                    <b lang="en-GB">{t.title}</b>
                    <small>{t.shortUk}</small>
                    {s ? (
                      <>
                        <span className="track" aria-hidden="true">
                          <i style={{ width: `${accuracy}%` }} />
                        </span>
                        <small>{`${plural(s.attempts, 'спроба', 'спроби', 'спроб')}, ${accuracy}% правильно`}</small>
                      </>
                    ) : (
                      <small>Ще не практикували</small>
                    )}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2>Слова на щодень</h2>
        <ul className="decks">
          {decks.map((d) => {
            const known = d.cards.filter((c) => progress.cards[c.id] === 'known').length;
            const seen = d.cards.some((c) => progress.cards[c.id]);
            return (
              <li key={d.id}>
                <a href={`#/cards/${d.id}`}>
                  <DeckScene id={d.id} />
                  <span>
                    <b lang="en-GB">{d.title}</b>
                    <small>{d.subtitleUk}</small>
                    <small>
                      {seen ? `Знаю ${known} з ${d.cards.length}` : plural(d.cards.length, 'слово', 'слова', 'слів')}
                    </small>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <a className="reference-link" href="#/reference">
        <Icon name="book" />
        <span>
          <b>Довідник граматики</b>
          <small>Правила й приклади з перекладом</small>
        </span>
        <Icon name="arrow" />
      </a>

      <footer className="storage">
        <p>
          Прогрес зберігається лише в цьому браузері на цьому пристрої. Якщо очистити дані сайту, він зникне.
          {offline && ' Тренажер уже доступний без мережі.'}
        </p>
        <button type="button" className="link" onClick={onReset}>
          Скинути прогрес
        </button>
      </footer>
    </>
  );
}
