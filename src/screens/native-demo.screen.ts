import { expect, type Locator, type Screen } from 'mobilewright';
import { scrollIntoContainer } from '../components/scroll.helper.ts';
import { TabBarComponent } from '../components/tab-bar.component.ts';
import { testIds } from '../contracts/test-ids.ts';

/**
 * Swift UIViewController native showcase screen (`screen.nativeDemo`) launched from Debug menu.
 */
export class NativeDemoScreen {
  private readonly screen: Screen;
  readonly tabBar: TabBarComponent;

  constructor(screen: Screen, tabBar?: TabBarComponent) {
    this.screen = screen;
    this.tabBar = tabBar ?? new TabBarComponent(screen);
  }

  // Debug launcher locators
  get debugScreen(): Locator {
    return this.screen.getByTestId(testIds.debug.screen);
  }

  get openNativeDemoButton(): Locator {
    return this.screen.getByTestId(testIds.debug.openNativeDemo);
  }

  // Bridged native Swift UIViewController locators
  get root(): Locator {
    return this.screen.getByTestId(testIds.nativeDemo.screen);
  }

  get title(): Locator {
    return this.screen.getByTestId(testIds.nativeDemo.title);
  }

  get body(): Locator {
    return this.screen.getByTestId(testIds.nativeDemo.body);
  }

  get counter(): Locator {
    return this.screen.getByTestId(testIds.nativeDemo.counter);
  }

  get incrementButton(): Locator {
    return this.screen.getByTestId(testIds.nativeDemo.incrementButton);
  }

  get closeButton(): Locator {
    return this.screen.getByTestId(testIds.nativeDemo.closeButton);
  }

  async openFromDebugMenu(): Promise<void> {
    await this.tabBar.openDebug();
    await expect(this.debugScreen).toBeVisible();
    await scrollIntoContainer(this.screen, this.debugScreen, this.openNativeDemoButton);
    await this.openNativeDemoButton.tap();
    await expect(this.incrementButton).toBeVisible();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.title).toBeVisible();
    await expect(this.body).toBeVisible();
    await expect(this.counter).toBeVisible();
    await expect(this.incrementButton).toBeVisible();
    await expect(this.closeButton).toBeVisible();
  }

  async increment(times = 1): Promise<void> {
    for (let i = 0; i < times; i += 1) {
      await this.incrementButton.tap();
    }
  }

  async expectCounter(expectedCount: number): Promise<void> {
    await expect(this.counter).toHaveText(String(expectedCount));
  }

  async close(): Promise<void> {
    await this.closeButton.tap();
    await expect(this.debugScreen).toBeVisible();
  }
}
