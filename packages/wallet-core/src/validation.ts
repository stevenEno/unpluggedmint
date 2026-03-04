import validator from "validator";

const MAX_NAME_LENGTH = 50;
const MAX_INTERESTS = 10;

export function sanitizeEmail(input: string): string {
  const trimmed = input.trim();
  if (!validator.isEmail(trimmed)) {
    throw new Error("Invalid email address");
  }
  return validator.normalizeEmail(trimmed) || trimmed;
}

export function sanitizeName(input: string): string {
  const stripped = validator.stripLow(validator.escape(input.trim()));
  if (stripped.length === 0) {
    throw new Error("Name cannot be empty");
  }
  return stripped.slice(0, MAX_NAME_LENGTH);
}

export function sanitizeInterests(input: string[]): string[] {
  return input
    .slice(0, MAX_INTERESTS)
    .map((item) => item.trim().replace(/[^a-zA-Z0-9 ]/g, ""))
    .filter((item) => item.length > 0);
}
