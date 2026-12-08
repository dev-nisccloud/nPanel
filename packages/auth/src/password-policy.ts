/**
 * Rules for a newly chosen password (sign-up, reset, change).
 * Existing passwords are not checked against this, so older accounts can still sign in.
 */

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export const PASSWORD_QUALITY_MESSAGE =
  "Use 12 or more characters, with an uppercase letter, a lowercase letter, a number and a symbol.";
export const PASSWORD_TOO_LONG_MESSAGE = `Use ${PASSWORD_MAX_LENGTH} characters or fewer.`;
export const PASSWORD_COMMON_MESSAGE = "This password is too easy to guess. Choose a less common one.";
export const PASSWORD_PERSONAL_MESSAGE = "Your password must be different from your name or email.";

export const PASSWORD_RULES = [
  {
    id: "length",
    label: `${PASSWORD_MIN_LENGTH} or more characters`,
    test: (value: string) => value.length >= PASSWORD_MIN_LENGTH,
  },
  { id: "lower", label: "A lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { id: "upper", label: "An uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { id: "number", label: "A number", test: (value: string) => /\d/.test(value) },
  { id: "symbol", label: "A symbol", test: (value: string) => /[^A-Za-z0-9]/.test(value) },
] as const;

export type PasswordRuleId = (typeof PASSWORD_RULES)[number]["id"];

export function passwordRuleResults(password: string): { id: PasswordRuleId; label: string; met: boolean }[] {
  return PASSWORD_RULES.map((rule) => ({ id: rule.id, label: rule.label, met: rule.test(password) }));
}

/**
 * Words that appear in the most-used and most-leaked passwords. Adding a capital,
 * a digit and a symbol around one of these ("Password123!") still fails.
 */
const COMMON_PASSWORD_WORDS = [
  "password",
  "passw0rd",
  "p@ssword",
  "p@ssw0rd",
  "qwerty",
  "qwertyuiop",
  "asdfgh",
  "zxcvbn",
  "123456",
  "1234567890",
  "abc123",
  "abcdef",
  "letmein",
  "welcome",
  "admin",
  "administrator",
  "iloveyou",
  "monkey",
  "dragon",
  "football",
  "baseball",
  "sunshine",
  "princess",
  "superman",
  "trustno1",
  "changeme",
  "default",
  "master",
  "secret",
  "login",
  "nisccloud",
  "nisc",
  "npanel",
  "nairobi",
  "kenya",
];

function normalise(value: string): string {
  return value
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/@/g, "a")
    .replace(/\$/g, "s")
    .replace(/!/g, "i");
}

function isRepetitive(value: string): boolean {
  return /(.)\1{3,}/.test(value) || new Set(value.toLowerCase()).size < 5;
}

/** True when the password is built on a common word, or is a repeated character. */
export function isCommonPassword(password: string): boolean {
  if (isRepetitive(password)) return true;
  const plain = password.toLowerCase();
  const letters = normalise(password).replace(/[^a-z]/g, "");
  return COMMON_PASSWORD_WORDS.some((word) => {
    if (plain.includes(word)) return true;
    const wordLetters = normalise(word).replace(/[^a-z]/g, "");
    return wordLetters.length >= 4 && letters.includes(wordLetters);
  });
}

export type PasswordContext = { name?: string | null; email?: string | null };

function personalParts(context: PasswordContext): string[] {
  const parts: string[] = [];
  const email = context.email?.trim().toLowerCase() ?? "";
  const local = email.split("@")[0] ?? "";
  parts.push(...local.split(/[^a-z0-9]+/));
  parts.push(...(context.name ?? "").toLowerCase().split(/[^a-z0-9]+/));
  return [...new Set(parts.filter((part) => part.length >= 4))];
}

/** True when the password contains the person's name or the first part of their email. */
export function passwordContainsPersonalInfo(password: string, context: PasswordContext): boolean {
  const plain = password.toLowerCase();
  const leet = normalise(password);
  return personalParts(context).some((part) => plain.includes(part) || leet.includes(normalise(part)));
}

/** Null when the password meets every rule. */
export function passwordQualityMessage(password: string, context: PasswordContext = {}): string | null {
  if (password.length > PASSWORD_MAX_LENGTH) return PASSWORD_TOO_LONG_MESSAGE;
  if (passwordContainsPersonalInfo(password, context)) return PASSWORD_PERSONAL_MESSAGE;
  if (!PASSWORD_RULES.every((rule) => rule.test(password))) return PASSWORD_QUALITY_MESSAGE;
  if (isCommonPassword(password)) return PASSWORD_COMMON_MESSAGE;
  return null;
}

/** True when a new password can be saved: it meets the rules and both entries match. */
export function passwordChoiceIsReady(
  password: string,
  confirmPassword: string,
  context: PasswordContext = {},
): boolean {
  return password.length > 0 && password === confirmPassword && passwordQualityMessage(password, context) === null;
}

export type PasswordStrengthTone = "weak" | "good" | "strong";

/**
 * Green ("strong") only when the password can be saved: 12 or more characters,
 * the full mix, not a common password and not the person's name or email.
 * A partial mix is "good". A thin, common or personal password is "weak".
 */
export function passwordStrength(
  password: string,
  context: PasswordContext = {},
): { tone: PasswordStrengthTone; percent: number } {
  const met = passwordRuleResults(password).filter((rule) => rule.met).length;
  const length = password.length;
  const percent =
    length === 0
      ? 0
      : Math.max(8, Math.round((Math.min(length, 16) / 16) * 55 + (met / PASSWORD_RULES.length) * 45));
  const blocked =
    length > 0 && (isCommonPassword(password) || passwordContainsPersonalInfo(password, context));
  const tone: PasswordStrengthTone =
    passwordQualityMessage(password, context) === null ? "strong" : !blocked && met >= 3 ? "good" : "weak";
  return { tone, percent };
}

const LOWER = "abcdefghijkmnopqrstuvwxyz";
const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGITS = "23456789";
const SYMBOLS = "!@#$%&*?";

function pick(chars: string): string {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return chars[bytes[0]! % chars.length]!;
}

function shuffle(chars: string[]): string[] {
  const bytes = new Uint32Array(chars.length);
  crypto.getRandomValues(bytes);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = bytes[i]! % (i + 1);
    const current = chars[i]!;
    chars[i] = chars[j]!;
    chars[j] = current;
  }
  return chars;
}

function randomPassword(): string {
  const required = [pick(LOWER), pick(UPPER), pick(DIGITS), pick(SYMBOLS)];
  const alphabet = LOWER + UPPER + DIGITS + SYMBOLS;
  const rest = Array.from({ length: 12 }, () => pick(alphabet));
  return shuffle([...required, ...rest]).join("");
}

/** A 16-character password that already meets every rule. */
export function generatePassword(context: PasswordContext = {}): string {
  for (;;) {
    const candidate = randomPassword();
    if (passwordQualityMessage(candidate, context) === null) return candidate;
  }
}
