(function () {
  var C = window.QUIZ_CONFIG, Q = C.questions, KEY = 'xmasquiz-v1';
  var S = null;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  S = Object.assign({
    name: '', id: Math.random().toString(36).slice(2, 10),
    answers: {},   // slide -> saved answer
    seen: {},      // slide -> time the page was first shown (for reaction time)
    count: {},     // slide -> number of submissions
    queue: [],     // rows not yet delivered to the sheet
    pos: 0
  }, S || {});
  if (S.pos >= Q.length) S.pos = 0;
  S.queue = S.queue.filter(function (r) { return Date.now() - r.t < 6 * 3600000; });   // unsent rows of an earlier day
  if (!Array.isArray(S.closed)) S.closed = [];
  if (!Array.isArray(S.open)) S.open = [];
  function isClosed(q) { return S.closed.indexOf(q.slide) >= 0; }
  // The host opens each question. S.gate is false until the sheet says it supports that,
  // so with an older sheet script every question is simply open.
  function isOpen(q) { return !S.gate || S.open.indexOf(q.slide) >= 0 || isClosed(q); }

  var sendFails = 0, pendingPin = null, flushing = false, sendState = '', pinTeam = null, pinWrong = false;
  var $ = function (id) { return document.getElementById(id); };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  document.title = C.title;
  $('banner').hidden = !!C.sheetUrl;

  // fetch that gives up: a request Google leaves hanging must not block everything behind it
  function fetchT(url, opts, ms) {
    var ctl = window.AbortController ? new AbortController() : null;
    opts = opts || {};
    if (ctl) opts.signal = ctl.signal;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, ms);
    return fetch(url, opts).then(function (r) { clearTimeout(timer); return r; }, function (e) { clearTimeout(timer); throw e; });
  }

  // ---------- sending ----------
  function record(q, value) {
    if (isClosed(q) || !isOpen(q)) return;
    S.answers[q.slide] = value;
    S.count[q.slide] = (S.count[q.slide] || 0) + 1;
    var now = Date.now();
    var row = {
      name: S.name, id: S.id, slide: q.slide, type: q.type,
      answer: '', x: '', y: '',
      rt: Math.round((now - (S.seen[q.slide] || now)) / 10) / 100, t: now, n: S.count[q.slide]
    };
    if (q.type === 'map') {
      row.x = value.x; row.y = value.y; row.answer = value.x + ',' + value.y;
    } else if (Array.isArray(value)) {
      row.answer = value.join('');
    } else {
      row.answer = String(value);
    }
    S.queue.push(row);
    save();
    render();
    flush();
  }

  function flush() {
    if (!C.sheetUrl) { S.queue = []; save(); sendState = 'test'; showStatus(); return; }
    if (flushing) return;
    if (!S.queue.length) { showStatus(); return; }
    flushing = true; sendState = 'sending'; showStatus();
    // Read the reply so a row only leaves the queue once the sheet has really stored it.
    // (After a few failures fall back to the old blind send, in case the reply is unreadable.)
    var blind = sendFails >= 6;
    fetchT(C.sheetUrl, blind ? { method: 'POST', mode: 'no-cors', body: JSON.stringify(S.queue[0]) }
                             : { method: 'POST', body: JSON.stringify(S.queue[0]) }, 15000)
      .then(function (r) { return blind ? 'ok' : r.text(); })
      .then(function (txt) {
        if (String(txt).trim() !== 'ok') throw new Error('not stored');
        sendFails = 0;
        S.queue.shift(); save();
        flushing = false; sendState = 'ok';
        flush();
      })
      .catch(function () {
        sendFails++;
        flushing = false; sendState = 'retry'; showStatus();
        setTimeout(flush, 3000);
      });
  }

  function showStatus() {
    var el = $('status'); if (!el) return;
    var q = Q[S.pos], has = S.answers[q.slide] !== undefined && isComplete(q, S.answers[q.slide]);
    var txt = '', ok = false;
    if (S.queue.length && sendState === 'retry') txt = 'No connection, will retry automatically';
    else if (S.queue.length) txt = 'Saving… (' + S.queue.length + ' not sent yet - keep this page open)';
    else if (has) { txt = sendState === 'test' ? 'Recorded (test mode)' : 'Saved ✓  You can still change it'; ok = true; }
    el.textContent = txt;
    el.className = 'status' + (ok ? ' ok' : '');
  }

  function isComplete(q, v) {
    if (q.type === 'match') return Array.isArray(v) && v.length === q.items.length && v.every(Boolean);
    return true;
  }

  // ---------- rendering ----------
  function render() {
    if (!S.name) return renderJoin();
    $('head').hidden = false; $('nav').hidden = false;
    $('who').textContent = S.name;

    var q = Q[S.pos], a = S.answers[q.slide], h = '', open = isOpen(q);
    if (open && !S.seen[q.slide]) { S.seen[q.slide] = Date.now(); save(); }

    h += '<div class="round">' + esc(q.round || '') + '</div>';
    h += '<h1>' + esc(q.label || 'Slide ' + q.slide) + '</h1>';
    if (open && q.prompt) h += '<p class="prompt">' + esc(q.prompt) + '</p>';

    if (!open) {
      h += '<p class="waitmsg">Not open yet.<br>This question appears here as soon as the host opens it.</p>';
    } else if (q.type === 'choice') {
      h += '<div class="opts">';
      Object.keys(q.options).forEach(function (k) {
        h += '<button class="opt' + (String(a) === k ? ' on' : '') + '" data-pick="' + esc(k) + '"><b>' +
          esc(k) + '</b><span>' + esc(q.options[k]) + '</span></button>';
      });
      h += '</div>';
    } else if (q.type === 'match') {
      var arr = Array.isArray(a) ? a : [];
      var left = q.items.length - arr.filter(Boolean).length;
      h += '<p class="note' + (left ? '' : ' done') + '">' + (left
        ? 'Pick a letter for all ' + q.items.length + ' to save your answer. Guess if you are unsure: nothing counts until all are filled in (' + left + ' to go).'
        : 'All ' + q.items.length + ' filled in.') + '</p>';
      q.items.forEach(function (item, i) {
        h += '<div class="row"><div class="lbl">' + esc(item) + '</div><div class="seg">';
        Object.keys(q.options).forEach(function (k) {
          h += '<button class="' + (arr[i] === k ? 'on' : '') + '" data-m="' + i + '" data-k="' + esc(k) + '">' + esc(k) + '</button>';
        });
        h += '</div></div>';
      });
      h += '<div class="legend">' + Object.keys(q.options).map(function (k) {
        return '<b>' + esc(k) + '</b> · ' + esc(q.options[k]);
      }).join('<br>') + '</div>';
    } else if (q.type === 'text') {
      h += '<input type="text" id="txt" autocomplete="off" autocapitalize="sentences" placeholder="Your answer" value="' +
        esc(a === undefined ? '' : a) + '">';
      h += '<button class="primary" data-savetext>Save answer</button>';
    } else if (q.type === 'map') {
      var p = pendingPin || a;
      h += '<div class="map" id="map"><div class="mapin" id="mapin"><img src="' + esc(q.image) + '" alt="map" draggable="false">';
      if (p) h += '<div class="pin' + (pendingPin ? '' : ' saved') + '" id="pin" style="left:' + (p.x * 100) + '%;top:' + (p.y * 100) + '%"></div>';
      h += '</div>';
      h += '</div>';
      if (q.credit) h += '<div class="credit">' + esc(q.credit) + '</div>';
      h += '<div class="zoom"><button data-zoom="0.6">&minus;</button><span>Pinch or use + / &minus; to zoom, drag to move</span><button data-zoom="1.6667">+</button></div>';
      h += '<button class="primary" data-savepin' + (pendingPin ? '' : ' disabled') + '>' +
        (pendingPin ? 'Save pin' : (a ? 'Tap the map to move your pin' : 'Tap the map to place a pin')) + '</button>';
    }
    if (isClosed(q)) h += '<p class="closedmsg">Answers for this slide are closed.</p>';
    h += '<div class="status" id="status"></div>';
    $('main').className = isClosed(q) ? 'locked' : '';
    $('main').innerHTML = h;

    $('chips').innerHTML = Q.map(function (x, i) {
      var done = S.answers[x.slide] !== undefined && isComplete(x, S.answers[x.slide]);
      return '<button class="' + (done ? 'done ' : '') + (isOpen(x) ? '' : 'lock ') + (i === S.pos ? 'cur' : '') + '" data-jump="' + i + '">' + esc(x.short || x.slide) + '</button>';
    }).join('');
    var cur = $('chips').querySelector('.cur');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (open && q.type === 'map') setupMap();
    $('prev').disabled = S.pos === 0;
    $('next').disabled = S.pos === Q.length - 1;
    showStatus();
  }

  function renderJoin() {
    $('head').hidden = true; $('nav').hidden = true;
    $('main').className = 'join';
    var h = '<h1>' + esc(C.title) + '</h1>';
    if (pinTeam !== null) {
      h += '<p class="prompt">PIN for <b>' + esc(C.teams[pinTeam].name) + '</b></p>' +
        '<input type="text" id="pin" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="Team PIN">' +
        '<div class="status" id="pinmsg">' + (pinWrong ? 'Wrong PIN, try again' : '') + '</div>' +
        '<button class="primary" data-pinok>Join team</button>' +
        '<div class="navbtns" style="margin-top:12px;grid-template-columns:1fr"><button data-pinback>&larr; Pick another team</button></div>';
    } else {
      h += '<p class="prompt">One person per team: tap your team.</p><div class="teams">';
      C.teams.forEach(function (t, i) {
        h += '<button class="team" data-team="' + i + '" aria-label="' + esc(t.name) + '" style="background-image:url(' +
          esc(C.teamImage) + ');background-position:' + (i % 2 * 100) + '% ' +
          (Math.floor(i / 2) / Math.max(1, Math.ceil(C.teams.length / 2) - 1) * 100) + '%;background-size:200% ' +
          (Math.ceil(C.teams.length / 2) * 100) + '%"></button>';
      });
      h += '</div>';
    }
    $('main').innerHTML = h;
  }

  // ---------- zoomable map ----------
  var view = { s: 1, x: 0, y: 0 };   // zoom factor and offset of the map image inside its box

  function applyView() {
    var box = $('map'), inner = $('mapin');
    if (!box || !inner) return;
    var w = box.clientWidth, hgt = box.clientHeight;
    view.s = Math.min(12, Math.max(1, view.s));
    view.x = Math.min(0, Math.max(w - w * view.s, view.x));
    view.y = Math.min(0, Math.max(hgt - hgt * view.s, view.y));
    inner.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.s + ')';
    var pin = $('pin');
    if (pin) pin.style.transform = 'scale(' + (1 / view.s) + ')';   // keep the pin the same size on screen
  }

  // zoom to factor s, keeping the image point under (cx, cy) (box coordinates) in place
  function zoomAt(s, cx, cy) {
    s = Math.min(12, Math.max(1, s));
    var ix = (cx - view.x) / view.s, iy = (cy - view.y) / view.s;
    view.s = s; view.x = cx - ix * s; view.y = cy - iy * s;
    applyView();
  }

  function setupMap() {
    var box = $('map');
    if (!box) return;
    var img = box.querySelector('img');
    if (img && !img.complete) img.addEventListener('load', applyView);
    applyView();
    var pts = {}, start = null, moved = false, pinch = null;
    // top-left corner of the map area on screen (inside the border)
    function origin() {
      var r = box.getBoundingClientRect();
      return { left: r.left + box.clientLeft, top: r.top + box.clientTop };
    }
    function two() {
      var k = Object.keys(pts), a = pts[k[0]], b = pts[k[1]], o = origin();
      return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2 - o.left, cy: (a.y + b.y) / 2 - o.top };
    }
    box.addEventListener('pointerdown', function (e) {
      try { box.setPointerCapture(e.pointerId); } catch (err) {}
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var n = Object.keys(pts).length;
      if (n === 1) { moved = false; start = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; }
      else if (n === 2) { moved = true; var t = two(); pinch = { d: t.d, s: view.s, ix: (t.cx - view.x) / view.s, iy: (t.cy - view.y) / view.s }; }
    });
    box.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var n = Object.keys(pts).length;
      if (n >= 2 && pinch) {
        var t = two();
        view.s = Math.min(12, Math.max(1, pinch.s * t.d / pinch.d));
        view.x = t.cx - pinch.ix * view.s; view.y = t.cy - pinch.iy * view.s;
        applyView();
      } else if (n === 1 && start) {
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
        if (moved) { view.x = start.vx + dx; view.y = start.vy + dy; applyView(); }
      }
    });
    function up(e) {
      if (!pts[e.pointerId]) return;
      var n = Object.keys(pts).length;
      delete pts[e.pointerId];
      if (n >= 2) { pinch = null; start = null; return; }   // end of a pinch: never drops a pin
      if (e.type === 'pointerup' && !moved && start && box.clientWidth && box.clientHeight) {
        var o = origin();
        var x = (e.clientX - o.left - view.x) / (box.clientWidth * view.s);
        var y = (e.clientY - o.top - view.y) / (box.clientHeight * view.s);
        x = Math.min(1, Math.max(0, x)); y = Math.min(1, Math.max(0, y));
        pendingPin = { x: Math.round(x * 10000) / 10000, y: Math.round(y * 10000) / 10000 };
        start = null;
        render();
      }
      start = null;
    }
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', up);
    box.addEventListener('wheel', function (e) {
      e.preventDefault();
      var o = origin();
      zoomAt(view.s * (e.deltaY < 0 ? 1.25 : 0.8), e.clientX - o.left, e.clientY - o.top);
    }, { passive: false });
  }

  function go(i) {
    if (i < 0 || i >= Q.length) return;
    S.pos = i; pendingPin = null; view = { s: 1, x: 0, y: 0 }; save(); render(); window.scrollTo(0, 0);
  }

  // ---------- events ----------
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t) return;
    var q = Q[S.pos], d = t.dataset;

    if ('team' in d) {
      var ti = Number(d.team);
      if (C.teams[ti].pin) { pinTeam = ti; pinWrong = false; render(); return; }
      S.name = C.teams[ti].name; save(); render(); return;
    }
    if ('pinok' in d) {
      if ($('pin').value.trim() === String(C.teams[pinTeam].pin)) {
        S.name = C.teams[pinTeam].name; pinTeam = null; save(); render();
      } else { pinWrong = true; render(); }
      return;
    }
    if ('pinback' in d) { pinTeam = null; render(); return; }
    if ('rename' in d) { S.name = ''; pinTeam = null; save(); render(); return; }
    if ('go' in d) return go(S.pos + Number(d.go));
    if ('jump' in d) return go(Number(d.jump));
    if ('pick' in d) return record(q, d.pick);
    if ('m' in d) {
      var arr = Array.isArray(S.answers[q.slide]) ? S.answers[q.slide].slice() : q.items.map(function () { return ''; });
      // each letter can be used only once: free it from any other row
      arr = arr.map(function (v) { return v === d.k ? '' : v; });
      arr[Number(d.m)] = d.k;
      if (arr.every(Boolean)) return record(q, arr);
      S.answers[q.slide] = arr; save(); render(); return;
    }
    if ('savetext' in d) {
      var v = $('txt').value.trim();
      if (v) record(q, v);
      return;
    }
    if ('zoom' in d) {
      var mb = $('map');
      if (mb) zoomAt(view.s * Number(d.zoom), mb.clientWidth / 2, mb.clientHeight / 2);
      return;
    }
    if ('savepin' in d && pendingPin) {
      var p = pendingPin; pendingPin = null;
      record(q, p);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var b = document.querySelector('[data-pinok], [data-savetext]');
    if (b && e.target.tagName === 'INPUT') b.click();
  });

  // The host opens and closes slides; ask the sheet which ones every few seconds.
  var firstPoll = true;
  function busy() {   // typing an answer or placing a pin: do not pull the page away
    var el = document.activeElement;
    return !!pendingPin || !!(el && el.id === 'txt' && el.value.trim() !== String(S.answers[Q[S.pos].slide] === undefined ? '' : S.answers[Q[S.pos].slide]));
  }
  function pollState() {
    if (!C.sheetUrl) return;
    fetchT(C.sheetUrl + '?state=1&_=' + Date.now(), null, 12000)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !Array.isArray(d.closed)) return;
        var was = S.name ? isClosed(Q[S.pos]) : false, wasOpen = S.name ? isOpen(Q[S.pos]) : false, fresh = [];
        S.closed = d.closed;
        if (Array.isArray(d.open)) {
          var now = Date.now();
          d.open.forEach(function (n) {
            if (S.open.indexOf(n) < 0 && !(S.seen[n] && now - ((d.age && d.age[n]) || 0) - S.seen[n] > 600000)) fresh.push(n);
            // reaction time counts from the moment the host opened the slide
            var at = now - ((d.age && d.age[n]) || 0);
            if (S.seen[n] && at - S.seen[n] > 600000) { delete S.answers[n]; delete S.count[n]; delete S.seen[n]; fresh.push(n); }   // left over from an earlier run
            if (!S.seen[n] || at - S.seen[n] > 10000) S.seen[n] = at;
          });
          // a locked question starts from zero when the host opens it (again)
          Object.keys(S.seen).forEach(function (n) {
            if (d.open.indexOf(Number(n)) < 0 && d.closed.indexOf(Number(n)) < 0) delete S.seen[n];
          });
          // everything locked and nothing closed = the host has reset the quiz: forget the
          // answers of the last run (a copy stays on the phone, it is never sent)
          if (!d.open.length && !d.closed.length && (Object.keys(S.answers).length || S.queue.length)) {
            try { localStorage.setItem(KEY + '-old', JSON.stringify({ name: S.name, answers: S.answers, queue: S.queue })); } catch (e) {}
            S.answers = {}; S.count = {}; S.queue = []; S.pos = 0; pendingPin = null;
            S.open = d.open; S.gate = true; save(); firstPoll = false;
            if (S.name) render();
            return;
          }
          S.open = d.open; S.gate = true;
        }
        save();
        if (!S.name) { firstPoll = false; return; }
        // one newly opened question: bring it up on the phone
        var target = -1;
        var live = S.open.filter(function (n) { return S.closed.indexOf(n) < 0; });
        if ((firstPoll || fresh.length) && live.length === 1) Q.forEach(function (x, i) { if (x.slide === live[0]) target = i; });
        firstPoll = false;
        if (target >= 0 && target !== S.pos && !busy()) return go(target);
        if (isClosed(Q[S.pos]) !== was) { pendingPin = null; render(); }
        else if (isOpen(Q[S.pos]) !== wasOpen || (fresh.length && !busy())) render();
      })
      .catch(function () {})
      .then(function () { setTimeout(pollState, 4000); });
  }
  pollState();

  window.addEventListener('online', flush);
  render();
  flush();
})();
