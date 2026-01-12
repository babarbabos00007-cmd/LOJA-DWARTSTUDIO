// ========================================================================
// DW ART STUDIO - CART
// ------------------------------------------------------------------------
// - Adicionar produtos a partir dos cards (.product-card)
// - Atualizar quantidades, total e badge no header
// - Persistir carrinho em localStorage (simulação de backend)
// - Preparado para futura integração com API / checkout
// ========================================================================

(function () {
  const CART_STORAGE_KEY = "dw_art_studio_cart_v1";

  const siteWrapper = document.querySelector(".site-wrapper");
  const cartItemsContainer = document.querySelector("[data-cart-items]");
  const cartEmptyState = document.querySelector("[data-cart-empty]");
  const cartTotalElement = document.querySelector("[data-cart-total]");
  const cartCountBadge = document.querySelector(".cart-count");
  const checkoutButton = document.querySelector("[data-checkout]");

  if (!siteWrapper || !cartItemsContainer || !cartTotalElement) return;

  // ---------------------------------------------------------------------
  // UTILIDADES
  // ---------------------------------------------------------------------

  function formatCurrencyBRL(value) {
    return Number(value).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function loadCartFromStorage() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch (e) {
      console.warn("Erro ao ler carrinho do localStorage", e);
      return [];
    }
  }

  function saveCartToStorage(cart) {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.warn("Erro ao salvar carrinho no localStorage", e);
    }
  }

  // Estado do carrinho em memória
  let cart = loadCartFromStorage();

  // ---------------------------------------------------------------------
  // RENDERIZAÇÃO
  // ---------------------------------------------------------------------

  function renderCart() {
    cartItemsContainer.innerHTML = "";

    if (!cart.length) {
      cartEmptyState && (cartEmptyState.style.display = "block");
      cartTotalElement.textContent = formatCurrencyBRL(0);
      if (cartCountBadge) {
        cartCountBadge.textContent = "0";
      }
      return;
    }

    cartEmptyState && (cartEmptyState.style.display = "none");

    let total = 0;
    let totalItems = 0;

    cart.forEach((item) => {
      const subtotal = item.price * item.quantity;
      total += subtotal;
      totalItems += item.quantity;

      const li = document.createElement("li");
      li.className = "cart-item";
      li.dataset.productId = item.id;

      li.innerHTML = `
        <div class="cart-item-info">
          <span class="cart-item-name">${item.name}</span>
          <span class="cart-item-category">${item.category}</span>
          <span class="cart-item-price">${formatCurrencyBRL(item.price)}</span>
        </div>
        <div class="cart-item-actions">
          <div class="cart-item-qty">
            <button class="qty-btn" type="button" data-action="decrease">-</button>
            <input type="number" class="qty-input" value="${item.quantity}" min="1" />
            <button class="qty-btn" type="button" data-action="increase">+</button>
          </div>
          <button class="form-link" type="button" data-action="remove">Remover</button>
        </div>
      `;

      cartItemsContainer.appendChild(li);
    });

    cartTotalElement.textContent = formatCurrencyBRL(total);

    if (cartCountBadge) {
      cartCountBadge.textContent = String(totalItems);
    }
  }

  // ---------------------------------------------------------------------
  // MANIPULAÇÃO DE ITENS
  // ---------------------------------------------------------------------

  function findCartItemIndex(productId) {
    return cart.findIndex((item) => item.id === productId);
  }

  function addToCartFromCard(card) {
    if (!card) return;

    const id = card.dataset.productId;
    if (!id) return;

    const nameEl = card.querySelector(".product-name");
    const categoryEl = card.querySelector(".product-category");
    const priceAttr = card.dataset.price;
    const priceText = card.querySelector(".product-price")
      ? card.querySelector(".product-price").textContent
      : "";

    // preço: tenta pegar do data-price, se não, extrai do texto
    let price = 0;
    if (priceAttr) {
      price = Number(priceAttr);
    } else if (priceText) {
      const numeric = priceText
        .replace("R$", "")
        .replace(/\./g, "")
        .replace(",", ".")
        .trim();
      price = Number(numeric);
    }

    const existingIndex = findCartItemIndex(id);

    if (existingIndex > -1) {
      cart[existingIndex].quantity += 1;
    } else {
      cart.push({
        id,
        name: nameEl ? nameEl.textContent.trim() : "Produto",
        category: categoryEl ? categoryEl.textContent.trim() : "",
        price: isNaN(price) ? 0 : price,
        quantity: 1
      });
    }

    saveCartToStorage(cart);
    renderCart();
  }

  function updateItemQuantity(productId, newQty) {
    const index = findCartItemIndex(productId);
    if (index === -1) return;

    const qty = Math.max(1, newQty || 1);
    cart[index].quantity = qty;
    saveCartToStorage(cart);
    renderCart();
  }

  function removeItem(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCartToStorage(cart);
    renderCart();
  }

  // ---------------------------------------------------------------------
  // EVENTOS: ADICIONAR A PARTIR DOS CARDS
  // ---------------------------------------------------------------------

  document.addEventListener("click", function (event) {
    const addBtn = event.target.closest("[data-action='add-to-cart']");
    if (addBtn) {
      const card = addBtn.closest(".product-card");
      addToCartFromCard(card);
    }
  });

  // ---------------------------------------------------------------------
  // EVENTOS: INTERAÇÃO DENTRO DO CARRINHO
  // ---------------------------------------------------------------------

  cartItemsContainer.addEventListener("click", function (event) {
    const target = event.target;
    const cartItem = target.closest(".cart-item");
    if (!cartItem) return;

    const productId = cartItem.dataset.productId;
    if (!productId) return;

    // Remover
    if (target.matches("[data-action='remove']")) {
      removeItem(productId);
      return;
    }

    // Aumentar / diminuir quantidade
    if (target.matches(".qty-btn")) {
      const action = target.dataset.action;
      const input = cartItem.querySelector(".qty-input");
      if (!input) return;

      let current = Number(input.value || "1");
      if (action === "increase") current += 1;
      if (action === "decrease") current = Math.max(1, current - 1);

      input.value = String(current);
      updateItemQuantity(productId, current);
    }
  });

  // Alteração manual no input de quantidade
  cartItemsContainer.addEventListener("change", function (event) {
    const input = event.target;
    if (!input.classList.contains("qty-input")) return;

    const cartItem = input.closest(".cart-item");
    if (!cartItem) return;

    const productId = cartItem.dataset.productId;
    if (!productId) return;

    const newQty = Number(input.value || "1");
    updateItemQuantity(productId, newQty);
  });

  // ---------------------------------------------------------------------
  // CHECKOUT (placeholder de integração futura)
  // ---------------------------------------------------------------------

  if (checkoutButton) {
    checkoutButton.addEventListener("click", function () {
      // Aqui, no futuro, você pode redirecionar para /checkout
      // ou enviar o carrinho para a API na Hostinger.
      console.log("Carrinho para checkout:", cart);
      alert(
        "Fluxo de checkout será integrado em breve. O carrinho já está preparado para envio ao backend."
      );
    });
  }

  // ---------------------------------------------------------------------
  // INICIALIZAÇÃO
  // ---------------------------------------------------------------------

  renderCart();
})();
