import { defineConfig, type MobilewrightUseOptions } from 'mobilewright';
import { MobileNextDriver } from '@mobilewright/driver-mobilenext';
import { env } from './src/config/env.schema.ts';

type FrameworkUseOptions = MobilewrightUseOptions & {
  video?: 'off' | 'on' | 'retain-on-failure';
};

const sharedUse: FrameworkUseOptions = {
  bundleId: env.IOS_BUNDLE_ID,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
  actionTimeout: 10_000,
  appLaunchTimeout: 30_000,
  installTimeout: 120_000,
};

export default defineConfig({
  testDir: './tests',
  bundleId: env.IOS_BUNDLE_ID,
  timeout: env.TEST_TIMEOUT_MS,
  viewTree: 'on-failure',
  retries: env.CI ? 2 : 0,
  workers: env.CI ? 2 : 1,
  forbidOnly: env.CI,
  failOnFlakyTests: env.CI,
  reporter: env.CI ? [['blob'], ['list']] : [['list'], ['html', { open: 'never' }]],
  expect: {
    timeout: 10_000,
  },
  use: sharedUse,
  ...(env.MOBILENEXT_API_KEY
    ? { driver: new MobileNextDriver({ apiKey: env.MOBILENEXT_API_KEY }) }
    : {}),
  projects: [
    {
      name: 'ios-cloud',
      use: {
        platform: 'ios',
        deviceType: 'real',
        osVersion: '>=18',
        bundleId: env.IOS_BUNDLE_ID,
        installApps: [env.IOS_IPA_PATH],
      },
    },
    {
      name: 'ios-sim',
      use: {
        platform: 'ios',
        deviceType: 'simulator',
        deviceName: /iPhone/,
        osVersion: '>=18',
        bundleId: env.IOS_BUNDLE_ID,
        installApps: [env.IOS_SIM_APP_PATH],
      },
    },
  ],
});
