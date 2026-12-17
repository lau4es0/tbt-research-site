(() => {
  const all = (s) => document.querySelectorAll(s);
  const $ = (s) => document.querySelector(s);
  // Reuse the page illustration in the viewer, including in the single-file edition.
  const micrograph = $("#micrograph");
  const original = micrograph.querySelector("img");
  const painting = $(".tissue-art img").cloneNode();
  micrograph.prepend(painting);
  const views = all(".tissue-views button");
  function showTissue(index) {
    painting.hidden = index !== 0;
    original.hidden = index !== 1;
    views.forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === index)),
    );
  }
  views.forEach((button, i) => (button.onclick = () => showTissue(i)));
  const cells = $("#fig3");
  const source = $("#source3 img");
  const pin = $("#fig5");
  $("#cell-art .sheet").append($(".watercolour img").cloneNode());
  function selectPanel(dialog, id) {
    dialog.querySelectorAll(".cell-views button, .pin-views button").forEach((button) => {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      panel.hidden = panel.id !== id;
      button.setAttribute("aria-pressed", String(!panel.hidden));
    });
    const zoom = dialog.querySelector(".magnify");
    zoom.hidden = !document.getElementById(id).querySelector(".sheet");
    zoom.setAttribute("aria-controls", id);
    if (dialog === pin) {
      if (id === "pin-pair") {
        pin.querySelectorAll(".pin-field:empty").forEach((field) => {
          const image = $("#source5 img").cloneNode();
          image.removeAttribute("data-alt");
          image.alt = "";
          image.loading = "eager";
          field.append(image);
        });
      }
      return;
    }
    const comparing = id === "cell-pair";
    $(".cell-credit").hidden = id === "cell-art";
    $(".crop-note").hidden = !comparing;
    $(".full-note").hidden = comparing;
    if (id !== "cell-art" && !source.hasAttribute("src")) {
      source.src = source.dataset.src;
    }
    if (comparing) populateFields(cells);
  }
  function populateFields(container) {
    container.querySelectorAll(".cell-field:empty").forEach((field) => {
      const crop = source.cloneNode();
      crop.removeAttribute("data-alt");
      crop.alt = "";
      if (!crop.hasAttribute("src")) crop.src = source.dataset.src;
      crop.removeAttribute("data-src");
      field.append(crop);
    });
  }
  const comparison = $(".gap-view");
  comparison.addEventListener("toggle", () => {
    if (comparison.open) populateFields(comparison);
  });
  if (comparison.open) populateFields(comparison);
  // Touchscreens scroll natively. Mouse dragging pans a magnified sheet.
  function inspect(sheet, enlarge) {
    let drag;
    sheet.addEventListener("dragstart", (event) => event.preventDefault());
    sheet.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0 ||
          !sheet.classList.contains("enlarged") || event.target.tagName !== "IMG") return;
      sheet.setPointerCapture(event.pointerId);
      drag = { x: event.clientX + sheet.scrollLeft, y: event.clientY + sheet.scrollTop };
    });
    sheet.addEventListener("pointermove", (event) => {
      if (!drag || !sheet.hasPointerCapture(event.pointerId)) return;
      sheet.scrollLeft = drag.x - event.clientX;
      sheet.scrollTop = drag.y - event.clientY;
    });
    sheet.addEventListener("lostpointercapture", () => { drag = null; });
    sheet.addEventListener("click", (event) => {
      if (sheet.classList.contains("enlarged") || event.target.tagName !== "IMG") return;
      const rect = event.target.getBoundingClientRect();
      enlarge(true, (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
      sheet.focus({preventScroll: true});
    });
    sheet.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (["+", "=", "-"].includes(event.key)) {
        event.preventDefault();
        enlarge(event.key !== "-");
      }
    });
  }

  all('dialog[id^="fig"]').forEach((dialog) => {
    const zoom = dialog.querySelector(".magnify");
    const scroller = dialog.querySelector(".scroll");
    let opener;
    let sheet = dialog.querySelector(".sheet");
    function enlarge(state, x, y) {
      zoom.setAttribute("aria-pressed", String(state));
      if (!sheet) return;
      sheet.classList.toggle("enlarged", state);
      sheet.scrollLeft = sheet.scrollTop = 0;
      if (state && (sheet === micrograph || sheet.id === "print-frame" || sheet.closest("#cell-art"))) {
        sheet.scrollLeft = sheet.scrollWidth * (x ?? (!sheet.closest("#cell-art") ? 0.5 : 0.24)) - sheet.clientWidth / 2;
        sheet.scrollTop = sheet.scrollHeight * (y ?? (!sheet.closest("#cell-art") ? 0.5 : 0.31)) - sheet.clientHeight / 2;
      }
    }
    function setView(id) {
      enlarge(false);
      if (dialog === cells || dialog === pin) {
        selectPanel(dialog, id);
        sheet = document.getElementById(id).querySelector(".sheet");
      } else if (sheet === micrograph) {
        showTissue(0);
        original.loading = "eager";
      }
      scroller.scrollTop = 0;
    }
    dialog.querySelectorAll(".cell-views button, .pin-views button").forEach((button) => {
      button.onclick = () => setView(button.getAttribute("aria-controls"));
    });
    dialog.querySelectorAll("#micrograph, #cell-art .sheet, #print-frame").forEach((art) => inspect(art, enlarge));
    zoom.onclick = () => { if (sheet) enlarge(!sheet.classList.contains("enlarged")); };
    all('[data-figure="' + dialog.id.slice(3) + '"]').forEach((trigger) => {
      trigger.onclick = () => {
        opener = trigger;
        if (dialog.id === "figprint") {
          const image = trigger.querySelector("img").cloneNode();
          image.loading = "eager";
          image.draggable = false;
          image.alt = trigger.closest("section").querySelector(
            'button.inspect-print + .sr [lang="' + document.documentElement.lang + '"], figcaption .sr [lang="' + document.documentElement.lang + '"]'
          )?.textContent || "";
          sheet.replaceChildren(image);
          const title = $("#print-name");
          title.replaceChildren(...Array.from(trigger.querySelectorAll(".sr > span")).slice(0, 2).map(span => span.cloneNode(true)));
        }
        setView(trigger.dataset.entry);
        dialog.showModal();
        scroller.scrollTop = 0;
      };
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => opener?.focus({preventScroll: true}));
  });
  const more = $(".more");
  more.hidden = false;
  more.onclick = () => {
    const expand = more.getAttribute("aria-expanded") === "false";
    more.setAttribute("aria-expanded", String(expand));
    all(".archive-paper").forEach((p) => (p.hidden = !expand));
    if (!expand) $("#publications").scrollIntoView({ block: "start" });
  };
})();

