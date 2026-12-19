document.addEventListener("DOMContentLoaded", () => {
  // Mobile menu toggle
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  // Collection Filter Pills
  const filterPills = document.querySelectorAll("#collectionFilters .pill");
  const dressCards = document.querySelectorAll(".dress-card-3d");

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      const filter = pill.dataset.filter;
      dressCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.style.display = match ? "block" : "none";
      });
    });
  });

  // Interactive 3D Mouse Tilt on Dress Cards
  dressCards.forEach((card) => {
    const inner = card.querySelector(".card-3d-inner");
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      inner.style.transform = `rotateX(${-y * 14}deg) rotateY(${x * 18}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      inner.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  });

  // Shopping Bag State
  const bag = [];
  const bagCount = document.getElementById("bagCount");
  const bagBackdrop = document.getElementById("bagBackdrop");
  const openBagBtn = document.getElementById("openBagBtn");
  const closeBagBtn = document.getElementById("closeBagBtn");
  const bagItemsEl = document.getElementById("bagItems");
  const bagTotalEl = document.getElementById("bagTotal");
  const bagWhatsappBtn = document.getElementById("bagWhatsappBtn");

  function renderBag() {
    const totalCount = bag.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
    bagCount.textContent = totalCount;
    bagTotalEl.textContent = `₹${totalPrice.toLocaleString("en-IN")}`;

    if (bag.length === 0) {
      bagItemsEl.innerHTML = `<p class="bag-empty">Your bag is empty. Add sarees, lehengas, or gowns from the 3D Dress Studio!</p>`;
      bagWhatsappBtn.href = `https://wa.me/919090022310?text=${encodeURIComponent("Hello Sneha Boutique Sambalpur, I would like to shop for ethnic wear.")}`;
      return;
    }

    bagItemsEl.innerHTML = bag
      .map(
        (item, idx) => `
        <div class="bag-item">
          <img src="${item.img}" alt="${item.title}" />
          <div class="bag-item-info">
            <h4>${item.title}</h4>
            <span>₹${item.price.toLocaleString("en-IN")}</span>
          </div>
          <div class="bag-qty">
            <button type="button" data-idx="${idx}" data-delta="-1">-</button>
            <span>${item.qty}</span>
            <button type="button" data-idx="${idx}" data-delta="1">+</button>
          </div>
        </div>`
      )
      .join("");

    bagItemsEl.querySelectorAll("button[data-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        const delta = Number(btn.dataset.delta);
        bag[idx].qty += delta;
        if (bag[idx].qty <= 0) bag.splice(idx, 1);
        renderBag();
      });
    });

    const lines = bag.map((i) => `• ${i.title} (x${i.qty}) - ₹${(i.price * i.qty).toLocaleString("en-IN")}`);
    const waMsg = `Hello Sneha Boutique Sambalpur,\nI would like to order / reserve:\n${lines.join("\n")}\nEstimated Total: ₹${totalPrice.toLocaleString("en-IN")}`;
    bagWhatsappBtn.href = `https://wa.me/919090022310?text=${encodeURIComponent(waMsg)}`;
  }

  function addCardToBag(card) {
    const id = card.dataset.id;
    const title = card.dataset.title;
    const price = Number(card.dataset.price);
    const img = card.querySelector(".dress-3d-img").getAttribute("src");
    const existing = bag.find((i) => i.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      bag.push({ id, title, price, img, qty: 1 });
    }
    renderBag();
    bagBackdrop.hidden = false;
  }

  document.querySelectorAll(".btn-add-bag").forEach((btn) => {
    btn.addEventListener("click", () => addCardToBag(btn.closest(".dress-card-3d")));
  });

  openBagBtn?.addEventListener("click", () => {
    bagBackdrop.hidden = false;
  });
  closeBagBtn?.addEventListener("click", () => {
    bagBackdrop.hidden = true;
  });
  bagBackdrop?.addEventListener("click", (e) => {
    if (e.target === bagBackdrop) bagBackdrop.hidden = true;
  });

  // 3D Dress Inspector Modal
  const modal = document.getElementById("dressModal");
  const closeModal = document.getElementById("closeModal");
  const modalImg = document.getElementById("modalImg");
  const modalTitle = document.getElementById("modalTitle");
  const modalPrice = document.getElementById("modalPrice");
  const modalFabric = document.getElementById("modalFabric");
  const modalAvail = document.getElementById("modalAvail");
  const modalViewport = document.getElementById("modalViewport");
  const rotateLeftBtn = document.getElementById("rotateLeftBtn");
  const rotateRightBtn = document.getElementById("rotateRightBtn");
  const rotateResetBtn = document.getElementById("rotateResetBtn");
  const modalApplyBtn = document.getElementById("modalApplyBtn");
  const modalAddBagBtn = document.getElementById("modalAddBagBtn");

  let activeCard = null;
  let currentRotY = 0;
  let currentRotX = 0;

  function applyModalTransform() {
    modalImg.style.transform = `rotateX(${currentRotX}deg) rotateY(${currentRotY}deg) scale(1.04)`;
  }

  document.querySelectorAll(".btn-inspect").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCard = btn.closest(".dress-card-3d");
      const img = activeCard.querySelector(".dress-3d-img");
      modalImg.src = img.src;
      modalImg.alt = img.alt;
      modalTitle.textContent = activeCard.dataset.title;
      modalPrice.textContent = `₹${Number(activeCard.dataset.price).toLocaleString("en-IN")}`;
      modalFabric.textContent = `Fabric & Craft: ${activeCard.dataset.fabric}`;
      modalAvail.textContent = `Availability: ${activeCard.dataset.availability}`;
      currentRotY = 0;
      currentRotX = 0;
      applyModalTransform();
      modal.hidden = false;
    });
  });

  modalViewport?.addEventListener("mousemove", (e) => {
    const rect = modalViewport.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    currentRotY = x * 42;
    currentRotX = -y * 22;
    applyModalTransform();
  });

  rotateLeftBtn?.addEventListener("click", () => {
    currentRotY -= 25;
    applyModalTransform();
  });
  rotateRightBtn?.addEventListener("click", () => {
    currentRotY += 25;
    applyModalTransform();
  });
  rotateResetBtn?.addEventListener("click", () => {
    currentRotY = 0;
    currentRotX = 0;
    applyModalTransform();
  });

  closeModal?.addEventListener("click", () => {
    modal.hidden = true;
  });
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });

  modalAddBagBtn?.addEventListener("click", () => {
    if (activeCard) {
      modal.hidden = true;
      addCardToBag(activeCard);
    }
  });

  modalApplyBtn?.addEventListener("click", () => {
    modal.hidden = true;
    const notes = document.getElementById("notes");
    if (notes && activeCard) {
      notes.value = `Interested in: ${activeCard.dataset.title} (₹${Number(activeCard.dataset.price).toLocaleString("en-IN")})`;
    }
  });

  // Public Shopping Visit Form
  const shoppingForm = document.getElementById("shoppingForm");
  const shoppingSuccess = document.getElementById("shoppingSuccess");
  const successSummary = document.getElementById("successSummary");
  const whatsappSendBtn = document.getElementById("whatsappSendBtn");
  const resetFormBtn = document.getElementById("resetFormBtn");

  if (shoppingForm) {
    shoppingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("fullName").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const city = document.getElementById("city").value.trim() || "Sambalpur";
      const category = document.getElementById("shoppingCategory").value;
      const slot = document.getElementById("visitSlot").value;
      const notes = document.getElementById("notes").value.trim();

      successSummary.textContent = `Thank you, ${name}! Your shopping request for "${category}" (${slot}) from ${city} is ready. Send it directly on WhatsApp or visit Balaji Complex, 1st Floor.`;

      const waText = encodeURIComponent(
        `Hello Sneha Boutique Sambalpur,\n*Showroom Shopping Inquiry*\nName: ${name}\nPhone: ${phone}\nCity: ${city}\nLooking For: ${category}\nVisit Time: ${slot}\nNotes: ${notes || "None"}`
      );
      whatsappSendBtn.href = `https://wa.me/919090022310?text=${waText}`;

      shoppingForm.hidden = true;
      shoppingSuccess.hidden = false;
    });
  }

  resetFormBtn?.addEventListener("click", () => {
    shoppingForm.reset();
    shoppingSuccess.hidden = true;
    shoppingForm.hidden = false;
  });

  renderBag();
});
