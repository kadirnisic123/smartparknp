// Input validation shared by client forms (and, later, server routes).

/** Serbian plates, e.g. NP-123-AB, NP 1234 AB, BG123AB. */
const PLATE_RE = /^([A-ZČĆŠŽĐ]{2})[\s-]?(\d{3,5})[\s-]?([A-ZČĆŠŽĐ]{1,2})$/;

export function normalizePlate(input: string): string | null {
  const m = input.trim().toUpperCase().match(PLATE_RE);
  if (!m) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function passwordIssues(pw: string): string | null {
  if (pw.length < 8) return "Lozinka mora imati najmanje 8 karaktera.";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Lozinka mora sadržati slova i bar jednu cifru.";
  return null;
}
