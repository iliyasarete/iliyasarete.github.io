/* Ilyas Arete — portfolio interactions
   EDIT: put your email below and the "Say hello" button becomes a mailto link. */
const CONTACT_EMAIL = ""; // e.g. "hello@iliyasarete.com" — leave "" to link to GitHub instead
const GITHUB_HANDLE = "@iliyasarete";

(function () {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- loader ---------- */
  const loader = document.getElementById("loader");
  const hideLoader = () => { if (loader) loader.classList.add("done"); };
  window.addEventListener("load", () => setTimeout(hideLoader, 650));
  setTimeout(hideLoader, 2600); // safety net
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

  /* ---------- email button (if an email is configured) ---------- */
  const emailBtn = document.getElementById("emailBtn");
  if (emailBtn && CONTACT_EMAIL) {
    emailBtn.href = "mailto:" + CONTACT_EMAIL;
    emailBtn.removeAttribute("target");
    emailBtn.innerHTML = "Say hello by email <span aria-hidden=\"true\">↗</span>";
  }
})();
