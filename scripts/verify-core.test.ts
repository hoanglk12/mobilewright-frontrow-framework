import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loadConfig } from 'mobilewright';
import { env, parseEnv } from '../src/config/env.schema.ts';
import { deeplinks } from '../src/contracts/deeplinks.ts';
import { testIds } from '../src/contracts/test-ids.ts';
import {
  buildFutureClockIso,
  buildTicketPurchaseData,
  buildTransferRecipient,
} from '../src/data/factories.ts';

describe('env.schema.ts', () => {
  it('resolves defaults for an empty environment', () => {
    const parsed = parseEnv({});
    assert.equal(parsed.IOS_BUNDLE_ID, 'app.frontrow.qa');
    assert.equal(parsed.IOS_IPA_PATH, './apps/FrontRow.ipa');
    assert.equal(parsed.IOS_SIM_APP_PATH, './apps/FrontRow.app.zip');
    assert.equal(parsed.TEST_TIMEOUT_MS, 60_000);
    assert.equal(parsed.CI, false);
    assert.equal(parsed.MOBILENEXT_API_KEY, undefined);
    assert.equal(parsed.MOBILENEXT_TOKEN, undefined);
  });

  it('normalizes blank and whitespace strings to undefined or defaults', () => {
    const parsed = parseEnv({
      MOBILENEXT_API_KEY: '   ',
      TEST_TIMEOUT_MS: '',
      IOS_BUNDLE_ID: ' ',
    });
    assert.equal(parsed.MOBILENEXT_API_KEY, undefined);
    assert.equal(parsed.TEST_TIMEOUT_MS, 60_000);
    assert.equal(parsed.IOS_BUNDLE_ID, 'app.frontrow.qa');
  });

  it('parses explicit valid overrides', () => {
    const parsed = parseEnv({
      CI: 'true',
      TEST_TIMEOUT_MS: '45000',
      MOBILENEXT_API_KEY: 'dummy-placeholder-key',
    });
    assert.equal(parsed.CI, true);
    assert.equal(parsed.TEST_TIMEOUT_MS, 45_000);
    assert.equal(parsed.MOBILENEXT_API_KEY, 'dummy-placeholder-key');
  });

  it('throws secret-safe errors on invalid numeric values', () => {
    assert.throws(
      () =>
        parseEnv({
          MOBILENEXT_API_KEY: 'super-secret-sentinel',
          TEST_TIMEOUT_MS: 'invalid',
        }),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /TEST_TIMEOUT_MS/);
        assert.ok(!error.message.includes('super-secret-sentinel'));
        return true;
      },
    );

    assert.throws(
      () => parseEnv({ TEST_TIMEOUT_MS: '-10' }),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /TEST_TIMEOUT_MS/);
        return true;
      },
    );
  });
});

describe('deeplinks.ts', () => {
  it('builds navigation links verbatim', () => {
    assert.equal(deeplinks.events(), 'frontrow://events');
    assert.equal(deeplinks.eventDetail('evt_001'), 'frontrow://events/evt_001');
    assert.equal(deeplinks.buyTicket('evt_001'), 'frontrow://events/evt_001/buy');
    assert.equal(deeplinks.tickets(), 'frontrow://tickets');
    assert.equal(deeplinks.ticketDetail('tkt_001'), 'frontrow://tickets/tkt_001');
    assert.equal(deeplinks.premium(), 'frontrow://profile/premium');
    assert.equal(deeplinks.debug(), 'frontrow://debug');
  });

  it('builds QA control links verbatim', () => {
    assert.equal(deeplinks.e2eSetup(), 'frontrow://e2e/setup');
    assert.equal(deeplinks.debugReset(), 'frontrow://debug/reset');
    assert.equal(
      deeplinks.seedScenario('expired_tickets'),
      'frontrow://debug/seed/expired_tickets',
    );
    assert.equal(deeplinks.iapOutcome('decline'), 'frontrow://debug/iap/decline');
    assert.equal(deeplinks.forceError('5xx'), 'frontrow://debug/forceError/5xx');
    assert.equal(deeplinks.trigger('paymentTimeout'), 'frontrow://debug/trigger/paymentTimeout/on');
    assert.equal(
      deeplinks.trigger('paymentTimeout', 'off'),
      'frontrow://debug/trigger/paymentTimeout/off',
    );
    assert.equal(deeplinks.network('offline'), 'frontrow://debug/network/offline');
    assert.equal(deeplinks.network('reset'), 'frontrow://debug/network/reset');
  });

  it('validates and URI-encodes clock deep links', () => {
    assert.equal(deeplinks.clock('reset'), 'frontrow://debug/clock/reset');
    assert.equal(
      deeplinks.clock('2028-01-15T12:00:00.000Z'),
      'frontrow://debug/clock/2028-01-15T12%3A00%3A00.000Z',
    );
    assert.throws(() => deeplinks.clock('not-a-timestamp'), RangeError);
  });
});

describe('test-ids.ts & factories.ts', () => {
  it('exposes synced testID values and helper factories', () => {
    assert.equal(testIds.events.item('evt_001'), 'events.item.evt_001');
    assert.equal(
      testIds.switchChild('settings.notificationsToggle'),
      'settings.notificationsToggle.switch',
    );
    assert.equal(testIds.nativeDemo.counter, 'nativeDemo.counter');
    assert.equal(testIds.buyTicket.tierOption('vip'), 'buyTicket.tier.vip');
  });

  it('produces deterministic factory outputs and valid future clock timestamps', () => {
    assert.deepEqual(buildTransferRecipient(42), buildTransferRecipient(42));
    assert.deepEqual(buildTicketPurchaseData(), {
      eventId: 'evt_001',
      tierId: 'ga',
      quantity: 1,
    });
    const futureIso = buildFutureClockIso(14);
    assert.ok(futureIso.startsWith('2028-'));
    assert.ok(deeplinks.clock(futureIso).startsWith('frontrow://debug/clock/2028-'));
  });
});

describe('mobilewright.config.ts', () => {
  it('loads cleanly with expected dual-project configuration and driver gating', async () => {
    const cfg = await loadConfig(process.cwd());
    assert.equal(cfg.bundleId, env.IOS_BUNDLE_ID);
    assert.equal(cfg.testDir, './tests');
    assert.equal(cfg.viewTree, 'on-failure');

    const useWithVideo = cfg.use as (NonNullable<typeof cfg.use> & { video?: string }) | undefined;
    assert.equal(useWithVideo?.screenshot, 'only-on-failure');
    assert.equal(useWithVideo?.video, 'retain-on-failure');

    const cloudProject = cfg.projects?.find((project) => project.name === 'ios-cloud');
    const simProject = cfg.projects?.find((project) => project.name === 'ios-sim');
    assert.equal(cloudProject?.use?.platform, 'ios');
    assert.equal(cloudProject?.use?.deviceType, 'real');
    assert.equal(cloudProject?.use?.osVersion, '>=18');
    assert.equal(simProject?.use?.platform, 'ios');
    assert.equal(simProject?.use?.deviceType, 'simulator');
    assert.equal(simProject?.use?.osVersion, '>=18');

    assert.equal(Boolean(cfg.driver), Boolean(env.MOBILENEXT_API_KEY));
  });
});
