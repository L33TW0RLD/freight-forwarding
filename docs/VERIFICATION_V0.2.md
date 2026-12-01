# V0.2 reader verification

Tested 1 December 2026 against implementation commit `e7fc3fe`, based on `ca11250`. The available machine ran Linux. Chrome exercised the reader over a loopback preview. The repository entry point loads three adjacent assets. The downloadable single-file preview embeds the same stylesheet, book data and reader script.

## Passed in Chrome

| Check | Observed result |
| --- | --- |
| Opening and scope | Stage 01 showed one ordinary pallet, Place A, Place B and the ambiguous next working day. Opening D01 revealed the forwarder asking whether the customer meant collection or delivery. Stage 01 contained no weight, price, real place name or currency. |
| Reading and navigation | All three views, five stages and twelve chapter pages opened. K12 linked to K01. After a reload, K06’s return link went back to S03. Browser Back and Forward restored the expected pages. No application JavaScript error appeared in the tested routes. |
| Search | “next working day” returned both the case decision and manual chapters. “D01” opened the matching stage. |
| Character evidence | Recording stage practice and changing K12 to Applied produced one stage practised and one topic applied. The separate demonstration link opened the authored reply in D01. |
| Saved notes | A multiline note containing “≠” and its chapter status survived reload. |
| JSON backup | Used Export to download a real JSON file, changed the notes and status, cleared practice, then used Import and confirmed replacement. The original chapter note, case note, chapter status and practice flag returned. |
| Storage failure | A browser fixture simulated denied storage access. The reader displayed a persistent warning, kept a note through chapter navigation and exported the temporary notebook. A malformed import left the note intact. |
| Narrow viewport | At 360 × 740 CSS pixels, the case and chapter fit without horizontal overflow. Enter opened Contents, selecting S03 closed it, and Escape returned keyboard focus to Contents. |
| Network-independent preview | The standalone reader ran under an additional test policy blocking network connections and external subresources. Navigation, reload, notes and JSON download/restore worked. The test document itself was delivered over loopback. |

## Source and compatibility checks

- All 39 prerequisite and related-topic references resolved against 12 unique chapters. Both JavaScript files passed syntax checks.
- The canonical entry point referenced only local scripts, a local stylesheet and an empty data favicon. The reader source contained no external URLs or network calls.
- A separate JavaScript compatibility check loaded a V0.1-format notebook and exercised the importer. It preserved the original notes, statuses, practice flags and a 100,076-character chapter note.

## Native Windows verification is pending

The review environment had no access to the intended Windows desktop. Its browser accepted HTTP previews and declined direct `file://` navigation. The Windows checkout, Explorer launch, file-origin persistence, and a disconnected reload/import on that PC are **unverified**.

### Open this revision on Windows

Download the ZIP for the PR branch, choose **Extract All**, then double-click **index.html**. Keep the `assets` and `content` folders alongside it. Alternatively, with Git already installed, run the following in PowerShell from your preferred projects directory.

```powershell
git clone --branch feature/local-reader-v0.2 https://github.com/L33TW0RLD/freight-forwarding.git freight-forwarding-v02
Set-Location freight-forwarding-v02
Start-Process .\index.html
```

### Two-minute Windows smoke test

1. After extracting or cloning, disconnect and open `index.html` in Edge or Chrome. Confirm the address begins with `file://` and that the opening enquiry has no weight or price.
2. Open **K12**, select **Exploring**, type a short note and reload. Check the note and status, then use **Return to C001 / S01**. Record practice and open **The Forwarder** to see it in the study log.
3. Choose **Notebook → Export notebook**. Change the note and status, import the downloaded JSON, accept the prompt and reload. Confirm the original entries returned. If the browser reports temporary storage, verify the import restores them for the current session.
4. Narrow the window, open **Contents** and select another stage. Search for **next working day** and open a case result and a chapter result.
