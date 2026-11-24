// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  DISPLAY_NAME_MIN: 1,
  DISPLAY_NAME_MAX: 100,
  EMAIL_MAX: 254,
  PROJECT_NAME_MIN: 1,
  PROJECT_NAME_MAX: 60,
  TASK_TITLE_MIN: 1,
  TASK_TITLE_MAX: 200,
  TASK_DESCRIPTION_MAX: 2000,
  TAG_MIN: 1,
  TAG_MAX: 30,
  TAGS_COUNT_MAX: 10,
  HEX_COLOR_PATTERN: /^#[0-9a-fA-F]{6}$/,
  TIME_24H_PATTERN: /^([01]\d|2[0-3]):[0-5]\d$/,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;

export function sanitizeTaskTitle(raw: string): string {
  return raw.trim().slice(0, VALIDATION_LIMITS.TASK_TITLE_MAX);
}

export function sanitizeTaskDescription(raw: string): string {
  return raw.trim().slice(0, VALIDATION_LIMITS.TASK_DESCRIPTION_MAX);
}

export function sanitizeProjectName(raw: string): string {
  return raw.trim().slice(0, VALIDATION_LIMITS.PROJECT_NAME_MAX);
}

export function sanitizeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const tag of tags) {
    const cleaned = tag.trim().slice(0, VALIDATION_LIMITS.TAG_MAX);
    if (cleaned.length >= VALIDATION_LIMITS.TAG_MIN && !seen.has(cleaned.toLowerCase())) {
      seen.add(cleaned.toLowerCase());
      result.push(cleaned);
    }
    if (result.length >= VALIDATION_LIMITS.TAGS_COUNT_MAX) break;
  }
  return result;
}

export function sanitizeDueTime(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  return VALIDATION_LIMITS.TIME_24H_PATTERN.test(trimmed) ? trimmed : null;
}

export function sanitizeColor(raw: string): string {
  return VALIDATION_LIMITS.HEX_COLOR_PATTERN.test(raw) ? raw : '#526B52';
}
