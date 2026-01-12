// ========================================================================
// DW ART STUDIO - SEARCH & FILTER (NOME DO PRODUTO)
// ------------------------------------------------------------------------
// - Campo de busca no header
// - Campo de busca na página de produtos
// - Filtra cards .product-card pelo nome (h2.product-name)
// - Mantém contagem de produtos encontrados
// ========================================================================

(function () {
  // Seletores comuns
  const headerSearchInput = document.getElementById("header-search");
  const pageSearchInput = document.querySelector("[data-products-search]");
  const productsGrid = document.querySelector("[data-products-grid]");
  const productsCount = document.querySelector("[data-products-count]");

  // Filtros adicionais (categoria, ordenação, preço) – só se existirem na página
  const categoryRadios = document.querySelectorAll("[data-filter-category]");
  const sortSelect = document.querySelector("[data-sort-select]");
  const priceMinInput = document.querySelector("[data-price-min]");
  const priceMaxInput = document.querySelector("[data-price-max]");
  const priceApplyBtn = document.querySelector("[data-price-apply]");
  const filtersClearBtn = document.querySelector("[data-filters-clear]");

  if (!productsGrid) {
    // Nada para filtrar nesta página (por exemplo, index/sobre/login)
    // Ainda assim, deixa a busca do header funcionando como navegação futura se quiser.
    return;
  }

  const productCards = Array.from(
    productsGrid.querySelectorAll(".product-card")
  );

  // Pré-calcula dados de cada produto para filtros
  const productsData = productCards.map((card) => {
    const nameEl = card.querySelector(".product-name");
    const name = nameEl ? nameEl.textContent.trim() : "";
    const category = card.dataset.category || "";
    const price = Number(card.dataset.price || "0");

    return {
      card,
      name,
      nameLower: name.toLowerCase(),
      category,
      price
    };
  });

  // ---------------------------------------------------------------------
  // FUNÇÕES AUXILIARES
  // ---------------------------------------------------------------------

  function getCurrentSearchTerm() {
    const pageTerm = pageSearchInput
      ? pageSearchInput.value.trim().toLowerCase()
      : "";
    const headerTerm = headerSearchInput
      ? headerSearchInput.value.trim().toLowerCase()
      : "";

    // Preferir busca da página de produtos; se vazia, usar do header
    return pageTerm || headerTerm;
  }

  function getCurrentCategory() {
    const checked = Array.from(categoryRadios).find((radio) => radio.checked);
    if (!checked) return "todas";
    return checked.value || "todas";
  }

  function getCurrentPriceRange() {
    const min = priceMinInput && priceMinInput.value
      ? Number(priceMinInput.value)
      : null;
    const max = priceMaxInput && priceMaxInput.value
      ? Number(priceMaxInput.value)
      : null;
    return { min, max };
  }

  function getCurrentSort() {
    return sortSelect ? sortSelect.value : "az";
  }

  // ---------------------------------------------------------------------
  // APLICA FILTROS + BUSCA
  // ---------------------------------------------------------------------

  function applyFilters() {
    const term = getCurrentSearchTerm();
    const category = getCurrentCategory();
    const { min, max } = getCurrentPriceRange();
    const sort = getCurrentSort();

    // 1) Filtragem
    let visibleProducts = [];

    productsData.forEach((product) => {
      let matchesSearch = true;
      let matchesCategory = true;
      let matchesPrice = true;

      // Busca por nome
      if (term) {
        matchesSearch = product.nameLower.includes(term);
      }

      // Categoria
      if (category && category !== "todas") {
        matchesCategory =
          product.category.toLowerCase() === category.toLowerCase();
      }

      // Preço
      if (min !== null && product.price < min) {
        matchesPrice = false;
      }
      if (max !== null && product.price > max) {
        matchesPrice = false;
      }

      const isVisible = matchesSearch && matchesCategory && matchesPrice;
      product.card.style.display = isVisible ? "" : "none";

      if (isVisible) {
        visibleProducts.push(product);
      }
    });

    // 2) Ordenação (apenas os visíveis)
    if (sort && visibleProducts.length > 1) {
      visibleProducts.sort((a, b) => {
        if (sort === "az" || sort === "za") {
          const comp = a.name.localeCompare(b.name, "pt-BR", {
            sensitivity: "base"
          });
          return sort === "az" ? comp : -comp;
        }

        if (sort === "preco-crescente") {
          return a.price - b.price;
        }

        if (sort === "preco-decrescente") {
          return b.price - a.price;
        }

        return 0;
      });

      // Reordenar DOM conforme array ordenado
      visibleProducts.forEach((product) => {
        productsGrid.appendChild(product.card);
      });
    }

    // 3) Atualiza contagem
    if (productsCount) {
      productsCount.textContent = String(visibleProducts.length);
    }
  }

  // ---------------------------------------------------------------------
  // EVENTOS – BUSCA E FILTROS
  // ---------------------------------------------------------------------

  // Busca do header: sincroniza com busca da página, se existir
  if (headerSearchInput) {
    headerSearchInput.addEventListener("input", function () {
      if (pageSearchInput && !pageSearchInput.matches(":focus")) {
        pageSearchInput.value = headerSearchInput.value;
      }
      applyFilters();
    });
  }

  // Busca local na página de produtos
  if (pageSearchInput) {
    pageSearchInput.addEventListener("input", function () {
      applyFilters();
    });
  }

  // Categoria
  if (categoryRadios.length > 0) {
    categoryRadios.forEach((radio) => {
      radio.addEventListener("change", function () {
        applyFilters();
      });
    });
  }

  // Ordenação
  if (sortSelect) {
    sortSelect.addEventListener("change", function () {
      applyFilters();
    });
  }

  // Faixa de preço
  if (priceApplyBtn) {
    priceApplyBtn.addEventListener("click", function () {
      applyFilters();
    });
  }

  // Botão limpar filtros
  if (filtersClearBtn) {
    filtersClearBtn.addEventListener("click", function () {
      // reset categoria
      if (categoryRadios.length > 0) {
        const allOption = Array.from(categoryRadios).find(
          (r) => r.value === "todas"
        );
        if (allOption) {
          allOption.checked = true;
        }
      }

      // reset preço
      if (priceMinInput) priceMinInput.value = "";
      if (priceMaxInput) priceMaxInput.value = "";

      // reset ordenação
      if (sortSelect) sortSelect.value = "az";

      applyFilters();
    });
  }

  // ---------------------------------------------------------------------
  // INICIALIZAÇÃO
  // ---------------------------------------------------------------------

  // Define contagem inicial e aplica quaisquer filtros vindos via URL (?categoria=)
  function initFromURL() {
    const params = new URLSearchParams(window.location.search);
    const categoriaParam = params.get("categoria");

    if (categoriaParam && categoryRadios.length > 0) {
      const match = Array.from(categoryRadios).find(
        (r) =>
          r.value.toLowerCase() === categoriaParam.toLowerCase() ||
          r.nextElementSibling?.textContent
            .toLowerCase()
            .includes(categoriaParam.toLowerCase())
      );
      if (match) {
        match.checked = true;
      }
    }
  }

  initFromURL();
  applyFilters();
})();
