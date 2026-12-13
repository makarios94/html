import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {ease, FilmProps, FilmShell, Music, prog, Sfx, useLayout} from '../../kit';
import {Mark} from './Logo';
import {theme} from './theme';

/*
 * "Checked Twice", AssetLink's Christmas film (script: "AssetLink: Christmas & New Year motion design scripts",
 * 13 Dec 2026). A screening list narrows from 4,846 advisors to one. Each filter drops a smaller plane of the AssetLink
 * mark; the planes stack into a Christmas tree, the filtered-out rows fall onto it as lights, and the one advisor left
 * becomes the star. 45 s, 4:5 master and 9:16. Everything is drawn in code from the product's UI language: no stock,
 * no generated frames, no Christmas red and green.
 *
 * Copy changes agreed with the client (13 Dec): the chip "Reachability · Verified" reads "Reachability · Email + mobile"
 * (the brand never says "verified"). Advisor names and firms are fictional.
 */

const serif = loadPlayfair('normal', {weights: ['400', '500'], subsets: ['latin']}).fontFamily;
loadPlayfair('italic', {weights: ['400'], subsets: ['latin']});
const sans = loadInter('normal', {weights: ['400', '500', '600', '700'], subsets: ['latin']}).fontFamily;
export const CT_FONTS = [serif, sans];

