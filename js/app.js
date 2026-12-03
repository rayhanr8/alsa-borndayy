/**
 * ============================================================================
 * LOGIKA INTERAKTIF WEB ULANG TAHUN ROMANTIS
 * ============================================================================
 */

(function () {
  const activeConfig = window.BIRTHDAY_CONFIG;

  const musicPlayer = new window.RomanticMusicPlayer();
  let daysTimerId = null;
  let currentPhotoIndex = 0;
  let photoAvailability = [];

  function applyTexts() {
    document.title = `happyy borndayy, ${activeConfig.partnerName}`;

    document.querySelectorAll('[data-config="partnerName"]').forEach((el) => {
      el.textContent = activeConfig.partnerName;
    });
    document.querySelectorAll('[data-config="senderName"]').forEach((el) => {
      el.textContent = activeConfig.senderName;
    });
    document.querySelectorAll('[data-config="heroTagline"]').forEach((el) => {
      el.textContent = activeConfig.heroTagline;
    });
    document.querySelectorAll('[data-config="heroTitle"]').forEach((el) => {
      el.textContent = activeConfig.heroTitle.includes(activeConfig.partnerName)
        ? activeConfig.heroTitle
        : `happy bornday, ${activeConfig.partnerName}`;
    });
    document.querySelectorAll('[data-config="heroSubtitle"]').forEach((el) => {
      el.textContent = activeConfig.heroSubtitle;
    });
    document.querySelectorAll('[data-config="musicNote"]').forEach((el) => {
      el.textContent = activeConfig.music.note;
    });

    updateDaysCounter();
  }

  function updateDaysCounter() {
    const card = document.getElementById("days-counter-card");
    const daysEl = document.getElementById("days-together");
    const liveTimeEl = document.getElementById("live-time-together");
    if (!card || !daysEl) return;

    if (daysTimerId) {
      clearInterval(daysTimerId);
      daysTimerId = null;
    }

    if (!activeConfig.relationshipStartDate) {
      card.hidden = true;
      return;
    }

    const start = new Date(`${activeConfig.relationshipStartDate}T00:00:00`);
    if (Number.isNaN(start.getTime())) {
      card.hidden = true;
      return;
    }

    const refreshCounter = () => {
      const now = new Date();
      const diffMs = Math.max(0, now.getTime() - start.getTime());
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diffMs / (1000 * 60)) % 60);
      const secs = Math.floor((diffMs / 1000) % 60);

      daysEl.textContent = days.toLocaleString("id-ID");
      if (liveTimeEl) {
        const pad = (n) => String(n).padStart(2, "0");
        liveTimeEl.textContent = `${pad(hours)}j : ${pad(mins)}m : ${pad(secs)}d`;
      }
    };

    refreshCounter();
    daysTimerId = setInterval(refreshCounter, 1000);
    card.hidden = false;
  }

  function initLoveReasons() {
    const btn = document.getElementById("love-reason-btn");
    const whisper = document.getElementById("love-reason-whisper");
    if (!btn || !whisper) return;

    const fallbackReasons = [
      "Karena bersamamu, hal paling sederhana pun selalu terasa seperti keajaiban.",
      "Caramu tersenyum saat bercerita tentang hal kecil yang kamu sukai.",
      "Kehadiranmu yang selalu membuatku merasa cukup dan ingin pulang.",
      "Kesabaran dan kelembutan hatimu bahkan ketika hari sedang terasa berat.",
      "Karena di antara jutaan kemungkinan di dunia, hatiku selalu memilihmu.",
    ];

    let index = 0;
    btn.addEventListener("click", () => {
      const reasons =
        Array.isArray(activeConfig.loveReasons) && activeConfig.loveReasons.length
          ? activeConfig.loveReasons
          : fallbackReasons;

      index = (index + 1) % reasons.length;
      whisper.classList.add("is-changing");
      setTimeout(() => {
        whisper.textContent = `“${reasons[index]}”`;
        whisper.classList.remove("is-changing");
      }, 200);
      burstHearts(8);
    });
  }

  /* ==========================================================================
     GALERI FOTO POLAROID & LIGHTBOX
     ========================================================================== */
  function renderGallery() {
    const grid = document.getElementById("polaroid-grid");
    if (!grid) return;
    grid.innerHTML = "";
    photoAvailability = activeConfig.photos.map(() => true);

    activeConfig.photos.forEach((photo, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "polaroid-card reveal is-visible";
      card.style.setProperty("--card-rot", photo.rotation || (idx % 2 === 0 ? "-2deg" : "2deg"));

      const frame = document.createElement("div");
      frame.className = "polaroid-frame";

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || `Foto kenangan ${idx + 1}`;
      img.loading = "lazy";

      img.addEventListener("error", () => {
        photoAvailability[idx] = false;
        frame.innerHTML = createPolaroidFallbackMarkup(idx + 1, photo.src);
      });

      frame.appendChild(img);

      const meta = document.createElement("div");
      meta.className = "polaroid-meta";
      meta.innerHTML = `
        <span class="polaroid-date">${escapeHtml(photo.date || "Kenangan Kita")}</span>
        <p class="polaroid-caption">${escapeHtml(photo.caption || "")}</p>
      `;

      card.appendChild(frame);
      card.appendChild(meta);

      card.addEventListener("click", () => {
        openLightbox(idx);
      });

      grid.appendChild(card);
    });
  }

  function createPolaroidFallbackMarkup(index, srcPath) {
    const fileName = (srcPath || "").split("/").pop() || `foto-${index}.jpg`;
    return `
      <div class="polaroid-fallback">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M32 54s-19-11.8-24-23.2C4.5 22.8 9.2 14 18 14c5.1 0 9.8 2.8 14 7.7C36.2 16.8 40.9 14 46 14c8.8 0 13.5 8.8 10 16.8C51 42.2 32 54 32 54Z" fill="rgba(158,71,86,0.12)"/>
        </svg>
        <strong>Foto Kenangan #${index}</strong>
        <span>Taruh file <code>${escapeHtml(fileName)}</code> di <code>assets/photos/</code></span>
      </div>
    `;
  }

  function openLightbox(index) {
    const photos = activeConfig.photos || [];
    if (!photos.length) return;
    currentPhotoIndex = (index + photos.length) % photos.length;

    const photo = photos[currentPhotoIndex];
    const hasImage = photoAvailability[currentPhotoIndex] !== false;
    const lightbox = document.getElementById("photo-lightbox");
    const media = document.getElementById("lightbox-media");
    const dateEl = document.getElementById("lightbox-date");
    const captionEl = document.getElementById("lightbox-caption");
    const counterEl = document.getElementById("lightbox-counter");

    if (!lightbox || !media) return;

    if (hasImage) {
      media.innerHTML = `<img src="${escapeAttr(photo.src)}" alt="${escapeAttr(photo.caption || "Foto Kenangan")}" />`;
    } else {
      media.innerHTML = `<div style="height:300px;border-radius:10px;overflow:hidden;">${createPolaroidFallbackMarkup(currentPhotoIndex + 1, photo.src)}</div>`;
    }

    dateEl.textContent = photo.date || "Kenangan Kita";
    captionEl.textContent = photo.caption || "";
    if (counterEl) {
      counterEl.textContent = `${currentPhotoIndex + 1} / ${photos.length}`;
    }

    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
  }

  function initLightbox() {
    const lightbox = document.getElementById("photo-lightbox");
    const closeBtn = document.getElementById("lightbox-close");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");
    if (!lightbox || !closeBtn) return;

    const close = () => {
      lightbox.hidden = true;
      lightbox.setAttribute("aria-hidden", "true");
    };

    closeBtn.addEventListener("click", close);
    if (prevBtn) {
      prevBtn.addEventListener("click", () => openLightbox(currentPhotoIndex - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => openLightbox(currentPhotoIndex + 1));
    }
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });
    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") openLightbox(currentPhotoIndex - 1);
      if (e.key === "ArrowRight") openLightbox(currentPhotoIndex + 1);
    });
  }

  /* ==========================================================================
     TIMELINE KISAH CINTA & SURAT AMPLOP INTERAKTIF
     ========================================================================== */
  function renderTimeline() {
    const container = document.getElementById("story-timeline");
    if (!container) return;
    container.innerHTML = "";

    activeConfig.storyTimeline.forEach((item) => {
      const el = document.createElement("article");
      el.className = "timeline-item reveal is-visible";
      el.innerHTML = `
        <div class="timeline-dot" aria-hidden="true">♥</div>
        <div class="timeline-top">
          <span class="timeline-chapter">${escapeHtml(item.chapter)}</span>
          <span class="timeline-date">${escapeHtml(item.date)}</span>
        </div>
        <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
        <p class="timeline-desc">${escapeHtml(item.description)}</p>
      `;
      container.appendChild(el);
    });
  }

  function renderLetter() {
    const salutation = document.getElementById("letter-salutation");
    const body = document.getElementById("letter-body");
    const closing = document.getElementById("letter-closing");
    const signature = document.getElementById("letter-signature");

    if (salutation) salutation.textContent = activeConfig.letter.salutation;
    if (closing) closing.textContent = activeConfig.letter.closing;
    if (signature) {
      signature.textContent = activeConfig.letter.signature || activeConfig.senderName;
    }

    if (body) {
      body.innerHTML = "";
      (activeConfig.letter.paragraphs || []).forEach((para) => {
        const p = document.createElement("p");
        p.textContent = para;
        body.appendChild(p);
      });
    }
  }

  function initEnvelope() {
    const sealBtn = document.getElementById("wax-seal-btn");
    const envelopeBox = document.getElementById("envelope-box");
    const letterPaper = document.getElementById("love-letter-paper");
    const hugBtn = document.getElementById("send-hug-btn");
    const hugFeedback = document.getElementById("hug-feedback");
    if (!sealBtn || !envelopeBox || !letterPaper) return;

    sealBtn.addEventListener("click", () => {
      envelopeBox.classList.add("is-opening");
      setTimeout(() => {
        envelopeBox.classList.add("is-opened");
      }, 480);
      setTimeout(() => {
        envelopeBox.hidden = true;
        letterPaper.hidden = false;
        burstPetals(30);
        burstHearts(18);
      }, 900);
    });

    if (hugBtn && hugFeedback) {
      const hugMessages = [
        "Peluk hangat terkirim langsung ke hatimu ♥",
        "Andai jarak tak menghalangi, aku ingin memelukmu lebih lama lagi.",
        "Satu pelukan lagi untukmu yang selalu paling kusayangi ♥",
      ];
      let hugCount = 0;
      hugBtn.addEventListener("click", () => {
        hugFeedback.textContent = hugMessages[hugCount % hugMessages.length];
        hugCount += 1;
        burstHearts(20);
        burstPetals(16);
      });
    }
  }

  /* ==========================================================================
     GERBANG PEMBUKA & LILIN ULANG TAHUN
     ========================================================================== */
  function initOpeningGate() {
    const gate = document.getElementById("opening-gate");
    const openBtn = document.getElementById("open-gift-btn");
    if (!gate || !openBtn) return;

    openBtn.addEventListener("click", () => {
      gate.classList.add("is-hidden");
      musicPlayer.play();
      burstPetals(35);
      setTimeout(() => {
        gate.style.display = "none";
      }, 850);
    });
  }

  function initBirthdayCandle() {
    const wishCard = document.getElementById("wish-card");
    const flameBtn = document.getElementById("candle-flame-btn");
    const blowBtn = document.getElementById("blow-candle-btn");
    const wishInputWrap = document.getElementById("wish-input-wrap");
    const wishInput = document.getElementById("wish-input");
    const celebrationBanner = document.getElementById("wish-celebration-banner");
    const personalEcho = document.getElementById("wish-personal-echo");
    const shockwave = document.getElementById("wish-shockwave");

    const flameCenter = document.getElementById("candle-flame");
    const flameLeft = document.getElementById("candle-flame-left");
    const flameRight = document.getElementById("candle-flame-right");
    const smokeCenter = document.getElementById("candle-smoke");
    const smokeLeft = document.getElementById("candle-smoke-left");
    const smokeRight = document.getElementById("candle-smoke-right");
    const glowHalo = document.getElementById("candle-glow-halo");
    const result = document.getElementById("wish-result");
    const relightBtn = document.getElementById("relight-btn");

    if (!flameBtn || !flameCenter || !smokeCenter || !result || !relightBtn) return;

    const candles = [
      { flame: flameLeft, smoke: smokeLeft, delay: 220 },
      { flame: flameCenter, smoke: smokeCenter, delay: 330 },
      { flame: flameRight, smoke: smokeRight, delay: 440 },
    ];

    let isAnimatingBlow = false;

    const triggerBlowOut = () => {
      if (isAnimatingBlow || flameCenter.classList.contains("is-out")) return;
      isAnimatingBlow = true;

      // 1. Tiupan angin lembut membuat semua api bergoyang
      candles.forEach(({ flame }) => {
        if (flame) flame.classList.add("is-blowing");
      });

      // 2. Padam berurutan kiri -> tengah -> kanan
      candles.forEach(({ flame, smoke, delay }) => {
        setTimeout(() => {
          if (flame) {
            flame.classList.remove("is-blowing");
            flame.classList.add("is-out");
          }
          if (smoke) {
            smoke.classList.remove("is-rising");
            void smoke.offsetWidth;
            smoke.classList.add("is-rising");
          }
        }, delay);
      });

      // 3. Puncak selebrasi megah & elegan
      setTimeout(() => {
        if (glowHalo) glowHalo.classList.add("is-out");
        if (shockwave) {
          shockwave.classList.remove("is-active");
          void shockwave.offsetWidth;
          shockwave.classList.add("is-active");
        }
        if (wishCard) wishCard.classList.add("is-celebrating");
        if (wishInputWrap) wishInputWrap.hidden = true;

        const typedWish = wishInput ? wishInput.value.trim() : "";
        if (celebrationBanner) celebrationBanner.hidden = false;
        if (personalEcho) {
          if (typedWish) {
            personalEcho.textContent = `“${typedWish}”`;
            personalEcho.hidden = false;
          } else {
            personalEcho.hidden = true;
          }
        }

        result.textContent = activeConfig.wishMessage;
        relightBtn.hidden = false;

        if (typeof musicPlayer.playCelebrationChime === "function") {
          musicPlayer.playCelebrationChime();
        }
        launchGrandCelebration();
        isAnimatingBlow = false;
      }, 480);
    };

    flameBtn.addEventListener("click", triggerBlowOut);
    if (blowBtn) blowBtn.addEventListener("click", triggerBlowOut);
    if (wishInput) {
      wishInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          triggerBlowOut();
        }
      });
    }

    relightBtn.addEventListener("click", () => {
      isAnimatingBlow = false;
      candles.forEach(({ flame, smoke }) => {
        if (flame) flame.classList.remove("is-out", "is-blowing");
        if (smoke) smoke.classList.remove("is-rising");
      });
      if (glowHalo) glowHalo.classList.remove("is-out");
      if (shockwave) shockwave.classList.remove("is-active");
      if (wishCard) wishCard.classList.remove("is-celebrating");
      if (celebrationBanner) celebrationBanner.hidden = true;
      if (personalEcho) {
        personalEcho.textContent = "";
        personalEcho.hidden = true;
      }
      if (wishInputWrap) wishInputWrap.hidden = false;
      result.textContent = "";
      relightBtn.hidden = true;
    });
  }

  /* ==========================================================================
     ANIMASI KELOPAK MAWAR, KUNANG-KUNANG CAHAYA, KEMBANG API EMAS & LENTERA
     ========================================================================== */
  const petals = [];
  const fireflies = [];
  const floatingHearts = [];
  const fireworkRockets = [];
  const fireworkSparks = [];
  const wishLanterns = [];
  let canvas, ctx;

  function initPetalsCanvas() {
    canvas = document.getElementById("petals-canvas");
    if (!canvas) return;
    ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 22; i += 1) {
      petals.push(createPetal(true));
    }
    for (let i = 0; i < 20; i += 1) {
      fireflies.push(createFirefly(true));
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Kunang-kunang cahaya hangat
      for (let i = 0; i < fireflies.length; i += 1) {
        const f = fireflies[i];
        f.y += f.speedY;
        f.x += Math.sin(f.y * 0.012 + f.phase) * 0.3;
        f.phase += 0.035;

        const twinkle = (Math.sin(f.phase) + 1) * 0.5;
        const alpha = 0.25 + twinkle * 0.55;

        ctx.save();
        ctx.globalAlpha = alpha;
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 3.5);
        grad.addColorStop(0, "#ffe7b3");
        grad.addColorStop(1, "rgba(255, 231, 179, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius * 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (f.y < -20) {
          Object.assign(f, createFirefly(false));
        }
      }

      // 2. Kelopak mawar melayang
      for (let i = petals.length - 1; i >= 0; i -= 1) {
        const p = petals[i];
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.y * 0.015 + p.swayOffset) * 0.42;
        p.rot += p.rotSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.95, -p.size * 0.55, p.size * 0.85, p.size * 0.7, 0, p.size * 0.9);
        ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.7, -p.size * 0.95, -p.size * 0.55, 0, -p.size);
        ctx.fill();
        ctx.restore();

        if (p.y > canvas.height + 24) {
          if (p.temporary) {
            petals.splice(i, 1);
          } else {
            Object.assign(p, createPetal(false));
          }
        }
      }

      // 3. Hati kecil melayang saat momen spesial
      for (let i = floatingHearts.length - 1; i >= 0; i -= 1) {
        const h = floatingHearts[i];
        h.y += h.speedY;
        h.x += h.speedX + Math.sin(h.y * 0.03) * 0.45;
        h.alpha -= 0.0045;

        if (h.alpha <= 0 || h.y < -30) {
          floatingHearts.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.scale(h.scale, h.scale);
        ctx.globalAlpha = h.alpha;
        ctx.fillStyle = h.color;
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.bezierCurveTo(-7, -3, -12, 4, 0, 13);
        ctx.bezierCurveTo(12, 4, 7, -3, 0, 4);
        ctx.fill();
        ctx.restore();
      }

      // 4. Lentera harapan bercahaya yang naik perlahan ke langit
      for (let i = wishLanterns.length - 1; i >= 0; i -= 1) {
        const l = wishLanterns[i];
        l.y += l.speedY;
        l.x += Math.sin(l.y * 0.012 + l.sway) * 0.45;
        l.flicker += 0.08;
        if (l.y < canvas.height * 0.16) {
          l.alpha -= 0.007;
        }

        if (l.alpha <= 0 || l.y < -50) {
          wishLanterns.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, l.alpha);
        const aura = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.size * 2.4);
        aura.addColorStop(0, "rgba(255, 244, 208, 0.95)");
        aura.addColorStop(0.45, "rgba(235, 184, 108, 0.48)");
        aura.addColorStop(1, "rgba(235, 184, 108, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.size * 2.4, 0, Math.PI * 2);
        ctx.fill();

        const glowBoost = 0.88 + Math.sin(l.flicker) * 0.12;
        ctx.fillStyle = `rgba(255, 224, 162, ${0.88 * glowBoost})`;
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
          ctx.roundRect(l.x - l.size * 0.45, l.y - l.size * 0.6, l.size * 0.9, l.size * 1.15, 4);
        } else {
          ctx.rect(l.x - l.size * 0.45, l.y - l.size * 0.6, l.size * 0.9, l.size * 1.15);
        }
        ctx.fill();
        ctx.restore();
      }

      // 5. Roket & percikan kembang api champagne-gold elegan
      for (let i = fireworkRockets.length - 1; i >= 0; i -= 1) {
        const r = fireworkRockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.055;

        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= -0.8) {
          explodeFirework(r.x, r.y, r.palette);
          fireworkRockets.splice(i, 1);
        }
      }

      for (let i = fireworkSparks.length - 1; i >= 0; i -= 1) {
        const s = fireworkSparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.975;
        s.vy = s.vy * 0.975 + 0.032;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          fireworkSparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        if (s.glitter && Math.random() > 0.45) {
          ctx.fillStyle = "#fffdf6";
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }

  function createFirefly(randomY = false) {
    return {
      x: Math.random() * window.innerWidth,
      y: randomY ? Math.random() * window.innerHeight : window.innerHeight + 20,
      radius: 2 + Math.random() * 2.8,
      speedY: -(0.22 + Math.random() * 0.42),
      phase: Math.random() * Math.PI * 2,
    };
  }

  function createPetal(randomY = false, temporary = false) {
    const palette = ["#e7b5b0", "#f0c9c3", "#d98d94", "#ebd1a7", "#e29aa4"];
    return {
      x: Math.random() * window.innerWidth,
      y: randomY ? Math.random() * window.innerHeight : -20,
      size: 5 + Math.random() * 6,
      speedY: 0.45 + Math.random() * 0.85,
      speedX: (Math.random() - 0.5) * 0.35,
      swayOffset: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.025,
      alpha: 0.28 + Math.random() * 0.35,
      color: palette[Math.floor(Math.random() * palette.length)],
      temporary,
    };
  }

  function burstPetals(count = 30) {
    for (let i = 0; i < count; i += 1) {
      const p = createPetal(false, true);
      p.y = Math.random() * (window.innerHeight * 0.35);
      p.speedY = 1.2 + Math.random() * 1.6;
      p.alpha = 0.7;
      petals.push(p);
    }
  }

  function burstHearts(count = 16) {
    const colors = ["#d86b7e", "#e7b5b0", "#c99d66", "#b84b5f"];
    for (let i = 0; i < count; i += 1) {
      floatingHearts.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * (0.55 + Math.random() * 0.35),
        speedY: -(0.9 + Math.random() * 1.5),
        speedX: (Math.random() - 0.5) * 0.9,
        scale: 0.75 + Math.random() * 0.7,
        alpha: 0.85,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }

  function launchFirework(xRatio, yRatio) {
    const palettes = [
      ["#fff8e6", "#f5d79c", "#d8a860", "#f4c8c4"], // Champagne Gold & Blush
      ["#fff9f5", "#f2b8c0", "#e79aa6", "#f0cf95"], // Rose Gold & Pearl
    ];
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    const startX = window.innerWidth * (0.25 + Math.random() * 0.5);
    const targetX = window.innerWidth * xRatio;
    const targetY = window.innerHeight * yRatio;

    fireworkRockets.push({
      x: startX,
      y: window.innerHeight * 0.92,
      vx: (targetX - startX) / 42,
      vy: -(7.2 + Math.random() * 2.2),
      targetY,
      color: "#ffebb8",
      palette,
    });
  }

  function explodeFirework(x, y, palette) {
    const count = 48;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 1.6 + Math.random() * 3.8;
      fireworkSparks.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.4 + Math.random() * 1.4,
        alpha: 0.95,
        decay: 0.011 + Math.random() * 0.008,
        color: palette[Math.floor(Math.random() * palette.length)],
        glitter: Math.random() > 0.4,
      });
    }
  }

  function launchWishLanterns(count = 12) {
    for (let i = 0; i < count; i += 1) {
      wishLanterns.push({
        x: window.innerWidth * (0.1 + Math.random() * 0.8),
        y: window.innerHeight * (0.75 + Math.random() * 0.3),
        size: 11 + Math.random() * 9,
        speedY: -(0.75 + Math.random() * 0.85),
        sway: Math.random() * Math.PI * 2,
        flicker: Math.random() * Math.PI * 2,
        alpha: 0.9,
      });
    }
  }

  function launchGrandCelebration() {
    burstPetals(65);
    burstHearts(36);
    launchWishLanterns(14);

    // 5 kembang api elegan bertahap dengan jeda anggun
    const bursts = [
      { delay: 0, x: 0.5, y: 0.25 },
      { delay: 320, x: 0.26, y: 0.32 },
      { delay: 620, x: 0.74, y: 0.3 },
      { delay: 980, x: 0.38, y: 0.22 },
      { delay: 1320, x: 0.64, y: 0.24 },
    ];
    bursts.forEach((b) => {
      setTimeout(() => launchFirework(b.x, b.y), b.delay);
    });
  }

  function initCursorSparkles() {
    let lastSpawn = 0;
    const glyphs = ["✦", "♥", "·"];

    const spawnSparkle = (x, y) => {
      const el = document.createElement("span");
      el.className = "cursor-sparkle";
      el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 850);
    };

    document.addEventListener("pointermove", (e) => {
      const now = Date.now();
      if (now - lastSpawn < 95) return;
      lastSpawn = now;
      spawnSparkle(e.clientX, e.clientY);
    });
  }

  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    items.forEach((el) => observer.observe(el));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  /* ==========================================================================
     INISIALISASI HALAMAN
     ========================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    applyTexts();
    musicPlayer.init(activeConfig.music);
    renderGallery();
    renderTimeline();
    renderLetter();
    initOpeningGate();
    initLoveReasons();
    initEnvelope();
    initLightbox();
    initBirthdayCandle();
    initPetalsCanvas();
    initCursorSparkles();
    initScrollReveal();
  });
})();
