import { test as base, expect } from '@mobilewright/test';
import type { Device, Dialog, Screen } from 'mobilewright';
import { env } from '../config/env.schema.ts';
import { TabBarComponent } from '../components/tab-bar.component.ts';
import { deeplinks } from '../contracts/deeplinks.ts';
import {
  testIds,
  type EventId,
  type FaultTrigger,
  type ForceErrorMode,
  type IapOutcome,
  type NetworkProfile,
  type SeedScenario,
  type TicketId,
} from '../contracts/test-ids.ts';
import { CheckoutScreen } from '../screens/checkout.screen.ts';
import { EventDetailScreen } from '../screens/event-detail.screen.ts';
import { EventsScreen } from '../screens/events.screen.ts';
import { MyTicketsScreen } from '../screens/my-tickets.screen.ts';
import { NativeDemoScreen } from '../screens/native-demo.screen.ts';

export interface DeepLinkOptions {
  /** Terminate app before opening URL so iOS cold-launch delivery processes QA links cleanly. */
  coldLaunch?: boolean;
}

/**
 * Deep-link state seeding and navigation controller for FrontRow QA builds.
 */
export class AppStateController {
  private readonly device: Device;
  private readonly screen: Screen;
  private readonly bundleId: string;

  constructor(device: Device, screen: Screen, bundleId: string) {
    this.device = device;
    this.screen = screen;
    this.bundleId = bundleId;
  }

  async open(url: string, options: DeepLinkOptions = {}): Promise<void> {
    if (options.coldLaunch) {
      try {
        await this.device.terminateApp(this.bundleId);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        if (!/not running|no such process|unable to terminate/i.test(message)) {
          throw err;
        }
      }
    }
    await this.device.openUrl(url);
    if (options.coldLaunch) {
      const hydratedRoot = this.screen
        .getByTestId(testIds.tab.events)
        .or(this.screen.getByTestId(testIds.onboarding.screen));
      await expect(hydratedRoot).toBeVisible({ timeout: 25_000 });
    }
  }

  /**
   * Fast-boot demo user session, finish onboarding, reset mockState, and clear triggers.
   */
  async setupE2E(): Promise<void> {
    await this.open(deeplinks.e2eSetup(), { coldLaunch: true });
    await expect(this.screen.getByTestId(testIds.tab.events)).toBeVisible({ timeout: 25_000 });
  }

  /**
   * Reset in-memory mockState and clear active triggers.
   * Defaults to warm delivery so active `mockState.sessions` is preserved mid-test.
   */
  async reset(options: DeepLinkOptions = { coldLaunch: false }): Promise<void> {
    await this.open(deeplinks.debugReset(), options);
  }

  /**
   * Clear QA overrides persisted in MMKV storage across cold launches.
   */
  async clearPersistedQaOverrides(): Promise<void> {
    await this.setForceError('none');
    await this.setNetworkProfile('reset');
    await this.setIapOutcome('success');
    await this.resetClock();
  }

  async seedScenario(
    scenario: SeedScenario,
    options: DeepLinkOptions = { coldLaunch: false },
  ): Promise<void> {
    await this.open(deeplinks.seedScenario(scenario), options);
  }

  async setIapOutcome(
    outcome: IapOutcome,
    options: DeepLinkOptions = { coldLaunch: false },
  ): Promise<void> {
    await this.open(deeplinks.iapOutcome(outcome), options);
  }

  async setForceError(
    mode: ForceErrorMode,
    options: DeepLinkOptions = { coldLaunch: false },
  ): Promise<void> {
    await this.open(deeplinks.forceError(mode), options);
  }

  /**
   * Toggle a session-only failure trigger. Defaults to cold-launch delivery per iOS
   * foreground `Linking.addEventListener` caveat documented in AGENTS.md.
   */
  async setFaultTrigger(
    trigger: FaultTrigger,
    state: 'on' | 'off' = 'on',
    options: DeepLinkOptions = { coldLaunch: true },
  ): Promise<void> {
    await this.open(deeplinks.trigger(trigger, state), options);
  }

  async setNetworkProfile(
    profile: NetworkProfile | 'reset',
    options: DeepLinkOptions = { coldLaunch: false },
  ): Promise<void> {
    await this.open(deeplinks.network(profile), options);
  }

  async freezeClock(
    isoTimestamp: string,
    options: DeepLinkOptions = { coldLaunch: false },
  ): Promise<void> {
    await this.open(deeplinks.clock(isoTimestamp), options);
  }

  async resetClock(options: DeepLinkOptions = { coldLaunch: false }): Promise<void> {
    await this.open(deeplinks.clock('reset'), options);
  }

  // Navigation deep links
  async openEvents(options: DeepLinkOptions = { coldLaunch: false }): Promise<void> {
    await this.open(deeplinks.events(), options);
  }

  async openEventDetail(
    id: EventId,
    options: DeepLinkOptions = { coldLaunch: false },
  ): Promise<void> {
    await this.open(deeplinks.eventDetail(id), options);
  }

  async openBuyTicket(
    eventId: EventId,
    options: DeepLinkOptions = { coldLaunch: false },
  ): Promise<void> {
    await this.open(deeplinks.buyTicket(eventId), options);
  }

  async openMyTickets(options: DeepLinkOptions = { coldLaunch: false }): Promise<void> {
    await this.open(deeplinks.tickets(), options);
  }

  async openTicketDetail(
    id: TicketId,
    options: DeepLinkOptions = { coldLaunch: false },
  ): Promise<void> {
    await this.open(deeplinks.ticketDetail(id), options);
  }

  async openPremium(options: DeepLinkOptions = { coldLaunch: false }): Promise<void> {
    await this.open(deeplinks.premium(), options);
  }

  async openDebug(options: DeepLinkOptions = { coldLaunch: false }): Promise<void> {
    await this.open(deeplinks.debug(), options);
  }
}

export type FrontRowFixtures = {
  tabBar: TabBarComponent;
  appState: AppStateController;
  eventsScreen: EventsScreen;
  eventDetailScreen: EventDetailScreen;
  checkoutScreen: CheckoutScreen;
  myTicketsScreen: MyTicketsScreen;
  nativeDemoScreen: NativeDemoScreen;
};

export const test = base.extend<FrontRowFixtures>({
  tabBar: async ({ screen }, use) => {
    await use(new TabBarComponent(screen));
  },

  appState: async ({ device, screen, bundleId }, use) => {
    const handleOpenInAppPrompt = async (dialog: Dialog): Promise<void> => {
      if (dialog.isSystem() && dialog.buttons().some((button) => /^open$/i.test(button))) {
        await dialog.tap(/^open$/i);
      }
    };

    screen.on('dialog', handleOpenInAppPrompt);
    try {
      await use(new AppStateController(device, screen, bundleId ?? env.IOS_BUNDLE_ID));
    } finally {
      screen.off('dialog', handleOpenInAppPrompt);
    }
  },

  eventsScreen: async ({ screen, tabBar }, use) => {
    await use(new EventsScreen(screen, tabBar));
  },

  eventDetailScreen: async ({ screen }, use) => {
    await use(new EventDetailScreen(screen));
  },

  checkoutScreen: async ({ screen }, use) => {
    await use(new CheckoutScreen(screen));
  },

  myTicketsScreen: async ({ screen, tabBar }, use) => {
    await use(new MyTicketsScreen(screen, tabBar));
  },

  nativeDemoScreen: async ({ screen, tabBar }, use) => {
    await use(new NativeDemoScreen(screen, tabBar));
  },
});

export { expect };
