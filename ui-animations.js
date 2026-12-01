(function () {
  // Navegacion instantanea entre paginas (sin esperas ni fundidos que la retrasen).

  const CLICKABLE_SELECTOR = [
    "button",
    ".btn",
    ".w3-button",
    ".btn-primary",
    ".btn-secondary",
    ".add-cart-btn",
    ".btn-buy",
    ".btn-cancel",
    ".checkout-btn",
    ".clear-cart-btn",
    ".remove-btn",
    ".continue-btn",
    ".topnav a",
    ".bottom-nav a"
  ].join(",");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animatePress(el) {
    el.classList.remove("after-press");
    // Reiniciar la animacion en el siguiente frame (sin forzar reflow)
    requestAnimationFrame(() => {
      el.classList.add("after-press");
    });
  }

  // Ultimo punto donde la persona toco/hizo clic: origen de la animacion de compra
  let lastPointer = null;
  document.addEventListener("pointerdown", function (event) {
    lastPointer = { x: event.clientX, y: event.clientY, el: event.target, time: Date.now() };
  }, true);

  document.addEventListener("click", function (event) {
    const clickable = event.target.closest(CLICKABLE_SELECTOR);
    if (clickable) animatePress(clickable);
  });

  document.addEventListener("animationend", function (event) {
    if (event.animationName === "pressReleasePop") {
      event.target.classList.remove("after-press");
    }
  });

  // ---------- Aviso suave dentro de la pagina (reemplaza a alert()) ----------
  let toastTimer;
  let lastToastAt = 0;
  window.showToast = function (message) {
    let toast = document.getElementById("app-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "app-toast";
      toast.className = "app-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    lastToastAt = Date.now();
    toast.textContent = message;
    toast.classList.remove("is-visible");
    requestAnimationFrame(() => toast.classList.add("is-visible"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  };

  // ---------- Celebracion al agregar al carrito ----------
  const CART_KEY = "detallesCart";
  const PARTICLES = ["♥", "♥", "✦", "✿"];
  const PARTICLE_COLORS = ["#d98199", "#f3b3c4", "#b9677f", "#a7ad7f"];
  const CARD_SELECTOR = ".product-card, .catalog-card, .destacado-card, .mini-card, .related-card, .variant-card";
  const CART_TARGETS = [
    ".topnav .cart-icon",
    "header a[href='carrito.html']",
    ".bottom-nav a[href='carrito.html']",
    "#mySidebar a[href='carrito.html']"
  ];

  function cartQty(raw) {
    try {
      const items = JSON.parse(raw || "[]");
      return Array.isArray(items) ? items.reduce((sum, item) => sum + (Number(item.qty) || 1), 0) : 0;
    } catch (e) {
      return 0;
    }
  }

  function isVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
  }

  function findCartTarget() {
    for (const selector of CART_TARGETS) {
      const el = Array.from(document.querySelectorAll(selector)).find(isVisible);
      if (el) return el;
    }
    return null;
  }

  function burst(x, y, count, spread) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "fx-particle";
      p.textContent = PARTICLES[i % PARTICLES.length];
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.color = PARTICLE_COLORS[i % PARTICLE_COLORS.length];
      p.style.fontSize = 11 + Math.random() * 10 + "px";
      document.body.appendChild(p);
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const dist = spread * (0.55 + Math.random() * 0.6);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 18;
      p.animate([
        { transform: "translate(-50%, -50%) scale(0.2)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${dx * 1.1}px), calc(-50% + ${dy + 26}px)) scale(0.7) rotate(${dx > 0 ? 25 : -25}deg)`, opacity: 0 }
      ], { duration: 900 + Math.random() * 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }).onfinish = () => p.remove();
    }
  }

  function bump(target) {
    const icon = target.querySelector(".fa") || target;
    icon.classList.remove("cart-bump");
    requestAnimationFrame(() => icon.classList.add("cart-bump"));
    setTimeout(() => icon.classList.remove("cart-bump"), 700);
    const count = target.querySelector(".cart-count, .badge, #sidebarCartCount");
    if (count) {
      count.animate([{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 450, easing: "ease-out" });
    }
  }

  function flyToCart(x, y, imgSrc, target) {
    const t = target.getBoundingClientRect();
    const tx = t.left + t.width / 2;
    const ty = t.top + t.height / 2;
    const flyer = document.createElement("div");
    flyer.className = "fx-flyer";
    flyer.style.left = x + "px";
    flyer.style.top = y + "px";
    if (imgSrc) flyer.style.backgroundImage = `url("${imgSrc}")`;
    document.body.appendChild(flyer);
    const dx = tx - x;
    const dy = ty - y;
    const lift = Math.min(160, Math.abs(dx) * 0.35 + 70);
    flyer.animate([
      { transform: "translate(0, 0) scale(0.4)", opacity: 0 },
      { transform: "translate(0, -10px) scale(1)", opacity: 1, offset: 0.15 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - lift}px) scale(0.85)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.25)`, opacity: 0.6 }
    ], { duration: 850, easing: "cubic-bezier(0.45, 0, 0.25, 1)" }).onfinish = () => {
      flyer.remove();
      bump(target);
      burst(tx, ty, 6, 30);
    };
  }

  function celebrateAdd() {
    const recent = lastPointer && Date.now() - lastPointer.time < 4000 ? lastPointer : null;
    const x = recent ? recent.x : window.innerWidth / 2;
    const y = recent ? recent.y : window.innerHeight / 2;
    const source = recent && recent.el && recent.el.closest ? recent.el : null;

    // En el carrito (boton "+") solo un destello pequeno, sin aviso ni vuelo
    if (/carrito\.html$/i.test(location.pathname)) {
      if (!reduceMotion) burst(x, y, 6, 34);
      return;
    }

    // Boton presionado: estado "Agregado"
    const button = source && source.closest("button, .btn, .add-cart-btn, .btn-buy, a[class*='btn']");
    if (button) {
      button.classList.add("is-added");
      setTimeout(() => button.classList.remove("is-added"), 1300);
    }

    if (!reduceMotion) {
      burst(x, y, 12, 70);
      const card = source && source.closest(CARD_SELECTOR);
      const img = (card && card.querySelector("img")) || document.querySelector(".slide-in-image, .main-image img, .product-gallery img");
      const target = findCartTarget();
      if (target) flyToCart(x, y, img ? img.currentSrc || img.src : "", target);
    }

    // Si la pagina no mostro su propio aviso, mostrar uno
    setTimeout(() => {
      if (Date.now() - lastToastAt > 400) window.showToast("Agregado al carrito");
    }, 60);
  }

  // Detectar cualquier producto nuevo en el carrito, sin importar desde que pagina
  const originalSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) {
    const watch = this === window.localStorage && key === CART_KEY;
    const before = watch ? cartQty(this.getItem(CART_KEY)) : 0;
    const result = originalSetItem.apply(this, arguments);
    if (watch && cartQty(String(value)) > before) {
      setTimeout(celebrateAdd, 0);
    }
    return result;
  };

  // ---------- Celebracion al finalizar el pedido ----------
  window.celebrateOrder = function () {
    const overlay = document.createElement("div");
    overlay.className = "order-celebration";
    overlay.innerHTML =
      '<div class="order-celebration__card">' +
      '<div class="order-celebration__title">¡Gracias por tu pedido!</div>' +
      '<div class="order-celebration__text">Te llevamos a WhatsApp para confirmarlo</div>' +
      "</div>";
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add("is-visible"));

    if (!reduceMotion) {
      for (let i = 0; i < 28; i++) {
        const p = document.createElement("span");
        p.className = "fx-particle";
        p.textContent = PARTICLES[i % PARTICLES.length];
        p.style.left = Math.random() * 100 + "vw";
        p.style.top = "-30px";
        p.style.color = PARTICLE_COLORS[i % PARTICLE_COLORS.length];
        p.style.fontSize = 14 + Math.random() * 16 + "px";
        document.body.appendChild(p);
        const drift = (Math.random() - 0.5) * 120;
        p.animate([
          { transform: "translateY(0) rotate(0deg)", opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: `translate(${drift}px, ${window.innerHeight + 60}px) rotate(${drift > 0 ? 240 : -240}deg)`, opacity: 0.9 }
        ], { duration: 1800 + Math.random() * 1400, delay: Math.random() * 600, easing: "ease-in" }).onfinish = () => p.remove();
      }
    }

    setTimeout(() => {
      overlay.classList.remove("is-visible");
      setTimeout(() => overlay.remove(), 400);
    }, 2800);
  };
})();
