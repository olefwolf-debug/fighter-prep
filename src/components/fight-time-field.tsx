// Freiwilliges Feld „Uhrzeit des Kampfes“ – für die Uhr auf der Startseite.

import { TimeWheelField } from '@/components/time-wheel-field';
import type { ValidationErrors } from '@/lib/profile-validation';
import type { ProfileDraft } from '@/types/profile';
import { t } from '@/i18n';

export function FightTimeField({ draft, errors, set }: { draft: ProfileDraft; errors: ValidationErrors; set: (patch: Partial<ProfileDraft>) => void }) {
  return (
    <TimeWheelField
      label={t('Uhrzeit des Kampfes')}
      optional
      value={draft.fightTime ?? ''}
      onChange={(fightTime) => set({ fightTime })}
      error={errors.fightTime}
      hint={t('Damit zählt die Uhr auf der Startseite auch Stunden und Minuten. Dein Plan ändert sich dadurch nicht.')}
    />
  );
}
