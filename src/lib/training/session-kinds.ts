// Arten von Zusatzeinheiten – ohne Abhängigkeiten, damit die Anzeige-Seiten klein bleiben.

export const SESSION_KINDS = ['kraft', 'ausdauer', 'intervalle', 'technik', 'mobilitaet', 'regeneration'] as const;

export type SessionKind = (typeof SESSION_KINDS)[number];

export const SESSION_KIND_LABEL: Record<SessionKind, string> = {
  kraft: 'Kraft',
  ausdauer: 'Ausdauer',
  intervalle: 'Intervalle',
  technik: 'Technik',
  mobilitaet: 'Mobilität',
  regeneration: 'Regeneration',
};