export const DURATION_CT = 1350;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const CAM = (t: number) => {
	// The script's default ease: bezier 0.65, 0, 0.35, 1 (approximated as a smooth in-out).
	return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

// Palette sampled from assetlink.ai (script, Production notes).
const BG = '#09090B';
const SURF = '#18181B';
const LINE = '#262626';
const VIOLET = '#8B5CF6';
const G1 = '#7B64F2';
const G2 = '#4590D2';
const G3 = '#1FA6DA';
const GREY = '#A1A1AA';
const GRAD = `linear-gradient(100deg, ${G1}, ${G2} 55%, ${G3})`;
const TAB = {fontVariantNumeric: 'tabular-nums lining-nums'} as const;

// ------------------------------------------------------------------------------------------------- timeline
const CLICK1 = 98; // State · Texas
const CHIPS = [
	{label: 'State', value: 'Texas', at: 100, count: 1212},
	{label: 'Channel', value: 'Wirehouse', at: 214, count: 486},
	{label: 'Experience', value: '10–15 yrs', at: 262, count: 131},
	{label: 'Reachability', value: 'Email + mobile', at: 301, count: 42},
	{label: 'Disclosures', value: 'Clean', at: 331, count: 9},
	{label: 'List', value: 'Nice', at: 580, count: 1, check: true},
];
const HUSH = 450; // the breath: music out, everything still
const TILT = 700; // UI gone, camera tilts to the isometric angle
const STAR = 780;
const ORBIT = 900;
const LOGO = 1110;
const END = 1260;

// ------------------------------------------------------------------------------------------------- data (fictional)
type Row = {name: string; channel: string; yrs: string; st: string; out: number};
const NAMES = ['Avery Collins', 'Marcus Reed', 'Dana Whitfield', 'Priya Raman', 'Owen Hart', 'Sofia Alvarez', 'Ethan Brooks', 'Grace Kim', 'Noah Patel', 'Lena Fischer', 'Caleb Morgan', 'Jordan Ellis', 'Maya Chen', 'Lucas Grant', 'Hannah Price', 'Isaac Moreno', 'Chloe Bennett', 'Ryan Okafor'];
// The row's stage of removal: removed when the chip at index `out` lands (6 = survives: the one advisor).
const ROWS: Row[] = NAMES.map((name, i) => ({
	name,
	channel: ['Wirehouse', 'Independent RIA', 'Hybrid', 'Wirehouse', 'Broker-dealer'][i % 5],
	yrs: ['12 yrs', '8 yrs', '14 yrs', '21 yrs', '11 yrs', '5 yrs'][i % 6],
	st: ['Texas', 'Florida', 'New York', 'Texas', 'California', 'Texas'][i % 6],
	// Five rows survive to the last filter ("Showing 9 advisors"), so the table never looks emptier than its count.
	out: name === 'Jordan Ellis' ? 6 : [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 5, 6, 1, 0, 2, 5, 4, 5][i],
}));
ROWS.forEach((r) => {
	if (r.name === 'Jordan Ellis') {
		r.channel = 'Wirehouse';
		r.yrs = '12 yrs';
		r.st = 'Texas';
	}
});

// ------------------------------------------------------------------------------------------------- layout
const useBoxes = () => {
	const L = useLayout();
	const u = L.u;
	const v = L.isVertical;
	const m = 56 * u;
	const panel = v ? {x: m, y: 240 * u, w: L.width - 2 * m, h: 760 * u} : {x: m, y: 48 * u, w: L.width - 2 * m, h: 600 * u};
	const copyY = v ? 1040 * u : 680 * u;
	const stackBase = v ? 1540 * u : 1230 * u;
	return {panel, copyY, stackBase, u, v};
};

// ------------------------------------------------------------------------------------------------- count

const countAt = (frame: number) => {
	let v = 4846;
	let prev = 4846;
	for (const c of CHIPS) {
		if (frame >= c.at) {
			const p = prog(frame, c.at, c.check ? 16 : 12, ease.out);
			v = prev + (c.count - prev) * p;
			prev = c.count;
		}
	}
	return Math.round(v);
};

// ------------------------------------------------------------------------------------------------- UI panel

const Check: React.FC<{s: number; color?: string}> = ({s, color = '#FFFFFF'}) => (
	<svg width={s} height={s} viewBox="0 0 20 20" style={{flex: 'none'}}>
		<polyline points="4,10.5 8.5,15 16,5.5" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

const Chip: React.FC<{label: string; value: string; at: number; check?: boolean; size: number}> = ({label, value, at, check, size}) => {
	const frame = useCurrentFrame();
	if (frame < at - 1) return null;
	const t = Math.max(0, frame - at);
	// Spring: scale 90% to 100% with ~4% overshoot settling in 8 frames (10% for the final chip).
	const over = check ? 0.1 : 0.04;
	const k = t >= 12 ? 1 : 0.9 + 0.1 * (1 - Math.cos((t / 8) * Math.PI) * Math.exp(-t / 3.2)) + over * Math.sin(Math.min(1, t / 8) * Math.PI) * Math.exp(-t / 6);
	const shimmer = check ? prog(frame, at + 6, 18, ease.inOut) : 0;
	return (
		<div style={{position: 'relative', overflow: 'hidden', display: 'inline-flex', alignItems: 'center', gap: size * 0.35, padding: `${size * 0.35}px ${size * 0.7}px`, borderRadius: size * 1.2, border: `${Math.max(1, size * 0.07)}px solid ${VIOLET}`, background: 'rgba(139,92,246,0.14)', fontFamily: sans, fontSize: size, color: '#FFFFFF', whiteSpace: 'nowrap', transform: `scale(${k.toFixed(4)})`, opacity: Math.min(1, t / 3 + 0.2)}}>
			<span style={{color: GREY}}>{label}</span>
			<span style={{color: GREY}}>·</span>
			<span style={{fontWeight: 600}}>{value}</span>
			{check ? <Check s={size} color="#FFFFFF" /> : null}
			{check && shimmer > 0 && shimmer < 1 ? <div style={{position: 'absolute', top: 0, bottom: 0, width: '45%', left: `${(-50 + shimmer * 160).toFixed(1)}%`, background: `linear-gradient(100deg, transparent, rgba(123,100,242,0.55), rgba(31,166,218,0.55), transparent)`}} /> : null}
		</div>
	);
};

const Panel: React.FC = () => {
	const frame = useCurrentFrame();
	const {panel: P, u, v} = useBoxes();
	if (frame >= TILT + 24) return null;
	const fade = 1 - prog(frame, TILT - 10, 24, ease.inOut);
	const fs = (v ? 32 : 30) * u;
	const rowH = (v ? 84 : 72) * u;
	const count = countAt(frame);
	// Shot 1: the table rushes upward and brakes over 12 frames to a stop at ~80.
	const scroll = frame < 80 ? (1 - CAM(Math.min(1, frame / 80))) * 2600 * u : 0;
	const blur = frame < 68 ? Math.max(0, (1 - frame / 68) * 10) : 0;
	const push = HUSH <= frame && frame < 580 ? interpolate(frame, [HUSH, 570], [1, 1.03], clamp) : 1;
	// Rows: each collapses upward when the chip that filters it lands, 2 frames after the row above (a cascade).
	let y = 0;
	const rows = ROWS.map((r, i) => {
		const chipAt = r.out < 6 ? CHIPS[r.out].at + 4 + (i % 5) * 2 : 1e9;
		const c = prog(frame, chipAt, 8, ease.inOut);
		const h = rowH * (1 - c);
		const top = y;
		y += h;
		return {r, top, h, c};
	});
	const headH = (v ? 170 : 160) * u;
	const chipsH = (v ? 190 : 128) * u;
	return (
		<div style={{position: 'absolute', left: P.x, top: P.y, width: P.w, height: P.h, background: SURF, border: `${Math.max(1, 1.5 * u)}px solid ${LINE}`, borderRadius: 22 * u, overflow: 'hidden', opacity: fade, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 20%'}}>
			{/* header: the live count and the add-filter button */}
			<div style={{position: 'absolute', left: 28 * u, right: 28 * u, top: 24 * u, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
				<div>
					<div style={{fontFamily: sans, fontSize: fs * 0.8, letterSpacing: '0.14em', textTransform: 'uppercase', color: GREY}}>Advisor screening</div>
					<div style={{fontFamily: sans, fontWeight: 600, fontSize: fs * 1.35, color: '#FFFFFF', marginTop: 6 * u, ...TAB}}>
						Showing {count.toLocaleString('en-US')} {count === 1 ? 'advisor' : 'advisors'}
					</div>
				</div>
				<div style={{width: fs * 2, height: fs * 2, borderRadius: '50%', border: `${Math.max(1, 1.5 * u)}px solid ${LINE}`, background: '#222226', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: sans, fontSize: fs * 1.3, color: '#FFFFFF'}}>+</div>
			</div>
			{/* active filters */}
			<div style={{position: 'absolute', left: 28 * u, right: 28 * u, top: headH * 0.78, height: chipsH, display: 'flex', flexWrap: 'wrap', gap: 10 * u, alignContent: 'flex-start'}}>
				{CHIPS.map((c) => (
					<Chip key={c.label} label={c.label} value={c.value} at={c.at} check={c.check} size={fs * 0.82} />
				))}
			</div>
			{/* table */}
			<div style={{position: 'absolute', left: 0, right: 0, top: headH * 0.78 + chipsH, bottom: 0, borderTop: `${Math.max(1, u)}px solid ${LINE}`, overflow: 'hidden'}}>
				<div style={{display: 'grid', gridTemplateColumns: '1.55fr 1.2fr 1fr 0.85fr', padding: `${12 * u}px ${28 * u}px`, fontFamily: sans, fontSize: fs * 0.72, letterSpacing: '0.12em', textTransform: 'uppercase', color: GREY, borderBottom: `${Math.max(1, u)}px solid ${LINE}`}}>
					<span>Advisor</span>
					<span>Channel</span>
					<span>Experience</span>
					<span>State</span>
				</div>
				<div style={{position: 'relative', transform: `translateY(${(-scroll % (rowH * ROWS.length)).toFixed(1)}px)`, filter: blur ? `blur(${(blur * u).toFixed(1)}px)` : undefined}}>
					{[0, 1, 2].map((rep) =>
						rows.map(({r, top, h, c}) =>
							rep > 0 && frame >= 80 ? null : (
								<div key={`${rep}-${r.name}`} style={{position: 'absolute', left: 0, right: 0, top: top + rep * y, height: h, overflow: 'hidden', opacity: 1 - c}}>
									<div style={{height: rowH, display: 'grid', gridTemplateColumns: '1.55fr 1.2fr 1fr 0.85fr', alignItems: 'center', padding: `0 ${28 * u}px`, fontFamily: sans, fontSize: fs * 0.95, color: '#E4E4E7', borderBottom: `${Math.max(1, u)}px solid ${LINE}`, background: r.out === 6 && frame >= 600 ? 'rgba(139,92,246,0.12)' : 'transparent'}}>
										<span style={{display: 'flex', alignItems: 'center', gap: 14 * u}}>
											<span style={{width: rowH * 0.5, height: rowH * 0.5, borderRadius: '50%', background: '#27272A', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: fs * 0.6, color: GREY, fontWeight: 600}}>{r.name.split(' ').map((p) => p[0]).join('')}</span>
											{r.name}
										</span>
										<span style={{color: GREY}}>{r.channel}</span>
										<span style={{color: GREY, ...TAB}}>{r.yrs}</span>
										<span style={{color: GREY}}>{r.st}</span>
									</div>
								</div>
							),
						),
					)}
				</div>
			</div>
		</div>
	);
};

// ------------------------------------------------------------------------------------------------- cursor

const Cursor: React.FC = () => {
	const frame = useCurrentFrame();
	const {panel: P, u, v} = useBoxes();
	if (frame >= TILT - 6) return null;
	const fs = (v ? 32 : 30) * u;
	const plus = {x: P.x + P.w - 28 * u - fs, y: P.y + 24 * u + fs};
	const keys = [
		{f: 0, x: P.x + P.w * 0.9, y: P.y + P.h * 1.35},
		{f: 70, x: plus.x + 40 * u, y: plus.y + 60 * u},
		{f: CLICK1 - 4, x: plus.x, y: plus.y},
	];
	let x = keys[0].x;
	let y = keys[0].y;
	for (let i = 0; i < keys.length - 1; i++) {
		const a = keys[i];
		const b = keys[i + 1];
		if (frame >= a.f) {
			const p = CAM(Math.min(1, (frame - a.f) / (b.f - a.f)));
			x = a.x + (b.x - a.x) * p;
			y = a.y + (b.y - a.y) * p;
		}
	}
	// During the hush only the cursor breathes (a 2 px drift).
	if (frame >= HUSH && frame < 578) {
		x += Math.sin((frame - HUSH) / 18) * 2 * u;
		y += Math.cos((frame - HUSH) / 23) * 2 * u;
	}
	const clicks = [CLICK1, ...CHIPS.slice(1).map((c) => c.at - 2)];
	const press = clicks.reduce((m, c) => Math.max(m, prog(frame, c - 2, 3, ease.out) * (1 - prog(frame, c + 1, 6, ease.out))), 0);
	const s = (v ? 44 : 40) * u;
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `scale(${(1 - 0.15 * press).toFixed(3)})`, transformOrigin: '0 0', opacity: 1 - prog(frame, TILT - 16, 10, ease.in), filter: `drop-shadow(0 ${3 * u}px ${6 * u}px rgba(0,0,0,0.6))`}}>
			<svg width={s} height={s * 1.3} viewBox="0 0 20 26">
				<path d="M2 2 L2 21 L7 16.5 L10.5 24 L13.6 22.6 L10.2 15.2 L17 15.2 Z" fill="#FFFFFF" stroke={BG} strokeWidth={1.4} strokeLinejoin="round" />
			</svg>
		</div>
	);
};

// ------------------------------------------------------------------------------------------------- the layer stack

const WIDTHS = [1, 0.8, 0.62, 0.46, 0.32, 0.19];
/** ys: vertical spacing factor (9:16 packs the planes a little tighter so the stack clears the copy). */
type Cam = {e: number; a: number; scale: number; cx: number; cy: number; ys: number};

/** Orthographic camera: azimuth a around the vertical axis, then elevation e (0 = front-on, edge-on to the planes). */
const project = (x: number, y: number, z: number, c: Cam): [number, number] => {
	const ca = Math.cos(c.a);
	const sa = Math.sin(c.a);
	const xr = x * ca - z * sa;
	const zr = x * sa + z * ca;
	const sx = xr;
	const sy = -y * c.ys * Math.cos(c.e) + zr * Math.sin(c.e);
	return [c.cx + sx * c.scale, c.cy + sy * c.scale];
};

const useCam = (): Cam => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const {stackBase, u, v} = useBoxes();
	const tilt = CAM(Math.min(1, Math.max(0, (frame - TILT) / 75)));
	// The tree never stands still: it starts turning as soon as it has formed and keeps turning to the logo.
	const orbit = Math.min(1, Math.max(0, (frame - (TILT + 70)) / (LOGO - TILT - 70)));
	// A low camera (20 degrees) so the tiers separate like branches; at the mark's steeper angle they read as a pyramid.
	const e = (20 * Math.PI) / 180 * tilt;
	const a = ((45 * tilt + 28 * orbit) * Math.PI) / 180;
	const startScale = u;
	const endScale = u * (v ? 0.86 : 0.74);
	const startCy = stackBase;
	const endCy = L.height * (v ? 0.64 : 0.74);
	return {e, a, scale: startScale + (endScale - startScale) * tilt, cx: L.width / 2, cy: startCy + (endCy - startCy) * tilt, ys: v ? 0.74 + 0.26 * tilt : 1};
};

// Thin planes with wide gaps: in the 3D view they read as a tree's tiers, not a pyramid.
const T = 26; // plane thickness (design px)
const GAP = 58;
const W0 = 780;

/** Where layer i sits: its drop (falls 40 px and settles with a small bounce) and its vertical position. */
const layerY = (i: number, frame: number) => {
	const at = CHIPS[i].at + 2;
	const t = frame - at;
	const p = prog(frame, at, 10, ease.in);
	const bounce = t > 10 ? Math.sin(Math.min(1, (t - 10) / 8) * Math.PI) * 6 * Math.exp(-(t - 10) / 8) : 0;
	return {base: i * (T + GAP) + (1 - p) * (i === 0 ? 260 : 40 + 140 * (1 - p)) + bounce, vis: t >= -1 ? Math.min(1, (t + 1) / 4) : 0};
};

const Stack: React.FC<{collapse: number}> = ({collapse}) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const cam = useCam();
	if (frame < CHIPS[0].at - 2) return null;
	const out: React.ReactNode[] = [];
	WIDTHS.forEach((wf, i) => {
		const {base, vis} = layerY(i, frame);
		if (vis <= 0) return;
		// Shot 8: the stack compresses (gaps close, the tree squashes) toward the mark's three layers.
		const y0 = base * (1 - collapse * 0.85);
		const h = (W0 * wf) / 2;
		const y1 = y0 + T * (1 - collapse * 0.5);
		const corners = (yy: number) => [
			[-h, yy, -h],
			[h, yy, -h],
			[h, yy, h],
			[-h, yy, h],
		] as const;
		const bot = corners(y0).map(([x, y, z]) => project(x, y, z, cam));
		const top = corners(y1).map(([x, y, z]) => project(x, y, z, cam));
		const pts = (arr: [number, number][]) => arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
		// Side faces facing the camera: the front (z = +h) and, once the camera turns, the right (x = +h).
		const front = [bot[3], bot[2], top[2], top[3]];
		const right = [bot[2], bot[1], top[1], top[2]];
		const left = [bot[0], bot[3], top[3], top[0]];
		const showRight = Math.sin(cam.a) > 0.01;
		out.push(
			<g key={i} opacity={vis}>
				{showRight ? <polygon points={pts(right as [number, number][])} fill={`url(#side2)`} /> : null}
				{!showRight && cam.a < -0.01 ? <polygon points={pts(left as [number, number][])} fill={`url(#side2)`} /> : null}
				<polygon points={pts(front as [number, number][])} fill={`url(#side1)`} />
				{cam.e > 0.01 ? <polygon points={pts(top as [number, number][])} fill={`url(#topg)`} /> : null}
			</g>,
		);
	});
	return (
		<svg width={L.width} height={L.height} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<defs>
				<linearGradient id="side1" x1="0" x2="1" y1="0" y2="0">
					<stop offset="0" stopColor={G1} />
					<stop offset="0.55" stopColor={G2} />
					<stop offset="1" stopColor={G3} />
				</linearGradient>
				<linearGradient id="side2" x1="0" x2="1" y1="0" y2="0">
					<stop offset="0" stopColor="#2E5E92" />
					<stop offset="1" stopColor="#14567A" />
				</linearGradient>
				<linearGradient id="topg" x1="0" x2="1" y1="1" y2="0">
					<stop offset="0" stopColor="#9C8BFA" />
					<stop offset="0.6" stopColor="#6CA9E6" />
					<stop offset="1" stopColor="#4FC3EE" />
				</linearGradient>
			</defs>
			{out}
		</svg>
	);
};

// ------------------------------------------------------------------------------------------------- lights and the star

const rand = (i: number, k: number) => {
	const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const NLIGHTS = 110;
const AUDIENCES = ['Advisor recruiters', 'Wholesalers', 'Asset managers', 'RIA aggregators'];

const Lights: React.FC<{collapse: number}> = ({collapse}) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const {panel: P, u, v} = useBoxes();
	const cam = useCam();
	if (frame < TILT || collapse >= 1) return null;
	const dots: React.ReactNode[] = [];
	const labels: React.ReactNode[] = [];
	for (let n = 0; n < NLIGHTS; n++) {
		// Each light belongs to a layer (more on the wide ones) and sits on its top edge.
		const layer = Math.min(5, Math.floor(Math.pow(rand(n, 1), 1.6) * 6));
		const wf = WIDTHS[layer];
		const h = (W0 * wf) / 2;
		const yTop = layer * (T + GAP) + T;
		const side = Math.floor(rand(n, 2) * 4);
		const s = rand(n, 3) * 2 - 1;
		const [x3, z3] = side === 0 ? [s * h, h] : side === 1 ? [h, s * h] : side === 2 ? [s * h, -h] : [-h, s * h];
		const [tx, ty] = project(x3, yTop, z3, cam);
		// They fall from where the filtered-out rows were.
		const sx = P.x + rand(n, 4) * P.w;
		const sy = P.y + P.h * (0.35 + 0.6 * rand(n, 5));
		const at = TILT + 10 + rand(n, 6) * 70;
		const p = prog(frame, at, 26, ease.inOut);
		if (p <= 0) continue;
		const x = sx + (tx - sx) * p;
		const y = sy + (ty - sy) * p + Math.sin(p * Math.PI) * 60 * u;
		const tw = 0.65 + 0.35 * Math.sin(frame * 0.18 + n);
		const hue = [G1, G2, G3, '#FFFFFF'][n % 4];
		const r = (v ? 6 : 5.5) * u;
		dots.push(<circle key={n} cx={x} cy={y} r={r * (0.7 + 0.5 * rand(n, 7))} fill={hue} opacity={(0.55 + 0.45 * tw) * Math.min(1, p * 2) * (1 - collapse)} />);
		dots.push(<circle key={`g${n}`} cx={x} cy={y} r={r * 3.2} fill={hue} opacity={0.12 * tw * Math.min(1, p * 2) * (1 - collapse)} />);
	}
	// Shot 7: four lights brighten in turn, each with its audience.
	AUDIENCES.forEach((name, k) => {
		const at = ORBIT + 20 + k * 30;
		const p = prog(frame, at, 14, ease.out);
		if (p <= 0) return;
		const layer = [1, 2, 3, 4][k];
		const h = (W0 * WIDTHS[layer]) / 2;
		const yTop = layer * (T + GAP) + T;
		const pt = k % 2 ? project(h, yTop, -h * 0.2, cam) : project(-h * 0.2, yTop, h, cam);
		const fade = 1 - prog(frame, LOGO - 10, 12, ease.in);
		const right = k % 2 === 1;
		dots.push(<circle key={`a${k}`} cx={pt[0]} cy={pt[1]} r={14 * u * p} fill="#FFFFFF" opacity={fade} />);
		dots.push(<circle key={`ag${k}`} cx={pt[0]} cy={pt[1]} r={46 * u * p} fill={G3} opacity={0.25 * fade} />);
		labels.push(
			<div key={`l${k}`} style={{position: 'absolute', left: right ? Math.min(pt[0] + 30 * u, L.width - 300 * u) : undefined, right: right ? undefined : Math.min(L.width - pt[0] + 30 * u, L.width - 300 * u), top: pt[1] - 22 * u, padding: `${8 * u}px ${16 * u}px`, borderRadius: 30 * u, background: 'rgba(24,24,27,0.92)', border: `${Math.max(1, 1.5 * u)}px solid ${VIOLET}`, fontFamily: sans, fontSize: (v ? 24 : 22) * u, color: '#FFFFFF', whiteSpace: 'nowrap', opacity: p * fade, transform: `translateY(${((1 - p) * 10 * u).toFixed(1)}px)`}}>
				{name}
			</div>,
		);
	});
	return (
		<AbsoluteFill>
			<svg width={L.width} height={L.height} style={{position: 'absolute', inset: 0}}>
				{dots}
			</svg>
			{labels}
		</AbsoluteFill>
	);
};

/** The one advisor row lifts off the list, flies to the top of the tree and becomes the star. */
const Star: React.FC<{collapse: number}> = ({collapse}) => {
	const frame = useCurrentFrame();
	const {panel: P, u, v} = useBoxes();
	const cam = useCam();
	if (frame < TILT - 8 || collapse >= 1) return null;
	const top = project(0, 5 * (T + GAP) + T + 70, 0, cam);
	const lift = prog(frame, TILT - 8, STAR - TILT + 8, ease.inOut);
	const rowY = P.y + P.h * 0.5;
	const x = P.x + P.w / 2 + (top[0] - P.x - P.w / 2) * lift;
	const y = rowY + (top[1] - rowY) * lift;
	const toStar = prog(frame, STAR - 14, 14, ease.inOut);
	const bloom = prog(frame, STAR, 6, ease.out) * (1 - 0.4 * prog(frame, STAR + 6, 20, ease.out));
	const pulse = frame > STAR ? 1 + 0.05 * Math.sin((frame - STAR) / 9) : 1;
	const s = (v ? 120 : 104) * u * pulse;
	const cardW = (v ? 640 : 600) * u;
	return (
		<>
			{toStar < 1 ? (
				<div style={{position: 'absolute', left: x - cardW / 2, top: y - 34 * u, width: cardW, height: 68 * u, borderRadius: 14 * u, background: 'rgba(139,92,246,0.18)', border: `${Math.max(1, 1.5 * u)}px solid ${VIOLET}`, display: 'flex', alignItems: 'center', gap: 16 * u, padding: `0 ${22 * u}px`, boxSizing: 'border-box', fontFamily: sans, fontSize: 26 * u, color: '#FFFFFF', opacity: 1 - toStar, transform: `scale(${(1 - 0.8 * toStar).toFixed(3)})`, boxShadow: `0 0 ${40 * u}px rgba(139,92,246,0.45)`}}>
					<span style={{fontWeight: 600, whiteSpace: 'nowrap'}}>Jordan Ellis</span>
					<span style={{color: GREY, whiteSpace: 'nowrap'}}>Wirehouse · 12 yrs · Texas</span>
				</div>
			) : null}
			{toStar > 0 ? (
				<div style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, opacity: toStar * (1 - collapse), filter: `drop-shadow(0 0 ${(20 + 40 * bloom) * u}px rgba(79,195,238,${(0.5 + 0.5 * bloom).toFixed(2)}))`}}>
					<svg viewBox="-50 -50 100 100" width="100%" height="100%">
						<defs>
							<linearGradient id="starg" x1="0" x2="1" y1="1" y2="0">
								<stop offset="0" stopColor={G1} />
								<stop offset="0.5" stopColor={G2} />
								<stop offset="1" stopColor={G3} />
							</linearGradient>
						</defs>
						<path d="M0,-50 C6,-12 12,-6 50,0 C12,6 6,12 0,50 C-6,12 -12,6 -50,0 C-12,-6 -6,-12 0,-50 Z" fill="url(#starg)" />
						<circle r={10 + 8 * bloom} fill="#FFFFFF" opacity={0.85} />
					</svg>
				</div>
			) : null}
		</>
	);
};

