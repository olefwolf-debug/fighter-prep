// Handy: PDF auf dem Gerät erzeugen und das Teilen-Menü öffnen. Nichts geht an einen Server.

import { File, Paths } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

/** A4 bei 72 Punkten pro Zoll. */
const A4 = { width: 595, height: 842 };
const MARGIN = 40;

/** Entfernt die zuletzt erzeugten PDFs aus dem Zwischenspeicher der App. */
export async function deleteSharedPdfs(): Promise<void> {
  for (const item of Paths.cache.list()) if (item instanceof File && item.name.endsWith('.pdf')) item.delete();
}

export async function sharePdf(html: string, fileName: string): Promise<void> {
  if (!(await isAvailableAsync())) throw new Error('Teilen nicht verfügbar');
  const { uri } = await printToFileAsync({ html, ...A4, margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } });
  // Lesbarer Name statt Zufallsname; die Datei vom letzten Mal wird ersetzt.
  const file = new File(uri);
  const target = new File(Paths.cache, fileName);
  await file.move(target, { overwrite: true });
  await shareAsync(target.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: fileName });
}
