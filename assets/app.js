/* No external libraries, services, trackers, or network requests. */
(function () {
  "use strict";

  var book = window.FREIGHT_BOOK;
  var app = document.getElementById("app");
  var sidebar = document.getElementById("sidebar");
  var outline = document.getElementById("outline");
  var searchInput = document.getElementById("search-input");
  var importInput = document.getElementById("import-file");
  var toastNode = document.getElementById("toast");
  var storageKey = "freight-forwarding-living-manual-v1";
  var storeEnabled = false;
  var state = { topics: {}, steps: {}, notes: {} };
  var statusNames = { "new": "New", "exploring": "Exploring", "applied": "Applied" };
  var statusInfo = { "new": "Introduced", "exploring": "Studying", "applied": "Applied in study" };
  var toastTimer;

  if (!book || !app) {
    if (app) app.textContent = "The book content could not be loaded. Keep the content folder next to index.html.";
    return;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function el(html) { return html.join(""); }
  function topic(id) { return book.knowledge.find(function (item) { return item.id === id; }); }
  function group(id) { return book.groups.find(function (item) { return item.id === id; }); }
  function caseData(id) { return book.cases.find(function (item) { return item.id === id; }); }
  function currentStatus(id) { return statusNames[state.topics[id]] ? state.topics[id] : "new"; }
  function applied(id) { return currentStatus(id) === "applied"; }
  function stepKey(caseId, stageId) { return caseId + "/" + stageId; }
  function completedStages(caseItem) {
    return caseItem.stages.filter(function (stage) { return state.steps[stepKey(caseItem.id, stage.id)] === true; });
  }
  function completeCase(caseItem) {
    return caseItem.stages.every(function (stage) {
      return state.steps[stepKey(caseItem.id, stage.id)] === true &&
        stage.requires.every(applied);
    });
  }
  function toast(message) {
    toastNode.textContent = message;
    toastNode.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastNode.classList.remove("is-visible"); }, 3400);
  }
  function load() {
    try {
      var candidate = window.localStorage.getItem(storageKey);
      if (candidate) {
        var saved = JSON.parse(candidate);
        if (saved && typeof saved === "object") {
          state.topics = saved.topics && typeof saved.topics === "object" ? saved.topics : {};
          state.steps = saved.steps && typeof saved.steps === "object" ? saved.steps : {};
          state.notes = saved.notes && typeof saved.notes === "object" ? saved.notes : {};
        }
      }
      var testKey = storageKey + "-probe";
      window.localStorage.setItem(testKey, "1");
      window.localStorage.removeItem(testKey);
      storeEnabled = true;
    } catch (error) {
      storeEnabled = false;
    }
  }
  function persist() {
    if (!storeEnabled) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
      storeEnabled = false;
      toast("Browser storage unavailable. Export your notebook before closing.");
    }
  }
  function normalizeImported(raw) {
    if (!raw || typeof raw !== "object" || raw.format !== "freight-forwarding-notebook-v1") throw new Error("Unrecognized notebook backup format.");
    if (!raw.state || typeof raw.state !== "object") throw new Error("Notebook data is missing.");
    var next = { topics: {}, steps: {}, notes: {} };
    var t = raw.state.topics || {};
    var s = raw.state.steps || {};
    var n = raw.state.notes || {};
    book.knowledge.forEach(function (item) {
      if (statusNames[t[item.id]]) next.topics[item.id] = t[item.id];
    });
    book.cases.forEach(function (c) {
      c.stages.forEach(function (stage) {
        var key = stepKey(c.id, stage.id);
        if (s[key] === true) next.steps[key] = true;
      });
    });
    Object.keys(n).forEach(function (key) {
      if (/^(K\d{2,4}|C\d{3,5}|character)$/.test(key) && typeof n[key] === "string")
        next.notes[key] = n[key].slice(0, 100000);
    });
    return next;
  }
  function exportNotebook() {
    var payload = {
      format: "freight-forwarding-notebook-v1",
      bookVersion: book.version,
      exportedAt: new Date().toISOString(),
      state: state
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var objectUrl = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = objectUrl;
    link.download = "freight-forwarding-notebook-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(objectUrl); }, 1000);
    toast("Notebook backup exported.");
  }
  function level() {
    var c = book.cases[0];
    if (completeCase(c)) return { number: 3, label: "Case 001 rehearsed", next: "All knowledge requirements applied in the first case" };
    if (["S01", "S02", "S03"].every(function (id) { return state.steps[stepKey(c.id, id)]; }) &&
      ["K01", "K02", "K03", "K04", "K05", "K06", "K07"].every(applied))
      return { number: 2, label: "Quotation learner", next: "Work through booking, tracking and delivery" };
    if (state.steps[stepKey(c.id, "S01")] && ["K01", "K02", "K03"].every(applied))
      return { number: 1, label: "Enquiry learner", next: "Investigate the carrier and pricing stages" };
    return { number: 0, label: "Observer", next: "Learn the first enquiry prerequisites" };
  }
  function stamp(id) {
    var st = currentStatus(id);
    return '<span class="tag ' + (st === "new" ? "neutral" : st) + '">' + escapeHtml(statusNames[st]) + "</span>";
  }
  function noteEditor(id) {
    return el([
      '<section class="notebook"><h2>Personal notes</h2>',
      '<p>Your own questions, observations and research. Stored in this browser; export regularly to keep an independent backup.</p>',
      '<textarea class="note-area" data-note-id="' + escapeHtml(id) + '" aria-label="Personal notes for ' + escapeHtml(id) + '" placeholder="Write what you learned, what remains unclear, or what you want to test...">' +
       escapeHtml(state.notes[id] || "") + "</textarea>",
      '<div class="note-foot"><span data-save-hint>' + (storeEnabled ? "Saved locally as you type" : "Temporary session only: export to keep your notes") + '</span>',
      '<span>Private · No cloud sync</span></div></section>'
    ]);
  }
  function casePage(c) {
    if (!c) return missingPage();
    var done = completedStages(c).length;
    return el([
      '<div class="page-intro"><p class="eyebrow">CASE STUDY / ' + escapeHtml(c.number) + '</p>',
      '<h1>' + escapeHtml(c.title) + '</h1>',
      '<p class="lede">' + escapeHtml(c.description) + '</p>',
      '<div class="page-meta"><span class="tag">◈ ' + escapeHtml(c.route) + '</span>',
      '<span class="tag neutral">' + escapeHtml(c.mode) + '</span>',
      '<span class="tag neutral">' + done + ' of ' + c.stages.length + ' stages practised</span></div></div>',
      '<div class="scenario"><p class="scenario-label">The assignment</p>',
      '<p><strong>A customer asks:</strong> “Can you get one pallet from Place A to Place B on the next working day?”</p></div>',
      '<details class="card assumptions"><summary>Fictional assumptions &amp; unknowns</summary><ul>',
      c.assumptions.map(function (line) { return "<li>" + escapeHtml(line) + "</li>"; }).join(""),
      '</ul></details><div class="section-head"><h2>Walk through the case</h2>',
      '<small>Each stage reveals its prerequisites</small></div><div class="case-steps">',
      c.stages.map(function (stage, i) {
        var key = stepKey(c.id, stage.id);
        var practiced = state.steps[key] === true;
        var ready = stage.requires.filter(applied).length;
        return el([
          '<section class="card case-step" id="' + escapeHtml(stage.id) + '">',
          '<div class="step-top"><span class="step-number">' + String(i + 1).padStart(2, "0") + '</span>',
          '<div class="step-content"><h3>' + escapeHtml(stage.title) + '</h3><p>' + escapeHtml(stage.scene) + '</p></div>',
          '<span class="tag ' + (practiced ? "applied" : "neutral") + '">' + (practiced ? "Practised" : "Open") + '</span></div>',
          '<div class="step-body"><p><strong>Your objective:</strong> ' + escapeHtml(stage.task) + '</p>',
          '<p class="worked"><strong>Worked example:</strong> ' + escapeHtml(stage.example) + '</p></div>',
          '<p class="prereq-title">Knowledge prerequisites</p>',
          '<div class="prereqs">',
          stage.requires.map(function (id) {
            var item = topic(id);
            if (!item) return "";
            return '<button class="prereq" type="button" data-route="manual/' + escapeHtml(id) + '"><span class="prereq-symbol ' +
              (applied(id) ? "applied" : "") + '">' + (applied(id) ? "●" : "○") + "</span>" + escapeHtml(item.title) + "</button>";
          }).join(""),
          '</div><div class="step-actions"><span class="readiness">' + ready + ' / ' + stage.requires.length +
          ' prerequisites self-marked applied</span>',
          '<button class="button ' + (practiced ? "" : "primary") + '" type="button" data-step="' + escapeHtml(key) + '">' +
          (practiced ? "Remove practice record" : "Record practice") + "</button></div>",
          '</section>'
        ]);
      }).join(""),
      '</div><aside class="callout"><strong>Why prerequisites?</strong><p>Each decision leads to reference knowledge. You can explore any chapter at any time. Practice records and knowledge self-assessments are separate so a clicked button never pretends to be a qualification.</p></aside>',
      noteEditor(c.id)
    ]);
  }
  function topicTile(item) {
    return '<button type="button" data-route="manual/' + escapeHtml(item.id) + '" class="topic-tile">' +
      '<span class="topic-kicker">' + escapeHtml(item.id) + ' · REFERENCE</span>' +
      '<strong>' + escapeHtml(item.title) + '</strong><p>' + escapeHtml(item.summary) + '</p>' +
      '<span class="topic-footer">' + stamp(item.id) + '<small>Open chapter ↗</small></span></button>';
  }
  function manualPage() {
    return el([
      '<div class="page-intro"><p class="eyebrow">THE REFERENCE BOOK</p><h1>The manual</h1>',
      '<p class="lede">Knowledge discovered through case studies, organized once and reused everywhere. Start shallow. Grow the subjects only when a real question requires it.</p>',
      '<div class="page-meta"><span class="tag">' + book.knowledge.length + ' introductory topics</span>',
      '<span class="tag neutral">' + book.groups.length + ' learning sections</span></div></div>',
      book.groups.map(function (g) {
        var topics = book.knowledge.filter(function (item) { return item.group === g.id; });
        return el([
          '<section class="chapter-section" id="' + escapeHtml(g.id) + '">',
          '<div class="chapter-heading"><div><p class="eyebrow">SECTION ' + escapeHtml(g.id.slice(1)) + '</p>',
          '<h2>' + escapeHtml(g.title) + '</h2></div><p>' + topics.length + ' topics</p></div>',
          '<p style="font-size:13px;color:var(--muted);margin:13px 0">' + escapeHtml(g.description) + '</p>',
          '<div class="topic-grid">' + topics.map(topicTile).join("") + '</div></section>'
        ]);
      }).join("")
    ]);
  }
  function topicPage(t) {
    if (!t) return missingPage();
    var g = group(t.group);
    var used = [];
    book.cases.forEach(function (c) {
      c.stages.forEach(function (s) {
        if (s.requires.includes(t.id)) used.push({ c: c, s: s });
      });
    });
    return el([
      '<article class="article">',
      '<div class="page-intro"><p class="eyebrow">THE MANUAL / ' + escapeHtml(t.id) + ' · ' + escapeHtml(g ? g.title : "") + '</p>',
      '<h1>' + escapeHtml(t.title) + '</h1>',
      '<p class="lede">' + escapeHtml(t.summary) + '</p>',
      '<div class="page-meta">' + stamp(t.id) + '<span class="tag neutral">Introductory · Version 0.1</span></div></div>',
      '<section class="reading-prose"><h2>The essentials</h2><ul>',
      t.principles.map(function (line) { return '<li>' + escapeHtml(line) + '</li>'; }).join(""),
      '</ul></section>',
      '<div class="example-panel"><strong>From the first case</strong><p>' + escapeHtml(t.example) + '</p></div>',
      '<div class="question-panel"><strong>Check your understanding</strong><p>' + escapeHtml(t.question) + '</p></div>',
      '<div class="status-row"><label for="topic-status">Your progress</label>',
      '<select class="status-select" id="topic-status" data-status="' + escapeHtml(t.id) + '">',
      Object.keys(statusNames).map(function (value) {
        return '<option value="' + value + '"' + (currentStatus(t.id) === value ? ' selected' : '') + '>' +
          escapeHtml(statusInfo[value]) + '</option>';
      }).join(""),
      '</select><p>Self-assessment only, not a professional credential.</p></div>',
      '<div class="section-head"><h2>Connected knowledge</h2></div><div class="inline-links">',
      t.related.map(function (id) {
        var item = topic(id);
        return item ? '<button class="inline-link" data-route="manual/' + escapeHtml(id) + '">' + escapeHtml(item.title) + '</button>' : '';
      }).join(""),
      '</div>',
      '<div class="section-head"><h2>Used in</h2></div><div class="inline-links">',
      used.map(function (item) {
        return '<button class="inline-link" data-route="case/' + escapeHtml(item.c.id) + '" data-scroll="' +
          escapeHtml(item.s.id) + '">' + escapeHtml(item.c.number + " · " + item.s.title) + '</button>';
      }).join(""),
      '</div>',
      noteEditor(t.id), '</article>'
    ]);
  }
  function characterPage() {
    var lv = level();
    var studied = book.knowledge.filter(function (t) { return currentStatus(t.id) !== "new"; }).length;
    var practiced = book.knowledge.filter(function (t) { return applied(t.id); }).length;
    var totalStages = book.cases.reduce(function (sum, c) { return sum + completedStages(c).length; }, 0);
    var completed = book.cases.filter(completeCase).length;
    return el([
      '<div class="page-intro"><p class="eyebrow">THE FORWARDER / CHARACTER PROFILE</p><h1>Building competence</h1>',
      '<p class="lede">Follow one fictional independent forwarder as each shipment exposes new decisions, prerequisites and skills.</p></div>',
      '<div class="profile-banner"><div class="avatar" aria-hidden="true">F.</div><div>',
      '<span class="tag">LEVEL ' + lv.number + ' · ' + escapeHtml(lv.label) + '</span>',
      '<h2>' + escapeHtml(book.character.name) + '</h2>',
      '<p>' + escapeHtml(book.character.description) + '</p></div></div>',
      '<div class="profile-stats"><div class="card stat"><strong>' + practiced + '</strong><span>Topics applied</span></div>',
      '<div class="card stat"><strong>' + totalStages + '</strong><span>Stages practised</span></div>',
      '<div class="card stat"><strong>' + completed + '</strong><span>Cases rehearsed</span></div></div>',
      '<div class="section-head"><h2>Knowledge profile</h2><small>' + studied + ' topics started</small></div>',
      '<div class="card" style="padding:10px 24px">',
      book.groups.map(function (g) {
        var ts = book.knowledge.filter(function (t) { return t.group === g.id; });
        var count = ts.filter(function (t) { return applied(t.id); }).length;
        return '<div class="skill-row"><strong>' + escapeHtml(g.title) + '</strong>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' +
          (100 * count / Math.max(ts.length, 1)) + '%"></div></div><small>' +
          count + '/' + ts.length + ' applied</small></div>';
      }).join(""), '</div>',
      '<div class="section-head"><h2>Development milestones</h2></div><div class="milestone-list">',
      [
        { n: 0, title: "Observer", d: "Understand the basic shape of one freight movement." },
        { n: 1, title: "Enquiry learner", d: "Study and practise the customer-enquiry stage." },
        { n: 2, title: "Quotation learner", d: "Work through sourcing a carrier and quoting the customer." },
        { n: 3, title: "Case 001 rehearsed", d: "Complete all five fictional stages and apply their prerequisites." }
      ].map(function (m) {
        return '<div class="milestone ' + (lv.number >= m.n ? "is-complete" : "") + '">' +
          '<span class="milestone-num">' + (lv.number >= m.n ? "✓" : m.n) + '</span><div>' +
          '<strong>' + escapeHtml(m.title) + '</strong><p>' + escapeHtml(m.d) + '</p></div></div>';
      }).join(""), '</div>',
      '<aside class="callout"><strong>Progress is a learning aid, not accreditation.</strong><p>' +
      escapeHtml(book.character.note) + " Next: " + escapeHtml(lv.next) + '</p></aside>',
      '<div class="section-head"><h2>Your current case</h2></div>',
      '<button class="button primary" type="button" data-route="case/C001">Continue Case 001 →</button>',
      noteEditor("character")
    ]);
  }
  function searchPage(q) {
    var query = q.trim().toLocaleLowerCase();
    var found = book.knowledge.filter(function (t) {
      return [t.title, t.summary, t.example, t.principles.join(" "), t.question].join(" ").toLocaleLowerCase().includes(query);
    });
    var cases = book.cases.filter(function (c) {
      return [c.title, c.description, c.route, c.stages.map(function (s) { return [s.title, s.task].join(" "); }).join(" ")]
        .join(" ").toLocaleLowerCase().includes(query);
    });
    return el([
      '<div class="page-intro"><p class="eyebrow">LIBRARY SEARCH</p><h1>Search the manual</h1>',
      '<p class="lede">' + (query ? 'Results for “' + escapeHtml(q) + '”' : "Type in the search bar to explore the notebook.") + '</p></div>',
      '<div class="search-results">',
      (query && found.length + cases.length ? found.map(function (t) {
        return '<button type="button" data-route="manual/' + escapeHtml(t.id) + '" class="search-result">' +
          '<span class="topic-kicker">KNOWLEDGE · ' + escapeHtml(t.id) + '</span><strong>' +
          escapeHtml(t.title) + '</strong><p>' + escapeHtml(t.summary) + '</p></button>';
      }).concat(cases.map(function (c) {
        return '<button type="button" data-route="case/' + escapeHtml(c.id) + '" class="search-result">' +
          '<span class="topic-kicker">CASE · ' + escapeHtml(c.number) + '</span><strong>' + escapeHtml(c.title) +
          '</strong><p>' + escapeHtml(c.description) + '</p></button>';
      })).join("") : '<div class="empty">' + (query ? "No matching chapters yet. This book is still growing." : "Search by topic, decision or shipment detail.") + '</div>'),
      '</div>'
    ]);
  }
  function missingPage() {
    return '<div class="empty"><h2>Page not found</h2><p>That chapter or case does not exist in this edition.</p><button class="button" data-route="case/C001">Back to Case 001</button></div>';
  }
  function routeInfo() {
    var value = decodeURIComponent((location.hash || "#/case/C001").slice(1));
    if (value.charAt(0) === "/") value = value.slice(1);
    var parts = value.split("/");
    if (parts[0] === "search") return { view: "search", query: (value.split("?q=")[1] || "") };
    return { view: parts[0] || "case", id: parts[1] || "" };
  }
  function navigate(route, anchor) {
    var hash = "#/" + route;
    if (location.hash === hash) {
      render();
    } else {
      location.hash = hash;
    }
    sidebar.classList.remove("is-open");
    document.getElementById("menu-button").setAttribute("aria-expanded", "false");
    if (anchor) {
      window.setTimeout(function () {
        var node = document.getElementById(anchor);
        if (node) node.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 30);
    }
  }
  function showOutline(view, id) {
    if (view === "case") {
      var c = caseData(id || "C001");
      outline.innerHTML = c ? '<p class="outline-title">CASE ' + escapeHtml(c.number) + ' · STAGES</p>' +
        c.stages.map(function (stage, i) {
          return '<button type="button" class="outline-link" data-scroll="' + escapeHtml(stage.id) +
            '"><span class="outline-count">' +
            (state.steps[stepKey(c.id,stage.id)] ? '✓' : String(i+1).padStart(2,'0')) +
            '</span>' + escapeHtml(stage.title) + '</button>';
        }).join("") : "";
    } else if (view === "manual") {
      outline.innerHTML = '<p class="outline-title">KNOWLEDGE SECTIONS</p>' +
        book.groups.map(function (g) {
          return '<button type="button" class="outline-link" data-route="manual" data-scroll="' + escapeHtml(g.id) +
            '">' + escapeHtml(g.title) + '</button>';
        }).join("");
    } else if (view === "character") {
      outline.innerHTML = '<p class="outline-title">CURRENT DEVELOPMENT</p>' +
        '<button class="outline-link" data-route="case/C001">Case 001 · The first pallet</button>';
    } else outline.innerHTML = "";
  }
  function render() {
    var route = routeInfo();
    var view = route.view;
    var id = route.id;
    var title = "The manual";
    if (view === "manual" && id) {
      var t = topic(id);
      app.innerHTML = topicPage(t);
      title = t ? t.title : "Unknown chapter";
    } else if (view === "manual") {
      app.innerHTML = manualPage();
      title = "The manual";
    } else if (view === "character") {
      app.innerHTML = characterPage();
      title = "The forwarder";
    } else if (view === "search") {
      var searchTerm = route.query || "";
      app.innerHTML = searchPage(searchTerm);
      title = "Search";
      if (document.activeElement !== searchInput) searchInput.value = searchTerm;
    } else {
      view = "case";
      id = id || "C001";
      app.innerHTML = casePage(caseData(id));
      title = "Case " + (caseData(id) ? caseData(id).number : "unknown");
    }
    document.getElementById("breadcrumbs").innerHTML =
      '<span>' + (view === "manual" ? "The manual" : view === "character" ? "Character" : view === "search" ? "Search" : "Case studies") +
      '</span> / ' + escapeHtml(title);
    document.querySelectorAll(".primary-nav .nav-link").forEach(function (node) {
      var active = node.getAttribute("data-route") === view;
      node.classList.toggle("is-active", active);
      if (active) node.setAttribute("aria-current", "page"); else node.removeAttribute("aria-current");
    });
    showOutline(view, id);
    document.title = title + " · Freight Forwarding";
    if (document.activeElement !== searchInput) window.scrollTo(0, 0);
  }

  document.addEventListener("click", function (event) {
    var nav = event.target.closest("[data-route]");
    if (nav) {
      navigate(nav.getAttribute("data-route"), nav.getAttribute("data-scroll"));
      return;
    }
    var scroll = event.target.closest("[data-scroll]");
    if (scroll) {
      var node = document.getElementById(scroll.getAttribute("data-scroll"));
      if (node) {
        node.scrollIntoView({ behavior: "smooth", block: "start" });
        sidebar.classList.remove("is-open");
        document.getElementById("menu-button").setAttribute("aria-expanded", "false");
      }
      return;
    }
    var practice = event.target.closest("[data-step]");
    if (practice) {
      var key = practice.getAttribute("data-step");
      if (state.steps[key]) delete state.steps[key]; else state.steps[key] = true;
      persist();
      var scrollPosition = window.scrollY;
      render();
      window.scrollTo(0, scrollPosition);
      toast(state.steps[key] ? "Practice recorded. This is a self-report." : "Practice record cleared.");
      return;
    }
    var action = event.target.closest("[data-action]");
    if (action) {
      if (action.getAttribute("data-action") === "export") exportNotebook();
      if (action.getAttribute("data-action") === "import") importInput.click();
    }
  });
  document.addEventListener("change", function (event) {
    if (event.target.matches("[data-status]")) {
      var id = event.target.getAttribute("data-status");
      if (!topic(id) || !statusNames[event.target.value]) return;
      state.topics[id] = event.target.value;
      persist();
      var scrollPosition = window.scrollY;
      render();
      window.scrollTo(0, scrollPosition);
      toast("Knowledge progress updated.");
    }
  });
  document.addEventListener("input", function (event) {
    if (!event.target.matches("[data-note-id]")) return;
    var id = event.target.getAttribute("data-note-id");
    state.notes[id] = event.target.value;
    persist();
    var hint = app.querySelector("[data-save-hint]");
    if (hint) hint.textContent = storeEnabled ?
      "Saved in this browser · Export regularly" : "Storage unavailable · Export before closing";
  });
  searchInput.addEventListener("input", function () {
    location.hash = "#/search?q=" + encodeURIComponent(searchInput.value);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      searchInput.focus();
    }
    if (event.key === "Escape") {
      sidebar.classList.remove("is-open");
      document.getElementById("menu-button").setAttribute("aria-expanded", "false");
    }
  });
  document.getElementById("menu-button").addEventListener("click", function () {
    var opened = sidebar.classList.toggle("is-open");
    this.setAttribute("aria-expanded", String(opened));
  });
  importInput.addEventListener("change", function () {
    var file = importInput.files[0];
    if (!file) return;
    if (file.size > 2000000) { toast("Backup too large for this personal notebook."); importInput.value = ""; return; }
    file.text().then(function (raw) {
      var imported = normalizeImported(JSON.parse(raw));
      if (!window.confirm("Import this backup? It will replace notes and progress saved in this browser.")) return;
      state = imported;
      persist();
      render();
      toast("Notebook restored from backup.");
    }).catch(function (error) {
      toast("Import failed: " + String(error.message || error));
    }).finally(function () { importInput.value = ""; });
  });
  window.addEventListener("hashchange", render);
  load();
  render();
  if (!storeEnabled) toast("Browser storage unavailable. Export your notes before closing.");
})();
