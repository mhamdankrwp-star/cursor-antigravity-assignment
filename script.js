const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("#nav-menu");
const navBackdrop = document.querySelector("#nav-backdrop");
const navLinks = document.querySelectorAll(".nav-links a[href^='#']");
const sectionNavLinks = document.querySelectorAll(".nav-links a:not(.btn)[href^='#']");
const sections = document.querySelectorAll("main section[id]");
const progressBar = document.querySelector("#scroll-progress");
const year = document.querySelector("#year");
const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const submitBtn = document.querySelector("#submit-btn");
const messageCount = document.querySelector("#message-count");
const serviceTriggers = document.querySelectorAll("[data-select-service]");
const revealElements = document.querySelectorAll("[data-reveal]");

const MESSAGE_MAX_LENGTH = 500;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const fields = {
  name: {
    element: document.querySelector("#name"),
    error: document.querySelector("#name-error"),
    validate(value) {
      if (!value) return "Please enter your name.";
      if (value.length < 2) return "Name should be at least 2 characters.";
      if (!/[a-zA-Z]{2,}/.test(value)) return "Please enter a valid name using letters.";
      return "";
    }
  },
  email: {
    element: document.querySelector("#email"),
    error: document.querySelector("#email-error"),
    validate(value) {
      if (!value) return "Please enter your email address.";
      if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)) {
        return "Please enter a valid email address (e.g. you@company.com).";
      }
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
      if (!value) return "Please tell us a bit about your project.";
      if (value.length < 10) return "Message should be at least 10 characters.";
      if (value.length > MESSAGE_MAX_LENGTH) {
        return `Message must be ${MESSAGE_MAX_LENGTH} characters or fewer.`;
      }
      return "";
    }
  }
};

/* Mobile Navigation */
function setMenuOpen(isOpen) {
  navMenu.classList.toggle("is-open", isOpen);
  navBackdrop.classList.toggle("is-open", isOpen);
  menuToggle.classList.toggle("is-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  document.body.style.overflow = isOpen ? "hidden" : "";
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(!navMenu.classList.contains("is-open"));
});

navBackdrop.addEventListener("click", () => setMenuOpen(false));

navLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 760 && navMenu.classList.contains("is-open")) {
    setMenuOpen(false);
  }
});

/* Header State, Scroll Progress & Active Section Highlight */
function updateHeader() {
  const scrollY = window.scrollY;
  header.classList.toggle("is-scrolled", scrollY > 10);

  if (progressBar) {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(Math.max(scrollY / scrollable, 0), 1) : 0;
    progressBar.style.transform = `scaleX(${progress})`;
  }

  const nearBottom =
    window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24;
  const marker = scrollY + header.offsetHeight + 48;
  let currentId = "";

  if (nearBottom && sections.length > 0) {
    currentId = sections[sections.length - 1].id;
  } else {
    sections.forEach((section) => {
      if (marker >= section.offsetTop) currentId = section.id;
    });
  }

  sectionNavLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${currentId}`;
    link.classList.toggle("is-active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("resize", updateHeader, { passive: true });
updateHeader();

/* Dynamic Copyright Year */
if (year) year.textContent = String(new Date().getFullYear());

/* Scroll Reveal Animations */
if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach((el) => el.classList.add("is-revealed"));
} else {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
  );

  revealElements.forEach((el, index) => {
    const delay = el.matches(".service-card, .project-card") ? (index % 4) * 70 : 0;
    if (delay) el.style.transitionDelay = `${delay}ms`;
    observer.observe(el);
  });
}

/* Pre-select Service from Service & Portfolio Cards */
serviceTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const value = trigger.getAttribute("data-select-service");
    if (!value || !fields.service.element) return;
    fields.service.element.value = value;
    validateField(fields.service, { showValid: true });
  });
});

/* Contact Form Validation */
function setFormStatus(message, type = "success") {
  formStatus.textContent = message;
  formStatus.classList.toggle("is-visible", Boolean(message));
  formStatus.classList.toggle("is-error", type === "error" && Boolean(message));
}

function updateMessageCounter() {
  if (!messageCount || !fields.message.element) return;
  const length = fields.message.element.value.length;
  messageCount.textContent = `${length} / ${MESSAGE_MAX_LENGTH}`;
  messageCount.classList.toggle("is-near-limit", length >= MESSAGE_MAX_LENGTH - 50);
}

function showError(field, message, showValid = false) {
  field.error.textContent = message;
  field.element.classList.toggle("is-invalid", Boolean(message));
  field.element.classList.toggle("is-valid", !message && showValid);
  field.element.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateField(field, options = {}) {
  const value = field.element.value.trim();
  const message = field.validate(value);
  showError(field, message, Boolean(options.showValid && value));
  return !message;
}

Object.values(fields).forEach((field) => {
  const handleInput = () => {
    if (field.element === fields.message.element) {
      updateMessageCounter();
    }
    if (
      field.element.classList.contains("is-invalid") ||
      field.element.classList.contains("is-valid") ||
      field.error.textContent
    ) {
      validateField(field, { showValid: true });
    }
    setFormStatus("");
  };

  field.element.addEventListener("input", handleInput);
  field.element.addEventListener("change", handleInput);
  field.element.addEventListener("blur", () => {
    if (field.element.value.trim() || field.error.textContent) {
      validateField(field, { showValid: true });
    }
  });
});

updateMessageCounter();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const allFields = Object.values(fields);
  const results = allFields.map((field) => validateField(field, { showValid: true }));
  const firstInvalid = allFields.find((field) => field.error.textContent);

  if (results.includes(false)) {
    setFormStatus("Please fix the highlighted fields before sending your message.", "error");
    if (firstInvalid) firstInvalid.element.focus();
    return;
  }

  const originalBtnHTML = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.textContent = "Sending…";

  window.setTimeout(() => {
    const senderName = fields.name.element.value.trim();
    form.reset();
    allFields.forEach((field) => showError(field, "", false));
    updateMessageCounter();
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnHTML;
    setFormStatus(
      `Thanks, ${senderName}. Your message has been received — we'll reply within two business days.`,
      "success"
    );
  }, 550);
});
