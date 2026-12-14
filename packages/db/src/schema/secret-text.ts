import { customType } from "drizzle-orm/pg-core";
import { openSecret, openSecretOrEmpty, sealSecret } from "../secret-at-rest";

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

/**
 * Same seal on write as {@link sealedText}. On read, a value that cannot be
 * opened becomes an empty string instead of throwing. Use this for columns
 * Better Auth must read during sign-in, where a throw becomes
 * `internal_server_error` and the person cannot log in.
 *
 * `column` is the log label (`account.access_token`). The database name is the
 * part after the last dot, matching `sealedText("access_token")`.
 */
export function sealedTextLenient(column: string) {
	const sqlName = column.includes(".")
		? column.slice(column.lastIndexOf(".") + 1)
		: column;
	return customType<{ data: string; driverData: string }>({
		dataType() {
			return "text";
		},
		toDriver(value: string) {
			return sealSecret(value);
		},
		fromDriver(value: string) {
			const opened = openSecretOrEmpty(value);
			if (value?.startsWith("enc1.") && opened === "") {
				console.error(
					`Unreadable sealed column ${column}. Sign-in will replace the stored value.`,
				);
			}
			return opened;
		},
	})(sqlName);
}
