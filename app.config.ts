// Ergänzt app.json. Normalerweise unverändert.
// Nur für die Vorschau auf GitHub Pages (FP_VORSCHAU=1): statische Seiten ohne Server,
// unter einem Unterordner: Standard /fighter-prep-vorschau, über FP_BASE_URL änderbar
// (GitHub Pages direkt aus fighter-prep nutzt /fighter-prep).

import type { ConfigContext, ExpoConfig } from 'expo/config';

export const VORSCHAU_BASE_URL = process.env.FP_BASE_URL || '/fighter-prep-vorschau';

export default ({ config }: ConfigContext): ExpoConfig => {
  const base = config as ExpoConfig;
  if (process.env.FP_VORSCHAU !== '1') return base;

  return {
    ...base,
    web: { ...base.web, output: 'static' },
    experiments: { ...base.experiments, baseUrl: VORSCHAU_BASE_URL },
    plugins: (base.plugins ?? []).map((p) => (p === 'expo-router' ? ['expo-router', { apiRoutes: false }] : p)),
  };
};
