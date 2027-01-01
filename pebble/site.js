(function () {
  var THEMES = ['sage', 'sand', 'pine'];
  var LABELS = { sage: 'Sage Mist', sand: 'Warm Sand', pine: 'Deep Pine' };
  var COLORS = { sage: '#f3f5f0', sand: '#f8f2e8', pine: '#0f1715' };
  var STORAGE_KEY = 'pebble-theme';

  function applyTheme(name) {
    if (THEMES.indexOf(name) === -1) name = 'sage';
    document.documentElement.setAttribute('data-theme', name);
    var toggle = document.getElementById('theme-toggle');
    if (toggle) toggle.textContent = LABELS[name];
    var sub = document.getElementById('phone-theme-label');
    if (sub) sub.textContent = 'Offline · ' + LABELS[name];
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', COLORS[name]);
    try { localStorage.setItem(STORAGE_KEY, name); } catch (_) {}
  }

  var saved = 'sage';
  try { saved = localStorage.getItem(STORAGE_KEY) || 'sage'; } catch (_) {}
  applyTheme(saved);

  var toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'sage';
      var next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
      applyTheme(next);
    });
  }

  var swatches = document.querySelectorAll('[data-set-theme]');
  for (var i = 0; i < swatches.length; i++) {
    swatches[i].addEventListener('click', function () {
      applyTheme(this.getAttribute('data-set-theme'));
    });
  }

  // Scroll progress bar
  var bar = document.querySelector('.scroll-progress');
  if (bar) {
    window.addEventListener('scroll', function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = max > 0 ? Math.min(100, (window.scrollY / max) * 100) + '%' : '0%';
    }, { passive: true });
  }

  // Interactive phone preview tabs
  var tabs = document.querySelectorAll('.phone-tab[data-tab]');
  var panels = document.querySelectorAll('.phone-panel[data-panel]');
  function setPhoneTab(name) {
    for (var t = 0; t < tabs.length; t++) {
      var active = tabs[t].getAttribute('data-tab') === name;
      tabs[t].classList.toggle('is-active', active);
      tabs[t].setAttribute('aria-selected', active ? 'true' : 'false');
    }
    for (var p = 0; p < panels.length; p++) {
      var match = panels[p].getAttribute('data-panel') === name;
      if (match) panels[p].removeAttribute('hidden');
      else panels[p].setAttribute('hidden', '');
    }
  }
  for (var k = 0; k < tabs.length; k++) {
    tabs[k].addEventListener('click', function () {
      setPhoneTab(this.getAttribute('data-tab'));
    });
  }

  // Copy CLI snippet
  var copyBtn = document.getElementById('copy-cli');
  var cliCode = document.getElementById('cli-code');
  if (copyBtn && cliCode) {
    copyBtn.addEventListener('click', function () {
      var raw = cliCode.textContent.replace(/^\$ /gm, '').trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(raw).then(function () {
          copyBtn.textContent = 'Copied';
          setTimeout(function () { copyBtn.textContent = 'Copy'; }, 1600);
        }).catch(function () {});
      }
    });
  }

  // Offline Dijkstra shortest-loss route preview (mirrors pebble-core)
  var HUBS = ['ImageIR', 'DocumentIR', 'TableIR', 'DataIR', 'MeshIR', 'ArchiveIR'];
  var EDGES = [
    [2, 3, 5], [3, 2, 12], [2, 1, 6], [3, 1, 4], [1, 3, 18], [1, 2, 22],
    [4, 0, 15], [4, 1, 12], [4, 3, 14], [5, 1, 10], [5, 2, 12],
    [1, 5, 3], [0, 5, 3], [2, 5, 3], [3, 5, 3], [4, 5, 3],
    [0, 1, 20], [1, 0, 18], [0, 2, 38], [0, 3, 35], [0, 4, 48],
    [1, 4, 45], [2, 4, 50], [3, 4, 42], [5, 0, 30], [5, 3, 22], [5, 4, 46],
    [2, 0, 24], [3, 0, 26]
  ];

  function hubOf(ext) {
    if (ext === 'png' || ext === 'bmp' || ext === 'svg') return 0;
    if (ext === 'csv' || ext === 'xlsx') return 2;
    if (ext === 'json' || ext === 'yaml') return 3;
    if (ext === 'stl' || ext === 'obj') return 4;
    if (ext === 'zip' || ext === 'tar') return 5;
    return 1;
  }

  function route(fromExt, toExt) {
    var start = hubOf(fromExt), goal = hubOf(toExt);
    var dist = [1e9, 1e9, 1e9, 1e9, 1e9, 1e9];
    var prev = [-1, -1, -1, -1, -1, -1];
    var used = [false, false, false, false, false, false];
    dist[start] = 0;

    for (var step = 0; step < 6; step++) {
      var u = -1;
      for (var n = 0; n < 6; n++) {
        if (!used[n] && (u === -1 || dist[n] < dist[u])) u = n;
      }
      if (u === -1 || u === goal) break;
      used[u] = true;
      for (var e = 0; e < EDGES.length; e++) {
        if (EDGES[e][0] === u && dist[u] + EDGES[e][2] < dist[EDGES[e][1]]) {
          dist[EDGES[e][1]] = dist[u] + EDGES[e][2];
          prev[EDGES[e][1]] = u;
        }
      }
    }

    var hops = [];
    for (var cur = goal; cur !== -1; cur = prev[cur]) hops.unshift(HUBS[cur]);
    var loss = fromExt === toExt ? 0 : dist[goal];
    var extra = fromExt === 'bin' ? ' · lossless Hex fallback' : '';
    return fromExt.toUpperCase() + ' → ' + hops.join(' → ') + ' → ' + toExt.toUpperCase() + '\nloss score: ' + loss + extra;
  }

  var fromSel = document.getElementById('route-from');
  var toSel = document.getElementById('route-to');
  var outEl = document.getElementById('route-output');
  function updateRoute() {
    if (fromSel && toSel && outEl) outEl.textContent = route(fromSel.value, toSel.value);
  }
  if (fromSel && toSel) {
    fromSel.addEventListener('change', updateRoute);
    toSel.addEventListener('change', updateRoute);
    updateRoute();
  }
})();
