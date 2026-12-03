/** QStash worker bodies arrive as JSON. Reject anything that is not an object. */
export function parseJsonObject(value: unknown): unknown {
	if (!value || typeof value !== "object" || Array.isArray(value)) {
		throw new Error("JSON body must be an object");
	}
	return value;
}
