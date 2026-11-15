import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { consumerQueueName, EVENT_CONSUMERS, startBoss, type StartableBoss } from './boss.js';

const ROOT = resolve(fileURLToPath(import.meta.url), '..', '..', '..', '..');

/**
 * La lista de consumidores tiene que ser exacta: si falta un servicio, sus eventos
 * se pierden cuando la pila arranca desordenada (el fallo medido el 2026-10-04); si
 * sobra uno, se le crea una cola que nadie trabaja y se llena de trabajos muertos.
 *
 * Se comprueba contra el código: quién llama a `registerDomainEventHandler`.
 */
describe('consumidores de eventos', () => {
  const consumidoresDelCodigo = (): string[] => {
    const servicios = readdirSync(resolve(ROOT, 'services'), { withFileTypes: true })
      .filter((entrada) => entrada.isDirectory())
      .map((entrada) => entrada.name);

    return servicios
      .filter((servicio) => {
        const index = resolve(ROOT, 'services', servicio, 'src', 'index.ts');
        try {
          return readFileSync(index, 'utf8').includes('registerDomainEventHandler');
        } catch {
          return false;
        }
      })
      .sort();
  };

  it('son los cinco servicios que registran un manejador, ni uno más', () => {
    expect([...EVENT_CONSUMERS].sort()).toEqual(consumidoresDelCodigo());
  });

  it('el gateway no consume: no se le crea cola', () => {
    expect(EVENT_CONSUMERS).not.toContain('gateway');
  });

  it('cada consumidor tiene su cola con el prefijo del catálogo', () => {
    for (const servicio of EVENT_CONSUMERS) {
      expect(consumerQueueName(servicio)).toBe(`domain-events.${servicio}`);
    }
  });
});

describe('arranque de pg-boss ante carreras de esquema', () => {
  const pgError = (code: string, message: string): Error & { code: string } =>
    Object.assign(new Error(message), { code });

  it.each([
    ['42710', 'ya existe un tipo «job_state»'],
    ['42P07', 'la relación «job» ya existe'],
    ['40001', 'no se pudo serializar el acceso por actualización concurrente'],
    ['40P01', 'interbloqueo detectado'],
    ['23505', 'llave duplicada viola restricción de unicidad «pg_type_typname_nsp_index»'],
    ['22012', 'división por cero'],
  ])(
    'reintenta ante el código PostgreSQL %s y arranca cuando el otro proceso termina',
    async (code, message) => {
      let intentos = 0;
      const boss: StartableBoss = {
        start: async () => {
          intentos += 1;
          if (intentos < 3) throw pgError(code, message);
          return boss;
        },
      };

      const started = await startBoss(boss, { baseDelayMs: 0 });
      expect(started).toBe(boss);
      expect(intentos).toBe(3);
    },
  );

  it('reconoce el código SQLSTATE cuando viene envuelto en error.cause', async () => {
    let intentos = 0;
    const boss: StartableBoss = {
      start: async () => {
        intentos += 1;
        if (intentos === 1) {
          throw new Error('fallo de pg-boss', {
            cause: pgError('42710', 'ya existe un tipo «job_state»'),
          });
        }
        return boss;
      },
    };

    await startBoss(boss, { baseDelayMs: 0 });
    expect(intentos).toBe(2);
  });

  it('no reintenta errores ajenos a la carrera (p. ej. credenciales o red)', async () => {
    let intentos = 0;
    const fatal = pgError('28P01', 'la autentificación password falló');
    const boss: StartableBoss = {
      start: async () => {
        intentos += 1;
        throw fatal;
      },
    };

    await expect(startBoss(boss, { baseDelayMs: 0 })).rejects.toBe(fatal);
    expect(intentos).toBe(1);
  });

  it('agota los reintentos y propaga el último error si el bloqueo persiste', async () => {
    let intentos = 0;
    const boss: StartableBoss = {
      start: async () => {
        intentos += 1;
        throw pgError('42710', 'ya existe un tipo «job_state»');
      },
    };

    await expect(startBoss(boss, { maxAttempts: 4, baseDelayMs: 0 })).rejects.toThrow(
      'ya existe un tipo «job_state»',
    );
    expect(intentos).toBe(4);
  });

  it('espera el retroceso corto entre intentos cuando baseDelayMs > 0', async () => {
    let intentos = 0;
    const boss: StartableBoss = {
      start: async () => {
        intentos += 1;
        if (intentos === 1) throw pgError('42710', 'ya existe un tipo «job_state»');
        return boss;
      },
    };

    const started = await startBoss(boss, { baseDelayMs: 5 });
    expect(started).toBe(boss);
    expect(intentos).toBe(2);
  });
});
