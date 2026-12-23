/* ============================================================
 * main.js —— 页面交互逻辑（循证临床简报版）
 *   首页：数字递增动画、Stanford A/B 分型切换
 *   诊疗页：四类方案切换砖 + 键盘方向键
 *   文献页：文献档案渲染、实时搜索 + 来源筛选
 *   自测页：健康风险评估、留言表单校验 + 本地留言墙
 * 每个 init 函数都先检查元素是否存在，同一文件可被所有页面引入。
 * ============================================================ */
(function () {
  "use strict";

  /* ---------- 小工具 ---------- */
  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------- 1. 首页：数据看板数字递增 ---------- */
  function initCounters() {
    const nodes = document.querySelectorAll("[data-count]");
    if (!nodes.length) return;

    const reduce = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    nodes.forEach(function (el) {
      const target = parseFloat(el.getAttribute("data-count"));
      const prefix = el.getAttribute("data-prefix") || "";
      const suffix = el.getAttribute("data-suffix") || "";
      if (isNaN(target)) return;

      if (reduce) { el.textContent = prefix + target + suffix; return; }

      const duration = 1250;
      let start = null;
      function frame(now) {
        if (start === null) start = now;
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = prefix + Math.round(target * eased) + suffix;
        if (t < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  /* ---------- 2. 首页：Stanford A/B 型交互切换 ---------- */
  function initStanford() {
    const tiles = document.querySelectorAll(".type-tile[data-type]");
    if (!tiles.length || typeof STANFORD_TYPES === "undefined") return;

    const tearA = document.getElementById("tearA");
    const tearB = document.getElementById("tearB");
    const title = document.getElementById("stTitle");
    const danger = document.getElementById("stDanger");
    const meter = document.getElementById("stMeter");
    const spot = document.getElementById("stSpot");
    const plan = document.getElementById("stPlan");
    const tip = document.getElementById("stTip");

    function show(type) {
      const info = STANFORD_TYPES[type];
      if (!info) return;

      tiles.forEach(function (tile) {
        const on = tile.getAttribute("data-type") === type;
        tile.classList.toggle("is-active", on);
        tile.setAttribute("aria-pressed", on ? "true" : "false");
      });

      if (tearA) tearA.classList.toggle("on", type === "a");
      if (tearB) tearB.classList.toggle("on", type === "b");

      if (title) title.textContent = info.name;
      if (spot) spot.textContent = info.range;
      if (plan) plan.textContent = info.plan;
      if (tip) tip.textContent = info.tip;
      if (danger) {
        danger.textContent = info.danger;
        danger.classList.toggle("is-critical", type === "a");
      }
      if (meter) meter.style.width = info.level + "%";
    }

    tiles.forEach(function (tile) {
      tile.addEventListener("click", function () {
        show(tile.getAttribute("data-type"));
      });
    });

    show("a");
  }

  /* ---------- 3. 诊疗页：方案切换砖 ---------- */
  function initTreatmentTabs() {
    const tiles = Array.prototype.slice.call(document.querySelectorAll(".tab-tile[data-tab]"));
    if (!tiles.length) return;
    const panels = Array.prototype.slice.call(document.querySelectorAll(".tab-panel"));

    function activate(tile) {
      const target = tile.getAttribute("data-tab");
      tiles.forEach(function (t) {
        const on = t === tile;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) {
        p.classList.toggle("is-active", p.id === target);
      });
    }

    tiles.forEach(function (tile, idx) {
      tile.addEventListener("click", function () { activate(tile); });
      tile.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" &&
            e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        e.preventDefault();
        const dir = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : -1;
        const next = tiles[(idx + dir + tiles.length) % tiles.length];
        next.focus();
        activate(next);
      });
    });
  }

  /* ---------- 4. 文献页：渲染 + 搜索 + 分类筛选 ---------- */
  const KIND_LABEL = { center: "顶级医疗中心", journal: "国际权威期刊" };

  function initPapers() {
    const list = document.getElementById("paperList");
    if (!list || typeof PAPERS === "undefined") return;

    const search = document.getElementById("paperSearch");
    const count = document.getElementById("paperCount");
    const empty = document.getElementById("paperEmpty");
    const opts = document.querySelectorAll(".side-opt[data-kind]");
    let kind = "all";

    function render() {
      const kw = (search ? search.value : "").trim().toLowerCase();
      const rows = PAPERS.filter(function (p) {
        const kindOk = kind === "all" || p.kind === kind;
        const hay = [p.year, p.org, p.title, p.cite, p.gist].join(" ").toLowerCase();
        return kindOk && (kw === "" || hay.indexOf(kw) !== -1);
      });

      if (count) count.textContent = String(rows.length);

      if (!rows.length) {
        list.innerHTML = "";
        if (empty) empty.hidden = false;
        return;
      }
      if (empty) empty.hidden = true;

      list.innerHTML = rows.map(function (p, i) {
        const no = String(i + 1).padStart(2, "0");
        return (
          '<article class="cite">' +
            '<span class="cite-no">[' + no + "]</span>" +
            '<div class="cite-main">' +
              '<div class="cite-tags">' +
                '<span class="cite-tag t-year">' + esc(p.year) + "</span>" +
                '<span class="cite-tag ' + (p.kind === "journal" ? "t-journal" : "t-center") + '">' +
                  KIND_LABEL[p.kind] + "</span>" +
                '<span class="cite-tag">' + esc(p.org) + "</span>" +
              "</div>" +
              "<h3>" + esc(p.title) + "</h3>" +
              '<p class="cite-cite">' + esc(p.cite) + "</p>" +
              '<p class="cite-gist">' + esc(p.gist) + "</p>" +
              '<a class="cite-link" href="' + p.url + '" target="_blank" ' +
                'rel="noopener noreferrer">查看原文 <span aria-hidden="true">↗</span></a>' +
            "</div>" +
          "</article>"
        );
      }).join("");
    }

    if (search) search.addEventListener("input", render);

    opts.forEach(function (opt) {
      opt.addEventListener("click", function () {
        kind = opt.getAttribute("data-kind");
        opts.forEach(function (o) {
          const on = o === opt;
          o.classList.toggle("is-active", on);
          o.setAttribute("aria-pressed", on ? "true" : "false");
        });
        render();
      });
    });

    render();
  }

  /* ---------- 5. 自测页：健康风险评估 ---------- */
  function initQuiz() {
    const form = document.getElementById("quizForm");
    const list = document.getElementById("quizList");
    if (!form || !list || typeof RISK_QUESTIONS === "undefined") return;

    list.innerHTML = RISK_QUESTIONS.map(function (q, i) {
      const no = String(i + 1).padStart(2, "0");
      const flag = q.emergency ? '<em>急症优先</em>' : "";
      return (
        '<div class="q-row" data-qid="' + q.id + '">' +
          '<span class="q-num">' + no + "</span>" +
          '<p class="q-text">' + esc(q.text) + flag + "</p>" +
          '<div class="q-opts" role="radiogroup" aria-label="第 ' + (i + 1) + ' 题">' +
            '<label class="choice"><input type="radio" name="q-' + q.id +
              '" value="yes" data-score="' + (q.yesScore || 0) + '"><span>是</span></label>' +
            '<label class="choice"><input type="radio" name="q-' + q.id +
              '" value="no"><span>否</span></label>' +
          "</div>" +
        "</div>"
      );
    }).join("");

    const btn = document.getElementById("quizBtn");
    const result = document.getElementById("quizResult");
    if (!btn || !result) return;

    btn.addEventListener("click", function () {
      const answers = {};
      let done = 0;
      RISK_QUESTIONS.forEach(function (q) {
        const picked = form.querySelector('input[name="q-' + q.id + '"]:checked');
        if (picked) { answers[q.id] = picked.value; done++; }
      });

      const total = RISK_QUESTIONS.length;
      const emergency = answers.pain === "yes";
      const note = '<p class="qr-note">免责声明：本自测仅为健康科普提示，不能替代专业医疗诊断；' +
        "如有任何不适或疑虑，请及时到正规医院就诊。</p>";

      let cls, mark, title, body;

      if (emergency) {
        cls = "r-emergency"; mark = "!"; title = "急症红色预警：请立即拨打 120";
        body = "突发剧烈胸背撕裂样疼痛是主动脉夹层的典型表现，属于分秒必争的急症。请立即拨打 120，保持安静平卧，避免用力屏气与情绪激动，等待急救人员到达，切勿自行驾车就医。";
      } else if (done < total) {
        cls = "r-warn"; mark = "…"; title = "请先完成全部题目";
        body = "您已回答 " + done + " / " + total + " 题，补全全部 " + total + " 道题目后即可生成评估提示。";
      } else {
        let score = 0;
        RISK_QUESTIONS.forEach(function (q) {
          if (answers[q.id] === "yes" && !q.emergency) score += q.yesScore || 0;
        });
        if (score >= 4) {
          cls = "r-high"; mark = "▲"; title = "高危提示：建议尽快到心血管专科筛查";
          body = "您的累计风险得分为 " + score + " 分，存在多项危险因素。建议近期到心内科或心血管外科门诊评估，严格监测并控制血压；医生可能会根据情况安排超声心动图、CTA 等检查，排查主动脉扩张或夹层。";
        } else if (score >= 2) {
          cls = "r-mid"; mark = "•"; title = "需关注：重视血压与生活方式管理";
          body = "您的累计风险得分为 " + score + " 分。建议定期测量并记录血压，低盐饮食、规律作息、戒烟限酒、坚持适度有氧运动；若血压长期控制不佳或出现胸背部不适，请及时到心内科就诊。";
        } else {
          cls = "r-low"; mark = "✓"; title = "风险较低：请保持日常预防";
          body = "根据您的回答，暂未发现明显高危因素。请继续保持健康的生活方式，并牢记「突发撕裂样胸背痛，立即拨打 120」的急救常识，也可以分享给家人。";
        }
      }

      result.className = "quiz-result show " + cls;
      result.innerHTML =
        '<div class="qr-title"><span class="qr-mark" aria-hidden="true">' + mark + "</span><span>" + title + "</span></div>" +
        "<p>" + body + "</p>" +
        (cls === "r-warn" ? "" : note);
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  /* ---------- 6. 自测页：留言表单校验 + 本地留言墙 ---------- */
  const WALL_KEY = "adp_wall_messages_v2";
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function readWall() {
    try {
      const raw = localStorage.getItem(WALL_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (err) {
      return [];
    }
  }

  function paintWall() {
    const box = document.getElementById("wallList");
    if (!box) return;
    const msgs = readWall();

    if (!msgs.length) {
      box.innerHTML = '<p class="wall-empty">暂无留言，欢迎留下您的科普反馈。</p>';
      return;
    }

    box.innerHTML = msgs.slice().reverse().map(function (m) {
      return (
        '<article class="wall-card">' +
          '<div class="wall-top">' +
            '<span class="wall-avatar" aria-hidden="true">' + esc(String(m.name).charAt(0)) + "</span>" +
            '<span class="wall-name">' + esc(m.name) + "</span>" +
            '<span class="wall-type">' + esc(m.type) + "</span>" +
            '<time class="wall-time">' + esc(m.time) + "</time>" +
          "</div>" +
          "<p>" + esc(m.content) + "</p>" +
        "</article>"
      );
    }).join("");
  }

  function initFeedback() {
    const form = document.getElementById("feedbackForm");
    if (!form) return;

    const nameEl = document.getElementById("fbName");
    const emailEl = document.getElementById("fbEmail");
    const typeEl = document.getElementById("fbType");
    const contentEl = document.getElementById("fbContent");
    const countEl = document.getElementById("charCount");
    const modal = document.getElementById("thankModal");
    const closeBtn = document.getElementById("modalClose");

    function boxOf(el) { return el.closest(".field"); }

    function mark(el, bad) {
      const box = boxOf(el);
      if (box) box.classList.toggle("is-invalid", bad);
    }

    [nameEl, emailEl, typeEl, contentEl].forEach(function (el) {
      const evt = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evt, function () { mark(el, false); });
    });

    if (contentEl && countEl) {
      contentEl.addEventListener("input", function () {
        countEl.textContent = contentEl.value.length + " / 300 字";
      });
    }

    function check() {
      const okName = nameEl.value.trim().length >= 2;
      const okEmail = EMAIL_RE.test(emailEl.value.trim());
      const okType = typeEl.value !== "";
      const len = contentEl.value.trim().length;
      const okContent = len >= 5 && len <= 300;
      mark(nameEl, !okName);
      mark(emailEl, !okEmail);
      mark(typeEl, !okType);
      mark(contentEl, !okContent);
      return okName && okEmail && okType && okContent;
    }

    function hideModal() {
      if (modal) modal.classList.remove("show");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!check()) {
        const first = form.querySelector(".field.is-invalid input, .field.is-invalid select, .field.is-invalid textarea");
        if (first) first.focus();
        return;
      }

      const msgs = readWall();
      msgs.push({
        name: nameEl.value.trim(),
        email: emailEl.value.trim(),
        type: typeEl.value,
        content: contentEl.value.trim(),
        time: new Date().toLocaleString("zh-CN", { hour12: false })
      });
      try {
        localStorage.setItem(WALL_KEY, JSON.stringify(msgs));
      } catch (err) { /* 存储不可用时忽略，不影响提交反馈 */ }

      paintWall();
      form.reset();
      if (countEl) countEl.textContent = "0 / 300 字";
      [nameEl, emailEl, typeEl, contentEl].forEach(function (el) { mark(el, false); });
      if (modal) modal.classList.add("show");
    });

    if (closeBtn) closeBtn.addEventListener("click", hideModal);
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) hideModal();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") hideModal();
    });

    paintWall();
  }

  /* ---------- 统一初始化 ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initCounters();
    initStanford();
    initTreatmentTabs();
    initPapers();
    initQuiz();
    initFeedback();
  });
})();
