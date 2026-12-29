/* A picture opens over the page, as wide as the screen. Without this script its link opens the picture itself. */
(function () {
  'use strict';
  if (!window.HTMLDialogElement) return;
  var box;

  function build() {
    box = document.createElement('dialog');
    box.className = 'zoom';
    box.innerHTML = '<button type="button">داخستن</button><img alt="">';
    box.addEventListener('click', function () { box.close(); });
    document.body.appendChild(box);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.pic a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    if (!box) build();
    var img = box.querySelector('img');
    img.src = a.href;
    img.alt = a.querySelector('img').alt;
    box.showModal();
    box.scrollTop = 0;
  });
})();
