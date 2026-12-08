(() => {
  "use strict";

  const config = window.SITE_CONFIG;
  if (!config || window.salomaoCommerceReady) return;
  window.salomaoCommerceReady = true;

  const notice = document.querySelector("#checkout-notice");
  const pixelId = String(config.pixelId || "");
  let noticeTimer;

  function productData() {
    return {
      content_ids: [config.productId],
      content_name: config.productName,
      content_type: "product",
      value: config.price,
      currency: config.currency
    };
  }

  function initializePixelQueue() {
    if (window.fbq) return;
    function fbq() {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
      else fbq.queue.push(arguments);
    }
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = window._fbq || fbq;
  }

  let sdkRequested = false;
  function requestPixelSdk() {
    if (sdkRequested || !window.fbq || window.fbq.callMethod) return;
    sdkRequested = true;
    const script = document.createElement("script");
    script.async = true;
    script.fetchPriority = "low";
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.append(script);
  }

  if (/^\d+$/.test(pixelId)) {
    initializePixelQueue();
    window.fbq("set", "autoConfig", false, pixelId);
    window.fbq("init", pixelId);
    window.fbq("trackSingle", pixelId, "PageView");
    window.fbq("trackSingle", pixelId, "ViewContent", productData());
    // A visita já está na fila. Dê prioridade à pintura da capa antes do download da Meta.
    function loadPixelAfterCover() {
      const cover = document.querySelector("#hero-cover");
      if (!cover || !cover.decode || document.visibilityState !== "visible") {
        requestPixelSdk();
        return;
      }
      cover.decode().then(() => {
        requestAnimationFrame(() => requestAnimationFrame(requestPixelSdk));
      }, requestPixelSdk);
    }
    if (document.readyState === "complete") loadPixelAfterCover();
    else window.addEventListener("load", loadPixelAfterCover, { once:true });
    window.addEventListener("pagehide", requestPixelSdk, { once:true });
  }

  const dock = document.getElementById("purchase-dock");
  new ResizeObserver(() => {
    if (dock.offsetHeight) document.documentElement.style.setProperty("--dock-height", dock.offsetHeight + "px");
  }).observe(dock);

  function checkoutDestination() {
    try {
      const url = new URL(config.CHECKOUT_URL);
      if (!["https:", "http:"].includes(url.protocol)) return null;
      // Uma âncora da própria oferta não é um destino de compra.
      if (url.origin === location.origin && url.pathname === location.pathname && url.search === location.search) return null;
      for (const [key,value] of new URLSearchParams(location.search)) {
        if ((/^utm_[a-z0-9_]+$/i.test(key) || key === "fbclid") && !url.searchParams.has(key))
          url.searchParams.set(key, value);
      }
      return url.href;
    } catch {
      return null;
    }
  }

  function showPreviewNotice() {
    if (!notice) return;
    clearTimeout(noticeTimer);
    notice.hidden = false;
    notice.textContent = config.copy.previewNotice;
    noticeTimer = setTimeout(() => {
      notice.hidden = true;
      notice.textContent = "";
    }, 6000);
  }

  const destination = checkoutDestination();
  if (destination) {
    for (const link of document.querySelectorAll("a[data-buy]")) link.href = destination;
  }

  document.addEventListener("click", (event) => {
    const control = event.target.closest("[data-buy]");
    if (event.defaultPrevented || !control) return;
    if (!destination) {
      event.preventDefault();
      showPreviewNotice();
      return;
    }
    try {
      if (pixelId && window.fbq) {
        requestPixelSdk();
        window.fbq("trackSingle", pixelId, "InitiateCheckout", { ...productData(), num_items: 1 });
      }
    } finally {
      if (control.matches("a[href]")) control.href = destination;
      else location.assign(destination);
    }
  });
})();
