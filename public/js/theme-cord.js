(() => {
  const cord = document.querySelector(".theme-cord");
  const grip = cord.querySelector(".cord-grip");
  const thread = cord.querySelector(".cord-thread");
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const threshold = 44;
  let drag = null;
  let x = 0, y = 0, frame = 0;

  function syncTheme() {
    const dark = root.dataset.theme === "dark";
    grip.setAttribute("aria-checked", String(dark));
    meta.content = dark ? "#211e1b" : "#f4efe5";
  }

  function toggleTheme() {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    syncTheme();
    try { localStorage.setItem("portfolio-theme", root.dataset.theme); } catch {}
  }

  function draw(length) {
    const angle = Math.atan2(-x, length + y);
    const stretch = Math.hypot(x, length + y) / length;
    thread.style.transform = 'rotate(' + angle + 'rad) scaleY(' + stretch + ')';
    grip.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + angle + 'rad)';
  }

  function release() {
    if (!drag) return;
    const { length, id } = drag;
    drag = null;
    if (grip.hasPointerCapture(id)) grip.releasePointerCapture(id);
    cord.classList.remove("is-grabbed");
    const start = performance.now();
    const startX = x, startY = y;
    function settle(now) {
      const t = (now - start) / 1000;
      if (reduceMotion.matches || t >= 0.85) {
        x = y = 0;
        draw(length);
        return;
      }
      x = startX * Math.exp(-6 * t) * Math.cos(12 * t);
      y = startY * Math.exp(-7 * t) * Math.cos(16 * t);
      draw(length);
      frame = requestAnimationFrame(settle);
    }
    settle(start);
  }

  cord.addEventListener("pointerdown", event => {
    if (drag || !event.isPrimary || event.button !== 0) return;
    cancelAnimationFrame(frame);
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY,
      x, y, length: thread.offsetHeight, switched: false };
    grip.setPointerCapture(event.pointerId);
    cord.classList.add("is-grabbed");
  });

  grip.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id) return;
    const distance = event.clientY - drag.startY;
    x = Math.max(-24, Math.min(24, drag.x + (event.clientX - drag.startX) * 0.5));
    y = Math.max(0, Math.min(84, drag.y + Math.min(distance, threshold) +
      Math.max(0, distance - threshold) * 0.35));
    draw(drag.length);
    if (!drag.switched && distance >= threshold) {
      drag.switched = true;
      toggleTheme();
    }
  });

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    grip.addEventListener(type, event => { if (event.pointerId === drag?.id) release(); });
  }
  window.addEventListener("blur", release);
  grip.addEventListener("click", event => {
    if (event.detail === 0) toggleTheme(); // Keyboard or assistive activation.
  });
  syncTheme();
  cord.hidden = false;
})();
