// Browser: Druckfenster öffnen (dort „Als PDF speichern“). expo-print würde im Browser die ganze Seite drucken,
// deshalb kommt das Dokument in einen unsichtbaren Rahmen.

export async function sharePdf(html: string, _fileName: string): Promise<void> {
  document.getElementById('fp-print')?.remove();
  const frame = document.createElement('iframe');
  frame.id = 'fp-print';
  frame.setAttribute('aria-hidden', 'true');
  // Skripte bleiben im Dokument gesperrt, auch wenn doch einmal HTML in einem Text landen sollte.
  frame.setAttribute('sandbox', 'allow-same-origin allow-modals');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  await new Promise<void>((resolve) => {
    frame.onload = () => resolve();
    frame.srcdoc = html;
    document.body.appendChild(frame);
  });
  if (!frame.contentWindow) throw new Error('Teilen nicht verfügbar');
  frame.contentWindow.focus();
  frame.contentWindow.print();
}

/** Im Browser legt die App keine PDF-Dateien ab. */
export async function deleteSharedPdfs(): Promise<void> {}
