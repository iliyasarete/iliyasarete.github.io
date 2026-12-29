/* Ilyas Arete — "ADITHYA PORTFOLIO" style, same-to-same.
   EDIT: put your email below and the finale button becomes a mailto link.
   Game text (breakout bricks) is GAME_LINES near the bottom. */
const CONTACT_EMAIL = ""; // e.g. "hello@iliyasarete.com" — leave "" to link to GitHub instead

(function () {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- intro: dot → ! → letters → morph to PORTFOLIO ---------- */
  const intro = document.getElementById("intro");
  const introLetters = intro ? Array.from(intro.querySelectorAll(".intro-letter")) : [];
  const TARGET = "PORTFOLIO";
  let morphTimers = [], introDone = false;
  const later = (fn, ms) => { morphTimers.push(setTimeout(fn, ms)); };
  function finishIntroInstantly() {
    morphTimers.forEach(clearTimeout); morphTimers = [];
    introLetters.forEach((el, i) => {
      el.style.animation = "none";
      el.textContent = TARGET[i] || el.textContent;
      el.style.opacity = "1";
      el.style.transform = "none";
      el.style.width = "auto";
      el.classList.remove("flip");
    });
    if (intro) intro.classList.add("done");
    introDone = true;
  }
  function morphStep(i) {
    if (i > 8 || introDone) return;
    const el = introLetters[i];
    if (!el) return;
    if (i < 5) {
      el.style.animation = "none";
      el.classList.add("flip");
      later(() => { el.textContent = TARGET[i]; el.classList.remove("flip"); }, 150);
    } else {
      later(() => {
        el.style.width = el.scrollWidth + "px";
        el.style.opacity = "1";
        el.style.transform = "scale(1)";
        later(() => { el.style.width = "auto"; }, 320);
      }, 40);
    }
    later(() => morphStep(i + 1), 200);
  }
  if (intro && !reduceMotion) {
    later(() => morphStep(0), 1900);
    intro.addEventListener("click", finishIntroInstantly);
  }
  const hideIntro = () => { if (intro) intro.classList.add("done"); introDone = true; morphTimers.forEach(clearTimeout); };
  window.addEventListener("load", () => setTimeout(hideIntro, 3950));
  setTimeout(hideIntro, 5200);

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

  /* ---------- scrollspy: active nav link (red) follows sections ---------- */
  const spyLinks = document.querySelectorAll(".nav-link[data-spy]");
  if ("IntersectionObserver" in window && spyLinks.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          spyLinks.forEach((l) => l.classList.toggle("active", l.dataset.spy === e.target.id));
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    ["home", "about", "services", "projects", "play", "contact"].forEach((id) => {
      const s = document.getElementById(id);
      if (s) spy.observe(s);
    });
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

  /* ---------- hero parallax + particle portrait ---------- */
  const heroSection = document.getElementById("home");
  const heroPortraitWrap = document.getElementById("heroPortraitWrap");
  if (!reduceMotion && heroSection && heroPortraitWrap) {
    let heroTicking = false;
    const updateHero = () => {
      heroTicking = false;
      const p = clamp(scrollY / Math.max(innerHeight, 1), 0, 1);
      heroPortraitWrap.style.transform = `translateX(-50%) translateY(${(p * 48).toFixed(1)}px)`;
    };
    addEventListener("scroll", () => {
      if (!heroTicking) { heroTicking = true; requestAnimationFrame(updateHero); }
    }, { passive: true });
  }

  const particlesCanvas = document.getElementById("heroParticles");
  if (particlesCanvas && heroSection && !reduceMotion) {
    const ctx = particlesCanvas.getContext("2d");
    let PW = 0, PH = 0, parts = [], pVisible = false, pStart = 0, pRaf = null;
    const P_COUNT = 900;
    let sampleUv = null;
    function applySampleTargets() {
      if (!sampleUv || !sampleUv.length || !heroPortraitWrap) return;
      const wr = heroPortraitWrap.getBoundingClientRect();
      const hr = heroSection.getBoundingClientRect();
      const wl = wr.left - hr.left, wt = wr.top - hr.top;
      const pts = sampleUv.slice();
      for (let i = pts.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        const tmp = pts[i]; pts[i] = pts[j]; pts[j] = tmp;
      }
      parts.forEach((pt, i) => {
        const s = pts[i % pts.length];
        pt.tx = wl + s.u * wr.width;
        pt.ty = wt + s.v * wr.height;
      });
    }
    function seedParticles() {
      parts = [];
      const cx = PW * 0.5, cy = PH * 0.52, rx = PW * 0.20, ry = PH * 0.30;
      for (let i = 0; i < P_COUNT; i++) {
        const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random());
        parts.push({
          sx: Math.random() * PW, sy: Math.random() * PH,
          tx: cx + Math.cos(a) * rx * rr, ty: cy + Math.sin(a) * ry * rr,
          r: 0.9 + Math.random() * 1.7, ph: Math.random() * Math.PI * 2, dl: Math.random() * 700
        });
      }
      if (sampleUv) applySampleTargets();
    }
    function loadSamplePoints() {
      const img = new Image();
      img.onload = () => {
        try {
          const sc = document.createElement("canvas");
          sc.width = 200; sc.height = 250;
          const sctx = sc.getContext("2d", { willReadFrequently: true });
          sctx.drawImage(img, 0, 0, 200, 250);
          let step = 3, pts = [];
          for (let attempt = 0; attempt < 4; attempt++) {
            const data = sctx.getImageData(0, 0, 200, 250).data;
            pts = [];
            for (let y = 0; y < 250; y += step) {
              for (let x = 0; x < 200; x += step) {
                const idxx = (y * 200 + x) * 4;
                const lum = 0.299 * data[idxx] + 0.587 * data[idxx + 1] + 0.114 * data[idxx + 2];
                if (lum > 64) pts.push({ u: x / 200, v: y / 250 });
              }
            }
            if (pts.length <= 1250 || step >= 9) break;
            step += 2;
          }
          if (pts.length) { sampleUv = pts; applySampleTargets(); }
        } catch (e) { /* ellipse fallback remains */ }
      };
      img.src = "assets/portrait.jpg";
    }
    function sizeParticles() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      PW = heroSection.clientWidth; PH = heroSection.clientHeight;
      particlesCanvas.width = PW * dpr; particlesCanvas.height = PH * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles();
    }
    sizeParticles();
    loadSamplePoints();
    addEventListener("resize", sizeParticles);
    function particleFrame(now) {
      if (!pVisible) { pRaf = null; return; }
      ctx.clearRect(0, 0, PW, PH);
      const t = now - pStart;
      for (const pt of parts) {
        let lp = clamp((t - pt.dl) / 1800, 0, 1);
        const e = 1 - Math.pow(1 - lp, 3);
        const drift = lp >= 1 ? Math.sin(now / 900 + pt.ph) * 4 : 0;
        const x = pt.sx + (pt.tx - pt.sx) * e;
        const y = pt.sy + (pt.ty - pt.sy) * e + drift;
        const tw = 0.3 + 0.7 * Math.abs(Math.sin(now / 650 + pt.ph));
        ctx.globalAlpha = lp * tw;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(x, y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      pRaf = requestAnimationFrame(particleFrame);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        pVisible = entries[0].isIntersecting;
        if (pVisible && !pRaf) { if (!pStart) pStart = performance.now() + 3800; pRaf = requestAnimationFrame(particleFrame); }
      }, { threshold: 0.1 }).observe(heroSection);
    }
  }

  /* ---------- scrolling typography rows ---------- */
  const typeBand = document.getElementById("journey");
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

  /* ---------- showcase: stacked browser cards, scrubbed by scroll ---------- */
  const showcase = document.getElementById("showcase");
  const stackCards = Array.from(document.querySelectorAll(".stack-card"));
  const stackTitle = document.getElementById("stackTitle");
  const stackDesc = document.getElementById("stackDesc");
  const stackIndex = document.getElementById("stackIndex");
  const STACK_DATA = [
    { t: "Responsive Web Application", d: "An intuitive, responsive interface for visitors and administrators — one codebase, every screen." },
    { t: "E-Commerce Platform", d: "Products, cart and checkout — a clear path from browsing to buying." },
    { t: "Admin Dashboard", d: "A single-screen overview for content, users and day-to-day operations." },
    { t: "Portfolio Website", d: "A personal portfolio showcasing projects and skills — the site you are looking at right now." },
    { t: "Daily Reporting Bot", d: "Data from many sources, summed up automatically every single morning." },
    { t: "Landing Pages", d: "One page, one job: explain the thing, make it beautiful, get the click." }
  ];
  if (showcase && stackCards.length && !reduceMotion) {
    let stackTicking = false, lastIdx = -1;
    const updateStack = () => {
      stackTicking = false;
      const r = showcase.getBoundingClientRect();
      const vh = innerHeight;
      const denom = Math.max(r.height - vh, 1);
      const p = clamp((vh - r.top) / denom, 0, 1) * (stackCards.length - 1);
      stackCards.forEach((card, i) => {
        const rel = i - p;
        const dist = Math.abs(rel);
        card.style.transform = `translateY(${rel * 185}px) scale(${1 - Math.min(dist * 0.16, 0.42)}) rotateX(${clamp(rel * 7, -28, 28)}deg)`;
        card.style.opacity = clamp(1 - dist * 0.55, 0, 1);
        card.style.zIndex = String(100 - Math.round(dist * 10));
      });
      const idx = Math.round(p);
      if (idx !== lastIdx && stackTitle && stackDesc) {
        lastIdx = idx;
        stackTitle.style.opacity = 0;
        stackDesc.style.opacity = 0;
        setTimeout(() => {
          stackTitle.textContent = STACK_DATA[idx].t;
          stackDesc.textContent = STACK_DATA[idx].d;
          if (stackIndex) stackIndex.textContent = String(idx + 1).padStart(2, "0");
          stackTitle.style.opacity = 1;
          stackDesc.style.opacity = 1;
        }, 180);
      }
    };
    addEventListener("scroll", () => {
      if (!stackTicking) { stackTicking = true; requestAnimationFrame(updateStack); }
    }, { passive: true });
    updateStack();
  }

  /* ---------- finale letters rise in ---------- */
  const finale = document.getElementById("contact");
  if (finale) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      const fio = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) { finale.classList.add("in"); fio.disconnect(); }
      }, { threshold: 0.3 });
      fio.observe(finale);
    } else {
      finale.classList.add("in");
    }
  }

  /* ==========================================================
     PLAY — breakout vs destructible 5×7 pixel text
     ========================================================== */
  const GAME_LINES = ["AI THAT", "SHIPS"];
  const FONT = {
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
    " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"]
  };
  const gameCanvas = document.getElementById("gameCanvas");
  if (gameCanvas && !reduceMotion) {
    const gctx = gameCanvas.getContext("2d");
    const ballDots = document.getElementById("ballDots");
    let GW = 0, GH = 0, bricks = [], aliveFlags = null;
    let ball = { x: 0, y: 0, vx: 0, vy: 0, r: 7, attached: true };
    let paddle = { x: 0, w: 120, h: 10, y: 0 };
    let lives = 3, gameVisible = false, gameRaf = null, gameLast = null, serveTimer = null;
    const ballTrail = [], hitParticles = [];
    const keys = new Set();
    const BALL_SPEED = 350;

    function buildBricks() {
      const cell = clamp(Math.floor((GW * 0.86) / 41), 6, 16);
      const pitch = cell, sq = Math.max(3, cell * 0.8);
      const lineH = 7 * pitch + pitch * 2.2;
      const totalH = lineH * GAME_LINES.length - pitch * 2.2;
      let startY = Math.max(26, (GH * 0.42 - totalH / 2));
      bricks = [];
      GAME_LINES.forEach((line, li) => {
        const lineW = line.length * 5 * pitch + (line.length - 1) * pitch * 0.9;
        let x = (GW - lineW) / 2;
        const y0 = startY + li * lineH;
        for (const ch of line) {
          const glyph = FONT[ch] || FONT[" "];
          glyph.forEach((row, ry) => {
            for (let cx = 0; cx < 5; cx++) {
              if (row[cx] === "1") {
                bricks.push({ x: x + cx * pitch + (pitch - sq) / 2, y: y0 + ry * pitch + (pitch - sq) / 2, w: sq, h: sq, alive: true });
              }
            }
          });
          x += 5 * pitch + pitch * 0.9;
        }
      });
      if (aliveFlags && aliveFlags.length === bricks.length) {
        bricks.forEach((b, i) => { b.alive = aliveFlags[i]; });
      }
    }
    function resetBall() {
      ball.attached = true;
      ball.vx = 0; ball.vy = 0;
      ball.x = paddle.x + paddle.w / 2;
      ball.y = paddle.y - ball.r - 2;
    }
    function serve() {
      if (!ball.attached) return;
      ball.attached = false;
      const dir = Math.random() < 0.5 ? -1 : 1;
      ball.vx = dir * BALL_SPEED * 0.55;
      ball.vy = -BALL_SPEED * 0.835;
    }
    function updateBallDots() {
      if (!ballDots) return;
      Array.from(ballDots.children).forEach((d, i) => d.classList.toggle("off", i >= lives));
    }
    function resizeGame() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      GW = gameCanvas.clientWidth; GH = gameCanvas.clientHeight;
      if (!GW || !GH) return;
      gameCanvas.width = GW * dpr; gameCanvas.height = GH * dpr;
      gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paddle.w = clamp(GW * 0.16, 84, 150);
      paddle.y = GH - 30;
      paddle.x = clamp(paddle.x || (GW - paddle.w) / 2, 6, Math.max(GW - paddle.w - 6, 6));
      aliveFlags = bricks.length ? bricks.map((b) => b.alive) : aliveFlags;
      buildBricks();
      if (ball.attached) resetBall();
    }
    function drawGame() {
      gctx.clearRect(0, 0, GW, GH);
      // bricks
      gctx.fillStyle = "#f2f5ff";
      for (const b of bricks) {
        if (!b.alive) continue;
        gctx.fillRect(b.x, b.y, b.w, b.h);
      }
      // ball trail
      ballTrail.forEach((tp, i) => {
        gctx.globalAlpha = (i / Math.max(ballTrail.length, 1)) * 0.3;
        gctx.fillStyle = "#ff3b30";
        gctx.beginPath(); gctx.arc(tp.x, tp.y, ball.r * (0.4 + 0.5 * (i / Math.max(ballTrail.length, 1))), 0, Math.PI * 2); gctx.fill();
      });
      gctx.globalAlpha = 1;
      // brick-hit particles
      gctx.fillStyle = "#f2f5ff";
      for (const hp of hitParticles) {
        gctx.globalAlpha = clamp(hp.life * 2, 0, 1);
        gctx.fillRect(hp.x - 2, hp.y - 2, 4, 4);
      }
      gctx.globalAlpha = 1;
      // paddle
      const grad = gctx.createLinearGradient(paddle.x, 0, paddle.x + paddle.w, 0);
      grad.addColorStop(0, "#ff3b30"); grad.addColorStop(0.6, "#ff6a3d"); grad.addColorStop(1, "#ffb03d");
      gctx.fillStyle = grad;
      gctx.beginPath();
      if (gctx.roundRect) gctx.roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 5); else gctx.rect(paddle.x, paddle.y, paddle.w, paddle.h);
      gctx.fill();
      // ball
      const bg = gctx.createRadialGradient(ball.x - 2, ball.y - 2, 1, ball.x, ball.y, ball.r * 2.2);
      bg.addColorStop(0, "rgba(255,120,90,.85)");
      bg.addColorStop(0.35, "rgba(255,59,48,.45)");
      bg.addColorStop(1, "rgba(255,59,48,0)");
      gctx.fillStyle = bg;
      gctx.beginPath(); gctx.arc(ball.x, ball.y, ball.r * 2.2, 0, Math.PI * 2); gctx.fill();
      gctx.fillStyle = "#ff3b30";
      gctx.beginPath(); gctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); gctx.fill();
    }
    function stepGame(dt) {
      for (let i = hitParticles.length - 1; i >= 0; i--) {
        const hp = hitParticles[i];
        hp.x += hp.vx * dt; hp.y += hp.vy * dt; hp.vy += 260 * dt; hp.life -= dt;
        if (hp.life <= 0) hitParticles.splice(i, 1);
      }
      // keyboard paddle
      const keySpeed = 620 * dt;
      if (keys.has("ArrowLeft")) paddle.x -= keySpeed;
      if (keys.has("ArrowRight")) paddle.x += keySpeed;
      paddle.x = clamp(paddle.x, 6, Math.max(GW - paddle.w - 6, 6));

      if (ball.attached) {
        ball.x = paddle.x + paddle.w / 2;
        ball.y = paddle.y - ball.r - 2;
        return;
      }
      const prevX = ball.x, prevY = ball.y;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ballTrail.push({ x: ball.x, y: ball.y });
      if (ballTrail.length > 10) ballTrail.shift();
      // walls
      if (ball.x - ball.r < 4) { ball.x = ball.r + 4; ball.vx = Math.abs(ball.vx); }
      if (ball.x + ball.r > GW - 4) { ball.x = GW - ball.r - 4; ball.vx = -Math.abs(ball.vx); }
      if (ball.y - ball.r < 4) { ball.y = ball.r + 4; ball.vy = Math.abs(ball.vy); }
      // paddle
      if (ball.vy > 0 && ball.y + ball.r >= paddle.y && ball.y - ball.r <= paddle.y + paddle.h &&
          ball.x >= paddle.x - ball.r && ball.x <= paddle.x + paddle.w + ball.r) {
        const rel = clamp((ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2), -1, 1);
        const ang = rel * 1.05;
        const sp = Math.hypot(ball.vx, ball.vy) || BALL_SPEED;
        ball.vx = Math.sin(ang) * sp;
        ball.vy = -Math.cos(ang) * sp;
        ball.y = paddle.y - ball.r - 1;
      }
      // bricks
      for (const b of bricks) {
        if (!b.alive) continue;
        const nx = clamp(ball.x, b.x, b.x + b.w);
        const ny = clamp(ball.y, b.y, b.y + b.h);
        const dx = ball.x - nx, dy = ball.y - ny;
        if (dx * dx + dy * dy <= ball.r * ball.r) {
          b.alive = false;
          for (let k = 0; k < 6; k++) {
            hitParticles.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vx: (Math.random() - 0.5) * 190, vy: (Math.random() - 0.7) * 190, life: 0.5 });
          }
          aliveFlags = bricks.map((bb) => bb.alive);
          if (prevY + ball.r <= b.y + 2 || prevY - ball.r >= b.y + b.h - 2) { ball.vy = -ball.vy; }
          else { ball.vx = -ball.vx; }
          break;
        }
      }
      if (bricks.every((b) => !b.alive)) {
        lives = 3; updateBallDots();
        buildBricks();
        resetBall();
        serveTimer = setTimeout(serve, 800);
        return;
      }
      // lost ball
      if (ball.y - ball.r > GH) {
        lives--;
        updateBallDots();
        if (lives <= 0) { lives = 3; updateBallDots(); buildBricks(); }
        resetBall();
        serveTimer = setTimeout(serve, 750);
      }
    }
    function gameLoop(ts) {
      if (!gameVisible) { gameRaf = null; gameLast = null; return; }
      const dt = gameLast == null ? 0 : Math.min((ts - gameLast) / 1000, 0.033);
      gameLast = ts;
      if (dt > 0) stepGame(dt);
      drawGame();
      gameRaf = requestAnimationFrame(gameLoop);
    }
    function canvasPos(clientX) {
      const r = gameCanvas.getBoundingClientRect();
      return clientX - r.left;
    }
    gameCanvas.addEventListener("pointermove", (e) => {
      paddle.x = clamp(canvasPos(e.clientX) - paddle.w / 2, 6, Math.max(GW - paddle.w - 6, 6));
      if (ball.attached) resetBallPosOnly();
    });
    function resetBallPosOnly() {
      ball.x = paddle.x + paddle.w / 2;
      ball.y = paddle.y - ball.r - 2;
    }
    gameCanvas.addEventListener("pointerdown", (e) => {
      paddle.x = clamp(canvasPos(e.clientX) - paddle.w / 2, 6, Math.max(GW - paddle.w - 6, 6));
      if (ball.attached) serve();
      try { gameCanvas.focus({ preventScroll: true }); } catch (err) { /* noop */ }
    });
    gameCanvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        keys.add(e.key);
        if (e.key === " " && ball.attached) serve();
      }
    });
    gameCanvas.addEventListener("keyup", (e) => { keys.delete(e.key); });
    addEventListener("resize", resizeGame);
    resizeGame();
    resetBall();
    updateBallDots();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        gameVisible = entries[0].isIntersecting;
        if (gameVisible && !gameRaf) {
          gameRaf = requestAnimationFrame(gameLoop);
          if (ball.attached && !serveTimer) serveTimer = setTimeout(serve, 900);
        }
      }, { threshold: 0.25 }).observe(gameCanvas);
    } else {
      gameVisible = true;
      gameRaf = requestAnimationFrame(gameLoop);
    }
    drawGame();
  }

  /* ---------- scroll progress bar ---------- */
  if (!reduceMotion) {
    let progTicking = false;
    const updateProg = () => {
      progTicking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty("--scrollp", max > 0 ? clamp(scrollY / max, 0, 1) : 0);
    };
    addEventListener("scroll", () => {
      if (!progTicking) { progTicking = true; requestAnimationFrame(updateProg); }
    }, { passive: true });
    updateProg();
  }

  /* ---------- split-letter title reveals ---------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    document.querySelectorAll(".split-title").forEach((el) => {
      const text = el.textContent.trim();
      el.innerHTML = Array.from(text).map((ch, i) =>
        ch === " " ? '<span style="transition-delay:' + (i * 35) + 'ms">&nbsp;</span>'
                   : '<span style="transition-delay:' + (i * 35) + 'ms">' + ch + "</span>"
      ).join("");
      const sio = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) { el.classList.add("in"); sio.disconnect(); }
      }, { threshold: 0.35 });
      sio.observe(el);
    });
  }

  /* ---------- service row highlight follows scroll ---------- */
  const serviceRows = document.querySelectorAll(".service-rows li");
  if (serviceRows.length && "IntersectionObserver" in window && !reduceMotion) {
    const svio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          serviceRows.forEach((r) => r.classList.toggle("active", r === e.target));
        }
      });
    }, { rootMargin: "-42% 0px -52% 0px" });
    serviceRows.forEach((r) => svio.observe(r));
  }

  /* ---------- project device parallax tilt ---------- */
  const projRows = document.querySelectorAll(".project-row");
  if (projRows.length && !reduceMotion) {
    let projTicking = false;
    const updateProj = () => {
      projTicking = false;
      const vh = innerHeight;
      projRows.forEach((row) => {
        const dev = row.querySelector(".device");
        if (!dev) return;
        const r = row.getBoundingClientRect();
        const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.4), 0, 1);
        const base = row.classList.contains("project-row-flip") ? -10 : 10;
        dev.style.transform = `perspective(1000px) rotateY(${((1 - p) * base).toFixed(2)}deg) rotateX(2deg)`;
      });
    };
    addEventListener("scroll", () => {
      if (!projTicking) { projTicking = true; requestAnimationFrame(updateProj); }
    }, { passive: true });
    updateProj();
  }

  /* ---------- email button (if an email is configured) ---------- */
  const emailBtn = document.getElementById("emailBtn");
  if (emailBtn && CONTACT_EMAIL) {
    emailBtn.href = "mailto:" + CONTACT_EMAIL;
    emailBtn.removeAttribute("target");
  }
})();
