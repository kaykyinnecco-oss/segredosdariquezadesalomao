(() => {
  const dialog = document.querySelector("#photo-lightbox");
  if (!dialog) return;
  for (const track of document.querySelectorAll(".real-gallery")) {
    track.addEventListener("click", event => {
      const link = event.target.closest(".real-photo a");
      if (!link || !dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = dialog.querySelector("img");
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      dialog.querySelector("p").textContent = link.getAttribute("aria-label").replace(/^Ampliar(?: foto)?:\s*/i, "");
      dialog.showModal();
    });
  }
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
