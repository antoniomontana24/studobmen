import type { Booking, Listing } from '../types';
import { normalizeCondition } from './condition';

/**
 * Приводит объявление из старого формата (localStorage / старые моки) к текущему:
 *  - dorm → address (адрес передачи — произвольная строка);
 *  - состояние → «Новое» / «Б/у».
 */
export function migrateListing(raw: any): Listing {
  const { dorm, ...rest } = raw ?? {};
  return { ...rest, address: rest.address ?? dorm ?? '', condition: normalizeCondition(rest.condition) } as Listing;
}

export function migrateBooking(raw: any): Booking {
  const { dorm, ...rest } = raw ?? {};
  return { ...rest, address: rest.address ?? dorm ?? '' } as Booking;
}