// One atlas, with a single timed change at a time. No rendering when off screen.
(() => {
  const atlas = document.querySelector(".atlas");
  const controls = atlas.querySelector(".atlas-controls");
  const panels = [...atlas.querySelectorAll(".sheet-model")];
  const next = controls.querySelector(".next-model");
  const pause = controls.querySelector(".playback");
  const clips = panels.map((p) => p.querySelector(".turn"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0,
    inView = false,
    timer,
    switching = false;
  let playing = !reduced.matches && !navigator.connection?.saveData;
  controls.hidden = false;
  const active = () =>
    !!document.querySelector(".protein.is-live,.protein.is-loading");
  function reconcile() {
    clearTimeout(timer);
    const ready =
      playing &&
      inView &&
      !document.hidden &&
      !active() &&
      !document.querySelector("dialog[open]");
    atlas.classList.toggle("in-motion", ready);
    pause.classList.toggle("running", playing);
    if (atlas.dataset.orbit !== "fallback") atlas.dispatchEvent(new Event("orbit"));
    clips.forEach((v, i) => {
      if (!ready || i !== current || atlas.dataset.orbit !== "fallback") {
        v.pause();
        return;
      }
      if (!v.hasAttribute("src") && v.canPlayType("video/mp4"))
        v.src = v.dataset.src;
      v.muted = true;
      v.playbackRate = 1;
      if (v.hasAttribute("src"))
        v.play().catch(() => {
          /* keep the still art */
        });
    });
    if (ready)
      timer = setTimeout(() => {
        if (!atlas.querySelector(".atlas-stage :focus") && !switching)
          select(1 - current, false);
        else reconcile();
      }, 22000);
  }
  function select(i, user) {
    if (user) playing = false;
    if (i === current) {
      reconcile();
      return;
    }
    const wasLive = active();
    const previous = panels[current];
    previous.querySelector("[aria-pressed=true], [aria-busy=true]")?.click();
    current = i;
    const fade = !wasLive && !reduced.matches && panels[i].animate;
    panels.forEach((sheet, k) => {
      sheet.getAnimations?.().forEach((a) => a.cancel());
      sheet.hidden = k !== i && !fade;
      sheet.inert = k !== i;
      sheet.classList.toggle("outgoing", k !== i && !!fade);
    });
    if (fade) {
      const duration = user ? 750 : 1950;
      const out = previous.animate(
        [{ opacity: 1 }, { opacity: 0.5, offset: 0.5 }, { opacity: 0 }],
        { duration, easing: "ease-in-out" },
      );
      out.onfinish = () => {
        if (previous !== panels[current]) {
          previous.hidden = true;
          previous.classList.remove("outgoing");
        }
      };
      panels[i].animate(
        [{ opacity: 0 }, { opacity: 0.5, offset: 0.5 }, { opacity: 1 }],
        { duration, easing: "ease-in-out" },
      );
    }
    reconcile();
  }
  next.onclick = () => {
    next.focus({ preventScroll: true });
    select(1 - current, true);
  };
  pause.onclick = () => {
    if (!playing && active())
      document
        .querySelector(
          ".protein .toggle3d[aria-pressed=true], .protein .toggle3d[aria-busy=true]",
        )
        ?.click();
    playing = !playing;
    reconcile();
  };
  for (const v of clips) {
    v.onplaying = () => v.classList.add("ready");
    v.onerror = () => v.classList.remove("ready");
  }
  atlas.addEventListener("orbitfallback", reconcile);
  // Keep the poster if the bundle is still loading. Give unsupported devices a native clip.
  setTimeout(() => {
    if (!atlas.dataset.orbit) {
      atlas.dataset.orbit = "fallback";
      reconcile();
    }
  }, 3200);
  const watch = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.12;
      reconcile();
    },
    { threshold: [0, 0.12] },
  );
  watch.observe(atlas);
  const mutation = new MutationObserver(() => {
    if (atlas.querySelector(".protein.is-loading,.protein.is-live"))
      playing = false;
    reconcile();
  });
  for (const el of document.querySelectorAll(".protein,dialog"))
    mutation.observe(el, {
      attributes: true,
      attributeFilter: ["class", "open"],
    });
  document.addEventListener("visibilitychange", reconcile);
  reduced.addEventListener("change", () => {
    if (reduced.matches) playing = false;
    reconcile();
  });
  atlas.addEventListener("pointerdown", () => {
    switching = true;
  });
  window.addEventListener("pointerup", () => {
    switching = false;
  });
  window.addEventListener("pointercancel", () => {
    switching = false;
  });
  reconcile();
})();

