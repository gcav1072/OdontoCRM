import { createSharedChromiumBrowser, type SharedChromiumBrowser } from '@odontocrm/pdf';

/**
 * El PDF del reporte, con Chromium.
 *
 * **Viene de `services/clinical/src/prescriptions/pdf-renderer.ts`** (el récipe A5):
 * mismo patrón —un navegador por proceso (o compartido vía `sharedBrowser` en PaaS), reutilizado
 * entre documentos, y una cola sencilla para no abrir dos páginas a la vez—, cambia solo el formato
 * del papel (carta **horizontal**, que es lo que pide una tabla de reporte con muchas columnas).
 */

export interface PdfRendererOptions {
  /** Ruta a un Chromium concreto; vacío usa el que administra Playwright. */
  executablePath?: string | undefined;
  /** Tope de tiempo para que el PDF salga. */
  timeoutMs: number;
  /** Navegador compartido con cierre por inactividad (usado en PaaS). */
  sharedBrowser?: SharedChromiumBrowser | undefined;
}

export interface PdfRenderer {
  /** HTML → PDF carta horizontal (devuelve los bytes). */
  render: (html: string) => Promise<Buffer>;
  /** Cierra el navegador (lo llama el apagado del servicio). */
  close: () => Promise<void>;
  /** `true` cuando el navegador ya está levantado (diagnóstico y pruebas). */
  isRunning: () => boolean;
}

export const createPdfRenderer = (options: PdfRendererOptions): PdfRenderer => {
  const ownsBrowser = options.sharedBrowser === undefined;
  const shared =
    options.sharedBrowser ??
    createSharedChromiumBrowser({
      executablePath: options.executablePath,
      idleCloseMs: 0,
    });

  const render = (html: string): Promise<Buffer> =>
    shared.withPage(options.timeoutMs, async (page) => {
      // Esquema de color EXPLÍCITO: el PDF es papel, no pantalla. Sin esto, un
      // Chromium con preferencia oscura podría pintar la plantilla en oscuro (y
      // con `printBackground` eso sale impreso). Medido en la Fase 10 con las
      // páginas que imprime el navegador.
      await page.emulateMedia({ colorScheme: 'light' });
      await page.setContent(html, { waitUntil: 'load', timeout: options.timeoutMs });
      // El evento `load` NO espera a que las `@font-face` se decodifiquen: sin esperar a
      // `document.fonts.ready`, el reporte podía salir con la pila de respaldo.
      await page.evaluate(async () => {
        // En la página (Chromium) existe `document.fonts`; el servicio compila sin la lib DOM.
        const fuentes = (globalThis as { document?: { fonts?: { ready?: Promise<unknown> } } })
          .document?.fonts;
        await fuentes?.ready;
      });
      return await page.pdf({
        format: 'Letter',
        landscape: true,
        printBackground: true,
      });
    });

  return {
    render,
    isRunning: () => shared.isRunning(),
    close: async () => {
      if (ownsBrowser) await shared.close();
    },
  };
};
