# Agent Guidelines — FrontRow iOS Automation Framework

## Environment Constraints (Google Antigravity Remote Linux Sandbox)

- **Target app:** FrontRow (`https://github.com/majdukovic/frontrow`), iOS bundle ID `app.frontrow.qa`.
- **No local macOS, Xcode, or iOS Simulator:** **NEVER** run `xcodebuild` or `xcrun simctl` locally on Linux containers.
- **Cloud iOS builds:** Build an unsigned `FrontRow.ipa` for real iPhones via `./scripts/build-frontrow-ipa.sh` on a Mobile Next Cloud Mac Sandbox. Always verify `mobilenext auth status` before allocating a sandbox and verify `mobilenext sandbox list --mine` after release.
- **Secrets mapping:**
  - `MOBILENEXT_API_KEY` is consumed by `@mobilewright/driver-mobilenext`.
  - `MOBILENEXT_TOKEN` is consumed by the `mobilenext` CLI (scripts auto-map it from `MOBILENEXT_API_KEY` when unset).
  - Never print, echo, log, or commit credentials or `.env` values.

## Locator Priority Hierarchy & Anti-Flake Rules

Use locators in strict priority order:

1. `getByTestId` — **strictly** via constants/helpers in `src/contracts/test-ids.ts` (never raw string literals).
2. `getByRole`
3. `getByLabel`
4. `getByText` (last resort, e.g., iOS system alerts without `testID`).

**Forbidden:**

- `waitForTimeout` calls or hard sleeps.
- Raw coordinate taps.
- XPath selectors.

**Before authoring or updating code:**

- **Discovery first:** Inspect the live accessibility tree with `mobilewright-cli snapshot` (or `viewTree` failure artifacts) before writing or changing locators.
- **Type verification first:** Inspect `.d.ts` declarations in `node_modules` for `mobilewright`, `@mobilewright/test`, and `@mobilewright/driver-mobilenext` before using unfamiliar APIs.

## Architecture & Typed Screen Objects

- **Composition over inheritance:** Put reusable UI elements in `src/components/` (e.g., `TabBarComponent`). Do **not** create a bloated `BaseScreen` class.
- **Fixture-first:** Inject Screen Objects and `appState` via `test.extend()` in `src/fixtures/index.ts`.
- **Compile-time safety:** Reject invalid IDs using strict TypeScript union types (`EventId`, `SeedScenario`, `FaultTrigger`, `IapOutcome`, `ForceErrorMode`, `NetworkProfile`).
- **Contract sync:** Keep `src/contracts/test-ids.ts` and `src/contracts/deeplinks.ts` synced with FrontRow's `src/testIds.ts` and `docs/DEEPLINKS.md`.

## React Native iOS Accessibility & Runtime Caveats

- **Toasts:** Default `durationMs` is ~3000 ms; toasts may omit accessibility nodes or auto-dismiss before assertions. Assert immediately after the triggering action or assert on durable underlying UI state.
- **Looping animations:** `Animated.loop` elements (such as list skeletons) keep animating even with system animations disabled. Never assert on animated skeletons — wait for real loaded content.
- **Switches:** `SwitchRow` components expose their inner toggle at `${id}.switch` (`testIds.switchChild(id)`).
- **Native system dialogs:** `Alert.alert` and iOS `"Open in FrontRow?"` prompts lack `testID`s; match via `getByRole`/`getByText`, or prefer launch arguments where supported.
- **Real iOS soft keyboard:** `screen.keyboard.hide()` only works on debuggable apps on real iOS devices. For Release `.ipa` runs, dismiss the iOS soft keyboard after `fill()` by tapping the keyboard `return` key and waiting for it to hide before tapping elements below the input.

## Deep-Link State Seeding Policy

- Never drive UI login or onboarding flows outside dedicated auth specs. Use `appState` deep links:
  - `frontrow://e2e/setup`
  - `frontrow://debug/reset`
  - `frontrow://debug/seed/<scenario>`
  - `frontrow://debug/iap/<outcome>`
  - `frontrow://debug/forceError/<mode>`
  - `frontrow://debug/trigger/<kind>/on` (or `/off`)
  - `frontrow://debug/network/<profile>`
  - `frontrow://debug/clock/<ISO>` (or `/reset`)
- **State reset:** Clearing storage alone does not clear FrontRow's in-memory `mockState`. Always reset via `frontrow://e2e/setup` or `frontrow://debug/reset` between tests.
- **iOS foreground delivery gotcha:** iOS does not reliably re-deliver custom-scheme URLs via `Linking.addEventListener` to an already foregrounded app. For QA control links that must take effect on the next render (especially `debug/trigger/...`), terminate the app before opening the deep link so cold-launch delivery processes it cleanly.

## Mandatory Verification Commands

- `npm run typecheck`
- `npm run lint`
- `bash -n scripts/build-frontrow-ipa.sh`
