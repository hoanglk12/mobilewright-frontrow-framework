/**
 * Typed testID registry synced with FrontRow's `src/testIds.ts`.
 * Never hard-code raw testID strings at call sites — always import from here.
 */

export type EventId = 'evt_001' | 'evt_002' | 'evt_003' | 'evt_004' | 'evt_005' | 'evt_006';

export type SeedTicketId = 'tkt_001' | 'tkt_002';

export type TicketId = SeedTicketId | `tkt_${number}`;

export type EventTierId = 'ga' | 'early' | 'vip' | 'balcony' | 'stalls' | 'box';

export type EventFilterSlug =
  'all' | 'favorites' | 'indie-rock' | 'classical' | 'electronic' | 'folk' | 'j-pop' | 'punk';

export type EventSortId = 'date_asc' | 'date_desc' | 'price_asc' | 'price_desc';

export type TicketFilterSlug = 'all' | 'active' | 'past';

export type SeedScenario =
  | 'happy_path'
  | 'empty_state'
  | 'expired_tickets'
  | 'refund_pending'
  | 'many_events'
  | 'error_state'
  | 'slow_network'
  | 'offline';

export type FaultTrigger =
  | 'push'
  | 'geolocation'
  | 'camera'
  | 'biometric'
  | 'imageUpload'
  | 'sessionExpired'
  | 'paymentTimeout'
  | 'reviewSubmit';

export type IapOutcome = 'success' | 'decline' | 'cancel' | 'pending';

export type ForceErrorMode = 'none' | '4xx' | '5xx' | 'timeout' | 'offline';

export type NetworkProfile = 'online' | 'slow4g' | 'fast3g' | 'slow3g' | 'offline';

export type PremiumProductId =
  'frontrow.fanclub.monthly' | 'frontrow.vip.upgrade' | 'frontrow.beer.voucher';

export type PromoCode = 'FRONTROW10' | 'FRONTROW25' | 'FRONTROW50' | 'FREE' | 'EXPIRED';

export type TabKey = 'events' | 'myTickets' | 'profile' | 'debug';

