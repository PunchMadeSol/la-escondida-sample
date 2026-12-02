(function () {
  var root = document.documentElement;
  var toggle = document.getElementById('langToggle');
  function setLang(l) {
    root.lang = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
    document.dispatchEvent(new Event('langchange'));
  }
  toggle.addEventListener('click', function () { setLang(root.lang === 'es' ? 'en' : 'es'); });
  var mb = document.getElementById('menuBtn'), nav = document.getElementById('nav');
  mb.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.querySelectorAll('a.demo-link').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });
})();
