/* FotoVerifai live demo prototype: level 1, Information Extraction
   Four steps: read a sample document, describe a field in plain language, build a 3-field template,
   upload your own document. Scripted: uploaded files are previewed in the browser and never read or sent. */
(function () {
  "use strict";

  var D = window.FVD, A = D && D.A;
  if (!A) return;
  var t = A.t, isAr = A.isAr, esc = A.esc, ico = A.ico, cnt = A.cnt;
  var T = D.TEMPLATE;
  function st() { return A.st("x"); }
  function arrow() { return isAr ? "←" : "→"; }

  /* ---------- Pieces shared with the other levels ---------- */
  var H = A.h = {
    grid: function (left, right, cls) { return '<div class="ld-grid' + (cls ? " " + cls : "") + '"><div class="ld-left">' + left + '</div><div class="ld-right">' + right + "</div></div>"; },
    phead: function (title, text, extra) { return '<div class="ld-phead"><h2>' + title + "</h2>" + (text ? "<p>" + text + "</p>" : "") + (extra || "") + "</div>"; },
    chips: function (list) { return '<div class="ld-chips">' + list.map(function (c) { return '<span class="ld-chip ' + (c[1] || "") + '">' + c[0] + "</span>"; }).join("") + "</div>"; },
    note: function (text, kind) { return '<p class="ld-note' + (kind ? " " + kind : "") + '">' + text + "</p>"; },
    proto: function (text) { return '<p class="ld-note proto"><b>' + t("Prototype", "نموذج أولي") + "</b> " + text + "</p>"; },
    skeleton: function (n) { var s = ""; for (var i = 0; i < n; i++) s += '<div style="width:' + [92, 70, 84, 60, 76, 88][i % 6] + '%"></div>'; return '<div class="demo-loading">' + s + "</div>"; },
    shown: function (f) { return f.read || f.v; },
    // One extracted value: label, value, confidence. Clicking it highlights the value on the paper.
    frow: function (m, doc, f, value, i, on, thr) {
      return '<button type="button" class="ld-frow' + (on ? " is-on" : "") + '" data-a="hl" data-m="' + m + '" data-doc="' + doc.id + '" data-f="' + f.k + '" style="animation-delay:' + i * 45 + 'ms">' +
        '<span class="k">' + f.label + '</span><span class="v ' + (f.rtl ? "ar" : "ltr") + '"' + (f.rtl ? ' dir="rtl"' : "") + ">" + esc(value) + "</span>" + A.confChip(f.c, thr) + "</button>";
    },
    fhead: function () { return '<div class="ld-fhead"><span>' + t("Field", "الحقل") + "</span><span>" + t("Value", "القيمة") + "</span><span>" + t("Confidence", "الثقة") + "</span></div>"; },
    endCard: function (o) {
      return '<div class="ld-end"><div class="ld-end-head"><span class="ld-eyebrow">' + o.eyebrow + "</span><h2>" + o.title + "</h2><p>" + o.text + "</p></div>" +
        '<div class="ld-end-cols"><div class="ld-end-col"><h3>' + o.usedTitle + "</h3><ul>" + o.used.map(function (x) { return "<li>" + ico("check") + "<span>" + x + "</span></li>"; }).join("") + "</ul></div>" +
        '<div class="ld-end-col is-next"><h3>' + o.nextTitle + "</h3><ul>" + o.next.map(function (x) { return "<li>" + ico("arrow") + "<span>" + x + "</span></li>"; }).join("") + "</ul></div></div>" +
        '<div class="ld-end-cta"><button type="button" class="btn btn-primary" data-a="level" data-to="' + o.to + '">' + o.cta + " " + ico("arrow") + "</button>" +
        '<a class="link-arrow" href="pricing.html">' + t("See plans and pricing", "الباقات والأسعار") + " " + arrow() + "</a></div></div>";
    }
  };

  A.act.hl = function (el) { A.setHl(el.dataset.doc, el.dataset.f, el.dataset.m); A.ui.hlScroll = true; };

  function standard(doc) { return doc.fields.filter(function (f) { return !f.ask; }); }
  function avg(fields) { return fields.reduce(function (a, f) { return a + f.c; }, 0) / fields.length; }
  function isHl(doc, f) { var h = A.ui.hl; return !!h && h.doc === doc.id && h.f === f.k; }

  function resultPanel(m, doc, withDownloads) {
    var fields = standard(doc);
    return H.phead(doc.label, null, H.chips([
        [t("Recognised as ", "صُنّف على أنه: ") + doc.label + " · " + doc.conf.toFixed(1) + "%", "ok"],
        [cnt(fields.length, "field", "fields", "الحقول")],
        [t("Average confidence ", "متوسط الثقة ") + avg(fields).toFixed(1) + "%"]
      ])) +
      '<div class="ld-fields' + (A.ui.just ? " is-fresh" : "") + '">' + H.fhead() + fields.map(function (f, i) { return H.frow(m, doc, f, H.shown(f), i, isHl(doc, f)); }).join("") + "</div>" +
      '<p class="ld-tip">' + t("Click any value to see where it was read on the document.", "انقر على أي قيمة لترى موضع قراءتها في المستند.") + "</p>" +
      (withDownloads ? '<div class="ld-actions"><button type="button" class="btn btn-ghost btn-sm" data-a="dl-x" data-fmt="json">' + ico("download") + " JSON</button>" +
        '<button type="button" class="btn btn-ghost btn-sm" data-a="dl-x" data-fmt="csv">' + ico("download") + " " + t("CSV for Excel", "CSV لبرنامج Excel") + "</button></div>" : "");
  }

  /* ================= Step 1: read a sample ================= */
  function curDoc() { var s = A.sec(); return A.docBy(A.ui.doc.x) || s.docs[0]; }
  function x0() {
    var s = A.sec(), state = st(), u = A.ui, doc = curDoc(), reading = u.busy === "read";
    var left = A.viewer("x", s.docs, { scan: reading });
    var right;
    if (reading) {
      right = H.phead(t("Reading the document…", "جارٍ قراءة المستند…"), t("Finding the document type, then every field, in Arabic and English.", "تحديد نوع المستند ثم قراءة كل حقل بالعربية والإنجليزية.")) + H.skeleton(6);
    } else if (!state.read[doc.id]) {
      right = H.phead(t("Read this document", "اقرأ هذا المستند"),
          t("One click reads every field on the page, in Arabic and English, and returns it as data your systems can use.", "بنقرة واحدة تُقرأ جميع حقول الصفحة بالعربية والإنجليزية وتعود بيانات جاهزة لأنظمتك.")) +
        '<div class="ld-actions"><button type="button" class="btn btn-primary" data-a="read">' + t("Read this document", "اقرأ هذا المستند") + " " + ico("arrow") + "</button></div>" +
        H.note(t("This is one of the ", "هذا أحد مستندات ملف ") + (isAr ? "«" + s.tx.label + "»" : s.tx.label.toLowerCase() + " file's") + t(" documents. Pick another one above the page to read it too.", ". اختر مستندًا آخر من أعلى الصفحة لقراءته أيضًا."));
    } else {
      right = resultPanel("x", doc, true) +
        H.note(t("Extraction reads each value and tells you how sure it is. It does not judge the document: that starts at level 2.", "الاستخراج يقرأ كل قيمة ويبيّن مدى ثقته بها، لكنه لا يحكم على المستند. الحكم يبدأ من المستوى الثاني."));
    }
    return H.grid(left, right);
  }
  A.act.read = function () {
    var id = curDoc().id;
    A.busy("read", 1100, function () { st().read[id] = true; A.ui.just = true; });
    return false;
  };
  function exportDoc(doc) {
    return { document: { type: doc.code, confidence: +(doc.conf / 100).toFixed(3), pages: doc.pages, file: doc.file },
             fields: standard(doc).map(function (f) { return { key: f.k, value: H.shown(f), confidence: +(f.c / 100).toFixed(3) }; }) };
  }
  A.act["dl-x"] = function (el) {
    var doc = curDoc();
    if (el.dataset.fmt === "json") A.download(doc.code + ".json", "application/json", JSON.stringify(exportDoc(doc), null, 2));
    else A.download(doc.code + ".csv", "text/csv", A.csv([["field", "value", "confidence"]].concat(standard(doc).map(function (f) { return [f.k, H.shown(f), f.c.toFixed(1) + "%"]; }))));
    return false;
  };

  /* ================= Step 2: describe a field in plain language ================= */
  function askItem(k) { return A.sec().ask.items.filter(function (x) { return x.k === k; })[0]; }
  function x1() {
    var s = A.sec(), state = st(), u = A.ui, doc = A.docBy(s.ask.doc);
    var left = A.viewer("x1", [doc], {});
    var chips = s.ask.items.map(function (x) {
      var done = state.asked.indexOf(x.k) >= 0;
      return '<button type="button" class="ld-ask' + (done ? " is-done" : "") + '" data-a="ask" data-k="' + x.k + '"' + (done || u.busy ? " disabled" : "") + ">" + (done ? ico("check") : "+") + " " + x.q + "</button>";
    }).join("");
    var rows = state.asked.slice().reverse().map(function (k, i) {
      var f = A.fieldBy(doc, k), it = askItem(k);
      return '<button type="button" class="ld-answer' + (isHl(doc, f) ? " is-on" : "") + '" data-a="hl" data-m="x1" data-doc="' + doc.id + '" data-f="' + f.k + '"' + (i === 0 && u.just ? ' style="animation:fieldIn .4s"' : "") + ">" +
        '<span class="q">“' + it.q + '”</span><span class="v">' + esc(f.v) + "</span>" +
        '<span class="meta"><code class="ltr">' + f.k + "</code>" + A.confChip(f.c) + "</span></button>";
    }).join("");
    var right = H.phead(t("Add a field by describing it", "أضف حقلًا بوصفه"),
        t("The standard fields of this " + doc.label.toLowerCase() + " are already read. Ask for anything else on the page in your own words: no template and no training.",
          "الحقول الأساسية في «" + doc.label + "» مقروءة مسبقًا. اطلب أي معلومة أخرى في الصفحة بكلماتك، دون قالب ودون تدريب.")) +
      '<div class="ld-asks"><span class="ld-label">' + t("Suggested fields", "حقول مقترحة") + "</span>" + chips + "</div>" +
      '<form class="ld-askform" data-submit="ask-custom"><input type="text" name="q" autocomplete="off" placeholder="' + t("Or type your own, for example: who signed it?", "أو اكتب وصفك، مثل: من وقّع المستند؟") + '" aria-label="' + t("Describe a field", "صف حقلًا") + '">' +
        '<button class="btn btn-primary btn-sm" type="submit">' + t("Ask", "اسأل") + "</button></form>" +
      (u.msg === "ask-none" ? H.proto(t("This prototype answers the suggested fields only. In the live demo the engine answers any field you describe.", "يجيب هذا النموذج الأولي عن الحقول المقترحة فقط. أما في العرض الحي فيجيب المحرّك عن أي حقل تصفه.")) : "") +
      (u.busy === "ask" ? H.skeleton(2) : "") +
      (rows ? '<div class="ld-answers"><span class="ld-label">' + t("Fields you added", "الحقول التي أضفتها") + "</span>" + rows + "</div>" : "");
    return H.grid(left, right);
  }
  function ask(k) {
    var s = A.sec();
    A.ui.msg = null;
    A.busy("ask", 700, function () {
      var state = st();
      if (state.asked.indexOf(k) < 0) state.asked.push(k);
      A.setHl(s.ask.doc, k, "x1"); A.ui.hlScroll = true; A.ui.just = true;
    });
  }
  A.act.ask = function (el) { ask(el.dataset.k); return false; };
  A.act["ask-custom"] = function (form) {
    var q = (form.elements.q.value || "").toLowerCase().trim();
    if (!q) return false;
    var hit = A.sec().ask.items.filter(function (x) { return x.words.some(function (w) { return q.indexOf(w) >= 0; }); })[0];
    if (hit) { ask(hit.k); return false; }
    A.ui.msg = "ask-none";
  };

  /* ================= Step 3: build a 3-field template ================= */
  function region(k) { return T.regions.filter(function (r) { return r.k === k; })[0]; }
  function tplPaper(copy, slots, clickable) {
    var rows = T.regions.map(function (r) {
      var n = slots.indexOf(r.k);
      var inner = '<span class="pp-v' + (r.rtl ? " ar" : "") + '"' + (r.rtl ? ' dir="rtl"' : "") + ">" + esc(r.vals[copy]) + "</span>";
      var cell = clickable && n < 0
        ? '<button type="button" class="pp-region" data-a="tpl-pick" data-k="' + r.k + '">' + inner + "</button>"
        : '<span class="pp-region' + (n >= 0 ? " is-picked" : " is-static") + '">' + (n >= 0 ? '<em class="pp-slot">' + (n + 1) + "</em>" : "") + inner + "</span>";
      return '<div class="pp-row"><span>' + r.en + "</span><b>" + cell + '</b><span class="ar">' + r.ar + "</span></div>";
    }).join("");
    return '<div class="pp pp-a4 pp-tpl"><div class="pp-wm">SAMPLE</div>' +
      '<div class="pp-fh"><div><b>' + T.title + "</b><small>" + T.sub + '</small></div><div class="ar">' + T.ar + "</div></div>" + rows +
      '<p class="pp-terms">Please pay before the due date to avoid disconnection. This bill is a sample for demonstration only.</p></div>';
  }
  function x2() {
    var state = st(), tpl = state.tpl, u = A.ui;
    var filled = tpl.slots.filter(Boolean).length;
    var copy = tpl.tested ? (u.copy || 0) : 0;
    var active = u.slot != null ? u.slot : tpl.slots.indexOf(null);
    if (tpl.tested) active = -1;
    var copyTabs = tpl.tested ? '<div class="ld-doctabs" role="tablist">' + T.copies.map(function (f, i) {
      return '<button type="button" role="tab" class="ld-doctab" aria-selected="' + (i === copy) + '" data-a="tpl-copy" data-n="' + i + '">' + t("Bill ", "الفاتورة ") + "ABC".charAt(i) + (i ? " · " + t("new", "جديدة") : "") + "</button>";
    }).join("") + "</div>" : "";
    var left = '<div class="ld-viewer">' + copyTabs + '<div class="ld-paperwrap">' + (u.busy === "tpl" ? '<div class="ld-scanline"></div>' : "") + tplPaper(copy, tpl.slots, !tpl.tested) + "</div>" +
      '<div class="ld-filecap ltr">▤ ' + T.copies[copy] + "</div></div>";

    var slots = tpl.slots.map(function (k, i) {
      if (!k) {
        return '<button type="button" class="ld-slot is-empty' + (i === active ? " is-active" : "") + '" data-a="tpl-slot" data-n="' + i + '"><span class="n">' + (i + 1) + "</span><span>" +
          (i === active ? t("Now click a value on the bill", "انقر الآن على قيمة في الفاتورة") : t("Empty field: click to choose it", "حقل فارغ: انقر لاختياره")) + "</span></button>";
      }
      var r = region(k);
      return '<div class="ld-slot is-filled"><span class="n">' + (i + 1) + "</span>" +
        '<label><span class="sr-only">' + t("Field name", "اسم الحقل") + '</span><input type="text" data-i="tpl-name" data-k="' + k + '" value="' + esc(tpl.names[k] || r.name) + '"' + (tpl.tested ? " readonly" : "") + "></label>" +
        '<span class="ld-chip">' + T.types[r.type] + '</span><span class="v ' + (r.rtl ? "ar" : "ltr") + '"' + (r.rtl ? ' dir="rtl"' : "") + ">" + esc(r.vals[0]) + "</span>" +
        (tpl.tested ? "" : '<button type="button" class="ld-x" data-a="tpl-remove" data-n="' + i + '" aria-label="' + t("Remove field", "إزالة الحقل") + '">×</button>') + "</div>";
    }).join("");

    var right;
    if (u.busy === "tpl") {
      right = H.phead(t("Testing on two more bills…", "جارٍ الاختبار على فاتورتين أخريين…"), t("Same layout, different customers and amounts.", "التصميم نفسه مع عملاء ومبالغ مختلفة.")) + H.skeleton(4);
    } else if (tpl.tested) {
      var table = '<div class="ld-tablewrap"><table class="ld-table"><thead><tr><th>' + t("Field", "الحقل") + "</th>" + T.copies.map(function (f, i) {
          return '<th><button type="button" class="ld-thbtn" data-a="tpl-copy" data-n="' + i + '">' + t("Bill ", "الفاتورة ") + "ABC".charAt(i) + "</button></th>"; }).join("") + "</tr></thead><tbody>" +
        tpl.slots.map(function (k) {
          var r = region(k);
          return "<tr><th>" + esc(tpl.names[k] || r.name) + "<small>" + T.types[r.type] + "</small></th>" + r.vals.map(function (v, i) {
            return '<td class="' + (r.rtl ? "ar" : "ltr") + '"' + (r.rtl ? ' dir="rtl"' : "") + ">" + esc(r.norm ? r.norm[i] : v) + "</td>"; }).join("") + "</tr>";
        }).join("") + "</tbody></table></div>";
      right = H.phead(t("Your template works on bills it has never seen", "قالبك يعمل على فواتير لم يرها من قبل"),
          t("Built on bill A, then run on bills B and C. Dates come back in one standard format.", "أُنشئ على الفاتورة A ثم شُغّل على الفاتورتين B وC. وتعود التواريخ بصيغة موحّدة."),
          H.chips([[t("3 fields · 3 bills · 9 of 9 values read", "3 حقول · 3 فواتير · قُرئت 9 قيم من 9"), "ok"]])) + table +
        (tpl.saved
          ? H.note(ico("check") + " " + t("Template saved. In the product you can keep unlimited templates, describe fields in plain language, and train custom models on your own samples.", "تم حفظ القالب. في المنتج يمكنك حفظ عدد غير محدود من القوالب، ووصف الحقول بلغة بسيطة، وتدريب نماذج مخصصة على عيّناتك."), "ok")
          : '<div class="ld-actions"><button type="button" class="btn btn-primary btn-sm" data-a="tpl-save">' + t("Save template", "حفظ القالب") + "</button></div>") +
        '<div class="ld-actions"><button type="button" class="btn btn-ghost btn-sm" data-a="tpl-edit">' + ico("pencil") + " " + t("Change the fields", "تعديل الحقول") + "</button></div>";
    } else {
      right = H.phead(t("Build a template with three fields", "أنشئ قالبًا من ثلاثة حقول"),
          t("For a fixed-layout document that is not in the trained list. Click a value on the bill and it appears here straight away, so you can see you picked the right place.",
            "للمستندات ثابتة التصميم غير المدرجة في قائمة الأنواع المدرَّبة. انقر على قيمة في الفاتورة فتظهر هنا مباشرة، لتتأكد من أنك اخترت الموضع الصحيح.")) +
        '<div class="ld-slots">' + slots + "</div>" +
        (u.msg === "tpl-4" ? H.note(t("The demo template stops at three fields. The product has no limit.", "قالب العرض يقتصر على ثلاثة حقول، أما المنتج فلا حدّ فيه."))
          : '<button type="button" class="ld-linkbtn" data-a="tpl-more">+ ' + t("Add a fourth field", "إضافة حقل رابع") + "</button>") +
        '<div class="ld-actions"><button type="button" class="btn btn-primary btn-sm" data-a="tpl-test"' + (filled === 3 ? "" : " disabled") + ">" + t("Test on two more bills", "اختبر على فاتورتين أخريين") + " " + ico("arrow") + "</button>" +
          '<button type="button" class="btn btn-ghost btn-sm" data-a="tpl-show">' + t("Show me", "أرني") + "</button></div>" +
        H.note(t("Tip: try the customer name (in Arabic), the bill date and the amount due.", "اقتراح: جرّب اسم العميل (بالعربية) وتاريخ الفاتورة والمبلغ المستحق."));
    }
    return H.grid(left, right);
  }
  A.act["tpl-slot"] = function (el) { A.ui.slot = +el.dataset.n; A.ui.msg = null; };
  A.act["tpl-pick"] = function (el) {
    var tpl = st().tpl, n = A.ui.slot != null ? A.ui.slot : tpl.slots.indexOf(null);
    if (n < 0 || tpl.slots[n]) { A.ui.msg = "tpl-4"; return; }
    tpl.slots[n] = el.dataset.k;
    var next = tpl.slots.indexOf(null);
    A.ui.slot = next < 0 ? null : next;
    A.ui.msg = null;
  };
  A.act["tpl-remove"] = function (el) { var tpl = st().tpl, n = +el.dataset.n; delete tpl.names[tpl.slots[n]]; tpl.slots[n] = null; A.ui.slot = n; };
  A.act["tpl-show"] = function () { var tpl = st().tpl; tpl.slots = T.suggested.slice(); tpl.names = {}; A.ui.slot = null; A.ui.msg = null; };
  A.act["tpl-more"] = function () { A.ui.msg = "tpl-4"; };
  A.act["tpl-test"] = function () { A.busy("tpl", 1200, function () { st().tpl.tested = true; A.ui.just = true; }); return false; };
  A.act["tpl-save"] = function () { st().tpl.saved = true; };
  A.act["tpl-edit"] = function () { var tpl = st().tpl; tpl.tested = false; tpl.saved = false; A.ui.copy = 0; };
  A.act["tpl-copy"] = function (el) { A.ui.copy = +el.dataset.n; };
  A.input["tpl-name"] = function (el) { st().tpl.names[el.dataset.k] = el.value; A.save(); };

  /* ================= Step 4: upload your own ================= */
  var UPLOAD_LIMIT = 3, MAX_MB = 10;
  var TYPICAL = {
    identity: [t("ID number", "رقم الهوية"), t("Name (Arabic)", "الاسم (عربي)"), t("Name (English)", "الاسم (إنجليزي)"), t("Nationality", "الجنسية"), t("Date of birth", "تاريخ الميلاد"), t("Expiry date", "تاريخ الانتهاء")],
    company: [t("Licence or registration number", "رقم الرخصة أو السجل"), t("Trade name (Arabic)", "الاسم التجاري (عربي)"), t("Trade name (English)", "الاسم التجاري (إنجليزي)"), t("Legal form", "الشكل القانوني"), t("Activity", "النشاط"), t("Expiry date", "تاريخ الانتهاء")],
    property: [t("Contract or deed number", "رقم العقد أو السند"), t("Owner", "المالك"), t("Tenant", "المستأجر"), t("Property", "العقار"), t("Area", "المساحة"), t("Start and end dates", "تاريخا البداية والنهاية")],
    vehicle: [t("Plate number", "رقم اللوحة"), t("Owner", "المالك"), t("Chassis number", "رقم الشاصي"), t("Model", "الطراز"), t("Registration expiry", "انتهاء الترخيص"), t("Insurance expiry", "انتهاء التأمين")],
    financial: [t("Document number", "رقم المستند"), t("Date", "التاريخ"), t("Supplier or bank", "المورّد أو البنك"), t("Tax number", "الرقم الضريبي"), t("Total", "الإجمالي"), t("Currency", "العملة")],
    employment: [t("Employee name", "اسم الموظف"), t("Employer", "جهة العمل"), t("Position", "المسمى الوظيفي"), t("Salary", "الراتب"), t("Issue date", "تاريخ الإصدار")],
    civil: [t("Full name (Arabic)", "الاسم الكامل (عربي)"), t("Full name (English)", "الاسم الكامل (إنجليزي)"), t("Date", "التاريخ"), t("Place", "المكان"), t("Registration number", "رقم القيد")]
  };
  function gType(id) { return D.GALLERY.filter(function (g) { return g.id === id; })[0]; }
  function gFiltered() {
    var u = A.ui, q = (u.gq || "").toLowerCase();
    return D.GALLERY.filter(function (g) {
      return (!u.gc || g.country === u.gc) && (!u.gcat || g.cat === u.gcat) && (!u.gonly || g.sample) &&
        (!q || g.name.toLowerCase().indexOf(q) >= 0 || g.en.toLowerCase().indexOf(q) >= 0);
    });
  }
  function gGrid() {
    var u = A.ui, list = gFiltered();
    if (!list.length) return '<p class="ld-empty">' + t("No trained type matches. Clear the filters, or tell us about your document and we will train it.", "لا يوجد نوع مدرَّب مطابق. امسح عوامل التصفية، أو أخبرنا عن مستندك لندرّبه.") + "</p>";
    return list.map(function (g) {
      return '<button type="button" class="ld-gcard' + (u.gsel === g.id ? " is-on" : "") + '" data-a="g-pick" data-id="' + g.id + '" aria-pressed="' + (u.gsel === g.id) + '">' +
        "<b>" + g.name + "</b><small>" + D.COUNTRIES[g.country] + " · " + D.CATEGORIES[g.cat] + "</small>" + (g.sample ? '<em>' + t("Sample", "عيّنة") + "</em>" : "") + "</button>";
    }).join("");
  }
  function fileInput(label, cls, camera) {
    return '<label class="' + cls + '">' + label + '<input class="sr-only" type="file" data-i="file" accept="' + (camera ? "image/*" : ".pdf,image/png,image/jpeg") + '"' + (camera ? ' capture="environment"' : "") + "></label>";
  }
  function filterChips(key, map, cur) {
    return '<div class="ld-filter"><button type="button" class="ld-fchip' + (!cur ? " is-on" : "") + '" data-a="g-filter" data-k="' + key + '" data-v="">' + t("All", "الكل") + "</button>" +
      Object.keys(map).map(function (k) { return '<button type="button" class="ld-fchip' + (cur === k ? " is-on" : "") + '" data-a="g-filter" data-k="' + key + '" data-v="' + k + '">' + map[k] + "</button>"; }).join("") + "</div>";
  }
  function x3() {
    var u = A.ui, S = A.state(), state = st();
    if (u.gsample) return sampleView();
    if (u.up) return uploadView();
    var left = S.presenter ? t("Presenter mode: no upload limit", "وضع العرض التقديمي: بلا حدّ للرفع") : t("Up to " + UPLOAD_LIMIT + " uploads per visitor · " + S.uploads + " used", "حتى " + UPLOAD_LIMIT + " مستندات لكل زائر · المستخدَم: " + S.uploads);
    var sel = u.gsel ? gType(u.gsel) : null;
    var picked = sel ? '<div class="ld-gsel"><div><b>' + sel.name + "</b><small>" + D.COUNTRIES[sel.country] + " · " + D.CATEGORIES[sel.cat] + "</small></div>" +
      '<div class="ld-actions">' + (sel.sample ? '<button type="button" class="btn btn-ghost btn-sm" data-a="g-sample">' + t("Use our sample", "استخدم عيّنتنا") + "</button>" : "") +
      fileInput(ico("upload") + " " + t("Upload yours", "ارفع مستندك"), "btn btn-primary btn-sm") + "</div></div>" : "";
    return '<div class="ld-up">' +
      H.phead(t("Try it on your own document", "جرّبه على مستندك"),
        t("FotoVerifai is already trained on about 100 standard documents from the region. Find yours below, then upload it, photograph it, or use our sample.",
          "FotoVerifai مدرَّب مسبقًا على نحو 100 مستند قياسي من المنطقة. ابحث عن مستندك أدناه، ثم ارفعه أو صوّره أو استخدم عيّنتنا.")) +
      '<div class="ld-ways">' +
        '<div class="ld-way ld-drop" id="ld-drop">' + ico("upload") + "<b>" + t("Drop a file here", "أفلت الملف هنا") + "</b><small>" + t("PDF, JPG or PNG, up to " + MAX_MB + " MB", "PDF أو JPG أو PNG بحجم أقصاه " + MAX_MB + " ميغابايت") + "</small>" +
          fileInput(t("Choose a file", "اختر ملفًا"), "btn btn-primary btn-sm") + "</div>" +
        '<div class="ld-way">' + ico("camera") + "<b>" + t("Take a photo", "التقط صورة") + "</b><small>" + t("Opens the camera on a phone. On a computer, the live demo shows a QR code to continue on your phone.", "يفتح الكاميرا على الهاتف. وعلى الحاسوب يعرض العرض الحي رمز QR للمتابعة من هاتفك.") + "</small>" +
          fileInput(t("Open the camera", "افتح الكاميرا"), "btn btn-ghost btn-sm", true) + "</div>" +
        '<div class="ld-way">' + ico("doc") + "<b>" + t("Use one of our samples", "استخدم إحدى عيّناتنا") + "</b><small>" + t("Nothing to hand? See the result on a sample of the same type.", "لا يتوفر لديك مستند؟ شاهد النتيجة على عيّنة من النوع نفسه.") + "</small>" +
          '<button type="button" class="btn btn-ghost btn-sm" data-a="g-only">' + (u.gonly ? t("Show all types", "عرض جميع الأنواع") : t("Show types with a sample", "عرض الأنواع التي لها عيّنة")) + "</button></div>" +
      "</div>" +
      (u.msg === "up-big" ? H.note(t("That file is larger than " + MAX_MB + " MB. Try a smaller scan or a photo.", "حجم الملف يتجاوز " + MAX_MB + " ميغابايت. جرّب نسخة أصغر أو صورة."), "warn") : "") +
      (u.msg === "up-type" ? H.note(t("Please choose a PDF, JPG or PNG file.", "يرجى اختيار ملف بصيغة PDF أو JPG أو PNG."), "warn") : "") +
      (u.msg === "up-limit" ? H.note(t("You have used your " + UPLOAD_LIMIT + " uploads. Book a demo and we will run as many of your documents as you like.", "استخدمت المستندات الـ " + UPLOAD_LIMIT + " المتاحة. احجز عرضًا توضيحيًا لنشغّل ما تشاء من مستنداتك.") + ' <a class="link-arrow" href="request-demo.html?sector=' + encodeURIComponent(A.sec().requestSector) + '">' + t("Request a demo", "اطلب عرضًا توضيحيًا") + "</a>", "warn") : "") +
      '<p class="ld-privacy">' + ico("lock") + "<span>" + t("Your file is used only to show you this result. It is deleted automatically after 24 hours and is never used to train our models. ", "يُستخدم ملفك لعرض هذه النتيجة فقط، ويُحذف تلقائيًا بعد 24 ساعة، ولا يُستخدم أبدًا في تدريب نماذجنا. ") + "<em>" + left + "</em></span></p>" +
      H.proto(t("The privacy line above is proposed wording for the live demo. In this prototype your file is only previewed and never leaves your browser.", "السطر أعلاه صياغة مقترحة للعرض الحي. في هذا النموذج الأولي يُعرض ملفك للمعاينة فقط ولا يغادر متصفحك.")) +
      '<div class="ld-gallery"><div class="ld-ghead"><h3>' + t("Trained document types", "أنواع المستندات المدرَّبة") + "</h3>" +
        '<input type="search" data-i="gq" value="' + esc(u.gq || "") + '" placeholder="' + t("Search, for example: licence", "ابحث، مثل: رخصة") + '" aria-label="' + t("Search document types", "البحث في أنواع المستندات") + '"></div>' +
        filterChips("gc", D.COUNTRIES, u.gc) + filterChips("gcat", D.CATEGORIES, u.gcat) + picked +
        '<div class="ld-ggrid" id="ld-ggrid">' + gGrid() + "</div>" +
        H.proto(t("Placeholder list of " + D.GALLERY.length + " types. It will be replaced by your real list of trained documents.", "قائمة مؤقتة من " + D.GALLERY.length + " نوعًا، وستُستبدل بقائمتك الفعلية للمستندات المدرَّبة.")) +
      "</div></div>";
  }
  function sampleView() {
    var parts = A.ui.gsample.split(":"), sector = D.SECTORS.filter(function (s) { return s.id === parts[0]; })[0], doc = A.docBy(parts[1], sector);
    var reading = A.ui.busy === "sample";
    var left = '<div class="ld-viewer"><div class="ld-paperwrap">' + (reading ? '<div class="ld-scanline"></div>' : "") + A.paper(doc, {}) + '</div><div class="ld-filecap ltr">▤ ' + doc.file + "</div></div>";
    var right = (reading ? H.phead(t("Recognising the document…", "جارٍ التعرّف على المستند…")) + H.skeleton(6) : resultPanel("xs", doc, false)) +
      '<div class="ld-actions"><button type="button" class="btn btn-ghost btn-sm" data-a="g-back">' + arrowBack() + " " + t("Back to the document types", "العودة إلى أنواع المستندات") + "</button></div>";
    return H.grid(left, right);
  }
  function arrowBack() { return isAr ? "→" : "←"; }
  function uploadView() {
    var u = A.ui, up = u.up, sel = u.gsel ? gType(u.gsel) : gType("g0");
    var left = '<div class="ld-viewer"><div class="ld-paperwrap ld-upprev">' + (u.busy === "recog" ? '<div class="ld-scanline"></div>' : "") +
      (up.url ? '<img src="' + up.url + '" alt="' + t("Your document", "مستندك") + '">' : '<div class="ld-pdf">' + ico("doc") + "<b>PDF</b></div>") + "</div>" +
      '<div class="ld-filecap ltr">▤ ' + esc(up.name) + "</div></div>";
    var right;
    if (u.busy === "recog") {
      right = H.phead(t("Recognising the document…", "جارٍ التعرّف على المستند…"), t("First the type, then the fields.", "النوع أولًا، ثم الحقول.")) + H.skeleton(6);
    } else {
      var sw = '<div class="ld-seg" role="group" aria-label="' + t("Outcome to preview", "النتيجة المراد معاينتها") + '">' +
        '<button type="button" data-a="up-state" data-v="ok" aria-pressed="' + (u.upState !== "no") + '">' + t("If it is recognised", "إذا تم التعرّف عليه") + "</button>" +
        '<button type="button" data-a="up-state" data-v="no" aria-pressed="' + (u.upState === "no") + '">' + t("If it is not recognised", "إذا لم يتم التعرّف عليه") + "</button></div>";
      var body;
      if (u.upState === "no") {
        var close = D.GALLERY.filter(function (g) { return g.cat === sel.cat && g.id !== sel.id; }).slice(0, 3);
        body = H.phead(t("This is not one of the trained types yet", "هذا النوع ليس ضمن الأنواع المدرَّبة بعد"),
            t("These are the closest trained types. If yours is not among them, we can train it for you: usually from a handful of samples.", "هذه أقرب الأنواع المدرَّبة. وإن لم يكن مستندك بينها، ندرّبه لك، ويكفي لذلك عادةً عدد قليل من العيّنات.")) +
          '<div class="ld-ggrid">' + close.map(function (g) { return '<span class="ld-gcard is-static"><b>' + g.name + "</b><small>" + D.COUNTRIES[g.country] + " · " + D.CATEGORIES[g.cat] + "</small></span>"; }).join("") + "</div>" +
          '<div class="ld-actions"><a class="btn btn-primary btn-sm" href="request-demo.html?sector=' + encodeURIComponent(A.sec().requestSector) + '">' + t("Book a session to train your document", "احجز جلسة لتدريب مستندك") + "</a>" +
          '<button type="button" class="btn btn-ghost btn-sm" data-a="g-back">' + t("Try another file", "جرّب ملفًا آخر") + "</button></div>";
      } else {
        body = H.phead(t("Recognised as ", "صُنّف على أنه: ") + sel.name, null, H.chips([[t("Confidence 98.2%", "الثقة 98.2%"), "ok"], [D.COUNTRIES[sel.country] + " · " + D.CATEGORIES[sel.cat]]])) +
          '<div class="ld-fields">' + H.fhead() + TYPICAL[sel.cat].map(function (name) { return '<div class="ld-frow is-ghost"><span class="k">' + name + '</span><span class="v"><i></i></span><span class="ld-conf">··</span></div>'; }).join("") + "</div>" +
          H.note(t("In the live demo each value of your document appears here, highlighted on the page, with JSON and Excel export.", "في العرض الحي تظهر هنا كل قيمة من مستندك مع إبرازها على الصفحة، مع التصدير بصيغتي JSON وExcel.")) +
          '<div class="ld-actions"><button type="button" class="btn btn-ghost btn-sm" data-a="g-back">' + arrowBack() + " " + t("Back to the document types", "العودة إلى أنواع المستندات") + "</button></div>";
      }
      right = H.proto(t("The engine is not connected, so your file was not read and never left your browser. Use the switch to preview both outcomes.", "المحرّك غير متصل، لذا لم يُقرأ ملفك ولم يغادر متصفحك. استخدم المفتاح لمعاينة النتيجتين.")) + sw + body;
    }
    return H.grid(left, right);
  }
  function proceed(file) {
    var S = A.state(), u = A.ui, isImg = /^image\//.test(file.type);
    if (u.up && u.up.url) URL.revokeObjectURL(u.up.url);
    u.up = { name: file.name, url: isImg ? URL.createObjectURL(file) : null };
    u.upState = "ok"; u.msg = null; u.modal = null; u.pending = null;
    S.uploads += 1; st().uploaded = true;
    A.busy("recog", 1300, function () {});
    A.toStage();
  }
  function onFile(file) {
    var S = A.state(), u = A.ui;
    if (!file) return;
    if (!/^(image\/(png|jpe?g)|application\/pdf)$/.test(file.type)) { u.msg = "up-type"; A.render(); return; }
    if (file.size > MAX_MB * 1024 * 1024) { u.msg = "up-big"; A.render(); return; }
    if (!S.presenter && S.uploads >= UPLOAD_LIMIT) { u.msg = "up-limit"; A.render(); return; }
    if (!S.email && !S.presenter) {
      u.pending = file;
      u.modal = { title: t("One step before you upload", "خطوة واحدة قبل الرفع"), html:
        '<form class="ld-gate" data-submit="gate"><p>' + t("Uploading uses the live engine and handles your own document, so we ask for a work email here. The earlier steps stay open to everyone.", "الرفع يستخدم المحرّك الفعلي ويتعامل مع مستندك، لذا نطلب بريد العمل في هذه الخطوة فقط. أما الخطوات السابقة فمتاحة للجميع.") + "</p>" +
        '<div class="fld"><label for="ld-email">' + t("Work email", "بريد العمل") + '</label><input id="ld-email" name="email" type="email" required autocomplete="email" placeholder="name@company.com"></div>' +
        '<button class="btn btn-primary" type="submit">' + t("Continue to upload", "متابعة الرفع") + "</button>" +
        H.proto(t("Nothing is sent or stored: the prototype only checks that the field is filled in.", "لا يُرسل أو يُحفظ أي شيء: يتحقق النموذج الأولي من تعبئة الحقل فقط.")) + "</form>" };
      A.render();
      var f = document.getElementById("ld-email"); if (f) f.focus();
      return;
    }
    proceed(file);
  }
  A.input.file = function (el) { var f = el.files && el.files[0]; el.value = ""; onFile(f); };
  A.input.gq = function (el) { A.ui.gq = el.value; var g = document.getElementById("ld-ggrid"); if (g) g.innerHTML = gGrid(); };
  A.act.gate = function () { var S = A.state(); S.email = true; var f = A.ui.pending; A.ui.modal = null; if (f) { proceed(f); return false; } };
  A.act["g-filter"] = function (el) { A.ui[el.dataset.k] = el.dataset.v || null; };
  A.act["g-only"] = function () { A.ui.gonly = !A.ui.gonly; };
  A.act["g-pick"] = function (el) { A.ui.gsel = A.ui.gsel === el.dataset.id ? null : el.dataset.id; };
  A.act["g-sample"] = function () { var g = gType(A.ui.gsel); A.ui.gsample = g.sample; A.ui.hl = null; A.busy("sample", 1000, function () { A.ui.just = true; }); A.toStage(); return false; };
  A.act["g-back"] = function () { var u = A.ui; if (u.up && u.up.url) URL.revokeObjectURL(u.up.url); u.up = null; u.gsample = null; u.hl = null; u.msg = null; A.save(); A.render(); A.toStage(); return false; };
  A.act["up-state"] = function (el) { A.ui.upState = el.dataset.v; };

  // Drag and drop onto the upload step.
  var appEl = document.getElementById("ld-app");
  function onUploadStep() { return location.hash === "#/x" && st().tab === 3 && !A.ui.up && !A.ui.gsample; }
  appEl.addEventListener("dragover", function (e) { if (onUploadStep()) { e.preventDefault(); var d = document.getElementById("ld-drop"); if (d) d.classList.add("is-over"); } });
  appEl.addEventListener("dragleave", function () { var d = document.getElementById("ld-drop"); if (d) d.classList.remove("is-over"); });
  appEl.addEventListener("drop", function (e) { if (onUploadStep()) { e.preventDefault(); onFile(e.dataTransfer.files[0]); } });

  /* ================= End of level 1 ================= */
  function xEnd() {
    return H.endCard({
      eyebrow: t("End of level 1", "نهاية المستوى الأول"),
      title: t("You have clean fields from one document.", "حصلت على حقول نظيفة من مستند واحد."),
      text: t("Real work rarely arrives one page at a time. It arrives as a pile: one scan with several documents mixed together, some of them expired or unsigned.", "لكن العمل الفعلي لا يصل صفحةً صفحة، بل يصل ملفًا واحدًا ممسوحًا فيه عدة مستندات مختلطة، وبعضها منتهٍ أو غير موقّع."),
      usedTitle: t("What you used: Information Extraction", "ما استخدمته: استخراج المعلومات"),
      used: [t("Reading Arabic and English on the same page", "قراءة العربية والإنجليزية في الصفحة نفسها"), t("Pre-trained models for standard documents", "نماذج مدرَّبة مسبقًا للمستندات القياسية"), t("Fields described in plain language", "حقول موصوفة بلغة بسيطة"), t("Templates for fixed-layout documents", "قوالب للمستندات ثابتة التصميم")],
      nextTitle: t("What level 2 adds: Document Understanding", "ما يضيفه المستوى الثاني: فهم المستندات"),
      next: [t("Splits and classifies a mixed scan", "فصل الملف الممسوح المختلط وتصنيفه"), t("Checks required fields, formats, expiry dates, signatures and stamps", "التحقق من الحقول المطلوبة والصيغ وتواريخ الانتهاء والتوقيعات والأختام"), t("Sends only the problems to a reviewer", "إرسال ما يحتاج إلى نظر فقط إلى المراجِع")],
      to: "u", cta: t("See what the next level adds", "شاهد ما يضيفه المستوى التالي")
    });
  }

  /* ================= Registration ================= */
  A.views.x = [x0, x1, x2, x3];
  A.end.x = xEnd;
  A.req.x = [
    function () { return Object.keys(st().read).length > 0; },
    function () { return st().asked.length > 0; },
    function () { return st().tpl.tested; },
    function () { return true; }
  ];
  A.hint.x = [
    t("Read the document to continue.", "اقرأ المستند للمتابعة."),
    t("Add one field to continue.", "أضف حقلًا واحدًا للمتابعة."),
    t("Pick three fields and test the template, or click “Show me”.", "اختر ثلاثة حقول واختبر القالب، أو انقر «أرني»."),
    ""
  ];
  A.did.x = function () {
    var s = st();
    return [
      [t("Read a sample document", "قراءة مستند نموذجي"), Object.keys(s.read).length > 0],
      [t("Added a field in plain language", "إضافة حقل بلغة بسيطة"), s.asked.length > 0],
      [t("Built and tested a 3-field template", "إنشاء قالب من 3 حقول واختباره"), s.tpl.tested],
      [t("Tried the upload step", "تجربة خطوة الرفع"), s.uploaded]
    ];
  };
  var API = "https://api.example.com/v1";
  A.api = API;
  A.dev.x = function (tab) {
    var s = A.sec(), state = st(), doc;
    if (tab === 0 || tab === 3) {
      doc = tab === 0 ? curDoc() : s.docs[0];
      return { req: "curl -X POST " + API + "/extract \\\n  -H \"Authorization: Bearer $API_KEY\" \\\n  -F \"file=@" + doc.file + "\"", res: exportDoc(doc) };
    }
    if (tab === 1) {
      doc = A.docBy(s.ask.doc);
      var asked = state.asked.length ? state.asked : [s.ask.items[0].k];
      return { req: "curl -X POST " + API + "/extract \\\n  -H \"Authorization: Bearer $API_KEY\" \\\n  -F \"file=@" + doc.file + "\" \\\n  -F 'fields=" + JSON.stringify(asked.map(function (k) { return { describe: askItem(k).q }; })) + "'",
               res: { document: { type: doc.code, confidence: +(doc.conf / 100).toFixed(3) }, fields: asked.map(function (k) { var f = A.fieldBy(doc, k); return { key: f.k, described_as: askItem(k).q, value: f.v, confidence: +(f.c / 100).toFixed(3) }; }) } };
    }
    var slots = state.tpl.slots.filter(Boolean);
    if (!slots.length) slots = T.suggested;
    return { req: "curl -X POST " + API + "/templates \\\n  -H \"Authorization: Bearer $API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '" + JSON.stringify({ name: "utility_bill", sample: T.copies[0], fields: slots.map(function (k) { var r = region(k); return { name: k, type: r.type.replace("_ar", "") }; }) }) + "'",
             res: { template_id: "tpl_8f31c2", status: state.tpl.saved ? "saved" : "draft", fields: slots.length, tested_on: state.tpl.tested ? T.copies : [] } };
  };
})();
