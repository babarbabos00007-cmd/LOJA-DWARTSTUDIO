// ========================================================================
// DW ART STUDIO - MENU & HEADER INTERACTIONS
// ------------------------------------------------------------------------
// - Toggle do menu mobile (hambúrguer)
// - Controle de aria-expanded para acessibilidade
// - Fechamento ao clicar em links / overlay
// - Integração básica com carrinho (classe .cart-open já usada no CSS)
// ========================================================================

(function () {
  const body = document.body;
  const siteWrapper = document.querySelector(".site-wrapper");
  const header = document.querySelector(".main-header");
  const nav = document.querySelector(".main-nav");
  const menuToggle = document.querySelector(".menu-toggle");
  const overlay = document.querySelector("[data-overlay]");
  const cartSidebar = document.querySelector("[data-cart-sidebar]");
  const cartToggleBtn = document.querySelector("[data-cart-toggle]");
  const cartCloseBtn = document.querySelector("[data-cart-close]");

  if (!header || !nav || !siteWrapper) return;

  // ---------------------------------------------------------------------
  // MENU MOBILE
  // ---------------------------------------------------------------------

  const MOBILE_BREAKPOINT = 768;

  function isMobile() {
    return window.innerWidth <= MOBILE_BREAKPOINT;
  }

  function openMenu() {
    header.classList.add("is-open");
    body.classList.add("menu-open");
    nav.setAttribute("data-open", "true");
    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "true");
    }
    if (overlay && !siteWrapper.classList.contains("cart-open")) {
      overlay.style.display = "block";
      requestAnimationFrame(() => {
        overlay.style.opacity = "1";
        overlay.style.visibility = "visible";
      });
    }
  }

  function closeMenu() {
    header.classList.remove("is-open");
    body.classList.remove("menu-open");
    nav.setAttribute("data-open", "false");
    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "false");
    }
    if (overlay && !siteWrapper.classList.contains("cart-open")) {
      overlay.style.opacity = "0";
      overlay.style.visibility = "hidden";
      setTimeout(() => {
        if (
          !siteWrapper.classList.contains("cart-open") &&
          !body.classList.contains("menu-open")
        ) {
          overlay.style.display = "none";
        }
      }, 220);
    }
  }

  function toggleMenu() {
    if (!isMobile()) return;
    const isOpen = body.classList.contains("menu-open");
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      toggleMenu();
    });
  }

  // Fecha menu ao clicar em qualquer link de navegação (mobile)
  nav.addEventListener("click", function (event) {
    const target = event.target;
    if (!isMobile()) return;
    if (target.closest(".nav-link")) {
      closeMenu();
    }
  });

  // Fecha menu com tecla ESC
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (body.classList.contains("menu-open")) {
        closeMenu();
      }
    }
  });

  // Fecha menu automaticamente se voltar para desktop ao redimensionar
  window.addEventListener("resize", function () {
    if (!isMobile() && body.classList.contains("menu-open")) {
      closeMenu();
    }
  });

  // ---------------------------------------------------------------------
  // CARRINHO LATERAL
  // ---------------------------------------------------------------------

  function openCart() {
    if (!cartSidebar) return;
    siteWrapper.classList.add("cart-open");
    body.classList.add("cart-open");
    if (overlay) {
      overlay.style.display = "block";
      requestAnimationFrame(() => {
        overlay.style.opacity = "1";
        overlay.style.visibility = "visible";
      });
    }
  }

  function closeCart() {
    if (!cartSidebar) return;
    siteWrapper.classList.remove("cart-open");
    body.classList.remove("cart-open");
    if (overlay && !body.classList.contains("menu-open")) {
      overlay.style.opacity = "0";
      overlay.style.visibility = "hidden";
      setTimeout(() => {
        if (
          !siteWrapper.classList.contains("cart-open") &&
          !body.classList.contains("menu-open")
        ) {
          overlay.style.display = "none";
        }
      }, 220);
    }
  }

  function toggleCart() {
    const isOpen = siteWrapper.classList.contains("cart-open");
    if (isOpen) {
      closeCart();
    } else {
      openCart();
    }
  }

  if (cartToggleBtn) {
    cartToggleBtn.addEventListener("click", function () {
      toggleCart();
    });
  }

  if (cartCloseBtn) {
    cartCloseBtn.addEventListener("click", function () {
      closeCart();
    });
  }

  // Fecha carrinho ou menu ao clicar no overlay
  if (overlay) {
    overlay.addEventListener("click", function () {
      if (body.classList.contains("menu-open")) {
        closeMenu();
      }
      if (siteWrapper.classList.contains("cart-open")) {
        closeCart();
      }
    });
  }

  // Fecha carrinho com ESC
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (siteWrapper.classList.contains("cart-open")) {
        closeCart();
      }
    }
  });
})();
