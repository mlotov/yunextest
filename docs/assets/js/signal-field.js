(() => {
  "use strict";

  const canvas = document.getElementById("signalField");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  if (!context) return;

  const opening = canvas.closest(".opening");
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  let width = 0;
  let height = 0;
  let points = [];
  let animationFrame = null;
  let lastTime = 0;

  const pointer = {
    x: 0,
    y: 0,
    active: false
  };

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function createPoints() {
    const count = Math.max(24, Math.min(72, Math.floor(width / 22)));

    points = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: randomBetween(0.5, 1.5),
      speedX: randomBetween(-0.055, 0.055),
      speedY: randomBetween(-0.04, 0.04),
      phase: Math.random() * Math.PI * 2
    }));
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);

    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);

    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);

    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    createPoints();
    draw(performance.now(), false);
  }

  function updatePoints(delta) {
    points.forEach((point) => {
      point.x += point.speedX * delta;
      point.y += point.speedY * delta;

      if (point.x < -10) point.x = width + 10;
      if (point.x > width + 10) point.x = -10;
      if (point.y < -10) point.y = height + 10;
      if (point.y > height + 10) point.y = -10;
    });
  }

  function drawConnections() {
    const maximumDistance = Math.min(155, width * 0.18);
    const maximumDistanceSquared = maximumDistance * maximumDistance;

    for (let first = 0; first < points.length; first += 1) {
      for (let second = first + 1; second < points.length; second += 1) {
        const pointA = points[first];
        const pointB = points[second];

        const deltaX = pointA.x - pointB.x;
        const deltaY = pointA.y - pointB.y;
        const distanceSquared = deltaX * deltaX + deltaY * deltaY;

        if (distanceSquared > maximumDistanceSquared) continue;

        const opacity =
          (1 - distanceSquared / maximumDistanceSquared) * 0.075;

        context.beginPath();
        context.moveTo(pointA.x, pointA.y);
        context.lineTo(pointB.x, pointB.y);
        context.strokeStyle = `rgba(215, 255, 100, ${opacity})`;
        context.lineWidth = 0.6;
        context.stroke();
      }
    }
  }

  function drawPointerSignal() {
    if (!pointer.active) return;

    points.forEach((point) => {
      const deltaX = point.x - pointer.x;
      const deltaY = point.y - pointer.y;
      const distance = Math.hypot(deltaX, deltaY);

      if (distance > 180) return;

      const opacity = (1 - distance / 180) * 0.16;

      context.beginPath();
      context.moveTo(pointer.x, pointer.y);
      context.lineTo(point.x, point.y);
      context.strokeStyle = `rgba(215, 255, 100, ${opacity})`;
      context.lineWidth = 0.7;
      context.stroke();
    });
  }

  function draw(time, update = true) {
    context.clearRect(0, 0, width, height);

    if (update) {
      const delta = Math.min(time - lastTime, 40|
