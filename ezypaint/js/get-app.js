(function () {
  var APP_URL = "https://ezypaint.onelink.me/vsMo/web";
  var MODAL_ID = "ezypaint-get-app-modal";
  var lastPlacement = "unknown";

  function track(eventName, params) {
    var payload = Object.assign(
      {
        send_to: "G-VFRNXJ851C",
        transport_type: "beacon"
      },
      params || {}
    );
    try {
      window.dataLayer = window.dataLayer || [];
      if (typeof window.gtag === "function") {
        window.gtag("event", eventName, payload);
      } else {
        window.dataLayer.push(["event", eventName, payload]);
      }
    } catch (err) {
      /* ignore analytics errors */
    }
  }

  function placementOf(el) {
    if (!el) return "unknown";
    var explicit = (el.getAttribute("data-get-app-placement") || "").trim();
    if (explicit) return explicit;
    if (el.classList.contains("nav-cta") || el.closest(".nav, .nav-shell, header.nav")) {
      return "header";
    }
    if (el.closest(".cta-box")) return "post_cta";
    if (el.closest(".hero-copy, .hero-scene") || el.closest("#download")) {
      return "home_hero";
    }
    return "other";
  }

  function scriptBase() {
    var script = document.currentScript;
    if (!script || !script.src) {
      var scripts = document.querySelectorAll('script[src*="get-app.js"]');
      script = scripts.length ? scripts[scripts.length - 1] : null;
    }
    if (script && script.src) {
      return script.src.replace(/\/js\/[^/?#]+(?:[?#].*)?$/, "/");
    }
    return "/ezypaint/";
  }

  function qrSrc() {
    return scriptBase() + "assets/get-app-qr.png";
  }

  function isMobile() {
    var ua = navigator.userAgent || navigator.vendor || "";
    if (/android|iphone|ipad|ipod|windows phone|mobile/i.test(ua)) return true;
    if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) return true;
    return false;
  }

  function ensureStyles() {
    if (document.getElementById("ezypaint-get-app-styles")) return;
    var style = document.createElement("style");
    style.id = "ezypaint-get-app-styles";
    style.textContent = [
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;padding:24px;}",
      "#" + MODAL_ID + ".is-open{display:flex;}",
      "#" + MODAL_ID + " .gap-backdrop{position:absolute;inset:0;background:rgba(6,8,12,0.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}",
      "#" + MODAL_ID + " .gap-dialog{position:relative;z-index:1;width:min(100%,360px);padding:28px 24px 24px;border-radius:24px;border:1px solid rgba(255,255,255,0.14);background:linear-gradient(180deg,#171A21 0%,#10131A 100%);box-shadow:0 28px 80px rgba(0,0,0,0.45);color:#F3F5F7;font-family:Manrope,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;text-align:center;}",
      "#" + MODAL_ID + " .gap-close{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;border-radius:999px;background:rgba(255,255,255,0.08);color:#F3F5F7;font-size:22px;line-height:1;cursor:pointer;}",
      "#" + MODAL_ID + " .gap-close:hover{background:rgba(255,255,255,0.14);}",
      "#" + MODAL_ID + " .gap-title{margin:0 0 8px;font-size:22px;font-weight:800;letter-spacing:-0.03em;}",
      "#" + MODAL_ID + " .gap-copy{margin:0 0 20px;color:#9AA3B2;font-size:15px;line-height:1.55;}",
      "#" + MODAL_ID + " .gap-qr{width:220px;height:220px;margin:0 auto 18px;padding:14px;border-radius:18px;background:#fff;box-shadow:0 12px 32px rgba(0,0,0,0.25);}",
      "#" + MODAL_ID + " .gap-qr img{width:100%;height:100%;display:block;}",
      "#" + MODAL_ID + " .gap-link{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:999px;background:linear-gradient(90deg,#4C8DFF 0%,#A06BFF 50%,#F25CA2 100%);color:#fff;font-size:14px;font-weight:800;text-decoration:none;}"
    ].join("");
    document.head.appendChild(style);
  }

  function ensureModal() {
    var existing = document.getElementById(MODAL_ID);
    if (existing) return existing;

    ensureStyles();

    var modal = document.createElement("div");
    modal.id = MODAL_ID;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "ezypaint-get-app-title");
    modal.innerHTML = [
      '<div class="gap-backdrop" data-gap-close></div>',
      '<div class="gap-dialog">',
      '  <button class="gap-close" type="button" aria-label="Close" data-gap-close>&times;</button>',
      '  <h2 class="gap-title" id="ezypaint-get-app-title">Get EzyPaint</h2>',
      '  <p class="gap-copy">Scan this QR code with your phone to install the app.</p>',
      '  <div class="gap-qr"><img alt="QR code to download EzyPaint" width="192" height="192"></div>',
      '  <a class="gap-link" href="' + APP_URL + '" target="_blank" rel="noopener" data-get-app-modal-link>Open download link</a>',
      "</div>"
    ].join("");

    modal.querySelector(".gap-qr img").src = qrSrc();
    document.body.appendChild(modal);

    modal.addEventListener("click", function (event) {
      if (event.target && event.target.hasAttribute("data-gap-close")) {
        closeModal();
        return;
      }
      if (event.target && event.target.closest("[data-get-app-modal-link]")) {
            track("get_app_click", {
          placement: lastPlacement,
          click_page: location.pathname,
          device: "desktop",
          action: "modal_link"
        });
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeModal();
    });

    return modal;
  }

  function openModal() {
    var modal = ensureModal();
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    var modal = document.getElementById(MODAL_ID);
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  function handleGetApp(event) {
    var el = event.currentTarget;
    var url = (el.getAttribute("data-get-app-url") || APP_URL).trim();
    var placement = placementOf(el);
    var mobile = isMobile();
    lastPlacement = placement;

    track("get_app_click", {
      placement: placement,
      click_page: location.pathname,
      link_text: (el.textContent || "").replace(/\s+/g, " ").trim(),
      device: mobile ? "mobile" : "desktop",
      action: mobile ? "redirect" : "open_modal"
    });

    if (mobile) {
      window.location.href = url;
      return;
    }
    event.preventDefault();
    openModal();
  }

  function bind(el) {
    if (!el || el.__ezypaintGetAppBound) return;
    el.__ezypaintGetAppBound = true;
    el.addEventListener("click", handleGetApp);
  }

  function init() {
    document.querySelectorAll("[data-get-app]").forEach(bind);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.EzyPaintGetApp = {
    open: function () {
      if (isMobile()) window.location.href = APP_URL;
      else openModal();
    },
    close: closeModal,
    isMobile: isMobile
  };
})();