// Pointer response is composited. No idle animation loop or scroll listener.
(() => {
  const fine = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  for (const el of document.querySelectorAll(".watercolour")) {

    let pending = 0, x, y;
    function paint() {
      pending = 0;
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const u = Math.min(1, Math.max(0, (x - box.left) / box.width)) - .5;
      const v = Math.min(1, Math.max(0, (y - box.top) / box.height)) - .5;
      el.style.setProperty("--drift-x", u * -4 + "%");
      el.style.setProperty("--drift-y", v * -4 + "%");
    }
    function clear() {
      cancelAnimationFrame(pending);
      pending = 0;
      el.style.removeProperty("--drift-x");
      el.style.removeProperty("--drift-y");
    }
    el.addEventListener("pointermove", e => {
      if (!fine.matches || e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!pending) pending = requestAnimationFrame(paint);
    });
    el.addEventListener("pointerleave", clear);
    fine.addEventListener("change", clear);
  }
})();

(() => {
  const root = document.querySelector("#discover");
  if (!root) return;
  const views = [...root.querySelectorAll(".way")];
  const tabs = [...root.querySelectorAll("nav a")];
  const find = hash => views.find(view => "#" + view.id === hash);
  let current;
  function zoom(view, on, x = 50, y = 50) {
    view.querySelector(".way-zoom").setAttribute("aria-pressed", String(on));
    view.classList.toggle("close-up", on);
    view.querySelectorAll(".way-point").forEach(a => a.hidden = on);
    const image = view.querySelector("img");
    image.style.setProperty("--u", x + "%");
    image.style.setProperty("--v", y + "%");
  }
  function show(next, focus) {
    if (!next) return;
    current = next;
    views.forEach(view => view.hidden = view !== next);
    tabs.forEach(a => {
      if (a.hash === "#" + next.id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    zoom(next, false);
    if (focus) {
      next.querySelector("h2").focus({preventScroll:true});
      root.scrollIntoView({block:"start",behavior:"instant"});
    }
  }
  show(find(location.hash) || views[0], false);
  root.addEventListener("click", event => {
    const a = event.target.closest("a");
    if (!a || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const next = find(a.hash);
    if (!next) return;
    event.preventDefault();
    if (location.hash !== a.hash) {
      try { history.pushState(null, "", a.hash); }
      catch { location.hash = a.hash; }
    }
    show(next, true);
  });
  function restore() {
    const target = find(location.hash);
    if (target && target !== current) show(target, true);
    if (!location.hash) show(views[0], false);
  }
  window.addEventListener("popstate", restore);
  window.addEventListener("hashchange", restore);
  for (const view of views) {
    const box = view.querySelector(".way-image");
    const button = view.querySelector(".way-zoom");
    button.hidden = false;
    const enlarged = () => view.classList.contains("close-up");
    button.onclick = () => zoom(view, !enlarged());
    box.addEventListener("click", event => {
      if (event.target.closest("a")) return;
      const rect = box.getBoundingClientRect();
      zoom(view, !enlarged(), 100*(event.clientX-rect.left)/rect.width, 100*(event.clientY-rect.top)/rect.height);
    });
    view.addEventListener("keydown", e => {
      if (e.key === "Escape") zoom(view, false);
    });
  }
})();
