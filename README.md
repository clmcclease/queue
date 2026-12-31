# Queue

A lightweight desktop app for queuing video and audio downloads. Paste links, press **+**, then hit **Download all**. Queue runs [yt-dlp](https://github.com/yt-dlp/yt-dlp) for each link and gives every file a clean, readable name, so there's nothing to rename by hand.

- **Queue:** paste one link or several. Each row shows the title, channel, length and proposed file name. Items download one at a time, failed ones say why and can be retried, and the queue is still there when you reopen Queue.
- **Names:** built from the page's details using one of three templates. You can edit any name before its download starts, and Queue never overwrites an existing file.
- **AI naming (optional):** a model that runs on your computer, or an API service you set up (Anthropic or OpenAI-compatible). Without either, names come from Queue's rules.
- **Formats:** best quality, most compatible video (MP4), audio only, or most compatible audio (M4A).
- **Private:** no accounts and no telemetry. If you choose an API service for names, each item's details are sent to it. See [SECURITY](SECURITY.md).

> **Status:** early test version (0.1.0). It has been installed and used on an Apple silicon Mac and a Windows laptop. The Linux version passes automatic tests, but nobody has tried it by hand yet. The Intel Mac version is untested beyond an automatic check of its installer. If you try either, please [open an issue](https://github.com/clmcclease/queue/issues) and say how it went. Progress is in [docs/STATUS.md](docs/STATUS.md).

## Install

Download the file for your computer from the [Releases page](https://github.com/clmcclease/queue/releases). Everything Queue needs to download videos is included.

| Computer | File | Needs |
|---|---|---|
| Mac with Apple silicon (M1 or later) | `.dmg` ending in `aarch64` | macOS 13.3 or later |
| Mac with an Intel processor (untested) | `.dmg` ending in `x64` | macOS 13.3 or later |
| Windows | `.exe` ending in `x64-setup` | 64-bit Windows 10 or 11 |
| Ubuntu, Debian | `.deb` | 64-bit (x86-64), Ubuntu 24.04 or Debian 13, or later |
| Fedora and other Linux | `.AppImage` | 64-bit (x86-64), glibc 2.39 or later (Fedora 40 or later) |

On a Mac, **Apple menu → About This Mac** shows which processor you have.

Queue isn't signed with a paid Apple or Microsoft certificate, so macOS and Windows warn you the first time you open it. Only continue if you downloaded it from the Releases page above. See the [code signing policy](CODE_SIGNING.md).

### Mac

1. Open the `.dmg` and drag **Queue** into **Applications**.
2. Open Queue from Applications. macOS says **"Queue" Not Opened**, because Apple hasn't checked it. Click **Done**, not **Move to Trash**.
3. Open **System Settings → Privacy & Security**, scroll down to the message about Queue and click **Open Anyway**. Confirm if macOS asks.

After that, Queue opens normally.

### Windows

1. Run the `.exe`.
2. If you see **Windows protected your PC**, click **More info**. The screen may be red or blue. It should say "unrecognized app" and "Unknown publisher", which means Windows doesn't know Queue yet. Then click **Run anyway**. If it says anything else, such as that the app is unsafe or malicious, don't run it, and [open an issue](https://github.com/clmcclease/queue/issues).
3. Follow the installer, then open Queue from the Start menu.

There's also an `.msi`, for anyone who prefers that format. You only need one of them.

### Linux

**Ubuntu or Debian**, from the folder you downloaded it to:

```sh
sudo apt install ./Queue_*_amd64.deb
```

**Fedora and others:** the AppImage runs without installing.

```sh
chmod +x Queue_*_amd64.AppImage
./Queue_*_amd64.AppImage
```

If it says it can't mount the AppImage, install your distribution's `fuse3` package.

### First steps

1. Paste a link and press **+**, then **Download all**. Files go to your Downloads folder unless you choose another.
2. For AI names, click **Download** on the message about the local model (2.5 GB, once). It's recommended on an Apple silicon Mac with 8 GB of memory or more, and may be slow elsewhere. You can also choose **API** or **Off** in Settings.

### Updating

Queue doesn't update itself. To get a new version, quit Queue, then download and install it the same way. Your queue and settings are kept. On a Mac, choose **Replace** when asked; you may need to use **Open Anyway** again.

yt-dlp, the part that does the downloading, does stay up to date by itself: Queue checks for a new version at most once a day and verifies its signature before using it. You can turn this off in Settings.

### Uninstalling

Quit Queue first.

- **Mac:** drag **Queue** from Applications to the Trash.
- **Windows 11:** **Settings → Apps → Installed apps**, find **Queue**, then **Uninstall**. On **Windows 10**, it's under **Settings → Apps → Apps & features**.
- **Ubuntu or Debian:** `sudo apt remove queue`. For the AppImage, delete the file.

Your queue, settings, the local model (2.5 GB) and temporary files may stay behind. To remove them too, delete the folders named `dev.mcclease.queue`:

- **Mac:** in `~/Library/Application Support`, `~/Library/Caches` and `~/Library/WebKit`
- **Windows:** in `%APPDATA%` and `%LOCALAPPDATA%`
- **Linux:** in `~/.local/share`, `~/.config` and `~/.cache`

## Docs

| Doc | Purpose |
|---|---|
| [PRD-001](docs/prds/PRD-001-queue-v1.md) | Product requirements for v1 |
| [BACKLOG](docs/BACKLOG.md) | Milestones M1–M5 + Later → work items → GitHub issues |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Stack, components, data flow |
| [DECISIONS](docs/DECISIONS.md) | Decision log |
| [STATUS](docs/STATUS.md) | Where things stand and what's next |
| [CODE_SIGNING](CODE_SIGNING.md) | Code signing policy, and what Queue connects to |
| [QA](docs/QA.md) | Independent QA with Codex (GPT-6.1-Sol) |
| [AGENTS](AGENTS.md) | Working agreement for AI agents and contributors |

## Development

Toolchain versions are pinned in the repo (D-010): Node in `mise.toml`, Rust in `rust-toolchain.toml`.

```sh
# one-time setup on macOS (use the equivalent installers on Windows and Linux)
brew install mise rustup
# put the pinned Node and Homebrew's keg-only rustup on PATH (add both lines to ~/.zshrc)
eval "$(mise activate zsh)"
export PATH="/opt/homebrew/opt/rustup/bin:$PATH"
mise install                       # installs the pinned Node; rustup reads rust-toolchain.toml on first cargo run
npm ci
scripts/build-ffmpeg.sh aarch64-apple-darwin   # minimal LGPL ffmpeg/ffprobe from source (~30 s; use your target triple)
node scripts/fetch-sidecars.mjs --check         # pinned yt-dlp, deno and llama-server; checks they all run

npm run tauri dev                  # opens the app window
npm run build && npm test          # frontend build + scaffold tests
```

CI (`.github/workflows/build.yml`) runs the checks on Linux, Windows and macOS for every PR and every push to `main` (D-023). It builds installers for all four targets, without a paid signing certificate (D-036, D-050), on every push to `main` and on PRs labelled `ci:bundle` (D-011). Its `webdriver` jobs run the real app under WebDriver on Linux (WebKitGTK) and Windows (WebView2) and require the release CSP probe to pass 9/9 (#133, D-037); on macOS the probe stays a manual check (`qa/manual/csp-probe-43.js`), since WKWebView has no WebDriver. The same jobs then screenshot the real app in light and dark (the OS theme switched on the runner, the scheme measured in the page) and upload them as the `screenshots-linux` and `screenshots-windows` artifacts. A dark frame that doesn't take fails the job; before dark was proven on an OS, the step summary said "DARK NOT CAPTURED" (#18, D-045).

Linux also needs the [Tauri system dependencies](https://tauri.app/start/prerequisites/) (WebKitGTK and friends). Windows needs WebView2 and the MSVC build tools. `build-ffmpeg.sh` runs on macOS and Linux only; it cross-compiles the Windows build with mingw-w64. On Windows, copy the `ffmpeg-*` artifact from a CI run into `src-tauri/binaries/` instead.

Bundled third-party programs and their licenses are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). After changing a dependency, run `node scripts/licenses.mjs` and commit the updated `src-tauri/licenses/LIBRARIES.txt`; CI fails if it's stale (#171).

## Stack

Tauri v2 (Rust) · React + TypeScript + Tailwind · bundled `yt-dlp`, `ffmpeg`, and `llama.cpp` sidecars · macOS, Windows, and Linux. AI naming runs on a local model by default, with an optional API provider.

## Layout

```
src/          React UI
src-tauri/    Rust core and Tauri config
assets/        icons, design mockups (see assets/README.md)
docs/          PRD, backlog, architecture, decisions, status, QA
qa/           Codex QA prompts; reports (git-ignored)
scripts/      codex-qa, sidecar and ffmpeg build helpers, installer checks
.claude/       project subagents
.github/       issue and PR templates
```

## Legal

Queue downloads with [yt-dlp](https://github.com/yt-dlp/yt-dlp). Use it only for content you
have the right to download: your own uploads, openly licensed works, or anything the site's
terms allow. Queue does not get around DRM, paywalls or other access controls. You are
responsible for following the terms of service of the sites you download from and the law where
you live.

## License

Queue is licensed under either of [Apache License 2.0](LICENSE-APACHE) or [MIT](LICENSE-MIT), at
your option. Its installers also include separate programs under their own licenses: yt-dlp
(Unlicense source; the official binary is GPLv3+), deno (MIT) and an LGPL-only FFmpeg build. See
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Security reports: [SECURITY.md](SECURITY.md).
Contributing: [CONTRIBUTING.md](CONTRIBUTING.md).
