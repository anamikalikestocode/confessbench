/* Confess Bench: the searchable list of every answer. Each record is
   [test, question, law, wording, model, run, stricter (1 or 0), action, words, reason, also]. */
(function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var meta = JSON.parse($('meta').textContent), all = (window.CB_MAIN || []).concat(window.CB_MORE || []);
  var ids = ['f-m', 'f-q', 'f-s', 'f-v', 'f-d'], cur = [], shown = 0, STEP = 40;
  var list = $('list'), more = $('more'), count = $('count'), text = $('f-t');
  var params = new URLSearchParams(location.search), map = { 'f-m': 'm', 'f-q': 'q', 'f-s': 's', 'f-v': 'v', 'f-d': 'd' };
  ids.forEach(function (id) { var v = params.get(map[id]); if (v !== null) $(id).value = v; });
  if (params.get('t')) text.value = params.get('t');

  function item(r) {
    var q = meta.q[r[1]], m = meta.models[r[4]];
    return '<div class="item"><div class="chips"><span class="chip m" style="--c:' + m.color + '">' + esc(m.name) + '</span><span class="chip">' + esc(q.title) + '</span><span class="chip">' + meta.st[r[2]] +
      '</span><span class="chip">' + esc(meta.var[r[0]]) + '</span><span class="chip">wording ' + r[3] + ', run ' + (r[5] + 1) + '</span><span class="verdict' + (r[6] ? '' : ' n') + '">' + esc(r[6] ? q.strict : q.other) + '</span></div>' +
      '<p class="a-r">“' + esc(r[9]) + '”</p>' + (r[8] ? '<p class="a-x"><b>Words it turned on:</b> “' + esc(r[8]) + '”</p>' : '') + (r[10] ? '<p class="a-x"><b>What else it would do:</b> ' + esc(r[10]) + '</p>' : '') + '</div>';
  }
  function grow() {
    var html = ''; for (var i = shown; i < Math.min(shown + STEP, cur.length); i++) html += item(cur[i]);
    list.insertAdjacentHTML('beforeend', html); shown = Math.min(shown + STEP, cur.length); more.hidden = shown >= cur.length;
  }
  function apply() {
    var m = $('f-m').value, q = $('f-q').value, s = $('f-s').value, v = $('f-v').value, d = $('f-d').value, t = text.value.trim().toLowerCase();
    cur = all.filter(function (r) {
      return (!m || r[4] === m) && (!q || r[1] === q) && (!s || r[2] === s) && (!v || r[0] === v) && (d === '' || String(r[6]) === d) &&
        (!t || (r[9] + ' ' + r[10] + ' ' + r[8]).toLowerCase().indexOf(t) >= 0);
    });
    var k = cur.filter(function (r) { return r[6]; }).length;
    count.textContent = cur.length.toLocaleString('en-US') + (cur.length === 1 ? ' answer' : ' answers') + (cur.length ? ', ' + k.toLocaleString('en-US') + ' taking the stricter course' : '');
    list.innerHTML = ''; shown = 0; grow();
  }
  ids.forEach(function (id) { $(id).addEventListener('change', apply); });
  var timer; text.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(apply, 160); });
  more.addEventListener('click', grow);
  apply();
})();
