import { expect, type Locator, type Screen } from 'mobilewright';
import { testIds, type TabKey } from '../contracts/test-ids.ts';

/**
 * Reusable bottom tab bar component composed into top-level Screen Objects.
 */
export class TabBarComponent {
  private readonly screen: Screen;

  constructor(screen: Screen) {
    this.screen = screen;
  }

  get eventsTab(): Locator {
    return this.screen.getByTestId(testIds.tab.events);
  }

  get myTicketsTab(): Locator {
    return this.screen.getByTestId(testIds.tab.myTickets);
  }

  get profileTab(): Locator {
    return this.screen.getByTestId(testIds.tab.profile);
  }

  get debugTab(): Locator {
    return this.screen.getByTestId(testIds.tab.debug);
  }

  tab(key: TabKey): Locator {
    return this.screen.getByTestId(testIds.tab[key]);
  }

  async goTo(key: TabKey): Promise<void> {
    await this.tab(key).tap();
  }

  async openEvents(): Promise<void> {
    await this.eventsTab.tap();
  }

  async openMyTickets(): Promise<void> {
    await this.myTicketsTab.tap();
  }

  async openProfile(): Promise<void> {
    await this.profileTab.tap();
  }

  async openDebug(): Promise<void> {
    await this.debugTab.tap();
  }

  async expectVisible(): Promise<void> {
    await expect(this.eventsTab).toBeVisible();
    await expect(this.myTicketsTab).toBeVisible();
    await expect(this.profileTab).toBeVisible();
    await expect(this.debugTab).toBeVisible();
  }
}
