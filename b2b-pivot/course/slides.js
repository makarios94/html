// Slide navigation: arrow keys, space, click; F for full screen. #5 in the URL opens slide 5.
(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const title = document.body.dataset.session || '';
  slides.forEach(function (s, i) {
    const foot = document.createElement('div');
    foot.className = 'foot';
    foot.innerHTML = '<span>The B2B Pivot · ' + title + '</span><span>' + (i + 1) + ' / ' + slides.length + '</span>';
    s.appendChild(foot);
  });

  let i = Math.max(0, Math.min(slides.length - 1, parseInt(location.hash.slice(1), 10) - 1 || 0));
  function fit() {
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
    slides.forEach(function (s) { s.style.transform = 'translate(-50%, -50%) scale(' + k + ')'; });
  }
  function show(n) {
    i = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach(function (s, j) { s.classList.toggle('on', j === i); });
    history.replaceState(null, '', '#' + (i + 1));
  }
  window.showSlide = function (n) { show(n - 1); };
  addEventListener('hashchange', function () { show(parseInt(location.hash.slice(1), 10) - 1 || 0); });
  addEventListener('resize', fit);
  addEventListener('keydown', function (e) {
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); show(i + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); show(i - 1); }
    if (e.key === 'Home') show(0);
    if (e.key === 'End') show(slides.length - 1);
    if (e.key === 'f' || e.key === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  });
  addEventListener('click', function (e) { show(e.clientX > innerWidth / 3 ? i + 1 : i - 1); });
  fit();
  show(i);
})();
