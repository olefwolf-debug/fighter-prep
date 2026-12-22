// Testversion erst ab 18: Formular und Server lehnen Jüngere ab.
import { demoProfile } from '@/lib/demo';
import { FighterProfileSchema } from '@/lib/profile-schema';
import { validateDraft } from '@/lib/profile-validation';

jest.mock('@/config/release', () => ({ ...jest.requireActual('@/config/release'), MINORS_ALLOWED: false, MIN_AGE: 18 }));

const TODAY = new Date(2027, 0, 1, 12);
const { profile, draft } = demoProfile(TODAY);

it('unter 18 abgelehnt, ab 18 erlaubt', () => {
  for (const age of [12, 15, 17]) {
    const result = validateDraft({ ...draft, age: String(age) }, TODAY);
    expect(result.errors.age).toBe('Diese Testversion ist erst ab 18 Jahren.');
    expect(result.profile).toBeNull();
    expect(FighterProfileSchema.safeParse({ ...profile, age }).success).toBe(false);
  }
  for (const age of [18, 40]) {
    expect(validateDraft({ ...draft, age: String(age) }, TODAY).errors).toEqual({});
    expect(FighterProfileSchema.safeParse({ ...profile, age }).success).toBe(true);
  }
});
