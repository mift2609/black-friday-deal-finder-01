// DealHunt BF — rendering, search and filtering. No dependencies, no network.
(function () {
  'use strict';

  var deals = (window.DEALS || []).map(function (d) {
    var pct = Math.round((1 - d.sale / d.usual) * 100);
    return {
      name: d.name, store: d.store, url: d.url, category: d.category,
      sale: d.sale, usual: d.usual, checked: d.checked, note: d.note,
      pct: pct, saves: Math.round((d.usual - d.sale) * 100) / 100,
      signal: signalFor(pct)
    };
  });

  function signalFor(pct) {
    if (pct >= 50) return { key: 'real', label: '● Real deal' };
    if (pct >= 35) return { key: 'strong', label: '● Strong deal' };
    if (pct >= 20) return { key: 'fair', label: '● Fair deal' };
    return { key: 'small', label: '● Small drop' };
  }

  function money(n) {
    return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var state = { q: '', cat: 'All', store: 'All', min: 0, sort: 'discount', realOnly: false };

  var els = {
    stats: document.getElementById('stats'),
    search: document.getElementById('search'),
    storeFilter: document.getElementById('store-filter'),
    discountFilter: document.getElementById('discount-filter'),
    sort: document.getElementById('sort'),
    realOnly: document.getElementById('real-only'),
    chips: document.getElementById('category-chips'),
    grid: document.getElementById('grid'),
    count: document.getElementById('result-count'),
    empty: document.getElementById('empty')
  };

  function renderStats() {
    var stores = {};
    var totalSaves = 0, pctSum = 0, realCount = 0;
    deals.forEach(function (d) {
      stores[d.store] = true;
      totalSaves += d.saves;
      pctSum += d.pct;
      if (d.pct >= 40) realCount += 1;
    });
    var stats = [
      [String(deals.length), 'deals checked'],
      [String(Object.keys(stores).length), 'stores'],
      [String(realCount), 'at 40% off or more'],
      [money(Math.round(totalSaves)), 'total savings vs list'],
      [Math.round(pctSum / deals.length) + '%', 'average discount']
    ];
    els.stats.innerHTML = stats.map(function (s) {
      return '<div class="stat"><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>';
    }).join('');
  }

  function renderChips() {
    var counts = { All: deals.length };
    deals.forEach(function (d) { counts[d.category] = (counts[d.category] || 0) + 1; });
    var cats = ['All'].concat(Object.keys(counts).filter(function (c) { return c !== 'All'; }).sort());
    els.chips.innerHTML = cats.map(function (c) {
      var cls = c === state.cat ? 'chip active' : 'chip';
      // The chips act as toggle buttons: aria-pressed exposes the selected
      // category to assistive technology, not just the .active styling.
      var pressed = c === state.cat ? 'true' : 'false';
      return '<button type="button" class="' + cls + '" data-cat="' + esc(c) +
        '" aria-pressed="' + pressed + '">' +
        esc(c) + ' <span class="n">' + counts[c] + '</span></button>';
    }).join('');
  }

  function renderStoreOptions() {
    var stores = ['All'];
    deals.forEach(function (d) { if (stores.indexOf(d.store) === -1) stores.push(d.store); });
    els.storeFilter.innerHTML = stores.map(function (s) {
      return '<option value="' + esc(s) + '"' + (s === state.store ? ' selected' : '') + '>' +
        (s === 'All' ? 'All stores' : esc(s)) + '</option>';
    }).join('');
  }

  function visible() {
    var q = state.q.trim().toLowerCase();
    var list = deals.filter(function (d) {
      if (state.cat !== 'All' && d.category !== state.cat) return false;
      if (state.store !== 'All' && d.store !== state.store) return false;
      if (d.pct < state.min) return false;
      if (state.realOnly && d.pct < 40) return false;
      if (q) {
        var hay = (d.name + ' ' + d.store + ' ' + d.category).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var by = {
      'discount': function (a, b) { return b.pct - a.pct || b.saves - a.saves; },
      'savings': function (a, b) { return b.saves - a.saves; },
      'price-low': function (a, b) { return a.sale - b.sale; },
      'price-high': function (a, b) { return b.sale - a.sale; }
    };
    return list.sort(by[state.sort] || by.discount);
  }

  function render() {
    var list = visible();
    els.count.textContent = 'Showing ' + list.length + ' of ' + deals.length +
      ' deals · prices checked 27 Nov 2026';
    els.empty.hidden = list.length !== 0;
    els.grid.innerHTML = list.map(function (d) {
      return '<article class="card">' +
        '<div class="card-top"><span class="store">' + esc(d.store) + '</span>' +
        '<span class="category">' + esc(d.category) + '</span></div>' +
        '<span class="signal ' + d.signal.key + '">' + d.signal.label + ' · ' + d.pct + '% off</span>' +
        '<h3>' + esc(d.name) + '</h3>' +
        '<div class="prices"><span class="sale">' + money(d.sale) + '</span>' +
        '<span class="usual">' + money(d.usual) + '</span>' +
        '<span class="off">−' + d.pct + '%</span></div>' +
        '<p class="saves">You save ' + money(d.saves) + ' vs the regular price.</p>' +
        '<p class="note">' + esc(d.note) + '</p>' +
        '<div class="card-bottom"><span class="checked">Price checked ' + esc(d.checked) + '</span>' +
        '<a class="btn" href="' + esc(d.url) + '" target="_blank" rel="noopener">View deal</a></div>' +
        '</article>';
    }).join('');
    renderChips();
  }

  function syncHash() {
    var parts = [];
    if (state.cat !== 'All') parts.push('cat=' + encodeURIComponent(state.cat));
    if (state.store !== 'All') parts.push('store=' + encodeURIComponent(state.store));
    if (state.min > 0) parts.push('min=' + state.min);
    if (state.q) parts.push('q=' + encodeURIComponent(state.q));
    var h = parts.length ? '#' + parts.join('&') : '#/';
    if (location.hash !== h) history.replaceState(null, '', h);
  }

  function applyHash() {
    var raw = location.hash.replace(/^#\/?/, '');
    if (!raw) return;
    raw.split('&').forEach(function (pair) {
      var kv = pair.split('=');
      if (kv.length !== 2) return;
      var k = kv[0], v = decodeURIComponent(kv[1]);
      if (k === 'cat') state.cat = v;
      if (k === 'store') state.store = v;
      if (k === 'min') state.min = parseInt(v, 10) || 0;
      if (k === 'q') state.q = v;
    });
    els.search.value = state.q;
    els.discountFilter.value = String(state.min);
    renderStoreOptions();
  }

  els.search.addEventListener('input', function () { state.q = els.search.value; syncHash(); render(); });
  els.storeFilter.addEventListener('change', function () { state.store = els.storeFilter.value; syncHash(); render(); });
  els.discountFilter.addEventListener('change', function () { state.min = parseInt(els.discountFilter.value, 10) || 0; syncHash(); render(); });
  els.sort.addEventListener('change', function () { state.sort = els.sort.value; render(); });
  els.realOnly.addEventListener('change', function () { state.realOnly = els.realOnly.checked; render(); });
  els.chips.addEventListener('click', function (ev) {
    var btn = ev.target.closest('button[data-cat]');
    if (!btn) return;
    state.cat = btn.getAttribute('data-cat');
    syncHash();
    render();
  });
  window.addEventListener('hashchange', function () { applyHash(); render(); });

  renderStats();
  renderStoreOptions();
  applyHash();
  render();
})();
