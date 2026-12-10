// Checks a session deck for overflowing slides and exports a PDF handout next to it.
// Usage (from the b2b-pivot folder): node scripts/export-slides.js 01   (session number)
// Writes course/session-01/slides.pdf. With --png, also writes one PNG per slide to course/session-01/png/.

const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

(async () => {
  const n = (process.argv[2] || '01').padStart(2, '0');
  const pngs = process.argv.includes('--png');
  const dir = path.join(__dirname, '..', 'course', 'session-' + n);
  const file = 'file://' + path.join(dir, 'slides.html');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(file);
  await page.evaluate(() => document.fonts.ready);

  const count = await page.$$eval('.slide', (s) => s.length);
  const problems = [];
  if (pngs) fs.mkdirSync(path.join(dir, 'png'), { recursive: true });

  for (let i = 1; i <= count; i++) {
    await page.evaluate((n) => window.showSlide(n), i);
    const issue = await page.evaluate(() => {
      const s = document.querySelector('.slide.on');
      const foot = s.querySelector('.foot').getBoundingClientRect();
      const k = s.getBoundingClientRect().width / 1920;
      let lowest = 0;
      for (const el of s.querySelectorAll('*')) {
        if (el.closest('.foot')) continue;
        const r = el.getBoundingClientRect();
        if (r.height) lowest = Math.max(lowest, r.bottom);
      }
      const grow = s.querySelector('.grow');
      if (grow && grow.scrollHeight > grow.clientHeight + 2) return 'content taller than the slide';
      if (lowest > foot.top - 8 * k) return 'content runs into the footer';
      return '';
    });
    if (issue) problems.push(`slide ${i}: ${issue}`);
    if (pngs) await page.screenshot({ path: path.join(dir, 'png', `slide-${String(i).padStart(2, '0')}.png`) });
  }

  await page.goto(file);
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: path.join(dir, 'slides.pdf'), width: '1920px', height: '1080px', printBackground: true });
  await browser.close();

  console.log(`${count} slides checked, PDF written to course/session-${n}/slides.pdf`);
  if (problems.length) {
    console.log('Problems:\n' + problems.join('\n'));
    process.exit(1);
  }
  console.log('No overflow.');
})();
