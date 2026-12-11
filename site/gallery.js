(() => {
  const dialog = document.querySelector("#photo-lightbox");
  if (!dialog) return;
  for (const track of document.querySelectorAll(".real-gallery")) {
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
    const device = track.closest(".reader-device");
    const position = device ? document.createElement("span") : null;
    const pixelsPerSecond = 80;
    let active = -1, visible = false, paused = false, touching = false;
    let pointer = null, dragging = false, suppressClick = false;
    let startX, startLeft, frame, timer, settle, offsets = [], cycle = 0;
    const logical = index => ((index % count) + count) % count;

    function stop() {
      cancelAnimationFrame(frame);
      frame = null;
      clearTimeout(timer);
    }
    function wrapped(left) {
      // All three copies share the same measured length, including their gaps.
      const phase = (left - offsets[count]) % cycle;
      return offsets[count] + (phase < 0 ? phase + cycle : phase);
    }
    function play() {
      stop();
      if (!visible || !cycle || paused || touching || pointer !== null ||
          reduced.matches || document.hidden || dialog.open || settle ||
          (!device && track.querySelector("a:focus-visible"))) return;
      if (device) {
        timer = setTimeout(() => move(1), 3700);
        return;
      }
      const start = performance.now();
      const from = track.scrollLeft;
      function tick(now) {
        // Absolute time preserves fractional pixels on both 60 and 120 Hz displays.
        track.scrollLeft = wrapped(from + Math.max(0, now - start) * pixelsPerSecond / 1000);
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    function nearest() {
      const left = track.scrollLeft;
      return offsets.reduce((best, value, i) =>
        Math.abs(value - left) < Math.abs(offsets[best] - left) ? i : best, 0);
    }
    function showPosition() {
      if (!position) return;
      const index = logical(nearest());
      if (index === active) return;
      active = index;
      position.textContent = (active + 1) + " / " + count;
    }
    function afterInteraction() {
      clearTimeout(settle);
      settle = setTimeout(() => {
        settle = null;
        if (!cycle || touching || pointer !== null) return;
        const left = track.scrollLeft;
        if (left < offsets[count] || left >= offsets[2 * count]) {
          track.scrollTo({left:wrapped(left), behavior:"instant"});
        }
        play();
      }, 180);
    }
    function move(direction) {
      if (!cycle) return;
      stop();
      const next = Math.min(slides.length - 1, Math.max(0, nearest() + direction));
      track.scrollTo({left:offsets[next], behavior:reduced.matches ? "instant" : "smooth"});
      afterInteraction();
    }
    function measure() {
      if (!track.clientWidth) return;
      const phase = cycle ? (wrapped(track.scrollLeft) - offsets[count]) / cycle : 0;
      const first = slides[0].getBoundingClientRect().left;
      offsets = slides.map(slide => slide.getBoundingClientRect().left - first);
      cycle = offsets[2 * count] - offsets[count];
      track.scrollTo({left:offsets[count] + phase * cycle, behavior:"instant"});
      showPosition();
      play();
    }
    const toggle = device?.querySelector(".reader-toggle");
    if (device) {
      toggle.setAttribute("aria-pressed", "false");
      toggle.addEventListener("click", togglePause);
    } else {
      track.dataset.continuous = "";
      track.setAttribute("aria-keyshortcuts", "Space");
      track.setAttribute("aria-description", "Pressione Espaço para pausar ou retomar a reprodução.");
    }
    function togglePause() {
      paused = !paused;
      if (toggle) {
        toggle.setAttribute("aria-pressed", String(paused));
        toggle.setAttribute("aria-label", paused ? "Retomar reprodução" : "Pausar reprodução");
        device.toggleAttribute("data-paused", paused);
      }
      play();
    }
    const motionChanged = () => {
      if (toggle) toggle.hidden = reduced.matches;
      play();
    };
    if (device || track.closest(".material-real")) {
      const controls = document.createElement("div");
      controls.className = "gallery-controls";
      function button(label, glyph, direction) {
        const el = document.createElement("button");
        el.type = "button";
        el.setAttribute("aria-label", label);
        el.textContent = glyph;
        el.addEventListener("click", () => move(direction));
        controls.append(el);
      }
      button("Imagem anterior", "←", -1);
      if (position) controls.append(position);
      button("Próxima imagem", "→", 1);
      track.after(controls);
    }
    track.tabIndex = 0;
    track.addEventListener("keydown", event => {
      if (!device && !reduced.matches && event.key === " " && event.target === track) {
        event.preventDefault();
        if (!event.repeat) togglePause();
      } else if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    });
    if (!device) {
      track.addEventListener("focusin", play);
      track.addEventListener("focusout", () => queueMicrotask(play));
    }
    track.addEventListener("dragstart", event => event.preventDefault());
    track.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;
      stop();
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
      track.scrollLeft = !device && cycle ? wrapped(startLeft - delta) : startLeft - delta;
    });
    function release(event) {
      if (pointer !== event.pointerId) return;
      pointer = null;
      if (dragging) {
        dragging = false;
        suppressClick = true;
        track.classList.remove("dragging");
        if (device) track.scrollTo({left:offsets[nearest()], behavior:reduced.matches ? "instant" : "smooth"});
      }
      afterInteraction();
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    track.addEventListener("touchstart", () => {touching = true; stop()}, {passive:true});
    const endTouch = event => {touching = event.touches.length > 0; afterInteraction()};
    track.addEventListener("touchend", endTouch, {passive:true});
    track.addEventListener("touchcancel", endTouch, {passive:true});
    track.addEventListener("wheel", () => {stop(); afterInteraction()}, {passive:true});
    track.addEventListener("click", event => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = false;
    }, true);
    track.addEventListener("scroll", () => {
      showPosition();
      if (settle) afterInteraction();
    }, {passive:true});
    reduced.addEventListener("change", motionChanged);
    motionChanged();
    document.addEventListener("visibilitychange", play);
    new MutationObserver(play).observe(dialog,{attributes:true,attributeFilter:["open"]});
    const sizeObserver = new ResizeObserver(measure);
    sizeObserver.observe(track);
    if (parent !== track) sizeObserver.observe(parent);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && device) measure();
      else play();
    }).observe(track);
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
