const SESSION_KEY = "smartEnergyCurrentUser";

function setFieldError(input, errorElement, message) {
  if (message) {
    input.classList.add("input-error");
    errorElement.textContent = message;
    errorElement.classList.add("show");
    return false;
  }
  input.classList.remove("input-error");
  errorElement.textContent = "";
  errorElement.classList.remove("show");
  return true;
}

function showAlert(element, message) {
  element.textContent = message;
  element.classList.add("show");
}

function hideAlert(element) {
  element.textContent = "";
  element.classList.remove("show");
}

function setupLiveValidation(form) {
  if (!form) {
    return;
  }
  const inputs = form.querySelectorAll("input");
  inputs.forEach(function (input) {
    input.addEventListener("input", function () {
      const errorElement = document.getElementById(input.id + "Error");
      if (errorElement) {
        setFieldError(input, errorElement, "");
      }
    });
  });
}

function getCurrentUser() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch (error) {
    return null;
  }
}

function initProtectedLayout() {
  if (!document.querySelector(".topbar")) {
    return null;
  }

  const user = getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return null;
  }

  const navName = document.getElementById("navUserName");
  if (navName) {
    navName.textContent = user.fullName || user.username;
  }

  const navUsername = document.getElementById("navUsername");
  if (navUsername) {
    navUsername.textContent = "@" + user.username;
  }

  const avatar = document.getElementById("userAvatar");
  if (avatar) {
    avatar.textContent = (user.fullName || user.username).charAt(0).toUpperCase();
  }

  const logoutButton = document.getElementById("logoutBtn");
  if (logoutButton) {
    logoutButton.addEventListener("click", function () {
      sessionStorage.removeItem(SESSION_KEY);
      window.location.href = "login.html";
    });
  }

  return user;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function deviceIconSvg(type) {
  const paths = {
    "Lights": '<path d="M14 4a6 6 0 0 0-8 7c0 2 1 3 1 5h6c0-2 1-3 1-5a6 6 0 0 0 0-7z"/><path d="M9 21h6"/><path d="M10 18h4"/>',
    "Fan": '<path d="M9.59 4.59A2 2 0 1 1 11 8H2"/><path d="M12.59 19.41A2 2 0 1 0 14 16H2"/><path d="M17.73 7.73A2.5 2.5 0 1 1 19.5 12H2"/><path d="M12.59 4.59A2 2 0 1 1 14 8H2"/>',
    "AC": '<path d="M4 10a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M2 10h2"/><path d="M20 10h2"/><path d="M12 5v8"/><path d="m12 13-2 2"/><path d="m12 13 2 2"/>',
    "Refrigerator": '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M9 6h6"/><path d="M15 14v4"/>',
    "Television": '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="m17 2-5 5-5-5"/>',
    "Washing Machine": '<rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 6h.01"/><path d="M11 6h.01"/>',
    "Other": '<path d="M13 2 4.5 13.5H11L9.8 22l8.7-11.5H12L13 2z"/>'
  };
  const inner = paths[type] || paths["Other"];
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
}
