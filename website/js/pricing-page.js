/* FotoVerifai pricing page (pricing.html and ar/pricing.html)
   1. Section bar: highlights the section in view
   2. Billing (monthly / yearly) and display currency
   3. Cost calculator
   4. Feature matrix: expand / collapse all

   Prices live in the HTML as data-usd-cents, the monthly-plan price in US cents. Change a price there
   (plan cards, FAQ table, and data-cents on the calculator's <option>s) and the whole page follows.
   The yearly discount is the single number below.

   Markers the page understands:
     data-per-year      a plan's headline price: with Yearly selected it shows the 12-month total
     data-list-price    the crossed-out price, which never takes the discount
     data-yearly-only   shown only with Yearly selected
     data-monthly-only  shown only with Monthly selected

   The cost calculator follows the same switch: with Yearly selected every amount in it is for the
   12 months, with the monthly instalment on its own line.

   Rounding: USD totals keep their cents. In AED, SAR and EGP every total (plan prices and the
   calculator's lines) is rounded up to a whole number, so no decimals are shown (see localAmount).
   The rate for one page or one transaction is never rounded to a whole number: in every currency it
   is shown with two decimals (see unitHundredths), and the calculator multiplies by that rate. */
(() => {
'use strict';

/* Yearly plan: a 12-month commitment, still billed monthly, with every rate reduced by this percentage. */
const YEARLY_DISCOUNT_PERCENT = 20;
const MONTHS_PER_YEAR = 12;

const isAr = document.documentElement.lang === 'ar';
const grouping = new Intl.NumberFormat('en-US');

/* Keeps prices and Latin figures in reading order inside right-to-left sentences. */
const ltr = text => (isAr ? '⁦' + text + '⁩' : text);

/* "12 × " in front of a monthly quantity when the calculator shows a full year; nothing otherwise. */
const multiple = times => (times > 1 ? times + ' × ' : '');

/* Arabic counted nouns: 3 to 10 take the plural, everything else the singular. */
function arNoun(count, singular, plural) {
  const lastTwo = count % 100;
  return lastTwo >= 3 && lastTwo <= 10 ? plural : singular;
}

const T = isAr ? {
  unit: {
    page: n => arNoun(n, 'صفحة', 'صفحات'),
    transaction: n => arNoun(n, 'معاملة', 'معاملات')
  },
  per: { page: 'للصفحة', transaction: 'للمعاملة' },
  count: (n, unit, times) => ltr(multiple(times) + grouping.format(n)) + ' ' + T.unit[unit](n),
  monthlyPackage: 'الباقة الشهرية',
  yearlyPackage: 'الباقة السنوية',
  unitPrice: 'سعر الوحدة',
  perUnit: (price, unit) => ltr(price) + ' ' + T.per[unit],
  extra: (n, unit, price, times) => ltr(multiple(times) + grouping.format(n)) + ' ' + T.unit[unit](n) + ' إضافية × ' + ltr(price),
  invalid: 'أدخل عددًا صحيحًا من 0 إلى 999,999,999.',
  rate: (rate, code, date) => ltr('1 USD ≈ ' + rate + ' ' + code) + ' · ' + date,
  basisUsd: 'الأسعار معروضة بالدولار الأمريكي قبل الضريبة.',
  basisFx: (code, date) => 'تقديرات ' + code + ' محسوبة بسعر الصرف بتاريخ ' + date + '. الأسعار الأساسية بالدولار الأمريكي قبل الضريبة.',
  basisYearly: ' الأسعار المعروضة هي أسعار الخطة السنوية، وتقل ' + YEARLY_DISCOUNT_PERCENT + '% عن الخطة الشهرية.',
  expandAll: 'توسيع الكل',
  collapseAll: 'طي الكل',
  dateLocale: 'ar-u-nu-latn'
} : {
  unit: {
    page: n => (n === 1 ? 'page' : 'pages'),
    transaction: n => (n === 1 ? 'transaction' : 'transactions')
  },
  per: { page: 'per page', transaction: 'per transaction' },
  count: (n, unit, times) => multiple(times) + grouping.format(n) + ' ' + T.unit[unit](n),
  monthlyPackage: 'Monthly package',
  yearlyPackage: 'Yearly package',
  unitPrice: 'Unit price',
  perUnit: (price, unit) => price + ' ' + T.per[unit],
  extra: (n, unit, price, times) => multiple(times) + grouping.format(n) + ' extra ' + T.unit[unit](n) + ' × ' + price,
  invalid: 'Enter a whole number from 0 to 999,999,999.',
  rate: (rate, code, date) => '1 USD ≈ ' + rate + ' ' + code + ' · ' + date,
  basisUsd: 'Prices are shown in USD before tax.',
  basisFx: (code, date) => 'These ' + code + ' estimates use the exchange rate dated ' + date + '. Base prices are in USD before tax.',
  basisYearly: ' Yearly plan rates are shown, ' + YEARLY_DISCOUNT_PERCENT + '% below the monthly plan.',
  expandAll: 'Expand all',
  collapseAll: 'Collapse all',
  dateLocale: 'en-GB'
};

/* ---------- 1. Section bar ---------- */
(() => {
  const nav = document.getElementById('page-nav');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.hash));

  function updateActive() {
    const marker = Math.min(window.innerHeight * .4, 220);
    let active = sections[0];
    for (const section of sections) {
      if (section && section.getBoundingClientRect().top <= marker) active = section;
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      active = sections.at(-1);
    }
    for (const link of links) {
      const current = link.hash === '#' + active.id;
      link.classList.toggle('active', current);
      if (current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  let scheduled = false;
  function queueUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; updateActive(); });
  }
  window.addEventListener('scroll', queueUpdate, { passive: true });
  window.addEventListener('resize', queueUpdate);
  updateActive();
})();

