(function () {
  "use strict";

  function getPortfolioData() {
    var base = window.PORTFOLIO_DATA || {};
    try {
      var previewRaw = localStorage.getItem("DGA_PORTFOLIO_PREVIEW");
      if (previewRaw) {
        var parsed = JSON.parse(previewRaw);
        if (parsed && parsed.identitas && Array.isArray(parsed.karya)) {
          if (!Array.isArray(parsed.penghargaan)) {
            parsed.penghargaan = base.penghargaan || [];
          }
          return parsed;
        }
      }
    } catch (e) { }
    return base;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatValue(val) {
    var text = String(val == null ? "" : val).trim();
    if (!text || text === "[ISI DI SINI]") {
      return '<span class="placeholder-tag">[ISI DI SINI]</span>';
    }
    return escapeHtml(text);
  }

  function toTitleCase(str) {
    return String(str == null ? "" : str)
      .toLowerCase()
      .replace(/(^|\s|&amp;|&|-)([a-z])/g, function (m, sep, ch) {
        return sep + ch.toUpperCase();
      });
  }

  function showToast(msg) {
    var toast = document.getElementById("site-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "site-toast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function initNavigation() {
    var toggle = document.getElementById("menu-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    toggle.addEventListener("click", function () {
      var isOpen = drawer.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        drawer.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  /* ───────────────────────────────────────────────────────────
     Scroll-Scrub Animation Engine
     - Smooth rAF lerp over window.scrollY (silky on mouse wheel & trackpad)
     - Top scroll progress bar (GPU scaleX)
     - Hero parallax scrub on Beranda
     - Continuous scroll-scrubbed entrance (0 -> 1) for [data-reveal] items
       with subtle per-column stagger in grids; releases inline transform
       when settled (p >= 0.999) so hover & drag-and-drop stay 100% intact.
     ─────────────────────────────────────────────────────────── */
  var _scrubState = null;

  function initScrollReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    var reducedMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
        el.removeAttribute("data-scrub-active");
        el.style.opacity = "";
        el.style.transform = "";
      });
      return;
    }

    if (!_scrubState) {
      var bar = document.createElement("div");
      bar.className = "scroll-scrub-bar";
      bar.setAttribute("aria-hidden", "true");
      document.body.appendChild(bar);

      _scrubState = {
        bar: bar,
        targets: [],
        heroText: null,
        heroStage: null,
        heroEl: null,
        curY: window.scrollY || window.pageYOffset || 0,
        targetY: window.scrollY || window.pageYOffset || 0,
        rafId: 0,
        vh: window.innerHeight || 800,
        docScrollMax: 1
      };

      function measureDoc() {
        var docH = Math.max(
          document.body.scrollHeight || 0,
          document.documentElement.scrollHeight || 0
        );
        _scrubState.vh = window.innerHeight || 800;
        _scrubState.docScrollMax = Math.max(1, docH - _scrubState.vh);
      }

      function easeOutCubic(t) {
        var inv = 1 - t;
        return 1 - inv * inv * inv;
      }

      function clamp01(v) {
        return v < 0 ? 0 : v > 1 ? 1 : v;
      }

      function applyScrub() {
        var s = _scrubState;
        var y = s.curY;

        /* 1. Top progress bar */
        var docProg = clamp01(y / s.docScrollMax);
        s.bar.style.transform = "scaleX(" + docProg.toFixed(4) + ")";

        /* 2. Subtle ambient arc parallax */
        if (s.arc1) s.arc1.style.transform = "translate3d(0," + (-y * 0.06).toFixed(1) + "px,0)";
        if (s.arc2) s.arc2.style.transform = "translate3d(0," + (-y * 0.10).toFixed(1) + "px,0)";

        /* 3. Hero parallax scrub (Beranda only) */
        if (s.heroEl && s.heroEl.offsetHeight > 0) {
          var hH = s.heroEl.offsetHeight;
          var hp = clamp01(y / (hH * 0.90));
          if (s.heroText) {
            if (hp <= 0.002) {
              s.heroText.style.transform = "";
              s.heroText.style.opacity = "";
            } else {
              s.heroText.style.transform = "translate3d(0," + (-72 * hp).toFixed(2) + "px,0)";
              s.heroText.style.opacity = String((1 - 0.88 * hp).toFixed(3));
            }
          }
          if (s.heroStage) {
            if (hp <= 0.002) {
              s.heroStage.style.transform = "";
              s.heroStage.style.opacity = "";
            } else {
              var sc = 1 - 0.065 * hp;
              s.heroStage.style.transform =
                "translate3d(0," + (36 * hp).toFixed(2) + "px,0) scale(" + sc.toFixed(4) + ")";
              s.heroStage.style.opacity = String((1 - 0.72 * hp).toFixed(3));
            }
          }
        }

        /* 4. Scroll-scrubbed [data-reveal] items (continuous 0 -> 1 across viewport) */
        var vh = s.vh;
        var scrollDelta = y - (window.scrollY || window.pageYOffset || 0);
        var remaining = Math.max(0, s.docScrollMax - y);
        var bottomBoost = remaining < vh * 0.42
          ? easeOutCubic(1 - clamp01(remaining / Math.max(1, vh * 0.42)))
          : 0;

        for (var i = 0; i < s.targets.length; i++) {
          var item = s.targets[i];
          var el = item.el;
          if (!el || !el.isConnected) continue;

          /* Never interfere with tools-dock while dragging */
          if (el.classList.contains("tools-dock-wrap") &&
              el.querySelector(".tools-dock.is-sorting")) {
            continue;
          }

          /* Compute current natural top relative to smoothed scroll (exclude own translateY) */
          var rect = el.getBoundingClientRect();
          var naturalTop = rect.top - scrollDelta - item.ty;

          /* Scrub window: enters at 102% vh, settles at 52% vh (shifted by stagger) */
          var startY = vh * (1.02 - item.stagger * 0.4);
          var endY = vh * (0.45 - item.stagger);
          var rawP = (startY - naturalTop) / Math.max(60, startY - endY);
          var p = clamp01(Math.max(rawP, bottomBoost));

          if (item.underline) {
            item.underline.style.transform = "scaleX(" + p.toFixed(3) + ")";
          }

          if (p >= 0.998) {
            if (!item.settled) {
              item.settled = true;
              item.ty = 0;
              el.style.clipPath = "";
              el.classList.add("is-visible");
              el.removeAttribute("data-scrub-active");
              el.style.opacity = "";
              el.style.transform = "";
            }
          } else {
            item.settled = false;
            el.setAttribute("data-scrub-active", "1");
            el.classList.add("is-visible");
            var isHead = false;
            var ty = (1 - p) * (isHead ? 28 : 56);
            item.ty = ty;
            var op = isHead ? Math.min(1, p * 1.6) : p;
            el.style.opacity = op.toFixed(3);
            el.style.transform = "translate3d(0," + ty.toFixed(2) + "px,0)";
            el.style.clipPath = isHead
              ? "inset(0 0 " + ((1 - p) * 100).toFixed(1) + "% 0)"
              : "";
          }
        }
      }

      function scrubTick() {
        var s = _scrubState;
        s.targetY = window.scrollY || window.pageYOffset || 0;
        var diff = s.targetY - s.curY;
        if (Math.abs(diff) < 0.35) {
          s.curY = s.targetY;
          applyScrub();
          s.rafId = 0;
          return;
        }
        s.curY += diff * 0.35;
        applyScrub();
        s.rafId = requestAnimationFrame(scrubTick);
      }

      function kickScrub() {
        measureDoc();
        if (!_scrubState.rafId) {
          _scrubState.rafId = requestAnimationFrame(scrubTick);
        }
      }

      window.addEventListener("scroll", kickScrub, { passive: true });
      window.addEventListener("resize", kickScrub, { passive: true });
      window.addEventListener("load", kickScrub);

      _scrubState.kick = kickScrub;
      _scrubState.measure = measureDoc;
      _scrubState.apply = applyScrub;
    }

    /* Refresh target list (including newly filtered/rendered cards) */
    var hero = document.querySelector(".hero");
    _scrubState.heroEl = hero;
    _scrubState.heroText = hero ? hero.querySelector(".hero-grid > [data-reveal]") : null;
    _scrubState.heroStage = document.getElementById("hero-portrait-stage");
    _scrubState.arc1 = document.querySelector(".ambient-arc--1");
    _scrubState.arc2 = document.querySelector(".ambient-arc--2");

    var targets = [];
    items.forEach(function (el) {
      /* Skip hero children from generic reveal scrub since hero has its own parallax scrub */
      if (hero && hero.contains(el)) {
        el.classList.add("is-visible");
        el.removeAttribute("data-scrub-active");
        el.style.opacity = "";
        el.style.transform = "";
        return;
      }
      var idx = 0;
      if (el.parentElement) {
        var siblings = el.parentElement.children;
        for (var j = 0; j < siblings.length; j++) {
          if (siblings[j] === el) {
            idx = j % 5;
            break;
          }
        }
      }
      targets.push({
        el: el,
        underline: el.querySelector(".section-underline"),
        stagger: idx * 0.08,
        settled: false,
        ty: 0
      });
    });

    _scrubState.targets = targets;
    _scrubState.measure();
    _scrubState.curY = window.scrollY || window.pageYOffset || 0;
    _scrubState.targetY = _scrubState.curY;
    _scrubState.apply();
  }

  /* ========================================================================
     ICONS & TOOL BADGES (SKILLS & SOFTWARE SECTION)
     ======================================================================== */
  function getSkillIconSvg(label, idx) {
    var lower = String(label || "").toLowerCase();
    var stroke = "currentColor";

    // Pen nib for Graphic Design
    if (lower.indexOf("graphic") !== -1 || idx === 0) {
      return (
        '<svg viewBox="0 0 64 64" fill="none" stroke="' + stroke + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M38 10L54 26L47 33L31 17L38 10Z" fill="rgba(245,230,184,0.22)"/>' +
        '<path d="M31 17L16 32L12 52L32 48L47 33"/>' +
        '<line x1="12" y1="52" x2="27" y2="37"/>' +
        '<circle cx="29" cy="35" r="3" fill="currentColor"/>' +
        "</svg>"
      );
    }

    // Poster frame / editorial layout
    if (lower.indexOf("poster") !== -1 || idx === 1) {
      return (
        '<svg viewBox="0 0 64 64" fill="none" stroke="' + stroke + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="14" y="10" width="36" height="44" rx="5" fill="rgba(245,230,184,0.16)"/>' +
        '<rect x="20" y="17" width="24" height="16" rx="2" fill="rgba(255,255,255,0.18)"/>' +
        '<line x1="20" y1="40" x2="44" y2="40"/>' +
        '<line x1="20" y1="46" x2="36" y2="46"/>' +
        "</svg>"
      );
    }

    // Visual Branding / Identity emblem
    if (lower.indexOf("brand") !== -1 || idx === 2) {
      return (
        '<svg viewBox="0 0 64 64" fill="none" stroke="' + stroke + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M32 10L48 22L42 48H22L16 22L32 10Z" fill="rgba(245,230,184,0.18)"/>' +
        '<circle cx="32" cy="30" r="6" fill="rgba(255,255,255,0.24)"/>' +
        '<line x1="20" y1="54" x2="44" y2="54"/>' +
        "</svg>"
      );
    }

    // Eksplorasi Visual / Monitor & layers
    if (lower.indexOf("eksplorasi") !== -1 || idx === 3) {
      return (
        '<svg viewBox="0 0 64 64" fill="none" stroke="' + stroke + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="12" y="14" width="40" height="28" rx="4" fill="rgba(245,230,184,0.18)"/>' +
        '<path d="M18 48H46"/>' +
        '<path d="M24 34L31 25L37 31L42 23L46 29"/>' +
        '<circle cx="23" cy="23" r="2.5" fill="currentColor"/>' +
        "</svg>"
      );
    }

    // Tipografi
    return (
      '<svg viewBox="0 0 64 64" fill="none" stroke="' + stroke + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="12" y="14" width="40" height="36" rx="6" fill="rgba(245,230,184,0.16)"/>' +
      '<path d="M23 40L32 20L41 40"/>' +
      '<line x1="26" y1="34" x2="38" y2="34"/>' +
      "</svg>"
    );
  }

  function getToolAbbr(name) {
    var clean = String(name || "").trim();
    if (!clean || clean === "[ISI DI SINI]") return "••";
    var lower = clean.toLowerCase();
    var map = {
      photoshop: "Ps",
      illustrator: "Ai",
      premiere: "Pr",
      "after effects": "Ae",
      lightroom: "Lr",
      indesign: "Id",
      figma: "Fg",
      canva: "Cv",
      coreldraw: "Cd",
      corel: "Cd",
      capcut: "Cc",
      affinity: "Af",
      davinci: "Dr",
      blender: "Bl",
      unity: "Un"
    };
    for (var key in map) {
      if (lower.indexOf(key) !== -1) return map[key];
    }
    var parts = clean.split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  }

  function getToolLogoSvg(name) {
    var lower = String(name || "").trim().toLowerCase();

    // Canva — signature calligraphic "C" medallion
    if (lower.indexOf("canva") !== -1) {
      return (
        '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
        '<circle cx="16" cy="16" r="12.5" fill="rgba(56,189,248,0.16)" stroke="rgba(56,189,248,0.78)" stroke-width="1.35"/>' +
        '<path d="M21.2 12.6c-.45-1.45-1.7-2.25-3.45-2.15-3.35.18-6.45 3.45-6.65 7.45-.18 3.2 1.95 5.15 4.85 5.15 2.35 0 4.45-1.42 5.65-3.55" stroke="#f5e6b8" stroke-width="2.55" stroke-linecap="round"/>' +
        '<circle cx="21" cy="12.4" r="1.4" fill="#f8fafc"/>' +
        "</svg>"
      );
    }

    // Adobe Photoshop — official rounded-square tile with "Ps"
    if (lower.indexOf("photoshop") !== -1) {
      return (
        '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
        '<rect x="3" y="3" width="26" height="26" rx="6" fill="rgba(37,99,235,0.28)" stroke="rgba(56,189,248,0.85)" stroke-width="1.5"/>' +
        '<text x="16" y="20.6" text-anchor="middle" fill="#f5e6b8" font-family="\'DM Sans\',\'Arimo\',sans-serif" font-weight="800" font-size="13.5" letter-spacing="-0.6">Ps</text>' +
        "</svg>"
      );
    }

    // Adobe Illustrator — official rounded-square tile with "Ai"
    if (lower.indexOf("illustrator") !== -1) {
      return (
        '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
        '<rect x="3" y="3" width="26" height="26" rx="6" fill="rgba(245,230,184,0.12)" stroke="rgba(245,230,184,0.78)" stroke-width="1.5"/>' +
        '<text x="16" y="20.6" text-anchor="middle" fill="#f5e6b8" font-family="\'DM Sans\',\'Arimo\',sans-serif" font-weight="800" font-size="13.5" letter-spacing="-0.5">Ai</text>' +
        "</svg>"
      );
    }

    // CapCut — interlocking cut film-ribbon chevron emblem
    if (lower.indexOf("capcut") !== -1) {
      return (
        '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
        '<path d="M5.5 9.5h6.8l8.6 6.5-8.6 6.5H5.5A1.5 1.5 0 0 1 4 21v-1.3l7.2-3.7L4 12.3V11a1.5 1.5 0 0 1 1.5-1.5z" fill="rgba(245,230,184,0.24)" stroke="#f5e6b8" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M26.5 9.5h-6.8L11.1 16l8.6 6.5h6.8A1.5 1.5 0 0 0 28 21v-1.3L20.8 16l7.2-3.7V11a1.5 1.5 0 0 0-1.5-1.5z" fill="rgba(56,189,248,0.24)" stroke="#38bdf8" stroke-width="1.4" stroke-linejoin="round"/>' +
        "</svg>"
      );
    }

    // Figma — classic 5-shape geometric logo
    if (lower.indexOf("figma") !== -1) {
      return (
        '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
        '<path d="M12.5 5H16v7h-3.5a3.5 3.5 0 0 1 0-7z" fill="rgba(245,230,184,0.24)" stroke="#f5e6b8" stroke-width="1.35"/>' +
        '<path d="M16 5h3.5a3.5 3.5 0 0 1 0 7H16V5z" fill="rgba(248,250,252,0.18)" stroke="#f8fafc" stroke-width="1.35"/>' +
        '<path d="M12.5 12H16v7h-3.5a3.5 3.5 0 0 1 0-7z" fill="rgba(37,99,235,0.34)" stroke="#60a5fa" stroke-width="1.35"/>' +
        '<circle cx="19.5" cy="15.5" r="3.5" fill="rgba(56,189,248,0.32)" stroke="#38bdf8" stroke-width="1.35"/>' +
        '<path d="M12.5 19H16v3.5a3.5 3.5 0 1 1-3.5-3.5z" fill="rgba(56,189,248,0.22)" stroke="#f5e6b8" stroke-width="1.35"/>' +
        "</svg>"
      );
    }

    // Affinity — slanted triangular geometric prism 'A'
    if (lower.indexOf("affinity") !== -1) {
      return (
        '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
        '<path d="M16.2 4.8L27 24.5h-5.6l-2.3-4.3h-7.8l-2.3 4.3H5L14.1 7.2c.6-1.2 1.4-2.4 2.1-2.4z" fill="rgba(37,99,235,0.28)" stroke="#38bdf8" stroke-width="1.45" stroke-linejoin="round"/>' +
        '<polygon points="15.8,10.8 12.7,16.8 18.1,16.8" fill="rgba(9,12,18,0.85)" stroke="#f5e6b8" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="M9.4 17.5l8.8-10" stroke="rgba(245,230,184,0.45)" stroke-width="1.15" stroke-linecap="round"/>' +
        "</svg>"
      );
    }

    // Blender — signature 3-arm ring & center pupil
    if (lower.indexOf("blender") !== -1) {
      return (
        '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
        '<path d="M13.8 12.6L8.8 7.8M11.6 17.2H5.2M13.5 21.6l-4.8 4.2" stroke="#f5e6b8" stroke-width="2.4" stroke-linecap="round"/>' +
        '<circle cx="18.2" cy="17.2" r="6.4" fill="rgba(37,99,235,0.26)" stroke="#f5e6b8" stroke-width="2.1"/>' +
        '<circle cx="18.2" cy="17.2" r="2.6" fill="#38bdf8" stroke="#f8fafc" stroke-width="0.9"/>' +
        "</svg>"
      );
    }

    return '<span class="tool-badge-text">' + escapeHtml(getToolAbbr(name)) + "</span>";
  }

  function createWorkCardHTML(item) {
    var cover = item.gambar && item.gambar[0] ? item.gambar[0] : null;
    if (!cover) return "";
    var multiCount = item.gambar.length > 1 ? " · " + item.gambar.length + " Sisi" : "";
    var dims = cover.width && cover.height ? cover.width + " × " + cover.height + " px" : "";
    var isWinner = item.id === "08";
    var cardClass = isWinner ? "work-card work-card--winner" : "work-card";
    var crownHtml = isWinner
      ? '<span class="work-winner-crown" title="Karya Pemenang Lomba" aria-label="Karya Pemenang Lomba">' +
        '  <svg viewBox="0 0 24 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '    <defs>' +
        '      <linearGradient id="crownGoldGrad" x1="2" y1="2" x2="22" y2="18" gradientUnits="userSpaceOnUse">' +
        '        <stop offset="0%" stop-color="#F7E6B7"/>' +
        '        <stop offset="50%" stop-color="#D8AF5A"/>' +
        '        <stop offset="100%" stop-color="#F3D999"/>' +
        '      </linearGradient>' +
        '    </defs>' +
        '    <path d="M2.5 15.5L1.5 5.5L7.5 10L12 2.5L16.5 10L22.5 5.5L21.5 15.5H2.5Z" fill="url(#crownGoldGrad)" stroke="#FFF3D1" stroke-width="1.1" stroke-linejoin="round"/>' +
        '    <rect x="3" y="17" width="18" height="2" rx="1" fill="url(#crownGoldGrad)"/>' +
        '  </svg>' +
        "</span>"
      : "";

    return (
      '<article class="' + cardClass + '" data-reveal>' +
      crownHtml +
      '  <a class="work-card-link" href="detail.html?id=' + encodeURIComponent(item.id) + '">' +
      '    <div class="work-card-top">' +
      '      <span class="work-num">#' + escapeHtml(item.id) + "</span>" +
      '      <span class="work-cat-pill">' + escapeHtml(item.kategori) + escapeHtml(multiCount) + "</span>" +
      "    </div>" +
      '    <div class="artwork-frame">' +
      '      <img class="artwork-img"' +
      '           src="' + escapeHtml(cover.src) + '"' +
      '           alt="' + escapeHtml(item.judul) + '"' +
      '           width="' + escapeHtml(cover.width) + '"' +
      '           height="' + escapeHtml(cover.height) + '"' +
      '           loading="lazy"' +
      '           decoding="async" />' +
      "    </div>" +
      '    <div class="work-card-body">' +
      '      <h3 class="work-title">' + escapeHtml(toTitleCase(item.judul)) + "</h3>" +
      '      <div class="work-card-footer">' +
      '        <span>' + escapeHtml(dims) + "</span>" +
      '        <span class="work-arrow">Lihat Detail &rarr;</span>' +
      "      </div>" +
      "    </div>" +
      "  </a>" +
      "</article>"
    );
  }

  /* ========================================================================
     PAGE RENDERERS
     ======================================================================== */
  function renderBeranda(data) {
    var id = data.identitas || {};
    var t = data.tentang || {};

    var elNama = document.getElementById("hero-nama");
    var elSignature = document.getElementById("hero-signature");
    var elStatus = document.getElementById("hero-status");
    var elFokus = document.getElementById("hero-fokus");
    var elLokasi = document.getElementById("hero-lokasi");
    var elIntro = document.getElementById("hero-intro");
    var elH1 = document.getElementById("hero-h1-1");
    var elH2 = document.getElementById("hero-h1-2");
    var elH3 = document.getElementById("hero-h1-3");
    var elPortrait = document.getElementById("hero-portrait");
    var elCount = document.getElementById("hero-total-karya");
    var elSkillsGrid = document.getElementById("skills-showcase");
    var elToolsDock = document.getElementById("tools-dock");
    var elFeatured = document.getElementById("featured-grid");

    if (elNama) elNama.textContent = id.namaLengkap;
    if (elSignature) elSignature.textContent = toTitleCase(id.namaLengkap);
    if (elStatus) elStatus.textContent = id.status;
    if (elFokus) elFokus.textContent = id.subHeadline;
    if (elLokasi) elLokasi.innerHTML = formatValue(id.lokasi);
    if (elIntro) elIntro.textContent = id.perkenalanSingkat;
    if (elH1 && id.headlineBaris1) elH1.textContent = toTitleCase(id.headlineBaris1);
    if (elH2 && id.headlineBaris2) elH2.textContent = toTitleCase(id.headlineBaris2);
    if (elH3 && id.headlineBaris3) elH3.textContent = toTitleCase(id.headlineBaris3);
    if (elPortrait) {
      elPortrait.src = id.fotoHero || "assets/profil-transparent.png";
      elPortrait.alt = id.fotoProfilAlt || id.namaLengkap;
      if (id.fotoHeroWidth) elPortrait.width = id.fotoHeroWidth;
      if (id.fotoHeroHeight) elPortrait.height = id.fotoHeroHeight;
    }
    if (elCount) elCount.textContent = String((data.karya || []).length).padStart(2, "0");

    if (elSkillsGrid && Array.isArray(t.minatDesain)) {
      elSkillsGrid.innerHTML = t.minatDesain
        .map(function (item, idx) {
          return (
            '<div class="skill-glass-card" data-reveal>' +
            '  <div class="skill-icon-box" aria-hidden="true">' + getSkillIconSvg(item, idx) + "</div>" +
            '  <div class="skill-card-label">' + escapeHtml(item) + "</div>" +
            "</div>"
          );
        })
        .join("");
    }

    if (elToolsDock && Array.isArray(t.software)) {
      elToolsDock.innerHTML = t.software
        .map(function (sw) {
          var logoHtml = getToolLogoSvg(sw.nama);
          return (
            '<div class="tool-badge">' +
            '  <span class="tool-badge-abbr">' + logoHtml + "</span>" +
            '  <div class="tool-badge-info">' +
            '    <span class="tool-badge-name">' + formatValue(sw.nama) + "</span>" +
            '    <span class="tool-badge-cat">' + formatValue(sw.kategori) + "</span>" +
            "  </div>" +
            "</div>"
          );
        })
        .join("");
    }

    if (elFeatured) {
      var list = data.karya || [];
      var featured = list.filter(function (k) {
        return k.unggulan;
      });
      if (!featured.length) featured = list.slice(0, 6);
      elFeatured.innerHTML = featured.map(createWorkCardHTML).join("");
    }
  }

  function renderKaryaPage(data) {
    var grid = document.getElementById("gallery-grid");
    var filterBar = document.getElementById("filter-pills");
    var countEl = document.getElementById("gallery-count");
    if (!grid || !filterBar) return;

    var allWorks = data.karya || [];
    var categories = ["Semua"];
    allWorks.forEach(function (k) {
      if (categories.indexOf(k.kategori) === -1) {
        categories.push(k.kategori);
      }
    });

    var params = new URLSearchParams(window.location.search);
    var activeCat = params.get("kategori") || "Semua";
    if (categories.indexOf(activeCat) === -1) activeCat = "Semua";

    function renderFilterPills() {
      filterBar.innerHTML = categories
        .map(function (cat) {
          var activeClass = cat === activeCat ? " is-active" : "";
          return (
            '<button type="button" class="filter-btn' +
            activeClass +
            '" data-category="' +
            escapeHtml(cat) +
            '">' +
            escapeHtml(cat) +
            "</button>"
          );
        })
        .join("");

      filterBar.querySelectorAll(".filter-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeCat = btn.getAttribute("data-category");
          renderFilterPills();
          renderItems();
        });
      });
    }

    function renderItems() {
      var list =
        activeCat === "Semua"
          ? allWorks
          : allWorks.filter(function (k) {
            return k.kategori === activeCat;
          });

      if (countEl) {
        countEl.textContent =
          "Menampilkan " +
          String(list.length).padStart(2, "0") +
          " dari " +
          String(allWorks.length).padStart(2, "0") +
          " Karya";
      }

      grid.innerHTML = list.map(createWorkCardHTML).join("");
      initScrollReveal();
    }

    renderFilterPills();
    renderItems();
  }

  function initLightbox() {
    var modal = document.getElementById("lightbox");
    var img = document.getElementById("lightbox-img");
    var title = document.getElementById("lightbox-title");
    var closeBtn = document.getElementById("lightbox-close");
    if (!modal || !img || !closeBtn) return;

    function close() {
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    closeBtn.addEventListener("click", close);
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.classList.contains("lightbox-body")) {
        close();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        close();
      }
    });

    return function openLightbox(src, label) {
      img.src = src;
      img.alt = label || "Pratinjau Karya";
      if (title) title.textContent = label || "Pratinjau Karya";
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
    };
  }

  function renderDetailPage(data) {
    var allWorks = data.karya || [];
    var params = new URLSearchParams(window.location.search);
    var reqId = params.get("id") || params.get("slug");
    var index = allWorks.findIndex(function (k) {
      return k.id === reqId || k.slug === reqId;
    });
    if (index === -1) index = 0;

    var item = allWorks[index];
    if (!item) return;

    document.title = toTitleCase(item.judul) + " — " + data.identitas.namaLengkap;

    var elNum = document.getElementById("detail-num");
    var elCat = document.getElementById("detail-cat");
    var elTitle = document.getElementById("detail-title");
    var elSummary = document.getElementById("detail-summary");
    var elVisuals = document.getElementById("detail-visuals");
    var elSpecs = document.getElementById("detail-specs");
    var elStories = document.getElementById("detail-stories");
    var elPager = document.getElementById("detail-pager");

    if (elNum) elNum.textContent = "Karya " + item.id;
    if (elCat) elCat.textContent = item.kategori;
    if (elTitle) elTitle.textContent = toTitleCase(item.judul);
    if (elSummary) elSummary.innerHTML = formatValue(item.ringkasan);

    var openLightbox = initLightbox();

    if (elVisuals) {
      elVisuals.innerHTML = (item.gambar || [])
        .map(function (g, idx) {
          var dims = g.width && g.height ? g.width + " × " + g.height + " px" : "";
          return (
            '<figure class="detail-figure">' +
            '  <div class="detail-figure-bar">' +
            "    <span>" + escapeHtml(g.label || "Visual " + (idx + 1)) + "</span>" +
            "    <span>" + escapeHtml(dims) + " · Klik untuk perbesar</span>" +
            "  </div>" +
            '  <div class="detail-figure-media" data-zoom-src="' +
            escapeHtml(g.src) +
            '" data-zoom-label="' +
            escapeHtml(toTitleCase(item.judul) + " — " + (g.label || "")) +
            '">' +
            '    <img src="' +
            escapeHtml(g.src) +
            '" alt="' +
            escapeHtml(item.judul + " " + (g.label || "")) +
            '" width="' +
            escapeHtml(g.width) +
            '" height="' +
            escapeHtml(g.height) +
            '" decoding="async" />' +
            "  </div>" +
            "</figure>"
          );
        })
        .join("");

      if (openLightbox) {
        elVisuals.querySelectorAll("[data-zoom-src]").forEach(function (box) {
          box.addEventListener("click", function () {
            openLightbox(
              box.getAttribute("data-zoom-src"),
              box.getAttribute("data-zoom-label")
            );
          });
        });
      }
    }

    if (elSpecs) {
      elSpecs.innerHTML =
        '<div><dt class="spec-label">Nomor Proyek</dt><dd class="spec-val">' +
        escapeHtml(item.id) +
        "</dd></div>" +
        '<div><dt class="spec-label">Kategori</dt><dd class="spec-val">' +
        escapeHtml(item.kategori) +
        "</dd></div>" +
        '<div><dt class="spec-label">Tahun</dt><dd class="spec-val">' +
        formatValue(item.tahun) +
        "</dd></div>" +
        '<div><dt class="spec-label">Klien / Konteks</dt><dd class="spec-val">' +
        formatValue(item.klien) +
        "</dd></div>" +
        '<div><dt class="spec-label">Peran</dt><dd class="spec-val">' +
        formatValue(item.peran) +
        "</dd></div>" +
        '<div><dt class="spec-label">Software</dt><dd class="spec-val">' +
        formatValue(item.software) +
        "</dd></div>";
    }

    if (elStories) {
      var sections = [
        { num: "01", title: "Konsep Karya", text: item.konsep },
        { num: "02", title: "Tujuan Desain", text: item.tujuan },
        { num: "03", title: "Proses Pengerjaan", text: item.proses },
        { num: "04", title: "Cerita di Balik Karya", text: item.cerita }
      ];
      elStories.innerHTML = sections
        .map(function (s) {
          return (
            '<div class="story-block">' +
            '  <div class="story-label"><span>' +
            s.num +
            "</span> " +
            s.title +
            "</div>" +
            '  <p class="story-text">' +
            formatValue(s.text) +
            "</p>" +
            "</div>"
          );
        })
        .join("");
    }

    if (elPager && allWorks.length > 1) {
      var prev = allWorks[(index - 1 + allWorks.length) % allWorks.length];
      var next = allWorks[(index + 1) % allWorks.length];
      elPager.innerHTML =
        '<a class="pager-card prev" href="detail.html?id=' +
        encodeURIComponent(prev.id) +
        '">' +
        '  <span class="pager-dir">&larr; Karya Sebelumnya (' +
        escapeHtml(prev.id) +
        ")</span>" +
        '  <span class="pager-title">' +
        escapeHtml(toTitleCase(prev.judul)) +
        "</span>" +
        "</a>" +
        '<a class="pager-card next" href="detail.html?id=' +
        encodeURIComponent(next.id) +
        '">' +
        '  <span class="pager-dir">Karya Berikutnya (' +
        escapeHtml(next.id) +
        ") &rarr;</span>" +
        '  <span class="pager-title">' +
        escapeHtml(toTitleCase(next.judul)) +
        "</span>" +
        "</a>";
    }
  }

  function renderTentangPage(data) {
    var id = data.identitas || {};
    var t = data.tentang || {};

    var elPhoto = document.getElementById("about-photo");
    var elName = document.getElementById("about-name");
    var elStatus = document.getElementById("about-status");
    var elBio = document.getElementById("about-bio");
    var elMinat = document.getElementById("about-minat");
    var elSkills = document.getElementById("about-skills");
    var elSoftware = document.getElementById("about-software");
    var elJourney = document.getElementById("about-journey");
    var elAchievements = document.getElementById("about-achievements");

    if (elPhoto) {
      elPhoto.src = id.fotoProfil;
      elPhoto.alt = id.fotoProfilAlt || id.namaLengkap;
      if (id.fotoProfilWidth) elPhoto.width = id.fotoProfilWidth;
      if (id.fotoProfilHeight) elPhoto.height = id.fotoProfilHeight;
    }
    if (elName && id.namaLengkap) {
      var parts = toTitleCase(id.namaLengkap).trim().split(/\s+/);
      if (parts.length > 1) {
        var last = parts.pop();
        elName.innerHTML =
          escapeHtml(parts.join(" ")) +
          ' <span class="script-part">' +
          escapeHtml(last) +
          "</span>";
      } else {
        elName.textContent = toTitleCase(id.namaLengkap);
      }
    }
    if (elStatus) elStatus.textContent = id.status;
    if (elBio) elBio.textContent = t.bio;

    if (elMinat) {
      elMinat.innerHTML = (t.minatDesain || [])
        .map(function (m) {
          return '<span class="tag-item">' + escapeHtml(m) + "</span>";
        })
        .join("");
    }

    if (elSkills) {
      elSkills.innerHTML = (t.kemampuan || [])
        .map(function (s) {
          return (
            '<div class="table-row">' +
            '  <span class="table-key">' +
            formatValue(s.judul) +
            "</span>" +
            '  <span class="table-val">' +
            formatValue(s.deskripsi) +
            "</span>" +
            "</div>"
          );
        })
        .join("");
    }

    if (elSoftware) {
      elSoftware.innerHTML = (t.software || [])
        .map(function (sw) {
          return (
            '<div class="table-row">' +
            '  <span class="table-key">' +
            formatValue(sw.nama) +
            "</span>" +
            '  <span class="table-val">' +
            formatValue(sw.kategori) +
            "</span>" +
            "</div>"
          );
        })
        .join("");
    }

    if (elJourney) {
      elJourney.innerHTML = (t.perjalananDKV || [])
        .map(function (j) {
          return (
            '<div class="table-row">' +
            '  <div><div class="table-key">' +
            formatValue(j.judul) +
            '</div><div class="table-val">' +
            formatValue(j.keterangan) +
            "</div></div>" +
            '  <span class="table-val">' +
            formatValue(j.periode) +
            "</span>" +
            "</div>"
          );
        })
        .join("");
    }

    if (elAchievements) {
      elAchievements.innerHTML = (t.prestasi || [])
        .map(function (p) {
          return (
            '<div class="table-row">' +
            '  <div><div class="table-key">' +
            formatValue(p.judul) +
            '</div><div class="table-val">' +
            formatValue(p.penyelenggara) +
            "</div></div>" +
            '  <span class="table-val">' +
            formatValue(p.tahun) +
            "</span>" +
            "</div>"
          );
        })
        .join("");
    }
  }

  function renderKontakPage(data) {
    var k = data.kontak || {};
    var elEmail = document.getElementById("contact-email-val");
    var elEmailBtn = document.getElementById("contact-email-link");
    var elIg = document.getElementById("contact-ig-val");
    var elIgBtn = document.getElementById("contact-ig-link");
    var elTiktok = document.getElementById("contact-tiktok-val");
    var elTiktokBtn = document.getElementById("contact-tiktok-link");
    var elTelegram = document.getElementById("contact-telegram-val");
    var elTelegramBtn = document.getElementById("contact-telegram-link");
    var elWa = document.getElementById("contact-wa-val");
    var elWaBtn = document.getElementById("contact-wa-link");
    var elNote = document.getElementById("contact-note");

    var tiktokHandle = String(k.tiktok || "imawee23_").replace(/^@/, "");
    var telegramHandle = String(k.telegram || "galangbhizer").replace(/^@/, "");

    if (elEmail) elEmail.textContent = k.email;
    if (elEmailBtn) elEmailBtn.href = "mailto:" + k.email;
    if (elIg) elIg.textContent = "@" + String(k.instagram || "").replace(/^@/, "");
    if (elIgBtn) elIgBtn.href = k.instagramUrl;
    if (elTiktok) elTiktok.textContent = "@" + tiktokHandle;
    if (elTiktokBtn) elTiktokBtn.href = k.tiktokUrl || "https://www.tiktok.com/@" + tiktokHandle;
    if (elTelegram) elTelegram.textContent = "@" + telegramHandle;
    if (elTelegramBtn) elTelegramBtn.href = k.telegramUrl || "https://t.me/" + telegramHandle;
    if (elWa) elWa.textContent = k.whatsapp;
    if (elWaBtn) elWaBtn.href = k.whatsappLink;
    if (elNote) elNote.textContent = k.catatanKontak;

    document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var type = btn.getAttribute("data-copy-target");
        var value =
          type === "email" ? k.email :
          type === "wa" ? k.whatsapp :
          type === "tiktok" ? "@" + tiktokHandle :
          type === "telegram" ? "@" + telegramHandle :
          "@" + String(k.instagram || "").replace(/^@/, "");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(function () {
            showToast("Tersalin: " + value);
          });
        } else {
          showToast(value);
        }
      });
    });

    var form = document.getElementById("quick-wa-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var nama = document.getElementById("msg-nama").value.trim();
        var instansi = document.getElementById("msg-instansi").value.trim();
        var keperluan = document.getElementById("msg-keperluan").value;
        var pesan = document.getElementById("msg-pesan").value.trim();

        var fullText =
          "Halo " +
          toTitleCase(data.identitas.namaPanggilan) +
          ", saya " +
          (nama || "[Nama]") +
          (instansi ? " dari " + instansi : "") +
          ".\nKeperluan: " +
          keperluan +
          (pesan ? "\n\n" + pesan : "");

        var waUrl = k.whatsappLink + "?text=" + encodeURIComponent(fullText);
        window.open(waUrl, "_blank", "noopener");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNavigation();

    var data = getPortfolioData();
    var page = document.body.getAttribute("data-page");

    try {
      if (localStorage.getItem("DGA_PORTFOLIO_PREVIEW")) {
        var footerMeta = document.getElementById("footer-preview-badge");
        if (footerMeta) {
          footerMeta.innerHTML =
            ' · <span class="placeholder-tag">Mode Pratinjau Editor Aktif</span>';
        }
      }
    } catch (e) { }

    if (page === "beranda") {
      renderBeranda(data);
      initHeroPortraitTools(); // floating design tools hover interaction
      initToolsDragSort();     // drag & drop reorder for tools dock
    } else if (page === "karya") {
      renderKaryaPage(data);
    } else if (page === "penghargaan") {
      renderPenghargaanPage(data);
    } else if (page === "detail") {
      renderDetailPage(data);
    } else if (page === "tentang") {
      renderTentangPage(data);
    } else if (page === "kontak") {
      renderKontakPage(data);
    }

    initScrollReveal();
  });

  /* ───────────────────────────────────────────────────────────
     Hero Portrait — Hidden-Behind-Silhouette Progressive Reveal Engine
     - Initial state: 100% hidden tucked behind portrait silhouette.
     - Cursor approaching portrait/object area wakes nearby objects
       independently with varied delays, curves, speeds & depths.
     - Cursor moving away triggers smooth staggered retreat behind torso.
     ─────────────────────────────────────────────────────────── */
  function initHeroPortraitTools() {
    var stage = document.getElementById("hero-portrait-stage");
    if (!stage) return;

    var heroSection = stage.closest(".hero") || stage;
    var figure = document.getElementById("hero-portrait-figure");
    var orbitSvg = stage.querySelector(".hero-blueprint-orbit");
    var sparks = stage.querySelectorAll(".hero-accent-spark");
    var touchBtn = document.getElementById("hero-tools-toggle");
    var touchLabel = touchBtn ? touchBtn.querySelector(".hint-label") : null;
    var isTouch = window.matchMedia("(hover: none)").matches;
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Independent per-tool geometry, behind-silhouette origin, timings & motion personality
    var TOOL_SPECS = {
      sketchLeft: {
        side: "left",
        baseRot: -14,
        hideX: 92, hideY: 42, hideRot: 12, hideScale: 0.56,
        maxOpacity: 0.90,
        delayIn: 0.08, delayOut: 0.16,
        speedIn: 3.1, speedOut: 2.5,
        depth: -0.55, reach: 295,
        fx1: 0.25, fy1: 0.37, fr1: 0.19,
        fx2: 0.41, fy2: 0.56,
        phX: 0.5, phY: 1.8, phR: 1.1,
        ampX: 5.5, ampY: 7.5, ampRot: 1.9,
        magnet: -0.35
      },
      pencil: {
        side: "left",
        baseRot: -33,
        hideX: 104, hideY: 132, hideRot: 16, hideScale: 0.50,
        maxOpacity: 0.98,
        delayIn: 0.01, delayOut: 0.09,
        speedIn: 4.5, speedOut: 3.4,
        depth: 0.78, reach: 315,
        fx1: 0.43, fy1: 0.59, fr1: 0.33,
        fx2: 0.71, fy2: 0.46,
        phX: 1.3, phY: 0.6, phR: 2.2,
        ampX: 6.5, ampY: 9.5, ampRot: 2.6,
        magnet: -0.45
      },
      eraser: {
        side: "left",
        baseRot: -17,
        hideX: 128, hideY: 14, hideRot: 18, hideScale: 0.46,
        maxOpacity: 0.98,
        delayIn: 0.14, delayOut: 0.03,
        speedIn: 5.4, speedOut: 3.9,
        depth: 1.15, reach: 300,
        fx1: 0.52, fy1: 0.69, fr1: 0.47,
        fx2: 0.87, fy2: 0.36,
        phX: 2.5, phY: 1.2, phR: 0.4,
        ampX: 7.5, ampY: 8.5, ampRot: 3.4,
        magnet: 0.65
      },
      compass: {
        side: "left",
        baseRot: -22,
        hideX: 108, hideY: -52, hideRot: 14, hideScale: 0.48,
        maxOpacity: 0.96,
        delayIn: 0.21, delayOut: 0.13,
        speedIn: 3.8, speedOut: 2.9,
        depth: 0.48, reach: 315,
        fx1: 0.32, fy1: 0.45, fr1: 0.28,
        fx2: 0.57, fy2: 0.66,
        phX: 3.2, phY: 2.1, phR: 1.5,
        ampX: 5.5, ampY: 7.0, ampRot: 2.3,
        magnet: 0.35
      },
      pen: {
        side: "right",
        baseRot: 22,
        hideX: -88, hideY: 120, hideRot: -15, hideScale: 0.50,
        maxOpacity: 0.96,
        delayIn: 0.11, delayOut: 0.05,
        speedIn: 4.8, speedOut: 3.6,
        depth: 0.66, reach: 310,
        fx1: 0.55, fy1: 0.39, fr1: 0.36,
        fx2: 0.79, fy2: 0.62,
        phX: 0.9, phY: 2.8, phR: 1.7,
        ampX: 6.0, ampY: 8.5, ampRot: 2.8,
        magnet: 0.5
      },
      ruler: {
        side: "right",
        baseRot: -38,
        hideX: -146, hideY: 98, hideRot: -12, hideScale: 0.54,
        maxOpacity: 0.98,
        delayIn: 0.03, delayOut: 0.14,
        speedIn: 3.5, speedOut: 2.7,
        depth: 0.85, reach: 300,
        fx1: 0.22, fy1: 0.34, fr1: 0.17,
        fx2: 0.46, fy2: 0.52,
        phX: 2.0, phY: 0.4, phR: 2.6,
        ampX: 7.0, ampY: 7.0, ampRot: 1.7,
        magnet: -0.4
      },
      marker: {
        side: "right",
        baseRot: -18,
        hideX: -128, hideY: -12, hideRot: -18, hideScale: 0.46,
        maxOpacity: 0.98,
        delayIn: 0.17, delayOut: 0.02,
        speedIn: 5.2, speedOut: 3.8,
        depth: 1.2, reach: 315,
        fx1: 0.47, fy1: 0.64, fr1: 0.41,
        fx2: 0.75, fy2: 0.5,
        phX: 2.9, phY: 1.4, phR: 0.8,
        ampX: 7.0, ampY: 9.0, ampRot: 3.1,
        magnet: 0.65
      },
      sketchRight: {
        side: "right",
        baseRot: 11,
        hideX: -108, hideY: -46, hideRot: -11, hideScale: 0.54,
        maxOpacity: 0.92,
        delayIn: 0.23, delayOut: 0.19,
        speedIn: 2.9, speedOut: 2.3,
        depth: -0.62, reach: 315,
        fx1: 0.2, fy1: 0.3, fr1: 0.15,
        fx2: 0.36, fy2: 0.48,
        phX: 4.0, phY: 0.8, phR: 2.3,
        ampX: 5.5, ampY: 6.5, ampRot: 1.6,
        magnet: -0.35
      }
    };

    var sparkSpecs = [
      { depth: 1.1, fx: 0.62, fy: 0.74, ph: 0.2, ampX: 6, ampY: 8, delayIn: 0.08, delayOut: 0.04, maxOpacity: 0.82 },
      { depth: 0.85, fx: 0.51, fy: 0.83, ph: 1.7, ampX: 7, ampY: 6, delayIn: 0.15, delayOut: 0.10, maxOpacity: 0.80 },
      { depth: 1.3, fx: 0.71, fy: 0.56, ph: 2.9, ampX: 5, ampY: 8, delayIn: 0.22, delayOut: 0.07, maxOpacity: 0.76 },
      { depth: 0.65, fx: 0.45, fy: 0.68, ph: 4.1, ampX: 6, ampY: 7, delayIn: 0.18, delayOut: 0.14, maxOpacity: 0.78 }
    ];

    function getResponsiveScale() {
      return window.innerWidth <= 560 ? 0.58 : window.innerWidth <= 960 ? 0.78 : 1;
    }

    var toolNodes = stage.querySelectorAll(".creative-obj[data-tool]");
    var items = [];
    var initScale = getResponsiveScale();

    toolNodes.forEach(function (el) {
      var key = el.getAttribute("data-tool");
      var spec = TOOL_SPECS[key];
      if (!spec) return;

      // Start 100% hidden, tucked behind the portrait silhouette
      var item = {
        el: el,
        spec: spec,
        curX: spec.hideX * initScale,
        curY: spec.hideY * initScale,
        curRot: spec.baseRot + spec.hideRot,
        curScale: spec.hideScale,
        curOpacity: 0,
        wantActive: false,
        effectiveActive: false,
        delayTimer: 0,
        directHover: false
      };

      el.style.opacity = "0";
      el.style.visibility = "hidden";
      el.style.transform =
        "translate3d(" + item.curX.toFixed(2) + "px," + item.curY.toFixed(2) + "px,0) " +
        "rotate(" + item.curRot.toFixed(2) + "deg) scale(" + item.curScale.toFixed(3) + ")";

      items.push(item);

      el.addEventListener("mouseenter", function () {
        el.classList.add("is-direct-hover");
        item.directHover = true;
      });
      el.addEventListener("mouseleave", function () {
        el.classList.remove("is-direct-hover");
        item.directHover = false;
      });
    });

    var orbitState = { x: 0, y: 0, sc: 0.84, opacity: 0, delayTimer: 0, active: false };
    var figureState = { x: 0, y: 0 };
    var sparkStates = sparkSpecs.map(function () {
      return { x: 0, y: 0, rot: -20, sc: 0.3, opacity: 0, delayTimer: 0, active: false };
    });

    var pointer = {
      active: false,
      inZone: false,
      clientX: 0,
      clientY: 0,
      normX: 0,
      normY: 0
    };
    var touchBoost = false;

    var stageRect = stage.getBoundingClientRect();
    var objCenters = [];
    var lastMeasureTime = 0;

    function measureLayout() {
      stageRect = stage.getBoundingClientRect();
      lastMeasureTime = performance.now();
      // Read un-transformed emerged target center via offsetLeft/offsetTop inside stage
      objCenters = items.map(function (it) {
        return {
          cx: stageRect.left + it.el.offsetLeft + it.el.offsetWidth * 0.5,
          cy: stageRect.top + it.el.offsetTop + it.el.offsetHeight * 0.5
        };
      });
    }

    function updateTouchHint(active) {
      if (!touchBtn) return;
      touchBtn.setAttribute("aria-pressed", String(active));
      if (touchLabel) {
        touchLabel.textContent = active
          ? "Sentuh foto · Sembunyikan"
          : "Sentuh untuk tampilkan alat desain";
      }
    }

    function applyReducedMotionState(active) {
      stage.classList.toggle("is-hovered", active);
      items.forEach(function (it) {
        it.el.style.transition = "opacity 0.28s ease";
        it.el.style.visibility = active ? "visible" : "hidden";
        it.el.style.opacity = active ? String(it.spec.maxOpacity) : "0";
        it.el.style.transform = active
          ? "translate3d(0,0,0) rotate(" + it.spec.baseRot + "deg) scale(1)"
          : "translate3d(" + it.spec.hideX + "px," + it.spec.hideY + "px,0) rotate(" + (it.spec.baseRot + it.spec.hideRot) + "deg) scale(" + it.spec.hideScale + ")";
      });
      if (orbitSvg) {
        orbitSvg.style.transition = "opacity 0.28s ease";
        orbitSvg.style.visibility = active ? "visible" : "hidden";
        orbitSvg.style.opacity = active ? "0.86" : "0";
      }
      sparks.forEach(function (sp, idx) {
        sp.style.transition = "opacity 0.28s ease";
        sp.style.visibility = active ? "visible" : "hidden";
        sp.style.opacity = active ? String((sparkSpecs[idx] && sparkSpecs[idx].maxOpacity) || 0.8) : "0";
      });
    }

    window.addEventListener("resize", measureLayout, { passive: true });
    window.addEventListener("scroll", measureLayout, { passive: true });
    stage.addEventListener("transitionend", function (e) {
      if (e.target === stage && e.propertyName === "transform") measureLayout();
    });
    setTimeout(measureLayout, 220);
    setTimeout(measureLayout, 800);

    function handleMouseMove(e) {
      if (isTouch) return;
      if (!stageRect || stageRect.width === 0 || (performance.now() - lastMeasureTime > 450 && !pointer.inZone)) {
        measureLayout();
      }
      pointer.active = true;
      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;

      // Reveal zone tightly wraps portrait & emerged wings (clear of left headline text)
      var marginLeft = 36;
      var marginRight = 72;
      var marginTop = 44;
      var marginBottom = 28;
      var stageRight = stageRect.left + stageRect.width;
      var stageBottom = stageRect.top + stageRect.height;
      var insideX = e.clientX >= stageRect.left - marginLeft && e.clientX <= stageRight + marginRight;
      var insideY = e.clientY >= stageRect.top - marginTop && e.clientY <= stageBottom + marginBottom;
      pointer.inZone = insideX && insideY;

      var centerX = stageRect.left + stageRect.width * 0.5;
      var centerY = stageRect.top + stageRect.height * 0.5;
      pointer.normX = Math.max(-1.0, Math.min(1.0, (e.clientX - centerX) / (stageRect.width * 0.5)));
      pointer.normY = Math.max(-1.0, Math.min(1.0, (e.clientY - centerY) / (stageRect.height * 0.5)));

      stage.classList.toggle("is-hovered", pointer.inZone);
      if (reducedMotion) applyReducedMotionState(pointer.inZone);
    }

    function handleMouseLeave() {
      if (isTouch) return;
      pointer.active = false;
      pointer.inZone = false;
      pointer.normX = 0;
      pointer.normY = 0;
      stage.classList.remove("is-hovered");
      if (reducedMotion) applyReducedMotionState(false);
    }

    heroSection.addEventListener("mousemove", handleMouseMove);
    heroSection.addEventListener("mouseleave", handleMouseLeave);

    function toggleTouchReveal(e) {
      if (e && touchBtn && e.target === touchBtn) e.stopPropagation();
      touchBoost = !touchBoost;
      stage.classList.toggle("is-hovered", touchBoost);
      updateTouchHint(touchBoost);
      if (reducedMotion) applyReducedMotionState(touchBoost);
    }

    if (touchBtn) {
      touchBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        toggleTouchReveal();
      });
    }

    stage.addEventListener("click", function (e) {
      if (isTouch || window.innerWidth <= 960) {
        toggleTouchReveal(e);
      }
    });

    if (reducedMotion) {
      updateTouchHint(false);
      return;
    }

    var rafId = null;
    var isVisible = true;
    var lastTime = performance.now();
    var elapsed = 0;

    function tick(now) {
      var dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      elapsed += dt;

      var responsiveScale = getResponsiveScale();
      var pxNorm = touchBoost ? Math.sin(elapsed * 0.7) * 0.35 : pointer.inZone ? pointer.normX : 0;
      var pyNorm = touchBoost ? Math.cos(elapsed * 0.55) * 0.25 : pointer.inZone ? pointer.normY : 0;
      var anyWantActive = touchBoost;

      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var s = it.spec;

        // Per-object independent proximity check when cursor is inside the portrait zone
        var wantVisible = false;
        var proxStrength = 0;
        var magX = 0;
        var magY = 0;
        var magRot = 0;

        if (touchBoost) {
          wantVisible = true;
          proxStrength = 1;
        } else if (pointer.inZone && objCenters[i]) {
          var cdx = pointer.clientX - objCenters[i].cx;
          var cdy = pointer.clientY - objCenters[i].cy;
          var cdist = Math.sqrt(cdx * cdx + cdy * cdy);
          var reach = s.reach * (window.innerWidth <= 960 ? 0.82 : 1);

          if (cdist < reach || it.directHover) {
            wantVisible = true;
            anyWantActive = true;
            proxStrength = it.directHover ? 1 : Math.max(0.25, 1 - cdist / reach);
            var safeDist = cdist || 1;
            var falloff = Math.pow(proxStrength, 1.6);
            magX = (cdx / safeDist) * 14 * s.magnet * falloff * responsiveScale;
            magY = (cdy / safeDist) * 12 * s.magnet * falloff * responsiveScale;
            magRot = (cdx / reach) * 6.5 * falloff;
          }
        }

        // Individual staggered delay on BOTH reveal (enter) and retreat (exit)
        if (wantVisible !== it.wantActive) {
          it.wantActive = wantVisible;
          it.delayTimer = 0;
        }
        var neededDelay = wantVisible ? s.delayIn : s.delayOut;
        if (it.effectiveActive !== wantVisible) {
          it.delayTimer += dt;
          if (it.delayTimer >= neededDelay) {
            it.effectiveActive = wantVisible;
          }
        }

        var tgtX, tgtY, tgtRot, tgtScale, tgtOpacity, moveSpeed, opSpeed;
        if (it.effectiveActive) {
          var idleX = (Math.sin(elapsed * s.fx1 + s.phX) * 0.7 + Math.cos(elapsed * s.fx2 + s.phY) * 0.3) * s.ampX * responsiveScale;
          var idleY = (Math.cos(elapsed * s.fy1 + s.phY) * 0.7 + Math.sin(elapsed * s.fy2 + s.phX) * 0.3) * s.ampY * responsiveScale;
          var idleRot = (Math.sin(elapsed * s.fr1 + s.phR) * 0.75 + Math.cos(elapsed * s.fr1 * 1.61 + s.phX) * 0.25) * s.ampRot;
          var parX = pxNorm * 13 * s.depth * responsiveScale;
          var parY = pyNorm * 10 * s.depth * responsiveScale;

          tgtX = idleX + parX + magX;
          tgtY = idleY + parY + magY;
          tgtRot = s.baseRot + idleRot + magRot;
          tgtScale = 1 + (it.directHover ? 0.05 : 0);
          tgtOpacity = s.maxOpacity;
          moveSpeed = s.speedIn;
          opSpeed = s.speedIn * 1.75; // become crisp right as it clears silhouette edge
        } else {
          tgtX = s.hideX * responsiveScale;
          tgtY = s.hideY * responsiveScale;
          tgtRot = s.baseRot + s.hideRot;
          tgtScale = s.hideScale;
          tgtOpacity = 0;
          moveSpeed = s.speedOut;
          opSpeed = s.speedOut * 0.92; // pulls cleanly behind torso as it vanishes
        }

        var alphaPos = 1 - Math.exp(-moveSpeed * dt);
        var alphaOp = 1 - Math.exp(-opSpeed * dt);

        it.curX += (tgtX - it.curX) * alphaPos;
        it.curY += (tgtY - it.curY) * alphaPos;
        it.curRot += (tgtRot - it.curRot) * alphaPos;
        it.curScale += (tgtScale - it.curScale) * alphaPos;
        it.curOpacity += (tgtOpacity - it.curOpacity) * alphaOp;

        if (!it.effectiveActive && it.curOpacity < 0.004) {
          it.curOpacity = 0;
          it.el.style.visibility = "hidden";
          it.el.style.opacity = "0";
        } else {
          it.el.style.visibility = "visible";
          it.el.style.opacity = it.curOpacity.toFixed(3);
        }

        it.el.style.transform =
          "translate3d(" + it.curX.toFixed(2) + "px," + it.curY.toFixed(2) + "px,0) " +
          "rotate(" + it.curRot.toFixed(2) + "deg) " +
          "scale(" + it.curScale.toFixed(3) + ")";
      }

      // Blueprint orbital arcs reveal & vanish smoothly alongside active zone
      if (orbitSvg) {
        var orbitWant = pointer.inZone || touchBoost || anyWantActive;
        if (orbitWant !== orbitState.active) {
          orbitState.delayTimer += dt;
          if (orbitState.delayTimer >= (orbitWant ? 0.04 : 0.16)) {
            orbitState.active = orbitWant;
            orbitState.delayTimer = 0;
          }
        } else {
          orbitState.delayTimer = 0;
        }
        var orbPosA = 1 - Math.exp(-(orbitState.active ? 2.6 : 2.2) * dt);
        var orbOpA = 1 - Math.exp(-(orbitState.active ? 3.4 : 2.1) * dt);
        var orbTgtX = orbitState.active ? pxNorm * -8 * responsiveScale + Math.sin(elapsed * 0.22) * 3.5 : 0;
        var orbTgtY = orbitState.active ? pyNorm * -6 * responsiveScale + Math.cos(elapsed * 0.19) * 3.5 : 0;
        var orbTgtSc = orbitState.active ? 1 : 0.82;
        var orbTgtOp = orbitState.active ? 0.86 : 0;

        orbitState.x += (orbTgtX - orbitState.x) * orbPosA;
        orbitState.y += (orbTgtY - orbitState.y) * orbPosA;
        orbitState.sc += (orbTgtSc - orbitState.sc) * orbPosA;
        orbitState.opacity += (orbTgtOp - orbitState.opacity) * orbOpA;

        if (!orbitState.active && orbitState.opacity < 0.004) {
          orbitState.opacity = 0;
          orbitSvg.style.visibility = "hidden";
          orbitSvg.style.opacity = "0";
        } else {
          orbitSvg.style.visibility = "visible";
          orbitSvg.style.opacity = orbitState.opacity.toFixed(3);
        }
        orbitSvg.style.transform =
          "translate3d(" + orbitState.x.toFixed(2) + "px," + orbitState.y.toFixed(2) + "px,0) scale(" + orbitState.sc.toFixed(3) + ")";
      }

      // Independent sparkles fade & emerge around portrait when active
      for (var j = 0; j < sparks.length; j++) {
        var sp = sparks[j];
        var sk = sparkSpecs[j] || sparkSpecs[0];
        var st = sparkStates[j];
        var spWant = pointer.inZone || touchBoost;
        if (spWant !== st.active) {
          st.delayTimer += dt;
          if (st.delayTimer >= (spWant ? sk.delayIn : sk.delayOut)) {
            st.active = spWant;
            st.delayTimer = 0;
          }
        } else {
          st.delayTimer = 0;
        }
        var spAlpha = 1 - Math.exp(-(st.active ? 4.2 : 2.6) * dt);
        var spTgtX = st.active ? Math.sin(elapsed * sk.fx + sk.ph) * sk.ampX + pxNorm * 12 * sk.depth : 0;
        var spTgtY = st.active ? Math.cos(elapsed * sk.fy + sk.ph) * sk.ampY + pyNorm * 9 * sk.depth : 0;
        var spTgtRot = st.active ? Math.sin(elapsed * 0.45 + sk.ph) * 20 : -24;
        var spTgtSc = st.active ? 1 : 0.3;
        var spTgtOp = st.active ? sk.maxOpacity : 0;

        st.x += (spTgtX - st.x) * spAlpha;
        st.y += (spTgtY - st.y) * spAlpha;
        st.rot += (spTgtRot - st.rot) * spAlpha;
        st.sc += (spTgtSc - st.sc) * spAlpha;
        st.opacity += (spTgtOp - st.opacity) * spAlpha;

        if (!st.active && st.opacity < 0.004) {
          st.opacity = 0;
          sp.style.visibility = "hidden";
          sp.style.opacity = "0";
        } else {
          sp.style.visibility = "visible";
          sp.style.opacity = st.opacity.toFixed(3);
        }
        sp.style.transform =
          "translate3d(" + st.x.toFixed(2) + "px," + st.y.toFixed(2) + "px,0) rotate(" + st.rot.toFixed(1) + "deg) scale(" + st.sc.toFixed(2) + ")";
      }

      // Subtle foreground portrait depth anchor
      if (figure) {
        var fgAlpha = 1 - Math.exp(-3.0 * dt);
        var fgTgtX = pxNorm * 4 * responsiveScale;
        var fgTgtY = pyNorm * 2.5 * responsiveScale;
        figureState.x += (fgTgtX - figureState.x) * fgAlpha;
        figureState.y += (fgTgtY - figureState.y) * fgAlpha;
        figure.style.transform = "translate3d(" + figureState.x.toFixed(2) + "px," + figureState.y.toFixed(2) + "px,0)";
      }

      if (isVisible) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          isVisible = entry.isIntersecting;
          if (isVisible && !rafId) {
            lastTime = performance.now();
            measureLayout();
            rafId = requestAnimationFrame(tick);
          }
        });
      }, { threshold: 0.02 });
      obs.observe(heroSection);
    }

    rafId = requestAnimationFrame(tick);
  }

  /* ───────────────────────────────────────────────────────────
     Tools Dock — Fluid Drag & Drop Reorder (rAF Spring FLIP)
     - Pointer Events + GPU translate3d ghost tracking (zero lag)
     - Velocity-preserving critically-damped spring FLIP in rAF
       so other cards glide continuously without restarting
       animations or stuttering during fast drags.
     - Natural-slot hit-testing prevents oscillation/flicker.
     ─────────────────────────────────────────────────────────── */
  function initToolsDragSort() {
    var dock = document.getElementById("tools-dock");
    if (!dock) return;

    /* Smooth near-critically-damped spring: fluid, light, zero excessive bounce */
    var STIFFNESS   = 260;
    var DAMPING     = 31;
    var SETTLE_MS   = 210;
    var SETTLE_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
    var REORDER_COOLDOWN_MS = 65;

    var ds = {
      active:           false,
      src:              null,
      ghost:            null,
      placeholder:      null,
      pointerId:        null,
      offsetX:          0,
      offsetY:          0,
      ghostOriginX:     0,
      ghostOriginY:     0,
      ghostW:           0,
      ghostH:           0,
      ghostX:           0,
      ghostY:           0,
      pointerX:         0,
      pointerY:         0,
      dockRect:         null,
      rafId:            0,
      lastTime:         0,
      dirtyPos:         false,
      dirtyReorder:     false,
      reorderLockUntil: 0,
      settleTimer:      0,
    };

    function allDockCards() {
      return Array.prototype.slice.call(dock.querySelectorAll(".tool-badge"));
    }

    /* All visible non-dragged, non-placeholder cards in current DOM order */
    function otherCards() {
      var all = dock.children;
      var out = [];
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el !== ds.src && el !== ds.placeholder &&
            el.classList && el.classList.contains("tool-badge")) {
          out.push(el);
        }
      }
      return out;
    }

    function getState(el) {
      if (!el._dnd) {
        el._dnd = { x: 0, y: 0, vx: 0, vy: 0, natL: 0, natT: 0, natW: 0, natH: 0 };
      }
      return el._dnd;
    }

    /* Record natural (un-transformed) slot rects for cards */
    function measureNaturalSlots(cards) {
      for (var i = 0; i < cards.length; i++) {
        var c  = cards[i];
        var st = getState(c);
        var r  = c.getBoundingClientRect();
        st.natL = r.left - st.x;
        st.natT = r.top  - st.y;
        st.natW = r.width;
        st.natH = r.height;
      }
    }

    /* Move placeholder before cards[idx] (or at end if idx >= cards.length)
       and feed layout deltas into each card's spring while preserving velocity. */
    function movePlaceholder(cards, idx) {
      var prevNat = [];
      for (var i = 0; i < cards.length; i++) {
        var st = getState(cards[i]);
        prevNat.push({ l: st.natL, t: st.natT });
      }

      var ph = ds.placeholder;
      var targetNode = (idx >= cards.length) ? null : cards[idx];
      if (targetNode && ph.nextElementSibling === targetNode) return false;
      if (!targetNode && ph.parentNode === dock && dock.lastElementChild === ph) return false;

      if (targetNode) {
        dock.insertBefore(ph, targetNode);
      } else {
        dock.appendChild(ph);
      }

      /* Measure new natural positions after DOM reorder */
      for (var j = 0; j < cards.length; j++) {
        var c  = cards[j];
        var st2 = getState(c);
        var r  = c.getBoundingClientRect();
        var newNatL = r.left - st2.x;
        var newNatT = r.top  - st2.y;
        var dx = prevNat[j].l - newNatL;
        var dy = prevNat[j].t - newNatT;
        st2.natL = newNatL;
        st2.natT = newNatT;
        if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
          st2.x += dx;
          st2.y += dy;
        }
      }
      return true;
    }

    /* Hit-test against stable natural slots with placeholder hysteresis */
    function findTargetIndex(cards, cx, cy) {
      var ph = ds.placeholder;
      if (ph) {
        var pr = ph.getBoundingClientRect();
        if (cx >= pr.left - 4 && cx <= pr.right + 4 &&
            cy >= pr.top  - 4 && cy <= pr.bottom + 4) {
          return -1; // cursor still inside current slot
        }
      }

      /* Current index of placeholder relative to `cards` */
      var phIdx = cards.length;
      if (ph && ph.parentNode === dock) {
        var seen = 0;
        var ch = dock.children;
        for (var k = 0; k < ch.length; k++) {
          if (ch[k] === ph) { phIdx = seen; break; }
          if (ch[k] !== ds.src && ch[k].classList && ch[k].classList.contains("tool-badge")) {
            seen++;
          }
        }
      }

      measureNaturalSlots(cards);

      var best = -1;
      var bestDist = Infinity;
      for (var i = 0; i < cards.length; i++) {
        var st   = getState(cards[i]);
        var midX = st.natL + st.natW * 0.5;
        var midY = st.natT + st.natH * 0.5;

        var inside = (cx >= st.natL && cx <= st.natL + st.natW &&
                      cy >= st.natT && cy <= st.natT + st.natH);
        var d = inside ? 0 : Math.abs(cx - midX) + Math.abs(cy - midY) * 1.4;

        if (d < bestDist) {
          bestDist = d;
          var sameRow = Math.abs(cy - midY) < st.natH * 0.65;
          if (sameRow) {
            if (phIdx > i) {
              best = (cx < midX + 6) ? i : i + 1;
            } else {
              best = (cx > midX - 6) ? i + 1 : i;
            }
          } else {
            best = (cx < midX) ? i : i + 1;
          }
        }
      }
      return best;
    }

    /* ── rAF animation loop: READS first, then PHYSICS, then GPU WRITES ── */
    function tick(now) {
      if (!ds.lastTime) ds.lastTime = now;
      var dt = Math.min((now - ds.lastTime) / 1000, 0.033);
      ds.lastTime = now;

      var cards = otherCards();

      /* 1. READ + REORDER (only when pointer moved & cooldown elapsed) */
      if (ds.active && ds.dirtyReorder && now >= ds.reorderLockUntil) {
        ds.dirtyReorder = false;
        var idx = findTargetIndex(cards, ds.pointerX, ds.pointerY);
        if (idx !== -1 && movePlaceholder(cards, idx)) {
          ds.reorderLockUntil = now + REORDER_COOLDOWN_MS;
        }
      }

      /* 2. PHYSICS + GPU WRITES */
      if (ds.active && ds.ghost && ds.dirtyPos) {
        ds.dirtyPos = false;
        ds.ghost.style.transform =
          "translate3d(" + ds.ghostX.toFixed(1) + "px," + ds.ghostY.toFixed(1) + "px,0) scale(1.06)";
      }

      var anyMoving = false;
      for (var i = 0; i < cards.length; i++) {
        var c  = cards[i];
        var st = getState(c);
        if (st.x === 0 && st.y === 0 && st.vx === 0 && st.vy === 0) continue;

        var ax = -STIFFNESS * st.x - DAMPING * st.vx;
        var ay = -STIFFNESS * st.y - DAMPING * st.vy;
        st.vx += ax * dt;
        st.vy += ay * dt;
        st.x  += st.vx * dt;
        st.y  += st.vy * dt;

        if (Math.abs(st.x) < 0.15 && Math.abs(st.y) < 0.15 &&
            Math.abs(st.vx) < 2 && Math.abs(st.vy) < 2) {
          st.x = st.y = st.vx = st.vy = 0;
          c.style.transform = "";
        } else {
          anyMoving = true;
          c.style.transform = "translate3d(" + st.x.toFixed(2) + "px," + st.y.toFixed(2) + "px,0)";
        }
      }

      if (ds.active || anyMoving || ds.dirtyReorder) {
        ds.rafId = requestAnimationFrame(tick);
      } else {
        ds.rafId = 0;
        ds.lastTime = 0;
        if (!ds.settleTimer) {
          dock.classList.remove("is-sorting");
        }
      }
    }

    function ensureLoop() {
      if (!ds.rafId) {
        ds.lastTime = 0;
        ds.rafId = requestAnimationFrame(tick);
      }
    }

    /* ── ghost creation ── */
    function createGhost(card, r) {
      var g = card.cloneNode(true);
      g.className = "tool-badge dnd-ghost";
      g.removeAttribute("style");
      g.style.cssText = [
        "position:fixed",
        "top:"    + r.top    + "px",
        "left:"   + r.left   + "px",
        "width:"  + r.width  + "px",
        "height:" + r.height + "px",
        "margin:0",
        "z-index:9999",
        "pointer-events:none",
        "cursor:grabbing",
        "transform:translate3d(0,0,0) scale(1.06)",
        "transform-origin:center center",
        "opacity:0.96",
        "border-color:rgba(56,189,248,.65)",
        "box-shadow:0 22px 52px rgba(0,0,0,.58),0 0 0 1.5px rgba(56,189,248,.45)",
        "transition:box-shadow .18s ease,border-color .18s ease",
      ].join(";");
      document.body.appendChild(g);
      return g;
    }

    /* ── placeholder (invisible spacer) ── */
    function createPlaceholder(card) {
      var ph = document.createElement("div");
      ph.className = "tool-badge dnd-ph";
      ph.style.cssText = [
        "visibility:hidden",
        "pointer-events:none",
        "flex:0 0 " + card.offsetWidth  + "px",
        "width:"    + card.offsetWidth  + "px",
        "height:"   + card.offsetHeight + "px",
        "margin:0",
      ].join(";");
      return ph;
    }

    /* ── pointer down — start drag ── */
    function onDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      if (ds.active) return;

      if (ds.settleTimer) {
        clearTimeout(ds.settleTimer);
        ds.settleTimer = 0;
        var oldGhosts = document.querySelectorAll(".tool-badge.dnd-ghost");
        for (var i = 0; i < oldGhosts.length; i++) {
          if (oldGhosts[i].parentNode) oldGhosts[i].parentNode.removeChild(oldGhosts[i]);
        }
      }

      var card = e.currentTarget;
      dock.addEventListener("dragstart", suppressDrag, true);

      allDockCards().forEach(function (c) {
        var st = getState(c);
        st.x = st.y = st.vx = st.vy = 0;
        c.style.transform = "";
      });

      var r = card.getBoundingClientRect();
      ds.active           = true;
      ds.src              = card;
      ds.pointerId        = e.pointerId;
      ds.offsetX          = e.clientX - r.left;
      ds.offsetY          = e.clientY - r.top;
      ds.ghostOriginX     = r.left;
      ds.ghostOriginY     = r.top;
      ds.ghostW           = r.width;
      ds.ghostH           = r.height;
      ds.ghostX           = 0;
      ds.ghostY           = 0;
      ds.pointerX         = e.clientX;
      ds.pointerY         = e.clientY;
      ds.dockRect         = dock.getBoundingClientRect();
      ds.dirtyPos         = false;
      ds.dirtyReorder     = false;
      ds.reorderLockUntil = 0;

      dock.classList.add("is-sorting");

      ds.ghost = createGhost(card, r);
      ds.placeholder = createPlaceholder(card);
      dock.insertBefore(ds.placeholder, card);

      card.style.display = "none";

      if (card.setPointerCapture) card.setPointerCapture(e.pointerId);

      document.addEventListener("pointermove",   onMove, { passive: false });
      document.addEventListener("pointerup",     onUp);
      document.addEventListener("pointercancel", onUp);

      ensureLoop();
      e.preventDefault();
    }

    /* ── pointer move — record pointer & schedule rAF frame ── */
    function onMove(e) {
      if (!ds.active || !ds.ghost) return;
      e.preventDefault();

      var dr = ds.dockRect || dock.getBoundingClientRect();
      var gx = e.clientX - ds.offsetX;
      var gy = e.clientY - ds.offsetY;

      gx = Math.max(dr.left,      Math.min(dr.right  - ds.ghostW, gx));
      gy = Math.max(dr.top - 16,  Math.min(dr.bottom - ds.ghostH + 16, gy));

      ds.ghostX       = gx - ds.ghostOriginX;
      ds.ghostY       = gy - ds.ghostOriginY;
      ds.pointerX     = e.clientX;
      ds.pointerY     = e.clientY;
      ds.dirtyPos     = true;
      ds.dirtyReorder = true;

      ensureLoop();
    }

    /* ── pointer up — settle ghost smoothly into final slot ── */
    function onUp() {
      if (!ds.active) return;
      ds.active = false;
      ds.dirtyReorder = false;

      document.removeEventListener("pointermove",   onMove);
      document.removeEventListener("pointerup",     onUp);
      document.removeEventListener("pointercancel", onUp);
      dock.removeEventListener("dragstart", suppressDrag, true);

      var src   = ds.src;
      var ph    = ds.placeholder;
      var ghost = ds.ghost;

      if (ph && ph.parentNode && ghost) {
        var landing = ph.getBoundingClientRect();
        var targetDX = landing.left - ds.ghostOriginX;
        var targetDY = landing.top  - ds.ghostOriginY;

        ghost.style.transition =
          "transform " + SETTLE_MS + "ms " + SETTLE_EASE + "," +
          "box-shadow " + SETTLE_MS + "ms ease," +
          "border-color " + SETTLE_MS + "ms ease";
        ghost.style.transform =
          "translate3d(" + targetDX.toFixed(1) + "px," + targetDY.toFixed(1) + "px,0) scale(1)";
        ghost.style.boxShadow = "none";
        ghost.style.borderColor = "rgba(255, 255, 255, 0.14)";

        ds.settleTimer = setTimeout(function () {
          ds.settleTimer = 0;
          if (ph.parentNode) {
            ph.parentNode.insertBefore(src, ph);
            ph.parentNode.removeChild(ph);
          }
          src.style.display   = "";
          src.style.transform = "";
          if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
          if (!ds.rafId) dock.classList.remove("is-sorting");
        }, SETTLE_MS);
      } else {
        if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
        if (ph && ph.parentNode) ph.parentNode.removeChild(ph);
        if (src) {
          src.style.display   = "";
          src.style.transform = "";
        }
        if (!ds.rafId) dock.classList.remove("is-sorting");
      }

      ds.src = ds.ghost = ds.placeholder = null;
      ds.pointerId = null;
      ensureLoop();
    }

    function suppressDrag(e) { e.preventDefault(); }

    allDockCards().forEach(function (card) {
      card.style.cursor = "grab";
      card.addEventListener("pointerdown", onDown);
    });
  }

  function renderPenghargaanPage(data) {
    var grid = document.getElementById("awards-grid");
    var filterBar = document.getElementById("awards-filter-pills");
    var countEl = document.getElementById("awards-count");
    var totalStat = document.getElementById("awards-stat-total");
    var issuerStat = document.getElementById("awards-stat-issuers");
    var catStat = document.getElementById("awards-stat-cats");
    if (!grid || !filterBar) return;

    var allAwards = data.penghargaan || [];
    var categories = ["Semua"];
    var issuers = {};
    allAwards.forEach(function (a) {
      if (a.kategori && categories.indexOf(a.kategori) === -1) {
        categories.push(a.kategori);
      }
      if (a.penyelenggara) {
        issuers[a.penyelenggara.split("·")[0].trim()] = true;
      }
    });

    if (totalStat) totalStat.textContent = String(allAwards.length).padStart(2, "0");
    if (issuerStat) issuerStat.textContent = String(Object.keys(issuers).length).padStart(2, "0");
    if (catStat) catStat.textContent = String(Math.max(0, categories.length - 1)).padStart(2, "0");

    var activeCat = "Semua";
    var openLightbox = initLightbox();

    function createAwardCardHTML(item) {
      return (
        '<article class="award-card" data-reveal>' +
        '  <div class="award-card-top">' +
        '    <span class="work-num">#' + escapeHtml(item.id) + "</span>" +
        '    <span class="work-cat-pill">' + escapeHtml(item.kategori) + "</span>" +
        "  </div>" +
        '  <div class="award-frame" role="button" tabindex="0" data-award-zoom="' +
        escapeHtml(item.gambar) +
        '" data-award-title="' +
        escapeHtml(item.judul) +
        '" aria-label="Perbesar sertifikat ' +
        escapeHtml(item.judul) +
        '">' +
        '    <img class="award-img"' +
        '         src="' + escapeHtml(item.gambar) + '"' +
        '         alt="' + escapeHtml(item.judul) + '"' +
        '         width="' + escapeHtml(item.width || 1920) + '"' +
        '         height="' + escapeHtml(item.height || 1080) + '"' +
        '         loading="lazy"' +
        '         decoding="async" />' +
        '    <span class="award-zoom-badge">Perbesar &nearr;</span>' +
        "  </div>" +
        '  <div class="award-card-body">' +
        '    <span class="award-issuer">' + escapeHtml(item.penyelenggara) + "</span>" +
        '    <h2 class="award-title">' + escapeHtml(item.judul) + "</h2>" +
        '    <p class="award-desc">' + formatValue(item.deskripsi) + "</p>" +
        '    <div class="award-card-footer">' +
        '      <span>' + escapeHtml(item.tanggal || "") + "</span>" +
        '      <span class="award-credential">' + escapeHtml(item.nomor || "") + "</span>" +
        "    </div>" +
        "  </div>" +
        "</article>"
      );
    }

    function renderFilterPills() {
      filterBar.innerHTML = categories
        .map(function (cat) {
          var activeClass = cat === activeCat ? " is-active" : "";
          return (
            '<button type="button" class="filter-btn' +
            activeClass +
            '" data-award-cat="' +
            escapeHtml(cat) +
            '">' +
            escapeHtml(cat) +
            "</button>"
          );
        })
        .join("");

      filterBar.querySelectorAll("[data-award-cat]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeCat = btn.getAttribute("data-award-cat");
          renderFilterPills();
          renderItems();
        });
      });
    }

    function renderItems() {
      var list =
        activeCat === "Semua"
          ? allAwards
          : allAwards.filter(function (a) {
            return a.kategori === activeCat;
          });

      if (countEl) {
        countEl.textContent =
          "Menampilkan " +
          String(list.length).padStart(2, "0") +
          " dari " +
          String(allAwards.length).padStart(2, "0") +
          " Sertifikat";
      }

      grid.innerHTML = list.map(createAwardCardHTML).join("");

      if (openLightbox) {
        grid.querySelectorAll("[data-award-zoom]").forEach(function (frame) {
          var trigger = function () {
            openLightbox(
              frame.getAttribute("data-award-zoom"),
              frame.getAttribute("data-award-title")
            );
          };
          frame.addEventListener("click", trigger);
          frame.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              trigger();
            }
          });
        });
      }

      initScrollReveal();
    }

    renderFilterPills();
    renderItems();
  }
})();

