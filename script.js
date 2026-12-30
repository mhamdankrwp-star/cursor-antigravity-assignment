const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("#nav-menu");
const navLinks = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll("main section[id]");
const year = document.querySelector("#year");
const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

const fields = {
  name: {
    element: document.querySelector("#name"),
    error: document.querySelector("#name-error"),
    validate(value) {
      if (!value) return "Please enter your name.";
      if (value.length < 2) return "Name should be at least 2 characters.";
      return "";
    }
  },
  email: {
    element: document.querySelector("#email"),
    error: document.querySelector("#email-error"),
    validate(value) {
      if (!value) return "Please enter your email.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address.";
      return "";
    }
  },
  service: {
    element: document.querySelector("#service"),
    error: document.querySelector("#service-error"),
    validate(value) {
      if (!value) return "Please choose a service.";
      return "";
    }
  },
  message: {
    element: document.querySelector("#message"),
    error: document.querySelector("#message-error"),
    validate(value) {
      if (!value) return "Please enter a message.";
      if (value.length < 10) return "Message should be at least 10 characters.";
      return "";
    }
  }
};

function setMenuOpen(isOpen) {
  navMenu.classList.toggle("is-open", isOpen);
  menuToggle.classList.toggle("is-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(!navMenu.classList.contains("is-open"));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 8);

  const marker = window.scrollY + header.offsetHeight + 24;
  let currentId = "";

  sections.forEach((section) => {
    if (marker >= section.offsetTop) currentId = section.id;
  });

  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${currentId}`);
  });
}

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

if (year) year.textContent = String(new Date().getFullYear());

function showError(field, message) {
  field.error.textContent = message;
  field.element.classList.toggle("is-invalid", Boolean(message));
  field.element.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateField(field) {
  const message = field.validate(field.element.value.trim());
  showError(field, message);
  return !message;
}

Object.values(fields).forEach((field) => {
  field.element.addEventListener("input", () => {
    if (field.element.classList.contains("is-invalid") || field.error.textContent) {
      validateField(field);
    }
    formStatus.classList.remove("is-visible");
    formStatus.textContent = "";
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const results = Object.values(fields).map(validateField);
  const firstInvalid = Object.values(fields).find((field) => field.error.textContent);

  if (results.includes(false)) {
    formStatus.textContent = "";
    formStatus.classList.remove("is-visible");
    if (firstInvalid) firstInvalid.element.focus();
    return;
  }

  form.reset();
  Object.values(fields).forEach((field) => showError(field, ""));
  formStatus.textContent = "Thanks. Your message is ready — we'll reply within two business days.";
  formStatus.classList.add("is-visible");
});
