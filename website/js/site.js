/* FotoVerifai: shared site behaviour
   Renders header/footer for both languages, mobile nav, client logos,
   scroll reveals and the request-a-demo form. */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.remove("no-js");

  var isAr = doc.lang === "ar";
  var root = isAr ? "../" : "";            // path to site root (assets)
  var page = location.pathname.split("/").pop() || "index.html";
  if (!/\.html$/.test(page)) page = "index.html";

  var CONTACT_EMAIL = "info@fotopiatech.com";

  var ICONS = {
    globe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    linkedin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.6 8.65 21 11.3 21 14.7V21h-4v-5.6c0-1.34-.03-3.06-1.87-3.06-1.87 0-2.16 1.46-2.16 2.96V21H9z"/></svg>',
    x: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2z"/></svg>',
    facebook: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46H16.6V4.46A21 21 0 0 0 14.3 4.3c-2.28 0-3.8 1.39-3.8 3.94v2.26H8v3h2.5V21z"/></svg>'
  };

  var T = {
    en: {
      home: "Home", solution: "Our Solution", useCases: "Use Cases",
      about: "About us", contact: "Contact us", demo: "Request a Demo", pricing: "Pricing",
      lang: "العربية", menu: "Menu",
      tagline: "AI transaction processing and verification for government entities and large enterprises.",
      product: "Product", liveDemo: "Live demo", company: "Company", getInTouch: "Get in touch",
      address: "Bay Square 11, Office 202, Business Bay, Dubai, UAE",
      rights: "FotoVerifai is a product of Fotopia Technologies. All rights reserved.",
      trusted: "Trusted by government entities and enterprises"
    },
    ar: {
      home: "الرئيسية", solution: "حلولنا", useCases: "حالات الاستخدام",
      about: "من نحن", contact: "تواصل معنا", demo: "اطلب عرضًا توضيحيًا", pricing: "الأسعار",
      lang: "English", menu: "القائمة",
      tagline: "منصة ذكاء اصطناعي لمعالجة المعاملات والتحقق منها للجهات الحكومية والمؤسسات الكبرى.",
      product: "المنتج", liveDemo: "العرض التفاعلي", company: "الشركة", getInTouch: "تواصل معنا",
      address: "باي سكوير 11، مكتب 202، الخليج التجاري، دبي، الإمارات",
      rights: "FotoVerifai أحد منتجات فوتوبيا تكنولوجيز. جميع الحقوق محفوظة.",
      trusted: "تثق بنا جهات حكومية ومؤسسات رائدة"
    }
  }[isAr ? "ar" : "en"];

  var CLIENTS = [
    ["rta.png", "Roads & Transport Authority (RTA)", "هيئة الطرق والمواصلات"],
    ["rak-municipality.png", "Ras Al Khaimah Municipality", "بلدية رأس الخيمة"],
    ["qnb.png", "QNB", "بنك قطر الوطني"],
    ["fujairah-finance.jpg", "Government of Fujairah", "حكومة الفجيرة"],
    ["global-pharma.png", "Global Pharma", "جلوبال فارما"],
    ["eneo-cameroon.png", "Eneo Cameroon", "إينيو الكاميرون"]
  ];
  // Every Fotopia customer, shown on the About page (data-clients="all"). A null file shows the name instead of a logo.
  var ALL_CLIENTS = [
    ["uae-mohap.png", "UAE Ministry of Health & Prevention", "وزارة الصحة ووقاية المجتمع"],
    ["dubai-economy-tourism.png", "Dubai Economy & Tourism", "دائرة الاقتصاد والسياحة في دبي"],
    ["dubai-municipality.png", "Dubai Municipality", "بلدية دبي"],
    ["rta.png", "Roads & Transport Authority (RTA)", "هيئة الطرق والمواصلات"],
    ["rak-municipality.png", "Ras Al Khaimah Municipality", "بلدية رأس الخيمة"],
    ["fujairah-finance.jpg", "Fujairah Government Finance Department", "دائرة المالية في حكومة الفجيرة"],
    ["sharjah-hr.jpg", "Sharjah Directorate of Human Resources", "دائرة الموارد البشرية في الشارقة"],
    ["qnb.png", "QNB", "بنك قطر الوطني"],
    ["union-insurance.png", "Union Insurance", "الاتحاد للتأمين"],
    ["global-pharma.png", "Global Pharma", "جلوبال فارما"],
    ["eneo-cameroon.png", "Eneo Cameroon", "إينيو الكاميرون"]
  ];

  function a(href, label) {
    return '<a href="' + href + '"' + (href === page ? ' aria-current="page"' : "") + ">" + label + "</a>";
  }

  /* ---------- Header ---------- */
  var header = document.getElementById("site-header");
  if (header) {
    var switchHref = isAr ? "../" + page : "ar/" + page;
    header.className = "site-header";
    header.innerHTML =
      '<div class="container header-inner">' +
        '<a class="brand" href="index.html" aria-label="FotoVerifai"><img src="' + root + 'img/brand/logo.webp" alt="FotoVerifai" width="123" height="30"></a>' +
        '<nav class="nav" id="nav" aria-label="Main">' +
          a("index.html", T.home) +
          a("our-solution.html", T.solution) +
          a("use-cases.html", T.useCases) +
          a("pricing.html", T.pricing) +
          a("about.html", T.about) +
          a("contact.html", T.contact) +
          '<a class="btn btn-primary btn-mobile" href="request-demo.html">' + T.demo + "</a>" +
        "</nav>" +
        '<div class="header-actions">' +
          '<a class="lang-switch" href="' + switchHref + '" hreflang="' + (isAr ? "en" : "ar") + '" lang="' + (isAr ? "en" : "ar") + '">' + ICONS.globe + T.lang + "</a>" +
          '<a class="btn btn-primary btn-sm" href="request-demo.html">' + T.demo + "</a>" +
          '<button class="menu-toggle" type="button" aria-controls="nav" aria-expanded="false" aria-label="' + T.menu + '"><span></span></button>' +
        "</div>" +
      "</div>";

    var toggle = header.querySelector(".menu-toggle");
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Footer ---------- */
  var footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div class="footer-brand"><img src="' + root + 'img/brand/logo-white.webp" alt="FotoVerifai" width="123" height="30"><p>' + T.tagline + "</p></div>" +
          "<div><h4>" + T.product + "</h4><ul>" +
            '<li><a href="our-solution.html">' + T.solution + "</a></li>" +
            '<li><a href="use-cases.html">' + T.useCases + "</a></li>" +
            '<li><a href="pricing.html">' + T.pricing + "</a></li>" +
            '<li><a href="live-demo.html">' + T.liveDemo + "</a></li>" +
          "</ul></div>" +
          "<div><h4>" + T.company + "</h4><ul>" +
            '<li><a href="about.html">' + T.about + "</a></li>" +
            '<li><a href="contact.html">' + T.contact + "</a></li>" +
            '<li><a href="request-demo.html">' + T.demo + "</a></li>" +
          "</ul></div>" +
          "<div><h4>" + T.getInTouch + "</h4><ul>" +
            "<li>" + T.address + "</li>" +
            '<li><a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + "</a></li>" +
            '<li><a class="ltr" href="tel:+97145808611">+971 4 580 8611</a></li>' +
            '<li><a class="ltr" href="tel:+971565226587">+971 56 522 6587</a></li>' +
          "</ul></div>" +
        "</div>" +
        '<div class="footer-bottom"><span>© ' + new Date().getFullYear() + " " + T.rights + "</span>" +
          '<div class="socials">' +
            '<a href="https://www.linkedin.com/company/fotopia-tech/" target="_blank" rel="noopener" aria-label="LinkedIn">' + ICONS.linkedin + "</a>" +
            '<a href="https://x.com/fotopiatech" target="_blank" rel="noopener" aria-label="X">' + ICONS.x + "</a>" +
            '<a href="https://www.facebook.com/Fotopiatech" target="_blank" rel="noopener" aria-label="Facebook">' + ICONS.facebook + "</a>" +
          "</div>" +
        "</div>" +
      "</div>";
  }

  /* ---------- Client logos ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function logoTile(c) {
    if (!c[0]) return '<div class="logo-tile logo-name"><span>' + (isAr ? c[2] : c[1]) + "</span></div>";
    return '<div class="logo-tile"><img src="' + root + "img/clients/" + c[0] + '" alt="' + (isAr ? c[2] : c[1]) + '" loading="lazy"></div>';
  }
  document.querySelectorAll("[data-clients]").forEach(function (el) {
    var kind = el.getAttribute("data-clients");
    var tiles = (kind === "all" ? ALL_CLIENTS : CLIENTS).map(logoTile).join("");
    if (kind === "grid" || kind === "all") {
      el.innerHTML = '<div class="logo-grid">' + tiles + "</div>";
    } else {
      // Moving strip: two identical halves (each the set twice, so a half is wider than the screen) for a seamless loop
      if (reduceMotion) { el.innerHTML = '<p class="logos-label">' + T.trusted + '</p><div class="logo-row">' + tiles + "</div>"; return; }
      var half = tiles + tiles;
      el.innerHTML = '<p class="logos-label">' + T.trusted + '</p><div class="marquee"><div class="marquee-track">' +
        half + '<div class="marquee-copy" aria-hidden="true">' + half + "</div></div></div>";
    }
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Hero heading: typewriter word (same timing as fotopiatech.com) ---------- */
  var typeEl = document.querySelector("[data-type-words]");
  if (typeEl && !reduceMotion) {
    var words = JSON.parse(typeEl.getAttribute("data-type-words"));
    var wi = 0, chars = Array.from(words[0]), pos = chars.length, deleting = true;
    setTimeout(function typeLoop() {
      pos += deleting ? -1 : 1;
      typeEl.textContent = chars.slice(0, Math.max(0, pos)).join("");
      var delay = deleting ? 55 : 95;
      if (!deleting && pos >= chars.length) { deleting = true; delay = 1600; }
      else if (deleting && pos <= 0) { deleting = false; wi = (wi + 1) % words.length; chars = Array.from(words[wi]); delay = 340; }
      setTimeout(typeLoop, delay);
    }, 1600);
  }

  /* ---------- Step showcase: advances on its own while in view, until a step is clicked ---------- */
  document.querySelectorAll("[data-showcase]").forEach(function (root) {
    var items = root.querySelectorAll(".sc-item");
    var stage = root.querySelector(".sc-stage");
    var caption = root.querySelector("[data-caption]");
    var cur = 0, timer = null, auto = !reduceMotion;
    function show(n) {
      cur = n;
      items.forEach(function (li, i) {
        li.classList.toggle("is-active", i === n);
        li.querySelector(".sc-btn").setAttribute("aria-expanded", String(i === n));
      });
      stage.setAttribute("data-stage", items[n].getAttribute("data-step"));
      caption.textContent = items[n].getAttribute("data-cap");
    }
    function schedule() {
      clearTimeout(timer);
      if (auto) timer = setTimeout(function () { show((cur + 1) % items.length); schedule(); }, 5000);
    }
    items.forEach(function (li, i) {
      li.querySelector(".sc-btn").addEventListener("click", function () {
        auto = false;
        clearTimeout(timer);
        root.classList.remove("is-auto");
        show(i);
      });
    });
    if (auto && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        if (!auto) return;
        if (entries[0].isIntersecting) { root.classList.add("is-auto"); schedule(); }
        else { root.classList.remove("is-auto"); clearTimeout(timer); }
      }, { threshold: 0.35 }).observe(root);
    }
  });

  /* ---------- Video autoplay: muted, plays while on screen (browsers only allow muted autoplay) ---------- */
  document.querySelectorAll("video[data-autoplay]").forEach(function (v) {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var userPaused = false;
    v.addEventListener("pause", function () { if (v.dataset.auto !== "1") userPaused = true; v.dataset.auto = ""; });
    v.addEventListener("play", function () { userPaused = false; });
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        if (!userPaused) v.play().catch(function () {});
      } else if (!v.paused) {
        v.dataset.auto = "1";
        v.pause();
      }
    }, { threshold: 0.5 }).observe(v);
  });

  /* ---------- Tabs (homepage sectors) ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (b) {
        var on = b === tab;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    }
    /* Auto-switch: the next sector every AUTO_MS while the tabs are on screen. It pauses while the pointer
       or keyboard focus is inside, and stops for good once the visitor picks a tab. Off for reduced motion. */
    var AUTO_MS = 3500, list = root.querySelector('[role="tablist"]');
    var auto = !reduceMotion && tabs.length > 1, timer = null, inView = false, paused = false;
    function current() { for (var i = 0; i < tabs.length; i++) if (tabs[i].getAttribute("aria-selected") === "true") return i; return 0; }
    function schedule() {
      clearTimeout(timer);
      if (!auto || !inView || paused || document.hidden) return;
      timer = setTimeout(function () {
        var next = tabs[(current() + 1) % tabs.length];
        select(next);
        if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: next.offsetLeft - (list.clientWidth - next.offsetWidth) / 2, behavior: "smooth" });
        schedule();
      }, AUTO_MS);
    }
    function stopAuto() { auto = false; clearTimeout(timer); }
    function pause(on) { paused = on; schedule(); }
    if (auto) {
      new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; schedule(); }, { threshold: 0.35 }).observe(root);
      root.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") pause(true); });
      root.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") pause(false); });
      root.addEventListener("focusin", function () { pause(true); });
      root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) pause(false); });
      document.addEventListener("visibilitychange", schedule);
    }

    tabs.forEach(function (b) { b.addEventListener("click", function () { stopAuto(); select(b); }); });
    list.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(document.activeElement);
      var step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (i < 0 || !step) return;
      if (isAr) step = -step;
      e.preventDefault();
      stopAuto();
      select(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- Hero video: still frame for reduced-motion visitors ---------- */
  var heroVideo = document.querySelector(".hero-video");
  if (heroVideo && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heroVideo.removeAttribute("autoplay");
    heroVideo.pause();
  }

  /* ---------- Forms ----------
     Submissions are emailed to CONTACT_EMAIL via FormSubmit (formsubmit.co).
     The very first submission sends an activation email to that inbox, which
     must be confirmed once before messages are delivered. */
  var FORM_ENDPOINT = "https://formsubmit.co/ajax/" + CONTACT_EMAIL;
  var FORM_T = isAr
    ? { sending: "جارٍ الإرسال…", error: "تعذّر الإرسال. يرجى المحاولة مرة أخرى أو مراسلتنا على " }
    : { sending: "Sending…", error: "Something went wrong. Please try again or email us at " };

  document.querySelectorAll("form[data-lead-form]").forEach(function (form) {
    var btn = form.querySelector('button[type="submit"]');
    var btnLabel = btn.textContent;
    var errorEl = document.createElement("p");
    errorEl.className = "form-error";
    errorEl.setAttribute("role", "alert");
    errorEl.hidden = true;
    (btn.closest(".form-actions") || btn).after(errorEl);

    /* Multi-step forms: each .form-step is validated before the next is shown. */
    var steps = Array.prototype.slice.call(form.querySelectorAll(".form-step"));
    var progress = form.querySelectorAll(".form-progress li");
    var current = 0;
    function stepValid(step) {
      var ok = true;
      step.querySelectorAll("[data-require-one]").forEach(function (group) {
        var picked = group.querySelector("input:checked");
        group.classList.toggle("is-invalid", !picked);
        var msg = step.querySelector("[data-group-error]");
        if (msg) msg.hidden = !!picked;
        if (!picked && ok) { group.querySelector("input").focus(); ok = false; }
      });
      if (!ok) return false;
      var fields = step.querySelectorAll("input, select, textarea");
      for (var i = 0; i < fields.length; i++) {
        if (!fields[i].checkValidity()) { fields[i].reportValidity(); return false; }
      }
      return true;
    }
    function goTo(n) {
      current = n;
      steps.forEach(function (s, i) { s.hidden = i !== n; });
      progress.forEach(function (li, i) { li.classList.toggle("on", i <= n); });
      var first = steps[n].querySelector("input, select, textarea");
      if (first) first.focus({ preventScroll: true });
      var card = form.closest(".form-card");
      if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    form.querySelectorAll("[data-require-one]").forEach(function (group) {
      group.addEventListener("change", function () {
        if (!group.querySelector("input:checked")) return;
        group.classList.remove("is-invalid");
        var msg = group.closest(".form-step").querySelector("[data-group-error]");
        if (msg) msg.hidden = true;
      });
    });
    form.querySelectorAll("[data-step-next]").forEach(function (b) {
      b.addEventListener("click", function () { if (stepValid(steps[current])) goTo(current + 1); });
    });
    form.querySelectorAll("[data-step-back]").forEach(function (b) {
      b.addEventListener("click", function () { goTo(current - 1); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (steps.length && current < steps.length - 1) {   // Enter pressed on an earlier step
        if (stepValid(steps[current])) goTo(current + 1);
        return;
      }
      if (steps.length ? !stepValid(steps[current]) : !form.reportValidity()) return;
      var payload = {
        _subject: form.getAttribute("data-subject") || "FotoVerifai enquiry",
        _template: "table",
        _captcha: "false",
        Page: location.href
      };
      new FormData(form).forEach(function (v, k) { payload[k] = payload[k] ? payload[k] + ", " + v : v; });
      if (payload._honey) return;               // spam bot filled the hidden field
      if (payload.Email) payload._replyto = payload.Email;

      btn.disabled = true;
      btn.textContent = FORM_T.sending;
      errorEl.hidden = true;

      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (res) { return res.json().then(function (j) { if (!res.ok || String(j.success) !== "true") throw new Error(j.message); }); })
        .then(function () { form.closest(".form-card").classList.add("is-sent"); })
        .catch(function () {
          errorEl.innerHTML = FORM_T.error + '<a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + "</a>";
          errorEl.hidden = false;
        })
        .then(function () { btn.disabled = false; btn.textContent = btnLabel; });
    });
  });

  /* The live demo links here with ?sector=<English option text>; pre-select it in both languages. */
  var sectorSelect = document.querySelector('select[name="Sector"]');
  var sectorWanted = new URLSearchParams(location.search).get("sector");
  if (sectorSelect && sectorWanted) {
    var sectorAt = ["Government entity", "Real estate", "Banking & financial services", "Insurance", "Telecom", "Utilities", "Retail", "FMCG", "Other"].indexOf(sectorWanted);
    if (sectorAt >= 0 && sectorSelect.options[sectorAt + 1]) sectorSelect.selectedIndex = sectorAt + 1;
  }
})();

/* ---------- Transaction setup steps (Our solution) ---------- */
(function () {
  document.querySelectorAll("[data-setup]").forEach(function (root) {
    var steps = root.querySelectorAll(".su-step"), panes = root.querySelectorAll(".su-pane");
    function show(n) {
      steps.forEach(function (b, i) { b.setAttribute("aria-selected", String(i === n)); });
      panes.forEach(function (p, i) {
        p.hidden = i !== n;
        p.querySelectorAll("[data-su-dot]").forEach(function (d, j) {
          d.classList.toggle("done", j < n);
          d.classList.toggle("cur", j === n);
        });
      });
    }
    root.querySelector(".su-steps").addEventListener("click", function (e) {
      var b = e.target.closest(".su-step");
      if (b) show(+b.dataset.su);
    });
    show(0);
  });
})();
