#!/usr/bin/env bash
# Regenerate the visual-regression baselines inside the pinned Playwright
# container (so pixels match CI). Starts the Docker daemon if it isn't running,
# and derives the image tag from the installed @playwright/test version so the
# helper never drifts out of sync with the dependency.
set -euo pipefail
cd "$(dirname "$0")/.."

PW_VERSION="$(node -p "require('./package-lock.json').packages['node_modules/@playwright/test'].version")"
IMAGE="mcr.microsoft.com/playwright:v${PW_VERSION}-jammy"

if ! docker info >/dev/null 2>&1; then
  echo "Docker daemon not running — attempting to start it…"
  case "$(uname)" in
    Darwin) open -a Docker >/dev/null 2>&1 || true ;;
    Linux)  (sudo systemctl start docker >/dev/null 2>&1 || true) ;;
  esac
  for _ in $(seq 1 60); do
    docker info >/dev/null 2>&1 && break
    sleep 2
  done
  if ! docker info >/dev/null 2>&1; then
    echo "Could not reach the Docker daemon. Start Docker and re-run 'npm run test:update'." >&2
    exit 1
  fi
  echo "Docker is ready."
fi

echo "Updating visual baselines with ${IMAGE} …"
# Anonymous volume on /work/node_modules keeps the host (macOS) modules intact;
# the container installs its own Linux modules there.
exec docker run --rm --ipc=host -e PW_VISUAL=1 \
  -v "$(pwd)":/work -v /work/node_modules -w /work \
  "${IMAGE}" \
  sh -c "npm ci && npx playwright test --project=visual --update-snapshots"
