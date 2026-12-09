/* The step-by-step flowcharts of «میرات» and «تەڵاق» (fiqh.css has their look). A chart is written in the
   page as plain HTML, so it can be read and followed without JavaScript:

     <section class="flow" id="idda" data-start="idda-1">
       <div class="flow__head"><h3 class="flow__title">…</h3></div>
       <div class="flow__nodes">
         <div class="flow__node flow__node--q" id="idda-1" data-short="short label for the map">
           <p class="flow__q">A question?</p>
           <div class="flow__help">An explanation shown with the question (optional).</div>
           <ul class="flow__opts">
             <li><a class="flow__opt" href="#idda-2">An answer</a><div class="flow__why">Why (optional).</div></li>
           </ul>
         </div>
         <div class="flow__node flow__node--r ok" id="idda-r1"> (ok | no | open | maybe)
           <p class="flow__res">A result</p>
           <div class="flow__body">Its explanation and evidence.</div>
         </div>
       </div>
     </section>

   With JavaScript the chart starts at its first step and grows one step at a time, the steps joined by
   arrows. The answer taken is lit, the others fade but can still be picked, which cuts the chart back to
   that step. «نەخشەی تەواو» shows every branch at once; a step picked there is opened in the chart. The
   address keeps the answers (#idda=0.1.2), so a result can be shared; a link to a step's id
   (#idda-r1) opens the chart on that step. An answer whose link leaves the chart stays a plain link. */
