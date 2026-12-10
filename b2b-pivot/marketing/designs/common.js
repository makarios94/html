// Shared header and footer for every design. Text lives here so a date or CTA changes in one place.
// Open any design with ?f=feed|story|linkedin|community (and ?slide=N for the carousel).
const BRAND = {
  name: 'The B2B Pivot',
  dates: '12 to 28 January 2027',
  cta: 'Reply <b>"B2B"</b> for details',
  ctaButton: 'Reply "B2B"',
};

(function () {
  const params = new URLSearchParams(location.search);
  const format = params.get('f') || 'feed';
  document.body.classList.add('f-' + format);
  // Stories fill a whole phone screen: scale everything up so it reads at full-screen size.
  if (format === 'story') document.documentElement.style.fontSize = 'calc(100vw / 92)';
  document.body.dataset.slide = params.get('slide') || '1';

  const canvas = document.querySelector('.canvas');
  const top = document.createElement('div');
  top.className = 'top';
  top.innerHTML = '<span>' + BRAND.name + '</span><span class="date">' + BRAND.dates + '</span>';
  canvas.prepend(top);

  if (!canvas.hasAttribute('data-no-cta')) {
    const cta = document.createElement('div');
    cta.className = 'cta';
    const text = canvas.dataset.cta || '6 live sessions, 20 seats';
    cta.innerHTML = '<span>' + text + '</span><span class="reply">' + BRAND.ctaButton + '</span>';
    canvas.append(cta);
  }
})();
