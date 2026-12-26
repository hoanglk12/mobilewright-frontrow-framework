import { test, expect } from '../../src/fixtures/index.ts';

test.describe('Swift Native Bridge @native @ios', () => {
  test('presents Swift UIViewController from Debug menu, increments counter, and resets on re-open @native @ios', async ({
    appState,
    nativeDemoScreen,
  }) => {
    await appState.setupE2E();

    await nativeDemoScreen.openFromDebugMenu();
    await nativeDemoScreen.expectLoaded();
    await expect(nativeDemoScreen.title).toHaveText('Native Demo');
    await nativeDemoScreen.expectCounter(0);

    await nativeDemoScreen.increment(3);
    await nativeDemoScreen.expectCounter(3);

    await nativeDemoScreen.close();

    // Re-opening presents a fresh UIViewController instance with counter reset to 0.
    await nativeDemoScreen.openFromDebugMenu();
    await nativeDemoScreen.expectCounter(0);
    await nativeDemoScreen.close();
  });
});
