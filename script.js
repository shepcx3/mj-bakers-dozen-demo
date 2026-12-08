/* MJ Baker's Dozen: website refresh concept. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var closeNav = function () { toggle.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); };
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeNav(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
  }

  /* ---------- Hours: highlight today + open/closed status (Gananoque time) ---------- */
  // Day index: 0 = Sunday ... 6 = Saturday. Times in minutes after midnight.
  var HOURS = { 0: [480, 1020], 1: null, 2: [420, 1080], 3: [420, 1080], 4: [420, 1080], 5: [420, 1080], 6: [420, 1080] };
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function torontoNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Toronto', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
      }).formatToParts(new Date());
      var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
      var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
      return { day: wd, mins: parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10) };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() };
    }
  }
  function fmt(m) {
    var h = Math.floor(m / 60), mm = m % 60, ampm = h >= 12 ? 'pm' : 'am';
    h = h % 12 || 12;
    return h + (mm ? ':' + String(mm).padStart(2, '0') : '') + ' ' + ampm;
  }
  function updateHours() {
    var now = torontoNow();
    document.querySelectorAll('.hours tr').forEach(function (tr) {
      var isToday = Number(tr.getAttribute('data-day')) === now.day;
      tr.classList.toggle('is-today', isToday);
      if (isToday) tr.setAttribute('aria-current', 'date'); else tr.removeAttribute('aria-current');
    });
    var el = document.querySelector('[data-open-status]');
    if (!el) return;
    var today = HOURS[now.day];
    var msg, open = false;
    if (today && now.mins >= today[0] && now.mins < today[1]) {
      open = true; msg = 'Open now · until ' + fmt(today[1]);
    } else if (today && now.mins < today[0]) {
      msg = 'Closed now · opens today at ' + fmt(today[0]);
    } else {
      for (var i = 1; i <= 7; i++) {
        var d = (now.day + i) % 7;
        if (HOURS[d]) { msg = 'Closed now · opens ' + (i === 1 ? 'tomorrow' : DAY_NAMES[d]) + ' at ' + fmt(HOURS[d][0]); break; }
      }
    }
    el.textContent = msg;
    el.classList.toggle('is-open', open);
  }
  updateHours();
  setInterval(updateHours, 60000);

  /* ---------- Portfolio filters ---------- */
  var filters = document.querySelectorAll('.filter');
  var items = document.querySelectorAll('.g-item');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      items.forEach(function (it) { it.hidden = !(cat === 'all' || it.getAttribute('data-cat') === cat); });
    });
  });

  /* ---------- Custom cake order form ---------- */
  var form = document.getElementById('cake-form');
  if (!form) return;

  var TOTAL = 6;
  var LEAD_DAYS = 7; // TODO (owners): confirm minimum notice for custom cakes
  var current = 1;
  var steps = form.querySelectorAll('.step');
  var dots = form.querySelectorAll('[data-step-dot]');
  var btnPrev = form.querySelector('[data-prev]');
  var btnNext = form.querySelector('[data-next]');
  var btnSubmit = form.querySelector('[data-submit]');
  var announcer = document.getElementById('step-announcer');
  var thanks = document.querySelector('[data-thanks]');
  var inspoDataUrl = '';

  // Earliest date = today + lead time
  var dateInput = document.getElementById('event-date');
  function isoDate(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var minDate = new Date(); minDate.setDate(minDate.getDate() + LEAD_DAYS);
  dateInput.min = isoDate(minDate);
  var hint = document.getElementById('date-hint');
  hint.textContent = 'Earliest available: ' + minDate.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' }) + ' (' + LEAD_DAYS + ' days’ notice). Weddings: the sooner the better.';

  // Colour picker + swatches
  var colorInput = document.getElementById('frosting-color');
  var colorLabel = form.querySelector('[data-color-label]');
  var swatches = form.querySelectorAll('.swatch');
  var swatchNames = {};
  swatches.forEach(function (s) { swatchNames[s.dataset.color.toLowerCase()] = s.getAttribute('aria-label'); });
  function colorText(hex) {
    var name = swatchNames[hex.toLowerCase()];
    return name ? name + ' (' + hex.toUpperCase() + ')' : 'Custom colour (' + hex.toUpperCase() + ')';
  }
  function syncColor() {
    colorLabel.textContent = colorText(colorInput.value);
    swatches.forEach(function (s) { s.setAttribute('aria-pressed', String(s.dataset.color.toLowerCase() === colorInput.value.toLowerCase())); });
  }
  swatches.forEach(function (s) {
    s.addEventListener('click', function () { colorInput.value = s.dataset.color; syncColor(); });
  });
  colorInput.addEventListener('input', syncColor);
  syncColor();

  // Inspiration upload (stays in the browser)
  var inspo = document.getElementById('inspo');
  var preview = form.querySelector('[data-inspo-preview]');
  var previewImg = form.querySelector('[data-inspo-img]');
  inspo.addEventListener('change', function () {
    var f = inspo.files && inspo.files[0];
    if (!f) { clearInspo(); return; }
    if (!/^image\//.test(f.type)) { clearInspo(); return; }
    var reader = new FileReader();
    reader.onload = function () { inspoDataUrl = reader.result; previewImg.src = inspoDataUrl; preview.hidden = false; };
    reader.readAsDataURL(f);
  });
  function clearInspo() { inspo.value = ''; inspoDataUrl = ''; previewImg.removeAttribute('src'); preview.hidden = true; }
  form.querySelector('[data-inspo-clear]').addEventListener('click', clearInspo);

  // Delivery address toggle
  var deliveryField = form.querySelector('[data-delivery-field]');
  var address = document.getElementById('address');
  form.querySelectorAll('input[name="fulfilment"]').forEach(function (r) {
    r.addEventListener('change', function () {
      var del = form.fulfilment.value === 'Local delivery';
      deliveryField.hidden = !del;
      address.required = del;
    });
  });

  // Validation per step
  function validate(step) {
    var fs = form.querySelector('.step[data-step="' + step + '"]');
    var err = fs.querySelector('.error');
    var problems = [];
    var firstBad = null;
    fs.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });

    function bad(el, msg) { problems.push(msg); if (el) { el.setAttribute('aria-invalid', 'true'); firstBad = firstBad || el; } }

    if (step === 1) {
      if (!form.occasion.value) bad(form.querySelector('input[name="occasion"]'), 'Pick an occasion.');
      if (!dateInput.value) bad(dateInput, 'Choose the date you need it.');
      else if (dateInput.value < dateInput.min) bad(dateInput, 'Please pick a date at least ' + LEAD_DAYS + ' days from today.');
    }
    if (step === 2 && !form.servings.value) bad(form.servings, 'Choose a size.');
    if (step === 3) {
      if (!form.flavour.value) bad(form.flavour, 'Choose a cake flavour.');
      if (!form.filling.value) bad(form.filling, 'Choose a filling.');
    }
    if (step === 4 && !form.budget.value) bad(form.budget, 'Choose a budget range.');
    if (step === 5) {
      if (address.required && !address.value.trim()) bad(address, 'Add a delivery address.');
      if (!form.name.value.trim()) bad(form.name, 'Add your name.');
      var em = form.email.value.trim();
      if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) bad(form.email, 'Add a valid email so we can confirm your order.');
    }
    if (err) err.textContent = problems.join(' ');
    if (firstBad) firstBad.focus();
    return problems.length === 0;
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function buildSummary() {
    var d = dateInput.value ? new Date(dateInput.value + 'T12:00:00') : null;
    var rows = [
      ['Occasion', form.occasion.value],
      ['Date', d ? d.toLocaleDateString('en-CA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ''],
      ['Size', form.servings.value],
      ['Layers', form.layers.value],
      ['Flavour', form.flavour.value],
      ['Filling', form.filling.value],
      ['Frosting', colorText(colorInput.value)],
      ['Decoration', form.decoration.value.trim() || 'No notes'],
      ['Budget', form.budget.value],
      ['Pickup / delivery', form.fulfilment.value + (form.fulfilment.value === 'Local delivery' && address.value.trim() ? ': ' + address.value.trim() : '')],
      ['Contact', form.name.value.trim() + ' · ' + form.email.value.trim() + (form.phone.value.trim() ? ' · ' + form.phone.value.trim() : '')]
    ];
    var html = rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
    if (inspoDataUrl) html += '<dt>Inspiration</dt><dd><img src="' + inspoDataUrl + '" alt="Your inspiration photo"></dd>';
    form.querySelector('[data-summary]').innerHTML = html;
    form.querySelector('[data-summary-swatch]').style.background = colorInput.value;
  }

  function show(step, focus) {
    current = step;
    steps.forEach(function (s) { s.hidden = Number(s.dataset.step) !== step; });
    dots.forEach(function (d) {
      var n = Number(d.dataset.stepDot);
      d.classList.toggle('is-done', n < step);
      if (n === step) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
    btnPrev.hidden = step === 1;
    btnNext.hidden = step === TOTAL;
    btnSubmit.hidden = step !== TOTAL;
    if (step === TOTAL) buildSummary();
    var legend = form.querySelector('.step[data-step="' + step + '"] legend');
    announcer.textContent = legend ? legend.textContent : '';
    if (focus) {
      var top = form.getBoundingClientRect().top + window.scrollY - 90;
      if (form.getBoundingClientRect().top < 0) window.scrollTo({ top: top });
      var firstField = form.querySelector('.step[data-step="' + step + '"] input, .step[data-step="' + step + '"] select, .step[data-step="' + step + '"] textarea');
      if (step === TOTAL) btnSubmit.focus({ preventScroll: true });
      else if (firstField) firstField.focus({ preventScroll: true });
    }
  }

  btnNext.addEventListener('click', function () { if (validate(current)) show(current + 1, true); });
  btnPrev.addEventListener('click', function () { show(current - 1, true); });

  // Enter key in a text field moves forward instead of submitting early
  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'submit' && current < TOTAL) {
      e.preventDefault(); btnNext.click();
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault(); // Demo only: nothing is sent anywhere.
    if (current !== TOTAL) return;
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  });

  document.querySelector('[data-restart]').addEventListener('click', function () {
    form.reset();
    clearInspo();
    deliveryField.hidden = true; address.required = false;
    syncColor();
    form.querySelectorAll('.error').forEach(function (e) { e.textContent = ''; });
    thanks.hidden = true;
    form.hidden = false;
    show(1, true);
  });

  show(1, false);
})();
