/** The time `minutes` of business time after `start`. Time outside business hours does not count. */
export declare function addBusinessMinutes(start: Date, minutes: number): Date;
/** Business minutes between two times (0 if `end` is before `start`). */
export declare function businessMinutesBetween(start: Date, end: Date): number;
export declare function isWithinBusinessHours(at: Date): boolean;
