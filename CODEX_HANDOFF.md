# CODEX HANDOFF · FREIGHT-FORWARDING · LOCAL READER V0.2

**Repository:** `L33TW0RLD/freight-forwarding`  
**Operating system:** Windows PC  
**Role:** Codex owns frontend implementation, local environment setup, verification, and reviewable Git commits. ChatGPT Project owns research, conceptual design and acceptance of learning content.

## Objective

Turn the existing prototype into a **comfortable, dependable, locally runnable HTML textbook/notebook**.

This is **not a freight-forwarding business application**. Do not build transport management, booking, quotation, shipping APIs, cloud sync, user accounts or complex dependencies.

The user wants an RPG-inspired fictional forwarder who gradually develops *knowledge*, but does not want literal gameplay or artificial points.

## Inspect before changing anything

The repo already contains:
- `index.html`: local entry point
- `assets/style.css`: book-style reading UI
- `assets/app.js`: navigation, notes, self-assessed knowledge progress and JSON import/export
- `content/book.js`: knowledge topics, character and Case 001
- `docs/FOUNDATION.md`: learning methodology
- `README.md`: local opening instructions

**Do not recreate the project, introduce a framework, or discard the existing knowledge model.** Begin by reading it and verifying what works.

## Local Windows environment

1. Confirm this exact repository is cloned locally; if not, help the user clone it into their preferred project directory.
2. Run the existing `index.html` in a real local browser, preferably Edge or Chrome. Initially try the `file://` workflow already designed.
3. Only introduce a tiny local server if a real, reproducible browser limitation makes it necessary. Explain the reason first. Do not install Node, Python, npm packages, databases or an application build system by default.
4. Provide a one-command or double-click launch path **only if genuinely helpful**.
5. Verify the app remains usable offline after setup, including page reload and backup import/export.
6. Do not touch unrelated local directories or install global tools without the user's approval.

## Frontend acceptance

Implement/refine an understated, readable, professional book layout:
- Left navigation: **Case Studies**, **The Manual**, **The Forwarder**.
- A content pane for narrative case stages, prerequisite links and knowledge chapters.
- A small character profile with clear status, progress and *demonstrated-vs-self-reported* distinction.
- Responsive layout, readable type, clear click targets, keyboard accessibility and reliable scrolling.
- Search, chapter navigation and user notes should work, not just look functional.
- Persistence must be explicit: local browser storage may fail or clear; include reliable JSON export/import and warn appropriately.
- No network calls, logins, cloud accounts, online fonts or trackers.
- Prefer minimum code, zero dependencies and source content in separate files.

## Knowledge changes: C001 S01 decision D01 only

The user has approved an incremental, case-driven learning approach.

**Case 001:** An unspecified ordinary pallet needs moving from **Place A to Place B** on the **next working day**. No real country, city, legislation, route, distance or currency should be assumed.

The opening scene should expose only what the forwarder has heard. Do not show the hypothetical weight or later prices during the first decision. Those details may be retained later in the case as explicitly fictional assumptions.

Add/represent:
- **D01: Interpret the enquiry**, nested inside **C001 / S01** if the data model needs a decision unit. Avoid introducing a sprawling new hierarchy.
- **K12: Understanding a freight enquiry**, linked to K01 and used by D01.
- Core concept: **Requested ≠ Possible ≠ Committed**.
- The first useful action is to clarify whether "next working day" means **collection** or **delivery**.
- Later cargo specifics, carrier suitability, quotation and legal obligations stay deferred until the character encounters them.
- Research/review state and **demonstrated capability** are different. Do not award levels for simply reading or clicking.

Avoid rewriting all of Case 001 or expanding the entire industry syllabus as part of this task.

## Verification

Run the app on Windows and check:
- Landing page and all three views render with no JavaScript errors.
- Case stage navigation returns to the correct stage.
- K01, K12 and all referenced topic IDs resolve, with no broken links.
- A status change updates the character profile correctly.
- Notes persist across reloads when browser storage is available.
- Export/import round-trip restores the same notes and status.
- Search finds both case content and manual knowledge.
- No specific place names or real-world rate assumptions leak into Stage 01.
- Narrow viewport still supports reading and navigation.
- Browser-offline usage has no unavailable external resources.

If a Windows browser cannot be accessed from your execution environment, label that validation **unverified** rather than claiming success. Provide a tiny manual smoke-test checklist.

## Delivery

1. Implement in a named feature branch, not directly on `main` when possible.
2. Produce a concise summary of changed files and exact local launch instructions.
3. Show screenshots or a live local preview of the improved reading interface if your tooling supports it.
4. Report passing and unverified checks separately.
5. Commit reviewable changes and open a PR; do not merge until the user reviews them.

**Success is a local book the user can actually read and continuously extend, not a feature-rich application.**
