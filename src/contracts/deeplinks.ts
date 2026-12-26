import type {
  EventId,
  FaultTrigger,
  ForceErrorMode,
  IapOutcome,
  NetworkProfile,
  SeedScenario,
  TicketId,
} from './test-ids.ts';

/**
 * Type-safe deep-link builders synced with FrontRow's `docs/DEEPLINKS.md`,
 * `src/navigation/linking.ts`, and `src/hooks/useDeepLinkScenario.ts`.
 */
export const FRONTROW_SCHEME = 'frontrow://' as const;

export const deeplinks = {
  // Navigation links
  events: () => `${FRONTROW_SCHEME}events`,
  eventDetail: (id: EventId) => `${FRONTROW_SCHEME}events/${id}`,
  buyTicket: (eventId: EventId) => `${FRONTROW_SCHEME}events/${eventId}/buy`,
  eventReviews: (eventId: EventId) => `${FRONTROW_SCHEME}events/${eventId}/reviews`,
  inbox: () => `${FRONTROW_SCHEME}inbox`,
  tickets: () => `${FRONTROW_SCHEME}tickets`,
  ticketDetail: (id: TicketId) => `${FRONTROW_SCHEME}tickets/${id}`,
  profile: () => `${FRONTROW_SCHEME}profile`,
  editProfile: () => `${FRONTROW_SCHEME}profile/edit`,
  following: () => `${FRONTROW_SCHEME}profile/following`,
  login: () => `${FRONTROW_SCHEME}profile/login`,
  forgotPassword: () => `${FRONTROW_SCHEME}profile/forgot-password`,
  otp: () => `${FRONTROW_SCHEME}profile/otp`,
  resetPassword: () => `${FRONTROW_SCHEME}profile/reset-password`,
  premium: () => `${FRONTROW_SCHEME}profile/premium`,
  settings: () => `${FRONTROW_SCHEME}profile/settings`,
  language: () => `${FRONTROW_SCHEME}profile/language`,
  about: () => `${FRONTROW_SCHEME}profile/about`,
  paymentMethods: () => `${FRONTROW_SCHEME}profile/payment-methods`,
  addPaymentMethod: () => `${FRONTROW_SCHEME}profile/payment-methods/add`,
  debug: () => `${FRONTROW_SCHEME}debug`,

  // QA control links
  e2eSetup: () => `${FRONTROW_SCHEME}e2e/setup`,
  debugReset: () => `${FRONTROW_SCHEME}debug/reset`,
  seedScenario: (scenario: SeedScenario) => `${FRONTROW_SCHEME}debug/seed/${scenario}`,
  replayOnboarding: () => `${FRONTROW_SCHEME}debug/replayOnboarding`,
  iapOutcome: (outcome: IapOutcome) => `${FRONTROW_SCHEME}debug/iap/${outcome}`,
  forceError: (mode: ForceErrorMode) => `${FRONTROW_SCHEME}debug/forceError/${mode}`,
  trigger: (kind: FaultTrigger, state: 'on' | 'off' = 'on') =>
    `${FRONTROW_SCHEME}debug/trigger/${kind}/${state}`,
  network: (profile: NetworkProfile | 'reset') => `${FRONTROW_SCHEME}debug/network/${profile}`,
  clock: (isoOrReset: string | 'reset') => {
    if (isoOrReset === 'reset') {
      return `${FRONTROW_SCHEME}debug/clock/reset`;
    }
    if (Number.isNaN(Date.parse(isoOrReset))) {
      throw new RangeError(`Invalid ISO-8601 timestamp for debug/clock deep link: "${isoOrReset}"`);
    }
    return `${FRONTROW_SCHEME}debug/clock/${encodeURIComponent(isoOrReset)}`;
  },
} as const;
