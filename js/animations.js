// ========================================================================
// DW ART STUDIO - ANIMATIONS & INTERACTIONS SUAVES
// ------------------------------------------------------------------------
// - Scroll suave para âncoras internas
// - Animação de entrada dos elementos em viewport (fade/slide)
// - Micro interações em cards (classe .is-hovered opcional)
// ========================================================================

(function () {
  // ---------------------------------------------------------------------
  // SCROLL SUAVE PARA LINKS ÂNCORA
  // ---------------------------------------------------------------------

  document.addEventListener("click", function (event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const href = link.getAttribute("href");
    if (!href || href === "#") return;

    const targetEl = document.querySelector(href);
    if (!targetEl) return;

    event.preventDefault();

    const header = document.querySelector(".main-header");
    const headerHeight = header ? header.offsetHeight : 0;
    const rect = targetEl.getBoundingClientRect();
    const offsetTop = rect.top + window.pageYOffset - headerHeight - 16;

    window.scrollTo({
      top: offsetTop,
      behavior: "smooth"
    });
  });

  // ---------------------------------------------------------------------
  // ANIMAÇÕES ON-SCROLL (IntersectionObserver)
  // ---------------------------------------------------------------------

  const animatedSelectors = [
    ".hero-content",
    ".hero-image",
    ".highlight-card",
    ".product-card",
    ".category-card",
    ".about-hero-text",
    ".about-hero-image",
    ".about-story-text",
    ".about-story-card",
    ".about-concept-item",
    ".about-process-text",
    ".about-process-image",
    ".about-cta-box",
    ".form-card"
  ];

  const elementsToAnimate = document.querySelectorAll(animatedSelectors.join(","));

  if ("IntersectionObserver" in window && elementsToAnimate.length) {
    elementsToAnimate.forEach((el) => {
      el.classList.add("will-animate");
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15
      }
    );

    elementsToAnimate.forEach((el) => observer.observe(el));
  }

  // ---------------------------------------------------------------------
  // CLASSES BASE PARA ANIMAÇÃO (dependem de CSS em home.css/forms.css)
  // ---------------------------------------------------------------------
  // Sugestão para o CSS (garanta algo assim em home.css/forms.css):
  //
  // .will-animate {
  //   opacity: 0;
  //   transform: translateY(18px);
  //   transition:
  //     opacity var(--transition-slow),
  //     transform var(--transition-slow);
  // }
  //
  // .will-animate.is-visible {
  //   opacity: 1;
  //   transform: translateY(0);
  // }

  // ---------------------------------------------------------------------
  // MICRO INTERAÇÕES EM CARDS (opcional)
  // ---------------------------------------------------------------------

  document.addEventListener("mouseover", function (event) {
    const card = event.target.closest(".product-card, .highlight-card, .category-card");
    if (!card) return;
    card.classList.add("is-hovered");
  });

  document.addEventListener("mouseout", function (event) {
    const card = event.target.closest(".product-card, .highlight-card, .category-card");
    if (!card) return;
    card.classList.remove("is-hovered");
  });
})();
