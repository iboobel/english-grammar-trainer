import deduction from '../data/exercises/deduction.json';
import mixed from '../data/exercises/mixed.json';
import regret from '../data/exercises/regret.json';
import second from '../data/exercises/second.json';
import third from '../data/exercises/third.json';
import decksJson from '../data/decks.json';
import referenceJson from '../data/reference.json';
import topicsJson from '../data/topics.json';
import type { Deck, Exercise, ReferenceSection, Topic } from './types';

export const topics = topicsJson as Topic[];
export const exercises = [...second, ...third, ...mixed, ...deduction, ...regret] as unknown as Exercise[];
export const decks = decksJson as Deck[];
export const reference = referenceJson as ReferenceSection[];

export const topicById = new Map(topics.map((t) => [t.id, t]));
export const exerciseById = new Map(exercises.map((e) => [e.id, e]));
export const cardIds = new Set(decks.flatMap((d) => d.cards.map((c) => c.id)));
