/* The step-by-step flowcharts of «میرات» and «تەڵاق» (pages.css has their look). A chart is written in the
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

   With JavaScript the chart asks one question at a time. An answered question folds to a line with the
   answer taken and, if there is one, the reason under it; pressing the line asks that question again.
   «نەخشەی تەواو», under the chart, shows every branch at once, and a step picked there is opened; a chart
   with data-map="off" goes without it. The address keeps the answers (#idda=0.1.2), so a result can be
   shared; a link to a step's id (#idda-r1) opens the chart on that step. An answer whose link leaves the
   chart stays a plain link. The title is optional: a chart alone under its section's heading has none. */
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

    this.track = document.createElement('ol');
    this.track.className = 'flow__track';

    // Under the chart, the button that shows every branch.
    this.foot = document.createElement('div');
    this.foot.className = 'acts';
    this.map = document.createElement('nav');
    this.map.className = 'flow__map';
    this.map.hidden = true;
    this.map.setAttribute('aria-label', 'هەموو لقەکانی نەخشەکە');
    this.hasMap = root.getAttribute('data-map') !== 'off';
    if (this.hasMap) {
      this.mapBtn = this.tool('نەخشەی تەواو', function () { self.toggleMap(); });
      this.mapBtn.setAttribute('aria-expanded', 'false');
      this.foot.append(this.mapBtn);
    }

    box.after(this.track);
    if (this.hasMap) this.track.after(this.foot, this.map);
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
    b.className = 'act';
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

  Flow.prototype.go = function (choices) {
    var ids = this.walk(choices);
    this.choices = choices.slice(0, ids.length - 1);
    this.render();
    this.save();
  };

  Flow.prototype.save = function () {
    if (!this.root.id || !history.replaceState) return;
    var hash = this.choices.length ? '#' + this.root.id + '=' + this.choices.join('.') : '';
    try { history.replaceState(null, '', location.pathname + location.search + hash); } catch (e) { /* file:// */ }
  };

  // Renders the chart along this.choices: the answered questions, folded, then the step they lead to.
  Flow.prototype.render = function () {
    var self = this;
    var ids = this.walk(this.choices);
    this.track.textContent = '';
    ids.forEach(function (id, i) {
      self.track.appendChild(i < ids.length - 1 ? self.answered(id, i) : self.step(id, i));
    });
    this.highlightMap();
  };

  function copyOf(el) {
    var copy = el.cloneNode(true);
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); });
    return copy;
  }

  // An answered question: the question, the answer taken, and the reason that goes with it.
  Flow.prototype.answered = function (id, index) {
    var self = this;
    var node = this.nodes[id];
    var taken = this.options(node)[this.choices[index]].el;
    var li = document.createElement('li');
    li.className = 'past';
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'past__btn';
    var text = document.createElement('span');
    var q = document.createElement('span');
    q.className = 'past__q';
    q.innerHTML = node.querySelector('.flow__q').innerHTML;
    var a = document.createElement('span');
    a.innerHTML = taken.innerHTML;
    text.append(q, a);
    var edit = document.createElement('span');
    edit.className = 'past__edit';
    edit.textContent = 'گۆڕین';
    b.append(text, edit);
    b.addEventListener('click', function () { self.go(self.choices.slice(0, index)); self.focusLast(); });
    li.appendChild(b);
    var why = taken.parentNode.querySelector('.flow__why');
    if (why) li.appendChild(copyOf(why));
    return li;
  };

  // The step the answers lead to: a question with its answers, or a result.
  Flow.prototype.step = function (id, index) {
    var self = this;
    var node = this.nodes[id];
    var li = document.createElement('li');
    var copy = copyOf(node);
    copy.setAttribute('data-node', id);
    copy.tabIndex = -1;
    if (this.isQuestion(node)) {
      var opts = this.options(node);
      copy.querySelectorAll('.flow__why').forEach(function (w) { w.remove(); });
      copy.querySelectorAll('.flow__opt').forEach(function (a, k) {
        if (!opts[k] || !opts[k].next) return; // leaves the chart: a plain link
        var b = document.createElement('button');
        b.type = 'button';
        b.className = a.className;
        var label = document.createElement('span');
        label.innerHTML = a.innerHTML;
        b.appendChild(label);
        b.addEventListener('click', function () {
          self.go(self.choices.slice(0, index).concat(k));
          self.focusLast();
        });
        a.replaceWith(b);
      });
    }
    li.appendChild(copy);
    return li;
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
    this.mapBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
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
