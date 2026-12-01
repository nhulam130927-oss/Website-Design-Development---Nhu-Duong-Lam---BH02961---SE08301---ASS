"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "lonelyStonieOrders";

    const $ = (selector) => document.querySelector(selector);

    const totalOrdersElement = $("#totalOrders");
    const pendingOrdersElement = $("#pendingOrders");
    const completedOrdersElement = $("#completedOrders");
    const totalRevenueElement = $("#totalRevenue");

    const tableBody = $("#ordersTableBody");
    const emptyOrders = $("#emptyOrders");
    const orderCount = $("#orderCount");
    const footerText = $("#ordersFooterText");

    const searchInput = $("#searchOrder");
    const statusFilter = $("#statusFilter");

    const modal = $("#orderModal");
    const modalContent = $("#orderDetailsContent");
    const closeModalButton = $("#closeOrderModal");
    const closeModalBottom = $("#closeOrderModalBottom");

    /* =========================================
       KIỂM TRA QUYỀN ADMIN
       (đọc cùng khóa với login.js)
    ========================================= */

    function getSessionUser() {
        try {
            const raw = localStorage.getItem("lonelyStonieCurrentUser");
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === "object" ? parsed : null;
        } catch {
            return null;
        }
    }

    const sessionUser = getSessionUser();

    if (!sessionUser) {
        window.location.replace("login.html");
        return;
    }

    if (sessionUser.role !== "admin") {
        alert("Admin access only. Please sign in with an Admin account.");
        window.location.replace("home.html");
        return;
    }

    /* =========================================
       DỮ LIỆU ĐƠN HÀNG
    ========================================= */

    let orders = [];

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function formatMoney(value) {
        const amount = Number(value);
        return (Number.isFinite(amount) ? amount : 0).toLocaleString("en-US") + " ₫";
    }

    function getValue(object, keys, fallback = "") {
        for (const key of keys) {
            if (
                object &&
                object[key] !== undefined &&
                object[key] !== null &&
                object[key] !== ""
            ) {
                return object[key];
            }
        }
        return fallback;
    }

    function getOrderId(order, index) {
        return String(getValue(
            order,
            ["id", "orderId", "orderID", "code"],
            `LS-${String(index + 1).padStart(4, "0")}`
        ));
    }

    function getCustomer(order) {
        const info = order.customer || order.customerInfo || order.shippingInfo || {};
        return {
            name: String(getValue(
                order,
                ["customerName", "fullName", "name"],
                getValue(info, ["customerName", "fullName", "name"], "Customer")
            )),
            phone: String(getValue(
                order,
                ["customerPhone", "phone", "phoneNumber"],
                getValue(info, ["customerPhone", "phone", "phoneNumber"], "")
            )),
            email: String(getValue(
                order,
                ["customerEmail", "email"],
                getValue(info, ["customerEmail", "email"], "")
            )),
            address: String(getValue(
                order,
                ["address", "customerAddress", "shippingAddress"],
                getValue(info, ["address", "customerAddress", "shippingAddress"], "")
            ))
        };
    }

    function getItems(order) {
        const value = getValue(order, ["items", "cartItems", "products", "orderItems"], []);
        return Array.isArray(value) ? value : [];
    }

    function getItemName(item) {
        return String(getValue(item, ["name", "productName", "title"], "Product"));
    }

    function getItemSize(item) {
        return String(getValue(item, ["size", "selectedSize"], "M"));
    }

    function getItemQuantity(item) {
        const quantity = Number(getValue(item, ["quantity", "qty", "count"], 1));
        return Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
    }

    function getItemPrice(item) {
        const price = Number(getValue(item, ["price", "unitPrice", "salePrice"], 0));
        return Number.isFinite(price) && price >= 0 ? price : 0;
    }

    function getItemCount(order) {
        return getItems(order).reduce((total, item) => total + getItemQuantity(item), 0);
    }

    function getSubtotal(order) {
        const stored = Number(order.subtotal);
        if (Number.isFinite(stored) && stored >= 0) {
            return stored;
        }
        return getItems(order).reduce(
            (total, item) => total + getItemPrice(item) * getItemQuantity(item),
            0
        );
    }

    function getShipping(order) {
        const fee = Number(order.shippingFee);
        return Number.isFinite(fee) && fee >= 0 ? fee : 0;
    }

    function getTotal(order) {
        const total = Number(getValue(
            order,
            ["total", "totalAmount", "grandTotal", "finalTotal", "orderTotal"],
            NaN
        ));
        if (Number.isFinite(total) && total >= 0) {
            return total;
        }
        return getSubtotal(order) + getShipping(order);
    }

    function getDate(order) {
        return getValue(order, ["date", "createdAt", "orderDate", "timestamp"], "");
    }

    function formatDate(value) {
        if (!value) return "—";
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return String(value);
        }
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }).format(date);
    }

    function normalizeStatus(value) {
        const status = String(value || "pending").trim().toLowerCase();
        const map = {
            pending: "pending",
            waiting: "pending",
            processing: "processing",
            confirmed: "processing",
            shipped: "processing",
            completed: "completed",
            delivered: "completed",
            success: "completed",
            cancelled: "cancelled",
            canceled: "cancelled"
        };
        return map[status] || "pending";
    }

    function getStatusLabel(status) {
        const labels = {
            pending: "Pending",
            processing: "Processing",
            completed: "Completed",
            cancelled: "Cancelled"
        };
        return labels[normalizeStatus(status)];
    }

    function getStatusHTML(status) {
        const normalized = normalizeStatus(status);
        return `
            <span class="status-badge status-${normalized}">
                ${escapeHTML(getStatusLabel(normalized))}
            </span>
        `;
    }

    function loadOrders() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            const data = saved ? JSON.parse(saved) : [];

            if (Array.isArray(data)) {
                orders = data.filter(item => item && typeof item === "object");
            } else if (data && Array.isArray(data.orders)) {
                orders = data.orders;
            } else {
                orders = [];
            }
        } catch (error) {
            console.error("Failed to load orders from checkout:", error);
            orders = [];
        }
    }

    function saveOrders() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
            return true;
        } catch (error) {
            console.error("Failed to save orders:", error);
            alert("Unable to save order changes. Please try again.");
            return false;
        }
    }

    function findOrderIndex(id) {
        return orders.findIndex((order, index) => getOrderId(order, index) === String(id));
    }

    /* =========================================
       HIỂN THỊ
    ========================================= */

    function renderStatistics() {
        const pending = orders.filter(order => normalizeStatus(order.status) === "pending").length;
        const completed = orders.filter(order => normalizeStatus(order.status) === "completed").length;

        const revenue = orders.reduce((sum, order) => {
            return normalizeStatus(order.status) === "completed"
                ? sum + getTotal(order)
                : sum;
        }, 0);

        totalOrdersElement.textContent = orders.length;
        pendingOrdersElement.textContent = pending;
        completedOrdersElement.textContent = completed;
        totalRevenueElement.textContent = formatMoney(revenue);
    }

    function getFilteredOrders() {
        const keyword = searchInput.value.trim().toLowerCase();
        const filterStatus = statusFilter.value;

        return orders
            .map((order, index) => ({ order, index }))
            .filter(({ order, index }) => {
                const customer = getCustomer(order);
                const text = [
                    getOrderId(order, index),
                    customer.name,
                    customer.phone,
                    customer.email,
                    customer.address
                ].join(" ").toLowerCase();

                const matchesKeyword = text.includes(keyword);
                const matchesStatus =
                    filterStatus === "all" || normalizeStatus(order.status) === filterStatus;

                return matchesKeyword && matchesStatus;
            })
            .sort((a, b) => {
                const dateA = new Date(getDate(a.order)).getTime() || 0;
                const dateB = new Date(getDate(b.order)).getTime() || 0;
                return dateB - dateA;
            });
    }

    function renderOrders() {
        const filtered = getFilteredOrders();

        tableBody.innerHTML = "";
        orderCount.textContent = `${filtered.length} ${filtered.length === 1 ? "order" : "orders"}`;
        emptyOrders.hidden = filtered.length > 0;

        if (filtered.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="table-loading">
                        ${orders.length === 0
                            ? "No orders yet. Place an order on the Checkout page."
                            : "No matching orders found."}
                    </td>
                </tr>
            `;
            footerText.textContent = orders.length === 0
                ? "No orders recorded."
                : "No matching results.";
            return;
        }

        filtered.forEach(({ order, index }) => {
            const id = getOrderId(order, index);
            const customer = getCustomer(order);
            const count = getItemCount(order);
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>
                    <span class="order-id">#${escapeHTML(id)}</span>
                </td>

                <td>
                    <span class="customer-name">
                        ${escapeHTML(customer.name)}
                    </span>
                    <span class="customer-contact">
                        ${escapeHTML(customer.phone || customer.email || "No contact info")}
                    </span>
                </td>

                <td>${escapeHTML(formatDate(getDate(order)))}</td>

                <td>${count} ${count === 1 ? "item" : "items"}</td>

                <td>
                    <span class="order-amount">
                        ${escapeHTML(formatMoney(getTotal(order)))}
                    </span>
                </td>

                <td>${getStatusHTML(order.status)}</td>

                <td>
                    <div class="order-actions">
                        <button type="button"
                            class="action-btn"
                            data-action="view"
                            data-id="${escapeHTML(id)}">
                            Details
                        </button>

                        <button type="button"
                            class="action-btn"
                            data-action="status"
                            data-id="${escapeHTML(id)}">
                            Update
                        </button>

                        <button type="button"
                            class="action-btn danger-btn"
                            data-action="delete"
                            data-id="${escapeHTML(id)}">
                            Delete
                        </button>
                    </div>
                </td>
            `;

            tableBody.appendChild(row);
        });

        footerText.textContent =
            `Showing ${filtered.length} of ${orders.length} ${orders.length === 1 ? "order" : "orders"}.`;
    }

    function renderAll() {
        renderStatistics();
        renderOrders();
    }

    /* =========================================
       CHI TIẾT / ĐỔI TRẠNG THÁI / XÓA
    ========================================= */

    function openModal(id) {
        const index = findOrderIndex(id);
        if (index < 0) {
            alert("Order not found.");
            return;
        }

        const order = orders[index];
        const customer = getCustomer(order);
        const items = getItems(order);
        const totalItems = getItemCount(order);

        const itemRows = items.length
            ? items.map(item => `
                <tr>
                    <td>
                        <strong>${escapeHTML(getItemName(item))}</strong>
                        <br>
                        <span class="customer-contact">
                            Size: ${escapeHTML(getItemSize(item))}
                        </span>
                    </td>
                    <td>${getItemQuantity(item)}</td>
                    <td>${escapeHTML(formatMoney(getItemPrice(item)))}</td>
                    <td>
                        ${escapeHTML(formatMoney(getItemPrice(item) * getItemQuantity(item)))}
                    </td>
                </tr>
            `).join("")
            : `<tr><td colspan="4">No items in this order.</td></tr>`;

        const payment = order.paymentMethod === "bank"
            ? "Bank Transfer"
            : "Cash on Delivery (COD)";

        modalContent.innerHTML = `
            <div class="order-details-grid">
                <div class="detail-card">
                    <span class="detail-label">Order ID</span>
                    <span class="detail-value">#${escapeHTML(getOrderId(order, index))}</span>
                </div>

                <div class="detail-card">
                    <span class="detail-label">Order Date</span>
                    <span class="detail-value">${escapeHTML(formatDate(getDate(order)))}</span>
                </div>

                <div class="detail-card">
                    <span class="detail-label">Customer</span>
                    <span class="detail-value">${escapeHTML(customer.name)}</span>
                </div>

                <div class="detail-card">
                    <span class="detail-label">Phone Number</span>
                    <span class="detail-value">${escapeHTML(customer.phone || "Not provided")}</span>
                </div>

                <div class="detail-card">
                    <span class="detail-label">Email</span>
                    <span class="detail-value">${escapeHTML(customer.email || "Not provided")}</span>
                </div>

                <div class="detail-card">
                    <span class="detail-label">Shipping Address</span>
                    <span class="detail-value">${escapeHTML(customer.address || "Not provided")}</span>
                </div>

                <div class="detail-card">
                    <span class="detail-label">Payment Method</span>
                    <span class="detail-value">${escapeHTML(payment)}</span>
                </div>

                <div class="detail-card">
                    <span class="detail-label">Status</span>
                    ${getStatusHTML(order.status)}
                </div>
            </div>

            <div class="modal-section">
                <h3>Ordered Items (${totalItems})</h3>

                <div class="table-wrapper">
                    <table class="modal-items">
                        <thead>
                            <tr>
                                <th>Product / Size</th>
                                <th>Qty</th>
                                <th>Unit Price</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>${itemRows}</tbody>
                    </table>
                </div>

                <div class="modal-total">
                    <span>Subtotal</span>
                    <span>${escapeHTML(formatMoney(getSubtotal(order)))}</span>
                </div>

                <div class="modal-total">
                    <span>Shipping Fee</span>
                    <span>${escapeHTML(formatMoney(getShipping(order)))}</span>
                </div>

                <div class="modal-total">
                    <span>Total Payment</span>
                    <span>${escapeHTML(formatMoney(getTotal(order)))}</span>
                </div>

                ${order.note ? `
                    <div class="detail-card" style="margin-top:16px">
                        <span class="detail-label">Customer Note</span>
                        <span class="detail-value">${escapeHTML(order.note)}</span>
                    </div>
                ` : ""}
            </div>

            <div class="modal-actions">
                <button type="button"
                    class="action-btn"
                    data-action="status"
                    data-id="${escapeHTML(getOrderId(order, index))}">
                    Update Status
                </button>

                <button type="button"
                    class="secondary-btn"
                    data-action="close-modal">
                    Close
                </button>
            </div>
        `;

        modal.hidden = false;
        modal.classList.add("show");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeModal() {
        modal.classList.remove("show");
        modal.hidden = true;
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    }

    function updateStatus(id) {
        const index = findOrderIndex(id);
        if (index < 0) {
            alert("Order not found.");
            return;
        }

        const order = orders[index];
        const choice = window.prompt(
            `Order #${getOrderId(order, index)}\n\n` +
            "1 - Pending\n" +
            "2 - Processing\n" +
            "3 - Completed\n" +
            "4 - Cancelled\n\n" +
            "Enter a number from 1 to 4:"
        );

        if (choice === null) return;

        const statusMap = {
            "1": "pending",
            "2": "processing",
            "3": "completed",
            "4": "cancelled"
        };

        if (!statusMap[choice]) {
            alert("Invalid selection.");
            return;
        }

        const previous = order.status;
        order.status = statusMap[choice];

        if (!saveOrders()) {
            order.status = previous;
            return;
        }

        renderAll();

        if (!modal.hidden) {
            openModal(id);
        }

        alert("Order status updated.");
    }

    function deleteOrder(id) {
        const index = findOrderIndex(id);
        if (index < 0) {
            alert("Order not found.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete order #${getOrderId(orders[index], index)}?`
        );

        if (!confirmed) return;

        const deleted = orders.splice(index, 1)[0];

        if (!saveOrders()) {
            orders.splice(index, 0, deleted);
            return;
        }

        closeModal();
        renderAll();
    }

    /* =========================================
       SỰ KIỆN
    ========================================= */

    searchInput.addEventListener("input", renderOrders);
    statusFilter.addEventListener("change", renderOrders);

    document.addEventListener("click", event => {
        const actionButton = event.target.closest("[data-action]");

        if (actionButton) {
            const action = actionButton.dataset.action;
            const id = actionButton.dataset.id;

            if (action === "view") openModal(id);
            if (action === "status") updateStatus(id);
            if (action === "delete") deleteOrder(id);
            if (action === "close-modal") closeModal();
            return;
        }

        if (event.target.matches("[data-close-modal]")) {
            closeModal();
        }
    });

    closeModalButton?.addEventListener("click", closeModal);
    closeModalBottom?.addEventListener("click", closeModal);

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !modal.hidden) {
            closeModal();
        }
    });

    window.addEventListener("storage", event => {
        if (event.key === STORAGE_KEY || event.key === null) {
            loadOrders();
            renderAll();
        }
    });

    loadOrders();
    renderAll();
});