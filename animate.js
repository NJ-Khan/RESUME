/* animate.js — motion layer + site interactions */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============ CONFIG ============ */
  const CONFIG = Object.freeze({
    whatsappNumber: "93731088074",
    limits: Object.freeze({ name: 100, email: 254, subject: 200, message: 2000 })
  });

  /* ============ PRELOADER ============ */
  function removePreloader() {
    const p = document.getElementById("preloader");
    if (p) p.remove();
  }
  window.addEventListener("load", removePreloader);
  window.setTimeout(removePreloader, 3000);

  /* ============ HEADER SCROLL ============ */
  function toggleScrolled() {
    const header = document.querySelector("#header");
    if (!header) return;
    document.body.classList.toggle("scrolled", window.scrollY > 100);
  }
  document.addEventListener("scroll", toggleScrolled, { passive: true });
  window.addEventListener("load", toggleScrolled);

  /* ============ MOBILE NAV ============ */
  const mobileNavToggleBtn = document.querySelector(".mobile-nav-toggle");
  if (mobileNavToggleBtn) {
    mobileNavToggleBtn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = document.body.classList.toggle("mobile-nav-active");
      this.classList.toggle("bi-list", !isOpen);
      this.classList.toggle("bi-x", isOpen);
      this.setAttribute("aria-expanded", String(isOpen));
    });
  }

  /* Close mobile nav when tapping outside or clicking a link */
  document.addEventListener("click", function (e) {
    if (!document.body.classList.contains("mobile-nav-active")) return;
    const nav = document.querySelector("#navmenu");
    const toggle = document.querySelector(".mobile-nav-toggle");
    if (!nav) return;
    
    // If clicked on the toggle button or inside the nav, ignore
    if (toggle && toggle.contains(e.target)) return;
    
    // If clicked outside the nav menu, close it
    if (!nav.querySelector("ul").contains(e.target)) {
      document.body.classList.remove("mobile-nav-active");
      if (mobileNavToggleBtn) {
        mobileNavToggleBtn.classList.remove("bi-x");
        mobileNavToggleBtn.classList.add("bi-list");
        mobileNavToggleBtn.setAttribute("aria-expanded", "false");
      }
    }
  });

  /* ============ NAV ACTIVE STATE ============ */
  const navLinks = document.querySelectorAll('#navmenu a[href^="#"]');
  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.forEach(function (item) { item.classList.remove("active"); });
      link.classList.add("active");
    });
  });

  /* ============ SCROLL TO TOP ============ */
  const scrollTop = document.querySelector(".scroll-top");
  if (scrollTop) {
    function toggleScrollTop() {
      scrollTop.classList.toggle("active", window.scrollY > 100);
    }
    window.addEventListener("load", toggleScrollTop);
    document.addEventListener("scroll", toggleScrollTop, { passive: true });
    scrollTop.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ============ FIX: anchor navigation to top of section ============ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      const id = this.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const header = document.querySelector("#header");
      const offset = (header ? header.offsetHeight : 0) + 12;
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      history.pushState(null, "", id);
    });
  });

  /* ============ AOS ============ */
  window.addEventListener("load", function () {
    if (typeof window.AOS !== "undefined" && typeof window.AOS.init === "function") {
      window.AOS.init({ duration: 600, easing: "ease-in-out", once: true, mirror: false });
    }
  });

  /* ============ CONTACT FORM ============ */
  function getFieldValue(id) {
    const el = document.getElementById(id);
    if (!el) return "";
    return String(el.value || "").trim();
  }
  function showStatus(msg) {
    const s = document.getElementById("contact-status");
    if (s) s.textContent = msg;
  }
  function exceedsLimit(v, l) { return v.length > l; }

  const contactForm = document.querySelector("#whatsapp-contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = getFieldValue("name");
      const email = getFieldValue("email");
      const subject = getFieldValue("subject");
      const message = getFieldValue("message");

      if (!name || !email || !subject || !message) {
        showStatus("Please complete all fields before sending."); return;
      }
      if (exceedsLimit(name, CONFIG.limits.name)) {
        showStatus("Name is too long. Please use 100 characters or fewer."); return;
      }
      if (exceedsLimit(email, CONFIG.limits.email)) {
        showStatus("Email address is too long."); return;
      }
      if (exceedsLimit(subject, CONFIG.limits.subject)) {
        showStatus("Subject is too long. Please use 200 characters or fewer."); return;
      }
      if (exceedsLimit(message, CONFIG.limits.message)) {
        showStatus("Message is too long. Please use 2000 characters or fewer."); return;
      }

      const emailEl = document.getElementById("email");
      if (!emailEl) { showStatus("Email field is unavailable."); return; }
      if (!emailEl.checkValidity()) {
        showStatus("Please enter a valid email address.");
        emailEl.focus();
        return;
      }

      const text = [
        "Hello Naveedullah,", "",
        "New Portfolio Contact", "",
        "Name: " + name,
        "Email: " + email,
        "Subject: " + subject, "",
        "Message:", message
      ].join("\n");

      const url = "https://wa.me/" + CONFIG.whatsappNumber +
                  "?text=" + encodeURIComponent(text);
      const win = window.open(url, "_blank", "noopener,noreferrer");
      if (!win) {
        showStatus("Your browser blocked the WhatsApp window. Please allow pop-ups for this website.");
        return;
      }
      showStatus("Opening WhatsApp…");
    });
  }

  /* ============ STOP HERE IF USER PREFERS REDUCED MOTION ============ */
  if (reduceMotion) return;

  /* ============ SCROLL PROGRESS BAR ============ */
  const progressBar = document.querySelector(".fx-progress-bar");
  function updateProgress() {
    if (!progressBar) return;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const p = max > 0 ? h.scrollTop / max : 0;
    progressBar.style.transform = "scaleX(" + p.toFixed(4) + ")";
  }
  document.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  window.addEventListener("load", updateProgress);

  /* ============ 2D PARTICLE NETWORK CANVAS (hero background) ============ */
  const canvas = document.getElementById("fx-canvas");
  const hero = canvas && canvas.closest(".hero-clean");
  if (canvas && hero && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let particles = [];
    let w = 0, h = 0, dpr = 1, rafId = null, running = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = hero.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(18, Math.min(70, Math.floor((w * h) / 26000)));
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: 1 + Math.random() * 1.6
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const linkDist = 130;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0,229,192,.75)";
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * 0.35;
            ctx.strokeStyle = "rgba(0,229,192," + alpha.toFixed(3) + ")";
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      if (running) rafId = requestAnimationFrame(draw);
    }

    function start() { if (!running) { running = true; rafId = requestAnimationFrame(draw); } }
    function stop() { running = false; if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }

    resize();
    start();
    window.addEventListener("resize", resize);

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) start(); else stop();
        });
      }, { threshold: 0 });
      io.observe(hero);
    }
  }

  /* ============ MATRIX RAIN ============ */
  const matrixCanvas = document.getElementById("matrix-canvas");
  const matrixWrap = matrixCanvas && matrixCanvas.closest(".hacker-terminal");
  if (matrixCanvas && matrixWrap && matrixCanvas.getContext) {
    const mctx = matrixCanvas.getContext("2d");
    let mw = 0, mh = 0, mdpr = 1, cols = 0, drops = [], mraf = null, mrunning = false;
    const chars = "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホABCDEF<>{}[]/*#$%&".split("");
    const fontSize = 12;

    function mresize() {
      mdpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = matrixWrap.getBoundingClientRect();
      mw = Math.max(1, Math.floor(rect.width));
      mh = Math.max(1, Math.floor(rect.height));
      matrixCanvas.width = mw * mdpr;
      matrixCanvas.height = mh * mdpr;
      matrixCanvas.style.width = mw + "px";
      matrixCanvas.style.height = mh + "px";
      mctx.setTransform(mdpr, 0, 0, mdpr, 0, 0);
      cols = Math.floor(mw / fontSize);
      drops = [];
      for (let i = 0; i < cols; i++) drops[i] = Math.random() * -50;
    }

    function mdraw() {
      mctx.fillStyle = "rgba(6,26,26,0.14)";
      mctx.fillRect(0, 0, mw, mh);
      mctx.font = fontSize + "px monospace";
      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;
        const head = Math.random() > 0.96;
        mctx.fillStyle = head ? "#CCFBF1" : "#00E5C0";
        mctx.fillText(text, x, y);
        if (y > mh && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
      if (mrunning) mraf = requestAnimationFrame(mdraw);
    }

    function mstart() { if (!mrunning) { mrunning = true; mraf = requestAnimationFrame(mdraw); } }
    function mstop() { mrunning = false; if (mraf !== null) { cancelAnimationFrame(mraf); mraf = null; } }

    mresize();
    mstart();
    window.addEventListener("resize", mresize);

    if ("IntersectionObserver" in window) {
      const mio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) mstart(); else mstop();
        });
      }, { threshold: 0 });
      mio.observe(matrixWrap);
    }
  }

  /* ============ HACKER TERMINAL TYPING ============ */
  const termEl = document.getElementById("terminal-lines");
  if (termEl) {
    const lines = [
      { t: "$ nmap -sS -p 1-1000 10.0.0.0/24", c: "prompt" },
      { t: "  → 14 hosts up · 42 open ports discovered", c: "ok" },
      { t: "$ ssh admin@core-switch-01", c: "prompt" },
      { t: "  ✓ SSH handshake OK · key accepted", c: "ok" },
      { t: "$ tail -f /var/log/firewall.log", c: "prompt" },
      { t: "  [OK] policy IPSec/VPN active · 0 threats", c: "ok" },
      { t: "  [OK] VLAN 10 · 20 · 30 reachable", c: "ok" },
      { t: "$ sudo ./deploy-hardening.sh", c: "prompt" },
      { t: "  ⟳ Applying access controls…", c: "warn" },
      { t: "  ✓ Hardening complete · services secure", c: "ok" }
    ];

    let li = 0, ci = 0, current = null;
    function makeLine() {
      if (li >= lines.length) {
        li = 0;
        termEl.innerHTML = "";
        setTimeout(nextChar, 900);
        return;
      }
      current = lines[li];
      const div = document.createElement("div");
      div.className = "term-line " + current.c;
      div.textContent = "";
      termEl.appendChild(div);
      ci = 0;
      nextChar();
    }
    function nextChar() {
      if (!current) { makeLine(); return; }
      if (ci <= current.t.length) {
        const last = termEl.lastElementChild;
        if (last) last.textContent = current.t.slice(0, ci);
        ci++;
        setTimeout(nextChar, 18 + Math.random() * 22);
      } else {
        li++;
        current = null;
        setTimeout(makeLine, 260);
      }
    }
    const terminalBody = termEl.parentElement;
    const obs = new MutationObserver(function () {
      if (terminalBody) terminalBody.scrollTop = terminalBody.scrollHeight;
    });
    obs.observe(termEl, { childList: true, subtree: true, characterData: true });

    setTimeout(makeLine, 600);
  }

  /* ============ 3D TILT CARDS ============ */
  const tiltSelectors = [
    ".quick-card",
    ".value-card",
    ".process-card",
    ".service-modern-card",
    ".portfolio-feature",
    ".resume-panel",
    ".exp-card",
    ".resume-summary-clean",
    ".tech-card"
  ];
  const tiltQuery = tiltSelectors.join(",");

  document.querySelectorAll(tiltQuery).forEach(function (card) {
    card.classList.add("tilt-3d");

    card.addEventListener("mousemove", function (e) {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const px = (e.clientX - cx) / rect.width;
      const py = (e.clientY - cy) / rect.height;
      const max = 8;
      card.classList.add("tilt-active");
      card.style.transform =
        "perspective(900px) rotateX(" + (-py * max).toFixed(2) + "deg)" +
        " rotateY(" + (px * max).toFixed(2) + "deg) translateZ(0)";
      card.style.setProperty("--mx", (((e.clientX - rect.left) / rect.width) * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (((e.clientY - rect.top) / rect.height) * 100).toFixed(1) + "%");
    });

    card.addEventListener("mouseleave", function () {
      card.classList.remove("tilt-active");
      card.style.transform = "";
      card.style.setProperty("--mx", "50%");
      card.style.setProperty("--my", "50%");
    });

    card.addEventListener("blur", function () {
      card.classList.remove("tilt-active");
      card.style.transform = "";
    });
  });

  /* ============ STAGGERED REVEAL GROUPS ============ */
  const staggerParents = new Set();
  document.querySelectorAll(tiltQuery).forEach(function (el) {
    if (el.parentElement) staggerParents.add(el.parentElement);
  });

  staggerParents.forEach(function (parent) {
    const items = parent.querySelectorAll(tiltQuery);
    items.forEach(function (item, i) {
      item.classList.add("fx-stagger-item");
      item.style.setProperty("--fx-i", String(Math.min(i, 8)));
    });
  });

  if ("IntersectionObserver" in window) {
    const staggerIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("fx-stagger-on");
          staggerIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    staggerParents.forEach(function (p) { staggerIO.observe(p); });
  } else {
    staggerParents.forEach(function (p) { p.classList.add("fx-stagger-on"); });
  }

  /* ============ MAGNETIC BUTTONS ============ */
  const magnetSelectors = [
    ".clean-btn",
    ".cta-clean a",
    ".portfolio-note a",
    ".contact-form button"
  ];
  document.querySelectorAll(magnetSelectors.join(",")).forEach(function (btn) {
    btn.addEventListener("mousemove", function (e) {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - (rect.left + rect.width / 2);
      const y = e.clientY - (rect.top + rect.height / 2);
      const tx = Math.max(-6, Math.min(6, x * 0.15));
      const ty = Math.max(-6, Math.min(6, y * 0.15));
      btn.style.transform = "translate3d(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px,0)";
    });
    btn.addEventListener("mouseleave", function () {
      btn.style.transform = "";
    });
  });

})();