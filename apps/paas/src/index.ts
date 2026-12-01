import { loadPaasConfig } from './config.js';
import { createPaasRuntime } from './server.js';

const main = async (): Promise<void> => {
  const config = loadPaasConfig();
  const runtime = await createPaasRuntime({ config });

  const shutdown = (signal: string): void => {
    const logger = (runtime.publicApp ?? runtime.internalApp).log;
    logger.info({ signal }, 'Cerrando OdontoCRM PaaS…');
    void runtime
      .close()
      .then(() => process.exit(0))
      .catch((error: unknown) => {
        logger.error({ err: error }, 'Error al cerrar OdontoCRM PaaS');
        process.exit(1);
      });
  };

  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => shutdown(signal));
  }

  const logger = (runtime.publicApp ?? runtime.internalApp).log;
  logger.info(
    {
      mode: config.PAAS_MODE,
      publicUrl: runtime.publicUrl,
      storage: config.STORAGE_DRIVER,
    },
    'OdontoCRM PaaS listo',
  );
};

main().catch((error: unknown) => {
  // eslint-disable-next-line no-console -- el logger todavía no está configurado
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
