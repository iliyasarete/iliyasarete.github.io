/* Ilyas Arete — pure ECHO portfolio
   EDIT: put your email below and the finale button becomes a mailto link. */
const CONTACT_EMAIL = ""; // e.g. "hello@iliyasarete.com" — leave "" to link to GitHub instead

(function () {
  "use strict";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- loader ---------- */
  const loader = document.getElementById("loader");
  const hideLoader = () => { if (loader) loader.classList.add("done"); };
  window.addEventListener("load", () => setTimeout(hideLoader, 1700));
  setTimeout(hideLoader, 4000);
  if (loader) loader.addEventListener("click", hideLoader);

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

  /* ---------- hero parallax: silhouette drifts slower than the title ---------- */
  const heroPerson = document.getElementById("heroPersonWrap");
  const heroTitle = document.querySelector(".explore-title");
  const heroSection = document.getElementById("home");
  if (!reduceMotion && heroPerson && heroSection) {
    let heroTicking = false;
    const updateHero = () => {
      heroTicking = false;
      const p = clamp(scrollY / Math.max(innerHeight, 1), 0, 1);
      heroPerson.style.transform = `translateX(-50%) translateY(${(p * 56).toFixed(1)}px)`;
      if (heroTitle) heroTitle.style.transform = `translateY(${(-p * 34).toFixed(1)}px)`;
    };
    addEventListener("scroll", () => {
      if (!heroTicking) { heroTicking = true; requestAnimationFrame(updateHero); }
    }, { passive: true });
  }

  /* ---------- about card tilt, scrubbed by scroll ---------- */
  const aboutSection = document.getElementById("about");
  const aboutCard = document.getElementById("aboutCard");
  if (!reduceMotion && aboutSection && aboutCard) {
    let aboutTicking = false;
    const updateAbout = () => {
      aboutTicking = false;
      const r = aboutSection.getBoundingClientRect();
      const vh = innerHeight;
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3), 0, 1);
      const rx = (1 - p) * 15, ry = (1 - p) * -6;
      aboutCard.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${(0.965 + p * 0.035).toFixed(3)})`;
    };
    addEventListener("scroll", () => {
      if (!aboutTicking) { aboutTicking = true; requestAnimationFrame(updateAbout); }
    }, { passive: true });
    updateAbout();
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

  /* ---------- curved landing-pages treadmill ---------- */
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

  /* ---------- finale: LET'S TALK letters rise in ---------- */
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

  /* ---------- email button (if an email is configured) ---------- */
  const emailBtn = document.getElementById("emailBtn");
  if (emailBtn && CONTACT_EMAIL) {
    emailBtn.href = "mailto:" + CONTACT_EMAIL;
    emailBtn.removeAttribute("target");
  }
})();
