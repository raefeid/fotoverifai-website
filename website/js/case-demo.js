/* FotoVerifai "One application. All its documents. One price." example card (home page, #one-price).
   Replaces the static fallback inside .case-demo-visual with the animated, tabbed example.
   Styles: css/case-demo.css. English or Arabic follows <html lang>. No dependencies. */
/* ==========================================================================
   FotoVerifai: Animated Hero Visual Engine (Zero-Dependency Drop-in)
   Deterministic rAF state machine · Bilingual EN/AR · Pointer depth tilt
   ========================================================================== */
(function () {
  "use strict";

  var CYCLE_MS = 8800;
  var HOVER_HOLD_MS = 7200;

  var ICONS = {
    brandCore:
      '<svg viewBox="0 0 93.29 73.46" aria-hidden="true">' +
        '<path fill="#ffffff" d="M31.9,7.95 A31.9,30.95 0 1 1 0,38.9 L16.93,38.9 A14.97,16.15 0 1 0 31.9,22.75 Z"/>' +
        '<path fill="#00c57e" d="M31.9,7.96 L31.9,38.9 L0,38.9 L2.95,36.04 L17.11,22.3 Z"/>' +
        '<path fill="#00c57e" d="m75.24,0l-18.01,52.48-6.94-13.55h-18.36s16.77,34.52,16.77,34.52h19.1L93.29,0h-18.05Z"/>' +
      '</svg>',
    doc:
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>' +
      '</svg>',
    idCard:
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 10h4M14 14h4"/>' +
      '</svg>',
    shield:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>' +
      '</svg>',
    swap:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M7 10l-4 4 4 4"/><path d="M3 14h18"/><path d="M17 14l4-4-4-4"/><path d="M21 10H3"/>' +
      '</svg>',
    linkArrows:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M8 7l-5 5 5 5"/><path d="M16 7l5 5-5 5"/><path d="M4 12h16"/>' +
      '</svg>',
    check:
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M20 6L9 17l-5-5"/>' +
      '</svg>',
    alert:
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 8v5"/><path d="M12 16.5h.01"/>' +
      '</svg>',
    pause:
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>' +
      '</svg>',
    play:
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M8 5.5v13l11-6.5-11-6.5z"/>' +
      '</svg>'
  };

  var SCENARIOS = [
    {
      key: "licensing",
      tabEn: "Vehicle Licensing",
      tabAr: "ترخيص مركبة",
      tone: "green",
      txnId: "RTA-88412",
      docs: [
        {
          icon: "idCard",
          code: "ID",
          conf: "99.9%",
          ar: "بطاقة الهوية",
          en: "Emirates ID",
          token: "حمد سالم ناصر",
          isArToken: true,
          metaEn: "Exp 10/2028",
          metaAr: "سارية 2028",
          signEn: "Chip OK",
          signAr: "موثّقة",
          signStatus: "ok"
        },
        {
          icon: "doc",
          code: "REG",
          conf: "99.9%",
          ar: "ملكية مركبة",
          en: "Registration",
          token: "Hammad S. Naser",
          isArToken: false,
          metaEn: "VIN ••7940",
          metaAr: "شاصي ••7940",
          signEn: "Active",
          signAr: "فعّالة",
          signStatus: "ok"
        },
        {
          icon: "shield",
          code: "INS",
          conf: "99.8%",
          ar: "وثيقة التأمين",
          en: "Insurance",
          token: "VIN ••7940 · Comp",
          isArToken: false,
          metaEn: "13 Months",
          metaAr: "13 شهرًا",
          signEn: "Signed",
          signAr: "موقّعة",
          signStatus: "ok"
        }
      ],
      match: {
        ar: "حمد سالم ناصر",
        en: "HAMMAD S. NASER",
        pillEn: "3/3 Matched",
        pillAr: "متطابق 3/3"
      },
      rules: [
        {
          en: "Required licensing documents valid & unexpired",
          ar: "جميع مستندات الترخيص مكتملة وسارية الصلاحية",
          status: "pass"
        },
        {
          en: "Arabic ↔ English owner & VIN matched across docs",
          ar: "تطابق اسم المالك ورقم الشاصي بين المستندات",
          status: "pass"
        },
        {
          en: "Insurance coverage meets service rule (13 mos)",
          ar: "التغطية التأمينية مستوفية لقواعد الخدمة",
          status: "pass"
        }
      ],
      verdict: {
        pendingEn: "Validating transaction rules…",
        pendingAr: "جاري التحقق من قواعد المعاملة…",
        labelEn: "Transaction Verified · Approved",
        labelAr: "المعاملة سليمة · معتمدة",
        metaEn: "Audit Logged · 1.2s",
        metaAr: "سجل تدقيق · 1.2 ث"
      }
    },
    {
      key: "kyc",
      tabEn: "Bank KYC",
      tabAr: "اعرف عميلك",
      tone: "green",
      txnId: "KYC-40921",
      docs: [
        {
          icon: "idCard",
          code: "PASS",
          conf: "99.9%",
          ar: "جواز السفر",
          en: "Passport",
          token: "HAMAD S. NASSER",
          isArToken: false,
          metaEn: "MRZ Valid",
          metaAr: "MRZ مطابق",
          signEn: "Verified",
          signAr: "موثّق",
          signStatus: "ok"
        },
        {
          icon: "doc",
          code: "LIC",
          conf: "99.9%",
          ar: "رخصة تجارية",
          en: "Trade License",
          token: "شركة المنار ذ.م.م",
          isArToken: true,
          metaEn: "DED #61904",
          metaAr: "رخصة #61904",
          signEn: "Active",
          signAr: "سارية",
          signStatus: "ok"
        },
        {
          icon: "doc",
          code: "STMT",
          conf: "99.8%",
          ar: "كشف حساب",
          en: "Bank Statement",
          token: "AED 1.84M Inflow",
          isArToken: false,
          metaEn: "90-Day Avg",
          metaAr: "آخر 90 يومًا",
          signEn: "Stamped",
          signAr: "مختوم",
          signStatus: "ok"
        }
      ],
      match: {
        ar: "شركة المنار ذ.م.م",
        en: "AL MANAR LLC",
        pillEn: "Signatory OK",
        pillAr: "المفوّض مطابق"
      },
      rules: [
        {
          en: "Passport & Commercial License active",
          ar: "جواز السفر والرخصة التجارية سارية الصلاحية",
          status: "pass"
        },
        {
          en: "Authorized signatory matched across AR & EN",
          ar: "تطابق المفوّض بالتوقيع بالعربية والإنجليزية",
          status: "pass"
        },
        {
          en: "90-day statement inflows match declared tier",
          ar: "تطابق التدفقات البنكية مع الشريحة المصرّح بها",
          status: "pass"
        }
      ],
      verdict: {
        pendingEn: "Checking KYC compliance rules…",
        pendingAr: "جاري فحص قواعد الامتثال البنكي…",
        labelEn: "KYC Pack Verified · Core Ready",
        labelAr: "ملف العميل مكتمل · جاهز للاعتماد",
        metaEn: "Synced via API · 1.4s",
        metaAr: "تحديث عبر API · 1.4 ث"
      }
    },
    {
      key: "invoice",
      tabEn: "Invoice Audit",
      tabAr: "تدقيق فواتير",
      tone: "amber",
      txnId: "INV-19204",
      docs: [
        {
          icon: "doc",
          code: "INV",
          conf: "99.9%",
          ar: "فاتورة ضريبية",
          en: "Tax Invoice",
          token: "AED 148,500",
          isArToken: false,
          metaEn: "PO #7741",
          metaAr: "أمر #7741",
          signEn: "Signed",
          signAr: "موقّعة",
          signStatus: "ok"
        },
        {
          icon: "doc",
          code: "PO",
          conf: "99.9%",
          ar: "أمر شراء",
          en: "Purchase Order",
          token: "١٤٨,٥٠٠ درهم",
          isArToken: true,
          metaEn: "120 Units",
          metaAr: "120 وحدة",
          signEn: "Approved",
          signAr: "معتمد",
          signStatus: "ok"
        },
        {
          icon: "doc",
          code: "GRN",
          conf: "99.7%",
          ar: "إشعار تسليم",
          en: "Delivery Note",
          token: "120 Units Recv",
          isArToken: false,
          metaEn: "Batch #B9",
          metaAr: "تشغيلة #B9",
          signEn: "No Stamp",
          signAr: "بدون ختم",
          signStatus: "warn",
          flagDoc: true
        }
      ],
      match: {
        ar: "١٤٨,٥٠٠ درهم",
        en: "AED 148,500 · PO #7741",
        pillEn: "3-Way Linked",
        pillAr: "مطابقة ثلاثية"
      },
      rules: [
        {
          en: "Line items & 5% VAT match Purchase Order #7741",
          ar: "تطابق البنود وضريبة القيمة المضافة مع أمر الشراء",
          status: "pass"
        },
        {
          en: "Delivered quantities match GRN (120 / 120 units)",
          ar: "تطابق الكميات المستلمة مع إشعار التسليم (120/120)",
          status: "pass"
        },
        {
          en: "Invoices > AED 100k require warehouse stamp",
          ar: "الفواتير فوق 100 ألف درهم تتطلب ختم الاستلام",
          status: "flag"
        }
      ],
      verdict: {
        pendingEn: "Running payment readiness rules…",
        pendingAr: "جاري فحص قواعد جاهزية الصرف…",
        labelEn: "Missing Stamp · Routed to Reviewer",
        labelAr: "ختم الاستلام ناقص · أُحيلت للمراجع",
        metaEn: "Exception Logged · 1.1s",
        metaAr: "ملاحظة مسجّلة · 1.1 ث"
      }
    }
  ];

  var UI_STRINGS = {
    en: {
      regionLabel: "Example transaction verification in English and Arabic",
      rulesHeader: "Business Rules Validation",
      queued: "Queued",
      passed: "Passed",
      flagged: "Flagged",
      pauseLabel: "Pause animation",
      playLabel: "Resume animation"
    },
    ar: {
      regionLabel: "معاينة حية للتحقق من المعاملات بالذكاء الاصطناعي",
      rulesHeader: "التحقق من قواعد العمل",
      queued: "بالانتظار",
      passed: "مستوفى",
      flagged: "ملاحظة",
      pauseLabel: "إيقاف الحركة مؤقتًا",
      playLabel: "تشغيل الحركة"
    }
  };

  function mountHeroVisual(container) {
    if (!container) return null;

    var motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    var reduceMotion = motionPreference.matches;
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    var state = {
      scenarioIndex: 0,
      elapsed: reduceMotion ? 7400 : 320,
      paused: reduceMotion,
      hovered: false,
      phase: "scan",
      inView: false
    };

    function getLang() {
      return document.documentElement.lang === "ar" ? "ar" : "en";
    }

    container.removeAttribute("aria-hidden");
    container.setAttribute("role", "region");
    container.setAttribute("aria-label", UI_STRINGS[getLang()].regionLabel);

    container.innerHTML =
      '<div class="fv-stage" data-phase="scan" data-verdict-tone="green">' +
        '<div class="fv-aura" aria-hidden="true"></div>' +

        /* Top Scenario Switcher */
        '<div class="fv-topbar">' +
          '<div class="fv-tabs" role="tablist" aria-label="Transaction scenarios">' +
            SCENARIOS.map(function (sc, idx) {
              return (
                '<button type="button" class="fv-tab" role="tab" id="case-example-tab-' + idx + '" aria-controls="case-example-panel" data-sc-idx="' + idx + '" aria-selected="' + (idx === 0 ? "true" : "false") + '">' +
                  '<span class="fv-tab-label"></span>' +
                  '<span class="fv-tab-progress" aria-hidden="true"></span>' +
                '</button>'
              );
            }).join("") +
          '</div>' +
          '<button type="button" class="fv-play-btn" aria-label="Pause animation">' +
            ICONS.pause +
          '</button>' +
        '</div>' +

        '<div class="fv-content" role="tabpanel" id="case-example-panel" tabindex="0" aria-labelledby="case-example-tab-0">' +
        /* Tier 1: Bilingual Document Trio */
        '<div class="fv-docs-wrap">' +
          '<div class="fv-laser" aria-hidden="true"></div>' +
          '<div class="fv-docs">' +
            [0, 1, 2].map(function (slot) {
              return (
                '<article class="fv-doc" data-slot="' + slot + '">' +
                  '<div class="fv-doc-head">' +
                    '<span class="fv-doc-code"><span class="fv-doc-ico"></span><b class="fv-doc-code-txt"></b></span>' +
                    '<span class="fv-doc-conf ltr"></span>' +
                  '</div>' +
                  '<div class="fv-doc-titles">' +
                    '<span class="fv-doc-ar" lang="ar" dir="rtl"></span>' +
                    '<span class="fv-doc-en ltr"></span>' +
                  '</div>' +
                  '<div class="fv-doc-token"></div>' +
                  '<div class="fv-doc-foot">' +
                    '<span class="fv-doc-meta"></span>' +
                    '<span class="fv-doc-sign"></span>' +
                  '</div>' +
                '</article>'
              );
            }).join("") +
          '</div>' +
        '</div>' +

        /* Tier 2: Optical Conduit + FotoVerifai Core Emblem + Bilingual Match */
        '<div class="fv-conduit">' +
          '<svg class="fv-conduit-svg" viewBox="0 0 520 76" preserveAspectRatio="none" aria-hidden="true">' +
            '<path class="fv-wire-base fv-wire-side" d="M 86 2 C 86 36, 214 24, 260 38" />' +
            '<path class="fv-wire-base" d="M 260 2 L 260 38" />' +
            '<path class="fv-wire-base fv-wire-side" d="M 434 2 C 434 36, 306 24, 260 38" />' +
            '<path class="fv-wire-base" d="M 260 38 L 260 74" />' +

            '<path class="fv-wire-glow fv-wire-in fv-wire-side" d="M 86 2 C 86 36, 214 24, 260 38" />' +
            '<path class="fv-wire-glow fv-wire-in" d="M 260 2 L 260 38" />' +
            '<path class="fv-wire-glow fv-wire-side fv-wire-in" d="M 434 2 C 434 36, 306 24, 260 38" />' +
            '<path class="fv-wire-glow fv-wire-out" d="M 260 38 L 260 74" />' +

            '<path class="fv-wire-pulse fv-wire-in fv-wire-side" d="M 86 2 C 86 36, 214 24, 260 38" />' +
            '<path class="fv-wire-pulse fv-wire-in" d="M 260 2 L 260 38" />' +
            '<path class="fv-wire-pulse fv-wire-in fv-wire-side" d="M 434 2 C 434 36, 306 24, 260 38" />' +
            '<path class="fv-wire-pulse fv-wire-out" d="M 260 38 L 260 74" />' +

            '<circle class="fv-port-node fv-wire-side" cx="86" cy="2" r="3" />' +
            '<circle class="fv-port-node" cx="260" cy="2" r="3" />' +
            '<circle class="fv-port-node fv-wire-side" cx="434" cy="2" r="3" />' +
            '<circle class="fv-port-node" cx="260" cy="74" r="3" />' +
          '</svg>' +

          '<div class="fv-bridge">' +
            '<div class="fv-bridge-inner">' +
              '<div class="fv-core-badge">' +
                '<span class="fv-core-ring" aria-hidden="true"></span>' +
                ICONS.brandCore +
              '</div>' +
              '<div class="fv-match-pair">' +
                '<span class="fv-match-ar" lang="ar" dir="rtl"></span>' +
                '<span class="fv-match-link">' + ICONS.linkArrows + '</span>' +
                '<span class="fv-match-en"></span>' +
              '</div>' +
              '<span class="fv-match-pill"></span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        /* Tier 3: Business Rules Engine & Auditable Verdict Card */
        '<div class="fv-rules-card">' +
          '<div class="fv-rules-body">' +
            '<div class="fv-rules-head">' +
              '<span class="fv-rules-title">' + ICONS.shield + '<span class="fv-rules-title-txt"></span></span>' +
              '<span class="fv-txn-id"></span>' +
            '</div>' +
            '<ul class="fv-rule-list">' +
              [0, 1, 2].map(function (rIdx) {
                return (
                  '<li class="fv-rule-item" data-rule-idx="' + rIdx + '" data-status="pass">' +
                    '<span class="fv-rule-ico"></span>' +
                    '<span class="fv-rule-text"></span>' +
                    '<span class="fv-rule-badge"></span>' +
                  '</li>'
                );
              }).join("") +
            '</ul>' +
            '<div class="fv-verdict">' +
              '<div class="fv-verdict-main">' +
                '<span class="fv-verdict-dot" aria-hidden="true"></span>' +
                '<span class="fv-verdict-label"></span>' +
              '</div>' +
              '<span class="fv-verdict-meta"></span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '</div>' +
      '</div>';

    var stageEl = container.querySelector(".fv-stage");
    var tabButtons = Array.prototype.slice.call(container.querySelectorAll(".fv-tab"));
    var playBtn = container.querySelector(".fv-play-btn");
    var docEls = Array.prototype.slice.call(container.querySelectorAll(".fv-doc"));
    var matchArEl = container.querySelector(".fv-match-ar");
    var matchEnEl = container.querySelector(".fv-match-en");
    var matchPillEl = container.querySelector(".fv-match-pill");
    var rulesTitleEl = container.querySelector(".fv-rules-title-txt");
    var txnIdEl = container.querySelector(".fv-txn-id");
    var ruleEls = Array.prototype.slice.call(container.querySelectorAll(".fv-rule-item"));
    var verdictLabelEl = container.querySelector(".fv-verdict-label");
    var verdictMetaEl = container.querySelector(".fv-verdict-meta");

    function renderPlayButton() {
      var ui = UI_STRINGS[getLang()];
      playBtn.hidden = reduceMotion;
      playBtn.innerHTML = state.paused ? ICONS.play : ICONS.pause;
      playBtn.setAttribute("aria-label", state.paused ? ui.playLabel : ui.pauseLabel);
    }

    function populateScenarioContent() {
      var lang = getLang();
      var isAr = lang === "ar";
      var ui = UI_STRINGS[lang];
      var sc = SCENARIOS[state.scenarioIndex];

      container.setAttribute("aria-label", ui.regionLabel);
      stageEl.setAttribute("data-verdict-tone", sc.tone);
      container.querySelector(".fv-content").setAttribute("aria-labelledby", "case-example-tab-" + state.scenarioIndex);

      tabButtons.forEach(function (btn, idx) {
        var item = SCENARIOS[idx];
        btn.querySelector(".fv-tab-label").textContent = isAr ? item.tabAr : item.tabEn;
        btn.setAttribute("aria-selected", idx === state.scenarioIndex ? "true" : "false");
        btn.tabIndex = idx === state.scenarioIndex ? 0 : -1;
      });

      docEls.forEach(function (docEl, idx) {
        var d = sc.docs[idx];
        docEl.querySelector(".fv-doc-ico").innerHTML = ICONS[d.icon] || ICONS.doc;
        docEl.querySelector(".fv-doc-code-txt").textContent = d.code;
        docEl.querySelector(".fv-doc-conf").textContent = d.conf;
        docEl.querySelector(".fv-doc-ar").textContent = d.ar;
        docEl.querySelector(".fv-doc-en").textContent = d.en;

        var tokenEl = docEl.querySelector(".fv-doc-token");
        tokenEl.textContent = d.token;
        tokenEl.lang = d.isArToken ? "ar" : "en";
        tokenEl.classList.toggle("is-ar-token", Boolean(d.isArToken));
        tokenEl.classList.toggle("ltr", !d.isArToken);

        docEl.querySelector(".fv-doc-meta").textContent = isAr ? d.metaAr : d.metaEn;
        var signEl = docEl.querySelector(".fv-doc-sign");
        signEl.textContent = (d.signStatus === "ok" ? "✓ " : "! ") + (isAr ? d.signAr : d.signEn);
        signEl.className = "fv-doc-sign " + (d.signStatus === "ok" ? "is-ok" : "is-warn");
      });

      matchArEl.textContent = sc.match.ar;
      matchEnEl.textContent = sc.match.en;
      matchPillEl.textContent = isAr ? sc.match.pillAr : sc.match.pillEn;

      rulesTitleEl.textContent = ui.rulesHeader;
      txnIdEl.textContent = sc.txnId;

      ruleEls.forEach(function (rEl, idx) {
        var r = sc.rules[idx];
        rEl.setAttribute("data-status", r.status);
        rEl.querySelector(".fv-rule-ico").innerHTML = r.status === "pass" ? ICONS.check : ICONS.alert;
        rEl.querySelector(".fv-rule-text").textContent = isAr ? r.ar : r.en;
      });

      renderPlayButton();
    }

    function applyTimelineState(ms) {
      var lang = getLang();
      var isAr = lang === "ar";
      var ui = UI_STRINGS[lang];
      var sc = SCENARIOS[state.scenarioIndex];

      var phase = "scan";
      if (ms >= 6400) phase = "verdict";
      else if (ms >= 4200) phase = "rules";
      else if (ms >= 2150) phase = "match";

      state.phase = phase;
      stageEl.setAttribute("data-phase", phase);

      /* Laser active only during scan phase */
      var scanningActive = !reduceMotion && ms >= 80 && ms < 2000;
      stageEl.classList.toggle("is-scanning", scanningActive);

      /* Tier 1 document enter + scan states */
      var enterThresholds = [40, 130, 220];
      var scanThresholds = [480, 880, 1280];

      docEls.forEach(function (docEl, idx) {
        var d = sc.docs[idx];
        var entered = reduceMotion || ms >= enterThresholds[idx];
        var scanned = reduceMotion || ms >= scanThresholds[idx];
        var flaggedDoc = Boolean(d.flagDoc) && (reduceMotion || ms >= 5300);

        docEl.classList.toggle("is-entered", entered);
        docEl.classList.toggle("is-scanned", scanned && !flaggedDoc);
        docEl.classList.toggle("is-flagged-doc", flaggedDoc);
      });

      /* Tier 3 sequential business rules */
      var ruleThresholds = [4380, 4880, 5380];
      ruleEls.forEach(function (rEl, idx) {
        var r = sc.rules[idx];
        var done = reduceMotion || ms >= ruleThresholds[idx];
        rEl.classList.toggle("is-done", done);
        var badgeEl = rEl.querySelector(".fv-rule-badge");
        if (!done) {
          badgeEl.textContent = ui.queued;
        } else {
          badgeEl.textContent = r.status === "pass" ? ui.passed : ui.flagged;
        }
      });

      /* Verdict text */
      var isVerdict = reduceMotion || ms >= 6400;
      if (isVerdict) {
        verdictLabelEl.textContent = isAr ? sc.verdict.labelAr : sc.verdict.labelEn;
        verdictMetaEl.textContent = isAr ? sc.verdict.metaAr : sc.verdict.metaEn;
      } else {
        verdictLabelEl.textContent = isAr ? sc.verdict.pendingAr : sc.verdict.pendingEn;
        verdictMetaEl.textContent = sc.txnId;
      }

    }

    // Auto-rotation stops outside the viewport, in background tabs, and while paused.
    var frame = 0;
    var lastTime = 0;
    var lastTimelineMark;
    var marks = [0, 40, 80, 130, 220, 480, 880, 1280, 2000, 2150, 4200, 4380, 4880, 5300, 5380, 6400];
    function renderTimeline() {
      var mark = marks.findIndex(function (ms) { return ms > state.elapsed; });
      if (mark !== lastTimelineMark) {
        applyTimelineState(state.elapsed);
        lastTimelineMark = mark;
      }
      stageEl.style.setProperty("--fv-cycle-progress", Math.min(1, state.elapsed / CYCLE_MS).toFixed(3));
    }

    function selectScenario(index) {
      state.scenarioIndex = (index + SCENARIOS.length) % SCENARIOS.length;
      state.elapsed = state.paused || reduceMotion ? 7400 : 320;
      lastTimelineMark = undefined;
      populateScenarioContent();
      renderTimeline();
    }

    function animate(time) {
      frame = 0;
      if (lastTime) state.elapsed += Math.min(time - lastTime, 64);
      lastTime = time;
      var reading = state.hovered || document.activeElement === tabButtons[state.scenarioIndex] ||
        document.activeElement === container.querySelector(".fv-content");
      if (reading) state.elapsed = Math.min(state.elapsed, HOVER_HOLD_MS);
      if (state.elapsed >= CYCLE_MS) selectScenario(state.scenarioIndex + 1);
      else renderTimeline();
      frame = requestAnimationFrame(animate);
    }

    function syncPlayback() {
      var running = state.inView && !document.hidden && !state.paused && !reduceMotion;
      stageEl.classList.toggle("is-paused", !running);
      if (!running) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
      } else if (!frame) {
        frame = requestAnimationFrame(animate);
      }
    }

    tabButtons.forEach(function (button, index) {
      button.addEventListener("click", function () { selectScenario(index); });
      button.addEventListener("keydown", function (event) {
        var target = index;
        if (event.key === "ArrowRight") target++;
        else if (event.key === "ArrowLeft") target--;
        else if (event.key === "Home") target = 0;
        else if (event.key === "End") target = tabButtons.length - 1;
        else return;
        event.preventDefault();
        selectScenario(target);
        tabButtons[state.scenarioIndex].focus();
      });
    });

    playBtn.addEventListener("click", function () {
      state.paused = !state.paused;
      renderPlayButton();
      syncPlayback();
    });

    if (finePointer) {
      container.addEventListener("pointerenter", function () { state.hovered = true; });
      container.addEventListener("pointerleave", function () {
        state.hovered = false;
        stageEl.style.removeProperty("--fv-tilt-x");
        stageEl.style.removeProperty("--fv-tilt-y");
      });
      container.addEventListener("pointermove", function (event) {
        if (!state.inView || state.paused || reduceMotion) return;
        var rect = container.getBoundingClientRect();
        var nx = (event.clientX - rect.left) / rect.width - 0.5;
        var ny = (event.clientY - rect.top) / rect.height - 0.5;
        stageEl.style.setProperty("--fv-tilt-y", (nx * 3).toFixed(2) + "deg");
        stageEl.style.setProperty("--fv-tilt-x", (-ny * 2).toFixed(2) + "deg");
      }, { passive: true });
    }

    motionPreference.addEventListener("change", function (event) {
      reduceMotion = event.matches;
      if (reduceMotion) state.paused = true;
      selectScenario(state.scenarioIndex);
      syncPlayback();
    });
    document.addEventListener("visibilitychange", syncPlayback);

    selectScenario(0);
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        state.inView = entries[0].isIntersecting;
        syncPlayback();
      });
      observer.observe(container);
    } else {
      state.inView = true;
    }
    syncPlayback();
  }

  function init() {
    var container = document.querySelector(".case-demo-visual");
    if (container) mountHeroVisual(container);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
