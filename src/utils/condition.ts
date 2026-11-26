import type { Condition } from '../types';

export const CONDITIONS: [Condition, string][] = [['new', 'Новое'], ['used', 'Б/у']];
export const CONDITION_LABEL: Record<Condition, string> = { new: 'Новое', used: 'Б/у' };

/**
 * Миграция старых значений состояния (excellent / good / parts и любых других) к двум актуальным.
 * Всё, что не «Новое», считается «Б/у». Применяется к моковым данным и к данным из localStorage.
 */
export const normalizeCondition = (raw: unknown): Condition => (raw === 'new' ? 'new' : 'used');

/** Фильтр: ничего не выбрано или выбраны оба значения — показываем любое состояние. */
export const conditionMatches = (selected: Condition[], value: Condition): boolean =>
  selected.length === 0 || selected.length === CONDITIONS.length || selected.includes(value);