/* ---------- 2. Billing and currency ---------- */
// Rates are quoted as units of local currency for USD 1.
const bundledRates = {
  asOf: 1796342552,
  nextUpdate: 1796430542,
  rates: { USD: 1, AED: 3.6725, SAR: 3.75, EGP: 53.886006 }
};
const currencies = Object.keys(bundledRates.rates);
const preferenceKey = 'fotoverifai.pricing.currency';
const billingKey = 'fotoverifai.pricing.billing';
const ratesKey = 'fotoverifai.pricing.fx.v1';
const rateDate = new Intl.DateTimeFormat(T.dateLocale, {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
});
const rateNumber = new Intl.NumberFormat('en-US', {maximumFractionDigits: 6});
let snapshot = bundledRates;
let currency = 'USD';
let billing = 'monthly';
let nextAttempt = 0;
let refreshing = false;

function stored(key) {
  try { return localStorage.getItem(key); }
  catch { return null; }
}

function remember(key, value) {
  try { localStorage.setItem(key, value); }
  catch { /* The page also works when browser storage is disabled. */ }
}

function validSnapshot(value) {
  return value && Number.isSafeInteger(value.asOf) && value.asOf >= bundledRates.asOf
    && value.asOf <= Math.max(Date.now() / 1000 + 300, bundledRates.asOf)
    && Number.isSafeInteger(value.nextUpdate) && value.nextUpdate > value.asOf
    && value.nextUpdate - value.asOf <= 172800 && value.rates?.USD === 1
    && currencies.every(code => Number.isFinite(value.rates[code]) && value.rates[code] > 0);
}

/* The price actually charged under the selected billing option, from a monthly-plan price in US cents. */
function billed(usdCents) {
  return billing === 'yearly' ? usdCents * (100 - YEARLY_DISCOUNT_PERCENT) / 100 : usdCents;
}

