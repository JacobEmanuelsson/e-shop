(() => {
  const stage = document.querySelector(".portal-stage");
  const guardian = document.querySelector(".guardian-frame");
  const heroCopy = document.querySelector(".hero-copy");
  const sceneNote = document.querySelector(".scene-note");
  const scrollCue = document.querySelector(".scroll-cue");
  const caption = document.querySelector(".portal-caption");
  const portalPin = document.querySelector(".portal-pin");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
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
      return;
    }
    const rect = stage.getBoundingClientRect();
    const distance = Math.max(1, stage.offsetHeight - window.innerHeight);
    const progress = clamp(-rect.top / distance);
    const approach = clamp(progress / 0.62);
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
    const scale = 1 + approach * 2.25;
    const moveX = (window.innerWidth * .5 - orbX) * approach;
    const moveY = (window.innerHeight * .5 - orbY) * approach;
    guardian.style.transform = `translate(${moveX}px, ${moveY}px) scale(${scale})`;
    if (progress <= 0.01) {
      guardian.style.opacity = "";
      heroCopy.style.opacity = "";
    } else {
      const apparitionFade = 1 - clamp((progress - 0.38) / 0.24);
      guardian.style.opacity = String(clamp(progress / .08) * apparitionFade);
      heroCopy.style.opacity = String(1 - clamp(progress / .22));
    }
    heroCopy.style.transform = window.matchMedia("(max-width: 680px)").matches
      ? `translateY(-${progress * 20}px)`
      : `translateY(calc(-47% - ${progress * 20}px))`;
    sceneNote.style.opacity = String(1 - clamp(progress / .20));
    scrollCue.style.opacity = String(1 - clamp(progress / .18));
    const captionProgress = clamp((progress - .68) / .12);
    caption.style.opacity = String(captionProgress);
    caption.style.transform = `translateY(${12 - captionProgress * 12}px)`;
    portalPin.classList.toggle("is-entering-orb", progress > 0.94);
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
