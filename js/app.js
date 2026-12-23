(() => {
  const WHATSAPP_NUM = "919090022310";
  const STORAGE_CART = "sneha_cart_v2";
  const STORAGE_WISH = "sneha_wish_v2";

  const loadStore = (key) => {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
  };
  const saveStore = (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  };

  let cart = loadStore(STORAGE_CART);
  let wishlist = loadStore(STORAGE_WISH);

  const buildWhatsAppUrl = ({ name, price, color, size, qty }) => {
    const msg = `Hello Sneha Boutique,\nI am interested in this product.\n\nProduct Name: ${name}\nPrice: ${price}\nColor: ${color}\nSize: ${size}\nQuantity: ${qty}\n\nPlease share more details.`;
    return `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(msg)}`;
  };

  // Mobile Nav
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  menuToggle?.addEventListener("click", () => navLinks?.classList.toggle("open"));
  navLinks?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => navLinks.classList.remove("open")));

  // Hero Slider
  const slides = document.querySelectorAll(".hero-slide");
  const dots = document.querySelectorAll(".hero-dot");
  if (slides.length > 1) {
    let slideIdx = 0;
    const setSlide = (idx) => {
      slideIdx = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("active", i === slideIdx));
      dots.forEach((d, i) => d.classList.toggle("active", i === slideIdx));
    };
    dots.forEach((d, i) => d.addEventListener("click", () => setSlide(i)));
    setInterval(() => setSlide(slideIdx + 1), 5000);
  }

  // Back to Top
  const backToTop = document.getElementById("backToTop");
  window.addEventListener("scroll", () => {
    backToTop?.classList.toggle("visible", window.scrollY > 450);
  });
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Share Site
  document.getElementById("shareSiteBtn")?.addEventListener("click", async () => {
    const shareData = {
      title: "Sneha Boutique — Sambalpur",
      text: "Explore sarees, bridal lehengas, suits & jewellery at Sneha Boutique, Balaji Complex, Sambalpur.",
      url: window.location.href
    };
    if (navigator.share) {
      try { await navigator.share(shareData); return; } catch {}
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert("Website link copied! Share it with friends & family.");
    } catch {
      alert("Share this link: " + window.location.href);
    }
  });

  // Badges & Drawers
  const cartCountEl = document.getElementById("cartCount");
  const wishCountEl = document.getElementById("wishCount");
  const cartDrawer = document.getElementById("cartDrawer");
  const wishDrawer = document.getElementById("wishDrawer");

  const updateBadges = () => {
    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    if (cartCountEl) cartCountEl.textContent = totalQty;
    if (wishCountEl) wishCountEl.textContent = wishlist.length;
  };

  const renderCart = () => {
    const body = document.getElementById("cartDrawerBody");
    const waBtn = document.getElementById("cartWhatsappBtn");
    if (!body) return;
    if (!cart.length) {
      body.innerHTML = `<p style="color:var(--brown-muted);text-align:center;margin-top:32px;">Your shopping bag is empty. Add outfits to enquire or reserve on WhatsApp.</p>`;
      if (waBtn) waBtn.href = `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent("Hello Sneha Boutique, I would like to explore your latest collection.")}`;
      return;
    }
    body.innerHTML = cart.map((item, idx) => `
      <div class="drawer-item">
        <img src="${item.img}" alt="${item.name}" loading="lazy" />
        <div style="flex:1">
          <strong style="font-size:.9rem;display:block">${item.name}</strong>
          <small style="color:var(--brown-muted)">${item.color} • ${item.size}</small><br/>
          <small>Qty: ${item.qty}</small>
        </div>
        <button type="button" class="pill" data-remove-cart="${idx}">✕</button>
      </div>
    `).join("");

    body.querySelectorAll("[data-remove-cart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        cart.splice(Number(btn.dataset.removeCart), 1);
        saveStore(STORAGE_CART, cart);
        updateBadges();
        renderCart();
      });
    });

    const summary = cart.map((i) => `• ${i.name} (${i.color}, ${i.size}) x${i.qty}`).join("\n");
    if (waBtn) {
      waBtn.href = `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(`Hello Sneha Boutique,\nI would like to enquire about these items in my bag:\n\n${summary}\n\nPlease share pricing and availability.`)}`;
    }
  };

  const renderWishlist = () => {
    const body = document.getElementById("wishDrawerBody");
    if (!body || !window.SNEHA_PRODUCTS) return;
    const items = window.SNEHA_PRODUCTS.filter((p) => wishlist.includes(p.id));
    if (!items.length) {
      body.innerHTML = `<p style="color:var(--brown-muted);text-align:center;margin-top:32px;">Your wishlist is empty. Tap ♡ on any outfit to save it.</p>`;
      return;
    }
    body.innerHTML = items.map((p) => `
      <div class="drawer-item">
        <img src="${p.images[0]}" alt="${p.name}" loading="lazy" />
        <div style="flex:1">
          <strong style="font-size:.9rem;display:block">${p.name}</strong>
          <small style="color:var(--brown-muted)">${p.subCategory}</small>
        </div>
        <button type="button" class="btn btn-dark btn-sm" data-open-product="${p.id}">View</button>
      </div>
    `).join("");

    body.querySelectorAll("[data-open-product]").forEach((btn) => {
      btn.addEventListener("click", () => {
        wishDrawer.hidden = true;
        openProductModal(btn.dataset.openProduct);
      });
    });
  };

  document.getElementById("openCartBtn")?.addEventListener("click", () => { renderCart(); cartDrawer.hidden = false; });
  document.getElementById("closeCartBtn")?.addEventListener("click", () => { cartDrawer.hidden = true; });
  cartDrawer?.addEventListener("click", (e) => { if (e.target === cartDrawer) cartDrawer.hidden = true; });

  document.getElementById("openWishBtn")?.addEventListener("click", () => { renderWishlist(); wishDrawer.hidden = false; });
  document.getElementById("closeWishBtn")?.addEventListener("click", () => { wishDrawer.hidden = true; });
  wishDrawer?.addEventListener("click", (e) => { if (e.target === wishDrawer) wishDrawer.hidden = true; });

  // Product Cards & Catalog
  const createProductCard = (p) => {
    const isWished = wishlist.includes(p.id);
    const el = document.createElement("article");
    el.className = "product-card";
    el.dataset.id = p.id;
    el.dataset.selectedColor = p.colors[0].name;
    el.dataset.selectedSize = p.sizes[0];

    el.innerHTML = `
      <div class="product-media">
        <span class="product-tag">${p.subCategory}</span>
        <button type="button" class="wishlist-btn ${isWished ? "active" : ""}" aria-label="Save to Wishlist">${isWished ? "♥" : "♡"}</button>
        <img src="${p.images[0]}" alt="${p.name} at Sneha Boutique Sambalpur" loading="lazy" />
      </div>
      <div class="product-body">
        <span class="product-cat">${p.category}</span>
        <h3>${p.name}</h3>
        <div class="product-price">${p.price}</div>
        <div class="swatch-row" aria-label="Available Colors">
          ${p.colors.map((c, idx) => `<button type="button" class="swatch ${idx === 0 ? "active" : ""}" style="background:${c.hex}" title="${c.name}" data-color="${c.name}"></button>`).join("")}
        </div>
        <div class="size-row" aria-label="Available Sizes">
          ${p.sizes.map((s, idx) => `<button type="button" class="size-chip ${idx === 0 ? "active" : ""}" data-size="${s}">${s}</button>`).join("")}
        </div>
        <div class="product-actions">
          <button type="button" class="btn btn-dark btn-sm" data-view-id="${p.id}">View Product</button>
          <a href="${buildWhatsAppUrl({ name: p.name, price: p.price, color: p.colors[0].name, size: p.sizes[0], qty: 1 })}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm" data-wa-link>WhatsApp</a>
        </div>
      </div>
    `;

    const waAnchor = el.querySelector("[data-wa-link]");
    const syncWa = () => {
      waAnchor.href = buildWhatsAppUrl({
        name: p.name,
        price: p.price,
        color: el.dataset.selectedColor,
        size: el.dataset.selectedSize,
        qty: 1
      });
    };

    el.querySelectorAll(".swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        el.querySelectorAll(".swatch").forEach((x) => x.classList.remove("active"));
        sw.classList.add("active");
        el.dataset.selectedColor = sw.dataset.color;
        syncWa();
      });
    });

    el.querySelectorAll(".size-chip").forEach((sz) => {
      sz.addEventListener("click", () => {
        el.querySelectorAll(".size-chip").forEach((x) => x.classList.remove("active"));
        sz.classList.add("active");
        el.dataset.selectedSize = sz.dataset.size;
        syncWa();
      });
    });

    el.querySelector(".wishlist-btn").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      if (wishlist.includes(p.id)) {
        wishlist = wishlist.filter((id) => id !== p.id);
        btn.classList.remove("active");
        btn.textContent = "♡";
      } else {
        wishlist.push(p.id);
        btn.classList.add("active");
        btn.textContent = "♥";
      }
      saveStore(STORAGE_WISH, wishlist);
      updateBadges();
    });

    el.querySelector("[data-view-id]").addEventListener("click", () => openProductModal(p.id));
    return el;
  };

  // Populate Homepage Product Grids
  if (window.SNEHA_PRODUCTS) {
    document.querySelectorAll("[data-product-section]").forEach((grid) => {
      const sec = grid.dataset.productSection;
      const items = sec === "all"
        ? window.SNEHA_PRODUCTS
        : window.SNEHA_PRODUCTS.filter((p) => p.section.includes(sec));
      grid.innerHTML = "";
      items.forEach((p) => grid.appendChild(createProductCard(p)));
    });

    // Search + Category Filter for Catalog
    const catalogGrid = document.getElementById("catalogGrid");
    const searchInput = document.getElementById("productSearch");
    const catPills = document.querySelectorAll("#catalogFilters .pill");
    let activeCat = "all";

    const renderCatalog = () => {
      if (!catalogGrid) return;
      const q = (searchInput?.value || "").trim().toLowerCase();
      const filtered = window.SNEHA_PRODUCTS.filter((p) => {
        const matchCat = activeCat === "all" || p.category === activeCat;
        const matchQ = !q || p.name.toLowerCase().includes(q) || p.subCategory.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
        return matchCat && matchQ;
      });
      catalogGrid.innerHTML = "";
      if (!filtered.length) {
        catalogGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--brown-muted)">No matching outfits found. Try another search or message us on WhatsApp.</p>`;
        return;
      }
      filtered.forEach((p) => catalogGrid.appendChild(createProductCard(p)));
    };

    searchInput?.addEventListener("input", renderCatalog);
    catPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        catPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        activeCat = pill.dataset.cat;
        renderCatalog();
      });
    });
    renderCatalog();
  }

  // Product Detail Modal
  const pModal = document.getElementById("productModal");
  const zoomWrap = document.getElementById("modalZoomWrap");
  const modalMainImg = document.getElementById("modalMainImg");
  let activeProduct = null;

  function openProductModal(productId) {
    if (!pModal || !window.SNEHA_PRODUCTS) return;
    const p = window.SNEHA_PRODUCTS.find((x) => x.id === productId);
    if (!p) return;
    activeProduct = p;

    zoomWrap?.classList.remove("zoomed");
    modalMainImg.src = p.images[0];
    modalMainImg.alt = p.name;
    document.getElementById("pmCategory").textContent = `${p.category} • ${p.subCategory}`;
    document.getElementById("pmTitle").textContent = p.name;
    document.getElementById("pmPrice").textContent = p.price;
    document.getElementById("pmDesc").textContent = p.description;

    const thumbRow = document.getElementById("pmThumbs");
    thumbRow.innerHTML = p.images.map((src, i) => `
      <button type="button" class="thumb-btn ${i === 0 ? "active" : ""}">
        <img src="${src}" alt="${p.name} view ${i + 1}" />
      </button>
    `).join("");
    thumbRow.querySelectorAll(".thumb-btn").forEach((btn, i) => {
      btn.addEventListener("click", () => {
        thumbRow.querySelectorAll(".thumb-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        modalMainImg.src = p.images[i];
      });
    });

    const colorSel = document.getElementById("pmColorSelect");
    colorSel.innerHTML = p.colors.map((c) => `<option value="${c.name}">${c.name}</option>`).join("");
    const sizeSel = document.getElementById("pmSizeSelect");
    sizeSel.innerHTML = p.sizes.map((s) => `<option value="${s}">${s}</option>`).join("");
    const qtyInput = document.getElementById("pmQtyInput");
    qtyInput.value = "1";

    const syncModalWa = () => {
      document.getElementById("pmWhatsappBtn").href = buildWhatsAppUrl({
        name: p.name,
        price: p.price,
        color: colorSel.value,
        size: sizeSel.value,
        qty: qtyInput.value || 1
      });
    };
    colorSel.onchange = syncModalWa;
    sizeSel.onchange = syncModalWa;
    qtyInput.oninput = syncModalWa;
    syncModalWa();

    // Similar Products
    const similarEl = document.getElementById("pmSimilar");
    const sims = window.SNEHA_PRODUCTS.filter((x) => x.id !== p.id).slice(0, 3);
    similarEl.innerHTML = sims.map((s) => `
      <button type="button" class="similar-item" data-sim-id="${s.id}">
        <img src="${s.images[0]}" alt="${s.name}" />
        <span>${s.name}</span>
      </button>
    `).join("");
    similarEl.querySelectorAll("[data-sim-id]").forEach((btn) => {
      btn.addEventListener("click", () => openProductModal(btn.dataset.simId));
    });

    pModal.hidden = false;
  }

  zoomWrap?.addEventListener("click", () => zoomWrap.classList.toggle("zoomed"));
  document.getElementById("closeProductModal")?.addEventListener("click", () => { pModal.hidden = true; });
  pModal?.addEventListener("click", (e) => { if (e.target === pModal) pModal.hidden = true; });

  document.getElementById("pmAddBagBtn")?.addEventListener("click", () => {
    if (!activeProduct) return;
    const color = document.getElementById("pmColorSelect").value;
    const size = document.getElementById("pmSizeSelect").value;
    const qty = Math.max(1, Number(document.getElementById("pmQtyInput").value || 1));
    const existing = cart.find((i) => i.id === activeProduct.id && i.color === color && i.size === size);
    if (existing) existing.qty += qty;
    else cart.push({ id: activeProduct.id, name: activeProduct.name, img: activeProduct.images[0], color, size, qty });
    saveStore(STORAGE_CART, cart);
    updateBadges();
    pModal.hidden = true;
    renderCart();
    cartDrawer.hidden = false;
  });

  // Gallery Page & Lightbox
  const galleryGrid = document.getElementById("galleryGrid");
  const lightbox = document.getElementById("lightboxModal");
  if (galleryGrid && window.SNEHA_GALLERY) {
    let activeGalCat = "all";
    let filteredGal = [...window.SNEHA_GALLERY];
    let lbIndex = 0;

    const openLb = (idx) => {
      lbIndex = (idx + filteredGal.length) % filteredGal.length;
      const item = filteredGal[lbIndex];
      document.getElementById("lbImg").src = item.src;
      document.getElementById("lbCaption").textContent = `${item.title} — ${item.category}`;
      lightbox.hidden = false;
    };

    const renderGallery = () => {
      filteredGal = activeGalCat === "all"
        ? window.SNEHA_GALLERY
        : window.SNEHA_GALLERY.filter((g) => g.category === activeGalCat);
      galleryGrid.innerHTML = filteredGal.map((g, idx) => `
        <div class="gallery-card" data-lb-idx="${idx}">
          <img src="${g.src}" alt="${g.title}" loading="lazy" />
          <div class="gallery-card-cap"><strong>${g.title}</strong><br/><small>${g.category}</small></div>
        </div>
      `).join("");
      galleryGrid.querySelectorAll("[data-lb-idx]").forEach((card) => {
        card.addEventListener("click", () => openLb(Number(card.dataset.lbIdx)));
      });
    };

    document.querySelectorAll("#galleryFilters .pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll("#galleryFilters .pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        activeGalCat = pill.dataset.galCat;
        renderGallery();
      });
    });

    document.getElementById("lbPrev")?.addEventListener("click", () => openLb(lbIndex - 1));
    document.getElementById("lbNext")?.addEventListener("click", () => openLb(lbIndex + 1));
    document.getElementById("lbClose")?.addEventListener("click", () => { lightbox.hidden = true; });
    lightbox?.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.hidden = true; });
    renderGallery();
  }

  // Enquiry / Contact Forms (Routes to WhatsApp for static GitHub Pages)
  document.querySelectorAll("[data-wa-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const lines = [];
      for (const [k, v] of data.entries()) {
        if (String(v).trim()) lines.push(`${k}: ${String(v).trim()}`);
      }
      const msg = `Hello Sneha Boutique Sambalpur,\n*Website Enquiry*\n${lines.join("\n")}`;
      const url = `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(msg)}`;
      const out = form.parentElement.querySelector("[data-form-status]");
      if (out) {
        out.innerHTML = `Enquiry prepared! <a href="${url}" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:700">Click here if WhatsApp did not open automatically</a>.`;
        out.hidden = false;
      }
      window.open(url, "_blank", "noopener");
    });
  });

  updateBadges();
})();
