
// GET HTML ELEMENTS
const authForm = document.getElementById("authForm");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const nameGroup = document.getElementById("nameGroup");
const fullName = document.getElementById("fullName");

const confirmGroup = document.getElementById("confirmGroup");
const confirmPassword = document.getElementById("confirmPassword");

const email = document.getElementById("email");
const password = document.getElementById("password");

const submitButton = document.getElementById("submitButton");
const switchText = document.getElementById("switchText");
const switchMode = document.getElementById("switchMode");

const togglePassword = document.getElementById("togglePassword");

const forgotPassword = document.getElementById("forgotPassword");
const forgotButton = document.getElementById("forgotButton");

const formMessage = document.getElementById("formMessage");

// CURRENT MODE
let currentMode = "login";


// DISPLAY MESSAGE
function showMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = "message " + type;
}


// CLEAR MESSAGE
function clearMessage() {
    formMessage.textContent = "";
    formMessage.className = "message";
}


// SWITCH LOGIN / REGISTER
function changeMode(mode) {

    currentMode = mode;

    clearMessage();
    authForm.reset();

    password.type = "password";
    togglePassword.textContent = "SHOW";

    if (mode === "register") {

        // REGISTER MODE
        formTitle.textContent = "Create Account";

        formSubtitle.textContent =
            "Join our streetwear community.";

        nameGroup.classList.remove("hidden");
        confirmGroup.classList.remove("hidden");

        fullName.required = true;
        confirmPassword.required = true;

        loginTab.classList.remove("active");
        registerTab.classList.add("active");

        submitButton.textContent = "REGISTER";

        switchText.firstChild.textContent =
            "Already have an account? ";

        switchMode.textContent = "Sign In";

        forgotPassword.classList.add("hidden");

        password.autocomplete = "new-password";

    } else {

        // LOGIN MODE
        formTitle.textContent = "Sign In";

        formSubtitle.textContent = "Welcome back.";

        nameGroup.classList.add("hidden");
        confirmGroup.classList.add("hidden");

        fullName.required = false;
        confirmPassword.required = false;

        loginTab.classList.add("active");
        registerTab.classList.remove("active");

        submitButton.textContent = "SIGN IN";

        switchText.firstChild.textContent =
            "Don't have an account? ";

        switchMode.textContent = "Register";

        forgotPassword.classList.remove("hidden");

        password.autocomplete = "current-password";
    }
}


// CLICK LOGIN TAB
loginTab.addEventListener("click", function () {
    changeMode("login");
});


// CLICK REGISTER TAB
registerTab.addEventListener("click", function () {
    changeMode("register");
});


// SWITCH MODE BUTTON
switchMode.addEventListener("click", function () {

    if (currentMode === "login") {
        changeMode("register");
    } else {
        changeMode("login");
    }

});


// SHOW / HIDE PASSWORD
togglePassword.addEventListener("click", function () {

    if (password.type === "password") {

        password.type = "text";
        togglePassword.textContent = "HIDE";

    } else {

        password.type = "password";
        togglePassword.textContent = "SHOW";

    }

});


// FORGOT PASSWORD
forgotButton.addEventListener("click", function () {

    alert(
        "Password reset functionality will be added in the next development phase."
    );

});


// SUBMIT FORM
authForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const emailValue = email.value.trim();
    const passwordValue = password.value;

    // CHECK REGISTER
    if (currentMode === "register") {

        const nameValue = fullName.value.trim();
        const confirmValue = confirmPassword.value;

        // CHECK NAME
        if (nameValue === "") {

            showMessage(
                "Please enter your full name.",
                "error"
            );

            fullName.focus();
            return;
        }

        // CHECK PASSWORD LENGTH
        if (passwordValue.length < 8) {

            showMessage(
                "Password must contain at least 8 characters.",
                "error"
            );

            password.focus();
            return;
        }

        // CHECK CONFIRM PASSWORD
        if (passwordValue !== confirmValue) {

            showMessage(
                "Passwords do not match. Please try again.",
                "error"
            );

            confirmPassword.focus();
            return;
        }

        // REGISTER SUCCESS - DEMO ONLY
        showMessage(
            "Registration interface is working! Account storage will be developed next.",
            "success"
        );

        console.log("Full name:", nameValue);
        console.log("Email:", emailValue);

    } else {

        // LOGIN SUCCESS - DEMO ONLY
        showMessage(
            "Sign-in interface is working! Authentication will be developed next.",
            "success"
        );

        console.log("Email:", emailValue);

    }

});
