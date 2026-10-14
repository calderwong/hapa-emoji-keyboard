#!/bin/zsh
set -eu
cd -- "${0:A:h}"
app_bundle="$PWD/release/v0.3.3/Hapa Emoji Keyboard-darwin-arm64/Hapa Emoji Keyboard.app"
if [[ ! -d "$app_bundle" ]]; then
  print 'Desktop build missing. Run npm ci and npm run desktop:package in this folder.'
  exit 1
fi
exec /usr/bin/open -a "$app_bundle"
