# Code signing policy

**Queue's installers aren't signed with a paid certificate yet.** Windows shows "Unknown publisher" when you
run them, and macOS asks you to allow the app. To check a download, compare its SHA-256 with `SHA256SUMS.txt` on the
[Releases page](https://github.com/clmcclease/queue/releases).

For Windows, we plan to use SignPath Foundation, which signs open-source projects for free. This page is the policy it
asks for. If Queue is accepted, this line will apply to its signed releases:

> Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org)

## What gets signed

On Windows, only Queue's own program and installers would be signed, built from this repository by its
[GitHub Actions workflow](.github/workflows/build.yml). The other programs inside (yt-dlp, deno, FFmpeg and llama.cpp)
would not be signed as Queue's. They are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

On macOS, the build signs the app and the programs inside it "ad hoc", without a certificate. That lets macOS check that
nothing was changed, but it doesn't say who made the app.

## Team roles

- **Committer and reviewer:** [@clmcclease](https://github.com/clmcclease)
- **Approver:** [@clmcclease](https://github.com/clmcclease), who approves every signed release by hand

Changes proposed by anyone else are reviewed before they are merged.

## Privacy policy

Queue has no accounts and no telemetry. It connects to the internet for these things only:

| When | Where | What is sent |
|---|---|---|
| You add or download a link | The site you linked to, and any servers it uses, through yt-dlp | The requests needed to read the page and download the file |
| An item is shown in the queue, also after you reopen Queue | The site's image server | A request for the thumbnail |
| At most once a day, unless you turn off **Keep yt-dlp up to date** in Settings | GitHub | A request for the newest yt-dlp release. Nothing about your downloads |
| You click to download a local AI model | Hugging Face | A request for the model file |
| You choose an API service for names | The service you set up | Each item's title, channel, upload date, artist, track, series, season and episode numbers and description, plus your API key if you set one |

Each of them sees your IP address, as any website does. Their own privacy policies apply:
[GitHub](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement),
[Hugging Face](https://huggingface.co/privacy), and those of the sites and the API service you choose.
The local AI model runs on your computer and sends nothing.

To remove Queue, see [Uninstalling](README.md#uninstalling).
