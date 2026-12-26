import { expect, type Locator, type Screen } from 'mobilewright';
import {
  testIds,
  type EventTierId,
  type PremiumProductId,
  type PromoCode,
} from '../contracts/test-ids.ts';

/**
 * Ticket checkout modal (`screen.buyTicket`) and Premium IAP billing sheet (`screen.premium`).
 */
export class CheckoutScreen {
  private readonly screen: Screen;

  constructor(screen: Screen) {
    this.screen = screen;
  }

  // Ticket checkout locators
  get root(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.screen);
  }

  get quantityStepper(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.quantityStepper);
  }

  get quantityDecrement(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.quantityDecrement);
  }

  get quantityIncrement(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.quantityIncrement);
  }

  get payButton(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.payButton);
  }

  get errorMessage(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.errorMessage);
  }

  get promoInput(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.promoInput);
  }

  get promoApplyButton(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.promoApplyButton);
  }

  get promoSuccess(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.promoSuccess);
  }

  get promoError(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.promoError);
  }

  get promoRemoveButton(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.promoRemoveButton);
  }

  get totalAmount(): Locator {
    return this.screen.getByTestId(testIds.buyTicket.totalAmount);
  }

  tierOption(tierId: EventTierId): Locator {
    return this.screen.getByTestId(testIds.buyTicket.tierOption(tierId));
  }

  // Premium / IAP mock billing sheet locators
  get premiumScreen(): Locator {
    return this.screen.getByTestId(testIds.premium.screen);
  }

  premiumBuyButton(productId: PremiumProductId): Locator {
    return this.screen.getByTestId(testIds.premium.buy(productId));
  }

  get premiumRestoreButton(): Locator {
    return this.screen.getByTestId(testIds.premium.restore);
  }

  get billingSheet(): Locator {
    return this.screen.getByTestId(testIds.billing.sheet);
  }

  get billingSheetConfirm(): Locator {
    return this.screen.getByTestId(testIds.billing.sheetConfirm);
  }

  get billingSheetCancel(): Locator {
    return this.screen.getByTestId(testIds.billing.sheetCancel);
  }

  // Ticket checkout actions
  async expectLoaded(): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.payButton).toBeVisible();
  }

  async selectTier(tierId: EventTierId): Promise<void> {
    const tier = this.tierOption(tierId);
    await tier.scrollIntoViewIfNeeded();
    await tier.tap();
  }

  async incrementQuantity(times = 1): Promise<void> {
    for (let i = 0; i < times; i += 1) {
      await this.quantityIncrement.tap();
    }
  }

  async decrementQuantity(times = 1): Promise<void> {
    for (let i = 0; i < times; i += 1) {
      await this.quantityDecrement.tap();
    }
  }

  async applyPromo(code: PromoCode | string): Promise<void> {
    await this.promoInput.fill(code);
    const returnKey = this.screen
      .getByRole('button', { name: /^return$/i })
      .or(this.screen.getByLabel('return', { exact: true }))
      .first();
    if (await returnKey.isVisible({ timeout: 2_000 })) {
      await returnKey.tap();
      await expect(returnKey).toBeHidden();
    }
    await this.promoApplyButton.scrollIntoViewIfNeeded();
    await this.promoApplyButton.tap();
  }

  async removePromo(): Promise<void> {
    await this.promoRemoveButton.tap();
  }

  async confirmPurchase(): Promise<void> {
    await this.payButton.scrollIntoViewIfNeeded();
    await this.payButton.tap();
  }

  async expectError(expected?: string | RegExp): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    if (expected !== undefined) {
      await expect(this.errorMessage).toContainText(expected);
    }
  }

  async expectTotal(expected: string | RegExp): Promise<void> {
    await expect(this.totalAmount).toHaveText(expected);
  }

  async expectPromoApplied(code: PromoCode): Promise<void> {
    await expect(this.promoSuccess).toContainText(code);
  }

  // Premium / IAP actions
  async expectPremiumLoaded(): Promise<void> {
    await expect(this.premiumScreen).toBeVisible();
  }

  async startIapPurchase(productId: PremiumProductId): Promise<void> {
    const buyButton = this.premiumBuyButton(productId);
    await buyButton.scrollIntoViewIfNeeded();
    await buyButton.tap();
    await expect(this.billingSheet).toBeVisible();
  }

  async confirmBillingSheet(): Promise<void> {
    await this.billingSheetConfirm.tap();
  }

  async cancelBillingSheet(): Promise<void> {
    await this.billingSheetCancel.tap();
  }

  // Native Alert.alert helpers (no testIDs on iOS system alerts)
  async expectPurchaseFailedAlert(expectedMessage?: string | RegExp): Promise<void> {
    const alert = this.screen.getByRole('alert');
    await expect(alert).toBeVisible();
    await expect(alert.getByText(/Purchase failed/i)).toBeVisible();
    if (expectedMessage !== undefined) {
      await expect(alert.getByText(expectedMessage)).toBeVisible();
    }
  }

  async dismissAlert(buttonName: string | RegExp = /^OK$/i): Promise<void> {
    await this.screen.getByRole('alert').getByRole('button', { name: buttonName }).tap();
  }
}
