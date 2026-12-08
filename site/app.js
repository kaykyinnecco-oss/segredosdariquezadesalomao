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
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const steps = document.querySelector(".receive-steps");
  const items = [...document.querySelectorAll(".receive .included-list li, .receive-steps li")];
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      reveal.unobserve(el);
      el.classList.add("entered");
      if (steps.contains(el)) steps.style.setProperty("--progress", (Array.from(steps.children).indexOf(el)+1)/3);
      const number = el.querySelector("#quantity");
      if (number && !motion.matches) {
        const start = performance.now();
        function count(now) {
          const fraction = motion.matches ? 1 : Math.min(1,(now-start)/650);
          number.textContent = Math.round(80*fraction);
          if (fraction < 1) requestAnimationFrame(count);
        }
        requestAnimationFrame(count);
      }
    }
  });
  if (!motion.matches) steps.style.setProperty("--progress",0);
  items.forEach((el,i) => { el.style.setProperty("--delay", (i%3)*65+"ms"); reveal.observe(el); });
  new MutationObserver(syncDock).observe(document.body, {attributes:true,subtree:true,attributeFilter:["open"]});
  window.addEventListener("pageshow", syncDock);
  window.addEventListener("resize", syncDock);
})();
