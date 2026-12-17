(() => {
  const page = document.getElementById("gallery");
  const roll = page.querySelector(".gallery-roll");
  const works = Array.from(roll.querySelectorAll("figure"));
  const dialog = page.querySelector("#detail-view");
  const pan = dialog.querySelector(".detail-pan");
  const increase = dialog.querySelector('[data-scale="in"]');
  const decrease = dialog.querySelector('[data-scale="out"]');
  const fit = dialog.querySelector('[data-scale="fit"]');
  const close = dialog.querySelector(".detail-close");
  const levels = [1, 1.5, 2, 3, 4];
  let print, opener, drag;
  let level = 0;

  function show(index) {
    const work = works[index];
    work.focus({ preventScroll: true });
    work.scrollIntoView({ block: "start", inline: "nearest" });
  }
  works.forEach((work, index) => {
    work.querySelectorAll("[data-step]").forEach((button) => {
      button.onclick = () => show((index + Number(button.dataset.step) + works.length) % works.length);
    });
    work.querySelectorAll(".print, .view-print").forEach((button) => {
      button.onclick = () => {
        opener = button;
        const source = work.querySelector(".print img");
        print = source.cloneNode(false);
        print.loading = "eager";
        print.draggable = false;
        print.alt = work.querySelector('.print-description [lang="' + document.documentElement.lang + '"]')?.textContent || "";
        dialog.querySelector("#detail-title").innerHTML = work.querySelector("h2").innerHTML;
        pan.replaceChildren(print);
        dialog.showModal();
        zoom(0);
        pan.focus({ preventScroll: true });
      };
    });
  });

  // Keep the same point in the painting under the pointer as its scale changes.
  function zoom(next, pointer) {
    if (!dialog.open || !print) return;
    const box = pan.getBoundingClientRect();
    const old = print.getBoundingClientRect();
    const x = pointer?.clientX ?? box.left + box.width / 2;
    const y = pointer?.clientY ?? box.top + box.height / 2;
    const u = (x - old.left) / old.width;
    const v = (y - old.top) / old.height;
    level = Math.min(levels.length - 1, Math.max(0, next));
    const width = Number(print.getAttribute("width"));
    const height = Number(print.getAttribute("height"));
    const scale = Math.min(box.width / width, box.height / height) * levels[level];
    print.style.width = Math.floor(width * scale) + "px";
    print.style.height = Math.floor(height * scale) + "px";
    pan.classList.toggle("enlarged", level > 0);
    const size = print.getBoundingClientRect();
    pan.scrollLeft = level ? u * size.width - (x - box.left) : 0;
    pan.scrollTop = level ? v * size.height - (y - box.top) : 0;
    dialog.querySelector("output").value = Math.round(levels[level] * 100) + "%";
    decrease.disabled = fit.disabled = !level;
    increase.disabled = level === levels.length - 1;
  }
  increase.onclick = () => zoom(level + 1);
  decrease.onclick = () => zoom(level - 1);
  fit.onclick = () => zoom(0);
  close.onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    drag = null;
    pan.replaceChildren();
    print = null;
    opener.focus({ preventScroll: true });
  });
  window.addEventListener("resize", () => zoom(level));
  // Native one-finger scrolling handles touch. Capture the mouse for dragging.
  pan.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY,
      left: pan.scrollLeft, top: pan.scrollTop, moved: false };
    pan.setPointerCapture(event.pointerId);
  });
  pan.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = drag.x - event.clientX, dy = drag.y - event.clientY;
    if (Math.hypot(dx, dy) > 5) drag.moved = true;
    if (!drag.moved || event.pointerType === "touch") return;
    pan.scrollLeft = drag.left + dx;
    pan.scrollTop = drag.top + dy;
  });
  pan.addEventListener("pointerup", (event) => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved) zoom(level === levels.length - 1 ? 0 : level + 1, event);
    drag = null;
  });
  pan.addEventListener("pointercancel", () => { drag = null; });
  dialog.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const actions = {
      "+": increase.onclick, "=": increase.onclick, "-": decrease.onclick, "0": fit.onclick,
      ArrowLeft: () => pan.scrollLeft -= 70, ArrowRight: () => pan.scrollLeft += 70,
      ArrowUp: () => pan.scrollTop -= 70, ArrowDown: () => pan.scrollTop += 70,
    };
    if (!Object.hasOwn(actions, event.key)) return;
    event.preventDefault();
    actions[event.key]();
  });
  roll.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const y = roll.getBoundingClientRect().top + roll.clientHeight / 2;
    const index = works.findIndex(work => work.getBoundingClientRect().bottom > y);
    const targets = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: works.length - 1 };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    show(Math.max(0, Math.min(works.length - 1, targets[event.key])));
  });
})();