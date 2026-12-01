import { describe, expect, it } from 'vitest';

import { rewritePublicSchemaForTarget } from './migrate.js';

describe('rewritePublicSchemaForTarget', () => {
  it('replaces Drizzle CREATE SEQUENCE and REFERENCES public schema prefixes', () => {
    const input = [
      'CREATE SEQUENCE "public"."ticket_seq" INCREMENT BY 1 START WITH 1;',
      'ALTER TABLE "appointments" ADD CONSTRAINT "fk_req" FOREIGN KEY ("request_id") REFERENCES "public"."appointment_requests"("id") ON DELETE set null;',
      'ALTER TABLE "device_tokens" ADD CONSTRAINT "fk_user" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id");',
    ].join('\n');

    const schedulingOut = rewritePublicSchemaForTarget(input, 'odonto_scheduling');
    expect(schedulingOut).toContain('CREATE SEQUENCE "odonto_scheduling"."ticket_seq"');
    expect(schedulingOut).toContain('REFERENCES "odonto_scheduling"."appointment_requests"("id")');
    expect(schedulingOut).not.toContain('"public".');

    const identityOut = rewritePublicSchemaForTarget(input, 'odonto_identity');
    expect(identityOut).toContain('REFERENCES "odonto_identity"."users"("id")');
  });

  it('leaves string literals and non-schema identifiers untouched', () => {
    const input = `SELECT 'public.users' AS note, "public_url" FROM "settings";`;
    expect(rewritePublicSchemaForTarget(input, 'odonto_identity')).toBe(input);
  });

  it('returns SQL unchanged when target schema is public', () => {
    const input = 'CREATE SEQUENCE "public"."ticket_seq";';
    expect(rewritePublicSchemaForTarget(input, 'public')).toBe(input);
  });

  it('rejects invalid schema identifiers', () => {
    expect(() => rewritePublicSchemaForTarget('SELECT 1;', 'bad;drop table users')).toThrow();
    expect(() => rewritePublicSchemaForTarget('SELECT 1;', '')).toThrow();
  });
});
