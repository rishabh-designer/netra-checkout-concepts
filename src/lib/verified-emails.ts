/** Emails that passed their OTP this session (any case, any flow): Mail
 *  Quotes and Notify Me don't ask for them again. */
const KEY = "bimanetra.verifiedEmails";

const norm = (email: string) => email.trim().toLowerCase();

function read(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

export function isEmailVerified(email: string | undefined): boolean {
  if (!email?.trim() || typeof window === "undefined") return false;
  return read().includes(norm(email));
}

export function markEmailVerified(email: string): void {
  const list = read();
  if (!list.includes(norm(email))) sessionStorage.setItem(KEY, JSON.stringify([...list, norm(email)]));
}
