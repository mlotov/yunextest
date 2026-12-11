(() => {
  "use strict";

  const navToggle = document.getElementById("navToggle");
  const headerNav = document.getElementById("headerNav");
  const currentYear = document.getElementById("currentYear");
  const revealElements = document.querySelectorAll(".reveal");

  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  function closeNavigation() {
    if (!navToggle || !headerNav) return;

    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Открыть меню");
    headerNav.classList.remove("is-open");
  }

  if (navToggle && headerNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";

      navToggle.setAttribute("aria-expanded", String(!isOpen));
      navToggle.setAttribute(
        "aria-label",
        isOpen ? "Открыть меню" : "Закрыть меню"
      );

      headerNav.classList.toggle("is-open", !isOpen);
    });

    headerNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNavigation);
    });

    document.addEventListener("click", (event) => {
      if (
        headerNav.classList.contains("is-open") &&
        !headerNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeNavigation();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeNavigation();
        navToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) {
        closeNavigation();
      }
    });
  }

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => {
      element.classList.add("is-visible");
    });
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -45px"
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  }
})();
