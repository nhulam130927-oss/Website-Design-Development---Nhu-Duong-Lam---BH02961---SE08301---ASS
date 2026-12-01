"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const CART_KEY = "cart";
    const ORDERS_KEY = "lonelyStonieOrders";
    const CURRENT_USER_KEY = "lonelyStonieCurrentUser";
    const SHIPPING_FEE = 30000;

    const form = document.getElementById("checkoutForm");
    const checkoutItems = document.getElementById("checkoutItems");
    const itemCount = document.getElementById("itemCount");
    const subtotalElement = document.getElementById("subtotal");
    const shippingElement = document.getElementById("shippingFee");
    const grandTotalElement = document.getElementById("grandTotal");
    const notice = document.getElementById("checkoutNotice");
    const placeOrderBtn = document.getElementById("placeOrderBtn");

    const nameInput = document.getElementById("customerName");
    const phoneInput = document.getElementById("customerPhone");
    const emailInput = document.getElementById("customerEmail");
    const addressInput = document.getElementById("customerAddress");

    let cart = [];

    /* =========================================
       TÀI KHOẢN ĐANG ĐĂNG NHẬP (từ login.js)
    ========================================= */

    function getSessionUser() {
        try {
            const user = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
            return user && typeof user === "object" && user.email ? user : null;
        } catch {
            return null;
        }
    }

    const sessionUser = getSessionUser();

    // Chưa đăng nhập -> về trang đăng nhập
    if (!sessionUser) {
        window.location.replace("login.html");
        return;
    }

    // Điền sẵn thông tin giao hàng từ tài khoản
    function prefillCustomer() {
        nameInput.value = sessionUser.fullName || "";
        phoneInput.value = sessionUser.phone || "";
        emailInput.value = sessionUser.email || "";
        addressInput.value = sessionUser.address || "";
    }

    prefillCustomer();

    /* =========================================
       TIỆN ÍCH
    ========================================= */

    function formatMoney(amount) {
        return Number(amount || 0).toLocaleString("en-US") + " ₫";
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function getImagePath(image) {
        if (typeof image !== "string" || !image.trim()) {
            return "";
        }

        let path = image.trim().replace(/\\/g, "/");

        if (/^(https?:\/\/|data:image\/|blob:)/i.test(path)) {
            return path;
        }

        path = path.replace(/^\.\//, "").replace(/^\/+/, "");

        if (!path.includes("/")) {
            path = "images/" + path;
        }

        return path.split("/").map(segment => {
            try {
                return encodeURIComponent(decodeURIComponent(segment));
            } catch {
                return encodeURIComponent(segment);
            }
        }).join("/");
    }

    function loadCart() {
        try {
            const saved = localStorage.getItem(CART_KEY);
            if (!saved) return [];

            const parsed = JSON.parse(saved);
            if (!Array.isArray(parsed)) return [];

            return parsed
                .filter(item => item && typeof item === "object")
                .map(item => ({
                    id: String(item.id ?? item.productId ?? item.product_id ?? ""),
                    name: String(item.name ?? item.productName ?? item.title ?? "Product"),
                    price: Math.max(0, Number(item.price ?? item.productPrice ?? 0) || 0),
                    quantity: Math.min(99, Math.max(1, parseInt(item.quantity ?? item.qty ?? 1, 10) || 1)),
                    size: String(item.size ?? item.selectedSize ?? "M"),
                    image: getImagePath(
                        item.image ??
                        item.imageFront ??
                        item.imageUrl ??
                        item.image_url ??
                        item.img ??
                        item.photo ??
                        ""
                    )
                }));
        } catch (error) {
            console.error("Unable to read cart:", error);
            return [];
        }
    }

    function showNotice(message, type = "error") {
        notice.textContent = message;
        notice.className = "notice " + type;
        notice.hidden = false;

        notice.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }

    function hideNotice() {
        notice.hidden = true;
        notice.textContent = "";
        notice.className = "notice";
    }

    /* =========================================
       HIỂN THỊ GIỎ HÀNG
    ========================================= */

    function renderCart() {
        cart = loadCart();

        const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const shipping = cart.length ? SHIPPING_FEE : 0;

        itemCount.textContent = totalQuantity + " items";
        subtotalElement.textContent = formatMoney(subtotal);
        shippingElement.textContent = formatMoney(shipping);
        grandTotalElement.textContent = formatMoney(subtotal + shipping);

        if (cart.length === 0) {
            checkoutItems.innerHTML = `
                <p class="empty-cart">
                    Your cart is empty.
                    Please return to the products page to continue shopping.
                </p>
            `;
            placeOrderBtn.disabled = true;
            placeOrderBtn.textContent = "YOUR CART IS EMPTY";
            return;
        }

        placeOrderBtn.disabled = false;
        placeOrderBtn.textContent = "PLACE ORDER";

        checkoutItems.innerHTML = cart.map(item => {
            const imageHTML = item.image
                ? `<img
                    class="checkout-item-image"
                    src="${escapeHTML(item.image)}"
                    alt="${escapeHTML(item.name)}"
                    loading="lazy"
                >`
                : `<div class="checkout-item-image-placeholder">
                    NO IMAGE
                </div>`;

            return `
                <article class="checkout-item">
                    ${imageHTML}

                    <div class="item-info">
                        <strong>${escapeHTML(item.name)}</strong>
                        <p>Size: ${escapeHTML(item.size)}</p>
                        <p>Quantity: ${item.quantity}</p>
                        <p>${formatMoney(item.price)} / item</p>
                    </div>

                    <div class="item-price">
                        ${formatMoney(item.price * item.quantity)}
                    </div>
                </article>
            `;
        }).join("");

        checkoutItems.querySelectorAll(".checkout-item-image").forEach(img => {
            img.addEventListener("error", () => {
                const placeholder = document.createElement("div");
                placeholder.className = "checkout-item-image-placeholder";
                placeholder.textContent = "NO IMAGE";
                img.replaceWith(placeholder);
            }, { once: true });
        });
    }

    function loadOrders() {
        try {
            const data = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    }

    /* =========================================
       ĐẶT HÀNG
    ========================================= */

    form.addEventListener("submit", event => {
        event.preventDefault();
        hideNotice();

        // Phòng trường hợp đã đăng xuất ở tab khác
        const user = getSessionUser();
        if (!user) {
            window.location.replace("login.html");
            return;
        }

        const currentCart = loadCart();
        if (currentCart.length === 0) {
            renderCart();
            showNotice("Your cart is empty. Please select products first.");
            return;
        }

        if (!form.reportValidity()) return;

        const customerName = nameInput.value.trim();
        const customerPhone = phoneInput.value.trim();
        const customerAddress = addressInput.value.trim();
        const orderNote = document.getElementById("orderNote").value.trim();
        const paymentMethod =
            form.querySelector('input[name="paymentMethod"]:checked')?.value || "cod";

        if (!customerName || !customerPhone || !customerAddress) {
            showNotice("Please complete all required shipping information.");
            return;
        }

        const subtotal = currentCart.reduce((sum, item) => sum + item.price * item.quantity, 0);

        const order = {
            id: "LS" + Date.now(),
            customerName,
            customerPhone,
            // Luôn lấy email từ tài khoản để đơn hàng hiện đúng trong trang Account
            customerEmail: String(user.email).toLowerCase(),
            address: customerAddress,
            note: orderNote,
            paymentMethod,
            items: currentCart.map(item => ({ ...item })),
            subtotal,
            shippingFee: SHIPPING_FEE,
            total: subtotal + SHIPPING_FEE,
            status: "pending",
            date: new Date().toISOString()
        };

        try {
            const orders = loadOrders();
            orders.push(order);
            localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

            // Xóa giỏ hàng sau khi đã lưu đơn hàng thành công
            localStorage.setItem(CART_KEY, JSON.stringify([]));
            window.dispatchEvent(new Event("cartUpdated"));

            form.reset();
            prefillCustomer();
            renderCart();

            placeOrderBtn.disabled = true;
            placeOrderBtn.textContent = "ORDER PLACED SUCCESSFULLY";

            showNotice(
                "Your order has been placed successfully! Order ID: " + order.id +
                ". Redirecting to your account...",
                "success"
            );

            // Chuyển sang trang Account để xem đơn trong My Orders
            setTimeout(() => {
                window.location.href = "account.html";
            }, 1800);
        } catch (error) {
            console.error("Unable to save order:", error);
            showNotice(
                "Unable to save your order. Please check your browser and try again."
            );
        }
    });

    window.addEventListener("storage", event => {
        if (event.key === CART_KEY || event.key === null) {
            renderCart();
        }
    });

    window.addEventListener("cartUpdated", renderCart);

    renderCart();
});