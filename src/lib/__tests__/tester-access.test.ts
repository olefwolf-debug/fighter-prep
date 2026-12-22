import { POST as checkCode } from '@/app/api/einladung+api';
import { POST as nutrition } from '@/app/api/nutrition-plan+api';
import { POST as training } from '@/app/api/training-plan+api';
import { resetRateLimit, takeGeneration } from '@/lib/rate-limit';
import { checkAccess, parseTesterCodes, usageKey } from '@/lib/tester-access';
import { CODE_NEEDED_TEXT } from '@/lib/tester-code';

const CODES = 'Max:ABCD-EFGH-JKLM, Lisa:NPQR-STUV-WXYZ';
const request = (code?: string) => new Request('http://localhost/api', { method: 'POST', headers: code === undefined ? {} : { 'x-tester-code': code }, body: '{}' });

describe('Einladungscode', () => {
  const before = process.env.TESTER_CODES;
  const log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  afterEach(() => {
    if (before === undefined) delete process.env.TESTER_CODES;
    else process.env.TESTER_CODES = before;
  });
  afterAll(() => log.mockRestore());

  it('gültiger Code: richtiger Tester, Schreibweise egal', () => {
    expect(checkAccess(request('ABCD-EFGH-JKLM'), CODES, false)).toEqual({ ok: true, tester: 'Max' });
    expect(checkAccess(request(' npqr stuv wxyz '), CODES, false)).toEqual({ ok: true, tester: 'Lisa' });
  });

  it('falscher, fehlender, gekürzter oder verlängerter Code: abgelehnt, auch beim Entwickeln', () => {
    for (const code of [undefined, '', 'ABCD', 'ABCD-EFGH-JKL', 'ABCD-EFGH-JKLMN', 'Max', 'ABCD-EFGH-JKLX']) {
      for (const dev of [true, false]) expect(checkAccess(request(code), CODES, dev)).toEqual({ ok: false, message: CODE_NEEDED_TEXT, status: 401 });
    }
  });

  it('ohne Einstellung: im Internet zu, nur beim Entwickeln offen', () => {
    for (const empty of ['', '  ']) {
      expect(checkAccess(request('ABCD-EFGH-JKLM'), empty, false)).toMatchObject({ ok: false, status: 503 });
      expect(checkAccess(request(), empty, true)).toEqual({ ok: true, tester: null });
    }
  });

  it('zu kurze oder namenlose Einträge gelten nicht und öffnen nichts', () => {
    expect(parseTesterCodes('Max:ABC, :ABCD-EFGH-JKLM, ABCD-EFGH-JKLM,,')).toEqual([]);
    expect(checkAccess(request('ABC'), 'Max:ABC', true)).toMatchObject({ ok: false, status: 401 });
    expect(checkAccess(request(''), 'Max:', true)).toMatchObject({ ok: false, status: 401 });
  });

  it('Server-Funktionen lehnen ohne Code ab, bevor irgendetwas gelesen wird', async () => {
    process.env.TESTER_CODES = CODES;
    for (const post of [training, nutrition, checkCode]) {
      const response = await post(request('FALSCH-FALSCH'));
      expect(response.status).toBe(401);
      expect(await response.json()).toEqual({ error: CODE_NEEDED_TEXT });
    }
    expect((await checkCode(request('ABCD-EFGH-JKLM'))).status).toBe(200);
    // Mit Code geht es weiter bis zur Prüfung der Daten (leer → 400), ohne KI.
    for (const post of [training, nutrition]) expect((await post(request('ABCD-EFGH-JKLM'))).status).toBe(400);
  });

  it('Tageslimit hängt am Tester: ein neues Gerät hilft nicht', () => {
    resetRateLimit();
    for (let i = 0; i < 5; i++) expect(takeGeneration(usageKey('Max', `geraet000${i}`), '2027-01-01')).toBe(true);
    expect(takeGeneration(usageKey('Max', 'geraet9999'), '2027-01-01')).toBe(false);
    expect(takeGeneration(usageKey('Lisa', 'geraet9999'), '2027-01-01')).toBe(true);
    expect(usageKey(null, 'geraet0001')).toBe('geraet0001');
  });
});