/* The price of one page or one transaction in the display currency, in hundredths (19 is 0.19).
   These rates are never rounded to a whole number. They are shown with two decimals in every
   currency; a rate with more decimals is rounded up at the second one, so AED 0.1836 is shown as
   AED 0.19. The calculator multiplies by this same rate, so its lines match what is shown. */
function unitHundredths(usdCents) {
  // toFixed(6) drops floating-point noise, so an exact 15 is not pushed up to 16.
  return Math.ceil(Number((usdCents * snapshot.rates[currency]).toFixed(6)));
}

/* An amount in the display currency, from a price in US cents (per month) and a number of months.
   Totals: USD keeps its cents. In any other currency the amount is rounded up to a whole number. It
   is rounded per month and then multiplied, so a yearly figure is always exactly 12 times the
   monthly figure shown next to it.
   Per-page and per-transaction rates (kind 'unit') keep two decimals instead: see unitHundredths. */
function localAmount(usdCents, kind = 'money', months = 1) {
  if (kind === 'unit') return unitHundredths(usdCents) / 100;
  const rate = snapshot.rates[currency];
  if (currency === 'USD') return (usdCents * months * rate) / 100;
  // toFixed(6) drops floating-point noise, so an exact 150 is not pushed up to 151.
  return Math.ceil(Number(((usdCents * rate) / 100).toFixed(6))) * months;
}

/* The two lines of the cost estimate for one month, in hundredths of the display currency: the
   package, and the extra pages or transactions at the rate shown on the page (number × that rate).
   In a converted currency each line is then rounded up to a whole number, so the lines add up to
   the total shown. */
function estimateParts(packageUsdCents, extraUnits, usdCentsPerUnit) {
  const extra = extraUnits * unitHundredths(usdCentsPerUnit);
  if (currency === 'USD') return [packageUsdCents, extra];
  return [localAmount(packageUsdCents) * 100, Math.ceil(extra / 100) * 100];
}

function formatAmount(amount, kind = 'money') {
  const number = amount.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2
  });
  if (currency === 'USD') return '$' + number;
  return kind === 'headline' ? number : currency + ' ' + number;
}

function formatPrice(usdCents, kind = 'money', months = 1) {
  return formatAmount(localAmount(usdCents, kind, months), kind);
}

