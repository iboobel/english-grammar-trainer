export type Time = 'now' | 'past';
export type Example = { en: string; uk: string };

export type Topic = {
  id: string;
  title: string;
  shortUk: string;
  formula: string;
  whenUk: string;
  condition: Time | null;
  result: Time;
  examples: Example[];
  mistake: { wrong: string; right: string; whyUk: string };
};

export type Exercise = {
  id: string;
  topicId: string;
  type: 'choice' | 'input';
  prompt: string;
  options?: string[];
  hintUk?: string;
  /** answers[0] is the form shown in the finished sentence. */
  answers: string[];
  /** Words in the prompt that give the form away; highlighted after checking. */
  cues: string[];
  /** Mixed conditionals only: time of the condition, then of the result. */
  direction?: 'past-now' | 'now-past';
  /** Captions for the time scene: condition and result, or past event and its trace now. */
  momentsUk: [string, string];
  explanationUk: string;
};

export type Card = {
  id: string;
  word: string;
  ipa: string;
  pos: string;
  example: string;
  uk: string;
  collocation: string;
  collocationUk: string;
  exampleUk: string;
};
export type Deck = { id: string; title: string; subtitleUk: string; cards: Card[] };

export type ReferenceSection = {
  id: string;
  group: string;
  title: string;
  shortUk: string;
  formula: string;
  textUk: string;
  examples: Example[];
  noteUk: string;
};

export type SessionMode = 'topic' | 'mixed' | 'mistakes' | 'retry';
export type SessionItem = { exerciseId: string; options?: string[] };
export type Answer = { value: string; correct: boolean };
export type Phase = 'question' | 'feedback' | 'results';
export type Session = {
  id: string;
  mode: SessionMode;
  topicId?: string;
  items: SessionItem[];
  index: number;
  answers: Answer[];
  phase: Phase;
};

export type Stats = { attempts: number; correct: number };
export type Progress = {
  stats: Record<string, Stats>;
  /** Unique exercise ids, oldest mistake first. */
  mistakes: string[];
  session: Session | null;
  cards: Record<string, 'known' | 'learning'>;
};
