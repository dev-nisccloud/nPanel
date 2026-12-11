/**
 * Nisc Cloud business hours in Nairobi (UTC+3, no daylight saving):
 * Monday to Friday 08:00–17:00, Saturday 09:00–13:30, closed Sunday.
 * Public holidays are not excluded.
 */
const NAIROBI_OFFSET_MS = 3 * 60 * 60 * 1000;
const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
/** [openMinute, closeMinute] from local midnight, indexed by day of week (0 = Sunday). */
const HOURS = [
    null,
    [8 * 60, 17 * 60],
    [8 * 60, 17 * 60],
    [8 * 60, 17 * 60],
    [8 * 60, 17 * 60],
    [8 * 60, 17 * 60],
    [9 * 60, 13 * 60 + 30],
];
/** Start of the Nairobi day containing `utcMs`, as a UTC timestamp. */
function localMidnightUtc(utcMs) {
    const local = utcMs + NAIROBI_OFFSET_MS;
    return local - (((local % DAY_MS) + DAY_MS) % DAY_MS) - NAIROBI_OFFSET_MS;
}
function dayOfWeek(midnightUtc) {
    return new Date(midnightUtc + NAIROBI_OFFSET_MS).getUTCDay();
}
/** The time `minutes` of business time after `start`. Time outside business hours does not count. */
export function addBusinessMinutes(start, minutes) {
    let remaining = Math.max(0, minutes) * MINUTE_MS;
    let cursor = start.getTime();
    let midnight = localMidnightUtc(cursor);
    for (let guard = 0; guard < 370; guard++) {
        const hours = HOURS[dayOfWeek(midnight)];
        if (hours) {
            const open = midnight + hours[0] * MINUTE_MS;
            const close = midnight + hours[1] * MINUTE_MS;
            const from = Math.max(cursor, open);
            if (from < close) {
                const available = close - from;
                if (remaining <= available)
                    return new Date(from + remaining);
                remaining -= available;
            }
        }
        midnight += DAY_MS;
        cursor = midnight;
    }
    return new Date(cursor);
}
/** Business minutes between two times (0 if `end` is before `start`). */
export function businessMinutesBetween(start, end) {
    const endMs = end.getTime();
    let cursor = start.getTime();
    if (endMs <= cursor)
        return 0;
    let midnight = localMidnightUtc(cursor);
    let total = 0;
    for (let guard = 0; guard < 3700 && midnight < endMs; guard++) {
        const hours = HOURS[dayOfWeek(midnight)];
        if (hours) {
            const open = midnight + hours[0] * MINUTE_MS;
            const close = midnight + hours[1] * MINUTE_MS;
            const from = Math.max(cursor, open);
            const to = Math.min(endMs, close);
            if (to > from)
                total += to - from;
        }
        midnight += DAY_MS;
        cursor = midnight;
    }
    return Math.floor(total / MINUTE_MS);
}
export function isWithinBusinessHours(at) {
    const midnight = localMidnightUtc(at.getTime());
    const hours = HOURS[dayOfWeek(midnight)];
    if (!hours)
        return false;
    const minute = (at.getTime() - midnight) / MINUTE_MS;
    return minute >= hours[0] && minute < hours[1];
}
