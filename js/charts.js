/* ============================================================
 * charts.js —— 原生 Canvas 数据图表（简报版）
 *   #riskCanvas  横向柱状图：常见危险因素分布占比
 *   #ageCanvas   分组柱状图：不同年龄段病因构成
 * 要点：按 devicePixelRatio 适配高清屏、加载时柱体生长动画、
 * 窗口缩放防抖重绘、页面无画布时自动跳过。
 * ============================================================ */
(function () {
  "use strict";

  const FONT = '"PingFang SC", "Microsoft YaHei", -apple-system, sans-serif';
  const C_INK = "#1E293B";
  const C_MUTED = "#64748B";
  const C_GRID = "#E1EAF2";

  /* 初始化画布：返回上下文与 CSS 像素尺寸 */
  function initSurface(canvas, cssHeight) {
    const cssWidth = Math.max(252, canvas.parentElement.clientWidth);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.width = "100%";
    canvas.style.height = cssHeight + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: cssWidth, h: cssHeight };
  }

  /* 手写圆角矩形（兼容旧版浏览器） */
  function rounded(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  /* ---------- 图表 1：横向柱状图 ---------- */
  function paintRisk(canvas, p) {
    const data = RISK_FACTORS;
    const s = initSurface(canvas, 316);
    const ctx = s.ctx, W = s.w, H = s.h;

    const left = W < 470 ? 92 : 116;
    const right = 58;
    const top = 8, bottom = 26;
    const trackW = W - left - right;
    const rowH = (H - top - bottom) / data.labels.length;
    const barH = Math.min(22, rowH * 0.5);

    /* 虚线网格 + 底部刻度 */
    ctx.font = "10.5px " + FONT;
    ctx.textAlign = "center";
    [0, 25, 50, 75, 100].forEach(function (tick) {
      const x = left + (tick / 100) * trackW;
      ctx.strokeStyle = C_GRID;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, H - bottom);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = C_MUTED;
      ctx.fillText(String(tick), x, H - 8);
    });

    /* 每行：标签 + 底槽 + 数据条 + 值 */
    data.labels.forEach(function (label, i) {
      const cy = top + rowH * i + rowH / 2;
      ctx.fillStyle = C_INK;
      ctx.font = (W < 470 ? "11.5px " : "12.5px ") + FONT;
      ctx.textAlign = "right";
      ctx.fillText(label, left - 9, cy + 4);

      ctx.fillStyle = "#EDF3F8";
      rounded(ctx, left, cy - barH / 2, trackW, barH, 4);
      ctx.fill();

      const val = data.values[i];
      const bw = Math.max(barH, (val / 100) * trackW * p);
      ctx.fillStyle = data.colors[i];
      rounded(ctx, left, cy - barH / 2, bw, barH, 4);
      ctx.fill();

      ctx.fillStyle = data.colors[i];
      ctx.font = "700 12px " + FONT;
      ctx.textAlign = "left";
      ctx.fillText("约 " + val + "%", left + bw + 7, cy + 4);
    });
  }

  /* ---------- 图表 2：分组柱状图 ---------- */
  function paintAge(canvas, p) {
    const data = AGE_FACTORS;
    const s = initSurface(canvas, 316);
    const ctx = s.ctx, W = s.w, H = s.h;

    /* 图例排版（宽度不足时自动换行） */
    ctx.font = "12px " + FONT;
    const legends = [];
    let lx = 2, ly = 16;
    data.series.forEach(function (ser) {
      const wItem = 16 + ctx.measureText(ser.name).width + 16;
      if (lx + wItem > W) { lx = 2; ly += 20; }
      legends.push({ x: lx, y: ly, color: ser.color, name: ser.name });
      lx += wItem;
    });
    const top = ly + 24;
    const left = 40, right = 12, bottom = 32;
    const chartW = W - left - right;
    const chartH = H - top - bottom;

    legends.forEach(function (lg) {
      ctx.fillStyle = lg.color;
      rounded(ctx, lg.x, lg.y - 9, 11, 9, 2);
      ctx.fill();
      ctx.fillStyle = C_INK;
      ctx.font = "11.5px " + FONT;
      ctx.textAlign = "left";
      ctx.fillText(lg.name, lg.x + 16, lg.y);
    });

    /* 横向网格与纵轴刻度 */
    ctx.font = "10.5px " + FONT;
    [0, 25, 50, 75, 100].forEach(function (tick) {
      const y = top + chartH - (tick / 100) * chartH;
      ctx.strokeStyle = C_GRID;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + chartW, y);
      ctx.stroke();
      ctx.fillStyle = C_MUTED;
      ctx.textAlign = "right";
      ctx.fillText(String(tick), left - 6, y + 4);
    });

    /* 分组柱体 */
    const groupW = chartW / data.labels.length;
    const barW = Math.min(26, (groupW * 0.7) / data.series.length);
    const numFont = (barW >= 23 ? "700 10.5px " : "700 8.5px ") + FONT;

    data.labels.forEach(function (label, gi) {
      const cx = left + groupW * gi + groupW / 2;
      const startX = cx - (barW * data.series.length) / 2;

      data.series.forEach(function (ser, si) {
        const val = ser.values[gi];
        const bh = (val / 100) * chartH * p;
        const x = startX + si * barW;
        const y = top + chartH - bh;

        ctx.fillStyle = ser.color;
        rounded(ctx, x + 2, y, barW - 4, Math.max(bh, 1), 3);
        ctx.fill();

        ctx.fillStyle = ser.color;
        ctx.font = numFont;
        ctx.textAlign = "center";
        ctx.fillText(val + "%", x + barW / 2, y - 4);
      });

      ctx.fillStyle = C_INK;
      ctx.font = (W < 400 ? "10.5px " : "12px ") + FONT;
      ctx.textAlign = "center";
      ctx.fillText(label, cx, top + chartH + 19);
    });
  }

  /* 统一入口：首次绘制带生长动画，之后按最终状态重绘 */
  const done = {};
  function render(id, painter, animate) {
    const canvas = document.getElementById(id);
    if (!canvas || typeof RISK_FACTORS === "undefined") return;

    if (!animate || done[id]) {
      painter(canvas, 1);
      done[id] = true;
      return;
    }
    done[id] = true;

    const reduce = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { painter(canvas, 1); return; }

    const dur = 760;
    let t0 = null;
    function step(now) {
      if (t0 === null) t0 = now;
      const t = Math.min(1, (now - t0) / dur);
      painter(canvas, 1 - Math.pow(1 - t, 3));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function drawCharts(animate) {
    render("riskCanvas", paintRisk, animate);
    render("ageCanvas", paintAge, animate);
  }

  document.addEventListener("DOMContentLoaded", function () { drawCharts(true); });

  let timer = null;
  window.addEventListener("resize", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { drawCharts(false); }, 150);
  });
})();
