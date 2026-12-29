import { topicById } from './content';
import type { Exercise, Session, Time } from './types';

export function sessionTitle(session: Session): string {
  switch (session.mode) {
    case 'topic':
      return topicById.get(session.topicId ?? '')?.title ?? 'Тренування';
    case 'mixed':
      return 'Змішане тренування';
    case 'mistakes':
    case 'retry':
      return 'Повторення помилок';
  }
}

export function timesOf(exercise: Exercise): { condition: Time | null; result: Time } {
  if (exercise.direction) {
    const [condition, result] = exercise.direction.split('-') as [Time, Time];
    return { condition, result };
  }
  const topic = topicById.get(exercise.topicId)!;
  return { condition: topic.condition, result: topic.result };
}
