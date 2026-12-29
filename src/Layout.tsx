import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { TimeHills } from './Scenes';
import type { Example, Time } from './lib/types';

export function TopBar({ back = 'На головну', to = '#/', children }: { back?: string; to?: string; children?: ReactNode }) {
  return (
    <header className="topbar">
      <a className="back" href={to}>
        <Icon name="back" />
        {back}
      </a>
      {children && <span className="muted">{children}</span>}
    </header>
  );
}

export function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <div className="progress">
      <div aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i < step ? 'filled' : ''} />
        ))}
      </div>
      <span>{`${step} з ${total}`}</span>
    </div>
  );
}

export const Formula = ({ text }: { text: string }) => (
  <div className="formula" lang="en-GB">
    {text.split('\n').map((line) => (
      <p key={line}>{line}</p>
    ))}
  </div>
);

export const Examples = ({ items }: { items: Example[] }) => (
  <ul className="examples">
    {items.map((e) => (
      <li key={e.en}>
        <p className="english" lang="en-GB">
          {e.en}
        </p>
        <p className="muted">{e.uk}</p>
      </li>
    ))}
  </ul>
);

const TIME_UK: Record<Time, string> = { past: 'минуле', now: 'тепер' };

/** The two moments of a sentence in one landscape: day behind, evening now. */
export function TimeScene({ condition, result, moments }: { condition: Time | null; result: Time; moments?: string[] }) {
  const parts: [string, Time][] = condition
    ? [['Умова', condition], ['Результат', result]]
    : [['Подія', result], ['Наслідок', 'now']];
  const label = parts.map(([name, time], i) => `${name}, ${TIME_UK[time]}${moments ? `: ${moments[i]}` : ''}.`).join(' ');
  const [from, to] = parts.map(([, time]) => time);
  return (
    <div className="time-scene" role="img" aria-label={label}>
      <div className="sky">
        <span>Минуле</span>
        <span>Тепер</span>
        <i className="day" />
        <svg className="moon" viewBox="0 0 40 40">
          <path d="M21 2a18 18 0 1 0 17 25A19 19 0 0 1 21 2" />
        </svg>
      </div>
      <TimeHills />
      {from !== to && <i className={`route ${from}-first`} />}
      {(['past', 'now'] as const).map((time) => (
        <div key={time} className="moments">
          {parts.some(([, t]) => t === time) && <i className="dot" />}
          {parts.map(([name, t], n) => t === time && (
            <p key={name}>
              <b>{name}</b>
              {moments && <span>{moments[n]}</span>}
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}
