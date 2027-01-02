# Status

**Updated:** 2027-01-01 · **Milestone:** M1–M4 done · M5 (polish & release) in progress · **Active:** nothing in progress; #150 is merged. With the owner: the rest of the Windows hand check (#71) and #104's hand check (a real AI name). SignPath declined for now (#24), so installers stay unsigned. After that: #160

This is a current-state handoff. Per-item history lives in git, the PRs (#34, #35, #38, #40), and `qa/reports/`.

## 2027-01-01: #150 merged; two follow-ups filed
- **#174 squash-merged** as f2b6553 with the owner's OK; #150 is closed and its branch deleted. Run 53154265511, attempt 1: every job green, four bundles included, so the new tests pass on Linux and Windows too.
- **Filed with the owner's OK:** #175 (a cut-off curl download can be reported as success) and #176 (`codex-qa`'s lost "timed out" message), both P3, M5.
- **The merge was blocked at first, with every job green.** Opening a PR with `ci:bundle` starts two runs (`opened` and `labeled`) and one is cancelled. This time the cancelled run, 53154265758, had already registered `verify-signatures`, a required check. Re-running it (attempt 2, every job green) cleared the block. No setting was changed and no admin override used. If it happens again: `gh run rerun <the cancelled run>`. Adding the label after opening the PR also starts a second run, so it isn't a fix; not starting the duplicate needs a change to `build.yml`, not filed.
- **`codex-qa review` of this docs update: PASS**, no findings (`qa/reports/20270101-093659-review-GB77.md`). It didn't check GitHub's live state. This verdict is a docs-only edit after the review (D-049).
- **GitHub's live state, checked before this commit:** #150 closed; PR #174 merged as f2b6553; `infra/150-sidecar-retry` gone from origin; #175 and #176 open; run 53154265511 attempt 1 green; cancelled run 53154265758 attempt 2 green; `main`'s run 53159774063 on f2b6553 attempt 1, every job green, four bundles included.
- **The owner, 2027-01-01:** approved committing these two docs on a new branch, opening a PR into `main`, and squash-merging once CI is green.
- **Next bounded action:** the owner picks between the hand checks (#71, #104) and #160, which starts with a design brief to the architect.

## 2026-12-31 (later): #173 merged; retries for the build's downloads (#150)
- **#173 squash-merged** as 21b15b9 with the owner's OK (run 53051508907, attempt 1, every job green, `bundle` skipped: docs only). The public 0.1.0 release notes were replaced with the updated version.
- **SignPath (#24):** the owner applied for the free open-source subscription on 2026-12-31. SignPath's answer, reported by the owner on 2027-01-01: not yet, because the project isn't popular or visible enough. Installers stay unsigned (D-036).
- **#150, design:** the architect approved a `fetch` loop instead of #131's curl, with conditions (D-051). All are met except filing the curl follow-up, which needs the owner's OK.
- **`scripts/fetch-sidecars.mjs`:** the sidecar and `--test-model` downloads share `fetchPinned`: 3 attempts, 300 s each, for network errors, timeouts, 429 and 5xx; other statuses fail at once; https at every redirect; the sha256 check is unchanged and never retried. `--test-model`'s cache is now written through `.part` too. `--verify-signatures` is unchanged.
- **Tests:** `qa/tests/sidecar-retry-150.test.mjs`, the real script against a loopback server. No existing test was changed.
- **Checks run (macOS arm64):** `npm run build`; `npm test`: 731 tests, first run 717 passed / 1 failed / 13 skipped, then three runs with 718 / 0 / 13. As a control, 10 of the new tests fail on the old script (run before the never-answering-server test was added). Real downloads with an empty cache work, and yt-dlp and deno are identical to the installed copies. No Rust changed, so `cargo` wasn't run.
- **The one failure is an older race in `scripts/codex-qa`, not #150:** `#69: timeout waits for its deadline…`. The watchdog (line 61) kills Codex first and logs "timed out" second, so the main script can stop it in between and the message is lost. The test passes 8 of 8 alone. Not fixed here; to be filed with the owner's OK.
- **Not tested:** Windows and Linux (CI), and a real outage.
- **`codex-qa test "#150"`: PASS WITH NOTES**, no bugs (`qa/reports/20261231-172940-test-NDGB.md`). It also ran `cargo test --locked` (693 passed / 0 failed / 33 ignored) and clippy on macOS. Its 12 tests were added as `qa/tests/sidecar-retry-150-qa.test.mjs` (without its STATUS edit); `npm test` with them: 743 tests, 730 passed / 0 failed / 13 skipped.
- **`codex-qa review`: PASS WITH NOTES**, no findings (`qa/reports/20261231-173826-review-xrdq.md`). It read the code but couldn't run the tests in its sandbox; they were run by its `test` pass and locally. It suggests three more tests, not added: a retry after a redirect starts from the original URL, headers that arrive just before the deadline, and a redirect without `Location`. This verdict is a docs-only edit after the review (D-049).
- **`main`'s run 53053153464** on 21b15b9: attempt 1, every job green, four bundles included.
- **Next bounded action (done; see the section above):** commit #150, open its PR and squash-merge it on green; file the two follow-ups.

## 2026-12-31: 0.1.0 published as a pre-release (#24)
- **#172 squash-merged** as 9fef52c on 2026-12-30 with the owner's OK; #171 is closed. PR run 52800715949 and `main`'s run 52805187432: attempt 1, every job green.
- **Published with the owner's OK:** tag `v0.1.0` on 9fef52c, <https://github.com/clmcclease/queue/releases/tag/v0.1.0>, marked as a pre-release. Files: the six installers from run 52805187432, `SHA256SUMS.txt`, and the pinned FFmpeg 9.0.2 source. GitHub's checksums match the files that were checked.
- **Checks on those exact files (macOS arm64):** `scripts/check-macos-dmg.sh` passes on both `.dmg` files (x64 through Rosetta); `licenses.mjs --check-dir` passes on the unpacked `.exe` and `.deb`. CI's logs show `licenses ok` for the `.msi` and the AppImage too.
- **Not tested when it was published:** nobody had installed these exact files (the Windows `.exe` has been since, below); the hand-tested Apple silicon build was an earlier one, and the release notes say so.
- **Windows hand check (#71), in progress, reported by the owner on their laptop:** 0.1.0 installs without problems, the icon shows, Settings appear to work, changing the download folder works, and a YouTube link adds fine. The Qwen3 4B model downloaded, the item was "named perfectly", and the downloaded video plays. Not reported yet: the naming time and the laptop's processor and memory, Show in folder, the yt-dlp update, the focus ring in dark mode, the Windows version.
- **Open: SmartScreen.** The owner got a red "Windows protected your PC" screen and wants it fixed; their screenshots show the ordinary prompt for an unsigned app ("an unrecognized app", "Unknown publisher", with **Run anyway** under **More info**), not a known-malware warning. The file's checksum on that laptop isn't confirmed yet. The owner decided on 2026-12-31 not to pay for Microsoft Artifact Signing (about $10 a month), so D-036 (ship unsigned) stands for now. SignPath Foundation (free for open source) was suggested instead; no decision yet. No certificate removes the warning at once.
- **The owner, 2026-12-31:** has no Linux computer with a desktop, only a server, so Linux can't be checked by hand for now; Intel Macs need no hand test, just a note that they're untested. The Intel build stays.
- **Drafted on `docs/71-windows-smoke`, with the owner's go-ahead (uncommitted):** the README says what was tried by hand, marks Intel Macs untested, describes the red SmartScreen screen and adds uninstall steps; `CODE_SIGNING.md` is the policy SignPath asks for, with a table of everything Queue connects to. It says plainly that nothing is signed yet. The updated release notes and SignPath answers are outside the repo.
- **`codex-qa review`, round 1: PASS WITH NOTES** (`qa/reports/20261231-164032-review-teWJ.md`). Its two P3s are fixed: Windows 10's uninstall path, and a STATUS line that contradicted the Windows check. It didn't confirm the connections table or the data folders, so both were read against the code: the cache and WebKit folders were missing from the uninstall steps, and the API row now lists all nine fields sent (`ai::SENT`).
- **`codex-qa review`, round 2: PASS WITH NOTES** (`qa/reports/20261231-164210-review-v5z7.md`). One P3, fixed as it suggested: the signing policy now says it's about Windows and describes the macOS ad-hoc signature (D-050). It confirmed the API fields, but not the rest of the connections table or the data folders; those rest on the reading above. No third round was run for this wording.
- **Branches cleaned up at the owner's request:** four merged local branches deleted. `naming/33b-prompt-dash` stays on GitHub for #143.
- **SignPath may well say no:** its terms require "a certain verifiable reputation" for programs, and Queue is new. The owner submits the application.
- **Next bounded action (done; see the section above):** the owner's OK to commit these docs, update the 0.1.0 release notes, and then apply to SignPath (#24). The rest of the Windows checks (#71) stay open.

## 2026-12-29: license files in every installer (#171)
- **#171 filed** with the owner's OK (split from #24, P1, M5); it gates the first release. The branch `infra/license-files` starts from PR #170's branch, so #170 merges first.
- **Shipped in a `licenses` folder:** Queue's two licenses, THIRD_PARTY_NOTICES.md, GPL-3.0, yt-dlp's license and its own third-party list, deno's license, FFmpeg's LGPL-2.1 (identical to the pinned tarball's copy) and `LIBRARIES.txt`.
- **`scripts/licenses.mjs`** (no new dependency) generates `LIBRARIES.txt` from `cargo metadata` for the four targets and `package-lock.json`: the Rust standard library, every compiled-in crate, and the npm packages in the UI bundle, each with its license texts (searched for in the whole package, so notices for included code count) and a source link. It stops on a package without a text. 25 crates publish none, so their texts are kept in `scripts/licenses/`, keyed by exact version.
- **No upstream text exists** for `cx448` (BSD-3-Clause) or for the 12 `objc2` family crates (MIT, or MIT as one choice; upstream only has a statement). They get the license's standard text, and the file says so.
- **THIRD_PARTY_NOTICES.md corrected:** it called every library's license permissive, but five crates are MPL-2.0. It also names Microsoft's WebView2 loader, compiled into the Windows build (SDK 1.0.3800.47, matched by sha256).
- **CI:** every `test` and `bundle` job fails if `LIBRARIES.txt` is stale (run before `npm test`, whose own check then has every target's crates); the bundle jobs unpack the `.dmg`, `.deb`, AppImage, `.exe` and `.msi` and compare every license file. The `.rpm` isn't checked (not shipped).
- **For the owner:** every dependency bump, Dependabot's included, now also needs `node scripts/licenses.mjs` run and committed.
- **Checks run (macOS arm64):** `cargo fmt --check`; clippy `-D warnings`; `cargo test --locked --no-fail-fast` 693 passed / 0 failed / 33 ignored; `npm run build`; `npm test` 713 tests with Codex's 9, 700 passed / 0 failed / 13 skipped, after updating the #24 test that pins the disk-image script's exact steps; `actionlint`; `shellcheck scripts/check-macos-dmg.sh`; `git diff --check`. A release build's `.dmg` passes `scripts/check-macos-dmg.sh`. As a control, the four old installers tried (arm64 `.dmg`, `.exe`, `.deb`, AppImage) fail `--check-dir`.
- **Not tested here:** the Linux and Windows unpacking steps; they need `ci:bundle`.
- **`codex-qa test "#171"`: FAIL, fixed** (`qa/reports/20261229-153353-test-kKRO.md`). One bug: run through a symlinked checkout, `scripts/licenses.mjs` did nothing and exited 0. It now resolves the path first. Codex's 9 tests were added as `qa/tests/licenses-171-qa.test.mjs` (without its STATUS edit), and all pass, the symlink one included.
- **`codex-qa review`, round 1: FAIL, fixed** (`qa/reports/20261229-154144-review-EeIX.md`). One P2: Rolldown's `THIRD-PARTY-LICENSE` was skipped because of its name. The same gap hid notices in `ring`, `regex-syntax`, `security-framework` and `tracing-core`; the generator now searches the whole package, and a test covers it. Nothing already listed was lost.
- **`codex-qa review`, round 2: PASS WITH NOTES**, no findings (`qa/reports/20261229-154502-review-VZxb.md`). It asked for a rebuilt disk image after the last `LIBRARIES.txt` change: rebuilt (macOS arm64), and it passes. Its other open items are the Windows, Linux and Intel Mac installers, which `ci:bundle` checks. This verdict is a docs-only edit after the review (D-049).
- **Committed** as 7c95e9c with the owner's OK, pushed, and opened as draft PR #172 with `ci:bundle`.
- **PR #172's CI:** run 52671486836 on 7c95e9c, attempt 1, every job green, four bundles included. The logs show `licenses ok` for both `.dmg` files, the `.deb`, the AppImage, the `.exe` and the `.msi`, so the unpacking steps listed above as not tested here have now run. The installers were unpacked, not installed or opened (#71).
- **#170 squash-merged** on 2026-12-30 as 80d03de with the owner's OK, then `main` merged into this branch (only STATUS conflicted). The README links to the Releases page, which stays empty until 0.1.0. The owner also approved squash-merging #172 once its CI is green.
- **Next bounded action (done; see the section above):** after #172 is merged, check the new installers from `main`'s run, then the owner's approval to tag and publish 0.1.0.

## 2026-12-28: preparing the first test release (0.1.0, #24): the installers lack license files
- **PR #170** is green on 2c86a8a too (run 52135218374, attempt 1, `bundle` skipped). Not merged.
- **The six installers** from `main`'s run 51420212394 (109ec1a) were downloaded, and their names match the README. `scripts/check-macos-dmg.sh` passes on both `.dmg` files (x64 through Rosetta on an Apple silicon Mac).
- **Found: they don't include the license files THIRD_PARTY_NOTICES.md promises for release installers (#24)**: the LGPL text, the notice itself, and the full license texts of the compiled-in libraries. Only llama.cpp's license is inside (plus LLVM's on Windows), and no screen in the app shows the notices, which D-012 planned for the About screen (M5). Fixing this means new installers, so these shouldn't be published.
- **Release notes** are drafted outside the repo, for the owner to read.
- **Nothing was merged, tagged or published.** The Windows and Linux installers were only listed, not run.
- **Next bounded action (done; see the section above):** the owner's OK to build the license-files fix; then new installers, then the owner's approval of the release.

## 2026-12-27: PR #170, the README's install steps (#24)
- **Committed** as 7a9e289 with the owner's OK, pushed, and opened as draft PR #170. The files are the ones `codex-qa` reviewed on 2026-12-23, plus the verdict in STATUS.
- **PR #170's CI:** run 52133334069 on 7a9e289, attempt 1, every job green. `bundle` was skipped: docs only, no `ci:bundle` label.
- **Not merged:** the README links to the Releases page, which is empty, so the merge is suggested together with, or just before, the first test release. The owner decides.
- **Checks run locally:** `git diff --check` only.
- **Next bounded action (done; see the section above):** the owner's OK to prepare the first test release (0.1.0). Creating the tag and the release, and squash-merging PR #170, each need the owner's approval.

## 2026-12-23 (later): #169 merged; the README's install steps (#24)
- **#169 merged** as 109ec1a with the owner's OK; its remote branch is deleted and #24 stays open for the certificates. `main`'s run 51420212394 is green.
- **README, on branch `docs/24-readme-install`:** what Queue does now (the old text said M4 was in progress and the on-device model wasn't bundled), install steps for Mac, Windows and Linux, first steps, and updating. It says that only an Apple silicon Mac has been tried by hand.
- **Requirements, read from run 51414910971's installers:**
  - macOS 13.3: the highest minimum among the bundled programs (llama.cpp's; deno asks for 12.0). `Info.plist` still says 10.13, so macOS itself won't stop an older Mac.
  - Linux: `queue` needs glibc 2.39 (Ubuntu 24.04, Debian 13, Fedora 40 or later), because it's built on Ubuntu 24.04.
- **Found: the `.rpm` doesn't declare what the local model needs.** It lists WebKitGTK and GTK 3, but not `libgomp`, `libssl`/`libcrypto` or `libstdc++`, which the bundled llama.cpp loads; the `.deb` does list them. D-036 doesn't name an `.rpm` among the installers, so the README leaves it out and sends Fedora to the AppImage.
- **Not tested:** the Windows, Linux and Intel Mac steps on a real computer (#71). The Windows warning's wording comes from general knowledge, not from a test.
- **The Releases page is empty**, so this merges together with, or just before, the first release.
- **Checks run:** `git diff --check`. Docs only, so no test suites were run locally.
- **`codex-qa review`: PASS WITH NOTES**, no findings (`qa/reports/20261223-193424-review-cA5F.md`). It lists the install steps to try on real Windows, Ubuntu/Debian, Fedora and Intel Mac computers (#71). This verdict is a docs-only edit after the review (D-049).
- **Next bounded action (done; see the section above):** the owner's OK to commit and open the draft PR; then prepare the first test release.

## 2026-12-23: #168 and #167 merged; the macOS bundle's signature (#24, D-050)
- **#168 (app icon, #149) merged** as a932531 with the owner's OK; `main`'s run 51204847366 is green.
- **#167 (Vite 8.3.4 → 8.4.4) merged** as 7073603 with the owner's OK. Run 51233575994 on 6fad0eb: attempt 1, every job green, four bundles included. `codex-qa review`: PASS WITH NOTES, no findings (`qa/reports/20261222-210552-review-cQ4l.md`). Dependabot alerts 7 and 8 are fixed.
- **The owner opened Queue from Spotlight and got an empty shell:** `/Applications/Queue.app` was a build from 2026-10-10. With the owner's OK it was replaced by a release build of 7073603, which opens with the saved queue and settings.
- **Found on the way:** the macOS bundle's signature was incomplete. Cause, fix and measurements are in D-050. Branch `infra/mac-adhoc-signature`.
- **`parse5` 8.0.1 → 8.1.1** (GHSA-wp8c-jm64-5g84, high; tests only, through `jsdom`), lock only, with `entities` 8.1.0 → 9.0.0, which it requires. `npm audit`: 0 vulnerabilities.
- **No public release exists yet**, and the README has no install steps for users.
- **Checks run (macOS arm64):** `cargo fmt --check`, clippy `-D warnings`, `cargo test --locked --no-fail-fast` 693 passed / 0 failed / 33 ignored, `npm run build`, `npm test` 697 with Codex's 11 (684 passed / 0 failed / 13 skipped), `actionlint`, `git diff --check`. `scripts/check-macos-dmg.sh` passes on the built `.dmg` and fails on two controls: the old unsigned build, and one with the hardened runtime on.
- **`codex-qa test`: PASS WITH NOTES**, no bugs (`qa/reports/20261223-091941-test-A1V2.md`). Its 11 tests were added as `qa/tests/mac-dmg-24-qa.test.mjs` (without its STATUS edit). Its sandbox couldn't mount the `.dmg`; that check was run outside it (above).
- **`codex-qa review` of the final diff: PASS WITH NOTES**, no findings (`qa/reports/20261223-092615-review-k3e6.md`). Of its suggested cases, one was run afterwards: a packaged app with a changed resource is rejected by the check. This verdict is a docs-only edit after the review (D-049).
- **PR #169's CI:** run 51374480193 on 87dba15, attempt 1, every job green, four bundles included. The disk-image check passed on macOS arm64 and x64 (Rosetta).
- **The owner's hand check of a downloaded copy (macOS arm64): pass.** That run's arm64 `.dmg`, marked with a browser's quarantine attribute (set by hand, not a real browser download), was installed over the old copy in Applications. macOS said: "'Queue' Not Opened. Apple could not verify 'Queue' is free of malware that may harm your Mac or compromise your privacy." (Move to Trash / Done), not "damaged". **Open Anyway** in Privacy & Security opened it, and a video downloaded. An Intel Mac hasn't been tried.
- **Next bounded action (done; see the section above):** the owner's OK to squash-merge PR #169 once this handoff's CI is green; then the README's install steps.

## 2026-12-22: #21's macOS hand check passes; icon samples for #149; Dependabot alerts
- **Pickup:** local `main` was 3 commits behind; fast-forwarded to d21ba85.
- **#165 (`cookie` 0.18.3) is merged** as d21ba85; `main`'s run 48591542117 is green. This settles the "not yet decided" note in the section below.
- **#21, the owner's hand check (macOS arm64, `npm run tauri dev` on d21ba85, the real data folder, no earlier update stored): pass.**
  - At first launch Queue downloaded and adopted yt-dlp 2026.12.12 (`state.json`: "Updated to 2026.12.12."). Its sha256 matches its line in the stored `SHA2-256SUMS`, and `--version` reports 2026.12.12. The bundled copy still reports 2026.08.19. The signature wasn't re-checked outside Queue (no `gpg` on this Mac).
  - The owner saw 2026.12.12 with the box ticked and 2026.08.19 with it unticked, and downloaded a video that works. Which copy ran that download wasn't logged.
  - Windows and Linux, from each installer, stay on #71.
- **#104, the owner's hand check of the Settings editor (macOS, same build): pass.** Add, edit with ✓, an unsaved edit dropped, remove, the count, and Reset all behave; `settings.json` was checked after the edits and after Reset. **Still open:** a tag removed from a real AI name, which needs the local model or an API key (neither is set up on this Mac).
- **#149, the app icon (PR #168; done once it merges):** ten dodo samples were drawn for the owner (https://claude.ai/artifact/TfqeKEd6xRh6xt4syT2Lj8, private to the owner), who **chose 10, "On the list"**: the dodo standing on a list, with an orange beak. The owner saw it in the macOS Dock (dev build) and accepted it.
  - The master is `src-tauri/icons/icon.svg`, original artwork. `npx tauri icon` generated the set; only the 16 files already in the folder were replaced, with no iOS or Android folders.
  - It's readable at 32 px; at 16 px the list lines blur. The same padded tile is used on every OS.
  - **PR #168's CI:** run 51195628158 on 5c33883, attempt 1, every job green, including all four bundles. `npm test` is 682 on each OS, 0 failed (Windows skips 70), and all six icon tests ran on all three, so the byte-exact regeneration is portable.
  - **In the installers (that run's artifacts):** the arm64 `.dmg`'s `icon.icns`, the `.deb`'s three PNGs and all six frames in the `.msi`'s `queue.exe` are the new files, byte for byte. How it looks on a real Windows or Linux desktop is still #71's hand check.
- **Dependabot alerts:** `rsa` (GHSA-c38w-74pg-36hr) dismissed as not used, at the owner's request (D-042, D-043). The two `vite` alerts (GHSA-p4f5-76q4-ffq7, critical; only a dev server exposed to the network) stay open: PR #167 (8.3.4 → 8.4.4) fixes them. Its tests are green; the bundles and `codex-qa review` haven't run.
- **Seen on `main`:** run 48580072451 (6c9f44d) failed in `bundle (macos-arm64)` on an HTTP 503 fetching `yt-dlp_macos`, another case for #150.
- **Checks run (macOS arm64, with the new icons):** `cargo fmt --check`; `cargo clippy --locked --all-targets -- -D warnings`; `cargo test --locked --no-fail-fast` 693 passed / 0 failed / 33 ignored; `npm run build`; `npm test` 682 tests with Codex's 6, 669 passed / 0 failed / 13 skipped; `git diff --check`.
- **`codex-qa test "#149"`: PASS WITH NOTES**, no icon defects (`qa/reports/20261222-165708-test-X3hS.md`). Its 6 tests were added as `qa/tests/icon-nfr-149-qa.test.mjs` (without its STATUS edit). The last one regenerates the set and expects byte-identical files; that's proven on macOS arm64 only, so CI's Windows and Linux jobs are the first check there.
- **`codex-qa review` of the final diff: PASS WITH NOTES**, no findings (`qa/reports/20261222-170558-review-PR4a.md`). Its open items: the regeneration test on Windows and Linux, the four bundles with `ci:bundle`, and the 16 px icon on Windows. This verdict is a docs-only edit after the review (D-049).
- **Still on the owner's list:** hand checks for #104 and #103, D-041 to D-048, SECURITY.md's wording, old QA worktrees.
- **Next bounded action:** the owner's OK to squash-merge PR #168; then PR #167's gates (`ci:bundle`, local checks, `codex-qa review`, the owner's OK to merge).

## 2026-12-10: #164 merged; the owner keeps the theme's ring (#157)
- **Pickup:** local `main` matched `origin/main` (6abd58a); nothing to pull.
- **#164 merged** (the #152 handoff) as 6c9f44d with the owner's OK: squashed with `--match-head-commit bda1e98`, every check green; the remote branch is deleted.
- **#157, the owner's choice (2026-12-10):** keep the GTK theme's focus ring on Linux. Nothing is built; the measured 2.81:1 light and 1.93:1 dark (Adwaita) stay a recorded limitation (D-045). #157 is closed. #71's Linux hand check still records the theme and ring.
- **#165 (Dependabot, `cookie` 0.18.2 → 0.18.3, lock only):** CI green (`bundle` skipped). Besides `cookie`, the lock moves `cssparser-macros` from `syn` 3.0.7 to `syn` 2.0.119. That's allowed (`cssparser-macros` 0.7.1 asks for `syn` `>=2, <4`) but not forced, the unrelated rewiring D-048 warns about. Not yet decided: take it as-is, or a lock with only `cookie`'s version and checksum (D-048's rule) in place of #165.
- **Checks run:** none; docs only.
- **Next bounded action:** #165's ruling (the architect under D-028, or the owner), then the version-bump gates (CI with `ci:bundle`, local `cargo test --locked` and `npm` checks, `codex-qa review`, squash). Then #150.

## 2026-11-18 (late night): #152 merged
- **PR #163's CI:** run 44413041371 on ae71005, attempt 1, every job green, including all four bundles. Run 44413041338 was cancelled by `concurrency` when the PR opened with `ci:bundle`; that isn't a re-run.
- **Linux acceptance (D-049), checked by eye in `screenshots-linux`:**
  - `linux-empty-light.png`, `linux-empty-dark.png`, `linux-rows-light.png` and `linux-rows-dark.png` show "Saving to /home/runner/Downloads".
  - `linux-settings-light.png` and `linux-settings-dark.png` show "Download folder /home/runner/Downloads".
  - No frame shows "unknown path" or "Couldn't find".
  - In `screenshots-windows`, `windows-empty-light.png` still shows `C:\Users\runneradmin\Downloads`.
- **Merged** as 6abd58a: squashed with `--match-head-commit ae71005` under the architect's approval (D-049). `git diff ae71005 6abd58a` is empty, #152 closed via `Closes`, and the remote branch is deleted.
- **`main`'s run** 44429527177 on 6abd58a: attempt 1, every job green, including all four bundles.
- **For the owner:** the fallback applies on every OS (no change on macOS or Windows), and D-049's reading of D-032 (a docs-only edit that records a verdict needs no re-review). Both are open to revisit. The rest of the list is unchanged; see the evening section below.
- **Next bounded action:** #157 needs the owner's choice of Linux focus ring; until then, #150.

## 2026-11-18 (night): #152, the Downloads fallback (D1)
- **The owner's ruling (2026-11-18):** the default folder stays Downloads; on Linux without `user-dirs.dirs` that means `Downloads` in the home folder.
- **Changes:**
  - `settings::default_download_dir(os, home)`: the OS Downloads folder, else `<home>/Downloads`, else a plain-words error ("Couldn't find a Downloads folder or your home folder. Choose a folder with Change….") instead of Tauri's "unknown path".
  - `lib.rs` `download_dir` uses it; the default folder is still created per D-020, and a chosen folder never is.
  - A unit test in `settings.rs`.
- **QA:** `codex-qa test "#152"` gave PASS WITH NOTES, no bugs (`qa/reports/20261118-151917-test-oXTG.md`). Its 5 tests were added as `src-tauri/tests/default_download_dir_152_qa.rs` (without its STATUS edit); 5 of 5 pass.
- **Checks (macOS only):** `cargo fmt --check`, clippy clean, `cargo test` 693 / 0 / 33 (688 plus Codex's 5), npm build OK, `npm test` 676 (663 pass, 13 skipped), `git diff --check` clean.
- **Review:** `codex-qa review` gave PASS WITH NOTES, no defects (`qa/reports/20261118-163108-review-OYWT.md`). Its missing tests: the real Linux command with no `user-dirs.dirs` (that is the CI frames below), and a regular file at `<home>/Downloads` making `create_dir_all` fail. That error path is unchanged by #152 and already returns "Couldn't create …"; not added.
- **Open:** the Linux acceptance (CI screenshot frames showing a path, not "unknown path") is only checkable in the PR's CI.
- **Architect's ruling (D-028), recorded as D-049:** commit, draft PR and squash approved, the squash on attempt-1 green (bundles included) with the `screenshots-linux` frames, light and dark, showing a path and no "unknown path". This docs-only edit after the review needs no fresh review (D-049 extends D-047). For the owner: the fallback applies on every OS, not only Linux (no change on macOS or Windows); say if you'd rather it be Linux-only.
- **Next bounded action (done; see the section above):** the PR's CI, the Linux frames, the squash and this handoff.

## 2026-11-18 (evening): #147 merged; the owner rules on release gating
- **PR #161's CI:** run 44371795277 on b36b8cd, attempt 1, every job green, including all four bundles (`bundle (windows-x64)` job 135075928362).
  - Run 44371793562 was cancelled before any job ran. Opening the PR and adding `ci:bundle` started two runs at once, and the workflow's `concurrency` rule kept one. This isn't a re-run.
  - **`cargo test --locked`:** macOS 687 / 0 / 33 (job 135067460872), Linux 688 / 0 / 33 (135067460831), Windows 582 / 0 / 27 (135067460744). Separate steps passed too: real-sidecar loopback 19 and the llama-server lifecycle 1 (on macOS).
  - **`npm test`:** 676 on each OS, 0 failed (Windows skips 70, as on `main`).
- **#147 merged** as e383d30 (PR #161), squashed under the architect's pre-approval with `--match-head-commit b36b8cd`. `git diff b36b8cd e383d30` is empty. #147 is closed and the remote branch is deleted.
- **`main`'s run 44385511679 on e383d30:** attempt 1, every job green, including all four bundles.
- **The owner's ruling (2026-11-18):** the six remaining advisories (`glib`, `proc-macro-error`, `zbus_names`, `zvariant`, `zvariant_derive`, `chrono`) **don't block the M5 release**. Recorded in D-048.
- **Still on the owner's list:**
  - SECURITY.md's "Known advisories" wording;
  - Dependabot dismissals for the eight remaining alerts (the `ctutils`, `tokio` and `rustix` alerts should clear on their own);
  - D-041 to D-048;
  - #157's choice;
  - #149's artwork;
  - hand checks for #104, #21 and #103;
  - old QA worktrees, including `/var/folders/th/52pb8qb15rl2cjj_5r2m1hfm0000gn/T/queue-qa-QSVj` from today (its reports are already in `qa/reports/`).
- **Next bounded action (done; see the section above):** #152 (Linux without XDG user dirs).

## 2026-11-18 (later): #147, the `Cargo.lock` advisories
- **Architect's ruling (D-028, 2026-11-18; D-048):** the plan is approved, with `rustix` added to the scope. The order is `test "#147"` and then `review` on the final diff. The commit, the draft PR (`ci:bundle`, `Closes #147`) and the squash are pre-approved on attempt-1 green including the bundles. (d) is filed as **#160** (P3, after #150, not a release gate).
- **Triage (OSV, the whole lock at 4fadc40):** D-043's seven are confirmed. There are two more, already on `main`: `rustix` 1.1.5 (RUSTSEC-2026-0486) and `chrono` 0.4.45 (RUSTSEC-2026-0543; in the lock, not compiled). The table is on #147.
- **Lock:** `ctutils` 0.4.4, `tokio` 1.53.3 and `rustix` 1.1.6, as exactly 12 lines (a version and a checksum pair each).
  - `cargo update -p tokio` and `-p rustix` also rewired `windows-sys` and `syn` edges in 12 unrelated entries, though no requirement forced it.
  - The lock was therefore edited by hand to `main`'s plus the three pairs, with cargo's checksums. It's verified by `cargo metadata --locked`, by `cargo tree --locked --target all -e all` and by `cmp`. The architect approved the method, and D-048 gains the rule for next time.
  - **Post-bump OSV:** 618 entries (617 from crates.io plus `queue`); exactly the eight expected hits; none for `ctutils`, `tokio` or `rustix`.
- **Docs:** SECURITY.md's "Known advisories (checked 2026-11-18)"; D-048 and one line in D-043; BACKLOG #147 and #160; #147's body and a triage comment.
- **Checks (macOS arm64):**
  - `cargo fmt --check`; `cargo clippy --locked --all-targets -- -D warnings`.
  - `cargo test --locked --no-fail-fast`: **687 passed / 0 failed / 33 ignored**.
  - `npm run build`; `npm test`: 676 tests, 663 passed / 0 failed / 13 skipped.
  - `git diff --check`.
- **`codex-qa test "#147"`: PASS WITH NOTES** (`qa/reports/20261118-122539-test-2tLn.md`).
  - Its own OSV re-check agrees: 11 affected packages before, 8 after, none new.
  - One P3 docs finding is fixed: D-048 said "identical requirements". Only the rewired edges' requirements are unchanged; `rustix` 1.1.6 raises `bitflags` and `libc` minimums, which the locked versions meet.
  - Its optional real-sidecar tests failed in its sandbox (`semctl: Operation not permitted` in yt-dlp's launcher): an environment limit, not a regression.
  - **No tests added.** Its patch held only its STATUS edit, which isn't brought in.
- **Not tested:** Windows and Linux locally. CI's `--locked` jobs are the proof, and Windows matters most, because only Windows compiles the `windows-sys` edges.
- **`codex-qa review` of the final diff: PASS WITH NOTES**, no findings and no missing tests (`qa/reports/20261118-123458-review-dhKr.md`). It independently checked the 12-line lock diff, the checksums against the registry archives, `cargo metadata --locked`, and `chrono`'s missing build path.
- **Next bounded action (done; see the section above):** the commit, the PR and the squash.

## 2026-11-18: the owner's macOS hand check closes #18
- **Pickup:** local `main` was 8 commits behind; fast-forwarded. Handoff PR #158 squashed as ea26120 with the owner's OK (run 42964864061, attempt 1, green). An old, superseded #133 draft in the working tree (`qa/webview/`, `qa/tests/webview-133.test.mjs`, an edit to `qa/manual/csp-probe-43.js`) was deleted at the owner's request.
- **The owner's hand check (macOS, `npm run tauri dev` on ea26120, light and dark via System Settings):** pass. "Everything in the app looks really good. The focused outline is staying visible." Whether the dark ring is the accent colour or near-white was hard to tell, so it isn't recorded. Queue has no theme or motion setting of its own (D-036); both follow the OS.
- **#18 closed** with the result posted on the issue. #157 (Linux's ring), #149 (icon) and #71 (Windows and Linux hand checks) stay open.
- **Checks run:** none beyond the dev build; this is docs only.
- **Still on the owner's list (from 2026-11-10):** #157's choice, D-041 to D-047, #149's artwork, #147's release gating, hand checks for #104, #21 and #103, Dependabot dismissals, old QA worktrees.
- **Next bounded action (done; see the section above):** #147's brief to the architect.

## 2026-11-10 (night, last): #18's PR A merged
- **Architect's PR #153 squash ruling (D-028, 2026-11-10):** approved pinned to b1cf069 after the approval line in the PR body was replaced. This docs-only handoff PR is pre-approved (commit, draft PR and squash), with no `codex-qa review`, on a green run at attempt 1. D-045 gains "PR A merged".
  - It checked: heads, scope and MERGEABLE/CLEAN. Run 42958540560 was attempt 1, all eight jobs green. Counts from the logs: `cargo test` macOS 687 / 0 / 33, Linux 688 / 0 / 33, Windows 582 / 0 / 27; `npm test` 676 on each OS, 0 failed (Windows skips 70, as on `main`). All 23 design tests ran on all three. All four QA reports (`TOG1`, `93qa`, `tasB`, `4U2u`) are PASS WITH NOTES with no findings. No closing keyword for #18.
- **#18 PR A merged** as 5a68995 (PR #153). `git diff b1cf069 5a68995` is empty. #18 and #157 are open; the remote branch is deleted; local `main` was fast-forwarded.
- **`main`'s run 42960644725 on 5a68995:** attempt 1, every job green, including all four bundles (`test (macos)` job 130326378171, `test (linux)` 130326378147, `test (windows)` 130326378187).
- **Before that, on PR A (see the section below):** Linux's ring was measured at 2.81:1 light and 1.93:1 dark with Adwaita, recorded in D-045 and filed as #157 (the owner's choice). #71 gains #18's Tab-through checks.
- **The owner's morning list:**
  - **macOS hand check, light and dark (closes #18):**
    - Tab through the URL bar, buttons, queue rows and Settings; the ring is visible and unclipped, including the last row past the fold.
    - In dark, note whether the ring is your accent colour or near-white.
    - Native controls are dark in dark, and the theme switches live.
    - Reduce Motion stops the spinner and both transitions.
    - Check the surfaces no frame shows: lower Settings, the AI/rules chip, progress, the toast, the duplicate highlight and the rename field. Also the gear's look, the 4 px inset and the hint's glyphs.
  - **#157:** choose Linux's focus ring (the theme's, or a neutral one of Queue's own) before the release.
  - **Not yet seen by you:** D-041 to D-047. That includes D-045 with its amendments, D-046, D-047 with the merge-from-`main` review rule, and the architect's corrected 3:1 condition (it binds the colours Queue sets).
  - **#71:** the Windows and Linux hand checks are still open. The Linux box (`chrisbeast`, 192.168.4.83) is still down.
  - **#149:** the icon gates the release and needs your artwork.
  - **#147:** decide release gating for the seven advisories.
  - **Other open items:**
    - Hand checks for #104, #21 (the first launch downloads about 37 MB) and #103.
    - Dependabot alert dismissals (a repo setting).
    - A `P3` label, if you want one.
    - Optionally, editing the Codex QA prompt to use `process_has_exited`.
    - Old QA worktrees under `/var/folders/9n/d_r0cy3d3wd4gx1c3brwl7t00000gn/T/` (queue-qa-*), then `git worktree prune`.
  - **The QA reports are local and gitignored.** They exist only on this Mac.
- **Next bounded action:** the owner's morning list above; then #147, with a brief to the architect before any lock change.

## 2026-11-10 (night, later): #154 merged; PR A takes `main`
- **Architect's PR #156 squash ruling (D-028, 2026-11-10):** approved pinned to d21726b after a PR-body refresh; merge commit and single push for PR A pre-approved on docs-only conflicts, identical non-doc diff and green local checks. D-047 gains the merge record and the merge-from-`main` review rule.
- **PR #156's CI:** run 42951012690 on d21726b, attempt 1, every job green (`bundle` skipped). `test (linux)` job 130295335584 was the first Linux run of Codex's `timeout_154_qa` tests (all passed). CI counts: macOS 687 / 0 / 33, Linux 688 / 0 / 33, Windows 582 / 0 / 27.
- **#154 merged** as 5cb4da8 (PR #156). `git diff d21726b 5cb4da8` is empty. #154 is closed; #155 is open; the remote branch is deleted. Local `main` was fast-forwarded.
- **`main`'s run 42953350991 on 5cb4da8:** attempt 1, every job green, including all four bundles (`test (macos)` job 130302884073, `test (linux)` job 130302884049).
- **PR A's merge from `main`:** `git merge origin/main` as a merge commit; no conflicts (the three docs files auto-merged).
  - **Non-doc diff unchanged:** `git diff 9c70174 063a263 -- . ':(exclude)docs'` and `git diff origin/main HEAD -- . ':(exclude)docs'` are byte-identical (`cmp`; both SHA-256 `aa985a17…7f40`). So no fresh `codex-qa review` (D-047's merge-from-`main` rule).
  - **Checks on the merge (macOS arm64):** `cargo fmt --check`; `cargo clippy --locked --all-targets -- -D warnings`; `cargo test --locked --no-fail-fast` **687 passed / 0 failed / 33 ignored**; `npm run build`; `npm test` 663 passed / 0 failed / 13 skipped; `git diff --check`.
- **Pushed once** (0a48944). **PR A's run 42955958197:** attempt 1, every job green (`bundle` skipped). Artifacts `screenshots-linux` 13827092752, `screenshots-windows` 13826917980.
- **The ring, measured in pixels (URL bar; Close button in settings):**
  - **Windows dark:** 1 px `#101010` edge, then 2 px `#f5f5f5`: 16.44:1 on `#171717`, 13.88:1 on the field `#262626`. Same on Settings' Close button. The fix works on WebView2.
  - **Windows light:** 2 px `#101010` on white (19.03:1). `empty` and `rows` light frames are pixel-identical to run 42940821285; `settings` differs only at the yt-dlp "Last check" line.
  - **Linux dark:** 2 px `#164783`: 1.93:1 on `#171717`, 1.63:1 on the field. **Linux light:** 2 px `#5d9de9`, 2.81:1 on white. The Linux `empty` and `rows` frames are byte-identical to run 42940821285, so WebKitGTK ignores the dark ring rule and draws the GTK theme's colour.
- **Architect's ruling (D-028, 2026-11-10; D-045 amended):** option (a), keep WebKitGTK's own ring, recorded as a measured limitation, not a pass. `outline-style: solid` refused. A Linux-only ring of Queue's own is the owner's choice: **#157** (P2, `area:ui`, `accessibility`, M5; after #152, before #150). The 3:1 squash condition is corrected to bind the colour Queue sets. Cost: the queue rows on Linux dark go from Queue's ~7:1 ring to the theme's 1.93:1. One docs-only commit and its push pre-approved.
- **#71** gains #18's hand checks: Tab-through on Linux (light and dark, recording the theme and ring) and Windows dark, a theme switch while focused, and Linux's dark radios. These include Codex's native checks from `4U2u`.
- **Next bounded action (done; see the newest section):** this docs-only commit's run, PR #153's body, then PR A's squash request.

## 2026-11-10 (night): PR A's macOS failures; #154 first
- **PR A committed** as 2a1ed62. **Draft PR #153** ("Part of #18").
- **Run 42940821285 on 2a1ed62:**
  - **Attempt 1: red.** `test (macos)` (job 130262230055) failed in `qa21_real_version_timeout_terminates_a_descendant_holding_stdout` ("timing out must terminate descendants as well as the leader"). `cargo test` stopped at that binary, so the job's later steps didn't run. Every other job was green, and both `webdriver` jobs saved their 12 frames.
  - **Architect's first ruling (D-028):** one re-run; #154 filed.
  - **Attempt 2: red again.** `test (macos)` (job 130270304779) failed on the same test and assertion. Every other job was green.
- **Architect's second ruling (D-028, 2026-11-10; D-047):**
  - No further re-run, and the re-run allowance is withdrawn.
  - **The rate is about 1 in 6, not rare.** All 13 macOS jobs used the same image (`macos-26-arm64` 20261102.0473.1). The unfixed test failed 4 of 24 runs on this Mac (the architect's soak).
  - The first ruling's timing argument was wrong.
  - **#154 comes first:** a test-only fix, then PR A takes `main` by a merge commit. A rebase is refused (it would need a force-push).
- **PR A's frames (attempt 1) against the before set:**
  - **Windows dark:** radios, the checkbox and the scrollbar are dark; the gear is one colour; Done is neutral.
  - **Linux:** the URL bar's ring shows, and the hint is present. In dark, an unselected radio gains a dark rim but keeps its white fill (WebKitGTK's own drawing): a known limitation, on #71's list.
  - **Regression found by the architect:** WebView2 draws its focus ring `#101010` in dark, 1.06:1 on `neutral-900`, covering the field border. PR A needs one dark-only `:focus-visible { outline-color: var(--color-neutral-100) }` before its squash (D-045 amended).
- **#154 in progress (`infra/154-timeout-flake`, from `main` at 9c70174):**
  - **The fix:** the test waits up to 2 s on `native::process_has_exited` (imported under `cfg(unix)`). The elapsed time is measured before the wait, and the cleanup and the other asserts are kept. Nothing under `src-tauri/src/` changes.
  - **Fault run:** with `tree.terminate()` removed from `run_version`'s timeout arm, the fixed test failed on the descendant assertion ("timing out must terminate descendants as well as the leader", 62.01 s). `src/` was restored, and `git diff --stat -- src-tauri/src` is empty.
  - **Soak (macOS arm64):** the fixed binary ran 48 times with `--exact`: two batches of 12 started together and two batches of 12 started 0.4 s apart. **48 passed, 0 failed**, with durations 60.01 s (×39) and 60.02 s (×9). Note that no run finished at 60.00 s, where all four unfixed failures fell, so the soak didn't hit that exact timing. The architect's 24 unfixed runs are the baseline.

- **`codex-qa test "#154"`: FAIL** (`qa/reports/20261110-194202-test-n2Us.md`, macOS 27.2.1 arm64). Codex's own soak of the fixed test was 32/32. Two findings:
  1. **The shared exit helper misread a macOS zombie.** `tests/support/native.rs`'s `process_has_exited`: signal 0 succeeds for an unreaped zombie, while `proc_pidinfo(PROC_PIDTBSDINFO)` returns 0 with `ESRCH`, so the `SZOMB` check never ran. Codex's deterministic test `exit_probe_accepts_a_zombie_before_its_parent_reaps_it` failed 0 of 1, three times.
  2. **`local_n6_30b::a_server_that_never_gets_healthy_is_stopped`** saw two fixture launches instead of one under soak load. It isn't caused by #154.
- **Architect's ruling on the FAIL (D-028, 2026-11-10; D-047 amended):**
  - Finding 1 is accepted, and the helper fix is approved: on macOS, signal 0 finds the process and `proc_pidinfo` fails with `ESRCH`, so it has exited. Linux and Windows are unchanged.
  - Codex's `timeout_154_qa.rs` (3 tests) is added, unmodified, without its STATUS edit.
  - `review` only on the final diff, as after every earlier `test` FAIL.
  - Finding 2 is filed now as **#155** (`[NFR] Flaky local-server lifecycle tests under load (#30(b))`, P3, after #150), the second sighting in that class.
  - Commit and draft PR are pre-approved on a clean review, as exactly six paths. The squash is a separate request, with no re-runs.
- **The helper fix:** two lines in the macOS branch (errno read straight after `proc_pidinfo`), and comments corrected (the doc comment now says Linux and macOS). Codex's zombie test, which failed before, passes after.
- **Checks on the final diff (macOS arm64):**
  - `cargo fmt --check`, `cargo clippy --locked --all-targets -- -D warnings`.
  - `cargo test --locked --no-fail-fast`: **687 passed / 0 failed / 33 ignored**.
  - `git diff --check`; `git diff --stat -- src-tauri/src` empty; no workflow, script or lock change.
  - `npm test` wasn't re-run (no JS changed).
  - `timeout_154_qa`: 3/3.
- **Soak (all started together):** the fixed `ytdlp_update_21` test ×16, 16 passed; the whole `timeout_154_qa` binary ×16, 16 passed; every run 60.01 s; 0 failures.
- **Not measured:** the optional `local_n6_30b` loop for #155. I ran the test binary directly, without Cargo's environment, so every run failed at once on a missing fixture (`local_n6_30b.rs:31`). It's no measurement, and no count went on #155.
- **Linux:** `scripts/test-linux.sh` wasn't run. `chrisbeast` (192.168.4.83) still times out over SSH, so CI's `test (linux)` is the first Linux run of Codex's tests.
- **`codex-qa review` of #154's final diff: PASS WITH NOTES**, no findings and no missing tests (`qa/reports/20261110-200834-review-2aBA.md`).
- **Committed and pushed** under the architect's pre-approval (exactly six paths), with a draft PR "Closes #154".
- **Next bounded action (done; superseded by the section above):** #154's CI, the squash request, then PR A's merge from `main`.

## 2026-11-10 (late): #103 merged; #18
- **Architect's PR #148 ruling (D-028, 2026-11-10):** the squash was approved pinned to 1fed203, after refreshing the PR body (the tidy commit landed, review round 2, the final run, the squash approval). #18 could start with a design brief first.
- **#103 merged** as 4ea41f4 (PR #148). #103 is closed.
- **`main`'s run 42920549944 on 4ea41f4:**
  - **Attempt 1: red.** Every job passed except `bundle (macos-x64)` (job 130200084118). Its step "Install sidecars, check yt-dlp sees them and llama-server loads" failed with `fetch failed` / `read ETIMEDOUT`, 70 s after starting the pinned `yt-dlp_macos` download. `bundle (macos-arm64)` fetched the same asset on the same image 4 s earlier.
  - #103 changed no workflow, script, manifest or lock file.
  - **Architect's ruling (D-028, 2026-11-10; D-046):** one re-run with `gh run rerun 42920549944 --failed`. Nothing squashes into `main` until 4ea41f4 has all four bundles green. The second occurrence of this class (the first: deno HTTP 500, run 42667500335 attempt 1) gets an issue: **#150** (P3, after #147).
  - **Attempt 2 (re-run of the failed job only): green.** `bundle (macos-x64)` passed as job 130207780937, so all four bundles on 4ea41f4 are green across the two attempts. The run's overall conclusion is success at attempt 2.
- **Architect's #18 ruling (D-028, 2026-11-10; D-045):**
  - **Approved:** the native-minimal proposal (red and amber stay as status, green drops, the highlight goes neutral once AA passes), the font stack via `--font-sans` with `color-scheme`, the screenshot evidence, the icon split into #149, and two PRs (B before A).
  - **Refused:** a custom focus outline (the OS's ring stays; four existing overrides are removed) and "nothing new animates" (the PRD asks for a spinner).
  - **Corrections to my brief:**
    - Tailwind already sets a system font stack; only Linux misses the desktop font.
    - Existing tests do change (`scaffold.test.mjs`, `webdriver-133.test.mjs`, `settings-folder-note-d030.test.mjs`).
    - AA already fails on the placeholder, the URL line's `opacity-60` and the AI/rules chip.
    - Native controls carry the OS's colour.
  - **Conditions:** PR B and PR A each have their own list in the ruling. The squash of A needs the before and after PNGs, dark recorded per OS, and every changed test named.
- **PR B in progress (`infra/18-screenshots`, "Part of #18", no `ci:bundle`):**
  - `qa/webdriver/screenshots-18.mjs` reuses the probe's `wd`, `until`, `sleep` and `PORT`, which are now exported. The probe's behaviour, command lines and tests are unchanged.
  - Frames: `empty` and `settings` from a fresh queue, then `rows` from the committed `qa/webdriver/queue-18.json` (Queued with a notice, Done, Failed; no thumbnail URL).
  - The seed refuses to write unless `GITHUB_ACTIONS=true`.
  - Each capture measures `prefers-color-scheme` and the body background and names the file by the scheme it measured. It checks the expected text, the PNG bytes and a minimum size.
  - A light run that isn't light fails. A dark run that sees light saves nothing and writes "DARK NOT CAPTURED" to the step summary, unless `--require-dark` is given.
  - **CI:** the `webdriver` job gets light screenshots, then the OS theme set to dark (`gtk-application-prefer-dark-theme=1` and `GTK_THEME=Adwaita:dark` on Linux; HKCU `AppsUseLightTheme=0` on Windows), then dark screenshots, then an upload of `screenshots-<os>` with the already-pinned `upload-artifact` SHA and `if: always()`. The new steps sit before the Windows diagnostics step, which stays last. No `continue-on-error`.
  - **Tests:** `qa/tests/screenshots-18.test.mjs` (8: arguments, queue.json paths, the seed's refusal, the fixture, naming, the dark verdict, PNG checks, the workflow contract) and `src-tauri/tests/screenshots_fixture_18.rs` (the fixture loads through `Queue::from_json`).
- **Filed:** #149 (`[NFR] App icon: a dodo with a list (D-036)`, P0, M5).
- **Docs:** D-045; BACKLOG (#103 done, #18's design, #149's row).
- **PR B checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test --no-fail-fast` 684 passed / 0 failed / 33 ignored, `npm run build`, `npm test` 633 passed / 0 failed / 13 skipped, actionlint (with shellcheck), `git diff --check`. The screenshots themselves run only in CI.
- **`codex-qa review` round 1 of PR B: FAIL** (`qa/reports/20261110-162856-review-yjgW.md`), two medium findings, both fixed:
  - the second tauri-driver could start before the first had released ports 4444/4445. Now one driver serves both sessions, and stopping it awaits its exit (10 s limit, `exited()`).
  - a partly dark run could pass silently when only some frames reported light. Now `shoot()` collects every skipped frame and writes one "DARK NOT CAPTURED on <os> for <frames>" line.
  - Also from its missing tests: the rows frame now waits for all three rows' text (the queued title and its notice, the finished title, the failure reason). The seeded queue.json is removed even when rows fails.
  - Tests: `screenshots-18.test.mjs` +4 (12): the awaited exit, partial-dark reporting, `--require-dark` with cleanup, and the session/frame order with the rows text.
- **`codex-qa review` round 2 of PR B: PASS WITH NOTES**, no findings (`qa/reports/20261110-163323-review-Cpic.md`).
  - Its missing tests: the CLI end to end against mocked WebDriver responses (two sessions on one driver, seed cleanup, awaited shutdown); the real capture path rejecting a bad PNG and writing nothing for a skipped dark frame; and session create/delete failures. These are listed for the commit request.
  - Codex counted 11 screenshot tests because its sandbox couldn't run the seed test (EPERM); there are 12, all passing here.
- **Docs:** D-046; #150's BACKLOG row.
- **PR B's conditions from the architect's #18 design ruling, verbatim, each checked against this diff:**
  1. A separate script, e.g. `qa/webdriver/screenshots-18.mjs`, in separate steps after the CSP probe. The probe's verdict, its exact command lines and its tests stay unchanged; share the session helpers by exporting or extracting them. — *Met: four `export`s only; `webdriver-133` tests unchanged and passing.*
  2. Frames per theme: `empty` and `settings` are required. `rows` is the target, from a committed `queue.json` fixture with one Queued row carrying a notice, one Done and one Failed. No Fetching row, and no real CDN thumbnail: use a `data:` image or none. Two CI attempts at most for `rows`; if it still fails, drop it and add rows to #71. — *Met (no thumbnail); the attempt limit applies in CI.*
  3. The seed must never reach a real queue. The script refuses to write `queue.json` unless `GITHUB_ACTIONS=true`, and a unit test proves the refusal. — *Met.*
  4. Dark is measured, never assumed. Before each capture, log `matchMedia('(prefers-color-scheme: dark)').matches` and the body's computed background, and name the file by the measured scheme. — *Met.*
  5. Force dark only through the OS. Linux: `GTK_THEME=Adwaita:dark` and/or `gtk-application-prefer-dark-theme=1` in the runner's `~/.config/gtk-3.0/settings.ini`. Windows: HKCU `AppsUseLightTheme=0`. No override in Queue's code, and no CDP media emulation. Two CI attempts per OS. Where dark is proven, make it required with a flag; where it isn't, write an explicit "DARK NOT CAPTURED" line to the step summary and add that OS's dark look to #71. No `continue-on-error`. — *Met; `--require-dark` exists and is switched on per OS after run 1 (follow-up commit).*
  6. A light capture that fails, fails the step. Before saving, assert the expected text is in the DOM, the PNG magic bytes, and a minimum size. — *Met; the settings text check is strengthened in the follow-up (the architect's commit ruling).*
  7. Upload with the already-pinned `actions/upload-artifact` SHA, `if: always()`. — *Met.*
  8. Tests: a CI contract test and unit tests for the pure parts. — *Met.*
  9. Docs in this PR: the PR #148 merge record and `main`'s run 42920549944 result, D-045, the BACKLOG rows and #18's issue body. — *Met; the run finished green on attempt 2 (attempt 1 red, D-046).*
  10. Gate: the usual local checks plus actionlint, then `codex-qa review`. `test "#18"` runs once, on A. — *Met.*
- **Architect's PR B commit ruling (D-028, 2026-11-10):**
  - **Approved:** one commit of exactly these 9 paths and a draft PR ("Part of #18", no label).
  - **Run 42920549944:** red on attempt 1, green on attempt 2 (D-046).
  - **`npm test` after the fix:** 637 passed / 0 failed / 13 skipped.
  - **Before the squash request,** one follow-up commit with its own `codex-qa review` and approval:
    - settled frames: `settings` waits on `[data-role="settings"]` and text from its loaded sections, read with `textContent` and not the page behind; `empty` and `rows` wait for the banner's final sentence;
    - `capture`'s own test with an injected `wd`;
    - `--require-dark` per OS where run 1 shows all three dark frames, otherwise #71;
    - `MIN_PNG_BYTES` not lowered without measured sizes;
    - first-run fixes in the same commit;
    - D-045's "Evidence, refined" bullet.
  - **Accepted as not built:** the CLI end to end against a mocked WebDriver (the `webdriver` job is that on every PR), and session create/delete failure tests.
- **PR B committed** as 9aa9535 (the 9 paths). **Draft PR #151** ("Part of #18", no label).
- **Run 1: 42925870201 on 9aa9535**, green on every job on the first attempt (`bundle` skipped).
  - Dark took on both OSes: every dark frame measured `prefers-color-scheme` dark with the body at `oklch(0.205 0 none)`; light frames measured white.
  - Sizes, in bytes:

    | OS | empty light / dark | settings light / dark | rows light / dark |
    |---|---|---|---|
    | Linux | 27,146 / 27,122 | 54,014 / 54,044 | 49,528 / 49,185 |
    | Windows | 20,821 / 21,018 | 35,338 / 35,779 | 38,560 / 38,905 |

  - What the images show:
    - The naming banner, with its "…from huggingface.co…" sentence and the D-044 caveat, is present on CI.
    - On Linux the folder line reads "Couldn't find your Downloads folder: unknown path": the runner has no XDG Downloads folder. That's an environment quirk, not this PR.
    - **Settings shows "yt-dlp 2026.10.26 (updated)" on both Linux and Windows:** #21's updater adopted a verified update on both runners during the job, in a debug unbundled build. No download was made with the updated copy and it isn't from an installer, so #71's #21 check stands; this is partial evidence only (corrected by the architect: Linux shows it too).
- **The follow-up commit (uncommitted):**
  - `FRAMES` gives each frame a selector and texts, read with `textContent`:
    - `settings` waits inside `[data-role="settings"]` on "Keep yt-dlp up to date", the template preview "jawed - Me at the zoo" (over IPC) and the model manager's "Saved in";
    - `empty` and `rows` also wait for "from huggingface.co".
  - `capture` takes injectable `wd`, `write`, `report` and `platform`.
  - `--require-dark` is on both OSes' dark steps.
  - D-045 gains "Evidence, refined".
  - README's CI paragraph covers the artifacts and dark.
  - `MIN_PNG_BYTES` is unchanged (smallest frame 20,821 bytes).
  - Tests: `screenshots-18.test.mjs` +3 (15): the settings text can't come from the page behind; `capture` skips dark without writing and throws on a light mismatch; a bad PNG writes nothing and a good one is named by the measured scheme. The contract now requires `--require-dark` on both dark steps.
- **Checks on the follow-up (macOS arm64):** `npm test` 640 passed / 0 failed / 13 skipped, `npm run build`, actionlint with shellcheck, `git diff --check`. No Rust changed (684 / 0 / 33 stands).
- **`codex-qa review` of the follow-up: PASS WITH NOTES**, no findings (`qa/reports/20261110-170117-review-gb7w.md`).
  - Its missing tests, listed for the commit request:
    - text behind an absent or incomplete panel can't trigger a capture;
    - a content-wait timeout takes no screenshot and writes nothing;
    - `capture` with `requireDark` on a light page rejects without a screenshot.
  - It ran 14 of the 15 tests; its sandbox can't create the seed test's temp folder.
- **Architect's follow-up ruling (D-028, 2026-11-10):**
  - **The commit:** approved after one more test and a fresh review, then pre-approved as exactly seven paths: the six plus `docs/BACKLOG.md`.
  - **Tests:** the `requireDark` rejection inside the real `capture` is added (in the "capture writes nothing…" test). The absent-panel and content-wait-timeout cases are recorded as not built (D-045).
  - **#152 filed** (`[D1] Linux without XDG user dirs: use ~/Downloads instead of an error`, P2, after #147 and before #150). It's a real defect: Tauri's `download_dir()` reads only `user-dirs.dirs` on Linux, and downloads refuse without it.
  - **#71:** gets a comment with the CI adoption as partial evidence.
  - **The diff before this change was +156 / −39.**
  - **For PR A:** name the changed surfaces no frame shows (the lower half of Settings, the AI/rules chip), and give them the contrast test and hand checks, or a frame in A's first commit.
- **Final review of the follow-up: PASS WITH NOTES**, no findings (`qa/reports/20261110-171125-review-b3Pb.md`). Its missing tests are those D-045 already records as not built. It ran 14 of the 15 tests (the seed test hits EPERM in its sandbox); the `requireDark` case sits inside an existing test.
- **Checks:** `npm test` 640 passed / 0 failed / 13 skipped, the screenshot tests 15/15, `git diff --check`.
- **Committed and pushed** under the architect's pre-approval: exactly seven paths.
- **The follow-up was committed** as e302b26.
- **Run 2: 42929571270 on e302b26**, green on every job on the first attempt (`bundle` skipped).
  - **All 12 frames were saved**, with dark required and measured on both OSes. Every dark frame read `oklch(0.205 0 none)` and every light frame white.
  - **Sizes** (bytes, light / dark):

    | OS | empty | settings | rows |
    |---|---|---|---|
    | Linux | 27,146 / 27,122 | 54,096 / 54,167 | 49,528 / 49,185 |
    | Windows | 20,821 / 21,018 | 35,258 / 35,717 | 38,560 / 38,905 |

  - **All four settings frames opened:** each shows the template previews ("Me at the zoo", "jawed - Me at the zoo", "2005-04-23 Me at the zoo") and the ticked "Keep yt-dlp up to date" box with its status line ("yt-dlp 2026.10.26 (updated)"). Linux still shows #152's folder error.
  - **A note for PR A (corrected by the architect):** in dark, native controls (radios, the scrollbar) are drawn in their light scheme on both OSes, because Queue didn't declare `color-scheme` yet. PR A adds it (D-045), and A's dark frames must show it.
  - **`webdriver` job durations:** Linux 239 s and Windows 141 s, against 168 s and 112 s on `main`'s run 42920549944. That's about +71 s and +29 s for two app sessions per theme.
- **Architect's PR #151 squash ruling (D-028, 2026-11-10):** approved, pinned to 4a17059, after four PR-body edits (`npm test` 640; the final-head run 42931547839; the radios line; the approval line). The architect read the 12 measurement lines in runs 42929571270 and 42931547839, opened the frames, and ran `npm test` (640 / 0 / 13) and the screenshot tests (15/15) on macOS arm64. D-046's self-service re-run doesn't apply to `main`'s run on this squash, because it changes `build.yml`. Correction: `color-scheme` isn't declared yet, so the light-scheme radios and scrollbar in dark are A's to fix, not OS rendering. A's "before" set is `main`'s push-run artifacts. A's brief gains the `⚙` colour emoji on Windows.
- **PR B merged** as 9c70174 (PR #151); #18 stays open.
- **`main`'s run 42934342176 on 9c70174:** green on every job on the first attempt, the four bundles included. Both `webdriver` jobs saved 6 frames each, with no "DARK NOT CAPTURED".
- **PR A's "before" set** is that run's artifacts: `screenshots-linux` (artifact 13818336412) and `screenshots-windows` (artifact 13818126563). The scratchpad copies are session-only.
- **PR A in progress (`ui/18-design`, "Part of #18", no `ci:bundle`):**
  - **Colour (D-045's table):**
    - `text-neutral-500` → `neutral-600`, `text-red-600` → `red-700` and `text-amber-700` → `amber-800`; the dark shades stay.
    - Green is gone: Done's "✓ name" and Test connection's pass are neutral. A pass adds an `aria-hidden` ✓ beside the unchanged message.
    - The duplicate highlight is `neutral-200` / `neutral-800`.
    - The URL line's `opacity-60` and the AI/rules chip's `neutral-500` are now `neutral-600` / `neutral-400`.
  - **Focus:** `outline-none`, `focus:border-neutral-500`, `focus-visible:ring-2` and `ring-neutral-400` are removed, so the OS's ring shows. The queue list has `px-1 pb-1` and each row `scroll-my-1`, so the scroll area doesn't clip a focused row's ring on any side.
  - **Fields:** the URL bar, the API fields, the rename field and the ad-tag fields have `border-neutral-500` in both themes and explicit placeholder colours (`neutral-600` / `neutral-400`).
  - **Type and controls:** `@theme { --font-sans: system-ui, … }` keeps Tailwind's emoji tail, and `:root { color-scheme: light dark; }`.
  - **Motion:** one `aria-hidden` spinner on Fetching and Processing rows. It and the two existing transitions stop under `motion-reduce`.
  - **Empty state:** `<p>Queue is empty.</p>` is unchanged, plus a hint, "Add links above, then press Download all (shortcut).", with `DOWNLOAD_ALL_SHORTCUT`.
  - **Thumbnails:** a failed thumbnail falls back to the neutral box.
  - **The ⚙:** a drawn SVG gear in `currentColor` (WebView2 showed a colour emoji).
  - **Surfaces no CI frame shows**, and how each is covered:
    - Settings below the fold: the AI naming section (provider, the API setup and Test connection, the model manager, the ad-tag editor);
    - the AI/rules chip;
    - the Downloading and Processing rows and the progress bar;
    - the toast;
    - the duplicate highlight;
    - the rename field.
    - All of them fall under the contrast test (every colour class in `src/` against the table) and the owner's macOS hand check in light and dark.
  - **Tests:**
    - `qa/tests/design-18.test.mjs` (9): contrast computed from the pinned `theme.css` (text 4.5:1 across every text surface in each theme, the inverted pair, field borders and the progress fill 3:1); every colour class known; only the exact red and amber status classes; no alpha or opacity except `disabled:`; no focus-ring overrides or `accent-color`; every field's border and placeholder; motion with `motion-reduce`; the spinner's rows; the font, `color-scheme` and no `@font-face`; no `⚙`.
    - `qa/tests/design-18-ui.test.mjs` (5): the empty hint, the thumbnail fallback, the spinner rows, Done neutral with ✓, Test connection's ✓.
    - No existing test changed.
  - **Checks (macOS arm64):** `npm run build`, `npm test` 654 passed / 0 failed / 13 skipped. No Rust changed.
- **`codex-qa test "#18"`: PASS WITH NOTES**, no functional bugs (`qa/reports/20261110-181949-test-TOG1.md`).
  - Its one hygiene finding, a blank line at the end of `design-18-ui.test.mjs`, is fixed.
  - Codex's `qa/tests/design-18-qa.test.mjs` (9 tests) is added, without its STATUS edit. It covers hostile and Unicode text, collision basenames, thumbnail isolation, state transitions, missing progress, badges, notices, focus, and the API timeout's presentation.
  - Codex also ran `cargo test` (684 / 0 / 33), clippy and fmt on macOS arm64.
  - Its untested items are native rendering on all three OSes (this PR's CI frames, and the owner's macOS check).
- **Checks after adding them (macOS arm64):** `npm test` 663 passed / 0 failed / 13 skipped, `git diff --check`.
- **`codex-qa review` round 1: PASS WITH NOTES**, no findings (`qa/reports/20261110-182913-review-93qa.md`). Codex ran 282 selected tests.
  - Its remaining checks are native, for this PR's CI frames and the owner's macOS hand check:
    - focus visible and unclipped on rows and fields in both themes;
    - dark native controls and live theme switching;
    - reduced motion stopping the spinner and both transitions;
    - the surfaces no frame shows.
- **Architect's PR A commit ruling (D-028, 2026-11-10):** approved after two fixes and a fresh review. Pre-approved on PASS with no findings, as exactly 20 paths (the 19 plus `docs/DECISIONS.md`); 663 / 0 / 13 expected.
  - **Fix 1, the focus ring:** `pb-1` on the list and `scroll-my-1` on rows. `px-1` only protected the sides, so the scroll area clipped a focused row's ring top and bottom (the last row, and Up/Down past the fold in WebView2).
  - **Fix 2, the hint:** it now reads "Add links above…", because a single pasted link still needs Enter or +.
  - Both are tested inside existing tests, and D-045 gains "Build, refined (PR A)".
  - **The squash request needs:** the 12 after frames beside the before set, with dark per OS, calling out dark native controls, the one-colour gear, neutral Done, Linux's font and the hint; and whether the URL bar's ring shows.
- **Checks after the fixes (macOS arm64):** `npm run build`, `npm test` 663 passed / 0 failed / 13 skipped, `git diff --check`.
- **`codex-qa review` round 2: PASS WITH NOTES**, no findings (`qa/reports/20261110-183946-review-tasB.md`). Its notes are native checks: first and last rows past the scroll edge, live theme switching, reduced motion, and the unseen surfaces.
- **Committed and pushed** under the architect's pre-approval: exactly 20 paths.
- **PR A committed** as 2a1ed62, with draft PR #153. Its run 42940821285 failed on macOS twice, in #21's timeout test. That's fixed first in #154 (see the 2026-11-10 (night) section, which arrives with the merge from `main`).
- **PR A's ring fix (the architect, D-028, 2026-11-10; D-045 amended):**
  - In Windows dark, WebView2's focus ring is `#101010`, 1.06:1 on `neutral-900`, covering a field's border: a regression from removing Queue's ring overrides. `index.css`'s dark media query gains `:focus-visible { outline-color: var(--color-neutral-100); }`: colour only, nothing in light, no style, width or offset. The comment above `color-scheme` now says what's measured.
  - `design-18.test.mjs` pins it: exactly one ring-colour rule, in the dark query, at 3:1 or better on every dark surface. It still forbids hiding or reshaping the ring.
  - D-045 gains "Native controls, as measured", and the Colour bullet now reads "sets only its colour, only in dark".
  - #71's row adds the dark ring in the real Windows app, and Linux's unselected radios in dark: WebKitGTK keeps their white fill, a known limitation.
  - **Checks (macOS arm64):** `npm run build`; `npm test` 663 passed / 0 failed / 13 skipped (no new test; the existing focus test grew).
- **`codex-qa review` of the ring fix: PASS WITH NOTES**, no findings (`qa/reports/20261110-201331-review-4U2u.md`); 23/23 design tests. Its notes are native: rendered ring visibility in Windows dark, live theme switching, WKWebView and WebKitGTK focus at scroll edges. These are for this PR's frames and the hand checks.
- **The ring fix is committed** (pre-approved; exactly 5 paths). It isn't pushed: one push after the merge from `main`.
- **Next bounded action (done up to the push; see the newest section):** `git merge origin/main` once #154 is in, the full checks including `cargo test`, one push, then PR A's squash request with the ring measured in pixels.

## 2026-11-10 (evening): #21 merged; #103
- **#21 merged** as b5173f9 (PR #146, pinned to d50e024; that STATUS-only correction's run 42906268739 was green on every job). #21 is closed; #145 and #147 are open.
- **Architect's #103 ruling (D-028, 2026-11-10):**
  - **Design:** approved with conditions. `suggested()` returns the 4B or nothing, never the 2B. `chosen_model` is the saved choice or the 4B. There's no `weak` field: the UI derives it from `suggested === null`. The "ready-model" fallback is refused.
  - **Copy:** rounded ("about 2 in 3", "about 1 in 3"), because 71%/34% were measured with the parked stripping (D-031), not the shipped list.
  - **Docs:** D-043 (advisories) and D-044 (#103) are recorded. D-016's small-option bullet points to them. #147's row is added, and #71's row gains #103's installer checks.
  - **Corrections and branch:** my brief's "#143 owns measurement" was wrong; D-044 now says the first CPU timing comes from #71's Local ask (D-033). Branch `naming/103-model-picker`, no `ci:bundle`.
  - **Gates:** `test`, then `review`; after two FAIL review rounds the findings go to the architect.
- **#103 built (uncommitted):**
  - `models::suggested` returns the 4B only on a GPU build with at least 7.5 GiB, else `None`. `lib.rs` `chosen_model` = saved choice, else the 4B.
  - `src/models.ts`: `noRecommendation()` and the `MODEL_NOTES` copy table.
  - `ModelManager.tsx`: one quality line per model, "Recommended for this computer." on the suggested model, and a plain note above the list when nothing is suggested.
  - `ModelBanner.tsx`: the caveat on the download offer only.
  - `Cargo.lock`, `package-lock.json` and the `settings.json` schema are untouched.
- **Tests:**
  - Rust: `models.rs` `only_gpu_machines_with_enough_memory_get_the_4b_recommended`, which replaces `the_small_model_is_suggested_for_small_or_gpu_less_machines` on purpose under D-036; `lib.rs` `the_chosen_model_is_the_saved_one_else_the_4b`.
  - UI: the `/no GPU, or under 8 GB/` assertion in `qa/tests/model-n7-31.test.mjs` now expects "Recommended for this computer." (on purpose); new `qa/tests/model-picker-103.test.mjs` (5).
- **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test --no-fail-fast` 680 passed / 0 failed / 33 ignored, `npm run build`, `npm test` 617 passed / 0 failed / 13 skipped, `git diff --check`. No lock file changed.
- **`codex-qa test "#103"`: PASS WITH NOTES**, no bugs (`qa/reports/20261110-151220-test-QEf7.md`). Its only untested item is Windows/Linux installer guidance and real CPU timing, which is on #71.
- **Codex's tests added** (without its STATUS edit):
  - `qa/tests/model-picker-103-qa.test.mjs` (8): saved choices, consent, status races, provider visibility, switching.
  - `src-tauri/tests/model_picker_103_qa.rs` (3): memory boundaries, malformed saved choices, settings round trips.
  - All pass here.
- **`main`'s run 42910056441 on b5173f9:** green on every job, first attempt, including the four bundles.
- **`codex-qa review` round 1: PASS WITH NOTES**, no findings (`qa/reports/20261110-151849-review-Jbis.md`). Its missing tests are #71's native checks (the note and caveat on Windows and Linux; 4B CPU timing).
- **Checks on the final diff (macOS arm64):** `cargo test --no-fail-fast` 683 passed / 0 failed / 33 ignored, `npm test` 625 passed / 0 failed / 13 skipped (plus the earlier fmt, clippy, build and `git diff --check`). No lock file changed.
- **Architect's ruling (D-028, 2026-11-10):**
  - **The commit and draft PR:** a draft PR closing #103, without `ci:bundle`, is approved, staging the 12 paths by name. The message's "Also records…" sentence is reworded.
  - **A bounded tidy commit** is pre-approved on the same PR. It makes exactly five edits:
    - three comments that still describe the old suggestion (`settings.rs:37`, `lib.rs:665`, `src/models.ts:28`);
    - `lib.rs`'s new test moved below the `use` lines;
    - `models.rs`'s new test's doc comment moved above `#[test]`.
  - **That tidy commit's gates:**
    - the full checks;
    - a fresh `codex-qa review` round 2, committing only on PASS, or on PASS WITH NOTES with no findings (a FAIL or any finding goes to the architect with no fix; Codex failing twice also goes to the architect);
    - pushed together with the STATUS handoff after the first CI run is green.
  - **Before the squash:**
    - green on every job at the final head;
    - the round-2 report path;
    - STATUS and #103's BACKLOG row updated;
    - #71's issue body updated to carry its BACKLOG list;
    - #103's issue body updated to D-036/D-044.
- **Committed** as dd72416. **PR #148** is a draft ("Closes #103", no label). Run 42916172974 on dd72416 was green on every job on the first attempt (`bundle` skipped, no `ci:bundle`).
- **The tidy commit** da743f2 makes exactly the five approved edits: three comments, two test layouts, no behaviour change.
  - Gates: fmt, clippy `-D warnings`, `cargo test --no-fail-fast` 683 passed / 0 failed / 33 ignored, `npm run build`, `npm test` 625 passed / 0 failed / 13 skipped, `git diff --check`.
  - `codex-qa review` round 2: **PASS**, no findings (`qa/reports/20261110-154323-review-wGYM.md`).
  - Pushed together with this handoff.
- **Next bounded action:** once this push's CI is green, update #71's and #103's issue bodies, then the squash request for PR #148 to the architect; then #18 (D-037).

## 2026-11-10 (afternoon): #104 merged; #21 started
- **Architect's ruling (D-028, 2026-11-10 11:55):** the squash merge of PR #144 is approved at head 87c955c (run 42877202995 green on every job; code and tests unchanged since review round 5), merged with `--match-head-commit`. #104 closes; #143 carries the measurement and the bare-tag revisit. Starting #21 is approved (D-037) with a design brief to the architect first; no OpenPGP crate is added until the owner approves the library (D-036). The `local_n6_30b_qa::stalled_health_headers_time_out…` flake gets an `[NFR]` issue on a second occurrence.
- **#104 merged** as 74e5c24 (PR #144). #104 is closed and #143 is open. `main`'s run 42879659716 on 74e5c24 was green on its first attempt, every job including the four bundles. The branch is deleted locally and on GitHub.
- **#21 (yt-dlp auto-update), branch `infra/21-ytdlp-update`:**
  - **Library (owner, 2026-11-10):** "Approve rPGP (Recommended)". That is `pgp = { version = "=0.21.0", default-features = false }`, approved after the whole-tree advisory check: `rsa` 0.9.10 (RUSTSEC-2023-0071) and `crypto-bigint` 0.5.5 (RUSTSEC-2026-0387) are secret-data timing leaks, not applicable to verify-only use.
  - **Evaluation:** in throwaway projects outside the repo, rPGP and Sequoia both verified the committed fixture `qa/fixtures/signatures/yt-dlp-2026.08.19/SHA2-256SUMS.sig` with `scripts/keys/yt-dlp.asc`, and both rejected tampered sums. Neither has C build dependencies (Sequoia only with its experimental RustCrypto flags).
  - **Design (D-042, decided by the architect under D-028):**
    - the tag is found from the `releases/latest/download/SHA2-256SUMS` redirect, not the API;
    - the version is proved by running the new binary's `--version`;
    - Queue's own signature policy applies;
    - copies are stored in `app_local_data_dir()/yt-dlp/<version>/`, with the signature chain re-verified at launch and newest-only retention pruned at launch;
    - off means the bundled copy and no requests.
  - **Process:**
    - The gates run once, on the complete item.
    - After two FAIL review rounds, the findings go back to the architect.
    - The squash needs `ci:bundle` with installer sizes, the live macOS test's output, the advisory check, the owner's approval quoted, and the docs (ARCHITECTURE, SECURITY.md, README, BACKLOG, D-042, #21's issue body).
- **BACKLOG:** the stale #104, #133 and #100 rows are updated (merged as 74e5c24, 2c95b51 and 0474a58).
- **#21 built (uncommitted):**
  - **`src-tauri/src/ytdlp_update.rs`:**
    - `Version` (typed `YYYY.MM.DD[.N]`);
    - pins parsed from the embedded `scripts/sidecars.json` (the pin stays there) and the committed key embedded;
    - `verify_sums` with D-042's policy, `asset_sha256`, `tag_from_location`, `verify_chain`;
    - `Updater::check` (saves the attempt time first, then the redirect, sums, signature, the asset into a `.part` with a cap, the hash, then `--version` via `proc::spawn_tree` within 60 s, and the marker written last; a mismatched version is remembered in `rejected`);
    - `Updater::launch` (re-verifies the chain and prunes everything else) and `tick`;
    - `Resolver`, which gives the adopted copy only while on and its file is unchanged.
  - **Wiring:**
    - `download.rs` and `meta.rs` start yt-dlp via `ytdlp_update::global().resolve(…)`;
    - `lib.rs` starts the updater thread only in the copy that owns the queue lock (an hourly wall-clock wake, or on a setting change), and adds `settings_ytdlp` and `settings_set_ytdlp`;
    - settings.json `ytdlpAutoUpdate` (`AutoUpdate`, on by default);
    - Settings → Downloads has `YtdlpUpdates.tsx` (one checkbox and one status line).
  - **Dependencies:**
    - `pgp = { version = "=0.21.0", default-features = false }`, owner-approved;
    - `rand = "=0.8.8"` as the only dev-dependency, already in the lock via pgp, for test keys (for the architect to confirm).
  - **Tests:**
    - `ytdlp_update.rs` 8 unit tests;
    - `settings.rs` +1;
    - `src-tauri/tests/ytdlp_update_21.rs`: 10 tests against a loopback server with throwaway Ed25519 keys (signature policy; adoption; the rollback case; not-newer tags; bad signature, hash, size cap, http redirect and first-hop shape; a failed state write sends nothing; launch pruning; a swapped binary with a rewritten marker; on and off via `tick`; a stored copy not newer than bundled), plus 1 `#[ignore]` live test;
    - `qa/tests/ytdlp-updates-21.test.mjs` 5 UI tests.
  - **Live test (macOS arm64, by hand):** `cargo test --test ytdlp_update_21 live_update_from_github -- --ignored --nocapture` downloaded `yt-dlp_macos` 2026.10.26 (37,466,304 bytes) from GitHub, verified it, ran it (`--version: 2026.10.26`), adopted it, and found it again at launch.
  - **Docs:** ARCHITECTURE (#21 built), SECURITY.md (an updates section, including the two advisories), and a README line.
  - **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test --no-fail-fast` 662 passed / 0 failed / 33 ignored, `npm run build`, `npm test` 612 passed / 0 failed / 13 skipped, `git diff --check`. Not run in the live app.
- **`codex-qa test "#21"`: FAIL** (`qa/reports/20261110-123143-test-mNLM.md`), one P2: an adopted copy that lost its execute permission (0755 → 0644) kept its size and modified time, so `Resolver` still chose it. **Fixed:** `Stamp` now includes the permissions (the Unix mode; read-only on Windows) and `runnable()`, so a changed mode means the bundled copy, and launch rejects a stored copy whose owner can't execute it. Codex's 10 tests are added to `src-tauri/tests/ytdlp_update_21.rs` (now 20 + 1 ignored): throttling, fallback, malformed checksums, redirects, subprocess arguments, output limits, timeout cleanup, and the execute-permission case. One waits out the 60 s `--version` limit, so that file takes about 60 s. Codex's live run failed in its sandbox (`semctl: Operation not permitted` running yt-dlp); the live test passed here (above).
- **Checks after the fix (macOS arm64):** fmt, clippy `-D warnings`, `cargo test --no-fail-fast` 672 passed / 0 failed / 33 ignored, `npm test` 612 passed / 0 failed / 13 skipped, `git diff --check`.
- **`codex-qa review` round 1: FAIL** (`qa/reports/20261110-124659-review-sgUb.md`), two P2s, both fixed:
  - **Switching off didn't stop a running check.** The worker read the setting once per wake and passed it to `tick`, which overwrote the resolver, so a stale "on" could win; and a check under way went on to fetch the sums, signature and binary. Now the resolver's on/off is the one source of truth: the setting command sets it under the settings lock (only in the copy that runs the updater), the worker no longer reads settings, and `tick(up, launched, resolver)` reads it live. `Updater::check_while(current, go)` asks `go()` before every request, on every write of the download, before running the binary and before the marker. A stopped attempt leaves nothing and reports "updates were turned off".
  - **A transient `--version` failure rejected the release forever.** Now only a run that answered with another version sets `rejected`; a spawn error, a timeout or a quit deletes the copy and just uses up the day.
- **Tests after round 1:**
  - Codex's `tick(&u, on, …)` calls go through a `tick_with` helper that sets the resolver first; that's mechanical, and their assertions are unchanged.
  - Added to `ytdlp_update_21.rs`: off after each of the four requests (no further request, nothing left), off before anything, a stale "on" can't switch updates back on, and a binary that couldn't run is retried rather than rejected (23 tests + 1 ignored).
  - New `src-tauri/tests/ytdlp_resolve_21.rs` (Unix, one test in its own binary because the resolver is process-wide): `meta::fetch` runs the adopted copy while on, a failed item doesn't stop the next one, and it falls back to bundled when off and after a mode change, for the rest of the session. `download::run_in` starts yt-dlp the same way and isn't separately tested.
- **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test --no-fail-fast` 676 passed / 0 failed / 33 ignored, `npm test` 612 passed / 0 failed / 13 skipped, `git diff --check`.
- **`codex-qa review` round 2: FAIL** (`qa/reports/20261110-125836-review-6vip.md`), one P2: `get_into` followed redirect hops without reading `go()`, so a hop could still be requested after off.
- **Architect's ruling (D-028, 2026-11-10 13:10):** the fix is approved (one send point, red-first tests, nothing else changed); the `download::run_in` test is added; the failed-save command test goes to #84; round 3 is the last off-path round. D-042 now has "Off, precisely", the review cap, the tests, and `rand` confirmed.
  - On a round-3 FAIL only on the off path: if the finding is a limit written into D-042, it goes to the architect with no code change; otherwise a park request (a draft "Part of #21" PR, not for merge), then #103.
  - Any other FAIL goes back to the architect before any fix.
  - A known cosmetic limit to list in the commit request: after switching off mid-check, the Settings line can read "Checking…" until Settings is reopened.
- **Fix:** `send()` is the one place a request goes out (exactly one `.call()` outside the tests). It reads `go()` immediately before each send; `redirect_of`, `get_into` (every hop) and `get_bytes` take `go`. `stop()?` now comes before `remove(&dir)`, and a duplicated comment is gone. `Resolver`, `tick`, `lib.rs` and the UI are unchanged.
- **Red first:** `off_during_the_sums_redirect_sends_no_hop`, `off_during_the_signature_redirect_sends_no_hop` and `off_during_the_binary_redirect_sends_no_hop` were written before the fix. On the round-2 code each failed with "the hop was requested after off"; with the fix all three pass.
- **(b):** `tests/ytdlp_resolve_21.rs` now also drives `download::run_with_retries_events`. With updates on, a `bad` item fails with "Unsupported URL", and the next finishes with the adopted fake's file and at least one progress event. With updates off, the bundled fake's file. It's the same single test, serialized because the resolver is process-wide.
- **Live test on the final diff (macOS arm64, by hand):** adopted 2026.10.26 from GitHub (37,466,304 bytes, mode 0755), `--version: 2026.10.26`, "Updated to 2026.10.26.".
- **Checks on the final diff (macOS arm64):** fmt, clippy `-D warnings`, `cargo test --no-fail-fast` 679 passed / 0 failed / 33 ignored, `npm run build`, `npm test` 612 passed / 0 failed / 13 skipped, `git diff --check`.
- **`codex-qa review` round 3: PASS WITH NOTES** (`qa/reports/20261110-131456-review-ooDz.md`), no P1/P2. Its one P3 is the "Checking…" status line that stays until Settings reopens (the known cosmetic limit).
  - Missing tests it listed:
    - the `settings_set_ytdlp` failed-save test (already in #84);
    - switching off inside the `--version` run (no marker, the candidate removed, a previously adopted copy kept);
    - Windows adopted/bundled selection through real subprocesses (the resolver integration test is Unix-only).
  - The last two aren't added: any change after a PASS needs a fresh review (D-032). They're listed for the architect in the commit request.
- **Architect's ruling (D-028, 2026-11-10):** the commit and a draft PR that closes #21, labelled `ci:bundle`, are approved with conditions:
  - stage exactly 19 paths (14 changed and 5 new; my request had miscounted them as 15 and 6);
  - no code or test edits before the commit;
  - the commit message notes the two new dependencies;
  - round 3's two missing tests go to follow-up **#145** (P3, M5), not #84, along with the "Checking…" line, which also stays in `state.json` if Queue quits mid-check;
  - #71 gains "an update adopted and used from each installer on Windows and Linux";
  - D-042 gains the round-3 notes;
  - updating #21's issue body is approved.
  - **If CI is red** on Windows or Linux: no fix without a ruling, and an off-path failure parks the PR.
  - **The squash needs:** green CI on every job (the four bundles and both `webdriver` jobs), installer sizes per OS against D-013 with the change from `main`'s run 42879659716, the advisory check, the docs handoff, and whether any real adoption was seen on Windows or Linux.
- **For the owner (architect):**
  - Hand check in the real app (the first launch downloads about 37 MB into the real data folder): Settings → Downloads shows "Keep yt-dlp up to date" ticked; the status line moves from "2026.08.19 (came with Queue)" to "2026.10.26 (updated)"; one download works; switching off returns it to the bundled copy.
  - D-042's parts you haven't seen: "Off, precisely", the review cap, `rand`, the round-3 notes.
  - Dependabot and `cargo audit` will flag RUSTSEC-2023-0071 and RUSTSEC-2026-0387; dismissing the alerts is a repo setting.
  - `ytdlp_update_21` adds about 60 s to each `test` job.
- **Committed** as f2b43db on `infra/21-ytdlp-update`.
  - **PR #146** is a draft ("Closes #21", labelled `ci:bundle`).
  - **Follow-up #145** is filed.
  - **#21's issue body** now describes D-036 and D-042 and points to #146.
- **CI run 42894824949 on f2b43db: green on every job, first attempt.** (The run started when the PR opened was cancelled by the label's run, as usual.)
  - `verify-signatures` and both `ffmpeg` jobs: passed (cached).
  - `test`: Windows 14 min, macOS 17 min, Linux 11 min on this first run, which included a cold build of the new crates. On the final head (run 42900497102) they took Linux 9:21, macOS 11:18 and Windows 11:38, against `main`'s 7:33, 10:22 and 11:15 (run 42879659716). The steady-state cost is about 0.5–2 min per OS (the architect's measurement).
  - `webdriver`: Linux and Windows, 2 min each.
  - `bundle`: Linux x64 10 min, macOS x64 9 min, Windows x64 12 min, macOS arm64 13 min.
- **Installer sizes** (GitHub artifact sizes, so zip-compressed), against `main`'s run 42879659716. All are well under D-013's 256 MB; the largest is the AppImage at 181.7 MB.

  | Artifact | Before: `main`, run 42879659716 (bytes) | After: run 42894824949 on f2b43db (bytes) | Change |
  |---|---|---|---|
  | macOS arm64 .dmg | 94,574,680 | 95,275,497 | +0.70 MB |
  | macOS x64 .dmg | 98,107,272 | 98,895,991 | +0.79 MB |
  | Windows .msi | 85,713,060 | 86,507,684 | +0.79 MB |
  | Windows NSIS | 62,877,460 | 63,458,825 | +0.58 MB |
  | Linux .deb | 108,336,548 | 109,135,548 | +0.80 MB |
  | Linux .rpm | 108,346,231 | 109,135,690 | +0.79 MB |
  | Linux AppImage | 180,980,382 | 181,705,374 | +0.72 MB |
- **Real adoption on Windows or Linux:** not seen.
  - The `webdriver` logs show only the bundled 2026.08.19 sidecar being installed.
  - The app doesn't log update activity, and the probe runs for seconds.
  - This stays a #71 hand check.
- **Advisory check (corrected; the earlier line here overstated what was checked):**
  - **Before the owner approved rPGP**, the check covered only the dependency trees of two throwaway projects in the session scratchpad. One depended only on `pgp` 0.21.0 (default features off); the other only on `sequoia-openpgp` 2.4.2. It was **not Queue's own `Cargo.lock`**. In those trees the only hits were `rsa` 0.9.10 (RUSTSEC-2023-0071) and `crypto-bigint` 0.5.5 (RUSTSEC-2026-0387), the two D-042 accepts.
  - **At the squash request**, OSV was run against the real `src-tauri/Cargo.lock` at 227a709: 618 packages, 99 new against `main` (74e5c24), none changed or removed. The 99 new entries carry exactly those two advisories.
  - **The same lock has seven more advisories, already on `main` at 74e5c24 at the same versions:**
    - `ctutils` 0.4.3 (RUSTSEC-2026-0385)
    - `glib` 0.18.5 (RUSTSEC-2024-0429)
    - `proc-macro-error` 1.0.4 (RUSTSEC-2024-0370)
    - `tokio` 1.53.2 (RUSTSEC-2026-0386)
    - `zbus_names` 4.3.4 (RUSTSEC-2026-0371)
    - `zvariant` 5.15.0 (RUSTSEC-2026-0370)
    - `zvariant_derive` 5.15.0 (RUSTSEC-2026-0372)
  - #21 didn't introduce or change any of the seven, and no crate it adds depends on them. They are not triaged and not accepted; they're tracked in **#147** (`[NFR]`, P2, M5, after #18 unless the owner moves it).
- **Architect's ruling (D-028, 2026-11-10):**
  - The squash of PR #146 is approved once this STATUS-only correction is green. The merge is pinned to its head; the approval is void if anything but `docs/STATUS.md` differs from 227a709.
  - #147 was filed for the seven pre-existing advisories.
  - #103 is approved to start after the merge, with a design brief first and no code before a ruling.
  - #147's BACKLOG row and D-043 (what's accepted in the lock, and the standing rule that a PR changing `Cargo.lock` brings a real-lock advisory check, reporting new and pre-existing hits separately) land with #103's first docs edit.
- **Next bounded action:** once this correction's CI is green, squash-merge PR #146 (pinned head), sync `main` and watch its run; then #103's design brief to the architect (D-037).

## 2026-11-10: #104
- **#100 part 3 merged** as 0474a58 (PR #142); #100 stays open for the larger-context CI test GGUF.
- **#104 (N9) in progress, branch `naming/104-ad-tags`.** The owner approved the starter list and chose whole-bracket matching only (D-041).
  - `src-tauri/src/adtags.rs`: the 57-phrase starter list and `AdTags`. `strip` removes a phrase only where it fills a whole `( )`, `[ ]`, `（ ）`, `［ ］` or `【 】`, ignoring case and spacing, and compared in the form sanitizing gives an answer (`naming::replace_illegal`, split out of `sanitize`). A media extension a removed tag exposed goes too; a title that would be left empty stays whole.
  - Phrases are tidied on save: trimmed, single spaces, one surrounding bracket pair dropped, no empty phrases or duplicates (ignoring case), at most 100 characters and 300 phrases. The settings.json key is `adTags`; a missing or unreadable value means the starter list, and an empty list is kept.
  - The queue keeps each AI title as answered and applies the list when it makes the name (`ai_named`, `templated`, `refresh_name`). `Queue::set_ad_tags` renames Queued AI rows (not hand-edited or running ones), like a template change, and runs at startup.
  - Commands: see review round 2 below.
  - UI: `AdTagEditor`, a collapsed "Advertising removed from AI names (n)" section under AI naming: edit (Enter or the row's ✓; clearing a phrase removes it), remove, add, and reset to the default list. A refused edit or add keeps its text to retry. The save design is described below, after review rounds 2–4.
  - **Tests:** `adtags.rs` (9), `queue.rs` (1), `settings.rs` (1), `qa/tests/ad-tags-n9-104.test.mjs` (5 UI). Codex's tests are added: `src-tauri/tests/ad_tags_n9_104_qa.rs` (12) and `qa/tests/ad-tags-n9-104-qa.test.mjs` (7).
  - **QA:** `codex-qa test "#104"` **FAIL** (`qa/reports/20261110-101404-test-b0bc.md`), with three bugs, all fixed:
    - removing a tag could expose a model-added extension (`Song.mp4 (Official Video)`);
    - a phrase with a timestamp (`Promo 01:02`) didn't match the sanitized answer (`01_02`);
    - a Remove click made while an edited field's blur-save was running was lost.
  - Two of Codex's UI tests assumed every control is disabled during any save. They pass with the final design: only a reset disables the editor, and a failed edit keeps its draft.
  - `codex-qa review` round 1 **FAIL** (`qa/reports/20261110-102826-review-NEXY.md`), with two P2s in the editor, both fixed:
    - queued changes named rows by position, so two quick Removes, or clearing a phrase and then clicking its Remove, could delete a neighbour;
    - a save's reply cleared text typed after the save started.
  - The editor now gives each row a stable id that it keeps across saves (`adopt` matches each saved phrase to the row it was sent as). A change to a row that's gone by then does nothing. Drafts carry a revision, and a save clears only the one it was made for. 5 UI tests were added for the review's missing cases (10 in `ad-tags-n9-104.test.mjs`).
  - `codex-qa review` round 2 **FAIL** (`qa/reports/20261110-103345-review-u5bL.md`), two P2s:
    - saves still pending from a closed Settings could bring removed phrases back;
    - the backend's tidying (`((Clip))` → `(Clip)`) broke the row's identity, so a queued Remove did nothing.
  - **Redesigned rather than patched** (the #33(b) lesson). Each change is its own command naming its phrase: `settings_add_ad_tag`, `settings_edit_ad_tag(old, new)`, `settings_remove_ad_tag` and `settings_reset_ad_tags`. The backend applies it to the list as saved (`AdTags::with_added`, `with_edited` and `without`), and a phrase that's gone by then changes nothing. `settings_set_ad_tags` (the whole list) is gone.
  - Changes are serialized by `AdTagChanges`, a lock taken before the settings and queue locks and used only here. Replies carry a version, and Settings shows only the newest.
  - The editor runs one change at a time and is disabled meanwhile, so there's no client-side queue, ids or draft revisions. (Its blur-save, kept at this point, was removed after round 4; see below.)
  - **Tests:**
    - `adtags.rs` +1 (changes by phrase).
    - `qa/tests/ad-tags-n9-104.test.mjs`, rewritten (11). It covers round 2's missing cases: reopening Settings mid-save, a tidied edit then ✕, and a late reply.
    - Codex's 7 UI tests are adapted, not weakened, to the new commands.
    - `qa/tests/ad-tags-mock.mjs` is a shared stand-in for the commands.
  - `codex-qa review` round 3 **FAIL** (`qa/reports/20261110-104426-review-ULi6.md`), three P2s, all fixed:
    - commands unwrapped the stored phrase they named again, so removing "(Clip)" looked for "Clip";
    - stored phrases were re-tidied on unrelated changes and at load, so a stored "(Clip)" became "Clip";
    - on WebKit a clicked ✕ isn't focused, so leaving the field saved the edit, the save disabled the ✕, and the Remove was lost.
  - Only typed text (`with_added`, `with_edited`'s new text) loses a surrounding bracket pair now; `AdTags::new`, loading and lookups keep phrases exactly (D-041 updated). The ✕ marked the removal on mouse press, and tabbing past a ✕ saved its row's edit. Both were removed with blur-save after round 4.
  - Tests: `adtags.rs` +1 (stored bracketed phrase), and the settings and round-trip tests now expect exact phrases. Codex's `limits_count_unicode_characters…` now tidies through `with_added`; its intent (typed text) is unchanged. The mock looks phrases up exactly. 4 UI tests were added (15 in `ad-tags-n9-104.test.mjs`): a stored bracketed phrase's ✕, ✕ with focus going nowhere, a press dragged away, and tabbing past ✕.
  - `codex-qa review` round 4 **FAIL** (`qa/reports/20261110-105728-review-Hwqv.md`), three P2s in the editor: Reset swallowed by blur-save; a reopened Settings stale until the next change; phrases like `constructor` colliding with object properties.
  - **Architect's ruling (D-028, 2026-11-10 11:10):** option (A). Edits save only on Enter or ✓, never on blur; the newest versioned list lives in `App`; drafts are a `Map`; Enter ignores input-method composition. Patching Reset like the ✕ was refused. The failed-save command test goes to #84.
  - **Stop rule (D-028):** round 5 is the last round for inline edit. If it FAILs only on inline edit, #104 is split: add/remove/reset ship after one final review ("Part of #104"), and inline edit waits for the owner. Any other FAIL, or a FAIL of that final review, goes back to the architect with no fix; expect the branch to be parked as a draft PR. No round 7.
  - **Built per the ruling:** `AdTagEditor` has no `onBlur`, `relatedTarget`, mousedown marking or `data-removes`/`data-edits`. A change starts only from Enter, ✓, ✕, Add or Reset. The ✓ sits between the field and the ✕ and shows only while the field's text differs from the phrase. Drafts are a `Map<string, string>`. `useAdTagList` (in `AdTagEditor.tsx`) holds the newest list in `App` and is passed through `SettingsPanel`; standalone, the editor keeps its own. No backend change.
  - **Tests (rewritten, not dropped, as D-040 did):** in `ad-tags-n9-104.test.mjs`, the four blur-save tests are inverted:
    - "…saves on Enter or leaving the field" became "an edit saves on Enter or ✓, never on leaving the field…";
    - "pressing ✕ after an edit…focus goes nowhere" became "✕ after an edit sends one removal and no edit…";
    - "a press on ✕ that's dragged away…" became "leaving an edited field to Add or nowhere sends nothing…";
    - "tabbing past a ✕…saves" became "tabbing from an edited field to its ✕ and on sends nothing…".
  - Added: Reset after an edit (held reply), Add after an edit, Enter while composing (`isComposing` and `keyCode` 229), reopening Settings during a pending change (both reply orders), and the `constructor`/`__proto__`/`toString`/`hasOwnProperty` phrases. That makes 21 tests in `ad-tags-n9-104.test.mjs`. Codex's 7 pass with their assertions unchanged.
  - `codex-qa review` round 5: **PASS WITH NOTES**, no findings (`qa/reports/20261110-111248-review-21Dx.md`). Its missing tests:
    - the failed-save command test (already carried to #84);
    - overlapping changes through the real backend commands (the UI tests mock them), also command-level, so it goes to #84;
    - native IME candidate confirmation in each webview (the hand check below, and #71).
  - **Checks on the final diff (macOS arm64 only):** fmt, clippy `-D warnings`, `cargo test --no-fail-fast` 643 passed / 0 failed / 32 ignored, `npm run build`, `npm test` 607 passed / 0 failed / 13 skipped, and `git diff --check`. One earlier `cargo test` run failed `local_n6_30b_qa::stalled_health_headers_time_out…` (a timing test of the local server, untouched here); it passed alone and in every run since, including the architect's two. Not run in the live app; Windows and Linux run in CI.
  - **Final test counts for #104:** `adtags.rs` 11, `queue.rs` 1, `settings.rs` 1, UI 21 (`qa/tests/ad-tags-n9-104.test.mjs`); Codex's 12 Rust (`src-tauri/tests/ad_tags_n9_104_qa.rs`) and 7 UI (`qa/tests/ad-tags-n9-104-qa.test.mjs`).
  - **For the owner (from the architect):**
    - An edit now needs Enter or ✓, and an unsaved edit is dropped when Settings closes. Say if you want blur-save back.
    - D-041's Settings details are marked as architect additions, for you to confirm.
    - Reset has no confirmation. Say if you want a two-step one, like model delete.
    - If the split triggers, you decide whether inline edit is built later.
    - Hand check in the dev app (macOS): edit a phrase, then click Reset, ✕ and Add in turn; Enter and ✓ both save; Enter while a Japanese or Chinese input method is composing doesn't save, in a phrase field and in the Add field; add `constructor`; close and reopen Settings right after a remove. The Windows and Linux checks go to #71.
  - **Not covered:** a command-level test of a failed settings save (settings, queue names and events unchanged); it needs #84's harness, so it's carried there.
  - **Not measured:** the gain on the owner's held-out set (the general-rule version gave about 5 points; whole-bracket matching will give the same or less).
  - **For the owner:** remove Codex's QA worktree with `! git worktree remove --force /var/folders/9n/d_r0cy3d3wd4gx1c3brwl7t00000gn/T//queue-qa-tIUJ`.
- **Architect's ruling (D-028, 2026-11-10):** the commit and a draft PR that closes #104 (no `ci:bundle`) are approved, with these conditions:
  - these STATUS fixes;
  - #104's Windows and Linux editor checks added to #71;
  - follow-up **#143** (measure the gain on the owner's held-out set; revisit bare trailing tags) filed and recorded in D-041;
  - exactly the 17 paths staged.
  - The PR body carries all six QA runs, the checks (macOS arm64 only), the limitations, the hand check and #143.
  - CI is watched by run ID. If an untouched test fails in CI, report it and file an `[NFR]` issue rather than re-running it silently.
  - The squash request needs every job green on the final head (`verify-signatures`, both `ffmpeg`, `test (linux|macos|windows)`, both `webdriver`), with the run ID, plus the STATUS handoff.
  - Any code or test change voids the approval.
- **For the owner (architect):**
  - Confirm D-041's additions, including that #104 closes with the measurement moved to #143.
  - The measurement needs your set.
  - With the approved list, a song's "(Official Video)" and "(Official Audio)" uploads get the same AI name; the second gets " (2)" (N2) and nothing is overwritten.
  - `git worktree prune` clears a stale `queue-qa-MiVH` entry.
- **Committed** as 68f9984 on `naming/104-ad-tags`. **PR #144** (draft, "Closes #104", no label) is open. #71 has a comment with the editor's Windows and Linux checks.
- **CI run 42874947205 on 68f9984** was green on every job:
  - `verify-signatures`, `ffmpeg (macos)` and `ffmpeg (linux-windows)` passed (cached);
  - `test (linux)` passed in 7 min, `test (macos)` in 8 min and `test (windows)` in 11 min;
  - `webdriver (linux)` and `webdriver (windows)` passed in 2 min each;
  - `bundle` was skipped (no `ci:bundle`).
  - No untouched test failed.
- **Next bounded action:** the architect's squash approval for PR #144 once this handoff commit's CI is green; then #21 (D-037): yt-dlp auto-update, whose OpenPGP library needs the owner's approval (D-036).

## 2026-11-09 (afternoon): #133 merged; #100 part 3
- **#133 merged** as 2c95b51 (PR #141, the architect's approval under D-028); #133 is closed. The owner removed Codex's QA worktree. Still the owner's: whether `webdriver (linux)`/`webdriver (windows)` become required checks, and `git branch -D infra/133-webdriver`. FYI (the architect): D-039 is an app change made under D-028; Windows **debug** builds append `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS` themselves, and release builds never read it.
- **#100 part 3 (N8, D-036) in progress, branch `naming/100-keys-per-service`:**
  - `secrets::Keys`: one credential-store entry per service kind (`api-key-openai-compatible`, `api-key-anthropic`), always reached through the kind saved in settings (`Vault::key`), so Test connection, naming, the status and the key buttons all use that kind's own key. `ai.rs` is unchanged apart from `key_host`.
  - **The pre-#100 `api-key` entry (D-040):** deleted, never read, the first time any kind's key is read, saved or removed; best effort, retried quietly at the next key operation, never changing a slot's answer. **The owner pastes their key again** under the service it belongs to. Each kind's key is a lazy view (`secrets::KindKey`), so handing it out touches no store and Local/Off naming never do.
  - **UI:** under the key field, "Sent to <host>" from the saved base URL (`key_host`: host, plus the port if it isn't the default), or "Not sent anywhere until a base URL is saved." While a service change (kind, base URL or model) is unsaved, the key field and its buttons are disabled with "Save the service first. Each service keeps its own key." A key typed but not saved is dropped when the kind changes and when the service is saved, so it can't land in another kind's slot.
  - **Tests:** `secrets.rs` (6: separate slots; Local/Off never touch the store; the old key never carried over, before or after a restart; the first get/set/remove deletes the old entry; an undeletable old entry changes no answer and is retried; handing out a key touches no store; the old value is never read, via a store that panics on read), `ai.rs` (`key_host`), and `qa/tests/api-keys-n8-100.test.mjs` (8 UI tests, including a key draft dropped on a kind change in both directions and on saving the service).
  - **Codex's tests (from the test run) are added:** `src-tauri/tests/api_keys_n8_100_qa.rs` (7) and `qa/tests/api-keys-n8-100-qa.test.mjs` (5). Under D-040 its **five migration tests were rewritten, not dropped**, because the sub-feature they tested was removed: `successful_legacy_migration_is_isolated…`, `failed_migration_read/write_must_not_retarget…`, `a_failed_legacy_delete_must_not_copy…` and `an_existing_destination_key_must_not_leave…` became `a_legacy_key_is_never_carried_over…`, `a_failed_slot_read/write_never_exposes…`, `a_failed_legacy_delete_never_puts_the_key_in_any_slot` and `an_existing_destination_key_survives…`. Their isolation assertions are unchanged; "the first kind gets the old key" became "no kind does". `saved_kind_selects_its_own_endpoint_key…` and `key_destination_handles_ipv6_unicode…` are unchanged.
  - **QA history:** `codex-qa test "#100"` FAIL (`qa/reports/20261109-124827-test-lZ7l.md`) and reviews rounds 1–4 FAIL (`…-130234-review-UgKq`, `…-131050-review-OsoM`, `…-131744-review-19mt`, `…-132632-review-oaHd`). Round 1's P1 (a key draft surviving a kind switch) is fixed in the UI. Every other finding was in migrating the old key (retargeting after a switch, a removed key coming back, eager store access, a swallowed error, a write race). After round 4 the architect ruled (D-040) to drop migration rather than keep patching it. Review round 5, on the D-040 design: **PASS WITH NOTES**, no findings (`qa/reports/20261109-133812-review-zv5V.md`). Its missing tests are all command-level (the real `api_key_set`/`api_key_remove`/`settings_api`/naming/Test connection per kind; a failed settings save during a kind change; stale replies after closing Settings) and are carried to #84.
  - **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test` 618 passed / 0 failed / 32 ignored, `npm test` 579 passed / 0 failed / 13 skipped. The real-keyring round trip (ignored, by hand) wasn't run.
  - **For the owner:** your existing key (Keychain `dev.mcclease.queue` / `api-key`) is deleted the first time this build touches a key. Copy it out first if you don't have it elsewhere, then paste it under its service and check "Sent to <host>". Also remove Codex's second QA worktree: `git worktree remove --force /var/folders/9n/d_r0cy3d3wd4gx1c3brwl7t00000gn/T//queue-qa-MiVH`.
  - **Not done:** a command-level test of `api_key_set`/`settings_api` per kind (needs #84's harness); the larger-context CI test GGUF (still on #100).
  - **PR #142** (draft, "Part of #100"): run 42695541185 on dc83f8a green, every job: `verify-signatures`, both `ffmpeg`, `test (linux|macos|windows)` and both `webdriver` jobs; `bundle` skipped (no `ci:bundle`).
- **Next bounded action:** the architect's squash approval for PR #142 once this handoff commit's CI is green; then #104 (D-037 order), starting with a starter list of ad-tag phrases for the owner to review (D-036).

## 2026-11-09
- **The owner's order (D-037):** #133 → #100 part 3 → #104 → #21 → #103 → #18. **D-028 resumes:** the architect approves commits, PRs and merges; new dependencies the owner reserved (#21's OpenPGP library) and GitHub settings still go to the owner.
- **Machine:** this session runs on the pre-2026-10-20 Mac; its checkout was synced from a stale `queue/74-cancel-download` to `main` (400114b). The Linux box (`chrisbeast`) timed out over SSH, so #133 is proven in CI instead (D-037).
- **#133 (NFR) in progress, branch `infra/133-webdriver`:**
  - `qa/webdriver/csp-probe-133.mjs` starts `tauri-driver`, opens a WebDriver session on the built app (`tauri:options.application`), runs `qa/manual/csp-probe-43.js` unchanged and requires all 9 checks to appear once and pass. Plain HTTP with Node's `fetch`, no client dependency. Every request has a deadline, and cleanup always kills `tauri-driver`.
  - `scripts/fetch-msedgedriver.mjs` (Windows) reads the WebView2 runtime version from the registry, downloads that exact `msedgedriver` from `msedgedriver.microsoft.com`, logs its sha256 and checks `--version` matches.
  - CI: a new `webdriver (linux|windows)` job (`tauri-driver` 2.1.0 via `cargo install --locked`; `webkit2gtk-driver` + `xvfb-run` on Linux) builds with `npm run tauri build -- --debug --no-bundle` (the release CSP) and runs the probe. It is **not** a required check; adding it to the "Protect main" ruleset is the owner's call.
  - Tests: `qa/tests/webdriver-133.test.mjs` (9: the wrapper runs the real probe in a fake page, negative controls for inline script, eval and inline style, the report check, registry/URL validation, the workflow contract).
  - `codex-qa test "#133"`: **FAIL**, then fixed (`qa/reports/20261109-095754-test-EjdQ.md`): a stalled WebDriver request could outlast the polling deadline and block `tauri-driver`'s cleanup (P2). Fixed with per-request abort deadlines. Codex's 23 tests are added as `qa/tests/webdriver-133-qa.test.mjs` (CLI runs with stubbed processes and HTTP: W3C request shapes, Unicode paths as argv, failures, stalls, cleanup, registry fallback, extraction, driver-version checks); stalls in `POST /session` and `execute/async` were added after the review.
  - `codex-qa review`: **PASS WITH NOTES** (`qa/reports/20261109-100600-review-7vgv.md`): the stale STATUS (fixed here), and missing tests for negative controls and two more stalls (added).
  - **Checks (macOS arm64):** `npm test` all pass (0 failed), the #133 files 34/34, actionlint (with shellcheck) clean, `git diff --check` clean. No Rust changed. The real Linux and Windows runs are PR #141's CI: Linux passed 9/9 and Windows failed on its first run (below).
  - **Not done:** a native negative control (relaxing one CSP rule in CI to see the job fail), and #71's native checks (folder picker, Show in folder, multi-line paste), which stay on #71.
- **Architect rulings (D-028, 2026-11-09):** the commit and a draft PR are approved (no `ci:bundle`: no native app code changed), on condition of `MSEDGEDRIVER_TELEMETRY_OPTOUT=1` on the Windows probe step (done) and D-038 (done). The native negative control is dropped (D-038). **Merge conditions:** both `webdriver` jobs green on the final head with `CSP PROBE (WebDriver): PASS, 9/9 checks` in the logs, plus the required checks; each first-run fix is its own reviewed, approved commit; the handoff commit adds the measured job durations here and in the PR body, and a sentence on the `webdriver` job to README's CI paragraph. The PR closes #133.
- **PR #141, first CI run (42663320891, on 604ad41):** every required check green. `webdriver (linux)`: **PASS** (`CSP PROBE (WebDriver): PASS, 9/9 checks`; the job took 4.3 min). `webdriver (windows)`: **FAIL**, `POST /session: HTTP 500 session not created: DevToolsActivePort file doesn't exist` after msedgedriver's 60 s wait, with the WebView2 runtime and msedgedriver both 156.0.4314.58 (not a version mismatch).
  - **Diagnostics (second commit):** the Windows probe step has `id: probe-windows`; a pwsh step runs only when it fails: msedgedriver alone with `--verbose` and a direct session (its log's head and tail, and which `queue`/`msedgewebview2` processes exist), then the app alone with `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222` (alive or exit code, `/json/version`, any `DevToolsActivePort` under LOCALAPPDATA/APPDATA/TEMP), then `exit 1`. The workflow contract test checks the gating and the `exit 1`.
  - `codex-qa review` round 2: **PASS WITH NOTES** (`qa/reports/20261109-103257-review-hfPX.md`); both P3s fixed (gate on the probe step's outcome; cleanup in `finally`, tolerant reads). Tests for the PowerShell block weren't added (nothing here runs pwsh; accepted by the architect).
  - **Diagnostic round 1 (run 42667500335 on 1a0e88c; the Windows job was re-run once after GitHub returned HTTP 500 for the deno download):** the probe failed the same way. msedgedriver's own log: it passes its switches (including `--remote-debugging-port=0`) through `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS`, launches `queue.exe`, waits 60 s, "Failed to connect to msedge". Run alone with `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222`, the app stays up and starts six `msedgewebview2` processes, but **nothing listens on 9222** and no `DevToolsActivePort` file exists. So the app's WebView2 isn't opening a debugging port, though Microsoft documents that the variable is appended to the app's own arguments. Linux passed 9/9 again.
  - **Diagnostic round 2 (pre-approved):** prints the `msedgewebview2` command lines (whether the switch arrives at all), the Edge/WebView2 policy keys on the runner (e.g. `RemoteDebuggingAllowed`) and any `WEBVIEW2_*` variables.
  - **Diagnostic round 2 result (run 42671485896, on 4d1451d; re-run once after a GitHub "Internal server error" stopped the first attempt before any job):** the cause. The `msedgewebview2` command lines carry wry's own arguments (`--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --autoplay-policy=no-user-gesture-required`) but **not** `--remote-debugging-port` from `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS`; no Edge/WebView2 policy keys exist. So this runtime drops the variable when the app passes arguments, and msedgedriver can't attach.
  - **Fix (D-039, approved by the architect under D-028, 2026-11-09; `codex-qa review` round 5 PASS WITH NOTES, no findings, `qa/reports/20261109-121100-review-gD9u.md`):** Windows debug builds append the variable to the main window's WebView2 arguments themselves; the main window is built in `setup` from the same config. Checks (macOS arm64): `cargo test` 604 passed / 0 failed / 32 ignored (2 new in `webview.rs`), clippy `-D warnings` and fmt clean, `npm test` 566 passed / 0 failed / 13 skipped.
  - **Green (run 42681647727, on ab6c3d8):** every job passed. `webdriver (linux)`: `CSP PROBE (WebDriver): PASS, 9/9 checks` (WebKitGTK via `wry` 0.57; probe 34.1 s; job 2.3 min). `webdriver (windows)`: `PASS, 9/9 checks` (`webview2` 156.0.4314.58; probe 10.1 s; job 5.2 min). The required `test` jobs took 7.7 (Linux), 10.8 (Windows) and 10.6 (macOS) min, so the `webdriver` jobs add no wall-clock time to a PR.
  - **macOS launch check (debug build, release CSP, at ab6c3d8):** the app stayed up with exactly one on-screen window, "Queue", 900×640, and quit cleanly with no errors. No keystrokes were sent. Windows and Linux startup are proven by the `webdriver` jobs.
  - **Architect ruling (D-028, 2026-11-09):** the diagnostic commit is approved; up to two more diagnostic-only rounds on PR #141 are pre-approved if each edits only the Windows failure-path step(s) (plus STATUS), keeps the gating and the final `exit 1`, passes `codex-qa review` with no open P1/P2, actionlint and the contract test, and is reported to the architect after the push. Any fix (the probe step, the runner, the fetcher, the Linux job or the app) and a third diagnostic round come back for approval first.
- **For the owner:** remove Codex's test worktree with `! git worktree remove --force /var/folders/9n/d_r0cy3d3wd4gx1c3brwl7t00000gn/T//queue-qa-FPNg`; decide whether `webdriver (linux)`/`webdriver (windows)` become required checks once green.
- **Next bounded action:** the architect's squash approval for PR #141 once this handoff commit's CI is green; then close #133 and start #100 part 3 (D-036: a key per service kind, labelled with where it's sent).

## 2026-11-05
- **D-035 confirmed by the owner,** every standing ruling as written. The one-night rules are confirmed as history.
- **#86(c) decided (owner): record, don't pin** (D-035). #86 closes; (a) and (b) are merged.
- **#136 (filed and fixed, owner-approved), merged as 66ad8a3 (PR #137):** a Windows-only test flake. The `main` run for cc5758b (run 40540773856) failed although every test passed: `qa/tests/csp-43-qa.test.mjs`'s `after` hook hit `ENOTEMPTY` removing Vite's `deps_temp_*` from its temp `cacheDir`. Seen once; the next `main` run was green.
  - **Fix:** that hook and `qa/tests/row-ids-q7-85-qa.test.mjs`'s, the only two with a temp Vite cache, now call `rm` with `maxRetries: 10, retryDelay: 100`. The new `qa/tests/vite-cache-cleanup-136.test.mjs` fails if any QA test with a temp Vite cache removes it without retries; it was checked to fail against the old file.
  - **QA:** `test "#136"`: **PASS WITH NOTES**, no bugs (`qa/reports/20261105-104246-test-clrE.md`). Codex's 18 tests were added as `qa/tests/vite-cache-cleanup-136-qa.test.mjs`: they run both real teardown hooks with injected `ENOTEMPTY`/`EBUSY`/`EPERM`, check exhausted retries and a no-retries negative control, and prove the guard catches a missing option. Some fault-inject Node's internal `fs.rmdir`, so a Node upgrade could break them without any change here.
  - **Checks (macOS arm64):** `npm test` 532 passed, 0 failed, 13 skipped. Whether the retries fix the race on a real Windows runner can't be shown here; CI runs it on Windows.
- **Branch protection on `main` (owner-approved, applied by Claude):** ruleset "Protect main" (id 26633474, active, no bypass):
  - a pull request is required, with 0 approvals (the owner is the only human reviewer);
  - required checks: `verify-signatures`, `ffmpeg (macos)`, `ffmpeg (linux-windows)`, `test (linux)`, `test (macos)`, `test (windows)`; the branch need not be up to date with `main` first;
  - force-pushes and deleting `main` are blocked.
  - Repo settings: merged branches are deleted on GitHub automatically, and only squash merges are allowed. Local squash-merged branches still need `git branch -D`, which the owner runs.
  - Read back from the API after applying. PR #137 was the first merge under it: held as blocked until `test (windows)` passed.
- **Key fingerprints confirmed by the owner (2026-11-05)** against second sources (recorded in D-035), fetched by Claude and checked by eye by the owner:
  - **FFmpeg** `FCF986EA15E6E293A5644F10B4322F04D67658D8`: Debian's ffmpeg package (7:9.0.2-4, `debian/upstream/signing-key.asc`) carries the same key, an independent copy Debian uses to verify FFmpeg releases. ffmpeg.org's download page, keyserver.ubuntu.com and keys.openpgp.org also match.
  - **yt-dlp** `AC0CBBE6848D6A873464AF4E57CF65933B5A7581`: keys.openpgp.org shows it with the email-verified identity "Simon Sawicki (yt-dlp signing key) <contact@grub4k.xyz>"; Grub4K is a core yt-dlp maintainer who works on releases (`Maintainers.md`). `public.key` on yt-dlp's `master` and keyserver.ubuntu.com also match. No distribution carries this key and the maintainer's GitHub profile publishes none, so the email-verified identity is the independent link.
  - Fingerprints were computed without gpg, from each key's primary key packet.
- **D-034 confirmed by the owner** as built (#108's request shape by host). OpenAI reasoning models reached through OpenRouter stay an untested, untracked gap; a failure there falls back to rule-based names.
- **Merged:** this session's docs PR #138 as 0563652 (branch protection, fingerprints, #136); it was the first docs PR under the new ruleset.
- **Merged:** #139 (D-034 confirmed) as e6cb553.
- **The owner's inputs on six items (D-036):**
  - #100 part 3: a key per service kind, labelled with where it's sent.
  - #103: the 4B (default) and 2B; the 8B is dropped.
  - #104: exact tag phrases from a starter list Claude drafts, editable by each user in Settings.
  - #18: native-minimal, no accent color, an app icon of a dodo with a list.
  - #21: verified downloads into Queue's data folder, falling back to the bundled copy; the OpenPGP library needs approval.
  - #24: unsigned for now.
- **Next bounded action:** the owner's remaining list:
  - whether to start #133;
  - which of the now-unblocked items to build first: #100 part 3, #103, #104 (starter list first), #18 (icon first), #21.

## 2026-10-27
- **Merged:** #43's CSP, PR #118, as cc5758b. Rebased onto 9a95457 first, then CI passed on all three OSes. Claude merged it at the owner's request. Details are in #43's section below.
  - The owner checked it on macOS, in the dev app and in a debug build with the release CSP, where `qa/manual/csp-probe-43.js` passed 9/9.
  - The owner accepted one known limitation: with `TAURI_DEV_HOST` set, `devCsp` blocks Vite's HMR socket.
  - All five #43 QA reports are in `qa/reports/`. The `wt43` worktree and the `infra/43-csp` branch are removed.
- **Owner's preference:** Claude merges approved PRs. The owner only steps in when tooling blocks Claude. For example, the auto-mode classifier blocks Claude's `git push --force-with-lease`, branch deletes and `git worktree remove --force`, so the owner runs those with `!`.
- **Filed:** #133, automating native webview checks on Linux and Windows with `tauri-driver`, linked from #71. Its tooling needs the owner's approval before it's built.
- **#19 hand checks (owner):** paste with focus outside the URL field fills it, and Escape returns focus to it.
- **#19 arrows and Delete (owner, dev app on macOS at 882ed04):** pass. Every #19 shortcut has now been hand-checked on macOS; Windows and Linux are #71 (automation in #133).
  - Tab reaches rows; Up/Down move between them. Delete removes the focused row and focus moves to the next one. A downloading row can't be removed. Keys inside a row's name field edit the text. The ✕ tooltip shows `⌫`.
  - A quick double ⌫ removes two rows. A first report that it didn't work was the focus ring: the next row slides into the removed row's place, so the ring seems not to move. A key logger in Web Inspector showed each press handled and focus advancing row by row to the URL bar.
  - The owner kept focus moving down (to the next row) after a delete, rather than up.
- **Next bounded action:** the owner's remaining list:
  - branch protection on `main`;
  - confirm the two key fingerprints;
  - inputs for #86(c), #100 part 3, #103, #104, #18, #21 and #24;
  - whether to start #133.

## 2026-10-26 (the owner is back)
- **#19 hand check (owner):** ⌘/Ctrl+Enter starts Download all in the dev app. The other #19 shortcuts (paste routing, arrows and Delete on rows, Escape) haven't been reported yet.
- **Version bumps approved (owner):** Dependabot bumps are taken through the normal gates: green CI on all three OSes, a local `npm ci` with the build and `npm test`, a `codex-qa review`, then a squash merge. Toolchain and sidecar bumps (Rust, Node, the Tauri CLI, yt-dlp, ffmpeg, deno) still need the owner's approval first.
- **Merged:** #128, Dependabot's undici 8.11.2 → 8.12.3 (a dev dependency through jsdom; lockfile only), as 8ba8f9f.
  - CI passed on all three OSes.
  - Local checks on macOS: `npm ci`, the build, and `npm test` (465 passed, 0 failed, 13 skipped).
  - Review: **PASS WITH NOTES**, no findings (`qa/reports/20261026-100856-review-JboH.md`).
  - The lockfile also gained six optional bundled entries for `@tailwindcss/oxide-wasm32-wasi`, which install only on WASM targets.
- **Merged:** #131's fix for the `verify-signatures` timeouts, as 169a638 (PR #132); see its section below.
- **Next bounded action:** the rest of the morning list below (#118, the remaining #19 checks, D-035, branch protection, the key fingerprints, the owner's inputs).

## #131: verify-signatures downloads with curl (2026-10-26, the owner's pick): merged as 169a638 (PR #132)
- **Why:** CI's `verify-signatures` failed three times on PR #130 (run 40347332667) with a bare `fetch failed`, which skipped every later job. Reproduced locally with Node 24.21.0: Node's fetch caps connect + TLS at 10 s (`UND_ERR_CONNECT_TIMEOUT`), and ffmpeg.org took 9–21 s (curl measured TCP 1–7 s, then TLS about 14 s). The owner chose option 2: fix the download, not wait.
- **What changed:**
  - `scripts/fetch-sidecars.mjs --verify-signatures` downloads with `curl`, like `build-ffmpeg.sh`: argument array, no shell, `--proto =https --proto-redir =https`, `--retry 3`, `--connect-timeout 60`, `--max-time 120`. Errors carry the URL and curl's message; a missing curl says "curl is required for this mode". Other modes still use fetch.
  - `qa/tests/signature-44-qa.test.mjs` fakes curl instead of fetch, plus two tests for the flags and for a missing curl.
  - ARCHITECTURE and BACKLOG updated.
- **Checks:**
  - macOS arm64: `npm test` 495 passed, 0 failed, 13 skipped (the real-gpg cases; no gpg here). `git diff --check` clean.
  - Live, in a throwaway Linux container (`node:24.21.0`, curl 7.88.1, gpg; files streamed in with tar): `--verify-signatures` printed both VALIDSIGs against the real, slow ffmpeg.org in about 25 s.
  - Windows wasn't run; the job runs only on Linux CI.
- **QA:** `test "#131"` **PASS WITH NOTES** (`20261026-102946-test-PHn8`), no bugs. Its 13 tests were added as `qa/tests/signature-curl-131-qa.test.mjs` (timeouts, partial-file cleanup, subprocess errors, binary data, shell characters, other modes untouched). Its notes: live slow-server recovery and Windows/Linux runs were untested by Codex; the container run above covers Linux and the slow server.
- **CI on PR #132:** green on all three OSes; `verify-signatures` passed in 27 s against the same slow ffmpeg.org.

## Fourth run: final state (2026-10-24, about 02:00; code work ended early under the architect's 01:20 ruling)
- **Merged to `main` (each with green CI on all three OSes and a Codex review of PASS or PASS WITH NOTES on its final head):**
  - #114 docs (899ad4d).
  - #93 keyless API when the credential store can't be read (37dfd72).
  - #19 keyboard shortcuts (e9d0fdb).
  - #83 + #85 queue.json hardening (7ac5986); the one exception to the 3-round cap (D-035).
  - #100 parts 1–2 test hardening (e1c5dee).
  - #44 yt-dlp signature check (94e42e4).
  - #86(a) ffmpeg tarball signature (075598c).
  - #120 real-gpg tests (f2f7bb4).
  - #86(b) the build environment in the cache key (c2056a9).
  - #84 part, `persist` never writes with saving off (900e757).
  - #122 codex-qa closes Codex's stdin (c0a3fa5).
- **Closed:** #19, #44, #83, #85, #93, #120, #122. **Still open:** #84 (the command-level harness), #86 ((c), toolchain pinning, the owner's), #100 (part 3, the key slot, the owner's, and the larger CI test GGUF).
- **Held for the owner:** #43's CSP, PR #118 (draft). The worktree stays at `…/scratchpad/wt43`. (Merged 2026-10-27 as cc5758b; the worktree is removed.)
- **Signatures, proven in CI:** `verify-signatures` printed `VALIDSIG AC0CBBE6848D6A873464AF4E57CF65933B5A7581` for yt-dlp 2026.08.19 and `VALIDSIG FCF986EA15E6E293A5644F10B4322F04D67658D8` for the ffmpeg 9.0.2 tarball. `ffmpeg` and `test` need that job.
- **Incidents:**
  - **Codex launch hang:** two #86(a) gate runs hung for 25 minutes each, because Codex's stdin was an inherited open pipe. That's a launch defect, not a Codex failure (D-035). The fix is #122, merged.
  - **Windows gpg:** Git for Windows' MSYS `gpg` can't read Windows paths, so #120's real-gpg cases skip on Windows.
  - **Process slip:** #86(b)'s review round 2 ran while 2 tests were failing locally; Codex caught it, and it was fixed in round 3.
- **Known limitations shipped:**
  - #86(b)'s cache key misses mingw dependencies it doesn't record, such as binutils, when the image version and the recorded candidates stay the same.
  - #120's real-gpg cases don't run on Windows.
- **Evidence gap:** QA reports live in each branch's worktree (git-ignored), and the worktrees of merged branches were removed before tonight's "copy before removing" rule (D-035, 01:20). Of the 30 reports this file cites from tonight and yesterday, **27 are no longer on disk**: those for #105, #108, #109, the third-run reviews, #83+#85, #85, #93, #19, #100, #44, #86(a), #86(b) and #120. Every PR body still lists its verdicts and report names. The reports from #43, #84, #122 and the #114 docs PR were copied into `qa/reports/`.
- **Next bounded action:** the owner's morning list below. Nothing else is in flight. No new item starts without the owner, per the architect's 01:20 ruling.
- **For the owner (morning):**
  - **#43, PR #118:** click through the dev app on macOS with the CSP set (the release-build check is in the PR), then merge it yourself.
  - **Hand checks:**
    - #19: paste with focus outside the URL field; ⌘⏎ for Download all; arrows and Delete on rows; Escape back to the field.
    - #83 (optional): a `version: 2` queue.json is left untouched, and the warning shows.
  - **Confirm or revise D-035**, including the #83+#85 round-4 exception, the #44, #86 and #120 signature rulings, and the #122 ruling that touched the QA launcher.
  - **GitHub setting (yours):** `main` has no branch protection. Consider requiring `verify-signatures` and the three `test` jobs.
  - **Keys:** confirm yt-dlp's `AC0CBBE6848D6A873464AF4E57CF65933B5A7581` and FFmpeg's `FCF986EA15E6E293A5644F10B4322F04D67658D8`, each against a second source. Optionally, `brew install gnupg` to run `--verify-signatures` locally.
  - **Inputs only you can give:**
    - #86(c): toolchain pinning.
    - #100 part 3: one key slot.
    - #103: the model list.
    - #104: the tag list.
    - #18: the design direction.
    - #21: where the updated yt-dlp lives.
    - #24: the certificate.
  - **Housekeeping:**
    - Older scratchpad worktrees (wt17, wt25, wt30, …) are left for you.
    - `~/Developer/sandbox/queue-eval-33b/` and the `wtluna` worktree it builds from.
    - Colima is still running.
    - `caffeinate` runs until about 09:05.

## Fourth run: rulings and record (2026-10-23 21:00 → 2026-10-24 09:00, under D-028)
- **Owner's instruction (20:59):** "continue, you have until 0900 before i need to move again. let architect run the decisions until i prompt you tomorrow."
- The Mac is held awake with `caffeinate` until about 09:05, on AC power. Closing the lid still sleeps it.
- **Architect rulings (21:05; D-035 and D-028's fourth-run line):**
  - **Time rules:**
    - No new item after 06:00.
    - Stop coding at 07:30; last Codex run by 07:45.
    - Nothing merges after 08:30 unless its CI was already green and its squash pre-approved.
    - Handoff merged by 08:30; at rest by 09:00.
    - Every PR carries its own STATUS section.
    - At most 3 review rounds per item, then the item is parked.
    - Codex usage limits: D-029's pause rule. A reset that is unknown, more than 3 h away, or after 07:45 makes that gate the owner's; the handoff is then a draft PR.
  - **Order:**
    1. This docs PR.
    2. #83 and #85 together (queue.json hardening).
    3. #93 (keyless API when the credential store is unreachable).
    4. #19 (keyboard shortcuts).
    5. Optional, if started before 06:00: #100 parts 1–2 (tests only); #43 CSP, built but with its merge held for the owner; #44 (yt-dlp signature check).
  - **Deferred to a session with the owner:** #18, #20, #21, #22, #23, #103, #104. #24 is the owner's; #71 is the owner's hand checks.
  - **Pre-approved per item:** commit, push, draft PR, handoff commit, and the squash once `test` ×3 is green and the review passes (PASS or PASS WITH NOTES). Not #43's squash.
  - **P3s:** test suggestions, wording and documented limitations are pre-accepted. Not pre-accepted: P1s, P2s, and P3s touching keys or the credential store, URL checks, request bodies, file placement or overwrite safety, queue.json data loss, or the CSP. No `ci:bundle`. No live API calls or key use tonight.
- **Docs PR #114** merged as 899ad4d. Its review was PASS WITH NOTES (`20261023-210901-review-mZJE`); its one wording P3 ("#43 is built") is fixed in #83+#85's PR.
- **Next bounded action, as planned at 21:05 (superseded by the final state above).**
- **For the owner, as planned at 21:05 (superseded by the final list above):**
  - **Hand checks in the dev app:**
    - #19: paste with focus outside the URL field; ⌘⏎ for Download all; arrows and Delete on rows; Escape back to the field.
    - #83 (optional): set queue.json's `version` to 2 and relaunch. The queue starts empty, the warning shows, and the file is unchanged.
    - #43, if built: click through the dev app with the CSP set, then merge it yourself.
  - **Inputs only you can give:**
    - #104: the tag list.
    - #103: the model list.
    - #18: the design direction.
    - #100: one key slot.
    - #21: where the updated yt-dlp lives.
    - #24: the certificate.
  - **Confirm or revise:** D-035.

## #122: codex-qa closes Codex's stdin (fourth run): merged as c0a3fa5 (PR #127)
- **The architect's ruling (01:20, D-035):** #122 is the last code item tonight, then the handoff.
- **What changed:**
  - `scripts/codex-qa` runs `codex` with `</dev/null`. Under `set -m`, bash doesn't give a background job `/dev/null` as stdin, and `codex exec` reads a piped stdin to EOF, so a caller holding a pipe open hung two #86(a) gate runs for 25 minutes each.
  - `docs/QA.md` and `.claude/agents/codex-qa.md` each say, in one sentence, how to recognize that launch defect, which doesn't count as a Codex failure.
  - The fail-fast banner watchdog isn't built.
- **Test:** `qa/tests/codex-qa-stdin-122.test.mjs` runs the script with a fake `codex` while the caller holds stdin open. With the fix, the fake reads EOF (`read=1`) in about 0.15 s. Without it, the run waits 5 s on the pipe and the test fails. #69's watchdog tests still pass.
- **QA:** `test "#122"` **PASS WITH NOTES** (`20261024-012359-test-aJtz`), run through the changed script without the caller's `</dev/null`. Codex's banner appeared within 5 s, which is the live proof. Its one note, that QA.md's bullet had two sentences where the ruling said one, is fixed. Codex's 14 tests were added as `qa/tests/codex-qa-stdin-122-qa.test.mjs`, including a check that removing the redirect brings the hang back.

## #84 (part): `persist` never writes with saving off (fourth run): merged as 900e757 (PR #126); #84 stays open
- **What changed (tests only):** a unit test in `src-tauri/src/lib.rs` builds a `QueueFile` with `path: None`, as startup does for a newer-format `queue.json` (D-035), adds rows, and calls `persist` several times with a writer that panics. Nothing is written, no event is emitted, and the warning stays. The writable case was already covered.
- **Not done (#84 stays open):** the startup-level check that a newer-format load sets `path: None`, and the `settings_set_api` save-failure test. Both need a command-level harness (D-035).
- **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test --locked` 601 passed, 0 failed, 32 ignored. With saving switched on, the new test fails (the panic), so it guards the case.
- **QA:** `test "#84"` **PASS WITH NOTES** (`20261024-005231-test-feW3`), no bugs. Its one extra unit test was added: 602 passed.

## #86(b): the ffmpeg build environment in the cache key (fourth run): merged as c2056a9 (PR #125); #86 stays open for (c)
- **What changed:**
  - The `ffmpeg` job's new first step, "Record the build environment", writes `build-env.txt`: the runner image (`ImageOS`, `ImageVersion`), which covers the linker and libraries the probes miss; then, on macOS, `xcodebuild -version`, the SDK and clang; on Linux, the candidate versions of mingw-w64, gcc-mingw-w64-x86-64, libz-mingw-w64-dev and zlib1g-dev, plus gcc; on both, make. It runs under `set -euo pipefail`, so a failing probe stops the step.
  - The cache key adds `hashFiles('build-env.txt')`.
  - The file is uploaded as `out/build-env-<key>.txt`, beside the target folders, which is where `test` and `bundle` copy from.
  - Pinning the toolchain is #86(c), the owner's call; #86 stays open for it.
- **Checks (macOS arm64):** `ci.test.mjs` has a new test for the step's place, the key and the artifact path. The step itself runs first in this PR's CI, where the new key forces one ffmpeg rebuild (about 3.5 min).
- **QA:** `test "#86"`: **FAIL** (`20261024-003455-test-23gJ`). A failing `xcrun` inside `echo "SDK $(…)"` was swallowed. Fixed with `pipefail` and the SDK read into a variable. Codex's 23 tests were added as `qa/tests/build-env-86b-qa.test.mjs`.
- **Review round 1:** PASS WITH NOTES (`20261024-003941-review-BtL6`). P3: the probes didn't cover the whole toolchain, such as the linker, so the docs overclaimed. Fixed by recording the runner image's version, so the claim now holds. Two test suggestions weren't added: a macOS `make` failure, and changing each Linux candidate.
- **Review round 2:** **FAIL** (`20261024-004211-review-jdlK`, P2). Codex's harness still expected the record without the new image line, and the round was run with those 2 tests failing locally. Fixed: the fixtures set `ImageOS`/`ImageVersion` and expect the line, and two new tests check that changing either one changes the digest.

## #120: real-gpg tests for the signature check (fourth run): merged as f2f7bb4 (PR #124)
- **What changed (tests only):**
  - `qa/fixtures/signatures/yt-dlp-2026.08.19/` holds yt-dlp's own `SHA2-256SUMS` and `SHA2-256SUMS.sig`, marked binary in `.gitattributes` so git never changes their bytes.
  - `qa/tests/signature-gpg-120.test.mjs` exercises the shared `verifyDetached` with real gpg:
    - the real signature passes with the pinned key;
    - a flipped byte in the sums fails;
    - a flipped byte in the signature fails;
    - a throwaway key's signature fails against the pinned key;
    - the throwaway key in the committed key's place fails at import;
    - the throwaway key's own fingerprint doesn't adopt the real signature.
  - The throwaway key is generated at test time, so no private key is committed and nothing uses the network.
  - A gpg-free test checks that the fixture sums pair every pinned asset, so a pin bump without a fixture refresh fails on every OS.
  - The gpg cases skip on this Mac (no gpg) and on Windows, where Git's MSYS gpg can't read Windows paths. ffmpeg failure cases aren't built: the tarball is 10 MB and the helper is shared.
- **Checks:** on macOS arm64, 1 passed and 6 skipped. In a throwaway Linux container (`node:24.21.0`, gpg 2.2.40, files streamed in with tar, nothing installed on the Mac), all 7 passed. CI's Linux and macOS `test` jobs run them too.
- **QA:** `test "#120"`: **FAIL** (`20261024-002749-test-kEl6`), a harness bug. The gpg probe ignored a non-zero exit, so a broken gpg ran the cases instead of skipping them. Fixed: the probe needs exit 0. Codex's 10 tests were added as `qa/tests/signature-gpg-120-qa.test.mjs`.
- **Review:** PASS WITH NOTES (`20261024-003214-review-kyLH`), no findings.
- **CI on 475bae1:** Linux and macOS ran the real-gpg cases and passed. **Windows failed:** Git for Windows' MSYS `gpg` passes the probe but can't read Windows paths, so an import finds no key. Fixed: both files skip on Windows explicitly, with the reason. The signature mode itself only runs in CI's Linux job.

## #86(a): ffmpeg tarball signature (fourth run): merged as 075598c (PR #123); #86 stays open for (b) and (c)
- **The architect's extension (22:50, D-035):** after #44, the order is #86(a) → #120 → #86(b) (optional) → a `persist` no-write test (optional). #18, #20–#23, #103, #104, #84's harness, #97 and #100 part 3 stay deferred, with the reasons in D-035.
- **What changed:**
  - FFmpeg's release key is committed at `scripts/keys/ffmpeg-release.asc`, byte for byte as ffmpeg.org serves it. Its fingerprint, `FCF986EA15E6E293A5644F10B4322F04D67658D8`, was read from ffmpeg.org's download page; it matches the primary key packet computed locally, and the key has one signing subkey.
  - The gpg steps moved into `scripts/lib/gpg.mjs` (`verifyDetached`), which yt-dlp's check and the new ffmpeg check share.
  - The mode is now `--verify-signatures`. It runs yt-dlp's check as before, then downloads the pinned tarball, checks its sha256 against the pin, downloads `<url>.asc` and verifies it.
  - The CI job is renamed `verify-signatures`, and now `ffmpeg` needs it too.
- **Checks (macOS arm64; no gpg here):**
  - The real tarball's sha256 matches the pin, and its `.asc` is an armored signature.
  - 52 signature, CI and sidecar tests pass, including 6 new ffmpeg failure cases in the #44 QA harness: a tarball that isn't the pinned one, a rejected signature, another key's signature, a wrong import, a download error, and missing config.
  - The real-gpg success path for ffmpeg runs first in this PR's CI.
- **QA launch hangs (D-035, 00:05):** the first two `test` runs (`20261023-230758-test-2m4T`, `…233306-test-Wkye`) hung for 25 minutes each before Codex started, because its stdin was an open pipe. That's a launch defect, not a Codex failure. The gate was re-run with `</dev/null` (`20261024-000135-test-ILae`), and the script fix is #122. #122 has merged, so the script closes stdin itself.
- **QA:** `test "#86"` **PASS WITH NOTES** (`20261024-000135-test-ILae`), no bugs. Its 14 tests were added: `qa/tests/ffmpeg-key-86-qa.test.mjs`, an independent fingerprint check of the committed key, and more cases in `qa/tests/signature-44-qa.test.mjs`. The focused signature and CI set is 66 passed, 0 failed.
- **Review round 1:** PASS WITH NOTES (`20261024-000546-review-zt2h`). Its P3, a blank line at the end of `ci.test.mjs` that fails `git diff --check`, is fixed. Its real-gpg suggestions are #120's.

## #44: yt-dlp signature check (fourth run): merged as 94e42e4 (PR #121)
- **What changed (D-035, the architect's #44 ruling):**
  - `node scripts/fetch-sidecars.mjs --verify-ytdlp-signature` downloads the pinned version's `SHA2-256SUMS` and `.sig` and verifies them with gpg, in a throwaway home, against upstream's key committed at `scripts/keys/yt-dlp.asc`.
  - The key's fingerprint, `AC0CBBE6848D6A873464AF4E57CF65933B5A7581`, and its source commit are pinned in `sidecars.json`.
  - A pass needs three things: gpg exits 0, `VALIDSIG`'s primary key is the pinned fingerprint, and a signed line pairs every pinned asset name with its pinned sha256.
  - CI runs it in its own `verify-ytdlp` job, which every `test` job needs, so no OS runs the pinned yt-dlp before its signed sums are checked. No other mode calls gpg, and the mode fails before downloading when gpg is missing.
- **Checks (macOS arm64; no gpg here, so the success path runs only in CI on Linux):**
  - The fingerprint was computed locally from the key packet (`AC0C…7581`), and a key with it is on keys.openpgp.org.
  - The real `SHA2-256SUMS` for 2026.08.19 pairs all 3 pinned assets.
  - With no gpg on `PATH`, the mode fails with "gpg is required" before downloading.
  - `npm test` 408 passed, 0 failed.
- **QA:** `test "#44"`: **FAIL** (`20261023-221425-test-yGn2`). Two targets pinning the same file name to different hashes had only the first pin checked. Fixed: one check per name and hash. Also fixed: two existing fixtures that run a copy of the script failed on its new import; the module now loads only in its mode. Codex's 25 tests were added as `qa/tests/signature-44-qa.test.mjs`.
- **Review round 1:** **FAIL** (`20261023-222305-review-Kc2w`, P2). The step ran after `--check`, which executes yt-dlp, and the Windows and macOS jobs didn't wait for it. Architect's ruling (22:30): a dedicated `verify-ytdlp` job that downloads only the sums and executes nothing, with `test: needs: [ffmpeg, verify-ytdlp]`. Codex's real-gpg negative fixtures are a P3 follow-up, #120. `main` has no branch protection, so merging only on green CI is what holds this (D-028). Requiring these checks on `main` is the owner's setting.
- **CI proof (run 40058742141 on 05dbe47):** `verify-ytdlp` printed `VALIDSIG AC0CBBE6848D6A873464AF4E57CF65933B5A7581: yt-dlp 2026.08.19's signed sums pair every pinned asset with its sha256 (3 assets)`. This first real-gpg run confirms the locally computed fingerprint independently. `test` was green on all three OSes.
- **For the owner:** confirm the key fingerprint against a second source. Optionally, `brew install gnupg` to run the mode locally.
## #100 parts 1–2: test hardening (fourth run): merged as e1c5dee (PR #119); #100 stays open
- **What changed (tests only):**
  - `tests/support/accept.rs` has `accept` (panics) and `accept_until` (gives up quietly) with one 10 s deadline. Every single-shot loopback fixture uses one of them, across 11 test files.
  - New `tests/api_followups_n8_100.rs`: a kind switched mid-job never sends the stale job, and the next one goes to Anthropic. An Anthropic failure then a success tags the rows `rules` then `AI`.
  - Not done: the failed-save-during-kind-change test needs the command layer (#84). Part 3, one key slot, is the owner's.
- **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test --locked` 583 passed, 0 failed, 32 ignored, before `main` came in.
- **QA:** `test "#100"`: **FAIL** (`20261023-215549-test-tLBN`). Three QA fixtures still had their own 15 s accept loops, plus two more at 10 s and 5 s. Fixed: all of them use the shared helper. Codex's tests were added as `tests/accept_100_qa.rs`, `tests/api_followups_n8_100_qa.rs` and a regression in `tests/api_n8_32_qa.rs`.

## #19: keyboard shortcuts (fourth run): merged as e9d0fdb (PR #116)
- **What changed (D-035):**
  - A paste outside any text field goes to the URL bar: one line fills it and focuses it (Enter adds), and several lines add rows (Q8).
  - ⌘/Ctrl+Enter is Download all whenever the button is enabled. It saves a name being edited first, it's ignored while Settings is open or during IME input, and the URL bar's Enter doesn't also add.
  - Rows are focusable. Up/Down move between them. Delete or Backspace removes a focused row that isn't downloading or processing; focus then goes to the next row, else the previous one, else the URL bar, skipping rows still being removed. Escape returns to the URL bar. Keys inside a row's fields and buttons are left alone.
  - Focus starts in the URL bar. The Download all and ✕ tooltips name their shortcuts per OS: `⌘↩` / `⌫` on macOS, `Ctrl+Enter` / `Delete` elsewhere.
  - No Rust change and no new dependency. The focused row's look is a plain `focus-visible` ring; #18 will restyle it.
- **Checks (macOS arm64):** `tsc`, `npm run build`, `npm test` 369 passed, 0 failed, including 10 new tests in `qa/tests/shortcuts-19.test.mjs`. The real webview's paste routing is an owner hand check.
- **QA:** `test "#19"`: **FAIL** (`20261023-213458-test-oV5F`), with two bugs, both fixed:
  - An IME Enter (`keyCode` 229 without `isComposing`) started Download all.
  - Two quick Deletes could move focus to a row already being removed, so focus fell to the page.
  - Its 33 tests were added as `qa/tests/shortcuts-19-qa.test.mjs`; the 6 that failed pass now.
- **Review round 1:** **FAIL** (`20261023-214533-review-7VKD`). P2: the arrow keys could land on a row still being removed. P3: a row whose removal failed stayed marked as leaving. Both fixed: the arrows skip leaving rows too, and the mark clears when the removal settles. Two tests were added. After the fix, on top of `main` with #93: `npm test` 377 passed, 0 failed.

## #43: Content Security Policy (fourth run; checked by the owner and merged 2026-10-27 as cc5758b, PR #118)
- **What changed:** `tauri.conf.json` sets `app.security.csp`:
  - `script-src` and `style-src` are `'self'` only, with no inline code and no eval.
  - `img-src 'self' https: data:`, so thumbnails from any https site load. Thumbnails served over plain http are blocked on purpose.
  - `connect-src ipc: http://ipc.localhost`: the IPC origins on macOS/Linux and on Windows.
  - `object-src`, `base-uri` and `frame-ancestors` are `'none'`; `form-action` is `'self'`.
  - `devCsp` adds `http://localhost:1420`, `ws://localhost:1420` and inline scripts and styles for Vite's dev server.
- **Checks (macOS arm64):** `npm run build`; the built `dist/index.html` loads only external script and CSS files (no inline code, no eval). `npm test` passes, with 3 new tests in `qa/tests/csp-43.test.mjs` and Codex's 7 in `qa/tests/csp-43-qa.test.mjs`.
- **QA:** `test "#43"` **PASS WITH NOTES** (`20261023-220634-test-Cixk`), no bugs. Native enforcement in the real webviews is untested.
- **For the owner:** run `npm run tauri dev`. The dev app uses `devCsp`; the release CSP applies to `npm run tauri build`. Check thumbnails, Settings, Test connection and a download, then merge. Windows and Linux go to #71.
- **Owner's dev-app check (2026-10-27, macOS, rebased onto 9a95457):** thumbnails load; every Settings control works, including switching naming providers and Test connection; a download shows progress, cancels, and finishes. #19 in the same session: a paste with focus outside the URL field fills it, and Escape returns focus to it. Arrows and Delete on rows weren't reported. That session ran `devCsp`.
- **Release CSP in the real macOS webview (2026-10-27):** a debug build with the frontend embedded (`npm run tauri build -- --debug --no-bundle`) gets the release `csp` and has Web Inspector on. `qa/manual/csp-probe-43.js`, pasted into its console by the owner, passed 9/9: an inline script, `eval`, `new Function`, a remote script, a fetch to another origin, an inline `<style>` and an `http` thumbnail were blocked, each with WebKit's own "Refused to…" error; an `https` i.ytimg.com thumbnail loaded and `invoke("queue_list")` worked. The owner then used that build: downloads ran, and ⌘V/Ctrl+V paste worked. Windows and Linux stay with #71; automating them with `tauri-driver` is a follow-up item.
- **Review after the rebase:** PASS WITH NOTES (`20261027-103514-review-FOBq`). Its one P3, accepted by the owner as a known limitation: with `TAURI_DEV_HOST` set, Vite moves HMR to `ws://<host>:1421`, which `devCsp` doesn't allow, so hot reload is blocked. It doesn't affect the release CSP or a plain `npm run tauri dev`, and Queue is desktop-only. Two tests in `qa/tests/csp-43.test.mjs` cover the HMR socket with the variable unset (allowed) and set (the known block).
- **Review round 2:** PASS WITH NOTES (`20261027-110504-review-mlxV`). P3: the probe counted any network failure as a block, so a remote script, fetch or `http` image that failed for another reason passed. Fixed: those three checks need a matching CSP violation, and anything else is "inconclusive". `qa/tests/csp-probe-43.test.mjs` runs the probe in a vm with a fake page (6 tests); its inconclusive case fails on the earlier probe. The owner's 9/9 run used the earlier probe, but WebKit logged its own "Refused to…" CSP error for each of those three, so that result stands.

## #93: keyless API when the credential store can't be read (fourth run): merged as 37dfd72 (PR #115)
- **What changed (D-035):**
  - `ai::api_endpoint`: an unreadable credential store means no key for an OpenAI-compatible service, which is still asked; a service that needs a key answers 401, the Fallback tag. Anthropic still gets `StoreUnreachable` and nothing is sent.
  - `NamingStatus` has a new `store_unreachable` flag. Settings → API says "Couldn't reach your system's credential store, so the service is asked without a key."
  - Test connection reads the store once, sends keyless, and appends "Couldn't reach your system's credential store. No key was sent."
- **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test --locked` 576 passed, 0 failed, 32 ignored; `tsc`, `npm run build`, `npm test` 332 passed, 0 failed. The real case, Linux without a Secret Service, can't be checked on a Mac.
- **QA:** `test "#93"`: **FAIL** (`20261023-211902-test-JOmV`). Test connection read the store a second time, so a store that failed and then recovered sent a keyless request whose result didn't say so. Fixed: it reads the store once (`api_endpoint_with`). Its tests were added as `tests/api_keyless_n8_93_qa.rs` (9) and `qa/tests/api-keyless-n8-93-qa.test.mjs` (4); the failing one passes now.
  - Review: **PASS WITH NOTES** (`20261023-212858-review-WbaB`), no defects. Its P3 (the updated `api_n8_32` test could hang if a request were never sent) is a pre-accepted test note, left for #100's bounded `accept()`. Its two test suggestions weren't added: a 401 then a success across two rows, and a store-read count.

## #83 + #85: queue.json hardening (fourth run): merged as 7ac5986 (PR #117)
- **#83:** a `queue.json` with a `version` that isn't exactly the integer 1 (of any size or type) comes from a newer Queue. `load_checked` returns `Saving::Newer`: the queue starts empty, saving is off, and the window says "The saved list is from a newer version of Queue, so it isn't shown and changes made now won't be saved. The file is untouched." The file is never moved aside or written. A file with no `version`, or that isn't JSON, is still damaged and is set aside (D-025).
- **#85:** `queue::MAX_ID` = 2^53 − 1. Saved rows above it are dropped, and `add` at the limit fails with D-025's message.
- **Checks (macOS arm64, on top of `main` with #93):** fmt, clippy `-D warnings`, `cargo test --locked` 593 passed, 0 failed, 32 ignored; `tsc`, `npm run build`, `npm test` (count in the PR).
- **QA:**
  - `test "#85"`: PASS WITH NOTES (`20261023-211326-test-oen4`), no bugs. Its tests were added as `tests/row_ids_q7_85_qa.rs` (7) and `qa/tests/row-ids-q7-85-qa.test.mjs` (3).
  - `test "#83 and #85"`: **FAIL** (`20261023-211319-test-Fpy9`). A `version` above `u32::MAX` failed to parse, so the file was treated as damaged and moved aside. Fixed: any numeric `version` other than 1 counts as another format. Its tests were added as `tests/queue_version_ids_q7_83_85_qa.rs` (8; the 2 that failed pass now) and `qa/tests/queue-version-ids-q7-83-85-qa.test.mjs` (2).
  - Review round 1: **FAIL** (`20261023-212422-review-6Kcd`, P2). A `1e400` or 400-digit version is out of the JSON number parser's range, so the file was still set aside. Fixed: any `version` that isn't exactly the integer 1, of any size or type, is another format. Tests cover `4294967296`, `1e400`, 400 digits, `"1"`, `null` and `1.5` (all kept as they are) and a missing `version` (still set aside).
  - Review round 2: **FAIL** (`20261023-212854-review-46tW`, P2). serde reads a struct from a JSON array, so `[2, []]` loaded as version 2, and the file could be saved over. Fixed: `from_json` accepts only a JSON object and checks `version` after parsing. An array is damaged and is set aside, byte for byte (tested with `[2,[]]` and `[1,[]]`). Not added: the round's suggested test that the app never writes after a newer-format load (that path is `QueueFile.path = None`).
  - Review round 3: **FAIL** (`20261023-213437-review-fhp7`). P2: round 2's generic JSON value merged duplicate keys, so `"items":[rows],"items":[]` loaded empty and could be saved over. P3: `[2]` read as a newer format.
  - **The architect's exception (21:50, D-035):** a fourth review round, because this was an overwrite path and the fix removes code instead of adding to it. Round 4 is final; if it fails, the item is parked for the owner. No fifth round for any item tonight.
  - **Round-4 fix:** `is_object` (the first byte after JSON whitespace is `{`) gates both the version probe and `from_json`, which deserializes straight into the struct again, so serde refuses duplicate keys, and then checks `version`. The generic-value step is gone. New tests, each set aside with every byte kept: duplicate `items`, duplicate `version` (`1,1` and `1,2`), a duplicate `id` in a row, `[2]`, `[null]`, `[{}]`, and a byte order mark. Leading whitespace before a newer format still leaves it untouched.

## Third run (2026-10-23, 13:31–16:00, under D-028)
- **Owner's instruction (13:31):** "have Architect take over and continue as far as you can get till 1600." The `gpt-6-luna` key may go a little past 10,000 requests.
- **Architect rulings (13:40):**
  - Time rules: no new item after 14:45, stop coding at 15:20, handoff pushed by 15:45, at rest by 16:00.
  - Order: #108 → #109 → #105. #104 is deferred: it needs the owner's list of tags.
  - #108's design is by host (D-034); a retry or one shape for every host was refused.
  - Each item is pre-approved: commit, push, draft PR, handoff commit, and the squash once `test` ×3 is green and the Codex review passes.
  - P3s that are test suggestions, wording or documented limitations are pre-accepted. P1s, P2s, and P3s touching keys, URL checks or a non-OpenAI body are not.
  - No `ci:bundle`.
- **#108 (branch `naming/108-openai-shape`):** `ai::chat_body` picks the body by host (D-034). Docs: ARCHITECTURE, BACKLOG, D-034.
- **#108 checks (macOS arm64):**
  - fmt, clippy `-D warnings`, `cargo test --locked`: 550 passed, 0 failed, 32 ignored. That includes 2 new unit tests and the existing wire check (`ai_n9_33.rs:103`, `temperature: 0` on loopback).
  - Live `ai::ask` against api.openai.com / `gpt-6-luna`: `Ok("Me at the zoo")`.
  - The runner with `gpt-6-luna` on the held-out 100: 0 errors, 100% valid JSON, 61%.
  - The runner with the 4B: 66/100, unchanged.
  - `QUEUE_QA_REAL_LLAMA`: the 4B loads in 1.2 s and answers in 0.5 s.
  - QA `test "#108"`: **PASS WITH NOTES** (`20261023-134024-test-Cm1t`), no production bug. Its 7 tests were added as `tests/api_reasoning_n8_108_qa.rs` (7 passed): host selection, the other hosts' request, the wire, reasoning response fields, sanitizing, invalid answers and timeout fallback. Its one note (D-034 not recorded) came from a snapshot taken before the docs were written.
  - The key was read from the Keychain into the environment at run time; it never went into a file or log. About 200 more Luna requests, roughly 900 in total.
## Third run: where it stands
- **Merged:**
  - #108 as 3d20792 (PR #111; CI 40006369282 green on a1220c8; live evidence posted on #108).
  - #109 as 5f3ce79 (PR #112). `main` was merged into its branch for docs conflicts; it got a fresh review, `20261023-140219-review-wmHz`, PASS WITH NOTES, and CI 40008228295 was green on 967ba0f.
  - #105 as 26a4bea (PR #113; review round 2 `20261023-142524-review-3dsc` PASS WITH NOTES; CI 40011501608 green on 74c480c).
- **The run ended early:** the Mac slept at about 14:50 and dropped the network, after #113 had merged but before this STATUS was updated. The fourth run fixes it.
- **Accepted P3s (architect's pre-acceptance of test-quality notes):**
  - #108: a QA fallback case falls back through script loss, not the extra field.
  - Codex's test suggestions for #108, #109 and #105 are listed in each PR and weren't added: a wire test of the OpenAI body, a cleared-URL retry, a native restart check.
- **Next bounded action:** superseded by the fourth run below.
- **For the owner:**
  - Hand checks in the dev app:
    - API with `https://api.openai.com/v1` and `gpt-6-luna`: Test connection succeeds and a real row gets a name.
    - With nothing saved, Base URL shows the default as real text.
    - Keychain Access still shows only `dev.mcclease.queue` / `api-key`.
  - **Spend:** about 200 more `gpt-6-luna` requests this run, about 900 in total.
  - **Possible tuning (not built, your call):** `reasoning_effort: "low"` or `"none"` might cut OpenAI latency and cost.

## #109 (third run, 2026-10-23): merged as 5f3ce79 (PR #112)
- **What changed:** with nothing saved, Settings → AI naming → API fills the service's default base URL in as a real value, and the placeholder is gone. The filled-in default alone isn't an unsaved change; typing a model enables Save, which stores both. A saved URL is never replaced. The key-prefix suggestion isn't built (architect).
- **Checks (macOS arm64):** `tsc`, `npm run build`, `npm test` 314 passed, 0 failed, including 2 new tests in `qa/tests/api-n8-32.test.mjs`.
- **QA:** `test "#109"` **PASS WITH NOTES** (`20261023-134939-test-pjPN`), no bugs. Its 12 tests were added as `qa/tests/api-base-url-109-qa.test.mjs` (12 passed): defaults for both services, custom URLs, key-first saves, retries, switching services, reopening.
## #105 (third run, 2026-10-23): merged as 26a4bea (PR #113)
- **What changed:** `ai::parse` strips a media extension both before the dash conversion and after it, with a re-sanitize each time. The issue's boundary answer (`"é"×50 + " - " + "a"×91 + ".mp4XY"`, 200 bytes) no longer ends in `.mp4`.
- **Tests:** the boundary case (it fails on the old order and passes on the new), and `Artist - Title` / `Artist – Title` name alike yet download to distinct files through `download::place_unique`.
- **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test --locked` on top of `main` with #108 and #109: 566 passed, 0 failed, 32 ignored, including Codex's 8. The 4B on the held-out 100: 66/100, unchanged, 100% valid JSON.
- **Review round 1:** PASS WITH NOTES (`20261023-141955-review-W1CX`), with a P3 regression. Moving the strip after the dash let an extension the first sanitize had exposed be cut to `.m` (`name.m.webm`). It wasn't pre-accepted, so it was fixed by stripping before the dash as well. Codex's two cases were added as tests; they fail on the round-1 code and pass now. After the fix: `cargo test --locked` 566 passed, 0 failed, and the 4B on the held-out 100 still scores 66/100.
- **QA:** `test "#105"` **PASS WITH NOTES** (`20261023-135834-test-9K4r`), no bugs. Its 8 tests were added as `tests/ai_extension_n9_105_qa.rs` (8 passed): extension boundaries, Unicode, reserved names, validation, fallback, and collisions.

## #33 and M4 close (2026-10-22 evening, owner present)
- **Comparison with a cloud model:** the owner's `gpt-6-luna` key, with up to 10,000 runs approved. 58% exact and 70% ignoring case on the held-out 100, against the 4B's 66%. A "keep the title's own wording" prompt helped on the training titles but not on the held-out set, and it halved the 4B's score, so the shipping prompt stays. About 700 requests used. Details are in D-033.
- **Owner's decision:** the target should be about 66%, not 90%. Restated to 65% on the owner's set (D-033). #33 and M4 close.
- **Changes:**
  - `tests/naming_eval_33.rs`: asserts 65% and takes `QUEUE_EVAL_SET`.
  - PRD §9's target line.
  - BACKLOG's #33 row.
  - D-033.
- **Filed:** #108 (P1, M5), OpenAI reasoning models answer 400 to `max_tokens` and `temperature`. #109 (P2, M5), the empty Base URL looks filled in (its placeholder).
- **Checks (macOS arm64):**
  - The in-repo runner against the real 4B on the owner's held-out 100 (`QUEUE_EVAL_SET`): 66/100, passes, 100% valid JSON, warm p50 0.6 s, p95 1.1 s.
  - fmt, clippy `-D warnings`, and `cargo test --locked`: 548 passed, 0 failed, 32 ignored.
  - The QA boundary tests in `naming_eval_33_qa.rs` moved to 65%: on the 54-title seed, 36 correct passes and 35 fails. A fixture run ignores the developer's `QUEUE_EVAL_SET`.
  - Any set the runner scores is checked first: not empty, unique titles, labels Queue can produce. All 300 of the owner's labels pass.
- **QA:** review round 1 PASS WITH NOTES (`20261023-083420-review-efDT`; 3 P3s, fixed). Round 2 FAIL (`…083650-review-u0lw`; the QA boundary tests still expected 90%, fixed).
- **Next bounded action:** squash-merge this docs PR once `test` ×3 is green, then close #33 and the M4 milestone. M5 starts with the owner's choice of item; #108 is the P1.
- **Still the owner's:**
  - The CPU-only Windows/Linux runs of both models (M5).
  - The dev-app hand checks (#31, #30(b), #91 Test connection, the en dash).
  - #100's key slot.
  - Deleting `~/Developer/sandbox/queue-eval-33b/` when done.

## Owner confirmations (2026-10-22 afternoon, owner present)
- **Decided (D-032):**
  - Keep the 4B as the default for now. **D-016 confirmed**, including #30(b)'s runtime flags.
  - **D-029 confirmed**: every architect bullet.
  - **PRD Q5's lifecycle** is confirmed as built.
  - **#104:** option (a), a narrow allow-list of known tags (M5).
  - **Post-PASS test-only-fix proposal:** rejected. Every change after a PASS still gets a fresh review.
  - **`scripts/codex-qa`'s exit code:** fix it.
- **The codex-qa fix:** the script already exited 3 on an empty report, as reproduced with a fake `codex` on PATH. The exit 0s came from callers piping it through `| tail` or running `; echo` after it. Changes:
  - The script's last line is now `codex-qa exit: <status>`.
  - `.claude/agents/codex-qa.md` runs the script unpiped and reads that line.
  - `docs/QA.md` says both.
- **Checks (macOS arm64):**
  - `bash -n`.
  - A fake `codex` that writes nothing: exit 3, and `codex-qa exit: 3` shows through `| tail`, where the pipe itself returned 0.
  - A fake `codex` that writes a report: `codex-qa exit: 0`.
  - The usage text is unchanged.
- **Still the owner's:**
  - The CPU-only Windows/Linux runs.
  - The dev-app hand checks (#31, #30(b), #91, the en dash).
  - #100's key slot.
  - Deleting the sandbox folder.
- **Next bounded action:** the docs PR for these confirmations merges once `test` ×3 is green. Then wait for the owner on #33. #104's allow-list is the next code item when it's scheduled.

## #33(b) first results (2026-10-22; owner present in the morning, then at work with decisions routed to the architect under D-028)
- **The eval set (outside the repo, by the owner's choice):** 300 links from the owner's CSV, collected with #102's tool into `~/Developer/sandbox/queue-eval-33b/` (63% non-English). Names were suggested by the 4B and reviewed by Claude against the style rules. **The owner approved every changed English row,** capitalized 7 lowercase names, and couldn't judge the non-English rows, which are Claude-reviewed only. 100 items are held out for measurement and were never used for tuning. The 54-title seed stays in the repo (owner).
- **What was tried (held-out 100 unless noted; owner's Mac, macOS arm64, Metal, full prompt):**
  - Before: 4B ~56%, 2B ~12% (on all 300).
  - **Dash fix** (this PR): 4B 66%, 2B 28%.
  - Prompt rewrites (3 versions, training 200): no gain; the original prompt is kept.
  - Advertising stripping in the cleanup: 4B 71%, 2B 34%, but **parked as #104** by the architect after six Codex rounds kept finding cases where it deletes content (branch `naming/33b-prompt-dash` @ baa2df6).
  - Qwen3 8B (5 GB): 45%, slower. **Rejected.**
- **Owner decisions (2026-10-22):**
  - Dash fix: yes.
  - Advertising stripping: yes, then parked by the architect.
  - No eval sets in the repo, except the 54-title seed.
  - A model picker in Settings later: #103 (M5).
  - Long term the owner expects to use their own OpenAI key through the OpenAI-compatible provider.
  - Route decisions to the architect and pause only for what it can't decide.
  - "go" to one review round beyond the architect's cap (round 7).
- **PR #106 (dash fix), branch `naming/33b-dash`:** `ai::parse` turns a model's spaced hyphen into an en dash and re-sanitizes, so the name stays within 200 bytes before the checks. Tests: 3 dash cases and 2 byte-limit cases. Checks (macOS arm64): fmt, clippy `-D warnings`, `cargo test` 548 passed / 0 failed / 32 ignored, `npm test` 312/312.
- **QA (reports in each worktree's `qa/reports/`):**
  - Stripping (`wtprompt`): test pass `20261022-113101-test-BQ5P` FAIL, its 11 tests applied on the parked branch; review rounds 1–5 FAIL (`…114743-aESB`, `…115844-5Mwu`, `…121021-fA1b`, `…122926-MYKu`, `…124111-FQQN`).
  - Dash fix (`wtdash`): round 6 FAIL (`…124926-review-WLVn`, the byte limit; fixed), round 7 **PASS WITH NOTES** (`…125747-review-RJr0`). **Accepted P3: #105** (a double extension at exactly the byte limit).
- **Architect rulings (D-028):**
  - Dropped hashtags from the stripping, then parked the stripping as #104.
  - Capped the item at six review rounds; the owner allowed a seventh.
  - Accepted #105 as a P3.
  - Approved #106's commit, PR and this handoff; the squash is pre-approved on green `test` ×3. If CI fails and the fix is code, it holds for the owner.
- **Next bounded action:** squash-merge PR #106 once `test` ×3 is green on its head (pre-approved). Then #33 waits on the owner.
- **For the owner:**
  1. **#33's target is ≥90% accepted unedited; the held-out result is 66% (4B) / 28% (2B).** Decide: keep the 4B and restate the target, tune against your labelled set, or choose a different model via #103. D-016 stays provisional until then.
  2. **#33(b)** still owes the CPU-only Windows/Linux runs of both pinned models with the full prompt.
  3. **#104:** choose (a) a narrow allow-list, (b) a title-aware rework, or (c) drop it.
  4. **In the dev app, after the merge:** a row named by the 4B shows "Artist – Title" with an en dash, and an edited name is untouched.
  5. **Carried:** the second run's list below (#31, #30(b) and #91 hand checks; the D-029, PRD Q5 and D-016 confirmations; the post-PASS test-only-fix proposal; `scripts/codex-qa`'s exit code on an empty report). The sandbox folder `~/Developer/sandbox/queue-eval-33b/` holds the set, the runs and the 8B file (~5 GB); delete it when you're done with it.

## Second run (2026-10-21, until M4 is complete or 17:00, under D-028)
- **Owner's instruction (11:15):** "have the architect agent take over for me again and push to the completion of this milestone or till 1700, whichever comes first." The owner approved #96's commit, push and draft PR.
- **This morning, with the owner (macOS dev app):**
  - **#31, first real download:** the owner downloaded the 4B (2.5 GB). It completed; the on-disk sha256 matches the pin (`2fde00ce…`) and the `.sha256` marker is present. The banner correctly says the model can't run yet. Not hand-tested: the 2B download, Cancel, Resume, quit mid-download and relaunch, two-step Delete.
  - **Settings scroll bug (dark mode):** the panel didn't scroll, so a white page showed below the fold. Fixed in PR #96.
  - **D-030 (confirmed by the owner):** a running download keeps the folder it started with. Settings says "Downloads in progress keep the folder they started in." while one runs. In PR #96.
  - **Process slip:** the agent started the dev app with `pnpm tauri dev`, which re-laid `node_modules` and wrote `pnpm-lock.yaml`. The owner ran `rm pnpm-lock.yaml && npm ci`. This project uses npm: start the app with `npm run tauri dev`.
- **#96 checks:** `npm test` 299/299 on the npm layout, `tsc` clean, Codex review **PASS WITH NOTES** (`qa/reports/20261021-105149-review-0NR7.md`; its P3 wording note taken, the owner chose the shorter text; its suggested extra tests accepted as not added, P3s). Added test: `qa/tests/settings-folder-note-d030.test.mjs`.
- **Architect rulings (11:20):**
  1. The second run is approved. **Time rules:** no new item after 15:00 (afterwards only QA fixes on the open item, docs, follow-ups and the conditional audit); stop coding at 16:15; handoff pushed by 16:45; everything at rest by 17:00. Nothing merges after 16:45 unless its CI was already green and its squash pre-approved. The QA gates, the Codex usage-limit rule, the two-failure rule, `ci:bundle` for native code, and a fresh review for any code fix after a PASS all stand.
  2. **Order:** merge #96 → #30(b) (`ci:bundle`) → #91 (no label) → the M4 audit, only if #30(b) and #91 are both merged by 15:30. M4 can't close today: #33(b) is the owner's. Start #30(b) from `main` now and bring it up to `main` before its PR. #91's real-service check needs the owner's Anthropic key; the loopback fake is its merge evidence.
  3. **#96:** this docs-only handoff commit is approved; the squash is pre-approved once `test` (linux, windows, macos) is green on the final head.
  4. **#30(b):** D-029's spec, plus the CI test-GGUF proof on all three OSes, the `QUEUE_QA_REAL_LLAMA` check against the real 4B, and the seed eval posted on #33 (D-029's 2026-10-21 bullets). Dev-app clicks stay the owner's: Local naming end to end, Delete or switch while the server is loaded, quit while loaded, memory in Activity Monitor.
- **For the owner:**
  - Still unconfirmed: D-029's provisional bullets, PRD Q5's lifecycle amendment, D-016's runtime amendments for #30(b).
  - #31's hand checks above; #91's Test connection against api.anthropic.com with your key; the dev-app Local checks once #30(b) merges.
  - Carried forward: `scripts/codex-qa` exits 0 on an empty report.
- **#96 merged** as b63e867. **#98 (#30(b)) merged** as 980a377; #30 is closed.
- **#99 (#91) merged** as ca66db8; #91 is closed.
- **Outcome of the second run:**
  - **Merged to `main`:** #96 (b63e867: the Settings scroll fix and D-030), #30(b) (980a377: the llama-server lifecycle; #30 closed), #91 (ca66db8: the Anthropic Messages API; #91 closed). After each merge, `main`'s `build` run went green, or is listed for the owner below: 39648861152 on 980a377 **success**; 39652063773 on ca66db8 in progress at 13:40.
  - **The seed eval** on the real 4B: 24/54 (44%), posted on #33.
  - **M4 audit: YELLOW** (`qa/reports/20261021-132234-audit-9a7p.md`, on ca66db8): 1 P1, 5 P2, 4 P3. Disposition (architect, D-028; D-029 bullet):
    - The P1 is #33(b), which already gates M4. Nothing changes, and the prompt isn't tuned against the author-written seed.
    - This docs PR fixes STATUS's stale next action and ARCHITECTURE's drift, widens BACKLOG's #84 and #71 rows, and adds #100.
    - The rest is already filed: #83, #85, #86/#44, #100.
    - Proving both pinned models with the full prompt per backend is #33(b)'s; Local naming from the installers is #71's. Comments were posted on #33, #71 and #100.
  - **Follow-ups filed:** #97 (Vulkan, M5) and #100 (#91 follow-ups, M5).
  - **M4 stays open on #33 only.**
- **#101 (the M4 audit docs) merged** as f911b76; `main` was synced at 13:54, so the architect's one extra item, the #33(b) collector, was started.
- **#102 (the #33(b) collector) merged** as 4e08e62 on 2026-10-21. The current next action is in the 2026-10-22 section above.

## Done in the second run: #33(b) metadata collector (PR #102, branch `naming/33b-collector`; #33 stays open)
- **What it is:** a test-only tool in `src-tauri/tests/naming_eval_33.rs`. No app code and no new dependencies.
  - An ignored test that skips unless `QUEUE_EVAL_COLLECT` is set, then needs `QUEUE_EVAL_OUT` and `QUEUE_QA_REAL_SIDECARS`.
  - It fetches each link through the app's own `meta::fetch`, one at a time. The pinned sidecars are copied under the app's names into a temp folder, removed after.
  - It writes set-shaped entries (`url`, `meta`, with `lang`, `expected` and `accept` empty) to a **new** file. It uses `create_new`, never writes `titles.json`, and checks the destination before any fetch.
- **How to run it (owner):**
  - The command, from `src-tauri`, with `links.txt` holding one link per line (blank lines and `#` comments are skipped):
    `QUEUE_QA_REAL_SIDECARS=$PWD/binaries QUEUE_EVAL_COLLECT=links.txt QUEUE_EVAL_OUT=to-label.json cargo test --test naming_eval_33 n9_collect -- --ignored --nocapture`
  - Then fill in `lang`, `expected` and `accept`.
  - **Limitations (accepted P3s):** the output folder must exist and be writable, and the file is written at the end, so run a long list in batches. `--include-ignored` with `QUEUE_EVAL_COLLECT` set could race Codex's `app_layout` test, because both use a per-process temp folder name; this doesn't happen in CI or under `--ignored`.
- **Checks (macOS arm64):**
  - fmt; clippy `-D warnings`; `cargo test --locked` 548 passed / 0 failed / 32 ignored.
  - `--ignored` with no variables set: both ignored tests skip.
  - Real run on one public link ("Me at the zoo"): 1/1 collected.
  - Rerun with that output present: stopped at the destination check, before fetching.
- **Tests added:**
  - `n9_the_collector_writes_entries_to_label` (fake yt-dlp, Unix) and `n9_the_collector_checks_its_destination_first`.
  - Codex's 9 in `src-tauri/tests/support/naming_collector_33b_qa.rs`, whose Unix-only `serde_json::Value` import was gated so Windows clippy passes.
- **QA (reports in the collector worktree's `qa/reports/`):**
  - `test "#33"` (`20261021-135815-test-PX2F`): no collector defect. Its FAIL is #33 as a whole (the corpus), pre-accepted as (b)'s.
  - Review round 1 **FAIL** (`…140648-review-GCtf`): the collector wasn't gated by `QUEUE_EVAL_COLLECT`, and the destination was checked only after fetching. Both fixed.
  - Round 2 **PASS WITH NOTES** (`…141035-review-m1hZ`).
  - The architect accepted its P3s (the unwritable folder, the STATUS line fixed here). Codex's four test suggestions are P3 notes on #33, not required.
- **For the owner, the one remaining M4 step:**
  1. Collect your 200–300 links in batches.
  2. Label them.
  3. Run both pinned models with the full prompt on Metal and on CPU-only Windows/Linux. The 2B needs your download click. That closes #33 and M4.
  The rest of the second run's owner list above still stands.
- **For the owner (end of the second run):**
  1. **#33(b) is the only thing between M4 and done:** the 200–300 labelled items. Run both pinned models with the full prompt, on Metal and on a CPU-only Windows/Linux machine; the 2B needs your download click. The 44% seed result is mostly style drift against the agent's own accept lists, so decide the prompt, examples and labels after your corpus, not before.
  2. **#100:** one key slot across services. Clear the key on a kind change, label the field, or keep one slot and say so.
  3. **Confirm or revise:** D-029's provisional bullets (including the #30(b) runtime flags, the #91 request shape, and the audit disposition), PRD Q5's lifecycle amendment, D-016's runtime amendments, and the proposal above on post-PASS test-only fixes.
  4. **Hand checks:**
     - #91: Test connection against api.anthropic.com with your key, and Keychain Access still shows only `dev.mcclease.queue` / `api-key`.
     - #30(b) in the dev app: the banner is gone, a row gets an AI name without the rules tag, Delete/switch/quit while the server is loaded, and ~2.8 GB is freed after 2 minutes idle.
     - #31: the 2B download, Cancel, Resume, quit mid-download, and the two-step Delete.
  5. **CI:** check that `main`'s `build` run 39652063773 (on ca66db8) finished green.
  6. **Carried:**
     - `scripts/codex-qa` exits 0 on an empty report.
     - The worktrees under the sessions' scratchpads (`wt30b`, `wt91`, `wtdocs` and earlier ones) and `/private/var/folders/…/queue-qa-*` hold the git-ignored QA reports. Remove them once you don't need those.

## Done: #91 (N8) Anthropic Messages API provider (squash-merged from PR #99 as ca66db8; test ×3 green, run 39649755606; final review `20261021-130402-review-ySy2` PASS WITH NOTES, in the #91 worktree's `qa/reports/`; post-merge on macOS arm64: cargo 526 passed / 0 failed / 30 ignored, npm 312/312; #91 closed)
- **What changed:**
  - `ai.rs`: `ApiKind::Anthropic` and `Endpoint.kind`. `ask_content` branches on the kind: `<base>/v1/messages`, with a pasted `/v1` or `/v1/messages` used once; `x-api-key` and `anthropic-version: 2023-06-01`. The body (`anthropic_body`) is the same system rules and data as the OpenAI request, `max_tokens` 1024, and structured outputs with `anthropic_schema()` (`response_format`'s schema minus length limits). There's no forced tool, sampling, thinking or effort. Only an `end_turn` with a `text` block is an answer.
  - No key means `NotSetUp`, so nothing is sent. Test connection says "Anthropic needs an API key."; for Anthropic, a 400 adds "Check the model name."
  - `settings_set_api(kind, base_url, model)`.
  - The UI's Service picker (switching fills the default URL and clears the model).
- **Checks (macOS arm64):** fmt; clippy `-D warnings`; `cargo test --locked` 495 passed / 0 failed / 28 ignored; `npm run build` + `npm test` 305/305; tsc. No live Anthropic request has been made by anyone.
- **QA (reports in the #91 worktree's `qa/reports/`):**
  - `test "#91"` **PASS WITH NOTES** (`20261021-122413-test-70LR`). Added tests: `src-tauri/tests/api_anthropic_91_qa.rs` (10) and 3 UI tests in `qa/tests/api-anthropic-91.test.mjs`. The agent's own: `api_anthropic_91.rs` (9) and 3 UI tests.
  - Review **PASS WITH NOTES** (`…123200-review-bOjP`), no blocking defects.
- **Architect rulings (12:50):**
  - The commit, push and draft PR are approved; this handoff is pre-approved.
  - P3, the unbounded `accept()` in `api_anthropic_91.rs`: accepted for now. It's folded into the merge-from-main round if that happens; otherwise it goes in a P3 follow-up "Loopback test fixtures: bounded accept with a deadline", covering all three such fixtures.
  - Codex's three missing tests aren't required. They go on that same follow-up: a kind switch while resolving, error-then-success through the worker, and a `set_api` save failure with a kind change.
  - The squash needs its own request with green CI on the final head.
- **A correction to the process:** the architect's earlier clarification, "post-PASS fixes confined to test files need no new review", was withdrawn as outside D-028. QA gates are the owner's to change. It stays here only as a **proposal for the owner**: *Post-PASS fixes confined to test files that change no assertion, test logic or production code (unused imports, cfg gates, formatting) don't need a new review round; they're named in STATUS and the squash request.* Every commit still gets its Codex review.
- **For the owner:**
  - **Test connection against api.anthropic.com with your key:** Service: Anthropic, model `claude-haiku-5-5`. Then name a real row, and check Keychain Access still shows only `dev.mcclease.queue` / `api-key`.
  - **One key slot across services:** after switching the Service, the previously saved key stays and is sent to the new service's URL on the next ask or Test connection (over https, to a URL you chose). Decide whether a kind change should clear the key, or the field should say which service it was saved for. The architect would file it as P3 unless you want it fixed before release.
  - Is the "not set up" banner clear enough when Anthropic has a URL and model but no key?
  - Confirm or reject the proposal above, and D-029's provisional bullets, including the #91 request shape.

## Done: #30(b) (N6) the llama-server lifecycle (squash-merged from PR #98 as 980a377; test ×3 and bundle ×4 green; #30 closed)
- **What changed:**
  - **`local.rs`:** `local::Runtime` starts `llama-server` inside the naming job on a free 127.0.0.1 port with D-029's arguments and a fresh 32-byte key in `LLAMA_API_KEY`. It waits up to 120 s for `/health`, reuses a running server, restarts a dead one, and retries once on another port. It stops after 2 minutes idle (Queue's own 5 s check), at quit, and before a model delete or switch or leaving Local. Those run inside `stop_while`, with a pending-change counter; a start re-checks `wanted` under the lock.
  - **`ai.rs`:** `ai::Starting`: a failed start is a failed ask (rules tag). `LocalModel::NoRuntime` / `RuntimeMissing` now only means a build without the server.
  - **`lib.rs`:** rows are asked again when the model Local uses finishes downloading or is switched to.
  - **CI:** the pinned test GGUF (`testModel`, `--test-model`) runs the real server on all three OSes.
  - **Banner:** the runtime-missing text changed.
- **Checks (macOS arm64):**
  - fmt; clippy `-D warnings`; `cargo test` 507 passed, 0 failed, 30 ignored; `npm test` 306/306; tsc.
  - `the_real_server` (test GGUF): 200 with the key, 401 without, nothing left after stop.
  - **4B hand check** (`QUEUE_QA_REAL_LLAMA=1`): load 0.97 s, first ask 0.73 s ("Me at the zoo"), second 0.20 s, RSS ~2.8 GB, gone after the idle stop.
  - **Seed eval** against the 4B with #30(b)'s argv: **24/54 (44%)**, valid JSON 100%, p50 474 ms, p95 645 ms; failures mostly style drift (19). Posted on #33 (comment 6321086787); reported, not fixed; the pin doesn't change today.
- **QA (reports in the #30(b) worktree's `qa/reports/`):**
  - `test "#30"` **PASS WITH NOTES** (`20261021-113209-test-pO6X`). Added tests: `src-tauri/tests/local_n6_30b_qa.rs` (13), `src-tauri/tests/support/local_fixture_n6_30_qa.rs`, `qa/tests/llama-test-model-30-qa.test.mjs` (7). Its sandbox couldn't init Metal, so the real-binary evidence is the agent's on the owner's Mac.
  - Review round 1 **FAIL** (`…114338-review-QhNm`): a stale start could restart a stopped model, and a finished download re-asked API rows. Fixed.
  - Round 2 **FAIL** (`…120206-review-RUcL`): a new load could overtake a pending stop. Fixed with the pending counter.
  - Round 3 **PASS WITH NOTES** (`…120906-review-hwiZ`), no findings. (`…120133-review-nUGr` was an empty-scope mis-invocation, not a verdict.)
- **Architect rulings (12:15):** commit, push and draft PR approved; the PR closes #30; Vulkan filed as **#97** (M5); Codex's command-level tests added to **#84**'s scope; the handoff and the squash on green (test ×3, bundle ×4) are pre-approved. A failure in the new CI step needs a fresh review if the fix is code.
- **After the approval:** Windows CI failed clippy on two Unix-only imports in test files (`local_real_30b.rs`, then `local_n6_30b_qa.rs`). Each was fixed in its own commit (40202fa, 5adfc89), each with its own Codex review: **PASS** (`…123431-review-CXli`) and **PASS** (`…123606-review-owko`). A whole-PR run (`…123647-review-qvVl`) was FAIL only on that second import, plus the accepted P3 below.
- **Merged (13:01):** CI run **39645736963** on 5adfc89 is all green, including **"Real llama-server lifecycle test" on Windows**: the CPU backend proof D-029 required. Linux and macOS passed too, and all four bundles. The architect approved the squash with the run ID and that step quoted.
- **P3s noted, not fixed:**
  - Deleting the model that *isn't* chosen still stops the chosen model's server, and an in-flight job for it gets the rules tag with no re-ask. Rare; the next ask restarts it.
  - A waiter can take the lock in the microsecond between `stop_while` releasing it and its pending count dropping. It gets `NOT_IN_USE`, and the switch's re-ask covers it.
  - `settings_set_local_model` / `model_delete` can block ~5 s during a load (off main).
- **For the owner:**
  - Confirm D-016's runtime amendments (now built) and D-029's provisional bullets.
  - After the merge, dev-app checks on macOS with the 4B:
    - the banner is gone and a Queued row gets an AI name with no rules tag;
    - Delete and switch while the server is loaded;
    - quit while loaded (Activity Monitor shows no `llama-server`);
    - ~2.8 GB while loaded, gone after 2 minutes idle.
  - Review #97. Windows and Linux `llama-server` from the installers stays a hand check (#71).

## Overnight run (2026-10-20 → 21, under D-028) (historical: its actions were done or carried into the second run above)
- **Goal (owner):** complete M4. Stop at a good point after 06:00, by 06:30 on 2026-10-21, and wait for the owner.
- **Approvals:** the `architect` agent (Fable 5.1) gives them under D-028. Its rulings are recorded per item below.
- **Order (architect):** #74 → #77 → M2 audit → #14 → #15 → #17 → M3 audit → #33(a) → #25 → #32 → #31 → #30 → M4 audit. Scope is in D-029. The architect expects full M4 isn't reachable tonight; every merge must still be complete and safe.
- **Codex usage limits (D-029):** a limit with a reset time pauses the gate; it re-runs unchanged after the reset.
  - 19:23–19:25: hit on #77 review round 2 (`qa/reports/20261020-192233-review-trty.log`, `…192429-review-E9Vh.log`) and on #14's review (in the #14 worktree: `20261020-192325-review-Ut9s.log`, `…192448-review-g8Yx.log`). Reset at 19:42. Meanwhile: #77 brought up to `main` and rechecked; STATUS and D-029 updated.
  - ~19:35: the owner upgraded the Codex plan. Gates resumed with unchanged settings (GPT-6.1-Sol, high effort, from `scripts/codex-qa`).
  - **For the owner:** on #14's retry, `scripts/codex-qa` exited 0 although Codex hit the limit and wrote an empty report. Worth a fix: treat an empty report as a failure.
- **Time rules (architect):** no new item after 04:30 unless it's small; stop coding at 05:30; the STATUS handoff with a "For the owner" list is done by 06:00–06:30.
- **Outcome (the run stopped after #30(a), the architect's last item for the night):**
  - **Merged to `main`:** #74 cancel, #77 long names, #14 Tier-1 engine, #15 names in rows, #33(a) AI prompt and eval, #17 templates, #25 provider setting, #32(a) OpenAI-compatible API, #31 model manager, and #30(a) the bundled llama-server (PR #95).
  - **M2 and M3 are closed** (both audits YELLOW, no P1).
  - **M4 still needs:**
    - #30(b), the llama-server lifecycle (spec in D-029);
    - #91, the Anthropic API;
    - #33(b), the owner's labelled eval;
    - the M4 audit.
- **For the owner (morning):**
  1. **Confirm or revise the provisional decisions:**
     - D-029 (all bullets);
     - PRD Q5's lifecycle amendment;
     - D-016's runtime amendments for #30(b): Queue's own idle stop, the key in `LLAMA_API_KEY`, `--cache-ram 0`, `-ngl all` on Metal only;
     - the pins: bartowski for both models, the small one 1.4 GB.
  2. **Hand checks in the dev app (macOS):**
     - #15: inline rename, Japanese IME, Download straight after a rename;
     - #17: templates (an edited name is kept, Retry takes the new template);
     - #25: Settings → AI naming, the banner, "Not set up yet" after reopening;
     - #32: your own API key, Test connection (Ollama locally or OpenAI), then check Keychain Access shows only `dev.mcclease.queue` / `api-key`, and nothing after Remove;
     - #31: **nobody has run a full model download** (try the 1.4 GB small model): Download, Cancel, Resume, quit mid-way and relaunch, two-step Delete, and `<file>.sha256` beside the model.
  3. **#30(b):** build it to D-029's spec, including proving the CPU backend loads on Windows and Linux (a small pinned test GGUF in CI, or a hand check). Then hand-test the real 4B and 2B models: load time, first-ask latency against the 10 s budget, memory while loaded and after the idle stop.
  4. **Native Windows and Linux:**
     - #71's UI checks, now including running `llama/llama-server` from each installer;
     - Local on Linux needs `libssl3`, `libgomp1` and glibc ≥ 2.35;
     - check that Windows needs no VC++ redistributable for llama-server (#24).
  5. **Files to write:** a Vulkan issue for M5 (assets and sizes in D-029's #30 ruling); macOS signing and `minimumSystemVersion` 13.3 (dylibs under `Contents/Resources` will matter for notarization, #24).
  6. **`scripts/codex-qa`:** it exited 0 on an empty report (#14's retry, and #25's cut-off run). Worth a look.
  7. **This Mac:** the Colima VM (no containers) held ~12 GB and caused the low-memory warnings; `colima stop` frees it.
  8. **QA reports** are git-ignored and live in the worktrees under the sessions' scratchpads, named in each item's section: `wt17`, `wt25`, `wt33` (earlier session) and `wt30`, `wt31`, `wt32` (this one). Remove the worktrees once you no longer need the reports.

## Machine setup and working practice (moved to the new Mac on 2026-10-20)
- **Done on the new Mac (2026-10-20):** `npm ci` has run, the sidecars are built and pass `--check`, and Codex is signed in. Rust 1.99.0 is at `~/.cargo/bin` (now on the owner's PATH via `~/.zshrc`; the agent shell needs `export PATH="$HOME/.cargo/bin:$PATH"`). Node 24.21.0 comes from fnm, which matches `mise.toml`, so mise isn't installed.
- **Set up the machine** first, as in README "Development":
  - `mise install`, then `npm ci`;
  - `scripts/build-ffmpeg.sh <triple>`, then `node scripts/fetch-sidecars.mjs --check`. `src-tauri/binaries/` is git-ignored.
  - On the old Mac, cargo was at `/opt/homebrew/opt/rustup/bin` and node came from `~/.local/share/mise/shims`. Neither was on the agent shell's PATH by default.
- **`qa/reports/` is git-ignored,** so report paths named in this file exist only on the old Mac. The verdicts and findings are summarised here.
- **Codex CLI:** `scripts/codex-qa` needs Codex installed and signed in on the new machine (docs/QA.md).
- **Working practice** (from Claude's local memory on the old Mac, which doesn't travel):
  - **Per item:**
    1. QA gates as in CLAUDE.md.
    2. Ask for commit approval with the diff summary, the checks, the QA verdicts with report paths, the limitations and the proposed message.
    3. On approval: commit on `<area>/<issue>-<slug>`, push, open a **draft** PR (`ci:bundle` label only for per-OS or native code), and watch CI by run ID. A labelled PR starts a duplicate run that gets cancelled.
    4. When green: push a "Docs: STATUS handoff after #N" commit.
    5. Wait for green again, then ask for squash approval. On approval: `gh pr ready`, then `gh pr merge --squash --delete-branch`, then sync `main`.
  - **Approvals:** every commit needs its own approval (the STATUS handoff commit is the accepted exception). "proceed" means start the next item.
  - **Codex's tests:** apply each `codex-qa test` patch with `git apply --exclude=docs/STATUS.md <patch>` once its tests pass. Don't ask first; the owner said "always add them". Remove the QA worktree afterwards.
  - **codex-qa relay prompts:** for uncommitted work, say "no scope arguments, don't pass --base, don't kill processes by broad patterns, wait for the run to finish before handing back". `--base main` is right only on a feature branch whose work is committed, like #74 now. On `main` it reviews an empty diff, and `--base HEAD` reviews nothing. For a re-review, name the round, the earlier report and what changed, and which findings the owner accepted. If a relay's final report never arrives, read the newest `qa/reports/*-<mode>-*.md`.
  - **Real sidecars:** Codex's sandbox can't run the real yt-dlp (`semctl`), so run `QUEUE_QA_REAL_SIDECARS=$PWD/binaries cargo test --locked --test download_real_d2 -- --ignored --test-threads=1` locally.
  - **The dev app:** don't send keystrokes to it without asking the owner. Prefer CLI and fixture tests, and ask the owner to click through in-app checks.

## Current state
- **M1 is complete on `main` (87b0d2d).** All five issues are closed:

  | Issue | Item | Commit |
  |---|---|---|
  | #1 | Scaffold | `9bd2762` |
  | #29 | CI | `9f08a5e` |
  | #2 | Sidecars | `d4277f5` |
  | #3 | URL bar and list | `6d81623` |
  | #4 | Download one item | `87b0d2d` |

- **What works (M2 so far):**
  - paste one or more links (#13); each is validated and de-duplicated (#5), and its title, channel, duration and thumbnail are fetched (#6);
  - Download or Download all runs one download at a time, with live progress and Processing (#7, #8);
  - files go to the chosen folder (OS Downloads by default; #10), named after the title, with four format presets (#11, D-015);
  - a taken name becomes `Title (2).ext`, and an existing file is never overwritten (#16, D-018);
  - failures show yt-dlp's reason, with Remove and Retry (#9); Open folder and Show in folder (#39);
  - the queue and settings survive restarts (#12, D-020, D-025), and quitting stops running downloads (#67).
- **Toolchain (D-010):** Node 24.21.0 (mise) and Rust 1.99.0 (rust-toolchain.toml); exact npm/crate pins with lockfiles. jsdom 30.1.2 is a test-only devDependency.
- **Sidecars (D-012):**
  - yt-dlp 2026.08.19 (onefile) and deno v2.9.7, fetched and checksum-verified by `scripts/fetch-sidecars.mjs`;
  - minimal LGPL ffmpeg/ffprobe 9.0.2 built from the signed source by `scripts/build-ffmpeg.sh`;
  - Tauri `externalBin` uses `queue-*` names.
- **Installer budget (D-013):** under 256 MB. Measured: dmg 77–81 MB, NSIS 49 MB, deb 84 MB, AppImage 155 MB.
- **Downloads are staged (D-014):** yt-dlp runs in a fresh app-cache folder, and the finished file is moved into place with a no-clobber hard link or copy.
- **CI (D-011):**
  - checks on Linux, Windows and macOS for every PR and every push to `main` (D-023);
  - 4-OS bundles plus a per-OS sidecar `--check` on `main` and on PRs labelled `ci:bundle`;
  - a cached ffmpeg build job.
- **QA:**
  - every item passed `codex-qa test` and `review` (several rounds fixed real bugs);
  - the owner tested a real download in the app on macOS;
  - the M1 `codex-qa audit` was **YELLOW**, with no M2 blocker (`qa/reports/20261010-220217-audit-fBu7.md`). Its doc findings are fixed in this change; its test/CI findings are filed as #41–#45. The M1 milestone is closed on GitHub.
- **Backlog added this session at the owner's request:** #36 Settings screen (M2), #37 separate in-progress/completed folders (Later), and #39 D7 Open folder / Show in folder (M2).

## Done: #5 (Q2) validate URLs, reject duplicates (squash-merged from PR #47)
- `src-tauri/src/link.rs` (pure) — **validation:**
  - only `http`/`https` with a host, starting with a literal `http(s)://`, so the text yt-dlp gets is exactly what was validated;
  - a bare `example.com/…` gets `https://` added;
  - rejected: inner whitespace (two links on one line; multi-line paste is #13), control characters, backslashes, and username/password links;
  - the row shows the typed text, not punycode.
- **Duplicate rule (`dedupe_key`):**
  - YouTube watch, youtu.be, shorts, live, embed and music links collapse to `youtube:<id>`;
  - every other link keeps its query **exactly**: parameter order kept, only `utm_*` removed, `+` literal, and byte-exact percent-decoding re-encoded canonically (RFC 3986 normalization only: escape case (`%3d` = `%3D`) and unreserved escapes (`%7e` = `~`) are equal; `+`, `%2B` and `%20` are distinct);
  - scheme, `www.`, default port, fragment and trailing slash are ignored.

  A missed duplicate is better than rejecting a distinct download.
- `Queue::add` returns `AddError` (`invalid` / `duplicate { id }`), serialized as `{kind, message, id}`. A failed row doesn't block re-adding its link.
- UI: invalid → inline alert, text kept; duplicate → 3 s toast, existing row highlighted, field cleared.
- Deps: `url` =2.5.8 (already in the tree via Tauri) as a direct dep; `serde_json` =1.0.151 as a dev-dep.
- Checks: `cargo test` all pass (24 lib, including 7 link tests and 5 new queue tests); Codex's Q1 tests updated for Q2; `npm test` 56/56 (+2 Q2 UI tests).
- `codex-qa test`: **FAIL**, then fixed (`qa/reports/20261010-225648-test-W3wi.md`):
  1. Encoded delimiters collided (`a=1%26b%3D2` vs `a=1&b=2`).
  2. `mailto:` was accepted as `https://mailto:…`.
  3. A literal NUL was accepted.
  Fixes: the URL parser decides whether there's a scheme (with a dotted host:port heuristic); control characters are rejected; query keys split on real `&`, then decode and re-encode each part canonically (`+`/`%20`/`%3d` compare equal, `%26` stays in the value). Codex's tests are merged: `src-tauri/tests/queue_q2.rs` (13) and 5 UI tests. All cargo tests pass; `npm test` 61/61.
- `codex-qa review`: **FAIL**, then fixed (`qa/reports/20261010-230240-review-EepI.md`): stripping `feature=` everywhere, sorting repeated parameters, and lossy UTF-8 decoding each merged distinct links. Unknown sites now keep parameter order and all non-`utm_*` parameters, with **byte-exact** canonical percent-encoding (`%FF` ≠ `%FE` ≠ `%EF%BF%BD`; `+` = `%20`, `%3d` = `%3D`). YouTube still collapses to the video id. Two of Codex's earlier test-run cases encoded the opposite (merge-everything) rule; they were updated to the safer rule. All cargo tests pass; `npm test` 61/61.
- `codex-qa review` round 2: **FAIL**, then fixed (`qa/reports/20261011-083115-review-o0rl.md`): repaired malformed authorities (`https:example.test`) were validated in one form and sent to yt-dlp in another, so a literal `http(s)://` prefix is now required and backslashes and userinfo are rejected; `+` was equated with space on unknown sites and is now literal; and a stale STATUS bullet was rewritten.
- `codex-qa review` round 3: **FAIL**, then fixed (`qa/reports/20261011-083711-review-fMtl.md`): `https:///host` still passed (a host must now follow `//` directly), and empty `&&` query pieces were dropped from the key (they're now kept). All cargo tests pass; `npm test` 61/61.
- `codex-qa review` round 4: **FAIL** (one P2), then fixed (`qa/reports/20261011-093728-review-Y8qS.md`): `+` collided with `%2B` because `canonical()` decoded every escape. It now does plain RFC 3986 normalization, decoding only escapes of unreserved characters and upper-casing the rest, so `+`, `%2B` and `%20` stay distinct while `%2b` = `%2B`. Tests were added for values and names. All cargo tests pass; `npm test` 61/61; clippy clean.
- **Review gate:** the owner accepted it after round 4's fix (2026-10-11) on the strength of the local checks; no fifth review was run.
- This branch also records D-015 (MP4 preset) and D-016 (provisional model) plus the PRD, BACKLOG and STATUS updates, per the owner's 2026-10-11 decisions.

## M2 audit: YELLOW (`qa/reports/20261017-141115-audit-yQjF.md`)
- Owner chose to fix all four findings in M2 before closing it, one at a time: **#67** stop downloads on quit, **#68** save-warning listener, **#69** codex-qa watchdog + stale docs, **#70** real video+audio merging in CI. #71 (native UI smoke checks on Windows/Linux) is filed for M5. #72 came out of #67's review (below).

## M2 audit 2 (end of milestone): YELLOW (`qa/reports/20261020-200119-audit-CgC4.md`)
- No RED or P1. Under D-029 nothing needed fixing before closing M2.
- **Filed in M5:** #83 (P2) queue.json version check; #84 (P2) command-level cancel and quit tests; #85 (P3) ids beyond JavaScript's safe integers; #86 (P3) reproducible ffmpeg rebuilds.
- **Handled:**
  - the stale "Next bounded action" is rewritten;
  - BACKLOG's settings location, the four format presets, and the Processing lifecycle are updated;
  - the bare `CON` gap is fixed in #15, which names downloads with the engine and removes the test's gate.
- The audit also noted that `scripts/codex-qa` already treats an empty report as a failure (line 99). The exit 0 seen on #14's retry at 19:24 needs a second look; it's on the owner's list.

## In progress: #30(a) (N6) bundled llama-server (PR #95, branch `naming/30-llama-runtime`)
- **Design ruled by the architect under D-028** (D-029's #30 bullets). Full #30 tonight was refused, so it's split:
  - **(a), tonight:** fetch, verify and bundle the server. Nothing runs it yet: `endpoint(Local)` still gives `RuntimeMissing`.
  - **(b), the morning:** the lifecycle, to the spec in D-029.
  - #91 isn't started tonight. The PR gets `ci:bundle`, and it doesn't close #30.
- **Pins (`scripts/sidecars.json` `llama`):**
  - official llama.cpp **b11669**: macOS arm64 (Metal), macOS x64, Windows x64 CPU and Ubuntu x64 CPU;
  - each archive's sha256 is as measured (upstream publishes none), and tonight's fetch reproduced the architect's values for both macOS archives;
  - `files` maps each name the loader asks for to its archive entry, so only those are installed: 12 files on macOS arm64, 11 on x64, 22 on Linux, 23 on Windows, licenses included.
- **`scripts/fetch-sidecars.mjs`:**
  - a minimal tar.gz reader (ustar, symlinks skipped) beside the zip reader;
  - `installLlama` builds `binaries/llama.part/`, writes `target.txt`, and swaps the folder in whole;
  - `--check` also runs `llama-server --version` (it must say 11669) and `--list-devices` (it must list devices) from that folder;
  - `--check-llama <dir>` checks an existing folder.
- **Bundle (`tauri.conf.json`):**
  - `bundle.resources` maps `binaries/llama/` → `llama/` (`Contents/Resources/llama/`, `<install>\llama\`, `/usr/lib/queue/llama/`; tauri-build copies it to `target/<profile>/llama/` in dev);
  - the `.deb` depends on `libssl3`, `libgomp1` and `libstdc++6`.
- **Rust:** `local::server_in(resources)` with a unit test; `models::GPU`'s doc says it follows the pinned builds.
- **CI:** the `test` job runs `--check-llama` on `src-tauri/target/debug/llama` on all three OSes; the bundle jobs check through `--check` (macOS x64 under Rosetta).
- **Tests:**
  - `sidecar-behavior.test.mjs`'s fixture gains a llama component (a one-entry zip), and its fake `spawnSync` answers llama's checks; the request counts go from 2 to 3;
  - a new tar.gz test: only the listed files, real files under their loader names, `target.txt`, the exec bit, and a missing entry failing without touching the folder.
- **Checked by hand on macOS:** `node scripts/fetch-sidecars.mjs --check` (arm64): the sha256 matched, then `check ok: llama-server 11669`. x64 under Rosetta: `--check-llama` ok, and `otool -L` lists exactly the 9 `@rpath` libraries installed, with no Metal. The copy in `target/debug/llama` passes too.
- **Docs:** THIRD_PARTY_NOTICES gains llama.cpp (MIT) and the LLVM OpenMP runtime (Windows; Apache-2.0 WITH LLVM-exception); README's fetch line; ARCHITECTURE's sidecar section.
- `actionlint` isn't installed on this Mac, so the workflow edit is checked only by CI.
- **Checks (macOS arm64, on c66c6c0):** fmt, clippy `-D warnings`, `cargo test` 474 passed, `npm test` 271/271, `git diff --check`.
- `codex-qa test "#30"` (scoped to (a)): **PASS WITH NOTES**, no bugs (`qa/reports/20261021-023605-test-pyTq.md`, in the #30 worktree). Its tests are added (D-021):
  - 21 more cases in `sidecar-behavior.test.mjs` (extraction, recovery, timeouts, subprocess failures);
  - `qa/tests/llama-bundle-30-qa.test.mjs` (2: the release pins and the bundle contract);
  - `tests/local_n6_30_qa.rs` (2: Unicode and non-UTF-8 resource paths);
  - `qa/tests/llama_native_30_qa.py`: an opt-in, offline manual check on macOS arm64, standard library only. It re-hashes both cached macOS archives, compares every bundled arm64 file, and loads both architectures from a Unicode, spaced path. Not run by `npm test` or CI.
- **Checks (macOS arm64, with Codex's tests):** fmt, clippy `-D warnings`, `cargo test` 476 passed, `npm test` 294/294, `python3 -I qa/tests/llama_native_30_qa.py` (arm64 native and x64 under Rosetta: PASS), `git diff --check`.
- `codex-qa review`, round 1: **PASS WITH NOTES** (`qa/reports/20261021-024527-review-9y02.md`). Both P3s are fixed:
  - The Windows archive has no llama.cpp `LICENSE`, only LLVM's. A copy is now in the repo (`scripts/licenses/llama.cpp-b11669-LICENSE`, byte-identical to the macOS and Linux archives' copy) and installed on Windows through the manifest's `repoFiles`. Codex's bundle test now requires `LICENSE` on every target and checks its MIT text. Fetching the real Windows archive matched its pin (a third independent download) and gave `LICENSE` plus `LICENSE-LLVM-OpenMP`.
  - BACKLOG's #30 row now records the (a)/(b) split and the Vulkan follow-up.
  - Its suggested tests: installer sizes are measured from this PR's `ci:bundle` run and recorded in the handoff. Running the server from inside each final installer is #71's class (native checks per OS).
- **Commit, `ci:bundle` draft PR #95 and squash approved by the architect under D-028:** 2127d12, by explicit paths (18 files, neither symlink). The squash needs green CI and every installer under 256 MB, and a code fix after CI goes back to the architect with a fresh review. The split is posted on #30, and the in-installer check on #71.
- **CI run 39565458361 failed on the `test` jobs for Windows and Linux** (macOS passed; the bundles were skipped):
  - `llama-server --version` passed on both, so the binary and every library it links load natively.
  - The CPU-backend assertion was wrong. `--list-devices` lists accelerators only and printed `Available devices: (none)` with no "loaded CPU backend" line: the CPU backend, a separate library there, is only loaded with a model.
  - **Fix:** `--list-devices` must just print its device list; proving the CPU backend loads moves to #30(b), which loads a model. The fake now prints what the runners printed, and Codex's "requires the CPU backend" test is now "passes with a CPU-only device list, fails without one". Review round 2 and the architect's sign-off come next.
- `codex-qa review`, round 2, run twice because neither scope covers the other:
  - the committed branch against `main` (`qa/reports/20261021-031114-review-JLoq.md`): **FAIL**. Its one P1 is the CPU-backend assertion, which this fix removes; Codex reproduced the old code rejecting the CPU-only output and the fix accepting it.
  - the uncommitted fix (`…-wUTz.md`): **PASS WITH NOTES**, no defects.
  - Its suggested tests are added: on both macOS targets, an accelerator list (Metal) and a stderr-only list pass, and output without a list fails.
  - Its other suggestions are for #30(b) or #71: running from each final installer, installer sizes (from this PR's bundle run), the installed Windows license matching the repo copy, and the CPU backend loading with a model.
- **Checks after the fix (macOS arm64):** `--check` and `--check-llama` on the dev copy, the sidecar tests 36/36, `npm test` 296/296. Rust is unchanged since `cargo test` passed 476.
- **The fix, 8d236b5**, approved by the architect under D-028 after review round 2 (the committed branch's FAIL was exactly this assertion; the fix itself PASS WITH NOTES). The reports are in the #30 worktree's `qa/reports/`, not the main checkout's. **CI run 39568218940 passed `test` on Linux, Windows and macOS and `bundle` on all 4 targets**, so `llama-server` loads natively everywhere. The squash is pre-approved.
- **Installer sizes with llama.cpp (D-013, under 256 MB), from that run's artifacts, in MB of 10⁶ bytes (before → now):**

  | Installer | Before | Now |
  |---|---|---|
  | dmg (macOS arm64) | 77–81 | 94.5 |
  | dmg (macOS x64) | 77–81 | 98.1 |
  | NSIS (Windows) | 49 | 62.8 |
  | MSI (Windows) | — | 85.6 |
  | deb (Linux) | 84 | 108.3 |
  | rpm (Linux) | — | 108.3 |
  | AppImage (Linux) | 155 | **180.9** |

  All are under 256 MB. The AppImage is the one to watch: a Vulkan build would add about 40 MB.

## Done: #31 (N7) local model manager: first-run download (squash-merged from PR #94 as c66c6c0; 3-OS tests and 4-target bundles green)
- **Design ruled by the architect under D-028** (D-029's #31 bullets). `Local` stays unavailable until #30: `ModelMissing` without the file, `RuntimeMissing` with it. The PR gets `ci:bundle` (per-OS memory detection).
- **`models.rs`:**
  - **Pins:** both from bartowski, verified. Qwen3 4B Instruct 2507 Q4_K_M is 2,497,280,736 bytes (the default). Qwen3.5 2B Q4_K_M is 1,396,198,496 bytes: **1.4 GB, not D-016's 1.28 GB** (that was unsloth's file).
  - **Files:** `app_local_data_dir()/models/`: `<file>`, `<file>.part`, and `<file>.sha256` (sha256sum format).
  - **`state()`** (Missing, Partial, Ready, Unverified) never hashes.
  - **`download()`:**
    - chunked ranged GETs: 16 MiB per request, 180 s per request, since ureq has no per-read timeout;
    - redirects followed by hand, at most 5 hops, https only (or loopback);
    - Hugging Face's `x-linked-size`/`x-linked-etag` checked before any body;
    - 206 with the pinned total required, a 200 refused without writing, a 416 discarded, and the `GGUF` magic checked;
    - two empty attempts stop with the `.part` kept, and a slow attempt that moved bytes continues;
    - the whole sha256 is checked before a no-clobber hard link; a mismatch deletes the `.part` and says so.
  - **`suggested()`:** the small model under 7.5 GiB, or without a GPU backend (Apple silicon only, tonight). `total_memory()` uses `sysctlbyname`, `/proc/meminfo` or `GlobalMemoryStatusEx`.
  - `sha2 =0.10.9` is the one new direct dependency (already in the lock; one lock line).
- **`ai.rs`:** `endpoint(settings, secrets, local)` with `LocalModel { Missing, Downloaded }`; `Unavailable::RuntimeMissing`.
- **Settings:** `localModel` (`Option`; `None` follows the suggestion).
- **Commands** (async via `off_main`): `model_status`, `settings_set_local_model`, `model_download` (one at a time, on a `proc::job()` thread under `proc::with_cancel`, so Cancel and quit stop it and keep the `.part`), `model_cancel`, `model_delete` (refused while that model downloads). One `queue://model` event, throttled to 250 ms.
- **UI:**
  - `ModelBanner.tsx`: Download (the size and huggingface.co in the same sentence: the consent), Downloading with Cancel, paused with Resume, Checking, the error with Try again, a stray file, and "downloaded, can't run yet".
  - `ModelManager.tsx`, under Local in Settings: the two models with sizes and the suggestion, the state, the full path, the source, Download, Cancel, Resume, and a two-step Delete.
  - App refreshes the naming status after each model event; a refresh asked for before a save can't overwrite it.
- **Tests:**
  - unit: the pin table, `state()`, `suggested()`, the meminfo and Content-Range parsers, Local with a downloaded model gives `RuntimeMissing`;
  - `tests/model_n7_31.rs` (11, a loopback fake): full, cut-off then resume, resuming a `.part`, checksum mismatch, cancel within a second, Range ignored, a wrong total and mismatching `x-linked-*`, redirects (relative, http refused, a 6th hop), stall versus slow, never overwrite, not a GGUF;
  - `tests/model_quit_n7_31.rs` (quit within a second, `.part` kept);
  - `qa/tests/model-n7-31.test.mjs` (7 UI tests).
  - Older UI mocks answer `model_status`, and #42's listener test expects `queue://model`.
- **Real pins, by hand on macOS (2026-10-21, 01:0x):** `QUEUE_QA_REAL_PINS=1 cargo test --lib real_pins -- --ignored` gave both files with "size, sha256 and GGUF magic match" (16 bytes each, nothing downloaded).
- **Docs:** PRD §7 and §10, and D-016's consequence line, now say ~1.4 GB for the small model.
- **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test` 461 passed, `tsc`, `npm test` 262/262, `git diff --check`. The real-sidecar suite wasn't run: #31 doesn't touch yt-dlp downloads.
- `codex-qa test "#31"`: **FAIL**, 2 P2s, both fixed (`qa/reports/20261021-010559-test-IE3a.md`, in the #31 worktree):
  - Cancel during a stalled response waited for the request's 180 s budget: a blocked read can't see the flag. Now each chunk's request and reads run on a helper thread that only reads the network and streams pieces through a bounded channel. The download thread writes the file and checks for a cancel or a quit every 50 ms, so it stops at once. An abandoned helper ends at its next read or budget, and can never write. A 416 is now `Chunk::Restart` (the download thread deletes the `.part`).
  - A late command reply (Cancel) could replace a newer `queue://model` event and show "Downloading… 99%" after the download finished. Now `useModelStatus` counts events and returns a `track` wrapper: a reply is used only if no event arrived while it was on its way. `ModelBanner` and `ModelManager` go through it.

  Its tests are added (D-021): `tests/model_n7_31_qa.rs` (10: resume recovery, checksums, malformed ranges, collisions, Unicode paths, persistence, timeouts, the stalled cancel) and 4 UI tests in `model-n7-31.test.mjs` (stale snapshots, Windows paths, a failed switch, the Cancel race). Codex re-ran the real pin check: both match.
- **Checks (macOS arm64, after the fixes):** fmt, clippy `-D warnings`, `cargo test` 471 passed, `tsc`, `npm test` 266/266, `git diff --check`.
- `codex-qa review`, round 1: **FAIL**, 1 P1 and 2 P2s, all fixed (`qa/reports/20261021-011706-review-Iuff.md`):
  - **P1:** the final `sync_all` ran on a read-only handle, which Windows can't flush, so no download could finish there. Now the `.part` is opened with write access. The model download tests run on Windows in CI.
  - **P2:** without hard links, the fallback was a check-then-rename, which could replace a file created in between. Now `copy_new` copies into a file created with `create_new` (atomic no-replace), and a cut-off copy has no marker, so it's Unverified. Test: `the_copy_fallback_never_replaces_a_file`.
  - **P2:** a model switch's reply could lose to an older progress event, with nothing sent after it. Now `settings_set_local_model` and the start of a download also emit `queue://model`, so the newest state always arrives as an event. Test: "a switch survives an older download event that arrives while it's saving".
  - A model download failing during Download all is independent (its own thread and state); checking that needs the running app, so it's on #84.
- **Checks (macOS arm64, after round 1's fixes):** fmt, clippy `-D warnings`, `cargo test` 472 passed, `tsc`, `npm test` 267/267, `git diff --check`.
- `codex-qa review`, round 2: **FAIL**, 2 P2s and a P3, all fixed (`qa/reports/20261021-012322-review-9WzD.md`):
  - **P2:** snapshots were built and sent concurrently, so a late one could undo a completion, and `track`'s event counting couldn't tell. Now every `ModelStatus` has a `rev`, given under one lock (`MODEL_REV`) that is also held while an event is sent, so revisions follow the state and events go out in order. The window shows only a newer `rev`, from an event or a reply; this replaces `track`'s heuristic. Codex's two stale-snapshot UI tests now take their old snapshot first, as the backend does.
  - **P2:** the first snapshot was asked for before the listener was registered, so a completion in between was lost, and a failed registration was silent. Now it listens, then asks; if listening fails, it asks every second. Tests: "the model status is asked for only after its listener is registered", "…polled instead", and "an older event never replaces a newer reply".
  - **P3:** serde named the default model `qwen3_4b_instruct2507`, not the window's `qwen3_4b_instruct_2507`. It's renamed explicitly, and a test checks that both ids read both ways.
- **Checks (macOS arm64, after round 2's fixes):** fmt, clippy `-D warnings`, `cargo test` 472 passed, `tsc`, `npm test` 270/270, `git diff --check`.
- `codex-qa review`, round 3: **FAIL**, 1 P2, fixed (`qa/reports/20261021-013227-review-jkLG.md`): the copy fallback (no hard links) copied the whole model in one `io::copy`, ignoring a cancel or a quit; a quit could pass the 5 s shutdown wait and leave a cut-off file. Now `copy_new` copies 1 MiB at a time, checking `should_stop()`; on a stop it removes the unfinished copy, keeps the `.part`, and returns `Stopped` (`place` now reports an `Outcome`). Test: `the_copy_fallback_stops_on_cancel_and_keeps_the_partial_file` (a quit takes the same check).
- **Checks (macOS arm64, after round 3's fix, Rust only):** fmt, clippy `-D warnings`, `cargo test` 473 passed, `git diff --check`. The UI is unchanged since `npm test` passed 270/270.
- `codex-qa review`, round 4: **PASS WITH NOTES**, no findings (`qa/reports/20261021-013755-review-1t92.md`). Its suggested tests aren't added (P3s, for the architect): a cancel after the copy has written several blocks (the stop check is the same per block; a real mid-copy test would race a fast local copy), injected write/sync/marker failures (each already maps to a message, and the `.part` survives), and a rejected first `model_status` (a later event or poll brings it). The model-download-during-Download-all test is on #84.
- **Commit, `ci:bundle` draft PR #94 and squash approved by the architect under D-028.**
  - The squash is pre-approved on green `test` (3 OSes) and `bundle` (4 targets). This is the first native Windows/Linux run of the model tests; a code fix after CI comes back to the architect with a fresh review.
  - Design changes 1–6 are confirmed (D-029's last #31 bullet). Round 4's three suggested tests are accepted as P3s and posted on #84.
  - #30 has a note: `models::GPU` is true only on macOS arm64, so Windows and Linux always get the small model suggested until #30 detects the backend.
- **PR #94:** aba0190; CI run 39557629428 passed `test` on Linux, Windows and macOS (the first native run of the model tests there) and `bundle` on all 4 targets.
- **Nobody has run a full real model download yet** (only the headers and 16 bytes per pin).
- **Owner checks (dev app, macOS; the 1.4 GB small model is the cheaper one to try):**
  - Local with no model: the banner's Download, then progress, Cancel ("paused at N%"), Resume, finish, and the "downloaded, can't run yet" banner;
  - Settings → AI naming → Local: switch model, then the two-step Delete;
  - quit mid-download and relaunch: Resume is offered;
  - `~/Library/Application Support/dev.mcclease.queue/models/` ends with `<file>` and `<file>.sha256`, and no `.part`.

## Done: #32(a) (N8) OpenAI-compatible API provider (squash-merged from PR #92 as 90a5106; 3-OS tests and 4-target bundles green; #32 closed, (b) is #91)
- **Design ruled by the architect under D-028** (D-029's #32 bullets): OpenAI-compatible only; the native Anthropic API is #32(b), filed as **#91** (P1, gates M4). The PR gets the `ci:bundle` label.
- **Keys (`secrets.rs`):**
  - the `Secrets` trait: `Keyring` (the real store, `keyring =4.2.0` with only `v1`: Keychain, Credential Manager, and Secret Service over zbus, pure Rust with no libdbus or OpenSSL in the lock) and `Memory` (tests);
  - service `dev.mcclease.queue`, account `api-key`, one slot, cached after the first read;
  - a missing key is `None`, removing one isn't an error, and a store failure becomes "Couldn't reach your system's credential store." (`Unavailable::StoreUnreachable`), never a panic.
- **Settings:** `apiKind` (`openai_compatible`), `apiBaseUrl`, `apiModel`, flat, each with `or_default`. No key field.
- **`ai.rs`:**
  - `endpoint(settings, secrets)`: `Local` never reads the API fields or the key;
  - `api_endpoint`, used by Test connection whatever the provider;
  - `askable` (no key read), the cheap check before queueing a row;
  - `base_url` (the request rule, and strips a pasted `/chat/completions`);
  - `SENT` (the nine prompt fields, tested against `prompt`);
  - `Resolving` (the endpoint resolved inside the job);
  - `test_connection` (the preview sample through `ask`, reporting only the parsed name or `ask`'s redacted error, plus a 401/403 or 404 hint).
- **Race fix (#25's review):** `naming_worker` resolves the endpoint inside the job, after `naming_job` takes the generation, so a provider changed meanwhile is never sent to.
- **Commands:** `settings_api` (the setup, with `keySet` only, never the key), `settings_set_api`, `api_key_set`, `api_key_remove`, `api_test_connection` (async, on a blocking thread). Changing the service or the key while API is chosen re-asks Queued rows not edited by hand, as a provider change does.
- **UI (`ApiSetup.tsx`, under the API radio):**
  - Base URL and Model with Save;
  - a password field with Save key and Remove key, and "Key saved", "No key" or the store error; the field is cleared after saving;
  - Test connection, disabled until saved and while running;
  - "What is sent for each item", listing the nine fields;
  - the API radio's note now covers all of them, and there's a store-unreachable note.
- **Tests:**
  - unit tests: providers resolve only when set up, `base_url`, `SENT` against the prompt, the hints, the settings fallback (and no key in the file), and the in-memory store;
  - `tests/api_n8_32.rs` (6): Test connection's success (the stored key in `Authorization`, the sample, the model), a 401 with no key or URL in the message, 404, unreachable, not set up and a broken store, the Local cross-wiring check (a recorder sees no connection), the provider-change race, and no key in `settings.json`;
  - `qa/tests/api-n8-32.test.mjs` (7 UI tests); #25's API test mock now answers `settings_api`.
- **Real store, by hand on macOS (2026-10-20, 23:3x):** `QUEUE_QA_REAL_KEYRING=1 cargo test --lib real_keyring -- --ignored` gave `secrets::tests::real_keyring_round_trip ... ok`. Afterwards, `security find-generic-password -s dev.mcclease.queue -a api-key-test` found nothing. The Windows and Linux real stores weren't exercised by hand.
- **Checks (macOS arm64, before QA):** fmt, clippy `-D warnings`, `cargo test` 437 passed, `tsc`, `npm test` 249/249, `git diff --check`. The real-sidecar suite wasn't run: #32 doesn't touch downloading.
- `codex-qa test "#32"`: **FAIL**, 3 bugs, all fixed (`qa/reports/20261020-232044-test-vgJm.md`, in the #32 worktree):
  - **P1:** a switch to Off that finished while the key was being read (resolving can wait on the credential store) still let the request go to the old API; only its answer was dropped. Now `Namer::name_if` takes a `current()` check: `Resolving` resolves, then sends only if the job is still current (Queued, not edited, same generation). `run_naming_job` passes that check.
  - **P2:** a job whose provider couldn't be asked (Off, or not set up, by the time it ran) got the Fallback tag although no ask ran (D-029). Now `name_if` returns `None` and the row keeps its plain rules name. My cross-wiring test now expects that too.
  - **P2:** after saving a URL the backend normalised (a pasted `/chat/completions`), the field kept the typed text, so Save stayed on and Test stayed off. Now the fields show what was saved.

  Its tests are added (D-021): `tests/api_n8_32_qa.rs` (6: optional key, key change, sanitizing, redaction, timeout, both switch regressions) and `qa/tests/api-n8-32-qa.test.mjs` (5 UI tests). Codex's sandbox couldn't use the shared `node_modules` symlink, so it installed dependencies in a temporary folder; the symlink is unchanged.
- **Checks (macOS arm64, after the fixes):** fmt, clippy `-D warnings`, `cargo test` 443 passed, `tsc`, `npm test` 254/254, `git diff --check`.
- `codex-qa review`, round 1: **FAIL**, 2 P2s, both fixed (`qa/reports/20261020-233152-review-6zVs.md`, in the #32 worktree):
  - Credential calls ran on the main thread, so an unlock prompt or a stalled Secret Service could freeze the window. Now `naming_status`, `settings_set_naming_provider`, `settings_api`, `settings_set_api`, `api_key_set` and `api_key_remove` are async and run their work through `off_main` (`spawn_blocking`), like Test connection.
  - An API change while rows waited queued them again on top of their old jobs, so each was asked twice: double the cost, and a failing second ask could replace a good name. Now each job carries the generation it was queued under (`Naming` sends `(id, generation)`), and `run_naming_job_at` drops a job whose generation has moved on. Test: `n8_a_job_queued_before_an_api_change_is_dropped_not_asked_twice`.
  - Its other suggested tests (a blocked store keeping queue commands responsive, and a failure then a success through the real worker loop) need the running app. They're on #84 (Tauri glue).
- **Checks (macOS arm64, after the review fixes):** fmt, clippy `-D warnings`, `cargo test` 444 passed, `tsc`, `npm test` 254/254, `git diff --check`.
- `codex-qa review`, round 2: **FAIL**, 2 P2s, both fixed (`qa/reports/20261020-233724-review-G30l.md`):
  - A row could still be queued twice for **one** generation: a fetch finishing just as the API setup changed. Now the naming worker claims each row once per generation (`NamingClaims`), and later copies are skipped. Test: `n8_a_row_is_asked_once_per_generation_even_if_queued_twice`.
  - A base URL with a user name, password, query or fragment (a key pasted into the URL) would be saved in `settings.json` in plain text. Now `ai::base_url` refuses it and points to the key field, without echoing it, and such a URL already in the file is never used (`askable` and `api_set_up` use the same check). Tested in `a_base_url_is_checked_and_saved_without_the_chat_path`.
- **Checks (macOS arm64, after round 2's fixes):** fmt, clippy `-D warnings`, `cargo test` 445 passed, `npm test` 254/254, `git diff --check`.
- `codex-qa review`, round 3: **FAIL**, 1 P2, fixed (`qa/reports/20261020-234128-review-1Vlk.md`): the API setup's status refresh after a key or service change could land after a switch to Local, once the setup was gone, and hide Local's model-missing banner. Now a refresh's reply is used only while the setup is still shown and no newer refresh has started. Test: "a late status reply from the API setup can't undo a switch to Local" (it fails without the fix). Closing Settings mid-operation is covered by the same guard.
- **Checks (macOS arm64, after round 3's fix, UI only):** `tsc`, `npm test` 255/255, `git diff --check`. Rust is unchanged since `cargo test` passed 445.
- `codex-qa review`, round 4: **PASS WITH NOTES**, no findings (`qa/reports/20261020-234544-review-pqSV.md`). Its four suggested tests are all command-level (the real worker loop, a blocked credential read during Download/Cancel/Off, a failed `settings_set_api` save, and duplicate dispatch through the channel). They're on #84.
- **Commit, `ci:bundle` draft PR #92 and squash approved by the architect under D-028.**
  - The squash is pre-approved on green `test` (3 OSes) and green `bundle` (4 targets), for both the code commit and this handoff. This is the first CI build of the per-OS credential stores; a code change after review round 4 goes back to the architect.
  - Design changes (a) `name_if`, (b) `off_main`, and (c) the base-URL refusal (Azure `?api-version=` is out of scope) are confirmed and recorded in D-029.
  - `Closes #32`; (b) is #91. A follow-up, #93 (keyless API on Linux without a Secret Service), is filed in M5.
- **PR #92:** 7ef2910; CI run 39546563808 passed `test` on Linux, Windows and macOS and `bundle` on all 4 targets (windows-x64, macos-arm64, macos-x64, linux-x64).
- **Owner checks (dev app, macOS):**
  - Settings → API: save a base URL and model, then Save key (an unsigned dev build may show a Keychain prompt once);
  - Test connection against a real service (Ollama locally, or OpenAI);
  - add a link: the row gets the "AI" tag;
  - switch to Off during an ask: no Fallback tag appears;
  - Remove key, then check Keychain Access: only `dev.mcclease.queue` / `api-key` existed, and it's gone after Remove.
  - The Windows and Linux real stores belong with #71's native checks.

## M3 audit (end of milestone): YELLOW (`qa/reports/20261020-221105-audit-DqXf.md`, on 9e29480)
- 0 P1, 4 P2, 4 P3. Under D-029 nothing needed fixing tonight. The architect's disposition (D-028):
  - **Already filed:** #83 (P2, queue.json version), #84 (P2, command-level tests; #17's and #25's settings commands added as a comment), #71 (P2, native Windows/Linux UI checks), #86 (P3, reproducible ffmpeg), #85 (P3, ids beyond 2^53).
  - **Fixed in #25's change:** STATUS (#17 shown as merged, the next action rewritten, the old #74 resume block removed); BACKLOG's #12 row (queue.json, rows come back Queued) and #33 row (the (a)/(b) split, the owner-labelled corpus and model-eval gate kept); README's and ARCHITECTURE's summaries of what's built.
  - **PRD Q5** is amended to the built lifecycle, with the original wording kept beside it, **pending owner confirmation**.
  - **The M3 milestone is closed** on GitHub.
- If #25 hasn't merged by 05:30, these doc fixes go in a docs-only PR instead (the architect's condition).

## Done: #25 (N4) AI naming provider: Local (default) / API / Off (squash-merged from PR #90 as 1d88303; Linux/macOS/Windows tests green)
- **PR #90 (draft, no label):** 0a554c3; CI run 39539558222 passed `test` on Linux, Windows and macOS.
- **Setting:** `namingProvider` (`local` | `api` | `off`, default `local`, `or_default`).
- **`ai::endpoint(provider)`** returns where to ask, or why nowhere: `Off`, `ModelMissing` (until #30/#31), `NotSetUp` (until #32). Nothing is sent for an unavailable provider, and `Local` only ever means this computer. `ai::Namer` is a trait (`Endpoint` asks with `ai::ask`; tests use fakes).
- **Queue:**
  - `NameSource::Fallback` means an ask ran and failed; an unknown saved tag reads as `rules`;
  - `ai_title` is kept (persisted, additive);
  - a naming generation drops answers that arrive after a provider change;
  - `naming_job` snapshots Queued, non-edited rows;
  - `ai_named` applies the answer only if the row is still Queued, not edited, and the generation is unchanged. The AI title fills `{title}` through `naming::with_title`; a failure puts the row on its Tier-1 name, tagged `Fallback`;
  - `renaming()` bumps the generation and lists the rows to ask again; `awaiting_ai()` lists restored rows not asked yet.
- **Worker (`lib.rs`):** `naming_worker` is one thread fed by ids after a fetch and for restored rows. `run_naming_job` takes its snapshot under the lock, asks with the lock released (inside `catch_unwind`), then records the answer. It holds no `proc::job()`, so a slow model never delays a quit; an answer lost at quit leaves the Tier-1 name. Each row is sent only if the provider can be asked.
- **Commands:**
  - `settings_naming_provider`;
  - `settings_set_naming_provider`: saves, drops answers in flight, and re-asks every Queued row not edited by hand if the new provider can be asked (D-029);
  - `naming_status`: the provider and why it's unavailable.
- **UI:**
  - a Settings "AI naming" section: Local (default), API and Off, each with a one-line note. API's note says what's sent; choosing API before #32 shows "Not set up yet" rather than being disabled;
  - the non-blocking banner (`role="status"`) when Local's model isn't downloaded;
  - row tags: "AI" for `ai`, and "rules" with a tooltip for `fallback`; a plain rules name has no tag.
- **Not built yet:** the local runtime (#30) and model (#31), API setup and keys (#32), and re-asking on a template change (not needed: the stored AI title is reused). In-flight answers are dropped by the generation.
- **Tests:**
  - unit: the guards, Fallback, re-asking, the lenient tag, persistence, `with_title`, provider resolution, the settings fallback;
  - `tests/naming_n4_25.rs` (5): fake namers for success, failure, a panic, an edit, start or provider change while answering, and a hand-edited row never asked; plus the real `ai::ask` path against a loopback fake;
  - 5 UI tests in `qa/tests/provider-n4-25.test.mjs`;
  - older UI mocks answer `naming_status` and `settings_naming_provider`.
- **The cross-wiring test** (Local never contacts an API URL stored in settings) can't be written until #32 adds that setting: today `endpoint(Local)` is always `ModelMissing`. It's on #32's checklist.
- **Checks (macOS arm64, before the move onto `main`):** `npm test` 228/228, fmt, clippy `-D warnings`, `cargo test` 407.
- **Moved onto `main` (9e29480, with #17) on 2026-10-20, 22:15.** The work was uncommitted on f874061 (#33's pre-squash commit), so the branch was reset to `main` and the work re-applied from a stash. Conflicts: STATUS, `lib.rs` (command lists), `settings.rs`/`settings.ts`/`SettingsPanel.tsx` (both settings), `queue.rs`, and the UI-test IPC mocks (both sets of commands). All were resolved by keeping both sides.
- **#17 meets #25 (`queue.rs`, `templated`):** `set_template`, Retry and a cancel no longer turn every name into a rules name. An AI name keeps its AI title, which is put into the new template (D-029), and a Fallback stays tagged Fallback. A template change doesn't re-ask the model. Test: `a_template_change_keeps_ai_titles_and_fallback_tags`. `ai_named`'s doc comment no longer says a template change drops an answer: the answer goes into the template current when it arrives.
- `tests/template_n3_17_qa.rs` (#17's Codex tests) builds a full `Settings`, so it now sets `naming_provider` too (`Off`, so the round trip also checks that the template leaves the provider alone).
- **Checks (macOS arm64, on 9e29480 + #25):** fmt, clippy `-D warnings`, `cargo test` 419 passed, `tsc`, `npm test` 238/238.
- `codex-qa test "#25"`: **FAIL**, 2 UI bugs, both fixed (`qa/reports/20261020-221537-test-phB8.md`, in the #25 worktree). All the backend criteria were met.
  - P2: after saving API, reopening Settings (or restarting) lost the "Not set up yet" note, because the picker learned availability only from a save. Now the picker takes the main window's status as a prop (one source), so the note shows from the start.
  - P2: a late startup `naming_status` reply could overwrite a provider saved after it and bring back the Local-model banner. Now the startup reply only fills an empty status, so a save always wins.

  Its tests are added (D-021): `tests/provider_n4_25_qa.rs` (7: real-reply fallback, timeout, unsafe names, collisions, queue transitions) and `qa/tests/provider-n4-25-qa.test.mjs` (4 UI tests, including both regressions). The cut-off 21:23 run doesn't count (the architect's ruling).
- **Checks (macOS arm64, after the fixes):** fmt, clippy `-D warnings`, `cargo test` 426 passed, `tsc`, `npm test` 242/242. Real-sidecar suite not run: #25 doesn't touch downloading.
- `codex-qa review`, round 1: **PASS WITH NOTES** (`qa/reports/20261020-222733-review-z9Lq.md`, in the #25 worktree).
  - P3: BACKLOG put `settings.json` in app-data. Fixed: it's in app-config (D-020).
  - Its suggested tests:
    - **Added:** a panicking namer and then a working one on the **same** queue (`n4_a_panicking_namer_fails_only_its_row` now checks that the lock isn't poisoned).
    - **Filed:** command-level `settings_set_naming_provider` tests (a failed save, a change during Download all) on #84; a provider-change race between choosing the endpoint and capturing the generation on #32's checklist, since every provider resolves as unavailable until #30–#32.
- **Commit, draft PR (no label) and squash approved by the architect under D-028.** The squash is pre-approved on green `test` on all three OSes. The post-review P3 fix and test were accepted without a second round. **Its condition:** the `Naming` channel is now managed before the fetch worker starts (`lib.rs` setup), because a finished fetch asks for a name and `app.state::<Naming>()` panics if it isn't managed yet. That's unreachable today, but it wouldn't be once a provider is usable. D-029 gains the provider-switch bullet.

## Done: #17 (N3) naming template picker with live preview (squash-merged from PR #89 as 9e29480; Linux/macOS/Windows tests green)
- **PR #89 (draft, no label):** 534d1ac; CI run 39532876018 passed `test` on Linux, Windows and macOS. `main` (b26a1a0, #33(a)) was merged into the branch afterwards; the only conflict was this file. CI run 39535964442 on that merge (7befe1f) passed `test` on all three OSes.
- **Squash approved by the architect under D-028**, conditional on run 39535964442 being green (it was). Order after it: the M3 audit on `main`, then #25 brought up to `main` (with #17) and `codex-qa test "#25"` re-run. The cut-off 21:23 run doesn't count toward the two-failure rule.
- **Setting:** `namingTemplate` in settings.json (`title` | `channel_title` | `date_title`). Missing or unknown values mean `{title}`, and only that setting falls back.
- **Queue:** `Queue::set_template` renames Queued rows whose name wasn't edited by hand and returns them. Rows fetched later use the template. Running and finished rows keep their names.
- **Startup** applies the saved template to the loaded queue.
- **Commands:** `settings_naming_template`; `settings_set_naming_template` (saves, then sends the renamed rows as `queue://item`); `naming_previews` (each template on a fixed sample item: "Me at the zoo", "jawed - Me at the zoo", "2005-04-23 Me at the zoo").
- **UI:** a "File names" section in Settings (`TemplatePicker.tsx`): three radios with previews. A failed save restores the previous choice and shows the reason; the choices still work without previews. Older UI tests' IPC mocks now answer the two new read commands.
- **Tests:** unit tests (`set_template`, previews, the settings fallback); 4 UI tests in `template-n3-17.test.mjs`. Codex's tests are added (D-021): `tests/template_n3_17_qa.rs` (7) and 6 UI tests.
- `codex-qa test "#17"`: **PASS WITH NOTES**, no bugs (`qa/reports/20261020-210655-test-SAjA.md`, in the #17 worktree).
- `codex-qa review`, round 1: **FAIL**, P2 (`…211532-review-4y61`): a row that was Failed or downloading when the template changed kept its old name after Retry or a cancel. Fixed: whenever a row comes back to Queued (`retry`, `cancelled`), its rules name is recomputed with the current template, unless it was edited by hand. Test: `retried_and_cancelled_rows_take_the_current_template`.
- `codex-qa review`, round 2: **PASS WITH NOTES**, no findings (`…212023-review-dUDm`). Of its suggested tests, I added "a hand-edited row keeps its name through a template change and Retry" (in the same test). Not added (pre-accepted P3s): a forced settings-write failure through the command (Tauri glue, #84's class), and a template change during Download all (the runner reads each row's name when it starts it, which is covered by `start` capturing the name).
  - Its third suggested test (a failed settings save changes nothing) holds by construction: `settings_set_naming_template` returns before touching the queue. That's Tauri glue, the same class as #84, so it isn't separately tested.
- **Branch:** it was built on #15's commit and moved onto `main` (cd81134) after #15's squash. It had no commits and had never been pushed.
- **Checks (macOS arm64, on cd81134):** `npm test` 233/233, fmt, clippy `-D warnings`, `cargo test` 376.
- **Checks (macOS arm64, after merging `main` at b26a1a0):** fmt, clippy `-D warnings`, `cargo test` 409 passed, `npm test` 233/233.
- **Owner check:** Settings → File names: pick each template and watch a Queued row's name change; a hand-edited row keeps its name.
## Done: #33(a) (N9) AI naming prompt, schema, validation, eval set and runner (squash-merged from PR #88 as b26a1a0; Linux/macOS/Windows tests green; #33 stays open for (b))
- **PR #88 (draft, no label):** f874061; CI run 39531584183 passed `test` on Linux, Windows and macOS. Commit, PR and squash approved by the architect under D-028.
- **Dependency (D-029):** `ureq =3.4.2`, `default-features = false`, `rustls` + `json`. It's blocking, with no OpenSSL. New lock entries are only ureq's own stack (rustls, ring, webpki-roots and friends); no native-tls, tokio or hyper (the latter two were already there via Tauri).
- **`src-tauri/src/ai.rs`:**
  - `prompt`: style rules in the system message; the metadata in the user message as one JSON object, labelled as data, never instructions.
  - `response_format`: a JSON schema for `{filename}`.
  - `parse`: sanitizes before it rejects. It tolerates fences, strips a media extension (again after sanitizing, in case a removed character hid it), and rejects only NotJson, Empty, TooLong (over 150), Fallback (`Untitled`, any case) and LostScript. LostScript means every script group in the title must keep at least one letter in the answer; Han and kana count as one; other scripts are grouped by Unicode block; Latin, including modifier letters, doesn't count.
  - `ask` / `ask_within` / `ask_content`: one chokepoint. Only `https://`, or `http://` to this computer; no redirects; **no environment proxy for local endpoints**; a 10 s total budget; a 64 KB cap; `max_tokens` 128; a truncated (`length`) reply is unusable. Error text never contains the key, the URL or the metadata, and error bodies are never read.
- **Eval:**
  - `naming-eval/titles.json`: 54 author-written seed cases, Meta-shaped, 37% non-English, with `lang`, `expected` and `accept`, plus a README;
  - `tests/naming_eval_33.rs`: a shape test, and an ignored runner (`QUEUE_EVAL_ENDPOINT`, `_MODEL`, `_KEY`) that asserts ≥90% accepted and prints D-016's measures: JSON validity, fallback rate, warm p50/p95 and cold latency, and counters for romanized, added extension, dropped episode or feat., prompt injection and style drift. Made-up details are listed for manual review.
- **#33(b), the owner's:** the 200–300 real, owner-labelled items, and the real model runs on the pinned files (D-016, D-029). The collector that turns a URL list into unlabelled entries is built (PR #102; see the second run's #33(b) section).
- **Tests:** 7 unit tests; `tests/ai_n9_33.rs` (8: a fake loopback server, leak checks, the raw path's rules, and a child-process proxy test that fails without the fix); Codex's `ai_n9_33_qa.rs` (12) and `naming_eval_33_qa.rs` (runner tests; its ≥200 size test was dropped by the architect's ruling).
- **QA:**
  - `codex-qa test`: FAIL (`wt33 qa/reports/20261020-204646-test-973R`): fallback case, per-script check, missing scripts, the reporting. All fixed; the corpus-size finding was ruled as (b).
  - review round 1: FAIL (`…205810-review-JiTF`): P1, the local request went through the environment proxy; P2, scripts outside the table. Both fixed.
  - review round 2: **PASS WITH NOTES** (`…210240-review-qnCu`). Its P3s (`OʼConnor`, an extension hidden behind a bidi control) and its missing test (a truncated reply) are fixed **after the review**, each with a test (`modifier_letters_are_latin_and_hidden_extensions_are_stripped` and the `finish_reason` case in `n9_bad_answers_are_errors_never_names`). The architect accepted them without another round (D-028).
- **Checks (macOS arm64, on cd81134):** fmt, clippy `-D warnings`, `cargo test` 398 passed.

## Done: #15 (N1) proposed file name in each row, edited inline (squash-merged from PR #87 as cd81134; Linux/macOS/Windows tests green)
- **PR #87 (draft, no label):** fdcbe1a; CI run 39529223379 passed `test` on Linux, Windows and macOS. Commit, PR and squash approved by the architect under D-028.
- **Backend (`queue.rs`):**
  - `Item.name` and `Item.name_source` (`rules` | `ai` | `edited`), additive in `queue.json` and skipped when None;
  - `Queue::fetched` sets the Tier-1 name under the same lock that makes the row Queued (D-029), using `Queue.template` (private, `{title}` until #17);
  - `Queue::rename(id, name)` works on Queued rows only, re-sanitizes the name, and marks it `edited`;
  - `from_json` re-sanitizes saved names and gives rows saved before #15 their Tier-1 name.
- **A Queued row always has a name in the app:** Tier-1 at `fetched`, or from `from_json`. A row without info is Fetching, never Queued. So the title-based `-o` path (#77) is unreachable from the UI; it stays only for tests and the low-level wrappers without a name.
- **Downloads (`download.rs`, `lib.rs`):** `DownloadJob` captures the row's name when it starts. `run_with_retries_named` and `args_named` pass `-o "<stem with % doubled>.%(ext)s"` with no `--replace-in-metadata`. `--trim-filenames 200` stays as a belt. Collisions stay in placement (D-018).
- **Command:** `queue_rename(id, name)` returns the updated row.
- **UI (`QueueList.tsx`):**
  - a name line on each row that has one;
  - on a Queued row a click edits it inline: Enter or leaving the field saves, Escape cancels, and a blank or unchanged name sends nothing;
  - other rows show it read-only;
  - a refused rename shows the reason.
- **Tests:**
  - queue unit tests: naming at fetch, rename limits and sanitizing, round trips and older saved queues;
  - argv: the literal `-o`, `%%` escaping, no title rules;
  - real-sidecar `n1_real_download_is_saved_under_its_proposed_name`: `100% Legit %(title)s %(id)s`, fullwidth, CJK and emoji stems land exactly, from both sources, with ` (2)`;
  - 5 UI tests in `qa/tests/naming-n1-15.test.mjs`;
  - the `CON` test's `QUEUE_QA_KNOWN_GAPS` gate is removed: it downloads through the engine and saves `CON_.wav`.
- **Checks (macOS arm64, before the move onto 646552e):** `npm test` 215/215, fmt, clippy, `cargo test` 360, real-sidecar suite 19/19.
- `codex-qa test "#15"`: **FAIL**, 2 UI bugs, both fixed (`qa/reports/20261020-202814-test-PhMU.md`, in the #15 worktree):
  - P2: Enter while an input method was composing (Japanese and others) saved and closed the field. Now Enter during composition (`isComposing` or keyCode 229) is ignored.
  - P3: an open editor stayed editable after a download started. Now it closes, without saving, when the row leaves Queued.

  Its tests are added (D-021): `tests/naming_n1_15_qa.rs` (6) and 6 UI tests in `naming-n1-15.test.mjs`. I added a test that a row cancelled back to Queued can be renamed again. Codex's sandbox couldn't run the real-sidecar test; it passes locally.
- `codex-qa review`: **PASS WITH NOTES**, no findings (`qa/reports/20261020-204100-review-g5ST.md`, in the #15 worktree). Its suggested tests:
  - **Added after the review (UI-only; the architect accepted it without another round under D-028):** edit a name, then click Download at once. That exposed a race: the rename and the download were separate commands, so the download could start under the old name. Now Download and Download all wait for any rename still in flight. Without the wait, the test fails.
  - **Not added (pre-accepted P3s):** real audio-extraction and merge downloads with a stem near 200 bytes (the engine caps at 200 bytes, and #77's tests cover merges near the limit); and a failed first item followed by a renamed second one (the runner's failure handling is unchanged and already tested).
- ARCHITECTURE's naming sections now describe what's built.
- **Owner checks for the morning (dev app):**
  - rename a row inline;
  - Japanese IME composition in the name field on macOS (Enter picks the candidate and doesn't save);
  - a download is saved under an edited name;
  - editing a row while Download all is running shows "Only a queued item can be renamed." rather than losing the edit silently;
  - rename, then Download all at once, saves under the new name.
- **Checks (macOS arm64, on 646552e, after the fixes):** fmt, clippy, `cargo test` 366, real-sidecar suite 19/19 (before the UI-only race fix), `npm test` 223/223.

## Done: #14 (N-T1) Tier-1 naming engine (squash-merged from PR #82 as 646552e; Linux/macOS/Windows tests green)
- **PR #82 (draft, no label):** 878f3ad; CI run 39525201831 passed `test` on Linux, Windows and macOS. Commit, PR and squash approved by the architect under D-028.
- **What:**
  - new `src-tauri/src/naming.rs`: `name(meta, Template) -> stem` and `sanitize(text) -> stem`. Pure, with no I/O;
  - `Template` has exactly the three N3 presets (D-029).
- **Rules:**
  - structured fields first (`artist - track`; `series SxxEyy - title`), used only if something is left of them after cleanup;
  - noise: a bracket group (balanced, nested) is dropped only if every word in it is a noise word, so "(Live at Wembley - Official Video)" stays;
  - `#shorts` is removed;
  - emoji are removed using Unicode's `Emoji` property in the older symbol blocks, plus the pictograph blocks. ♯ ♭ ⌘ ⌀ ★ ✓ 🄰 ♔ are kept;
  - illegal characters get yt-dlp's fullwidth forms, and a timestamp's `01:02` becomes `01_02`, so names match what users had before;
  - bidi controls are removed;
  - leading and trailing dots and spaces are removed (a leading dot would hide the file on macOS and Linux);
  - Windows device names (base before the first dot, any case, COM¹/LPT³) get `_`;
  - the name is capped at 150 characters and 200 bytes; empty becomes `Untitled`.
- **Metadata:** `meta.rs` reads optional `upload_date`, `artist` (`artists` joined), `track`, `series`, `season_number`, `episode_number` and `description` (≤300 chars) loosely from `-J`; odd values are dropped, never fatal. They're `serde(default)` and skipped when None, so `queue.json` v1 and the UI JSON are unchanged.
- **Not wired into downloads yet:** #15 does that.
- **QA:**
  - `codex-qa test "#14"`: FAIL, 6 bugs, all fixed (`wt14 qa/reports/20261020-190442-test-G6Sb`): emoji-only brackets, keycaps, ⌘/⌀ stripped, live-version text dropped, channel and series prefixes without a word boundary. Its 15 tests are added (`tests/naming_nt1_14_qa.rs`, D-021).
  - review round 1: FAIL, P2 (`20261020-194045-review-xnCm`): ♯ ♭ ♮ were stripped. Fixed with the `Emoji`-property table.
  - review round 2: FAIL, P2 (`20261020-194416-review-xnUg`): enclosed letters 🄰 were stripped. Fixed with precise ranges in the U+1F000 planes. Its missing tests uncovered two bugs, both fixed: structured fields that clean to nothing, and nested noise. Its P3s: the local `src-tauri/binaries` symlink isn't committed, and D-029 is present after the fast-forward.
  - review round 3: **PASS WITH NOTES** (`20261020-194939-review-HeU9`). The P3 (`Song (Official (Video))` → `Song )`) is fixed with balanced bracket matching; its suggested tests are added.
  - The review attempts at 19:23–19:25 hit Codex's usage limit (see "Overnight run").
- **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test --no-fail-fast` 355 passed.

## Done: #77 (D2) long non-ASCII titles over Linux's 255-byte limit (squash-merged from PR #81 as 217e18c; Linux/macOS/Windows tests green)
- **PR #81 (draft, no label):** f970ebd; CI run 39522910567 passed `test` on Linux, Windows and macOS (the real-sidecar suite included). Commit, PR and squash approved by the architect under D-028.
- **The bug:** `--trim-filenames 200` counts characters, so 230×日 gave a 604-byte name, over ext4's 255 bytes.
- **Fix (yt-dlp flags only; architect-approved divergence from a title-threading helper):**
  - `--replace-in-metadata title` rules that run before the name is built: `"` → `＂` first, then digit`:`digit → `_` (yt-dlp's timestamp rule), then `*:<>?|/\` → ＊：＜＞？｜⧸⧹, which is what `--windows-filenames` gives them;
  - `-o %(title).200B.%(ext)s`, which cuts at 200 bytes on a character boundary after those replacements.

  Names that already fit are byte-identical to before (checked against pinned 2026.08.19 for punctuation, timestamps, mixed colons, `CON`, CJK, emoji and `/`).
- **Transitional:** drop `--replace-in-metadata` when #15 passes the engine's stem to `-o`. It changes the `title` field, which would leak into `--embed-metadata` (#23).
- **Stdout hardening (review round 1, P2):** yt-dlp logs each changed title on stdout, so a title with a newline could forge `QUEUE-` event lines. Fixed three ways:
  - `"` is replaced first, so no ASCII quote reaches stdout;
  - progress lines need `status`;
  - `MetadataParser` isn't shown as Processing.

  `--quiet` was rejected because it also hides the postprocess template (the merge tests lost Processing).
- **Tests:**
  - argv triples and order;
  - the mapping matches `--windows-filenames`;
  - real-sidecar `d77_real_long_multibyte…` (URL and saved-info sources, ≤255 bytes, ` (2)`, short names unchanged) and `d77_real_title_cannot_forge…` (each of the three defenses was removed in turn, and the test failed each time);
  - Codex's 4 tests in `tests/support/names_77_qa.rs` (D-021);
  - `progress_d4_qa.rs` inputs now carry `status`.
- **Known gap, parked (architect, D-028):** a saved-info title that is exactly `CON` gives `CON.wav`, the same as before #77. It's deferred to #14/#15. The test `d77_saved_info_bare_windows_device_title…` only runs with `QUEUE_QA_KNOWN_GAPS=1`.
- **QA:**
  - review round 2: **PASS WITH NOTES** (`20261020-193801-review-PZMo`): the P2 is the parked `CON` gap (pre-accepted by the architect); the P3 (a stale "Next bounded action") is fixed. Its suggested tests are **not added** (pre-accepted P3s): long multibyte titles through both audio presets, and titles where a 3-byte replacement or 4-byte character straddles byte 200. #15 replaces this mechanism with the engine's stem, and the engine's cap is unit-tested at UTF-8 boundaries.
  - `codex-qa test "#77"`: FAIL (`20261020-183658-test-bhRR`; the timestamp regression, fixed; `CON`, parked);
  - review round 1: FAIL (`20261020-190330-review-qpPD`; the stdout forgery P2, fixed);
  - review round 2, first attempts: Codex's usage limit, twice (`…192233-review-trty.log`, `…192429-review-E9Vh.log`), re-run after the owner's upgrade.

## Done: #74 (Q6, D-027) cancel a download in progress (squash-merged from PR #80 as a77faf9; 4-OS bundles green)
- **Backend:**
  - `proc::with_cancel` gives each download thread a cancel flag. `proc::should_stop()` (quitting, or this thread cancelled) replaces `stopping()` at every stop point a download passes: the progress loop, waiting for yt-dlp, draining output, the retry pause, and the chunked copy. A cancel after a retry pause starts no new attempt.
  - The new `download::CANCELLED` reason; a quit still reports `QUITTING`.
  - `Queue::cancelled` puts an active row back to Queued with the note `queue::CANCELLED`. `run_all` skips rows cancelled during its run.
  - `lib.rs` keeps each running download's flag in `Cancels`, changed only under the queue lock. The new command `queue_cancel(id)` sets the flag of a downloading or processing row. `complete_download` records a cancelled run as `cancelled`, but one that finished first as Done.
- **UI:** a Cancel button on downloading and processing rows only (they still have no ✕). After a click it shows "Cancelling…", disabled, until the row's update arrives. A refused cancel shows the reason and re-enables the button.
- **Tests:**
  - `tests/cancel_q6_74.rs` (4, the native fake on every OS): cancel mid-download, while processing (a new `processing-hang` fixture scenario), and during a 403 retry pause (no second attempt), each with no process surviving and no staging left; a cancel stops only its own download.
  - Unit tests: `Queue::cancelled`, `run_all` moving on, the flag's thread scoping (including after a panic), and a cancel mid-copy.
  - 3 UI tests.
  - Codex's #9 UI test now expects Cancel on a downloading row; it expected no buttons there before #74.
  - Fault tests: without `run_all`'s skip a cancelled row restarts, and without the stop after the pause a second attempt runs.
- **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test` 319 passed, the real-sidecar suite 13/13, `npm run build`, `npm test` 207/207.
- `codex-qa test "#74"`: **PASS WITH NOTES**, no bugs (`qa/reports/20261020-064044-test-tQFj.md`). Its 14 tests are added (D-021):
  - `tests/cancel_q6_74_qa.rs` (9): pipe-boundary cancels, cleanup, restart and persistence of a cancelled row, and the runner;
  - `tests/cancel_quit_q6_74_qa.rs`: a quit wins over a cancel. It's its own binary because `shut_down` can't be undone;
  - a cancel after partial bytes are copied, in `partial_d2_72_qa.rs`;
  - 3 UI tests for cancel and event ordering.
- **Checks after adding them (macOS arm64):** fmt, clippy `-D warnings`, `cargo test` 330 passed, the real-sidecar suite 13/13, `npm test` 210/210. Windows and Linux haven't run yet (the PR's CI will).
- **Not tested automatically:** the `lib.rs` glue (`Cancels`, `queue_cancel`, `complete_download`'s outcome), which needs a Tauri app, and cancelling a real yt-dlp/ffmpeg download. To check in the dev app (the owner clicks): cancel a real download, cancel during Download all, and cancel right as one finishes.
- `codex-qa review --base main`, round 1: **FAIL**, two P2s, then fixed (`qa/reports/20261020-092229-review-LmIM.md`, on the new Mac):
  - P2: `run_all` only skipped rows whose download it had started itself, so a manual download it was waiting for restarted after a cancel. Now `Queue` stamps each cancel with a counter (`cancels`, `cancelled_at`; not saved), and `run_all` skips Queued rows cancelled after it began, whoever started them. Rows cancelled before the run are still downloaded. The old post-download skip set is gone.
  - P2: `complete_download` read the cancel flag before taking the queue lock, so a cancel `queue_cancel` had accepted could be recorded as Failed. The finalisation is now `lib.rs::record_download`, which reads the flag under the queue lock.
  - New tests: `runner::a_manual_download_cancelled_while_the_run_waits_is_skipped` and `tests::a_cancel_accepted_before_the_outcome_is_recorded_is_never_a_failure` (that test also checks a finished file wins over a late cancel). Each one fails with its bug put back.
- `codex-qa review` round 2 (the uncommitted fixes): **PASS WITH NOTES**, two P3s (`qa/reports/20261020-104116-review-Xspc.md`):
  - P3: `cancelled_at` kept removed rows until restart. Fixed: `Queue::remove` drops the entry, tested by `removing_cancelled_rows_releases_their_cancel_history`.
  - P3: the race test waits 100 ms for the recorder to reach the lock, so under heavy load it could miss a regression. **Accepted by the owner (2026-10-20):** a deterministic version would need a test hook in the production lock path. The test did catch the bug when it was put back.
- **Checks after the review fixes (macOS arm64, new Mac):** fmt, clippy `-D warnings`, `cargo test` 333 passed, the real-sidecar suite 13/13, `npm run build`, `npm test` 210/210.
- **Owner's dev-app check (2026-10-20):** all three cancel checks passed (see "Owner checks").
- **Accepted by the architect (D-028):** `Queue::start` doesn't clear `cancelled_at`, so a row cancelled during a run, restarted by hand, failed and retried stays skipped until the next Download all. That's "the run moves on" (D-027).
- **Architect rulings (D-028, 2026-10-20 ~18:15):** commit the review fixes, then D-028's docs as a second commit on this branch, push, and open the draft PR with `ci:bundle`. Both approved, and done: 8fdea44 (fixes) and ffe5d17 (D-028/D-029 docs).
- **PR #80 (draft, `ci:bundle`):** CI run 39514852741 passed: tests on Linux, Windows and macOS, and bundles for macOS arm64/x64, Windows x64 and Linux x64.

## Done: #72 (D2, D-014) never leave a partial file under the final name; the macOS test flake (squash-merged from PR #79; 4-OS bundles green)
- **The bug:** across volumes, `download::place` copied straight into the final filename, so a crash, or a quit whose write blocked past the 5 s wait, could leave a cut-off file under the real name.
- **Fix (`download.rs`, D-014):**
  - The copy goes to `.queue-partial-<id>` next to the final name, is synced, then published with a no-replace rename: `renamex_np(RENAME_EXCL)` on macOS, the `renameat2(RENAME_NOREPLACE)` system call on Linux, and `MoveFileExW` without replace (with `\\?\` paths for long names) on Windows.
  - Where that rename isn't supported, an empty `create_new` claim is renamed over. Measured: macOS returns ENOTSUP on exFAT, so exFAT drives use the claim.
  - ` (n)` numbering copies once, then publishes under the first free name.
  - A note in the work folder records the temporary file, and the claim once Queue has made it, as hex of each path's bytes. At launch, the #45 cleanup removes only what those notes name: a `.queue-partial-` file, or a claim that's still empty and in the same folder.
  - `windows-sys` gains the `Win32_Storage_FileSystem` feature (no new crate; `Cargo.lock` is unchanged).
- **Tests (6 new in `download.rs`):**
  - during a copy, only the temporary name exists in the download folder;
  - a failed copy leaves nothing in either folder;
  - numbered names across volumes copy only once;
  - the claim fallback, including losing a race without replacing anything;
  - the real no-replace rename refuses files, folders and dangling symlinks, and handles a 250-character name;
  - launch cleanup removes only what the notes name.

  The real-volume test now also checks that nothing is left on the other volume; it passed on a temporary exFAT disk image, going through the claim. Fault tests: copying under the final name fails 6 tests, and dropping the claim fails the race test.
- **The macOS flake (`native_a_descendant_left_after_the_run_is_stopped_with_its_tree`):** reproduced locally under full CPU load, 2 in 150 and 2 in 300 runs.
  - Diagnostics showed the descendant wasn't alive: it had been SIGKILLed and was mid-teardown. `kill(pid, 0)` still succeeded, but `proc_pidinfo` couldn't read it, and it was gone about 1.3 ms later. It had already left its process group, so `Tree::terminate` was right.
  - The test now checks that the descendant writes no heartbeat after the run returns, and that it's gone within 2 s: 0 failures in 300 loaded runs. With `Tree::finish` not killing, it still fails.
- **CI (PR #79):**
  - The first run (39357638819) failed on Windows clippy: an unused `mut` in a test whose push is Unix-only, so no Windows test ran. Fixed in `1cc97c2`.
  - Run 39359860815 is green on Linux, macOS and Windows, plus all four bundles (`ci:bundle`). The real no-replace rename test passed on all three, including a path over 260 UTF-16 units through `MoveFileExW` on Windows. On Linux, the real cross-volume test also ran across `/dev/shm` through `renameat2`.
- `codex-qa test "#72"`: **FAIL**, then fixed (`qa/reports/20261019-200752-test-6Cf1.md`). Two launch-cleanup bugs, both confirmed by Codex's tests:
  1. The note recorded a claim before `create_new`, so after losing a race to another writer's empty file and then crashing, a launch would delete that file. Claims are now recorded only once made. The new unit test `a_lost_claim_is_never_recorded_so_a_launch_keeps_the_winners_empty_file` drives the real code; moving the note write back in front of `create_new` fails it.
  2. Notes stored paths one per line, so an output folder with a newline in its name lost its temporary copy. Notes now store hex of each path's bytes (`download::partial_note`), and a new unit test covers newlines and malformed lines.

  Codex's `tests/partial_d2_72_qa.rs` is added (D-021), adapted to the new note format:
  - removing recorded leftovers but keeping finished and unrecorded files;
  - not following symlinked notes or leaves;
  - a copy killed mid-way (a FIFO source in a child process) never exposes the final name, and the launch removes its partial;
  - a quit mid-copy;
  - a killed copy in a folder with a newline, and (Linux only) a non-UTF-8 folder.

  Its hand-made lost-race test is replaced by the production-driven unit test above, because production no longer writes that note.
- `codex-qa review` round 1: **FAIL**, then fixed (`qa/reports/20261019-202027-review-1HvS.md`). Both findings were from source inspection:
  - **P2:** a note update truncated the note before rewriting it, so a crash there would orphan the temporary copy. Updates now use `settings::write_atomic`.
  - **P1:** if another program replaced the fallback's empty claim before the rename, Queue overwrote their file. The owner chose to narrow it and accept the rest (D-014): right before the rename, the claim must still be Queue's own empty file (same device and inode; emptiness only on Windows), otherwise it's left alone and the next name is tried.

  New test `a_claim_replaced_before_the_rename_is_left_alone_and_the_next_name_is_used` replaces the claim through a new `Steps::claimed` hook, with a non-empty file and (Unix) an empty one. Disabling the check fails it. Remaining accepted risk: a replacement in the microseconds between the check and the rename.
- `codex-qa review` round 2: **FAIL**, then fixed (`qa/reports/20261019-210232-review-9sUM.md`). **P2:** if Queue crashed after recording its claim and another program then replaced the claim with its own empty file, the next launch deleted it. The claim's file ID wasn't saved for recovery. Notes now record it, and the cleanup removes a claim only if it's the same empty file. On Windows, which has no file IDs, a claim isn't recorded. `a_launch_removes_only_what_an_interrupted_copy_recorded` now includes a replaced claim; dropping the ID check fails it. Codex's suggested "a failed publish, then the next item completes" test was not added.
- `codex-qa review` round 3: **PASS WITH NOTES** (`qa/reports/20261019-210713-review-BITP.md`). It didn't raise the accepted race again. Its P3 is fixed (test only): the long-path test now asserts that its path is over 260 UTF-16 units, using a 200-character folder. Suggested tests, not added:
  - a publish failure for one item, then the next queued item completes;
  - a fallback rename failing after the claim is recorded;
  - a native Windows long-path publish (CI's Windows job runs the long-path test).
- **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test` 311 passed, the real-sidecar suite 13/13 (rerun after the review fixes), `npm test` 204/204, the exFAT real-volume test. The rename and note code was compiled and clippy-checked for `x86_64-unknown-linux-gnu` and `x86_64-pc-windows-msvc` in a scratch crate; it hasn't run on Linux or Windows locally (CI will).

## Done: #70 (D2, D4, D-026) real video+audio merging in CI (squash-merged from PR #78; Linux/macOS/Windows tests green)
- **The gap:** the loopback tests served one WAV, so a real ffmpeg merge, Processing and the format notices were only tested against YouTube, behind the network opt-in that CI doesn't use.
- **Design (ytdlp-expert, verified with the pinned yt-dlp 2026.08.19):**
  - The loopback page has a `<video>` whose source is a DASH `.mpd`. Each Representation is one whole file, and its `codecs` attribute is what yt-dlp reports, since it doesn't probe.
  - Our ffmpeg can't encode H.264 or AAC, so the owner chose tiny committed fixtures (D-026).
- **Test:** `d70_real_merge_picks_each_formats_streams_and_reports_processing` in `download_real_d2.rs`, which CI's real-sidecar step already runs on all three OSes. It covers two pages × four formats:

  | Page | Format | Saved as | Streams (ffprobe) | Notice |
  |---|---|---|---|---|
  | full | Default | .mp4 | mjpeg + flac | — |
  | full | Most compatible video | .mp4 | h264 + aac | — |
  | full | Audio only | .m4a | flac | — |
  | full | Most compatible audio | .m4a | aac | — |
  | noh264 | Default | .mp4 | mjpeg + flac | — |
  | noh264 | Most compatible video | .mkv | mjpeg + flac | No H.264 |
  | noh264 | Audio only | .m4a | flac | — |
  | noh264 | Most compatible audio | .m4a | flac | No AAC (only the codec shows it) |

  It also checks the codecs yt-dlp reports, `Merger` or `ExtractAudio` Processing events, part 2 progress on merges, the title-based name, and that only the finished file is left. Dropping Most compatible audio's `-S` fails it ("flac", expected "aac").
- **Server:** the loopback server now serves a list of files, and the tests copy `queue-ffprobe` next to ffmpeg, as the app has it.
- `codex-qa test "#70"`: **PASS WITH NOTES**, no bugs (`qa/reports/20261018-175313-test-vLEx.md`). Codex's sandbox can't run the onefile yt-dlp (`semctl`), so it ran the loopback suite with the official same-version Python zipapp (checksum-verified); the pinned run below is the real one. Codex's `tests/support/merge_70_qa.rs` (3 tests) is added (D-021), registered in `download_real_d2.rs` so CI runs it:
  - a malformed progress transcript doesn't advance parts or hide Processing (a unit test, so it runs in plain `cargo test`);
  - saved-info (`--load-info-json`) merges keep each stream's packets byte for byte and take ` (2)` names for reserved and Unicode titles;
  - H.264 without AAC still merges, with the audio fallback notice.
- `codex-qa review` round 1: **PASS WITH NOTES**, no findings (`qa/reports/20261018-180248-review-7iUo.md`). Suggested tests, not added: VP9 + Opus `.webm` (the gap D-026 records), and a real ffmpeg merge failure followed by another queued download.
- **Checks (macOS arm64):** fmt, clippy `-D warnings`, `cargo test` 297 passed, the real-sidecar suite with the pinned sidecars 13/13 (about 155 s), `npm test` 204/204.
- **CI (PR #78, run 39348414475):** green on Linux, macOS and Windows; the d70 test and Codex's 3 merge tests passed on all three. No `ci:bundle` label, so bundles were skipped.
- **Filed:** #77, which ytdlp-expert found: `--trim-filenames` counts characters, so long CJK titles probably break Linux's 255-byte limit.

## Done: #69 (NFR) codex-qa watchdog and stale docs (squash-merged from PR #76; Linux/macOS/Windows tests green)
- **The bug:** `run_codex`'s watchdog subshell ran `sleep "$TIMEOUT"` with the caller's stdout/stderr. Killing the subshell left the `sleep` running, holding the pipe, so a caller reading to EOF waited for the full timeout (25 min by default).
- **Fix:** the watchdog redirects its own stdio to `/dev/null`, runs the `sleep` in the background, and kills it from a `TERM` trap. A hung Codex is still killed (its whole process group) and the timeout is still logged.
- **Test:** `qa/tests/codex-qa-watchdog-69.test.mjs` runs a copy of the script in a scratch repo with a fake `codex`: a finished run reaches EOF at once (about 0.2 s with a 20 s timeout), and a hung one is killed at a 1 s timeout, reported, and its pipes close. Against the old script the first test fails (EOF after 20 s).
- `codex-qa test "#69"`: **PASS WITH NOTES**, no bugs (`qa/reports/20261018-142525-test-kmJU.md`). Codex's `codex-qa-watchdog-69-qa.test.mjs` (4 tests) is added (D-021): the watchdog's `sleep` is gone after a success, an early Codex failure and a run with no report; a timeout logs once and kills the whole process group; paths with spaces and Unicode work. Removing the `sleep` cleanup fails 3 of them.
- `codex-qa review` round 1: **PASS WITH NOTES**, no findings (`qa/reports/20261018-142914-review-XUHA.md`). Suggested test, not added: Codex exiting at once, before the watchdog's `sleep` has started. In that tiny window a `sleep` can outlive the run, but it's off the caller's pipes, so EOF isn't delayed; it just exits at the timeout.
- **Checks (macOS arm64):** `bash -n scripts/codex-qa`; `npm test` 204/204. Codex also ran `cargo test` (296 passed), clippy and fmt in its worktree. Linux and Windows not run locally.
- **CI (PR #76, run 39159180307):** green on Linux, macOS and Windows. The watchdog tests ran on Linux and macOS and are skipped on Windows (a Unix bash script). No `ci:bundle` label, so bundles were skipped.
- **Docs (audit P3):** README (smart naming marked M3/M4; M2 status; CI on all three OSes), STATUS "What works" and CI lines, ARCHITECTURE (built vs **Planned** sections, today's item states, a Persistence section per D-014/D-020/D-025, `yt-dlp -U` marked planned for #21), and the PRD's format list (all four presets) and persistence line.

## Done: #68 (Q7, D-025) the save warning can't be lost (squash-merged from PR #75; Linux/macOS/Windows tests green)
- **The bug:** `App.tsx` swallowed a failed `queue://storage` registration, so a later save failure (a full disk, permissions) never showed D-025's warning.
- **Fix:** when registration fails, the app reads `queue_storage_problem` every 2 s and sets or clears the warning; the timer stops on unmount. A reply is used only if it's newer than the last one applied, and an event counts as newer than every read started before it. So a late reply can't hide or bring back a warning, and replies slower than the interval still land.
- **Tests:** a #68 test in `queue-ui.test.mjs`. Codex's `storage-listener-q7-68-qa.test.mjs` (10 tests): Unicode text, rejected reads, event precedence, StrictMode, cleanup, out-of-order replies. Plus 2 for review round 1's cases. Fault tests: removing the polling or the cleanup, or restoring either earlier ordering rule, fails them.
- `codex-qa test "#68"`: **FAIL**, then fixed (`qa/reports/20261018-113843-test-Jq9b.md`): older replies overwrote newer ones. Codex's tests are added (D-021).
- `codex-qa review` round 1: **FAIL**, then fixed (`qa/reports/20261018-114333-review-ndOG.md`): the first ordering fix dropped every reply slower than the poll.
- Round 2: **PASS WITH NOTES** (`qa/reports/20261018-114616-review-2Yej.md`). Its P3 (this handoff) is done. Suggested tests, not added: a registration that succeeds after unmount, and a recovery event while an older warning read is pending.
- **Checks (macOS arm64):** `npm run build`, `npm test` 198/198. Frontend only; the Rust suites were not rerun locally.
- **CI (PR #75, run 39150714383):** tests green on Linux, macOS and Windows. No `ci:bundle` label (frontend only), so bundles were skipped.

## Done: #67 (Q7, D2) stop downloads and metadata fetches when Queue quits (squash-merged from PR #73; 4-OS bundles green)
- **The bug:** on exit Queue saved the queue but never stopped yt-dlp/ffmpeg. On macOS/Linux they run in their own process group, so a download kept running after Queue quit, and a relaunch's #45 cleanup deleted its staging folder. Windows' job object (`KILL_ON_JOB_CLOSE`) already killed them.
- **`proc`:**
  - A global shutdown state (`stopping`, live trees, running jobs) under one lock. `spawn_tree` refuses once stopping.
  - `shut_down()`, `wait_for_trees`, `wait_idle`, and `job()` guards held by each download/fetch until its result is recorded.
  - Quit-aware waits: `Tree::wait_unless_quitting`, `recv_until`, `sleep_unless_quitting` (the 403 retry pause).
  - `Tree::terminate` waits up to 1 s until the tree is really gone (Unix: the group is empty; Windows: the job has no active processes).
  - `Tree::finish` stops leftover descendants right after a run, while the group is certainly ours. Drop only stops an unfinished tree whose leader is unreaped, so a reused group ID is never signalled.
- **Downloads/fetches:** their wait loops stop their own tree on quit. A failure during a quit is not recorded: the row stays Downloading/Fetching, so it comes back interrupted or re-fetches after a restart. A success is still recorded. The cross-volume copy stops between 1 MiB chunks and removes its partial file. The Download all runner starts nothing more.
- **Exit:** `shut_down` → `wait_idle(5 s)` → final save.
- **Tests:**
  - `tests/quit_q7_67.rs`: a hanging download with a pipe-holding descendant plus a fetch, quit; everything exits within 5 s; new work refused; jobs hold up the save; the copy aborts; successes recorded.
  - Codex's `tests/quit_q7_67_qa.rs` (6, each in its own process): closed stdout, orphans holding stdout or stderr, SIGTERM ignored → SIGKILL, restored rows, failed-spawn accounting.
  - `native_a_descendant_left_after_the_run_is_stopped_with_its_tree`.
  - `tests/support/native.rs` (the shared fixture builder and exit check; macOS/Linux zombies count as exited).
- **Fault tests:** removing each stop check, the tree count, `finish()`, the drop cleanup or the copy's quit check fails its test.
- `codex-qa test "#67"`: **FAIL**, then fixed (`qa/reports/20261017-142907-test-OxV3.md`). A download whose stdout closed, and metadata reader waits after the leader exited, ignored the quit; fixed with the quit-aware waits. Codex's tests are added. Its instant exit checks were relaxed to a bounded `exits_soon` (≤1 s), because a SIGKILLed process stays visible for milliseconds on macOS (1 in 4 runs; gone 200 ms later); 10/10 passes after.
- `codex-qa review` round 1: **FAIL**, then fixed (`qa/reports/20261017-144350-review-bzNG.md`): descendants that let go of the pipes escaped (now `finish`/drop cleanup), and a success during a quit was discarded (now recorded; job guards; the copy aborts).
- Round 2: **FAIL** (`qa/reports/20261017-145426-review-kbdi.md`). (1) A reused process-group ID could be signalled on drop: fixed (`finish` + the drop rule). (2) A write blocking past the quit wait, or a crash mid-copy, can leave a cut-off file under the final name. **Owner accepted it for #67** (D-014); it's **#72**, next in M2.
- Round 3: **PASS WITH NOTES** (`qa/reports/20261017-154848-review-OzO5.md`). Only the accepted #72 limitation, plus this handoff (now updated). Suggested tests not added: a quit after a copy has written bytes, the exit handler with a delayed successful download, and a quit during a real 403 pause.
- **Checks (macOS arm64):** fmt, clippy, `cargo test` 296 (14 ignored), real-sidecar loopback tests, `npm test` 185/185. **CI (run 39077927179):** green on Linux, Windows and macOS, plus all 4 bundles. The first run failed on Windows only in the detached-descendant test, because a Windows child inherits its parent's pipe handles even with null stdio. That test is now Unix-only (the job object covers Windows). The Windows quit tests then passed. **Owner in the dev app (macOS, 2026-10-17):** quit (⌘Q) in the middle of a real download. Afterwards I found no yt-dlp/ffmpeg process left, an empty `downloads` staging folder, and `queue.json` saved with that row still `downloading` (so it restores as interrupted) and the earlier finished row kept as done.

## Done: #65 (NFR) harden #41's native tests (squash-merged from PR #66)
- **Windows flake:** the two metadata-timeout tests now allow 3 s (`START`) for a freshly copied fixture to start, instead of 300/500 ms, and require finishing within 10 s (`PROMPT`). The fixtures run 30 s, so that still proves the timeout stopped them.
- **Orphan exit:** the held-pipe descendant writes a heartbeat every 50 ms, and the test checks it stops. Mutation check: with the Unix group kill disabled, the heartbeat check failed while the old time bound still passed.
- **Remote guard:** `test-linux.test.mjs` runs the extracted `GUARD` heredoc against a scratch HOME. Mutation check: breaking its `case "$real"` line fails the test.
- `codex-qa test "#65"`: **PASS WITH NOTES**, no bugs (`qa/reports/20261017-120012-test-5fpu.md`). Codex's tests are added (D-021): slow-start scenarios with per-OS PID-exit checks (`kill(pid, 0)` plus Linux zombies; Windows `OpenProcess`/`GetExitCodeProcess`), and `qa/tests/test-linux-65-qa.test.mjs` (4 tests: the whole script with local `ssh`/`rsync` stubs, no host contacted).
- `codex-qa review`: **PASS WITH NOTES** (`qa/reports/20261017-120543-review-W54q.md`). Its P3 (this handoff was stale) is fixed. Optional tests, not done: a descendant that keeps only stderr open, and a Unix descendant that ignores SIGTERM.
- **Checks (macOS arm64):** fmt, clippy, `cargo test` 288 (14 ignored), `npm test` 185/185. **CI (run 39055679396):** green on Linux, Windows and macOS on the first run; on Windows both timeout tests and the PID-exit test passed.

## Done: #42 (D2) download failure-path regression tests (squash-merged from PR #64)
- `download::place` and `copy_no_clobber` behave as before. Internally the hard link, copy and sync are separate steps (a private `Steps` struct of fn pointers, `STEPS` in production), so a test can fail any one of them.
- **Unit tests:** cross-volume fallback (injected EXDEV), a taken name never copies, mid-copy and sync failures remove the partial file and keep the source (the sync test runs the real copy, so dropping `sync_all` fails it), and a real cross-volume move against `QUEUE_QA_OTHER_VOLUME` (a folder on another drive; must be valid when set) or Linux's `/dev/shm` (skips when absent or read-only).
- **UI:** `qa/tests/listeners-d2-42.test.mjs`. Under StrictMode with delayed registration, oldest or newest first, exactly one listener per event survives, delivers completion, and unmount removes everything. It keeps its own registry because `@tauri-apps/api` 2.12.2's event mock never removes a listener (`unlisten` sends `eventId`, the mock reads `id`).
- **Owner's exFAT SSD (2026-10-17):** a hard link within it fails with ENOTSUP and one from the internal disk with EXDEV. The real cross-volume move passed with `QUEUE_QA_OTHER_VOLUME` there. With `TMPDIR` on it, real downloads passed 9/10. All failures were macOS `._` AppleDouble files counted by the tests (a file count, and staging folders, which in the app live on the internal disk). No Queue bug.
- Mutation checks: removing App.tsx's cancelled-unlisten line fails both listener tests; removing the sync call fails the sync test.
- `codex-qa test "#42"`: **PASS WITH NOTES**, no bugs (`qa/reports/20261016-193552-test-szg6.md`). Codex's tests are added (D-021): `place_failure_d2_42_qa.rs` (6) and 4 more StrictMode tests.
- `codex-qa review`: **PASS WITH NOTES** twice (`qa/reports/20261016-195947-review-XN6W.md`, `qa/reports/20261016-200220-review-0jGv.md`). Both P3s are fixed: the sync test replaced the whole copy step, and the Linux test failed rather than skipped on a read-only `/dev/shm`. Suggested tests, not done: a Download all run where placement fails for the first item, and runner/storage event delivery after the StrictMode replay.

## Done: #45 (D2) clean up staging left by an interrupted download (squash-merged from PR #63; D-014)
- `download::stale_work_dirs(cache)` lists earlier runs' leftovers in the app cache: `downloads/item-*` work dirs (D-014) and `info/session-*` saved `-J` folders (D-017, never reused after a restart). Only real folders with those names are listed, never files or symlinks (`DirEntry::file_type` doesn't follow links).
- In `lib.rs` setup, only when this copy holds the queue lock (so another copy's running download is never touched), the list is taken before this run creates its own folders and deleted on a background thread.
- **Checks:** `cargo test` 268 (new test: matching folders, Unicode names, plain files, other folders, and a symlink whose target survives); clippy/fmt clean (macOS arm64). Live: after the dev app restarted with this code, `~/Library/Caches/dev.mcclease.queue/downloads` and `info` were empty, both modified at the restart. The earlier contents weren't captured.
- `codex-qa test "#45"`: **FAIL**, then fixed (`qa/reports/20261015-220139-test-OrFe.md`). If `<cache>/downloads` or `<cache>/info` was itself a symlink, `read_dir` followed it and the cleanup deleted matching folders elsewhere. Now each container must be a real folder (`symlink_metadata`), or it's skipped. Codex's 8 tests are added (D-021), `stale_staging_d2_45_qa.rs`, including both regressions. `cargo test` 276.
- `codex-qa review` round 1: **FAIL** (P2, a TOCTOU race; `qa/reports/20261015-220649-review-BWJW.md`): `downloads` could be swapped for a symlink between listing and deleting. **Owner's decision: re-check and accept.** `download::remove_stale` re-validates the folder and its parent as real folders right before `remove_dir_all`, and setup uses it. New test: a container swapped for a symlink after listing is refused, and the outside data survives. The remaining sub-millisecond window, needing a process that can already write the user's cache, is an accepted limitation (D-014). The full fix (per-OS handle-based no-follow deletion) was declined as disproportionate. `cargo test` 277.
- `codex-qa review` round 2: **PASS WITH NOTES** (`qa/reports/20261015-221003-review-Yop9.md`). Its P3 is fixed: the QA integration tests now delete with `download::remove_stale`, the production path. Suggested tests, none blocking: startup without the queue lock, a candidate itself swapped for a symlink, and Windows junctions.

## Done: #13 (Q8) paste several links at once (squash-merged from PR #62)
- **UrlBar:** an `onPaste` handler catches text with more than one non-blank line (any line ending). It stops the field from joining the lines into one bad link and calls `onAddMany(lines)`. A single-line paste is unchanged, and anything typed in the field stays.
- **App `addMany`:** adds each line in order through the normal `queue_add`, so each validates, checks duplicates and fetches info as usual. It then shows a summary toast, e.g. "Added 2 of 4 links: 1 already in the queue, 1 not a link.", and names the lines that weren't links in the alert, literally, up to 3, each shortened to 60 characters.
- **Pure helpers** in `queue.ts`: `splitLinks` and `addManySummary`. The field's placeholder now says links can be pasted one per line.
- **Checks:** `npm run build` OK; `npm test` 166/166 (4 new). No Rust changes (macOS arm64).
- `codex-qa test "#13"`: **PASS WITH NOTES**, no bugs (`qa/reports/20261015-211352-test-JyIx.md`). Its 8 tests are added (D-021): `paste-q8-13-qa.test.mjs` (Unicode, duplicates, rejected IPC, order, races, removal, a 100-link paste). `npm test` 174/174. Native clipboard behavior in each OS's webview is untested.
- `codex-qa review`: **PASS WITH NOTES**, with no findings (`qa/reports/20261015-211925-review-NIVp.md`). Suggested tests, none blocking: a native clipboard paste in each OS's webview, and a batch through real Tauri IPC.

## Done: #12 (Q7) the queue survives restarts (squash-merged from PR #61; D-025; 4-OS bundles green)
- **Owner's choices:** keep finished and failed rows. An interrupted download comes back Queued with a note and waits; nothing starts by itself.
- **`queue.rs`:**
  - `to_json` and `from_json` handle a `SavedQueue {version: 1, items}`, keeping id, link, status, video info and notice. `from_json` rebuilds each duplicate key from the link, turns Downloading or Processing into Queued with `INTERRUPTED`, drops invalid links and repeated ids, and keeps ids counting.
  - `load` moves a damaged file aside to `queue.json.bad`.
  - A `changes` counter goes up on every saved-worthy change except progress.
  - `fetching()` lists the rows to fetch again.
- **`settings.rs`:** the atomic writer is now the shared `write_atomic`.
- **`lib.rs`:** the queue is loaded in `setup` from `app_data_dir/queue.json`, and restored Fetching rows go to the metadata worker. A saver thread runs `save_queue` every 0.5 s when `changes` moved, building the JSON under the lock and writing outside it, plus a final save on `RunEvent::Exit`.
- **UI:** a queued row shows its notice, which clears when it starts.
- **Checks:** `cargo test` 251; clippy/fmt clean; `npm run build` OK; `npm test` 157/157 (macOS arm64).
- **Owner check (dev app, 2026-10-15):** quit mid-download, and `queue.json` held the row as downloading. After relaunch the finished video was still listed, as chosen.
- `codex-qa test "#12"`: **FAIL**, then fixed (`qa/reports/20261015-195325-test-mDTX.md`):
  1. If moving a damaged `queue.json` aside failed (e.g. `queue.json.bad` was a folder), the next save destroyed the only copy. Now `set_aside` uses `queue.json.bad`, or a unique `queue.json.bad-<time>` if that's taken. If even that fails, `load_checked` reports the file isn't safe to save over, and `lib.rs` disables queue saving for that session.
  2. A saved id of `u64::MAX` made the next add overflow and panic. Now ids use `checked_add` (adding fails with "The queue is full…"), and restored rows with id 0 or `u64::MAX` are dropped.
  Codex's tests are added (D-021): `persistence_q7_12_qa.rs` (12) and `persistence-q7-12-qa.test.mjs` (2). One check was loosened, so a second damaged file goes to a unique `.bad-` name instead of overwriting the first. `cargo test` 263, `npm test` 159/159.
- `codex-qa review` round 1: **FAIL**, then fixed (`qa/reports/20261015-200125-review-wzOV.md`). Any read error counted as "no file, safe to save", so an existing `queue.json` that couldn't be read (permissions, a disk error) would be replaced on the first change. Now only `NotFound` means empty and writable; any other read error starts empty with saving off. New unix test: an unreadable file is never saved over. Changes made during a save are covered by the change counter: the saver records the count it snapshotted, so later changes are written on the next 0.5 s tick and at exit. `cargo test` 264.
- `codex-qa review` round 2: **FAIL** (P1), then fixed (`qa/reports/20261015-200445-review-RE6K.md`). Two running copies, such as a dev build and an installed app sharing app data, could overwrite each other's `queue.json`. The owner chose "one copy only":
  - The official `tauri-plugin-single-instance` (=2.5.1, 16 days old; the 2.5.3 and 2.5.4 releases were too new) is registered first. Launching again brings the open window to the front.
  - As a backstop, `lock_queue` holds an exclusive `std::fs::File::try_lock` on `queue.lock` for the whole run, and without it the queue is never saved.
  Checked live on macOS: a second launch of the dev binary exited by itself with code 0, leaving one process. New test: `only_one_running_copy_can_hold_the_queue_lock`. `cargo test` 265.
- `codex-qa review` round 3: **FAIL**, then fixed (`qa/reports/20261015-201834-review-08cD.md`). Tauri releases the single-instance guard before the app's final save, so a relaunch in that moment got no `queue.lock` and silently ran a session that never saved. Now startup waits up to 10 s for the lock (`lock_queue_waiting`) before loading, so it reads the exiting copy's final save. If it still can't get the lock, or a damaged or unreadable file blocks saving, the window shows a red alert that this session won't be saved (`queue_storage_problem`, `data-role="unsaved"`). Never silent. New tests: the wait, giving up, and the alert shown literally or absent. `cargo test` 266, `npm test` 161/161.
- `codex-qa review` round 4: **FAIL**, then fixed (`qa/reports/20261015-202346-review-Z9y7.md`). A save that failed after startup (disk full, folder became read-only) was swallowed silently. Now `persist()` reports it: the storage problem can change during a session, and a failed write sets "Queue couldn't save the list (reason)… It keeps trying." and emits `queue://storage`. The saved count doesn't move, so the next 0.5 s tick retries with every pending change, and the next good write clears the warning (emitting `null`). The window listens and shows or clears the alert live. New tests: Rust `a_failed_save_is_reported_retried_and_cleared_once_saving_works`, with an injected writer; UI warning shown, then cleared. `cargo test` 267, `npm test` 162/162.
- `codex-qa review` round 5: **PASS WITH NOTES**, with no findings (`qa/reports/20261015-202727-review-WSZ5.md`). Suggested tests, none blocking: a change made during a paused save lands in the next save; quitting before the first 0.5 s tick keeps the change; a slow startup status read can't hide a newer warning.

## Done: #59 (Q2 bug) re-adding a link whose download finished (squash-merged from PR #60)
- **Owner report (2026-10-15):** downloaded a music video with Audio only (`.opus`), then re-added the link to get Most compatible audio (`.m4a`). It was refused as a duplicate, because a Done row still blocked its link (only Failed rows were exempt, since #5).
- **Owner's decision:** a finished row isn't "in the queue" (PRD Q2). `Item::is_active()` (Fetching, Queued, Downloading, Processing) now decides duplicates in `Queue::add` and the retry guard. A finished link starts a new row with the current Format; a name clash saves as `Title (2).ext` (N2), never overwriting.
- **Tests changed to the new rule:**
  - `queue_q2.rs`: `done_rows_still_block…` becomes `only_active_rows_block_duplicates…`, now also covering Processing;
  - `queue_q6_qa.rs`: a finished copy no longer blocks a retry.
  New unit tests: a finished row doesn't block its link (written another way) while an active copy does; and a retry is allowed beside a finished copy.
- **Checks:** `cargo test` 241; clippy/fmt clean; `npm test` 154/154 (macOS arm64).
- `codex-qa test "#59"`: **PASS WITH NOTES**, no bugs (`qa/reports/20261015-190439-test-Xfo0.md`). Its tests are added (D-021): `readd_q2_59_qa.rs` (5) and `readd-q2-59-qa.test.mjs` (2). `cargo test` 246, `npm test` 156/156.
- `codex-qa review`: **PASS WITH NOTES**, with no findings (`qa/reports/20261015-190957-review-CbX4.md`). Suggested tests, none blocking: a backend-level re-add that checks the second download gets the new format's flags (format capture is already tested in #11), and a failing re-added item during Download all.

## Done: #11 (D2) format presets (squash-merged from PR #58; D-015; 4-OS bundles green)
- **`download::Format`:** `Default` adds no flags. The others add exactly D-015's flags:
  - `CompatibleVideo`: `-S vcodec:h264,…,aext:m4a --merge-output-format mp4/webm/mkv`;
  - `Audio`: `-x`;
  - `CompatibleAudio`: `-f ba/b -S acodec:aac,aext:m4a,vext:mp4 -x`.
  A test checks that no format ever adds `-t`, `--remux-video`, `--recode-video`, `--audio-format` or a forced `mp4` merge. `run_with_retries_format` carries the format; the existing functions keep `Default`, so their callers are unchanged.
- **Notice:** `Format::notice` flags a "most compatible" download whose file isn't `.mp4`/`.m4v` (video) or `.m4a`/`.aac`/`.mp3` (audio). The wording is OS-neutral. `Queue::noticed` adds it to the Done row (`Item.notice`, cleared when the row starts again), and the UI shows it in amber.
- **Settings:** `format` lives in `settings.json`; files from before #11, and unknown values, mean Default. `settings_format` and `settings_set_format` read and save it. Settings has a "Format" radio group (`FormatPicker.tsx`) that's disabled until the saved value is known and reverts if a save fails. Downloads capture the format when they start.
- **ffmpeg:** `--enable-decoder=vp9` and `--enable-demuxer=avi` are added. macOS arm64 is about +1.2 MB (ffmpeg +15.5%, ffprobe +16.8%), and the build still reports LGPL 2.1+.
- **Checks (macOS arm64):** `cargo test` 230; clippy/fmt clean; `npm test` 148/148; `fetch-sidecars --check` OK. Real-sidecar tests pass with the new ffmpeg, network included: `download_real_d2` 9 (the new `d11_real_formats…`: Audio keeps the WAV bytes, and the compatible formats fall back with a notice), `retry_d2` 2, `meta_q3` 2. Use `ci:bundle` (the ffmpeg build changed).
- `codex-qa test "#11"`: **FAIL**, then fixed (`qa/reports/20261015-070419-test-lORt.md`). A `format` value from a newer version made the whole `settings.json` fail to load, which reset a chosen download folder to Downloads. My own test had encoded that. Each setting now falls back to its default on its own (`or_default`), keeping the rest of the file. Codex's tests are added (D-021): `format_d2_11_qa.rs` (6) and `format-d2-11-qa.test.mjs` (6). `cargo test` 236; `npm test` 154/154.
- `codex-qa review` round 1: **FAIL**, then fixed (`qa/reports/20261015-071403-review-JPtt.md`). The notice judged by extension alone, but an `.mp4` can hold AV1, and H.264 can come in `.mkv`. yt-dlp now also writes the chosen `vcodec|acodec` (`--print-to-file after_move:…`, to `queue-codecs.txt` in the work dir). `run_with_retries_saved` returns them, and `Format::notice_for` decides from the real codecs, named H.264, AV1, VP9, AAC, Opus and so on. It falls back to the extension when yt-dlp reports `NA`. New unit tests cover AV1 in MP4, Opus in MP4, H.264 in MKV, no-video sites and unknown codecs. A new real YouTube test checks that "Most compatible video" gives `.mp4` with `avc1` and `mp4a` reported and no notice. `cargo test` 238.
- `codex-qa review` round 2: **FAIL**, then fixed (`qa/reports/20261015-073254-review-1ZjY.md`). With one codec unknown (`av01|NA`, `NA|opus`), the known problem was ignored and the extension decided. Now each known codec is judged on its own; only when nothing known is wrong does an unknown codec fall back to the extension. New tests: the partial-codec cases, and a fake-yt-dlp retry test showing the successful attempt's `queue-codecs.txt` is used, never the failed attempt's, and is never taken for the download. `cargo test` 239.
- `codex-qa review` round 3: **PASS WITH NOTES** (`qa/reports/20261015-075336-review-XFNt.md`). Its P3 is fixed: the real format test now uses `run_with_retries_saved` and `notice_for`, like the app, and asserts yt-dlp's report for the WAV page (`vcodec=none`). Not added, from its suggestions: a site offering low-resolution H.264 alongside higher-resolution AV1 (live YouTube covers the H.264 choice), and changing the preset mid-download (the format is captured at start; covered by code inspection).
- **Installers at the #11 merge (CI artifacts):** dmg 78/81 MB (arm64/x64), NSIS 49 MB, MSI 62 MB, deb 85 MB, AppImage 156 MB. Under D-013's 256 MB.

## Done: #41 (NFR) native tests on Linux, Windows and macOS; the repo went public (squash-merged from PR #57; D-023, D-024)
The owner asked for tests that actually run and pass on all three OSes, using hosted runners and their Ubuntu box. The owner's choices: keep Rust pinned (D-010); extend `build.yml` as #41 rather than add a separate `ci.yml`.
- **CI (`build.yml`):** `check` is now a `test` matrix (`ubuntu-24.04`, `windows-2025`, `macos-26` arm64; `fail-fast: false`) with each OS's own sidecars. It runs `npm run build`, `npm test`, fmt, clippy `-D warnings`, `cargo test --locked` and the real-sidecar loopback tests. Bundles need `test`.
- **Green before billing stopped it:** `test (linux)`, `test (windows)`, `test (macos)` and a self-hosted box job on commit `434d58e`.
- **Bugs the new runs found, all fixed:**
  1. Windows clippy: `proc.rs` imported Unix-only time types.
  2. The "Text file busy" flake (open problem 5). It reproduced about 20 times in 15 runs on the 16-thread box. `proc::spawn_tree` now retries ETXTBSY briefly on Unix; 0 failures in 75 runs after the fix.
  3. Windows: a test stepped 1 ns at the info-freshness cutoff, but Windows' SystemTime counts 100 ns. It now steps 1 µs.
- `codex-qa test "#41"`: **FAIL**, then fixed (`qa/reports/20261014-201623-test-u22j.md`). Two parts of #41 were missing:
  1. CI never ran the real-sidecar loopback tests. They now run in `test` and in `scripts/test-linux.sh`.
  2. There was no Windows download fixture. Codex's tests are added (D-021): `native_download_41_qa.rs` builds a tiny Rust fake yt-dlp (`tests/support/native_sidecar_41.rs`) with `rustc`. Its 5 portable tests cover Unicode argv and paths, collisions, pipes, a 403 retry, timeouts and an orphaned descendant. It adds 2 Linux-only ETXTBSY tests, plus a CI check that the loopback step exists.
- **Actions minutes ran out:** about 3,100 billed minutes in 6 days against the private plan's 2,000. Mostly macOS bundles (about 48%) and the macOS ffmpeg job (about 16%), both at 10×. GitHub stopped starting jobs.
- **Going public (2026-10-14, the owner's decision; D-023):**
  - **History scan:** gitleaks over all 56 commits, including GitHub's pre-squash `refs/pull/*`, found no leaks. No binaries were ever committed, and the only email addresses are the owner's and noreply ones.
  - **Box runner removed:** unregistered on GitHub (0 runners). The owner runs `sudo bash ~/queue-box-runner-remove.sh` on the box to remove the service and the `gh-runner` user; the build packages stay for `scripts/test-linux.sh`.
  - **CI simplified:** the `test-box` job, the cost-gating `plan` job (`ci-plan.sh`) and `.github/actionlint.yaml` are removed; the full matrix runs on every PR. A config test asserts there's no self-hosted runner, no `pull_request_target` and no secrets.
  - **LAN details** removed from the current docs (they remain in history; they're private, unreachable addresses).
- **Linux box:** `chrisbeast` (Ubuntu 26.04, Ryzen, 16 threads) runs `scripts/test-linux.sh` over SSH; section C of `docs/QA.md` covers it. Passes, including the loopback and ETXTBSY tests.
- **Local checks:** `cargo test` 225, `npm test` 141/141, actionlint and shellcheck clean.
- **License and public-facing files (D-024):** MIT OR Apache-2.0 (`LICENSE-MIT`, `LICENSE-APACHE`; `Cargo.toml`, `package.json` and the lockfile's root entry). Also added:
  - `THIRD_PARTY_NOTICES.md`: yt-dlp (Unlicense source; the shipped binary is GPLv3+), deno MIT, and the LGPL FFmpeg build with its exact source and build script. This rewrite of an existing file first dropped the GPLv3+ note and the FFmpeg trademark line; both are restored;
  - `SECURITY.md`, which asks for private vulnerability reports;
  - `CONTRIBUTING.md`: issues welcome, and an issue before any PR;
  - the README's responsible-use and License sections.
- **Public (2026-10-14):** the owner flipped it. Set: fork-PR workflows need approval for all outside contributors; private vulnerability reporting; secret scanning with push protection; Dependabot alerts and security updates (no open alerts). The box runner service and user were removed (`queue-box-runner-remove.sh`, run by the owner).
- **CI on free runners:** `test (windows)` first failed 2 of 8 real-sidecar tests with WSAECONNABORTED (10053). On Windows, a socket accepted from the fixture's non-blocking listener is non-blocking too, so a read could hit WouldBlock and drop the connection. Fixed by setting it blocking. Run on `99cb845`: green on all three test jobs and all 4 bundles.
- `codex-qa review` round 1: **FAIL**, then fixed (`qa/reports/20261014-215725-review-MExm.md`), both in `scripts/test-linux.sh`:
  1. The box never rebuilt a stale ffmpeg. It now stores a fingerprint of `build-ffmpeg.sh` and `sidecars.json` and rebuilds when it changes or a binary is missing.
  2. ssh split quoted arguments. Host, folder and xvfb values are now validated as plain (openrsync has no `--protect-args`), and the ssh arguments are quoted with `printf %q`. `qa/tests/test-linux.test.mjs` covers this. Verified on the box.
- `codex-qa review` round 2: **FAIL** (P1), then fixed (`qa/reports/20261014-220204-review-pUlL.md`). `QUEUE_LINUX_DIR=.` passed validation, which would have pointed `rsync --delete` at the box's whole home folder. Two layers now prevent it:
  1. Every path segment must start with a letter or digit.
  2. Before any sync, a box-side guard resolves the folder with `realpath`. It must be strictly inside the home, and if it already has files it must carry `.queue-test-checkout`, which the script creates.
  Tested on the box: a symlink to the home and an unrelated folder with files were both refused, with nothing touched. A normal run passes. `npm test` 144/144.
- `codex-qa review` round 3: **PASS WITH NOTES** (`qa/reports/20261014-220617-review-sZab.md`). Two P3s, both about test strength, are left as follow-ups:
  1. The orphan-timeout test doesn't assert that the descendant actually exited.
  2. `test-linux.test.mjs` checks the remote guard's text rather than running it (it was verified by hand on the box).
- **Final CI on `3293625`:** green on `test (linux/windows/macos)` and all 4 bundles.

## Done: #39 (D7) Open folder and Show in folder (squash-merged from PR #56; 4-OS bundles green)
- **Open folder** (next to "Saving to"): `open_download_folder` opens the current download folder with `reveal::open_folder` (see the review rounds below for each OS). A chosen folder that's gone gives D-020's "isn't available" reason.
- **Show in folder** on Done rows: `reveal_download(id)` looks up the row's file with `Queue::saved_file` (Done rows only), checks it still exists ("… isn't there anymore. It may have been moved or deleted."), then calls `reveal::reveal`, which selects the file. On Linux without `FileManager1`, it opens the folder and returns a notice that the UI shows as a toast.
- **Scope (D-022):** both commands take no path from the UI: the folder is the current download folder, and a reveal takes a row id. `tauri-plugin-opener` (=2.7.0) is a Linux-only dependency, used for one Rust function and never registered, so the webview gets no opener permission. All blocking work runs on worker threads.
- **Per-OS wording:** `src/platform.ts` (`detectOs`, `wordingFor`) gives "Show in Finder" / "Show in File Explorer" / "Show in folder" and the tooltip "Open the download folder in Finder / File Explorer / your file manager". It also holds the ⌘, / Ctrl+, shortcut from #36.
- **Checks:** `cargo test` 210 passed; clippy/fmt clean; `npm run build` OK; `npm test` 128/128 (macOS arm64). The file-manager behavior needs a manual check on each OS; CI builds all four with `ci:bundle`.
- `codex-qa test "#39"`: **PASS WITH NOTES**, no bugs (`qa/reports/20261013-201159-test-nrRC.md`). Its tests are added (D-021): `folder_d7_qa.rs` (6) and `folder-d7-39-qa.test.mjs` (9). `cargo test` 216 passed; `npm test` 137/137; clippy/fmt clean.
- `codex-qa review` round 1: **FAIL**, then fixed (`qa/reports/20261013-201902-review-J6cA.md`):
  1. Both commands ran on the main thread, so a slow network folder or a stuck Linux file manager could freeze the window. They're now async: filesystem checks, `open_path`, and the Windows/Linux reveal run in `spawn_blocking`. The macOS reveal goes to the main thread with `run_on_main_thread`, as AppKit requires, and returns at once.
  2. Linux: opener 2.7.0's portal fallback is broken (service and interface names swapped, and it passes a URI instead of a file descriptor), and 2.7.1 only changes iOS. If `FileManager1` can't select the file, Queue now opens the file's folder with `open_path` (xdg-open) instead of failing.
  The non-macOS branch can't be compiled locally (a Windows cross-check needs Windows resource tools). Linux `check` and the `ci:bundle` Windows build cover it. `cargo test` 216, `npm test` 137/137.
- `codex-qa review` round 2: **FAIL**, then fixed (`qa/reports/20261013-202339-review-kw59.md`):
  1. The macOS reveal still canonicalized the path on the main thread, inside opener.
  2. On Windows, opener 2.7.0 drops most `SHOpenFolderAndSelectItems` errors and reports success.
  The new `reveal.rs` does its own reveal on each OS, all on a worker thread:
  - macOS: `/usr/bin/open -R <path>`, args as an array, with failure from the exit status.
  - Windows: `SHOpenFolderAndSelectItems` through `windows-sys` (features `Win32_System_Com` and `Win32_UI_Shell_Common` added to the same pinned 0.61.2), with the HRESULT reported.
  - Linux: opener's `FileManager1` reveal, falling back to opening the folder.
  `reveal.rs` was type-checked and clippy-clean for `x86_64-pc-windows-msvc` in a scratch crate; Linux can't be cross-checked here (GTK system libraries), so CI `check` covers it. New macOS test: a failed reveal is reported. `cargo test` 217.
- `codex-qa review` round 3: **FAIL** (`qa/reports/20261013-202848-review-FCeh.md`):
  1. The Linux fallback opened the folder, without selecting the file, yet reported success.
  2. Opener's detached folder launchers report success before checking anything.
  The owner chose "fix both now". `reveal.rs` now owns every launch, and each reports its failure:
  - macOS: `open <dir>` and `open -R <file>`, checking the exit status.
  - Windows: `ShellExecuteExW` with the "explore" verb, `SEE_MASK_FLAG_NO_UI` and `SEE_MASK_NOASYNC`, plus `GetLastError`; reveal uses `SHOpenFolderAndSelectItems`.
  - Linux: `xdg-open <dir>`, checking its exit status (round 4 removed a 10 s cutoff). Reveal tries `FileManager1` and otherwise opens the folder through that checked path and returns a notice ("Opened the folder, but your file manager couldn't select …"), which the UI shows as a toast, not an error.
  The opener plugin is now a Linux/BSD-only dependency. More `windows-sys` features, same pinned version: `Win32_UI_Shell`, `Win32_System_Registry`. Cross-checks in a scratch crate: Windows clippy is clean, and the Linux branch is clippy-clean on the host with its cfg swapped. New tests cover launcher exit status, arguments passed byte for byte, macOS open/reveal failures, and the toast notice. `cargo test` 219; `npm test` 138/138.
- `codex-qa review` round 4: **FAIL**, then fixed (`qa/reports/20261013-212009-review-qS6R.md`):
  1. A launcher still running after 10 s counted as success and was never reaped. `launch` now waits for the real exit status, with no timeout. It runs on a worker, so the window never blocks, and the child is always reaped.
  2. Windows Open folder called the shell without COM. A `with_com` helper (STA, balanced `CoUninitialize`) now wraps both shell calls.
  New test: a slow launcher that fails is reported as a failure. `cargo test` 220; Windows and Linux branches clippy-clean in the scratch crate.
- `codex-qa review` round 5: **PASS WITH NOTES** (`qa/reports/20261013-213127-review-T6IQ.md`). Its P3 (STATUS and BACKLOG still described the old opener-based design) is fixed. Its suggested tests, none blocking:
  - backend-command tests (missing id, deleted file, unavailable folder, launcher failure);
  - Windows HRESULT, Unicode and UNC cases;
  - Linux `FileManager1` and fallback cases;
  - native happy-path checks on each OS.

## Done: #36 (PRD §6.4) settings screen (squash-merged from PR #55)
- **Panel, not a window:** the PRD asks for "a single window". A ⚙ button next to the link field opens Settings over the queue, as does ⌘, on macOS or Ctrl+, elsewhere; the tooltip shows the right one.
  - It's a `role="dialog"` with `aria-modal`, and the queue behind it is `inert`.
  - Focus moves to ✕ on open and returns to the opener on close. Escape or ✕ closes it.
- **First section, Downloads:** the download-folder control (D1). The folder state moved into `useDownloadFolder`, which the app calls once and shares between the main "Saving to" line and Settings, so both agree and the folder is read once. `FolderPicker` still works standalone, as Codex's D1 tests use it.
- Only working controls are shown; later items add sections (#11, #17, #25/#31/#32, #21, #20).
- **Owner check (dev app):** ⚙ opened Settings and the folder change worked, but Escape did nothing. It only worked while focus was inside the panel, and a mouse click on the panel background drops focus to the body. Fixed: a window-level Escape listener closes Settings, with or without ⌘/Ctrl, plus a new test. Retested by the owner: Escape closes Settings, and ⌘, opens it.
- `codex-qa test "#36"`: **FAIL**, then fixed (`qa/reports/20261013-193855-test-s3D5.md`). Under React StrictMode (used by `main.tsx`), the panel's mount effect ran twice. The replay recorded the ✕ button as the opener, so closing left focus on the body instead of the gear. Now `App` records the opener before the queue goes inert and restores focus after it isn't. Codex's tests (`settings-screen-36-qa.test.mjs`, 14 tests) are merged. From now on, QA-written tests are added by default, minus their STATUS edits (D-021; CLAUDE.md and docs/QA.md updated). `npm test` 124/124.
- `codex-qa review`: **PASS WITH NOTES**, with no findings (`qa/reports/20261013-194921-review-afj4.md`). Its suggested tests, none blocking: native Tab traversal while Settings is open, cancelling the native picker with Escape, and queue events arriving while Settings is open.
- **Checks:** `npm run build` OK; `npm test` 124/124. No Rust changes (macOS arm64).

## Done: #10 (D1) output folder picker, remembered (squash-merged from PR #54; 4-OS bundles green)
- **Settings (D-020):** new `settings.rs`, which loads and saves `settings.json` in the app config folder. Saves are atomic; a missing or damaged file means defaults. `download_dir` is `None` for the OS Downloads folder.
- **Commands:** `settings_download_folder` returns `{ path, error }`. `settings_choose_download_folder` (async) opens the native folder picker (`tauri-plugin-dialog` =2.8.1) at the current folder, saves the choice, and returns `null` when cancelled.
- **Downloads:** `begin_download` and "Download all" use the chosen folder. A chosen folder that's gone fails with "The download folder … isn't available. Choose another with Change…." It is never recreated. Downloads already running keep the folder they started with.
- **UI:** a "Saving to <folder> · Change…" line next to "Download all" (`FolderPicker.tsx`, `src/settings.ts`). Errors show inline as literal text, and Change… is disabled while the picker is open.
- **Checks:** `cargo test` 201 passed; clippy/fmt clean; `npm run build` OK; `npm test` 98/98 (macOS arm64). The native picker needs a manual check in the dev app on each OS; CI only builds it.
- `codex-qa test "#10"`: **FAIL**, then fixed (`qa/reports/20261013-065434-test-J2uQ.md`):
  1. A slow startup read could overwrite a folder just picked.
  2. The same read could show its error after a successful pick. FolderPicker now ignores the startup read once a folder is chosen.
  3. `download.rs` still did `create_dir_all(out_dir)`, so a folder that vanished mid-download came back. `run_in` no longer creates the output folder; `lib::download_dir` creates only the default Downloads folder, up front. The M1 test `d2_missing_output_folder_is_created` now asserts the opposite (`…fails_and_is_not_recreated`).
  Codex's tests (`settings_d1_qa.rs` with 7 tests, `folder-picker-d1-qa.test.mjs` with 6) pass against the fixes in its worktree. The owner chose to add them: `cargo test` 208 passed; `npm test` 104/104; clippy/fmt clean. The real-sidecar tests caught two YouTube tests in `retry_d2.rs` that relied on the old folder creation; they now create their out folder. Real tests: 12/12.
- `codex-qa review` round 1: **FAIL**, then fixed (`qa/reports/20261013-070558-review-5bRq.md`). P2: two Queue processes saving at once shared `settings.json.tmp`. Each save now claims its own temp file (pid, counter, time) with `create_new`, syncs it, and renames it over `settings.json`; a failed save removes only its own temp. New test: 16 threads × 20 saves leave one complete choice and no temp files. Codex's two temp-file tests were adapted to the unique names (a read-only folder now forces the failure; a crashed save's leftover is ignored). `cargo test` 209 passed.
- `codex-qa review` round 2: **PASS WITH NOTES** (`qa/reports/20261013-071834-review-50NW.md`). Its P3 is fixed: cancelling the picker cleared an unresolved startup error; now only a successful pick clears it (new UI test). `npm test` 105/105. This last change is UI-only and came after the review.

## Done: #9 (Q6) remove + retry with readable reasons (squash-merged from PR #53)
- **Readable reasons:** `download::failure_reason` drops yt-dlp's `[extractor] id: ` lead-in, so the row says "Failed: Video unavailable" rather than "[youtube] dQw4w9WgXcQ: Video unavailable". If nothing would be left, it keeps the whole line. 403 detection is unchanged; it still matches "HTTP Error 403". Metadata failures use the same rule.
- **Remove (✕):** `Queue::remove` / `queue_remove` takes any row except Downloading/Processing (cancel is #22).
  - Removing a Done row leaves its file on disk. The row's saved `-J` info is deleted.
  - A row removed while Fetching ignores the late result, and `run_fetch_job` deletes the info file that fetch saved.
  - Ids are never reused. The UI keeps removed ids, so `mergeItems` drops late events and snapshots for them.
- **Retry:** `Queue::retry` / `queue_retry` only accepts Failed rows.
  - A row whose info fetch failed (no meta) goes back to Fetching and is re-dispatched to the metadata worker. Otherwise it goes back to Queued, for Download or "Download all"; a running "Download all" picks it up.
  - Retry is refused while the same link was added again and is still active.
  - Attempt and progress reset. The saved info was already consumed, so the download extracts again.
- **UI:** a Failed row shows Retry and ✕; other rows show ✕, except while downloading or processing. Errors appear in the alert line as literal text.
- **Checks:** `cargo test` 187 passed; clippy/fmt clean; `npm run build` OK; `npm test` 90/90; real tests 12/12 (macOS arm64).
- `codex-qa test "#9"`: **FAIL**, then fixed (`qa/reports/20261012-202328-test-lWk2.md`). An `ERROR:` line with an empty body produced an empty reason (the row said just "Failed:"). This predates #9. `failure_reason` now skips empty `ERROR:` lines and falls back to the exit status. Codex's tests (`…-lWk2.tests.patch`: `queue_q6_qa.rs` with 11 tests, plus 4 UI tests) pass against the fix in its worktree: 11/11 and 94/94. The owner chose to add them; with them, `cargo test` 198 passed and `npm test` 94/94.
- `codex-qa review`: **PASS WITH NOTES**, with no findings (`qa/reports/20261012-203221-review-tQv0.md`). It suggested more tests, none blocking:
  - `queue_remove` itself deleting info while keeping a Done file;
  - retrying a fetch failure during "Download all";
  - removing a row the runner just picked;
  - Retry disabled when the listener failed.
  Real tests were rerun after the empty-ERROR fix: 12/12. Codex's real-sidecar run failed only because of its sandbox (`semctl: Operation not permitted`).

## Done: #8 (D4) live progress + Processing (squash-merged from PR #52)
- yt-dlp runs with `--progress --newline` and two templates:
  - `download:QUEUE-PROGRESS {json}` (status, downloaded, total, total_estimate, speed, eta, fragment, fragments; `|null` defaults);
  - `postprocess:QUEUE-POST {json}`.
  Both were verified against the real yt-dlp.
- `download::parse_line` (pure):
  - Progress `{percent (bytes, else fragments; clamped), downloaded, total, speed, eta, part}`; `part` counts finished streams (video = 1, audio = 2);
  - `Processing(name)` when a postprocessor other than MoveFiles starts;
  - bad values are dropped and other lines ignored.
- Downloads now stream stdout (bounded 64 KB lines) through `proc::spawn_tree` (process group or Job Object, like metadata); stderr keeps a 64 KB tail on its own thread. The Windows CREATE_NO_WINDOW flag comes from spawn_tree.
- `run_with_retries_events` adds an event callback; `run_with_retries` keeps its signature.
- Queue:
  - `Status::Processing`, `Item.progress`, `progressed`/`processing`;
  - finish and retry accept Processing; `is_busy` and the runner count it.
- lib: progress throttled to ~4/s per item (a new part or 100% always goes through; state changes always do).
- UI: a progress bar (`role=progressbar`), "Downloading… 42% · 3.2 MB/s · 0:35 left (part 2)", and "Processing…".
- Tests:
  - 5 parser/line unit tests and 1 queue flow test;
  - a fake-yt-dlp streaming test;
  - an opt-in **real** test (part 1 + part 2 progress, then Merger, in 3.5 s);
  - 1 UI test.
  `cargo test` 160 passed; `npm test` 82/82.
- `codex-qa test`: **FAIL**, then fixed (`qa/reports/20261012-063510-test-Mxcf.md`):
  1. A retry hid the live numbers. `progressText(progress, attempt)` now shows "Retrying (2/3)… 25% · …".
  2. A `total` of 0 suppressed a valid `total_estimate`; zero now counts as unknown.
  3. A flaky `session_dir` collision on a coarse clock; a per-process counter is added to the name.
  Codex's tests are merged (`progress_d4_qa.rs` 9, `progress_stream_d4_qa.rs` 3, 3 UI tests, and an opt-in real loopback progress test). `cargo test` 172 passed; `npm test` 85/85.
- Opt-in real tests (macOS arm64, pinned sidecars, network on): `download_real_d2` 8/8, `retry_d2` 2/2, `meta_q3` 2/2. The loopback fixture now paces its media (1 KB every 20 ms). An instant transfer left yt-dlp's speed and ETA null, which failed Codex's ETA assertion.
- `codex-qa review` round 1: **FAIL**, then fixed (`qa/reports/20261012-064826-review-tyGd.md`). If yt-dlp exited while a descendant kept stdout or stderr open, the download waited forever and held the slot. Both pipes are now read on threads. Once yt-dlp exits, the pipes get 5 s (`DRAIN_GRACE`) to close; then the tree is stopped. The progress throttle is now a tested `Throttle` type. New tests: orphan holding stdout, orphan holding stderr, a success with a lingering descendant, and throttle rules. `cargo test` 176 passed; clippy/fmt clean; `npm test` 85/85; real tests still 12/12 (macOS arm64). Windows streaming is only covered by CI's build (fake-subprocess tests are Unix-only, #41).
- `codex-qa review` round 2: **FAIL**, then fixed (`qa/reports/20261012-065552-review-4k73.md`):
  - P2: progress events were buffered without limit. The channel is now bounded at 64; when it's full, progress is dropped (later updates replace it), and Processing waits for room.
  - P3: a repeated 100% skipped the throttle. Now only each part's first 100% does.
  New tests: progress flood with a slow consumer, repeated 100%, and a row failing while Processing doesn't stop the next one. `cargo test` 178 passed; clippy/fmt clean; real tests rerun.
- `codex-qa review` round 3: **PASS WITH NOTES** (`qa/reports/20261012-072413-review-NXPT.md`). Its P3 is fixed: under backpressure the final 100% could be dropped. The reader now keeps the newest progress that didn't fit and sends it before the next Processing and at EOF. New test: the final progress survives backpressure; the flood test also checks that the newest value survives and that order holds. `cargo test` 179 passed.
- `codex-qa review` round 4: **PASS WITH NOTES** (`qa/reports/20261012-073039-review-OjrZ.md`). Its P3 is fixed: a held-back update could wait for more output while yt-dlp was quiet. The channel is replaced by a small `Mailbox`, a bounded queue where consecutive progress for the same part merges into the newest one, so the newest value is ready immediately. A part's 100% gives way only to another 100%; Processing is never dropped; the reader waits when 64 events queue, and is released if the caller returns. Two ordering tests now allow an intermediate update to be merged. New test: the newest progress arrives during a pause after a burst. `cargo test` 180 passed (streaming tests repeated 10×); real tests rerun.
- `codex-qa review` round 5: **PASS WITH NOTES** (`qa/reports/20261012-080911-review-R9XZ.md`). Its P3 is fixed: lib.rs's throttle discarded a quick update, so a pause left the UI on the older value. The throttle moved into `run_in`'s loop (`download::PROGRESS_EVERY`). A held update stays in the Mailbox, where newer ones replace it, and goes out once due, with no further output needed. New tests: a throttled update is delivered during a pause; a full mailbox keeps order, and a hang-up releases a blocked reader. `cargo test` 182 passed (streaming tests repeated 10×); real tests rerun.
- `codex-qa review` round 6: **PASS WITH NOTES** (`qa/reports/20261012-081645-review-Pl5d.md`). Its only P3 was about a test: the held-update test could merge 10% and 60% before the first callback. Fixed: 60% is now printed only after 10% is delivered, and the test asserts 60% arrives at least `PROGRESS_EVERY` later. It passed 10/10 repeats; `cargo test` 182 passed. This last change touches only the test; the reviewed app code is unchanged.

## Done: #7 (Q4, Q5) Download all, with #16 N2 (squash-merged from PR #51)
- `queue::run_all(queue, download, wait)` (Tauri-free): repeatedly downloads the **next Queued row (lowest id)**.
  - Rows still Fetching are waited for, but don't block rows that are ready.
  - A failure doesn't stop the run (Q6), and rows added mid-run are picked up.
  - If a manual Download holds the one slot, it waits; it stops when nothing is queued, fetching, or downloading.
- `lib.rs`: the download logic is split into `begin_download` (start + paths) and `complete_download` (blocking; retries, finish, cleanup, events). These are shared by the per-row `queue_download` (on a thread) and `queue_run_all`, which runs `run_all` on a thread guarded by `Runner(Mutex<bool>)`. `set_running` changes the flag and emits the event under that lock, so only one run happens at a time and runner events stay ordered. It emits `queue://runner {running}`; there's also `queue_runner_state`.
- UI: a **Download all** button, disabled without queued rows, before listening, or while running ("Downloading all…"). Per-row Download is disabled during a run.
- States: Naming and Processing from the issue's list arrive with #14/#25 and #8 (progress parsing). Today's Fetching/Queued are its FetchingInfo/Ready.
- Tests: 5 runner unit tests (order, continuing past failure, waiting for fetching, a ready row not held up, a manual-download slot, rows added mid-run) and 3 UI tests. The test mount helpers answer `queue_runner_state`. All cargo tests pass; `npm test` 74/74.
- **Owner test (2026-10-11):** Download all worked and picked up a link added mid-run, but the first row failed with "Not saved: … already exists". The owner asked for "keep both", so **N2 / #16 is pulled forward into this change** (D-018): `download::numbered` + `place_unique` place the file as `Title (2).ext`, `(3)`, … (≤ 999), each candidate claimed atomically. All collision tests (fake and real yt-dlp) were updated to expect ` (2)` with the original untouched.
- `codex-qa test "#7"`: **FAIL**, then fixed (`qa/reports/20261011-192723-test-IeHf.md`), three UI races:
  1. A late `queue_run_all` reply revived a finished run. "Running" now comes only from `queue://runner` events.
  2. A stale startup snapshot overrode a newer event. The snapshot now applies only if no runner event has arrived.
  3. A runner-listener failure was cleared by a successful add. A failure to subscribe to either event stream is now the persistent "disconnected" state.

  Its strict-order note (ready rows overtake rows still fetching) is kept by design (D-019). Codex's tests are merged (`queue_q4_qa.rs` 7 and 7 UI tests; one updated for D-018). `cargo test` 146 passed; `npm test` 81/81; the real-sidecar collision tests pass with ` (2)`.
- `codex-qa test "#16"`: **FAIL**, then fixed (`qa/reports/20261011-193704-test-fL5J.md`): a name at the 255-byte limit couldn't take " (2)" ("File name too long"). `numbered` now shortens the stem at a character boundary to fit 255 bytes. Its real-yt-dlp test also showed that a **250-char title failed even on the first download** (yt-dlp's `.part` suffix went over the limit), so downloads now pass `--trim-filenames 200`. Codex's tests are merged (`collision_n2_qa.rs` 7, plus 2 real tests). `cargo test` 153 passed; all 9 opt-in real-sidecar download tests pass; `npm test` 81/81.
- `codex-qa review`: **FAIL**, then fixed (`qa/reports/20261011-194556-review-ZuR9.md`):
  - P2: a lasting start error (no Downloads or cache folder) made Download all retry one row every 250 ms forever. Now `queue_run_all` preflights the folders and yt-dlp and returns a readable error, and a row that can't start while the slot is free is **failed** (`Queue::fail_queued`) so the run moves on. Only real contention (`Queue::is_busy`) waits.
  - P2: a stale "finished" runner event could override a newer run. The runner is now a `Mutex<bool>`, and each change and its event are emitted under that lock (`set_running`). The run thread is wrapped in `catch_unwind`, so the flag always resets.
  A new runner test covers the failed row and the run continuing.
- **Owner test (2026-10-11):** a playlist-only link timed out after 90 s, because with `--no-playlist` yt-dlp still extracted every video. The `-J` fetch now passes `--flat-playlist`: a real 96-video playlist returns in 2.7 s and is refused with "Playlists aren't supported yet" (#27). A `watch?v=…&list=…` link still yields the single video (checked).
- `codex-qa` review round 2: **PASS WITH NOTES** (`qa/reports/20261011-195758-review-gSoc.md`); its two doc P3s (BACKLOG #7 lifecycle wording, this stale bullet) are fixed.
- `cargo test` 154 passed; the opt-in real tests pass (one `_MEI` count was skewed by the owner's dev app running yt-dlp at the same time; it passed on rerun); `npm test` 81/81.

## Done: #48 (D-017) auto-retry 403s and reuse fetched info (squash-merged from PR #50)
- The metadata worker saves the raw `-J` to `<app cache>/info/session-<pid>-<nanos>/item-<id>.json` (`meta::fetch_raw` + `save_info`, per-run namespace, `create_new`), and the queue records it with its fetch time (`set_info`/`fresh_info`/`take_info`, internal only).
- `download::run_with_retries`:
  - attempt 1 uses `--load-info-json <file>` when the saved info is under **5 h** old (`INFO_FRESH_FOR`), and `-- <url>` otherwise;
  - on a yt-dlp-reported `HTTP Error 403` it waits 10 s, then 30 s, and retries with a **fresh URL extraction**, up to 3 attempts in total;
  - all attempts share **one** fresh per-download work dir, so finished streams are reused (D-014 still holds); other errors aren't retried.
- `Item.attempt` (1, then 2–3; 0 when idle) is emitted on each retry, and the row shows "Retrying (2/3)…". The info file is deleted when the item finishes.
- Tests:
  - unit tests for freshness and expiry (including a clock going backwards and a missing file), attempt reset, the `--load-info-json` argv, and 403 detection;
  - `tests/retry_d2.rs`, 5 fake-yt-dlp tests: 403 then success, 3×403 giving up, no retry for other errors, info first then URL on retry, and an existing target not retried or overwritten;
  - an opt-in **real download from saved info** (6 s).
  `npm test` 69/69.
- `codex-qa test`: **FAIL**, then fixed (`qa/reports/20261011-153801-test-XLyJ.md`):
  1. A local collision on a file named "HTTP Error 403.webm" triggered retries. Only a 403 **reported by yt-dlp** is retryable now (an internal `Failure { reason, retryable }`).
  2. Finished parts were thrown away between retries. All attempts now share **one** fresh work dir (still per download, removed at the end).

  Sharing a dir means leftovers can't be allowed to confuse the result: yt-dlp now writes the final path with `--print-to-file after_move:filepath queue-result.txt` (UTF-8, in the work dir; confirmed in the pinned source), and Queue uses it only if it's a regular file inside the work dir. Otherwise it applies the strict rule, which now ignores `.part`/`.ytdl`/`.part-Frag*`. The 5 h wording is reconciled in BACKLOG and the issue. Codex's tests are merged (`retry_d2_qa.rs` 14, a real saved-info test in `download_real_d2.rs`, 2 UI tests). All cargo tests pass, plus **all 8 opt-in real-sidecar tests**; `npm test` 71/71.
- `codex-qa review`: **FAIL**, then fixed (`qa/reports/20261011-154757-review-Pkpr.md`):
  - P2: two app runs (e.g. dev + installed, which share the app identifier and cache) both wrote `info/item-1.json`, so one could download the other's video. The saved info now lives in a **per-run session dir** (`meta::session_dir`: `info/session-<pid>-<nanos>/`), written with `create_new` (`meta::save_info`), with a test. Stale session dirs are cleaned by #45.
  - P3: a stale STATUS bullet was fixed.
  All cargo tests pass (42 lib).
- `codex-qa review` round 2: **PASS WITH NOTES** (`qa/reports/20261011-161726-review-n6m6.md`). Its one P3 (saved info attached in a separate lock *after* the row became Queued, so a Download could start without it) is fixed after the review: `run_fetch_job` now attaches the info and marks the row Queued under one lock, with a test. All cargo tests pass (43 lib); `npm test` 71/71.

## Done: #6 (Q3) fetch metadata on add (squash-merged from PR #49; Windows `proc_tree` passed in CI)
- New rows start as **Fetching** (`Status::Fetching`). One worker thread (`fetch_worker`, started in Tauri's setup hook and fed through a channel) runs `yt-dlp <base args> --no-playlist -J -- <url>` per row, in order, with a 90 s limit (the process is killed when it's hit). It then emits `queue://item`.
- `meta.rs`:
  - pure `parse` → `Meta { title, channel (else uploader), duration, thumbnail (http(s) only), site }`; text is control-char-filtered and capped at 500 chars;
  - playlists are refused until #27;
  - `fetch` drains both pipes on threads, so large `-J` output can't deadlock.
- `Queue::fetched`: Fetching → Queued (with meta) or Failed (with the reason). Downloads still require Queued.
- UI: "Fetching info…", then a 16:9 thumbnail (lazy, `no-referrer`, loaded from the site's CDN), the title, channel · `h:mm:ss`, and the URL small underneath.
- `serde_json` moved from a dev-dependency to a dependency (same pin).
- Checks:
  - `cargo test` all pass: 31 lib, `meta_q3` 5 fake-yt-dlp tests (success, error reason, timeout kill, 1.5 MB output, playlist), and the opt-in **real YouTube `-J`** (title, channel, duration, thumbnail OK in 4.4 s);
  - Codex's earlier tests updated for the fetch step;
  - `npm test` 64/64 (+3 Q3 UI tests).
- `codex-qa test`: **FAIL**, then fixed (`qa/reports/20261011-102131-test-JLZ4.md`):
  1. Thumbnail URLs were truncated at 500 chars, breaking signed CDN links. URLs are now never truncated, only dropped if over 8 KB or containing control characters or whitespace.
  2. The 90 s limit didn't cover reading the pipes, so a descendant holding them could stall the worker.

  Fix for 2: yt-dlp now runs in its own **process group** (Unix). The pipes are read under the same deadline (via channels), and a timeout kills the whole group with `libc::kill(-pgid)`, since the onefile launcher spawns the real Python process. On Windows only the direct child is killed; tree cleanup goes with #22. `libc` =0.2.190 is pinned (Unix only; already locked via Tauri).
  Codex's tests are merged: `src-tauri/tests/meta_q3_qa.rs` (18) and 4 UI tests. A new test proves a descendant dies with the group. All cargo tests pass (the real YouTube `-J` too); `npm test` 68/68.
- `codex-qa review`: **FAIL**, then fixed (`qa/reports/20261011-102855-review-LofR.md`):
  - P1: unbounded pipe reads could exhaust memory. Now stdout is capped at 32 MB (overflow stops the tree early with a readable error), and stderr keeps a 64 KB tail.
  - P2: the Windows timeout only killed the direct child. New `src-tauri/src/proc.rs`: `spawn_tree` uses a Unix process group, or a **Windows Job Object** (KILL_ON_JOB_CLOSE); `terminate` is SIGTERM to the group, then SIGKILL after 3 s (no `_MEI*` leak), or `TerminateJobObject`.
  - P2: a dead worker left rows Fetching forever. A dispatch failure now fails the row; each job runs under `catch_unwind`; reader threads use `thread::Builder` (recoverable).
  Pinned: `windows-sys` =0.61.2 (Windows only; already locked via Tauri). New tests: overflow, stderr tail, recovery after a bad fetch, and an opt-in **real onefile timeout leaving no processes or `_MEI` dir**. The Windows Job Object code compiles only in CI (this PR uses `ci:bundle`).
- `codex-qa` re-review: **FAIL**, then fixed (`qa/reports/20261011-121202-review-KOJY.md`):
  - P2: on Windows the child ran before being put in the Job Object, so its children could escape. It's now spawned **CREATE_SUSPENDED**, assigned to the job, then resumed via a Toolhelp thread snapshot (`proc::windows::resume`).
  - P2: `catch_unwind` was a no-op under the template's release `panic = "abort"`. The release profile is now **`panic = "unwind"`**.
  - The worker logic was extracted into `run_fetch_job` / `dispatch_fetch`, with tests: a panicking job fails its row and the next works; a closed channel fails the row.
  - New `tests/proc_tree.rs` (cross-platform: the tree runs, and terminate closes the pipe only if descendants died). It runs locally on macOS and **in CI on the Windows runner** (a new bundle-job step).
  All cargo tests pass; `npm test` 68/68; actionlint clean.
- `codex-qa` review round 3: **FAIL** (one P2), then fixed (`qa/reports/20261011-121639-review-AjFX.md`): after the leader exited, a stdout overflow returned without stopping the group, and could wait on stderr first. Every post-exit error now terminates the tree, and the overflow is handled before stderr. A regression test covers a descendant flooding stdout after the parent exits (overflow reason in under 20 s, no survivor). All cargo tests pass.
- **Review gate:** the owner accepted it after round 3's fix (2026-10-11), with Windows verified in CI (PR labelled `ci:bundle`, which runs `proc_tree` on the Windows runner).
- Owner test (2026-10-11): many links in the dev app; metadata and thumbnails load and the list scrolls. **Some downloads fail with "HTTP Error 403: Forbidden".** This is the download path (#4), not #6. The verbose log shows `PO Token Providers: none` and `Detected experiment to bind GVS PO Token to video ID for web client`, so YouTube's PO-token enforcement is the likely cause. Cause found (`visionos` link rejection; yt-dlp doesn't retry 4xx). Decided as D-017 and filed as **#48** (auto-retry + `--load-info-json`), next after #6.

## Checks (latest)
- **macOS arm64 locally, at the #67 merge:** `cargo test` 296 (14 ignored), `npm test` 185/185, real-sidecar loopback tests pass (real-sidecar tests with network 14/14 at #11); clippy, fmt, actionlint and shellcheck clean.
- **Owner's Linux box (`scripts/test-linux.sh`):** all checks, including the loopback and ETXTBSY tests.
- **Hosted CI (public repo, free runners):** every PR runs the full checks natively on Linux, Windows and macOS arm64, plus the real-sidecar loopback tests. Bundles for all 4 targets run on `main` and `ci:bundle` PRs. All green at the #67 merge.
- **Not verified natively:** UI behavior (folder picker, Open folder / Show in folder, webviews) on Windows and Linux; CI only runs the automated tests there.

## Open questions and problems
1. Default local model: **provisionally Qwen3-4B-Instruct-2507** (2.5 GB), with Qwen3.5-2B as the small option (D-016); N9 (#33) confirms it.
2. Windows code signing: buy a certificate, or accept SmartScreen warnings? (#24)
3. ~~MP4 preset?~~ **Decided (D-015):** an optional "Most compatible (MP4)" preset in #11, strict H.264 with an honest fallback notice, plus the VP9 decoder and AVI demuxer in ffmpeg.
4. M1 audit follow-ups, filed with the owner's OK:
   - **#41** native macOS/Windows download tests in CI (M2, P1);
   - **#42** D2 failure-path tests (M2);
   - **#45** staging-folder cleanup (M2);
   - **#43** Content Security Policy (M5, P1);
   - **#44** yt-dlp GPG signature checks (M5).
5. ~~Flaky Linux CI (`Text file busy`)~~ Fixed in #41: `spawn_tree` retries ETXTBSY.
6. ~~`scripts/codex-qa` can leave its watchdog `sleep` running after Codex exits, holding the output pipe open~~ Fixed in #69: the watchdog stays off the caller's pipes and kills its own `sleep`.
7. Flaky on Windows CI: `native_metadata_timeout_stops_a_running_executable_promptly` timed out (300 ms) before the fake yt-dlp started, on 2 of 3 PR #64 runs (passed on re-run). Fixed in #65 (3 s to start); passed on Windows CI on the first run.
8. Dependabot alert 1 (moderate, GHSA-wrw7-89jp-8q8g): `glib` 0.18.5 `VariantStrIter` unsoundness, reached only through Tauri's Linux GTK stack (fixed in glib 0.20). Queue's code doesn't use glib, and no fix is possible until Tauri moves to gtk-rs ≥ 0.20. **Dismissed as tolerable risk at the owner's request (2026-10-18)**, with that reason recorded on the alert. Revisit when Tauri moves to gtk-rs ≥ 0.20.

## Owner checks in the dev app (macOS)
- 2026-10-13: live progress, "Processing…" and Retry worked on real downloads.
- 2026-10-13: #10's Change… opened the native picker. A download landed in the chosen (iCloud Drive) folder, and the choice was remembered after a relaunch.
- 2026-10-14: #39's Open folder opened the download folder in Finder, and Show in Finder selected the saved file (macOS).
- 2026-10-15: #11's Format setting worked: Best quality gave `.webm`, Most compatible video gave `.mp4`, and Audio only gave `.opus`. Re-adding that link for Most compatible audio was refused, which is bug #59.
- 2026-10-15: with #59's fix, re-adding that link with Most compatible audio worked and gave an `.m4a`.
- 2026-10-20 (new Mac): #74's Cancel passed all three checks: cancelling a real download, cancelling a manual download while Download all waited (the run moved on), and cancelling as one finished (it stayed Done).
