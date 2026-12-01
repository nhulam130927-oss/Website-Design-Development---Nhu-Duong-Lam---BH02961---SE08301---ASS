/* =========================================
   LONELY STONIE - AUTH / ROLE GUARD
   Dùng chung cho mọi trang.

   Cách dùng (đặt trong <head>, KHÔNG dùng defer):
     <script src="auth.js" data-require="admin"></script>     chỉ admin
     <script src="auth.js" data-require="customer"></script>  trang mua hàng (admin vẫn vào được)
     <script src="auth.js" data-require="login"></script>     ai đã đăng nhập cũng được
     <script src="auth.js"></script>                          trang công khai (chỉ ẩn/hiện menu)
========================================= */
(function () {
    "use strict";

    var CURRENT_USER_KEY = "lonelyStonieCurrentUser";
    var REQUIRE = document.currentScript
        ? document.currentScript.getAttribute("data-require")
        : null;

    function getUser() {
        try {
            var user = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
            return user && typeof user === "object" && user.email ? user : null;
        } catch (e) {
            return null;
        }
    }

    function isLoggedIn() {
        return !!getUser();
    }

    function isAdmin() {
        var user = getUser();
        return !!user && user.role === "admin";
    }

    function signOut() {
        localStorage.removeItem(CURRENT_USER_KEY);
        sessionStorage.removeItem("lonelyStonieUser");
        window.location.href = "home.html";
    }

    window.LSAuth = {
        getUser: getUser,
        isLoggedIn: isLoggedIn,
        isAdmin: isAdmin,
        signOut: signOut
    };

    /* ---------- CHẶN TRUY CẬP THEO QUYỀN ---------- */

    var user = getUser();

    if (REQUIRE === "admin") {
        if (!user) {
            window.location.replace("login.html");
        } else if (user.role !== "admin") {
            alert("Bạn không có quyền truy cập trang này.");
            window.location.replace("home.html");
        }
    } else if (REQUIRE === "customer") {
        // Admin cũng được vào các trang mua hàng, không chặn
    } else if (REQUIRE === "login") {
        if (!user) {
            window.location.replace("login.html");
        }
    }

    /* ---------- MENU THEO QUYỀN ---------- */

    document.addEventListener("DOMContentLoaded", function () {
        var menu = document.querySelector(".nav-menu");
        if (!menu) return;

        var ordersLinks = menu.querySelectorAll('a[href^="orders.html"]');

        if (isAdmin()) {
            // Admin: luôn có link quản lý đơn hàng
            if (!ordersLinks.length) {
                var a = document.createElement("a");
                a.href = "orders.html";
                a.textContent = "QUẢN LÝ ĐƠN";
                menu.appendChild(a);
            } else {
                ordersLinks.forEach(function (link) {
                    link.textContent = "QUẢN LÝ ĐƠN";
                });
            }
        } else {
            // Khách / chưa đăng nhập: ẩn link quản lý đơn hàng
            ordersLinks.forEach(function (link) {
                link.remove();
            });
        }
    });
})();