import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

import { darkColors, lightColors } from '@/theme';

// Hintergrund schon vor dem Laden der App passend zu hell oder dunkel.
const PAGE = `body{background:${lightColors.background}}@media (prefers-color-scheme:dark){body{background:${darkColors.background}}}`;

// Grundgerüst der Webseite (nur Web). Startet mit Deutsch; der LanguageProvider setzt lang auf die gewählte Sprache.
// headNodes/bodyNodes enthalten Styles und App-Scripts – ohne sie lädt die App nicht.
export default function Root({ children }: PropsWithChildren) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  return (
    <html {...htmlAttributes} lang="de">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="color-scheme" content="light dark" />
        <style dangerouslySetInnerHTML={{ __html: PAGE }} />
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
