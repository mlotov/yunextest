(() => {
  'use strict';

  const tracks = [
    {
      title: 'Архивный шум',
      artist: 'Неизвестный исполнитель',
      state: 'deleted',
      duration: 6500,
      length: '3:42'
    },
    {
      title: 'Тихая комната',
      artist: 'Неизвестный исполнитель',
      state: 'ok',
      duration: 6500,
      length: '4:08'
    },
    {
      title: 'Молчание',
      artist: 'Неизвестный исполнитель',
      state: 'censored',
      duration: 6500,
      length: '3:17'
    },
    {
      title: 'Следы на плёнке',
      artist: 'Неизвестный исполнитель',
      state: 'deleted',
      duration: 6500,
      length: '2:56'
    },
    {
      title: 'Полутон',
      artist: 'Неизвестный исполнитель',
      state: 'ok',
      duration: 6500,
      length: '3:31'
    }
  ];

  const ui = {
    console: document.getElementById('labConsole'),
    playlist: document.getElementById('labPlaylist'),
    switch: document.getElementById('labSwitch'),
    title: document.getElementById('labTitle'),
    artist: document.getElementById('labArtist'),
    state: document.getElementById('labState'),
    status: document.getElementById('labStatus'),
    play: document.getElementById('labPlay'),
    previous: document.getElementById('labPrevious'),
    next: document.getElementById('labNext'),
    progress: document.getElementById('labProgress'),
    fill: document.getElementById('labProgressFill'),
    currentTime: document.getElementById('labCurrentTime'),
    totalTime: document.getElementById('labTotalTime'),
    log: document.getElementById('labLog'),
    waveform: document.getElementById('labWaveform')
  };

  let current = 0;
  let enabled = true;
  let playing = true;
  let elapsed = 0;
  let resolved = false;
  let failed = false;
  let visible = false;
  let lastFrame = performance.now();

  const waveValues = [
    12, 28, 45, 22, 57, 38, 18, 52, 61, 32,
    15, 42, 58, 26, 48, 63, 35, 19, 51, 29,
    60, 39, 23, 55, 33, 16, 46, 62, 25, 40,
    54, 30, 17, 49, 59, 36, 21, 44, 56, 27,
    41, 64, 34, 20, 47, 53, 31, 14, 43, 57
  ];

  function createWaveform() {
    const fragment = document.createDocumentFragment();

    waveValues.forEach((value, index) => {
      const bar = document.createElement('i');

      bar.style.setProperty('--wave', value);
      bar.style.setProperty('--i', index);

      fragment.append(bar);
    });

    ui.waveform.append(fragment);
  }

  function log(message) {
    const time = new Intl.DateTimeFormat('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(new Date());

    const strong = document.createElement('strong');
    strong.textContent = `${time} / SYSTEM: `;

    ui.log.replaceChildren(
      strong,
      document.createTextNode(message)
    );
  }

  function formatTime(milliseconds) {
    const seconds = Math.max(
      0,
      Math.floor(milliseconds / 1000)
    );

    return `0:${String(seconds).padStart(2, '0')}`;
  }

  function setStatus(text, error = false) {
    ui.status.textContent = text;
    ui.state.classList.toggle('error', error);
  }

  function getTrackState(track, index) {
    if (index === current && failed) {
      return 'Unavailable';
    }

    if (
      index === current &&
      resolved &&
      enabled &&
      track.state !== 'ok'
    ) {
      return track.state === 'censored'
        ? 'Original restored'
        : 'Source restored';
    }

    return track.state;
  }

  function renderPlaylist() {
    const fragment = document.createDocumentFragment();

    tracks.forEach((track, index) => {
      const button = document.createElement('button');

      button.type = 'button';
      button.dataset.track = String(index);
      button.className =
        `lab-track${index === current ? ' active' : ''}`;

      if (index === current) {
        button.setAttribute('aria-current', 'true');
      }

      const number = document.createElement('span');
      number.className = 'lab-track-index';
      number.textContent = String(index + 1).padStart(2, '0');

      const copy = document.createElement('span');

      const title = document.createElement('strong');
      title.textContent = track.title;

      const state = document.createElement('small');
      state.textContent = getTrackState(track, index);

      copy.append(title, state);

      const duration = document.createElement('span');
      duration.className = 'lab-track-duration';
      duration.textContent = track.length;

      button.append(number, copy, duration);
      fragment.append(button);
    });

    ui.playlist.replaceChildren(fragment);
  }

  function updatePlayButton() {
    ui.play.textContent = playing ? 'Ⅱ' : '▶';

    ui.play.setAttribute(
      'aria-label',
      playing
        ? 'Поставить на паузу'
        : 'Продолжить воспроизведение'
    );

    ui.console.classList.toggle('paused', !playing);
  }

  function updateProgress() {
    const track = tracks[current];

    const shownElapsed = failed
      ? Math.min(elapsed, 700)
      : elapsed;

    const percent = Math.min(
      100,
      shownElapsed / track.duration * 100
    );

    ui.fill.style.width = `${percent}%`;
    ui.currentTime.textContent = formatTime(shownElapsed);

    ui.progress.setAttribute(
      'aria-valuenow',
      String(Math.round(percent))
    );
  }

  function loadTrack(index, writeLog = true) {
    current = (index + tracks.length) % tracks.length;

    elapsed = 0;
    resolved = false;
    failed = false;

    const track = tracks[current];

    ui.title.textContent = track.title;
    ui.artist.textContent = track.artist;
    ui.totalTime.textContent = track.length;

    if (track.state === 'ok') {
      setStatus('PLAYING');

      if (writeLog) {
        log(
          `${track.title}: источник доступен, воспроизведение начато.`
        );
      }
    }

    if (track.state === 'deleted') {
      setStatus(
        enabled ? 'ANALYZING' : 'UNAVAILABLE',
        !enabled
      );

      if (writeLog) {
        log(
          enabled
            ? `${track.title}: оригинал удалён, запущен поиск источника.`
            : `${track.title}: оригинал удалён, восстановление отключено.`
        );
      }
    }

    if (track.state === 'censored') {
      setStatus(
        enabled ? 'ANALYZING' : 'CENSORED',
        !enabled
      );

      if (writeLog) {
        log(
          enabled
            ? `${track.title}: обнаружена изменённая версия, ищем оригинал.`
            : `${track.title}: воспроизводится изменённая версия.`
        );
      }
    }

    renderPlaylist();
    updateProgress();
  }

  function resolveTrack() {
    if (resolved) {
      return;
    }

    resolved = true;

    const track = tracks[current];

    if (track.state === 'deleted') {
      if (enabled) {
        setStatus('RESTORED');

        log(
          `${track.title}: доступный источник найден, воспроизведение продолжается.`
        );
      } else {
        failed = true;

        setStatus('SOURCE LOST', true);

        log(
          `${track.title}: источник недоступен, трек будет пропущен.`
        );
      }
    }

    if (track.state === 'censored') {
      if (enabled) {
        setStatus('ORIGINAL RESTORED');

        log(
          `${track.title}: оригинальная версия восстановлена.`
        );
      } else {
        setStatus('CENSORED', true);
      }
    }

    renderPlaylist();
  }

  function nextTrack() {
    loadTrack(current + 1);
  }

  function previousTrack() {
    if (elapsed > 1800) {
      loadTrack(current, false);
    } else {
      loadTrack(current - 1);
    }
  }

  function togglePlayback() {
    playing = !playing;
    updatePlayButton();

    log(
      playing
        ? 'Воспроизведение продолжено.'
        : 'Эксперимент поставлен на паузу.'
    );
  }

  function seek(ratio) {
    const track = tracks[current];

    elapsed = Math.max(
      0,
      Math.min(1, ratio)
    ) * track.duration;

    resolved = false;
    failed = false;

    if (track.state === 'ok') {
      setStatus('PLAYING');
    }

    if (track.state === 'deleted') {
      setStatus(
        enabled ? 'ANALYZING' : 'UNAVAILABLE',
        !enabled
      );
    }

    if (track.state === 'censored') {
      setStatus(
        enabled ? 'ANALYZING' : 'CENSORED',
        !enabled
      );
    }

    if (elapsed >= 650 && track.state !== 'ok') {
      resolveTrack();
    } else {
      renderPlaylist();
    }

    updateProgress();
  }

  function frame(now) {
    const delta = Math.min(now - lastFrame, 100);
    lastFrame = now;

    if (playing && visible && !document.hidden) {
      elapsed += delta;

      const track = tracks[current];

      if (
        track.state !== 'ok' &&
        elapsed >= 650 &&
        !resolved
      ) {
        resolveTrack();
      }

      const limit = failed ? 1900 : track.duration;

      if (elapsed >= limit) {
        nextTrack();
      } else {
        updateProgress();
      }
    }

    requestAnimationFrame(frame);
  }

  ui.playlist.addEventListener('click', (event) => {
    const button = event.target.closest('[data-track]');

    if (!button) {
      return;
    }

    loadTrack(Number(button.dataset.track));
  });

  ui.switch.addEventListener('click', () => {
    enabled = !enabled;

    ui.switch.setAttribute('aria-checked', String(enabled));

    ui.switch.textContent = enabled
      ? 'Yunex включён'
      : 'Yunex выключен';

    log(
      enabled
        ? 'Yunex активирован. Автоматическое восстановление доступно.'
        : 'Yunex деактивирован. Повреждённые источники не восстанавливаются.'
    );

    loadTrack(current, false);
  });

  ui.play.addEventListener('click', togglePlayback);
  ui.previous.addEventListener('click', previousTrack);
  ui.next.addEventListener('click', nextTrack);

  ui.progress.addEventListener('pointerdown', (event) => {
    const bounds = ui.progress.getBoundingClientRect();

    seek((event.clientX - bounds.left) / bounds.width);
  });

  ui.progress.addEventListener('keydown', (event) => {
    const track = tracks[current];
    let ratio = elapsed / track.duration;

    if (event.key === 'ArrowLeft') {
      ratio -= 0.1;
    } else if (event.key === 'ArrowRight') {
      ratio += 0.1;
    } else if (event.key === 'Home') {
      ratio = 0;
    } else if (event.key === 'End') {
      ratio = 1;
    } else {
      return;
    }

    event.preventDefault();
    seek(ratio);
  });

  ui.console.addEventListener('keydown', (event) => {
    if (
      event.code === 'Space' &&
      !event.target.closest('a, button, [role="slider"]')
    ) {
      event.preventDefault();
      togglePlayback();
    }
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        visible = entry.isIntersecting;
        lastFrame = performance.now();
      });
    }, {
      threshold: 0.08
    });

    observer.observe(ui.console);
  } else {
    visible = true;
  }

  document.addEventListener('visibilitychange', () => {
    lastFrame = performance.now();
  });

  createWaveform();
  loadTrack(0, false);
  updatePlayButton();

  log(
    'Лаборатория готова. Выберите объект и запустите эксперимент.'
  );

  requestAnimationFrame(frame);
})();
