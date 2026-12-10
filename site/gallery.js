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
  for (const track of document.querySelectorAll(".real-gallery, #feedback-gallery")) {
    const slides = [...track.querySelectorAll(".real-photo, .gallery-group img")];
    const controls = document.createElement("div");
    controls.className = "gallery-controls";
    const position = document.createElement("span");
    const index = () => slides.reduce((best, slide, i) =>
      Math.abs(slide.getBoundingClientRect().left - track.getBoundingClientRect().left) <
      Math.abs(slides[best].getBoundingClientRect().left - track.getBoundingClientRect().left) ? i : best, 0);
    for (const direction of [-1, 1]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = direction < 0 ? "←" : "→";
      button.setAttribute("aria-label", direction < 0 ? "Imagem anterior" : "Próxima imagem");
      button.addEventListener("click", () => track.scrollBy({
        left: direction * (slides[1].offsetLeft - slides[0].offsetLeft),
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
      }));
      controls.append(button);
      if (direction < 0) controls.append(position);
    }
    function update() {
      controls.hidden = track.scrollWidth <= track.clientWidth + 1;
      controls.firstElementChild.disabled = track.scrollLeft < 1;
      controls.lastElementChild.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
      position.textContent = (index() + 1) + " / " + slides.length;
    }
    track.after(controls);
    track.addEventListener("scroll", update, {passive:true});
    new ResizeObserver(update).observe(track);
    update();
  }
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
