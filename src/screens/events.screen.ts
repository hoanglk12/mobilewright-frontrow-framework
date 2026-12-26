import { expect, type Locator, type Screen } from 'mobilewright';
import { TabBarComponent } from '../components/tab-bar.component.ts';
import {
  testIds,
  type EventFilterSlug,
  type EventId,
  type EventSortId,
} from '../contracts/test-ids.ts';

/**
 * Events discovery list screen (`screen.events`).
 */
export class EventsScreen {
  private readonly screen: Screen;
  readonly tabBar: TabBarComponent;

  constructor(screen: Screen, tabBar?: TabBarComponent) {
    this.screen = screen;
    this.tabBar = tabBar ?? new TabBarComponent(screen);
  }

  get root(): Locator {
    return this.screen.getByTestId(testIds.events.screen);
  }

  get list(): Locator {
    return this.screen.getByTestId(testIds.events.list);
  }

  get searchInput(): Locator {
    return this.screen.getByTestId(testIds.events.searchInput);
  }

  get sortButton(): Locator {
    return this.screen.getByTestId(testIds.events.sortButton);
  }

  get sortSheet(): Locator {
    return this.screen.getByTestId(testIds.events.sortSheet);
  }

  get heroCard(): Locator {
    return this.screen.getByTestId(testIds.events.heroCard);
  }

  get inboxButton(): Locator {
    return this.screen.getByTestId(testIds.events.inboxButton);
  }

  get inboxBadge(): Locator {
    return this.screen.getByTestId(testIds.events.inboxBadge);
  }

  get errorMessage(): Locator {
    return this.screen.getByTestId(testIds.events.errorMessage);
  }

  get retryButton(): Locator {
    return this.screen.getByTestId(testIds.events.retryButton);
  }

  get offlineBanner(): Locator {
    return this.screen.getByTestId(testIds.app.offlineBanner);
  }

  eventCard(id: EventId): Locator {
    return this.screen.getByTestId(testIds.events.item(id));
  }

  filterChip(slug: EventFilterSlug): Locator {
    return this.screen.getByTestId(testIds.events.filterChip(slug));
  }

  sortOption(id: EventSortId): Locator {
    return this.screen.getByTestId(testIds.events.sortOption(id));
  }

  async expectLoaded(): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.list).toBeVisible();
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
  }

  async clearSearch(): Promise<void> {
    await this.searchInput.clear();
  }

  async selectFilter(slug: EventFilterSlug): Promise<void> {
    const chip = this.filterChip(slug);
    await chip.scrollIntoViewIfNeeded();
    await chip.tap();
  }

  async sortBy(option: EventSortId): Promise<void> {
    await this.sortButton.tap();
    await expect(this.sortSheet).toBeVisible();
    await this.sortOption(option).tap();
  }

  async openEvent(id: EventId): Promise<void> {
    const card = this.eventCard(id);
    await card.scrollIntoViewIfNeeded();
    await card.tap();
  }

  async tapRetry(): Promise<void> {
    await this.retryButton.tap();
  }

  async expectErrorVisible(): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
  }

  async expectOfflineBannerVisible(): Promise<void> {
    await expect(this.offlineBanner).toBeVisible();
  }
}
