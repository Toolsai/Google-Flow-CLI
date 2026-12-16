#!/bin/sh
set -eu
umask 077
base=$(CDPATH= cd -P "$(dirname "$0")" && pwd)
tmp=
finish(){
  status=$?
  if [ -n "$tmp" ]; then rm -rf -- "$tmp"; fi
  if [ "$status" != 0 ]; then printf '%s\n' '安裝未完成，請查看上方訊息。Setup did not finish.' >&2; fi
  if [ -t 0 ] && [ "${FLOW_CLI_NONINTERACTIVE:-}" != 1 ]; then
    printf '按 Enter 關閉。Press Enter to close. '
    read -r answer || :
  fi
  exit "$status"
}
trap finish EXIT
trap 'exit 1' INT HUP TERM

printf '%s\n' 'Google Flow CLI · 安裝至你的個人資料夾，並整合 Codex 和 Claude Code。'
if command -v node >/dev/null && command -v npm >/dev/null &&
  node -e 'const [major,minor]=process.versions.node.split(".").map(Number);process.exit(major>22||major===22&&minor>=13?0:1)' 2>/dev/null; then
  node "$base/program/install.mjs"
  exit 0
fi

# A private runtime is needed when the desktop has no compatible Node + npm.
case "$(uname -s):$(uname -m)" in
  Darwin:arm64) target=darwin-arm64; hash=8294b7aa9b03997481c06babf1e8b270c859358f27da57a11509afe537ac381d ;;
  Darwin:x86_64) target=darwin-x64; hash=d1b5e999db158c62fe8f7267a4476b035d8bd93b1a605bac24a3f0dd166e3316 ;;
  Linux:aarch64|Linux:arm64) target=linux-arm64; hash=d28c8a5bf0a808f0ed434a1dce8c54ae98f0371c0bd86ac58abc613f73e6643f ;;
  Linux:x86_64) target=linux-x64; hash=f625d97cd707df4ff96254916fbc5ff014f09c09effe5a1e0ca8f6d41a8789d4 ;;
  *) echo 'Install a compatible Node.js 22.13+ and npm for this CPU.' >&2; exit 1 ;;
esac
tmp=$(mktemp -d "${TMPDIR:-/tmp}/flow-runtime.XXXXXXXX")
archive=node-v24.19.0-$target
url="https://nodejs.org/dist/v24.19.0/$archive.tar.gz"
echo '正在從 nodejs.org 下載並核對 Node.js，只供本工具使用。'
if command -v curl >/dev/null; then
  curl --silent --show-error --proto '=https' --proto-redir '=https' --fail --location --max-time 240 --retry 2 -o "$tmp/node.tar.gz" "$url"
elif command -v wget >/dev/null; then
  wget --no-verbose --https-only --timeout=60 --tries=2 -O "$tmp/node.tar.gz" "$url"
else
  echo 'Install curl or wget and try again.' >&2; exit 1
fi
if command -v sha256sum >/dev/null; then
  actual=$(sha256sum < "$tmp/node.tar.gz")
else
  actual=$(shasum -a 256 < "$tmp/node.tar.gz")
fi
if [ "${actual%% *}" != "$hash" ]; then echo 'Node.js SHA-256 check failed.' >&2; exit 1; fi
tar -xzf "$tmp/node.tar.gz" -C "$tmp"
PATH="$tmp/$archive/bin:$PATH"
export PATH
"$tmp/$archive/bin/node" "$base/program/install.mjs" --portable
