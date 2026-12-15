const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "123456";
const USERS_KEY = "smartEnergyUsers";

function getRegisteredUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveRegisteredUser(user) {
  const users = getRegisteredUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function findUser(identifier, password) {
  const value = identifier.trim().toLowerCase();
  if (value === DEMO_USERNAME.toLowerCase() && password === DEMO_PASSWORD) {
    return { fullName: "Admin", username: DEMO_USERNAME, email: "admin@smartenergy.com" };
  }
  const users = getRegisteredUsers();
  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    const matchesName = user.username.toLowerCase() === value;
    const matchesEmail = user.email.toLowerCase() === value;
    if ((matchesName || matchesEmail) && user.password === password) {
      return user;
    }
  }
  return null;
}

function userExists(username, email) {
  if (username.trim().toLowerCase() === DEMO_USERNAME) {
    return true;
  }
  const users = getRegisteredUsers();
  for (let i = 0; i < users.length; i++) {
    if (users[i].username.toLowerCase() === username.trim().toLowerCase()) {
      return true;
    }
    if (users[i].email.toLowerCase() === email.trim().toLowerCase()) {
      return true;
    }
  }
  return false;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function setupPasswordVisibility() {
  const buttons = document.querySelectorAll(".eye-btn");
  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      const input = button.parentElement.querySelector("input");
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      button.classList.toggle("visible", show);
      button.setAttribute("aria-label", show ? "Hide password" : "Show password");
      input.focus();
    });
  });
}

function initLoginPage() {
  const form = document.getElementById("loginForm");
  if (!form) {
    return;
  }

  if (getCurrentUser()) {
    window.location.href = "dashboard.html";
    return;
  }

  const usernameInput = document.getElementById("loginUsername");
  const passwordInput = document.getElementById("loginPassword");
  const usernameError = document.getElementById("loginUsernameError");
  const passwordError = document.getElementById("loginPasswordError");
  const alertBox = document.getElementById("loginAlert");
  const rememberBox = document.getElementById("rememberMe");

  const params = new URLSearchParams(window.location.search);
  if (params.get("registered") === "1") {
    showAlert(alertBox, "Registration successful. Please login with your new account.");
    alertBox.classList.remove("alert-error");
    alertBox.classList.add("alert-success");
  } else if (sessionStorage.getItem("justRegistered") === "1") {
    showAlert(alertBox, "Registration successful. Please login with your new account.");
    alertBox.classList.remove("alert-error");
    alertBox.classList.add("alert-success");
    sessionStorage.removeItem("justRegistered");
  }

  const prefillUsername = params.get("username") || sessionStorage.getItem("registeredUsername") || localStorage.getItem("rememberedUsername") || "";
  if (prefillUsername) {
    usernameInput.value = prefillUsername;
    if (rememberBox && localStorage.getItem("rememberedUsername")) {
      rememberBox.checked = true;
    }
  }
  sessionStorage.removeItem("registeredUsername");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    alertBox.classList.remove("alert-success");
    alertBox.classList.add("alert-error");

    let isValid = true;
    if (!usernameInput.value.trim()) {
      setFieldError(usernameInput, usernameError, "Please enter your username or email.");
      isValid = false;
    } else {
      setFieldError(usernameInput, usernameError, "");
    }

    if (!passwordInput.value) {
      setFieldError(passwordInput, passwordError, "Please enter your password.");
      isValid = false;
    } else if (passwordInput.value.length < 6) {
      setFieldError(passwordInput, passwordError, "Password must be at least 6 characters long.");
      isValid = false;
    } else {
      setFieldError(passwordInput, passwordError, "");
    }

    if (!isValid) {
      hideAlert(alertBox);
      return;
    }

    const user = findUser(usernameInput.value, passwordInput.value);
    if (!user) {
      showAlert(alertBox, "Incorrect username/email or password. Please try again.");
      passwordInput.value = "";
      passwordInput.focus();
      return;
    }

    if (rememberBox && rememberBox.checked) {
      localStorage.setItem("rememberedUsername", usernameInput.value.trim());
    } else {
      localStorage.removeItem("rememberedUsername");
    }

    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      fullName: user.fullName,
      username: user.username,
      email: user.email
    }));
    window.location.href = "dashboard.html";
  });
}

