import { test } from '../../src/fixtures/index.ts';
import { buildTicketPurchaseData, KNOWN_EVENTS, PROMO_CODES } from '../../src/data/factories.ts';

test.describe('Ticket Purchase @smoke @ios', () => {
  test('purchases a VIP ticket with promo code and displays it with QR code in My Tickets @smoke @ios', async ({
    appState,
    tabBar,
    eventsScreen,
    eventDetailScreen,
    checkoutScreen,
    myTicketsScreen,
  }) => {
    const purchase = buildTicketPurchaseData({
      eventId: 'evt_001',
      tierId: 'vip',
      quantity: 2,
      promoCode: PROMO_CODES.FRONTROW10.code,
    });

    await appState.setupE2E();

    await eventsScreen.expectLoaded();
    await eventsScreen.openEvent(purchase.eventId);

    await eventDetailScreen.expectLoaded(KNOWN_EVENTS.evt_001.title);
    await eventDetailScreen.tapBuyTickets();

    await checkoutScreen.expectLoaded();
    await checkoutScreen.selectTier('vip');
    await checkoutScreen.incrementQuantity(purchase.quantity - 1);
    await checkoutScreen.applyPromo(PROMO_CODES.FRONTROW10.code);
    await checkoutScreen.expectPromoApplied(PROMO_CODES.FRONTROW10.code);
    await checkoutScreen.confirmPurchase();

    // Assert on durable UI state (return to EventDetail + persisted ticket/QR) rather than transient toast.
    await eventDetailScreen.expectLoaded(KNOWN_EVENTS.evt_001.title);

    await tabBar.openMyTickets();
    await myTicketsScreen.expectLoaded();
    await myTicketsScreen.selectFilter('active');
    await myTicketsScreen.expectTicketByLabelVisible('VIP + Meet & Greet ticket, active');

    await myTicketsScreen.openTicket('tkt_101');
    await myTicketsScreen.expectQrVisible();
    await myTicketsScreen.expectDetailStatus(/active/i);
  });
});
