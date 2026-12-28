/* Ilyas Arete — royal-pen portfolio (Video 2 only)
   One fountain pen writes the hero word, then writes every
   heading as you scroll, and draws the process path.
   EDIT: put your email below and the "Say hello" button becomes a mailto link. */
const CONTACT_EMAIL = ""; // e.g. "hello@iliyasarete.com" — leave "" to link to GitHub instead
const GITHUB_HANDLE = "@iliyasarete";

(function () {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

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

  /* ==========================================================
     HERO PEN — writes "portfolio" letter by letter, fast bursts
     with tiny lifts between letters; the pen goes translucent
     while it flies back to add the i-dot and t-cross (ghost),
     draws the thin flourish right-to-left underneath, then
     lifts away and fades — tagline + buttons fade in after.
     ========================================================== */
  const penStage = document.getElementById("penStage");
  if (penStage && !reduceMotion) {
    const penWord = document.getElementById("penWord");
    const penTool = document.getElementById("penTool");
    const penTilt = document.getElementById("penTilt");
    const ghost1 = document.getElementById("penGhost1");
    const ghost2 = document.getElementById("penGhost2");
    const penHist = []; // recent tip positions, for motion-blur ghost pens
    const replayBtn = document.getElementById("penReplay");
    const drawPaths = Array.from(penWord.querySelectorAll(".draw-path"));
    const SPEED = 1450; // SVG units per second — brisk, like the video (~2s for the word)

    const steps = drawPaths.map((path, i) => {
      const len = path.getTotalLength();
      let dur, liftBefore;
      if (path.classList.contains("flourish")) {
        dur = Math.max(500, (len / 900) * 1000); liftBefore = 600;
      } else if (path.classList.contains("draw-detail")) {
        dur = i === 9 ? 300 : 420; liftBefore = i === 9 ? 650 : 550; // i-dot, then t-cross
      } else {
        dur = Math.max(150, (len / SPEED) * 1000); liftBefore = i === 0 ? 0 : 70;
      }
      return { path, len, dur, liftBefore, ghost: liftBefore > 200 };
    });
    const totalDur = steps.reduce((s, st) => s + st.liftBefore + st.dur, 0);

    let raf = null, finishRaf = null, timers = [], elapsed = 0, lastTs = null;
    let penVisible = true, runId = 0, startedOnce = false;
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };

    function placePen(x, y, angleDeg, lift) {
      // the word group is sheared -9° for the italic slant — map points too
      const sx = x - (y - 150) * 0.1584;
      penHist.push({ x: sx, y });
      if (penHist.length > 26) penHist.shift();
      const tilt = 62 + clamp(angleDeg * 0.22, -18, 18) - (lift || 0) * 14;
      penTool.setAttribute("transform", `translate(${sx.toFixed(1)} ${(y - (lift || 0) * 26).toFixed(1)})`);
      penTilt.setAttribute("transform", `rotate(${tilt.toFixed(1)}) scale(1.15)`);
      const g1 = penHist[penHist.length - 6], g2 = penHist[penHist.length - 11];
      if (g1 && ghost1) ghost1.setAttribute("transform", `translate(${g1.x.toFixed(1)} ${g1.y.toFixed(1)})`);
      if (g2 && ghost2) ghost2.setAttribute("transform", `translate(${g2.x.toFixed(1)} ${g2.y.toFixed(1)})`);
    }
    function penOnPath(path, len) {
      const total = path.getTotalLength();
      const pt = path.getPointAtLength(clamp(len, 0, total));
      const near = path.getPointAtLength(clamp(len - 3, 0, total));
      const far = path.getPointAtLength(clamp(len + 3, 0, total));
      const ang = Math.atan2(far.y - near.y, far.x - near.x) * 180 / Math.PI;
      placePen(pt.x, pt.y, ang - 9, 0);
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
          const liftOpacity = 1 - Math.sin(p * Math.PI) * (st.ghost ? 0.62 : 0.18);
          penTool.style.opacity = liftOpacity;
          if (ghost1) ghost1.style.opacity = liftOpacity * 0.4;
          if (ghost2) ghost2.style.opacity = liftOpacity * 0.2;
          return;
        }
        cursor += st.liftBefore;
        if (t < cursor + st.dur) {
          const raw = (t - cursor) / st.dur;
          const prog = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
          st.path.style.strokeDashoffset = st.len * (1 - prog);
          // translucent mid-fast-stroke, solid at each stroke's ends — like the video
          const penOpacity = 0.5 + 0.5 * (1 - Math.sin(raw * Math.PI));
          penTool.style.opacity = penOpacity;
          if (ghost1) ghost1.style.opacity = penOpacity * 0.38;
          if (ghost2) ghost2.style.opacity = penOpacity * 0.18;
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
      // tagline + buttons arrive as the pen lifts away and fades like a ghost
      penStage.classList.remove("pending");
      penStage.classList.add("written");
      const last = steps[steps.length - 1];
      const endPt = last.path.getPointAtLength(last.len);
      const t0 = performance.now(), fid = runId;
      const liftFrame = (now) => {
        if (fid !== runId) return;
        const t = clamp((now - t0) / 750, 0, 1);
        placePen(endPt.x + 36 * t, endPt.y - 6 * t, 0, t);
        penTool.style.opacity = 1 - t;
        if (ghost1) ghost1.style.opacity = (1 - t) * 0.38;
        if (ghost2) ghost2.style.opacity = (1 - t) * 0.18;
        if (t < 1) { finishRaf = requestAnimationFrame(liftFrame); }
        else {
          penTool.style.opacity = 0;
          if (ghost1) ghost1.style.opacity = 0;
          if (ghost2) ghost2.style.opacity = 0;
          later(() => { if (fid === runId) loopRestart(); }, 14000);
        }
      };
      finishRaf = requestAnimationFrame(liftFrame);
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
      if (finishRaf) cancelAnimationFrame(finishRaf);
      penStage.classList.remove("written");
      penStage.classList.add("pending");
      resetWord();
      elapsed = 0; lastTs = null;
      penHist.length = 0;
      penTool.style.opacity = 1;
      if (ghost1) ghost1.style.opacity = 0;
      if (ghost2) ghost2.style.opacity = 0;
      raf = requestAnimationFrame(tick);
    }
    penStage.classList.add("pending");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        penVisible = entries[0].isIntersecting;
        if (penVisible && !startedOnce) { startedOnce = true; later(start, 350); }
      }, { threshold: 0.15 }).observe(penStage);
    } else {
      startedOnce = true; later(start, 350);
    }
    if (replayBtn) replayBtn.addEventListener("click", start);
  }

  /* ==========================================================
     PEN-WRITTEN HEADINGS — as each handwritten heading scrolls
     into view, a pen travels along it line by line while the
     ink is revealed under its tip (clip-path wipe synced to pen).
     ========================================================== */
  if (!reduceMotion) {
    document.querySelectorAll(".pen-write").forEach((el) => {
      const lines = Array.from(el.querySelectorAll(".pw-line"));
      const pen = el.querySelector(".pen-cursor");
      if (!pen || !lines.length) return;
      lines.forEach((l) => { l.style.clipPath = "inset(0 100% 0 0)"; });
      let started = false;
      const io = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !started) { started = true; io.disconnect(); animate(); }
      }, { threshold: 0.35 });
      io.observe(el);

      function animate() {
        // measure only once the handwriting font is in — fallback metrics
        // would put the pen in the wrong place
        if (document.fonts && document.fonts.ready) { document.fonts.ready.then(startAnim); }
        else { startAnim(); }
      }
      function startAnim() {
        const lineData = lines.map((l) => {
          const range = document.createRange();
          range.selectNodeContents(l);
          const tr = range.getBoundingClientRect();
          const wr = el.getBoundingClientRect();
          return {
            el: l,
            left: tr.left - wr.left,
            width: tr.width,
            top: l.offsetTop,
            height: l.offsetHeight,
            boxW: l.offsetWidth,
            boxLeft: l.offsetLeft
          };
        });
        const totalW = lineData.reduce((s, d) => s + d.width, 0);
        const DUR = clamp(totalW * 2.4, 1300, 2900);
        pen.style.opacity = 1;
        const t0 = performance.now();
        function frame(now) {
          const p = clamp((now - t0) / DUR, 0, 1);
          let acc = 0, penPlaced = false;
          for (const d of lineData) {
            const lp = clamp((p * totalW - acc) / d.width, 0, 1);
            const eased = lp < 0.5 ? 2 * lp * lp : 1 - Math.pow(-2 * lp + 2, 2) / 2;
            const revealX = d.left + d.width * eased;
            d.el.style.clipPath = `inset(0 ${Math.max(d.boxW - (revealX - d.boxLeft), 0)}px 0 0)`;
            if (lp < 1 && !penPlaced) {
              penPlaced = true;
              const y = d.top + d.height * 0.66 + Math.sin(now / 150) * 2.5;
              pen.style.transform = `translate(${revealX.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(Math.sin(now / 320) * 5).toFixed(1)}deg)`;
            }
            acc += d.width;
          }
          if (p < 1) { requestAnimationFrame(frame); }
          else {
            pen.style.transition = "transform .6s ease, opacity .6s ease";
            pen.style.transform += " translate(26px,-20px)";
            pen.style.opacity = 0;
            el.classList.add("done"); // draws the contact heart, if present
          }
        }
        requestAnimationFrame(frame);
      }
    });
  }

  /* ---------- process path: pen draws the winding line as you scroll ---------- */
  const processLinePath = document.getElementById("processLinePath");
  const processPen = document.getElementById("processPen");
  const processStage = document.getElementById("processStage");
  if (processLinePath && processPen && processStage && !reduceMotion &&
      !window.matchMedia("(max-width: 900px)").matches) {
    const lineLen = processLinePath.getTotalLength();
    processLinePath.style.strokeDasharray = lineLen;
    processLinePath.style.strokeDashoffset = lineLen;
    let lineTicking = false;
    const updateLine = () => {
      lineTicking = false;
      const r = processStage.getBoundingClientRect();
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

  /* ---------- email button (if an email is configured) ---------- */
  const emailBtn = document.getElementById("emailBtn");
  if (emailBtn && CONTACT_EMAIL) {
    emailBtn.href = "mailto:" + CONTACT_EMAIL;
    emailBtn.removeAttribute("target");
    emailBtn.innerHTML = "email me <span aria-hidden=\"true\">↗</span>";
  }
})();
