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
        .querySelector('.image-space .sr [lang="' + lang + '"]');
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