/* ── Scroll-scrub v2: poster curtain + word-by-word headings (1:1 dengan scroll) ── */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  var queued = false;

  function mkWord(txt) {
    var sp = document.createElement("span");
    sp.className = "sw";
    sp.setAttribute("aria-hidden", "true");
    sp.style.cssText = "display:inline-block;will-change:transform,opacity";
    sp.textContent = txt;
    return sp;
  }

  function splitHeadings() {
    document.querySelectorAll("[data-reveal] h2").forEach(function (h) {
      if (h.getAttribute("data-split") || h.closest(".hero")) return;
      var label = h.textContent.trim();
      if (!label) return;
      h.setAttribute("data-split", "1");
      h.setAttribute("aria-label", label);
      Array.prototype.slice.call(h.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(" "));
            else frag.appendChild(mkWord(w));
          });
          h.replaceChild(frag, c);
        } else if (c.nodeType === 1) {
          c.classList.add("sw");
          c.style.display = "inline-block";
          c.style.willChange = "transform, opacity";
        }
      });
    });
  }

  function update() {
    queued = false;
    var vh = window.innerHeight || 800;
    splitHeadings();

    document.querySelectorAll("h2[data-split]").forEach(function (h) {
      var r = h.getBoundingClientRect();
      var hp = clamp((vh * 0.92 - r.top) / (vh * 0.45));
      var words = h.querySelectorAll(".sw");
      var n = words.length;
      var step = Math.min(0.14, 0.7 / Math.max(1, n));
      for (var i = 0; i < n; i++) {
        var wp = clamp((hp - i * step) / Math.max(0.3, 1 - (n - 1) * step));
        words[i].style.opacity = wp.toFixed(3);
        words[i].style.transform = wp >= 1 ? "" : "translate3d(0," + ((1 - wp) * 34).toFixed(1) + "px,0)";
      }
    });

    document.querySelectorAll(".work-card img").forEach(function (img) {
      var box = img.parentElement;
      if (!box) return;
      box.style.overflow = "hidden";
      var r = box.getBoundingClientRect();
      var p = clamp((vh * 0.88 - r.top) / (vh * 0.42));
      img.style.transition = p >= 1 ? "" : "none";
      if (p >= 1) {
        img.style.clipPath = "";
        img.style.transform = "";
      } else {
        img.style.clipPath = "inset(0 0 " + ((1 - p) * 100).toFixed(1) + "% 0)";
        img.style.transform = "scale(" + (1.12 - 0.12 * p).toFixed(4) + ")";
      }
    });
  }

  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue, { passive: true });
  window.addEventListener("load", queue);
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
  queue();
})();