(function () {
  'use strict';

  var DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function kd(n) { return String(n).replace(/\d/g, function (d) { return DIGITS.charAt(+d); }); }

  function textOf(el, max) {
    var t = (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
    return max && t.length > max ? t.slice(0, max - 1) + '…' : t;
  }

  function Flow(root) {
    var self = this;
    this.root = root;
    this.nodes = {};
    var box = root.querySelector('.flow__nodes');
    box.querySelectorAll('.flow__node').forEach(function (n) { self.nodes[n.id] = n; });
    this.start = root.getAttribute('data-start') || box.querySelector('.flow__node').id;
    this.box = box;

    // The tools beside the title.
    var head = root.querySelector('.flow__head');
    if (!head) {
      head = document.createElement('div');
      head.className = 'flow__head';
      root.insertBefore(head, root.firstChild);
    }
    var tools = document.createElement('div');
    tools.className = 'flow__tools';
    this.restartBtn = this.tool('دەستپێکردنەوە', function () { self.go([]); self.focusLast(); });
    this.mapBtn = this.tool('نەخشەی تەواو', function () { self.toggleMap(); });
    this.mapBtn.setAttribute('aria-pressed', 'false');
    tools.append(this.restartBtn, this.mapBtn);
    head.appendChild(tools);

    this.map = document.createElement('nav');
    this.map.className = 'flow__map';
    this.map.hidden = true;
    this.map.setAttribute('aria-label', 'هەموو لقەکانی نەخشەکە');

    this.track = document.createElement('ol');
    this.track.className = 'flow__track';
    this.track.setAttribute('aria-live', 'polite');

    box.after(this.map, this.track);
    box.hidden = true;
    root.classList.add('is-live');

    this.routes = {};   // node id -> the first route (answers from the start) that reaches it
    this.buildMap();
    this.choices = [];  // the answer taken at each step
    this.render();
  }

  Flow.prototype.tool = function (label, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'flow__tool';
    b.textContent = label;
    b.addEventListener('click', fn);
    return b;
  };

  // The answers of a question step: [{label, next (an id in this chart, or null), el}]
  Flow.prototype.options = function (node) {
    var self = this;
    return Array.prototype.map.call(node.querySelectorAll('.flow__opt'), function (a) {
      var href = a.getAttribute('href') || '';
      var id = href.charAt(0) === '#' ? decodeURIComponent(href.slice(1)) : null;
      return { label: textOf(a), next: id && self.nodes[id] ? id : null, el: a };
    });
  };

  Flow.prototype.isQuestion = function (node) { return node.classList.contains('flow__node--q'); };

  // The ids along a route of answers.
  Flow.prototype.walk = function (choices) {
    var ids = [this.start];
    for (var i = 0; i < choices.length; i++) {
      var node = this.nodes[ids[ids.length - 1]];
      if (!this.isQuestion(node)) break;
      var opt = this.options(node)[choices[i]];
      if (!opt || !opt.next) break;
      ids.push(opt.next);
    }
    return ids;
  };

  Flow.prototype.go = function (choices, keepFrom) {
    var ids = this.walk(choices);
    this.choices = choices.slice(0, ids.length - 1);
    this.render(keepFrom);
    this.save();
  };

  Flow.prototype.save = function () {
    if (!this.root.id || !history.replaceState) return;
    var hash = this.choices.length ? '#' + this.root.id + '=' + this.choices.join('.') : '';
    try { history.replaceState(null, '', location.pathname + location.search + hash); } catch (e) { /* file:// */ }
  };

  // Renders the chart along this.choices. Steps before keepFrom are kept as they are (so they do not
  // replay their entrance), the rest are drawn again.
  Flow.prototype.render = function (keepFrom) {
    var self = this;
    var ids = this.walk(this.choices);
    var keep = typeof keepFrom === 'number' ? keepFrom : 0;
    while (this.track.children.length > keep) this.track.removeChild(this.track.lastChild);
    for (var i = 0; i < ids.length; i++) {
      if (i < keep) {
        this.mark(this.track.children[i], this.choices[i]);
        continue;
      }
      this.track.appendChild(this.step(ids[i], i, ids.length));
    }
    this.highlightMap();
  };

  Flow.prototype.step = function (id, index, total) {
    var self = this;
    var node = this.nodes[id];
    var li = document.createElement('li');
    var copy = node.cloneNode(true);
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
    copy.setAttribute('data-node', id);
    copy.tabIndex = -1;
    if (this.isQuestion(node)) {
      var q = copy.querySelector('.flow__q');
      if (q) {
        var n = document.createElement('span');
        n.className = 'flow__step';
        n.textContent = 'هەنگاوی ' + kd(index + 1);
        q.appendChild(n);
      }
      var opts = this.options(node);
      copy.querySelectorAll('.flow__opt').forEach(function (a, k) {
        if (!opts[k] || !opts[k].next) return; // leaves the chart: a plain link
        var b = document.createElement('button');
        b.type = 'button';
        b.className = a.className;
        b.innerHTML = a.innerHTML;
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          var at = Array.prototype.indexOf.call(self.track.children, li);
          var next = self.choices.slice(0, at);
          next.push(k);
          self.go(next, at + 1);
          self.focusLast();
        });
        a.replaceWith(b);
      });
      this.mark(li, this.choices[index], copy);
    } else {
      var again = document.createElement('div');
      again.className = 'flow__again';
      var back = this.tool('گۆڕینی دوایین وەڵام', function () {
        self.go(self.choices.slice(0, -1), Math.max(0, self.track.children.length - 1));
        self.focusLast();
      });
      var restart = this.tool('دەستپێکردنەوە', function () { self.go([]); self.focusLast(); });
      if (index > 0) again.appendChild(back);
      again.appendChild(restart);
      copy.appendChild(again);
    }
    li.appendChild(copy);
    return li;
  };

  // Lights the answer taken in a question step, and fades the others.
  Flow.prototype.mark = function (li, choice, node) {
    node = node || li.firstChild;
    var list = node.querySelector('.flow__opts');
    if (!list) return;
    var buttons = list.querySelectorAll('button.flow__opt');
    list.classList.toggle('has-choice', typeof choice === 'number');
    buttons.forEach(function (b, k) {
      var on = k === choice;
      b.classList.toggle('is-chosen', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };

  Flow.prototype.focusLast = function () {
    var last = this.track.lastElementChild;
    if (!last) return;
    var node = last.firstElementChild;
    node.focus({ preventScroll: true });
    var r = node.getBoundingClientRect();
    if (r.top < 70 || r.bottom > window.innerHeight) {
      node.scrollIntoView({ behavior: 'smooth', block: r.height > window.innerHeight - 90 ? 'start' : 'nearest' });
    }
  };

  // ---------- the whole chart ----------
  Flow.prototype.buildMap = function () {
    var self = this;
    var seen = {};
    var ul = document.createElement('ul');

    function item(id, route, answer) {
      var node = self.nodes[id];
      var li = document.createElement('li');
      var q = self.isQuestion(node);
      li.className = q ? 'm-q' : 'm-r ' + (['ok', 'no', 'open', 'maybe'].filter(function (c) { return node.classList.contains(c); })[0] || '');
      li.setAttribute('data-route', route.join('.'));
      if (answer) {
        var ans = document.createElement('span');
        ans.className = 'm-ans';
        ans.textContent = answer + ' ';
        li.appendChild(ans);
      }
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = node.getAttribute('data-short') || textOf(node.querySelector(q ? '.flow__q' : '.flow__res'), 110);
      b.addEventListener('click', function () {
        self.go(route);
        self.focusLast();
      });
      li.appendChild(b);
      if (seen[id]) {
        var see = document.createElement('span');
        see.className = 'm-see';
        see.textContent = ' (هەمان هەنگاوی سەرەوە)';
        li.appendChild(see);
        return li;
      }
      seen[id] = true;
      if (!self.routes[id]) self.routes[id] = route;
      if (q) {
        var sub = document.createElement('ul');
        self.options(node).forEach(function (o, k) {
          if (o.next) sub.appendChild(item(o.next, route.concat(k), o.label));
        });
        li.appendChild(sub);
      }
      return li;
    }

    ul.appendChild(item(this.start, [], null));
    this.map.appendChild(ul);
  };

  Flow.prototype.toggleMap = function () {
    var open = this.map.hidden;
    this.map.hidden = !open;
    this.mapBtn.setAttribute('aria-pressed', open ? 'true' : 'false');
    if (open) this.highlightMap();
  };

  Flow.prototype.highlightMap = function () {
    var at = this.choices.join('.');
    this.map.querySelectorAll('li[data-route]').forEach(function (li) {
      var r = li.getAttribute('data-route');
      li.classList.toggle('on', r === '' || at === r || at.indexOf(r + '.') === 0);
    });
  };

  // ---------- links into a chart ----------
  Flow.prototype.fromHash = function (hash) {
    if (!hash) return false;
    var h = decodeURIComponent(hash.slice(1));
    var id = this.root.id;
    if (id && h.indexOf(id + '=') === 0) {
      var parts = h.slice(id.length + 1).split('.').filter(Boolean).map(Number);
      if (parts.some(isNaN)) return false;
      this.go(parts);
      return true;
    }
    if (this.nodes[h] && this.routes[h]) {
      this.go(this.routes[h]);
      return true;
    }
    return false;
  };

  var flows = [];
  function init() {
    document.querySelectorAll('.flow').forEach(function (root) {
      if (root.querySelector('.flow__nodes')) flows.push(new Flow(root));
    });
    var hit = null;
    flows.forEach(function (f) { if (!hit && f.fromHash(location.hash)) hit = f; });
    if (hit) setTimeout(function () { hit.root.scrollIntoView({ block: 'start' }); }, 30);
  }

  window.addEventListener('hashchange', function () {
    flows.some(function (f) {
      if (f.fromHash(location.hash)) { f.root.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true; }
      return false;
    });
  });

  window.QPFlow = { flows: flows, kd: kd };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
