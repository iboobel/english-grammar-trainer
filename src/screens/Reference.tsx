import { Examples, Formula, TopBar } from '../Layout';
import { TopicScene } from '../Scenes';
import { reference, topics } from '../lib/content';
import type { ReferenceSection } from '../lib/types';

const groups = [
  { title: 'Теми з вправами', items: topics.map((t) => ({ ...t, href: `#/topic/${t.id}` })) },
  ...[
    ['Conditionals', 'Інші умовні конструкції'],
    ['Modal verbs', 'Інші модальні дієслова'],
  ].map(([group, title]) => ({
    title: title!,
    items: reference.filter((r) => r.group === group).map((r) => ({ ...r, href: `#/reference/${r.id}` })),
  })),
];

export function Reference({ section }: { section: ReferenceSection | undefined }) {
  if (section) {
    return (
      <>
        <TopBar back="Довідник" to="#/reference" />
        <div>
          <h1 lang="en-GB">{section.title}</h1>
          <p className="muted">{section.shortUk}</p>
        </div>
        <Formula text={section.formula} />
        <p>{section.textUk}</p>
        <Examples items={section.examples} />
        <div className="mistake-note">
          <h3>Зверни увагу</h3>
          <p>{section.noteUk}</p>
        </div>
      </>
    );
  }
  return (
    <>
      <TopBar />
      <h1>Довідник</h1>
      {groups.map((g) => (
        <section key={g.title}>
          <h2>{g.title}</h2>
          <ul className="list">
            {g.items.map((i) => (
              <li key={i.id}>
                <a href={i.href}>
                  {'condition' in i && <TopicScene id={i.id} />}
                  <span>
                    <b lang="en-GB">{i.title}</b>
                    <small>{i.shortUk}</small>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
