// Videos: play only while on screen; never autoplay when the visitor asks for reduced motion.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var videos = Array.prototype.slice.call(document.querySelectorAll('video[data-loop]'));
  videos.forEach(function (v) {
    v.muted = true; v.loop = true; v.playsInline = true;
    if (reduce) v.controls = true;
  });
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !v.closest('[hidden]')) {
          v.play().catch(function () { v.controls = true; });
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.35 });
    videos.forEach(function (v) { io.observe(v); });
  } else if (!reduce) {
    videos.forEach(function (v) { v.controls = true; });
  }

  // Task switch (one group per .tabs): both clips of a pair restart together so they can be compared.
  document.querySelectorAll('.tabs').forEach(function (group) {
    var tabs = group.querySelectorAll('button');
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabs.forEach(function (b) {
          var on = b === btn;
          b.setAttribute('aria-selected', on ? 'true' : 'false');
          var panel = document.getElementById(b.getAttribute('aria-controls'));
          panel.hidden = !on;
          panel.querySelectorAll('video').forEach(function (v) {
            if (on) { v.currentTime = 0; if (!reduce) v.play().catch(function () {}); }
            else v.pause();
          });
        });
      });
    });
  });

  // Strip scroll buttons.
  document.querySelectorAll('.strip-wrap').forEach(function (wrap) {
    var strip = wrap.querySelector('.strip-scroll');
    wrap.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () {
        var card = strip.querySelector('.clip');
        var step = (card ? card.offsetWidth : 300) + 15;
        strip.scrollBy({ left: step * Number(b.dataset.dir), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  });

  // Contents: bold the link of the section being read.
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  function markCurrent() {
    var line = window.innerHeight * 0.3;   // a section counts as current once its top passes this line
    var current = null;
    tocLinks.forEach(function (link) {
      if (link.offsetParent === null) return;          // skip links hidden in the top-bar layout
      var target = document.getElementById(link.getAttribute('href').slice(1));
      if (target && target.getBoundingClientRect().top <= line) current = link;
    });
    var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atEnd) {
      var shown = tocLinks.filter(function (l) { return l.offsetParent !== null; });
      current = shown[shown.length - 1] || current;
    }
    tocLinks.forEach(function (link) {
      var on = link === current;
      link.classList.toggle('active', on);
      if (on) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', markCurrent, { passive: true });
  window.addEventListener('resize', markCurrent);
  markCurrent();

  // Copy BibTeX.
  var copy = document.getElementById('copy-bib');
  if (copy) copy.addEventListener('click', function () {
    var text = document.getElementById('bibtex').textContent;
    navigator.clipboard.writeText(text).then(function () {
      copy.textContent = 'Copied';
      setTimeout(function () { copy.textContent = 'Copy'; }, 1600);
    }, function () { copy.textContent = 'Select and copy manually'; });
  });
})();
