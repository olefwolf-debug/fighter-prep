// Server-Funktion: POST /api/einladung – prüft nur den Einladungscode. Ruft die KI nicht auf und kostet nichts.

import { checkAccess } from '@/lib/tester-access';

export async function POST(request: Request) {
  const access = checkAccess(request);
  return access.ok ? Response.json({ ok: true }) : Response.json({ error: access.message }, { status: access.status });
}
