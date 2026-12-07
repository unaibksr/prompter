const VARIABLE_REGEX = /\{\{([a-zA-Z0-9_ .-]+)\}\}/g;

/**
 * Extracts unique variable names from `{{VARIABLE_NAME}}` placeholders in order of appearance.
 */
export function extractVariables(content: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const match of content.matchAll(VARIABLE_REGEX)) {
    const name = match[1].trim();
    if (name && !seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  }

  return result;
}

/**
 * Replaces `{{VARIABLE_NAME}}` placeholders with user-provided values.
 * Leaves unfilled variables intact so the user sees what remains in live preview.
 */
export function fillVariables(
  content: string,
  values: Record<string, string>
): string {
  return content.replace(VARIABLE_REGEX, (full, rawName: string) => {
    const key = rawName.trim();
    const val = values[key];
    return val !== undefined && val !== '' ? val : full;
  });
}

/**
 * Formats a variable key like `TARGET_LANGUAGE` into a readable label `Target Language`.
 */
export function formatVariableLabel(name: string): string {
  return name
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}
