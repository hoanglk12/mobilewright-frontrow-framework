import 'dotenv/config';
import { z } from 'zod';

const emptyToUndefined = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    schema,
  );

export const envSchema = z.object({
  MOBILENEXT_API_KEY: emptyToUndefined(z.string().trim().min(1).optional()),
  MOBILENEXT_TOKEN: emptyToUndefined(z.string().trim().min(1).optional()),
  IOS_BUNDLE_ID: emptyToUndefined(z.string().trim().min(1).default('app.frontrow.qa')),
  IOS_IPA_PATH: emptyToUndefined(z.string().trim().min(1).default('./apps/FrontRow.ipa')),
  IOS_SIM_APP_PATH: emptyToUndefined(z.string().trim().min(1).default('./apps/FrontRow.app.zip')),
  TEST_TIMEOUT_MS: emptyToUndefined(z.coerce.number().int().positive().default(60_000)),
  CI: z
    .preprocess((value) => value === true || value === 'true' || value === '1', z.boolean())
    .default(false),
});

export type EnvConfig = z.infer<typeof envSchema>;

/**
 * Validate environment variables using Zod without leaking secret values in errors.
 */
export function parseEnv(source: Record<string, string | undefined> = process.env): EnvConfig {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const failedKeys = Array.from(
      new Set(result.error.issues.map((issue) => issue.path.join('.') || '<root>')),
    );
    throw new Error(`Invalid environment configuration for key(s): ${failedKeys.join(', ')}`);
  }
  return result.data;
}

export const env: EnvConfig = parseEnv(process.env);
