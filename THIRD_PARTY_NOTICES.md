# Third-party software

Queue is licensed under MIT OR Apache-2.0 (see `LICENSE-MIT` and `LICENSE-APACHE`). Its installers
also ship these separate programs, unmodified, as Tauri sidecars that Queue runs as subprocesses
(D-012). Each keeps its own license; as separate programs, they don't change Queue's. Exact versions and checksums are pinned in
[`scripts/sidecars.json`](scripts/sidecars.json). On macOS, the installer's build replaces the code
signatures on yt-dlp, deno, `ffmpeg` and `ffprobe` with its own ad-hoc ones (D-050); nothing else in them changes.

Every installer puts this notice and the license texts in Queue's `licenses` folder (in the repo:
[`src-tauri/licenses`](src-tauri/licenses)): `GPL-3.0.txt`, `yt-dlp-LICENSE.txt` and
`yt-dlp-THIRD_PARTY_LICENSES.txt` for yt-dlp, `deno-LICENSE.txt`, `FFmpeg-LGPL-2.1.txt`, and `LIBRARIES.txt` for the
libraries below. llama.cpp's are in the `llama` folder.

| Program | Version | License | Source |
|---|---|---|---|
| [yt-dlp](https://github.com/yt-dlp/yt-dlp) | 2026.08.19 | Source: [Unlicense](https://github.com/yt-dlp/yt-dlp/blob/master/LICENSE) (public domain). The official PyInstaller builds we ship include GPLv3+ components, so **the binary as distributed is GPLv3+** | Official release binaries, SHA-256 checked; source: <https://github.com/yt-dlp/yt-dlp/tree/2026.08.19> |
| [deno](https://github.com/denoland/deno) | v2.9.7 | [MIT](https://github.com/denoland/deno/blob/main/LICENSE.md) | Official release binaries, SHA-256 checked; source: <https://github.com/denoland/deno/tree/v2.9.7> |
| [FFmpeg](https://ffmpeg.org) (`ffmpeg`, `ffprobe`) | 9.0.2 | [LGPL-2.1-or-later](https://ffmpeg.org/legal.html) | Built by Queue from the official source |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) (`llama-server` and its ggml libraries) | b11669 | [MIT](https://github.com/ggml-org/llama.cpp/blob/b11669/LICENSE), shipped as `llama/LICENSE` | Official release binaries, SHA-256 checked (upstream publishes no checksums; pinned as measured); source: <https://github.com/ggml-org/llama.cpp/tree/b11669> |
| [LLVM OpenMP runtime](https://openmp.llvm.org) (`libomp.dll`, Windows only, inside llama.cpp's Windows build) | as shipped in llama.cpp b11669 | Apache-2.0 WITH LLVM-exception, shipped as `llama/LICENSE-LLVM-OpenMP` | Part of llama.cpp's official Windows release archive |

## FFmpeg

Queue's `ffmpeg` and `ffprobe` are built from the unmodified official FFmpeg 9.0.2 source,
<https://ffmpeg.org/releases/ffmpeg-9.0.2.tar.xz>
(SHA-256 `8c3850283eb25fa026482078a04051e0be17347b09ef81a0849bec15a96e002e`).
They're built by [`scripts/build-ffmpeg.sh`](scripts/build-ffmpeg.sh), which lists every configure
flag. The build is LGPL-only: no `--enable-gpl`, no `--enable-nonfree`, and networking is off.
FFmpeg is licensed under the GNU Lesser General Public License version 2.1 or later. To rebuild
the exact binaries, run `scripts/build-ffmpeg.sh <target-triple>` against that tarball, or
replace them with your own build of the same name. FFmpeg is a trademark of Fabrice Bellard.

## Libraries compiled into Queue

Queue itself is built on [Tauri](https://tauri.app) (MIT or Apache-2.0), React (MIT) and other
Rust crates and npm packages, listed with exact versions in `src-tauri/Cargo.lock` and
`package-lock.json`. Nearly all have permissive licenses (MIT, Apache-2.0, BSD, ISC, Zlib, Unicode and similar).
Five Rust crates are under the [Mozilla Public License 2.0](https://mozilla.org/MPL/2.0/): `cssparser`,
`cssparser-macros`, `dtoa-short`, `option-ext` and `selectors`. Queue uses them unmodified, and their source is on
crates.io at the links in the list. On Windows, Queue also contains Microsoft's WebView2 loader (BSD-style license).

`LIBRARIES.txt` lists every library with its license text and source link. `scripts/licenses.mjs` generates it.
