document.addEventListener("DOMContentLoaded", () => {
    const link = document.getElementById("homeAccountLink");
    const nameEl = document.getElementById("homeAccountName");
    if (!link || !nameEl) return;

    // Cùng khóa với login.js và account.js
    let user = null;
    try {
        user = JSON.parse(localStorage.getItem("lonelyStonieCurrentUser"));
    } catch {
        user = null;
    }

    // Chưa đăng nhập -> đến trang đăng nhập
    if (!user || typeof user !== "object" || !user.fullName) {
        link.href = "login.html";
        return;
    }

    // Đã đăng nhập -> hiện đúng tên đầy đủ như trang Account
    const fullName = user.fullName.trim();
    nameEl.textContent = fullName.toUpperCase();
    nameEl.title = fullName;
    link.title = "Tài khoản của " + fullName;
    link.setAttribute("aria-label", "Tài khoản của " + fullName);

    // Tất cả đều vào trang hồ sơ (admin có thêm link QUẢN LÝ ĐƠN trên menu)
    link.href = "account.html";
});