# Foundation

## Mission

Build one private, locally runnable HTML **living manual** for learning freight forwarding through first principles. The central subject is a **fictional self-employed road-freight forwarder**. The project is a book/notebook with case studies and a visible learning profile, **not** an operational freight platform.

The first case is deliberately **geographically abstract**: **Place A → Place B**. No real-world locations, countries, border rules, distances or currencies are implied. Future case studies may add specific contexts only when needed.

## The learning cycle

1. **Situation.** Introduce the simplest plausible freight problem.
2. **Decision.** Ask what the forwarder must decide.
3. **Prerequisites.** Identify only the knowledge needed for this decision.
4. **Manual.** Explain those concepts in a permanent reference entry.
5. **Application.** Apply them back to the fictional case and record what was practised.
6. **Progression.** The character profile shows what has been explored and applied. Increase complexity by changing just one or a few variables.

The cycle is **open, not locked**. You may visit any chapter or scenario at any time.

## Knowledge architecture

The project uses three mutually supporting views:

| View | Question |
|---|---|
| Character | What has the fictional forwarder explored, applied and practised? |
| Case studies | What actually happens, in what order, and what decision comes next? |
| Manual | What reusable concepts explain those decisions? |

A topic is maintained in **one place**, linked from as many case stages as required.

### Current case

**C001 · The first pallet:** a customer wants one ordinary pallet moved from Place A to Place B on the next working day. The character is an independent forwarder using a third-party haulier. The introductory stages are:

1. Receive the enquiry. In D01 the forwarder asks whether the next working day applies to collection or delivery. K12 and K01 support this decision.
2. Identify a suitable haulier.
3. Quote the customer.
4. Confirm and follow the movement.
5. Confirm delivery and settle.

Initial rates are hypothetical **currency-neutral units**, not a claim about real carrier pricing.

### Progress states

- **New:** an entry exists, but study is not yet recorded.
- **Exploring:** the subject has been read or investigated.
- **Applied:** the reader self-reports that the concept has been applied to an exercise.

Each case stage separately stores whether the reader **recorded practice**. A case is considered **rehearsed** only when all stages are marked practised and their topic prerequisites are marked applied.

The profile lists demonstrated actions from the fictional narrative, each with a link to the exchange that shows it. Chapter maturity belongs to the authored text. Topic statuses, stage practice and case rehearsals belong to the reader’s self-reported study log.

## Evidence discipline

An introductory chapter can remain short and provisional. Do not silently upgrade an example or assumption into an established industry fact. Future revisions should distinguish:

- **Definitions and established concepts**, preferably with source references.
- **Fictional scenario assumptions**, including invented numbers.
- **Jurisdiction-dependent obligations**, with relevant region and date stated.
- **Open questions** and disagreements.
- **Personal notes**, kept separately from authored manual content.

Do not apply one region's transport regulations to a geographically abstract case. When later research introduces local law, document sources, applicability and review dates.

## Content editing

**Canonical authored content:** `content/book.js`.

The data file exposes a single `window.FREIGHT_BOOK` object:

- `groups[]`: reference-book section identifiers and titles.
- `knowledge[]`: stable topic IDs such as `K01`, chapter body, connections, self-check prompts.
- `cases[]`: stable case IDs such as `C001` and stage IDs such as `S01`, with `requires[]` pointing to topic IDs.
- A stage may include a `decision` with its ID, question, worked reply, outcome and the capability that the reply demonstrates.
- `character`: the fictional subject and scope.

Extend this file to add new cases and concepts. Keep IDs stable, because personal progress and notes refer to them. Never duplicate chapters to make them appear in multiple cases.

**Presentation only:** `index.html`, `assets/style.css`, `assets/app.js`. Avoid implementing business-operation tools, simulations or integrations just because the case suggests them. We are studying, not operating a freight company.

## Offline notes and backups

- Reading and content links work directly from `index.html` without a server or third-party library.
- Progress and personal annotations are stored in browser `localStorage` when available.
- Browsers may restrict or clear storage for local files. The **Export notebook** control downloads a JSON backup, and **Import notebook** restores it after explicit confirmation.
- Export files are personal artifacts. They are **not automatically committed to GitHub** and should be kept separate from public repositories.
- Editing authored chapters requires editing `content/book.js`; the HTML notebook does not pretend to edit Git files or automatically save to the repository.
- No trackers, external fonts, external scripts or network requests.

## Growth policy

Start with Case 001 only. Let unresolved questions create a backlog, but do not pre-build a complete industry syllabus. Natural future complications might include multiple pallets, unknown dimensions, late collection, lack of carrier capacity, a pricing surcharge, failed delivery or missing proof of delivery. Each should be a distinct case variant only when it teaches a new decision.

**Do not prematurely introduce:** sea or air freight, international customs, live carrier marketplaces, quoting engines, fleet management, web accounts or complex technical infrastructure.

## Acceptance checklist for V0.1

- [x] Repo and readme initialized.
- [x] One fictional first case with five stages.
- [x] Knowledge prerequisites link back to reference chapters.
- [x] Character progress is recorded separately from reference content.
- [x] Simple offline HTML/CSS/JS reading interface.
- [x] Browser notes and progress with export/import for durable backup.
- [x] Locations and currency are deliberately generalized.
- [ ] Manual browser-level smoke test on the intended Windows machine.
- [ ] Deeper research and evidence citation for each concept.
