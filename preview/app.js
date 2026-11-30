(() => {
  const stage = document.querySelector(".portal-stage");
  const guardian = document.querySelector(".guardian-frame");
  const heroCopy = document.querySelector(".hero-copy");
  const sceneNote = document.querySelector(".scene-note");
  const scrollCue = document.querySelector(".scroll-cue");
  const caption = document.querySelector(".portal-caption");
  const portalPin = document.querySelector(".portal-pin");
  const orbFocus = document.querySelector(".orb-focus");
  const siteHeader = document.querySelector(".site-header");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const journeyStartedAt = performance.now();
  let ticking = false;

  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
  function updateJourney() {
    ticking = false;
    if (reducedMotion.matches) {
      guardian.style.transform = "none";
      guardian.style.opacity = "1";
      heroCopy.style.opacity = "1";
      heroCopy.style.transform = "";
      caption.style.opacity = "0";
      orbFocus.style.opacity = "0";
      portalPin.classList.remove("is-entering-orb");
      siteHeader.style.opacity = "1";
      siteHeader.style.pointerEvents = "";
      return;
    }
    const rect = stage.getBoundingClientRect();
    const distance = Math.max(1, stage.offsetHeight - window.innerHeight);
    const progress = clamp(-rect.top / distance);
    const elapsed = performance.now() - journeyStartedAt;
    const guardianIntro = clamp(elapsed / 2400);
    const copyIntro = clamp((elapsed - 1500) / 900);
    const approach = clamp(progress / 0.68);
    const parentBox = guardian.offsetParent.getBoundingClientRect();
    const box = {
      left: parentBox.left + guardian.offsetLeft,
      top: parentBox.top + guardian.offsetTop,
      width: guardian.offsetWidth,
      height: guardian.offsetHeight,
    };
    const aspect = guardian.naturalWidth / guardian.naturalHeight;
    const boxAspect = box.width / box.height;
    const imageWidth = boxAspect > aspect ? box.height * aspect : box.width;
    const imageHeight = boxAspect > aspect ? box.height : box.width / aspect;
    const orbX = box.left + (box.width - imageWidth) / 2 + imageWidth * .5;
    const orbY = box.top + (box.height - imageHeight) / 2 + imageHeight * .32;
    const scale = 1 + approach * 1.35;
    const moveX = (window.innerWidth * .5 - orbX) * approach;
    const moveY = (window.innerHeight * .5 - orbY) * approach;
    guardian.style.transform = `translate(${moveX}px, ${moveY}px) scale(${scale})`;
    const apparitionFade = 1 - clamp((progress - 0.42) / 0.22);
    guardian.style.opacity = String(guardianIntro * apparitionFade);
    heroCopy.style.opacity = String(copyIntro * (1 - clamp(progress / .22)));
    heroCopy.style.transform = window.matchMedia("(max-width: 680px)").matches
      ? `translateY(-${progress * 20}px)`
      : `translateY(calc(-47% - ${progress * 20}px))`;
    sceneNote.style.opacity = String(1 - clamp(progress / .20));
    scrollCue.style.opacity = String(1 - clamp(progress / .18));
    const orbReveal = clamp((progress - .34) / .28);
    const orbScale = 0.78 + orbReveal * 1.28;
    const portalExpand = clamp((progress - .80) / .19);
    const headerOpacity = rect.bottom < window.innerHeight - 12 ? 1 : 1 - clamp(portalExpand / .35);
    siteHeader.style.opacity = String(headerOpacity);
    siteHeader.style.pointerEvents = headerOpacity < .08 ? "none" : "";
    const orbXViewport = window.innerWidth * .5;
    const orbYViewport = window.innerHeight * .5;
    const orbFocusX = parentBox.left + parentBox.width * .5;
    const mobile = window.matchMedia("(max-width: 680px)").matches;
    const orbFocusY = parentBox.top + (mobile ? window.innerHeight * .32 + 52 : box.height * .32);
    const orbOffsetX = orbXViewport - orbFocusX;
    const orbOffsetY = orbYViewport - orbFocusY;
    orbFocus.style.opacity = String(orbReveal);
    orbFocus.style.transform = `translate(calc(-50% + ${orbOffsetX * approach}px), calc(-50% + ${orbOffsetY * approach}px)) scale(${orbScale + portalExpand * 7.2})`;
    caption.style.opacity = "0";
    caption.style.transform = "translateY(12px)";
    portalPin.classList.toggle("is-entering-orb", portalExpand > .6);
    if (elapsed < 2400) requestUpdate();
  }
  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateJourney);
    }
  }
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  reducedMotion.addEventListener?.("change", requestUpdate);
  updateJourney();

  document.querySelector(".enter-button").addEventListener("click", () => {
    document.querySelector("#collection").scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth" });
  });

  document.querySelectorAll(".filter-chip").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector(".filter-chip.is-active")?.classList.remove("is-active");
      button.classList.add("is-active");
      const filter = button.dataset.filter;
      document.querySelectorAll(".product-card").forEach((card) => {
        card.classList.toggle("is-hidden", filter !== "all" && card.dataset.category !== filter);
      });
    });
  });

  const bag = new Map();
  const panel = document.querySelector(".cart-panel");
  const backdrop = document.querySelector(".cart-backdrop");
  const cartItems = document.querySelector(".cart-items");
  const bagCounts = document.querySelectorAll(".bag-count,.cart-count-heading");
  const toast = document.querySelector(".toast");
  let toastTimer;
  const priceByName = { "Vesper 75": 1890, "Nyx Atmos": 2490, "Wisp Pro": 1190, "Eventide 27": 8990 };
  const formatPrice = (amount) => `${amount.toLocaleString("sv-SE")} kr`;

  function openCart() {
    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    document.querySelector(".cart-close").focus();
  }
  function closeCart() {
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    backdrop.hidden = true;
    document.body.style.overflow = "";
    document.querySelector(".bag-button").focus();
  }
  function renderCart() {
    const quantity = [...bag.values()].reduce((sum, item) => sum + item.quantity, 0);
    bagCounts.forEach((node) => node.textContent = node.classList.contains("cart-count-heading") ? `(${quantity})` : quantity);
    if (!quantity) {
      cartItems.innerHTML = '<p class="cart-empty">Your bag is waiting for its first discovery.</p>';
    } else {
      cartItems.innerHTML = [...bag.entries()].map(([name, item]) =>
        `<div class="cart-line"><span>${name} <small>× ${item.quantity}</small></span><strong>${formatPrice(item.quantity * item.price)}</strong></div>`
      ).join("");
    }
    const total = [...bag.values()].reduce((sum, item) => sum + item.quantity * item.price, 0);
    document.querySelector(".cart-total").textContent = formatPrice(total);
  }
  document.querySelector(".bag-button").addEventListener("click", openCart);
  document.querySelector(".cart-close").addEventListener("click", closeCart);
  backdrop.addEventListener("click", closeCart);
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && panel.classList.contains("is-open")) closeCart(); });

  document.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.add;
      const current = bag.get(name) || { quantity: 0, price: priceByName[name] };
      current.quantity += 1;
      bag.set(name, current);
      renderCart();
      toast.textContent = `${name} added to your bag`;
      toast.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
    });
  });
  document.querySelector(".checkout-button").addEventListener("click", () => {
    toast.textContent = "Checkout is a future project milestone.";
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
  });
  document.querySelector(".signup-form").addEventListener("submit", (event) => {
    event.preventDefault();
    toast.textContent = "Thanks — signup is visual only in this preview.";
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
    event.currentTarget.reset();
  });
})();
