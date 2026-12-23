/* ============================================================
 * components.js —— 公共组件注入（循证临床简报版）
 * 注入：顶部提示条 + 粘性主导航（当前页高亮、手机端全屏菜单）、
 * 页脚（医学免责声明、导航、资料来源）与回到顶部按钮。
 * 页面只需：<body data-page="xxx">、<div id="siteTop"></div>、
 * <div id="siteBottom"></div>。
 * ============================================================ */
(function () {
  "use strict";

  /* 导航配置（2027 年把先心病专区的 soon 去掉并填 href 即可） */
  const NAV_ITEMS = [
    { page: "index", href: "index.html", label: "首页" },
    { page: "pathology", href: "pathology.html", label: "疾病与病因" },
    { page: "treatment", href: "treatment.html", label: "诊疗与手术" },
    { page: "references", href: "references.html", label: "权威文献库" },
    { page: "contact", href: "contact.html", label: "风险自测与反馈" },
    { page: "chd", href: "#", label: "先心病专区", soon: true }
  ];

  /* 品牌标志：盾牌 + 主动脉弓线条 + 心电小波形（纯代码 SVG） */
  const BRAND_SVG =
    '<svg class="brand-mark" viewBox="0 0 44 44" role="img" aria-label="平台标志">' +
      '<path d="M22 3 38 9v13c0 9.6-6.6 15.6-16 19C12.6 37.6 6 31.6 6 22V9Z" fill="#0F4C81"/>' +
      '<path d="M18 33V23c0-6.6 2.7-9.6 6.6-9.6 3.8 0 5.9 3 5.9 7V33" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M21.4 17.4v-5M25.4 13.8V8.8M29.4 15v-4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M8.6 23.6h3.9l1.6-3.2 2.4 5.8 1.9-3.4h3.2" fill="none" stroke="#FF8A8C" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    "</svg>";

  function navLinksHtml(current) {
    return NAV_ITEMS.map(function (item) {
      if (item.soon) {
        return (
          '<li><a class="is-soon" href="#" aria-disabled="true" ' +
          'title="2027 年升级为《心血管危重症循证科普网》时上线">' +
          item.label + '<span class="soon-chip">即将上线</span></a></li>'
        );
      }
      const active = item.page === current;
      return (
        "<li><a href=\"" + item.href + "\"" +
        (active ? ' class="is-active" aria-current="page"' : "") +
        ">" + item.label + "</a></li>"
      );
    }).join("");
  }

  function mountHeader() {
    const host = document.getElementById("siteTop");
    if (!host) return;
    const current = document.body.getAttribute("data-page") || "index";

    host.innerHTML =
      '<div class="notice-bar"><div class="container notice-in">' +
        '<div class="notice-main">' +
          '<span class="notice-tag">急救提示</span>' +
          "<span>突发撕裂样胸背痛，请立即拨打 <strong>120</strong></span>" +
        "</div>" +
        '<span class="notice-side">CLINICAL BRIEF · 2026</span>' +
      "</div></div>" +
      '<header class="site-bar"><div class="container bar-in">' +
        '<a class="brand" href="index.html" aria-label="返回首页">' + BRAND_SVG +
          '<span class="brand-words">' +
            "<b>主动脉夹层科普与预警平台</b>" +
            "<i>AORTIC DISSECTION · CLINICAL BRIEF</i>" +
          "</span>" +
        "</a>" +
        '<button class="burger" id="burgerBtn" type="button" aria-label="打开或关闭导航菜单" ' +
          'aria-controls="primaryNav" aria-expanded="false">' +
          "<span></span><span></span><span></span>" +
        "</button>" +
        '<nav class="nav" id="primaryNav" aria-label="主导航"><ul>' +
          navLinksHtml(current) +
        "</ul></nav>" +
      "</div></header>";

    const burger = document.getElementById("burgerBtn");
    const nav = document.getElementById("primaryNav");
    if (!burger || !nav) return;

    function toggleMenu(open) {
      nav.classList.toggle("open", open);
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    }

    burger.addEventListener("click", function () {
      toggleMenu(!nav.classList.contains("open"));
    });

    /* 点击占位项阻止跳转 */
    nav.querySelectorAll(".is-soon").forEach(function (el) {
      el.addEventListener("click", function (e) { e.preventDefault(); });
    });

    /* 点击菜单链接后收起；Esc 收起；放大回桌面端复位 */
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && !e.target.closest(".is-soon")) toggleMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") toggleMenu(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 767) toggleMenu(false);
    });
  }

  function mountFooter() {
    const host = document.getElementById("siteBottom");
    if (!host) return;
    const year = new Date().getFullYear();

    host.innerHTML =
      '<footer class="site-foot"><div class="container">' +
        '<div class="foot-note" role="note">' +
          "<p><strong>医学免责声明：</strong>本平台内容仅作权威医学科普，不可替代专业临床诊断。" +
          "如出现突发剧烈胸背撕裂样疼痛，请立即拨打 <strong>120</strong>，保持安静平卧等待急救，切勿自行驾车或等待观察。</p>" +
        "</div>" +
        '<div class="foot-cols">' +
          "<div><h4>主动脉夹层科普与预警平台</h4>" +
            "<p>聚焦急症识别、病理机制、规范诊疗与循证文献，帮助公众在黄金救治时间内做出正确反应。" +
            "全站素材原创绘制，科普内容以 2020 年后权威文献为依据。</p></div>" +
          "<div><h4>页面导航</h4><ul>" +
            '<li><a href="index.html">首页 · 急救预警</a></li>' +
            '<li><a href="pathology.html">疾病与病因</a></li>' +
            '<li><a href="treatment.html">诊疗与手术</a></li>' +
            '<li><a href="references.html">权威文献库</a></li>' +
            '<li><a href="contact.html">风险自测与反馈</a></li>' +
          "</ul></div>" +
          "<div><h4>资料来源机构</h4><ul>" +
            "<li>Mayo Clinic（梅奥诊所）</li>" +
            "<li>Cleveland Clinic（克利夫兰医学中心）</li>" +
            "<li>Mass General Brigham（麻省总医院）</li>" +
            "<li>European Heart Journal · ESC 指南</li>" +
            "<li>Nature Reviews Cardiology · The Lancet</li>" +
          "</ul></div>" +
        "</div>" +
        '<div class="foot-base">' +
          "<span>© " + year + " 主动脉夹层科普与预警平台 · 《Web技术应用》课程设计作品 · 制作：李卓渝</span>" +
          "<span>2027 年拟升级为《心血管危重症循证科普网》</span>" +
        "</div>" +
      "</div></footer>";
  }

  function mountBackToTop() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "to-top";
    btn.id = "toTop";
    btn.setAttribute("aria-label", "回到顶部");
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m0 0-6 6m6-6 6 6" ' +
      'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    document.body.appendChild(btn);

    function sync() {
      btn.classList.toggle("show", window.scrollY > 300);
    }
    window.addEventListener("scroll", sync, { passive: true });
    sync();

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    mountHeader();
    mountFooter();
    mountBackToTop();
  });
})();