export const testIds = {
  app: {
    root: 'app.root',
    offlineBanner: 'app.offlineBanner',
    errorBoundary: 'app.errorBoundary',
    errorBoundaryReload: 'app.errorBoundary.reload',
  },
  onboarding: {
    screen: 'screen.onboarding',
    skipButton: 'onboarding.skipButton',
    nextButton: 'onboarding.nextButton',
    getStartedButton: 'onboarding.getStartedButton',
    page: (n: number) => `onboarding.page.${n}`,
    dot: (n: number) => `onboarding.dot.${n}`,
  },
  tab: {
    events: 'tab.events',
    myTickets: 'tab.myTickets',
    profile: 'tab.profile',
    debug: 'tab.debug',
  },
  events: {
    screen: 'screen.events',
    list: 'events.list',
    item: (id: EventId) => `events.item.${id}`,
    searchInput: 'events.searchInput',
    filterButton: 'events.filterButton',
    filterRow: 'events.filterRow',
    filterChip: (slug: EventFilterSlug) => `events.filterChip.${slug}`,
    errorMessage: 'events.errorMessage',
    retryButton: 'events.retryButton',
    loadingFooter: 'events.loadingFooter',
    endOfList: 'events.endOfList',
    inboxButton: 'events.inboxButton',
    inboxBadge: 'events.inboxBadge',
    skeleton: 'events.skeleton',
    heroCard: 'events.heroCard',
    sortButton: 'events.sortButton',
    sortOption: (id: EventSortId) => `events.sortOption.${id}`,
    recentlyViewedStrip: 'events.recentlyViewedStrip',
    recentlyViewedItem: (id: EventId) => `events.recentlyViewedItem.${id}`,
    sortBackdrop: 'events.sortBackdrop',
    sortSheet: 'events.sortSheet',
  },
  inbox: {
    screen: 'screen.inbox',
    list: 'inbox.list',
    item: (id: string) => `inbox.item.${id}`,
    unreadDot: (id: string) => `inbox.unreadDot.${id}`,
    markAllReadButton: 'inbox.markAllReadButton',
    emptyState: 'inbox.emptyState',
  },
  myTickets: {
    screen: 'screen.myTickets',
    list: 'myTickets.list',
    item: (id: TicketId) => `myTickets.item.${id}`,
    filterChip: (slug: TicketFilterSlug) => `myTickets.filterChip.${slug}`,
    emptyState: 'myTickets.emptyState',
    swipeCancel: (id: TicketId) => `myTickets.swipeCancel.${id}`,
    status: (id: TicketId) => `myTickets.status.${id}`,
  },
  ticketDetail: {
    screen: 'screen.ticketDetail',
    qrCode: 'ticketDetail.qrCode',
    qrPayload: 'ticketDetail.qrPayload',
    statusPill: 'ticketDetail.statusPill',
    cancelButton: 'ticketDetail.cancelButton',
    cancelConfirmDialog: 'ticketDetail.cancelConfirmDialog',
    cancelConfirmYes: 'ticketDetail.cancelConfirmYes',
    cancelConfirmNo: 'ticketDetail.cancelConfirmNo',
    transferButton: 'ticketDetail.transferButton',
    transferEmailInput: 'ticketDetail.transferEmailInput',
    transferSubmitButton: 'ticketDetail.transferSubmitButton',
    transferCancelButton: 'ticketDetail.transferCancelButton',
    transferError: 'ticketDetail.transferError',
  },
  profile: {
    screen: 'screen.profile',
    avatar: 'profile.avatar',
    signInButton: 'profile.signInButton',
    signOutButton: 'profile.signOutButton',
    editButton: 'profile.editButton',
    followingButton: 'profile.followingButton',
    premiumButton: 'profile.premiumButton',
    settingsButton: 'profile.settingsButton',
  },
  editProfile: {
    screen: 'screen.editProfile',
    backButton: 'editProfile.backButton',
    displayNameInput: 'editProfile.displayNameInput',
    bioInput: 'editProfile.bioInput',
    bioCharCount: 'editProfile.bioCharCount',
    saveButton: 'editProfile.saveButton',
    discardConfirmDialog: 'editProfile.discardConfirmDialog',
    discardConfirmYes: 'editProfile.discardConfirmYes',
    discardConfirmNo: 'editProfile.discardConfirmNo',
    errorMessage: 'editProfile.errorMessage',
  },
  login: {
    screen: 'screen.login',
    emailInput: 'login.emailInput',
    passwordInput: 'login.passwordInput',
    submitButton: 'login.submitButton',
    forgotPasswordLink: 'login.forgotPasswordLink',
  },
  forgotPassword: {
    screen: 'screen.forgotPassword',
    emailInput: 'forgotPassword.emailInput',
    submitButton: 'forgotPassword.submitButton',
    confirmation: 'forgotPassword.confirmation',
  },
  otp: {
    screen: 'screen.otp',
    codeInput: 'otp.codeInput',
    submitButton: 'otp.submitButton',
    resendButton: 'otp.resendButton',
    resendCountdown: 'otp.resendCountdown',
    errorMessage: 'otp.errorMessage',
  },
  resetPassword: {
    screen: 'screen.resetPassword',
    newPasswordInput: 'resetPassword.newPasswordInput',
    confirmPasswordInput: 'resetPassword.confirmPasswordInput',
    submitButton: 'resetPassword.submitButton',
    errorMessage: 'resetPassword.errorMessage',
    successMessage: 'resetPassword.successMessage',
  },
  /** Inner Switch of a SwitchRow; the row itself carries `id`. */
  switchChild: (id: string) => `${id}.switch`,
  header: {
    backButton: 'header.backButton',
  },
  debug: {
    screen: 'screen.debug',
    seedScenarioButton: (id: SeedScenario) => `debug.seedScenario.${id}`,
    resetButton: 'debug.resetButton',
    timeTravelInput: 'debug.timeTravelInput',
    fakePushButton: 'debug.fakePushButton',
    forceErrorToggle: 'debug.forceErrorToggle',
    crashButton: 'debug.crashButton',
    replayOnboardingButton: 'debug.replayOnboardingButton',
    triggerToggle: (kind: FaultTrigger) => `debug.trigger.${kind}`,
    clearTriggersButton: 'debug.clearTriggers',
    networkProfile: (id: NetworkProfile) => `debug.networkProfile.${id}`,
    openNativeDemo: 'debug.openNativeDemo',
    clockFreeze: 'debug.clock.freeze',
    clockReset: 'debug.clock.reset',
    clockValue: 'debug.clock.value',
    localeInput: 'debug.localeInput',
    localeSet: 'debug.localeSet',
    iapReset: 'debug.iap.reset',
    timeOffset: (ms: number) => `debug.timeOffset.${ms}`,
    forceError: (mode: ForceErrorMode) => `debug.forceError.${mode}`,
    iap: (outcome: IapOutcome) => `debug.iap.${outcome}`,
  },
  nativeDemo: {
    screen: 'screen.nativeDemo',
    title: 'nativeDemo.title',
    body: 'nativeDemo.body',
    counter: 'nativeDemo.counter',
    incrementButton: 'nativeDemo.incrementButton',
    closeButton: 'nativeDemo.closeButton',
  },
  eventDetail: {
    screen: 'screen.eventDetail',
    title: 'eventDetail.title',
    buyButton: 'eventDetail.buyButton',
    favoriteButton: 'eventDetail.favoriteButton',
    shareButton: 'eventDetail.shareButton',
    reviewsButton: 'eventDetail.reviewsButton',
    followArtistButton: 'eventDetail.followArtistButton',
    lineup: 'eventDetail.lineup',
    lineupItem: (i: number) => `eventDetail.lineupItem.${i}`,
    refundPolicy: 'eventDetail.refundPolicy',
  },
  following: {
    screen: 'screen.following',
    list: 'following.list',
    item: (id: string) => `following.item.${id}`,
    unfollowButton: (id: string) => `following.unfollow.${id}`,
    emptyState: 'following.emptyState',
  },
  settings: {
    screen: 'screen.settings',
    notificationsToggle: 'settings.notificationsToggle',
    languageRow: 'settings.languageRow',
    languageScreen: 'screen.settings.language',
    aboutRow: 'settings.aboutRow',
    aboutScreen: 'screen.settings.about',
    aboutVersion: 'settings.about.version',
    privacyRow: 'settings.privacyRow',
    termsRow: 'settings.termsRow',
    paymentMethodsRow: 'settings.paymentMethodsRow',
    appearanceOption: (id: string) => `settings.appearance.${id}`,
    webview: {
      screen: 'screen.webview',
      content: 'webview.content',
      errorMessage: 'webview.errorMessage',
    },
    language: (code: string) => `settings.language.${code}`,
  },
  paymentMethods: {
    screen: 'screen.paymentMethods',
    list: 'paymentMethods.list',
    item: (id: string) => `paymentMethods.item.${id}`,
    defaultBadge: (id: string) => `paymentMethods.defaultBadge.${id}`,
    setDefaultButton: (id: string) => `paymentMethods.setDefault.${id}`,
    deleteButton: (id: string) => `paymentMethods.delete.${id}`,
    addButton: 'paymentMethods.addButton',
    emptyState: 'paymentMethods.emptyState',
  },
  addPaymentMethod: {
    screen: 'screen.addPaymentMethod',
    cardholderInput: 'addPaymentMethod.cardholderInput',
    numberInput: 'addPaymentMethod.numberInput',
    expMonthInput: 'addPaymentMethod.expMonthInput',
    expYearInput: 'addPaymentMethod.expYearInput',
    cvcInput: 'addPaymentMethod.cvcInput',
    submitButton: 'addPaymentMethod.submitButton',
    errorMessage: 'addPaymentMethod.errorMessage',
  },
  reviews: {
    screen: 'screen.reviews',
    list: 'reviews.list',
    item: (id: string) => `reviews.item.${id}`,
    itemImage: (id: string) => `reviews.itemImage.${id}`,
    ratingInput: 'reviews.ratingInput',
    textInput: 'reviews.textInput',
    charCount: 'reviews.charCount',
    submitButton: 'reviews.submitButton',
    errorMessage: 'reviews.errorMessage',
    pickImageButton: 'reviews.pickImageButton',
    imagePreview: 'reviews.imagePreview',
    removeImageButton: 'reviews.removeImageButton',
    permissionDenied: 'reviews.permissionDenied',
  },
  buyTicket: {
    screen: 'screen.buyTicket',
    quantityStepper: 'buyTicket.quantityStepper',
    quantityDecrement: 'buyTicket.quantityDecrement',
    quantityIncrement: 'buyTicket.quantityIncrement',
    payButton: 'buyTicket.payButton',
    errorMessage: 'buyTicket.errorMessage',
    promoInput: 'buyTicket.promoInput',
    promoApplyButton: 'buyTicket.promoApplyButton',
    promoSuccess: 'buyTicket.promoSuccess',
    promoError: 'buyTicket.promoError',
    promoRemoveButton: 'buyTicket.promoRemoveButton',
    totalAmount: 'buyTicket.totalAmount',
    tierOption: (id: EventTierId) => `buyTicket.tier.${id}`,
  },
  premium: {
    screen: 'screen.premium',
    restore: 'premium.restore',
    buy: (id: PremiumProductId) => `premium.buy.${id}`,
    receipt: (id: string) => `premium.receipt.${id}`,
  },
  billing: {
    sheet: 'billing.sheet',
    sheetConfirm: 'billing.sheet.confirm',
    sheetCancel: 'billing.sheet.cancel',
  },
  toast: {
    host: 'toast.host',
    message: 'toast.message',
    item: (kind: string, id: string | number) => `toast.${kind}.${id}`,
  },
  capabilities: {
    screen: {
      haptic: 'screen.capability.haptic',
      biometric: 'screen.capability.biometric',
      share: 'screen.capability.share',
      calendar: 'screen.capability.calendar',
      location: 'screen.capability.location',
      camera: 'screen.capability.camera',
      microphone: 'screen.capability.microphone',
      notifications: 'screen.capability.notifications',
    },
    haptic: {
      impactLight: 'haptic.impact.light',
      impactMedium: 'haptic.impact.medium',
      impactHeavy: 'haptic.impact.heavy',
      notificationSuccess: 'haptic.notification.success',
      notificationWarning: 'haptic.notification.warning',
      notificationError: 'haptic.notification.error',
      selection: 'haptic.selection',
    },
    biometric: {
      probe: 'biometric.probe',
      authenticate: 'biometric.authenticate',
    },
    share: {
      open: 'share.open',
      copy: 'share.copy',
    },
    calendar: {
      requestPermission: 'calendar.requestPermission',
      addEvent: 'calendar.addEvent',
    },
    location: {
      requestPermission: 'location.requestPermission',
      getFix: 'location.getFix',
    },
    camera: {
      takePhoto: 'camera.takePhoto',
      pickPhoto: 'camera.pickPhoto',
    },
    microphone: {
      requestPermission: 'microphone.requestPermission',
      stop: 'microphone.stop',
      record: 'microphone.record',
    },
    notifications: {
      requestPermission: 'notifications.requestPermission',
      fireImmediate: 'notifications.fireImmediate',
      fireDelayed: 'notifications.fireDelayed',
    },
  },
} as const;
