import { zodResolver } from "@hookform/resolvers/zod";
import type { FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod";

type Parsed<T extends z.ZodType> = z.output<T> extends FieldValues ? z.output<T> : never;

/**
 * The stock Zod resolver leaves the form's parsed type unfinished when a schema
 * has a default or a refinement. This returns the parsed shape the screen already
 * declares. Submitted values still go through the schema.
 */
export function zodFormResolver<T extends z.ZodType>(schema: T): Resolver<Parsed<T>, unknown, Parsed<T>> {
	// The library overloads only match a concrete schema, so a generic schema has no overload.
	const resolve = zodResolver as (schema: z.ZodType) => Resolver<Parsed<T>, unknown, Parsed<T>>;
	return resolve(schema);
}
