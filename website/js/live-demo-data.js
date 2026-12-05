/* FotoVerifai live demo prototype: sample data
   Four sectors, each with one packet of documents that is used in all three modes:
   Information Extraction, Document Understanding, Transaction Processing & Audit.
   Everything here is fictional sample data and the results are scripted: no engine is connected.

   Each packet carries the planted problems the demo is built around:
   - one doubtful value (a smudged or handwritten figure, read with low confidence)
   - one expired document
   - one missing stamp or signature
   - one transaction rule that fails by a small margin (the rule the visitor can change)
   To change a packet, edit the documents and rules of its sector below. */
(function () {
  "use strict";

  var isAr = document.documentElement.lang === "ar";
  function t(en, ar) { return isAr ? ar : en; }

  // F(): one field of a document.
  //   v     the true value, as the engine returns it once it is certain
  //   c     confidence (%)
  //   raw   the text printed on the document, when it differs from v
  //   read  what the engine read when the value is doubtful (differs from v)
  //   smudge  position of the smudged character in raw; hw: handwritten; rtl: Arabic value
  //   ask   not part of the standard extraction: only returned when asked for in plain language
  //   off   not printed on the paper (derived from other content)
  function F(k, en, ar, v, c, o) {
    var f = { k: k, label: t(en, ar), en: en, arl: ar, v: v, c: c };
    if (o) for (var x in o) f[x] = o[x];
    return f;
  }

  // Emirates ID, used in three packets.
  function eid(o) {
    return {
      id: o.id, file: o.file, pages: 1, layout: "id", code: "emirates_id", label: o.label, conf: o.conf || 99.6,
      head: { title: "United Arab Emirates", sub: "Identity Card", ar: "الإمارات العربية المتحدة", arSub: "بطاقة هوية" },
      fields: [
        F("id_number", "ID number", "رقم الهوية", o.num, 99.8),
        F("name_ar", "Name (Arabic)", "الاسم (عربي)", o.ar, 93.8, { rtl: true }),
        F("name_en", "Name (English)", "الاسم (إنجليزي)", o.en, 99.4),
        F("nationality", "Nationality", "الجنسية", "United Arab Emirates", 99.6),
        F("date_of_birth", "Date of birth", "تاريخ الميلاد", o.dob[0], 99.3, { raw: o.dob[1] }),
        F("expiry_date", "Expiry date", "تاريخ الانتهاء", o.exp[0], 99.2, { raw: o.exp[1] })
      ],
      sign: [{ k: "sig", label: "Holder's signature", name: o.sig }],
      marks: [{ k: "sig", label: t("Holder's signature", "توقيع حامل البطاقة"), found: true }],
      format: t("ID number has 15 digits and starts with 784", "رقم الهوية من 15 رقمًا ويبدأ بـ 784"),
      expiry: { k: "expiry_date", ok: !o.fresh, text: o.exp[2] },
      fresh: o.fresh || null
    };
  }

  var HAMMAD = { num: "784-1234-1234567-1", en: "Hammad Salem Naser", ar: "حمد سالم ناصر", dob: ["1985-04-12", "12/04/1985"], sig: "H. Naser" };
  var KHALID = { num: "784-1979-5532018-4", en: "Khalid Omar Al Hammadi", ar: "خالد عمر الحمادي", dob: ["1979-06-23", "23/06/1979"], sig: "K. Al Hammadi" };
  var MOHAMMED = { num: "784-1982-6619027-3", en: "Mohammed Ali Al Suwaidi", ar: "محمد علي السويدي", dob: ["1982-01-30", "30/01/1982"], sig: "M. Al Suwaidi" };
  function person(p, o) { var r = {}; for (var k in p) r[k] = p[k]; for (k in o) r[k] = o[k]; return r; }

  var SECTORS = [

    /* ================= Government: commercial licence renewal ================= */
    {
      id: "government", label: t("Government", "الجهات الحكومية"), requestSector: "Government entity",
      party: t("the applicant", "مقدّم الطلب"), partyCap: t("applicant", "مقدّم الطلب"),
      tx: { id: "GOV-55209", code: "commercial_license_renewal", label: t("Commercial licence renewal", "تجديد رخصة تجارية") },
      date: t("20 Oct 2026", "20 أكتوبر 2026"),
      line: {
        x: t("Read the trade licence into the application form.", "قراءة الرخصة التجارية وتعبئة نموذج الطلب منها."),
        u: t("Split a counter scan into application, licence, ID and tenancy contract, and check expiry dates.", "فصل ملف ممسوح من مكتب الخدمة إلى طلب ورخصة وهوية وعقد إيجار، والتحقق من تواريخ الانتهاء."),
        t: t("Licence renewal approved or returned against the service rules.", "اعتماد تجديد الرخصة أو إعادته وفق قواعد الخدمة.")
      },
      scan: { file: "counter_scan_0412.pdf", order: [["ej", 2], ["me", 1], ["af", 1], ["tl", 2], ["ej", 1], ["tl", 1]] },
      systems: [["ServiceNow", t("Case management", "إدارة الطلبات")], ["OpenText", t("ECM", "إدارة المحتوى")]],
      docs: [
        {
          id: "af", file: "application_form.pdf", pages: 1, layout: "form", code: "service_application", conf: 99.0,
          label: t("Application form", "نموذج الطلب"),
          head: { title: "SERVICE APPLICATION", sub: "Commercial licence renewal", ar: "طلب خدمة" },
          fields: [
            F("application_number", "Application number", "رقم الطلب", "APP-2026-55209", 99.7),
            F("service", "Service", "الخدمة", "Licence renewal (1 year)", 98.8),
            F("license_number", "Licence number", "رقم الرخصة", "CN-1048273", 99.5),
            F("trade_name", "Trade name", "الاسم التجاري", "Al Noor General Trading LLC", 99.0),
            F("manager", "Manager", "المدير", "Mohammed Ali Al Suwaidi", 99.2),
            F("submitted_date", "Submission date", "تاريخ التقديم", "2026-10-20", 99.4, { raw: "20/10/2026" })
          ],
          arLabels: { application_number: "رقم الطلب", service: "الخدمة", license_number: "رقم الرخصة", trade_name: "الاسم التجاري", manager: "المدير", submitted_date: "تاريخ التقديم" },
          sign: [{ k: "sig", label: "Applicant signature", name: null }],
          marks: [{ k: "sig", label: t("Applicant signature", "توقيع مقدّم الطلب"), found: false,
            title: t("Applicant signature missing on the application form", "توقيع مقدّم الطلب غير موجود في نموذج الطلب"),
            action: t("Send the form back to be signed by the applicant.", "أعد النموذج ليوقّعه مقدّم الطلب.") }],
          format: t("Application and licence numbers in the expected format", "رقم الطلب ورقم الرخصة بالصيغة المتوقعة")
        },
        {
          id: "tl", file: "trade_license.pdf", pages: 2, layout: "form", code: "trade_license", conf: 99.1,
          label: t("Trade licence", "الرخصة التجارية"),
          head: { title: "COMMERCIAL LICENSE", sub: "Department of Economy · Sample Emirate", ar: "رخصة تجارية" },
          fields: [
            F("license_number", "Licence number", "رقم الرخصة", "CN-1048273", 69.8, { read: "CN-1O48273", smudge: 4 }),
            F("trade_name", "Trade name", "الاسم التجاري", "Al Noor General Trading LLC", 98.9),
            F("trade_name_ar", "Trade name (Arabic)", "الاسم التجاري (عربي)", "النور للتجارة العامة ذ.م.م", 92.6, { rtl: true }),
            F("legal_form", "Legal form", "الشكل القانوني", "Limited Liability Company", 99.2),
            F("activity", "Activity", "النشاط", "General Trading", 88.4),
            F("manager", "Manager", "المدير", "Mohammed Ali Al Suwaidi", 99.0),
            F("expiry_date", "Expiry date", "تاريخ الانتهاء", "2026-11-14", 99.3, { raw: "14/11/2026" })
          ],
          arLabels: { license_number: "رقم الرخصة", trade_name: "الاسم التجاري", trade_name_ar: "الاسم بالعربية", legal_form: "الشكل القانوني", activity: "النشاط", manager: "المدير", expiry_date: "تاريخ الانتهاء" },
          sign: [{ k: "sig", label: "Authorized signatory", name: "A. Rahman" }], stamp: "ok",
          marks: [{ k: "stamp", label: t("Department stamp", "ختم الدائرة"), found: true }],
          format: t("Licence number: CN and 7 digits", "رقم الرخصة: CN متبوعة بـ 7 أرقام"),
          expiry: { k: "expiry_date", ok: true, text: t("14 Nov 2026", "14 نوفمبر 2026") }
        },
        eid(person(MOHAMMED, { id: "me", file: "manager_emirates_id.jpg", label: t("Manager's Emirates ID", "هوية المدير"),
          exp: ["2026-09-02", "02/09/2026", t("2 Sep 2026", "2 سبتمبر 2026")],
          fresh: { expiry_date: ["2029-09-01", "01/09/2029", t("1 Sep 2029", "1 سبتمبر 2029")] } })),
        {
          id: "ej", file: "premises_tenancy.pdf", pages: 2, layout: "letter", code: "tenancy_contract", conf: 98.9,
          label: t("Premises tenancy contract", "عقد إيجار المقر"),
          head: { title: "TENANCY CONTRACT", sub: "Commercial premises · Registered", ar: "عقد إيجار", logo: "SP" },
          meta: ["Contract No. {contract_number}", ""],
          body: [
            "This contract is made between {lessor} (the Lessor) and {tenant} (the Tenant) for {premises}.",
            "The tenancy starts on {start_date} and ends on {end_date}. The annual rent is {annual_rent}, payable in {payments}.",
            "The premises shall be used only as {permitted_use}. Either party may end this contract by giving {notice_period} written notice."
          ],
          fields: [
            F("contract_number", "Contract number", "رقم العقد", "EJ-2025-0098812", 99.5),
            F("lessor", "Lessor", "المؤجر", "Sample Industrial Properties LLC", 98.7),
            F("tenant", "Tenant", "المستأجر", "Al Noor General Trading LLC", 99.1),
            F("premises", "Premises", "المقر", "Shop 14, Sample Industrial Area", 87.9),
            F("start_date", "Start date", "تاريخ البداية", "2025-06-01", 99.3, { raw: "1 June 2025" }),
            F("end_date", "End date", "تاريخ النهاية", "2027-05-31", 99.3, { raw: "31 May 2027" }),
            F("annual_rent", "Annual rent", "الإيجار السنوي", "AED 85,000", 99.0),
            F("payments", "Payment schedule", "طريقة السداد", "Four cheques", 97.2, { ask: true, raw: "four cheques" }),
            F("permitted_use", "Permitted use", "الاستخدام المسموح", "General trading shop", 96.8, { ask: true, raw: "a general trading shop" }),
            F("notice_period", "Notice period", "مدة الإشعار", "90 days", 98.1, { ask: true, raw: "90 days'" })
          ],
          sign: [{ k: "sig", label: "Lessor", name: "S. Properties" }, { k: "sig2", label: "Tenant", name: "M. Al Suwaidi" }],
          marks: [{ k: "sig", label: t("Lessor and tenant signatures", "توقيعا المؤجر والمستأجر"), found: true }],
          format: t("Dates and contract number in the expected format", "التواريخ ورقم العقد بالصيغة المتوقعة"),
          expiry: { k: "end_date", ok: true, text: t("31 May 2027", "31 مايو 2027") }
        }
      ],
      ask: { doc: "ej", items: [
        { q: t("Permitted use of the premises", "الاستخدام المسموح للمقر"), k: "permitted_use", words: ["use", "used", "استخدام"] },
        { q: t("Notice period to end the contract", "مدة الإشعار لإنهاء العقد"), k: "notice_period", words: ["notice", "إشعار"] },
        { q: t("How is the rent paid?", "كيف يُسدَّد الإيجار؟"), k: "payments", words: ["paid", "pay", "cheque", "سداد", "يسدد", "دفع"] }
      ] },
      cross: { label: t("Licence number matches between documents", "رقم الرخصة متطابق بين المستندات"),
               detail: t("Application form ↔ Trade licence", "نموذج الطلب ↔ الرخصة التجارية") },
      bridge: t("The same file as level 2, after document review: the licence number is corrected and the applicant has replaced the expired Emirates ID. The missing signature is still open.",
                "الملف نفسه من المستوى الثاني بعد مراجعة المستندات: صُحّح رقم الرخصة واستبدل مقدّم الطلب الهوية المنتهية. وما زال التوقيع الناقص بانتظار المعالجة."),
      rules: [
        { id: "g1", text: t("The application form, trade licence, manager's Emirates ID and premises tenancy contract must all be present.", "يجب تقديم نموذج الطلب والرخصة التجارية وهوية المدير وعقد إيجار المقر."),
          test: function () { return true; }, pass: t("4 of 4 documents received", "تم استلام 4 من 4 مستندات") },
        { id: "g2", text: t("Identity documents must be valid on the application date.", "يجب أن تكون وثائق الهوية سارية في تاريخ الطلب."),
          test: function () { return true; }, pass: t("Emirates ID valid until 1 Sep 2029", "الهوية الإماراتية سارية حتى 1 سبتمبر 2029") },
        { id: "g3", text: t("The trade licence must be within its renewal window.", "يجب أن تكون الرخصة التجارية ضمن فترة التجديد."),
          test: function () { return true; }, pass: t("Expires 14 Nov 2026; renewal opens 30 days before", "تنتهي في 14 نوفمبر 2026، ويُفتح التجديد قبلها بـ 30 يومًا") },
        { id: "g4", text: t("Trade name and manager must match across the application, licence and Emirates ID, in Arabic and English.", "يجب أن يتطابق الاسم التجاري واسم المدير في الطلب والرخصة والهوية، بالعربية والإنجليزية."),
          test: function () { return true; }, pass: t("النور للتجارة العامة = Al Noor General Trading · محمد علي السويدي = Mohammed Ali Al Suwaidi", "النور للتجارة العامة = Al Noor General Trading · محمد علي السويدي = Mohammed Ali Al Suwaidi") },
        { id: "g5", editable: true, outcome: "return",
          text: t("The premises tenancy must cover {p} of the renewed licence period.", "يجب أن يغطي عقد إيجار المقر {p} من مدة الرخصة المجددة."),
          param: { type: "choice", v: "12", options: [["12", t("the full 12 months", "كامل الـ 12 شهرًا")], ["9", t("at least 9 months", "9 أشهر على الأقل")], ["6", t("at least 6 months", "6 أشهر على الأقل")], ["3", t("at least 3 months", "3 أشهر على الأقل")]] },
          test: function (p) { return 6.5 >= +p; },
          pass: t("Tenancy covers 6.5 of the 12 months", "يغطي عقد الإيجار 6.5 من 12 شهرًا"),
          fail: { doc: "ej", f: "end_date",
            title: t("Tenancy ends before the renewed licence period", "ينتهي عقد الإيجار قبل نهاية مدة الرخصة المجددة"),
            where: t("Premises tenancy contract · End date ↔ Renewed licence period", "عقد إيجار المقر · تاريخ النهاية ↔ مدة الرخصة المجددة"),
            reason: function (p, label) { return t("The tenancy ends on 31 May 2027. The renewed licence would run from 15 Nov 2026 to 14 Nov 2027, so the tenancy covers 6.5 of its 12 months. Your rule requires " + label + ".",
              "ينتهي عقد الإيجار في 31 مايو 2027، بينما تمتد الرخصة المجددة من 15 نوفمبر 2026 إلى 14 نوفمبر 2027، أي أن العقد يغطي 6.5 من 12 شهرًا. وتشترط قاعدتك " + label + "."); },
            action: t("Request a renewed or extended tenancy contract valid until 14 Nov 2027.", "اطلب عقد إيجار مجددًا أو ممددًا ساريًا حتى 14 نوفمبر 2027.") } },
        { id: "g6", outcome: "review",
          text: t("The application form must be signed by the applicant.", "يجب أن يكون نموذج الطلب موقّعًا من مقدّم الطلب."),
          test: function () { return false; },
          fail: { doc: "af", f: "sig",
            title: t("Applicant signature missing on the application form", "توقيع مقدّم الطلب غير موجود في نموذج الطلب"),
            where: t("Application form · Applicant signature", "نموذج الطلب · توقيع مقدّم الطلب"),
            reason: function () { return t("The signature box on the application form is empty. Your rule requires the applicant's signature.", "خانة التوقيع في نموذج الطلب فارغة، وتشترط قاعدتك توقيع مقدّم الطلب."); },
            action: t("Ask the applicant to sign the form, or accept the digital identity used at submission.", "اطلب من مقدّم الطلب توقيع النموذج، أو اعتمد الهوية الرقمية المستخدمة عند التقديم.") } }
      ]
    },

    /* ================= Banking: personal finance application ================= */
    {
      id: "banking", label: t("Banking", "البنوك"), requestSector: "Banking & financial services",
      party: t("the customer", "العميل"), partyCap: t("customer", "العميل"),
      tx: { id: "BNK-20418", code: "personal_finance_application", label: t("Personal finance application", "طلب تمويل شخصي") },
      date: t("20 Oct 2026", "20 أكتوبر 2026"),
      line: {
        x: t("Read the Emirates ID and passport to pre-fill onboarding.", "قراءة الهوية الإماراتية وجواز السفر لتعبئة بيانات العميل مسبقًا."),
        u: t("Sort the customer file and find the missing stamp on the salary certificate.", "فرز ملف العميل واكتشاف الختم الناقص في شهادة الراتب."),
        t: t("Finance application decided: salary rules and Arabic-English name match.", "البتّ في طلب التمويل: قواعد الراتب ومطابقة الاسم بالعربية والإنجليزية.")
      },
      scan: { file: "customer_file_20418.pdf", order: [["bs", 2], ["eid", 1], ["sc", 1], ["bs", 1], ["pp", 1], ["bs", 3]] },
      systems: [["Temenos T24", t("Core banking", "النظام المصرفي الأساسي")], ["Salesforce", t("CRM", "إدارة علاقات العملاء")]],
      docs: [
        eid(person(HAMMAD, { id: "eid", file: "emirates_id.jpg", label: t("Emirates ID", "الهوية الإماراتية"),
          exp: ["2026-08-14", "14/08/2026", t("14 Aug 2026", "14 أغسطس 2026")],
          fresh: { expiry_date: ["2029-08-13", "13/08/2029", t("13 Aug 2029", "13 أغسطس 2029")] } })),
        {
          id: "pp", file: "passport.jpg", pages: 1, layout: "passport", code: "passport", conf: 99.3,
          label: t("Passport", "جواز السفر"),
          head: { title: "PASSPORT", sub: "United Arab Emirates", ar: "جواز سفر" },
          fields: [
            F("passport_number", "Passport number", "رقم الجواز", "N7310482", 99.5),
            F("surname", "Surname", "اسم العائلة", "NASSER", 99.2),
            F("given_names", "Given names", "الاسم", "HAMAD SALEM", 99.0),
            F("nationality", "Nationality", "الجنسية", "ARE", 99.8),
            F("date_of_birth", "Date of birth", "تاريخ الميلاد", "1985-04-12", 99.4, { raw: "12 APR 1985" }),
            F("expiry_date", "Expiry date", "تاريخ الانتهاء", "2031-05-19", 99.3, { raw: "19 MAY 2031" })
          ],
          mrz: ["P<ARENASSER<<HAMAD<SALEM<<<<<<<<<<<<<<<<<<<<", "N7310482<8ARE8504124M3105191<<<<<<<<<<<<<<02"],
          format: t("Machine-readable zone check digits are valid", "أرقام التحقق في منطقة القراءة الآلية صحيحة"),
          expiry: { k: "expiry_date", ok: true, text: t("19 May 2031", "19 مايو 2031") }
        },
        {
          id: "sc", file: "salary_certificate.pdf", pages: 1, layout: "letter", code: "salary_certificate", conf: 98.9,
          label: t("Salary certificate", "شهادة الراتب"),
          head: { title: "Gulf Horizon Logistics LLC", sub: "P.O. Box 00000, Dubai, UAE", logo: "GH" },
          meta: ["Ref: {reference}", "Date: {issue_date}"], heading: "SALARY CERTIFICATE",
          body: [
            "To whom it may concern,",
            "This is to certify that Mr. {employee_name}, holder of Emirates ID no. {emirates_id}, has been employed with {employer} since {joining_date} and currently holds the position of {position}.",
            "His total monthly salary is {monthly_salary} (Twenty-Eight Thousand Dirhams only), paid by bank transfer to his account with {salary_bank}.",
            "This certificate is issued at the request of the employee without any liability on the company."
          ],
          fields: [
            F("employee_name", "Employee name", "اسم الموظف", "Hammad Salem Naser", 99.3),
            F("emirates_id", "Emirates ID", "رقم الهوية", "784-1234-1234567-1", 99.2),
            F("employer", "Employer", "جهة العمل", "Gulf Horizon Logistics LLC", 98.6),
            F("position", "Position", "المسمى الوظيفي", "Operations Manager", 87.3),
            F("joining_date", "Date of joining", "تاريخ الالتحاق", "2019-03-10", 98.9, { raw: "10 March 2019" }),
            F("monthly_salary", "Monthly salary", "الراتب الشهري", "AED 28,000.00", 71.4, { read: "AED 23,000.00", smudge: 5 }),
            F("issue_date", "Issue date", "تاريخ الإصدار", "2026-10-02", 99.1, { raw: "02 Oct 2026" }),
            F("reference", "Reference", "المرجع", "GHL/HR/SC/2026/0442", 97.9, { ask: true }),
            F("salary_bank", "Salary bank", "بنك تحويل الراتب", "Sample Bank PJSC", 98.2, { ask: true }),
            F("signatory", "Signed by", "الموقّع", "S. Nair, HR Manager", 96.4, { ask: true, off: true })
          ],
          sign: [{ k: "signatory", label: "S. Nair · HR Manager", name: "S. Nair" }], stamp: "missing",
          marks: [
            { k: "signatory", label: t("HR signature", "توقيع الموارد البشرية"), found: true },
            { k: "stamp", label: t("Company stamp", "ختم الشركة"), found: false,
              title: t("Company stamp missing on the salary certificate", "ختم الشركة غير موجود على شهادة الراتب"),
              action: t("Send it back for a stamped copy from the employer.", "أعدها لطلب نسخة مختومة من جهة العمل.") }
          ],
          format: t("Emirates ID number and dates in the expected format", "رقم الهوية والتواريخ بالصيغة المتوقعة")
        },
        {
          id: "bs", file: "bank_statement.pdf", pages: 3, layout: "form", code: "bank_statement", conf: 99.1,
          label: t("Bank statement", "كشف الحساب البنكي"),
          head: { title: "Sample Bank PJSC", sub: "Account statement", ar: "كشف حساب" },
          fields: [
            F("account_holder", "Account holder", "صاحب الحساب", "Hammad Salem Naser", 99.2),
            F("iban", "IBAN", "رقم الآيبان", "AE07 0331 2345 6789 0123 456", 99.7),
            F("period", "Statement period", "فترة الكشف", "2026-07-01 → 2026-09-30", 98.8, { raw: "01/07/2026 – 30/09/2026" }),
            F("salary_credits", "Salary credits", "إيداعات الراتب", "3 × AED 27,104.00", 91.5, { off: true }),
            F("closing_balance", "Closing balance", "الرصيد الختامي", "AED 50,216.18", 99.4)
          ],
          arLabels: { account_holder: "صاحب الحساب", iban: "رقم الآيبان", period: "فترة الكشف", closing_balance: "الرصيد الختامي" },
          tableAfter: "period",
          table: { head: ["Date", "Description", "Amount"], rows: [
            ["27/07", "SALARY GULF HORIZON", "+27,104.00", "salary_credits"], ["02/08", "RENT PAYMENT", "-9,500.00"],
            ["27/08", "SALARY GULF HORIZON", "+27,104.00", "salary_credits"], ["27/09", "SALARY GULF HORIZON", "+27,104.00", "salary_credits"]
          ] },
          format: t("IBAN has 23 characters and a valid checksum", "الآيبان من 23 خانة ورقم التحقق سليم")
        }
      ],
      ask: { doc: "sc", items: [
        { q: t("Which bank is the salary paid to?", "إلى أي بنك يُحوَّل الراتب؟"), k: "salary_bank", words: ["bank", "بنك"] },
        { q: t("Who signed the certificate?", "من وقّع الشهادة؟"), k: "signatory", words: ["sign", "وقّع", "وقع", "توقيع"] },
        { q: t("Reference number of the letter", "الرقم المرجعي للخطاب"), k: "reference", words: ["ref", "مرجع"] }
      ] },
      cross: { label: t("Emirates ID number matches between documents", "رقم الهوية الإماراتية متطابق بين المستندات"),
               detail: t("Salary certificate ↔ Emirates ID", "شهادة الراتب ↔ الهوية الإماراتية") },
      bridge: t("The same file as level 2, after document review: the salary is corrected and the customer has replaced the expired Emirates ID. The missing stamp is still open.",
                "الملف نفسه من المستوى الثاني بعد مراجعة المستندات: صُحّح الراتب واستبدل العميل الهوية المنتهية. وما زال الختم الناقص بانتظار المعالجة."),
      rules: [
        { id: "b1", text: t("Emirates ID, passport, salary certificate and a 3-month bank statement must all be present.", "يجب تقديم الهوية الإماراتية وجواز السفر وشهادة الراتب وكشف حساب لثلاثة أشهر."),
          test: function () { return true; }, pass: t("4 of 4 documents received", "تم استلام 4 من 4 مستندات") },
        { id: "b2", text: t("Identity documents must be valid on the application date.", "يجب أن تكون وثائق الهوية سارية في تاريخ الطلب."),
          test: function () { return true; }, pass: t("Emirates ID valid until 13 Aug 2029 · passport until 19 May 2031", "الهوية سارية حتى 13 أغسطس 2029 · الجواز حتى 19 مايو 2031") },
        { id: "b3", text: t("The customer's name must match on every document, in Arabic and English.", "يجب أن يتطابق اسم العميل في جميع المستندات، بالعربية والإنجليزية."),
          test: function () { return true; }, pass: t("HAMAD SALEM NASSER on the passport = حمد سالم ناصر on the Emirates ID = Hammad Salem Naser elsewhere", "HAMAD SALEM NASSER في الجواز = حمد سالم ناصر في الهوية = Hammad Salem Naser في بقية المستندات") },
        { id: "b4", editable: true, outcome: "return",
          text: t("The monthly salary must be at least AED {p}.", "يجب ألا يقل الراتب الشهري عن {p} درهم."),
          param: { type: "number", v: 15000, min: 0, max: 60000, step: 1000, chips: [10000, 15000, 30000] },
          test: function (p) { return 28000 >= +p; },
          pass: t("Certified salary is AED 28,000", "الراتب المعتمد 28,000 درهم"),
          fail: { doc: "sc", f: "monthly_salary",
            title: t("Salary is below the minimum", "الراتب أقل من الحد الأدنى"),
            where: t("Salary certificate · Monthly salary", "شهادة الراتب · الراتب الشهري"),
            reason: function (p, label) { return t("The certified salary is AED 28,000. Your rule requires at least AED " + label + ".", "الراتب المعتمد 28,000 درهم، وتشترط قاعدتك ألا يقل عن " + label + " درهم."); },
            action: t("Decline the application or offer a product with a lower salary requirement.", "ارفض الطلب أو اعرض منتجًا بحد أدنى أقل للراتب.") } },
        { id: "b5", editable: true, outcome: "return",
          text: t("Salary credits on the bank statement must be within {p}% of the certified salary.", "يجب ألا تختلف إيداعات الراتب في كشف الحساب عن الراتب المعتمد بأكثر من {p}%."),
          param: { type: "number", v: 2, min: 0, max: 20, step: 1, chips: [2, 5, 10] },
          test: function (p) { return 3.2 <= +p; },
          pass: t("Credits are 3.2% below the certified salary", "الإيداعات أقل من الراتب المعتمد بـ 3.2%"),
          fail: { doc: "bs", f: "salary_credits",
            title: t("Salary credits differ from the certified salary", "إيداعات الراتب تختلف عن الراتب المعتمد"),
            where: t("Salary certificate · Monthly salary ↔ Bank statement · Salary credits", "شهادة الراتب · الراتب الشهري ↔ كشف الحساب · إيداعات الراتب"),
            reason: function (p) { return t("The certificate states AED 28,000.00. The three salary credits are AED 27,104.00 each, which is 3.2% lower. Your rule allows " + p + "%.",
              "تذكر الشهادة راتبًا قدره 28,000.00 درهم، بينما تبلغ كل من إيداعات الراتب الثلاثة 27,104.00 درهم، أي أقل بـ 3.2%. وتسمح قاعدتك بـ " + p + "%."); },
            action: t("Ask the customer for a payslip that explains the difference, or an updated certificate.", "اطلب من العميل قسيمة راتب توضّح الفرق أو شهادة محدّثة.") } },
        { id: "b6", outcome: "review",
          text: t("The salary certificate must be signed and stamped by the employer.", "يجب أن تكون شهادة الراتب موقّعة ومختومة من جهة العمل."),
          test: function () { return false; },
          fail: { doc: "sc", f: "stamp",
            title: t("Company stamp missing on the salary certificate", "ختم الشركة غير موجود على شهادة الراتب"),
            where: t("Salary certificate · Company stamp", "شهادة الراتب · ختم الشركة"),
            reason: function () { return t("The certificate is signed by HR, but no company stamp was detected. Your rule requires both.", "الشهادة موقّعة من الموارد البشرية، لكن لم يُرصد ختم الشركة. وتشترط قاعدتك وجود الاثنين."); },
            action: t("Request a stamped copy from the customer or employer, or accept it after calling the employer.", "اطلب نسخة مختومة من العميل أو جهة العمل، أو اعتمدها بعد الاتصال بجهة العمل.") } }
      ]
    },

    /* ================= Real estate: lease registration ================= */
    {
      id: "real-estate", label: t("Real estate", "العقارات"), requestSector: "Real estate",
      party: t("the applicant", "مقدّم الطلب"), partyCap: t("applicant", "مقدّم الطلب"),
      tx: { id: "RE-30117", code: "lease_registration", label: t("Lease registration", "تسجيل عقد إيجار") },
      date: t("20 Oct 2026", "20 أكتوبر 2026"),
      line: {
        x: t("Read the tenancy contract to fill the registration form.", "قراءة عقد الإيجار لتعبئة نموذج التسجيل."),
        u: t("Sort the lease file, check signatures and match ID numbers to the cards.", "فرز ملف الإيجار والتحقق من التوقيعات ومطابقة أرقام الهوية مع البطاقات."),
        t: t("Lease registration: ownership, power of attorney and the area rule.", "تسجيل عقد الإيجار: الملكية والوكالة وقاعدة المساحة.")
      },
      scan: { file: "lease_file_30117.pdf", order: [["te", 1], ["tc", 2], ["td", 1], ["tc", 1], ["le", 1], ["tc", 3]] },
      systems: [["Microsoft Dynamics 365", t("CRM", "إدارة علاقات العملاء")], ["SharePoint", t("ECM", "إدارة المحتوى")]],
      docs: [
        {
          id: "tc", file: "tenancy_contract.pdf", pages: 3, layout: "form", code: "unified_tenancy_contract", conf: 99.1,
          label: t("Tenancy contract", "عقد الإيجار"),
          head: { title: "TENANCY CONTRACT", sub: "Date 20/10/2026", ar: "عقد إيجار" },
          sections: [
            { en: "Owner / Lessor", ar: "المالك / المؤجر", keys: ["owner_name", "lessor_name", "lessor_emirates_id"] },
            { en: "Tenant", ar: "المستأجر", keys: ["tenant_name", "tenant_emirates_id"] },
            { en: "Property", ar: "العقار", keys: ["property_usage", "building_name", "property_number", "property_area"] },
            { en: "Contract", ar: "العقد", keys: ["contract_start", "contract_end", "annual_rent", "security_deposit", "mode_of_payment"] }
          ],
          fields: [
            F("owner_name", "Owner's name", "اسم المالك", "Khalid Omar Al Hammadi", 98.9),
            F("lessor_name", "Lessor's name", "اسم المؤجر", "Khalid Omar Al Hammadi", 99.2),
            F("lessor_emirates_id", "Lessor's Emirates ID", "الهوية الإماراتية للمؤجر", "784-1979-5532018-4", 99.6),
            F("tenant_name", "Tenant's name", "اسم المستأجر", "Hammad Salem Naser", 99.4),
            F("tenant_emirates_id", "Tenant's Emirates ID", "الهوية الإماراتية للمستأجر", "784-1234-1234567-1", 99.5),
            F("property_usage", "Property usage", "استخدام العقار", "Residential", 99.7),
            F("building_name", "Building", "المبنى", "Sample Residences, Dubai Marina", 88.6),
            F("property_number", "Property number", "رقم العقار", "1204", 99.6),
            F("property_area", "Property area", "مساحة العقار", "115.0 sq m", 98.9),
            F("contract_start", "Contract start", "بداية العقد", "2026-11-01", 99.3, { raw: "01/11/2026" }),
            F("contract_end", "Contract end", "نهاية العقد", "2027-10-31", 99.3, { raw: "31/10/2027" }),
            F("annual_rent", "Annual rent", "الإيجار السنوي", "AED 96,000", 73.2, { read: "AED 90,000", smudge: 5 }),
            F("security_deposit", "Security deposit", "مبلغ التأمين", "AED 4,800", 99.2),
            F("mode_of_payment", "Mode of payment", "طريقة الدفع", "4 cheques", 91.8),
            F("minor_cap", "Minor maintenance limit", "حد الصيانة البسيطة", "AED 500", 97.6, { ask: true }),
            F("major_maintenance", "Major maintenance paid by", "المسؤول عن الصيانة الكبرى", "The lessor", 95.9, { ask: true, raw: "the lessor's responsibility" }),
            F("notice_period", "Notice period", "مدة الإشعار", "90 days", 98.3, { ask: true, raw: "90 days'" })
          ],
          arLabels: { owner_name: "اسم المالك", lessor_name: "اسم المؤجر", lessor_emirates_id: "هوية المؤجر", tenant_name: "اسم المستأجر", tenant_emirates_id: "هوية المستأجر", property_usage: "استخدام العقار", building_name: "المبنى", property_number: "رقم العقار", property_area: "المساحة (م²)", contract_start: "بداية العقد", contract_end: "نهاية العقد", annual_rent: "الإيجار السنوي", security_deposit: "مبلغ التأمين", mode_of_payment: "طريقة الدفع" },
          terms: { en: "Additional terms", ar: "شروط إضافية",
                   text: "The tenant pays for minor maintenance up to {minor_cap}. Major maintenance is {major_maintenance}. Either party must give {notice_period} written notice before renewal." },
          sign: [{ k: "sig", label: "Tenant signature · page 3", name: "H. Naser" }, { k: "sig_lessor", label: "Lessor signature · page 3", name: null }],
          marks: [
            { k: "sig", label: t("Tenant signature", "توقيع المستأجر"), found: true },
            { k: "sig_lessor", label: t("Lessor signature", "توقيع المؤجر"), found: false,
              title: t("Lessor signature missing on page 3 of the contract", "توقيع المؤجر غير موجود في الصفحة 3 من العقد"),
              action: t("Send the contract back to be signed by the lessor.", "أعد العقد ليوقّعه المؤجر.") }
          ],
          format: t("Emirates ID numbers and dates in the expected format", "أرقام الهوية والتواريخ بالصيغة المتوقعة"),
          expiry: { k: "contract_end", ok: true, text: t("31 Oct 2027", "31 أكتوبر 2027") }
        },
        {
          id: "td", file: "title_deed.pdf", pages: 1, layout: "form", code: "title_deed", conf: 99.2,
          label: t("Title deed", "سند الملكية"),
          head: { title: "TITLE DEED", sub: "Sample Land Registry", ar: "سند ملكية" },
          fields: [
            F("deed_number", "Deed number", "رقم السند", "TD-0457731", 99.5),
            F("building", "Building", "المبنى", "Sample Residences, Dubai Marina", 98.9),
            F("unit", "Unit", "الوحدة", "1204", 99.6),
            F("owner", "Registered owner", "المالك المسجّل", "Khalid Omar Al Hammadi", 98.6),
            F("owner_ar", "Registered owner (Arabic)", "المالك المسجّل (عربي)", "خالد عمر الحمادي", 93.1, { rtl: true }),
            F("area", "Area", "المساحة", "112.4 sq m", 99.1),
            F("issue_date", "Issue date", "تاريخ الإصدار", "2021-03-08", 99.2, { raw: "08/03/2021" })
          ],
          arLabels: { deed_number: "رقم السند", building: "المبنى", unit: "الوحدة", owner: "المالك المسجّل", owner_ar: "المالك بالعربية", area: "المساحة", issue_date: "تاريخ الإصدار" },
          sign: [{ k: "sig", label: "Registrar", name: "L. Registrar" }], stamp: "ok",
          marks: [{ k: "stamp", label: t("Registry stamp", "ختم السجل"), found: true }],
          format: t("Deed number in the expected format", "رقم السند بالصيغة المتوقعة")
        },
        eid(person(HAMMAD, { id: "te", file: "tenant_emirates_id.jpg", label: t("Tenant's Emirates ID", "هوية المستأجر"),
          exp: ["2026-09-30", "30/09/2026", t("30 Sep 2026", "30 سبتمبر 2026")],
          fresh: { expiry_date: ["2029-09-29", "29/09/2029", t("29 Sep 2029", "29 سبتمبر 2029")] } })),
        eid(person(KHALID, { id: "le", file: "lessor_emirates_id.jpg", label: t("Lessor's Emirates ID", "هوية المؤجر"), conf: 99.5,
          exp: ["2028-03-17", "17/03/2028", t("17 Mar 2028", "17 مارس 2028")] }))
      ],
      ask: { doc: "tc", items: [
        { q: t("Notice period before renewal", "مدة الإشعار قبل التجديد"), k: "notice_period", words: ["notice", "إشعار"] },
        { q: t("Who pays for major maintenance?", "من يتحمّل الصيانة الكبرى؟"), k: "major_maintenance", words: ["major", "الكبرى"] },
        { q: t("Limit for minor maintenance paid by the tenant", "حد الصيانة البسيطة التي يتحمّلها المستأجر"), k: "minor_cap", words: ["minor", "limit", "البسيطة", "حد"] }
      ] },
      cross: { label: t("Emirates ID numbers match between documents", "أرقام الهوية الإماراتية متطابقة بين المستندات"),
               detail: t("Tenancy contract ↔ Tenant's and lessor's Emirates IDs", "عقد الإيجار ↔ هويتا المستأجر والمؤجر") },
      bridge: t("The same file as level 2, after document review: the annual rent is corrected and the tenant has replaced the expired Emirates ID. The missing signature is still open.",
                "الملف نفسه من المستوى الثاني بعد مراجعة المستندات: صُحّح الإيجار السنوي واستبدل المستأجر الهوية المنتهية. وما زال التوقيع الناقص بانتظار المعالجة."),
      rules: [
        { id: "r1", text: t("The tenancy contract, title deed and both Emirates IDs must all be present.", "يجب تقديم عقد الإيجار وسند الملكية وهويتي الطرفين."),
          test: function () { return true; }, pass: t("4 of 4 documents received", "تم استلام 4 من 4 مستندات") },
        { id: "r2", text: t("Identity documents must be valid on the application date.", "يجب أن تكون وثائق الهوية سارية في تاريخ الطلب."),
          test: function () { return true; }, pass: t("Tenant's ID valid until 29 Sep 2029 · lessor's until 17 Mar 2028", "هوية المستأجر سارية حتى 29 سبتمبر 2029 · وهوية المؤجر حتى 17 مارس 2028") },
        { id: "r3", text: t("The lessor must be the registered owner, or hold a power of attorney.", "يجب أن يكون المؤجر هو المالك المسجّل أو وكيلًا قانونيًا عنه."),
          test: function () { return true; }, pass: t("Khalid Omar Al Hammadi is the registered owner on the title deed", "خالد عمر الحمادي هو المالك المسجّل في سند الملكية") },
        { id: "r4", text: t("Tenant and lessor names must match their Emirates IDs, in Arabic and English.", "يجب أن يتطابق اسما المستأجر والمؤجر مع الهويتين، بالعربية والإنجليزية."),
          test: function () { return true; }, pass: t("حمد سالم ناصر = Hammad Salem Naser · خالد عمر الحمادي = Khalid Omar Al Hammadi", "حمد سالم ناصر = Hammad Salem Naser · خالد عمر الحمادي = Khalid Omar Al Hammadi") },
        { id: "r5", editable: true, outcome: "return",
          text: t("The property area on the contract must match the title deed within {p}%.", "يجب ألا تختلف مساحة العقار في العقد عن سند الملكية بأكثر من {p}%."),
          param: { type: "number", v: 0, min: 0, max: 10, step: 1, chips: [0, 2, 5] },
          test: function (p) { return 2.3 <= +p; },
          pass: t("Contract 115.0 sq m · title deed 112.4 sq m (2.3% apart)", "العقد 115.0 م² · السند 112.4 م² (فرق 2.3%)"),
          fail: { doc: "tc", f: "property_area",
            title: t("Property area differs from the title deed", "مساحة العقار تختلف عن سند الملكية"),
            where: t("Tenancy contract · Property area ↔ Title deed · Area", "عقد الإيجار · مساحة العقار ↔ سند الملكية · المساحة"),
            reason: function (p) { return t("The contract states 115.0 sq m and the title deed states 112.4 sq m, a difference of 2.3%. Your rule allows " + p + "%.",
              "يذكر العقد 115.0 م² ويذكر السند 112.4 م²، أي بفرق 2.3%. وتسمح قاعدتك بـ " + p + "%."); },
            action: t("Ask the lessor to correct the area on the contract to match the title deed.", "اطلب من المؤجر تصحيح المساحة في العقد لتطابق سند الملكية.") } },
        { id: "r6", outcome: "review",
          text: t("The contract must be signed by the tenant and the lessor.", "يجب أن يكون العقد موقّعًا من المستأجر والمؤجر."),
          test: function () { return false; },
          fail: { doc: "tc", f: "sig_lessor",
            title: t("Lessor signature missing on page 3 of the contract", "توقيع المؤجر غير موجود في الصفحة 3 من العقد"),
            where: t("Tenancy contract · Signatures · page 3", "عقد الإيجار · التوقيعات · الصفحة 3"),
            reason: function () { return t("The tenant has signed, but the lessor's signature box is empty. Your rule requires both signatures.", "وقّع المستأجر، لكن خانة توقيع المؤجر فارغة. وتشترط قاعدتك وجود التوقيعين."); },
            action: t("Ask the lessor to sign page 3, or accept the lessor's digital signature if one is on record.", "اطلب من المؤجر توقيع الصفحة 3، أو اعتمد توقيعه الرقمي إن كان مسجّلًا.") } }
      ]
    },

    /* ================= Finance teams: invoice audit ================= */
    {
      id: "finance", label: t("Finance teams", "الإدارات المالية"), sub: t("Retail and FMCG", "التجزئة والسلع الاستهلاكية"), requestSector: "Retail",
      party: t("the supplier", "المورّد"), partyCap: t("supplier", "المورّد"),
      tx: { id: "INV-19204", code: "invoice_audit", label: t("Invoice audit", "تدقيق فاتورة") },
      date: t("20 Oct 2026", "20 أكتوبر 2026"),
      line: {
        x: t("Read an Arabic tax invoice into ERP fields.", "قراءة فاتورة ضريبية بالعربية وتحويلها إلى حقول في نظام ERP."),
        u: t("Split invoice, purchase order and delivery note, and find the missing warehouse stamp.", "فصل الفاتورة وأمر الشراء وإشعار التسليم، واكتشاف ختم المستودع الناقص."),
        t: t("Invoice audit: three-way match and decision.", "تدقيق الفاتورة: مطابقة ثلاثية ثم قرار.")
      },
      scan: { file: "supplier_packet_7741.pdf", order: [["po", 2], ["dn", 1], ["inv", 1], ["po", 1], ["inv", 2]] },
      systems: [["SAP S/4HANA", t("ERP", "تخطيط موارد المؤسسة")], ["SharePoint", t("ECM", "إدارة المحتوى")]],
      docs: [
        {
          id: "inv", file: "tax_invoice.pdf", pages: 2, layout: "form", code: "tax_invoice", conf: 99.4,
          label: t("Tax invoice", "الفاتورة الضريبية"),
          head: { title: "TAX INVOICE", sub: "شركة الواحة للتوريدات ذ.م.م", ar: "فاتورة ضريبية", subAr: true },
          fields: [
            F("invoice_number", "Invoice number", "رقم الفاتورة", "INV-19204", 99.6),
            F("invoice_date", "Invoice date", "تاريخ الفاتورة", "2026-10-12", 99.1, { raw: "١٢/١٠/٢٠٢٦" }),
            F("supplier_ar", "Supplier (Arabic)", "المورّد (عربي)", "شركة الواحة للتوريدات ذ.م.م", 93.4, { rtl: true }),
            F("supplier_trn", "Supplier tax number", "الرقم الضريبي للمورّد", "100234567800003", 99.5),
            F("po_reference", "Purchase order", "أمر الشراء", "PO-7741", 99.3),
            F("quantity", "Quantity", "الكمية", "120", 98.7, { raw: "١٢٠" }),
            F("subtotal", "Subtotal", "الإجمالي قبل الضريبة", "AED 140,000.00", 98.9, { raw: "١٤٠٬٠٠٠٫٠٠" }),
            F("vat", "VAT (5%)", "ضريبة القيمة المضافة (5%)", "AED 7,000.00", 99.0, { raw: "٧٬٠٠٠٫٠٠" }),
            F("total", "Total", "الإجمالي", "AED 147,000.00", 99.2, { raw: "١٤٧٬٠٠٠٫٠٠ درهم" })
          ],
          arOnly: true,
          arLabels: { invoice_number: "رقم الفاتورة", invoice_date: "التاريخ", supplier_ar: "المورّد", supplier_trn: "الرقم الضريبي", po_reference: "أمر الشراء", quantity: "الكمية", subtotal: "الإجمالي قبل الضريبة", vat: "ضريبة القيمة المضافة ٥٪", total: "الإجمالي المستحق" },
          tableAfter: "po_reference",
          table: { rtl: true, head: ["البيان", "الكمية", "المبلغ"], rows: [
            ["خزانة عرض مبرّدة", "١٢٠", "١٣٨٬٠٠٠٫٠٠"], ["رسوم الشحن", "١", "٢٬٠٠٠٫٠٠"]
          ] },
          sign: [{ k: "sig", label: "Supplier", name: "Al Waha" }], stamp: "ok",
          marks: [{ k: "stamp", label: t("Supplier stamp", "ختم المورّد"), found: true }],
          format: t("Tax number has 15 digits; VAT is 5% of the subtotal", "الرقم الضريبي من 15 رقمًا، والضريبة 5% من الإجمالي")
        },
        {
          id: "po", file: "purchase_order.pdf", pages: 2, layout: "form", code: "purchase_order", conf: 99.3,
          label: t("Purchase order", "أمر الشراء"),
          head: { title: "PURCHASE ORDER", sub: "Sample Retail Group LLC", ar: "أمر شراء" },
          fields: [
            F("po_number", "PO number", "رقم أمر الشراء", "PO-7741", 99.6),
            F("po_date", "PO date", "تاريخ أمر الشراء", "2026-09-01", 99.2, { raw: "01/09/2026" }),
            F("valid_until", "Valid until", "صالح حتى", "2026-09-30", 99.0, { raw: "30/09/2026" }),
            F("supplier", "Supplier", "المورّد", "Al Waha Supplies LLC", 98.8),
            F("item", "Item", "الصنف", "Refrigerated display cabinet", 88.9),
            F("quantity", "Quantity", "الكمية", "120", 99.4),
            F("unit_price", "Unit price", "سعر الوحدة", "AED 1,150.00", 99.1),
            F("total", "Total incl. 5% VAT", "الإجمالي شامل الضريبة", "AED 144,900.00", 99.3),
            F("payment_terms", "Payment terms", "شروط الدفع", "45 days from invoice date", 97.4, { ask: true }),
            F("delivery_location", "Delivery location", "مكان التسليم", "Jebel Ali Warehouse 3", 96.9, { ask: true }),
            F("delivery_date", "Delivery date", "تاريخ التسليم", "2026-10-10", 98.0, { ask: true, raw: "10 October 2026" }),
            F("late_penalty", "Late delivery penalty", "غرامة التأخير", "1% of the order value per week", 95.2, { ask: true })
          ],
          arLabels: { po_number: "رقم أمر الشراء", po_date: "التاريخ", valid_until: "صالح حتى", supplier: "المورّد", item: "الصنف", quantity: "الكمية", unit_price: "سعر الوحدة", total: "الإجمالي" },
          terms: { en: "Terms", ar: "الشروط",
                   text: "Payment terms: {payment_terms}. Deliver to {delivery_location} by {delivery_date}. Late delivery penalty: {late_penalty}." },
          sign: [{ k: "sig", label: "Approved by · Procurement", name: "R. Menon" }],
          marks: [{ k: "sig", label: t("Procurement approval signature", "توقيع اعتماد المشتريات"), found: true }],
          format: t("PO number and dates in the expected format", "رقم أمر الشراء والتواريخ بالصيغة المتوقعة"),
          expiry: { k: "valid_until", ok: false, text: t("30 Sep 2026", "30 سبتمبر 2026") },
          fresh: { valid_until: ["2026-12-31", "31/12/2026", t("31 Dec 2026", "31 ديسمبر 2026")] }
        },
        {
          id: "dn", file: "delivery_note.pdf", pages: 1, layout: "form", code: "delivery_note", conf: 98.7,
          label: t("Delivery note", "إشعار التسليم"),
          head: { title: "DELIVERY NOTE", sub: "Al Waha Supplies LLC", ar: "إشعار تسليم" },
          fields: [
            F("delivery_note_number", "Delivery note number", "رقم إشعار التسليم", "DN-5521", 99.4),
            F("delivery_date", "Delivery date", "تاريخ التسليم", "2026-10-08", 99.0, { raw: "08/10/2026" }),
            F("po_reference", "Purchase order", "أمر الشراء", "PO-7741", 99.2),
            F("batch", "Batch", "رقم الدفعة", "B9", 98.4),
            F("quantity_received", "Quantity received", "الكمية المستلمة", "120", 68.2, { read: "126", hw: true }),
            F("received_by", "Received by", "المستلم", "S. Kumar", 86.9, { hw: true })
          ],
          arLabels: { delivery_note_number: "رقم الإشعار", delivery_date: "تاريخ التسليم", po_reference: "أمر الشراء", batch: "رقم الدفعة", quantity_received: "الكمية المستلمة", received_by: "المستلم" },
          sign: [{ k: "sig", label: "Receiver signature", name: "S. Kumar" }], stamp: "missing", stampLabel: "WAREHOUSE<br>STAMP",
          marks: [
            { k: "sig", label: t("Receiver signature", "توقيع المستلم"), found: true },
            { k: "stamp", label: t("Warehouse stamp", "ختم المستودع"), found: false,
              title: t("Warehouse stamp missing on the delivery note", "ختم المستودع غير موجود على إشعار التسليم"),
              action: t("Send it back to the warehouse to be stamped.", "أعده إلى المستودع ليُختم.") }
          ],
          format: t("Delivery note and PO numbers in the expected format", "رقم الإشعار ورقم أمر الشراء بالصيغة المتوقعة")
        }
      ],
      ask: { doc: "po", items: [
        { q: t("Payment terms", "شروط الدفع"), k: "payment_terms", words: ["payment", "terms", "دفع"] },
        { q: t("Where should the goods be delivered?", "أين تُسلَّم البضاعة؟"), k: "delivery_location", words: ["where", "location", "deliver", "أين", "مكان"] },
        { q: t("Late delivery penalty", "غرامة التأخير في التسليم"), k: "late_penalty", words: ["late", "penalty", "غرامة", "تأخير"] }
      ] },
      cross: { label: t("Purchase order number matches between documents", "رقم أمر الشراء متطابق بين المستندات"),
               detail: t("Tax invoice ↔ Purchase order ↔ Delivery note", "الفاتورة الضريبية ↔ أمر الشراء ↔ إشعار التسليم") },
      bridge: t("The same packet as level 2, after document review: the received quantity is corrected and procurement has extended the expired purchase order. The missing stamp is still open.",
                "الحزمة نفسها من المستوى الثاني بعد مراجعة المستندات: صُحّحت الكمية المستلمة ومدّدت المشتريات أمر الشراء المنتهي. وما زال الختم الناقص بانتظار المعالجة."),
      rules: [
        { id: "f1", text: t("Invoice, purchase order and delivery note must all be present, with no duplicate invoice.", "يجب تقديم الفاتورة وأمر الشراء وإشعار التسليم، دون فاتورة مكررة."),
          test: function () { return true; }, pass: t("3 of 3 documents received · INV-19204 has not been submitted before", "تم استلام 3 من 3 مستندات · لم تُقدَّم الفاتورة INV-19204 من قبل") },
        { id: "f2", text: t("The purchase order must be valid on the invoice date.", "يجب أن يكون أمر الشراء ساريًا في تاريخ الفاتورة."),
          test: function () { return true; }, pass: t("Purchase order valid until 31 Dec 2026", "أمر الشراء سارٍ حتى 31 ديسمبر 2026") },
        { id: "f3", text: t("The supplier must be the same on all three documents, in Arabic and English.", "يجب أن يكون المورّد نفسه في المستندات الثلاثة، بالعربية والإنجليزية."),
          test: function () { return true; }, pass: t("شركة الواحة للتوريدات = Al Waha Supplies LLC", "شركة الواحة للتوريدات = Al Waha Supplies LLC") },
        { id: "f4", text: t("Quantities must match across purchase order, invoice and delivery note.", "يجب أن تتطابق الكميات في أمر الشراء والفاتورة وإشعار التسليم."),
          test: function () { return true; }, pass: t("120 ordered · 120 invoiced · 120 received", "120 مطلوبة · 120 مفوترة · 120 مستلمة") },
        { id: "f5", editable: true, outcome: "return",
          text: t("The invoice total must match the purchase order within {p}%.", "يجب ألا يختلف إجمالي الفاتورة عن أمر الشراء بأكثر من {p}%."),
          param: { type: "number", v: 0, min: 0, max: 10, step: 1, chips: [0, 1, 2] },
          test: function (p) { return 1.4 <= +p; },
          pass: t("Invoice AED 147,000.00 · purchase order AED 144,900.00 (1.4% apart)", "الفاتورة 147,000.00 درهم · أمر الشراء 144,900.00 درهم (فرق 1.4%)"),
          fail: { doc: "inv", f: "total",
            title: t("Invoice total is higher than the purchase order", "إجمالي الفاتورة أعلى من أمر الشراء"),
            where: t("Tax invoice · Total ↔ Purchase order · Total", "الفاتورة الضريبية · الإجمالي ↔ أمر الشراء · الإجمالي"),
            reason: function (p) { return t("The invoice total is AED 147,000.00 and the purchase order total is AED 144,900.00. The invoice is 1.4% higher because of a freight line that is not on the order. Your rule allows " + p + "%.",
              "إجمالي الفاتورة 147,000.00 درهم وإجمالي أمر الشراء 144,900.00 درهم. الفاتورة أعلى بـ 1.4% بسبب بند شحن غير وارد في أمر الشراء. وتسمح قاعدتك بـ " + p + "%."); },
            action: t("Ask the supplier for a credit note for the freight charge, or have procurement amend the purchase order.", "اطلب من المورّد إشعارًا دائنًا برسوم الشحن، أو اطلب من المشتريات تعديل أمر الشراء.") } },
        { id: "f6", editable: true, toggle: true, outcome: "review",
          text: t("Delivery notes must carry the warehouse stamp.", "يجب أن يحمل إشعار التسليم ختم المستودع."),
          test: function () { return false; },
          fail: { doc: "dn", f: "stamp",
            title: t("Warehouse stamp missing on the delivery note", "ختم المستودع غير موجود على إشعار التسليم"),
            where: t("Delivery note · Warehouse stamp", "إشعار التسليم · ختم المستودع"),
            reason: function () { return t("The delivery note is signed by the receiver, but no warehouse stamp was detected. Your rule requires the stamp.", "إشعار التسليم موقّع من المستلم، لكن لم يُرصد ختم المستودع. وتشترط قاعدتك وجود الختم."); },
            action: t("Ask the warehouse to stamp the delivery note, or confirm receipt in the ERP goods-received record.", "اطلب من المستودع ختم الإشعار، أو أكّد الاستلام من سجل استلام البضائع في نظام ERP.") } }
      ]
    }
  ];

  // Sectors planned for a later phase: shown on the landing page, not runnable yet.
  var LATER = [
    { label: t("Telecom", "الاتصالات"), tx: t("Corporate lines", "خطوط الشركات") },
    { label: t("Insurance", "التأمين"), tx: t("Vehicle licensing", "ترخيص مركبة") }
  ];

  /* ---------- Template exercise: one structured document in three copies ---------- */
  // Each region: key, suggested field name, type, and its value on copies A, B and C.
  var TEMPLATE = {
    title: "SAMPLE UTILITIES", ar: "فاتورة الخدمات", sub: "Electricity and water bill",
    copies: ["bill_october_A.pdf", "bill_october_B.pdf", "bill_october_C.pdf"],
    regions: [
      { k: "account_number", en: "Account number", ar: "رقم الحساب", name: t("Account number", "رقم الحساب"), type: "number", vals: ["2001457789", "2001998120", "2003340551"] },
      { k: "customer_name", en: "Customer name", ar: "اسم العميل", name: t("Customer name", "اسم العميل"), type: "text_ar", rtl: true, vals: ["حمد سالم ناصر", "خالد عمر الحمادي", "محمد علي السويدي"] },
      { k: "premises", en: "Premises", ar: "العقار", name: t("Premises", "العقار"), type: "text", vals: ["Unit 1204, Sample Residences", "Villa 18, Sample Gardens", "Shop 14, Sample Industrial Area"] },
      { k: "bill_date", en: "Bill date", ar: "تاريخ الفاتورة", name: t("Bill date", "تاريخ الفاتورة"), type: "date", vals: ["05/10/2026", "05/10/2026", "06/10/2026"], norm: ["2026-10-05", "2026-10-05", "2026-10-06"] },
      { k: "due_date", en: "Due date", ar: "تاريخ الاستحقاق", name: t("Due date", "تاريخ الاستحقاق"), type: "date", vals: ["19/10/2026", "19/10/2026", "20/10/2026"], norm: ["2026-10-19", "2026-10-19", "2026-10-20"] },
      { k: "consumption", en: "Consumption", ar: "الاستهلاك", name: t("Consumption", "الاستهلاك"), type: "text", vals: ["1,840 kWh", "3,912 kWh", "11,765 kWh"] },
      { k: "amount_due", en: "Amount due", ar: "المبلغ المستحق", name: t("Amount due", "المبلغ المستحق"), type: "amount", vals: ["AED 612.40", "AED 1,284.75", "AED 3,907.10"] }
    ],
    suggested: ["customer_name", "bill_date", "amount_due"],
    types: {
      number: t("Number", "رقم"), text: t("Text", "نص"), text_ar: t("Text (Arabic)", "نص (عربي)"),
      date: t("Date", "تاريخ"), amount: t("Amount", "مبلغ")
    }
  };

  /* ---------- Gallery of trained document types ----------
     PLACEHOLDER LIST. Replace it with the real list of trained types (about 100).
     [English name, Arabic name, country, category, sample]: "sample" points to a sample document
     as "sector:document" where the prototype has one to show. */
  var COUNTRIES = { uae: t("UAE", "الإمارات"), ksa: t("Saudi Arabia", "السعودية"), egy: t("Egypt", "مصر"), qat: t("Qatar", "قطر"), reg: t("Regional", "إقليمي") };
  var CATEGORIES = { identity: t("Identity", "الهوية"), company: t("Company", "الشركات"), property: t("Property", "العقارات"), vehicle: t("Vehicle", "المركبات"), financial: t("Financial", "المالية"), employment: t("Employment", "التوظيف"), civil: t("Civil records", "الأحوال المدنية") };
  var GALLERY = [
    ["Emirates ID", "الهوية الإماراتية", "uae", "identity", "banking:eid"],
    ["UAE passport", "جواز السفر الإماراتي", "uae", "identity", "banking:pp"],
    ["Residence visa", "تأشيرة الإقامة", "uae", "identity"],
    ["Driving licence", "رخصة القيادة", "uae", "identity"],
    ["Trade licence", "الرخصة التجارية", "uae", "company", "government:tl"],
    ["Establishment card", "بطاقة المنشأة", "uae", "company"],
    ["VAT registration certificate", "شهادة التسجيل في ضريبة القيمة المضافة", "uae", "company"],
    ["Memorandum of association", "عقد التأسيس", "uae", "company"],
    ["Power of attorney", "الوكالة القانونية", "uae", "company"],
    ["Unified tenancy contract (Ejari)", "عقد الإيجار الموحّد (إيجاري)", "uae", "property", "real-estate:tc"],
    ["Title deed", "سند الملكية", "uae", "property", "real-estate:td"],
    ["Vehicle registration card (Mulkiya)", "ملكية المركبة", "uae", "vehicle"],
    ["Motor insurance certificate", "شهادة تأمين المركبة", "uae", "vehicle"],
    ["Tax invoice", "الفاتورة الضريبية", "uae", "financial", "finance:inv"],
    ["Bank statement", "كشف الحساب البنكي", "uae", "financial", "banking:bs"],
    ["Cheque", "الشيك", "uae", "financial"],
    ["Utility bill", "فاتورة الخدمات", "uae", "financial"],
    ["Salary certificate", "شهادة الراتب", "uae", "employment", "banking:sc"],
    ["Labour contract", "عقد العمل", "uae", "employment"],
    ["National ID", "الهوية الوطنية", "ksa", "identity"],
    ["Resident ID (Iqama)", "هوية مقيم (الإقامة)", "ksa", "identity"],
    ["Saudi passport", "جواز السفر السعودي", "ksa", "identity"],
    ["Driving licence", "رخصة القيادة", "ksa", "identity"],
    ["Commercial registration", "السجل التجاري", "ksa", "company"],
    ["VAT registration certificate", "شهادة التسجيل في ضريبة القيمة المضافة", "ksa", "company"],
    ["Zakat certificate", "شهادة الزكاة", "ksa", "company"],
    ["Lease contract (Ejar)", "عقد الإيجار (إيجار)", "ksa", "property"],
    ["Title deed (Sak)", "صك الملكية", "ksa", "property"],
    ["Vehicle registration (Istimara)", "استمارة المركبة", "ksa", "vehicle"],
    ["Tax invoice", "الفاتورة الضريبية", "ksa", "financial"],
    ["National ID", "بطاقة الرقم القومي", "egy", "identity"],
    ["Egyptian passport", "جواز السفر المصري", "egy", "identity"],
    ["Driving licence", "رخصة القيادة", "egy", "identity"],
    ["Commercial register extract", "مستخرج السجل التجاري", "egy", "company"],
    ["Tax card", "البطاقة الضريبية", "egy", "company"],
    ["Vehicle licence", "رخصة تسيير المركبة", "egy", "vehicle"],
    ["Electricity bill", "فاتورة الكهرباء", "egy", "financial"],
    ["Qatar ID (QID)", "البطاقة الشخصية القطرية", "qat", "identity"],
    ["Qatari passport", "جواز السفر القطري", "qat", "identity"],
    ["Commercial registration", "السجل التجاري", "qat", "company"],
    ["Trade licence", "الرخصة التجارية", "qat", "company"],
    ["Establishment card", "بطاقة قيد المنشأة", "qat", "company"],
    ["Vehicle registration (Istimara)", "استمارة المركبة", "qat", "vehicle"],
    ["Passport (machine-readable)", "جواز السفر (مقروء آليًا)", "reg", "identity"],
    ["Purchase order", "أمر الشراء", "reg", "financial", "finance:po"],
    ["Delivery note", "إشعار التسليم", "reg", "financial", "finance:dn"],
    ["IBAN letter", "خطاب الآيبان", "reg", "financial"],
    ["Payslip", "قسيمة الراتب", "reg", "employment"],
    ["Degree certificate", "الشهادة الجامعية", "reg", "employment"],
    ["Birth certificate", "شهادة الميلاد", "reg", "civil"],
    ["Marriage certificate", "عقد الزواج", "reg", "civil"]
  ].map(function (g, i) { return { id: "g" + i, name: isAr ? g[1] : g[0], en: g[0], country: g[2], cat: g[3], sample: g[4] || null }; });

  window.FVD = { isAr: isAr, t: t, SECTORS: SECTORS, LATER: LATER, TEMPLATE: TEMPLATE, GALLERY: GALLERY, COUNTRIES: COUNTRIES, CATEGORIES: CATEGORIES };
})();
