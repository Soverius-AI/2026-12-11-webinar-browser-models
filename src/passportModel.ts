export const passportPrompt =
  'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.';

export function parsePassportResponse(text: string): unknown {
  return JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/gi, ''));
}