function initializePricing(updateEstimate) {
  const savedCurrency = stored(preferenceKey);
  if (currencies.includes(savedCurrency)) currency = savedCurrency;
  if (stored(billingKey) === 'yearly') billing = 'yearly';
  try {
    const cached = JSON.parse(stored(ratesKey));
    if (validSnapshot(cached)) snapshot = cached;
  } catch { /* Keep the dated bundled rates if the cache cannot be read. */ }

  const controls = document.querySelectorAll('[data-fx-controls], [data-bill-controls]');
  const currencyInputs = document.querySelectorAll('[data-fx-controls] input');
  const billingInputs = document.querySelectorAll('[data-bill-controls] input');
  const prices = document.querySelectorAll('[data-usd-cents]');
  const labels = document.querySelectorAll('[data-fx-code]');
  const notes = document.querySelectorAll('[data-fx-note]');
  const yearlyOnly = document.querySelectorAll('[data-yearly-only]');
  const monthlyOnly = document.querySelectorAll('[data-monthly-only]');
  const faqNote = document.getElementById('faq-currency-basis');

  function render() {
    document.documentElement.dataset.billing = billing;
    for (const input of currencyInputs) input.checked = input.value === currency;
    for (const input of billingInputs) input.checked = input.value === billing;
    for (const label of labels) label.textContent = currency;
    for (const price of prices) {
      const cents = Number(price.dataset.usdCents);
      const charged = price.hasAttribute('data-list-price') ? cents : billed(cents);
      const months = billing === 'yearly' && price.hasAttribute('data-per-year') ? MONTHS_PER_YEAR : 1;
      price.textContent = formatPrice(charged, price.dataset.kind, months);
    }
    for (const element of yearlyOnly) element.hidden = billing !== 'yearly';
    for (const element of monthlyOnly) element.hidden = billing === 'yearly';
    const date = rateDate.format(snapshot.asOf * 1000);
    for (const note of notes) {
      note.hidden = currency === 'USD';
      note.querySelector('[data-fx-rate]').textContent = T.rate(rateNumber.format(snapshot.rates[currency]), currency, date);
    }
    if (faqNote) {
      faqNote.textContent = (currency === 'USD' ? T.basisUsd : T.basisFx(currency, date))
        + (billing === 'yearly' ? T.basisYearly : '');
    }
    updateEstimate();
  }

  async function refreshRates() {
    const now = Date.now() / 1000;
    if (currency === 'USD' || refreshing || now < Math.max(snapshot.nextUpdate, nextAttempt)) return;
    refreshing = true;
    nextAttempt = now + 3600;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/USD', {
        signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer'
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data.result !== 'success' || data.base_code !== 'USD') return;
      const newer = {
        asOf: data.time_last_update_unix, nextUpdate: data.time_next_update_unix,
        rates: Object.fromEntries(currencies.map(code => [code, data.rates?.[code]]))
      };
      if (validSnapshot(newer) && newer.asOf >= snapshot.asOf) {
        snapshot = newer;
        remember(ratesKey, JSON.stringify(snapshot));
        render();
      }
    } catch { /* Keep showing the dated rate when the provider is unreachable. */ }
    finally { clearTimeout(timeout); refreshing = false; }
  }

  for (const group of controls) group.hidden = false;
  for (const input of currencyInputs) {
    input.addEventListener('change', () => {
      if (!input.checked) return;
      currency = input.value;
      remember(preferenceKey, currency);
      render();
      refreshRates();
    });
  }
  for (const input of billingInputs) {
    input.addEventListener('change', () => {
      if (!input.checked) return;
      billing = input.value === 'yearly' ? 'yearly' : 'monthly';
      remember(billingKey, billing);
      render();
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshRates();
  });
  render();
  refreshRates();
}

