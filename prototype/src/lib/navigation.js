(() => {
  const root = document.documentElement;
  const all = (s) => document.querySelectorAll(s);
  const $ = (s) => document.querySelector(s);
  function setLanguage(lang) {
    root.lang = lang;
    const i = lang === "en" ? 1 : 0;
    const pageTitle = window.pairs.pageTitle || window.pairs.methods;
    if (pageTitle)
      document.title = pageTitle[i] + " · TBT Research Group";
    all("[data-lang]").forEach((el) =>
      el.setAttribute("aria-pressed", String(el.dataset.lang === lang)),
    );
    $('meta[name="description"]').content = window.pairs.lead[i];
    all("[data-alt]").forEach(
      (img) => (img.alt = window.pairs[img.dataset.alt][i]),
    );
    document.querySelectorAll(".protein.is-live canvas").forEach((canvas) => {
      const label = canvas
        .closest(".protein")
        .querySelector('[data-view][aria-pressed="true"] .sr [lang="' + lang + '"]') ||
        canvas.closest(".protein").querySelector('.image-space .sr [lang="' + lang + '"]');
      if (label) canvas.setAttribute("aria-label", label.textContent);
    });
    try {
      localStorage.setItem("tbt-concept-lang", lang);
    } catch {}
  }
  setLanguage(root.lang);
  all("[data-lang]").forEach(
    (el) => (el.onclick = () => setLanguage(el.dataset.lang)),
  );
  // Preserve native anchors and scrolling, including the single-file preview.
  const readers = Array.from(all(".reading-page"), (page) => {
    const links = Array.from(page.querySelectorAll(".chapter-index a"));
    const chapters = links.map(link => document.getElementById(link.hash.slice(1)));
    if (!("IntersectionObserver" in window)) return null;
    let observer;
    return () => {
      observer?.disconnect();
      const line = Math.round(innerHeight * .43);
      observer = new IntersectionObserver((changes) => {
        const entry = changes.find(change => change.isIntersecting);
        if (!entry) return;
        links.forEach((link, index) => {
          if (entry.target === chapters[index]) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      }, {rootMargin: "-" + line + "px 0px -" + Math.max(0,innerHeight-line-2) + "px 0px"});
      chapters.forEach(chapter => observer.observe(chapter));
    };
  }).filter(Boolean);
  if (readers.length) {
    let height = 0;
    const refresh = () => {
      if (innerHeight === height) return;
      height = innerHeight;
      readers.forEach(start => start());
    };
    refresh();
    window.addEventListener("resize", refresh);
  }
  const menu = $(".menubtn");
  if (!menu) return;
  function toggle(active) {
    menu.setAttribute("aria-expanded", String(active));
    $(".topline").classList.toggle("expanded", active);
  }
  menu.onclick = () => toggle(menu.getAttribute("aria-expanded") === "false");
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) toggle(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      toggle(false);
      menu.focus();
    }
  });
})();
