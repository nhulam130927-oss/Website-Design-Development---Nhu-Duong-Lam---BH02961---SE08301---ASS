"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const USERS_KEY = "lonelyStonieUsers";
    const CURRENT_USER_KEY = "lonelyStonieCurrentUser";

    const loginTab = document.getElementById("loginTab");
    const registerTab = document.getElementById("registerTab");

    const accountForm = document.getElementById("accountForm");
    const formTitle = document.getElementById("formTitle");
    const formDescription = document.getElementById("formDescription");

    const nameGroup = document.getElementById("nameGroup");
    const phoneGroup = document.getElementById("phoneGroup");
    const addressGroup = document.getElementById("addressGroup");
    const confirmGroup = document.getElementById("confirmGroup");

    const fullNameInput = document.getElementById("fullName");
    const phoneInput = document.getElementById("phone");
    const emailInput = document.getElementById("email");
    const addressInput = document.getElementById("address");
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirmPassword");

    const formMessage = document.getElementById("formMessage");
    const submitButton = document.getElementById("submitButton");
    const switchText = document.getElementById("switchText");
    const switchButton = document.getElementById("switchButton");

    if (
        !loginTab ||
        !registerTab ||
        !accountForm ||
        !emailInput ||
        !passwordInput ||
        !formMessage
    ) {
        return;
    }

    let currentMode = "login";

    const DEFAULT_USERS = [
        {
            fullName: "Store Admin",
            email: "admin@gmail.com",
            password: "Admin123",
            role: "admin"
        },
        {
            fullName: "Customer Demo",
            email: "customer@gmail.com",
            password: "Customer123",
            role: "customer",
            phone: "",
            address: ""
        }
    ];

    /* =========================================
       LƯU TRỮ
    ========================================= */

    function loadUsers() {
        try {
            const raw = localStorage.getItem(USERS_KEY);
            if (!raw) {
                localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
                return [...DEFAULT_USERS];
            }

            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed) || parsed.length === 0) {
                localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
                return [...DEFAULT_USERS];
            }

            const hasAdmin = parsed.some(u => u && u.role === "admin");
            if (!hasAdmin) {
                parsed.unshift(DEFAULT_USERS[0]);
                localStorage.setItem(USERS_KEY, JSON.stringify(parsed));
            }

            return parsed;
        } catch {
            return [...DEFAULT_USERS];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function getSession() {
        try {
            const user = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
            return user && typeof user === "object" && user.email ? user : null;
        } catch {
            return null;
        }
    }

    // Phiên đăng nhập: dùng chung cho Home, Account, Orders, Cart, Checkout
    function saveSession(user) {
        const safeUser = {
            fullName: user.fullName,
            email: user.email,
            role: user.role === "admin" ? "admin" : "customer",
            phone: user.phone || "",
            address: user.address || ""
        };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
        sessionStorage.setItem("lonelyStonieUser", safeUser.fullName);
    }

    function goAfterLogin(role) {
        window.location.href = role === "admin" ? "orders.html" : "home.html";
    }

    // Đã đăng nhập rồi: KHÔNG tự chuyển trang, chỉ báo trạng thái và cho người dùng chọn
    const existing = getSession();
    if (existing) {
        const tabs = document.querySelector(".form-tabs");
        if (tabs) tabs.style.display = "none";
        accountForm.style.display = "none";
        switchText.style.display = "none";

        formTitle.textContent = "You're already signed in";
        formDescription.textContent =
            (existing.fullName || "Customer") + " · " + existing.email +
            (existing.role === "admin" ? " (Admin)" : "");

        const box = document.createElement("div");
        box.style.cssText = "display:flex;flex-direction:column;gap:12px;margin-top:8px;";

        function makeLink(text, href, primary) {
            const a = document.createElement("a");
            a.href = href;
            a.textContent = text;
            if (primary) a.className = "submit-button";
            a.style.cssText =
                "display:flex;align-items:center;justify-content:center;" +
                "text-decoration:none;height:46px;font-size:12px;font-weight:700;" +
                "letter-spacing:1.5px;" +
                (primary ? "" : "border:1px solid #111;color:#111;background:#fff;");
            return a;
        }

        if (existing.role === "admin") {
            box.appendChild(makeLink("GO TO ORDER MANAGEMENT", "orders.html", true));
        } else {
            box.appendChild(makeLink("GO TO MY ACCOUNT", "account.html", true));
        }
        box.appendChild(makeLink("BACK TO STORE", "home.html", false));

        const signOut = document.createElement("button");
        signOut.type = "button";
        signOut.textContent = "SIGN OUT / USE ANOTHER ACCOUNT";
        signOut.style.cssText =
            "height:46px;font-size:12px;font-weight:700;letter-spacing:1.5px;" +
            "border:1px solid #cccccc;background:#fff;color:#777;cursor:pointer;";
        signOut.addEventListener("click", () => {
            localStorage.removeItem(CURRENT_USER_KEY);
            sessionStorage.removeItem("lonelyStonieUser");
            window.location.reload();
        });
        box.appendChild(signOut);

        formMessage.insertAdjacentElement("afterend", box);
        return;
    }

    /* =========================================
       GIAO DIỆN
    ========================================= */

    function showMessage(text, type = "error") {
        formMessage.textContent = text;
        formMessage.className = "message " + type;
    }

    function clearMessage() {
        formMessage.textContent = "";
        formMessage.className = "message";
    }

    function setMode(mode) {
        currentMode = mode;
        clearMessage();
        accountForm.reset();

        const isRegister = mode === "register";

        registerTab.classList.toggle("active", isRegister);
        loginTab.classList.toggle("active", !isRegister);

        nameGroup.hidden = !isRegister;
        phoneGroup.hidden = !isRegister;
        addressGroup.hidden = !isRegister;
        confirmGroup.hidden = !isRegister;

        fullNameInput.required = isRegister;
        phoneInput.required = isRegister;
        addressInput.required = isRegister;
        confirmPasswordInput.required = isRegister;

        if (isRegister) {
            formTitle.textContent = "Create Customer Account";
            formDescription.textContent = "Register to shop, save your shipping address and track orders.";
            passwordInput.autocomplete = "new-password";
            submitButton.textContent = "REGISTER CUSTOMER";
            switchText.firstChild.textContent = "Already have an account? ";
            switchButton.textContent = "Sign In";
        } else {
            formTitle.textContent = "Sign In";
            formDescription.textContent = "Sign in with your Customer or Admin account.";
            passwordInput.autocomplete = "current-password";
            submitButton.textContent = "SIGN IN";
            switchText.firstChild.textContent = "Don't have a customer account? ";
            switchButton.textContent = "Register";
        }
    }

    loginTab.addEventListener("click", () => setMode("login"));
    registerTab.addEventListener("click", () => setMode("register"));
    switchButton.addEventListener("click", () => {
        setMode(currentMode === "login" ? "register" : "login");
    });

    /* =========================================
       GỬI FORM
    ========================================= */

    accountForm.addEventListener("submit", event => {
        event.preventDefault();
        clearMessage();

        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;
        const users = loadUsers();

        // ---------- ĐĂNG KÝ ----------
        if (currentMode === "register") {
            const fullName = fullNameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const confirmPassword = confirmPasswordInput.value;

            if (!fullName) {
                showMessage("Please enter your full name.");
                fullNameInput.focus();
                return;
            }

            if (!/^[0-9+\s().-]{8,15}$/.test(phone)) {
                showMessage("Please enter a valid phone number.");
                phoneInput.focus();
                return;
            }

            if (!address) {
                showMessage("Please enter your shipping address.");
                addressInput.focus();
                return;
            }

            if (password.length < 8) {
                showMessage("Password must be at least 8 characters long.");
                passwordInput.focus();
                return;
            }

            if (password !== confirmPassword) {
                showMessage("Passwords do not match.");
                confirmPasswordInput.focus();
                return;
            }

            if (users.some(user => (user.email || "").toLowerCase() === email)) {
                showMessage("This email is already registered.");
                emailInput.focus();
                return;
            }

            const newCustomer = {
                fullName,
                email,
                password,
                role: "customer",
                phone,
                address
            };

            users.push(newCustomer);
            saveUsers(users);
            saveSession(newCustomer);

            showMessage("Customer account created! Redirecting to store...", "success");
            setTimeout(() => goAfterLogin("customer"), 800);
            return;
        }

        // ---------- ĐĂNG NHẬP ----------
        const matchedUser = users.find(
            item => (item.email || "").toLowerCase() === email && item.password === password
        );

        if (!matchedUser) {
            showMessage("Incorrect email or password.");
            return;
        }

        const role = matchedUser.role === "admin" ? "admin" : "customer";
        saveSession({ ...matchedUser, role });

        if (role === "admin") {
            showMessage("Signed in as Admin. Redirecting to Order Management...", "success");
        } else {
            showMessage("Signed in as Customer. Redirecting to store...", "success");
        }

        setTimeout(() => goAfterLogin(role), 800);
    });

    setMode("login");
});