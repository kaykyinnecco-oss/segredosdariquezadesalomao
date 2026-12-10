(() => {
  const device = document.querySelector(".reader-device");
  if (!device) return;
  const screen = device.querySelector(".reader-screen");
  const copy = screen.querySelector(".reader-copy");
  for (const page of [...screen.querySelectorAll(".reader-pages > img")].slice(0, 2)) {
    const clone = page.cloneNode();
    clone.alt = "";
    copy.append(clone);
  }
  const toggle = device.querySelector(".reader-toggle");
  const update = () => {
    const paused = device.toggleAttribute("data-paused");
    toggle.setAttribute("aria-label", paused ? "Retomar rolagem das páginas" : "Pausar rolagem das páginas");
  };
  device.setAttribute("data-enhanced", "");
  toggle.addEventListener("click", update);
  screen.addEventListener("click", () => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) update();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      device.toggleAttribute("data-running", entry.isIntersecting);
    }).observe(device);
  } else {
    device.setAttribute("data-running", "");
  }
})();
