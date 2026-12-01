import { describe, expect, it, vi } from 'vitest';

import { acquireAdvisoryLock, type AdvisoryLockClientLike } from './advisory-lock.js';

const createFakeClient = (outcomes: boolean[]) => {
  let index = 0;
  const queries: { sql: string; params?: readonly unknown[] | undefined }[] = [];
  let connected = false;
  let ended = false;

  const client: AdvisoryLockClientLike = {
    connect: async () => {
      connected = true;
    },
    query: async <TRow extends Record<string, unknown>>(
      sql: string,
      params?: readonly unknown[],
    ) => {
      queries.push({ sql, params });
      if (sql.includes('pg_try_advisory_lock')) {
        const acquired = outcomes[Math.min(index, outcomes.length - 1)] ?? false;
        index += 1;
        return { rows: [{ acquired } as unknown as TRow] };
      }
      return { rows: [] };
    },
    end: async () => {
      ended = true;
    },
    on: () => client,
  };

  return {
    client,
    queries,
    state: () => ({ connected, ended }),
  };
};

describe('acquireAdvisoryLock', () => {
  it('espera hasta adquirir el bloqueo y lo libera al cerrar', async () => {
    const fake = createFakeClient([false, false, true]);
    const onWaiting = vi.fn();

    const handle = await acquireAdvisoryLock({
      connectionString: 'postgres://u:p@127.0.0.1:5432/db',
      lockKey: 12345,
      retryMs: 100,
      onWaiting,
      createClient: () => fake.client,
    });

    expect(onWaiting).toHaveBeenCalledTimes(1);
    expect(handle.isHeld()).toBe(true);
    expect(fake.queries.filter((q) => q.sql.includes('pg_try_advisory_lock'))).toHaveLength(3);

    await handle.release();
    await handle.release();

    expect(handle.isHeld()).toBe(false);
    expect(fake.queries.filter((q) => q.sql.includes('pg_advisory_unlock'))).toHaveLength(1);
    expect(fake.state()).toEqual({ connected: true, ended: true });
  });

  it('aborta limpiamente si se cancela la señal mientras espera', async () => {
    const fake = createFakeClient([false]);
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 30);

    await expect(
      acquireAdvisoryLock({
        connectionString: 'postgres://u:p@127.0.0.1:5432/db',
        lockKey: 999,
        retryMs: 200,
        signal: controller.signal,
        createClient: () => fake.client,
      }),
    ).rejects.toThrow(/cancelada/i);

    expect(fake.state().ended).toBe(true);
  });
});
