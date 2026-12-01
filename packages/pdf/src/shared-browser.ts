import { chromium, type Browser, type Page } from 'playwright';

export interface SharedChromiumBrowserOptions {
  executablePath?: string | undefined;
  /** Cierra el navegador tras tantos ms sin renders (0 = nunca cierra por inactividad). */
  idleCloseMs?: number | undefined;
  /** Fábrica inyectable para pruebas sin lanzar Chromium real. */
  launchImpl?: (() => Promise<Browser>) | undefined;
}

export interface SharedChromiumBrowser {
  withPage: <T>(timeoutMs: number, fn: (page: Page) => Promise<T>) => Promise<T>;
  isRunning: () => boolean;
  close: () => Promise<void>;
}

/**
 * Mantiene un único proceso Chromium compartido entre todos los módulos que generan PDF
 * (`clinical`, `billing`, `reporting`) con cola secuencial y cierre automático por
 * inactividad para liberar RAM en PaaS.
 */
export const createSharedChromiumBrowser = (
  options: SharedChromiumBrowserOptions = {},
): SharedChromiumBrowser => {
  const idleCloseMs = Math.max(0, options.idleCloseMs ?? 120_000);
  let browser: Browser | null = null;
  let cola: Promise<unknown> = Promise.resolve();
  let activeTasks = 0;
  let idleTimer: NodeJS.Timeout | undefined;
  let closed = false;

  const clearIdleTimer = (): void => {
    if (idleTimer !== undefined) {
      clearTimeout(idleTimer);
      idleTimer = undefined;
    }
  };

  const closeBrowser = async (): Promise<void> => {
    clearIdleTimer();
    const instance = browser;
    browser = null;
    await instance?.close().catch(() => undefined);
  };

  const scheduleIdleClose = (): void => {
    clearIdleTimer();
    if (idleCloseMs === 0 || activeTasks > 0 || browser === null) return;
    idleTimer = setTimeout(() => {
      if (activeTasks === 0) {
        void closeBrowser();
      }
    }, idleCloseMs);
    idleTimer.unref?.();
  };

  const launch = async (): Promise<Browser> => {
    if (browser !== null && browser.isConnected()) return browser;
    browser =
      options.launchImpl !== undefined
        ? await options.launchImpl()
        : await chromium.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-dev-shm-usage'],
            ...(options.executablePath === undefined
              ? {}
              : { executablePath: options.executablePath }),
          });
    return browser;
  };

  const withPage = <T>(timeoutMs: number, fn: (page: Page) => Promise<T>): Promise<T> => {
    const tarea = async (): Promise<T> => {
      if (closed) {
        throw new Error('El navegador compartido de PDF ya fue cerrado');
      }
      clearIdleTimer();
      activeTasks += 1;
      let page: Page | undefined;
      try {
        const instance = await launch();
        page = await instance.newPage();
        page.setDefaultTimeout(timeoutMs);
        return await fn(page);
      } finally {
        await page?.close().catch(() => undefined);
        activeTasks -= 1;
        scheduleIdleClose();
      }
    };

    const resultado = cola.then(tarea, tarea);
    cola = resultado.catch(() => undefined);
    return resultado;
  };

  return {
    withPage,
    isRunning: () => browser !== null && browser.isConnected(),
    close: async () => {
      closed = true;
      await cola.catch(() => undefined);
      await closeBrowser();
    },
  };
};
