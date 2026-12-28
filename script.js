/* Ilyas Arete — portfolio interactions
   EDIT: put your email below and the "Say hello" button becomes a mailto link. */
const CONTACT_EMAIL = ""; // e.g. "hello@iliyasarete.com" — leave "" to link to GitHub instead
const GITHUB_HANDLE = "@iliyasarete";

(function () {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- loader ---------- */
  const loader = document.getElementById("loader");
  const hideLoader = () => { if (loader) loader.classList.add("done"); };
  window.addEventListener("load", () => setTimeout(hideLoader, 1700));
  setTimeout(hideLoader, 4000); // safety net
  if (loader) loader.addEventListener("click", hideLoader);

  /* ---------- year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- custom pen cursor ---------- */
  const cursor = document.getElementById("cursor");
  if (finePointer && !reduceMotion && cursor) {
    document.body.classList.add("has-cursor");
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      cursor.style.left = cx + "px"; cursor.style.top = cy + "px";
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll("a, button, .project-card, .ring-card").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("grow"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("grow"));
    });
  }

  /* ---------- mobile nav ---------- */
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("mainNav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
      nav.classList.remove("open"); toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }));
  }

  /* ---------- reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* draw the handwriting scribbles once their section is seen */
  const scribbles = document.querySelectorAll(".scribble");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.closest(".reveal")?.classList.add("in");
          e.target.classList.add("draw");
          so.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    scribbles.forEach((s) => so.observe(s));
  } else {
    scribbles.forEach((s) => s.classList.add("draw"));
  }

  /* ---------- animated counters ---------- */
  const counters = document.querySelectorAll(".count");
  const runCounter = (el) => {
    const target = Number(el.dataset.count || 0);
    if (reduceMotion) { el.textContent = target; return; }
    const start = performance.now(), dur = 1200;
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  };
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.5 });
    counters.forEach((c) => co.observe(c));
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- hero outline parallax ---------- */
  const outline = document.getElementById("heroOutline");
  if (outline && !reduceMotion) {
    let ticking = false;
    addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          outline.style.transform = `translateX(${window.scrollY * -0.18}px)`;
          ticking = false;
        });
      }
    }, { passive: true });
  }

  /* ---------- gentle 3D tilt (portrait + flagship visual) ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        const base = card.classList.contains("portrait") ? "rotate(2deg) " : "";
        card.style.transform = `${base}perspective(800px) rotateY(${x * 8}deg) rotateX(${y * -8}deg)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------- project filters ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".project-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      cards.forEach((card) => {
        const show = f === "all" || card.dataset.cat === f;
        card.classList.toggle("hide", !show);
        if (show) { card.classList.add("in"); }
      });
    });
  });

  /* ---------- copy GitHub handle ---------- */
  const toast = document.getElementById("toast");
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 2200);
  };
  const copyBtn = document.getElementById("copyHandle");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(GITHUB_HANDLE);
        showToast("Copied " + GITHUB_HANDLE + " — paste it anywhere ✎");
      } catch {
        showToast(GITHUB_HANDLE);
      }
    });
  }

  /* ---------- fountain-pen writing animation (royal-pen reference) ----------
     The pen tip follows each stroke of "portfolio" as it is drawn, lifts
     between the cross-strokes and the i-dot, then replays on a loop. */
  const penStage = document.getElementById("penStage");
  if (penStage && !reduceMotion) {
    const penWord = document.getElementById("penWord");
    const penTool = document.getElementById("penTool");
    const penTilt = document.getElementById("penTilt");
    const replayBtn = document.getElementById("penReplay");
    const drawPaths = Array.from(penWord.querySelectorAll(".draw-path"));
    const SPEED = 640; // SVG units per second
    const steps = drawPaths.map((path, i) => {
      const len = path.getTotalLength();
      return { path, len, liftBefore: i < 2 ? 0 : 340, dur: Math.max(260, (len / SPEED) * 1000) };
    });
    const totalDur = steps.reduce((s, st) => s + st.liftBefore + st.dur, 0);
    let raf = null, timers = [], elapsed = 0, lastTs = null, penVisible = true, runId = 0;

    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    function placePen(x, y, angleDeg, lift) {
      const tilt = 52 + clamp(angleDeg * 0.12, -13, 13) - (lift || 0) * 16;
      penTool.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - (lift || 0) * 26).toFixed(1)})`);
      penTilt.setAttribute("transform", `rotate(${tilt.toFixed(1)})`);
    }
    function penOnPath(path, len) {
      const total = path.getTotalLength();
      const pt = path.getPointAtLength(clamp(len, 0, total));
      const near = path.getPointAtLength(clamp(len - 3, 0, total));
      const far = path.getPointAtLength(clamp(len + 3, 0, total));
      const ang = Math.atan2(far.y - near.y, far.x - near.x) * 180 / Math.PI;
      placePen(pt.x, pt.y, ang, 0);
    }
    function resetWord() {
      steps.forEach((st) => {
        st.path.style.strokeDasharray = st.len;
        st.path.style.strokeDashoffset = st.len;
      });
      penWord.style.opacity = 1;
    }
    function render(t) {
      let cursor = 0, prevEnd = steps[0].path.getPointAtLength(0);
      for (const st of steps) {
        const startPt = st.path.getPointAtLength(0);
        if (st.liftBefore && t < cursor + st.liftBefore) {
          const p = (t - cursor) / st.liftBefore;
          placePen(prevEnd.x + (startPt.x - prevEnd.x) * p, prevEnd.y + (startPt.y - prevEnd.y) * p, 0, Math.sin(p * Math.PI));
          penTool.style.opacity = p < 0.5 ? 1 - p : 0.5 + (p - 0.5);
          return;
        }
        cursor += st.liftBefore;
        if (t < cursor + st.dur) {
          const raw = (t - cursor) / st.dur;
          const prog = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
          st.path.style.strokeDashoffset = st.len * (1 - prog);
          penTool.style.opacity = 1;
          penOnPath(st.path, st.len * prog);
          return;
        }
        st.path.style.strokeDashoffset = 0;
        prevEnd = st.path.getPointAtLength(st.len);
        cursor += st.dur;
      }
      penOnPath(steps[steps.length - 1].path, steps[steps.length - 1].len);
    }
    function tick(ts) {
      if (lastTs != null && penVisible) elapsed += ts - lastTs;
      lastTs = ts;
      render(elapsed);
      if (elapsed < totalDur) { raf = requestAnimationFrame(tick); }
      else { finishRun(); }
    }
    function finishRun() {
      penTool.style.opacity = 0;
      penStage.classList.remove("pending");
      penStage.classList.add("written"); // tagline + buttons fade in, like the video hero
      const id = runId;
      later(() => { if (id === runId) loopRestart(); }, 7000);
    }
    function loopRestart() {
      if (!penVisible) { later(loopRestart, 2000); return; }
      penWord.style.opacity = 0;
      later(start, 600);
    }
    function start() {
      runId++;
      clearTimers();
      if (raf) cancelAnimationFrame(raf);
      penStage.classList.remove("written");
      penStage.classList.add("pending");
      resetWord();
      elapsed = 0; lastTs = null;
      penTool.style.opacity = 1;
      raf = requestAnimationFrame(tick);
    }
    // Like the video: the pen starts writing when the paper scrolls into view.
    penStage.classList.add("pending");
    let startedOnce = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        penVisible = entries[0].isIntersecting;
        if (penVisible && !startedOnce) { startedOnce = true; start(); }
      }, { threshold: 0.15 }).observe(penStage);
    } else {
      startedOnce = true; start();
    }
    if (replayBtn) replayBtn.addEventListener("click", start);
  }

  /* ---------- scrolling typography rows (video 3) ---------- */
  const typeBand = document.getElementById("typeBand");
  if (typeBand && !reduceMotion) {
    const typeRows = typeBand.querySelectorAll(".type-row");
    let typeTicking = false;
    const updateType = () => {
      typeTicking = false;
      const r = typeBand.getBoundingClientRect();
      const vh = innerHeight;
      const progress = clamp((vh - r.top) / (vh + r.height), 0, 1);
      const off = (0.5 - progress) * 640;
      typeRows.forEach((row) => {
        row.style.transform = `translateX(${off * parseFloat(row.dataset.speed || 0)}px)`;
      });
    };
    addEventListener("scroll", () => {
      if (!typeTicking) { typeTicking = true; requestAnimationFrame(updateType); }
    }, { passive: true });
    updateType();
  }

  /* ---------- process connector line, drawn by a pen as you scroll (video 2) ---------- */
  const processLinePath = document.getElementById("processLinePath");
  const processPen = document.getElementById("processPen");
  const processWrap = document.querySelector(".process-grid-wrap");
  if (processLinePath && processPen && processWrap && !reduceMotion &&
      !window.matchMedia("(max-width: 900px)").matches) {
    const lineLen = processLinePath.getTotalLength();
    processLinePath.style.strokeDasharray = lineLen;
    processLinePath.style.strokeDashoffset = lineLen;
    let lineTicking = false;
    const updateLine = () => {
      lineTicking = false;
      const r = processWrap.getBoundingClientRect();
      const vh = innerHeight;
      const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.5), 0, 1);
      processLinePath.style.strokeDashoffset = lineLen * (1 - p);
      const pt = processLinePath.getPointAtLength(lineLen * p);
      processPen.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      processPen.style.opacity = p > 0.02 ? 1 : 0;
    };
    addEventListener("scroll", () => {
      if (!lineTicking) { lineTicking = true; requestAnimationFrame(updateLine); }
    }, { passive: true });
    updateLine();
  }

  /* ---------- curved landing-pages treadmill (video 3) ---------- */
  const curveStage = document.getElementById("curveStage");
  const curveTrack = document.getElementById("curveTrack");
  if (curveStage && curveTrack && !reduceMotion) {
    curveTrack.innerHTML += curveTrack.innerHTML;
    const curveCards = Array.from(curveTrack.children);
    const UNIQUE = 6, GAP = 34, SPEED = 0.045;
    let curveOffset = 0, curveHover = false, curveVisible = false, curveLast = null, curveSp = 0;
    const measureCurve = () => { curveSp = (curveCards[0] ? curveCards[0].offsetWidth : 300) + GAP; };
    measureCurve();
    addEventListener("resize", measureCurve);
    curveStage.addEventListener("mouseenter", () => { curveHover = true; });
    curveStage.addEventListener("mouseleave", () => { curveHover = false; });
    curveStage.addEventListener("pointerdown", () => { curveHover = true; });
    addEventListener("pointerup", () => { curveHover = false; });
    const renderCurve = () => {
      const loopW = curveSp * UNIQUE;
      curveCards.forEach((card, i) => {
        let rel = (((i * curveSp - curveOffset) % loopW) + loopW) % loopW;
        if (rel > loopW / 2) rel -= loopW;
        const z = -(rel * rel) * 0.0011;
        const ry = clamp(rel * -0.055, -62, 62);
        card.style.transform = `translateX(${rel.toFixed(1)}px) translateZ(${z.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg)`;
        card.style.opacity = Math.abs(rel) > 780 ? 0 : 1;
      });
    };
    const curveTick = (ts) => {
      if (curveLast != null && curveVisible && !curveHover) curveOffset += (ts - curveLast) * SPEED;
      curveLast = ts;
      renderCurve();
      requestAnimationFrame(curveTick);
    };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => { curveVisible = entries[0].isIntersecting; }, { threshold: 0.05 }).observe(curveStage);
    } else { curveVisible = true; }
    renderCurve();
    requestAnimationFrame(curveTick);
  }

  /* ---------- email button (if an email is configured) ---------- */
  const emailBtn = document.getElementById("emailBtn");
  if (emailBtn && CONTACT_EMAIL) {
    emailBtn.href = "mailto:" + CONTACT_EMAIL;
    emailBtn.removeAttribute("target");
    emailBtn.innerHTML = "Say hello by email <span aria-hidden=\"true\">↗</span>";
  }
})();
