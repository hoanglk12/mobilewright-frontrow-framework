#!/usr/bin/env bash
set -euo pipefail

export MOBILENEXT_NO_UPDATE_CHECK=1

if [[ -d "${HOME}/.mobilenext/bin" && ":${PATH}:" != *":${HOME}/.mobilenext/bin:"* ]]; then
  export PATH="${HOME}/.mobilenext/bin:${PATH}"
fi

FRONTROW_REPO="${FRONTROW_REPO:-https://github.com/majdukovic/frontrow.git}"
FRONTROW_REF="${FRONTROW_REF:-main}"
OUT_DIR="${OUT_DIR:-./apps}"
SANDBOX_ALLOCATE_TIMEOUT="${SANDBOX_ALLOCATE_TIMEOUT:-2m}"
IPA_NAME="FrontRow.ipa"
SANDBOX_ID=""

if [[ -z "${MOBILENEXT_TOKEN:-}" && -z "${MOBILENEXT_API_KEY:-}" && -f ".env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source ".env"
  set +a
fi

export MOBILENEXT_TOKEN="${MOBILENEXT_TOKEN:-${MOBILENEXT_API_KEY:-}}"

if [[ -z "${MOBILENEXT_TOKEN}" ]]; then
  echo "Error: Missing MOBILENEXT_TOKEN or MOBILENEXT_API_KEY." >&2
  exit 4
fi

for bin in mobilenext jq; do
  if ! command -v "$bin" >/dev/null 2>&1; then
    echo "Error: Required binary '$bin' not found in PATH." >&2
    exit 127
  fi
done

set +e
AUTH_OUTPUT="$(mobilenext auth status 2>&1)"
AUTH_RC=$?
set -e

if [[ $AUTH_RC -ne 0 ]]; then
  echo "Auth failed (exit $AUTH_RC): $AUTH_OUTPUT" >&2
  exit "$AUTH_RC"
fi

cleanup() {
  local exit_code=$?
  if [[ -n "${SANDBOX_ID}" ]]; then
    local id_to_release="${SANDBOX_ID}"
    SANDBOX_ID=""
    echo "Releasing Mac Sandbox: ${id_to_release}..."
    mobilenext sandbox release --sandbox "${id_to_release}" --json || true
    mobilenext sandbox list --mine || true
  fi
  exit "$exit_code"
}
trap cleanup EXIT INT TERM

ALLOC_ERR_FILE="$(mktemp)"
set +e
ALLOC_JSON="$(mobilenext sandbox allocate --timeout "${SANDBOX_ALLOCATE_TIMEOUT}" --json 2>"${ALLOC_ERR_FILE}")"
ALLOC_RC=$?
set -e

if [[ $ALLOC_RC -ne 0 ]]; then
  ALLOC_ERR="$(cat "${ALLOC_ERR_FILE}")"
  rm -f "${ALLOC_ERR_FILE}"
  echo "Failed to allocate Mac Sandbox (exit $ALLOC_RC): ${ALLOC_ERR:-$ALLOC_JSON}" >&2
  exit "$ALLOC_RC"
fi
rm -f "${ALLOC_ERR_FILE}"

SANDBOX_ID="$(printf '%s' "$ALLOC_JSON" | jq -r '.id // empty')"
if [[ -z "${SANDBOX_ID}" ]]; then
  echo "Error: Could not parse sandbox ID from: $ALLOC_JSON" >&2
  exit 1
fi

mobilenext sandbox exec --sandbox "${SANDBOX_ID}" \
  "git clone --depth 1 --branch '${FRONTROW_REF}' '${FRONTROW_REPO}' frontrow && cd frontrow && npm ci"

mobilenext sandbox exec --sandbox "${SANDBOX_ID}" --cwd frontrow/ios \
  "LANG=en_US.UTF-8 pod install"

mobilenext sandbox exec --sandbox "${SANDBOX_ID}" --cwd frontrow/ios \
  "xcodebuild archive -quiet -workspace FrontRow.xcworkspace -scheme FrontRow -configuration Release -destination 'generic/platform=iOS' -archivePath build/FrontRow.xcarchive CODE_SIGNING_ALLOWED=NO"

mobilenext sandbox exec --sandbox "${SANDBOX_ID}" --cwd frontrow/ios \
  "rm -rf build/ipa && mkdir -p build/ipa/Payload && cp -R build/FrontRow.xcarchive/Products/Applications/FrontRow.app build/ipa/Payload/ && cd build/ipa && zip -qr ../${IPA_NAME} Payload"

mkdir -p "${OUT_DIR}"
(
  cd "${OUT_DIR}"
  mobilenext sandbox pull --sandbox "${SANDBOX_ID}" "frontrow/ios/build/${IPA_NAME}" --force
)

ls -lh "${OUT_DIR}/${IPA_NAME}"
