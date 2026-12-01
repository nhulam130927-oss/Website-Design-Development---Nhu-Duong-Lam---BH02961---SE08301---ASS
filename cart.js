/* ========================================
   LONELY STONIE - SHOPPING CART
   Shared cart + promo code with products.html
======================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const CART_KEY = "cart";

    // Promo: phải khớp với products.js (giá trị lưu bằng JSON.stringify, đơn vị %)
    const PROMO_KEY = "promoCode";
    const PROMO_RATE_KEY = "promoDiscountRate";
    const PROMOS = {
        STONIE10: 10,
        NLAM: 15
    };

    // DOM elements
    const cartItemsElement = document.getElementById("cartItems");
    const emptyCartElement = document.getElementById("emptyCart");
    const headerCartCountElement = document.getElementById("headerCartCount");
    const summaryQuantityElement = document.getElementById("summaryQuantity");
    const cartSubtotalElement = document.getElementById("cartSubtotal");
    const cartTotalElement = document.getElementById("cartTotal");
    const clearCartBtn = document.getElementById("clearCartBtn");
    const checkoutBtn = document.getElementById("checkoutBtn");

    const discountRowElement = document.getElementById("discountRow");
    const discountLabelElement = document.getElementById("discountLabel");
    const cartDiscountElement = document.getElementById("cartDiscount");
    const promoInput = document.getElementById("promoInput");
    const applyPromoBtn = document.getElementById("applyPromoBtn");
    const promoMessage = document.getElementById("promoMessage");

    /* ========================================
       1. FORMAT HELPERS
    ======================================== */

    function formatMoney(amount) {
        return (
            Math.max(0, Number(amount) || 0)
                .toLocaleString("vi-VN") + " ₫"
        );
    }

    /* ========================================
       2. FIX PRODUCT IMAGE PATHS
    ======================================== */

    function getImagePath(image) {
        if (typeof image !== "string" || !image.trim()) {
            return "";
        }

        let path = image.trim().replace(/\\/g, "/");

        // Keep full URLs, data URLs and blob URLs.
        if (/^(https?:\/\/|data:image\/|blob:)/i.test(path)) {
            return path;
        }

        path = path.replace(/^\.\/+/, "");
        path = path.replace(/^\/+/, "");

        // If only the filename was saved, use the images folder.
        if (!path.includes("/")) {
            path = "images/" + path;
        }

        // Encode each path segment, preserving folder separators.
        return path
            .split("/")
            .map(segment => {
                try {
                    return encodeURIComponent(decodeURIComponent(segment));
                } catch {
                    return encodeURIComponent(segment);
                }
            })
            .join("/");
    }

    /* ========================================
       3. READ CART FROM LOCAL STORAGE
    ======================================== */

    function getCart() {
        try {
            const savedCart = localStorage.getItem(CART_KEY);

            if (!savedCart) {
                return [];
            }

            const parsedCart = JSON.parse(savedCart);

            if (!Array.isArray(parsedCart)) {
                return [];
            }

            return parsedCart
                .filter(item => item && typeof item === "object")
                .map(item => {
                    const rawImage =
                        item.image ??
                        item.imageFront ??
                        item.imageUrl ??
                        item.image_url ??
                        item.img ??
                        item.photo ??
                        "";

                    return {
                        ...item,
                        id: String(
                            item.id ??
                            item.productId ??
                            item.product_id ??
                            ""
                        ),
                        name: String(
                            item.name ??
                            item.productName ??
                            item.title ??
                            "Product"
                        ),
                        price: Math.max(
                            0,
                            Number(item.price ?? item.productPrice ?? 0) || 0
                        ),
                        image: getImagePath(rawImage),
                        size: String(
                            item.size ??
                            item.selectedSize ??
                            "M"
                        ),
                        quantity: Math.min(
                            99,
                            Math.max(
                                1,
                                parseInt(item.quantity ?? item.qty ?? 1, 10) || 1
                            )
                        )
                    };
                });
        } catch (error) {
            console.error("Unable to read cart:", error);
            return [];
        }
    }

    function saveCart(cart) {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (error) {
            console.error("Unable to save cart:", error);
            alert("Không thể lưu giỏ hàng. Vui lòng thử lại.");
        }
    }

    /* ========================================
       4. PROMO CODE (đọc cùng định dạng với products.js)
    ======================================== */

    function getPromo() {
        try {
            const raw = localStorage.getItem(PROMO_KEY);
            if (raw === null) return null;

            const code = String(JSON.parse(raw) || "")
                .trim()
                .toUpperCase();

            return Object.prototype.hasOwnProperty.call(PROMOS, code)
                ? { code, rate: PROMOS[code] }
                : null;
        } catch {
            return null;
        }
    }

    function setPromoMessage(text, type) {
        if (!promoMessage) return;
        promoMessage.textContent = text;
        promoMessage.className = "promo-message" + (type ? " " + type : "");
    }

    /* ========================================
       5. UPDATE CART SUMMARY
    ======================================== */

    function updateCartSummary(cart) {
        const itemCount = cart.reduce(
            (total, item) => total + item.quantity,
            0
        );

        const subtotal = cart.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        const promo = cart.length > 0 ? getPromo() : null;
        const discount = promo
            ? Math.round(subtotal * promo.rate / 100)
            : 0;
        const total = subtotal - discount;

        if (headerCartCountElement) {
            headerCartCountElement.textContent = itemCount;
        }

        if (summaryQuantityElement) {
            summaryQuantityElement.textContent = itemCount;
        }

        if (cartSubtotalElement) {
            cartSubtotalElement.textContent = formatMoney(subtotal);
        }

        if (discountRowElement) {
            discountRowElement.hidden = discount <= 0;

            if (discount > 0) {
                if (discountLabelElement) {
                    discountLabelElement.textContent =
                        `Discount (${promo.code} - ${promo.rate}%)`;
                }
                if (cartDiscountElement) {
                    cartDiscountElement.textContent =
                        "-" + formatMoney(discount);
                }
            }
        }

        if (cartTotalElement) {
            // Shipping is calculated at checkout.
            cartTotalElement.textContent = formatMoney(total);
        }

        if (promoInput) {
            promoInput.value = promo ? promo.code : promoInput.value;
        }

        if (promo && promoMessage && !promoMessage.textContent) {
            setPromoMessage(
                `Promo code ${promo.code} is active — ${promo.rate}% off.`,
                "ok"
            );
        }

        if (checkoutBtn) {
            checkoutBtn.disabled = cart.length === 0;
            checkoutBtn.setAttribute(
                "aria-disabled",
                cart.length === 0 ? "true" : "false"
            );
        }

        if (clearCartBtn) {
            clearCartBtn.disabled = cart.length === 0;
        }
    }

    /* ========================================
       6. RENDER PRODUCT IMAGE
    ======================================== */

    function createProductImage(item) {
        const wrapper = document.createElement("div");
        wrapper.className = "cart-item-image-wrapper";

        const image = document.createElement("img");
        image.className = "cart-item-image";
        image.alt = item.name;
        image.loading = "lazy";
        image.decoding = "async";

        // Prevent an invalid image from breaking the cart layout.
        image.addEventListener("error", () => {
            const placeholder = document.createElement("div");
            placeholder.className = "cart-image-placeholder";
            placeholder.textContent = "IMAGE UNAVAILABLE";

            wrapper.replaceChildren(placeholder);
        }, { once: true });

        if (item.image) {
            image.src = item.image;
        } else {
            const placeholder = document.createElement("div");
            placeholder.className = "cart-image-placeholder";
            placeholder.textContent = "IMAGE UNAVAILABLE";
            wrapper.appendChild(placeholder);
            return wrapper;
        }

        wrapper.appendChild(image);
        return wrapper;
    }

    /* ========================================
       7. RENDER CART PRODUCTS
    ======================================== */

    function renderCart() {
        if (!cartItemsElement) {
            console.error('Missing element: "#cartItems"');
            return;
        }

        const cart = getCart();
        cartItemsElement.replaceChildren();

        const isEmpty = cart.length === 0;

        if (emptyCartElement) {
            emptyCartElement.hidden = !isEmpty;
        }

        cartItemsElement.hidden = isEmpty;

        if (isEmpty) {
            updateCartSummary([]);
            return;
        }

        cart.forEach((item, index) => {
            const article = document.createElement("article");
            article.className = "cart-item";
            article.dataset.index = String(index);

            // Product image.
            article.appendChild(createProductImage(item));

            // Product details.
            const info = document.createElement("div");
            info.className = "cart-item-info";

            const name = document.createElement("h3");
            name.className = "cart-item-name";
            name.textContent = item.name;

            const size = document.createElement("p");
            size.className = "cart-item-description";
            size.textContent = "Size: " + item.size;

            const price = document.createElement("p");
            price.className = "cart-item-price";
            price.textContent = formatMoney(item.price);

            const lineTotal = document.createElement("p");
            lineTotal.className = "cart-item-description";
            lineTotal.textContent =
                "Subtotal: " + formatMoney(item.price * item.quantity);

            // Quantity controls.
            const actions = document.createElement("div");
            actions.className = "cart-item-actions";

            const quantityControl = document.createElement("div");
            quantityControl.className = "quantity-control";

            const decreaseBtn = document.createElement("button");
            decreaseBtn.type = "button";
            decreaseBtn.textContent = "−";
            decreaseBtn.setAttribute("aria-label", "Decrease quantity");
            decreaseBtn.disabled = item.quantity <= 1;

            const quantityValue = document.createElement("span");
            quantityValue.textContent = item.quantity;

            const increaseBtn = document.createElement("button");
            increaseBtn.type = "button";
            increaseBtn.textContent = "+";
            increaseBtn.setAttribute("aria-label", "Increase quantity");
            increaseBtn.disabled = item.quantity >= 99;

            quantityControl.append(
                decreaseBtn,
                quantityValue,
                increaseBtn
            );

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "remove-cart-item";
            removeBtn.textContent = "Remove";

            actions.append(quantityControl, removeBtn);

            info.append(name, size, price, lineTotal, actions);
            article.appendChild(info);
            cartItemsElement.appendChild(article);

            // Decrease quantity.
            decreaseBtn.addEventListener("click", () => {
                const latestCart = getCart();
                const currentItem = latestCart[index];

                if (!currentItem || currentItem.quantity <= 1) {
                    return;
                }

                currentItem.quantity -= 1;
                saveCart(latestCart);
                renderCart();
            });

            // Increase quantity.
            increaseBtn.addEventListener("click", () => {
                const latestCart = getCart();
                const currentItem = latestCart[index];

                if (!currentItem || currentItem.quantity >= 99) {
                    return;
                }

                currentItem.quantity += 1;
                saveCart(latestCart);
                renderCart();
            });

            // Remove product.
            removeBtn.addEventListener("click", () => {
                const latestCart = getCart();

                if (!latestCart[index]) {
                    return;
                }

                latestCart.splice(index, 1);
                saveCart(latestCart);
                renderCart();
            });
        });

        updateCartSummary(cart);
    }

    /* ========================================
       8. CLEAR CART
    ======================================== */

    if (clearCartBtn) {
        clearCartBtn.addEventListener("click", () => {
            const cart = getCart();

            if (cart.length === 0) {
                return;
            }

            const confirmed = window.confirm(
                "Bạn có chắc chắn muốn xóa toàn bộ sản phẩm khỏi giỏ hàng?"
            );

            if (!confirmed) {
                return;
            }

            saveCart([]);
            renderCart();
        });
    }

    /* ========================================
       9. APPLY PROMO CODE
    ======================================== */

    function applyPromo() {
        if (!promoInput) return;

        const code = promoInput.value.trim().toUpperCase();

        if (!code) {
            setPromoMessage("Please enter a promo code.", "error");
            return;
        }

        if (Object.prototype.hasOwnProperty.call(PROMOS, code)) {
            // Ghi cùng định dạng (JSON) với products.js
            localStorage.setItem(PROMO_KEY, JSON.stringify(code));
            localStorage.setItem(PROMO_RATE_KEY, JSON.stringify(PROMOS[code]));

            setPromoMessage(
                `Successfully applied: ${PROMOS[code]}% off.`,
                "ok"
            );
        } else {
            localStorage.setItem(PROMO_KEY, JSON.stringify(""));
            localStorage.setItem(PROMO_RATE_KEY, JSON.stringify(0));

            setPromoMessage("Invalid promo code.", "error");
        }

        renderCart();
    }

    if (applyPromoBtn) {
        applyPromoBtn.addEventListener("click", applyPromo);
    }

    if (promoInput) {
        promoInput.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                applyPromo();
            }
        });
    }

    /* ========================================
       10. CHECKOUT
    ======================================== */

    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            const cart = getCart();

            if (cart.length === 0) {
                alert("Giỏ hàng đang trống. Hãy chọn sản phẩm trước.");
                return;
            }

            window.location.href = "checkout.html";
        });
    }

    /* ========================================
       11. SYNCHRONIZE CART
    ======================================== */

    window.addEventListener("cartUpdated", renderCart);

    window.addEventListener("storage", event => {
        if (
            event.key === CART_KEY ||
            event.key === PROMO_KEY ||
            event.key === PROMO_RATE_KEY ||
            event.key === null
        ) {
            renderCart();
        }
    });

    /* ========================================
       12. INITIALIZE
    ======================================== */

    renderCart();
});