function initRegisterPage() {
  const form = document.getElementById("registerForm");
  if (!form) {
    return;
  }

  if (getCurrentUser()) {
    window.location.href = "dashboard.html";
    return;
  }

  const fullNameInput = document.getElementById("fullName");
  const usernameInput = document.getElementById("username");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const confirmInput = document.getElementById("confirmPassword");
  const alertBox = document.getElementById("registerAlert");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    alertBox.classList.remove("alert-success");
    alertBox.classList.add("alert-error");

    let isValid = true;

    if (!fullNameInput.value.trim()) {
      setFieldError(fullNameInput, document.getElementById("fullNameError"), "Please enter your full name.");
      isValid = false;
    } else if (fullNameInput.value.trim().length < 3) {
      setFieldError(fullNameInput, document.getElementById("fullNameError"), "Full name must be at least 3 characters long.");
      isValid = false;
    } else {
      setFieldError(fullNameInput, document.getElementById("fullNameError"), "");
    }

    if (!usernameInput.value.trim()) {
      setFieldError(usernameInput, document.getElementById("usernameError"), "Please choose a username.");
      isValid = false;
    } else if (usernameInput.value.trim().length < 3) {
      setFieldError(usernameInput, document.getElementById("usernameError"), "Username must be at least 3 characters long.");
      isValid = false;
    } else if (/\s/.test(usernameInput.value.trim())) {
      setFieldError(usernameInput, document.getElementById("usernameError"), "Username cannot contain spaces.");
      isValid = false;
    } else {
      setFieldError(usernameInput, document.getElementById("usernameError"), "");
    }

    if (!emailInput.value.trim()) {
      setFieldError(emailInput, document.getElementById("emailError"), "Please enter your email address.");
      isValid = false;
    } else if (!isValidEmail(emailInput.value)) {
      setFieldError(emailInput, document.getElementById("emailError"), "Please enter a valid email address.");
      isValid = false;
    } else {
      setFieldError(emailInput, document.getElementById("emailError"), "");
    }

    if (!passwordInput.value) {
      setFieldError(passwordInput, document.getElementById("passwordError"), "Please enter a password.");
      isValid = false;
    } else if (passwordInput.value.length < 6) {
      setFieldError(passwordInput, document.getElementById("passwordError"), "Password must be at least 6 characters long.");
      isValid = false;
    } else {
      setFieldError(passwordInput, document.getElementById("passwordError"), "");
    }

    if (!confirmInput.value) {
      setFieldError(confirmInput, document.getElementById("confirmPasswordError"), "Please confirm your password.");
      isValid = false;
    } else if (confirmInput.value !== passwordInput.value) {
      setFieldError(confirmInput, document.getElementById("confirmPasswordError"), "Passwords do not match.");
      isValid = false;
    } else {
      setFieldError(confirmInput, document.getElementById("confirmPasswordError"), "");
    }

    if (!isValid) {
      hideAlert(alertBox);
      return;
    }

    if (userExists(usernameInput.value, emailInput.value)) {
      showAlert(alertBox, "This username or email is already registered. Please login or use different details.");
      return;
    }

    saveRegisteredUser({
      fullName: fullNameInput.value.trim(),
      username: usernameInput.value.trim(),
      email: emailInput.value.trim(),
      password: passwordInput.value
    });

    sessionStorage.setItem("justRegistered", "1");
    sessionStorage.setItem("registeredUsername", usernameInput.value.trim());
    window.location.href = "login.html?registered=1&username=" + encodeURIComponent(usernameInput.value.trim());
  });
}

document.addEventListener("DOMContentLoaded", function () {
  setupPasswordVisibility();
  setupLiveValidation(document.getElementById("loginForm"));
  setupLiveValidation(document.getElementById("registerForm"));
  initLoginPage();
  initRegisterPage();
});
