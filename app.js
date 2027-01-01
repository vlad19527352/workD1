/* Логика практикума: рендер модулей, прогресс, копирование, симулятор, квиз */
(function () {
  "use strict";

  const STORAGE_KEY = "d1course.v1";
  const course = window.COURSE;
  const modules = course.modules;

  /* ---------- Состояние ---------- */
  const state = loadState();

  function loadState() {
    const empty = { steps: {}, quiz: { answers: {}, checked: false }, theme: "light" };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      return {
        steps: parsed.steps || {},
        quiz: parsed.quiz || empty.quiz,
        theme: parsed.theme === "dark" ? "dark" : "light"
      };
    } catch (e) {
      return empty;
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* приватный режим */ }
  }

  /* ---------- Все шаги ---------- */
  const allSteps = [];
  modules.forEach((m) => {
    (m.blocks || []).forEach((b) => {
      if (b.type === "step" && b.id) allSteps.push({ id: b.id, module: m.id });
    });
  });

  /* ---------- Утилиты ---------- */
  const el = (tag, className, html) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html != null) node.innerHTML = html;
    return node;
  };

  function codeBlock(code) {
    const card = el("div", "code-card");
    const head = el("div", "code-head");
    head.appendChild(el("span", "lang", escapeHtml(code.label || code.lang || "код")));
    const btn = el("button", "copy-btn", "Копировать");
    btn.type = "button";
    btn.addEventListener("click", () => copyText(code.code, btn));
    head.appendChild(btn);
    card.appendChild(head);

    const pre = document.createElement("pre");
    const codeEl = document.createElement("code");
    codeEl.textContent = code.code;
    pre.appendChild(codeEl);
    card.appendChild(pre);
    return card;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function copyText(text, btn) {
    const done = () => {
      const old = btn.textContent;
      btn.textContent = "Скопировано";
      btn.classList.add("done");
      setTimeout(() => { btn.textContent = old; btn.classList.remove("done"); }, 1600);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { /* не удалось */ }
    document.body.removeChild(ta);
  }

  /* ---------- Прогресс ---------- */
  function doneCount() {
    return allSteps.filter((s) => state.steps[s.id]).length;
  }

  function moduleDone(moduleId) {
    const steps = allSteps.filter((s) => s.module === moduleId);
    return steps.length > 0 && steps.every((s) => state.steps[s.id]);
  }

  function updateProgress() {
    const total = allSteps.length || 1;
    const pct = Math.round((doneCount() / total) * 100);
    document.getElementById("progress-fill").style.width = pct + "%";
    document.getElementById("progress-label").textContent = pct + "%";
    renderNav();
  }

  /* ---------- Навигация ---------- */
  function renderNav() {
    const nav = document.getElementById("module-nav");
    const current = currentModuleId();
    nav.innerHTML = "";
    modules.forEach((m, i) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#/" + m.id;
      a.className = m.id === current ? "active" : "";
      a.appendChild(el("span", "nav-num", String(i + 1)));
      a.appendChild(el("span", "nav-title", escapeHtml(m.title)));
      if (moduleDone(m.id)) a.appendChild(el("span", "nav-done", "✓"));
      a.addEventListener("click", closeSidebar);
      li.appendChild(a);
      nav.appendChild(li);
    });
  }

  function currentModuleId() {
    const hash = location.hash.replace(/^#\/?/, "");
    return modules.some((m) => m.id === hash) ? hash : modules[0].id;
  }

  /* ---------- Рендер модуля ---------- */
  function renderModule() {
    const id = currentModuleId();
    const idx = modules.findIndex((m) => m.id === id);
    const mod = modules[idx];
    const content = document.getElementById("content");
    content.innerHTML = "";
    content.scrollTop = 0;
    window.scrollTo(0, 0);

    const head = el("div", "module-head");
    head.appendChild(el("div", "module-eyebrow", "Модуль " + (idx + 1) + " из " + modules.length));
    head.appendChild(el("h1", "", escapeHtml(mod.title)));
    head.appendChild(el("p", "", escapeHtml(mod.subtitle || "")));
    content.appendChild(head);

    (mod.blocks || []).forEach((block) => content.appendChild(renderBlock(block, mod.id)));

    // Кнопки перехода
    const navButtons = el("div", "module-nav-buttons");
    if (idx > 0) {
      const prev = modules[idx - 1];
      const a = el("a", "btn secondary", "← " + escapeHtml(prev.title));
      a.href = "#/" + prev.id;
      navButtons.appendChild(a);
    } else {
      navButtons.appendChild(el("span"));
    }
    if (idx < modules.length - 1) {
      const next = modules[idx + 1];
      const a = el("a", "btn", escapeHtml(next.title) + " →");
      a.href = "#/" + next.id;
      navButtons.appendChild(a);
    }
    content.appendChild(navButtons);

    renderNav();
    content.focus({ preventScroll: true });
  }

  function renderBlock(block, moduleId) {
    switch (block.type) {
      case "text": return renderText(block);
      case "tip": return renderCallout("tip", "💡", block);
      case "warn": return renderCallout("warn", "⚠️", block);
      case "danger": return renderCallout("danger", "⛔", block);
      case "step": return renderStep(block, moduleId);
      case "table": return renderTable(block);
      case "tree": return renderTree(block);
      case "arch": return renderArch();
      case "provider-switch": return renderProviderSwitch(block);
      case "quiz": return renderQuiz(block);
      case "summary": return renderSummary();
      default: return el("div", "block", "<p>Неизвестный блок: " + escapeHtml(block.type) + "</p>");
    }
  }

  function renderText(block) {
    const wrap = el("div", "block");
    if (block.title) wrap.appendChild(el("h2", "block-title", escapeHtml(block.title)));
    const body = el("div", "", block.html || "");
    wrap.appendChild(body);
    return wrap;
  }

  function renderCallout(kind, icon, block) {
    const wrap = el("div", "block");
    const box = el("div", "callout " + kind);
    box.appendChild(el("span", "ico", icon));
    const body = el("div");
    if (block.title) body.appendChild(el("strong", "", escapeHtml(block.title)));
    body.appendChild(el("div", "", block.html || ""));
    box.appendChild(body);
    wrap.appendChild(box);
    return wrap;
  }

  function renderStep(block, moduleId) {
    const wrap = el("div", "step");
    if (state.steps[block.id]) wrap.classList.add("done");

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !!state.steps[block.id];
    cb.setAttribute("aria-label", "Шаг выполнен: " + block.title);
    cb.addEventListener("change", () => {
      if (cb.checked) state.steps[block.id] = true;
      else delete state.steps[block.id];
      saveState();
      wrap.classList.toggle("done", cb.checked);
      updateProgress();
    });
    wrap.appendChild(cb);

    const body = el("div", "step-body");
    body.appendChild(el("div", "step-title", escapeHtml(block.title)));
    if (block.html) body.appendChild(el("div", "", block.html));
    if (block.code) body.appendChild(codeBlock(block.code));
    wrap.appendChild(body);

    return wrap;
  }

  function renderTable(block) {
    const wrap = el("div", "block");
    if (block.title) wrap.appendChild(el("h2", "block-title", escapeHtml(block.title)));
    const scroller = el("div", "table-wrap");
    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const trh = document.createElement("tr");
    (block.head || []).forEach((h) => trh.appendChild(el("th", "", escapeHtml(h))));
    thead.appendChild(trh);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    (block.rows || []).forEach((row) => {
      const tr = document.createElement("tr");
      row.forEach((cell) => tr.appendChild(el("td", "", cell)));
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    scroller.appendChild(table);
    wrap.appendChild(scroller);
    return wrap;
  }

  function renderTree(block) {
    const wrap = el("div", "block");
    if (block.title) wrap.appendChild(el("h2", "block-title", escapeHtml(block.title)));
    const tree = el("div", "tree");
    (block.items || []).forEach((item) => tree.appendChild(treeItem(item, true)));
    wrap.appendChild(tree);
    return wrap;
  }

  function treeItem(item, open) {
    const details = document.createElement("details");
    details.className = "tree-item";
    details.open = open && !!item.children;

    const summary = document.createElement("summary");
    summary.textContent = item.name;
    details.appendChild(summary);

    if (item.note) details.appendChild(el("div", "tree-note", escapeHtml(item.note)));

    if (item.children) {
      const children = el("div", "tree-children");
      item.children.forEach((child) => children.appendChild(treeItem(child, false)));
      details.appendChild(children);
    }
    return details;
  }

  /* ---------- Симулятор запроса ---------- */
  const ARCH_MODES = {
    proxy: {
      hint: "Запрос идёт через публичный прокси на хостинге",
      nodes: [
        { title: "D1", sub: "браузер" },
        { title: "Прокси", sub: "текст.ушаковсветло.рф" },
        { title: "Шлюз", sub: "litellm :4000" },
        { title: "Провайдер", sub: "LLM" }
      ],
      steps: [
        {
          node: 0, arrow: 0,
          lines: [
            "D1: собираем запрос",
            "  POST https://текст.ушаковсветло.рф/v1/chat/completions",
            "  Authorization: Bearer proxy-2026-ok",
            "  model: support-external, stream: true",
            "  system: 4 инструкции (always/action/section) + профиль",
            "  объём: 1000–1500 слов, 6 абзацев"
          ]
        },
        {
          node: 1, arrow: 1,
          lines: [
            "Прокси: проверяем общий код доступа … ok",
            "  лимит размера запроса … ok",
            "  effort: low, max_steps: 8, timeout: 180",
            "  пересылаем на шлюз с мастер-ключом (в браузере его нет)"
          ]
        },
        {
          node: 2, arrow: 2,
          lines: [
            "Шлюз: support-external → openai/openai/gpt-6-luna",
            "  ключ провайдера из .env, num_retries: 0"
          ]
        },
        {
          node: 3,
          lines: [
            "Провайдер: генерация … 200 OK",
            "  data: {\"choices\":[{\"delta\":{\"content\":\"…\"}}]}",
            "  data: [DONE]"
          ]
        },
        {
          node: 2, lines: ["Шлюз: поток возвращается прокси"]
        },
        {
          node: 1, lines: ["Прокси: отдаём поток в браузер с CORS-заголовками"]
        },
        {
          node: 0, lines: ["D1: текст появляется в редакторе по мере поступления"]
        }
      ]
    },
    local: {
      hint: "Запрос идёт напрямую к локальному шлюзу (для разработки)",
      nodes: [
        { title: "D1", sub: "браузер" },
        { title: "Шлюз", sub: "localhost:4000" },
        { title: "Провайдер", sub: "LLM" }
      ],
      steps: [
        {
          node: 0, arrow: 0,
          lines: [
            "D1: собираем запрос",
            "  POST http://localhost:4000/v1/chat/completions",
            "  Authorization: Bearer sk-локальный-мастер-ключ",
            "  model: support-external, stream: true"
          ]
        },
        {
          node: 1, arrow: 1,
          lines: [
            "Шлюз: проверяем мастер-ключ … ok",
            "  support-external → openai/openai/gpt-6-luna"
          ]
        },
        {
          node: 2,
          lines: [
            "Провайдер: генерация … 200 OK",
            "  data: {\"choices\":[{\"delta\":{\"content\":\"…\"}}]}",
            "  data: [DONE]"
          ]
        },
        {
          node: 1, lines: ["Шлюз: поток возвращается в браузер"]
        },
        {
          node: 0, lines: ["D1: текст появляется в редакторе по мере поступления"]
        }
      ]
    }
  };

  function renderArch() {
    const wrap = el("div", "block");
    const arch = el("div", "arch");

    const seg = el("div", "seg");
    const btnProxy = document.createElement("button");
    btnProxy.type = "button";
    btnProxy.textContent = "Через прокси";
    btnProxy.className = "on";
    const btnLocal = document.createElement("button");
    btnLocal.type = "button";
    btnLocal.textContent = "Локальный шлюз";
    seg.appendChild(btnProxy);
    seg.appendChild(btnLocal);
    arch.appendChild(seg);

    const row = el("div", "arch-row");
    row.style.marginTop = "16px";
    arch.appendChild(row);

    const controls = el("div", "sim-controls");
    const runBtn = el("button", "btn", "Отправить запрос");
    runBtn.type = "button";
    const hint = el("span", "muted", "");
    controls.appendChild(runBtn);
    controls.appendChild(hint);
    arch.appendChild(controls);

    const log = el("div", "sim-log");
    log.textContent = "Нажмите «Отправить запрос» — здесь появится журнал прохождения.";
    arch.appendChild(log);

    wrap.appendChild(arch);

    let mode = "proxy";
    let running = false;
    let timer = null;

    function build() {
      row.innerHTML = "";
      const cfg = ARCH_MODES[mode];
      hint.textContent = cfg.hint;
      cfg.nodes.forEach((n, i) => {
        if (i > 0) {
          const arrow = el("span", "arch-arrow", "→");
          arrow.dataset.arrow = String(i - 1);
          row.appendChild(arrow);
        }
        const node = el("div", "arch-node");
        node.dataset.node = String(i);
        node.appendChild(el("div", "n-title", escapeHtml(n.title)));
        node.appendChild(el("div", "n-sub", escapeHtml(n.sub)));
        row.appendChild(node);
      });
    }

    function clearHighlight() {
      row.querySelectorAll(".active").forEach((n) => n.classList.remove("active"));
    }

    function run() {
      if (running) return;
      running = true;
      runBtn.disabled = true;
      clearHighlight();
      log.textContent = "";
      const cfg = ARCH_MODES[mode];
      let i = 0;

      const tick = () => {
        if (i >= cfg.steps.length) {
          running = false;
          runBtn.disabled = false;
          log.appendChild(el("span", "dim", "\nГотово. Запрос прошёл весь путь."));
          log.scrollTop = log.scrollHeight;
          return;
        }
        const step = cfg.steps[i++];
        clearHighlight();

        const node = row.querySelector('.arch-node[data-node="' + step.node + '"]');
        if (node) node.classList.add("active");
        if (step.arrow != null) {
          const arrow = row.querySelector('.arch-arrow[data-arrow="' + step.arrow + '"]');
          if (arrow) arrow.classList.add("active");
        }

        const block = document.createElement("div");
        block.className = "sim-line";
        step.lines.forEach((line) => {
          const span = document.createElement("span");
          span.className = line.indexOf("200 OK") >= 0 || line.indexOf("… ok") >= 0 ? "ok" : "";
          span.textContent = line + "\n";
          block.appendChild(span);
        });
        log.appendChild(block);
        log.scrollTop = log.scrollHeight;

        timer = setTimeout(tick, 650);
      };

      tick();
    }

    function setMode(next) {
      if (running) return;
      mode = next;
      btnProxy.classList.toggle("on", mode === "proxy");
      btnLocal.classList.toggle("on", mode === "local");
      build();
      log.textContent = "Нажмите «Отправить запрос» — здесь появится журнал прохождения.";
    }

    btnProxy.addEventListener("click", () => setMode("proxy"));
    btnLocal.addEventListener("click", () => setMode("local"));
    runBtn.addEventListener("click", run);

    build();
    return wrap;
  }

  /* ---------- Смена провайдера ---------- */
  function renderProviderSwitch(block) {
    const wrap = el("div", "block");
    const variants = block.variants || [];
    const box = el("div", "arch");

    const seg = el("div", "seg");
    const buttons = variants.map((v, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = v.label;
      b.className = i === 0 ? "on" : "";
      b.addEventListener("click", () => select(i));
      seg.appendChild(b);
      return b;
    });
    box.appendChild(seg);

    const body = el("div", "switch-body");
    box.appendChild(body);
    wrap.appendChild(box);

    function select(i) {
      buttons.forEach((b, j) => b.classList.toggle("on", i === j));
      const v = variants[i];
      body.innerHTML = "";

      const path = el("div", "path-chips");
      (v.path || []).forEach((p, k) => {
        if (k > 0) path.appendChild(el("span", "path-arrow", "→"));
        path.appendChild(el("span", "chip", escapeHtml(p)));
      });
      body.appendChild(path);

      if (v.note) body.appendChild(el("p", "muted", escapeHtml(v.note)));

      if (v.rows) {
        const scroller = el("div", "table-wrap switch-table");
        const table = document.createElement("table");
        v.rows.forEach((row) => {
          const tr = document.createElement("tr");
          tr.appendChild(el("th", "", escapeHtml(row[0])));
          tr.appendChild(el("td", "", escapeHtml(row[1])));
          table.appendChild(tr);
        });
        scroller.appendChild(table);
        body.appendChild(scroller);
      }

      if (v.request) body.appendChild(codeBlock(v.request));
      if (v.config) body.appendChild(codeBlock(v.config));
      if (v.commands) body.appendChild(codeBlock(v.commands));
    }

    select(0);
    return wrap;
  }

  /* ---------- Квиз ---------- */
  function renderQuiz(block) {
    const wrap = el("div", "block");
    if (block.title) wrap.appendChild(el("h2", "block-title", escapeHtml(block.title)));

    const quiz = el("div", "quiz");
    const questions = block.questions || [];
    const inputs = [];

    questions.forEach((q, qi) => {
      const item = el("div", "q-item");
      item.appendChild(el("div", "q-text", (qi + 1) + ". " + escapeHtml(q.q)));

      q.options.forEach((opt, oi) => {
        const label = document.createElement("label");
        label.className = "q-opt";
        const input = document.createElement("input");
        input.type = "radio";
        input.name = "quiz-q" + qi;
        input.value = String(oi);
        input.checked = state.quiz.answers[qi] === oi;
        label.appendChild(input);
        label.appendChild(el("span", "", escapeHtml(opt)));
        item.appendChild(label);
        inputs.push({ qi, oi, input, label });
      });

      const explain = el("div", "q-explain", escapeHtml(q.explain || ""));
      item.appendChild(explain);
      quiz.appendChild(item);
    });

    const foot = el("div", "quiz-foot");
    const checkBtn = el("button", "btn", "Проверить ответы");
    checkBtn.type = "button";
    const score = el("span", "", "");
    score.id = "quiz-score";
    foot.appendChild(checkBtn);
    foot.appendChild(score);
    quiz.appendChild(foot);
    wrap.appendChild(quiz);

    function paint() {
      let correct = 0;
      const answered = questions.filter((q, qi) => state.quiz.answers[qi] != null).length;

      inputs.forEach(({ qi, oi, label }) => {
        const q = questions[qi];
        label.classList.remove("correct", "wrong");
        if (!state.quiz.checked) return;
        if (oi === q.answer) label.classList.add("correct");
        else if (state.quiz.answers[qi] === oi) label.classList.add("wrong");
      });

      quiz.querySelectorAll(".q-explain").forEach((ex, qi) => {
        ex.classList.toggle("show", !!state.quiz.checked);
      });

      if (state.quiz.checked) {
        correct = questions.filter((q, qi) => state.quiz.answers[qi] === q.answer).length;
        score.textContent = "Правильно " + correct + " из " + questions.length;
      } else {
        score.textContent = answered ? "Отвечено " + answered + " из " + questions.length : "";
      }
    }

    inputs.forEach(({ qi, oi, input }) => {
      input.addEventListener("change", () => {
        state.quiz.answers[qi] = oi;
        state.quiz.checked = false;
        saveState();
        paint();
      });
    });

    checkBtn.addEventListener("click", () => {
      state.quiz.checked = true;
      saveState();
      paint();
    });

    paint();
    return wrap;
  }

  /* ---------- Сводка ---------- */
  function renderSummary() {
    const wrap = el("div", "block");
    const total = allSteps.length;
    const done = doneCount();
    const pct = total ? Math.round((done / total) * 100) : 0;
    const modsDone = modules.filter((m) => moduleDone(m.id)).length;

    const grid = el("div", "summary-grid");
    const cards = [
      { num: done + " / " + total, lbl: "выполнено шагов" },
      { num: pct + "%", lbl: "пройдено курса" },
      { num: modsDone + " / " + modules.length, lbl: "модулей завершено" }
    ];
    cards.forEach((c) => {
      const card = el("div", "summary-card");
      card.appendChild(el("div", "num", escapeHtml(c.num)));
      card.appendChild(el("div", "lbl", escapeHtml(c.lbl)));
      grid.appendChild(card);
    });
    wrap.appendChild(grid);

    if (state.quiz.checked) {
      const quizBlock = modules.find((m) => (m.blocks || []).some((b) => b.type === "quiz"));
      const quiz = quizBlock && quizBlock.blocks.find((b) => b.type === "quiz");
      if (quiz) {
        const correct = quiz.questions.filter((q, qi) => state.quiz.answers[qi] === q.answer).length;
        wrap.appendChild(el("p", "muted", "Результат квиза: " + correct + " из " + quiz.questions.length + "."));
      }
    }
    return wrap;
  }

  /* ---------- Тема и сайдбар ---------- */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.getElementById("theme-btn").textContent = state.theme === "dark" ? "☀️" : "🌙";
  }

  function closeSidebar() {
    document.getElementById("sidebar").classList.remove("open");
  }

  function resetProgress() {
    if (!confirm("Сбросить весь прогресс и ответы квиза?")) return;
    state.steps = {};
    state.quiz = { answers: {}, checked: false };
    saveState();
    updateProgress();
    renderModule();
  }

  /* ---------- Старт ---------- */
  document.getElementById("theme-btn").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  document.getElementById("menu-btn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });

  document.getElementById("reset-btn").addEventListener("click", resetProgress);

  window.addEventListener("hashchange", renderModule);

  applyTheme();
  updateProgress();
  renderModule();
})();
