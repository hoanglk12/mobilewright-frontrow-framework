import { Faker, en } from '@faker-js/faker';
import type { EventId, EventTierId, PromoCode } from '../contracts/test-ids.ts';

export const DEFAULT_FAKER_SEED = 20260515;

export function createDeterministicFaker(seed: number = DEFAULT_FAKER_SEED): Faker {
  const faker = new Faker({ locale: [en] });
  faker.seed(seed);
  return faker;
}

export interface KnownEventMeta {
  readonly id: EventId;
  readonly title: string;
  readonly defaultTierId?: EventTierId;
}

/**
 * Synced with FrontRow's `src/mocks/seed/events.json`.
 */
export const KNOWN_EVENTS: Record<EventId, KnownEventMeta> = {
  evt_001: {
    id: 'evt_001',
    title: 'Midnight Howl Live in Brooklyn',
    defaultTierId: 'ga',
  },
  evt_002: {
    id: 'evt_002',
    title: 'Aurora Symphony: Nordic Nights',
    defaultTierId: 'balcony',
  },
  evt_003: {
    id: 'evt_003',
    title: '808 Heatwave Festival — Day 1',
  },
  evt_004: {
    id: 'evt_004',
    title: 'Quiet Hours — Acoustic Set',
  },
  evt_005: {
    id: 'evt_005',
    title: 'Zenith Tour — Tokyo Night One',
  },
  evt_006: {
    id: 'evt_006',
    title: 'Last Train Home — Reunion Show',
  },
};

export interface PromoCodeMeta {
  readonly code: PromoCode;
  readonly percentOff: number | null;
}

/**
 * Synced with FrontRow's `src/api/services/tickets.ts`.
 */
export const PROMO_CODES: Record<PromoCode, PromoCodeMeta> = {
  FRONTROW10: { code: 'FRONTROW10', percentOff: 10 },
  FRONTROW25: { code: 'FRONTROW25', percentOff: 25 },
  FRONTROW50: { code: 'FRONTROW50', percentOff: 50 },
  FREE: { code: 'FREE', percentOff: 100 },
  EXPIRED: { code: 'EXPIRED', percentOff: null },
};

export interface TicketPurchaseData {
  eventId: EventId;
  tierId?: EventTierId;
  quantity: number;
  promoCode?: PromoCode;
}

export function buildTicketPurchaseData(
  overrides: Partial<TicketPurchaseData> = {},
): TicketPurchaseData {
  return {
    eventId: 'evt_001',
    tierId: 'ga',
    quantity: 1,
    ...overrides,
  };
}

export function buildTransferRecipient(seed: number = DEFAULT_FAKER_SEED): {
  email: string;
  displayName: string;
} {
  const faker = createDeterministicFaker(seed);
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  return {
    email: faker.internet.email({ firstName, lastName, provider: 'frontrow.app' }).toLowerCase(),
    displayName: `${firstName} ${lastName}`,
  };
}

export function buildReviewDraft(seed: number = DEFAULT_FAKER_SEED): {
  rating: number;
  text: string;
} {
  const faker = createDeterministicFaker(seed);
  return {
    rating: faker.number.int({ min: 3, max: 5 }),
    text: faker.lorem.sentence({ min: 6, max: 14 }),
  };
}

export function buildPaymentCardData(seed: number = DEFAULT_FAKER_SEED): {
  cardholder: string;
  number: string;
  expMonth: string;
  expYear: string;
  cvc: string;
} {
  const faker = createDeterministicFaker(seed);
  return {
    cardholder: faker.person.fullName(),
    number: '4242424242424242',
    expMonth: String(faker.number.int({ min: 1, max: 12 })).padStart(2, '0'),
    expYear: String(faker.number.int({ min: 2029, max: 2034 })),
    cvc: String(faker.number.int({ min: 100, max: 999 })),
  };
}

/**
 * Returns a deterministic ISO-8601 timestamp anchored in 2028 so seeded events/tickets
 * appear in the past when time-traveling via `frontrow://debug/clock/<ISO>`.
 */
export function buildFutureClockIso(daysFrom2028Anchor = 14): string {
  const anchorMs = Date.UTC(2028, 0, 1, 12, 0, 0);
  return new Date(anchorMs + daysFrom2028Anchor * 24 * 60 * 60 * 1000).toISOString();
}
