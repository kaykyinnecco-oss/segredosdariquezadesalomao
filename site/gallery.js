(() => {
  "use strict";
  const track = document.querySelector(".real-gallery");
  const dots = document.querySelector(".photo-dots");
  const dialog = document.getElementById("photo-lightbox");
  if (!track || !dots || !dialog) return;
  const photos = [...track.querySelectorAll(".real-photo a")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const image = dialog.querySelector("img");
  const caption = dialog.querySelector("p");
  const controls = photos.map((link, index) => {
    const label = link.closest("figure").querySelector("figcaption").textContent;
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "Foto " + (index + 1) + " — " + label);
    button.addEventListener("click", () => {
      const left = track.scrollLeft + link.getBoundingClientRect().left -
        track.getBoundingClientRect().left - (track.clientWidth - link.clientWidth) / 2;
      track.scrollTo({ left, behavior: motion.matches ? "instant" : "smooth" });
    });
    dots.append(button);
    link.addEventListener("click", event => {
      if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      caption.textContent = label;
      dialog.showModal();
    });
    return button;
  });
  function syncPosition() {
    const middle = track.getBoundingClientRect().left + track.clientWidth / 2;
    let nearest = 0;
    let best = Infinity;
    photos.forEach((link, index) => {
      const rect = link.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - middle);
      if (distance < best) { nearest = index; best = distance; }
    });
    controls.forEach((button, index) => button.setAttribute("aria-current", String(index === nearest)));
  }
  let frame;
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; syncPosition(); });
  }
  track.addEventListener("scroll", schedule, { passive:true });
  window.addEventListener("resize", schedule);
  syncPosition();
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
