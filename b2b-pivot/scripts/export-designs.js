// Exports every design in marketing/designs to PNG at the sizes in DESIGN_BRIEF.md,
// then checks each one for overflowing text and for text too small to read on a phone.
//
// Usage (from the b2b-pivot folder):
//   node scripts/export-designs.js            all designs
//   node scripts/export-designs.js 03 09      only designs whose file name starts with 03 or 09
//
// Needs Playwright: npm install playwright && npx playwright install chromium

const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const DIR = path.join(__dirname, '..', 'marketing', 'designs');
const OUT = path.join(DIR, 'png');

const SIZES = {
  feed: [1080, 1350],      // Instagram feed
  story: [1080, 1920],     // Instagram and WhatsApp status
  linkedin: [1200, 1200],  // LinkedIn post
  community: [1080, 1080], // Community group image
};

// Concept file -> formats (DESIGN_BRIEF.md "10 concepts")
const MANIFEST = [
  ['01-launch', ['feed', 'story', 'linkedin', 'community']],
  ['02-speaker', ['feed', 'linkedin']],
  ['03-interview', ['feed', 'story']],
  ['04-b2c-vs-b2b', ['feed', 'linkedin']],
  ['05-what-you-build', ['feed', 'story']],
  ['06-curriculum', ['feed', 'linkedin']],
  ['07-glossary', ['feed'], 7], // carousel: 7 slides
  ['08-free-live', ['story', 'feed']],
  ['09-early-bird', ['story', 'community']],
  ['10-last-call', ['story']],
];

// A phone shows a 1080px-wide image about 390px wide. Text under 11px there is hard to read.
const PHONE_WIDTH = 390;
const MIN_PHONE_PX = 11;

(async () => {
  const filter = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const problems = [];
  let count = 0;

  for (const [name, formats, slides = 1] of MANIFEST) {
    if (filter.length && !filter.some((f) => name.startsWith(f))) continue;
    for (const format of formats) {
      const [w, h] = SIZES[format];
      for (let slide = 1; slide <= slides; slide++) {
        const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
        const url = 'file://' + path.join(DIR, name + '.html') + `?f=${format}&slide=${slide}`;
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);

        const report = await page.evaluate(() => {
          const out = { overflow: [], minFont: Infinity, minText: '' };
          const W = innerWidth, H = innerHeight;
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const node = walker.currentNode;
            if (!node.textContent.trim()) continue;
            const el = node.parentElement;
            if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue; // hidden
            const size = parseFloat(getComputedStyle(el).fontSize);
            if (size < out.minFont) { out.minFont = size; out.minText = node.textContent.trim().slice(0, 40); }
            const range = document.createRange();
            range.selectNodeContents(node);
            for (const r of range.getClientRects()) {
              if (r.right > W + 1 || r.bottom > H + 1 || r.left < -1 || r.top < -1) {
                out.overflow.push(node.textContent.trim().slice(0, 40));
                break;
              }
            }
          }
          for (const el of document.querySelectorAll('body *')) {
            const st = getComputedStyle(el);
            if (st.overflow !== 'visible' && el.offsetParent && el.scrollHeight > el.clientHeight + 2) {
              out.overflow.push('clipped: ' + (el.className || el.tagName));
            }
          }
          const main = document.querySelector('.main');
          if (main && main.scrollHeight > main.clientHeight + 2) out.overflow.push('.main content taller than its space');
          const cta = document.querySelector('.cta');
          if (main && cta && main.getBoundingClientRect().bottom > cta.getBoundingClientRect().top + 1) out.overflow.push('content runs into the CTA bar');
          return out;
        });

        const suffix = slides > 1 ? `-${slide}` : '';
        const file = `${name}-${format}${suffix}.png`;
        await page.screenshot({ path: path.join(OUT, file) });
        await page.close();
        count++;

        const phonePx = (report.minFont * PHONE_WIDTH) / w;
        if (report.overflow.length) problems.push(`${file}: overflow: ${report.overflow.join(' | ')}`);
        if (phonePx < MIN_PHONE_PX) problems.push(`${file}: smallest text ${phonePx.toFixed(1)}px on a phone ("${report.minText}")`);
        console.log(`${file}  smallest text on phone: ${phonePx.toFixed(1)}px`);
      }
    }
  }
  await browser.close();
  console.log(`\nExported ${count} PNGs to ${path.relative(process.cwd(), OUT)}`);
  if (problems.length) {
    console.log('\nProblems:\n' + problems.join('\n'));
    process.exit(1);
  }
  console.log('No overflow, all text readable on a phone.');
})();
