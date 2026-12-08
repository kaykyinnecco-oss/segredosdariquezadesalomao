(() => {
  "use strict";
  // Os espaços já têm dimensões no CSS. Libere a mídia antes que entre na tela.
  if ("IntersectionObserver" in window && CSS.supports("content-visibility", "hidden")) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove("media-pending");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "600px 0px" });
    const media = document.querySelectorAll(".reader-screen");
    for (const surface of media) {
      if (surface.getBoundingClientRect().top <= innerHeight + 600) continue;
      surface.classList.add("media-pending");
      observer.observe(surface);
    }
  }

  const strips = document.querySelectorAll(".gallery-strip");
  const stripObserver = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle("in-view", entry.isIntersecting);
  });
  strips.forEach(strip => stripObserver.observe(strip));

  const dock = document.getElementById("purchase-dock");
  const hero = document.querySelector(".hero [data-buy]");
  const zones = [document.querySelector("#offer-card"), document.querySelector(".closing [data-buy]")];
  function syncDock() {
    const visible = hero.getBoundingClientRect().bottom < 0 && !zones.some(node => {
      const rect = node.getBoundingClientRect();
      return rect.top < innerHeight && rect.bottom > 0;
    }) && !document.querySelector("dialog[open]");
    dock.hidden = !visible;
    dock.inert = !visible;
  }
  const observer = new IntersectionObserver(syncDock);
  [hero,...zones].forEach(node => observer.observe(node));
  new MutationObserver(syncDock).observe(document.body, {attributes:true,subtree:true,attributeFilter:["open"]});
  window.addEventListener("pageshow", syncDock);
  window.addEventListener("resize", syncDock);
})();
