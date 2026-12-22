// Arten von Zusatzeinheiten – ohne Abhängigkeiten, damit die Anzeige-Seiten klein bleiben.

import { msg } from '@/i18n';

export const SESSION_KINDS = ['kraft', 'ausdauer', 'intervalle', 'technik', 'mobilitaet', 'regeneration'] as const;

export type SessionKind = (typeof SESSION_KINDS)[number];

export const SESSION_KIND_LABEL: Record<SessionKind, string> = {
  kraft: msg('Kraft'),
  ausdauer: msg('Ausdauer'),
  intervalle: msg('Intervalle'),
  technik: msg('Technik'),
  mobilitaet: msg('Mobilität'),
  regeneration: msg('Regeneration'),
};
