/* FotoVerifai live demo prototype: level 2 (Document Understanding) and level 3 (Transaction Processing & Audit)
   Level 2: sort and check a mixed scan, set the review threshold, review the problems, export the record.
   Level 3: verify the transaction against its rules, change a rule, decide and download the audit document.
   This is the last script: it starts the app. */
(function () {
  "use strict";

  var D = window.FVD, A = D && D.A;
  if (!A || !A.h) return;
  var t = A.t, isAr = A.isAr, esc = A.esc, ico = A.ico, cnt = A.cnt, H = A.h;
  var SEP = isAr ? "، " : ", ";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =====================================================================
     Level 2: Document Understanding
     ===================================================================== */
  function ust() { return A.st("u"); }
  function values(s) {
    var out = [];
    s.docs.forEach(function (d) { d.fields.forEach(function (f) { if (!f.ask) out.push({ d: d, f: f }); }); });
    return out;
  }
  // Everything a reviewer has to look at: doubtful values, expired documents, missing stamps or signatures.
  function items(s, thr) {
    var vals = [], exp = [], marks = [];
    s.docs.forEach(function (d) {
      d.fields.forEach(function (f) { if (!f.ask && f.c < thr) vals.push({ id: d.id + ":" + f.k, kind: "value", d: d, f: f, hl: f.k }); });
      if (d.expiry && !d.expiry.ok) exp.push({ id: d.id + ":expiry", kind: "expired", d: d, hl: d.expiry.k });
      (d.marks || []).forEach(function (m) { if (!m.found) marks.push({ id: d.id + ":" + m.k, kind: "mark", d: d, m: m, hl: m.k }); });
    });
    vals.sort(function (a, b) { return a.f.c - b.f.c; });
    return vals.concat(exp, marks);
  }
  function openItems(s) { var res = ust().res; return items(s, ust().thr).filter(function (x) { return !res[x.id]; }); }
  function docChecks(d, thr) {
    var vals = d.fields.filter(function (f) { return !f.ask; });
    var low = vals.filter(function (f) { return f.c < thr; });
    var out = [
      { s: "pass", label: t("Mandatory fields present", "الحقول الإلزامية مكتملة"), detail: t(vals.length + " of " + vals.length + " fields", vals.length + " من " + vals.length) },
      { s: "pass", label: t("Formats valid", "الصيغ صحيحة"), detail: d.format }
    ];
    if (d.expiry) out.push(d.expiry.ok ? { s: "pass", label: t("Not expired", "ساري المفعول"), detail: t("Valid until ", "صالح حتى ") + d.expiry.text }
                                       : { s: "flag", label: t("Expired", "منتهي الصلاحية"), detail: t("Expired on ", "انتهى في ") + d.expiry.text });
    (d.marks || []).forEach(function (m) { out.push({ s: m.found ? "pass" : "flag", label: m.label, detail: m.found ? t("Found on the document", "موجود في المستند") : t("Not found on the document", "غير موجود في المستند") }); });
    out.push(low.length ? { s: "flag", label: t("Doubtful value", "قيمة غير مؤكدة"), detail: low.map(function (f) { return f.label; }).join(SEP) + " · " + t("read below ", "قُرئت بثقة أقل من ") + thr + "%" }
                        : { s: "pass", label: t("Every value read with confidence", "جميع القيم مقروءة بثقة"), detail: t("All above ", "جميعها أعلى من ") + thr + "%" });
    return out;
  }
  function checkRow(c, i) {
    return '<div class="ld-check ' + c.s + '" style="animation-delay:' + i * 70 + 'ms"><span class="ri">' + (c.s === "pass" ? "✓" : "!") + "</span><div><strong>" + c.label + "</strong><small>" + c.detail + "</small></div></div>";
  }
  function thumb(d, page, n) {
    return '<button type="button" class="pg pg-' + d.layout + '" data-a="peek" data-doc="' + d.id + '" data-pid="' + d.id + "-" + page + '" aria-label="' + t("Scan page ", "صفحة المسح ") + n + '">' +
      '<span class="pg-art"><i></i><i></i><i></i><i></i><i></i></span><span class="pg-n">' + n + "</span></button>";
  }

  /* ---------- Step 1: sort and check ---------- */
  function u0() {
    var s = A.sec(), state = ust(), u = A.ui, order = s.scan.order, n = order.length;
    var fileCard = '<div class="ld-scanfile"><span class="ltr">▤ ' + s.scan.file + "</span><span>" + cnt(n, "page", "pages", "الصفحات") + "</span></div>";
    if (!state.sorted) {
      return '<div class="ld-scan' + (u.busy === "sort" ? " is-busy" : "") + '">' +
        H.phead(t("One scan, several documents, pages out of order", "ملف ممسوح واحد فيه عدة مستندات وصفحات غير مرتبة"),
          t("This is how files really arrive from a counter or a shared mailbox. Nobody has labelled anything.", "هكذا تصل الملفات فعليًا من مكتب الخدمة أو البريد المشترك، دون أي تصنيف يدوي.")) +
        fileCard + '<div class="pg-strip">' + order.map(function (p, i) { return thumb(A.docBy(p[0]), p[1], i + 1); }).join("") + "</div>" +
        '<div class="ld-actions"><button type="button" class="btn btn-primary" data-a="sort"' + (u.busy ? " disabled" : "") + ">" +
          (u.busy === "sort" ? t("Splitting, classifying, checking…", "جارٍ الفصل والتصنيف والفحص…") : t("Sort and check", "افرز وافحص") + " " + ico("arrow")) + "</button></div></div>";
    }
    var flagged = 0, passed = 0;
    var groups = s.docs.map(function (d) {
      var checks = docChecks(d, state.thr);
      checks.forEach(function (c) { if (c.s === "flag") flagged++; else passed++; });
      var pages = "";
      for (var p = 1; p <= d.pages; p++) {
        var pos = 0;
        order.forEach(function (x, i) { if (x[0] === d.id && x[1] === p) pos = i + 1; });
        pages += thumb(d, p, pos);
      }
      return '<div class="ld-group' + (checks.some(function (c) { return c.s === "flag"; }) ? " has-flag" : "") + '">' +
        '<div class="ld-group-head"><div><b>' + d.label + "</b><small>" + cnt(d.pages, "page", "pages", "الصفحات") + " · " + t("classified with ", "صُنّف بثقة ") + d.conf.toFixed(1) + "%</small></div>" +
          '<button type="button" class="ld-linkbtn" data-a="peek" data-doc="' + d.id + '">' + ico("eye") + " " + t("View", "عرض") + "</button></div>" +
        '<div class="pg-row">' + pages + "</div>" +
        '<div class="ld-checks">' + checks.map(checkRow).join("") + "</div></div>";
    }).join("");
    passed += 1;
    return '<div class="ld-scan is-sorted' + (u.just ? " is-fresh" : "") + '">' +
      H.phead(t("The pages sorted themselves into " + s.docs.length + " documents", "انتظمت الصفحات تلقائيًا في " + s.docs.length + " مستندات"),
        t("Each document was then checked on its own: mandatory fields, formats, expiry date, signatures and stamps.", "ثم فُحص كل مستند على حدة: الحقول الإلزامية والصيغ وتاريخ الانتهاء والتوقيعات والأختام."),
        H.chips([[t(n + " pages → " + s.docs.length + " documents", n + " صفحات ← " + s.docs.length + " مستندات")], [cnt(passed, "check passed", "checks passed", "الفحوص المطابقة"), "ok"], [cnt(flagged, "needs attention", "need attention", "تحتاج إلى مراجعة"), flagged ? "warn" : "ok"]])) +
      '<div class="ld-groups">' + groups + "</div>" +
      '<div class="ld-cross"><span class="ri">✓</span><div><strong>' + t("Between documents: ", "بين المستندات: ") + s.cross.label + "</strong><small>" + s.cross.detail + "</small></div></div>" +
      '<div class="ld-actions"><button type="button" class="ld-linkbtn" data-a="unsort">' + ico("undo") + " " + t("Show the mixed scan again", "عرض الملف المختلط مجددًا") + "</button></div></div>";
  }
  A.act.sort = function () {
    A.busy("sort", 1000, function () {
      var rects = {};
      document.querySelectorAll("#ld-view .pg[data-pid]").forEach(function (el) { rects[el.dataset.pid] = el.getBoundingClientRect(); });
      A.ui.flip = rects; A.ui.just = true;
      ust().sorted = true;
    });
    return false;
  };
  A.act.unsort = function () { ust().sorted = false; };

  /* ---------- Step 2: the review threshold ---------- */
  function thrParts(s, thr) {
    var all = values(s), low = all.filter(function (x) { return x.f.c < thr; }).sort(function (a, b) { return a.f.c - b.f.c; });
    var fixed = items(s, 0).length;     // expired documents and missing marks
    var auto = Math.round((all.length - low.length) / all.length * 100);
    var sum = "<li><b>" + low.length + "</b> " + t("of " + all.length + " values go to a reviewer", "من " + all.length + " قيمة تُرسل إلى المراجِع") + "</li>" +
      "<li><b>" + auto + "%</b> " + t("of values are accepted automatically", "من القيم تُقبل تلقائيًا") + "</li>" +
      '<li class="muted"><b>' + fixed + "</b> " + t("expired or unstamped documents always go to review, whatever the threshold", "مستندات منتهية أو غير مختومة تُرسل دائمًا إلى المراجعة أيًّا كان الحد") + "</li>";
    var list = low.length ? low.map(function (x) {
      return '<div class="ld-lrow"><span class="k">' + x.d.label + " · " + x.f.label + '</span><span class="v ' + (x.f.rtl ? "ar" : "ltr") + '"' + (x.f.rtl ? ' dir="rtl"' : "") + ">" + esc(H.shown(x.f)) + "</span>" + A.confChip(x.f.c, thr) + "</div>";
    }).join("") : '<p class="ld-empty">' + t("No value goes to a reviewer. Faster, but nobody looks at the smudged or handwritten figure.", "لا تُرسل أي قيمة إلى المراجِع. المعالجة أسرع، لكن لا أحد يراجع الرقم الملطّخ أو المكتوب بخط اليد.") + "</p>";
    return { low: low, sum: sum, list: list };
  }
  function u1() {
    var s = A.sec(), state = ust(), thr = state.thr, p = thrParts(s, thr);
    var dots = values(s).map(function (x, i) {
      return '<i class="ld-dot' + (x.f.c < thr ? " low" : "") + '" data-c="' + x.f.c + '" style="left:' + Math.max(0, (x.f.c - 50) * 2).toFixed(1) + "%;bottom:" + (5 + (i % 3) * 10) + 'px" title="' + esc(x.d.label + " · " + x.f.label) + " " + x.f.c.toFixed(1) + '%"></i>';
    }).join("");
    var left = '<div class="ld-card ld-thr">' +
      H.phead(t("When is a value too doubtful to accept?", "متى تصبح القيمة غير مؤكدة بما يمنع قبولها؟"),
        t("Every value comes with a confidence score. Below your threshold it goes to a reviewer; above it, it passes on its own.", "لكل قيمة درجة ثقة. ما دون حدّك يذهب إلى المراجِع، وما فوقه يمرّ تلقائيًا.")) +
      '<p class="ld-thr-sentence">' + t("Send a value to review when its confidence is below", "أرسل القيمة إلى المراجعة إذا كانت ثقتها أقل من") + ' <b class="ltr"><span id="thr-num">' + thr + "</span>%</b></p>" +
      '<input type="range" class="ld-range" min="50" max="100" step="1" value="' + thr + '" data-i="thr" aria-label="' + t("Review threshold", "حد المراجعة") + '">' +
      '<div class="ld-axis ltr" aria-hidden="true"><div class="ld-dots">' + dots + '<span class="ld-thrline" id="thr-line" style="left:' + (thr - 50) * 2 + '%"></span></div><div class="ld-ticks"><span>50%</span><span>60%</span><span>70%</span><span>80%</span><span>90%</span><span>100%</span></div></div>' +
      '<ul class="ld-thr-sum" id="thr-sum">' + p.sum + "</ul>" +
      '<div class="ld-actions"><button type="button" class="btn btn-ghost btn-sm" data-a="thr-reset">' + ico("undo") + " " + t("Reset to 80%", "إعادة الضبط إلى 80%") + "</button></div></div>";
    var right = H.phead(t("Values the reviewer will see", "القيم التي ستصل إلى المراجِع"), t("This list becomes the review queue in the next step.", "تصبح هذه القائمة قائمة المراجعة في الخطوة التالية.")) +
      '<div class="ld-list" id="thr-list">' + p.list + "</div>" +
      H.note(t("Try 95% and 60% to see both ends: more control, or more automation.", "جرّب 95% ثم 60% لترى الطرفين: تحكّم أكبر أو أتمتة أكبر."));
    return H.grid(left, right, "even");
  }
  A.input.thr = function (el) {
    var state = ust(), thr = +el.value, p = thrParts(A.sec(), thr);
    state.thr = thr; state.touched = true; A.save();
    var set = function (id, html) { var n = document.getElementById(id); if (n) n.innerHTML = html; };
    set("thr-num", thr); set("thr-sum", p.sum); set("thr-list", p.list);
    var line = document.getElementById("thr-line"); if (line) line.style.left = (thr - 50) * 2 + "%";
    document.querySelectorAll("#ld-view .ld-dot").forEach(function (d) { d.classList.toggle("low", +d.dataset.c < thr); });
  };
  A.act["thr-reset"] = function () { var state = ust(); state.thr = 80; state.touched = true; };

  /* ---------- Step 3: reviewer view ---------- */
  function itemText(x, thr, s) {
    if (x.kind === "value") {
      var why = x.f.smudge != null ? t(" The figure is smudged on the page.", " الرقم ملطّخ في الصفحة.") : x.f.hw ? t(" The value is handwritten.", " القيمة مكتوبة بخط اليد.") : "";
      return { title: t("Doubtful value: ", "قيمة غير مؤكدة: ") + x.f.label, where: x.d.label + " · " + x.f.label,
               reason: t("Read as “" + H.shown(x.f) + "” with " + x.f.c.toFixed(1) + "% confidence, below your " + thr + "% threshold." + why,
                         "قُرئت «" + H.shown(x.f) + "» بثقة " + x.f.c.toFixed(1) + "%، وهي أقل من حدّك البالغ " + thr + "%." + why) };
    }
    if (x.kind === "expired") {
      return { title: t("Expired: ", "منتهي الصلاحية: ") + x.d.label, where: x.d.label + " · " + A.fieldBy(x.d, x.hl).label,
               reason: t("This document expired on " + x.d.expiry.text + ", before the application date (" + s.date + ").", "انتهت صلاحية هذا المستند في " + x.d.expiry.text + "، أي قبل تاريخ الطلب (" + s.date + ")."),
               action: t("Send it back for a valid copy.", "أعده لطلب نسخة سارية.") };
    }
    return { title: x.m.title, where: x.d.label + " · " + x.m.label,
             reason: t("No " + x.m.label.toLowerCase() + " was found on the document.", "لم يُعثر في المستند على: " + x.m.label + "."), action: x.m.action };
  }
  function resLabel(r) {
    return r.kind === "corrected" ? t("Corrected to ", "صُحّحت إلى ") + esc(r.value) : r.kind === "confirmed" ? t("Confirmed", "تم التأكيد") : t("Sent back", "أُعيد إلى صاحبه");
  }
  function u2() {
    var s = A.sec(), state = ust(), u = A.ui, thr = state.thr;
    var all = items(s, thr), open = all.filter(function (x) { return !state.res[x.id]; }), done = all.filter(function (x) { return state.res[x.id]; });
    var cur = open.filter(function (x) { return x.id === u.item; })[0] || open[0];
    if (cur && (u.item !== cur.id || u.rehl)) { u.item = cur.id; u.rehl = false; A.setHl(cur.d.id, cur.hl, "u"); u.hlScroll = true; }
    if (!cur) u.hl = null;
    var left = A.viewer("u", s.docs, { dot: function (d) { return open.some(function (x) { return x.d === d; }); } });

    var openHtml = open.map(function (x) {
      var tx = itemText(x, thr, s), on = x === cur, body = "";
      if (on) {
        var act;
        if (x.kind === "value") {
          var cur_v = (u.fix && u.fix[x.id] != null) ? u.fix[x.id] : H.shown(x.f);
          act = '<div class="ld-fix"><label for="ld-fix">' + t("Value to keep", "القيمة المعتمدة") + '</label><input id="ld-fix" type="text" class="' + (x.f.rtl ? "ar" : "ltr") + '" data-i="fix" data-id="' + x.id + '" value="' + esc(cur_v) + '">' +
            (x.f.read && cur_v !== x.f.v ? '<button type="button" class="ld-suggest" data-a="fix-suggest" data-id="' + x.id + '">' + t("The page shows ", "الظاهر في الصفحة: ") + '<b class="ltr">' + esc(x.f.v) + "</b></button>" : "") +
            '<button type="button" class="btn btn-primary btn-sm" data-a="resolve" data-id="' + x.id + '">' + t("Confirm value", "تأكيد القيمة") + "</button></div>";
        } else {
          act = '<div class="issue-action"><h6>' + t("Corrective action", "الإجراء التصحيحي") + "</h6><p>" + tx.action + '</p></div><div><button type="button" class="btn btn-primary btn-sm" data-a="resolve" data-id="' + x.id + '">' + t("Send back", "إعادة إلى صاحبه") + "</button></div>";
        }
        body = '<div class="issue-body"><div><h6>' + t("Found in", "الموضع") + "</h6><p>" + tx.where + "</p></div><div><h6>" + t("Reason", "السبب") + "</h6><p>" + tx.reason + "</p></div>" + act + "</div>";
      }
      return '<div class="issue' + (on ? " is-open" : "") + '"><button type="button" class="issue-head" data-a="item" data-id="' + x.id + '" aria-expanded="' + on + '">' +
        '<span class="ri">!</span><span class="issue-title"><strong>' + tx.title + "</strong><small>" + x.d.label + '</small></span><span class="issue-chev" aria-hidden="true">▾</span></button>' + body + "</div>";
    }).join("");
    var doneHtml = done.length ? '<div class="ld-done"><span class="ld-label">' + t("Handled", "تمت معالجتها") + "</span>" + done.map(function (x) {
      return '<div class="ld-donerow">' + ico("check") + "<span>" + itemText(x, thr, s).title + '</span><em>' + resLabel(state.res[x.id]) + "</em></div>";
    }).join("") + "</div>" : "";
    var total = values(s).length;
    var right = '<div class="ld-role">' + ico("user") + "<div><b>" + t("Reviewer view", "عرض المراجِع") + "</b><span>" +
        t("You are the reviewer. Only the problems reach you: " + (total - items(s, thr).filter(function (x) { return x.kind === "value"; }).length) + " of " + total + " values passed on their own.",
          "أنت المراجِع الآن. لا يصلك إلا ما يحتاج إلى نظر: مرّت " + (total - items(s, thr).filter(function (x) { return x.kind === "value"; }).length) + " من " + total + " قيمة تلقائيًا.") + "</span></div></div>" +
      (open.length ? H.chips([[cnt(open.length, "item to review", "items to review", "بانتظار المراجعة"), "warn"], [cnt(done.length, "handled", "handled", "تمت معالجتها"), "ok"]]) + openHtml
        : '<div class="ld-clear">' + ico("check") + "<div><b>" + t("The queue is empty.", "قائمة المراجعة فارغة.") + "</b><span>" +
          t("Every correction is recorded against the document and helps the next reading.", "يُسجَّل كل تصحيح على المستند ويُستفاد منه في القراءات التالية.") + "</span></div></div>") +
      doneHtml + (done.length ? '<div class="ld-actions"><button type="button" class="ld-linkbtn" data-a="review-reset">' + ico("undo") + " " + t("Start the review again", "إعادة المراجعة من البداية") + "</button></div>" : "");
    return H.grid(left, right);
  }
  A.act.item = function (el) { A.ui.item = el.dataset.id; A.ui.rehl = true; };
  A.input.fix = function (el) { var u = A.ui; (u.fix = u.fix || {})[el.dataset.id] = el.value; };
  A.act["fix-suggest"] = function (el) {
    var id = el.dataset.id, x = items(A.sec(), ust().thr).filter(function (i) { return i.id === id; })[0], u = A.ui;
    (u.fix = u.fix || {})[id] = x.f.v;
  };
  A.act.resolve = function (el) {
    var id = el.dataset.id, state = ust(), u = A.ui, x = items(A.sec(), state.thr).filter(function (i) { return i.id === id; })[0];
    if (x.kind === "value") {
      var v = (u.fix && u.fix[id] != null ? u.fix[id] : H.shown(x.f)).trim() || H.shown(x.f);
      state.res[id] = { kind: v === H.shown(x.f) ? "confirmed" : "corrected", value: v };
    } else state.res[id] = { kind: "sentback" };
    u.item = null; u.hl = null;
  };
  A.act["review-reset"] = function () { ust().res = {}; A.ui.item = null; A.ui.fix = null; };

  /* ---------- Step 4: export the record ---------- */
  function record(s) {
    var state = ust(), thr = state.thr, all = items(s, thr);
    return s.docs.map(function (d) {
      var mine = all.filter(function (x) { return x.d === d && x.kind !== "value"; });
      var status = !mine.length ? "ok" : mine.every(function (x) { return state.res[x.id]; }) ? "sentback" : "pending";
      return { d: d, status: status, fields: d.fields.filter(function (f) { return !f.ask; }).map(function (f) {
        var id = d.id + ":" + f.k, r = state.res[id], queued = f.c < thr;
        return { f: f, value: r ? r.value : H.shown(f), src: r ? r.kind : queued ? "pending" : "auto" };
      }) };
    });
  }
  var SRC = { auto: t("Automatic", "تلقائي"), confirmed: t("Confirmed by reviewer", "أكّدها المراجِع"), corrected: t("Corrected by reviewer", "صحّحها المراجِع"), pending: t("In review", "قيد المراجعة") };
  var DST = { ok: t("Checked", "تم الفحص"), sentback: t("Sent back for a new copy", "أُعيد لطلب نسخة جديدة"), pending: t("In review", "قيد المراجعة") };
  function recordJson(s) {
    return { case_id: s.tx.id, source: s.scan.file, review_threshold: ust().thr / 100, documents: record(s).map(function (r) {
      var o = { type: r.d.code, pages: r.d.pages, status: r.status === "ok" ? "checked" : r.status === "sentback" ? "sent_back" : "in_review", fields: {} };
      r.fields.forEach(function (x) { o.fields[x.f.k] = { value: x.value, source: x.src }; });
      return o;
    }) };
  }
  function u3() {
    var s = A.sec(), rec = record(s), open = openItems(s), n = { auto: 0, confirmed: 0, corrected: 0, pending: 0 };
    rec.forEach(function (r) { r.fields.forEach(function (x) { n[x.src]++; }); });
    var table = rec.map(function (r) {
      return '<tr class="ld-rec-doc"><th colspan="2">' + r.d.label + '</th><td><span class="ld-chip ' + (r.status === "ok" ? "ok" : "warn") + '">' + DST[r.status] + "</span></td></tr>" +
        r.fields.map(function (x) {
          return "<tr><td>" + x.f.label + '</td><td class="' + (x.f.rtl ? "ar" : "ltr") + '"' + (x.f.rtl ? ' dir="rtl"' : "") + ">" + esc(x.value) + '</td><td><span class="ld-src ' + x.src + '">' + SRC[x.src] + "</span></td></tr>";
        }).join("");
    }).join("");
    var left = (open.length ? H.note(t(open.length + " item(s) are still in the review queue. They are exported as “in review”.", "ما زالت في قائمة المراجعة عناصر عددها " + open.length + "، وتُصدَّر بحالة «قيد المراجعة»."), "warn") : "") +
      '<div class="ld-tablewrap"><table class="ld-table ld-rec"><thead><tr><th>' + t("Field", "الحقل") + "</th><th>" + t("Value", "القيمة") + "</th><th>" + t("How it got here", "مصدرها") + "</th></tr></thead><tbody>" + table + "</tbody></table></div>";
    var right = H.phead(t("One checked record, ready to export", "سجل واحد مدقَّق وجاهز للتصدير"),
        t("Every value shows whether it passed on its own or was touched by a reviewer.", "تبيّن كل قيمة هل مرّت تلقائيًا أم مرّت على المراجِع."),
        H.chips([[cnt(n.auto, "automatic", "automatic", "تلقائية"), "ok"], [cnt(n.confirmed + n.corrected, "reviewed", "reviewed", "راجعها المراجِع")], [cnt(rec.filter(function (r) { return r.status !== "ok"; }).length, "document sent back", "documents sent back", "مستندات أُعيدت"), "warn"]])) +
      '<div class="ld-actions col"><button type="button" class="btn btn-primary btn-sm" data-a="dl-u" data-fmt="json">' + ico("download") + " JSON</button>" +
        '<button type="button" class="btn btn-ghost btn-sm" data-a="dl-u" data-fmt="csv">' + ico("download") + " " + t("CSV for Excel", "CSV لبرنامج Excel") + "</button>" +
        '<button type="button" class="btn btn-ghost btn-sm" data-a="dl-u" data-fmt="report">' + ico("download") + " " + t("Validation report", "تقرير التحقق") + "</button></div>" +
      '<div class="ld-sync"><span class="ld-label">' + t("Or sent straight to your systems (examples)", "أو تُرسل مباشرة إلى أنظمتك (أمثلة)") + "</span>" +
        '<div class="ld-syncrow"><b class="ltr">' + s.systems[1][0] + "</b><span>" + t("Documents filed with their data", "حفظ المستندات مع بياناتها") + "</span><em>" + s.systems[1][1] + "</em></div>" +
        '<div class="ld-syncrow"><b class="ltr">' + s.systems[0][0] + "</b><span>" + t("Record pre-filled from the checked values", "تعبئة السجل مسبقًا من القيم المدقَّقة") + "</span><em>" + s.systems[0][1] + "</em></div></div>";
    return H.grid(left, right, "wide-left");
  }
  A.act["dl-u"] = function (el) {
    var s = A.sec(), rec = record(s), fmt = el.dataset.fmt;
    ust().exported = true; A.save();
    if (fmt === "json") A.download(s.tx.id + "-record.json", "application/json", JSON.stringify(recordJson(s), null, 2));
    else if (fmt === "csv") {
      var rows = [["document", "field", "value", "source", "document_status"]];
      rec.forEach(function (r) { r.fields.forEach(function (x) { rows.push([r.d.code, x.f.k, x.value, x.src, r.status]); }); });
      A.download(s.tx.id + "-record.csv", "text/csv", A.csv(rows));
    } else {
      var html = rec.map(function (r) {
        return "<h2>" + r.d.label + " <small>(" + DST[r.status] + ")</small></h2><ul>" + docChecks(r.d, ust().thr).map(function (c) { return "<li>" + (c.s === "pass" ? "✓" : "!") + " <b>" + c.label + "</b>: " + c.detail + "</li>"; }).join("") + "</ul>" +
          "<table><tr><th>" + t("Field", "الحقل") + "</th><th>" + t("Value", "القيمة") + "</th><th>" + t("Source", "المصدر") + "</th></tr>" + r.fields.map(function (x) { return "<tr><td>" + x.f.label + "</td><td>" + esc(x.value) + "</td><td>" + SRC[x.src] + "</td></tr>"; }).join("") + "</table>";
      }).join("");
      A.download(s.tx.id + "-validation-report.html", "text/html", page(t("Validation report", "تقرير التحقق") + " · " + s.tx.id, "<p>" + s.scan.file + " · " + t("review threshold ", "حد المراجعة ") + ust().thr + "%</p>" + html));
    }
    A.render();
    return false;
  };
  function page(title, body) {
    return '<!doctype html><html lang="' + (isAr ? "ar" : "en") + '" dir="' + (isAr ? "rtl" : "ltr") + '"><meta charset="utf-8"><title>' + title + "</title>" +
      "<style>body{font:15px/1.6 system-ui,sans-serif;color:#243144;max-width:820px;margin:40px auto;padding:0 24px}h1{font-size:24px}h2{font-size:17px;margin-top:28px;border-top:1px solid #e3e5e9;padding-top:18px}small{color:#5b6577;font-weight:400}table{border-collapse:collapse;width:100%;margin-top:8px}td,th{border-bottom:1px solid #e3e5e9;padding:6px 8px;text-align:start;vertical-align:top}th{color:#5b6577;font-weight:600}ul{padding-inline-start:20px}.fine{color:#8a93a3;font-size:13px;margin-top:32px}</style>" +
      "<h1>" + title + "</h1>" + body + '<p class="fine">' + t("Sample document from the FotoVerifai live demo prototype. Fictional data, scripted results.", "مستند نموذجي من النموذج الأولي للعرض التفاعلي من FotoVerifai. بيانات افتراضية ونتائج مُعدّة مسبقًا.") + "</p></html>";
  }

  function uEnd() {
    return H.endCard({
      eyebrow: t("End of level 2", "نهاية المستوى الثاني"),
      title: t("Your record is clean. Nobody has decided anything yet.", "سجلك نظيف، لكن لم يُتخذ أي قرار بعد."),
      text: t("Document Understanding stops here. Each document was checked on its own, but the file was not judged as a whole: nothing looked for a missing document, applied your policy, or approved the case.", "يتوقف فهم المستندات عند هذا الحد. فُحص كل مستند على حدة، لكن الملف لم يُقيَّم ككل: لم يُبحث عن مستند ناقص، ولم تُطبَّق سياستك، ولم تُعتمد الحالة."),
      usedTitle: t("What you used: Document Understanding", "ما استخدمته: فهم المستندات"),
      used: [t("Splitting and classifying a mixed scan", "فصل الملف الممسوح المختلط وتصنيفه"), t("Checks on fields, formats, expiry dates, signatures and stamps", "التحقق من الحقول والصيغ وتواريخ الانتهاء والتوقيعات والأختام"), t("A review queue driven by your confidence threshold", "قائمة مراجعة يحكمها حد الثقة الذي تضبطه"), t("Reviewer corrections, highlighted at their source", "تصحيحات المراجِع مع إبراز موضعها في المصدر")],
      nextTitle: t("What level 3 adds: Transaction Processing & Audit", "ما يضيفه المستوى الثالث: معالجة المعاملات والتدقيق"),
      next: [t("Checks the whole case against your own rules", "فحص الحالة كاملة وفق قواعدك"), t("Matches Arabic and English names across documents", "مطابقة الأسماء العربية والإنجليزية بين المستندات"), t("Approves, returns or routes the case, and records why", "اعتماد الحالة أو إعادتها أو توجيهها مع توثيق السبب")],
      to: "t", cta: t("See what the next level adds", "شاهد ما يضيفه المستوى التالي")
    });
  }

  A.views.u = [u0, u1, u2, u3];
  A.end.u = uEnd;
  A.req.u = [
    function () { return ust().sorted; },
    function () { return !!ust().touched; },
    function () { return openItems(A.sec()).length === 0; },
    function () { return true; }
  ];
  A.hint.u = [
    t("Click “Sort and check” to continue.", "انقر «افرز وافحص» للمتابعة."),
    t("Move the slider to see what changes.", "حرّك المؤشر لترى ما يتغيّر."),
    t("Handle each item in the queue to continue.", "عالج كل عنصر في القائمة للمتابعة."),
    ""
  ];
  A.did.u = function () {
    var s = ust(), sector = A.sec();
    return [
      [t("Sorted and checked a mixed scan", "فرز ملف مختلط وفحصه"), s.sorted],
      [t("Set the review threshold", "ضبط حد المراجعة"), !!s.touched],
      [t("Cleared the review queue as a reviewer", "إنهاء قائمة المراجعة بصفة مراجِع"), Object.keys(s.res).length > 0 && openItems(sector).length === 0],
      [t("Exported the checked record", "تصدير السجل المدقَّق"), s.exported]
    ];
  };
  A.dev.u = function (tab) {
    var s = A.sec(), state = ust(), API = A.api, all = values(s);
    if (tab === 0) {
      return { req: "curl -X POST " + API + "/understand \\\n  -H \"Authorization: Bearer $API_KEY\" \\\n  -F \"file=@" + s.scan.file + "\"",
        res: { case_id: s.tx.id, pages: s.scan.order.length, documents: s.docs.map(function (d) {
          var pages = []; s.scan.order.forEach(function (x, i) { if (x[0] === d.id) pages.push(i + 1); });
          return { type: d.code, confidence: +(d.conf / 100).toFixed(3), scan_pages: pages.join(", "), checks: docChecks(d, state.thr).filter(function (c) { return c.s === "flag"; }).map(function (c) { return c.label; }).join("; ") || "all passed" };
        }), cross_checks: "passed", review_queue: items(s, state.thr).length } };
    }
    if (tab === 1) {
      var low = all.filter(function (x) { return x.f.c < state.thr; }).length;
      return { req: "curl -X PATCH " + API + "/settings/review \\\n  -H \"Authorization: Bearer $API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"confidence_threshold\": " + (state.thr / 100).toFixed(2) + "}'",
        res: { confidence_threshold: state.thr / 100, values_total: all.length, values_to_review: low, auto_accept_rate: +((all.length - low) / all.length).toFixed(2) } };
    }
    if (tab === 2) {
      var first = items(s, state.thr)[0];
      return { req: "curl -X POST " + API + "/review-items/" + first.id.replace(":", ".") + "/resolve \\\n  -H \"Authorization: Bearer $API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '" + JSON.stringify(first.kind === "value" ? { action: "correct", value: first.f.v } : { action: "send_back" }) + "'",
        res: { item: first.id.replace(":", "."), status: "resolved", resolved_by: "reviewer", remaining_in_queue: Math.max(openItems(s).length - (state.res[first.id] ? 0 : 1), 0) } };
    }
    return { req: "curl " + API + "/records/" + s.tx.id + " \\\n  -H \"Authorization: Bearer $API_KEY\"", res: recordJson(s) };
  };

  /* =====================================================================
     Level 3: Transaction Processing & Audit
     ===================================================================== */
  function tst() { return A.st("t"); }
  function cfgFrom(store) {
    return function (r) { var c = store[r.id] || {}; return { on: c.on !== false, p: c.p != null ? c.p : (r.param ? r.param.v : null), outcome: c.outcome || r.outcome || "review" }; };
  }
  function plabel(r, p) {
    if (!r.param) return "";
    if (r.param.type === "choice") { var o = r.param.options.filter(function (x) { return x[0] === String(p); })[0]; return o ? o[1] : p; }
    return A.num(p);
  }
  function evaluate(s, cfgOf) {
    var list = s.rules.map(function (r) { var c = cfgOf(r); return { r: r, c: c, pass: c.on ? r.test(c.p) : null, plabel: plabel(r, c.p) }; });
    var fails = list.filter(function (x) { return x.pass === false; });
    return { list: list, fails: fails, passed: list.filter(function (x) { return x.pass === true; }),
             decision: fails.some(function (x) { return x.c.outcome === "return"; }) ? "returned" : fails.length ? "review" : "approved" };
  }
  function now(s) { return evaluate(s, cfgFrom(tst().rules)); }
  function base(s) { return evaluate(s, cfgFrom({})); }
  function decisionLabel(d, s) { return d === "approved" ? t("Approved", "معتمدة") : d === "review" ? t("Needs review", "بانتظار المراجعة") : t("Returned to ", "أُعيدت إلى ") + s.party; }
  function statusPill(d, s) { return '<span class="ld-status ' + (d === "approved" ? "ok" : d === "review" ? "review" : "bad") + '">' + decisionLabel(d, s) + "</span>"; }
  function outcomeLabel(o, s) { return o === "return" ? t("Returns the case to ", "تُعاد الحالة إلى ") + s.party : t("Goes to a reviewer", "تُحال إلى المراجِع"); }
  function sentence(r, c) { return r.text.replace(/\{p\}%?/, function (m) { return '<b class="ld-p ltr">' + plabel(r, c.p) + (m.length > 3 ? "%" : "") + "</b>"; }); }
  function sync(ev, s) {
    var n = ev.fails.length;
    var first = ev.decision === "approved" ? t("Case approved; record updated with the verified data", "اعتماد الحالة وتحديث السجل بالبيانات المتحقَّق منها")
      : ev.decision === "review" ? t("Case waiting for a reviewer, with " + n + " exception(s)", "الحالة بانتظار المراجِع، وعدد الملاحظات: " + n)
      : t("Case returned to " + s.party + " with " + n + " corrective action(s)", "إعادة الحالة إلى " + s.party + "، وعدد الإجراءات التصحيحية: " + n);
    return '<div class="ld-sync"><span class="ld-label">' + t("Sent to your systems through the API (example systems)", "أُرسلت إلى أنظمتك عبر واجهة برمجة التطبيقات (أنظمة للتمثيل)") + "</span>" +
      '<div class="ld-syncrow"><b class="ltr">' + s.systems[0][0] + "</b><span>" + first + "</span><em>" + s.systems[0][1] + "</em></div>" +
      '<div class="ld-syncrow"><b class="ltr">' + s.systems[1][0] + "</b><span>" + t(s.docs.length + " documents filed with their data", "حفظ " + s.docs.length + " مستندات مع بياناتها") + "</span><em>" + s.systems[1][1] + "</em></div></div>";
  }

  /* ---------- Step 1: verify ---------- */
  var SIX = [t("Upload", "الرفع"), t("Classify", "التصنيف"), t("Extract", "الاستخراج"), t("Verify", "التحقق"), t("Review", "المراجعة"), t("Decide", "القرار")];
  function sixHtml(done, ev, s) {
    var marks = 0; s.docs.forEach(function (d) { marks += (d.marks || []).length; });
    var subs = [cnt(s.docs.length, "file received", "files received", "الملفات المستلمة"), cnt(s.docs.length, "document identified", "documents identified", "المستندات المصنّفة"),
      t(values(s).length + " values, " + marks + " signatures and stamps", values(s).length + " قيمة، و" + marks + " توقيعات وأختام"), cnt(s.rules.length, "rule checked", "rules checked", "القواعد المفحوصة"),
      ev.fails.length ? cnt(ev.fails.length, "exception explained", "exceptions explained", "الملاحظات المشروحة") : t("No exceptions", "لا ملاحظات"), decisionLabel(ev.decision, s)];
    return '<ol class="ld-six">' + SIX.map(function (name, i) {
      var state = i < done ? " is-done" : i === done ? " is-now" : "";
      return '<li class="' + state + '"><span class="n">' + (i < done ? "✓" : i + 1) + "</span><b>" + name + "</b><small>" + (i < done ? subs[i] : "&nbsp;") + "</small></li>";
    }).join("") + "</ol>";
  }
  function excCard(x, s) {
    var f = x.r.fail, on = A.ui.hl && A.ui.hl.doc === f.doc && A.ui.hl.f === f.f;
    return '<div class="issue is-open' + (on ? " is-shown" : "") + '"><button type="button" class="issue-head" data-a="hl" data-m="t" data-doc="' + f.doc + '" data-f="' + f.f + '">' +
      '<span class="ri">!</span><span class="issue-title"><strong>' + f.title + "</strong><small>" + outcomeLabel(x.c.outcome, s) + '</small></span><span class="ld-show">' + ico("eye") + " " + t("Show", "عرض") + "</span></button>" +
      '<div class="issue-body"><div><h6>' + t("Found in", "الموضع") + "</h6><p>" + f.where + "</p></div><div><h6>" + t("Reason", "السبب") + "</h6><p>" + f.reason(x.c.p, x.plabel) + "</p></div>" +
      '<div class="issue-action"><h6>' + t("Required corrective action", "الإجراء التصحيحي المطلوب") + "</h6><p>" + f.action + "</p></div>" +
      (x.r.editable ? '<div><button type="button" class="btn btn-ghost btn-sm" data-a="to-rule" data-id="' + x.r.id + '">' + ico("pencil") + " " + t("Change this rule", "تغيير هذه القاعدة") + "</button></div>" : "") + "</div></div>";
  }
  function t0() {
    var s = A.sec(), state = tst(), u = A.ui, ev = now(s);
    var left = A.viewer("t", s.docs, { fresh: true, dot: function (d) { return state.ran && ev.fails.some(function (x) { return x.r.fail.doc === d.id; }); } });
    var right;
    if (u.busy === "verify") {
      right = H.phead(t("Verifying the transaction…", "جارٍ التحقق من المعاملة…"), t("The same six steps as on our website, on your file.", "الخطوات الست نفسها المعروضة في موقعنا، مطبَّقة على ملفك.")) + sixHtml(u.vstep, ev, s);
    } else if (!state.ran) {
      right = H.note(s.bridge, "info") +
        H.phead(t("The rules for this transaction", "قواعد هذه المعاملة"), t("Written by the business team as plain sentences, with no code. You can change the marked ones in the next step.", "يكتبها فريق العمل بجمل بسيطة ودون برمجة. يمكنك تغيير القواعد المميَّزة في الخطوة التالية.")) +
        '<ol class="ld-rules">' + s.rules.map(function (r) {
          var c = cfgFrom(state.rules)(r);
          return "<li" + (c.on ? "" : ' class="is-off"') + "><span>" + sentence(r, c) + "</span>" + (r.editable ? '<em class="ld-editable">' + ico("pencil") + " " + t("You can change this", "يمكنك تغييرها") + "</em>" : "") + "</li>";
        }).join("") + "</ol>" +
        '<div class="ld-actions"><button type="button" class="btn btn-primary" data-a="verify">' + t("Verify this transaction", "تحقّق من هذه المعاملة") + " " + ico("arrow") + "</button></div>";
    } else {
      var sub = ev.decision === "approved" ? t("No exceptions. Approved straight through, with no reviewer.", "لا ملاحظات. اعتُمدت مباشرة دون مراجِع.")
        : ev.decision === "review" ? t("Waiting for a reviewer's decision.", "بانتظار قرار المراجِع.")
        : t("Returned automatically, with the corrective actions below.", "أُعيدت تلقائيًا مع الإجراءات التصحيحية أدناه.");
      right = sixHtml(6, ev, s) +
        '<div class="ld-decision ' + ev.decision + (u.just ? " is-fresh" : "") + '"><div><small>' + s.tx.id + " · " + t("Decision", "القرار") + "</small>" + statusPill(ev.decision, s) + "<p>" + sub + "</p></div>" +
          '<div class="ld-counts"><span><b>' + ev.fails.length + "</b>" + t("exceptions", "ملاحظات") + "</span><span><b>" + ev.passed.length + "</b>" + t("checks passed", "فحوص مطابقة") + "</span></div></div>" +
        ev.fails.map(function (x) { return excCard(x, s); }).join("") +
        '<details class="ld-passed"><summary>' + cnt(ev.passed.length, "check passed", "checks passed", "الفحوص المطابقة") + "</summary>" +
          ev.passed.map(function (x) { return '<div class="ld-check pass"><span class="ri">✓</span><div><strong>' + sentence(x.r, x.c) + "</strong><small>" + x.r.pass + "</small></div></div>"; }).join("") + "</details>" +
        sync(ev, s) +
        '<div class="ld-actions"><button type="button" class="ld-linkbtn" data-a="verify">' + ico("undo") + " " + t("Run it again", "شغّلها مجددًا") + "</button></div>";
    }
    return H.grid(left, right);
  }
  A.act.verify = function () {
    var u = A.ui; u.busy = "verify"; u.vstep = 0; u.hl = null; A.render();
    (function tick() {
      setTimeout(function () {
        if (A.ui !== u) return;                    // the visitor moved on
        u.vstep += 1;
        if (u.vstep >= 6) { u.busy = null; u.just = true; tst().ran = true; A.save(); }
        A.render();
        if (u.vstep < 6) tick();
      }, reduceMotion ? 120 : 460);
    })();
    return false;
  };
  A.act["to-rule"] = function (el) {
    var state = tst(), id = el.dataset.id;
    state.tab = 1; state.max = Math.max(state.max, 1);
    A.resetUi().focusRule = id;
    A.save(); A.render(); A.toStage();
    return false;
  };

  /* ---------- Step 2: change a rule ---------- */
  function draft() { var u = A.ui; if (!u.draft) u.draft = JSON.parse(JSON.stringify(tst().rules)); return u.draft; }
  function setDraft(id, k, v) { var d = draft(); (d[id] = d[id] || {})[k] = v; }
  function dirty() { return JSON.stringify(draft()) !== JSON.stringify(tst().rules); }
  function ruleCard(r, s) {
    var c = cfgFrom(draft())(r), ctrl;
    if (r.param && r.param.type === "choice") {
      ctrl = '<select class="ld-pin" data-i="rule-p" data-id="' + r.id + '">' + r.param.options.map(function (o) { return '<option value="' + o[0] + '"' + (String(c.p) === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
    } else if (r.param) {
      ctrl = '<input class="ld-pin ltr" type="number" inputmode="numeric" data-i="rule-p" data-id="' + r.id + '" min="' + r.param.min + '" max="' + r.param.max + '" step="' + r.param.step + '" value="' + c.p + '">';
    }
    var chips = r.param && r.param.chips ? '<div class="ld-pchips"><span>' + t("Try", "جرّب") + "</span>" + r.param.chips.map(function (v) {
      return '<button type="button" class="ld-fchip' + (+c.p === v ? " is-on" : "") + '" data-a="rule-chip" data-id="' + r.id + '" data-v="' + v + '">' + A.num(v) + (r.text.indexOf("{p}%") >= 0 ? "%" : "") + "</button>"; }).join("") + "</div>" : "";
    return '<div class="ld-rule' + (A.ui.focusRule === r.id ? " is-focus" : "") + (c.on ? "" : " is-off") + '">' +
      '<p class="ld-rule-text">' + (ctrl ? r.text.replace("{p}", ctrl) : r.text) + "</p>" + chips +
      '<div class="ld-rule-opts">' +
        (r.toggle ? '<button type="button" class="ld-switch" role="switch" aria-checked="' + c.on + '" data-a="rule-on" data-id="' + r.id + '"><span>' + (c.on ? t("Rule is on", "القاعدة مفعّلة") : t("Rule is off", "القاعدة معطّلة")) + '</span><i aria-hidden="true"></i></button>' : "") +
        "<label>" + t("If it fails", "عند عدم الاستيفاء") + ' <select data-i="rule-out" data-id="' + r.id + '">' +
          '<option value="return"' + (c.outcome === "return" ? " selected" : "") + ">" + t("return the case to ", "تُعاد الحالة إلى ") + s.party + "</option>" +
          '<option value="review"' + (c.outcome === "review" ? " selected" : "") + ">" + t("send the case to a reviewer", "تُحال الحالة إلى المراجِع") + "</option></select></label>" +
      "</div></div>";
  }
  function resultCard(title, ev, s, other, isAfter) {
    var ids = ev.fails.map(function (x) { return x.r.id; }), otherIds = other.fails.map(function (x) { return x.r.id; });
    var rows = ev.fails.map(function (x) {
      var isNew = isAfter && otherIds.indexOf(x.r.id) < 0;
      return '<li class="open"><span class="ri">!</span><span>' + x.r.fail.title + "</span>" + (isNew ? "<em>" + t("New", "جديدة") + "</em>" : "") + "</li>";
    }).join("") + (isAfter ? other.fails.filter(function (x) { return ids.indexOf(x.r.id) < 0; }).map(function (x) {
      return '<li class="cleared"><span class="ri">✓</span><span>' + x.r.fail.title + "</span><em>" + t("Cleared", "زالت") + "</em></li>";
    }).join("") : "");
    return '<div class="ld-ba' + (isAfter ? " is-after" : "") + '"><h3>' + title + "</h3>" + statusPill(ev.decision, s) +
      '<ul class="ld-balist">' + (rows || '<li class="cleared"><span class="ri">✓</span><span>' + t("No exceptions", "لا ملاحظات") + "</span></li>") + "</ul></div>";
  }
  function t1() {
    var s = A.sec(), state = tst(), u = A.ui, b = base(s), cur = now(s);
    var editable = s.rules.filter(function (r) { return r.editable; }), fixed = s.rules.filter(function (r) { return !r.editable; });
    var left = H.phead(t("Change a rule and re-check", "غيّر قاعدة وأعد الفحص"),
        t("Edit the highlighted part of a rule, or what happens when it fails. Only the checks run again: the documents are not read twice.", "عدّل الجزء المميَّز من القاعدة أو ما يحدث عند عدم استيفائها. تُعاد الفحوص فقط، ولا تُقرأ المستندات مرة ثانية.")) +
      editable.map(function (r) { return ruleCard(r, s); }).join("") +
      '<div class="ld-actions"><button type="button" class="btn btn-primary btn-sm" data-a="rule-apply"' + (dirty() && !u.busy ? "" : " disabled") + ">" + (u.busy === "recheck" ? t("Re-checking…", "جارٍ إعادة الفحص…") : t("Apply and re-check", "طبّق وأعد الفحص")) + "</button>" +
        '<button type="button" class="btn btn-ghost btn-sm" data-a="rule-reset">' + ico("undo") + " " + t("Reset to default", "إعادة الضبط الافتراضي") + "</button></div>" +
      '<p class="ld-privacy">' + ico("lock") + "<span>" + t("Your changes stay in your own session. Other visitors keep the default rules.", "تبقى تغييراتك ضمن جلستك فقط، ويظل الزوار الآخرون على القواعد الافتراضية.") + "</span></p>" +
      '<details class="ld-passed"><summary>' + t("Rules that are fixed in this demo: ", "قواعد ثابتة في هذا العرض: ") + fixed.length + "</summary>" +
        fixed.map(function (r) { return '<div class="ld-check"><span class="ri">' + ico("lock") + "</span><div><strong>" + r.text + "</strong></div></div>"; }).join("") + "</details>";

    var cleared = b.fails.filter(function (x) { return !cur.fails.some(function (y) { return y.r.id === x.r.id; }); });
    var added = cur.fails.filter(function (x) { return !b.fails.some(function (y) { return y.r.id === x.r.id; }); });
    var changed = b.decision !== cur.decision
      ? t("The decision changed from “" + decisionLabel(b.decision, s) + "” to “" + decisionLabel(cur.decision, s) + "”.", "تغيّر القرار من «" + decisionLabel(b.decision, s) + "» إلى «" + decisionLabel(cur.decision, s) + "».")
      : cleared.length || added.length ? t("The decision is the same, but the exceptions changed.", "القرار لم يتغيّر، لكن الملاحظات تغيّرت.")
      : t("Same result as with the default rules.", "النتيجة نفسها كما في القواعد الافتراضية.");
    var stuck = cur.fails.filter(function (x) { return !x.r.editable; })[0];
    var right = '<div class="ld-bawrap' + (u.just ? " is-fresh" : "") + '">' + resultCard(t("Before · default rules", "قبل · القواعد الافتراضية"), b, s, cur, false) +
      (state.applied ? resultCard(t("After · your rules", "بعد · قواعدك"), cur, s, b, true)
        : '<div class="ld-ba is-after is-wait"><h3>' + t("After · your rules", "بعد · قواعدك") + "</h3><p>" + t("Apply a change to see the new result here, side by side.", "طبّق تغييرًا لترى النتيجة الجديدة هنا جنبًا إلى جنب.") + "</p></div>") + "</div>" +
      (state.applied ? '<div class="ld-changed"><b>' + changed + "</b><span>" + t("Re-checked in 0.4 seconds, without reading the documents again.", "أُعيد الفحص في 0.4 ثانية دون قراءة المستندات من جديد.") + "</span></div>" +
        (stuck ? H.note(t("“" + stuck.r.fail.title + "” is still caught. Tuning a rule changes your policy; it does not hide a real defect.", "ما زالت الملاحظة «" + stuck.r.fail.title + "» قائمة. تعديل القاعدة يغيّر سياستك، لكنه لا يخفي خللًا فعليًا."), "info") : "") : "");
    return H.grid(left, right, "even");
  }
  function syncApply() { var b = document.querySelector('#ld-view [data-a="rule-apply"]'); if (b) b.disabled = !dirty(); }
  A.input["rule-p"] = function (el) {
    var r = A.sec().rules.filter(function (x) { return x.id === el.dataset.id; })[0];
    setDraft(r.id, "p", r.param.type === "choice" ? el.value : (el.value === "" ? r.param.v : +el.value));
    if (el.tagName === "SELECT") A.render(); else syncApply();
  };
  A.input["rule-out"] = function (el) { setDraft(el.dataset.id, "outcome", el.value); A.render(); };
  A.act["rule-chip"] = function (el) { setDraft(el.dataset.id, "p", +el.dataset.v); };
  A.act["rule-on"] = function (el) { var c = cfgFrom(draft())({ id: el.dataset.id }); setDraft(el.dataset.id, "on", !c.on); };
  A.act["rule-apply"] = function () {
    var s = A.sec(), d = draft();
    s.rules.forEach(function (r) {       // keep numbers inside the allowed range
      if (r.param && r.param.type === "number" && d[r.id] && d[r.id].p != null) d[r.id].p = Math.min(r.param.max, Math.max(r.param.min, +d[r.id].p || 0));
    });
    A.busy("recheck", 550, function () { var state = tst(); state.rules = JSON.parse(JSON.stringify(d)); state.applied = true; state.final = null; A.ui.draft = null; A.ui.just = true; });
    return false;
  };
  A.act["rule-reset"] = function () { var state = tst(); state.rules = {}; state.final = null; A.ui.draft = null; A.ui.focusRule = null; };

  /* ---------- Step 3: decide and audit ---------- */
  function finalOf(ev) { var state = tst(); return ev.decision === "review" ? state.final : ev.decision; }
  function auditBody(s, ev) {
    var state = tst(), fin = finalOf(ev), edited = Object.keys(state.rules).length > 0;
    var by = ev.decision === "review" ? (fin ? t("Reviewer (you)", "المراجِع (أنت)") : t("Waiting for a reviewer", "بانتظار المراجِع")) : t("Automatic", "تلقائي");
    return '<table class="au-meta"><tr><th>' + t("Transaction", "المعاملة") + "</th><td>" + s.tx.id + " · " + s.tx.label + "</td></tr>" +
      "<tr><th>" + t("Received", "تاريخ الاستلام") + "</th><td>" + s.date + "</td></tr>" +
      "<tr><th>" + t("Documents", "المستندات") + "</th><td>" + s.docs.map(function (d) { return d.label + " (" + d.pages + ")"; }).join(SEP) + "</td></tr>" +
      "<tr><th>" + t("Rule set", "مجموعة القواعد") + "</th><td>" + (edited ? t("Edited in this session", "معدّلة في هذه الجلسة") : t("Default rules", "القواعد الافتراضية")) + "</td></tr>" +
      "<tr><th>" + t("Decision", "القرار") + "</th><td><b>" + (fin ? decisionLabel(fin, s) : decisionLabel("review", s)) + "</b> · " + by + "</td></tr></table>" +
      "<h4>" + t("Checks", "الفحوص") + '</h4><table class="au-checks">' + ev.list.map(function (x) {
        return "<tr><td>" + (x.pass === null ? "–" : x.pass ? "✓" : "!") + "</td><td>" + sentence(x.r, x.c) + "<small>" +
          (x.pass === null ? t("Rule switched off", "القاعدة معطّلة") : x.pass ? x.r.pass : x.r.fail.title + " · " + x.r.fail.action) + "</small></td></tr>";
      }).join("") + "</table>" +
      (edited ? "<h4>" + t("Rule changes", "تغييرات القواعد") + "</h4><ul>" + s.rules.filter(function (r) { return state.rules[r.id]; }).map(function (r) {
        var c = cfgFrom(state.rules)(r), d = cfgFrom({})(r), parts = [];
        if (!c.on) parts.push(t("switched off", "عُطّلت"));
        if (r.param && String(c.p) !== String(d.p)) parts.push(t("value changed from " + plabel(r, d.p) + " to " + plabel(r, c.p), "تغيّرت القيمة من " + plabel(r, d.p) + " إلى " + plabel(r, c.p)));
        if (c.outcome !== d.outcome) parts.push(t("on failure: " + outcomeLabel(c.outcome, s).toLowerCase(), "عند عدم الاستيفاء: " + outcomeLabel(c.outcome, s)));
        return "<li>" + r.text.replace("{p}", "…") + " <small>" + (parts.join(SEP) || t("no change", "دون تغيير")) + "</small></li>";
      }).join("") + "</ul>" : "");
  }
  function t2() {
    var s = A.sec(), state = tst(), ev = now(s), fin = finalOf(ev);
    var left = '<div class="ld-audit"><div class="ld-audit-head"><div><span class="ld-eyebrow">' + t("Virtual audit document", "مستند التدقيق الافتراضي") + "</span><b>" + s.tx.id + "</b></div>" +
      '<button type="button" class="btn btn-ghost btn-sm" data-a="dl-audit">' + ico("download") + " " + t("Download", "تنزيل") + "</button></div>" + auditBody(s, ev) + "</div>";
    var right;
    if (ev.decision === "review") {
      right = '<div class="ld-role">' + ico("user") + "<div><b>" + t("Reviewer view", "عرض المراجِع") + "</b><span>" + t("The rules passed everything they could. This is the part that needs a person.", "أنجزت القواعد كل ما يمكن إنجازه آليًا، وهذا ما يحتاج إلى قرار بشري.") + "</span></div></div>" +
        ev.fails.map(function (x) { return '<div class="issue is-open"><div class="issue-head"><span class="ri">!</span><span class="issue-title"><strong>' + x.r.fail.title + "</strong><small>" + x.r.fail.where + '</small></span></div><div class="issue-body"><div class="issue-action"><h6>' + t("Suggested action", "الإجراء المقترح") + "</h6><p>" + x.r.fail.action + "</p></div></div></div>"; }).join("") +
        (fin ? '<div class="ld-decision ' + fin + ' is-fresh"><div><small>' + t("Your decision", "قرارك") + "</small>" + statusPill(fin, s) + "<p>" + t("Recorded in the audit document with your name and the time.", "سُجّل في مستند التدقيق مع اسمك ووقت القرار.") + "</p></div></div>" +
            '<div class="ld-actions"><button type="button" class="ld-linkbtn" data-a="final" data-v="">' + ico("undo") + " " + t("Change my decision", "تغيير قراري") + "</button></div>"
          : '<div class="ld-actions"><button type="button" class="btn btn-primary" data-a="final" data-v="approved">' + t("Approve", "اعتماد") + "</button>" +
            '<button type="button" class="btn btn-ghost" data-a="final" data-v="returned">' + t("Return to ", "إعادة إلى ") + s.party + "</button></div>");
    } else if (ev.decision === "returned") {
      right = H.phead(t("Returned automatically", "أُعيدت تلقائيًا"), t("A failed rule is set to return the case, so no reviewer is involved. The " + s.partyCap + " receives the corrective actions straight away.", "إحدى القواعد غير المستوفاة مضبوطة على إعادة الحالة، فلا حاجة إلى مراجِع. ويتلقّى " + s.party + " الإجراءات التصحيحية فورًا.")) +
        '<div class="ld-decision returned"><div><small>' + s.tx.id + " · " + t("Decision", "القرار") + "</small>" + statusPill("returned", s) + "</div></div>" +
        H.note(t("To act as the reviewer, relax the rule in the previous step, or set it to send the case to a reviewer.", "لتؤدي دور المراجِع، خفّف القاعدة في الخطوة السابقة، أو اضبطها لتُحيل الحالة إلى المراجِع."), "info") +
        '<div class="ld-actions"><button type="button" class="btn btn-ghost btn-sm" data-a="tab" data-n="1">' + ico("pencil") + " " + t("Change a rule", "تغيير قاعدة") + "</button></div>";
    } else {
      right = H.phead(t("Approved straight through", "اعتُمدت مباشرة"), t("Every rule passed, so the case never reached a reviewer. This is what clean transactions look like.", "استُوفيت جميع القواعد، فلم تصل الحالة إلى المراجِع. هكذا تمرّ المعاملات السليمة.")) +
        '<div class="ld-decision approved"><div><small>' + s.tx.id + " · " + t("Decision", "القرار") + "</small>" + statusPill("approved", s) + "</div></div>";
    }
    var evFinal = fin && fin !== ev.decision ? { fails: ev.fails, decision: fin } : ev;
    right += (fin ? sync(evFinal, s) : "") +
      (state.audit ? H.note(ico("check") + " " + t("Audit document downloaded.", "تم تنزيل مستند التدقيق."), "ok") : "");
    return H.grid(left, right, "even");
  }
  A.act.final = function (el) { tst().final = el.dataset.v || null; };
  A.act["dl-audit"] = function () {
    var s = A.sec(), ev = now(s);
    tst().audit = true;
    A.download(s.tx.id + "-audit.html", "text/html", page(t("Audit document", "مستند التدقيق") + " · " + s.tx.id, auditBody(s, ev)));
  };

  function tEnd() {
    return '<div class="ld-end"><div class="ld-end-head"><h2>' + t("You have finished all three levels.", "أنهيت المستويات الثلاثة.") + '</h2></div><div class="ld-end-cta"><a class="btn btn-primary" href="#/done">' + t("See your summary", "اعرض ملخّصك") + "</a></div></div>";
  }

  A.views.t = [t0, t1, t2];
  A.end.t = tEnd;
  A.req.t = [
    function () { return tst().ran; },
    function () { return tst().applied; },
    function () { return !!finalOf(now(A.sec())); }
  ];
  A.hint.t = [
    t("Click “Verify this transaction” to continue.", "انقر «تحقّق من هذه المعاملة» للمتابعة."),
    t("Change a value, then click “Apply and re-check”.", "غيّر قيمة ثم انقر «طبّق وأعد الفحص»."),
    t("Approve or return the transaction to finish.", "اعتمد المعاملة أو أعدها للإنهاء.")
  ];
  A.did.t = function () {
    var s = tst(), ev = now(A.sec());
    return [
      [t("Verified a complete transaction", "التحقق من معاملة كاملة"), s.ran],
      [t("Changed a rule and re-checked", "تغيير قاعدة وإعادة الفحص"), s.applied],
      [t("Took the decision as a reviewer", "اتخاذ القرار بصفة مراجِع"), !!s.final],
      [t("Downloaded the audit document", "تنزيل مستند التدقيق"), !!s.audit]
    ];
  };
  A.dev.t = function (tab) {
    var s = A.sec(), state = tst(), API = A.api, ev = now(s);
    if (tab === 0) {
      return { req: "curl -X POST " + API + "/transactions \\\n  -H \"Authorization: Bearer $API_KEY\" \\\n  -F \"type=" + s.tx.code + "\" -F \"case_id=" + s.tx.id + "\" \\\n" + s.docs.map(function (d) { return "  -F \"files=@" + d.file + "\""; }).join(" \\\n"),
        res: { transaction_id: s.tx.id, decision: ev.decision, checks_passed: ev.passed.length, exceptions: ev.fails.map(function (x) { return { rule: x.r.id, title: x.r.fail.title, on_failure: x.c.outcome, corrective_action: x.r.fail.action }; }) } };
    }
    if (tab === 1) {
      var r = s.rules.filter(function (x) { return x.editable; })[0], c = cfgFrom(state.rules)(r);
      return { req: "curl -X PATCH " + API + "/transaction-types/" + s.tx.code + "/rules/" + r.id + " \\\n  -H \"Authorization: Bearer $API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '" + JSON.stringify({ value: r.param.type === "number" ? +c.p : c.p, on_failure: c.outcome }) + "'",
        res: { rule: r.id, version: state.applied ? "draft-2" : "v1", rechecked_in_ms: 412, decision_before: base(s).decision, decision_after: ev.decision } };
    }
    var fin = finalOf(ev);
    return { req: "curl -X POST " + API + "/transactions/" + s.tx.id + "/decision \\\n  -H \"Authorization: Bearer $API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '" + JSON.stringify({ decision: fin === "returned" ? "return" : "approve" }) + "'",
      res: { transaction_id: s.tx.id, status: fin || "waiting_for_reviewer", decided_by: ev.decision === "review" ? "reviewer" : "rules", audit_document: "/v1/transactions/" + s.tx.id + "/audit.pdf" } };
  };

  /* ---------- After each redraw: slide the pages into their groups ---------- */
  A.after = function () {
    var u = A.ui;
    if (!u.flip) return;
    var old = u.flip; u.flip = null;
    if (reduceMotion) return;
    document.querySelectorAll("#ld-view .pg[data-pid]").forEach(function (el, i) {
      var o = old[el.dataset.pid];
      if (!o || !el.animate) return;
      var n = el.getBoundingClientRect();
      el.animate([{ transform: "translate(" + (o.left - n.left) + "px," + (o.top - n.top) + "px)" }, { transform: "none" }],
                 { duration: 800, easing: "cubic-bezier(.2,.8,.2,1)", delay: i * 45, fill: "backwards" });
    });
  };

  A.start();
})();
