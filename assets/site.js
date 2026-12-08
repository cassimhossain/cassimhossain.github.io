(() => {
  const doc = document.documentElement;
  doc.classList.add("js");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  // Reading progress bar
  const bar = document.querySelector(".progress");
  const onScroll = () => {
    const max = doc.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty("--p", max > 0 ? scrollY / max : 0);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Count-up numbers
  const count = (el) => {
    const end = +el.dataset.count, suffix = el.dataset.suffix || "";
    if (calm) { el.textContent = end + suffix; return; }
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(end * e) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = "0" + suffix;
    requestAnimationFrame(step);
  };

  // Reveal on scroll
  const io = new IntersectionObserver((list) => {
    for (const en of list) {
      if (!en.isIntersecting) continue;
      en.target.classList.add("in");
      en.target.querySelectorAll("[data-count]").forEach(count);
      io.unobserve(en.target);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  document.querySelectorAll(".rv").forEach((el) => io.observe(el));

  // Cursor glow on cards
  if (fine) {
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest && e.target.closest(".glow");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
  }

  // Tilt on screenshots
  if (fine && !calm) {
    document.querySelectorAll(".tilt").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
        el.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      });
    });
  }

  // Project filters
  const buttons = document.querySelectorAll(".filters button");
  buttons.forEach((b) => b.addEventListener("click", () => {
    const f = b.dataset.f;
    buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll(".proj").forEach((p) => {
      const keys = (p.dataset.k || "").split(" ");
      p.hidden = f !== "all" && !keys.includes(f);
      if (!p.hidden) p.classList.add("in");
    });
  }));

  // Highlight the section in view
  const links = [...document.querySelectorAll(".nav a[href^='#']")];
  const secs = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const so = new IntersectionObserver((list) => {
    for (const en of list) {
      if (!en.isIntersecting) continue;
      links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id));
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach((s) => so.observe(s));
})();
