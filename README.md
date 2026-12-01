# Freight Forwarding · Living Manual

A personal, offline road-freight textbook and notebook. One fictional independent forwarder learns through cases. Case 001 begins with a customer asking to move one ordinary pallet from Place A to Place B on the next working day.

## Open on Windows

1. Download the ZIP from the branch you want to read and choose **Extract All**. You can also use an existing Git checkout.
2. Keep `index.html`, `assets` and `content` together in a folder you intend to keep.
3. Double-click **index.html**. To select a browser, right-click the file, choose **Open with**, and select Edge or Chrome. From PowerShell in the same folder, `Start-Process .\index.html` opens it in your default browser.

The reader loads its scripts and stylesheet from that folder. Once you have the files, you can disconnect. The reader needs only the browser.

## Read and keep notes

- **Case Studies** opens one stage at a time. In the first decision, consider what “next working day” means, then open the forwarder’s reply. Follow K12 or K01 and use the return link to get back to that stage.
- **The Manual** collects the reusable chapters. Search by phrase or by an ID such as `D01` or `K12`. Press `/` to focus search. In a narrow window, **Contents** opens the navigation and `Esc` closes it.
- **The Forwarder** links a demonstrated action to the passage where the character performs it. Your chapter statuses and stage practice appear in a separate study log. Reading a page leaves this log alone.
- Case notes are shared across the stages of that case. Each chapter and the character profile have their own notes.

### Back up your notebook

Use **Notebook → Export notebook** to download your notes, chapter statuses and practice records as JSON. **Import notebook** checks the file and asks before replacing your current entries. V0.1 notebooks use the same format.

Browser storage for local files can be restricted or cleared. Keep an export before moving the folder, changing browsers or clearing browsing data. If a storage warning appears, export before closing or reloading. Keep the backup somewhere private.

## Extend the book

| File | Purpose |
| --- | --- |
| `content/book.js` | Authored cases, stages, decisions, character and linked knowledge chapters |
| `assets/app.js` | Reading navigation, search, study log, notes and JSON backups |
| `assets/style.css` and `index.html` | Book layout, navigation and local entry point |
| [Learning foundation](docs/FOUNDATION.md) | Method, scope and stable content IDs |
| [V0.2 verification](docs/VERIFICATION_V0.2.md) | Browser checks, Windows launch and smoke test |

The opening case leaves country, distance, regulations and currency unspecified. Later stages label invented figures in context. The manual grows when a case calls for a new decision.
