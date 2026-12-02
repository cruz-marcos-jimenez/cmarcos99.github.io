// AIF-C01 practice exam runner.
// Routes:  #/                       exam list
//          #/take/<id>/<exam|practice>   take an exam
//          #/review/<id>             review the last submitted attempt
(() => {
  const EXAMS = (window.EXAMS || []).slice().sort((a, b) => a.id - b.id);
  const SOURCES = window.SOURCES || {};
  const DOMAIN_NAMES = {
    1: "Fundamentals of AI and ML",
    2: "Fundamentals of Generative AI",
    3: "Applications of Foundation Models",
    4: "Guidelines for Responsible AI",
    5: "Security, Compliance & Governance",
  };
  const EXAM_SECONDS = 90 * 60;
  const PASS_PCT = 70; // approximation of the scaled 700/1000 passing score
  const LETTERS = "ABCDEFGH";
  const app = document.getElementById("app");

  // ---------- helpers ----------
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const del = (k) => localStorage.removeItem(k);
  const kProg = (id) => `aif-exam-${id}-progress`;
  const kHist = (id) => `aif-exam-${id}-history`;
  const kLast = (id) => `aif-exam-${id}-last`;

  function h(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v == null) continue;
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "html") n.innerHTML = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid);
    return n;
  }
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const correctSet = (q) => (Array.isArray(q.a) ? q.a : [q.a]);
  const isMulti = (q) => Array.isArray(q.a);
  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const isCorrect = (q, resp) => {
    if (!resp || !resp.length) return false;
    const c = correctSet(q);
    return resp.length === c.length && c.every((i) => resp.includes(i));
  };
  const getExam = (id) => EXAMS.find((e) => e.id === Number(id));

  function sourceLinks(q) {
    const keys = Array.isArray(q.s) ? q.s : [q.s];
    return h("div", { class: "src" }, h("b", {}, "Source: "),
      ...keys.map((k, i) => {
        const s = SOURCES[k];
        if (!s) return h("span", {}, `[missing source: ${k}]`);
        return [i ? " · " : "", h("a", { href: s[1], target: "_blank", rel: "noopener" }, s[0])];
      }));
  }

  // Feedback block: why the chosen answer is wrong + why the correct answer is right.
  function feedback(q, resp, optOrder) {
    const c = correctSet(q);
    const letterOf = (orig) => LETTERS[optOrder.indexOf(orig)];
    const ok = isCorrect(q, resp);
    const wrap = h("div");
    const chosen = resp || [];

    if (ok) {
      wrap.append(h("div", { class: "fb ok" },
        h("h4", {}, "✔ Correct"),
        ...c.map((i) => h("p", {}, h("b", {}, `${letterOf(i)}. ${q.o[i]}: `), q.x[i]))));
    } else {
      const wrongPicks = chosen.filter((i) => !c.includes(i));
      const missed = c.filter((i) => !chosen.includes(i));
      if (!chosen.length) {
        wrap.append(h("div", { class: "fb bad" }, h("h4", {}, "✘ Not answered"),
          h("p", {}, "You didn't answer this question. Unanswered questions count as incorrect on the real exam, so always pick an answer.")));
      } else {
        wrap.append(h("div", { class: "fb bad" },
          h("h4", {}, "✘ Why your answer is wrong"),
          ...wrongPicks.map((i) => h("p", {}, h("b", {}, `${letterOf(i)}. ${q.o[i]}: `), q.x[i])),
          isMulti(q) && missed.length && !wrongPicks.length
            ? h("p", {}, `You selected ${chosen.length} of the ${c.length} required answers.`) : null));
      }
      wrap.append(h("div", { class: "fb right" },
        h("h4", {}, c.length > 1 ? "✔ The correct answers" : "✔ The correct answer"),
        ...c.map((i) => h("p", {}, h("b", {}, `${letterOf(i)}. ${q.o[i]}: `), q.x[i]))));
    }
    const others = optOrder.filter((i) => !c.includes(i) && !chosen.includes(i));
    if (others.length) {
      wrap.append(h("div", { class: "fb other" }, h("details", {},
        h("summary", {}, "Why the other options are wrong"),
        ...others.map((i) => h("p", {}, h("b", {}, `${letterOf(i)}. ${q.o[i]}: `), q.x[i])))));
    }
    wrap.append(sourceLinks(q));
    return wrap;
  }

  // ---------- list view ----------
  function renderList() {
    stopTimer();
    document.title = "Practice Exams · AIF-C01 Study Hub";
    const grid = h("div", { class: "exam-grid" });
    for (const ex of EXAMS) {
      const hist = load(kHist(ex.id), []);
      const prog = load(kProg(ex.id), null);
      const best = hist.length ? Math.max(...hist.map((r) => r.pct)) : null;
      const last = hist[hist.length - 1];
      grid.append(h("article", { class: "exam-card" },
        h("h3", {}, ex.title),
        h("p", { class: "meta" }, `${ex.questions.length} questions · 90 minutes · pass at ${PASS_PCT}%`),
        ex.description ? h("p", { class: "meta" }, ex.description) : null,
        h("div", { class: "hist" },
          prog ? h("span", { class: "pill prog" }, `In progress (${prog.mode})`) : null, " ",
          last ? h("span", {}, "Last: ", h("span", { class: `pill ${last.passed ? "pass" : "fail"}` }, `${last.pct}%`),
            ` · Best: ${best}% · Attempts: ${hist.length}`) : h("span", { class: "muted" }, "Not attempted yet")),
        h("div", { class: "actions" },
          prog
            ? h("button", { class: "btn-primary", onclick: () => go(`#/take/${ex.id}/${prog.mode}`) }, "Resume")
            : h("button", { class: "btn-primary", onclick: () => go(`#/take/${ex.id}/exam`) }, "Start exam"),
          !prog ? h("button", { onclick: () => go(`#/take/${ex.id}/practice`) }, "Practice mode") : null,
          prog ? h("button", { onclick: () => { if (confirm("Discard the attempt in progress?")) { del(kProg(ex.id)); renderList(); } } }, "Discard") : null,
          load(kLast(ex.id), null) ? h("button", { onclick: () => go(`#/review/${ex.id}`) }, "Review last") : null)));
    }
    app.replaceChildren(
      h("div", { class: "howto" },
        h("b", {}, "How it works"),
        h("ul", {},
          h("li", {}, h("b", {}, "Exam mode:"), " 90-minute timer, flag questions for review, and results only when you submit, like the real test."),
          h("li", {}, h("b", {}, "Practice mode:"), " no timer. Check each answer immediately and see the explanation."),
          h("li", {}, "If you get a question wrong, you'll see why your choice is wrong, why the correct answer is right, and a link to official AWS documentation."),
          h("li", {}, "Answer choices are shuffled on every attempt. Progress is saved in this browser."),
          h("li", {}, `The real exam uses scaled scoring (700/1000 to pass). ${PASS_PCT}% here is an approximation.`))),
      grid);
  }

  // ---------- runner ----------
  let timerId = null;
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function newAttempt(ex, mode) {
    return {
      mode,
      order: shuffle(ex.questions.map((_, i) => i)),
      opt: ex.questions.map((q) => shuffle(q.o.map((_, i) => i))),
      resp: {}, flags: {}, checked: {},
      cur: 0,
      remaining: EXAM_SECONDS,
    };
  }

  function renderTake(id, mode) {
    const ex = getExam(id);
    if (!ex) return go("#/");
    let st = load(kProg(id), null);
    if (!st || st.mode !== mode || st.order.length !== ex.questions.length) { st = newAttempt(ex, mode); save(kProg(id), st); }
    document.title = `${ex.title} (${mode}) · AIF-C01`;
    const persist = () => save(kProg(id), st);

    const timerEl = h("span", { class: "timer" });
    const top = h("div", { class: "runner-top" },
      h("span", { class: "title" }, `${ex.title} · ${mode === "exam" ? "Exam mode" : "Practice mode"}`),
      mode === "exam" ? timerEl : null,
      h("span", { class: "grp" },
        h("button", { onclick: () => go("#/") }, "Save & exit"), " ",
        h("button", { class: "btn-primary", onclick: () => submit(false) }, mode === "exam" ? "Submit exam" : "Finish")));
    const body = h("div");
    const navWrap = h("div");
    app.replaceChildren(top, body, h("h3", {}, "Questions"), navWrap,
      h("p", { class: "legend" }, mode === "exam" ? "Highlighted = answered · ⚑ = flagged for review" : "Green = correct · Red = incorrect · ⚑ = flagged"));

    stopTimer();
    if (mode === "exam") {
      const tick = () => {
        timerEl.textContent = `⏱ ${fmtTime(st.remaining)}`;
        timerEl.classList.toggle("low", st.remaining <= 300);
        if (st.remaining <= 0) { stopTimer(); alert("Time is up. Your exam will be submitted."); submit(true); }
      };
      tick();
      timerId = setInterval(() => { st.remaining--; if (st.remaining % 5 === 0) persist(); tick(); }, 1000);
    }

    function drawNav() {
      const grid = h("div", { class: "navgrid" });
      st.order.forEach((qi, pos) => {
        const q = ex.questions[qi];
        const r = st.resp[qi];
        let cls = "";
        if (mode === "practice" && st.checked[qi]) cls = isCorrect(q, r) ? "ok" : "bad";
        else if (r && r.length) cls = "ans";
        if (st.flags[qi]) cls += " flag";
        if (pos === st.cur) cls += " cur";
        grid.append(h("button", { class: cls, onclick: () => { st.cur = pos; persist(); draw(); } }, String(pos + 1)));
      });
      navWrap.replaceChildren(grid);
    }

    function draw() {
      const qi = st.order[st.cur];
      const q = ex.questions[qi];
      const multi = isMulti(q);
      const resp = st.resp[qi] || [];
      const locked = mode === "practice" && st.checked[qi];
      const correct = correctSet(q);

      const choices = st.opt[qi].map((orig, k) => {
        const selected = resp.includes(orig);
        let cls = "choice" + (selected ? " sel" : "");
        if (locked) {
          cls = "choice locked";
          if (correct.includes(orig)) cls += " is-correct";
          else if (selected) cls += " is-wrong";
        }
        const input = h("input", { type: multi ? "checkbox" : "radio", name: "opt", checked: selected, disabled: locked });
        const label = h("label", { class: cls }, input, h("span", { class: "letter" }, LETTERS[k] + "."), h("span", {}, q.o[orig]));
        if (!locked) input.addEventListener("change", () => {
          let r = (st.resp[qi] || []).slice();
          if (multi) r = input.checked ? [...r, orig] : r.filter((x) => x !== orig);
          else r = [orig];
          st.resp[qi] = r; persist(); draw();
        });
        return label;
      });

      const flagBtn = h("button", { class: st.flags[qi] ? "flagged" : "", onclick: () => { st.flags[qi] = !st.flags[qi]; persist(); draw(); } },
        st.flags[qi] ? "⚑ Flagged" : "⚐ Flag for review");

      const checkBtn = mode === "practice" && !locked
        ? h("button", { class: "btn-primary", disabled: !resp.length || (multi && resp.length !== correct.length),
            onclick: () => { st.checked[qi] = true; persist(); draw(); } }, "Check answer")
        : null;

      body.replaceChildren(h("div", { class: "qcard" },
        h("div", { class: "qhead" }, h("span", {}, `Question ${st.cur + 1} of ${st.order.length}`), h("span", {}, `Domain ${q.d}: ${DOMAIN_NAMES[q.d]}`)),
        h("p", { class: "qtext" }, q.q),
        multi ? h("p", { class: "qhint" }, `Select ${correct.length}.`) : null,
        ...choices,
        locked ? feedback(q, resp, st.opt[qi]) : null,
        h("div", { class: "nav-row", style: "margin-top:14px" },
          h("div", { class: "grp" },
            h("button", { disabled: st.cur === 0, onclick: () => { st.cur--; persist(); draw(); } }, "← Previous"),
            h("button", { disabled: st.cur === st.order.length - 1, onclick: () => { st.cur++; persist(); draw(); } }, "Next →")),
          h("div", { class: "grp" }, checkBtn, flagBtn))));
      drawNav();
    }

    function submit(force) {
      const unanswered = st.order.filter((qi) => !(st.resp[qi] && st.resp[qi].length)).length;
      const flagged = Object.values(st.flags).filter(Boolean).length;
      if (!force) {
        let msg = mode === "exam" ? "Submit the exam?" : "Finish this practice session and see your results?";
        if (unanswered) msg += `\n\n${unanswered} question(s) are unanswered.`;
        if (flagged) msg += `\n${flagged} question(s) are flagged for review.`;
        if (!confirm(msg)) return;
      }
      stopTimer();
      const byDomain = {};
      let right = 0;
      for (const qi of st.order) {
        const q = ex.questions[qi];
        const ok = isCorrect(q, st.resp[qi]);
        if (ok) right++;
        byDomain[q.d] = byDomain[q.d] || { right: 0, total: 0 };
        byDomain[q.d].total++;
        if (ok) byDomain[q.d].right++;
      }
      const pct = Math.round((right / st.order.length) * 100);
      const record = {
        date: new Date().toISOString(), mode, right, total: st.order.length, pct, passed: pct >= PASS_PCT, byDomain,
        timeUsed: mode === "exam" ? EXAM_SECONDS - Math.max(0, st.remaining) : null,
      };
      const hist = load(kHist(id), []); hist.push(record); save(kHist(id), hist);
      save(kLast(id), { ...record, order: st.order, opt: st.opt, resp: st.resp, flags: st.flags });
      del(kProg(id));
      go(`#/review/${id}`);
    }

    draw();
  }

  // ---------- review ----------
  function renderReview(id) {
    stopTimer();
    const ex = getExam(id);
    const last = load(kLast(id), null);
    if (!ex || !last) return go("#/");
    document.title = `${ex.title} results · AIF-C01`;

    const dom = h("div", { class: "dombars" },
      ...Object.keys(DOMAIN_NAMES).filter((d) => last.byDomain[d]).map((d) => {
        const b = last.byDomain[d]; const p = Math.round((b.right / b.total) * 100);
        return h("div", { class: "dombar" },
          h("span", {}, `D${d}: ${DOMAIN_NAMES[d]}`),
          h("div", { class: "track" }, h("div", { class: "fill", style: `width:${p}%` })),
          h("span", {}, `${b.right}/${b.total} (${p}%)`));
      }));

    let filter = "wrong";
    const list = h("div");
    const filterBar = h("div", { class: "filters" });
    const FILTERS = [["wrong", "Incorrect / unanswered"], ["right", "Correct"], ["flag", "Flagged"], ["all", "All"]];

    function drawList() {
      filterBar.replaceChildren(...FILTERS.map(([k, label]) =>
        h("button", { class: filter === k ? "on" : "", onclick: () => { filter = k; drawList(); } }, label)));
      const items = [];
      last.order.forEach((qi, pos) => {
        const q = ex.questions[qi];
        if (!q) return;
        const r = last.resp[qi] || [];
        const ok = isCorrect(q, r);
        if (filter === "wrong" && ok) return;
        if (filter === "right" && !ok) return;
        if (filter === "flag" && !last.flags[qi]) return;
        const optOrder = last.opt[qi];
        const c = correctSet(q);
        items.push(h("div", { class: "qcard" },
          h("div", { class: "qhead" },
            h("span", {}, `Question ${pos + 1} · `, h("span", { class: `pill ${ok ? "pass" : "fail"}` }, ok ? "Correct" : (r.length ? "Incorrect" : "Unanswered")),
              last.flags[qi] ? " ⚑" : ""),
            h("span", {}, `Domain ${q.d}: ${DOMAIN_NAMES[q.d]}`)),
          h("p", { class: "qtext" }, q.q),
          isMulti(q) ? h("p", { class: "qhint" }, `Select ${c.length}.`) : null,
          ...optOrder.map((orig, k) => {
            let cls = "choice locked";
            if (c.includes(orig)) cls += " is-correct"; else if (r.includes(orig)) cls += " is-wrong";
            const tag = r.includes(orig) ? " (your answer)" : "";
            return h("div", { class: cls }, h("span", { class: "letter" }, LETTERS[k] + "."), h("span", {}, q.o[orig] + tag));
          }),
          feedback(q, r, optOrder)));
      });
      list.replaceChildren(...(items.length ? items : [h("p", { class: "muted" }, "Nothing to show for this filter.")]));
    }
    drawList();

    app.replaceChildren(
      h("div", { class: "score-hero" },
        h("div", {}, h("div", { class: `score-big ${last.passed ? "pass" : "fail"}` }, `${last.pct}%`),
          h("div", { class: `pill ${last.passed ? "pass" : "fail"}` }, last.passed ? "PASS" : "NOT YET")),
        h("div", {},
          h("h2", { style: "margin:0" }, ex.title),
          h("p", { class: "muted", style: "margin:4px 0" },
            `${last.right} of ${last.total} correct · ${last.mode} mode · ${new Date(last.date).toLocaleString()}`,
            last.timeUsed != null ? ` · time used ${fmtTime(last.timeUsed)}` : ""),
          h("div", { class: "grp", style: "display:flex;gap:8px;margin-top:8px;flex-wrap:wrap" },
            h("button", { onclick: () => go("#/") }, "All exams"),
            h("button", { class: "btn-primary", onclick: () => { del(kProg(id)); go(`#/take/${id}/exam`); } }, "Retake (exam mode)"),
            h("button", { onclick: () => { del(kProg(id)); go(`#/take/${id}/practice`); } }, "Retake (practice)")))),
      h("h3", {}, "Score by domain"), dom,
      h("h3", {}, "Review answers"), filterBar, list);
  }

  // ---------- router ----------
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    window.scrollTo(0, 0);
    if (parts[0] === "take" && parts[1]) return renderTake(parts[1], parts[2] === "practice" ? "practice" : "exam");
    if (parts[0] === "review" && parts[1]) return renderReview(parts[1]);
    renderList();
  }
  window.addEventListener("hashchange", route);
  route();
})();
