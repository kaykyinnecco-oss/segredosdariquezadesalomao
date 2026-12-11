(() => {
  const dialog = document.querySelector("#photo-lightbox");
  if (!dialog) return;
  for (const track of document.querySelectorAll(".real-gallery, .sample-spread")) {
    track.addEventListener("click", event => {
      const link = event.target.closest("a");
      if (!link || !dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = dialog.querySelector("img");
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      dialog.querySelector("p").textContent = link.getAttribute("aria-label").replace(/^Ampliar(?: foto)?:\s*/i, "");
      dialog.showModal();
    });
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  for (const track of document.querySelectorAll(".real-gallery, #feedback-gallery, .reader-screen")) {
    const slides = [...track.querySelectorAll(".real-photo, .gallery-group img, .reader-pages img")];
    const device = track.closest(".reader-device");
    const toggle = device?.querySelector(".reader-toggle");
    const controls = document.createElement("div");
    controls.className = "gallery-controls";
    const position = document.createElement("span");
    let timer, visible = false, pressed = false, hover = false, paused = false;
    const end = () => track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    const index = () => slides.reduce((best, slide, i) =>
      Math.abs(slide.getBoundingClientRect().left - track.getBoundingClientRect().left) <
      Math.abs(slides[best].getBoundingClientRect().left - track.getBoundingClientRect().left) ? i : best, 0);
    function advance(direction, loop = false) {
      const target = loop && end() ? 0 : Math.max(0, Math.min(slides.length - 1, index() + direction));
      const delta = slides[target].getBoundingClientRect().left - slides[0].getBoundingClientRect().left;
      track.scrollTo({left:delta, behavior:reduced.matches ? "instant" : "smooth"});
    }
    function schedule() {
      clearTimeout(timer);
      if (!visible || document.hidden || dialog.open || reduced.matches || paused || pressed || hover ||
          track.id === "feedback-gallery" || controls.hidden ||
          track.matches(":focus-within") || controls.matches(":focus-within")) return;
      timer = setTimeout(() => advance(1, true), device ? 11500 : 7800);
    }
    function update() {
      controls.hidden = track.scrollWidth <= track.clientWidth + 1;
      controls.firstElementChild.disabled = track.scrollLeft < 2;
      controls.lastElementChild.disabled = end();
      position.textContent = (index() + 1) + " / " + slides.length;
      schedule();
    }
    for (const dir of [-1,1]) {
      const arrow = document.createElement("button");
      arrow.type = "button";
      arrow.textContent = dir < 0 ? "←" : "→";
      arrow.setAttribute("aria-label", dir < 0 ? "Imagem anterior" : "Próxima imagem");
      arrow.addEventListener("click", () => advance(dir));
      controls.append(arrow);
      if (dir < 0) controls.append(position);
    }
    track.after(controls);
    if (toggle) toggle.addEventListener("click", () => {
      paused = !paused;
      device.toggleAttribute("data-paused", paused);
      toggle.setAttribute("aria-label", paused ? "Retomar rolagem das páginas" : "Pausar rolagem das páginas");
      schedule();
    });
    for (const el of [controls,track]) {
      el.addEventListener("pointerenter", e => {hover = e.pointerType === "mouse"; schedule()});
      el.addEventListener("pointerleave", () => {hover = false; schedule()});
      el.addEventListener("focusin", () => clearTimeout(timer));
      el.addEventListener("focusout", () => setTimeout(schedule, 0));
    }
    track.addEventListener("pointerdown", () => {pressed = true; schedule()});
    const release = () => {pressed = false; schedule()};
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    track.addEventListener("scroll", update, {passive:true});
    reduced.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    new MutationObserver(schedule).observe(dialog,{attributes:true,attributeFilter:["open"]});
    new ResizeObserver(update).observe(track);
    new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; schedule()}).observe(track);
    update();
  }
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
