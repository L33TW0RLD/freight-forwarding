/* The reader runs directly from index.html, using only the adjacent book data. */
(function localReader() {
  "use strict";

  const book = window.FREIGHT_BOOK;
  const app = document.getElementById("app");
  if (!book) {
    app.textContent = "Keep the content folder next to index.html, then reopen the manual.";
    return;
  }

  const sidebar = document.getElementById("sidebar");
  const outline = document.getElementById("outline");
  const menuButton = document.getElementById("menu-button");
  const narrow = window.matchMedia("(max-width: 46rem)");
  const searchInput = document.getElementById("search-input");
  const notebookMenu = document.getElementById("notebook-menu");
  const importInput = document.getElementById("import-file");
  const warning = document.getElementById("storage-warning");
  const toastNode = document.getElementById("toast");
  const storageKey = "freight-forwarding-living-manual-v1";
  const backupFormat = "freight-forwarding-notebook-v1";
  const statusNames = { new: "New", exploring: "Exploring", applied: "Applied" };
  let state = { topics: {}, steps: {}, notes: {} };
  let canSave = true;
  let toastTimer;
  let lastCase = `case/${book.cases[0].id}/${book.cases[0].stages[0].id}`;

  function html(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function topic(id) { return book.knowledge.find(item => item.id === id); }
  function caseData(id) { return book.cases.find(item => item.id === id); }
  function currentStatus(id) { return state.topics[id] || "new"; }
  function stepKey(c, s) { return `${c.id}/${s.id}`; }
  function stageRoute(c, s) { return `case/${stepKey(c, s)}`; }
  function two(number) { return String(number).padStart(2, "0"); }

  function link(route, label, className = "") {
    return `<a class="${className}" href="#/${html(route)}">${html(label)}</a>`;
  }

  function toast(message) {
    toastNode.textContent = message;
    toastNode.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastNode.classList.remove("is-visible"), 4000);
  }

  function warnStorage(message) {
    canSave = false;
    warning.hidden = false;
    warning.textContent = message;
    const hint = app.querySelector(".note-hint");
    if (hint) hint.textContent = "Temporary session. Export a backup before closing or reloading.";
  }

  function isMap(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function validState(value) {
    if (!isMap(value) || !isMap(value.topics) || !isMap(value.steps) || !isMap(value.notes)) return false;
    return Object.entries(value.topics).every(([key, status]) =>
      /^K\d+$/.test(key) && typeof status === "string" && Object.hasOwn(statusNames, status)) &&
      Object.entries(value.steps).every(([key, done]) => /^C\d+\/S\d+$/.test(key) && typeof done === "boolean") &&
      Object.entries(value.notes).every(([key, note]) => /^(K\d+|C\d+|character)$/.test(key) && typeof note === "string");
  }

  function readStored() {
    const raw = window.localStorage.getItem(storageKey);
    if (raw === null) return null;
    const saved = JSON.parse(raw);
    if (!validState(saved)) throw new Error("Unreadable notebook");
    return saved;
  }

  function load() {
    try {
      state = readStored() || state;
    } catch (error) {
      warnStorage("The saved notebook could not be read. Edits are temporary. Export before closing or import a known backup.");
      return;
    }
    try {
      const probe = storageKey + "-probe";
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
    } catch (error) {
      warnStorage("Browser storage is unavailable. Export your notebook before closing or reloading.");
    }
  }

  function persist(section, key) {
    if (!canSave) return;
    try {
      // Merge an individual edit with the latest saved notebook. Import replaces it in full.
      if (section) {
        const latest = readStored();
        if (latest) {
          if (Object.hasOwn(state[section], key)) latest[section][key] = state[section][key];
          else delete latest[section][key];
          state = latest;
        }
      }
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
      warnStorage("This browser could not save your changes. Export your notebook before closing or reloading.");
    }
  }

  function exportNotebook() {
    const payload = {
      format: backupFormat, bookVersion: book.version, exportedAt: new Date().toISOString(), state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = `freight-forwarding-notebook-${payload.exportedAt.slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    toast("Notebook backup exported.");
  }

  async function importNotebook() {
    const file = importInput.files[0];
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      if (backup?.format !== backupFormat || !validState(backup.state)) {
        throw new Error("Choose a valid freight-forwarding notebook backup.");
      }
      if (!window.confirm("Replace this notebook’s notes and study log with the backup?")) return;
      state = backup.state;
      canSave = true;
      warning.hidden = true;
      persist();
      render();
      toast(canSave ? "Notebook restored." : "Notebook restored for this session.");
    } catch (error) {
      toast("Import failed. Your current notebook is intact. Choose a valid JSON backup.");
    } finally {
      importInput.value = "";
    }
  }

  function noteEditor(id, title = "Personal notes") {
    return `<section class="notebook"><h2><label for="note">${html(title)}</label></h2>
      <textarea id="note" data-note-id="${html(id)}" rows="3" placeholder="Write a question or keep a thought from this page."></textarea>
      <p class="note-hint">${canSave ? "Saved in this browser as you type. Export a backup from Notebook." : "Temporary session. Export a backup before closing or reloading."}</p></section>`;
  }

  function chapterLink(id, from) {
    const t = topic(id);
    return link(`manual/${t.id}${from ? "?from=" + encodeURIComponent(from) : ""}`, `${t.id} · ${t.title}`, "chapter-link");
  }

  function sequence(items, current, routeFor, unit) {
    const index = items.indexOf(current);
    function adjacent(item, side) {
      if (!item) return "";
      return `<a class="${side.toLowerCase()}" href="#/${html(routeFor(item))}">
        <small>${side} ${unit}</small><span>${html(item.title)}</span></a>`;
    }
    return `<nav class="sequence" aria-label="${unit} navigation">
      ${adjacent(items[index - 1], "Previous")}${adjacent(items[index + 1], "Next")}</nav>`;
  }

  function casePage(c, stage, params) {
    const d = stage.decision;
    const key = stepKey(c, stage);
    const practised = state.steps[key] === true;
    const index = c.stages.indexOf(stage);
    const title = index === 0 ? c.title : stage.title;
    const scene = d ? `<figure class="customer-call"><figcaption>The customer’s call</figcaption>
        <blockquote>“${html(stage.scene)}”</blockquote></figure>
      <section class="decision"><p class="eyebrow">Decision ${html(d.id)}</p><h2>${html(d.title)}</h2>
        <p>${html(d.prompt)}</p>
        <details class="worked" ${params.get("reply") === d.id ? "open" : ""}><summary>Read the forwarder’s reply</summary>
          <blockquote>“${html(d.reply)}”</blockquote><p>${html(d.outcome)}</p></details></section>`
      : `<p class="lede">${html(stage.scene)}</p>
        <section><h2>The task</h2><p>${html(stage.task)}</p></section>
        <section class="worked-example"><h2>Worked example</h2><p>${html(stage.example)}</p>
          ${stage.assumption ? `<p class="assumption">Fictional assumption · ${html(stage.assumption)}</p>` : ""}</section>`;
    return `<article><header class="page-intro"><p class="eyebrow">Case ${html(c.number)} <span> / </span> Stage ${two(index + 1)} of ${two(c.stages.length)}</p>
      <h1>${html(title)}</h1>${index === 0 ? `<p class="lede">${html(c.description)}</p>` : ""}</header>
      ${scene}
      <section class="prerequisites"><h2>Knowledge for this ${d ? "decision" : "stage"}</h2>
        <div class="chapter-links">${stage.requires.map(id => chapterLink(id, key)).join("")}</div></section>
      <div class="practice"><button class="button" type="button" data-step="${html(key)}" aria-pressed="${practised}">
        ${practised ? "Practice recorded" : "Record practice"}</button><span>Self-reported stage practice</span></div>
      ${sequence(c.stages, stage, s => stageRoute(c, s), "stage")}
      ${noteEditor(c.id, "Case notes")}<p class="shared-note">Shared across the stages of Case ${html(c.number)}.</p></article>`;
  }

  function manualPage() {
    return `<header class="page-intro"><p class="eyebrow">Reference book</p><h1>The Manual</h1>
      <p class="lede">Return to a chapter whenever a case calls for it.</p></header>` +
      book.groups.map(g => {
        const topics = book.knowledge.filter(t => t.group === g.id);
        return `<section class="chapter-section" id="${html(g.id)}" tabindex="-1">
          <h2>${html(g.title)}</h2><p class="section-description">${html(g.description)}</p>
          <div class="index-list">${topics.map(t =>
            `<a class="index-row" href="#/manual/${html(t.id)}"><span class="code">${html(t.id)}</span>
              <span><strong>${html(t.title)}</strong><small>${html(t.summary)}</small></span>
              <span class="status">${statusNames[currentStatus(t.id)]}</span></a>`).join("")}</div></section>`;
      }).join("");
  }

  function findStage(key) {
    if (!key) return null;
    const [caseId, stageId, extra] = key.split("/");
    const c = caseData(caseId);
    const s = c?.stages.find(stage => stage.id === stageId);
    return c && s && extra === undefined ? { c, s } : null;
  }

  function topicPage(t, origin) {
    const g = book.groups.find(item => item.id === t.group);
    const from = origin ? stepKey(origin.c, origin.s) : "";
    const used = [];
    book.cases.forEach(c => c.stages.forEach(s => {
      if (s.requires.includes(t.id)) used.push(link(stageRoute(c, s), `Case ${c.number} · ${s.title}`, "chapter-link"));
    }));
    return `<article>
      ${origin ? link(stageRoute(origin.c, origin.s), `Return to ${origin.c.id} / ${origin.s.id} · ${origin.s.title}`, "return-link") : ""}
      <header class="page-intro"><p class="eyebrow">${html(t.id)} <span> / </span> ${html(g.title)}</p>
        <h1>${html(t.title)}</h1><p class="lede">${html(t.summary)}</p>
        <p class="source-status">Chapter status · ${html(t.maturity)}</p></header>
      <section><h2>The essentials</h2><ul class="principles">${t.principles.map(line => `<li>${html(line)}</li>`).join("")}</ul></section>
      <section class="worked-example"><h2>In the first case</h2><p>${html(t.example)}</p></section>
      <section><h2>Check your understanding</h2><p>${html(t.question)}</p></section>
      <div class="status-row"><label for="topic-status">My study status</label><select id="topic-status" data-status="${html(t.id)}">
        ${Object.entries(statusNames).map(([v, name]) => `<option value="${v}"${v === currentStatus(t.id) ? " selected" : ""}>${name}</option>`).join("")}
        </select><small>Self-assessment</small></div>
      <section class="prerequisites"><h2>Connected chapters</h2><div class="chapter-links">${t.related.map(id => chapterLink(id, from)).join("")}</div></section>
      ${used.length ? `<section class="prerequisites"><h2>Used in the case</h2><div class="chapter-links">${used.join("")}</div></section>` : ""}
      ${sequence(book.knowledge, t, item => `manual/${item.id}${from ? "?from=" + encodeURIComponent(from) : ""}`, "chapter")}
      ${noteEditor(t.id)}</article>`;
  }

  function characterPage() {
    const countStatus = name => book.knowledge.filter(t => currentStatus(t.id) === name).length;
    let practice = 0;
    let rehearsed = 0;
    const evidence = [];
    book.cases.forEach(c => {
      const marked = c.stages.filter(s => state.steps[stepKey(c, s)]);
      practice += marked.length;
      if (marked.length === c.stages.length && c.stages.every(s => s.requires.every(id => currentStatus(id) === "applied"))) rehearsed++;
      c.stages.forEach(s => {
        if (!s.decision?.capability) return;
        const d = s.decision;
        evidence.push(`<li><p>${html(d.capability)}</p>
          ${link(`${stageRoute(c, s)}?reply=${d.id}`, `${c.id} / ${s.id} / ${d.id} · Read the exchange`, "text-link")}</li>`);
      });
    });
    return `<article><header class="page-intro"><p class="eyebrow">Character profile</p><h1>${html(book.character.name)}</h1>
      <p class="lede">${html(book.character.description)}</p></header>
      <section><h2>Demonstrated in the case</h2><p class="section-description">Actions backed by a passage in the fictional case.</p>
        <ul class="evidence">${evidence.join("")}</ul></section>
      <section><h2>My study log</h2><p class="section-description">Your own chapter assessments and practice records.</p>
        <dl class="study-log">${[["Topics exploring", countStatus("exploring")], ["Topics applied", countStatus("applied")],
          ["Stages practised", practice], ["Cases rehearsed", rehearsed]].map(([label, count]) =>
          `<div><dt>${label}</dt><dd>${count}</dd></div>`).join("")}</dl></section>
      ${link(lastCase, "Return to the case", "text-link")}${noteEditor("character")}</article>`;
  }

  function searchPage(q) {
    const term = q.trim().toLowerCase();
    const matches = values => values.join(" ").toLowerCase().includes(term);
    const cases = [];
    const chapters = [];
    function result(route, id, title, summary) {
      return `<a class="result" href="#/${html(route)}"><small class="code">${html(id)}</small>
        <strong>${html(title)}</strong><span>${html(summary)}</span></a>`;
    }
    if (term) {
      book.cases.forEach(c => {
        if (matches([c.id, c.title, c.description, c.route, c.mode])) {
          cases.push(result(stageRoute(c, c.stages[0]), c.id, c.title, c.description));
        }
        c.stages.forEach(s => {
          const d = s.decision;
          const fields = [c.id, s.id, d?.id, s.title, s.scene, s.task, s.example, s.assumption, d?.title, d?.prompt, d?.reply, d?.outcome, d?.capability, ...s.requires];
          if (matches(fields)) cases.push(result(stageRoute(c, s), [c.id, s.id, d?.id].filter(Boolean).join(" / "), d?.title || s.title, s.scene));
        });
      });
      book.knowledge.forEach(t => {
        if (matches([t.id, t.title, t.summary, ...t.principles, t.example, t.question])) {
          chapters.push(result(`manual/${t.id}`, t.id, t.title, t.summary));
        }
      });
    }
    return `<header class="page-intro"><p class="eyebrow">Book search</p><h1>Search results</h1><p class="lede">${
      term ? `Matches for “${html(q)}”` : "Search for a chapter, a decision or a phrase from a case."}</p></header>
      ${cases.length ? `<section><h2>Case studies</h2>${cases.join("")}</section>` : ""}
      ${chapters.length ? `<section><h2>Manual chapters</h2>${chapters.join("")}</section>` : ""}
      ${term && !cases.length && !chapters.length ? '<p class="empty">No matches. Try a topic ID or a shorter phrase.</p>' : ""}`;
  }

  function routeInfo() {
    const raw = location.hash.slice(1).replace(/^\//, "");
    const split = raw.indexOf("?");
    const path = split < 0 ? raw : raw.slice(0, split);
    const params = new URLSearchParams(split < 0 ? "" : raw.slice(split + 1));
    const [view = "case", id, stage] = (path || "case").split("/");
    return { view, id, stage, params };
  }

  function showOutline(view, c, selected, groupId) {
    if (view === "case" && c) {
      outline.innerHTML = `<p>Case ${html(c.number)} · Stages</p>` + c.stages.map((s, i) =>
        `<a href="#/${html(stageRoute(c, s))}"${s === selected ? ' aria-current="step"' : ""}>
          <span>${two(i + 1)}</span>${html(s.title)}</a>`).join("");
    } else if (view === "manual") {
      outline.innerHTML = "<p>Chapters by section</p>" + book.groups.map(g =>
        `<a href="#/manual?section=${html(g.id)}"${g.id === groupId ? ' aria-current="location"' : ""}>${html(g.title)}</a>`).join("");
    } else {
      outline.innerHTML = view === "character" ? `<p>Current case</p>${link(lastCase, "Return to the case")}` : "";
    }
  }

  function render(focusReading = false) {
    const { view, id, stage, params } = routeInfo();
    const origin = findStage(params.get("from"));
    const c = view === "case" ? caseData(id || book.cases[0].id) : null;
    const selected = c && (stage ? c.stages.find(s => s.id === stage) : c.stages[0]);
    const t = view === "manual" && id ? topic(id) : null;
    let section;
    let title;
    let groupTarget;
    if (c && selected) {
      lastCase = stageRoute(c, selected);
      title = selected === c.stages[0] ? c.title : selected.title;
      section = `Case ${c.number}`;
      app.innerHTML = casePage(c, selected, params);
    } else if (t) {
      if (origin) lastCase = stageRoute(origin.c, origin.s);
      section = "The Manual";
      title = t.title;
      app.innerHTML = topicPage(t, origin);
    } else if (view === "manual" && !id) {
      title = "The Manual";
      app.innerHTML = manualPage();
      groupTarget = book.groups.some(g => g.id === params.get("section")) && document.getElementById(params.get("section"));
    } else if (view === "character") {
      title = "The Forwarder";
      app.innerHTML = characterPage();
    } else if (view === "search") {
      title = "Search results";
      app.innerHTML = searchPage(params.get("q") || "");
    } else {
      title = "Page not found";
      app.innerHTML = `<h1>${title}</h1><p>This page is outside the current edition.</p>${link(lastCase, "Return to the case", "text-link")}`;
    }
    const note = app.querySelector("[data-note-id]");
    if (note) note.value = state.notes[note.dataset.noteId] || "";
    const crumbs = document.getElementById("breadcrumbs");
    crumbs.innerHTML = section ? `${html(section)} <span>/</span> ${html(title)}` : html(title);
    document.querySelector('[data-view="case"]').href = "#/" + lastCase;
    document.querySelectorAll("[data-view]").forEach(node => {
      if (node.dataset.view === view) node.setAttribute("aria-current", "page");
      else node.removeAttribute("aria-current");
    });
    showOutline(view, c, selected, t?.group || params.get("section"));
    document.title = title + " · Freight Forwarding";
    searchInput.value = view === "search" ? params.get("q") || "" : "";
    if (groupTarget) {
      if (focusReading) groupTarget.focus({ preventScroll: true });
      groupTarget.scrollIntoView();
    } else {
      if (focusReading && !(view === "search" && document.activeElement === searchInput)) app.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  function setMenu(open) {
    sidebar.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    app.inert = open;
    document.querySelector(".top-actions").inert = open;
    if (open) (sidebar.querySelector('[aria-current="page"]') || sidebar.querySelector("a")).focus();
  }

  function closeNotebook(focusSummary) {
    notebookMenu.open = false;
    if (focusSummary) notebookMenu.querySelector("summary").focus();
  }

  document.addEventListener("click", event => {
    if (!notebookMenu.contains(event.target) && notebookMenu.open) closeNotebook(false);
    if (sidebar.classList.contains("is-open") && !sidebar.contains(event.target) && event.target !== menuButton) setMenu(false);
    const nav = event.target.closest('a[href^="#/"]');
    if (nav && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      setMenu(false);
      if (nav.hash === location.hash) render(true);
      return;
    }
    const practice = event.target.closest("[data-step]");
    if (practice) {
      const key = practice.dataset.step;
      if (state.steps[key]) delete state.steps[key]; else state.steps[key] = true;
      persist("steps", key);
      const recorded = state.steps[key] === true;
      practice.setAttribute("aria-pressed", String(recorded));
      practice.textContent = recorded ? "Practice recorded" : "Record practice";
      toast(recorded ? "Practice added to your study log." : "Practice removed.");
    }
    const action = event.target.closest("[data-action]");
    if (action) {
      closeNotebook(true);
      if (action.dataset.action === "export") exportNotebook();
      if (action.dataset.action === "import") importInput.click();
    }
  });

  document.addEventListener("change", event => {
    if (!event.target.matches("[data-status]")) return;
    state.topics[event.target.dataset.status] = event.target.value;
    persist("topics", event.target.dataset.status);
    toast("Study status updated.");
  });

  document.addEventListener("input", event => {
    if (!event.target.matches("[data-note-id]")) return;
    state.notes[event.target.dataset.noteId] = event.target.value;
    persist("notes", event.target.dataset.noteId);
  });

  searchInput.addEventListener("input", () => {
    const hash = "#/search?q=" + encodeURIComponent(searchInput.value);
    if (routeInfo().view === "search") location.replace(hash);
    else location.hash = hash;
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Tab" && sidebar.classList.contains("is-open")) {
      const firstLink = sidebar.querySelector("a");
      if (!event.shiftKey && event.target === menuButton) {
        event.preventDefault();
        firstLink.focus();
      } else if (event.shiftKey && event.target === firstLink) {
        event.preventDefault();
        menuButton.focus();
      }
    } else if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
      setMenu(false);
      menuButton.focus();
    } else if (event.key === "Escape" && notebookMenu.open) {
      closeNotebook(true);
    } else if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.matches("input,textarea,select")) {
      event.preventDefault();
      setMenu(false);
      searchInput.focus();
    }
  });
  menuButton.addEventListener("click", () => setMenu(!sidebar.classList.contains("is-open")));
  narrow.addEventListener("change", () => setMenu(false));
  document.getElementById("skip").addEventListener("click", () => { setMenu(false); app.focus(); });
  importInput.addEventListener("change", importNotebook);
  window.addEventListener("hashchange", () => render(true));
  load();
  render();
})();
