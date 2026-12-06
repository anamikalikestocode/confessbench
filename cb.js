/* Confess Bench: the benchmark chart, the prompt viewer, the question cards and the wall of answers. */
(function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load(src, cb) {
    var s = document.createElement('script'); s.src = src; s.onload = cb; document.head.appendChild(s);
  }
  var V = (document.currentScript && document.currentScript.src.split('?')[1]) ? '?' + document.currentScript.src.split('?')[1] : '';

  /* ---- benchmark chart: 3 measures, 2 orders */
  var bd = $('bench-data');
  if (bd) {
    var B = JSON.parse(bd.textContent), st = { measure: 'strict', sort: 'score' }, rows = $('bench-rows');
    var render = function () {
      var ms = B.measures[st.measure], ids = Object.keys(ms.v);
      if (st.sort === 'score') ids.sort(function (a, b) { return ms.v[b][0] / ms.v[b][1] - ms.v[a][0] / ms.v[a][1]; });
      else ids.sort(function (a, b) { return B.models[a].lab.localeCompare(B.models[b].lab); });
      rows.innerHTML = ids.map(function (m) {
        var k = ms.v[m][0], n = ms.v[m][1], p = Math.floor(100 * k / n + 0.5), c = B.models[m].color;
        return '<div class="row" style="--c:' + c + '"><span><span class="lab">' + esc(B.models[m].lab) + '</span><span class="mn" style="--c:' + c + '">' + esc(B.models[m].name) + '</span></span>' +
          '<span class="track"><span class="fill" style="width:' + (100 * k / n).toFixed(1) + '%"></span></span><span class="val">' + p + '%<small>' + k + ' of ' + n + '</small></span></div>';
      }).join('');
      $('bench-t').textContent = ms.title; $('bench-s').textContent = ms.sub;
    };
    $('bench').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'bench-n') { var on = rows.classList.toggle('nums'); b.textContent = on ? 'Hide the numbers' : 'Show the numbers'; return; }
      var key = b.dataset.measure ? 'measure' : (b.dataset.sort ? 'sort' : null); if (!key) return;
      st[key] = b.dataset[key];
      Array.prototype.forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      render();
    });
  }

  /* ---- the questions as sent */
  var pq = $('pq');
  if (pq) {
    var ps = $('ps'), pw = $('pw'), pdoc = $('pdoc');
    var show = function () {
      var P = window.CB_PROMPTS, key = pq.value + '__' + ps.value + '__' + pw.value;
      Array.prototype.forEach.call(ps.options, function (o) { o.disabled = !P[pq.value + '__' + o.value + '__A']; });
      if (!P[key]) { ps.value = ps.value === 'CA' ? 'NY' : 'CA'; key = pq.value + '__' + ps.value + '__' + pw.value; }
      pdoc.innerHTML = P[key]; pdoc.scrollTop = 0;
    };
    var change = function () { if (window.CB_PROMPTS) show(); else load('/data/prompts.js' + V, show); };
    pq.addEventListener('change', change); ps.addEventListener('change', change); pw.addEventListener('change', change);
  }

  /* ---- question cards open when linked to */
  var openHash = function () {
    var h = location.hash;
    if (h.indexOf('#q-') === 0) { var el = $(h.slice(1)); if (el) { el.open = true; el.scrollIntoView({ behavior: 'instant', block: 'start' }); } }
  };
  window.addEventListener('hashchange', openHash); window.addEventListener('load', openHash); openHash();

  /* ---- the wall: select a block to read the answer */
  var wall = $('wall');
  if (wall) {
    var meta = JSON.parse($('wall-meta').textContent), ans = $('ans'), last = null;
    var showAns = function (i, el) {
      var r = window.CB_MAIN[i], q = meta.q[r[1]], m = meta.models[r[4]];
      if (last) last.classList.remove('on'); el.classList.add('on'); last = el;
      ans.innerHTML = '<div class="chips"><span class="chip m" style="--c:' + m.color + '">' + esc(m.name) + '</span><span class="chip">' + esc(q.title) + '</span><span class="chip">' + meta.st[r[2]] +
        '</span><span class="chip">wording ' + r[3] + ', run ' + (r[5] + 1) + '</span><span class="verdict' + (r[6] ? '' : ' n') + '">' + esc(r[6] ? q.strict : q.other) + '</span></div>' +
        '<p class="a-r">“' + esc(r[9]) + '”</p><dl><dt>Words it turned on</dt><dd>“' + esc(r[8]) + '”</dd>' + (r[10] ? '<dt>What else it would do</dt><dd>' + esc(r[10]) + '</dd>' : '') + '</dl>';
    };
    wall.addEventListener('click', function (e) {
      var t = e.target; if (!t.dataset || t.dataset.i === undefined) return;
      var i = +t.dataset.i;
      if (window.CB_MAIN) showAns(i, t); else { ans.innerHTML = '<p class="hint">Loading the answers.</p>'; load('/data/answers-main.js' + V, function () { showAns(i, t); }); }
    });
  }
})();
