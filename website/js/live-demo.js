/* FotoVerifai live demo prototype: shell
   Landing page, level bar, sample-document renderer, guided / explore / developer / presenter views,
   and the closing summary. Level 1 lives in live-demo-x.js, levels 2 and 3 in live-demo-ut.js, the data in live-demo-data.js.
   Scripted prototype: nothing is uploaded, sent or stored outside this browser tab (sessionStorage). */
(function () {
  "use strict";

  var D = window.FVD;
  var app = document.getElementById("ld-app");
  if (!D || !app) return;
  var t = D.t, isAr = D.isAr;
  var KEY = "fvLiveDemo.v1";

  /* ---------- State ---------- */
  function blank() { return { sector: "banking", guided: true, dev: false, presenter: false, email: false, uploads: 0, s: {} }; }
  function isSector(id) { return D.SECTORS.some(function (x) { return x.id === id; }); }
  var S;
  try { S = JSON.parse(sessionStorage.getItem(KEY)) || blank(); } catch (e) { S = blank(); }
  if (!isSector(S.sector)) S = blank();
  var query = new URLSearchParams(location.search);
  if (query.get("presenter") === "1") S.presenter = true;
  if (query.get("presenter") === "0") S.presenter = false;
  if (isSector(query.get("sector"))) S.sector = query.get("sector");
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  // Links such as live-demo.html?sector=banking set the sector once: keep it, then drop it from the
  // address so that reloading does not undo a sector the visitor picks afterwards.
  if (location.search) { save(); try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {} }

  function freshUi() { return { busy: null, hl: null, doc: {}, modal: null, msg: null }; }
  var ui = freshUi();

  function sec() { return D.SECTORS.filter(function (x) { return x.id === S.sector; })[0]; }
  function st(m) {
    var all = S.s[S.sector] || (S.s[S.sector] = {});
    if (!all[m]) {
      all[m] = m === "x" ? { tab: 0, max: 0, read: {}, asked: [], tpl: { slots: [null, null, null], names: {}, tested: false, saved: false }, uploaded: false }
        : m === "u" ? { tab: 0, max: 0, sorted: false, thr: 80, res: {}, exported: false }
        : { tab: 0, max: 0, ran: false, rules: {}, applied: false, final: null };
    }
    return all[m];
  }
  function docBy(id, sector) { return (sector || sec()).docs.filter(function (d) { return d.id === id; })[0]; }
  function fieldBy(doc, k) { return doc.fields.filter(function (f) { return f.k === k; })[0]; }

  /* ---------- Small helpers ---------- */
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  // Counted nouns: "3 fields" in English, "الحقول: 3" in Arabic (avoids Arabic number agreement).
  function cnt(n, one, many, ar) { return isAr ? ar + ": " + n : n + " " + (n === 1 ? one : many); }
  function confChip(c, thr) { return '<span class="ld-conf' + (c < (thr || 80) ? " low" : "") + ' ltr">' + c.toFixed(1) + "%</span>"; }
  function ico(name) {
    var p = {
      check: '<path d="M5 12l5 5L20 7"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
      doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
      stack: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
      pencil: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/>', download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', upload: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',
      camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13 5l-2 14"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
      undo: '<path d="M4 9h10a5 5 0 0 1 0 10H8"/><path d="M8 5L4 9l4 4"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
    }[name];
    return '<svg class="ld-ico ld-ico-' + name + '" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
  }
  function download(name, mime, text) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + text], { type: mime + ";charset=utf-8" }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function csv(rows) { return rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n"); }
  function jsonHtml(obj) {
    return esc(JSON.stringify(obj, null, 2))
      .replace(/(&quot;(?:[^&]|&(?!quot;))*?&quot;)(\s*:)?/g, function (m, s, colon) { return '<span class="' + (colon ? "k" : "s") + '">' + s + "</span>" + (colon || ""); })
      .replace(/(<\/span>: )(true|false|null)(?=,?(?:\n|$))/g, '$1<span class="b">$2</span>')
      .replace(/(<\/span>: )(-?\d+(?:\.\d+)?)(?=,?(?:\n|$))/g, '$1<span class="n">$2</span>');
  }
  // A short scripted wait: shows a working state, then runs fn and redraws.
  var timer;
  function busy(name, ms, fn) {
    ui.busy = name; render();
    clearTimeout(timer);
    timer = setTimeout(function () { ui.busy = null; fn(); save(); render(); }, ms);
  }

  /* ---------- The three modes ---------- */
  var BEAT = { run: t("Run a sample", "شغّل عيّنة"), change: t("Change one thing", "غيّر شيئًا واحدًا"), tryit: t("Try it yourself", "جرّب بنفسك") };
  var MODES = {
    x: { n: 1, key: "x", plan: t("Information Extraction", "استخراج المعلومات"), name: t("Read a document", "قراءة مستند"),
         short: t("Extraction", "الاستخراج"), icon: "doc",
         what: t("One document becomes structured fields, ready for your forms and systems.", "يتحوّل المستند الواحد إلى حقول منظمة جاهزة لنماذجك وأنظمتك."),
         tabs: [[BEAT.run, t("Read a sample", "قراءة عيّنة")], [BEAT.change, t("Describe a field", "وصف حقل")], [BEAT.tryit, t("Build a template", "إنشاء قالب")], [BEAT.tryit, t("Upload your own", "رفع مستندك")]] },
    u: { n: 2, key: "u", plan: t("Document Understanding", "فهم المستندات"), name: t("Check a set of documents", "فحص مجموعة مستندات"),
         short: t("Understanding", "الفهم"), icon: "stack", badge: t("Most common", "الأكثر شيوعًا"),
         what: t("One mixed scan is split, classified and checked, and only the problems reach a reviewer.", "يُفصل الملف الممسوح المختلط ويُصنَّف ويُفحص، ولا يصل إلى المراجِع إلا ما يحتاج إلى نظر."),
         tabs: [[BEAT.run, t("Sort and check", "الفرز والفحص")], [BEAT.change, t("Set the review threshold", "ضبط حد المراجعة")], [BEAT.tryit, t("Review the problems", "مراجعة الملاحظات")], [BEAT.tryit, t("Export the record", "تصدير السجل")]] },
    t: { n: 3, key: "t", plan: t("Transaction Processing & Audit", "معالجة المعاملات والتدقيق"), name: t("Verify a transaction", "التحقق من معاملة"),
         short: t("Transaction", "المعاملة"), icon: "shield", badge: t("Flagship", "الباقة الرئيسية"),
         what: t("A complete case is checked against your rules and gets a decision you can audit.", "تُفحص الحالة الكاملة وفق قواعدك وتحصل على قرار قابل للتدقيق."),
         tabs: [[BEAT.run, t("Verify the transaction", "التحقق من المعاملة")], [BEAT.change, t("Change a rule", "تغيير قاعدة")], [BEAT.tryit, t("Decide and audit", "القرار والتدقيق")]] }
  };
  var ORDER = ["x", "u", "t"];

  /* ---------- Sample documents, drawn as paper (always left-to-right, like the real ones) ---------- */
  function val(doc, f, o) {
    var fresh = o.fresh && doc.fresh && doc.fresh[f.k];
    var txt = fresh ? fresh[1] : (f.raw || f.v);
    var html = esc(txt);
    if (f.smudge != null && !fresh) html = esc(txt.slice(0, f.smudge)) + '<span class="pp-smudge">' + esc(txt.charAt(f.smudge)) + "</span>" + esc(txt.slice(f.smudge + 1));
    return '<span class="pp-v' + (f.hw ? " pp-hw" : "") + (f.rtl ? " ar" : "") + '" data-f="' + f.k + '"' + (f.rtl ? ' dir="rtl"' : "") + ">" + html + "</span>";
  }
  function tokens(doc, text, o) {
    return esc(text).replace(/\{(\w+)\}/g, function (m, k) { var f = fieldBy(doc, k); return f ? val(doc, f, o) : m; });
  }
  function signRow(doc) {
    var sigs = (doc.sign || []).map(function (s) {
      return '<div class="pp-sig' + (s.name ? "" : " is-empty") + '" data-f="' + s.k + '">' + (s.name ? "<i>" + esc(s.name) + "</i>" : '<i class="none">&nbsp;</i>') + "<small>" + esc(s.label) + "</small></div>";
    }).join("");
    var stamp = doc.stamp === "ok" ? '<div class="pp-stamp" data-f="stamp">STAMP</div>'
      : doc.stamp === "missing" ? '<div class="pp-stamp is-empty" data-f="stamp">' + (doc.stampLabel || "COMPANY<br>STAMP") + "</div>" : "";
    return sigs || stamp ? '<div class="pp-sign">' + sigs + stamp + "</div>" : "";
  }
  function formRow(doc, f, o) {
    var ar = (doc.arLabels && doc.arLabels[f.k]) || f.arl;
    if (doc.arOnly) return '<div class="pp-row pp-row-ar"><b>' + val(doc, f, o) + '</b><span class="ar">' + ar + "</span></div>";
    return '<div class="pp-row"><span>' + esc(f.en) + "</span><b>" + val(doc, f, o) + '</b><span class="ar">' + ar + "</span></div>";
  }
  function tableHtml(doc) {
    var tb = doc.table;
    return '<table class="pp-table' + (tb.rtl ? " ar" : "") + '"' + (tb.rtl ? ' dir="rtl"' : "") + "><thead><tr>" + tb.head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
      tb.rows.map(function (r) { return "<tr" + (r[3] ? ' data-f="' + r[3] + '"' : "") + ">" + r.slice(0, 3).map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
  }
  function paper(doc, o) {
    o = o || {};
    var h = doc.head, body = "";
    var ribbon = o.fresh && doc.fresh ? '<span class="pp-ribbon">' + t("Replaced copy", "نسخة بديلة") + "</span>" : "";
    var printed = doc.fields.filter(function (f) { return !f.off && !f.ask; });

    if (doc.layout === "id" || doc.layout === "passport") {
      var rows = printed.map(function (f) {
        var lab = f.k === "name_ar" ? '<span class="ar">الاسم</span>' : "<span>" + esc(f.en.replace(" (English)", "")) + "</span>";
        return '<div class="pp-idrow">' + lab + "<b>" + val(doc, f, o) + "</b></div>";
      }).join("");
      body = '<div class="pp-idhead"><div><b>' + h.title + "</b><small>" + h.sub + '</small></div><div class="ar"><b>' + h.ar + "</b>" + (h.arSub ? "<small>" + h.arSub + "</small>" : "") + "</div></div>" +
        '<div class="pp-idbody"><div class="pp-idrows">' + (doc.layout === "id" ? '<span class="pp-chip"></span>' : "") + rows + '</div><div class="pp-photo"></div></div>' +
        (doc.mrz ? '<div class="pp-mrz">' + doc.mrz.map(esc).join("<br>") + "</div>" : "") +
        (doc.sign ? '<div class="pp-idfoot"><small>' + esc(doc.sign[0].label) + '</small><i data-f="' + doc.sign[0].k + '">' + esc(doc.sign[0].name) + "</i></div>" : "");
      return '<div class="pp pp-card pp-' + doc.layout + '" data-doc="' + doc.id + '"><div class="pp-wm">SPECIMEN</div>' + ribbon + body + "</div>";
    }

    if (doc.layout === "letter") {
      body = '<div class="pp-lh">' + (h.logo ? '<span class="pp-logo">' + h.logo + "</span>" : "") + "<div><b>" + h.title + "</b><small>" + h.sub + "</small></div>" + (h.ar ? '<div class="ar">' + h.ar + "</div>" : "") + "</div>" +
        (doc.meta ? '<div class="pp-meta"><span>' + tokens(doc, doc.meta[0], o) + "</span><span>" + tokens(doc, doc.meta[1], o) + "</span></div>" : "") +
        (doc.heading ? "<h5>" + doc.heading + "</h5>" : "") +
        doc.body.map(function (p) { return "<p>" + tokens(doc, p, o) + "</p>"; }).join("") + signRow(doc);
      return '<div class="pp pp-a4" data-doc="' + doc.id + '"><div class="pp-wm">SAMPLE</div>' + ribbon + body + "</div>";
    }

    // Form: label, value, Arabic label; optional sections, table and free-text terms.
    var rowsHtml;
    if (doc.sections) {
      rowsHtml = doc.sections.map(function (s) {
        return '<div class="pp-bar"><span>' + s.en + '</span><span class="ar">' + s.ar + "</span></div>" + s.keys.map(function (k) { return formRow(doc, fieldBy(doc, k), o); }).join("");
      }).join("");
    } else {
      rowsHtml = printed.map(function (f) {
        return formRow(doc, f, o) + (doc.table && doc.tableAfter === f.k ? tableHtml(doc) : "");
      }).join("") + (doc.table && !doc.tableAfter ? tableHtml(doc) : "");
    }
    body = '<div class="pp-fh"><div><b>' + h.title + "</b><small" + (h.subAr ? ' class="ar" dir="rtl"' : "") + ">" + h.sub + '</small></div><div class="ar">' + (h.ar || "") + "</div></div>" + rowsHtml +
      (doc.terms ? '<div class="pp-bar"><span>' + doc.terms.en + '</span><span class="ar">' + doc.terms.ar + '</span></div><p class="pp-terms">' + tokens(doc, doc.terms.text, o) + "</p>" : "") + signRow(doc);
    return '<div class="pp pp-a4" data-doc="' + doc.id + '"><div class="pp-wm">SAMPLE</div>' + ribbon + body + "</div>";
  }

  // Document viewer: tabs for the documents of the packet and the selected paper.
  function viewer(m, docs, o) {
    o = o || {};
    var cur = docs.filter(function (d) { return d.id === ui.doc[m]; })[0] || docs[0];
    var tabs = docs.length > 1 ? '<div class="ld-doctabs" role="tablist">' + docs.map(function (d) {
      return '<button type="button" role="tab" class="ld-doctab" aria-selected="' + (d === cur) + '" data-a="doc" data-m="' + m + '" data-doc="' + d.id + '">' + d.label + (o.dot && o.dot(d) ? '<span class="dot" aria-hidden="true"></span>' : "") + "</button>";
    }).join("") + "</div>" : "";
    return '<div class="ld-viewer">' + tabs +
      '<div class="ld-paperwrap">' + (o.scan ? '<div class="ld-scanline"></div>' : "") + (o.paper ? o.paper(cur) : paper(cur, o)) + "</div>" +
      '<div class="ld-filecap ltr">▤ ' + esc(o.file || cur.file) + (o.file ? "" : " · " + (cur.pages === 1 ? t("1 page", "صفحة واحدة") : t(cur.pages + " pages, shown as one", cur.pages + " صفحات معروضة مجتمعة"))) + "</div></div>";
  }
  function setHl(doc, f, m) { ui.hl = f ? { doc: doc, f: f } : null; if (m && doc) ui.doc[m] = doc; }
  function applyHl() {
    app.querySelectorAll(".pp [data-f].hl").forEach(function (el) { el.classList.remove("hl"); });
    if (!ui.hl) return;
    var first = null;
    app.querySelectorAll('.pp[data-doc="' + ui.hl.doc + '"] [data-f="' + ui.hl.f + '"]').forEach(function (el) { el.classList.add("hl"); first = first || el; });
    if (first && ui.hlScroll) {
      var wrap = first.closest(".ld-paperwrap");
      if (wrap) wrap.scrollTop = Math.max(first.getBoundingClientRect().top - wrap.getBoundingClientRect().top + wrap.scrollTop - 90, 0);
      ui.hlScroll = false;
    }
  }

  /* ---------- Level bar (always visible) ---------- */
  function switchHtml(key, on, label, icon) {
    return '<button type="button" class="ld-switch" role="switch" aria-checked="' + on + '" data-a="toggle" data-k="' + key + '">' + (icon ? ico(icon) : "") + "<span>" + label + '</span><i aria-hidden="true"></i></button>';
  }
  function barHtml(r) {
    var levels = ORDER.map(function (k, i) {
      var m = MODES[k], done = levelDone(k);
      return (i ? '<span class="ld-level-arrow" aria-hidden="true">' + (isAr ? "←" : "→") + "</span>" : "") +
        '<a class="ld-level' + (r === k ? " is-on" : "") + (done ? " is-done" : "") + '" href="#/' + k + '"' + (r === k ? ' aria-current="step"' : "") + ">" +
        '<span class="n">' + (done ? ico("check") : m.n) + "</span><span><b>" + m.short + "</b><small>" + m.name + "</small></span></a>";
    }).join("");
    return '<div class="container ld-bar-in">' +
      '<a class="ld-home" href="#/" aria-label="' + t("Demo start", "بداية العرض") + '">' + t("Live demo", "العرض التفاعلي") + "</a>" +
      '<nav class="ld-levels" aria-label="' + t("Levels", "المستويات") + '">' + levels + "</nav>" +
      '<div class="ld-controls">' +
        '<label class="ld-sector"><span class="sr-only">' + t("Sector", "القطاع") + '</span><select data-i="sector">' + D.SECTORS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === S.sector ? " selected" : "") + ">" + x.label + "</option>"; }).join("") + "</select></label>" +
        switchHtml("guided", S.guided, t("Guided tour", "جولة إرشادية")) +
        switchHtml("dev", S.dev, t("Developer view", "عرض المطوّرين"), "code") +
        (S.presenter ? '<span class="ld-presenter">' + t("Presenter mode", "وضع العرض التقديمي") + ' <button type="button" data-a="presenter-off" aria-label="' + t("Leave presenter mode", "إنهاء وضع العرض التقديمي") + '">×</button></span>' : "") +
      "</div></div>";
  }
  function levelDone(k) { var all = S.s[S.sector]; return !!(all && all[k] && all[k].max >= MODES[k].tabs.length); }

  /* ---------- Landing ---------- */
  function landing() {
    var s = sec();
    var sectors = D.SECTORS.map(function (x) {
      return '<button type="button" class="ld-sectile' + (x.id === S.sector ? " is-on" : "") + '" data-a="sector" data-id="' + x.id + '" aria-pressed="' + (x.id === S.sector) + '">' +
        "<b>" + x.label + "</b><small>" + x.tx.label + "</small></button>";
    }).join("") + D.LATER.map(function (x) {
      return '<span class="ld-sectile is-later"><b>' + x.label + "</b><small>" + x.tx + '</small><em>' + t("Coming next", "قريبًا") + "</em></span>";
    }).join("");
    var doors = ORDER.map(function (k) {
      var m = MODES[k];
      return '<a class="ld-door" href="#/' + k + '">' +
        '<div class="ld-door-top"><span class="ld-door-n">' + t("Level ", "المستوى ") + m.n + "</span>" + (m.badge ? '<span class="ld-badge">' + m.badge + "</span>" : "") + "</div>" +
        '<span class="ld-door-ico">' + ico(m.icon) + "</span>" +
        "<h3>" + m.name + '</h3><p class="ld-door-plan">' + m.plan + "</p>" +
        '<p class="ld-door-line">' + s.line[k] + "</p>" +
        '<span class="ld-door-go">' + t("About 2 minutes", "نحو دقيقتين") + " " + ico("arrow") + "</span></a>";
    }).join("");
    return '<section class="ld-hero ld-dark"><div class="container">' +
        '<span class="ld-eyebrow">' + t("Live demo · Prototype", "العرض التفاعلي · نموذج أولي") + "</span>" +
        '<h1 class="display">' + t('See it work on a <span class="accent">real transaction.</span>', 'شاهد النظام يعمل على <span class="accent">معاملة حقيقية.</span>') + "</h1>" +
        '<p class="lead">' + t("Pick your sector, then read one document, check a whole file, or verify a complete transaction. No sign-up. Every step starts filled in, so you only click.",
                                "اختر قطاعك، ثم اقرأ مستندًا واحدًا، أو افحص ملفًا كاملًا، أو تحقق من معاملة كاملة. دون تسجيل، وكل خطوة جاهزة مسبقًا، فما عليك إلا النقر.") + "</p>" +
        '<div class="ld-pick"><span class="ld-pick-label">' + t("1. Choose a sector", "1. اختر القطاع") + '</span><div class="ld-sectiles">' + sectors + "</div></div>" +
        '<div class="ld-hero-cta"><button type="button" class="btn btn-primary" data-a="tour">' + t("Take the guided tour", "ابدأ الجولة الإرشادية") + " " + ico("arrow") + "</button>" +
          '<span class="ld-hero-note">' + t("About 6 minutes: the same " + s.tx.label.toLowerCase() + " file climbs all three levels.", "نحو 6 دقائق: ملف «" + s.tx.label + "» نفسه يمرّ بالمستويات الثلاثة.") + "</span></div>" +
      "</div></section>" +
      '<section class="ld-doors-sec"><div class="container">' +
        '<div class="ld-sechead"><h2 class="h3">' + t("2. Or open one level", "2. أو افتح مستوى واحدًا") + "</h2><p>" +
          t("Each level follows the same three beats: run a sample, change one thing, try it yourself.", "يتبع كل مستوى الخطوات الثلاث نفسها: شغّل عيّنة، غيّر شيئًا واحدًا، ثم جرّب بنفسك.") + "</p></div>" +
        '<div class="ld-doors">' + doors + "</div>" +
        '<p class="ld-fine">' + t("Prototype with fictional sample documents. Results are scripted to show the experience; no engine is connected and nothing leaves your browser.",
                                   "نموذج أولي بمستندات نموذجية افتراضية. النتائج مُعدّة مسبقًا لعرض التجربة، ولا يوجد محرّك متصل، ولا يغادر أي شيء متصفحك.") + "</p>" +
      "</div></section>";
  }

  /* ---------- A mode: header, steps, stage, footer ---------- */
  function unlocked(m, i) { return !S.guided || S.presenter || i <= st(m).max; }
  function modeView(k) {
    var m = MODES[k], s = sec(), state = st(k), A = D.A;
    var tabCount = m.tabs.length, tab = Math.min(state.tab, tabCount);
    var atEnd = tab === tabCount;
    var steps = m.tabs.map(function (x, i) {
      var cls = i === tab ? " is-on" : i < state.max ? " is-done" : "";
      var locked = !unlocked(k, i);
      return '<li><button type="button" class="ld-step' + cls + (locked ? " is-locked" : "") + '" data-a="tab" data-n="' + i + '"' + (locked ? " disabled" : "") + (i === tab ? ' aria-current="step"' : "") + ">" +
        '<span class="n">' + (locked ? ico("lock") : i < state.max && i !== tab ? ico("check") : i + 1) + "</span><span><small>" + x[0] + "</small><b>" + x[1] + "</b></span></button></li>";
    }).join("") +
      '<li><button type="button" class="ld-step ld-step-end' + (atEnd ? " is-on" : "") + (unlocked(k, tabCount) ? "" : " is-locked") + '" data-a="tab" data-n="' + tabCount + '"' + (unlocked(k, tabCount) ? "" : " disabled") + ">" +
        '<span class="n">' + ico("flag") + "</span><span><small>" + t("Then", "ثم") + "</small><b>" + (k === "t" ? t("Your summary", "ملخّصك") : t("Next level", "المستوى التالي")) + "</b></span></button></li>";

    var body = atEnd ? A.end[k]() : A.views[k][tab]();
    var done = atEnd || A.req[k][tab]();
    var nextLabel = atEnd ? "" : tab === tabCount - 1 ? (k === "t" ? t("Finish", "إنهاء") : t("Finish this level", "إنهاء هذا المستوى")) : t("Next: ", "التالي: ") + m.tabs[tab + 1][1];
    var foot = atEnd ? "" : '<div class="ld-foot">' +
      (tab > 0 ? '<button type="button" class="btn btn-ghost btn-sm" data-a="tab" data-n="' + (tab - 1) + '">' + t("Back", "السابق") + "</button>" : "<span></span>") +
      '<span class="ld-foot-hint">' + (done ? "" : A.hint[k][tab]) + "</span>" +
      '<button type="button" class="btn btn-primary btn-sm" data-a="next"' + (done || !S.guided || S.presenter ? "" : " disabled") + ">" + nextLabel + " " + ico("arrow") + "</button></div>";

    return '<section class="ld-mode"><div class="container">' +
      '<div class="ld-mode-head"><div><span class="ld-eyebrow">' + t("Level ", "المستوى ") + m.n + " · " + m.plan + "</span><h1>" + m.name + "</h1></div>" +
        '<p><b>' + s.label + " · " + s.tx.label + ".</b> " + s.line[k] + "</p></div>" +
      '<ol class="ld-steps">' + steps + "</ol>" +
      '<div class="ld-stage" data-mode="' + k + '" data-tab="' + tab + '">' + body + "</div>" + foot +
      (S.dev && !atEnd ? devPanel(k, tab) : "") +
      "</div></section>";
  }
  function devPanel(k, tab) {
    var p = D.A.dev[k](tab);
    if (!p) return "";
    return '<div class="ld-dev ld-dark"><div class="ld-dev-head">' + ico("code") + "<b>" + t("Developer view", "عرض المطوّرين") + "</b><span>" +
      t("The same step through the API. Illustrative request and response, not the published reference.", "الخطوة نفسها عبر واجهة برمجة التطبيقات. طلب واستجابة توضيحيان، وليسا المرجع المنشور.") + "</span></div>" +
      '<div class="ld-dev-body"><div><h6>' + t("Request", "الطلب") + '</h6><pre class="json">' + esc(p.req) + "</pre></div>" +
      "<div><h6>" + t("Response", "الاستجابة") + '</h6><pre class="json">' + jsonHtml(p.res) + "</pre></div></div></div>";
  }

  /* ---------- Closing summary ---------- */
  function summary() {
    var s = sec(), A = D.A;
    var cols = ORDER.map(function (k) {
      var m = MODES[k], state = st(k);
      var items = A.did[k]().map(function (x) {
        return '<li class="' + (x[1] ? "yes" : "no") + '">' + (x[1] ? ico("check") : '<span class="dash">–</span>') + "<span>" + x[0] + "</span></li>";
      }).join("");
      return '<div class="ld-sumcol"><span class="ld-eyebrow">' + t("Level ", "المستوى ") + m.n + "</span><h3>" + m.plan + '</h3><ul class="ld-did">' + items + "</ul>" +
        '<a class="link-arrow" href="#/' + k + '">' + (state.max ? t("Open again", "افتح مرة أخرى") : t("Try this level", "جرّب هذا المستوى")) + " " + (isAr ? "←" : "→") + "</a></div>";
    }).join("");
    return '<section class="ld-hero ld-dark ld-sumhero"><div class="container">' +
        '<span class="ld-eyebrow">' + s.label + " · " + s.tx.label + "</span>" +
        '<h1 class="display">' + t('That was your file, <span class="accent">from pages to a decision.</span>', 'هكذا انتقل ملفك <span class="accent">من صفحات إلى قرار.</span>') + "</h1>" +
        '<p class="lead">' + t("Here is what you tried, and the plan that covers each part.", "هذا ما جرّبته، والباقة التي تغطي كل جزء منه.") + "</p>" +
      "</div></section>" +
      '<section class="ld-doors-sec"><div class="container">' +
        '<div class="ld-sum">' + cols + "</div>" +
        '<div class="cta-band ld-cta"><div><h2>' + t("See it on your own documents", "شاهده على مستنداتك") + "</h2><p>" +
          t("Book a 30-minute walkthrough. We will run your document types and your rules, starting from " + s.label.toLowerCase() + ".", "احجز جولة تعريفية مدتها 30 دقيقة نشغّل فيها أنواع مستنداتك وقواعدك، بدءًا من قطاع " + s.label + ".") + "</p></div>" +
          '<div class="ld-cta-btns"><a class="btn btn-green" href="request-demo.html?sector=' + encodeURIComponent(s.requestSector) + '">' + t("Request a demo", "اطلب عرضًا توضيحيًا") + "</a>" +
          '<a class="btn btn-ghost" href="pricing.html">' + t("See plans and pricing", "الباقات والأسعار") + "</a></div></div>" +
        '<div class="ld-sum-actions"><button type="button" class="btn btn-ghost btn-sm" data-a="restart">' + ico("undo") + " " + t("Start again", "ابدأ من جديد") + "</button>" +
          '<a class="btn btn-ghost btn-sm" href="#/">' + t("Try another sector", "جرّب قطاعًا آخر") + "</a></div>" +
      "</div></section>";
  }

  /* ---------- Modal (document preview) ---------- */
  function modalHtml() {
    if (!ui.modal) return "";
    return '<div class="ld-modal" data-a="modal-close"><div class="ld-modal-box" role="dialog" aria-modal="true" aria-label="' + esc(ui.modal.title) + '">' +
      '<div class="ld-modal-head"><b>' + ui.modal.title + '</b><button type="button" class="ld-x" data-a="modal-close" aria-label="' + t("Close", "إغلاق") + '">×</button></div>' +
      '<div class="ld-modal-body">' + ui.modal.html + "</div></div></div>";
  }

  /* ---------- Render ---------- */
  var bar = document.getElementById("ld-bar"), view = document.getElementById("ld-view");
  function route() { var h = location.hash.replace(/^#\/?/, ""); return { x: 1, u: 1, t: 1, done: 1 }[h] ? h : ""; }
  function render() {
    var r = route();
    bar.innerHTML = barHtml(r);
    view.innerHTML = (r === "" ? landing() : r === "done" ? summary() : modeView(r)) + modalHtml();
    app.setAttribute("data-route", r || "home");
    applyHl();
    if (ui.refocus) { var f = app.querySelector(ui.refocus); if (f) f.focus({ preventScroll: true }); ui.refocus = null; }
    ui.just = false;
    if (D.A.after) D.A.after(r);
  }
  function go(r) {
    if (route() === r) { ui = freshUi(); render(); window.scrollTo(0, 0); }
    else location.hash = "#/" + r;
  }
  window.addEventListener("hashchange", function () { ui = freshUi(); clearTimeout(timer); render(); window.scrollTo(0, 0); });

  // Bring the step tabs back to the top of the window, just under the header and the level bar.
  function toStage() {
    var steps = app.querySelector(".ld-steps");
    if (steps) window.scrollTo(0, window.scrollY + steps.getBoundingClientRect().top - 150);
  }

  /* ---------- Actions shared by every screen ---------- */
  var act = {
    sector: function (el) { S.sector = el.dataset.id; ui = freshUi(); },
    tour: function () { S.guided = true; save(); go("x"); return false; },
    toggle: function (el) { var k = el.dataset.k; S[k] = !S[k]; },
    "presenter-off": function () { S.presenter = false; },
    restart: function () { var keep = { sector: S.sector, presenter: S.presenter }; S = blank(); S.sector = keep.sector; S.presenter = keep.presenter; save(); go(""); return false; },
    tab: function (el) {
      var r = route(), n = +el.dataset.n;
      if (!unlocked(r, n)) return false;
      if (r === "t" && n >= MODES.t.tabs.length) { go("done"); return false; }
      st(r).tab = n; ui = freshUi(); save(); render();
      var steps = app.querySelector(".ld-steps"); if (steps && steps.getBoundingClientRect().top < 80) toStage();
      return false;
    },
    next: function () {
      var r = route(), state = st(r);
      state.max = Math.max(state.max, state.tab + 1);
      if (r === "t" && state.tab + 1 >= MODES.t.tabs.length) { save(); go("done"); return false; }
      state.tab += 1; ui = freshUi(); save(); render();
      toStage();
      return false;
    },
    level: function (el) { go(el.dataset.to); return false; },
    doc: function (el) { ui.doc[el.dataset.m] = el.dataset.doc; ui.hl = null; },
    "modal-close": function (el, e) { if (e.target !== el && !e.target.closest(".ld-x")) return false; ui.modal = null; },
    peek: function (el) {
      var d = docBy(el.dataset.doc);
      ui.modal = { title: d.label + " · " + d.file, html: '<div class="ld-paperwrap">' + paper(d, {}) + "</div>" };
    }
  };
  var input = {
    sector: function (el) { S.sector = el.value; ui = freshUi(); save(); render(); }
  };

  app.addEventListener("click", function (e) {
    var el = e.target.closest("[data-a]");
    if (!el || el.disabled) return;
    var fn = act[el.dataset.a];
    if (!fn) return;
    if (fn(el, e) === false) return;       // the action already redrew, or chose not to
    save(); render();
  });
  app.addEventListener("input", function (e) {
    var el = e.target.closest("[data-i]");
    if (el && input[el.dataset.i] && el.tagName !== "SELECT" && el.type !== "file") input[el.dataset.i](el, e);
  });
  app.addEventListener("change", function (e) {
    var el = e.target.closest("[data-i]");
    if (!el || !input[el.dataset.i]) return;
    if (el.tagName === "SELECT" || el.type === "file") input[el.dataset.i](el, e);
    else if (el.type === "range") { ui.refocus = '[data-i="' + el.dataset.i + '"]'; save(); render(); }
  });
  app.addEventListener("submit", function (e) {
    var f = e.target.closest("[data-submit]");
    if (!f) return;
    e.preventDefault();
    if (act[f.dataset.submit](f, e) === false) return;
    save(); render();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && ui.modal) { ui.modal = null; render(); } });

  // Keep the language switch in the site header on the same screen of the demo.
  function syncLang() { var a = document.querySelector("#site-header .lang-switch"); if (a) a.href = a.href.split("#")[0] + location.hash; }
  window.addEventListener("hashchange", syncLang);

  /* ---------- Shared with live-demo-x.js and live-demo-ut.js ---------- */
  D.A = {
    get ui() { return ui; }, state: function () { return S; }, st: st, sec: sec, docBy: docBy, fieldBy: fieldBy,
    t: t, isAr: isAr, esc: esc, num: num, cnt: cnt, confChip: confChip, ico: ico, download: download, csv: csv, jsonHtml: jsonHtml,
    busy: busy, paper: paper, viewer: viewer, setHl: setHl, MODES: MODES, ORDER: ORDER, go: go, save: save, render: render,
    toStage: toStage, act: act, input: input, views: {}, end: {}, req: {}, hint: {}, dev: {}, did: {},
    resetUi: function () { ui = freshUi(); return ui; },
    // Called by the last script once every mode is registered.
    start: function () { render(); syncLang(); }
  };
})();
