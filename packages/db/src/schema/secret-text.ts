import { customType } from "drizzle-orm/pg-core";
import { openSecret, sealSecret } from "../secret-at-rest";

/**
 * Text column that stores a sealed value. Reads of older plaintext still
 * return that plaintext. SQL filters on this column cannot match a secret,
 * because each write uses a new random prefix.
 */
export const sealedText = customType<{ data: string; driverData: string }>({
	dataType() {
		return "text";
	},
	toDriver(value: string) {
		return sealSecret(value);
	},
	fromDriver(value: string) {
		return openSecret(value);
	},
});
