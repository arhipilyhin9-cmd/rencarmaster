(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COUNTER = window.RM_COUNTER || null;
  window.rmEvents = window.rmEvents || [];
  function send(name, el) {
    var params = { service: el.getAttribute('data-service') || 'obshchee', placement: el.getAttribute('data-placement') || '' };
    window.rmEvents.push([name, params]);
    if (COUNTER && typeof window.ym === 'function') window.ym(COUNTER, 'reachGoal', name, params);
  }
  d.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-ev]');
    if (el && el.getAttribute('data-ev') !== 'work_compare') send(el.getAttribute('data-ev'), el);
  });
  var menu = d.querySelector('.menu');
  if (menu) {
    d.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    menu.querySelectorAll('.menu-p a').forEach(function (a) { a.addEventListener('click', function () { menu.open = false; }); });
  }
  var dlg = d.getElementById('zoom');
  if (dlg && typeof dlg.showModal === 'function') {
    var zb = d.getElementById('zoom-box'), zc = d.getElementById('zoom-cap'), zn = d.getElementById('zoom-n');
    var prev = dlg.querySelector('.zd-prev'), next = dlg.querySelector('.zd-next');
    var zi = d.createElement('img'); zb.appendChild(zi);
    var group = [], idx = 0, pushed = false;
    function show(i, from) {
      idx = (i + group.length) % group.length;
      var a = group[idx], im = a.querySelector('img');
      zb.classList.remove('is-zoomed');
      zi.src = a.getAttribute('href');
      zi.alt = im ? im.alt : (a.getAttribute('data-cap') || '');
      zc.textContent = a.getAttribute('data-cap') || '';
      zn.textContent = group.length > 1 ? (idx + 1) + ' / ' + group.length : '';
      prev.hidden = next.hidden = group.length < 2;
      if (from && !reduce && zi.animate) {
        var r0 = from.getBoundingClientRect();
        var run = function () {
          var r1 = zi.getBoundingClientRect();
          if (!r1.width || !r0.width) return;
          var sx = r0.width / r1.width, sy = r0.height / r1.height, s = Math.min(sx, sy);
          zi.animate([
            { transform: 'translate(' + (r0.left + r0.width / 2 - r1.left - r1.width / 2) + 'px,' + (r0.top + r0.height / 2 - r1.top - r1.height / 2) + 'px) scale(' + s + ')', opacity: .6 },
            { transform: 'none', opacity: 1 }
          ], { duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)' });
        };
        if (zi.complete && zi.naturalWidth) requestAnimationFrame(run); else zi.addEventListener('load', run, { once: true });
      }
    }
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-zoom]');
      if (!a) return;
      e.preventDefault();
      var scope = a.closest('section') || d;
      var key = function (x) { return x.getAttribute('data-key') || x.getAttribute('href'); }, seen = {};
      seen[key(a)] = 1;
      group = Array.prototype.slice.call(scope.querySelectorAll('a[data-zoom]')).filter(function (x) {
        if (x === a) return true;
        if (seen[key(x)] || x.offsetParent === null || x.closest('details:not([open])')) return false;
        return (seen[key(x)] = 1);
      });
      d.documentElement.classList.add('zd-lock');
      dlg.showModal();
      show(group.indexOf(a), a.querySelector('img'));
      if (!pushed) { history.pushState({ zoom: 1 }, ''); pushed = true; }
    });
    prev.addEventListener('click', function () { show(idx - 1); });
    next.addEventListener('click', function () { show(idx + 1); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { d.documentElement.classList.remove('zd-lock'); if (pushed) { pushed = false; history.back(); } });
    window.addEventListener('popstate', function () { if (pushed && dlg.open) { pushed = false; dlg.close(); } });
    zi.addEventListener('click', function (e) {
      if (moved) return;
      var on = !zb.classList.contains('is-zoomed');
      var rx = e.offsetX / zi.clientWidth, ry = e.offsetY / zi.clientHeight;
      zb.classList.toggle('is-zoomed', on);
      if (on) { zb.scrollLeft = rx * zb.scrollWidth - zb.clientWidth / 2; zb.scrollTop = ry * zb.scrollHeight - zb.clientHeight / 2; }
    });
    var sx = null, sy = 0, moved = false, pan = null;
    zb.addEventListener('pointerdown', function (e) {
      if (!zb.classList.contains('is-zoomed')) return;
      moved = false;
      if (e.pointerType === 'mouse' && e.button === 0) { e.preventDefault(); pan = { x: e.clientX, y: e.clientY, l: zb.scrollLeft, t: zb.scrollTop }; zb.classList.add('is-pan'); }
    });
    window.addEventListener('pointermove', function (e) {
      if (!pan) return;
      if (Math.abs(e.clientX - pan.x) + Math.abs(e.clientY - pan.y) > 5) moved = true;
      zb.scrollLeft = pan.l - (e.clientX - pan.x); zb.scrollTop = pan.t - (e.clientY - pan.y);
    });
    window.addEventListener('pointerup', function () { if (pan) { pan = null; zb.classList.remove('is-pan'); setTimeout(function () { moved = false; }, 0); } });
    zb.addEventListener('pointerdown', function (e) { if (zb.classList.contains('is-zoomed')) return; sx = e.clientX; sy = e.clientY; moved = false; });
    zb.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && group.length > 1) { moved = true; show(idx + (dx < 0 ? 1 : -1)); setTimeout(function () { moved = false; }, 0); }
    });
    zi.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }
  d.querySelectorAll('.vid-btn').forEach(function (b) {
    b.hidden = false;
    var pa = b.parentNode.querySelector('.vid-poster');
    if (pa) { var im = pa.querySelector('img'); pa.parentNode.replaceChild(im, pa); }
    b.addEventListener('click', function () {
      var box = b.parentNode;
      var v = d.createElement('video');
      v.src = b.getAttribute('data-video');
      v.poster = b.getAttribute('data-poster');
      v.muted = true; v.controls = true; v.playsInline = true; v.loop = true;
      v.setAttribute('playsinline', '');
      v.setAttribute('aria-label', 'Видео: мастерская изнутри, свет ламп в лаке');
      box.innerHTML = '';
      box.appendChild(v);
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      v.focus();
    });
  });
  d.querySelectorAll('[data-cmp]').forEach(function (fig) {
    var stage = fig.querySelector('.cmp-stage'), ctl = fig.querySelector('.cmp-ctl'), range = ctl.querySelector('input');
    var hint = fig.querySelector('.cmp-hint');
    var sent = false, touched = false, demo = null;
    var tags = ctl.querySelectorAll('.cmp-tag');
    function paint(v) {
      stage.style.setProperty('--p', v + '%');
      var x = stage.clientWidth * v / 100, off = [x < 84, stage.clientWidth - x < 84];
      tags.forEach(function (t, i) { var s = t.getAttribute(off[i] ? 'data-long' : 'data-short'); if (t.textContent !== s) t.textContent = s; });
    }
    function set(v) {
      v = Math.max(0, Math.min(100, Math.round(v)));
      range.value = v;
      paint(v);
      if (!touched) { touched = true; fig.classList.add('is-touched'); }
      if (demo) { cancelAnimationFrame(demo); demo = null; }
      if (!sent) { sent = true; send('work_compare', fig); }
    }
    fig.classList.add('is-js');
    ctl.hidden = false;
    if (hint) hint.hidden = false;
    paint(50);
    range.addEventListener('input', function () { set(+range.value); });
    ctl.querySelectorAll('[data-cmp-set]').forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      b.addEventListener('click', function () { var t = +b.getAttribute('data-cmp-set'); set(+range.value === t ? 50 : t); });
    });
    var drag = false;
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    stage.addEventListener('pointerdown', function (e) { drag = true; if (e.pointerType === 'mouse') e.preventDefault(); move(e); });
    stage.addEventListener('pointermove', function (e) { if (drag) move(e); });
    window.addEventListener('pointerup', function () { drag = false; });
    function move(e) { var r = stage.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    if (reduce || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      if (touched) return;
      var keys = [[0, 50], [.3, 40], [.72, 65], [1, 50]], T = 1100, t0 = null;
      var ease = function (x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
      fig.setAttribute('data-demo', 'run');
      var step = function (ts) {
        if (touched) return;
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / T), i = 1;
        while (keys[i][0] < k) i++;
        var a = keys[i - 1], b = keys[i], f = ease((k - a[0]) / (b[0] - a[0]));
        var v = a[1] + (b[1] - a[1]) * f;
        paint(v);
        if (k < 1) demo = requestAnimationFrame(step); else { demo = null; paint(50); range.value = 50; fig.setAttribute('data-demo', 'done'); }
      };
      setTimeout(function () { if (!touched) demo = requestAnimationFrame(step); }, 250);
    }, { threshold: .55 });
    io.observe(stage);
  });
})();
