/* ==========================================================
   Hindu Wedding Invitation — script.js  (vanilla JS, no dependencies)
   ========================================================== */
(() => {
  "use strict";

  /* ----------------------------------------------------------
   CONFIG — edit these values
   ---------------------------------------------------------- */
  const CONFIG = {
    // Pheras muhurat the countdown runs to (ISO 8601 with timezone)
    weddingDate: "2027-02-21T21:00:00+05:30",

    // Venue used for the map embed and the two Google Maps buttons
    venue: { mapQuery: "Rambagh Palace, Bhawani Singh Road, Jaipur, Rajasthan" },

    // Audio levels
    musicVolume: 0.45,
    sfxVolume: 0.8,
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lsGet = (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  };
  const lsSet = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage blocked */
    }
  };

  /* ----------------------------------------------------------
   Toast
   ---------------------------------------------------------- */
  const toastEl = $("#toast");
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("on"), 2200);
  }

  /* ----------------------------------------------------------
   Audio: background music + sound effects
   ---------------------------------------------------------- */
  const music = $("#music");
  const musicBtn = $("#musicBtn");
  const sfxBtn = $("#sfxBtn");
  let sfxOn = lsGet("am_sfx") !== "off";
  let musicWanted = false;
  const sfxCache = {};
  music.volume = 0;

  function setSfxUi() {
    sfxBtn.setAttribute("aria-pressed", String(sfxOn));
    sfxBtn.setAttribute(
      "aria-label",
      sfxOn
        ? "Sound effects on. Press to mute"
        : "Sound effects off. Press to unmute",
    );
  }
  function playSfx(name) {
    if (!sfxOn) return;
    try {
      const a =
        sfxCache[name] ||
        (sfxCache[name] = new Audio(`assets/audio/${name}.mp3`));
      a.volume = CONFIG.sfxVolume;
      a.currentTime = 0;
      a.play().catch(() => {});
    } catch {
      /* ignore */
    }
  }
  let fadeT;
  function fadeTo(target, ms = 1400, done) {
    clearInterval(fadeT);
    const start = music.volume,
      t0 = performance.now();
    fadeT = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      music.volume = Math.max(0, Math.min(1, start + (target - start) * k));
      if (k >= 1) {
        clearInterval(fadeT);
        done && done();
      }
    }, 50);
  }
  function setMusicUi(on) {
    musicBtn.setAttribute("aria-pressed", String(on));
    musicBtn.setAttribute(
      "aria-label",
      on ? "Pause background music" : "Play background music",
    );
  }
  function startMusic() {
    musicWanted = true;
    const p = music.play();
    if (p && p.then) {
      p.then(() => {
        setMusicUi(true);
        fadeTo(CONFIG.musicVolume);
      }).catch(() => {
        musicWanted = false;
        setMusicUi(false);
        toast("Tap the music button to start the music");
      });
    }
  }
  function stopMusic() {
    musicWanted = false;
    setMusicUi(false);
    fadeTo(0, 600, () => music.pause());
  }
  musicBtn.addEventListener("click", () =>
    music.paused || !musicWanted ? startMusic() : stopMusic(),
  );
  sfxBtn.addEventListener("click", () => {
    sfxOn = !sfxOn;
    lsSet("am_sfx", sfxOn ? "on" : "off");
    setSfxUi();
    toast(sfxOn ? "Sound effects on" : "Sound effects off");
    if (sfxOn) playSfx("wedding-bell");
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (!music.paused) music.pause();
    } else if (musicWanted) music.play().catch(() => {});
  });
  setSfxUi();

  /* ----------------------------------------------------------
   Petals (hero ambience + scratch burst)
   ---------------------------------------------------------- */
  function buildPetals(host, n) {
    const f = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i");
      p.className = "petal";
      p.style.cssText = `left:${Math.random() * 100}%;--s:${10 + Math.random() * 12}px;--t:${10 + Math.random() * 9}s;--dl:${-Math.random() * 14}s;--dx:${-80 + Math.random() * 160}px`;
      f.appendChild(p);
    }
    host.appendChild(f);
  }
  function burstPetals(host, n = 26) {
    if (reduce) return;
    const r = host.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i");
      p.className = "petal petal--burst";
      const ang = Math.random() * Math.PI * 2,
        dist = 120 + Math.random() * 260;
      p.style.cssText = `left:${r.width / 2}px;top:${r.height / 2}px;--s:${9 + Math.random() * 12}px;--bx:${Math.cos(ang) * dist}px;--by:${Math.sin(ang) * dist - 40 + 120}px`;
      host.appendChild(p);
      p.addEventListener("animationend", () => p.remove());
    }
  }
  const petalHost = $("#heroPetals");
  if (!reduce)
    buildPetals(petalHost, matchMedia("(max-width:700px)").matches ? 10 : 18);

  /* ----------------------------------------------------------
   Gate (curtain open)
   ---------------------------------------------------------- */
  // never restore an old scroll position behind the gate
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  const gate = $("#gate");
  const hero = $("#top");
  const intro = $("#intro");
  const introOn = !!intro && !reduce;
  let opened = false;

  // Cinematic intro video: plays behind the curtains, then crossfades into the
  // hero (same frame) and only then do the shubh vivah text and names animate in.
  if (introOn) {
    intro.src = matchMedia("(max-width:700px)").matches
      ? "assets/videos/intro-mobile.mp4"
      : "assets/videos/intro-desktop.mp4";
    intro.load();
  } else if (intro) {
    intro.remove();
  }
  function playIntro() {
    hero.classList.add("has-intro");
    let done = false,
      wd1,
      wd2;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(wd1);
      clearTimeout(wd2);
      document.body.classList.remove("is-locked");
      hero.classList.add("intro-done", "is-in");
      setTimeout(() => intro.pause(), 2000);
    };
    intro.addEventListener("ended", finish, { once: true });
    intro.addEventListener("error", finish, { once: true });
    wd1 = setTimeout(() => {
      if (intro.currentTime < 0.3) finish(); // never started (slow / blocked)
    }, 6000);
    wd2 = setTimeout(finish, 17000); // hard cap
    setTimeout(() => {
      intro.playbackRate = 1.5;   // 1 = normal, 1.25 = 25% fast, 1.5 = 50% fast
      intro.play().catch(finish);
    }, 900); // let the curtains begin to part first
  }
  function openInvitation(withSound) {
    if (opened) return;
    opened = true;
    if (withSound) {
      playSfx("wedding-bell");
      startMusic();
    }
    gate.classList.add("is-open");
    if (!introOn) document.body.classList.remove("is-locked");
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (introOn) playIntro();
    else hero.classList.add("is-in");
    $("#dock").classList.add("on");
    setTimeout(
      () => {
        gate.hidden = true;
        gate.style.display = "none";
        $("#cueFocus")?.focus();
      },
      reduce ? 50 : 4500,
    );
  }
  $("#openBtn").addEventListener("click", () => openInvitation(true));
  $("#openBtn").focus({ preventScroll: true });
  // If the gate somehow can't be used (e.g. script error), never trap the page
  addEventListener("error", () => {
    gate.style.display = "none";
    document.body.classList.remove("is-locked");
    hero.classList.add("is-in", "intro-done");
  });

  /* ----------------------------------------------------------
   Scroll reveals, progress bar, parallax
   ---------------------------------------------------------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -6% 0px" },
  );
  $$(".reveal").forEach((el) => io.observe(el));

  // pause petals when the hero is offscreen
  new IntersectionObserver(([e]) =>
    petalHost.classList.toggle("paused", !e.isIntersecting),
  ).observe(hero);

  const bar = $(".progress i");
  const parentMap = new Map(); // parent element -> its parallax children
  $$("[data-speed]").forEach((m) => {
    const p = m.parentElement;
    if (!parentMap.has(p)) parentMap.set(p, []);
    parentMap.get(p).push(m);
  });
  const live = new Set(); // parents currently near the viewport
  const visIO = new IntersectionObserver(
    (es) =>
      es.forEach((e) =>
        e.isIntersecting ? live.add(e.target) : live.delete(e.target),
      ),
    { rootMargin: "200px 0px" },
  );
  parentMap.forEach((_, p) => visIO.observe(p));

  let ticking = false;
  function frame() {
    ticking = false;
    const h = document.documentElement;
    const max = h.scrollHeight - innerHeight;
    bar.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : 0);
    if (reduce) return;
    const vh = innerHeight;
    hero.style.setProperty(
      "--hp",
      Math.min(1, Math.max(0, scrollY / (vh * 0.85))).toFixed(3),
    );
    live.forEach((parent) => {
      const r = parent.getBoundingClientRect();
      const c = r.top + r.height / 2 - vh / 2;
      parentMap
        .get(parent)
        .forEach((el) =>
          el.style.setProperty(
            "--py",
            (c * parseFloat(el.dataset.speed)).toFixed(1) + "px",
          ),
        );
    });
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(frame);
    }
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  frame();

  /* ----------------------------------------------------------
   Scratch to reveal
   ---------------------------------------------------------- */
  (() => {
    const wrap = $("#scratch"),
      cv = $("#scratchCanvas"),
      ctx = cv.getContext("2d");
    let w = 0,
      h = 0,
      dpr = 1,
      drawing = false,
      last = null,
      revealed = false;
    const COLS = 28,
      ROWS = 8;
    let cells = new Uint8Array(COLS * ROWS),
      hit = 0;

    function paintFoil() {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = Math.round(r.width);
      h = Math.round(r.height);
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#9b7a3e");
      g.addColorStop(0.22, "#f0d9a2");
      g.addColorStop(0.5, "#c6a46a");
      g.addColorStop(0.78, "#e9cf93");
      g.addColorStop(1, "#8e6c34");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // engraved diamond lattice
      ctx.strokeStyle = "rgba(80,45,10,.16)";
      ctx.lineWidth = 1;
      const s = 22;
      for (let x = -h; x < w + h; x += s) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + h, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      // sparkle grain
      for (let i = 0; i < (w * h) / 60; i++) {
        ctx.fillStyle =
          Math.random() > 0.5 ? "rgba(255,248,220,.35)" : "rgba(90,55,15,.25)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2);
      }
      // inner border + label
      ctx.strokeStyle = "rgba(57,7,16,.45)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = "rgba(57,7,16,.82)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const fs = Math.max(15, Math.min(34, w / 15));
      ctx.font = `italic 600 ${fs}px "Cormorant Garamond",Georgia,serif`;
      ctx.fillText("Scratch here to reveal the date", w / 2, h / 2 - fs * 0.15);
      ctx.font = `${fs * 0.8}px serif`;
      ctx.fillText("\u2726", w / 2, h / 2 + fs * 1.15);
      cells = new Uint8Array(COLS * ROWS);
      hit = 0;
    }

    const pos = (e) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    function brush(a, b) {
      const size = Math.max(26, w / 14);
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.lineWidth = size * 1.6;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      // mark coarse grid cells near the stroke
      const steps = Math.max(
        1,
        Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 8),
      );
      for (let i = 0; i <= steps; i++) {
        const x = a.x + ((b.x - a.x) * i) / steps,
          y = a.y + ((b.y - a.y) * i) / steps;
        const c0 = Math.max(0, Math.floor(((x - size) / w) * COLS)),
          c1 = Math.min(COLS - 1, Math.floor(((x + size) / w) * COLS));
        const r0 = Math.max(0, Math.floor(((y - size) / h) * ROWS)),
          r1 = Math.min(ROWS - 1, Math.floor(((y + size) / h) * ROWS));
        for (let r = r0; r <= r1; r++)
          for (let c = c0; c <= c1; c++) {
            const cx = ((c + 0.5) / COLS) * w,
              cy = ((r + 0.5) / ROWS) * h;
            if (
              !cells[r * COLS + c] &&
              Math.hypot(cx - x, cy - y) < size * 0.9
            ) {
              cells[r * COLS + c] = 1;
              hit++;
            }
          }
      }
      if (hit / (COLS * ROWS) > 0.55) reveal();
    }
    function reveal() {
      if (revealed) return;
      revealed = true;
      wrap.classList.add("is-revealed");
      playSfx("reveal");
      burstPetals(wrap, 30);
      $("#revealBtn").hidden = true;
    }
    cv.addEventListener("pointerdown", (e) => {
      if (revealed) return;
      drawing = true;
      last = pos(e);
      cv.setPointerCapture(e.pointerId);
      brush(last, last);
    });
    cv.addEventListener("pointermove", (e) => {
      if (!drawing || revealed) return;
      const p = pos(e);
      brush(last, p);
      last = p;
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) =>
      cv.addEventListener(t, () => {
        drawing = false;
      }),
    );
    $("#revealBtn").addEventListener("click", reveal);

    // paint when the section is near so fonts are ready; repaint on width change only
    let lastW = 0;
    const init = () => {
      if (revealed) return;
      const rw = Math.round(cv.getBoundingClientRect().width);
      if (Math.abs(rw - lastW) > 2) {
        lastW = rw;
        paintFoil();
      }
    };
    (document.fonts && document.fonts.ready
      ? document.fonts.ready
      : Promise.resolve()
    ).then(init);
    addEventListener("resize", init, { passive: true });
    new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) init();
      },
      { rootMargin: "300px" },
    ).observe(wrap);
  })();

  /* ----------------------------------------------------------
   Countdown
   ---------------------------------------------------------- */
  (() => {
    const target = new Date(CONFIG.weddingDate).getTime();
    const els = {
      d: $("[data-u=d]"),
      h: $("[data-u=h]"),
      m: $("[data-u=m]"),
      s: $("[data-u=s]"),
    };
    const wrap = $("#count"),
      done = $("#countDone");
    const pad = (n) => String(n).padStart(2, "0");
    const prev = {};
    function set(k, v) {
      const t = k === "d" ? String(v).padStart(2, "0") : pad(v);
      if (prev[k] !== t) {
        els[k].textContent = t;
        if (prev[k] !== undefined && !reduce) {
          els[k].classList.remove("tick");
          void els[k].offsetWidth;
          els[k].classList.add("tick");
        }
        prev[k] = t;
      }
    }
    function tick() {
      let diff = target - Date.now();
      if (isNaN(diff)) return;
      if (diff <= 0) {
        wrap.hidden = true;
        done.hidden = false;
        return clearInterval(timer);
      }
      const s = Math.floor(diff / 1000);
      set("d", Math.floor(s / 86400));
      set("h", Math.floor((s % 86400) / 3600));
      set("m", Math.floor((s % 3600) / 60));
      set("s", s % 60);
    }
    tick();
    const timer = setInterval(tick, 1000);
  })();

  /* ----------------------------------------------------------
   Venue: map links
   ---------------------------------------------------------- */
  (() => {
    const q = encodeURIComponent(CONFIG.venue.mapQuery);
    $("#mapsLink").href =
      `https://www.google.com/maps/search/?api=1&query=${q}`;
    $("#dirLink").href =
      `https://www.google.com/maps/dir/?api=1&destination=${q}`;
    const m2 = $("#mapsLink2");
    if (m2) m2.href = `https://www.google.com/maps/search/?api=1&query=${q}`;

    // "Share this invitation" opens WhatsApp with a ready message + this page's link
    const wa = $("#waShare");
    if (wa) {
      const msg =
        "Arjun & Meera - Wedding Invitation\nYou are warmly invited to our wedding celebrations.\n" +
        location.href.split("#")[0];
      wa.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    }
    const frame = $("#mapFrame");
    new IntersectionObserver(
      ([e], o) => {
        if (e.isIntersecting) {
          frame.src = `https://www.google.com/maps?q=${q}&output=embed`;
          o.disconnect();
        }
      },
      { rootMargin: "400px" },
    ).observe(frame);
  })();

  /* ----------------------------------------------------------
   Dress code: copy colour codes
   ---------------------------------------------------------- */
  $$(".sw").forEach((b) =>
    b.addEventListener("click", async () => {
      const hex = b.dataset.hex;
      try {
        await navigator.clipboard.writeText(hex);
      } catch {
        const t = document.createElement("textarea");
        t.value = hex;
        t.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(t);
        t.select();
        try {
          document.execCommand("copy");
        } catch {}
        t.remove();
      }
      toast(`Copied ${hex}`);
    }),
  );

  /* ----------------------------------------------------------
   Event cards: Add to calendar
   - iPhone / iPad  -> opens the event in Apple Calendar (iOS shows its "Add to Calendar" sheet)
   - everyone else  -> opens a pre-filled Google Calendar event
   ---------------------------------------------------------- */
  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  $$(".card").forEach((card) => {
    $(".cal", card).addEventListener("click", () => {
      const fmt = (s) =>
        new Date(s)
          .toISOString()
          .replace(/[-:]/g, "")
          .replace(/\.\d{3}/, "");
      const title = card.dataset.title.replace(/&amp;/g, "&");
      const loc = card.dataset.loc,
        start = fmt(card.dataset.start),
        end = fmt(card.dataset.end);
      const details = "Arjun & Meera wedding celebrations";

      if (isIOS) {
        const ics = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//Arjun Meera Wedding//EN",
          "BEGIN:VEVENT",
          `UID:${start}-${title.replace(/\W+/g, "")}@arjun-meera-wedding`,
          `DTSTAMP:${fmt(new Date())}`,
          `DTSTART:${start}`,
          `DTEND:${end}`,
          `SUMMARY:${title}`,
          `LOCATION:${loc}`,
          `DESCRIPTION:${details}`,
          "END:VEVENT",
          "END:VCALENDAR",
        ].join("\r\n");
        location.href =
          "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
      } else {
        const q = new URLSearchParams({
          action: "TEMPLATE",
          text: title,
          dates: `${start}/${end}`,
          location: loc,
          details,
        });
        const w = window.open(
          `https://calendar.google.com/calendar/render?${q}`,
          "_blank",
          "noopener",
        );
        if (!w)
          location.href = `https://calendar.google.com/calendar/render?${q}`; // popup blocked
      }
    });
  });

  /* ----------------------------------------------------------
   Film (lazy video) + gallery rail + lightbox
   ---------------------------------------------------------- */
  (() => {
    const v = $("#film"),
      play = $("#filmPlay");
    play.addEventListener("click", () => {
      v.muted = false;
      v.controls = true;
      v.play()
        .then(() => play.classList.add("hide"))
        .catch(() => {
          v.muted = true;
          v.play()
            .then(() => play.classList.add("hide"))
            .catch(() => toast("Could not play the film"));
        });
    });
    v.addEventListener("pause", () => {
      if (!v.ended && v.controls === false) play.classList.remove("hide");
    });
    // pause the film when it scrolls out of view
    new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting && !v.paused) v.pause();
      },
      { threshold: 0.1 },
    ).observe(v);

    const rail = $("#rail"),
      prev = $("#railPrev"),
      next = $("#railNext");
    const step = () =>
      (rail.querySelector(".rail__item")?.offsetWidth || 280) + 18;
    const upd = () => {
      prev.disabled = rail.scrollLeft < 8;
      next.disabled =
        rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8;
    };
    prev.addEventListener("click", () =>
      rail.scrollBy({
        left: -step() * (innerWidth > 900 ? 2 : 1),
        behavior: "smooth",
      }),
    );
    next.addEventListener("click", () =>
      rail.scrollBy({
        left: step() * (innerWidth > 900 ? 2 : 1),
        behavior: "smooth",
      }),
    );
    rail.addEventListener("scroll", upd, { passive: true });
    addEventListener("resize", upd, { passive: true });
    upd();

    const lb = $("#lb"),
      img = $("#lbImg");
    const items = $$(".rail__item");
    let idx = 0,
      opener = null;
    const show = (i) => {
      idx = (i + items.length) % items.length;
      const src = items[idx].querySelector("img");
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
    };
    const open = (i) => {
      opener = document.activeElement;
      show(i);
      lb.hidden = false;
      document.body.style.overflow = "hidden";
      $("#lbClose").focus();
    };
    const close = () => {
      lb.hidden = true;
      document.body.style.overflow = "";
      opener && opener.focus();
    };
    items.forEach((b, i) => b.addEventListener("click", () => open(i)));
    $("#lbClose").addEventListener("click", close);
    $("#lbPrev").addEventListener("click", () => show(idx - 1));
    $("#lbNext").addEventListener("click", () => show(idx + 1));
    lb.addEventListener("click", (e) => {
      if (e.target === lb) close();
    });
    addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "Tab") {
        const f = $$("button", lb);
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    let sx = null;
    img.addEventListener("pointerdown", (e) => {
      sx = e.clientX;
    });
    img.addEventListener("pointerup", (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
    });
  })();
})();