// ------------------------------------------------------------------------------------------------- copy

const Line: React.FC<{text: React.ReactNode; at: number; exitAt: number; top: number; size: number; maxW?: number}> = ({text, at, exitAt, top, size, maxW}) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	if (frame < at - 1 || frame > exitAt + 10) return null;
	// The script's text animation: a 6 px rise with a fade over 8 frames.
	const p = prog(frame, at, 8, ease.out);
	const out = prog(frame, exitAt, 8, ease.in);
	return (
		<div style={{position: 'absolute', left: (L.width - (maxW ?? L.width * 0.86)) / 2, width: maxW ?? L.width * 0.86, top, textAlign: 'center', fontFamily: serif, fontWeight: 400, fontSize: size, lineHeight: 1.18, color: '#FFFFFF', opacity: p * (1 - out), transform: `translateY(${((1 - p) * 6 * L.u).toFixed(2)}px)`}}>
			{text}
		</div>
	);
};

// ------------------------------------------------------------------------------------------------- logo and end card

const LogoResolve: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const {u, v} = useBoxes();
	if (frame < LOGO + 10) return null;
	const p = prog(frame, LOGO + 10, 18, ease.inOut);
	const word = prog(frame, LOGO + 24, 24, ease.out);
	const endUp = prog(frame, END, 20, ease.inOut);
	const markS = (v ? 230 : 190) * u;
	const glint = prog(frame, 1320, 10, ease.inOut);
	const cy = L.height * (v ? 0.42 : 0.4) - endUp * 40 * u;
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: L.width / 2 - markS / 2, top: cy - markS * 0.57, width: markS, height: markS * 1.14, opacity: p, transform: `scale(${(0.86 + 0.14 * p).toFixed(4)})`, overflow: 'hidden'}}>
				<Mark />
				{glint > 0 && glint < 1 ? <div style={{position: 'absolute', top: 0, bottom: 0, width: '35%', left: `${(-40 + glint * 150).toFixed(1)}%`, background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.65), transparent)', mixBlendMode: 'screen'}} /> : null}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: cy + markS * 0.68, textAlign: 'center', fontFamily: theme.fonts.display, fontWeight: 300, fontSize: (v ? 52 : 46) * u, letterSpacing: `${(0.22 + (1 - word) * 0.5).toFixed(3)}em`, color: '#FFFFFF', opacity: word}}>ASSETLINK</div>
		</AbsoluteFill>
	);
};

