// Render a composition as a JPEG frame sequence, one still per frame, in one browser.
//   node tools/frames.mjs <outdir> <composition> [--from=0] [--to=last] [--quality=95]
// Why: photo-heavy films (the Edition V thank-you pile) drop layers at random when rendered as a video in headless
// Chrome, while single stills always come out clean. Encode the sequence with ffmpeg and mux the mastered audio.
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';

const args = process.argv.slice(2);
const outdir = args.shift();
const compId = args.shift();
if (!outdir || !compId) {
	console.error('usage: node tools/frames.mjs <outdir> <composition> [--from=0] [--to=last] [--quality=95]');
	process.exit(1);
}
const opts = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const cfg = fs.existsSync('remotion.config.ts') ? fs.readFileSync('remotion.config.ts', 'utf8') : '';
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE ?? cfg.match(/setBrowserExecutable\(String\.raw`([^`]+)`\)/)?.[1] ?? null;
fs.mkdirSync(outdir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable});
const composition = await selectComposition({serveUrl, id: compId, inputProps: {}, puppeteerInstance: browser});
const from = Number(opts.from ?? 0);
const to = Number(opts.to ?? composition.durationInFrames - 1);
for (let f = from; f <= to; f++) {
	const ext = opts.png ? 'png' : 'jpeg';
	const out = path.join(outdir, `f${String(f).padStart(5, '0')}.${ext}`);
	await renderStill({serveUrl, composition, frame: f, output: out, inputProps: {}, imageFormat: opts.png ? 'png' : 'jpeg', ...(opts.png ? {} : {jpegQuality: Number(opts.quality ?? 95)}), overwrite: true, puppeteerInstance: browser});
	if (f % 60 === 0) console.log('frame', f);
}
await browser.close({silent: true});
console.log('done', from, to);
