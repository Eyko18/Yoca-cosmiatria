/**
 * YOKA Cosmiatría & Higiene Facial — Lógica Interactiva (JavaScript ES6+)
 * Maneja catálogo, filtros, carrito persistente, reserva de turnos,
 * diagnóstico express de piel y comparador antes/después.
 */

(function () {
  "use strict";

  const DATA = window.YOKA_DATA;
  const CART_STORAGE_KEY = "yoka_cart_v1";
  const PROMOS = {
    YOKA10: 0.1,
    GLOW15: 0.15
  };

  const state = {
    category: "all",
    skinType: "all",
    search: "",
    cart: loadCart(),
    promoCode: null,
    quizStep: 0,
    quizAnswers: {}
  };

  /* -------------------- Utilidades -------------------- */
  function formatCurrency(amount) {
    return "$" + Number(amount).toLocaleString("es-AR");
  }

  function loadCart() {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignorar si el navegador bloquea storage local
    }
  }

  function showToast(message) {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  /* -------------------- Render de Servicios -------------------- */
  function renderServices() {
    const grid = document.getElementById("servicesGrid");
    grid.innerHTML = DATA.services
      .map(
        (srv) => `
      <article class="service-card reveal">
        <div class="service-media">
          <img src="${srv.image}" alt="${srv.name}" loading="lazy" />
          <span class="service-badge">${srv.badge}</span>
        </div>
        <div class="service-body">
          <div>
            <div class="service-meta">
              <span>${srv.duration} · Gabinete</span>
              <span class="service-price">${formatCurrency(srv.price)}</span>
            </div>
            <h3>${srv.name}</h3>
            <p class="service-summary">${srv.summary}</p>
            <ul class="service-steps">
              ${srv.steps.map((step) => `<li>${step}</li>`).join("")}
            </ul>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-book-service="${srv.id}">
            Reservar este protocolo
          </button>
        </div>
      </article>
    `
      )
      .join("");
  }

  /* -------------------- Render y Filtros de Productos -------------------- */
  function getFilteredProducts() {
    const query = state.search.trim().toLowerCase();
    return DATA.products.filter((prod) => {
      const matchesCat = state.category === "all" || prod.category === state.category;
      const matchesSkin = state.skinType === "all" || prod.skinTypes.includes(state.skinType);
      const matchesQuery =
        !query ||
        prod.name.toLowerCase().includes(query) ||
        prod.description.toLowerCase().includes(query) ||
        prod.actives.some((act) => act.toLowerCase().includes(query));
      return matchesCat && matchesSkin && matchesQuery;
    });
  }

  function renderProducts() {
    const grid = document.getElementById("productsGrid");
    const items = getFilteredProducts();

    if (!items.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>No encontramos fórmulas con esos filtros</h3>
          <p>Probá limpiando la búsqueda o eligiendo otro biotipo cutáneo.</p>
          <button type="button" class="btn btn-secondary btn-sm" id="resetFiltersBtn">Ver todos los productos</button>
        </div>
      `;
      const resetBtn = document.getElementById("resetFiltersBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.category = "all";
          state.skinType = "all";
          state.search = "";
          document.getElementById("skinFilter").value = "all";
          document.getElementById("productSearch").value = "";
          document.querySelectorAll(".filter-pills .pill").forEach((p) => {
            p.classList.toggle("active", p.dataset.category === "all");
          });
          renderProducts();
        });
      }
      return;
    }

    grid.innerHTML = items
      .map(
        (prod) => `
      <article class="product-card reveal visible">
        <div class="product-img-wrap">
          <img src="${prod.image}" alt="${prod.name}" loading="lazy" />
          <span class="product-tag">${prod.tag}</span>
        </div>
        <div class="product-body">
          <span class="product-cat">${prod.categoryLabel} · ${prod.volume}</span>
          <h3>${prod.name}</h3>
          <p class="product-desc">${prod.description}</p>
          <div class="actives-list">
            ${prod.actives.map((act) => `<span class="active-chip">${act}</span>`).join("")}
          </div>
          <div class="product-footer">
            <span class="product-price">${formatCurrency(prod.price)}</span>
            <div class="product-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-view-product="${prod.id}">
                Detalle
              </button>
              <button type="button" class="btn btn-primary btn-sm" data-add-cart="${prod.id}">
                Agregar
              </button>
            </div>
          </div>
        </div>
      </article>
    `
      )
      .join("");
  }

  /* -------------------- Testimonios -------------------- */
  function renderTestimonials() {
    const list = document.getElementById("testimonialsList");
    list.innerHTML = DATA.testimonials
      .map(
        (item) => `
      <blockquote class="testimonial-card">
        <p>“${item.quote}”</p>
        <footer class="testimonial-author">
          ${item.name} · <span>${item.treatment}</span>
        </footer>
      </blockquote>
    `
      )
      .join("");
  }

  /* -------------------- Carrito de Compras -------------------- */
  function addToCart(productId, qty = 1) {
    const product = DATA.products.find((p) => p.id === productId);
    if (!product) return;

    const existing = state.cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({ id: productId, qty });
    }
    saveCart();
    renderCart();
    showToast(`Agregado: ${product.name}`);
  }

  function updateCartQty(productId, delta) {
    const item = state.cart.find((c) => c.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      state.cart = state.cart.filter((c) => c.id !== productId);
    }
    saveCart();
    renderCart();
  }

  function renderCart() {
    const container = document.getElementById("cartItemsContainer");
    const countEl = document.getElementById("cartCount");
    const subtotalEl = document.getElementById("cartSubtotal");
    const discountRow = document.getElementById("discountRow");
    const discountCodeLabel = document.getElementById("discountCodeLabel");
    const discountEl = document.getElementById("cartDiscount");
    const totalEl = document.getElementById("cartTotal");

    const totalQty = state.cart.reduce((acc, item) => acc + item.qty, 0);
    countEl.textContent = totalQty;

    if (!state.cart.length) {
      container.innerHTML = `
        <div class="cart-empty">
          <p>Tu rutina todavía está vacía.</p>
          <p>Explorá nuestros limpiadores, sérums y protectores solares para armar tu kit.</p>
        </div>
      `;
      subtotalEl.textContent = "$0";
      totalEl.textContent = "$0";
      discountRow.hidden = true;
      return;
    }

    let subtotal = 0;
    container.innerHTML = state.cart
      .map((entry) => {
        const prod = DATA.products.find((p) => p.id === entry.id);
        if (!prod) return "";
        subtotal += prod.price * entry.qty;
        return `
        <div class="cart-item">
          <img src="${prod.image}" alt="${prod.name}" />
          <div>
            <h4>${prod.name}</h4>
            <div class="cart-item-price">${formatCurrency(prod.price)} c/u</div>
          </div>
          <div class="qty-controls">
            <button type="button" data-qty-minus="${prod.id}" aria-label="Quitar uno">−</button>
            <span>${entry.qty}</span>
            <button type="button" data-qty-plus="${prod.id}" aria-label="Sumar uno">+</button>
          </div>
        </div>
      `;
      })
      .join("");

    const discountRate = state.promoCode ? PROMOS[state.promoCode] || 0 : 0;
    const discountAmount = Math.round(subtotal * discountRate);
    const finalTotal = subtotal - discountAmount;

    subtotalEl.textContent = formatCurrency(subtotal);
    if (discountAmount > 0) {
      discountRow.hidden = false;
      discountCodeLabel.textContent = state.promoCode;
      discountEl.textContent = "-" + formatCurrency(discountAmount);
    } else {
      discountRow.hidden = true;
    }
    totalEl.textContent = formatCurrency(finalTotal);
  }

  function openCart() {
    document.getElementById("cartBackdrop").hidden = false;
    const drawer = document.getElementById("cartDrawer");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeCart() {
    document.getElementById("cartBackdrop").hidden = true;
    const drawer = document.getElementById("cartDrawer");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }

  /* -------------------- Modal Detalle Producto -------------------- */
  function openProductDetail(productId) {
    const prod = DATA.products.find((p) => p.id === productId);
    if (!prod) return;

    const content = document.getElementById("productModalContent");
    content.innerHTML = `
      <div class="modal-product-detail">
        <img src="${prod.image}" alt="${prod.name}" />
        <div class="modal-product-info">
          <span class="eyebrow">${prod.categoryLabel} · ${prod.volume}</span>
          <h3 id="productModalTitle">${prod.name}</h3>
          <p>${prod.description}</p>
          <div>
            <strong>Activos principales:</strong>
            <div class="actives-list" style="margin-top:0.45rem;">
              ${prod.actives.map((a) => `<span class="active-chip">${a}</span>`).join("")}
            </div>
          </div>
          <p style="font-size:0.85rem;color:var(--ink-soft);margin:0;">
            <strong>Biotipos recomendados:</strong> ${prod.skinTypes.join(", ").toUpperCase()}
          </p>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:0.5rem;">
            <strong style="font-size:1.25rem;">${formatCurrency(prod.price)}</strong>
            <button type="button" class="btn btn-primary btn-sm" id="modalAddCartBtn">Agregar al carrito</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("modalAddCartBtn").addEventListener("click", () => {
      addToCart(prod.id);
      document.getElementById("productModal").hidden = true;
      openCart();
    });

    document.getElementById("productModal").hidden = false;
  }

  /* -------------------- Modal Reserva de Turno -------------------- */
  function initBookingModal() {
    const select = document.getElementById("bookingService");
    select.innerHTML = DATA.services
      .map((s) => `<option value="${s.id}">${s.name} (${s.duration} · ${formatCurrency(s.price)})</option>`)
      .join("");

    const dateInput = document.getElementById("bookingDate");
    const tomorrow = new Date(Date.now() + 86400000);
    const minDate = tomorrow.toISOString().split("T")[0];
    dateInput.min = minDate;
    dateInput.value = minDate;
  }

  function openBookingModal(serviceId = null) {
    if (serviceId) {
      document.getElementById("bookingService").value = serviceId;
    }
    document.getElementById("bookingModal").hidden = false;
  }

  function closeBookingModal() {
    document.getElementById("bookingModal").hidden = true;
  }

  /* -------------------- Comparador Antes / Después -------------------- */
  function initComparisonSlider() {
    const range = document.getElementById("compRange");
    const beforeLayer = document.getElementById("compBeforeLayer");
    const divider = document.getElementById("compDivider");

    function updatePosition(value) {
      const rightClip = 100 - Number(value);
      beforeLayer.style.clipPath = `inset(0 ${rightClip}% 0 0)`;
      divider.style.left = `${value}%`;
    }

    range.addEventListener("input", (e) => updatePosition(e.target.value));
    updatePosition(range.value);
  }

  /* -------------------- Diagnóstico Express (Skin Quiz) -------------------- */
  const QUIZ_QUESTIONS = [
    {
      key: "feel",
      label: "Paso 1 de 3 · Biotipo",
      question: "¿Cómo sentís tu piel a mitad del día?",
      options: [
        { value: "grasa", text: "Con brillo visible y poros dilatados en todo el rostro" },
        { value: "mixta", text: "Zona T con brillo, pero mejillas normales o algo secas" },
        { value: "seca", text: "Opaca, tirante o con líneas finas de deshidratación" },
        { value: "sensible", text: "Reactiva, con rojeces fáciles o sensación de calor" }
      ]
    },
    {
      key: "goal",
      label: "Paso 2 de 3 · Prioridad",
      question: "¿Cuál es tu objetivo principal hoy?",
      options: [
        { value: "poros", text: "Desobstruir puntos negros y afinar textura" },
        { value: "glow", text: "Recuperar luminosidad e hidratación profunda" },
        { value: "sebo", text: "Controlar sebo excesivo y brotes puntuales" },
        { value: "calma", text: "Desinflamar y fortalecer la barrera cutánea" }
      ]
    },
    {
      key: "lastClean",
      label: "Paso 3 de 3 · Frecuencia",
      question: "¿Cuándo fue tu última higienización facial en gabinete?",
      options: [
        { value: "reciente", text: "Hace menos de 1 mes" },
        { value: "media", text: "Entre 2 y 3 meses atrás" },
        { value: "lejana", text: "Hace más de 3 meses o nunca me hice una" }
      ]
    }
  ];

  function computeQuizRecommendation() {
    const { feel, goal } = state.quizAnswers;

    let serviceId = "srv-higiene-profunda";
    let routineIds = ["prod-gel-limpiador", "prod-hialuronico", "prod-fps-mineral"];
    let note = "Mantené la barrera limpia e hidratada con activos suaves diarios.";

    if (feel === "grasa" || goal === "sebo") {
      serviceId = "srv-seborregulador";
      routineIds = ["prod-gel-limpiador", "prod-mandelico", "prod-gel-oilfree"];
      note = "Ideal controlar producción sebácea sin resecar ni usar alcoholes abrasivos.";
    } else if (feel === "sensible" || goal === "calma") {
      serviceId = "srv-calma-barrera";
      routineIds = ["prod-gel-limpiador", "prod-crema-ceramidas", "prod-fps-mineral"];
      note = "Priorizamos activos calmantes (centella y ceramidas) con higiene sin vapor.";
    } else if (feel === "seca" || goal === "glow") {
      serviceId = "srv-hydra-detox";
      routineIds = ["prod-gel-limpiador", "prod-hialuronico", "prod-crema-ceramidas"];
      note = "Infusión intensiva de ácido hialurónico y sellado lipídico para efecto glow.";
    }

    const service = DATA.services.find((s) => s.id === serviceId);
    const products = routineIds.map((id) => DATA.products.find((p) => p.id === id)).filter(Boolean);
    return { service, products, note };
  }

  function renderQuiz() {
    const stage = document.getElementById("quizStage");
    const progress = document.getElementById("quizProgress");

    if (state.quizStep < QUIZ_QUESTIONS.length) {
      const q = QUIZ_QUESTIONS[state.quizStep];
      progress.style.width = `${((state.quizStep + 1) / QUIZ_QUESTIONS.length) * 100}%`;

      stage.innerHTML = `
        <div class="quiz-step-label">${q.label}</div>
        <h3 class="quiz-question">${q.question}</h3>
        <div class="quiz-options">
          ${q.options
            .map(
              (opt) => `
            <button type="button" class="quiz-option-btn" data-quiz-val="${opt.value}">
              ${opt.text}
            </button>
          `
            )
            .join("")}
        </div>
      `;

      stage.querySelectorAll(".quiz-option-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.quizAnswers[q.key] = btn.dataset.quizVal;
          state.quizStep += 1;
          renderQuiz();
        });
      });
      return;
    }

    // Resultado personalizado
    progress.style.width = "100%";
    const rec = computeQuizRecommendation();

    stage.innerHTML = `
      <div class="quiz-result-card">
        <div class="quiz-step-label">Resultado Sugerido</div>
        <h3 class="quiz-question" style="margin-bottom:0.25rem;">Tu Plan Cosmiátrico YOKA</h3>
        <p style="margin:0;font-size:0.9rem;">${rec.note}</p>

        <div class="quiz-rec-box">
          <strong>Sesión en gabinete recomendada:</strong>
          <div>${rec.service.name} (${rec.service.duration} · ${formatCurrency(rec.service.price)})</div>
        </div>

        <div class="quiz-rec-box">
          <strong>Tu rutina domiciliaria de 3 pasos:</strong>
          <ul style="margin:0.4rem 0 0;padding-left:1.1rem;font-size:0.88rem;">
            ${rec.products.map((p) => `<li>${p.name} (${formatCurrency(p.price)})</li>`).join("")}
          </ul>
        </div>

        <div class="quiz-rec-actions">
          <button type="button" class="btn btn-light btn-sm" id="quizBookBtn">Reservar Sesión</button>
          <button type="button" class="btn btn-ghost-light btn-sm" id="quizAddKitBtn">Agregar Kit al Carrito</button>
          <button type="button" class="btn btn-ghost-light btn-sm" id="quizRestartBtn">Rehacer</button>
        </div>
      </div>
    `;

    document.getElementById("quizBookBtn").addEventListener("click", () => {
      openBookingModal(rec.service.id);
    });

    document.getElementById("quizAddKitBtn").addEventListener("click", () => {
      rec.products.forEach((p) => addToCart(p.id, 1));
      openCart();
    });

    document.getElementById("quizRestartBtn").addEventListener("click", () => {
      state.quizStep = 0;
      state.quizAnswers = {};
      renderQuiz();
    });
  }

  /* -------------------- Eventos Globales -------------------- */
  function bindEvents() {
    // Delegación para botones dinámicos
    document.addEventListener("click", (e) => {
      const bookBtn = e.target.closest("[data-book-service]");
      if (bookBtn) {
        openBookingModal(bookBtn.dataset.bookService);
        return;
      }

      const addBtn = e.target.closest("[data-add-cart]");
      if (addBtn) {
        addToCart(addBtn.dataset.addCart, 1);
        return;
      }

      const viewBtn = e.target.closest("[data-view-product]");
      if (viewBtn) {
        openProductDetail(viewBtn.dataset.viewProduct);
        return;
      }

      const minusBtn = e.target.closest("[data-qty-minus]");
      if (minusBtn) {
        updateCartQty(minusBtn.dataset.qtyMinus, -1);
        return;
      }

      const plusBtn = e.target.closest("[data-qty-plus]");
      if (plusBtn) {
        updateCartQty(plusBtn.dataset.qtyPlus, 1);
      }
    });

    // Filtros de productos
    document.querySelectorAll(".filter-pills .pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll(".filter-pills .pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        state.category = pill.dataset.category;
        renderProducts();
      });
    });

    document.getElementById("skinFilter").addEventListener("change", (e) => {
      state.skinType = e.target.value;
      renderProducts();
    });

    document.getElementById("productSearch").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderProducts();
    });

    // Carrito
    document.getElementById("openCartBtn").addEventListener("click", openCart);
    document.getElementById("closeCartBtn").addEventListener("click", closeCart);
    document.getElementById("cartBackdrop").addEventListener("click", closeCart);

    document.getElementById("applyPromoBtn").addEventListener("click", () => {
      const code = document.getElementById("promoInput").value.trim().toUpperCase();
      if (PROMOS[code]) {
        state.promoCode = code;
        renderCart();
        showToast(`Código ${code} aplicado (${PROMOS[code] * 100}% OFF)`);
      } else {
        showToast("Código no válido. Probá con YOKA10");
      }
    });

    document.getElementById("checkoutBtn").addEventListener("click", () => {
      if (!state.cart.length) {
        showToast("Agregá al menos un producto primero");
        return;
      }
      const lines = state.cart.map((entry) => {
        const p = DATA.products.find((item) => item.id === entry.id);
        return `• ${entry.qty}x ${p.name} (${formatCurrency(p.price * entry.qty)})`;
      });
      const totalText = document.getElementById("cartTotal").textContent;
      const msg = encodeURIComponent(
        `Hola YOKA! Quiero pedir mi rutina cosmiátrica:\n${lines.join("\n")}\nTotal estimado: ${totalText}`
      );
      window.open(`https://wa.me/5491155550192?text=${msg}`, "_blank", "noopener");
      showToast("Resumen generado para WhatsApp");
    });

    // Modales de reserva y detalle
    document.getElementById("openBookingHeader").addEventListener("click", () => openBookingModal());
    document.getElementById("openBookingMobile").addEventListener("click", () => {
      document.getElementById("mobileDrawer").hidden = true;
      openBookingModal();
    });
    const mobileBottomBookBtn = document.getElementById("mobileBottomBookBtn");
    if (mobileBottomBookBtn) {
      mobileBottomBookBtn.addEventListener("click", () => openBookingModal());
    }
    document.getElementById("heroBookBtn").addEventListener("click", () => openBookingModal());
    document.getElementById("closeBookingBtn").addEventListener("click", closeBookingModal);
    document.getElementById("bookingModal").addEventListener("click", (e) => {
      if (e.target.id === "bookingModal") closeBookingModal();
    });

    document.getElementById("closeProductModalBtn").addEventListener("click", () => {
      document.getElementById("productModal").hidden = true;
    });
    document.getElementById("productModal").addEventListener("click", (e) => {
      if (e.target.id === "productModal") {
        document.getElementById("productModal").hidden = true;
      }
    });

    document.getElementById("bookingForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const srvId = document.getElementById("bookingService").value;
      const srv = DATA.services.find((s) => s.id === srvId);
      const date = document.getElementById("bookingDate").value;
      const time = document.getElementById("bookingTime").value;
      const name = document.getElementById("bookingName").value.trim();
      closeBookingModal();
      e.target.reset();
      initBookingModal();
      showToast(`¡Gracias ${name}! Solicitud registrada: ${srv.name} el ${date} a las ${time} hs.`);
    });

    // Newsletter
    document.getElementById("newsletterForm").addEventListener("submit", (e) => {
      e.preventDefault();
      e.target.reset();
      showToast("¡Suscripción confirmada! Revisá tu correo para tu cupón YOKA10.");
    });

    // Menú móvil
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");
    mobileBtn.addEventListener("click", () => {
      const nextHidden = !mobileDrawer.hidden;
      mobileDrawer.hidden = nextHidden;
      mobileBtn.setAttribute("aria-expanded", String(!nextHidden));
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.hidden = true;
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Tecla Escape cierra overlays
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCart();
        closeBookingModal();
        document.getElementById("productModal").hidden = true;
      }
    });
  }

  /* -------------------- Scroll Reveal -------------------- */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    items.forEach((el) => observer.observe(el));
  }

  /* -------------------- Inicialización -------------------- */
  function init() {
    renderServices();
    renderProducts();
    renderTestimonials();
    renderCart();
    initBookingModal();
    initComparisonSlider();
    renderQuiz();
    bindEvents();
    initScrollReveal();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
