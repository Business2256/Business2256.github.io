(function () {
  var THEMES = ['sage', 'sand', 'pine'];
  var LABELS = { sage: 'Sage Mist', sand: 'Warm Sand', pine: 'Deep Pine' };
  var STORAGE_KEY = 'pebble-theme';

  function applyTheme(name) {
    if (THEMES.indexOf(name) === -1) name = 'sage';
    document.documentElement.setAttribute('data-theme', name);
    var toggle = document.getElementById('theme-toggle');
    if (toggle) toggle.textContent = LABELS[name];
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

  var bar = document.querySelector('.scroll-progress');
  if (bar) {
    window.addEventListener('scroll', function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = max > 0 ? Math.min(100, (window.scrollY / max) * 100) + '%' : '0%';
    }, { passive: true });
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
      for (var k = 0; k < 6; k++) {
        if (!used[k] && (u === -1 || dist[k] < dist[u])) u = k;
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
    var extra = fromExt === 'bin' ? ', lossless Hex fallback' : '';
    return fromExt.toUpperCase() + ' → ' + hops.join(' → ') + ' → ' + toExt.toUpperCase() + ' (loss: ' + loss + extra + ')';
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
