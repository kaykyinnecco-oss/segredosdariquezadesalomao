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
  function enableCarousel(track) {
    const originals = [...track.querySelectorAll(".real-photo, .gallery-group img, .reader-pages img")];
    if (originals.length < 2) return;
    const parent = originals[0].parentElement;
    const count = originals.length;
    function copies() {
      return originals.map(original => {
        const copy = original.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        copy.dataset.copy = "";
        for (const link of copy.querySelectorAll("a")) link.tabIndex = -1;
        return copy;
      });
    }
    parent.prepend(...copies());
    parent.append(...copies());
    const slides = [...parent.children];
    const controls = document.createElement("div");
    controls.className = "gallery-controls";
    function button(label, glyph, click) {
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", label);
      el.textContent = glyph;
      el.addEventListener("click", click);
      controls.append(el);
      return el;
    }
    const position = document.createElement("span");
    let active = 0, visible = false, paused = false, pointer = null, dragging = false;
    let startX, startLeft, timer, settle, suppressClick = false, offsets = [];
    const device = track.closest(".reader-device");
    const interval = track.id === "feedback-gallery" ? 6400 : 3700;
    const logical = index => ((index % count) + count) % count;
    function schedule() {
      clearTimeout(timer);
      if (visible && !paused && !reduced.matches && pointer === null && !document.hidden && !dialog.open) {
        timer = setTimeout(() => move(1), interval);
      }
    }
    function nearest() {
      return offsets.reduce((best, value, i) =>
        Math.abs(value - track.scrollLeft) < Math.abs(offsets[best] - track.scrollLeft) ? i : best, 0);
    }
    function move(direction) {
      if (!offsets.length) return;
      clearTimeout(timer);
      const next = Math.min(slides.length - 1, Math.max(0, nearest() + direction));
      track.scrollTo({left: offsets[next], behavior: reduced.matches ? "instant" : "smooth"});
      schedule();
    }
    function measure() {
      if (!track.clientWidth) return;
      const first = slides[0].getBoundingClientRect().left;
      offsets = slides.map(slide => slide.getBoundingClientRect().left - first);
      track.scrollTo({left:offsets[count + active], behavior:"instant"});
      update();
    }
    function update() {
      if (!offsets.length) return;
      active = logical(nearest());
      position.textContent = (active + 1) + " / " + count;
      clearTimeout(timer);
      clearTimeout(settle);
      settle = setTimeout(() => {
        if (pointer !== null) return;
        const index = nearest();
        if (index < count || index >= 2 * count) {
          // Both positions show the same sequence, including the next visible photograph.
          track.scrollTo({left:track.scrollLeft + offsets[count + logical(index)] - offsets[index], behavior:"instant"});
        }
        schedule();
      }, 150);
    }
    button("Imagem anterior", "←", () => move(-1));
    controls.append(position);
    const toggle = device?.querySelector(".reader-toggle") || button("Pausar reprodução", "Ⅱ", togglePause);
    if (device) toggle.addEventListener("click", togglePause);
    function togglePause() {
      paused = !paused;
      toggle.setAttribute("aria-pressed", String(paused));
      toggle.setAttribute("aria-label", paused ? "Retomar reprodução" : "Pausar reprodução");
      if (device) device.toggleAttribute("data-paused", paused);
      else toggle.textContent = paused ? "▷" : "Ⅱ";
      schedule();
    }
    toggle.setAttribute("aria-pressed", "false");
    const motionChanged = () => {toggle.hidden = reduced.matches; schedule()};
    button("Próxima imagem", "→", () => move(1));
    track.after(controls);
    track.tabIndex = 0;
    track.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    });
    track.addEventListener("dragstart", event => event.preventDefault());
    track.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;
      clearTimeout(timer);
      pointer = event.pointerId;
      startX = event.clientX;
      startLeft = track.scrollLeft;
      suppressClick = false;
    });
    track.addEventListener("pointermove", event => {
      if (event.pointerId !== pointer || event.pointerType !== "mouse") return;
      const delta = event.clientX - startX;
      if (!dragging && Math.abs(delta) < 5) return;
      if (!dragging) {
        dragging = true;
        track.classList.add("dragging");
        track.setPointerCapture(pointer);
      }
      track.scrollLeft = startLeft - delta;
    });
    function release(event) {
      if (pointer !== event.pointerId) return;
      pointer = null;
      if (dragging) {
        dragging = false;
        suppressClick = true;
        track.classList.remove("dragging");
        track.scrollTo({left:offsets[nearest()], behavior:reduced.matches ? "instant" : "smooth"});
      }
      update();
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    track.addEventListener("click", event => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = false;
    }, true);
    track.addEventListener("scroll", update, {passive:true});
    reduced.addEventListener("change", motionChanged);
    motionChanged();
    document.addEventListener("visibilitychange", schedule);
    new MutationObserver(schedule).observe(dialog,{attributes:true,attributeFilter:["open"]});
    new ResizeObserver(measure).observe(track);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestAnimationFrame(measure);
      schedule();
    }, {threshold:0.15}).observe(track);
    measure();
  }
  // Wait until the gallery approaches the viewport before requesting its loop images.
  const approaching = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      approaching.unobserve(entry.target);
      enableCarousel(entry.target);
    }
  }, {rootMargin:"350px 0px"});
  for (const track of document.querySelectorAll(".real-gallery, #feedback-gallery, .reader-screen")) {
    approaching.observe(track);
  }
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
