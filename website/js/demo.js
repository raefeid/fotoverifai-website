/* FotoVerifai: simulated live demo
   Four sample transactions: real estate, government, telecom and bank. Each runs
   through six steps: upload, classify, extract, verify, review, decide.
   The decide step also shows where the outcome is sent through the API (sync).
   Sample data only: no upload, no API. */
(function () {
  "use strict";

  var mount = document.getElementById("demo");
  if (!mount) return;

  var isAr = document.documentElement.lang === "ar";
  function t(en, ar) { return isAr ? ar : en; }
  var IMG_ROOT = isAr ? "../" : "";

  var UI = {
    pass: t("Pass", "مطابق"),
    flag: t("Flagged", "تنبيه"),
    viewIssue: t("View issue", "عرض الملاحظة"),
    restart: t("Start again", "ابدأ من جديد"),
    reason: t("Reason", "السبب"),
    action: t("Required corrective action", "الإجراء التصحيحي المطلوب"),
    found: t("Found in", "الموضع"),
    severity: t("Severity", "درجة الأهمية"),
    useCase: t("Use case", "حالة الاستخدام"),
    note: t("Sample transactions with fictional data. Risk scores are illustrative and connected systems are examples. Rules, scoring and integrations are configured for each organization.",
            "معاملات نموذجية ببيانات افتراضية. درجات المخاطر توضيحية والأنظمة المرتبطة أمثلة فقط، وتُهيّأ القواعد وآلية التقييم والتكامل حسب كل مؤسسة.")
  };
  var SEV = { low: t("Low", "منخفضة"), medium: t("Medium", "متوسطة"), high: t("High", "عالية") };

  // Each step: short title for the stepper, a one-line hint under it, and a plain explanation
  // shown above the results. "scope" says whether the step looks at one document or the whole transaction.
  var STEPS = [
    { id: "upload", scope: "tx", title: t("Upload", "الرفع"), sub: t("Documents received", "استلام المستندات"),
      caption: t("The transaction arrives as a set of files from a portal, scanner or email. Click any file to preview it.",
                 "تصل المعاملة كمجموعة ملفات من بوابة إلكترونية أو ماسح ضوئي أو بريد إلكتروني. انقر على أي ملف لمعاينته.") },
    { id: "classify", scope: "tx", title: t("Classify", "التصنيف"), sub: t("Identify each document", "التعرّف على كل مستند"),
      caption: t("FotoVerifai identifies what each file is, without any manual tagging. The percentage is how confident the AI is in each match.",
                 "يتعرّف FotoVerifai على نوع كل ملف دون أي تصنيف يدوي. تمثّل النسبة مدى ثقة الذكاء الاصطناعي في كل تصنيف.") },
    { id: "extract", scope: "doc", title: t("Extract", "الاستخراج"), sub: t("Fields and signatures", "الحقول والتواقيع"),
      caption: t("FotoVerifai reads the selected document and pulls out each field and signature. The percentage is how confident the AI is in each value.",
                 "يقرأ FotoVerifai المستند المحدد ويستخرج كل حقل وتوقيع. تمثّل النسبة مدى ثقة الذكاء الاصطناعي في كل قيمة.") },
    { id: "verify", scope: "both", title: t("Verify", "التحقق"), sub: t("Documents and rules", "المستندات والقواعد"),
      caption: t("The selected document is checked on its own, then all documents are checked together against your business rules.",
                 "يُفحص المستند المحدد بمفرده، ثم تُفحص المستندات معًا وفق قواعد عملك.") },
    { id: "review", scope: "tx", title: t("Review", "المراجعة"), sub: t("Exceptions explained", "شرح الملاحظات"),
      caption: t("Only the exceptions reach your team, each with where it is, why it was raised and what must be done. Click an issue to see it on the document.",
                 "لا يصل إلى فريقك إلا الحالات الاستثنائية، ولكل منها موضعها وسببها والإجراء المطلوب. انقر على أي ملاحظة لرؤيتها على المستند.") },
    { id: "decide", scope: "tx", title: t("Decide", "القرار"), sub: t("Status and API output", "الحالة والمخرجات"),
      caption: t("The transaction gets a status and an illustrative risk score, and the outcome is sent to your systems as structured data.",
                 "تحصل المعاملة على حالة ودرجة مخاطر توضيحية، وتُرسل النتيجة إلى أنظمتك كبيانات منظمة.") }
  ];

  var CATS = { type: t("Type", "النوع"), completeness: t("Completeness", "الاكتمال"), validity: t("Validity", "الصلاحية") };

  // Shorthand builders.
  // f(): field [key, English label, Arabic label, value, confidence]
  // c(): document check; m(): transaction check; req(): required-document check
  // sg(): signature extracted from the document [text read from it, name it matches, role,
  //       compared with, similarity %, OCR confidence %, page]
  function f(k, en, ar, v, conf) { return [k, en, ar, v, conf]; }
  function c(cat, s, en, ar, den, dar, issue) { return { cat: cat, s: s, en: en, ar: ar, den: den, dar: dar, issue: issue }; }
  function m(s, en, ar, den, dar, issue) { return { s: s, en: en, ar: ar, den: den, dar: dar, issue: issue }; }
  function sg(name, full, ren, rar, refEn, refAr, score, conf, page) {
    return { name: name, full: full, en: ren, ar: rar, refEn: refEn, refAr: refAr, score: score, conf: conf, page: page };
  }
  function req(en, ar, missing, issue) {
    return missing ? m("flag", en, ar, "Not provided", "لم يُقدَّم", issue) : m("pass", en, ar, "Received", "تم الاستلام");
  }

  /* ======================================================================
     Scenarios
     ====================================================================== */
  var SCENARIOS = [

    /* ---------- Real estate service application ---------- */
    {
      id: "real-estate", label: t("Real estate", "العقارات"),
      tx: { id: "RE-30117", type: "lease_registration", label: t("Lease registration application", "طلب تسجيل عقد إيجار") },
      status: { code: "needs_review", label: t("Needs review", "بانتظار المراجعة") },
      sync: [
        ["Microsoft Dynamics 365", t("CRM", "إدارة علاقات العملاء"), t("Case updated: needs review, 2 corrective actions", "تحديث الحالة إلى «بانتظار المراجعة» مع إجراءين تصحيحيين")],
        ["SharePoint", t("ECM", "إدارة المحتوى"), t("4 documents filed to the property record with extracted data", "حفظ 4 مستندات في سجل العقار مع البيانات المستخرجة")]
      ],
      docs: [
        {
          id: "tc", file: "unified_tenancy_contract.pdf", type: "unified_tenancy_contract", label: t("Tenancy contract", "عقد الإيجار"),
          // Photo of the document on a desk; hl boxes are % of the paper, which sits rotated in the photo.
          photo: { src: "img/demo/tenancy-contract.jpg", paper: [3.73, 2.21, 93.33, 95.19, -1.1],
                   hl: [["lessor", 5.36, 14.92, 89.29, 2.93], ["lessor", 5.36, 17.85, 89.29, 2.93], ["area", 5.36, 55.33, 89.29, 2.93], ["sig", 6.79, 82.71, 41.79, 7.07], ["sig", 51.43, 82.71, 41.79, 7.07]] },
          view: { form: true, title: "TENANCY CONTRACT", ar: "عقد إيجار", date: "20/10/2026", sections: [
            { en: "Owner / Lessor Information", ar: "معلومات المالك / المؤجر", rows: [
              ["Owner's Name", "اسم المالك", "Al Hammadi Real Estate Holdings LLC", "lessor"],
              ["Lessor's Name", "اسم المؤجر", "Khalid Omar Al Hammadi", "lessor"],
              ["Lessor's Emirates ID", "الهوية الإماراتية للمؤجر", "784-1979-5532018-4"]
            ] },
            { en: "Tenant Information", ar: "معلومات المستأجر", rows: [
              ["Tenant's Name", "اسم المستأجر", "Hammad Salem Naser"],
              ["Tenant's Emirates ID", "الهوية الإماراتية للمستأجر", "784-1234-1234567-1"]
            ] },
            { en: "Property Information", ar: "معلومات العقار", rows: [
              ["Property Usage", "استخدام العقار", "☑ Residential"],
              ["Building / Location", "اسم المبنى / الموقع", "Sample Residences, Dubai Marina"],
              ["Property No. / Type", "رقم العقار / نوع الوحدة", "1204 · Apartment"],
              ["Property Area (s.m)", "مساحة العقار (م²)", "115.0", "area"],
              ["Makani No. / DEWA No.", "رقم مكاني / رقم ديوا", "12345 67890 · 681233450"]
            ] },
            { en: "Contract Information", ar: "معلومات العقد", rows: [
              ["Contract Period", "فترة العقد", "01/11/2026 → 31/10/2027"],
              ["Annual Rent", "الإيجار السنوي", "AED 96,000"],
              ["Security Deposit", "مبلغ التأمين", "AED 4,800"],
              ["Mode of Payment", "طريقة الدفع", "4 cheques"]
            ] }
          ], signatures: true },
          fields: [
            f("owner_name", "Owner's name", "اسم المالك", "Al Hammadi Real Estate Holdings LLC", 98.9),
            f("lessor_name", "Lessor's name", "اسم المؤجر", "Khalid Omar Al Hammadi", 99.2),
            f("lessor_emirates_id", "Lessor's Emirates ID", "الهوية الإماراتية للمؤجر", "784-1979-5532018-4", 99.6),
            f("tenant_name", "Tenant's name", "اسم المستأجر", "Hammad Salem Naser", 99.4),
            f("tenant_emirates_id", "Tenant's Emirates ID", "الهوية الإماراتية للمستأجر", "784-1234-1234567-1", 99.5),
            f("property_usage", "Property usage", "استخدام العقار", "Residential", 99.7),
            f("building_name", "Building name", "اسم المبنى", "Sample Residences", 99.0),
            f("property_number", "Property number", "رقم العقار", "1204", 99.6),
            f("property_area", "Property area", "مساحة العقار", "115.0 sq m", 98.9),
            f("makani_number", "Makani number", "رقم مكاني", "12345 67890", 99.1),
            f("dewa_premises_number", "DEWA premises number", "رقم المبنى لدى ديوا", "681233450", 98.8),
            f("contract_start", "Contract start", "بداية العقد", "2026-11-01", 99.3),
            f("contract_end", "Contract end", "نهاية العقد", "2027-10-31", 99.3),
            f("annual_rent", "Annual rent", "الإيجار السنوي", "AED 96,000", 99.5),
            f("security_deposit", "Security deposit", "مبلغ التأمين", "AED 4,800", 99.2),
            f("mode_of_payment", "Mode of payment", "طريقة الدفع", "4 cheques", 98.4)
          ],
          sigs: [
            sg("H. Naser", "Hammad Salem Naser", "Tenant signature", "توقيع المستأجر", "Tenant Emirates ID", "هوية المستأجر", 96.8, 97.4, 3),
            sg("K. Al Hammadi", "Khalid Omar Al Hammadi", "Lessor signature", "توقيع المؤجر", "Lessor Emirates ID", "هوية المؤجر", 95.1, 96.2, 3)
          ],
          checks: [
            c("type", "pass", "Classified as unified tenancy contract", "صُنّف على أنه عقد إيجار موحّد", "99.1% confidence · 3 pages · Arabic and English", "ثقة 99.1% · 3 صفحات · بالعربية والإنجليزية"),
            c("completeness", "pass", "All mandatory fields completed", "جميع الحقول الإلزامية مكتملة", "16 of 16 fields extracted", "تم استخراج 16 من 16 حقلًا"),
            c("validity", "pass", "Signed by tenant and lessor", "موقّع من المستأجر والمؤجر", "Both signatures dated", "التوقيعان مؤرّخان"),
            c("validity", "pass", "Contract period is 12 months", "مدة العقد 12 شهرًا", "01 Nov 2026 – 31 Oct 2027", "1 نوفمبر 2026 – 31 أكتوبر 2027"),
            c("validity", "flag", "Lessor is the owner or holds a power of attorney (clause 9)", "المؤجر هو المالك أو وكيله القانوني (البند 9)", "Owner and lessor differ · no power of attorney attached", "المالك والمؤجر مختلفان · لم تُرفق وكالة", "RE-1")
          ]
        },
        {
          id: "td", file: "title_deed.pdf", type: "title_deed", label: t("Title deed", "سند الملكية"),
          photo: { src: "img/demo/title-deed.jpg", paper: [3.67, 2.26, 93.33, 95.19, 1.4],
                   hl: [["area", 5.36, 41.69, 89.29, 3.13], ["sig", 35.45, 80.58, 23.75, 6.86]] },
          view: { title: "TITLE DEED", sub: "Sample Land Registry", ar: "سند ملكية", rows: [
            ["Deed No.", "TD-0457731"], ["Building", "Sample Residences, Dubai Marina"], ["Unit", "1204"],
            ["Registered owner", "Al Hammadi Real Estate Holdings LLC"], ["Area", "112.4 sq m", "area"],
            ["Issue date", "08/03/2021"]
          ], sign: { label: "Registrar", name: "Land Registry", stamp: "ok" } },
          fields: [
            f("deed_number", "Deed number", "رقم سند الملكية", "TD-0457731", 99.5),
            f("building", "Building", "المبنى", "Sample Residences, Dubai Marina", 98.9),
            f("unit", "Unit", "الوحدة", "1204", 99.6),
            f("owner", "Registered owner", "المالك المسجّل", "Al Hammadi Real Estate Holdings LLC", 98.6),
            f("area", "Area", "المساحة", "112.4 sq m", 99.1),
            f("issue_date", "Issue date", "تاريخ الإصدار", "2021-03-08", 99.2)
          ],
          sigs: [
            sg("L. Registrar", "Registrar, Land Registry Department", "Registrar signature", "توقيع أمين السجل", "Land Registry signatory specimen", "نموذج توقيع أمين السجل", 93.2, 95.4, 1)
          ],
          checks: [
            c("type", "pass", "Classified as title deed", "صُنّف على أنه سند ملكية", "99.2% confidence · 1 page", "ثقة 99.2% · صفحة واحدة"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "6 of 6 fields extracted", "تم استخراج 6 من 6 حقول"),
            c("validity", "pass", "Registry stamp present", "ختم السجل موجود", "Stamp detected on page 1", "تم رصد الختم في الصفحة الأولى")
          ]
        },
        {
          id: "te", file: "tenant_emirates_id.jpg", type: "emirates_id", label: t("Tenant Emirates ID", "هوية المستأجر"),
          photo: { src: "img/demo/eid-tenant.jpg", paper: [11.07, 14.29, 78.57, 70.82, 6.5],
                   hl: [["sig", 83.31, 85.9, 12.55, 10.07]] },
          view: { id: true, title: "UNITED ARAB EMIRATES", sub: "Identity Card", ar: "بطاقة هوية", rows: [
            ["ID Number", "784-1234-1234567-1"], ["الاسم", "حمد سالم ناصر"], ["Name", "Hammad Salem Naser"], ["Nationality", "United Arab Emirates"]
          ] },
          fields: [
            f("id_number", "ID number", "رقم الهوية", "784-1234-1234567-1", 99.7),
            f("name_en", "Name (English)", "الاسم (إنجليزي)", "Hammad Salem Naser", 99.4),
            f("name_ar", "Name (Arabic)", "الاسم (عربي)", "حمد سالم ناصر", 98.8),
            f("nationality", "Nationality", "الجنسية", "United Arab Emirates", 99.6)
          ],
          sigs: [
            sg("H. Naser", "Hammad Salem Naser", "Holder's signature", "توقيع حامل البطاقة", "Tenant signature on the tenancy contract", "توقيع المستأجر في عقد الإيجار", 95.4, 96.8, 1)
          ],
          checks: [
            c("type", "pass", "Classified as Emirates ID", "صُنّفت على أنها هوية إماراتية", "99.4% confidence · front side", "ثقة 99.4% · الوجه الأمامي"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "4 of 4 fields extracted", "تم استخراج 4 من 4 حقول"),
            c("validity", "pass", "ID number format valid", "صيغة رقم الهوية صحيحة", "15 digits, starts with 784", "15 رقمًا تبدأ بـ 784")
          ]
        },
        {
          id: "le", file: "lessor_emirates_id.jpg", type: "emirates_id", label: t("Lessor Emirates ID", "هوية المؤجر"),
          photo: { src: "img/demo/eid-lessor.jpg", paper: [11.07, 14.29, 78.57, 70.82, -5.0],
                   hl: [["sig", 73.74, 85.5, 22.11, 10.87]] },
          view: { id: true, title: "UNITED ARAB EMIRATES", sub: "Identity Card", ar: "بطاقة هوية", rows: [
            ["ID Number", "784-1979-5532018-4"], ["الاسم", "خالد عمر الحمادي"], ["Name", "Khalid Omar Al Hammadi"], ["Nationality", "United Arab Emirates"]
          ] },
          fields: [
            f("id_number", "ID number", "رقم الهوية", "784-1979-5532018-4", 99.7),
            f("name_en", "Name (English)", "الاسم (إنجليزي)", "Khalid Omar Al Hammadi", 99.3),
            f("name_ar", "Name (Arabic)", "الاسم (عربي)", "خالد عمر الحمادي", 99.0),
            f("nationality", "Nationality", "الجنسية", "United Arab Emirates", 99.6)
          ],
          sigs: [
            sg("K. Al Hammadi", "Khalid Omar Al Hammadi", "Holder's signature", "توقيع حامل البطاقة", "Lessor signature on the tenancy contract", "توقيع المؤجر في عقد الإيجار", 94.7, 96.1, 1)
          ],
          checks: [
            c("type", "pass", "Classified as Emirates ID", "صُنّفت على أنها هوية إماراتية", "99.5% confidence · front side", "ثقة 99.5% · الوجه الأمامي"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "4 of 4 fields extracted", "تم استخراج 4 من 4 حقول"),
            c("validity", "pass", "ID number format valid", "صيغة رقم الهوية صحيحة", "15 digits, starts with 784", "15 رقمًا تبدأ بـ 784")
          ]
        }
      ],
      txChecks: [
        { group: t("Required documents", "المستندات المطلوبة"), items: [
          req("Unified tenancy contract", "عقد الإيجار الموحّد"), req("Title deed", "سند الملكية"),
          req("Tenant Emirates ID", "هوية المستأجر"), req("Lessor Emirates ID", "هوية المؤجر"),
          req("Power of attorney (lessor is not the owner)", "وكالة قانونية (المؤجر ليس المالك)", true, "RE-1")
        ] },
        { group: t("Matching across documents", "التطابق بين المستندات"), items: [
          m("pass", "Owner name", "اسم المالك", "Tenancy contract ↔ Title deed", "عقد الإيجار ↔ سند الملكية"),
          m("pass", "Building and unit", "المبنى والوحدة", "Tenancy contract ↔ Title deed", "عقد الإيجار ↔ سند الملكية"),
          m("flag", "Property area", "مساحة العقار", "Contract: 115.0 sq m · Title deed: 112.4 sq m", "العقد: 115.0 م² · السند: 112.4 م²", "RE-2"),
          m("pass", "Tenant name and Emirates ID", "اسم المستأجر وهويته", "Tenancy contract ↔ Tenant Emirates ID", "عقد الإيجار ↔ هوية المستأجر"),
          m("pass", "Lessor name and Emirates ID", "اسم المؤجر وهويته", "Tenancy contract ↔ Lessor Emirates ID", "عقد الإيجار ↔ هوية المؤجر")
        ] }
      ],
      issues: [
        { id: "RE-1", doc: "tc", field: "lessor_name", hl: "lessor", sev: "medium",
          title: t("Lessor is not the owner and no power of attorney was provided", "المؤجر ليس المالك ولم تُقدَّم وكالة قانونية"),
          where: t("Tenancy contract · Owner's name ↔ Lessor's name", "عقد الإيجار · اسم المالك ↔ اسم المؤجر"),
          reason: t("The contract lists Al Hammadi Real Estate Holdings LLC as owner and Khalid Omar Al Hammadi as lessor. Under clause 9 of the unified tenancy contract, a lessor who is not the owner must be the owner's legal representative under a power of attorney. None was submitted.",
                    "يذكر العقد Al Hammadi Real Estate Holdings LLC مالكًا وخالد عمر الحمادي مؤجرًا. وبموجب البند 9 من عقد الإيجار الموحّد، يجب أن يكون المؤجر الذي ليس مالكًا وكيلًا قانونيًا عن المالك بموجب وكالة، ولم تُقدَّم أي وكالة."),
          action: t("Request a power of attorney, issued by the owner company, naming Khalid Omar Al Hammadi as its legal representative.",
                    "اطلب وكالة صادرة عن الشركة المالكة تسمّي خالد عمر الحمادي وكيلًا قانونيًا عنها.") },
        { id: "RE-2", doc: "tc", field: "property_area", hl: "area", sev: "low",
          title: t("Property area differs from the title deed", "مساحة العقار تختلف عن سند الملكية"),
          where: t("Tenancy contract · Property area ↔ Title deed · Area", "عقد الإيجار · مساحة العقار ↔ سند الملكية · المساحة"),
          reason: t("The contract states 115.0 sq m while the title deed states 112.4 sq m. The difference (2.3%) is above the 1% tolerance set in your rules.",
                    "يذكر العقد مساحة 115.0 م² بينما يذكر السند 112.4 م². ويتجاوز الفرق (2.3%) حد التفاوت المسموح به في قواعدك وهو 1%."),
          action: t("Ask the lessor to correct the property area on the contract to match the title deed.",
                    "اطلب من المؤجر تصحيح مساحة العقار في العقد لتطابق سند الملكية.") }
      ],
      risk: { score: 38, level: "medium", factors: [
        [t("Baseline for this transaction type", "الدرجة الأساسية لهذا النوع من المعاملات"), 6],
        [t("Lessor not owner, no power of attorney", "المؤجر ليس المالك ودون وكالة"), 24],
        [t("Area differs from title deed", "اختلاف المساحة عن سند الملكية"), 8]
      ] },
      form: {
        title: t("Registration form auto-filled from 4 documents", "نموذج التسجيل مُعبّأ تلقائيًا من 4 مستندات"),
        rows: [
          [t("Owner", "المالك"), "Al Hammadi Real Estate Holdings LLC", "td"],
          [t("Title deed number", "رقم سند الملكية"), "TD-0457731", "td"],
          [t("Lessor", "المؤجر"), "Khalid Omar Al Hammadi", "tc"],
          [t("Lessor Emirates ID", "هوية المؤجر"), "784-1979-5532018-4", "le"],
          [t("Tenant", "المستأجر"), "Hammad Salem Naser", "tc"],
          [t("Tenant Emirates ID", "هوية المستأجر"), "784-1234-1234567-1", "te"],
          [t("Property", "العقار"), "Unit 1204, Sample Residences, Dubai Marina", "tc"],
          [t("Makani / DEWA", "مكاني / ديوا"), "12345 67890 · 681233450", "tc"],
          [t("Contract period", "فترة العقد"), "2026-11-01 → 2027-10-31", "tc"],
          [t("Annual rent / deposit", "الإيجار السنوي / التأمين"), "AED 96,000 · AED 4,800", "tc"]
        ]
      }
    },

    /* ---------- Government service application ---------- */
    {
      id: "government", label: t("Government services", "الخدمات الحكومية"),
      tx: { id: "GOV-55209", type: "commercial_license_renewal", label: t("Commercial license renewal", "تجديد رخصة تجارية") },
      status: { code: "returned_to_applicant", label: t("Returned to applicant", "أُعيد إلى مقدّم الطلب") },
      sync: [
        ["ServiceNow", t("Case management", "إدارة الطلبات"), t("Application returned to applicant with 2 corrective actions", "إعادة الطلب إلى مقدّمه مع إجراءين تصحيحيين")],
        ["OpenText", t("ECM", "إدارة المحتوى"), t("Documents archived to the license file", "أرشفة المستندات في ملف الرخصة")]
      ],
      docs: [
        {
          id: "af", file: "application_form.pdf", type: "application_form", label: t("Application form", "نموذج الطلب"),
          photo: { src: "img/demo/service-application.jpg", paper: [3.67, 2.26, 93.33, 95.19, 0.8],
                   hl: [["sig", 6.79, 83.96, 39.29, 5.92]] },
          view: { title: "SERVICE APPLICATION", sub: "Commercial license renewal", ar: "طلب خدمة", rows: [
            ["Application No.", "APP-2026-55209"], ["Service", "License renewal (1 year)"], ["License No.", "CN-1048273"],
            ["Trade name", "Al Noor General Trading LLC"], ["Manager", "Mohammed Ali Al Suwaidi"], ["Submitted", "20/10/2026"]
          ], sign: { label: "Applicant", name: "M. Al Suwaidi" } },
          fields: [
            f("application_number", "Application number", "رقم الطلب", "APP-2026-55209", 99.7),
            f("service", "Service", "الخدمة", "License renewal (1 year)", 98.8),
            f("license_number", "License number", "رقم الرخصة", "CN-1048273", 99.5),
            f("trade_name", "Trade name", "الاسم التجاري", "Al Noor General Trading LLC", 99.0),
            f("manager", "Manager", "المدير", "Mohammed Ali Al Suwaidi", 99.2),
            f("submitted_date", "Submission date", "تاريخ التقديم", "2026-10-20", 99.4)
          ],
          sigs: [
            sg("M. Al Suwaidi", "Mohammed Ali Al Suwaidi", "Applicant signature", "توقيع مقدّم الطلب", "Manager Emirates ID", "هوية المدير", 94.6, 96.9, 1)
          ],
          checks: [
            c("type", "pass", "Classified as service application", "صُنّف على أنه طلب خدمة", "99.0% confidence · 1 page", "ثقة 99.0% · صفحة واحدة"),
            c("completeness", "pass", "All mandatory fields completed", "جميع الحقول الإلزامية مكتملة", "6 of 6 fields", "6 من 6 حقول"),
            c("validity", "pass", "Signed by applicant", "موقّع من مقدّم الطلب", "Signature found", "تم رصد التوقيع")
          ]
        },
        {
          id: "tl", file: "trade_license.pdf", type: "trade_license", label: t("Trade license", "الرخصة التجارية"),
          photo: { src: "img/demo/trade-license-al-noor.jpg", paper: [3.67, 2.26, 93.33, 95.19, -0.9],
                   hl: [["sig", 33.86, 74.07, 26.91, 6.86]] },
          view: { title: "COMMERCIAL LICENSE", sub: "Department of Economy · Sample Emirate", ar: "رخصة تجارية", rows: [
            ["License No.", "CN-1048273"], ["Trade Name", "Al Noor General Trading LLC"], ["Legal Type", "Limited Liability Company"],
            ["Activity", "General Trading"], ["Manager", "Mohammed Ali Al Suwaidi"], ["Expiry Date", "14/11/2026"]
          ], sign: { label: "Authorized signatory", name: "A. Rahman", stamp: "ok" } },
          fields: [
            f("license_number", "License number", "رقم الرخصة", "CN-1048273", 99.5),
            f("trade_name", "Trade name", "الاسم التجاري", "Al Noor General Trading LLC", 98.9),
            f("legal_form", "Legal form", "الشكل القانوني", "Limited Liability Company", 99.2),
            f("activity", "Activity", "النشاط", "General Trading", 98.4),
            f("manager", "Manager", "المدير", "Mohammed Ali Al Suwaidi", 99.0),
            f("expiry_date", "Expiry date", "تاريخ الانتهاء", "2026-11-14", 99.3)
          ],
          sigs: [
            sg("A. Rahman", "A. Rahman, Authorized signatory", "Authorized signatory signature", "توقيع المفوض بالتوقيع", "Department of Economy signatory specimen", "نموذج توقيع دائرة الاقتصاد", 94.0, 95.9, 1)
          ],
          checks: [
            c("type", "pass", "Classified as trade license", "صُنّفت على أنها رخصة تجارية", "99.1% confidence · 1 page", "ثقة 99.1% · صفحة واحدة"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "6 of 6 fields extracted", "تم استخراج 6 من 6 حقول"),
            c("validity", "pass", "Within the renewal window", "ضمن فترة التجديد", "Expires 14 Nov 2026, renewal allowed from 30 days before", "تنتهي في 14 نوفمبر 2026، والتجديد متاح قبلها بـ 30 يومًا")
          ]
        },
        {
          id: "me", file: "manager_emirates_id.jpg", type: "emirates_id", label: t("Manager Emirates ID", "هوية المدير"),
          photo: { src: "img/demo/eid-manager.jpg", paper: [11.07, 14.29, 78.57, 70.82, 4.0],
                   hl: [["sig", 74.39, 85.53, 21.46, 10.81]] },
          view: { id: true, title: "UNITED ARAB EMIRATES", sub: "Identity Card", ar: "بطاقة هوية", rows: [
            ["ID Number", "784-1982-6619027-3"], ["الاسم", "محمد علي السويدي"], ["Name", "Mohammed Ali Al Suwaidi"], ["Nationality", "United Arab Emirates"]
          ] },
          fields: [
            f("id_number", "ID number", "رقم الهوية", "784-1982-6619027-3", 99.8),
            f("name_en", "Name (English)", "الاسم (إنجليزي)", "Mohammed Ali Al Suwaidi", 99.4),
            f("name_ar", "Name (Arabic)", "الاسم (عربي)", "محمد علي السويدي", 99.1),
            f("nationality", "Nationality", "الجنسية", "United Arab Emirates", 99.6)
          ],
          sigs: [
            sg("M. Al Suwaidi", "Mohammed Ali Al Suwaidi", "Holder's signature", "توقيع حامل البطاقة", "Applicant signature on the service application", "توقيع مقدّم الطلب في نموذج الطلب", 94.2, 96.3, 1)
          ],
          checks: [
            c("type", "pass", "Classified as Emirates ID", "صُنّفت على أنها هوية إماراتية", "99.6% confidence · front side", "ثقة 99.6% · الوجه الأمامي"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "4 of 4 fields extracted", "تم استخراج 4 من 4 حقول"),
            c("validity", "pass", "ID number format valid", "صيغة رقم الهوية صحيحة", "15 digits, starts with 784", "15 رقمًا تبدأ بـ 784")
          ]
        },
        {
          id: "ej", file: "tenancy_contract_premises.pdf", type: "tenancy_contract", label: t("Premises tenancy", "عقد إيجار المقر"),
          photo: { src: "img/demo/premises-tenancy.jpg", paper: [3.67, 2.26, 93.33, 95.19, -1.2],
                   hl: [["end", 5.36, 61.49, 89.29, 3.13], ["sig", 6.79, 76.36, 41.79, 7.74], ["sig", 51.43, 76.36, 41.79, 7.74]] },
          view: { title: "TENANCY CONTRACT", sub: "Commercial · Registered", ar: "عقد إيجار", rows: [
            ["Contract No.", "EJ-2025-0098812"], ["Tenant", "Al Noor General Trading LLC"], ["Premises", "Shop 14, Sample Industrial Area"],
            ["Start date", "01/02/2025"], ["End date", "31/01/2027", "end"]
          ], sign: { label: "Landlord / Tenant", name: "Signed" } },
          fields: [
            f("contract_number", "Contract number", "رقم العقد", "EJ-2025-0098812", 99.5),
            f("tenant", "Tenant", "المستأجر", "Al Noor General Trading LLC", 99.1),
            f("premises", "Premises", "المقر", "Shop 14, Sample Industrial Area", 98.6),
            f("start_date", "Start date", "تاريخ البداية", "2025-02-01", 99.3),
            f("end_date", "End date", "تاريخ النهاية", "2027-01-31", 99.3)
          ],
          sigs: [
            sg("S. Properties", "Sample Industrial Properties LLC", "Lessor signature", "توقيع المؤجر", "Lessor signatory specimen on file", "نموذج توقيع المؤجر المعتمد", 92.8, 94.9, 1),
            sg("M. Al Suwaidi", "Mohammed Ali Al Suwaidi", "Tenant signature", "توقيع المستأجر", "Manager Emirates ID", "هوية المدير", 94.9, 96.4, 1)
          ],
          checks: [
            c("type", "pass", "Classified as tenancy contract", "صُنّف على أنه عقد إيجار", "98.9% confidence · 2 pages", "ثقة 98.9% · صفحتان"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "5 of 5 fields extracted", "تم استخراج 5 من 5 حقول"),
            c("validity", "flag", "Valid for the full license period", "ساري طوال مدة الرخصة", "Ends 31 Jan 2027 · renewed license runs to 14 Nov 2027", "ينتهي في 31 يناير 2027 · الرخصة المجددة حتى 14 نوفمبر 2027", "GOV-1")
          ]
        }
      ],
      txChecks: [
        { group: t("Required documents for this service", "المستندات المطلوبة لهذه الخدمة"), items: [
          req("Application form", "نموذج الطلب"), req("Current trade license", "الرخصة التجارية الحالية"),
          req("Manager Emirates ID", "هوية المدير"), req("Premises tenancy contract", "عقد إيجار المقر"),
          req("Establishment card", "بطاقة المنشأة", true, "GOV-2")
        ] },
        { group: t("Matching across documents", "التطابق بين المستندات"), items: [
          m("pass", "License number", "رقم الرخصة", "Application ↔ Trade license", "الطلب ↔ الرخصة التجارية"),
          m("pass", "Trade name", "الاسم التجاري", "Application ↔ License ↔ Tenancy contract", "الطلب ↔ الرخصة ↔ عقد الإيجار"),
          m("pass", "Manager", "المدير", "Trade license ↔ Emirates ID", "الرخصة التجارية ↔ الهوية الإماراتية"),
          m("flag", "Premises valid for license period", "صلاحية المقر لمدة الرخصة", "Tenancy ends 31 Jan 2027 · license would run to 14 Nov 2027", "ينتهي الإيجار في 31 يناير 2027 · الرخصة حتى 14 نوفمبر 2027", "GOV-1")
        ] }
      ],
      issues: [
        { id: "GOV-2", doc: null, field: null, sev: "high",
          title: t("Required document missing: establishment card", "مستند مطلوب غير مقدّم: بطاقة المنشأة"),
          where: t("Transaction · Required documents", "المعاملة · المستندات المطلوبة"),
          reason: t("This service requires a valid establishment card. It was not included in the submission, so the application cannot proceed.",
                    "تتطلب هذه الخدمة بطاقة منشأة سارية، ولم تُرفق ضمن الطلب، لذا لا يمكن استكمال المعاملة."),
          action: t("Return the application to the applicant with a request to upload a valid establishment card.",
                    "أعد الطلب إلى مقدّمه مع طلب إرفاق بطاقة منشأة سارية.") },
        { id: "GOV-1", doc: "ej", field: "end_date", hl: "end", sev: "medium",
          title: t("Tenancy ends before the renewed license period", "ينتهي الإيجار قبل نهاية مدة الرخصة المجددة"),
          where: t("Premises tenancy · End date ↔ Service requirement", "عقد إيجار المقر · تاريخ النهاية ↔ متطلبات الخدمة"),
          reason: t("The tenancy contract ends on 31 Jan 2027, but the renewed license would run until 14 Nov 2027. Service requirements state the premises lease must cover the full license period.",
                    "ينتهي عقد الإيجار في 31 يناير 2027، بينما تمتد الرخصة المجددة حتى 14 نوفمبر 2027. وتنص متطلبات الخدمة على أن يغطي عقد إيجار المقر كامل مدة الرخصة."),
          action: t("Request a renewed or extended tenancy contract valid until at least 14 Nov 2027.",
                    "اطلب عقد إيجار مجددًا أو ممددًا ساريًا حتى 14 نوفمبر 2027 على الأقل.") }
      ],
      risk: { score: 46, level: "medium", factors: [
        [t("Baseline for this service", "الدرجة الأساسية لهذه الخدمة"), 4],
        [t("Required document missing", "مستند مطلوب غير مقدّم"), 28],
        [t("Premises lease shorter than license period", "عقد المقر أقصر من مدة الرخصة"), 14]
      ] }
    },

    /* ---------- Telecom: corporate lines application ---------- */
    {
      id: "telecom", label: t("Telecom", "الاتصالات"),
      tx: { id: "TEL-41862", type: "corporate_postpaid_application", label: t("Corporate postpaid lines application", "طلب خطوط آجلة الدفع (Postpaid) للشركات") },
      status: { code: "returned_to_customer", label: t("Returned to customer", "أُعيد إلى العميل") },
      sync: [
        ["Salesforce", t("CRM", "إدارة علاقات العملاء"), t("Opportunity put on hold, account manager notified", "تعليق الفرصة البيعية وإشعار مدير الحساب")],
        ["Amdocs", t("BSS / billing", "أنظمة الفوترة"), t("Line activation held until issues are resolved", "تعليق تفعيل الخطوط حتى معالجة الملاحظات")]
      ],
      docs: [
        {
          id: "sf", file: "corporate_subscription_form.pdf", type: "corporate_subscription_form", label: t("Subscription form", "نموذج الاشتراك"),
          photo: { src: "img/demo/subscription-form.jpg", paper: [3.67, 2.26, 93.33, 95.19, 1.0],
                   hl: [["lines", 5.36, 33.81, 89.29, 3.13], ["sig", 6.79, 70.42, 39.29, 5.92]] },
          view: { title: "CORPORATE SUBSCRIPTION", sub: "Sample Telecom PJSC · Business postpaid", ar: "طلب اشتراك", rows: [
            ["Application No.", "CSA-2026-41862"], ["Company", "Desert Crest Contracting LLC"], ["Trade license No.", "CN-2207815"],
            ["Plan", "Business Postpaid 250"], ["Lines requested", "25", "lines"], ["Authorized person", "Rashid Saeed Al Ketbi"]
          ], sign: { label: "Authorized person", name: "R. Al Ketbi", stamp: "ok" } },
          fields: [
            f("application_number", "Application number", "رقم الطلب", "CSA-2026-41862", 99.6),
            f("company_name", "Company name", "اسم الشركة", "Desert Crest Contracting LLC", 99.1),
            f("trade_license_number", "Trade license number", "رقم الرخصة التجارية", "CN-2207815", 99.5),
            f("plan", "Plan", "الباقة", "Business Postpaid 250", 98.7),
            f("lines_requested", "Lines requested", "عدد الخطوط المطلوبة", "25", 99.4),
            f("authorized_person", "Authorized person", "الشخص المفوّض", "Rashid Saeed Al Ketbi", 99.0)
          ],
          sigs: [
            sg("R. Al Ketbi", "Rashid Saeed Al Ketbi", "Authorized person signature", "توقيع الشخص المفوّض", "Authorized person ID", "هوية المفوّض", 95.9, 97.1, 2)
          ],
          checks: [
            c("type", "pass", "Classified as corporate subscription form", "صُنّف على أنه نموذج اشتراك للشركات", "99.0% confidence · 2 pages", "ثقة 99.0% · صفحتان"),
            c("completeness", "pass", "All mandatory fields completed", "جميع الحقول الإلزامية مكتملة", "6 of 6 fields extracted", "تم استخراج 6 من 6 حقول"),
            c("validity", "pass", "Signed and stamped by the company", "موقّع ومختوم من الشركة", "Signature and company stamp found", "تم رصد التوقيع وختم الشركة")
          ]
        },
        {
          id: "tl", file: "trade_license.pdf", type: "trade_license", label: t("Trade license", "الرخصة التجارية"),
          photo: { src: "img/demo/trade-license-desert-crest.jpg", paper: [3.67, 2.26, 93.33, 95.19, -1.3],
                   hl: [["sig", 33.86, 74.07, 26.91, 6.86]] },
          view: { title: "COMMERCIAL LICENSE", sub: "Department of Economy · Sample Emirate", ar: "رخصة تجارية", rows: [
            ["License No.", "CN-2207815"], ["Trade Name", "Desert Crest Contracting LLC"], ["Legal Type", "Limited Liability Company"],
            ["Activity", "Building Contracting"], ["Manager", "Faisal Ahmed Al Mansoori"], ["Expiry Date", "03/06/2027"]
          ], sign: { label: "Authorized signatory", name: "A. Rahman", stamp: "ok" } },
          fields: [
            f("license_number", "License number", "رقم الرخصة", "CN-2207815", 99.5),
            f("trade_name", "Trade name", "الاسم التجاري", "Desert Crest Contracting LLC", 99.0),
            f("legal_form", "Legal form", "الشكل القانوني", "Limited Liability Company", 99.2),
            f("activity", "Activity", "النشاط", "Building Contracting", 98.6),
            f("manager", "Manager", "المدير", "Faisal Ahmed Al Mansoori", 99.1),
            f("expiry_date", "Expiry date", "تاريخ الانتهاء", "2027-06-03", 99.3)
          ],
          sigs: [
            sg("A. Rahman", "A. Rahman, Authorized signatory", "Authorized signatory signature", "توقيع المفوض بالتوقيع", "Department of Economy signatory specimen", "نموذج توقيع دائرة الاقتصاد", 94.0, 95.9, 1)
          ],
          checks: [
            c("type", "pass", "Classified as trade license", "صُنّفت على أنها رخصة تجارية", "99.2% confidence · 1 page", "ثقة 99.2% · صفحة واحدة"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "6 of 6 fields extracted", "تم استخراج 6 من 6 حقول"),
            c("validity", "pass", "License is valid", "الرخصة سارية", "Valid until 03 Jun 2027", "سارية حتى 3 يونيو 2027")
          ]
        },
        {
          id: "al", file: "authorization_letter.pdf", type: "authorization_letter", label: t("Authorization letter", "خطاب التفويض"),
          photo: { src: "img/demo/authorization-letter.jpg", paper: [3.67, 2.26, 93.33, 95.19, 1.2],
                   hl: [["lines", 32.37, 34.36, 32.44, 1.52], ["sig", 7.14, 54.28, 35.71, 6.82]] },
          view: { title: "Desert Crest Contracting LLC", sub: "P.O. Box 00000, Abu Dhabi, UAE", date: "12 Oct 2026", paras: [
            "<b>AUTHORIZATION LETTER</b>", "To: Sample Telecom PJSC",
            "We authorize <b>Mr. Rashid Saeed Al Ketbi</b>, holder of Emirates ID 784-1990-4417285-6, to apply for and manage <span data-hl=\"lines\"><b>up to 20 business postpaid lines</b></span> on behalf of the company.",
            "This authorization is valid for 6 months from the date of issue."
          ], sign: { label: "Manager", name: "F. Al Mansoori", stamp: "ok" } },
          fields: [
            f("company_name", "Company name", "اسم الشركة", "Desert Crest Contracting LLC", 99.2),
            f("authorized_person", "Authorized person", "الشخص المفوّض", "Rashid Saeed Al Ketbi", 99.1),
            f("authorized_person_id", "Authorized person's Emirates ID", "هوية الشخص المفوّض", "784-1990-4417285-6", 99.4),
            f("lines_authorized", "Lines authorized", "عدد الخطوط المفوّض بها", "Up to 20", 98.6),
            f("signed_by", "Signed by", "الموقّع", "Faisal Ahmed Al Mansoori · Manager", 98.2),
            f("issue_date", "Issue date", "تاريخ الإصدار", "2026-10-12", 99.3)
          ],
          sigs: [
            sg("F. Al Mansoori", "Faisal Ahmed Al Mansoori", "Manager signature", "توقيع المدير", "Company signatory specimen on file", "نموذج توقيع المفوّض بالتوقيع عن الشركة", 93.7, 95.8, 1)
          ],
          checks: [
            c("type", "pass", "Classified as authorization letter", "صُنّف على أنه خطاب تفويض", "98.4% confidence · 1 page", "ثقة 98.4% · صفحة واحدة"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "6 of 6 fields extracted", "تم استخراج 6 من 6 حقول"),
            c("validity", "pass", "Signed by the manager on the trade license", "موقّع من المدير المذكور في الرخصة", "Signature and company stamp found", "تم رصد التوقيع وختم الشركة"),
            c("validity", "pass", "Issued within the last 6 months", "صادر خلال آخر 6 أشهر", "Issued 12 Oct 2026", "صدر في 12 أكتوبر 2026")
          ]
        },
        {
          id: "ae", file: "authorized_person_emirates_id.jpg", type: "emirates_id", label: t("Authorized person ID", "هوية المفوّض"),
          photo: { src: "img/demo/eid-authorized.jpg", paper: [11.07, 14.29, 78.57, 70.82, -6.0],
                   hl: [["expiry", 4.29, 61.19, 66.07, 3.4], ["sig", 80.59, 85.79, 15.27, 10.3]] },
          view: { id: true, title: "UNITED ARAB EMIRATES", sub: "Identity Card", ar: "بطاقة هوية", rows: [
            ["ID Number", "784-1990-4417285-6"], ["الاسم", "راشد سعيد الكتبي"], ["Name", "Rashid Saeed Al Ketbi"], ["Expiry Date", "18/09/2026", "expiry"]
          ] },
          fields: [
            f("id_number", "ID number", "رقم الهوية", "784-1990-4417285-6", 99.7),
            f("name_en", "Name (English)", "الاسم (إنجليزي)", "Rashid Saeed Al Ketbi", 99.3),
            f("name_ar", "Name (Arabic)", "الاسم (عربي)", "راشد سعيد الكتبي", 99.0),
            f("expiry_date", "Expiry date", "تاريخ الانتهاء", "2026-09-18", 99.5)
          ],
          sigs: [
            sg("R. Al Ketbi", "Rashid Saeed Al Ketbi", "Holder's signature", "توقيع حامل البطاقة", "Signature on the subscription form", "التوقيع في نموذج الاشتراك", 95.1, 96.6, 1)
          ],
          checks: [
            c("type", "pass", "Classified as Emirates ID", "صُنّفت على أنها هوية إماراتية", "99.5% confidence · front side", "ثقة 99.5% · الوجه الأمامي"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "4 of 4 fields extracted", "تم استخراج 4 من 4 حقول"),
            c("validity", "flag", "Document not expired", "المستند ساري المفعول", "Expired on 18 Sep 2026", "انتهت صلاحيتها في 18 سبتمبر 2026", "TEL-1")
          ]
        }
      ],
      txChecks: [
        { group: t("Required documents", "المستندات المطلوبة"), items: [
          req("Corporate subscription form", "نموذج اشتراك الشركات"), req("Trade license", "الرخصة التجارية"),
          req("Authorization letter", "خطاب التفويض"), req("Authorized person Emirates ID", "هوية الشخص المفوّض")
        ] },
        { group: t("Matching across documents", "التطابق بين المستندات"), items: [
          m("pass", "Company name and license number", "اسم الشركة ورقم الرخصة", "Subscription form ↔ Trade license ↔ Authorization letter", "نموذج الاشتراك ↔ الرخصة التجارية ↔ خطاب التفويض"),
          m("pass", "Letter signed by the license manager", "الخطاب موقّع من المدير المسجّل في الرخصة", "Authorization letter ↔ Trade license", "خطاب التفويض ↔ الرخصة التجارية"),
          m("pass", "Authorized person name and Emirates ID", "اسم الشخص المفوّض وهويته", "Subscription form ↔ Authorization letter ↔ Emirates ID", "نموذج الاشتراك ↔ خطاب التفويض ↔ الهوية الإماراتية"),
          m("flag", "Lines requested within authorization", "الخطوط المطلوبة ضمن حدود التفويض", "Requested 25 · authorized up to 20", "المطلوب 25 · المفوّض به حتى 20", "TEL-2")
        ] }
      ],
      issues: [
        { id: "TEL-1", doc: "ae", field: "expiry_date", hl: "expiry", sev: "high",
          title: t("Authorized person's Emirates ID has expired", "انتهت صلاحية هوية الشخص المفوّض"),
          where: t("Authorized person ID · Expiry date", "هوية المفوّض · تاريخ الانتهاء"),
          reason: t("The Emirates ID of Rashid Saeed Al Ketbi expired on 18 Sep 2026. Your rules require a valid ID for anyone applying on behalf of a company.",
                    "انتهت صلاحية الهوية الإماراتية لراشد سعيد الكتبي في 18 سبتمبر 2026. وتشترط قواعدك هوية سارية لكل من يتقدّم بالطلب نيابة عن شركة."),
          action: t("Ask the customer for a copy of the renewed Emirates ID of the authorized person.",
                    "اطلب من العميل نسخة من الهوية الإماراتية المجددة للشخص المفوّض.") },
        { id: "TEL-2", doc: "sf", field: "lines_requested", hl: "lines", sev: "medium",
          title: t("Lines requested exceed the authorization letter", "عدد الخطوط المطلوبة يتجاوز خطاب التفويض"),
          where: t("Subscription form · Lines requested ↔ Authorization letter", "نموذج الاشتراك · عدد الخطوط ↔ خطاب التفويض"),
          reason: t("The subscription form requests 25 lines, but the authorization letter signed by the company manager covers up to 20 lines.",
                    "يطلب نموذج الاشتراك 25 خطًا، بينما يغطي خطاب التفويض الموقّع من مدير الشركة 20 خطًا كحد أقصى."),
          action: t("Request an updated authorization letter covering 25 lines, or reduce the request to 20 lines.",
                    "اطلب خطاب تفويض محدّثًا يغطي 25 خطًا، أو خفّض الطلب إلى 20 خطًا.") }
      ],
      risk: { score: 52, level: "medium", factors: [
        [t("Baseline for this transaction type", "الدرجة الأساسية لهذا النوع من المعاملات"), 6],
        [t("Authorized person's ID expired", "هوية الشخص المفوّض منتهية"), 30],
        [t("Lines exceed authorization", "الخطوط تتجاوز التفويض"), 16]
      ] }
    },

    /* ---------- Bank: personal finance onboarding ---------- */
    {
      id: "bank", label: t("Bank", "البنوك"),
      tx: { id: "BNK-20418", type: "personal_finance_application", label: t("Personal finance application · new customer", "طلب تمويل شخصي · عميل جديد") },
      status: { code: "needs_review", label: t("Needs review", "بانتظار المراجعة") },
      sync: [
        ["Temenos T24", t("Core banking", "النظام المصرفي الأساسي"), t("Customer record pre-filled, KYC pending review", "تعبئة سجل العميل مسبقًا، والتحقق من الهوية قيد المراجعة")],
        ["Salesforce", t("CRM", "إدارة علاقات العملاء"), t("Follow-up task created for the relationship manager", "إنشاء مهمة متابعة لمدير العلاقة")]
      ],
      docs: [
        {
          id: "eid", file: "emirates_id_front.jpg", type: "emirates_id", label: t("Emirates ID", "الهوية الإماراتية"),
          photo: { src: "img/demo/eid-applicant.jpg", paper: [11.07, 14.29, 78.57, 70.82, 5.5],
                   hl: [["sig", 83.31, 85.9, 12.55, 10.07]] },
          view: { id: true, title: "UNITED ARAB EMIRATES", sub: "Identity Card", ar: "بطاقة هوية", rows: [
            ["ID Number", "784-1234-1234567-1"], ["الاسم", "حمد سالم ناصر"], ["Name", "Hammad Salem Naser"], ["Nationality", "United Arab Emirates"]
          ] },
          fields: [
            f("id_number", "ID number", "رقم الهوية", "784-1234-1234567-1", 99.8),
            f("name_en", "Name (English)", "الاسم (إنجليزي)", "Hammad Salem Naser", 99.4),
            f("name_ar", "Name (Arabic)", "الاسم (عربي)", "حمد سالم ناصر", 99.1),
            f("nationality", "Nationality", "الجنسية", "United Arab Emirates", 99.6)
          ],
          sigs: [
            sg("H. Naser", "Hammad Salem Naser", "Holder's signature", "توقيع حامل البطاقة", "Specimen signature on file", "نموذج التوقيع المعتمد لدى البنك", 93.9, 96.2, 1)
          ],
          checks: [
            c("type", "pass", "Classified as Emirates ID", "صُنّفت على أنها هوية إماراتية", "99.6% confidence · front side", "ثقة 99.6% · الوجه الأمامي"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "4 of 4 fields extracted", "تم استخراج 4 من 4 حقول"),
            c("validity", "pass", "Arabic and English names consistent", "تطابق الاسم بالعربية والإنجليزية", "حمد سالم ناصر ↔ Hammad Salem Naser", "حمد سالم ناصر ↔ Hammad Salem Naser"),
            c("validity", "pass", "ID number format valid", "صيغة رقم الهوية صحيحة", "15 digits, starts with 784", "15 رقمًا تبدأ بـ 784")
          ]
        },
        {
          id: "pp", file: "passport_data_page.jpg", type: "passport", label: t("Passport", "جواز السفر"),
          photo: { src: "img/demo/passport.jpg", paper: [11.07, 13.89, 78.57, 71.67, -3.5],
                   hl: [["name", 27.86, 28.17, 68.21, 6.35], ["name", 27.86, 35.79, 68.21, 6.35]] },
          view: { id: true, cls: "sdoc-pp", title: "PASSPORT", sub: "United Arab Emirates", ar: "جواز سفر", rows: [
            ["Type / Code", "P / ARE"], ["Passport No.", "N7310482"], ["Surname", "NASSER", "name"], ["Given Names", "HAMAD SALEM", "name"],
            ["Date of Birth", "12 APR 1985"], ["Date of Expiry", "19 MAY 2031"]
          ], mrz: "P&lt;ARENASSER&lt;&lt;HAMAD&lt;SALEM" + "&lt;".repeat(20) + "<br>N7310482&lt;8ARE8504124M3105191" + "&lt;".repeat(14) + "02" },
          fields: [
            f("passport_number", "Passport number", "رقم الجواز", "N7310482", 99.5),
            f("surname", "Surname", "اسم العائلة", "NASSER", 99.2),
            f("given_names", "Given names", "الاسم", "HAMAD SALEM", 99.0),
            f("nationality", "Nationality", "الجنسية", "ARE", 99.8),
            f("date_of_birth", "Date of birth", "تاريخ الميلاد", "1985-04-12", 99.4),
            f("expiry_date", "Expiry date", "تاريخ الانتهاء", "2031-05-19", 99.3)
          ],
          checks: [
            c("type", "pass", "Classified as passport", "صُنّف على أنه جواز سفر", "99.3% confidence · data page", "ثقة 99.3% · صفحة البيانات"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "6 of 6 fields · MRZ readable", "6 من 6 حقول · منطقة القراءة الآلية مقروءة"),
            c("validity", "pass", "Document not expired", "المستند ساري المفعول", "Valid until 19 May 2031", "صالح حتى 19 مايو 2031"),
            c("validity", "pass", "MRZ check digits valid", "أرقام التحقق في منطقة القراءة الآلية صحيحة", "Matches the printed data", "مطابقة للبيانات المطبوعة")
          ]
        },
        {
          id: "sc", file: "salary_certificate.pdf", type: "salary_certificate", label: t("Salary certificate", "شهادة راتب"),
          photo: { src: "img/demo/salary-certificate.jpg", paper: [3.67, 2.26, 93.33, 95.19, -0.8],
                   hl: [["sig", 7.14, 56.82, 35.71, 6.82], ["stamp", 75.71, 51.52, 17.14, 12.12]] },
          view: { title: "Gulf Horizon Logistics LLC", sub: "P.O. Box 00000, Dubai, UAE", date: "02 Oct 2026", paras: [
            "<b>SALARY CERTIFICATE</b>", "To whom it may concern,",
            "This is to certify that <b>Mr. Hammad Salem Naser</b>, holder of Emirates ID 784-1234-1234567-1, has been employed with us since 10 March 2019 as <b>Operations Manager</b>.",
            "His total monthly salary is <b>AED 28,000.00</b> (Twenty-Eight Thousand Dirhams)."
          ], sign: { label: "HR Manager", name: "S. Nair", stamp: "missing", hl: "stamp" } },
          fields: [
            f("employee_name", "Employee name", "اسم الموظف", "Hammad Salem Naser", 99.3),
            f("emirates_id", "Emirates ID", "رقم الهوية", "784-1234-1234567-1", 99.2),
            f("employer", "Employer", "جهة العمل", "Gulf Horizon Logistics LLC", 98.6),
            f("monthly_salary", "Monthly salary", "الراتب الشهري", "AED 28,000.00", 99.5),
            f("issue_date", "Issue date", "تاريخ الإصدار", "2026-10-02", 99.1),
            f("company_stamp", "Company stamp", "ختم الشركة", "Not detected", 96.4)
          ],
          sigs: [
            sg("S. Nair", "S. Nair, HR Manager", "HR Manager signature", "توقيع مدير الموارد البشرية", "Employer signatory specimen on file", "نموذج توقيع جهة العمل المعتمد", 92.4, 94.5, 1)
          ],
          checks: [
            c("type", "pass", "Classified as salary certificate", "صُنّفت على أنها شهادة راتب", "98.9% confidence · 1 page", "ثقة 98.9% · صفحة واحدة"),
            c("completeness", "pass", "All required fields present", "جميع الحقول المطلوبة موجودة", "6 of 6 fields extracted", "تم استخراج 6 من 6 حقول"),
            c("validity", "pass", "Issued within the last 30 days", "صادرة خلال آخر 30 يومًا", "Issued 02 Oct 2026", "صدرت في 2 أكتوبر 2026"),
            c("validity", "flag", "Signed and stamped by employer", "موقّعة ومختومة من جهة العمل", "Signature found · company stamp not detected", "التوقيع موجود · لم يتم رصد ختم الشركة", "BNK-1")
          ]
        },
        {
          id: "bs", file: "bank_statement_q3.pdf", type: "bank_statement", label: t("Bank statement", "كشف حساب بنكي"),
          photo: { src: "img/demo/bank-statement.jpg", paper: [3.67, 2.26, 93.33, 95.19, 0.7],
                   hl: [["salary", 5.36, 28.8, 89.29, 2.99], ["salary", 5.36, 37.78, 89.29, 2.99], ["salary", 5.36, 46.76, 89.29, 2.99]] },
          view: { title: "Sample Bank PJSC", sub: "Account Statement · 01 Jul – 30 Sep 2026", ar: "كشف حساب", rows: [
            ["Account holder", "Hammad Salem Naser"], ["IBAN", "AE07 0331 2345 6789 0123 456"]
          ], table: { head: ["Date", "Description", "Amount"], rows: [
            ["27/07", "SALARY GULF HORIZON", "+28,000.00"], ["02/08", "RENT PAYMENT", "-9,500.00"],
            ["27/08", "SALARY GULF HORIZON", "+28,000.00"], ["27/09", "SALARY GULF HORIZON", "+28,000.00"]
          ] }, after: [["Closing balance", "AED 52,904.18"]] },
          fields: [
            f("account_holder", "Account holder", "صاحب الحساب", "Hammad Salem Naser", 99.2),
            f("iban", "IBAN", "رقم الآيبان", "AE07 0331 2345 6789 0123 456", 99.7),
            f("period", "Statement period", "فترة الكشف", "2026-07-01 → 2026-09-30", 98.8),
            f("salary_credits", "Salary credits", "إيداعات الراتب", "3 × AED 28,000.00", 98.5),
            f("closing_balance", "Closing balance", "الرصيد الختامي", "AED 52,904.18", 99.4)
          ],
          checks: [
            c("type", "pass", "Classified as bank statement", "صُنّف على أنه كشف حساب بنكي", "99.1% confidence · 3 pages", "ثقة 99.1% · 3 صفحات"),
            c("completeness", "pass", "Covers the last 3 months", "يغطي آخر 3 أشهر", "Jul – Sep 2026, no gaps", "يوليو – سبتمبر 2026 دون انقطاع"),
            c("validity", "pass", "IBAN format valid", "صيغة رقم الآيبان صحيحة", "UAE IBAN, 23 characters, checksum OK", "آيبان إماراتي من 23 خانة ورقم التحقق سليم")
          ]
        }
      ],
      txChecks: [
        { group: t("Required documents", "المستندات المطلوبة"), items: [
          req("Emirates ID", "الهوية الإماراتية"), req("Passport", "جواز السفر"),
          req("Salary certificate", "شهادة الراتب"), req("Bank statement (3 months)", "كشف حساب بنكي (3 أشهر)")
        ] },
        { group: t("Matching across documents", "التطابق بين المستندات"), items: [
          m("flag", "Customer name", "اسم العميل", "Passport: HAMAD SALEM NASSER · other documents: Hammad Salem Naser", "جواز السفر: HAMAD SALEM NASSER · المستندات الأخرى: Hammad Salem Naser", "BNK-2"),
          m("pass", "Emirates ID number", "رقم الهوية الإماراتية", "Salary certificate ↔ Emirates ID", "شهادة الراتب ↔ الهوية الإماراتية"),
          m("pass", "Nationality", "الجنسية", "Emirates ID ↔ Passport", "الهوية الإماراتية ↔ جواز السفر"),
          m("pass", "Monthly salary", "الراتب الشهري", "AED 28,000 ↔ 3 monthly bank credits", "28,000 درهم ↔ 3 إيداعات شهرية")
        ] }
      ],
      issues: [
        { id: "BNK-1", doc: "sc", field: "company_stamp", hl: "stamp", sev: "medium",
          title: t("Company stamp missing on salary certificate", "ختم الشركة غير موجود على شهادة الراتب"),
          where: t("Salary certificate · Company stamp", "شهادة الراتب · ختم الشركة"),
          reason: t("The certificate is signed by HR, but no company stamp was detected. Your rules require salary certificates to be signed and stamped by the employer.",
                    "الشهادة موقّعة من الموارد البشرية، لكن لم يتم رصد ختم الشركة. وتشترط قواعدك أن تكون شهادات الراتب موقّعة ومختومة من جهة العمل."),
          action: t("Request a stamped copy of the salary certificate from the customer or employer.",
                    "اطلب نسخة مختومة من شهادة الراتب من العميل أو جهة العمل.") },
        { id: "BNK-2", doc: "pp", field: "given_names", hl: "name", sev: "low",
          title: t("Name spelled differently on passport", "اختلاف كتابة الاسم في جواز السفر"),
          where: t("Passport · Name ↔ Emirates ID, salary certificate, bank statement", "جواز السفر · الاسم ↔ الهوية وشهادة الراتب وكشف الحساب"),
          reason: t("The passport shows “HAMAD SALEM NASSER”, while the other documents show “Hammad Salem Naser”. Both are English spellings of the same Arabic name on the Emirates ID (حمد سالم ناصر), and the nationality matches.",
                    "يظهر الاسم في جواز السفر «HAMAD SALEM NASSER» بينما يظهر في باقي المستندات «Hammad Salem Naser». وكلاهما كتابة إنجليزية للاسم العربي نفسه في الهوية الإماراتية (حمد سالم ناصر)، كما أن الجنسية مطابقة."),
          action: t("A reviewer confirms the customer's identity using the Emirates ID number and the Arabic name, then accepts the name variation.",
                    "يتحقق المراجع من هوية العميل باستخدام رقم الهوية الإماراتية والاسم العربي، ثم يعتمد اختلاف كتابة الاسم.") }
      ],
      risk: { score: 32, level: "medium", factors: [
        [t("Baseline for this transaction type", "الدرجة الأساسية لهذا النوع من المعاملات"), 4],
        [t("Company stamp missing", "ختم الشركة غير موجود"), 18],
        [t("Name variation across documents", "اختلاف كتابة الاسم بين المستندات"), 10]
      ] }
    }
  ];

  /* ---------- Document rendering (always LTR, like real documents) ---------- */
  function row(k, v, hl) { return '<div class="sdoc-row"' + (hl ? ' data-hl="' + hl + '"' : "") + "><span>" + k + "</span><span>" + v + "</span></div>"; }
  function sdocForm(v) {
    var sections = v.sections.map(function (sec) {
      return '<div class="sf-bar"><span>' + sec.en + '</span><span class="ar">' + sec.ar + "</span></div>" +
        sec.rows.map(function (r) {
          return '<div class="sf-row"' + (r[3] ? ' data-hl="' + r[3] + '"' : "") + "><span>" + r[0] + "</span><b>" + r[2] + '</b><span class="ar">' + r[1] + "</span></div>";
        }).join("");
    }).join("");
    var sig = v.signatures ? '<div class="sf-bar"><span>Signatures</span><span class="ar">التوقيعات</span></div>' +
      '<div class="sf-sign"><div data-sig><i>H. Naser</i><small>Tenant Signature · 20/10/2026</small></div><div data-sig><i>K. Al Hammadi</i><small>Lessor\'s Signature · 20/10/2026</small></div></div>' : "";
    return '<div class="sdoc sdoc-form"><div class="wm">SAMPLE</div>' +
      '<div class="sf-head"><small>Date ' + v.date + '</small><div class="sf-title"><span class="ar">' + v.ar + "</span><b>" + v.title + "</b></div></div>" +
      sections + sig + "</div>";
  }
  function sdoc(v) {
    if (v.form) return sdocForm(v);
    var head = '<div class="sdoc-head"><div><b>' + v.title + "</b><small>" + v.sub + "</small></div>" +
      (v.ar ? '<div class="ar">' + v.ar + "</div>" : v.date ? "<small>" + v.date + "</small>" : "") + "</div>";
    var rows = (v.rows || []).map(function (r) { return row(r[0], r[1], r[2]); }).join("");
    var body = v.id ? '<div class="idgrid"><div class="photo"></div><div>' + rows + "</div></div>" : rows;
    var paras = (v.paras || []).map(function (p) { return "<p>" + p + "</p>"; }).join("");
    var table = v.table ? "<table><thead><tr>" + v.table.head.map(function (h, i) { return "<th" + (i === v.table.head.length - 1 ? ' class="r"' : "") + ">" + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
      v.table.rows.map(function (r) {
        return "<tr" + (r[3] ? ' data-hl="' + r[3] + '"' : "") + "><td>" + r[0] + "</td><td>" + r[1] + '</td><td class="r">' + r[2] + "</td></tr>";
      }).join("") + "</tbody></table>" : "";
    var after = (v.after || []).map(function (r) { return row(r[0], r[1], r[2]); }).join("");
    var sign = "";
    if (v.sign) {
      var stamp = v.sign.stamp === "ok" ? '<div class="stamp">STAMP</div>'
        : v.sign.stamp === "missing" ? '<div class="stamp-missing"' + (v.sign.hl ? ' data-hl="' + v.sign.hl + '"' : "") + ">STAMP<br>MISSING</div>" : "";
      sign = '<div class="sign"><div data-sig><small style="color:#6b7280">' + v.sign.label + "</small><br><i>" + v.sign.name + "</i></div>" + stamp + "</div>";
    }
    var mrz = v.mrz ? '<div class="mrz">' + v.mrz + "</div>" : "";
    return '<div class="sdoc' + (v.id ? " sdoc-id" : "") + (v.cls ? " " + v.cls : "") + '"><div class="wm">SAMPLE</div>' +
      head + body + paras + table + (after ? '<div style="margin-top:8px">' + after + "</div>" : "") + sign + mrz + "</div>";
  }

  function sdocPhoto(d) {
    var pct = function (l, t, w, h) { return "left:" + l + "%;top:" + t + "%;width:" + w + "%;height:" + h + "%"; };
    var p = d.photo.paper;
    var boxes = d.photo.hl.map(function (b) { return "<i " + (b[0] === "sig" ? "data-sig" : 'data-hl="' + b[0] + '"') + ' style="' + pct(b[1], b[2], b[3], b[4]) + '"></i>'; }).join("");
    return '<div class="sdoc sdoc-img sdoc-photo"><div class="ph"><img src="' + IMG_ROOT + d.photo.src + '" alt="' + d.label + '">' +
      '<div class="ph-paper" style="' + pct(p[0], p[1], p[2], p[3]) + ";transform:rotate(" + p[4] + 'deg)">' + boxes + "</div></div></div>";
  }

  /* ---------- Helpers ---------- */
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function flags(list) { return list.filter(function (x) { return x.s === "flag"; }).length; }
  var sc, state;
  function docById(id) { return sc.docs.filter(function (d) { return d.id === id; })[0]; }
  function issueById(id) { return sc.issues.filter(function (i) { return i.id === id; })[0]; }

  function checkRow(x) {
    var pass = x.s === "pass";
    return '<div class="rule ' + x.s + '"><span class="ri">' + (pass ? "✓" : "!") + "</span>" +
      "<div><strong>" + t(x.en, x.ar) + "</strong><small>" + t(x.den, x.dar) + "</small>" +
      (x.issue ? '<button type="button" class="demo-link" data-goto-issue="' + x.issue + '">' + UI.viewIssue + " →</button>" : "") +
      "</div>" +
      '<span class="st ' + (pass ? "st-pass" : "st-flag") + '">' + (pass ? UI.pass : UI.flag) + "</span></div>";
  }

  // Signature OCR: the signature found on the document next to the reference it was compared with.
  function sigRow(x) {
    return '<div class="rule pass sig-rule"><span class="ri">✓</span>' +
      "<div><strong>" + t(x.en + " matches reference", "مطابقة " + x.ar + " للمرجع") + "</strong>" +
      "<small>" + t("Read as " + x.name + ", matching " + x.full + " · compared with " + x.refEn + " · " + x.score.toFixed(1) + "% similarity, threshold 85%",
                    "قُرئ " + x.name + " ويطابق " + x.full + " · قورن مع " + x.refAr + " · نسبة التشابه " + x.score.toFixed(1) + "%، والحد الأدنى 85%") + "</small>" +
      '<div class="sig-pair"><figure><i>' + x.name + "</i><figcaption>" + t("On this document", "في هذا المستند") + "</figcaption></figure>" +
        '<span class="sig-score ltr">' + x.score.toFixed(1) + "%</span>" +
        '<figure class="ref"><i>' + x.name + "</i><figcaption>" + t(x.refEn, x.refAr) + "</figcaption></figure></div>" +
      "</div>" +
      '<span class="st st-pass">' + UI.pass + "</span></div>";
  }

  function issuesLine(n) {
    if (isAr) return n === 1 ? "ملاحظة واحدة يجب معالجتها قبل الاعتماد" : n === 2 ? "ملاحظتان يجب معالجتهما قبل الاعتماد" : n + " ملاحظات يجب معالجتها قبل الاعتماد";
    return n + (n === 1 ? " issue" : " issues") + " to resolve before approval";
  }

  /* ---------- Panels ---------- */
  function avgConf(d) { return d.fields.reduce(function (a, x) { return a + x[4]; }, 0) / d.fields.length; }
  function docRows(right) {
    return '<div class="tx-head"><b>' + sc.tx.id + "</b> · " + sc.tx.label + "</div>" +
      sc.docs.map(function (d) {
        return '<button type="button" class="file-row' + (d.id === state.doc ? " is-on" : "") + '" data-doc="' + d.id + '">' +
          '<span class="file-ico" aria-hidden="true">▤</span><span class="file-name ltr">' + d.file + "</span>" + right(d) + "</button>";
      }).join("");
  }

  var PANELS = {
    upload: function () {
      return docRows(function () { return '<span class="st st-pass">' + t("Received", "مستلم") + "</span>"; });
    },
    classify: function () {
      return docRows(function (d) { return '<span class="file-type">' + d.label + '</span><span class="conf">' + Math.min(avgConf(d) + 0.4, 99.9).toFixed(1) + "%</span>"; });
    },
    extract: function (d) {
      return '<div class="field-head"><span>' + t("Field", "الحقل") + "</span><span>" + t("Value read from the document", "القيمة المقروءة من المستند") + "</span><span>" + t("Confidence", "الثقة") + "</span></div>" +
        '<dl style="margin:0">' + d.fields.map(function (x, n) {
        var flagged = sc.issues.some(function (i) { return i.doc === d.id && i.field === x[0]; });
        return '<div class="field' + (flagged ? " is-flagged" : "") + '" style="animation-delay:' + n * 60 + 'ms"><dt>' + t(x[1], x[2]) + '</dt><dd class="ltr">' + esc(x[3]) + '</dd><span class="conf">' + x[4].toFixed(1) + "%</span></div>";
      }).join("") + (d.sigs || []).map(function (x, n) {
        return '<div class="field sig-field" style="animation-delay:' + (d.fields.length + n) * 60 + 'ms"><dt>' + t(x.en, x.ar) +
          "<small>" + t("Extracted from page " + x.page, "مستخرج من الصفحة " + x.page) + "</small></dt>" +
          '<dd><span class="sig-crop"><i>' + x.name + "</i></span>" +
          '<span class="sig-read">' + t("Read as", "قُرئ") + ' <b class="ltr">' + x.name + "</b></span></dd>" +
          '<span class="conf">' + x.conf.toFixed(1) + "%</span></div>";
      }).join("") + "</dl>";
    },
    verify: function (d) {
      return '<h4 class="verify-h">' + t("This document: ", "هذا المستند: ") + d.label + "</h4>" + ["type", "completeness", "validity"].map(function (cat) {
        var items = d.checks.filter(function (x) { return x.cat === cat; });
        return items.length ? '<div class="check-group"><h5>' + CATS[cat] + "</h5>" + items.map(checkRow).join("") + "</div>" : "";
      }).join("") + (d.sigs ? '<div class="check-group"><h5>' + t("Signature OCR", "التعرّف الضوئي على التوقيع") + "</h5>" + d.sigs.map(sigRow).join("") + "</div>" : "") +
        '<h4 class="verify-h">' + t("Across the transaction", "على مستوى المعاملة") + '</h4><div class="tx-head"><b>' + sc.tx.id + "</b> · " + sc.tx.label + "</div>" +
        sc.txChecks.map(function (g) { return '<div class="check-group"><h5>' + g.group + "</h5>" + g.items.map(checkRow).join("") + "</div>"; }).join("");
    },
    review: function () {
      return sc.issues.map(function (i) {
        var open = state.issue === i.id;
        return '<div class="issue' + (open ? " is-open" : "") + '">' +
          '<button type="button" class="issue-head" data-issue="' + i.id + '" aria-expanded="' + open + '">' +
            '<span class="ri">!</span><span class="issue-title"><strong>' + i.title + "</strong><small>" + i.id + " · " + UI.severity + ": " + SEV[i.sev] + "</small></span>" +
            '<span class="issue-chev" aria-hidden="true">▾</span>' +
          "</button>" +
          (open ? '<div class="issue-body">' +
              "<div><h6>" + UI.found + "</h6><p>" + i.where + "</p></div>" +
              "<div><h6>" + UI.reason + "</h6><p>" + i.reason + "</p></div>" +
              '<div class="issue-action"><h6>' + UI.action + "</h6><p>" + i.action + "</p></div>" +
            "</div>" : "") +
          "</div>";
      }).join("");
    },
    decide: function () {
      var r = sc.risk;
      var form = sc.form ? '<div class="autofill"><h6 class="json-label">' + sc.form.title + "</h6>" +
        sc.form.rows.map(function (x) { return '<div class="af-row"><span>' + x[0] + '</span><b class="ltr">' + esc(x[1]) + "</b><em>" + docById(x[2]).label + "</em></div>"; }).join("") + "</div>" : "";
      var sync = '<div class="autofill"><h6 class="json-label">' + t("Sent to your systems via API", "أُرسلت إلى أنظمتك عبر واجهة برمجة التطبيقات (API)") + "</h6>" +
        sc.sync.map(function (x) { return '<div class="af-row"><span class="ltr">' + x[0] + "</span><b>" + x[2] + "</b><em>" + x[1] + "</em></div>"; }).join("") + "</div>";
      return '<div class="result-top">' +
          '<div class="result-status"><small>' + t("Transaction status", "حالة المعاملة") + '</small><span class="status review">' + sc.status.label + "</span>" +
            "<p>" + issuesLine(sc.issues.length) + "</p></div>" +
          '<div class="risk risk-' + r.level + '"><div class="risk-ring" style="--p:' + r.score + '"><b>' + r.score + '</b><span class="ltr">/ 100</span></div>' +
            "<div><small>" + t("Risk score (illustrative)", "درجة المخاطر (توضيحية)") + "</small><strong>" + SEV[r.level] + "</strong></div></div>" +
        "</div>" +
        '<ul class="risk-factors">' + r.factors.map(function (x) { return "<li><span>" + x[0] + '</span><b class="ltr">+' + x[1] + "</b></li>"; }).join("") + "</ul>" +
        form + sync;
    }
  };

  /* ---------- Shell ---------- */
  mount.className = "demo";
  mount.innerHTML =
    '<div class="demo-scenarios" role="tablist" aria-label="' + UI.useCase + '"><span class="demo-scn-label">' + t("Choose a use case", "اختر حالة استخدام") + "</span>" +
      SCENARIOS.map(function (s) { return '<button type="button" class="demo-scn" role="tab" data-scn="' + s.id + '">' + s.label + "</button>"; }).join("") +
    "</div>" +
    '<ol class="demo-steps">' + STEPS.map(function (s, i) {
      return '<li><button type="button" class="demo-step" data-step="' + s.id + '"><span class="n">' + (i + 1) + "</span>" +
        "<span><b>" + s.title + '<span class="count"></span></b><small>' + s.sub + "</small></span></button></li>";
    }).join("") + "</ol>" +
    '<div class="demo-tabs-row"><span class="demo-tabs-label">' + t("Documents in this transaction", "مستندات هذه المعاملة") + "</span>" +
      '<div class="demo-tabs" role="tablist" aria-label="' + t("Documents in this transaction", "مستندات هذه المعاملة") + '"></div>' +
      '<span class="demo-legend"><span class="dot" aria-hidden="true"></span>' + t("Needs attention", "تتطلب المراجعة") + "</span></div>" +
    '<div class="demo-body">' +
      '<div class="demo-left"><div class="demo-file"></div><div class="demo-doc" style="width:100%;display:grid;place-items:center"></div></div>' +
      '<div class="demo-right">' +
        '<div class="demo-head"><div class="demo-head-top"><span class="demo-stepno"></span><span class="demo-scope"></span></div>' +
          '<h3 class="demo-title"></h3><p class="demo-caption"></p><div class="demo-stats"></div></div>' +
        '<div class="demo-panel"></div>' +
        '<div class="demo-summary"><button type="button" class="btn btn-ghost btn-sm demo-prev">' + t("Back", "السابق") + "</button>" +
          '<span class="muted ltr demo-txid"></span><span class="status review demo-status"></span>' +
          '<button type="button" class="btn btn-primary btn-sm demo-next"></button></div>' +
      "</div>" +
    "</div>";
  var note = document.createElement("p");
  note.className = "demo-note";
  note.textContent = UI.note;
  mount.after(note);

  var $ = function (sel) { return mount.querySelector(sel); };
  var timer;

  function setScenario(id) {
    sc = SCENARIOS.filter(function (s) { return s.id === id; })[0] || SCENARIOS[0];
    state = { doc: sc.docs[0].id, step: "upload", issue: sc.issues[0].id, seen: {} };
    mount.querySelectorAll(".demo-scn").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.scn === sc.id)); });
    $(".demo-tabs").innerHTML = sc.docs.map(function (d) {
      var hasIssue = flags(d.checks) || sc.issues.some(function (i) { return i.doc === d.id; });
      return '<button class="demo-tab" role="tab" type="button" data-doc="' + d.id + '">' + d.label +
        (hasIssue ? ' <span class="dot" aria-hidden="true"></span>' : "") + "</button>";
    }).join("");
    $('.demo-step[data-step="review"] .count').textContent = sc.issues.length;
    $(".demo-txid").textContent = sc.tx.id;
    $(".demo-status").textContent = sc.status.label;
    selectDoc(state.doc);
  }

  function renderDoc() {
    var d = docById(state.doc);
    var first = !state.seen[d.id];
    mount.querySelectorAll(".demo-tab").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.doc === d.id)); });
    $(".demo-file").textContent = "▤ " + d.file;
    var html = d.photo ? sdocPhoto(d)
      : d.image ? '<div class="sdoc sdoc-img"><img src="' + IMG_ROOT + d.image + '" alt="' + d.label + '"></div>'
      : sdoc(d.view);
    if (first) html = html.replace(/^(<div class="sdoc[^"]*">)/, '$1<div class="scanline"></div>');
    $(".demo-doc").innerHTML = html;
    // Fall back to the drawn version if the document image is missing.
    var img = $(".demo-doc img");
    if (img) img.addEventListener("error", function () { $(".demo-doc").innerHTML = sdoc(d.view); applyHighlight(); });
    applyHighlight();
    return first;
  }

  function applyHighlight() {
    var issue = state.step === "review" ? issueById(state.issue) : null;
    var firstHl = null;
    mount.querySelectorAll("[data-hl]").forEach(function (el) {
      var on = !!issue && issue.doc === state.doc && el.getAttribute("data-hl") === issue.hl;
      el.classList.toggle("hl", on);
      if (on && !firstHl) firstHl = el;
    });
    mount.querySelectorAll("[data-sig]").forEach(function (el) { el.classList.toggle("sig-on", state.step === "extract" || state.step === "verify"); });
    var scroller = $(".sdoc-form, .sdoc-photo");
    if (scroller) scroller.scrollTop = firstHl
      ? Math.max(firstHl.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 70, 0) : 0;
  }

  // Summary numbers shown under the step explanation.
  // Arabic counted nouns: one, two, 3 to 10 (plural), 11 and up (singular accusative).
  function arCount(n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : n <= 10 ? n + " " + few : n + " " + many; }

  function stats(step, d) {
    var count = function (list) { var f = flags(list); return [[t(list.length + " checks", arCount(list.length, "فحص واحد", "فحصان", "فحوصات", "فحصًا"))], [t((list.length - f) + " passed", "مطابق: " + (list.length - f)), "ok"]].concat(f ? [[t(f + " flagged", "تنبيه: " + f), "warn"]] : []); };
    var n = sc.docs.length;
    if (step === "upload") return [[t(n + " files received", arCount(n, "ملف واحد مستلم", "ملفان مستلمان", "ملفات مستلمة", "ملفًا مستلمًا"))]];
    if (step === "classify") return [[t(n + " documents classified", arCount(n, "مستند واحد مصنّف", "مستندان مصنّفان", "مستندات مصنّفة", "مستندًا مصنّفًا")), "ok"]];
    if (step === "extract") {
      return [[t(d.fields.length + " fields read", arCount(d.fields.length, "حقل واحد مقروء", "حقلان مقروءان", "حقول مقروءة", "حقلًا مقروءًا"))]]
        .concat(d.sigs ? [[t(d.sigs.length + (d.sigs.length > 1 ? " signatures" : " signature"), arCount(d.sigs.length, "توقيع واحد", "توقيعان", "تواقيع", "توقيعًا"))]] : [])
        .concat([[t("Average confidence ", "متوسط الثقة ") + avgConf(d).toFixed(1) + "%", "ok"]]);
    }
    if (step === "verify") return count(d.checks.concat((d.sigs || []).map(function () { return { s: "pass" }; }), sc.txChecks.reduce(function (a, g) { return a.concat(g.items); }, [])));
    if (step === "review") return [[issuesLine(sc.issues.length), "warn"]];
    return [[sc.status.label, "warn"], [t("Risk ", "المخاطر ") + sc.risk.score + " / 100"]];
  }


  function renderPanel(loading) {
    var i = STEPS.map(function (s) { return s.id; }).indexOf(state.step);
    var st = STEPS[i], d = docById(state.doc);
    mount.querySelectorAll(".demo-step").forEach(function (b, n) {
      b.classList.toggle("is-done", n < i);
      b.setAttribute("aria-current", n === i ? "step" : "false");
    });
    $(".demo-stepno").textContent = t("Step " + (i + 1) + " of " + STEPS.length, "الخطوة " + (i + 1) + " من " + STEPS.length);
    $(".demo-scope").textContent = st.scope === "doc" ? t("This document: ", "هذا المستند: ") + d.label
      : st.scope === "both" ? d.label + t(" and the whole transaction", " والمعاملة كاملة")
      : t("Whole transaction: ", "المعاملة كاملة: ") + sc.tx.id;
    $(".demo-scope").className = "demo-scope scope-" + st.scope;
    $(".demo-title").textContent = st.title;
    $(".demo-caption").textContent = st.caption;
    $(".demo-stats").innerHTML = stats(st.id, d).map(function (x) { return '<span class="demo-stat ' + (x[1] || "") + '">' + x[0] + "</span>"; }).join("");
    $(".demo-prev").hidden = i === 0;
    $(".demo-next").innerHTML = i < STEPS.length - 1 ? t("Next: ", "التالي: ") + STEPS[i + 1].title : UI.restart;
    var panel = $(".demo-panel");
    if (loading && (state.step === "extract" || state.step === "verify")) {
      panel.innerHTML = '<div class="demo-loading"><div style="width:90%"></div><div style="width:70%"></div><div style="width:84%"></div><div style="width:60%"></div><div style="width:76%"></div></div>';
      return;
    }
    panel.innerHTML = PANELS[state.step](docById(state.doc));
    panel.scrollTop = 0;
    applyHighlight();
  }

  function selectDoc(id) {
    state.doc = id;
    var first = renderDoc();
    clearTimeout(timer);
    if (first) {
      renderPanel(true);
      timer = setTimeout(function () { state.seen[id] = true; renderPanel(false); }, 1100);
    } else {
      renderPanel(false);
    }
  }

  function goStep(step) {
    state.step = step;
    clearTimeout(timer);
    state.seen[state.doc] = true;
    renderPanel(false);
  }

  function openIssue(id) {
    var issue = issueById(id);
    state.issue = id;
    state.step = "review";
    if (issue.doc && state.doc !== issue.doc) { state.doc = issue.doc; state.seen[issue.doc] = true; renderDoc(); }
    renderPanel(false);
  }

  mount.querySelector(".demo-scenarios").addEventListener("click", function (e) {
    var b = e.target.closest(".demo-scn");
    if (b && b.dataset.scn !== sc.id) setScenario(b.dataset.scn);
  });
  mount.querySelector(".demo-tabs").addEventListener("click", function (e) {
    var b = e.target.closest(".demo-tab");
    if (b) selectDoc(b.dataset.doc);
  });
  mount.querySelector(".demo-steps").addEventListener("click", function (e) {
    var b = e.target.closest(".demo-step");
    if (!b) return;
    if (b.dataset.step === "review") return openIssue(state.issue || sc.issues[0].id);
    goStep(b.dataset.step);
  });
  $(".demo-prev").addEventListener("click", function () {
    var i = STEPS.map(function (s) { return s.id; }).indexOf(state.step);
    if (i > 0) goStep(STEPS[i - 1].id);
  });
  mount.querySelector(".demo-panel").addEventListener("click", function (e) {
    var file = e.target.closest(".file-row");
    if (file) return selectDoc(file.dataset.doc);
    var go = e.target.closest("[data-goto-issue]");
    if (go) return openIssue(go.getAttribute("data-goto-issue"));
    var head = e.target.closest("[data-issue]");
    if (head) {
      var id = head.getAttribute("data-issue");
      if (state.issue === id) { state.issue = null; renderPanel(false); }
      else openIssue(id);
    }
  });
  $(".demo-next").addEventListener("click", function () {
    var i = STEPS.map(function (s) { return s.id; }).indexOf(state.step);
    if (i < STEPS.length - 1) {
      var next = STEPS[i + 1].id;
      if (next === "review") return openIssue(state.issue || sc.issues[0].id);
      goStep(next);
    } else {
      setScenario(sc.id);
    }
  });

  // Pages can link straight to a scenario: index.html?scenario=government#demo
  var wanted = new URLSearchParams(location.search).get("scenario");
  var start = function () { setScenario(wanted || SCENARIOS[0].id); };
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { start(); io.disconnect(); }
    }, { threshold: 0.1 });
    io.observe(mount);
  } else {
    start();
  }
})();
