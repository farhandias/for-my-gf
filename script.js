(() => {
  "use strict";

  // -------------------------------------------------------------------------
  // DOM Elements
  // -------------------------------------------------------------------------
  const slides = Array.from(document.querySelectorAll(".slide"));
  const openGiftBtn = document.getElementById("openGiftBtn");
  const envelopeTrigger = document.getElementById("envelopeTrigger");
  const nextButtons = Array.from(document.querySelectorAll(".btn-next"));
  const restartBtn = document.getElementById("restartBtn");
  const sendHugBtn = document.getElementById("sendHugBtn");
  const tiltCards = Array.from(document.querySelectorAll("[data-tilt-card]"));

  // Audio elements & controls
  const bgMusic = document.getElementById("bgMusic");
  const bgMusicToggle = document.getElementById("bgMusicToggle");
  const bgMusicLabel = document.getElementById("bgMusicLabel");

  const voiceNoteAudio = document.getElementById("voiceNoteAudio");
  const voiceNotePlayer = document.getElementById("voiceNotePlayer");
  const vnPlayBtn = document.getElementById("vnPlayBtn");
  const vnStatusText = document.getElementById("vnStatusText");
  const vnTimeDisplay = document.getElementById("vnTimeDisplay");
  const vnProgressTrack = document.getElementById("vnProgressTrack");
  const vnProgressFill = document.getElementById("vnProgressFill");

  // Interactive elements
  const popCards = Array.from(document.querySelectorAll("[data-pop-card]"));
  const revealCards = Array.from(document.querySelectorAll("[data-reveal-card]"));
  const cakeCandleBtn = document.getElementById("cakeCandleBtn");
  const cakeWrapper = document.getElementById("cakeWrapper");
  const wishReveal = document.getElementById("wishReveal");
  const relightBtn = document.getElementById("relightBtn");
  const toastEl = document.getElementById("toast");

  // Photo gallery & lightbox
  const photoCards = Array.from(document.querySelectorAll("[data-photo-card]"));
  const photoLightbox = document.getElementById("photoLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const finaleLocket = document.getElementById("finaleLocket");

  // Background animations
  const canvas = document.getElementById("particleCanvas");
  const ctx = canvas.getContext("2d");
  const floatingPetalsEl = document.getElementById("floatingPetals");

  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------
  let currentSlideIndex = 0;
  let isTransitioning = false;
  let bgWasPlayingBeforeVN = false;
  let toastTimer = null;
  let hugCount = 0;
  let allCardsToastShown = false;
  let lastTrailTime = 0;

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3200);
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  // -------------------------------------------------------------------------
  // 1. Slide Navigation (Cinematic Zoom / Blur / Fade)
  // -------------------------------------------------------------------------
  function goToSlide(targetIndex) {
    if (
      isTransitioning ||
      targetIndex < 0 ||
      targetIndex >= slides.length ||
      targetIndex === currentSlideIndex
    ) {
      return;
    }

    isTransitioning = true;
    const currentSlide = slides[currentSlideIndex];
    const nextSlide = slides[targetIndex];

    // If leaving the voice note slide while voice note is active, pause it so BGM resumes cleanly
    if (voiceNotePlayer && currentSlide.contains(voiceNotePlayer) && !voiceNoteAudio.paused) {
      voiceNoteAudio.pause();
    }

    currentSlide.classList.add("is-leaving");
    currentSlide.classList.remove("active");
    currentSlide.setAttribute("aria-hidden", "true");

    const card = nextSlide.querySelector(".glass-card");
    if (card) {
      card.scrollTop = 0;
      card.style.transform = "";
    }

    requestAnimationFrame(() => {
      nextSlide.classList.add("active");
      nextSlide.setAttribute("aria-hidden", "false");
    });

    setTimeout(() => {
      currentSlide.classList.remove("is-leaving");
      currentSlideIndex = targetIndex;
      isTransitioning = false;
    }, 780);
  }

  // Slide 1: Interactive Wax-Seal Envelope & "Buka Hadiah"
  function openGiftFlow(sourceEl) {
    if (isTransitioning || currentSlideIndex !== 0) return;

    if (envelopeTrigger) {
      envelopeTrigger.classList.add("is-opened");
    }

    const rect = sourceEl.getBoundingClientRect();
    emitBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 30);

    bgMusicToggle.classList.remove("is-hidden");
    startBackgroundMusic();

    setTimeout(() => {
      goToSlide(1);
    }, 460);
  }

  if (openGiftBtn) {
    openGiftBtn.addEventListener("click", (event) => {
      openGiftFlow(event.currentTarget);
    });
  }

  if (envelopeTrigger) {
    envelopeTrigger.addEventListener("click", (event) => {
      openGiftFlow(event.currentTarget);
    });
  }

  // "Lanjut" buttons inside slides
  nextButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      goToSlide(currentSlideIndex + 1);
    });
  });

  // Slide 11: Send long-distance hug burst + locket pulse + hug counter
  if (sendHugBtn) {
    sendHugBtn.addEventListener("click", (event) => {
      hugCount += 1;
      const rect = event.currentTarget.getBoundingClientRect();
      emitBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 42);
      emitBurst(window.innerWidth * 0.22, window.innerHeight * 0.34, 20);
      emitBurst(window.innerWidth * 0.78, window.innerHeight * 0.34, 20);

      if (finaleLocket) {
        finaleLocket.classList.remove("is-hug-pulse");
        void finaleLocket.offsetWidth;
        finaleLocket.classList.add("is-hug-pulse");
      }

      showToast(`Pelukan jauh terkirim ke hatimu! (Pelukan ke-${hugCount} 🤍)`);
    });
  }

  // Slide 11: Restart story from Slide 1
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      if (envelopeTrigger) envelopeTrigger.classList.remove("is-opened");
      if (cakeWrapper) cakeWrapper.classList.remove("is-blown");
      if (wishReveal) wishReveal.classList.remove("is-visible");
      if (relightBtn) relightBtn.classList.remove("is-visible");
      revealCards.forEach((card) => card.classList.remove("is-revealed"));
      popCards.forEach((card) => card.classList.remove("is-popped"));
      allCardsToastShown = false;
      goToSlide(0);
    });
  }

  // -------------------------------------------------------------------------
  // 2. Smart Audio Controller (BGM + Voice Note Auto-Pause/Resume)
  // -------------------------------------------------------------------------
  function updateMusicControlUI(isPlaying) {
    if (!bgMusicToggle) return;
    bgMusicToggle.classList.toggle("is-playing", isPlaying);
    if (bgMusicLabel) {
      bgMusicLabel.textContent = isPlaying ? "Musik Aktif" : "Musik Jeda";
    }
  }

  function startBackgroundMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0.6;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          updateMusicControlUI(true);
        })
        .catch(() => {
          updateMusicControlUI(false);
          showToast("Tambahkan file assets/lagu.mp3 untuk memutar lagu latar.");
        });
    }
  }

  if (bgMusicToggle) {
    bgMusicToggle.addEventListener("click", () => {
      if (bgMusic.paused) {
        if (!voiceNoteAudio.paused) {
          bgWasPlayingBeforeVN = false;
          voiceNoteAudio.pause();
        }
        startBackgroundMusic();
      } else {
        bgWasPlayingBeforeVN = false;
        bgMusic.pause();
        updateMusicControlUI(false);
      }
    });
  }

  // Voice Note Player Controls
  function updateVoiceNoteUI(isPlaying) {
    if (!voiceNotePlayer) return;
    voiceNotePlayer.classList.toggle("is-playing", isPlaying);
    if (vnStatusText) {
      vnStatusText.textContent = isPlaying
        ? "Sedang Memutar Pesan Suara..."
        : "Pesan Suara Untukmu";
    }
  }

  function updateVoiceNoteProgress() {
    const duration = voiceNoteAudio.duration || 0;
    const current = voiceNoteAudio.currentTime || 0;
    if (vnTimeDisplay) {
      vnTimeDisplay.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
    }
    if (vnProgressFill) {
      const pct = duration > 0 ? (current / duration) * 100 : 0;
      vnProgressFill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    }
  }

  if (vnPlayBtn && voiceNoteAudio) {
    vnPlayBtn.addEventListener("click", () => {
      if (voiceNoteAudio.paused) {
        const vnPromise = voiceNoteAudio.play();
        if (vnPromise !== undefined) {
          vnPromise.catch(() => {
            updateVoiceNoteUI(false);
            showToast("Tambahkan file assets/voicenote.ogg (atau .mp3) untuk memutar pesan suara.");
          });
        }
      } else {
        voiceNoteAudio.pause();
      }
    });

    voiceNoteAudio.addEventListener("play", () => {
      updateVoiceNoteUI(true);
      if (bgMusic && !bgMusic.paused) {
        bgWasPlayingBeforeVN = true;
        bgMusic.pause();
        updateMusicControlUI(false);
      }
    });

    voiceNoteAudio.addEventListener("pause", () => {
      updateVoiceNoteUI(false);
      if (bgWasPlayingBeforeVN && bgMusic) {
        bgWasPlayingBeforeVN = false;
        bgMusic
          .play()
          .then(() => updateMusicControlUI(true))
          .catch(() => {});
      }
    });

    voiceNoteAudio.addEventListener("ended", () => {
      updateVoiceNoteUI(false);
      if (vnProgressFill) vnProgressFill.style.width = "0%";
      voiceNoteAudio.currentTime = 0;
      updateVoiceNoteProgress();

      if (bgWasPlayingBeforeVN && bgMusic) {
        bgWasPlayingBeforeVN = false;
        bgMusic
          .play()
          .then(() => updateMusicControlUI(true))
          .catch(() => {});
      }
    });

    voiceNoteAudio.addEventListener("loadedmetadata", updateVoiceNoteProgress);
    voiceNoteAudio.addEventListener("timeupdate", updateVoiceNoteProgress);

    if (vnProgressTrack) {
      vnProgressTrack.addEventListener("click", (event) => {
        const duration = voiceNoteAudio.duration;
        if (!Number.isFinite(duration) || duration <= 0) return;
        const rect = vnProgressTrack.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
        voiceNoteAudio.currentTime = ratio * duration;
        updateVoiceNoteProgress();
      });
    }
  }

  // -------------------------------------------------------------------------
  // 3. Interactive Moments (Slide 3 Pop Cards, Slide 5 Reveal, Slide 7 Cake)
  // -------------------------------------------------------------------------
  popCards.forEach((card) => {
    card.addEventListener("click", () => {
      const popped = card.classList.toggle("is-popped");
      if (popped) {
        const rect = card.getBoundingClientRect();
        emitBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
      }
    });
  });

  revealCards.forEach((card) => {
    card.addEventListener("click", () => {
      const willReveal = !card.classList.contains("is-revealed");
      card.classList.toggle("is-revealed");
      if (willReveal) {
        const rect = card.getBoundingClientRect();
        emitBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
      }

      if (
        !allCardsToastShown &&
        revealCards.length > 0 &&
        revealCards.every((item) => item.classList.contains("is-revealed"))
      ) {
        allCardsToastShown = true;
        showToast("Semua kartu sudah terbuka untukmu 🤍");
      }
    });
  });

  if (cakeCandleBtn && cakeWrapper && wishReveal) {
    cakeCandleBtn.addEventListener("click", () => {
      if (!cakeWrapper.classList.contains("is-blown")) {
        cakeWrapper.classList.add("is-blown");
        wishReveal.classList.add("is-visible");
        if (relightBtn) relightBtn.classList.add("is-visible");

        const rect = cakeWrapper.getBoundingClientRect();
        emitBurst(rect.left + rect.width / 2, rect.top + 18, 36);
        setTimeout(() => {
          emitBurst(rect.left + rect.width / 2 - 42, rect.top + 24, 16);
          emitBurst(rect.left + rect.width / 2 + 42, rect.top + 24, 16);
        }, 220);
      }
    });
  }

  if (relightBtn && cakeWrapper && wishReveal) {
    relightBtn.addEventListener("click", () => {
      cakeWrapper.classList.remove("is-blown");
      wishReveal.classList.remove("is-visible");
      relightBtn.classList.remove("is-visible");
    });
  }

  // -------------------------------------------------------------------------
  // 4. Polaroid Photo Gallery, Locket Fallback & Lightbox
  // -------------------------------------------------------------------------
  function setupPhotoFallback(imgEl, containerEl) {
    if (!imgEl || !containerEl) return;

    const markMissing = () => containerEl.classList.add("is-missing-photo");
    const markLoaded = () => containerEl.classList.remove("is-missing-photo");

    imgEl.addEventListener("error", markMissing);
    imgEl.addEventListener("load", markLoaded);

    if (imgEl.complete) {
      if (imgEl.naturalWidth === 0) {
        markMissing();
      } else {
        markLoaded();
      }
    }
  }

  photoCards.forEach((card) => {
    const imgEl = card.querySelector("img");
    setupPhotoFallback(imgEl, card);

    card.addEventListener("click", () => {
      if (card.classList.contains("is-missing-photo") || !imgEl) {
        const codeHint = card.querySelector("code");
        const fileName = codeHint ? codeHint.textContent : "assets/foto.jpg";
        showToast(`Tambahkan foto di ${fileName} agar muncul di sini 📷`);
        return;
      }

      if (photoLightbox && lightboxImg && lightboxCaption) {
        lightboxImg.src = imgEl.currentSrc || imgEl.src;
        lightboxImg.alt = imgEl.alt || "Foto kenangan";
        lightboxCaption.textContent = card.dataset.caption || "";
        photoLightbox.classList.add("is-open");
        photoLightbox.setAttribute("aria-hidden", "false");
      }
    });
  });

  if (finaleLocket) {
    const locketImg = finaleLocket.querySelector(".locket-photo");
    setupPhotoFallback(locketImg, finaleLocket);
  }

  function closeLightbox() {
    if (!photoLightbox) return;
    photoLightbox.classList.remove("is-open");
    photoLightbox.setAttribute("aria-hidden", "true");
  }

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (photoLightbox) {
    photoLightbox.addEventListener("click", (event) => {
      if (event.target === photoLightbox) {
        closeLightbox();
      }
    });
  }

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && photoLightbox && photoLightbox.classList.contains("is-open")) {
      closeLightbox();
    }
  });

  // -------------------------------------------------------------------------
  // 5. 3D Subtle Glass Tilt & Specular Highlight (Desktop Fine Pointer)
  // -------------------------------------------------------------------------
  const supportsFinePointer = window.matchMedia("(pointer: fine)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (supportsFinePointer && !prefersReducedMotion) {
    tiltCards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width;
        const relY = (event.clientY - rect.top) / rect.height;

        card.style.setProperty("--mx", `${(relX * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(relY * 100).toFixed(1)}%`);

        const rotateY = (relX - 0.5) * 4.5;
        const rotateX = (0.5 - relY) * 4.5;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  // -------------------------------------------------------------------------
  // 6. Floating Hearts & Petals Layer (Pure CSS + Inline SVG)
  // -------------------------------------------------------------------------
  function createFloatingPetals() {
    if (!floatingPetalsEl) return;
    const total = 20;
    const heartSvg = `<svg width="100%" height="100%" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.7-9.6-9.5C.8 7.8 3.2 4 6.9 4c2.1 0 3.9 1.1 5.1 2.8C13.2 5.1 15 4 17.1 4 20.8 4 23.2 7.8 21.6 11.5 19.5 16.3 12 21 12 21Z"/></svg>`;
    const petalSvg = `<svg width="100%" height="100%" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C16.5 6.5 19 11.2 17.8 15.8C16.7 19.8 12 22 12 22C12 22 7.3 19.8 6.2 15.8C5 11.2 7.5 6.5 12 2Z"/></svg>`;
    const colors = ["#ff9ebb", "#ffb8d0", "#f4729b", "#ffd6e5", "#ff85ad"];

    for (let i = 0; i < total; i += 1) {
      const item = document.createElement("div");
      item.className = "petal-item";
      const size = 12 + Math.random() * 14;
      const left = Math.random() * 100;
      const duration = 11 + Math.random() * 11;
      const delay = -(Math.random() * duration);
      const sway = (Math.random() > 0.5 ? 1 : -1) * (24 + Math.random() * 48);
      const maxOpacity = 0.25 + Math.random() * 0.35;

      item.style.width = `${size}px`;
      item.style.height = `${size}px`;
      item.style.left = `${left}%`;
      item.style.color = colors[i % colors.length];
      item.style.setProperty("--dur", `${duration.toFixed(2)}s`);
      item.style.setProperty("--delay", `${delay.toFixed(2)}s`);
      item.style.setProperty("--sway", `${sway.toFixed(0)}px`);
      item.style.setProperty("--max-opacity", maxOpacity.toFixed(2));
      item.innerHTML = i % 2 === 0 ? heartSvg : petalSvg;

      floatingPetalsEl.appendChild(item);
    }
  }

  // -------------------------------------------------------------------------
  // 7. HTML5 Canvas: Ambient Bokeh, Sparkle Trail & Interactive Heart Bursts
  // -------------------------------------------------------------------------
  let width = 0;
  let height = 0;
  let dpr = 1;
  const ambientParticles = [];
  const burstParticles = [];
  const trailParticles = [];

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbientParticles() {
    ambientParticles.length = 0;
    const count = width < 640 ? 34 : 58;

    for (let i = 0; i < count; i += 1) {
      const isSparkle = i % 3 === 0;
      ambientParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isSparkle ? 2 + Math.random() * 2.5 : 8 + Math.random() * 22,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -0.15 - Math.random() * 0.3,
        alpha: isSparkle ? 0.35 + Math.random() * 0.45 : 0.08 + Math.random() * 0.16,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.015 + Math.random() * 0.03,
        isSparkle,
        hue: i % 2 === 0 ? "255, 255, 255" : "255, 168, 200",
      });
    }
  }

  function emitBurst(originX, originY, count = 24) {
    const palette = ["#ff8fb1", "#e75480", "#ffd1e2", "#ffffff", "#ff6f9c", "#ffe5ef"];
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 1.6 + Math.random() * 4.4;
      burstParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: 5 + Math.random() * 6,
        alpha: 1,
        decay: 0.014 + Math.random() * 0.012,
        color: palette[i % palette.length],
        isHeart: i % 2 === 0,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.08,
      });
    }
  }

  function emitTrailSparkle(x, y) {
    if (prefersReducedMotion) return;
    trailParticles.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 0.6,
      vy: -0.4 - Math.random() * 0.6,
      size: 2.2 + Math.random() * 2.4,
      alpha: 0.85,
      decay: 0.032 + Math.random() * 0.02,
      isHeart: Math.random() > 0.72,
    });
    if (trailParticles.length > 60) {
      trailParticles.shift();
    }
  }

  // Pointer sparkle trail & tap-background heart burst
  window.addEventListener("pointermove", (event) => {
    const now = performance.now();
    if (now - lastTrailTime > 36) {
      lastTrailTime = now;
      emitTrailSparkle(event.clientX, event.clientY);
    }
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest("button, a, .glass-card, .photo-lightbox")) return;
    emitBurst(event.clientX, event.clientY, 10);
  });

  function drawSparkleStar(x, y, r, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(${color}, ${alpha})`;
    ctx.beginPath();
    for (let i = 0; i < 4; i += 1) {
      const angle = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(angle) * r * 1.9, Math.sin(angle) * r * 1.9);
      ctx.lineTo(
        Math.cos(angle + Math.PI / 4) * (r * 0.45),
        Math.sin(angle + Math.PI / 4) * (r * 0.45)
      );
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawMiniHeart(x, y, size, color, alpha, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.5;
    ctx.moveTo(0, s * 0.7);
    ctx.bezierCurveTo(-s * 1.4, -s * 0.4, -s * 0.7, -s * 1.6, 0, -s * 0.6);
    ctx.bezierCurveTo(s * 0.7, -s * 1.6, s * 1.4, -s * 0.4, 0, s * 0.7);
    ctx.fill();
    ctx.restore();
  }

  function animateCanvas() {
    ctx.clearRect(0, 0, width, height);

    // Ambient Bokeh & Sparkle
    for (let i = 0; i < ambientParticles.length; i += 1) {
      const p = ambientParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.twinklePhase += p.twinkleSpeed;

      if (p.y < -40) {
        p.y = height + 40;
        p.x = Math.random() * width;
      }
      if (p.x < -40) p.x = width + 40;
      if (p.x > width + 40) p.x = -40;

      const dynamicAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.twinklePhase));

      if (p.isSparkle) {
        drawSparkleStar(p.x, p.y, p.radius, p.hue, dynamicAlpha);
      } else {
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        grad.addColorStop(0, `rgba(${p.hue}, ${dynamicAlpha})`);
        grad.addColorStop(1, `rgba(${p.hue}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Cursor / Touch Trail
    for (let i = trailParticles.length - 1; i >= 0; i -= 1) {
      const t = trailParticles[i];
      t.x += t.vx;
      t.y += t.vy;
      t.alpha -= t.decay;
      if (t.alpha <= 0) {
        trailParticles.splice(i, 1);
        continue;
      }
      if (t.isHeart) {
        drawMiniHeart(t.x, t.y, t.size * 2.2, "#ff8fb1", t.alpha, 0);
      } else {
        drawSparkleStar(t.x, t.y, t.size * 0.65, "255, 255, 255", t.alpha);
      }
    }

    // Interactive Bursts
    for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.04;
      b.vx *= 0.99;
      b.rotation += b.vr;
      b.alpha -= b.decay;

      if (b.alpha <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      if (b.isHeart) {
        drawMiniHeart(b.x, b.y, b.size, b.color, b.alpha, b.rotation);
      } else {
        drawSparkleStar(b.x, b.y, b.size * 0.45, "255, 255, 255", b.alpha);
      }
    }

    requestAnimationFrame(animateCanvas);
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    initAmbientParticles();
  });

  // -------------------------------------------------------------------------
  // Initialize
  // -------------------------------------------------------------------------
  resizeCanvas();
  initAmbientParticles();
  createFloatingPetals();
  animateCanvas();
})();
