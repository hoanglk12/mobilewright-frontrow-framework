import { expect, type Locator, type Screen } from 'mobilewright';
import { TabBarComponent } from '../components/tab-bar.component.ts';
import { testIds, type TicketFilterSlug, type TicketId } from '../contracts/test-ids.ts';

/**
 * My Tickets list (`screen.myTickets`) and Ticket Detail QR view (`screen.ticketDetail`).
 */
export class MyTicketsScreen {
  private readonly screen: Screen;
  readonly tabBar: TabBarComponent;

  constructor(screen: Screen, tabBar?: TabBarComponent) {
    this.screen = screen;
    this.tabBar = tabBar ?? new TabBarComponent(screen);
  }

  // List locators
  get root(): Locator {
    return this.screen.getByTestId(testIds.myTickets.screen);
  }

  get list(): Locator {
    return this.screen.getByTestId(testIds.myTickets.list);
  }

  get emptyState(): Locator {
    return this.screen.getByTestId(testIds.myTickets.emptyState);
  }

  filterChip(slug: TicketFilterSlug): Locator {
    return this.screen.getByTestId(testIds.myTickets.filterChip(slug));
  }

  ticketCard(id: TicketId): Locator {
    return this.screen.getByTestId(testIds.myTickets.item(id));
  }

  ticketStatus(id: TicketId): Locator {
    return this.screen.getByTestId(testIds.myTickets.status(id));
  }

  swipeCancelButton(id: TicketId): Locator {
    return this.screen.getByTestId(testIds.myTickets.swipeCancel(id));
  }

  // Ticket detail locators
  get detailScreen(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.screen);
  }

  get qrCode(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.qrCode);
  }

  get qrPayload(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.qrPayload);
  }

  get statusPill(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.statusPill);
  }

  get cancelButton(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.cancelButton);
  }

  get cancelConfirmDialog(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.cancelConfirmDialog);
  }

  get cancelConfirmYes(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.cancelConfirmYes);
  }

  get cancelConfirmNo(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.cancelConfirmNo);
  }

  get transferButton(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.transferButton);
  }

  get transferEmailInput(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.transferEmailInput);
  }

  get transferSubmitButton(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.transferSubmitButton);
  }

  get transferCancelButton(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.transferCancelButton);
  }

  get transferError(): Locator {
    return this.screen.getByTestId(testIds.ticketDetail.transferError);
  }

  // Actions & assertions
  async expectLoaded(): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.list).toBeVisible();
  }

  async selectFilter(slug: TicketFilterSlug): Promise<void> {
    await this.filterChip(slug).tap();
  }

  async openTicket(id: TicketId): Promise<void> {
    const card = this.ticketCard(id);
    await card.scrollIntoViewIfNeeded();
    await card.tap();
  }

  async openFirstTicket(): Promise<void> {
    await this.list.getByRole('button').first().tap();
  }

  async expectTicketVisible(id: TicketId): Promise<void> {
    await expect(this.ticketCard(id)).toBeVisible();
  }

  async expectTicketStatus(id: TicketId, expected: string | RegExp): Promise<void> {
    await expect(this.ticketCard(id)).toContainText(expected);
  }

  async expectTicketByLabelVisible(label: string): Promise<void> {
    const ticket = this.screen.getByLabel(label);
    await ticket.scrollIntoViewIfNeeded();
    await expect(ticket).toBeVisible();
  }

  async expectEmptyStateVisible(): Promise<void> {
    await expect(this.emptyState).toBeVisible();
  }

  async expectQrVisible(): Promise<void> {
    await expect(this.detailScreen).toBeVisible();
    await expect(this.qrCode).toBeVisible();
    await expect(this.qrPayload).toBeVisible();
  }

  async expectDetailStatus(expected: string | RegExp): Promise<void> {
    await expect(this.statusPill).toHaveText(expected);
  }

  async requestTransfer(recipientEmail: string): Promise<void> {
    await this.transferButton.scrollIntoViewIfNeeded();
    await this.transferButton.tap();
    await this.transferEmailInput.fill(recipientEmail);
    await this.transferSubmitButton.tap();
  }
}
