// Einladungscode: was App und Server gemeinsam brauchen.

import { msg } from '@/i18n';

export const TESTER_CODE_HEADER = 'x-tester-code';

export const CODE_NEEDED_TEXT = msg('Für neue Pläne brauchst du einen gültigen Einladungscode.');

/** Groß-/Kleinschreibung, Striche und Leerzeichen sind egal. */
export const normalizeCode = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40);
