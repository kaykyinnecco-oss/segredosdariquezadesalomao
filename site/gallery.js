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
  photos.forEach((link, index) => {
    const label = link.getAttribute("aria-label").replace(/^Ampliar(?: foto)?:\s*/i, "");
    link.addEventListener("click", event => {
      if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      caption.textContent = label;
      dialog.showModal();
    });

  });
  let visible = false, frame = 0, last = 0, fraction = 0, resumeAt = 0, pressed = false;
  function tick(now) {
    frame = 0;
    if (!visible || motion.matches || document.hidden) { last = 0; return; }
    if (!pressed && !dialog.open && now >= resumeAt && last) {
      fraction += Math.min(50, now-last)*0.026;
      const pixels = Math.floor(fraction);
      fraction -= pixels;
      track.scrollLeft += pixels;
      // Recicle o primeiro cartão fora da área visível, mantendo a mesma posição visual.
      const first = track.firstElementChild;
      const step = first.nextElementSibling.offsetLeft-first.offsetLeft;
      if (step > 0 && track.scrollLeft >= step) {
        const position = track.scrollLeft;
        track.append(first);
        track.scrollLeft = position-step;
      }
    }
    last = now;
    start();
  }
  function start() { if (!frame && visible && !motion.matches && !document.hidden) frame=requestAnimationFrame(tick); }
  const pause = () => { resumeAt=performance.now()+3000; };
  let drag;
  track.addEventListener("pointerdown", e => {
    pressed=true; pause();
    if (e.pointerType==="mouse") drag={x:e.clientX, left:track.scrollLeft, moved:false};
  });
  track.addEventListener("dragstart", e=>e.preventDefault());
  window.addEventListener("pointermove", e=>{
    if (!pressed || !drag) return;
    if (Math.abs(e.clientX-drag.x)>5) drag.moved=true;
    if (drag.moved) track.scrollLeft=drag.left+drag.x-e.clientX;
  });
  track.addEventListener("click", e=>{if(drag?.moved){e.preventDefault();e.stopImmediatePropagation();}},true);
  function release(){if(pressed){pressed=false;pause();setTimeout(()=>{drag=null;},0);}}
  window.addEventListener("pointerup",release);
  window.addEventListener("pointercancel",release);
  track.addEventListener("wheel",pause,{passive:true});
  track.addEventListener("touchend",pause,{passive:true});
  dialog.addEventListener("close",pause);
  motion.addEventListener("change",start);
  document.addEventListener("visibilitychange",start);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start();}).observe(track);
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
