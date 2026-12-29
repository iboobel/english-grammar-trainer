import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import { ProgressBar, TopBar } from '../Layout';
import { DeckScene } from '../Scenes';
import { useBritishVoice } from '../lib/useBritishVoice';
import type { Card, Deck, Progress } from '../lib/types';

type Status = 'known' | 'learning';
type Props = { deck: Deck; statuses: Progress['cards']; onRate: (cardId: string, status: Status) => void };

/** Words the learner has not marked as known come first. */
const order = (cards: Card[], statuses: Progress['cards']) => [
  ...cards.filter((c) => statuses[c.id] !== 'known'),
  ...cards.filter((c) => statuses[c.id] === 'known'),
];

export function Cards({ deck, statuses, onRate }: Props) {
  const [queue, setQueue] = useState(() => order(deck.cards, statuses));
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const word = useRef<HTMLHeadingElement>(null);
  const card = queue[index];
  const speak = useBritishVoice();

  useEffect(() => {
    word.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index, queue]);

  const restart = (cards: Card[]) => {
    setQueue(cards);
    setIndex(0);
    setOpen(false);
  };
  const rate = (status: Status) => {
    if (!card) return;
    onRate(card.id, status);
    setIndex(index + 1);
    setOpen(false);
  };

  if (!card) {
    const learning = deck.cards.filter((c) => statuses[c.id] !== 'known');
    return (
      <>
        <TopBar>{deck.title}</TopBar>
        <div className="card-scene alone">
          <DeckScene id={deck.id} />
        </div>
        <div>
          <h1 ref={word} tabIndex={-1}>
            {`Знаю ${deck.cards.length - learning.length} з ${deck.cards.length}`}
          </h1>
          <p className="muted">Це твоя самооцінка. Вона не впливає на статистику граматики.</p>
        </div>
        <div className="actions stack">
          {learning.length > 0 && (
            <button type="button" className="button primary" onClick={() => restart(learning)}>
              {`Повторити «Ще вчу» (${learning.length})`}
            </button>
          )}
          <button type="button" className="button" onClick={() => restart(deck.cards)}>
            Пройти всі слова
          </button>
          <a className="text-button" href="#/">
            На головну
          </a>
        </div>
        {learning.length > 0 && (
          <section>
            <h2>Ще вчу</h2>
            <dl className="words">
              {learning.map((c) => (
                <div key={c.id}>
                  <dt lang="en-GB">{c.word}</dt>
                  <dd>{c.uk}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </>
    );
  }

  return (
    <>
      <TopBar>{deck.title}</TopBar>
      <ProgressBar step={index + 1} total={queue.length} />
      <article className="card">
        <div className="card-scene">
          <DeckScene id={deck.id} />
        </div>
        <div className="card-body">
          <div className="word">
            <h1 lang="en-GB" ref={word} tabIndex={-1}>
              {card.word}
            </h1>
            {speak && (
              <button type="button" className="sound" aria-label={`Прослухати ${card.word}`} onClick={() => speak(card.word)}>
                <Icon name="sound" />
              </button>
            )}
          </div>
          <p className="ipa">
            {card.ipa} <span>{card.pos}</span>
          </p>
          <p className="english example" lang="en-GB">
            {card.example}
          </p>
          <div aria-live="polite">
            {open && (
              <div className="reveal">
                <p className="meaning">{card.uk}</p>
                <p className="muted">{card.exampleUk}</p>
                <p>
                  <b lang="en-GB">{card.collocation}</b>
                  <span className="muted">, {card.collocationUk}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </article>
      <div className="dock">
        {open ? (
          <div className="pair">
            <button type="button" className="button" onClick={() => rate('learning')}>
              Ще вчу
            </button>
            <button type="button" className="button primary" autoFocus onClick={() => rate('known')}>
              Знаю <Icon name="check" />
            </button>
          </div>
        ) : (
          <button type="button" className="button primary" onClick={() => setOpen(true)}>
            Показати значення
          </button>
        )}
        <p className="note">Без оцінок, у твоєму темпі.</p>
      </div>
    </>
  );
}
