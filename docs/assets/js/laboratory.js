(() => {
  "use strict";

  const receiver = document.getElementById("receiver");
  if (!receiver) return;

  const signalList = document.getElementById("signalList");
  const modeSwitch = document.getElementById("modeSwitch");
  const modeDescription = document.getElementById("modeDescription");

  const previousSignal = document.getElementById("previousSignal");
  const nextSignal = document.getElementById("nextSignal");
  const playSignal = document.getElementById("playSignal");
  const playSymbol = document.getElementById("playSymbol");

  const signalFrequency = document.getElementById("signalFrequency");
  const signalCoordinates = document.getElementById("signalCoordinates");
  const signalTitle = document.getElementById("signalTitle");
  const signalArtist = document.getElementById("signalArtist");
  const signalDuration = document.getElementById("signalDuration");

  const scopeHint = document.getElementById("scopeHint");
  const scopeStatus = document.getElementById("scopeStatus");
  const scopeWave = document.getElementById("scopeWave");
  const receiverReadout = document.getElementById("receiverReadout");

  const signalProgress = document.getElementById("signalProgress");
  const signalProgressFill = document.getElementById("signalProgressFill");
  const signalCurrentTime = document.getElementById("signalCurrentTime");

  const DURATION = 7;

  const signals = [
    {
      title: "После дождя",
      artist: "Архивная запись / неизвестный автор",
      restoredArtist: "Совпадение найдено / зеркальная запись",
      frequency: "404.0 KHZ",
      coordinates: "X:04 / Y:12",
      duration: "04:12",
      damaged: true,
      match: "99.8%",
      message:
        "Исходный адрес недоступен. Найдено совпадение по названию, длительности и звуковой сигнатуре."
    },
    {
      title: "Северный ветер",
      artist: "Полевые записи / каталог 2018",
      restoredArtist: "Альтернативный релиз / совпадение подтверждено",
      frequency: "217.5 KHZ",
      coordinates: "X:19 / Y:03",
      duration: "03:47",
      damaged: true,
      match: "97.4%",
      message:
        "Трек изменил издание. Yunex обнаружил альтернативную версию с тем же аудиоотпечатком."
    },
    {
      title: "Ночной эфир",
      artist: "Радиоархив / запись без обрыва",
      restoredArtist: "Радиоархив / источник доступен",
      frequency: "108.2 KHZ",
      coordinates: "X:08 / Y:21",
      duration: "05:06",
      damaged: false,
      match: "LIVE",
      message:
        "Источник отвечает штатно. Восстановление не требуется, наблюдение продолжается."
    },
    {
      title: "Белая комната",
      artist: "Удалённый сингл / архивная копия",
      restoredArtist: "Ремастер / доступный источник",
      frequency: "512.9 KHZ",
      coordinates: "X:14 / Y:09",
      duration: "02:58",
      damaged: true,
      match: "98.9%",
      message:
        "Оригинал удалён из каталога. Найден ремастер с совпадающей продолжительностью и структурой записи."
    }
  ];

  let activeIndex = 0;
  let enabled = true;
  let playing = true;
  let elapsed = 0;
  let analysisTimer = null;
  let lastFrame = performance.now();

  function formatTime(seconds) {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    return `00:${String(safeSeconds).padStart(2, "0")}`;
  }

  function getReadoutElement() {
    return receiverReadout.querySelector("p");
  }

  function setReadout(message) {
    const readout = getReadoutElement();
    if (readout) readout.textContent = message;
  }

  function createSignalList() {
    signalList.replaceChildren();

    signals.forEach((signal, index) => {
      const button = document.createElement("button");
      button.className = "signal-item";
      button.type = "button";
      button.setAttribute("aria-pressed", String(index === activeIndex));

      const number = document.createElement("span");
      number.className = "signal-item-index";
      number.textContent = String(index + 1).padStart(2, "0");

      const copy = document.createElement("span");
      const title = document.createElement("strong");
      const state = document.createElement("small");

      title.textContent = signal.title;
      state.textContent = signal.damaged ? "Повреждённый сигнал" : "Живой сигнал";

      copy.append(title, state);

      const frequency = document.createElement("span");
      frequency.className = "signal-item-frequency";
      frequency.textContent = signal.frequency.split(" ")[0];

      button.append(number, copy, frequency);

      button.addEventListener("click", () => {
        selectSignal(index);
      });

      signalList.append(button);
    });
  }

  function createWave() {
    scopeWave.replaceChildren();

    for (let index = 0; index < 64; index += 1) {
      const bar = document.createElement("i");
      const wave =
        Math.abs(Math.sin(index * 0.47)) * 48 +
        Math.abs(Math.cos(index * 0.19)) * 25;

      bar.style.setProperty("--height", wave.toFixed(2));
      bar.style.setProperty("--index", String(index));
      scopeWave.append(bar);
    }
  }

  function updateSignalList() {
    signalList.querySelectorAll(".signal-item").forEach((button, index) => {
      const active = index === activeIndex;

      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function updateProgress() {
    const percentage = Math.min(100, Math.max(0, (elapsed / DURATION) * 100));

    signalProgressFill.style.width = `${percentage}%`;
    signalCurrentTime.textContent = formatTime(elapsed);
    signalProgress.setAttribute("aria-valuenow", String(Math.round(percentage)));
    signalProgress.setAttribute(
      "aria-valuetext",
      `${formatTime(elapsed)} из 00:07`
    );
  }

  function updateTransport() {
    receiver.classList.toggle("is-paused", !playing);

    playSymbol.textContent = playing ? "Ⅱ" : "▶";
    playSignal.setAttribute(
      "aria-label",
      playing ? "Поставить на паузу" : "Продолжить воспроизведение"
    );
  }

  function clearAnalysis() {
    if (analysisTimer !== null) {
      window.clearTimeout(analysisTimer);
      analysisTimer = null;
    }
  }

  function showError(signal) {
    clearAnalysis();

    receiver.classList.add("has-error");
    scopeHint.textContent = "Продолжение не найдено";
    scopeStatus.textContent = "SOURCE LOST";
    signalArtist.textContent = signal.artist;

    setReadout(
      `Yunex выключен. Источник «${signal.title}» не отвечает, ` +
      "поэтому фрагмент заканчивается тишиной. Включите восстановление, чтобы найти продолжение."
    );
  }

  function showRestored(signal) {
    receiver.classList.remove("has-error");

    if (signal.damaged && enabled) {
      scopeHint.textContent = `Совпадение / ${signal.match}`;
      scopeStatus.textContent = "SIGNAL FOUND";
      signalArtist.textContent = signal.restoredArtist;
      setReadout(signal.message);
    } else {
      scopeHint.textContent = "Источник отвечает";
      scopeStatus.textContent = "AUDIO ONLINE";
      signalArtist.textContent = signal.restoredArtist;
      setReadout(signal.message);
    }
  }

  function runAnalysis() {
    clearAnalysis();

    const signal = signals[activeIndex];
    receiver.classList.remove("has-error");

    if (signal.damaged && !enabled) {
      showError(signal);
      return;
    }

    scopeHint.textContent = signal.damaged
      ? "Анализируем обрыв"
      : "Проверяем источник";
    scopeStatus.textContent = "SCANNING";
    signalArtist.textContent = signal.artist;

    setReadout(
      signal.damaged
        ? `Наблюдаем «${signal.title}». Сверяем доступные источники и ищем ближайшее совпадение.`
        : `Наблюдаем «${signal.title}». Проверяем устойчивость исходного сигнала.`
    );

    if (!playing) return;

    analysisTimer = window.setTimeout(() => {
      showRestored(signals[activeIndex]);
      analysisTimer = null;
    }, 1100);
  }

  function updateStaticSignal() {
    const signal = signals[activeIndex];

    signalFrequency.textContent = signal.frequency;
    signalCoordinates.textContent = signal.coordinates;
    signalTitle.textContent = signal.title;
    signalDuration.textContent = signal.duration;

    updateSignalList();
    updateProgress();
  }

  function selectSignal(index) {
    activeIndex = (index + signals.length) % signals.length;
    elapsed = 0;

    updateStaticSignal();
    runAnalysis();
  }

  function seekTo(clientX) {
    const bounds = signalProgress.getBoundingClientRect();
    if (!bounds.width) return;

    const ratio = Math.min(
      1,
      Math.max(0, (clientX - bounds.left) / bounds.width)
    );

    elapsed = ratio * DURATION;
    updateProgress();
  }

  modeSwitch.addEventListener("click", () => {
    enabled = !enabled;

    modeSwitch.setAttribute("aria-checked", String(enabled));
    modeDescription.textContent = enabled
      ? "Восстановление разрешено"
      : "Восстановление запрещено";

    runAnalysis();
  });

  previousSignal.addEventListener("click", () => {
    selectSignal(activeIndex - 1);
  });

  nextSignal.addEventListener("click", () => {
    selectSignal(activeIndex + 1);
  });

  playSignal.addEventListener("click", () => {
    playing = !playing;
    updateTransport();

    if (playing) {
      runAnalysis();
    } else {
      clearAnalysis();
      setReadout("Наблюдение приостановлено. Позиция фрагмента сохранена.");
    }
  });

  signalProgress.addEventListener("pointerdown", (event) => {
    seekTo(event.clientX);
    signalProgress.setPointerCapture(event.pointerId);
  });

  signalProgress.addEventListener("pointermove", (event) => {
    if (signalProgress.hasPointerCapture(event.pointerId)) {
      seekTo(event.clientX);
    }
  });

  signalProgress.addEventListener("keydown", (event) => {
    let handled = true;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        elapsed = Math.min(DURATION, elapsed + 0.5);
        break;

      case "ArrowLeft":
      case "ArrowDown":
        elapsed = Math.max(0, elapsed - 0.5);
        break;

      case "Home":
        elapsed = 0;
        break;

      case "End":
        elapsed = DURATION;
        break;

      default:
        handled = false;
    }

    if (handled) {
      event.preventDefault();
      updateProgress();
    }
  });

  function animationLoop(now) {
    const delta = Math.min((now - lastFrame) / 1000, 0.25);
    lastFrame = now;

    if (playing && !document.hidden) {
      elapsed += delta;

      if (elapsed >= DURATION) {
        elapsed %= DURATION;
        runAnalysis();
      }

      updateProgress();
    }

    window.requestAnimationFrame(animationLoop);
  }

  document.addEventListener("visibilitychange", () => {
    lastFrame = performance.now();
  });

  createSignalList();
  createWave();
  updateStaticSignal();
  updateTransport();
  runAnalysis();
  window.requestAnimationFrame(animationLoop);
})();
