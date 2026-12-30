#!/usr/bin/env bash
# Check a built macOS disk image the way a user gets it (#24, D-050): the app's signature is whole,
# every bundled program still runs after the bundler re-signed it, and the license files are inside
# (#171). macOS only.
#   scripts/check-macos-dmg.sh <file.dmg> [target-triple]     default target: the host's
# With a broken seal, macOS can call a downloaded app "damaged". With the hardened runtime on and no
# entitlements, yt-dlp and deno crash at launch.
set -euo pipefail

dmg="${1:-}"
[[ -f $dmg ]] || { echo "usage: scripts/check-macos-dmg.sh <file.dmg> [target-triple]" >&2; exit 2; }
root="$(cd "$(dirname "$0")/.." && pwd)"
mnt="$(mktemp -d "${TMPDIR:-/tmp}/queue-dmg-XXXX")"
trap 'hdiutil detach -quiet "$mnt" || hdiutil detach -quiet -force "$mnt" || true; rmdir "$mnt" || true' EXIT
hdiutil attach -quiet -nobrowse -readonly -mountpoint "$mnt" "$dmg"

app="$mnt/Queue.app"
codesign --verify --deep --strict --verbose=2 "$app"
bin="$app/Contents/MacOS"
"$bin/queue-yt-dlp" --version | sed 's/^/yt-dlp /'   # not in $(): echo would hide its failure
"$bin/queue-ffmpeg" -hide_banner -version | sed -n 1p
"$bin/queue-ffprobe" -hide_banner -version | sed -n 1p
# A loop long enough for V8 to compile it: JIT memory is what the hardened runtime blocks.
"$bin/queue-deno" eval 'let s = 0; for (let i = 0; i < 5e7; i++) s += i; console.log("deno", Deno.version.deno, s > 0)'
node "$root/scripts/fetch-sidecars.mjs" ${2:+--target "$2"} --check-llama "$app/Contents/Resources/llama"
node "$root/scripts/licenses.mjs" --check-dir "$app"
echo "check ok: $dmg"
