#!/usr/bin/env bash
# For .github/workflows/mobile-native.yml: walks through the app on the simulator that is running and keeps
# the pictures in walkthrough/. All walks run, so one problem does not hide another.
set -uo pipefail
cd "$(dirname "$0")/.."
curl --silent --show-error --fail --location --output "$RUNNER_TEMP/maestro.zip" \
  "https://github.com/mobile-dev-inc/maestro/releases/download/cli-$MAESTRO_VERSION/maestro.zip"
unzip -q "$RUNNER_TEMP/maestro.zip" -d "$RUNNER_TEMP"
mkdir -p walkthrough && cd walkthrough
# A busy emulator reports its own home screen as frozen, over the app. That is not about the app.
[ "$(uname)" = Linux ] && adb shell settings put global hide_error_dialogs 1
# Maestro can miss its first launch while a phone that just started is still busy, so it warms up first.
printf 'appId: ma.lbeldi.app\n---\n- launchApp\n' > warm-up.yaml
for try in 1 2 3; do
  "$RUNNER_TEMP/maestro/bin/maestro" test --debug-output "debug-warm-up-$try" --flatten-debug-output \
    warm-up.yaml && break
  tail -n 30 "debug-warm-up-$try/maestro.log" | cut -c 1-400
  sleep 15
done
failed=0
for walk in buy arabic; do
  "$RUNNER_TEMP/maestro/bin/maestro" test --env PASSWORD="$SEED_DEMO_PASSWORD" \
    --debug-output "debug-$walk" --flatten-debug-output "../apps/mobile/walkthrough/$walk.yaml" || failed=1
done
# The website's pictures, on Android only: site/<language>/phone-*.png in the artifact.
if [ "$(uname)" = Linux ]; then
  mkdir -p site/{en,fr,es,ar} && cd site
  product=$(curl --silent --fail http://localhost:4000/products |
    python3 -c 'import json, sys; print(next(p["id"] for p in json.load(sys.stdin)["items"] if p["slug"].startswith("azilal")))')
  for language in en:English fr:Français es:Español ar:العربية; do
    "$RUNNER_TEMP/maestro/bin/maestro" test --env PRODUCT="$product" --env FOLDER="${language%%:*}" \
      --env LANGUAGE="${language#*:}" --debug-output "../debug-site-${language%%:*}" --flatten-debug-output \
      ../../apps/mobile/walkthrough/site.yaml || failed=1
  done
  cd ..
fi
# Why the app closed, if it did.
if [ "$(uname)" = Linux ]; then
  adb logcat -b crash -d | tail -n 150
else
  find ~/Library/Logs/DiagnosticReports -name '*.ips' -exec head -c 6000 {} \; 2> /dev/null
fi
# A small contact sheet in the log, for those who cannot download the artifact.
python3 -m venv "$RUNNER_TEMP/py" && "$RUNNER_TEMP/py/bin/pip" install --quiet pillow
"$RUNNER_TEMP/py/bin/python" ../scripts/native-contact-sheet.py . || true
exit $failed
