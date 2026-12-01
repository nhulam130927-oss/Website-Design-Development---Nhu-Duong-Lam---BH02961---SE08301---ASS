
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. BASIC SETTINGS
    // =========================================

    const IMAGE_FOLDER = "images/";

    const $ = selector => document.querySelector(selector);
    const $$ = selector => [...document.querySelectorAll(selector)];

    const money = value =>
        `${Math.round(Number(value) || 0).toLocaleString("vi-VN")}₫`;

    // Product prices are the actual selling prices.
    // originalPrice is only used for discounted products.

    const products = [
        {
            id: "LS001",
            name: "3SOME WAFFLE LONG SLEEVE",
            price: 350000,
            category: "t-shirts",
            image: "3SOME WAFFLE LONG SLEEVE.png",
            hoverImage: "3SOME WAFFLE LONG SLEEVE (2).png"
        },
        {
            id: "LS002",
            name: "G.O.D LONG SLEEVE",
            price: 390000,
            category: "t-shirts",
            image: "G.O.D LONG SLEEVE.png",
            hoverImage: "G.O.D LONG SLEEVE (2).png"
        },
        {
            id: "LS003",
            name: "NEW AURA WASHED BLACK TEE",
            price: 420000,
            category: "t-shirts",
            image: "NEW AURA WASHED BLACK TEE.png",
            hoverImage: "NEW AURA WASHED BLACK TEE (2).png"
        },
        {
            id: "LS004",
            name: "THE GOAT Tee",
            price: 380000,
            category: "t-shirts",
            image: "THE GOAT Tee.png",
            hoverImage: "THE GOAT Tee (2).png"
        },
        {
            id: "LS005",
            name: "EVIL BAGGY JEANS",
            price: 690000,
            category: "bottoms",
            image: "EVIL BAGGY JEANS.png",
            hoverImage: "EVIL BAGGY JEANS (2).png"
        },
        {
            id: "LS006",
            name: "SOBER FLARE JEANS",
            price: 790000,
            category: "bottoms",
            image: "SOBER FLARE JEANS.png",
            hoverImage: "SOBER FLARE JEANS (2).png"
        },
        {
            id: "LS007",
            name: "G.O.D SHORTS",
            price: 720000,
            category: "shorts",
            image: "G.O.D SHORTS.png",
            hoverImage: "G.O.D SHORTS (2).png"
        },
        {
            id: "LS008",
            name: "LEXI GLASSES",
            price: 650000,
            category: "accessories",
            image: "Kính LEXI.png",
            hoverImage: "Kính LEXI (2).png"
        },
        {
            id: "LS009",
            name: "OPI GLASSES",
            price: 620000,
            category: "accessories",
            image: "Kính OPI.png",
            hoverImage: "Kính OPI (2).png"
        },
        {
            id: "LS010",
            name: "LONELY STONIE LIMITED NECKLACE",
            price: 750000,
            category: "accessories",
            image: "LONELY STONIE LIMITED NECKLACE.png",
            hoverImage: "LONELY STONIE LIMITED NECKLACE (2).png"
        },
        {
            id: "LS011",
            name: "67CLUB JERSEY - ARGENTINA",
            price: 590000,
            category: "t-shirts",
            image: "67CLUB JERSEY - ARGENTINA.png",
            hoverImage: "67CLUB JERSEY - ARGENTINA (2).png",
            isNew: true
        },
        {
            id: "LS012",
            name: "67CLUB JERSEY - BRAZIL",
            price: 550000,
            category: "t-shirts",
            image: "67CLUB JERSEY - BRAZIL.png",
            hoverImage: "67CLUB JERSEY - BRAZIL (2).png",
            isNew: true
        },
        {
            id: "LS013",
            name: "67CLUB JERSEY - FRANCE",
            price: 390000,
            category: "t-shirts",
            image: "67CLUB JERSEY - FRANCE.png",
            hoverImage: "67CLUB JERSEY - FRANCE (2).png",
            isNew: true
        },
        {
            id: "LS014",
            name: "67CLUB JERSEY - PORTUGAL",
            price: 350000,
            category: "t-shirts",
            image: "67CLUB JERSEY - PORTUGAL.png",
            hoverImage: "67CLUB JERSEY - PORTUGAL (2).png",
            isNew: true
        },
        {
            id: "LS015",
            name: "67CLUB JERSEY - SPAIN",
            price: 290000,
            category: "t-shirts",
            image: "67CLUB JERSEY - SPAIN.png",
            hoverImage: "67CLUB JERSEY - SPAIN (2).png",
            isNew: true
        },
        {
            id: "LS016",
            name: "LS SNAPBACK - BLACK CAMO",
            price: 150000,
            originalPrice: 250000,
            category: "accessories",
            image: "LS SNAPBACK - BLACK CAMO.png",
            hoverImage: "LS SNAPBACK - BLACK CAMO (2).png",
            sale: true
        },
        {
            id: "LS017",
            name: "LS SNAPBACK - SLIME SKIN",
            price: 90000,
            originalPrice: 150000,
            category: "accessories",
            image: "LS SNAPBACK - SLIME SKIN.png",
            hoverImage: "LS SNAPBACK - SLIME SKIN (2).png",
            sale: true
        }
    ];

    // =========================================
    // 2. COUPONS AND CATEGORIES
    // =========================================

    const coupons = {
        STONIE10: 10,
        NLAM: 15
    };

    const categoryLabels = {
        "t-shirts": "T-Shirts",
        bottoms: "Bottoms",
        shorts: "Shorts",
        accessories: "Accessories"
    };

    function imagePath(filename) {
        return IMAGE_FOLDER + filename
            .split("/")
            .map(part => encodeURIComponent(part))
            .join("/");
    }

    // =========================================
    // 3. LOCAL STORAGE
    // =========================================

    function readStorage(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : JSON.parse(value);
        } catch {
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error("Unable to save data:", error);
        }
    }

    function setText(selector, value) {
        const element = $(selector);
        if (element) element.textContent = value;
    }

    function setMessage(element, message, type = "") {
        if (!element) return;

        element.textContent = message;
        element.classList.remove("success", "error");

        if (type) element.classList.add(type);
    }

    function salePercent(product) {
        if (
            !product.sale ||
            !(product.originalPrice > product.price)
        ) {
            return 0;
        }

        return Math.round(
            (1 - product.price / product.originalPrice) * 100
        );
    }

    // =========================================
    // 4. CART DATA
    // =========================================

    let cart = readStorage("cart", []);

    if (!Array.isArray(cart)) cart = [];

    cart = cart.map(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return null;

        return {
            id: product.id,
            name: product.name,
            price: product.price,
            originalPrice: product.originalPrice || product.price,
            sale: Boolean(product.sale),
            image: imagePath(product.image),
            size: String(item.size || "M"),
            quantity: Math.min(
                99,
                Math.max(1, Number(item.quantity) || 1)
            )
        };
    }).filter(Boolean);

    let selectedProduct = null;
    let activeCoupon = "";
    let discountRate = 0;

    // =========================================
    // 5. FILTERS AND SEARCH
    // =========================================

    const params = new URLSearchParams(window.location.search);

    const categoryFromURL = (
        params.get("category") || "all"
    ).trim().toLowerCase();

    const allowedFilters = [
        "all",
        "new",
        "sale",
        "t-shirts",
        "bottoms",
        "shorts",
        "accessories"
    ];

    let currentFilter = allowedFilters.includes(categoryFromURL)
        ? categoryFromURL
        : "all";

    let currentSearch = "";
    let currentSort = "default";

    // =========================================
    // 6. LOAD SAVED COUPON
    // =========================================

    const savedCoupon = String(
        readStorage("promoCode", "") || ""
    ).toUpperCase();

    const savedRate = Number(
        readStorage("promoDiscountRate", 0)
    );

    if (coupons[savedCoupon] === savedRate) {
        activeCoupon = savedCoupon;
        discountRate = savedRate;
    }

    function saveCart() {
        writeStorage("cart", cart);
    }

    function saveCoupon() {
        writeStorage("promoCode", activeCoupon);
        writeStorage("promoDiscountRate", discountRate);
    }

    // =========================================
    // 7. PRODUCT GRID
    // =========================================

    const productGrid = $("#productGrid");
    const productCount = $("#productCount");
    const noProducts = $("#noProducts");
    const searchInput = $("#productSearch");
    const sortSelect = $("#sortSelect");

    function renderProducts() {
        if (!productGrid) return;

        let list = products.filter(product => {

            const searchableText = [
                product.id,
                product.name,
                product.category,
                categoryLabels[product.category] || ""
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(currentSearch);

            let matchesFilter = true;

            if (currentFilter === "new") {
                matchesFilter = product.isNew === true;
            } else if (currentFilter === "sale") {
                matchesFilter = product.sale === true;
            } else if (currentFilter !== "all") {
                matchesFilter =
                    product.category === currentFilter;
            }

            return matchesSearch && matchesFilter;
        });

        if (currentSort === "price-asc") {
            list.sort((a, b) => a.price - b.price);
        }

        if (currentSort === "price-desc") {
            list.sort((a, b) => b.price - a.price);
        }

        if (currentSort === "name-asc") {
            list.sort((a, b) =>
                a.name.localeCompare(b.name, "en")
            );
        }

        productGrid.replaceChildren();

        list.forEach(product => {

            const card = document.createElement("article");
            card.className = "product-card";
            card.dataset.productId = product.id;

            if (product.sale) {
                card.classList.add("is-sale");
            }

            // Product image container.
            const imageWrap = document.createElement("div");
            imageWrap.className = "product-image-wrap";

            const imageLink = document.createElement("a");
            imageLink.className = "product-image-link";
            imageLink.href = "#";

            imageLink.setAttribute(
                "aria-label",
                `View ${product.name}`
            );

            const primary = document.createElement("img");
            primary.className = "product-image-primary";
            primary.src = imagePath(product.image);
            primary.alt = product.name;
            primary.loading = "eager";
            primary.decoding = "async";

            primary.addEventListener("error", () => {
                console.error(
                    "Failed to load primary image:",
                    primary.src
                );

                primary.alt = `Image not found: ${product.image}`;
            }, { once: true });

            const secondary = document.createElement("img");
            secondary.className = "product-image-secondary";
            secondary.src = imagePath(product.hoverImage);
            secondary.alt = `${product.name} - alternate view`;
            secondary.loading = "lazy";
            secondary.decoding = "async";

            secondary.addEventListener("error", () => {
                console.warn(
                    "Failed to load hover image:",
                    secondary.src
                );

                secondary.remove();
            }, { once: true });

            imageLink.append(primary, secondary);

            imageLink.addEventListener("click", event => {
                event.preventDefault();
                openPurchaseModal(product.id);
            });

            imageWrap.appendChild(imageLink);

            // New arrival badge.
            if (product.isNew) {
                const badge = document.createElement("span");
                badge.className = "product-badge badge-new";
                badge.textContent = "NEW ARRIVAL";
                imageWrap.appendChild(badge);
            }

            // Sale badge.
            if (salePercent(product) > 0) {
                const badge = document.createElement("span");
                badge.className = "product-badge badge-sale";
                badge.textContent = `-${salePercent(product)}%`;
                imageWrap.appendChild(badge);
            }

            // Quick add button.
            const quickAdd = document.createElement("button");
            quickAdd.type = "button";
            quickAdd.className = "product-quick-add";
            quickAdd.textContent = "SELECT OPTIONS";

            quickAdd.addEventListener("click", () => {
                openPurchaseModal(product.id);
            });

            imageWrap.appendChild(quickAdd);

            // Product information.
            const info = document.createElement("div");
            info.className = "product-info";

            const category = document.createElement("p");
            category.className = "product-category";
            category.textContent =
                categoryLabels[product.category] || product.category;

            const name = document.createElement("h3");
            name.className = "product-name";
            name.textContent = product.name;

            const code = document.createElement("p");
            code.className = "product-code";
            code.textContent = product.id;

            const price = document.createElement("div");
            price.className = "product-price";

            if (salePercent(product) > 0) {

                const originalPrice = document.createElement("span");
                originalPrice.className = "product-original-price";
                originalPrice.textContent =
                    money(product.originalPrice);

                const salePrice = document.createElement("span");
                salePrice.className = "product-sale-price";
                salePrice.textContent = money(product.price);

                price.append(originalPrice, salePrice);

            } else {
                price.textContent = money(product.price);
            }

            info.append(category, name, code, price);
            card.append(imageWrap, info);

            productGrid.appendChild(card);
        });

        if (productCount) {
            productCount.textContent = `${list.length} products`;
        }

        if (noProducts) {
            noProducts.hidden = list.length !== 0;
        }

        productGrid.hidden = list.length === 0;

        $$(".filter-button").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === currentFilter
            );
        });
    }

    // Category buttons.
    $$(".filter-button").forEach(button => {
        button.addEventListener("click", () => {
            currentFilter = button.dataset.filter || "all";
            renderProducts();
        });
    });

    // Search products.
    searchInput?.addEventListener("input", () => {
        currentSearch = searchInput.value.trim().toLowerCase();
        renderProducts();
    });

    // Sort products.
    sortSelect?.addEventListener("change", () => {
        currentSort = sortSelect.value;
        renderProducts();
    });

    function resetFilters() {
        currentFilter = "all";
        currentSearch = "";
        currentSort = "default";

        if (searchInput) searchInput.value = "";
        if (sortSelect) sortSelect.value = "default";

        renderProducts();
    }

    $("#resetFilters")?.addEventListener("click", resetFilters);
    $("#resetSearch")?.addEventListener("click", resetFilters);

    // =========================================
    // 8. COUPONS AND TOTALS
    // =========================================

    function subtotalOf(items) {
        return items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );
    }

    function discountOf(subtotal) {
        return Math.round(subtotal * discountRate / 100);
    }

    function syncCouponInputs() {
        if ($("#modalCouponInput")) {
            $("#modalCouponInput").value = activeCoupon;
        }

        if ($("#cartCouponInput")) {
            $("#cartCouponInput").value = activeCoupon;
        }
    }

    function applyCoupon(input, messageElement) {

        const code = String(input?.value || "")
            .trim()
            .toUpperCase();

        if (!code) {
            setMessage(
                messageElement,
                "Please enter a promo code.",
                "error"
            );
            return;
        }

        if (!Object.prototype.hasOwnProperty.call(coupons, code)) {
            setMessage(
                messageElement,
                "Invalid promo code.",
                "error"
            );
            return;
        }

        activeCoupon = code;
        discountRate = coupons[code];

        saveCoupon();
        syncCouponInputs();

        const message =
            `Successfully applied: ${discountRate}% off.`;

        setMessage($("#modalCouponMessage"), message, "success");
        setMessage($("#couponMessage"), message, "success");

        updateModalSummary();
        renderCart();
    }

    $("#modalApplyCoupon")?.addEventListener("click", () => {
        applyCoupon(
            $("#modalCouponInput"),
            $("#modalCouponMessage")
        );
    });

    $("#applyCoupon")?.addEventListener("click", () => {
        applyCoupon(
            $("#cartCouponInput"),
            $("#couponMessage")
        );
    });

    [
        "#modalCouponInput",
        "#cartCouponInput"
    ].forEach(selector => {

        $(selector)?.addEventListener("keydown", event => {

            if (event.key !== "Enter") return;

            event.preventDefault();

            if (selector === "#modalCouponInput") {
                applyCoupon(
                    $("#modalCouponInput"),
                    $("#modalCouponMessage")
                );
            } else {
                applyCoupon(
                    $("#cartCouponInput"),
                    $("#couponMessage")
                );
            }
        });
    });

    // =========================================
    // 9. PURCHASE MODAL
    // =========================================

    const productModal = $("#productModal");
    const modalQuantity = $("#modalQuantity");
    const modalSize = $("#modalSize");
    const modalMessage = $("#modalMessage");

    function updateModalSummary() {

        if (!selectedProduct) return;

        const quantity = Math.min(
            99,
            Math.max(
                1,
                Math.floor(Number(modalQuantity?.value) || 1)
            )
        );

        const subtotal = selectedProduct.price * quantity;
        const discount = discountOf(subtotal);

        setText("#modalSubtotal", money(subtotal));
        setText("#modalDiscount", money(discount));
        setText("#modalTotal", money(subtotal - discount));
    }

    function openPurchaseModal(productId) {

        const product = products.find(
            item => item.id === productId
        );

        if (!product || !productModal) return;

        selectedProduct = product;

        // Display selected product image.
        const modalImage = $("#modalProductImage");

        if (modalImage) {
            modalImage.src = imagePath(product.image);
            modalImage.alt = product.name;
        }

        setText("#modalProductName", product.name);
        setText("#modalProductId", product.id);

        // Display product price.
        const modalPrice = $("#modalProductPrice");

        if (modalPrice) {

            modalPrice.replaceChildren();

            if (salePercent(product) > 0) {

                const original = document.createElement("span");
                original.className = "product-original-price";
                original.textContent = money(product.originalPrice);

                const sale = document.createElement("span");
                sale.className = "product-sale-price";
                sale.textContent = money(product.price);

                modalPrice.append(original, sale);

            } else {
                modalPrice.textContent = money(product.price);
            }
        }

        if (modalSize) modalSize.value = "";
        if (modalQuantity) modalQuantity.value = "1";

        setMessage(modalMessage, "");

        syncCouponInputs();

        setMessage(
            $("#modalCouponMessage"),
            activeCoupon
                ? `Promo code ${activeCoupon} is active — ${discountRate}% off.`
                : ""
        );

        updateModalSummary();

        productModal.hidden = false;

        document.body.classList.add("no-scroll");

        $("#modalClose")?.focus();
    }

    function closePurchaseModal() {

        if (!productModal) return;

        productModal.hidden = true;
        selectedProduct = null;

        if (!$("#cartPanel")?.classList.contains("open")) {
            document.body.classList.remove("no-scroll");
        }
    }

    $("#modalClose")?.addEventListener(
        "click",
        closePurchaseModal
    );

    $("#continueShopping")?.addEventListener(
        "click",
        closePurchaseModal
    );

    productModal?.addEventListener("click", event => {

        if (event.target === productModal) {
            closePurchaseModal();
        }
    });

    // Quantity controls in purchase modal.
    $("#quantityMinus")?.addEventListener("click", () => {

        if (!modalQuantity) return;

        modalQuantity.value = String(
            Math.max(1, (Number(modalQuantity.value) || 1) - 1)
        );

        updateModalSummary();
    });

    $("#quantityPlus")?.addEventListener("click", () => {

        if (!modalQuantity) return;

        modalQuantity.value = String(
            Math.min(99, (Number(modalQuantity.value) || 1) + 1)
        );

        updateModalSummary();
    });

    modalQuantity?.addEventListener(
        "input",
        updateModalSummary
    );

    modalQuantity?.addEventListener("change", () => {

        modalQuantity.value = String(
            Math.min(
                99,
                Math.max(
                    1,
                    Math.floor(Number(modalQuantity.value) || 1)
                )
            )
        );

        updateModalSummary();
    });

    // =========================================
    // 10. SHOPPING BAG DRAWER
    // =========================================

    const cartPanel = $("#cartPanel");
    const cartOverlay = $("#cartOverlay");
    const cartItemsContainer = $("#cartItems");

    function openCartDrawer() {

        if (!cartPanel || !cartOverlay) return;

        closePurchaseModal();

        cartOverlay.hidden = false;

        cartPanel.classList.add("open");
        cartPanel.setAttribute("aria-hidden", "false");

        document.body.classList.add("no-scroll");
    }

    function closeCartDrawer() {

        if (!cartPanel || !cartOverlay) return;

        cartPanel.classList.remove("open");
        cartPanel.setAttribute("aria-hidden", "true");

        cartOverlay.hidden = true;

        if (!productModal || productModal.hidden) {
            document.body.classList.remove("no-scroll");
        }
    }

    // Open bag from floating button.
    $("#floatingCartButton")?.addEventListener(
        "click",
        openCartDrawer
    );

    // Open bag from header button, if available.
    $("#headerBagButton")?.addEventListener(
        "click",
        openCartDrawer
    );

    // Close bag.
    $("#closeCart")?.addEventListener(
        "click",
        closeCartDrawer
    );

    cartOverlay?.addEventListener(
        "click",
        closeCartDrawer
    );

    // Close modal and bag with Escape.
    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closePurchaseModal();
            closeCartDrawer();
        }
    });

    // =========================================
    // 11. ADD TO BAG
    // =========================================

    function addToCart() {

        if (!selectedProduct) return;

        const size = modalSize?.value || "";

        if (!size) {

            setMessage(
                modalMessage,
                "Please select a size before adding the product to your bag.",
                "error"
            );

            modalSize?.focus();

            return;
        }

        const quantity = Math.min(
            99,
            Math.max(
                1,
                Math.floor(Number(modalQuantity?.value) || 1)
            )
        );

        const existing = cart.find(
            item =>
                item.id === selectedProduct.id &&
                item.size === size
        );

        if (existing) {

            existing.quantity = Math.min(
                99,
                existing.quantity + quantity
            );

        } else {

            cart.push({
                id: selectedProduct.id,
                name: selectedProduct.name,
                price: selectedProduct.price,
                originalPrice:
                    selectedProduct.originalPrice ||
                    selectedProduct.price,
                sale: Boolean(selectedProduct.sale),
                image: imagePath(selectedProduct.image),
                size,
                quantity
            });
        }

        saveCart();
        renderCart();

        closePurchaseModal();
        openCartDrawer();
    }

    $("#modalAddToCart")?.addEventListener(
        "click",
        addToCart
    );

    // =========================================
    // 12. RENDER SHOPPING BAG
    // =========================================

    function renderCart() {

        if (!cartItemsContainer) return;

        cartItemsContainer.replaceChildren();

        if (cart.length === 0) {

            const empty = document.createElement("p");

            empty.className = "empty-cart";
            empty.textContent = "Your bag is currently empty.";

            cartItemsContainer.appendChild(empty);

        } else {

            cart.forEach((item, index) => {

                const row = document.createElement("article");
                row.className = "cart-item";

                // Product image.
                const image = document.createElement("img");

                image.src = item.image;
                image.alt = item.name;
                image.loading = "lazy";

                image.addEventListener("error", () => {

                    image.style.visibility = "hidden";

                    console.error(
                        "Failed to load cart image:",
                        item.image
                    );

                }, { once: true });

                // Product details.
                const details = document.createElement("div");

                const name = document.createElement("p");
                name.className = "cart-item-name";
                name.textContent = item.name;

                const description = document.createElement("p");
                description.className = "cart-item-details";

                description.textContent =
                    `Code: ${item.id} · Size: ${item.size}`;

                const price = document.createElement("p");
                price.className = "cart-item-price";

                price.textContent = money(
                    item.price * item.quantity
                );

                // Quantity controls.
                const quantityControl = document.createElement("div");
                quantityControl.className = "cart-quantity-control";

                const decreaseButton = document.createElement("button");
                decreaseButton.type = "button";
                decreaseButton.textContent = "−";
                decreaseButton.setAttribute(
                    "aria-label",
                    "Decrease quantity"
                );

                decreaseButton.disabled = item.quantity <= 1;

                decreaseButton.addEventListener("click", () => {

                    if (cart[index].quantity > 1) {
                        cart[index].quantity--;
                        saveCart();
                        renderCart();
                    }
                });

                const quantityValue = document.createElement("span");
                quantityValue.textContent = item.quantity;

                const increaseButton = document.createElement("button");
                increaseButton.type = "button";
                increaseButton.textContent = "+";

                increaseButton.setAttribute(
                    "aria-label",
                    "Increase quantity"
                );

                increaseButton.disabled = item.quantity >= 99;

                increaseButton.addEventListener("click", () => {

                    if (cart[index].quantity < 99) {
                        cart[index].quantity++;
                        saveCart();
                        renderCart();
                    }
                });

                quantityControl.append(
                    decreaseButton,
                    quantityValue,
                    increaseButton
                );

                details.append(
                    name,
                    description,
                    price,
                    quantityControl
                );

                // Remove button.
                const remove = document.createElement("button");

                remove.type = "button";
                remove.className = "cart-item-remove";
                remove.textContent = "×";

                remove.setAttribute(
                    "aria-label",
                    `Remove ${item.name}`
                );

                remove.addEventListener("click", () => {

                    cart.splice(index, 1);

                    saveCart();
                    renderCart();
                });

                row.append(image, details, remove);

                cartItemsContainer.appendChild(row);
            });
        }

        // Total quantity.
        const quantity = cart.reduce(
            (sum, item) => sum + item.quantity,
            0
        );

        // Calculate totals.
        const subtotal = subtotalOf(cart);
        const discount = discountOf(subtotal);
        const total = subtotal - discount;

        // Update bag counters.
        setText("#cartCount", String(quantity));
        setText("#floatingCartCount", String(quantity));
        setText("#drawerCartCount", `(${quantity})`);

        // Update prices.
        setText("#cartSubtotal", money(subtotal));
        setText("#cartDiscount", money(discount));
        setText("#cartTotal", money(total));

        // Update purchase modal summary.
        updateModalSummary();
    }

    // =========================================
    // 13. INITIALIZE PAGE
    // =========================================

    saveCart();

    syncCouponInputs();

    renderProducts();

    renderCart();

});
