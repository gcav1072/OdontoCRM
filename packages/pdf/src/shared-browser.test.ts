import type { Browser, Page } from 'playwright';
import { describe, expect, it, vi } from 'vitest';

import { createSharedChromiumBrowser } from './shared-browser.js';

const createFakeBrowser = () => {
  let connected = true;
  const closeSpy = vi.fn(async () => {
    connected = false;
  });
  const pageCloseSpy = vi.fn(async () => undefined);
  const setDefaultTimeoutSpy = vi.fn();

  const browser = {
    isConnected: () => connected,
    newPage: vi.fn(
      async () =>
        ({
          setDefaultTimeout: setDefaultTimeoutSpy,
          close: pageCloseSpy,
        }) as unknown as Page,
    ),
    close: closeSpy,
  } as unknown as Browser;

  return { browser, closeSpy, pageCloseSpy, setDefaultTimeoutSpy };
};

describe('createSharedChromiumBrowser', () => {
  it('reutiliza una sola instancia de navegador y serializa páginas', async () => {
    const fake = createFakeBrowser();
    const launchImpl = vi.fn(async () => fake.browser);
    const shared = createSharedChromiumBrowser({ idleCloseMs: 0, launchImpl });

    const order: string[] = [];
    await Promise.all([
      shared.withPage(5000, async () => {
        order.push('start-1');
        await new Promise((r) => setTimeout(r, 20));
        order.push('end-1');
      }),
      shared.withPage(5000, async () => {
        order.push('start-2');
        order.push('end-2');
      }),
    ]);

    expect(launchImpl).toHaveBeenCalledTimes(1);
    expect(order).toEqual(['start-1', 'end-1', 'start-2', 'end-2']);
    expect(fake.pageCloseSpy).toHaveBeenCalledTimes(2);
    expect(shared.isRunning()).toBe(true);

    await shared.close();
    await shared.close();
    expect(fake.closeSpy).toHaveBeenCalledTimes(1);
    expect(shared.isRunning()).toBe(false);
  });

  it('cierra Chromium tras idleCloseMs sin tareas activas', async () => {
    const fake = createFakeBrowser();
    const shared = createSharedChromiumBrowser({
      idleCloseMs: 30,
      launchImpl: async () => fake.browser,
    });

    await shared.withPage(1000, async () => 'ok');
    expect(shared.isRunning()).toBe(true);

    await new Promise((r) => setTimeout(r, 70));
    expect(fake.closeSpy).toHaveBeenCalledTimes(1);
    expect(shared.isRunning()).toBe(false);
  });
});
