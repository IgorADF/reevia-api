import { DateTime } from 'luxon';

export function getZoneNowDatetime(timezone: string = 'UTC') {
  return DateTime.now().setZone(timezone);
}

export const DefaultDateOnlyFormat = 'yyyy-LL-dd';
export const DefaultDateTimeFormat = 'yyyy-LL-dd HH:mm';
