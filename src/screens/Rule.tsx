import { Icon } from '../Icon';
import { Examples, Formula, TimeScene, TopBar } from '../Layout';
import { TopicScene } from '../Scenes';
import type { Topic } from '../lib/types';

export function RuleBody({ topic, withTimeline = false }: { topic: Topic; withTimeline?: boolean }) {
  // Each formula line sits directly above the times it describes.
  const times = [
    { condition: topic.condition, result: topic.result },
    { condition: topic.result, result: topic.condition ?? topic.result },
  ];
  return (
    <>
      {withTimeline ? (
        topic.formula.split('\n').map((line, i) => (
          <div key={line} className="formula-time">
            <Formula text={line} />
            <TimeScene {...times[i]!} />
          </div>
        ))
      ) : (
        <Formula text={topic.formula} />
      )}
      <p>{topic.whenUk}</p>
      <Examples items={topic.examples} />
      <div className="mistake-note">
        <h3>Типова помилка</h3>
        <p lang="en-GB">
          <span className="sr-only">Неправильно: </span>
          <s>{topic.mistake.wrong}</s>
        </p>
        <p lang="en-GB">
          <span className="sr-only">Правильно: </span>
          <b>{topic.mistake.right}</b>
        </p>
        <p className="muted">{topic.mistake.whyUk}</p>
      </div>
    </>
  );
}

export function Rule({ topic, onStart }: { topic: Topic; onStart: () => void }) {
  return (
    <>
      <TopBar />
      <div className="rule-head">
        <TopicScene id={topic.id} />
        <h1 lang="en-GB">{topic.title}</h1>
        <p className="muted">{topic.shortUk}</p>
      </div>
      <RuleBody topic={topic} withTimeline />
      <div className="dock">
        <button type="button" className="button primary" onClick={onStart}>
          Почати <Icon name="arrow" />
        </button>
      </div>
    </>
  );
}
