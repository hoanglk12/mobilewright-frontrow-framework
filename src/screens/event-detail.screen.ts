import { expect, type Locator, type Screen } from 'mobilewright';
import { testIds } from '../contracts/test-ids.ts';

/**
 * Event detail screen (`screen.eventDetail`).
 */
export class EventDetailScreen {
  private readonly screen: Screen;

  constructor(screen: Screen) {
    this.screen = screen;
  }

  get root(): Locator {
    return this.screen.getByTestId(testIds.eventDetail.screen);
  }

  get title(): Locator {
    return this.screen.getByTestId(testIds.eventDetail.title);
  }

  get buyButton(): Locator {
    return this.screen.getByTestId(testIds.eventDetail.buyButton);
  }

  get favoriteButton(): Locator {
    return this.screen.getByTestId(testIds.eventDetail.favoriteButton);
  }

  get shareButton(): Locator {
    return this.screen.getByTestId(testIds.eventDetail.shareButton);
  }

  get reviewsButton(): Locator {
    return this.screen.getByTestId(testIds.eventDetail.reviewsButton);
  }

  get followArtistButton(): Locator {
    return this.screen.getByTestId(testIds.eventDetail.followArtistButton);
  }

  get lineup(): Locator {
    return this.screen.getByTestId(testIds.eventDetail.lineup);
  }

  lineupItem(index: number): Locator {
    return this.screen.getByTestId(testIds.eventDetail.lineupItem(index));
  }

  get refundPolicy(): Locator {
    return this.screen.getByTestId(testIds.eventDetail.refundPolicy);
  }

  get backButton(): Locator {
    return this.screen.getByTestId(testIds.header.backButton);
  }

  async expectLoaded(expectedTitle?: string | RegExp): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.title).toBeVisible();
    if (expectedTitle !== undefined) {
      await expect(this.title).toHaveText(expectedTitle);
    }
  }

  async tapBuyTickets(): Promise<void> {
    await this.buyButton.scrollIntoViewIfNeeded();
    await this.buyButton.tap();
  }

  async toggleFavorite(): Promise<void> {
    await this.favoriteButton.tap();
  }

  async openReviews(): Promise<void> {
    await this.reviewsButton.scrollIntoViewIfNeeded();
    await this.reviewsButton.tap();
  }

  async goBack(): Promise<void> {
    await this.backButton.tap();
  }
}
