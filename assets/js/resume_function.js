(function () {
  'use strict';
  var root = document.documentElement;
  var btn = document.querySelector('.theme-toggle');

  /* Light and dark only; the choice is remembered */
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    btn.setAttribute('aria-pressed', t === 'dark');
    btn.setAttribute('aria-label', 'Switch to ' + (t === 'dark' ? 'light' : 'dark') + ' theme');
    try { localStorage.setItem('resume-theme', t); } catch (e) {}
  }

  var start = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  try { start = localStorage.getItem('resume-theme') || start; } catch (e) {}
  setTheme(start === 'dark' ? 'dark' : 'light');

  btn.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* The stylesheet drops the fixed glow layer while the page is pinch-zoomed */
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', function () {
      root.classList.toggle('is-zoomed', window.visualViewport.scale > 1.05);
    });
  }
})();