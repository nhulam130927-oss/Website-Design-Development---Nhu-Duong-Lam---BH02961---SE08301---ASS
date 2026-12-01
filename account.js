document.addEventListener("DOMContentLoaded", () => {
    // Cùng khóa với login.js
    const USERS_KEY = "lonelyStonieUsers";
    const CURRENT_USER_KEY = "lonelyStonieCurrentUser";
    const ORDERS_KEY = "lonelyStonieOrders";

    const notice = document.getElementById("accountNotice");
    const profileForm = document.getElementById("profileForm");
    const signOutBtn = document.getElementById("signOutBtn");

    const profileTitle = document.getElementById("profileTitle");
    const profileName = document.getElementById("profileName");
    const profilePhone = document.getElementById("profilePhone");
    const profileEmail = document.getElementById("profileEmail");
    const profileAddress = document.getElementById("profileAddress");
    const myOrdersList = document.getElementById("myOrdersList");

    function getCurrentUser() {
        try {
            const user = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
            return user && typeof user === "object" ? user : null;
        } catch {
            return null;
        }
    }

    function setCurrentUser(user) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    }

    function loadUsers() {
        try {
            const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
            return Array.isArray(users) ? users : [];
        } catch {
            return [];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function showNotice(message, type = "success") {
        notice.textContent = message;
        notice.className = "notice " + type;
        notice.hidden = false;
    }

    function formatMoney(value) {
        return (Number(value) || 0).toLocaleString("vi-VN") + "₫";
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

    function renderMyOrders(user) {
        let orders = [];
        try {
            orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
            if (!Array.isArray(orders)) orders = [];
        } catch {
            orders = [];
        }

        // Chỉ hiện đơn của đúng email này
        const matched = orders.filter(order =>
            order &&
            order.customerEmail &&
            user.email &&
            order.customerEmail.toLowerCase() === user.email.toLowerCase()
        );

        if (!matched.length) {
            myOrdersList.innerHTML = `
                <div class="empty-box">
                    <p>No orders found yet.</p>
                    <a href="products.html" class="secondary-btn">BROWSE PRODUCTS</a>
                </div>
            `;
            return;
        }

        myOrdersList.innerHTML = matched.slice().reverse().map(order => `
            <article class="order-item">
                <div class="order-item-top">
                    <strong>#${escapeHTML(order.id || "ORDER")}</strong>
                    <span class="status-pill">
                        ${escapeHTML((order.status || "pending").toUpperCase())}
                    </span>
                </div>
                <p class="order-meta">
                    ${escapeHTML(order.customerName || user.fullName)}
                    · ${escapeHTML(order.address || "No address")}
                </p>
                <div class="order-item-bottom">
                    <span>${Array.isArray(order.items) ? order.items.length : 0} items</span>
                    <strong>${formatMoney(order.total)}</strong>
                </div>
            </article>
        `).join("");
    }

    function renderProfile(user) {
        profileTitle.textContent = user.fullName || "Customer";
        profileName.value = user.fullName || "";
        profilePhone.value = user.phone || "";
        profileEmail.value = user.email || "";
        profileAddress.value = user.address || "";
        renderMyOrders(user);
    }

    // Chưa đăng nhập -> về trang đăng nhập
    const user = getCurrentUser();
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    renderProfile(user);

    // UPDATE PROFILE
    profileForm.addEventListener("submit", event => {
        event.preventDefault();

        const current = getCurrentUser();
        if (!current) {
            window.location.href = "login.html";
            return;
        }

        const updated = {
            ...current,
            fullName: profileName.value.trim(),
            phone: profilePhone.value.trim(),
            address: profileAddress.value.trim()
        };

        setCurrentUser(updated);

        // Cập nhật trong danh sách tài khoản (giữ nguyên mật khẩu và role)
        const users = loadUsers().map(u =>
            u.email && u.email.toLowerCase() === current.email.toLowerCase()
                ? { ...u, fullName: updated.fullName, phone: updated.phone, address: updated.address }
                : u
        );
        saveUsers(users);

        renderProfile(updated);
        showNotice("Profile updated successfully.");
    });

    // SIGN OUT
    signOutBtn.addEventListener("click", () => {
        localStorage.removeItem(CURRENT_USER_KEY);
        sessionStorage.removeItem("lonelyStonieUser");
        window.location.href = "home.html";
    });
});