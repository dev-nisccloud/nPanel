/**
 * Drizzle's relation types sometimes collapse a to-one relation into `T | T[]`.
 * At runtime a to-one relation is a single row or null. This keeps that row and
 * drops the array branch from the type.
 */
type NonArray<T> = T extends readonly (infer U)[] ? U : T;

export function oneRelation<T>(value: T): NonArray<T> {
	if (Array.isArray(value)) return value[0] as NonArray<T>;
	return value as NonArray<T>;
}
