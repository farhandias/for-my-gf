(() => {
  "use strict";
  const intro = document.getElementById("ldrIntro");
  const track = document.getElementById("ldrTrack");
  const text = document.getElementById("ldrText");
  const btn = document.getElementById("ldrHold");
  const stage = document.getElementById("slidesStage");
  const first = stage.querySelector(".slide");
  let p = 0, holding = false, met = false, last = 0, frame = 0;

  stage.inert = true;
  first.classList.remove("active"); // supaya animasi slide 1 baru jalan setelah pembuka

  function pop(x, y, label, dx = 0, dy = -90) {
    const el = document.createElement("span");
    el.className = "ldr-pop";
    el.textContent = label;
    el.style.cssText = `left:${x}px;top:${y}px;--dx:${dx}px;--dy:${dy}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1500);
  }

  function burst() {
    const r = track.getBoundingClientRect();
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2, d = 90 + Math.random() * 110;
      pop(r.left + r.width / 2, r.top + 34, i % 2 ? "♥" : "✦", Math.cos(a) * d, Math.sin(a) * d);
    }
  }

  function tick(now) {
    const dt = Math.min(now - last, 50);
    last = now;
    p = Math.max(0, Math.min(1, p + (holding ? dt / 2600 : -dt / 1800)));
    track.style.setProperty("--p", p);
    btn.style.setProperty("--fill", p * 100 + "%");
    if (p >= 1) return meet();
    if (holding) {
      text.textContent = p < 0.35 ? "Aku mulai jalan ke arah kamu…"
        : p < 0.75 ? "Jaraknya makin dekat…" : "Sedikit lagi, jangan dilepas!";
    }
    frame = holding || p > 0 ? requestAnimationFrame(tick) : 0;
  }

  function hold(on) {
    if (met) return;
    holding = on;
    if (!on && p > 0) text.textContent = "Yah, kok dilepas? Tahan lagi, sayang.";
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }

  function meet() {
    met = true;
    intro.classList.add("is-met");
    text.textContent = "Ketemu! Sejauh apa pun, aku tetap sampai ke kamu.";
    btn.textContent = "Lihat hadiahmu";
    burst();
  }

  btn.addEventListener("pointerdown", (e) => { btn.setPointerCapture(e.pointerId); hold(true); });
  ["pointerup", "pointercancel", "blur"].forEach((t) => btn.addEventListener(t, () => hold(false)));
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
  btn.addEventListener("keydown", (e) => {
    if (!met && (e.key === " " || e.key === "Enter")) { e.preventDefault(); hold(true); }
  });
  btn.addEventListener("keyup", () => hold(false));

  let openReady = false; // klik yang berasal dari tahanan pertama diabaikan
  btn.addEventListener("click", () => {
    if (!met) return;
    if (!openReady) return;
    intro.classList.add("is-done");
    stage.inert = false;
    first.classList.add("active");
    setTimeout(() => intro.remove(), 1000);
  });
  btn.addEventListener("pointerdown", () => { openReady = met; });
  btn.addEventListener("keydown", (e) => { if (!e.repeat) openReady = met; });

  // Ketuk di mana saja: muncul kata-kata kecil
  const words = ["kangen ♥", "sayang kamu", "peluk jauh", "cepat ketemu ya", "♥"];
  let n = 0;
  document.addEventListener("click", (e) => {
    if (e.target.closest("button, a, [data-pop-card], [data-reveal-card], [data-photo-card], .photo-lightbox, .vn-progress-track")) return;
    pop(e.clientX, e.clientY, words[n++ % words.length]);
  });
})();