const EndCard: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const {u, v} = useBoxes();
	if (frame < END) return null;
	const p = prog(frame, END + 6, 8, ease.out);
	const q = prog(frame, END + 16, 8, ease.out);
	const base = L.height * (v ? 0.62 : 0.64);
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: 0, right: 0, top: base, textAlign: 'center', fontFamily: serif, fontSize: (v ? 52 : 46) * u, color: '#FFFFFF', opacity: p, transform: `translateY(${((1 - p) * 6 * u).toFixed(2)}px)`}}>
				Decision intelligence for <span style={{fontStyle: 'italic', backgroundImage: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>advisor recruiters.</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: base + (v ? 110 : 96) * u, textAlign: 'center', fontFamily: sans, fontSize: (v ? 28 : 26) * u, letterSpacing: '0.06em', color: GREY, opacity: q}}>
				Book a demo · assetlink.ai
			</div>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------- film

/** The ElevenLabs sounds made for this film live in public/sfx-ct/ and route through the kit's sfx stem. */
const SoundAt: React.FC<{name: string; at: number; volume?: number}> = ({name, at, volume = 0.5}) => <Sfx name={name} at={at} volume={volume} dir="sfx-ct" />;

export const Film: React.FC<FilmProps> = (props) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const {copyY, u, v} = useBoxes();
	const collapse = prog(frame, LOGO, 18, ease.inOut);
	const copySize = (v ? 64 : 58) * u;
	const treeFade = 1 - prog(frame, LOGO + 8, 10, ease.in);
	return (
		<FilmShell theme={theme} fonts={CT_FONTS} props={props} background={BG}>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 80% 55% at 50% ${v ? 70 : 72}%, rgba(69,144,210,${(0.1 * prog(frame, TILT, 60, ease.inOut)).toFixed(3)}) 0%, rgba(9,9,11,0) 70%)`}} />
			{/* A slow, constant push on the UI shots (calm, never frozen). */}
			<AbsoluteFill style={{transform: `scale(${interpolate(frame, [0, TILT], [1, 1.03], clamp).toFixed(4)})`, transformOrigin: '50% 2%'}}>
				<Panel />
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: treeFade}}>
				<Stack collapse={collapse} />
				<Lights collapse={collapse} />
				<Star collapse={collapse} />
			</AbsoluteFill>
			<Cursor />

			<Line text="Everyone makes a list this time of year." at={112} exitAt={200} top={copyY} size={copySize * 0.92} maxW={L.width * 0.94} />
			<Line text={<>Most lists stop at “close enough.”</>} at={345} exitAt={440} top={copyY} size={copySize} />
			<Line text="Yours shouldn’t." at={458} exitAt={566} top={copyY} size={copySize * 1.1} />
			<Line text={<>We help you check it <span style={{fontStyle: 'italic', backgroundImage: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>twice.</span></>} at={790} exitAt={890} top={L.height * (v ? 0.16 : 0.08)} size={copySize * 1.1} />
			<Line text="To every recruiter, wholesaler, asset manager and RIA team who built their list with us in 2026: thank you." at={915} exitAt={1100} top={L.height * (v ? 0.14 : 0.085)} size={copySize * 0.72} maxW={L.width * 0.84} />
			<Line text={<>Merry Christmas from <span style={{fontStyle: 'italic', backgroundImage: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>AssetLink.</span></>} at={1150} exitAt={1250} top={L.height * (v ? 0.62 : 0.64)} size={copySize} />
			<AbsoluteFill style={{transform: `scale(${interpolate(frame, [LOGO, DURATION_CT], [1, 1.05], clamp).toFixed(4)})`}}>
				<LogoResolve />
				<EndCard />
			</AbsoluteFill>

			{/* sound: the UI click and the digit tick run through the film; one sleigh bell, used twice */}
			<SoundAt name="data" at={0} volume={0.5} />
			{[CLICK1, ...CHIPS.slice(1).map((c) => c.at - 2)].map((t) => (
				<Sfx key={`c${t}`} name="click" at={t} volume={0.42} />
			))}
			{CHIPS.map((c) => [0, 3, 6, 9].map((k) => <Sfx key={`t${c.at}${k}`} name="tick-soft" at={c.at + 1 + k} volume={0.12} />))}
			<SoundAt name="bell" at={580} volume={0.7} />
			<Sfx name="swell" at={TILT} volume={0.25} />
			<SoundAt name="chime" at={LOGO + 2} volume={0.55} />
			<SoundAt name="bell" at={1335} volume={0.35} />
			{/* The score drops out for the breath (0:15) and comes back under the bell, full again on the tilt. */}
			<Music src="films/checkedtwice/music.wav" volume={0.8} endAt={HUSH} fadeOut={8} />
			<Music src="films/checkedtwice/music.wav" at={576} trimBefore={576} volume={0.8} fadeIn={TILT - 586} fadeOut={30} />
			{void u}
		</FilmShell>
	);
};
