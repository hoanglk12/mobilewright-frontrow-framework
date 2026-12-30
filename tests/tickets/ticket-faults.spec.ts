import { test, expect } from '../../src/fixtures/index.ts';
import { scrollIntoContainer } from '../../src/components/scroll.helper.ts';
import { testIds } from '../../src/contracts/test-ids.ts';
import { buildFutureClockIso, KNOWN_EVENTS } from '../../src/data/factories.ts';

test.describe('Ticket & Billing Fault Injection @regression @ios', () => {
  test('handles IAP decline on Premium billing sheet @regression @ios', async ({
    appState,
    screen,
    tabBar,
    checkoutScreen,
  }) => {
    await appState.setupE2E();
    try {
      await appState.setIapOutcome('decline', { coldLaunch: true });

      await tabBar.openProfile();
      await expect(screen.getByTestId(testIds.profile.screen)).toBeVisible();
      const premiumButton = screen.getByTestId(testIds.profile.premiumButton);
      await premiumButton.scrollIntoViewIfNeeded();
      await premiumButton.tap();

      await checkoutScreen.expectPremiumLoaded();
      await checkoutScreen.startIapPurchase('frontrow.vip.upgrade');
      await checkoutScreen.confirmBillingSheet();

      await checkoutScreen.expectPurchaseFailedAlert(/Payment was declined/i);
      await checkoutScreen.dismissAlert();
    } finally {
      await appState.setIapOutcome('success', { coldLaunch: true });
    }
  });

  test('renders error and retry UI when forced 5xx errors occur @regression @ios', async ({
    appState,
    eventsScreen,
  }) => {
    await appState.setupE2E();
    try {
      await appState.setForceError('5xx', { coldLaunch: true });

      await eventsScreen.expectErrorVisible();
      await expect(eventsScreen.retryButton).toBeVisible();
    } finally {
      await appState.setForceError('none', { coldLaunch: true });
    }
  });

  test('renders offline banner and error state under offline network profile @regression @ios', async ({
    appState,
    eventsScreen,
  }) => {
    await appState.setupE2E();
    try {
      await appState.setNetworkProfile('offline', { coldLaunch: true });

      await eventsScreen.expectOfflineBannerVisible();
      await eventsScreen.expectErrorVisible();
    } finally {
      await appState.setNetworkProfile('reset', { coldLaunch: true });
    }
  });

  test('surfaces inline timeout error when paymentTimeout fault trigger is enabled @regression @ios', async ({
    appState,
    eventsScreen,
    eventDetailScreen,
    checkoutScreen,
  }) => {
    await appState.setupE2E();
    await appState.setFaultTrigger('paymentTimeout', 'on');

    await eventsScreen.expectLoaded();
    await eventsScreen.openEvent('evt_001');

    await eventDetailScreen.expectLoaded(KNOWN_EVENTS.evt_001.title);
    await eventDetailScreen.tapBuyTickets();

    await checkoutScreen.expectLoaded();
    await checkoutScreen.confirmPurchase();

    await checkoutScreen.expectError(/Payment processor timed out/i);
  });

  test('moves tickets to past/used state via clock time-travel and expired_tickets scenario @regression @ios', async ({
    appState,
    screen,
    tabBar,
    myTicketsScreen,
  }) => {
    const futureClockIso = buildFutureClockIso(14);
    try {
      await appState.freezeClock(futureClockIso, { coldLaunch: true });
      await appState.setupE2E();

      await tabBar.openDebug();
      const debugScreen = screen.getByTestId(testIds.debug.screen);
      await expect(debugScreen).toBeVisible();

      const expiredScenarioButton = screen.getByTestId(
        testIds.debug.seedScenarioButton('expired_tickets'),
      );
      await scrollIntoContainer(screen, debugScreen, expiredScenarioButton);
      await expiredScenarioButton.tap();

      const scenarioAlert = screen.getByRole('alert');
      await expect(scenarioAlert).toBeVisible();
      await expect(scenarioAlert.getByText(/Scenario applied/i)).toBeVisible();
      await scenarioAlert.getByRole('button', { name: /^OK$/i }).tap();
      await expect(scenarioAlert).toBeHidden();

      const clockValue = screen.getByTestId(testIds.debug.clockValue);
      await clockValue.scrollIntoViewIfNeeded({ maxSwipes: 20 });
      await expect(debugScreen.getByText(new RegExp(futureClockIso.slice(0, 10)))).toBeVisible();

      await tabBar.openMyTickets();
      await myTicketsScreen.expectLoaded();
      await myTicketsScreen.selectFilter('active');
      await myTicketsScreen.expectEmptyStateVisible();

      await myTicketsScreen.selectFilter('past');
      await myTicketsScreen.expectTicketVisible('tkt_001');
      await myTicketsScreen.expectTicketStatus('tkt_001', /used/i);

      await myTicketsScreen.openTicket('tkt_001');
      await myTicketsScreen.expectDetailStatus(/used/i);
      await expect(myTicketsScreen.cancelButton).toBeHidden();
    } finally {
      await appState.resetClock({ coldLaunch: true });
    }
  });
});
