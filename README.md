# mobilewright-frontrow-framework

End-to-end iOS automation framework for [FrontRow](https://github.com/majdukovic/frontrow) (`app.frontrow.qa`), built with [Mobilewright](https://mobilewright.dev), TypeScript (strict + Node 22 strip-only execution), and [Mobile Next Cloud](https://mobilenext.ai).

## Architecture

```text
.
├── .agents/environment.json      # Auto-installs npm deps, jq, and mobilenext CLI on Remote sessions
├── .github/workflows/ios-e2e.yml # Sharded iOS E2E pipeline (static checks, IPA build, shards, report merge)
├── apps/                         # Gitignored build artifacts (FrontRow.ipa, FrontRow.app.zip)
├── scripts/
│   ├── build-frontrow-ipa.sh     # Builds unsigned FrontRow.ipa on a Mobile Next Cloud Mac Sandbox
│   └── verify-core.test.ts       # Node 22 unit checks for env schema, contracts, factories, and config
├── src/
│   ├── config/env.schema.ts      # Zod validation for environment variables
│   ├── contracts/                # Synced FrontRow testIDs (test-ids.ts) and deep links (deeplinks.ts)
│   ├── components/               # Reusable UI components (TabBarComponent)
│   ├── screens/                  # Typed Screen Objects (events, event-detail, checkout, my-tickets, native-demo)
│   ├── fixtures/index.ts         # Fixture-first test.extend() wiring screens and AppStateController
│   └── data/factories.ts         # Deterministic Faker factories and seed metadata
├── tests/
│   ├── tickets/                  # @smoke and @regression ticket/billing fault suites
│   └── native/                   # @native Swift UIViewController bridge suite
├── AGENTS.md                     # Repository rules, locator hierarchy, and RN iOS caveats
└── mobilewright.config.ts        # Dual-target config: ios-cloud (real iPhone) and ios-sim (Simulator)
```

## Prerequisites & Environment Setup

- **Node.js `>=22.12.0`** (runs `.ts` files natively in strip mode — keep explicit `.ts` extensions on relative imports)
- **`jq`** and **`mobilenext` CLI** (installed automatically in Antigravity Remote via `.agents/environment.json`)
- Copy `.env.example` to `.env` if running locally:
  - `MOBILENEXT_API_KEY`: consumed by `@mobilewright/driver-mobilenext`
  - `MOBILENEXT_TOKEN`: consumed by the `mobilenext` CLI (scripts automatically fall back to `MOBILENEXT_API_KEY` when unset)
  - `IOS_BUNDLE_ID`: defaults to `app.frontrow.qa`
  - `IOS_IPA_PATH`: defaults to `./apps/FrontRow.ipa`
  - `IOS_SIM_APP_PATH`: defaults to `./apps/FrontRow.app.zip`
  - `TEST_TIMEOUT_MS`: defaults to `60000`

```bash
npm ci
```

## Building `FrontRow.ipa` (Mobile Next Cloud Mac Sandbox)

Do **not** run `xcodebuild` or `xcrun simctl` on Linux hosts. Build an unsigned device archive on a Mobile Next Cloud Mac Sandbox:

```bash
npm run build:ipa
# or: ./scripts/build-frontrow-ipa.sh
```

The script checks `mobilenext auth status` before allocating a sandbox, builds `FrontRow.xcworkspace` (`Release`, `CODE_SIGNING_ALLOWED=NO`), packages `Payload/FrontRow.app` into `./apps/FrontRow.ipa`, and releases the sandbox via a `trap` handler followed by `mobilenext sandbox list --mine`.

### Free GitHub Actions `macos-latest` Alternative (Hobby Accounts)

If your Mobile Next account does not have Mac Sandbox capacity (e.g. `hobby` plan), build the unsigned `FrontRow.ipa` on GitHub Actions `macos-latest` (no secrets required) and upload it once to Mobile Next Cloud:

```bash
gh workflow run build-frontrow-ipa.yml
# After download to ./apps/FrontRow.ipa:
mobilenext file upload ./apps/FrontRow.ipa --json
IOS_IPA_PATH="file:<file-id>" npm run test:ios:smoke
```

## Running iOS Test Suites

```bash
# Real iPhone on Mobile Next Cloud
npm run test:ios:smoke      # @smoke suite only
npm run test:ios:cloud      # full ios-cloud project

# Local macOS iOS Simulator (requires ./apps/FrontRow.app.zip)
npm run test:ios:sim

# Filter by suite tag
npx mobilewright test --project=ios-cloud --grep @smoke
npx mobilewright test --project=ios-cloud --grep @regression
npx mobilewright test --project=ios-cloud --grep @native

# Open HTML report
npm run report
```

## Static Verification

```bash
npm run typecheck
npm run lint
npm run format:check
npm run verify:unit
bash -n scripts/build-frontrow-ipa.sh
```

## Core Conventions

See [AGENTS.md](./AGENTS.md) for the full contributor and AI agent guidelines:

- **Locator priority:** `getByTestId` (via `src/contracts/test-ids.ts` only) → `getByRole` → `getByLabel` → `getByText`.
- **Forbidden:** `waitForTimeout()`, hard sleeps, raw coordinate taps, and XPath selectors.
- **Composition & fixtures:** Reusable UI lives in `src/components/`; inject Screen Objects and `appState` via `src/fixtures/index.ts`.
- **State seeding:** Use `appState` deep links (`frontrow://e2e/setup`, `frontrow://debug/...`) rather than driving login/onboarding UI. Session-only triggers default to cold-launch delivery to handle the iOS foreground `Linking.addEventListener` caveat.