/* ---------- 3. Cost calculator ---------- */
(() => {
  const section = document.getElementById('calculator');
  if (!section) { initializePricing(() => {}); return; }

  const planSelect = document.getElementById('estimate-plan');
  const pagesInput = document.getElementById('estimate-pages');
  const casesInput = document.getElementById('estimate-cases');
  const pagesField = document.getElementById('estimate-pages-field');
  const casesField = document.getElementById('estimate-cases-field');
  const total = document.getElementById('estimate-total');
  const basis = document.getElementById('estimate-basis');
  const unitPrice = document.getElementById('estimate-unit-price');
  const monthlyVolume = document.getElementById('estimate-monthly-volume');
  const extraLine = document.getElementById('estimate-extra');
  const extraLabel = document.getElementById('estimate-extra-label');
  const extraCost = document.getElementById('estimate-extra-cost');
  const savingLine = document.getElementById('estimate-saving');
  const savingAmount = document.getElementById('estimate-saving-amount');
  const perMonthLine = document.getElementById('estimate-per-month');
  const perMonthAmount = document.getElementById('estimate-per-month-amount');
  const unlimited = document.getElementById('estimate-unlimited');

  function readVolume(input) {
    const value = input.value.trim();
    const count = Number(value.replaceAll(',', ''));
    const valid = /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(value)
      && Number.isSafeInteger(count) && count <= 999999999;
    const message = document.getElementById(input.id + '-error');
    message.hidden = valid;
    message.textContent = valid ? '' : T.invalid;
    input.setAttribute('aria-invalid', String(!valid));
    return valid ? count : null;
  }

  function update() {
    const selected = planSelect.selectedOptions[0];
    const perTransaction = selected.value === 'audit';
    pagesField.hidden = pagesInput.disabled = perTransaction;
    casesField.hidden = casesInput.disabled = !perTransaction;
    unlimited.hidden = !perTransaction;

    const input = perTransaction ? casesInput : pagesInput;
    const count = readVolume(input);
    const listRateInCents = Number(selected.dataset.cents);
    const rateInCents = billed(listRateInCents);
    const included = Number(selected.dataset.included);
    const minimumInCents = included * rateInCents;
    const unit = perTransaction ? 'transaction' : 'page';
    // Volumes are entered per month. The yearly plan shows every amount for the 12 months.
    const yearly = billing === 'yearly';
    const months = yearly ? MONTHS_PER_YEAR : 1;
    total.setAttribute('for', planSelect.id + ' ' + input.id);
    basis.textContent = included ? (yearly ? T.yearlyPackage : T.monthlyPackage) : T.unitPrice;
    unitPrice.textContent = included
      ? T.count(included, unit, months) + ' · ' + ltr(formatPrice(minimumInCents, 'money', months))
      : T.perUnit(formatPrice(rateInCents, 'unit'), unit);
    extraLine.hidden = !included || count === null;
    if (savingLine) savingLine.hidden = !yearly || count === null;
    if (perMonthLine) perMonthLine.hidden = !yearly || count === null;
    if (count === null) {
      monthlyVolume.textContent = '—';
      total.textContent = '—';
      return;
    }
    monthlyVolume.textContent = T.count(count, unit);
    const excess = Math.max(0, count - included);
    // One month in hundredths of the display currency: [package, extra units at the rate shown].
    const parts = estimateParts(minimumInCents, excess, rateInCents);
    const amount = (hundredths, times = 1) => (hundredths * times) / 100;
    if (included) {
      extraLabel.textContent = T.extra(excess, unit, formatPrice(rateInCents, 'unit'), months);
      extraCost.textContent = ltr(formatAmount(amount(parts[1], months)));
    }
    // The total is the package plus the extra units, as shown on the lines above it.
    const perMonth = parts[0] + parts[1];
    if (savingAmount) {
      const listParts = estimateParts(included * listRateInCents, excess, listRateInCents);
      savingAmount.textContent = ltr('−' + formatAmount(amount(listParts[0] + listParts[1] - perMonth, months)));
    }
    if (perMonthAmount) perMonthAmount.textContent = ltr(formatAmount(amount(perMonth)));
    total.textContent = formatAmount(amount(perMonth, months), 'headline');
  }

  planSelect.addEventListener('change', update);
  for (const input of [pagesInput, casesInput]) {
    input.addEventListener('input', update);
    input.addEventListener('blur', () => {
      if (input.disabled) return;
      const count = readVolume(input);
      if (count !== null) input.value = grouping.format(count);
    });
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-estimate-plan]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const plan = link.dataset.estimatePlan;
    if (!Array.from(planSelect.options).some(option => option.value === plan)) return;
    planSelect.value = plan;
    update();
    if (link.getAttribute('href') !== '#calculator') {
      event.preventDefault();
      section.scrollIntoView({ block: 'start' });
    }
    planSelect.focus({ preventScroll: true });
  });
  initializePricing(update);
})();

/* ---------- 4. Feature matrix ---------- */
(() => {
  const comparison = document.getElementById('feature-comparison');
  if (!comparison) return;
  const groups = [...comparison.querySelectorAll('details.mx-category')];
  const button = comparison.querySelector('.mx-all');
  const label = button.querySelector('.mx-all-label');

  function updateControl() {
    const allOpen = groups.every(group => group.open);
    button.setAttribute('aria-expanded', String(allOpen));
    label.textContent = allOpen ? T.collapseAll : T.expandAll;
  }

  button.addEventListener('click', () => {
    const open = groups.some(group => !group.open);
    for (const group of groups) group.open = open;
    updateControl();
  });
  for (const group of groups) group.addEventListener('toggle', updateControl);
  updateControl();
  button.hidden = false;
})();
})();
