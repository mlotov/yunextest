(() => {
  "use strict";

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* Текущий год */

  const currentYear = document.getElementById("currentYear");

  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  /* Шапка */

  const siteHeader = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");

  function updateHeader() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  function closeNavigation() {
    if (!navToggle || !mainNav) return;

    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Открыть меню");
    mainNav.classList.remove("is-open");
    document.body.classList.remove("nav-open");
  }

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";

      navToggle.setAttribute("aria-expanded", String(!isOpen));
      navToggle.setAttribute(
        "aria-label",
        isOpen ? "Открыть меню" : "Закрыть меню"
      );

      mainNav.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("nav-open", !isOpen);
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNavigation);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mainNav.classList.contains("is-open")) {
        closeNavigation();
        navToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        mainNav.classList.contains("is-open") &&
        !mainNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeNavigation();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) {
        closeNavigation();
      }
    });
  }

  /* Появление блоков при прокрутке */

const revealElements = Array.from(
  document.querySelectorAll(".reveal")
);

function showAllContent() {
  revealElements.forEach((element) => {
    element.classList.remove("reveal-pending");
    element.classList.add("is-visible");
    element.style.removeProperty("transition-delay");
  });
}

if (
  reducedMotion ||
  !("IntersectionObserver" in window) ||
  revealElements.length === 0
) {
  showAllContent();
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);

        /*
         * Убираем класс скрытия после завершения анимации.
         * Даже если последующий код перестанет работать,
         * содержимое больше не останется прозрачным.
         */
        window.setTimeout(() => {
          entry.target.classList.remove("reveal-pending");
        }, 1000);
      });
    },
    {
      threshold: 0.01,
      rootMargin: "0px 0px 80px"
    }
  );

  revealElements.forEach((element, index) => {
    const bounds = element.getBoundingClientRect();
    const isInitiallyVisible =
      bounds.top < window.innerHeight + 80 &&
      bounds.bottom > 0;

    /*
     * Первый экран показываем сразу, без ожидания observer.
     * Остальные элементы готовим к появлению при прокрутке.
     */
    if (isInitiallyVisible) {
      element.classList.add("is-visible");
      return;
    }

    element.classList.add("reveal-pending");
    element.style.transitionDelay =
      `${Math.min(index % 3, 2) * 70}ms`;

    revealObserver.observe(element);
  });

  /*
   * Страховка: даже при ошибке IntersectionObserver
   * весь контент автоматически станет видимым.
   */
  window.setTimeout(showAllContent, 2500);
}


  /* Одновременно открыт только один вопрос */

  const faqItems = document.querySelectorAll(".faq-list details");

  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;

      faqItems.forEach((otherItem) => {
        if (otherItem !== item) {
          otherItem.open = false;
        }
      });
    });
  }

  /* Интерактивная демонстрация приложения */

  const demoApp = document.getElementById("demoApp");

  if (demoApp) {
    const demoMode = document.getElementById("demoMode");
    const demoPlay = document.getElementById("demoPlay");
    const demoPlaySymbol = document.getElementById("demoPlaySymbol");
    const demoSeek = document.getElementById("demoSeek");
    const demoCurrentTime = document.getElementById("demoCurrentTime");
    const demoWave = document.getElementById("demoWave");
    const demoBadge = document.getElementById("demoBadge");
    const demoTitle = document.getElementById("demoTitle");
    const demoArtist = document.getElementById("demoArtist");
    const demoReadout = document.getElementById("demoReadout");
    const trackCover = document.getElementById("trackCover");
    const coverIndex = document.getElementById("coverIndex");

    const trackButtons = Array.from(
      document.querySelectorAll("[data-track]")
    );

    const trackStates = Array.from(
      document.querySelectorAll("[data-track-state]")
    );

    const tracks = [
      {
        title: "Танцы под дождём",
        artist: "Личный плейлист · восстановлено",
        theme: "blue",
        cover: "018",
        match: "Совпадение 99.2%",
        readout:
          "Исходник недоступен. Продолжаем с найденного совпадения."
      },
      {
        title: "Неоновый город",
        artist: "Ночная подборка · восстановлено",
        theme: "violet",
        cover: "024",
        match: "Совпадение 97.8%",
        readout:
          "Найдено другое издание трека. Название и длительность совпадают."
      },
      {
        title: "Остаться ещё",
        artist: "Сохранённое · восстановлено",
        theme: "orange",
        cover: "031",
        match: "Совпадение 98.6%",
        readout:
          "Доступный источник найден. Плейлист продолжается без паузы."
      }
    ];

    const DURATION = 18;

    let activeTrack = 0;
    let enabled = true;
    let playing = true;
    let scanning = false;
    let elapsed = 3;
    let lastFrame = performance.now();
    let scanTimer = null;

    demoReadout.setAttribute("aria-live", "polite");

    function createWave() {
      demoWave.replaceChildren();

      for (let index = 0; index < 36; index += 1) {
        const bar = document.createElement("i");

        const height =
          3 +
          Math.abs(Math.sin(index * 0.62)) * 13 +
          Math.abs(Math.cos(index * 0.23)) * 7;

        bar.style.setProperty("--bar", height.toFixed(2));
        bar.style.setProperty("--index", String(index));

        demoWave.append(bar);
      }
    }

    function formatTime(value) {
      const seconds = Math.max(0, Math.min(DURATION, Math.floor(value)));
      return `00:${String(seconds).padStart(2, "0")}`;
    }

    function updateProgress() {
      demoSeek.value = String(elapsed);
      demoCurrentTime.textContent = formatTime(elapsed);

      const progress = `${(elapsed / DURATION) * 100}%`;
      demoSeek.style.setProperty("--progress", progress);

      demoSeek.setAttribute(
        "aria-valuetext",
        `${formatTime(elapsed)} из 00:18`
      );
    }

    function clearScanTimer() {
      if (scanTimer !== null) {
        window.clearTimeout(scanTimer);
        scanTimer = null;
      }
    }

    function renderDemo() {
      const track = tracks[activeTrack];
      const offline = !enabled;

      demoApp.classList.toggle("is-offline", offline);
      demoApp.classList.toggle("is-scanning", enabled && scanning);
      demoApp.classList.toggle("is-paused", !playing);

      demoTitle.textContent = track.title;
      coverIndex.textContent = track.cover;
      trackCover.dataset.theme = track.theme;

      demoPlaySymbol.textContent = playing ? "Ⅱ" : "▶";
      demoPlay.setAttribute(
        "aria-label",
        playing
          ? "Поставить демонстрацию на паузу"
          : "Продолжить демонстрацию"
      );

      trackButtons.forEach((button, index) => {
        const active = index === activeTrack;

        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });

      if (offline) {
        demoBadge.querySelector("span").textContent =
          "Источник недоступен";

        demoArtist.textContent =
          "Yunex выключен · воспроизведение прервано";

        demoReadout.textContent =
          "404. Совпадение не ищется, потому что восстановление выключено.";

        trackStates.forEach((state) => {
          state.textContent = "Обрыв";
        });

        return;
      }

      if (scanning) {
        demoBadge.querySelector("span").textContent =
          "Ищем совпадение";

        demoArtist.textContent =
          "Анализ доступных источников…";

        demoReadout.textContent =
          "Сверяем название, длительность и доступные издания композиции.";

        trackStates.forEach((state) => {
          state.textContent = "Поиск";
        });

        return;
      }

      demoBadge.querySelector("span").textContent = track.match;
      demoArtist.textContent = track.artist;
      demoReadout.textContent = track.readout;

      trackStates.forEach((state) => {
        state.textContent = "Найдено";
      });
    }

    function startScan() {
      clearScanTimer();

      if (!enabled) {
        scanning = false;
        renderDemo();
        return;
      }

      scanning = true;
      renderDemo();

      scanTimer = window.setTimeout(() => {
        scanning = false;
        scanTimer = null;
        renderDemo();
      }, reducedMotion ? 150 : 950);
    }

    function selectTrack(index) {
      activeTrack = (index + tracks.length) % tracks.length;
      elapsed = 0;

      updateProgress();
      startScan();
    }

    demoMode.addEventListener("click", () => {
      enabled = !enabled;
      demoMode.setAttribute("aria-checked", String(enabled));
      startScan();
    });

    demoPlay.addEventListener("click", () => {
      playing = !playing;
      renderDemo();
    });

    demoSeek.addEventListener("input", () => {
      elapsed = Number(demoSeek.value);
      updateProgress();
    });

    trackButtons.forEach((button) => {
      button.addEventListener("click", () => {
        selectTrack(Number(button.dataset.track));
      });
    });

    function animate(now) {
      const delta = Math.min((now - lastFrame) / 1000, 0.25);
      lastFrame = now;

      if (playing && enabled && !document.hidden) {
        elapsed += delta;

        if (elapsed >= DURATION) {
          selectTrack(activeTrack + 1);
        } else {
          updateProgress();
        }
      }

      window.requestAnimationFrame(animate);
    }

    document.addEventListener("visibilitychange", () => {
      lastFrame = performance.now();
    });

    createWave();
    updateProgress();
    startScan();
    window.requestAnimationFrame(animate);
  }

  /* Информация о последнем релизе GitHub */

  const releaseVersion = document.getElementById("releaseVersion");
  const releaseSize = document.getElementById("releaseSize");

  async function loadRelease() {
    if (!releaseVersion || !releaseSize) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(
        "https://api.github.com/repos/mlotov/yunex/releases/latest",
        {
          headers: {
            Accept: "application/vnd.github+json"
          },
          signal: controller.signal
        }
      );

      if (!response.ok) return;

      const release = await response.json();
      const version = release.tag_name || release.name;

      if (version) {
        releaseVersion.textContent = version;
      }

      const assets = Array.isArray(release.assets)
        ? release.assets
        : [];

      const installer =
        assets.find((asset) => asset.name === "Yunex-Setup.exe") ||
        assets.find((asset) => /\.exe$/i.test(asset.name));

      if (installer && Number.isFinite(installer.size)) {
        const megabytes = installer.size / (1024 * 1024);
        releaseSize.textContent = `${megabytes.toFixed(1)} MB`;
      }
    } catch {
      // Если API недоступен, остаются LATEST и .EXE.
    } finally {
      window.clearTimeout(timeout);
    }
  }

  loadRelease();
})();
