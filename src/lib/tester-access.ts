// NUR AUF DEM SERVER: Einladungscodes. Nur wer einen gültigen Code hat, darf Pläne erstellen (jeder Plan kostet Geld).
// Die Codes stehen in der Server-Einstellung TESTER_CODES, z. B. "Max:ABCD-EFGH-JKLM, Lisa:NPQR-STUV-WXYZ" – nie im Code.
// Fehlt die Einstellung, ist der Server im Internet zu; nur beim Entwickeln am eigenen PC geht es ohne Code.

import { msg } from '@/i18n';
import { CODE_NEEDED_TEXT, TESTER_CODE_HEADER, normalizeCode } from '@/lib/tester-code';

/** Kürzere Codes ließen sich durch Ausprobieren erraten und gelten deshalb nicht. */
export const MIN_CODE_LENGTH = 12;

export type Access = { ok: true; tester: string | null } | { ok: false; message: string; status: number };

export function parseTesterCodes(raw: string): { tester: string; code: string }[] {
  return raw
    .split(',')
    .map((entry) => {
      const at = entry.lastIndexOf(':');
      return { tester: entry.slice(0, Math.max(at, 0)).trim(), code: normalizeCode(entry.slice(at + 1)) };
    })
    .filter((e) => e.tester !== '' && e.code.length >= MIN_CODE_LENGTH);
}

/** Vergleich, dessen Dauer nichts über den richtigen Code verrät. */
function sameCode(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < b.length; i++) diff |= (a.charCodeAt(i) || 0) ^ b.charCodeAt(i);
  return diff === 0;
}

export function checkAccess(
  request: Request,
  setting: string | undefined = process.env.TESTER_CODES,
  development: boolean = process.env.NODE_ENV === 'development',
): Access {
  if (!setting?.trim()) {
    if (development) return { ok: true, tester: null };
    console.error('[einladung] TESTER_CODES fehlt – der Server erstellt keine Pläne.');
    return { ok: false, message: msg('Der Server ist noch nicht eingerichtet (Einladungscodes fehlen).'), status: 503 };
  }
  const given = normalizeCode(request.headers.get(TESTER_CODE_HEADER) ?? '');
  const match = parseTesterCodes(setting).filter((e) => sameCode(given, e.code))[0];
  return match ? { ok: true, tester: match.tester } : { ok: false, message: CODE_NEEDED_TEXT, status: 401 };
}

/** Schlüssel fürs Tageslimit: der Tester zählt, nicht die Kennung, die das Handy selbst mitschickt. */
export const usageKey = (tester: string | null, deviceId: string | undefined) => (tester === null ? deviceId : `tester:${tester}`);
