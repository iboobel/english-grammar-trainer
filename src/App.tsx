import { useEffect, useState } from 'react';
import { ConfirmDialog } from './ConfirmDialog';
import { decks, reference, topicById } from './lib/content';
import { sessionTitle } from './lib/labels';
import { activeSession, advance, createSession, submitAnswer, type SessionRequest } from './lib/session';
import { useProgress } from './lib/useProgress';
import { go, useRoute } from './lib/useRoute';
import { Cards } from './screens/Cards';
import { Exercise } from './screens/Exercise';
import { Home } from './screens/Home';
import { Reference } from './screens/Reference';
import { Results } from './screens/Results';
import { Rule } from './screens/Rule';

type Pending = { kind: 'replace'; request: SessionRequest } | { kind: 'reset' };

export function App() {
  const { progress, setProgress, stored, reset } = useProgress();
  const [screen, id] = useRoute();
  const [pending, setPending] = useState<Pending | null>(null);
  const { session } = progress;
  const active = activeSession(progress);

  const begin = (request: SessionRequest) => {
    setProgress((p) => {
      const next = createSession(request, p.mistakes);
      return next ? { ...p, session: next } : p;
    });
    go('train');
    window.scrollTo(0, 0);
  };
  const start = (request: SessionRequest) =>
    active ? setPending({ kind: 'replace', request }) : begin(request);

  const confirm = () => {
    if (pending?.kind === 'replace') begin(pending.request);
    if (pending?.kind === 'reset') {
      reset();
      go('');
    }
    setPending(null);
  };

  const topic = screen === 'topic' ? topicById.get(id ?? '') : undefined;
  const deck = screen === 'cards' ? decks.find((d) => d.id === id) : undefined;
  const section = screen === 'reference' ? reference.find((r) => r.id === id) : undefined;

  let view;
  if (screen === 'train' && session?.phase === 'results') {
    view = <Results session={session} onStart={start} />;
  } else if (screen === 'train' && session) {
    view = (
      <Exercise
        key={`${session.id}:${session.index}`}
        session={session}
        onSubmit={(value) => setProgress((p) => submitAnswer(p, value))}
        onNext={() => {
          setProgress(advance);
          window.scrollTo(0, 0);
        }}
      />
    );
  } else if (topic) {
    view = <Rule topic={topic} onStart={() => start({ mode: 'topic', topicId: topic.id })} />;
  } else if (deck) {
    view = (
      <Cards
        key={deck.id}
        deck={deck}
        statuses={progress.cards}
        onRate={(cardId, status) =>
          setProgress((p) => ({ ...p, cards: { ...p.cards, [cardId]: status } }))
        }
      />
    );
  } else if (screen === 'reference') {
    view = <Reference section={section} />;
  } else {
    view = <Home progress={progress} onStart={start} onReset={() => setPending({ kind: 'reset' })} />;
  }

  // Each kind of screen has its own light.
  const tone = deck ? 'cards' : screen === 'train' && session?.phase === 'results' ? 'result' : 'day';
  useEffect(() => {
    document.documentElement.dataset.tone = tone;
  }, [tone]);

  return (
    <div className="app">
      {!stored && (
        <p className="warning" role="status">
          Браузер не дозволяє зберігати дані. Тренуватися можна, але прогрес зникне після закриття сторінки.
        </p>
      )}
      <main>{view}</main>
      {pending && (
        <ConfirmDialog
          title={pending.kind === 'reset' ? 'Скинути весь прогрес?' : 'Почати нове тренування?'}
          text={
            pending.kind === 'reset'
              ? 'Статистика, черга помилок, картки й поточне тренування зникнуть. Повернути їх не можна.'
              : `${active ? `${sessionTitle(active)}: перевірено ${active.answers.length} з ${active.items.length}. ` : ''}Воно не завершене, і продовжити його не вийде. Перевірені відповіді залишаться в статистиці.`
          }
          action={pending.kind === 'reset' ? 'Скинути' : 'Почати нове'}
          danger={pending.kind === 'reset'}
          onConfirm={confirm}
          onCancel={() => setPending(null)}
        />
      )}
    </div>
  );
}
