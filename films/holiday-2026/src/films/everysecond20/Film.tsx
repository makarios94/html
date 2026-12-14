import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {ease, FilmProps, FilmShell, Music, prog, Sfx, useLayout} from '../../kit';
import {MARK_GRADIENT, theme} from '../checkedtwice/theme';
import {cam, clamp, Copy, expoOut, G1, G2, G3, LY_FONTS, rand, serif, spring, useStage} from '../layers/Film';

/*
 * "Every Second", AssetLink's New Year greeting (script v3, 14 Dec 2026). The script asks for a live-action macro
 * film; this is the code-built light version: every close-up is drawn (match, champagne, sparkler, watch, rain
 * bokeh, snow in a lamp beam, candle). No people: the hourglass, a meltwater drop and frost on a window carry 3-2-1. Ten seconds counted on
 * ten small lights, time stretching on 3-2-1, a hard cut to black and silence, then midnight in a glass of champagne,
 * golden rain over water, and three falling trails that settle into the AssetLink mark. 24 fps, 4:5 and 9:16.
 * THE 20 s CUT: same shots, the countdown cut every 20 frames on the tick, 3-2-1 stretched less, a half-second
 * silence, and a longer share of the film for midnight and the sign-off.
 */

export const FPS_ES20 = 24;
export const DURATION_ES20 = 480;

// Shots (24 fps). Numbers 10 to 4 cut on the second; 3, 2, 1 hold longer as time stretches.
const S2 = 16; // 10, the match
const S3 = 36; // 9, the pour
const S4 = 56; // 8, sparkler
const S5 = 76; // 7, the watch
const S6 = 96; // 6, rain and city bokeh
const S7 = 116; // 5, snow in the lamp
const S8 = 136; // 4, the candle
const S9 = 156; // 3, hands
const S10 = 182; // 2, glasses
const S11 = 210; // 1, the wish
const BLACK = 242; // hard cut, silence
const MID = 256; // midnight
const S13 = 330; // golden rain over water
const S14 = 394; // three trails, the mark

const TXT = '#FFF4E2';
const WARM = '#FFB54D';
const CREAM = '#FFE9C2';
const GOLD = '#F2C25B';

// ------------------------------------------------------------------------------------------------- shared pieces

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Soft radial lights, defined once per svg. */
const GDefs: React.FC = () => (
	<defs>
		{[
			['es-warm', WARM],
			['es-cream', CREAM],
			['es-white', '#FFFFFF'],
			['es-gold', GOLD],
			['es-violet', G1],
			['es-blue', G2],
			['es-cyan', G3],
			['es-cool', '#9AA6FF'],
		].map(([id, c]) => (
			<radialGradient key={id} id={id}>
				<stop offset="0" stopColor={c} stopOpacity={1} />
				<stop offset="0.22" stopColor={c} stopOpacity={0.55} />
				<stop offset="0.55" stopColor={c} stopOpacity={0.16} />
				<stop offset="1" stopColor={c} stopOpacity={0} />
			</radialGradient>
		))}
		<linearGradient id="es-flame" x1="0" y1="1" x2="0" y2="0">
			<stop offset="0" stopColor="#FF7A22" stopOpacity={0.9} />
			<stop offset="0.35" stopColor="#FFB547" />
			<stop offset="0.75" stopColor="#FFE3A3" />
			<stop offset="1" stopColor="#FFF6DC" stopOpacity={0.6} />
		</linearGradient>
		<linearGradient id="es-champ" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#F9DE96" stopOpacity={0.9} />
			<stop offset="1" stopColor="#B9802A" stopOpacity={0.85} />
		</linearGradient>
	</defs>
);

const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
	const {W, H} = useStage();
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', ...style}}>
			<GDefs />
			{children}
		</svg>
	);
};

const Blur: React.FC<{id: string; s: number}> = ({id, s}) => (
	<filter id={id} x="-60%" y="-60%" width="220%" height="220%">
		<feGaussianBlur stdDeviation={Math.max(0.01, s)} />
	</filter>
);

const Glow: React.FC<{x: number; y: number; r: number; g?: string; o?: number}> = ({x, y, r, g = 'es-warm', o = 1}) => (
	<circle cx={x} cy={y} r={Math.max(0, r)} fill={`url(#${g})`} opacity={o} />
);

const flamePath = (x: number, by: number, h: number, w: number, lean: number) =>
	`M ${x} ${by} C ${x + w} ${by - h * 0.22} ${x + w * 0.55 + lean * 0.6} ${by - h * 0.68} ${x + lean} ${by - h} C ${x - w * 0.55 + lean * 0.6} ${by - h * 0.68} ${x - w} ${by - h * 0.22} ${x} ${by} Z`;

/** A small live flame: glow, body, white core, blue root. */
const Flame: React.FC<{id: string; x: number; y: number; h: number; w: number; lean?: number; f: number; glow?: number}> = ({id, x, y, h, w, lean = 0, f, glow = 1}) => {
	const fl = 1 + 0.04 * Math.sin(f * 0.9) + 0.03 * Math.sin(f * 2.3 + 1);
	const hh = h * fl;
	const ln = lean + 2.5 * Math.sin(f * 0.7);
	return (
		<g>
			<defs>
				<Blur id={`${id}-b`} s={3} />
				<Blur id={`${id}-c`} s={2} />
			</defs>
			<Glow x={x + ln * 0.5} y={y - hh * 0.45} r={hh * 2.6 * glow} g="es-warm" o={0.55} />
			<Glow x={x + ln * 0.5} y={y - hh * 0.5} r={hh * 0.9} g="es-cream" o={0.5} />
			<path d={flamePath(x, y, hh, w, ln)} fill="url(#es-flame)" filter={`url(#${id}-b)`} />
			<path d={flamePath(x, y - hh * 0.05, hh * 0.55, w * 0.45, ln * 0.6)} fill="#FFFBEF" opacity={0.9} filter={`url(#${id}-c)`} />
			<ellipse cx={x} cy={y - hh * 0.06} rx={w * 0.55} ry={hh * 0.1} fill="#5A7BFF" opacity={0.45} filter={`url(#${id}-b)`} />
		</g>
	);
};

const heavy = loadPlayfair('normal', {weights: ['800'], subsets: ['latin']}).fontFamily;

/**
 * A countdown numeral, set heavy and big. It lands on its tick: drops from 132% to size in 4 frames out of a short
 * defocus, with a burst of light behind it that dies away, then pushes in slowly while it holds. Never slides.
 */
const Num: React.FC<{n: string; at: number; to: number; x: number; y: number; size: number; out?: number; push?: number}> = ({n, at, to, x, y, size, out = 0, push = 0.04}) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	if (frame < at || frame >= to) return null;
	const a = frame - at;
	const p = Math.min(1, a / 4);
	const land = expoOut(p);
	const sc = (1.32 - 0.32 * land) * (1 + push * (a / Math.max(1, to - at)));
	const flash = Math.exp(-a / 4);
	const o = (out > 0 ? 1 - prog(frame, to - out, out, ease.in) : 1) * Math.min(1, (a + 1) / 2);
	return (
		<div
			style={{
				position: 'absolute',
				left: x * L.u,
				top: y * L.u,
				transform: `translate(-50%, -50%) scale(${sc.toFixed(4)})`,
				fontFamily: heavy,
				fontWeight: 800,
				fontSize: size * L.u,
				lineHeight: 1,
				letterSpacing: '-0.02em',
				whiteSpace: 'nowrap',
				background: 'linear-gradient(180deg, #FFFFFF 0%, #FFF3DC 48%, #F2C25B 100%)',
				WebkitBackgroundClip: 'text',
				backgroundClip: 'text',
				WebkitTextFillColor: 'transparent',
				opacity: o,
				filter: `blur(${((1 - p) * 10 * L.u).toFixed(2)}px) drop-shadow(0 0 ${((18 + 70 * flash) * L.u).toFixed(1)}px rgba(255,196,110,${(0.3 + 0.55 * flash).toFixed(3)})) drop-shadow(0 ${(8 * L.u).toFixed(1)}px ${(22 * L.u).toFixed(1)}px rgba(0,0,0,0.55))`,
			}}
		>
			{n}
		</div>
	);
};

const Bokeh: React.FC<{n: number; seed: number; colors: string[]; rMin: number; rMax: number; o?: number; dx?: number; yMax?: number}> = ({n, seed, colors, rMin, rMax, o = 0.35, dx = 0, yMax}) => {
	const {W, H} = useStage();
	const out: React.ReactNode[] = [];
	for (let i = 0; i < n; i++) {
		const r = lerp(rMin, rMax, rand(i, seed));
		const par = 0.6 + 0.8 * rand(i, seed + 1);
		const span = W + 2 * rMax;
		const x = ((((rand(i, seed + 2) * span + dx * par) % span) + span) % span) - rMax;
		const y = rand(i, seed + 3) * (yMax ?? H);
		const c = colors[Math.floor(rand(i, seed + 4) * colors.length)];
		const oo = o * (0.5 + rand(i, seed + 5));
		out.push(
			<g key={i}>
				<circle cx={x} cy={y} r={r} fill={c} opacity={oo * 0.55} />
				<circle cx={x} cy={y} r={r * 0.94} fill="none" stroke={c} strokeWidth={2.5} opacity={oo * 0.7} />
			</g>,
		);
	}
	return <g>{out}</g>;
};

// ------------------------------------------------------------------------------------------------- 1-2 the match

const STRIKE = 4;
const ShotMatch: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f >= S3) return null;
	const cx = W * 0.42;
	const by = H * (v ? 0.55 : 0.54);
	const lit = f >= STRIKE;
	const flare = lit ? expoOut((f - STRIKE) / 5) * (1 - 0.85 * cam(prog(f, STRIKE + 5, 14, ease.linear))) : 0;
	const s = 1 + 0.14 * cam(prog(f, 0, S3, ease.linear));
	const h = lit ? (v ? 135 : 115) + 170 * flare : 0;
	const light = lit ? Math.min(1, (f - STRIKE) / 3) : 0;
	return (
		<Svg>
			<defs>
				<linearGradient id="es-wood" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#3B2A1A" />
					<stop offset="0.6" stopColor="#C9A273" />
					<stop offset="1" stopColor="#7A5A3A" />
				</linearGradient>
				<linearGradient id="es-woodfade" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fff" stopOpacity={1} />
					<stop offset="1" stopColor="#fff" stopOpacity={0} />
				</linearGradient>
				<mask id="es-woodmask">
					<rect x={cx - 20} y={by} width={40} height={H} fill="url(#es-woodfade)" />
				</mask>
			</defs>
			<rect width={W} height={H} fill="#030203" />
			<g transform={`translate(${cx} ${by}) scale(${s.toFixed(4)}) translate(${-cx} ${-by})`}>
				{lit ? <rect width={W} height={H} fill="#FFCF8A" opacity={flare * 0.9} /> : null}
				{lit ? <Glow x={cx} y={by - 60} r={260 + flare * H * 1.3} g="es-warm" o={0.35 + 0.5 * flare} /> : null}
				<Bokeh n={7} seed={11} colors={[WARM, CREAM]} rMin={40} rMax={90} o={0.12 * light} />
				{/* the stick, lit by its own flame */}
				<g mask="url(#es-woodmask)" opacity={lit ? 0.85 : 0.05}>
					<rect x={cx - 11} y={by + 22} width={22} height={H} fill="url(#es-wood)" />
				</g>
				<ellipse cx={cx} cy={by + 14} rx={17} ry={24} fill={lit ? '#2A1410' : '#6A1C14'} opacity={lit ? 1 : 0.25} />
				{lit && f < STRIKE + 9
					? Array.from({length: 16}, (_, i) => {
							const a = -Math.PI * (0.15 + 0.7 * rand(i, 5)) - 0.1;
							const age = f - STRIKE;
							const d = age * (14 + 16 * rand(i, 6));
							const x1 = cx + Math.cos(a) * d;
							const y1 = by + 6 + Math.sin(a) * d + 0.8 * age * age;
							return <line key={i} x1={x1} y1={y1} x2={x1 - Math.cos(a) * 12} y2={y1 - Math.sin(a) * 12} stroke="#FFF1C8" strokeWidth={3} strokeLinecap="round" opacity={1 - age / 9} />;
						})
					: null}
				{lit ? <Flame id="es-mf" x={cx} y={by + 4} h={h} w={26 + 30 * flare} f={f} glow={1 + flare} /> : null}
			</g>
		</Svg>
	);
};

const Dateline: React.FC = () => {
	const f = useCurrentFrame();
	const L = useLayout();
	const {H, v} = useStage();
	if (f < 12 || f >= S3) return null;
	const o = prog(f, 14, 8, ease.out) * (1 - prog(f, S3 - 5, 5, ease.in));
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: H * (v ? 0.74 : 0.79) * L.u, textAlign: 'center', fontFamily: serif, fontSize: 32 * L.u, letterSpacing: '0.12em', color: TXT, opacity: o * 0.9, textShadow: `0 0 ${18 * L.u}px rgba(0,0,0,0.6)`}}>
			December 31 · 11:59:50
		</div>
	);
};

// ------------------------------------------------------------------------------------------------- 3 the pour

const ShotPour: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < S3 || f >= S4) return null;
	const t = f - S3;
	const ty = lerp(-110, 110, cam(t / 20));
	const cx = W * 0.54;
	const ry = H * (v ? 0.5 : 0.47);
	const rw = W * 0.37;
	const depth = 175;
	const bowl = `M ${cx - rw} ${ry} Q ${cx - rw * 0.92} ${ry + depth} ${cx} ${ry + depth + 8} Q ${cx + rw * 0.92} ${ry + depth} ${cx + rw} ${ry} Z`;
	const lvl = ry + depth - (depth - 22) * cam(prog(t, 0, 18, ease.linear));
	const sw = 11 * (1 - prog(t, 12, 6, ease.in));
	const sx = cx + 40;
	const wob = (y: number) => 3 * Math.sin(y / 40 + t * 0.9);
	const stream = Array.from({length: 24}, (_, i) => {
		const y = -300 + (i / 23) * (lvl + 300);
		return `${i ? 'L' : 'M'} ${(sx + wob(y)).toFixed(1)} ${y.toFixed(1)}`;
	}).join(' ');
	const bubbles: React.ReactNode[] = [];
	for (let i = 0; i < 70; i++) {
		const col = i % 5 === 0;
		const x0 = col ? cx + (rand(i, 21) - 0.5) * rw * 0.5 : cx + (rand(i, 22) - 0.5) * rw * 1.6;
		const sp = 2.2 + 3 * rand(i, 23);
		const y = ry + depth + 6 - (((t + rand(i, 24) * 60) * sp) % (depth + 10));
		if (y < lvl + 3) continue;
		const r = 1.6 + 3.2 * rand(i, 25);
		bubbles.push(
			<g key={i}>
				<circle cx={x0 + 3 * Math.sin(y / 12 + i)} cy={y} r={r} fill="#FFF8E6" fillOpacity={0.18} stroke="#FFF8E6" strokeOpacity={0.75} strokeWidth={1.1} />
				<circle cx={x0 + 3 * Math.sin(y / 12 + i) - r * 0.35} cy={y - r * 0.35} r={r * 0.3} fill="#FFFFFF" opacity={0.85} />
			</g>,
		);
	}
	return (
		<Svg>
			<defs>
				<clipPath id="es-bowl">
					<path d={bowl} />
				</clipPath>
				<Blur id="es-pb" s={10} />
				<Blur id="es-ph" s={2.5} />
			</defs>
			<rect width={W} height={H} fill="#140A06" />
			<g filter="url(#es-pb)">
				<Bokeh n={14} seed={31} colors={[WARM, CREAM, GOLD]} rMin={50} rMax={120} o={0.28} dx={t * 0.6} />
			</g>
			<g transform={`translate(0 ${ty.toFixed(1)})`}>
				<Glow x={cx} y={ry + 40} r={rw * 1.3} g="es-warm" o={0.25} />
				{/* stem and foot */}
				<rect x={cx - 8} y={ry + depth} width={16} height={H * 0.42} fill="#FFF1DC" opacity={0.14} />
				<rect x={cx - 3} y={ry + depth} width={4} height={H * 0.42} fill="#FFFFFF" opacity={0.3} />
				<ellipse cx={cx} cy={ry + depth + H * 0.42} rx={rw * 0.62} ry={24} fill="none" stroke="#FFF1DC" strokeOpacity={0.3} strokeWidth={3} />
				{/* glass and wine */}
				<path d={bowl} fill="#FFF1DC" opacity={0.05} />
				<g clipPath="url(#es-bowl)">
					<rect x={cx - rw} y={lvl} width={rw * 2} height={depth + 20} fill="url(#es-champ)" />
					<rect x={cx - rw} y={lvl - 2} width={rw * 2} height={5} fill="#FFF4D6" opacity={0.75} />
					{bubbles}
					{sw > 0.5 ? <ellipse cx={sx} cy={lvl + 2} rx={56} ry={9} fill="#FFFFFF" opacity={0.55 * (sw / 11)} filter="url(#es-ph)" /> : null}
				</g>
				<path d={bowl} fill="none" stroke="#FFF1DC" strokeOpacity={0.4} strokeWidth={3} />
				<ellipse cx={cx} cy={ry} rx={rw} ry={16} fill="none" stroke="#FFF6E6" strokeOpacity={0.7} strokeWidth={3} />
				<path d={`M ${cx - rw * 0.82} ${ry + 18} Q ${cx - rw * 0.7} ${ry + depth * 0.8} ${cx - rw * 0.3} ${ry + depth * 0.98}`} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={6} fill="none" strokeLinecap="round" filter="url(#es-ph)" />
				{/* the pour */}
				{sw > 0.5 ? (
					<g>
						<path d={stream} stroke={GOLD} strokeOpacity={0.35} strokeWidth={sw * 3} fill="none" filter="url(#es-ph)" />
						<path d={stream} stroke="#F8DA90" strokeWidth={sw} fill="none" strokeLinecap="round" />
						<path d={stream} stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={sw * 0.25} fill="none" transform="translate(-2 0)" />
					</g>
				) : null}
			</g>
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- 4 the sparkler

const ShotSparkler: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < S4 || f >= S5) return null;
	const t = f - S4;
	const cx = W * 0.58;
	const cy = H * (v ? 0.46 : 0.45);
	const R = v ? 230 : 210;
	const head = (tau: number) => {
		const th = -1.3 + tau * 0.24;
		return [cx + R * Math.cos(th) + tau * 1.6, cy + R * 0.6 * Math.sin(th) - tau * 0.8];
	};
	const segs: React.ReactNode[] = [];
	const N = 30;
	for (let k = N; k > 0; k--) {
		const a = head(t - k * 0.75);
		const b = head(t - (k - 1) * 0.75);
		const q = 1 - k / N;
		segs.push(<line key={'u' + k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GOLD} strokeOpacity={0.35 * q} strokeWidth={34 * q + 6} strokeLinecap="round" />);
		segs.push(<line key={'c' + k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#FFF1CC" strokeOpacity={Math.pow(q, 1.3)} strokeWidth={9 * q + 1} strokeLinecap="round" />);
	}
	const [hx, hy] = head(t);
	const sparks: React.ReactNode[] = [];
	for (let j = 0; j < 44; j++) {
		const ph = (t + j * 0.37) / 4;
		const gen = Math.floor(ph);
		const age = (ph - gen) * 4;
		const a = rand(j, gen + 50) * Math.PI * 2;
		const L0 = 20 + age * (16 + 14 * rand(j, gen + 51));
		const x1 = hx + Math.cos(a) * L0;
		const y1 = hy + Math.sin(a) * L0 + age * age * 0.8;
		const x2 = x1 + Math.cos(a) * 16;
		const y2 = y1 + Math.sin(a) * 16;
		sparks.push(<line key={j} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FFF6DA" strokeWidth={2.2} strokeLinecap="round" opacity={1 - age / 4} />);
		if (rand(j, gen + 52) > 0.7)
			sparks.push(<line key={'b' + j} x1={x2} y1={y2} x2={x2 + Math.cos(a + 0.9) * 10} y2={y2 + Math.sin(a + 0.9) * 10} stroke="#FFE3A3" strokeWidth={1.6} opacity={1 - age / 4} />);
	}
	return (
		<Svg>
			<defs>
				<Blur id="es-sb" s={5} />
				<Blur id="es-sk" s={9} />
			</defs>
			<rect width={W} height={H} fill="#050305" />
			<g filter="url(#es-sk)">
				<Bokeh n={9} seed={41} colors={[WARM, '#FF8A5C']} rMin={40} rMax={80} o={0.14} />
			</g>
			<Glow x={hx} y={hy} r={460} g="es-warm" o={0.3} />
			<line x1={hx} y1={hy} x2={hx + 380} y2={hy + 760} stroke="#5A4A3A" strokeWidth={5} opacity={0.7} />
			<g filter="url(#es-sb)">{segs.filter((_, i) => i % 2 === 0)}</g>
			<g>{segs.filter((_, i) => i % 2 === 1)}</g>
			{sparks}
			<Glow x={hx} y={hy} r={110} g="es-white" o={0.9} />
			<circle cx={hx} cy={hy} r={9} fill="#FFFFFF" />
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- 5 the watch

const ShotWatch: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < S5 || f >= S6) return null;
	const t = f - S5;
	const s = 1 + 0.08 * cam(t / 20);
	const cx = W * 0.56;
	const cy = H * 0.5;
	const R = v ? 520 : 470;
	const r = cam(prog(t, 3, 12, ease.linear));
	const dialBlur = 9 * (1 - r);
	const reflBlur = 0.5 + 12 * r;
	const sec = 53 + Math.floor((t / 24) * 8) / 8;
	const ang = sec * 6;
	const ticks: React.ReactNode[] = [];
	for (let i = 0; i < 60; i++) {
		const a = (i * 6 * Math.PI) / 180;
		const big = i % 5 === 0;
		const r0 = R - (big ? 120 : 44);
		const r1 = R - (big ? 46 : 24);
		ticks.push(
			<line
				key={i}
				x1={cx + Math.sin(a) * r0}
				y1={cy - Math.cos(a) * r0}
				x2={cx + Math.sin(a) * r1}
				y2={cy - Math.cos(a) * r1}
				stroke={big ? GOLD : CREAM}
				strokeOpacity={big ? 0.95 : 0.5}
				strokeWidth={big ? 16 : 3}
				strokeLinecap={big ? 'butt' : 'round'}
			/>,
		);
	}
	const hand = (deg: number, len: number, w: number, tail: number) => (
		<g transform={`rotate(${deg} ${cx} ${cy})`}>
			<path d={`M ${cx - w / 2} ${cy + tail} L ${cx - w * 0.35} ${cy - len} L ${cx} ${cy - len - w} L ${cx + w * 0.35} ${cy - len} L ${cx + w / 2} ${cy + tail} Z`} fill="#D9B36A" />
			<path d={`M ${cx} ${cy + tail} L ${cx} ${cy - len - w} L ${cx + w * 0.35} ${cy - len} L ${cx + w / 2} ${cy + tail} Z`} fill="#8A6630" opacity={0.8} />
		</g>
	);
	return (
		<Svg>
			<defs>
				<radialGradient id="es-dial" cx="0.42" cy="0.38">
					<stop offset="0" stopColor="#2E2A26" />
					<stop offset="1" stopColor="#0C0B0A" />
				</radialGradient>
				<Blur id="es-wd" s={dialBlur} />
				<Blur id="es-wr" s={reflBlur} />
			</defs>
			<rect width={W} height={H} fill="#080707" />
			<g transform={`translate(${cx} ${cy}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy})`}>
				<g filter="url(#es-wd)">
					<circle cx={cx} cy={cy} r={R + 34} fill="none" stroke="#A47C42" strokeWidth={52} />
					<path d={`M ${cx - (R + 34) * 0.86} ${cy - (R + 34) * 0.5} A ${R + 34} ${R + 34} 0 0 1 ${cx + (R + 34) * 0.2} ${cy - (R + 34) * 0.98}`} fill="none" stroke="#FFE7B8" strokeOpacity={0.55} strokeWidth={10} />
					<circle cx={cx} cy={cy} r={R + 4} fill="url(#es-dial)" />
					{Array.from({length: 90}, (_, i) => {
						const a = (i * 4 * Math.PI) / 180;
						return <line key={i} x1={cx} y1={cy} x2={cx + Math.sin(a) * R} y2={cy - Math.cos(a) * R} stroke="#FFFFFF" strokeOpacity={0.025 + 0.03 * Math.abs(Math.sin(a * 2 + 0.6))} strokeWidth={6} />;
					})}
					{ticks}
					{hand(359.97, R * 0.5, 30, 50)}
					{hand(359.4, R * 0.78, 20, 60)}
					<g transform={`rotate(${ang} ${cx} ${cy})`}>
						<line x1={cx} y1={cy + R * 0.2} x2={cx} y2={cy - R * 0.9} stroke="#F2C25B" strokeWidth={5} strokeLinecap="round" />
						<circle cx={cx} cy={cy + R * 0.16} r={14} fill="#F2C25B" />
					</g>
					<circle cx={cx} cy={cy} r={16} fill="#E8C47E" />
					<circle cx={cx} cy={cy} r={6} fill="#5A4220" />
				</g>
				{/* the crystal's reflection: sharp first, then the focus pulls through it to the hand */}
				<g filter="url(#es-wr)" opacity={0.95 - 0.55 * r}>
					<path d={`M ${cx - R * 0.95} ${cy - R * 0.15} Q ${cx - R * 0.7} ${cy - R * 0.85} ${cx + R * 0.1} ${cy - R * 0.98} Q ${cx - R * 0.55} ${cy - R * 0.7} ${cx - R * 0.95} ${cy - R * 0.15} Z`} fill="#FFFFFF" opacity={0.2} />
					<rect x={cx + R * 0.18} y={cy - R * 0.62} width={R * 0.3} height={R * 0.42} fill="#FFF3DE" opacity={0.16} transform={`skewX(-12)`} />
					<line x1={cx - R * 0.9} y1={cy - R * 0.1} x2={cx - R * 0.2} y2={cy - R * 0.92} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={3} />
				</g>
			</g>
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- 6 rain and city

const ShotRain: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H} = useStage();
	if (f < S6 || f >= S7) return null;
	const t = f - S6;
	const drops: React.ReactNode[] = [];
	for (let i = 0; i < 150; i++) {
		const r = 2 + 8 * Math.pow(rand(i, 61), 2);
		let x = rand(i, 62) * W;
		let y = rand(i, 63) * H;
		let tail: React.ReactNode = null;
		if (i < 5) {
			const start = rand(i, 64) * 10;
			const dt = Math.max(0, t - start);
			const dy = 0.5 * dt * dt;
			tail = <line x1={x} y1={y} x2={x + 2} y2={y + dy} stroke="#D8DEFF" strokeOpacity={0.18} strokeWidth={r * 0.9} strokeLinecap="round" />;
			y += dy;
			x += 2;
		}
		drops.push(
			<g key={i}>
				{tail}
				<circle cx={x} cy={y} r={r} fill="#10131F" fillOpacity={0.45} stroke="#FFE3B8" strokeOpacity={0.3} strokeWidth={1} />
				<circle cx={x - r * 0.3} cy={y - r * 0.32} r={r * 0.28} fill="#FFFFFF" opacity={0.75} />
				<path d={`M ${x - r * 0.6} ${y + r * 0.45} Q ${x} ${y + r * 0.9} ${x + r * 0.6} ${y + r * 0.45}`} stroke="#FFC27A" strokeOpacity={0.45} strokeWidth={1.2} fill="none" />
			</g>,
		);
	}
	return (
		<Svg>
			<defs>
				<linearGradient id="es-rainbg" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#090C1C" />
					<stop offset="1" stopColor="#1A111C" />
				</linearGradient>
				<Blur id="es-rb" s={3} />
			</defs>
			<rect width={W} height={H} fill="url(#es-rainbg)" />
			<g filter="url(#es-rb)">
				<Bokeh n={22} seed={71} colors={[WARM, CREAM, '#FF7A5C', '#9FB8FF']} rMin={60} rMax={130} o={0.22} dx={-t * 5} />
				<Bokeh n={30} seed={72} colors={[WARM, CREAM, GOLD, '#FFFFFF', '#FF7A5C']} rMin={22} rMax={55} o={0.42} dx={-t * 8} />
			</g>
			{drops}
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- 7 snow in the lamp

const ShotLamp: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < S7 || f >= S8) return null;
	const lx = W * 0.6;
	const ly = H * (v ? 0.1 : 0.09);
	const spread = W * 0.46;
	const flakes: React.ReactNode[] = [];
	for (let i = 0; i < 170; i++) {
		const d = i % 4;
		const r = [2.2, 3.4, 5.2, 11][d];
		const sp = [1.0, 1.5, 2.2, 3.2][d];
		const y = ((rand(i, 81) * (H + 40) + f * sp) % (H + 40)) - 20;
		const x = rand(i, 82) * W + Math.sin(f / (34 + d * 9) + rand(i, 83) * 6.28) * (8 + d * 6);
		if (y < ly) continue;
		const hw = 34 + ((y - ly) / (H - ly)) * spread;
		const dist = Math.abs(x - lx) / hw;
		const inside = Math.max(0, Math.min(1, (1.08 - dist) / 0.35));
		const fall = 1 - 0.45 * ((y - ly) / H);
		const o = 0.05 + 0.92 * inside * fall;
		flakes.push(d === 3 ? <Glow key={i} x={x} y={y} r={r * 2.2} g="es-cream" o={o * 0.7} /> : <circle key={i} cx={x} cy={y} r={r} fill="#FFF3DE" opacity={o} />);
	}
	return (
		<Svg>
			<defs>
				<linearGradient id="es-beam" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#FFD9A0" stopOpacity={0.42} />
					<stop offset="1" stopColor="#FFD9A0" stopOpacity={0.05} />
				</linearGradient>
				<Blur id="es-lb" s={14} />
			</defs>
			<rect width={W} height={H} fill="#06070D" />
			<polygon points={`${lx - 34},${ly + 18} ${lx + 34},${ly + 18} ${lx + spread},${H} ${lx - spread},${H}`} fill="url(#es-beam)" filter="url(#es-lb)" />
			<ellipse cx={lx} cy={H * 0.99} rx={spread * 1.05} ry={90} fill="#FFD9A0" opacity={0.16} filter="url(#es-lb)" />
			<rect x={lx - 4} y={-10} width={8} height={ly - 18} fill="#1A1A20" />
			<path d={`M ${lx - 46} ${ly + 14} L ${lx - 24} ${ly - 22} L ${lx + 24} ${ly - 22} L ${lx + 46} ${ly + 14} Z`} fill="#15151B" />
			<Glow x={lx} y={ly + 16} r={170} g="es-cream" o={0.85} />
			<ellipse cx={lx} cy={ly + 16} rx={40} ry={8} fill="#FFF6E2" />
			{flakes}
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- 8 the candle

const ShotCandle: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < S8 || f >= S9) return null;
	const t = f - S8;
	const g = t - 2;
	const lean = g <= 0 ? 0 : 46 * (g / 4) * Math.exp(1 - g / 4) - 12 * Math.exp(-Math.pow((g - 13) / 3.5, 2));
	const cx = W * 0.5;
	const top = H * (v ? 0.6 : 0.6);
	const flick = 1 - 0.25 * Math.max(0, lean) / 46;
	return (
		<Svg>
			<defs>
				<linearGradient id="es-wax" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#2E1E12" />
					<stop offset="0.45" stopColor="#E8CFA6" />
					<stop offset="0.7" stopColor="#C9A57A" />
					<stop offset="1" stopColor="#4A3220" />
				</linearGradient>
				<Blur id="es-cb" s={12} />
			</defs>
			<rect width={W} height={H} fill="#0B0604" />
			<g filter="url(#es-cb)">
				<Bokeh n={10} seed={91} colors={[WARM, GOLD]} rMin={50} rMax={110} o={0.2 * flick} />
			</g>
			<Glow x={cx + lean * 0.6} y={top - 80} r={H * 0.55 * flick} g="es-warm" o={0.4} />
			<rect x={cx - 120} y={top} width={240} height={H} fill="url(#es-wax)" />
			<ellipse cx={cx} cy={top} rx={120} ry={22} fill="#F3DDB6" />
			<ellipse cx={cx} cy={top + 2} rx={70} ry={11} fill="#FFC46A" opacity={0.55 * flick} />
			<path d={`M ${cx} ${top} Q ${cx - 2} ${top - 14} ${cx + 3} ${top - 26}`} stroke="#1A0E08" strokeWidth={5} fill="none" strokeLinecap="round" />
			<Flame id="es-cf" x={cx + 3} y={top - 18} h={150 * flick} w={30} lean={lean} f={f} />
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- 9 the hourglass

const ShotHourglass: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < S9 || f >= S10) return null;
	const t = f - S9;
	const p = t / (S10 - S9);
	const s = 1 + 0.05 * cam(p);
	const cx = W * 0.66;
	const cy = H * 0.5;
	const hh = H * (v ? 0.27 : 0.31);
	const bw = W * (v ? 0.25 : 0.24);
	const top = cy - hh + 22;
	const bot = cy + hh - 22;
	const bulb = `M ${cx - bw} ${top} C ${cx - bw} ${cy - hh * 0.25} ${cx - 18} ${cy - 46} ${cx - 9} ${cy} C ${cx - 18} ${cy + 46} ${cx - bw} ${cy + hh * 0.25} ${cx - bw} ${bot} L ${cx + bw} ${bot} C ${cx + bw} ${cy + hh * 0.25} ${cx + 18} ${cy + 46} ${cx + 9} ${cy} C ${cx + 18} ${cy - 46} ${cx + bw} ${cy - hh * 0.25} ${cx + bw} ${top} Z`;
	const st = cy - hh * 0.42 + hh * 0.06 * p;
	const sandTop = `M ${cx - bw} ${st} L ${cx - 46} ${st} Q ${cx} ${st + 70} ${cx + 46} ${st} L ${cx + bw} ${st} L ${cx + bw} ${cy + 2} L ${cx - bw} ${cy + 2} Z`;
	const mh = hh * (0.3 + 0.05 * p);
	const base = bot - 30;
	const mound = `M ${cx - bw} ${bot} L ${cx - bw} ${base} Q ${cx} ${base - mh * 2} ${cx + bw} ${base} L ${cx + bw} ${bot} Z`;
	const peak = base - mh;
	const grains = Array.from({length: 46}, (_, k) => {
		const y = cy + ((t * 2.2 + k * 13.7) % (peak - cy));
		return <circle key={k} cx={cx + (rand(k, 161) - 0.5) * 5} cy={y} r={1.6 + rand(k, 162) * 1.4} fill="#FFE1A6" opacity={0.85} />;
	});
	const cap = (y: number) => (
		<g>
			<rect x={cx - bw - 60} y={y - 22} width={bw * 2 + 120} height={44} rx={10} fill="#2A180D" />
			<rect x={cx - bw - 60} y={y - 22} width={bw * 2 + 120} height={6} rx={3} fill="#FFC98A" opacity={0.45} />
		</g>
	);
	return (
		<Svg>
			<defs>
				<clipPath id="es-hg">
					<path d={bulb} />
				</clipPath>
				<linearGradient id="es-sand" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#8A5A26" />
					<stop offset="0.5" stopColor="#E3B064" />
					<stop offset="1" stopColor="#9A6A30" />
				</linearGradient>
				<Blur id="es-hb" s={14} />
				<Blur id="es-hh" s={3} />
			</defs>
			<rect width={W} height={H} fill="#0C0705" />
			<g filter="url(#es-hb)">
				<Bokeh n={12} seed={101} colors={[WARM, CREAM, GOLD]} rMin={50} rMax={120} o={0.22} />
			</g>
			<Glow x={cx + 120} y={cy - 60} r={H * 0.55} g="es-warm" o={0.45} />
			<g transform={`translate(${cx} ${cy}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy})`}>
				{/* posts behind the glass */}
				{[-1, 1].map((sd) => (
					<rect key={sd} x={cx + sd * (bw + 34) - 8} y={cy - hh} width={16} height={hh * 2} rx={6} fill="#24150B" />
				))}
				<path d={bulb} fill="#FFF1DC" opacity={0.05} />
				<g clipPath="url(#es-hg)">
					<path d={sandTop} fill="url(#es-sand)" />
					<path d={mound} fill="url(#es-sand)" />
					<line x1={cx} y1={cy} x2={cx} y2={peak} stroke="#E8BC74" strokeWidth={3} opacity={0.9} />
					{grains}
				</g>
				<path d={bulb} fill="none" stroke="#FFF1DC" strokeOpacity={0.45} strokeWidth={3} />
				<path d={`M ${cx - bw + 18} ${top + 30} C ${cx - bw + 18} ${cy - hh * 0.3} ${cx - 40} ${cy - 70} ${cx - 22} ${cy - 30}`} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={6} fill="none" strokeLinecap="round" filter="url(#es-hh)" />
				<path d={`M ${cx + bw - 22} ${bot - 40} C ${cx + bw - 22} ${cy + hh * 0.35} ${cx + 50} ${cy + 80} ${cx + 26} ${cy + 36}`} stroke="#FFD9A0" strokeOpacity={0.4} strokeWidth={5} fill="none" strokeLinecap="round" filter="url(#es-hh)" />
				{/* a dry rasp of light where the sand pours through the neck */}
				<Glow x={cx} y={cy + 6} r={40} g="es-cream" o={0.6} />
				{cap(cy - hh)}
				{cap(cy + hh)}
			</g>
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- 10 the drop

const ShotDrop: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < S10 || f >= S11) return null;
	const t = f - S10;
	const cx = W * 0.46;
	const tipY = H * (v ? 0.36 : 0.38);
	const iw = 170;
	const REL = 15;
	const r = t < REL ? 16 + 40 * cam(t / REL) : 56;
	const fall = t < REL ? 0 : 0.9 * Math.pow(t - REL, 2) + 4 * (t - REL);
	const dy = tipY + r * 0.95 + fall;
	const stretch = t < REL ? 1 + 0.18 * (t / REL) : 1 + 0.18 * Math.exp(-(t - REL) / 3) * Math.cos((t - REL) / 1.4);
	const r2 = t < REL + 2 ? 0 : Math.min(24, (t - REL - 2) * 2);
	const drop = (x: number, y: number, rr: number, sy: number, key: string) => (
		<g key={key} transform={`translate(${x} ${y}) scale(${(1 / Math.sqrt(sy)).toFixed(3)} ${sy.toFixed(3)})`}>
			<circle r={rr} fill="url(#es-dropfill)" />
			<circle r={rr} fill="none" stroke="#FFF3DE" strokeOpacity={0.55} strokeWidth={1.4} />
			{[0, 1, 2, 3].map((k) => (
				<circle key={k} cx={(rand(k, 171) - 0.5) * rr * 0.9} cy={rr * (0.15 + 0.4 * rand(k, 172))} r={rr * (0.08 + 0.1 * rand(k, 173))} fill={k % 2 ? GOLD : CREAM} opacity={0.8} />
			))}
			<circle cx={-rr * 0.38} cy={-rr * 0.42} r={rr * 0.2} fill="#FFFFFF" opacity={0.95} />
			<ellipse cx={rr * 0.1} cy={rr * 0.72} rx={rr * 0.4} ry={rr * 0.14} fill="#FFE3A3" opacity={0.7} />
		</g>
	);
	return (
		<Svg>
			<defs>
				<linearGradient id="es-ice" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#FFFFFF" stopOpacity={0.1} />
					<stop offset="0.35" stopColor="#FFF4E2" stopOpacity={0.55} />
					<stop offset="0.6" stopColor="#FFFFFF" stopOpacity={0.15} />
					<stop offset="1" stopColor="#FFD9A0" stopOpacity={0.4} />
				</linearGradient>
				<radialGradient id="es-dropfill" cx="0.45" cy="0.4">
					<stop offset="0" stopColor="#1A1008" stopOpacity={0.15} />
					<stop offset="0.8" stopColor="#3A2410" stopOpacity={0.35} />
					<stop offset="1" stopColor="#FFE9C2" stopOpacity={0.7} />
				</radialGradient>
				<Blur id="es-db" s={14} />
				<Blur id="es-dh" s={2} />
			</defs>
			<rect width={W} height={H} fill="#0D0806" />
			<g filter="url(#es-db)">
				<Bokeh n={26} seed={181} colors={[WARM, CREAM, GOLD, '#FF8A5C']} rMin={30} rMax={90} o={0.32} dx={t * 0.8} />
			</g>
			{/* the eave and its icicle, catching the party light behind */}
			<rect x={0} y={-10} width={W} height={H * 0.06 + 10} fill="#120B08" />
			<rect x={0} y={H * 0.06 - 8} width={W} height={10} fill="#FFF1DC" opacity={0.25} />
			<path d={`M ${cx - iw} ${H * 0.06} Q ${cx - iw * 0.4} ${(H * 0.06 + tipY) / 2} ${cx - 4} ${tipY - 6} Q ${cx} ${tipY + 4} ${cx + 4} ${tipY - 6} Q ${cx + iw * 0.5} ${(H * 0.06 + tipY) / 2} ${cx + iw} ${H * 0.06} Z`} fill="url(#es-ice)" />
			<path d={`M ${cx - iw * 0.55} ${H * 0.07} Q ${cx - iw * 0.2} ${(H * 0.06 + tipY) / 2} ${cx - 3} ${tipY - 20}`} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={4} fill="none" filter="url(#es-dh)" />
			{[0.3, 0.55].map((k, i) => (
				<path key={i} d={`M ${cx - iw * (1 - k) * 0.9} ${H * 0.06 + (tipY - H * 0.06) * k} q ${iw * (1 - k)} 10 ${iw * (1 - k) * 1.8} 0`} stroke="#FFF4E2" strokeOpacity={0.3} strokeWidth={2} fill="none" />
			))}
			{t < REL ? <path d={`M ${cx - 6} ${tipY - 4} Q ${cx - r * 0.5} ${tipY + r * 0.2} ${cx} ${dy}`} stroke="#FFF4E2" strokeOpacity={0.3} strokeWidth={2} fill="none" /> : null}
			{r2 > 0 ? drop(cx, tipY + r2 * 0.9, r2, 1, 'd2') : null}
			{dy < H + 40 ? drop(cx, dy, r, stretch, 'd1') : null}
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- 11 frost on the window

type Seg = {x1: number; y1: number; x2: number; y2: number; d: number; b: number; len: number};
const frost = (W: number, H: number) => {
	const segs: Seg[] = [];
	const SPEED = 30; // px per frame
	const grow = (x: number, y: number, a: number, len: number, d: number, b: number, sd: number) => {
		const x2 = x + Math.cos(a) * len;
		const y2 = y + Math.sin(a) * len;
		segs.push({x1: x, y1: y, x2, y2, d, b, len});
		if (d >= 3) return;
		const kids = d === 0 ? 7 : 4;
		for (let k = 1; k <= kids; k++) {
			const at = (k / (kids + 1)) * len;
			const side = k % 2 ? 1 : -1;
			grow(x + Math.cos(a) * at, y + Math.sin(a) * at, a + side * (Math.PI / 3) * (0.85 + 0.3 * rand(k, sd)), len * (0.36 + 0.14 * rand(k, sd + 1)) * (1 - at / len * 0.5), d + 1, b + at / SPEED + 1, sd * 3 + k);
		}
	};
	const seeds: [number, number, number, number][] = [
		[0, 0, 0.75, 1.1],
		[W, 0, Math.PI - 0.8, 1.0],
		[0, H, -0.7, 1.15],
		[W, H, Math.PI + 0.75, 1.05],
		[0, H * 0.45, 0.1, 0.7],
		[W, H * 0.6, Math.PI - 0.15, 0.75],
	];
	seeds.forEach(([x, y, a, s], i) => grow(x, y, a, Math.min(W, H) * 0.46 * s, 0, i * 1.5, 7 + i));
	return {segs, SPEED};
};

const ShotFrost: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < S11 || f >= BLACK) return null;
	const t = f - S11 + 10;
	const {segs, SPEED} = frost(W, H);
	const lines = segs.map((sg, i) => {
		const q = Math.max(0, Math.min(1, ((t - sg.b) * SPEED) / sg.len));
		if (q <= 0) return null;
		const x2 = sg.x1 + (sg.x2 - sg.x1) * q;
		const y2 = sg.y1 + (sg.y2 - sg.y1) * q;
		return <line key={i} x1={sg.x1} y1={sg.y1} x2={x2} y2={y2} stroke="#E2E8FF" strokeOpacity={0.75 - sg.d * 0.12} strokeWidth={4 - sg.d * 0.9} strokeLinecap="round" />;
	});
	return (
		<Svg>
			<defs>
				<radialGradient id="es-night" cx="0.6" cy="0.32" r="0.8">
					<stop offset="0" stopColor="#3A3C8A" />
					<stop offset="0.5" stopColor="#15163F" />
					<stop offset="1" stopColor="#06061A" />
				</radialGradient>
				<Blur id="es-fg" s={6} />
				<Blur id="es-fm" s={30} />
			</defs>
			<rect width={W} height={H} fill="url(#es-night)" />
			<circle cx={W * 0.62} cy={H * (v ? 0.3 : 0.28)} r={90} fill="#E6E9FF" opacity={0.28} filter="url(#es-fm)" />
			<Glow x={W * 0.62} y={H * (v ? 0.3 : 0.28)} r={520} g="es-cool" o={0.22} />
			<g filter="url(#es-fg)" opacity={0.7}>
				{lines}
			</g>
			<g>{lines}</g>
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- fireworks

type Burst = {t: number; x: number; y: number; R: number; c: string; n?: number};
const MID_BURSTS: Burst[] = [
	{t: MID - 6, x: 0.3, y: 0.26, R: 250, c: GOLD},
	{t: MID + 6, x: 0.72, y: 0.2, R: 230, c: G1},
	{t: MID + 28, x: 0.5, y: 0.3, R: 300, c: G3},
	{t: MID + 52, x: 0.2, y: 0.18, R: 220, c: GOLD},
	{t: MID + 70, x: 0.8, y: 0.28, R: 260, c: G2},
	{t: MID + 86, x: 0.44, y: 0.16, R: 280, c: GOLD},
	{t: MID + 102, x: 0.64, y: 0.34, R: 210, c: G1},
];

const BurstG: React.FC<{b: Burst; f: number; ox?: number; oy?: number; sy?: number}> = ({b, f, ox = 0, oy = 0}) => {
	const {W, H} = useStage();
	const age = f - b.t;
	const cx = ox + b.x * W;
	const cy = oy + b.y * H;
	if (age < -10 || age > 46) return null;
	if (age < 0) {
		const p = (age + 10) / 10;
		const y = lerp(H * 0.8, cy, expoOut(p));
		return <line x1={cx} y1={y + 40} x2={cx} y2={y} stroke={CREAM} strokeOpacity={0.7} strokeWidth={3} strokeLinecap="round" />;
	}
	const n = b.n ?? 44;
	const o = 1 - age / 46;
	const pos = (a: number, k: number) => {
		const ang = (k / n) * Math.PI * 2 + rand(k, b.t) * 0.12;
		const r = b.R * expoOut(Math.max(0, a) / 20) * (0.85 + 0.15 * rand(k, b.t + 1));
		return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r + 0.09 * a * a];
	};
	return (
		<g>
			{age < 8 ? <Glow x={cx} y={cy} r={b.R * 0.9} g="es-white" o={0.6 * (1 - age / 8)} /> : null}
			<Glow x={cx} y={cy} r={b.R * 1.4} g={b.c === GOLD ? 'es-gold' : b.c === G1 ? 'es-violet' : b.c === G2 ? 'es-blue' : 'es-cyan'} o={0.25 * o} />
			{Array.from({length: n}, (_, k) => {
				const [x1, y1] = pos(age - 4, k);
				const [x2, y2] = pos(age, k);
				return (
					<g key={k}>
						<line x1={x1} y1={y1} x2={x2} y2={y2} stroke={b.c} strokeOpacity={0.85 * o} strokeWidth={4} strokeLinecap="round" />
						<circle cx={x2} cy={y2} r={3.2} fill="#FFF8E6" opacity={o} />
					</g>
				);
			})}
		</g>
	);
};

const Skyline: React.FC<{base: number; seed: number; h?: number}> = ({base, seed, h = 1}) => {
	const {W} = useStage();
	const els: React.ReactNode[] = [];
	let x = -20;
	let i = 0;
	while (x < W + 20) {
		const w = 50 + 90 * rand(i, seed);
		const bh = (60 + 260 * Math.pow(rand(i, seed + 1), 1.4)) * h;
		els.push(<rect key={'b' + i} x={x} y={base - bh} width={w + 1} height={bh + 400} fill="#06061A" />);
		for (let k = 0; k < 6; k++) {
			if (rand(i * 7 + k, seed + 2) > 0.45) continue;
			const wx = x + 8 + rand(i * 7 + k, seed + 3) * (w - 20);
			const wy = base - bh + 14 + rand(i * 7 + k, seed + 4) * (bh - 24);
			els.push(<rect key={'w' + i + '-' + k} x={wx} y={wy} width={6} height={8} fill={rand(i * 7 + k, seed + 5) > 0.3 ? '#FFC879' : '#AFC4FF'} opacity={0.8} />);
		}
		x += w;
		i++;
	}
	return <g>{els}</g>;
};

// ------------------------------------------------------------------------------------------------- 12 midnight

const ShotMidnight: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < MID || f >= S13) return null;
	const t = f - MID;
	const r = cam(prog(t, 22, 30, ease.linear));
	const bgBlur = 16 * (1 - r);
	const gBlur = 0.5 + 22 * r;
	const gx = W * 0.5;
	const rimY = H * (v ? 0.36 : 0.32);
	const lvl = rimY + 60;
	const gs = 1 + 0.3 * r;
	const flute = `M ${gx - 120} ${rimY} C ${gx - 116} ${rimY + 260} ${gx - 60} ${rimY + 540} ${gx - 24} ${rimY + 640} L ${gx + 24} ${rimY + 640} C ${gx + 60} ${rimY + 540} ${gx + 116} ${rimY + 260} ${gx + 120} ${rimY} Z`;
	return (
		<Svg style={{opacity: prog(t, 0, 6, ease.linear)}}>
			<defs>
				<linearGradient id="es-midsky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#07081C" />
					<stop offset="0.75" stopColor="#1A1442" />
					<stop offset="1" stopColor="#2A1E52" />
				</linearGradient>
				<clipPath id="es-flute">
					<path d={flute} />
				</clipPath>
				<Blur id="es-mb" s={bgBlur} />
				<Blur id="es-mg" s={gBlur} />
			</defs>
			<rect width={W} height={H} fill="url(#es-midsky)" />
			<g filter="url(#es-mb)">
				{MID_BURSTS.map((b, i) => (
					<BurstG key={i} b={b} f={f} />
				))}
				<Skyline base={H * 0.86} seed={7} />
			</g>
			<g filter="url(#es-mg)" opacity={1 - 0.92 * r} transform={`translate(${gx} ${rimY + 300}) scale(${gs.toFixed(4)}) translate(${-gx} ${-(rimY + 300)})`}>
				<path d={flute} fill="#0A0A1E" opacity={0.55} />
				<g clipPath="url(#es-flute)">
					<rect x={gx - 130} y={lvl} width={260} height={700} fill="url(#es-champ)" opacity={0.75} />
					{/* the burst, upside-down and small in the wine */}
					<g transform={`translate(${gx} ${lvl + 210}) scale(0.32 -0.32) translate(${-W * 0.5} ${-H * 0.26})`} opacity={0.95}>
						{MID_BURSTS.slice(0, 3).map((b, i) => (
							<BurstG key={i} b={{...b, x: 0.5 + (b.x - 0.5) * 0.6}} f={f} />
						))}
					</g>
					{Array.from({length: 22}, (_, k) => {
						const by = rimY + 640 - ((t * (2.5 + (k % 4)) + k * 41) % 580);
						return by > lvl ? <circle key={k} cx={gx + ((k % 5) - 2) * 14 + Math.sin(by / 20) * 3} cy={by} r={2.4} fill="#FFF8E6" opacity={0.8} /> : null;
					})}
					<rect x={gx - 130} y={lvl - 2} width={260} height={4} fill="#FFF4D6" opacity={0.8} />
				</g>
				<path d={flute} fill="none" stroke="#FFF1DC" strokeOpacity={0.5} strokeWidth={3} />
				<ellipse cx={gx} cy={rimY} rx={120} ry={16} fill="none" stroke="#FFF6E6" strokeOpacity={0.85} strokeWidth={3} />
				<path d={`M ${gx - 96} ${rimY + 30} C ${gx - 90} ${rimY + 240} ${gx - 52} ${rimY + 480} ${gx - 22} ${rimY + 600}`} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={6} fill="none" />
				<rect x={gx - 7} y={rimY + 640} width={14} height={H} fill="#FFF1DC" opacity={0.2} />
			</g>
		</Svg>
	);
};

const Year: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < MID) return null;
	return <Num n="2027" at={MID} to={S13} x={W * 0.5} y={H * (v ? 0.18 : 0.15)} size={v ? 270 : 240} out={8} push={0.06} />;
};

// ------------------------------------------------------------------------------------------------- 13 golden rain over water

const WILLOWS = [
	{t: S13 - 26, x: 0.3, y: 0.12},
	{t: S13 - 10, x: 0.7, y: 0.06},
	{t: S13 + 12, x: 0.5, y: 0.18},
	{t: S13 + 36, x: 0.2, y: 0.08},
	{t: S13 + 56, x: 0.78, y: 0.14},
];

const Willow: React.FC<{b: (typeof WILLOWS)[number]; f: number; hz: number}> = ({b, f, hz}) => {
	const {W, H} = useStage();
	const age = f - b.t;
	if (age < 0 || age > 130) return null;
	const cx = b.x * W;
	const cy = hz - H * (0.5 - b.y);
	const life = 1 - age / 130;
	const n = 34;
	const pos = (tau: number, k: number) => {
		const a = (k / n) * Math.PI * 2 + rand(k, b.t) * 0.2;
		const v0 = 11 + 4 * rand(k, b.t + 1);
		const ts = Math.max(0, tau) * 0.5; // slow motion
		const d = v0 * 10 * (1 - Math.exp(-ts / 10));
		return [cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8 + 0.05 * ts * ts];
	};
	const els: React.ReactNode[] = [];
	for (let k = 0; k < n; k++) {
		const pts: string[] = [];
		for (let j = 0; j <= 16; j++) {
			const [x, y] = pos(age - j * 2.4, k);
			pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
		}
		els.push(<polyline key={k} points={pts.join(' ')} fill="none" stroke={GOLD} strokeOpacity={0.55 * life} strokeWidth={3} strokeLinecap="round" />);
		const [hx, hy] = pos(age, k);
		els.push(<circle key={'h' + k} cx={hx} cy={hy} r={3} fill="#FFE9B0" opacity={life} />);
	}
	return (
		<g>
			<Glow x={cx} y={cy + 40} r={260} g="es-gold" o={0.35 * life} />
			{els}
		</g>
	);
};

const ShotRain2: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < S13 || f >= S14) return null;
	const t = f - S13;
	const hz = H * lerp(v ? 0.58 : 0.6, v ? 0.4 : 0.42, cam(t / 64));
	const sky = (
		<g>
			<rect x={0} y={-H} width={W} height={hz + H} fill="url(#es-rsky)" />
			{Array.from({length: 40}, (_, i) => (
				<circle key={i} cx={rand(i, 131) * W} cy={hz - rand(i, 132) * H * 0.9} r={1.2 + rand(i, 133) * 1.4} fill="#FFFFFF" opacity={0.25 + 0.35 * rand(i, 134)} />
			))}
			{WILLOWS.map((b, i) => (
				<Willow key={i} b={b} f={f} hz={hz} />
			))}
			<Skyline base={hz} seed={19} h={0.35} />
		</g>
	);
	return (
		<Svg>
			<defs>
				<linearGradient id="es-rsky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#05061A" />
					<stop offset="1" stopColor="#1C1640" />
				</linearGradient>
				<linearGradient id="es-water" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#0E0D26" />
					<stop offset="1" stopColor="#04040C" />
				</linearGradient>
				<clipPath id="es-wclip">
					<rect x={0} y={hz} width={W} height={H} />
				</clipPath>
				<Blur id="es-wb" s={5} />
			</defs>
			{sky}
			<rect x={0} y={hz} width={W} height={H} fill="url(#es-water)" />
			<g clipPath="url(#es-wclip)">
				<g transform={`translate(0 ${2 * hz}) scale(1 -1)`} filter="url(#es-wb)" opacity={0.5}>
					{sky}
				</g>
				{Array.from({length: 46}, (_, i) => {
					const y = hz + 6 + Math.pow(rand(i, 141), 1.6) * (H - hz);
					const x = rand(i, 142) * W + Math.sin(f / 9 + i) * 10;
					const w = 30 + 120 * rand(i, 143) * (1 + (y - hz) / 300);
					return <line key={i} x1={x} y1={y} x2={x + w} y2={y} stroke={GOLD} strokeOpacity={0.12 + 0.12 * rand(i, 144)} strokeWidth={2} />;
				})}
			</g>
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- 14 three trails, the mark

const MARK_BARS = [
	[[404, 62], [686, 225], [576, 289], [294, 126]],
	[[232, 162], [515, 325], [404, 389], [121, 226]],
	[[88, 282], [515, 528], [404, 592], [88, 410]],
	[[88, 482], [515, 728], [404, 792], [88, 610]],
	[[720, 282], [720, 410], [576, 493], [465, 429]],
	[[720, 482], [720, 610], [576, 693], [465, 629]],
];
const LAYERS = [
	{bars: [0, 1], y: 226},
	{bars: [2, 4], y: 437},
	{bars: [3, 5], y: 637},
];
const MC = [404, 427];

const IMPACT = [S14 + 14, S14 + 11, S14 + 8]; // per layer, top/middle/bottom: the bottom layer lands first
const LOCKED = S14 + 25;
const SIGN = LOCKED + 8;

/** Hard spring for the bars: out of the line to 108% in 4 frames, settled by 12. */
const snap = (t: number) => (t <= 0 ? 0 : t >= 12 ? 1 : 1 - Math.exp(-t / 1.6) * Math.cos(t / 1.3));

const ShotMark: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	if (f < S14) return null;
	const t = f - S14;
	const size = v ? 360 : 320;
	const sc = size / 672;
	const mcy = H * (v ? 0.42 : 0.4);
	const toAbs = (x: number, y: number) => [W / 2 + (x - MC[0]) * sc, mcy + (y - MC[1]) * sc];
	const xs = [W / 2 - 84, W / 2 + 6, W / 2 + 96];
	let sx = 0;
	let sy = 0;
	IMPACT.forEach((I, k) => {
		if (f < I) return;
		const a = f - I;
		const amp = [5, 6, 8][k] * Math.exp(-a / 2.2);
		sy += amp * Math.sin(a * 2.4);
		sx += amp * 0.4 * Math.cos(a * 3.1);
	});
	const drift = 1 + 0.03 * prog(f, LOCKED, DURATION_ES20 - LOCKED, ease.linear);
	const lk = f - LOCKED;
	const embers = Array.from({length: 26}, (_, i) => {
		const y = (rand(i, 151) * H + f * (0.6 + rand(i, 152))) % H;
		return <circle key={i} cx={rand(i, 153) * W + Math.sin(f / 20 + i) * 8} cy={y} r={1.6 + rand(i, 154) * 1.6} fill={GOLD} opacity={0.18 + 0.25 * rand(i, 155)} />;
	});
	return (
		<Svg>
			<defs>
				<radialGradient id="es-msky" cx="0.5" cy="0.42" r="0.75">
					<stop offset="0" stopColor="#1A1540" />
					<stop offset="1" stopColor="#05061A" />
				</radialGradient>
				<linearGradient id="es-mark" gradientUnits="userSpaceOnUse" x1="88" y1="0" x2="720" y2="0">
					<stop offset="0" stopColor={MARK_GRADIENT[0]} />
					<stop offset="1" stopColor={MARK_GRADIENT[1]} />
				</linearGradient>
				<linearGradient id="es-sweep" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
					<stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.75} />
					<stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
				</linearGradient>
				<clipPath id="es-markclip">
					{MARK_BARS.map((pts, i) => (
						<polygon key={i} points={pts.map((p) => p.join(',')).join(' ')} />
					))}
				</clipPath>
				<Blur id="es-tb" s={9} />
			</defs>
			<rect width={W} height={H} fill="url(#es-msky)" />
			{embers}
			<g transform={`translate(${sx.toFixed(2)} ${sy.toFixed(2)}) translate(${W / 2} ${mcy}) scale(${drift.toFixed(4)}) translate(${-W / 2} ${-mcy})`}>
				{lk >= 0 ? <Glow x={W / 2} y={mcy} r={size * (1.2 + 0.3 * expoOut(lk / 10))} g="es-violet" o={0.32 + 0.3 * Math.exp(-lk / 5)} /> : null}
				{/* the bars, sprung out of their lines of light */}
				<g transform={`translate(${W / 2} ${mcy}) scale(${sc}) translate(${-MC[0]} ${-MC[1]})`}>
					{LAYERS.map((ly, k) => {
						const a = f - IMPACT[k] - 2;
						const g = snap(a);
						if (g <= 0) return null;
						const hot = 1 - Math.min(1, Math.max(0, a) / 8);
						return (
							<g key={k} transform={`translate(0 ${ly.y}) scale(1 ${g.toFixed(4)}) translate(0 ${-ly.y})`}>
								{ly.bars.map((bi) => (
									<g key={bi}>
										<polygon points={MARK_BARS[bi].map((p) => p.join(',')).join(' ')} fill="url(#es-mark)" />
										<polygon points={MARK_BARS[bi].map((p) => p.join(',')).join(' ')} fill="#FFF6E2" opacity={hot} />
									</g>
								))}
							</g>
						);
					})}
					{lk >= 0 && lk < 14 ? (
						<g clipPath="url(#es-markclip)">
							<rect x={-200 + 1100 * (lk / 13)} y={0} width={260} height={900} fill="url(#es-sweep)" transform="skewX(-25)" />
						</g>
					) : null}
				</g>
				{/* three trails falling hard, each snapping into a white-hot line on impact */}
				{LAYERS.map((ly, k) => {
					const I = IMPACT[k];
					const [xl, yl] = toAbs(88, ly.y);
					const [xr] = toAbs(720, ly.y);
					const xi = xs[k];
					if (f < I) {
						const q = Math.max(0, Math.min(1, (f - (I - 12)) / 12));
						if (q <= 0) return null;
						const head = lerp(-140, yl, q * q);
						const tail = 260 + 640 * q;
						return (
							<g key={k}>
								<line x1={xi} y1={head - tail} x2={xi} y2={head} stroke={GOLD} strokeOpacity={0.75} strokeWidth={38} filter="url(#es-tb)" />
								<line x1={xi} y1={head - tail} x2={xi} y2={head} stroke="#FFF1CC" strokeOpacity={0.6} strokeWidth={8} />
								<line x1={xi} y1={head - tail * 0.45} x2={xi} y2={head} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
								<Glow x={xi} y={head} r={120} g="es-white" o={1} />
							</g>
						);
					}
					const a = f - I;
					const e = expoOut(Math.min(1, a / 3));
					const lo = 1 - prog(f, I + 5, 8, ease.linear);
					const sparks = a < 14
						? Array.from({length: 18}, (_, j) => {
								const ang = (j % 2 ? 0 : Math.PI) + (rand(j, I) - 0.5) * 1.3 - (j % 2 ? 0.25 : -0.25);
								const sp = 12 + 18 * rand(j, I + 1);
								const d = sp * a * (1 - a / 30);
								const px = xi + Math.cos(ang) * d;
								const py = yl + Math.sin(ang) * d * 0.6 - 4 * a + 0.9 * a * a;
								return <line key={j} x1={px} y1={py} x2={px - Math.cos(ang) * 14} y2={py - Math.sin(ang) * 8 + 2} stroke="#FFF1CC" strokeWidth={2.4} strokeLinecap="round" opacity={1 - a / 14} />;
							})
						: null;
					return (
						<g key={k}>
							{lo > 0 ? (
								<g opacity={lo}>
									<line x1={lerp(xi, xl, e)} y1={yl} x2={lerp(xi, xr, e)} y2={yl} stroke={GOLD} strokeOpacity={0.7} strokeWidth={26} filter="url(#es-tb)" />
									<line x1={lerp(xi, xl, e)} y1={yl} x2={lerp(xi, xr, e)} y2={yl} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
								</g>
							) : null}
							{a < 10 ? <Glow x={xi} y={yl} r={260} g="es-white" o={Math.exp(-a / 2.5)} /> : null}
							{sparks}
						</g>
					);
				})}
				{lk >= 0 && lk < 18 ? <circle cx={W / 2} cy={mcy} r={lerp(size * 0.55, size * 2.1, expoOut(lk / 16))} fill="none" stroke={CREAM} strokeWidth={3} opacity={0.5 * (1 - lk / 18)} /> : null}
			</g>
		</Svg>
	);
};

// ------------------------------------------------------------------------------------------------- grade

const KICKS = [S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, MID];
const Grade: React.FC = () => {
	const f = useCurrentFrame();
	const L = useLayout();
	const kick = KICKS.reduce((m, at) => (f >= at && f < at + 8 ? Math.max(m, Math.exp(-(f - at) / 2.2)) : m), 0);
	const tint = f < S11 ? 'rgba(255,150,60,0.16)' : f < BLACK ? 'rgba(110,110,255,0.14)' : 'rgba(123,100,242,0.10)';
	return (
		<>
			<AbsoluteFill style={{background: tint, mixBlendMode: 'overlay', pointerEvents: 'none'}} />
			{kick > 0.01 ? <AbsoluteFill style={{background: '#FFE2B0', mixBlendMode: 'screen', opacity: 0.16 * kick, pointerEvents: 'none'}} /> : null}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)', pointerEvents: 'none'}} />
			<AbsoluteFill style={{backgroundImage: `url(${staticFile('films/layers/grain.png')})`, backgroundSize: `${512 * L.u}px`, mixBlendMode: 'soft-light', opacity: 0.3, pointerEvents: 'none'}} />
		</>
	);
};

// ------------------------------------------------------------------------------------------------- film

export const Film: React.FC<FilmProps> = (props) => {
	const f = useCurrentFrame();
	const {W, H, v} = useStage();
	const dark = f >= BLACK && f < MID;
	const ticks = [S2, S3, S4, S5, S6, S7, S8, S9, S10, S11];
	return (
		<FilmShell theme={theme} fonts={LY_FONTS} props={props} background="#000000">
			<AbsoluteFill style={{background: '#000000'}} />
			{dark ? null : (
				<>
					<ShotMatch />
					<ShotPour />
					<ShotSparkler />
					<ShotWatch />
					<ShotRain />
					<ShotLamp />
					<ShotCandle />
					<ShotHourglass />
					<ShotDrop />
					<ShotFrost />
					<ShotMidnight />
					<ShotRain2 />
					<ShotMark />
					<Grade />
				</>
			)}

			<Dateline />
			<Num n="10" at={S2} to={S3} x={W * 0.72} y={H * 0.42} size={v ? 380 : 340} />
			<Num n="9" at={S3} to={S4} x={W * 0.28} y={H * (v ? 0.22 : 0.24)} size={v ? 460 : 420} />
			<Num n="8" at={S4} to={S5} x={W * 0.24} y={H * 0.68} size={v ? 460 : 420} />
			<Num n="7" at={S5} to={S6} x={W * 0.27} y={H * 0.3} size={v ? 460 : 420} />
			<Num n="6" at={S6} to={S7} x={W * 0.5} y={H * 0.5} size={v ? 520 : 480} />
			<Num n="5" at={S7} to={S8} x={W * 0.25} y={H * 0.62} size={v ? 460 : 420} />
			<Num n="4" at={S8} to={S9} x={W * 0.5} y={H * (v ? 0.28 : 0.26)} size={v ? 460 : 420} />
			<Num n="3" at={S9} to={S10} x={W * 0.22} y={H * 0.5} size={v ? 620 : 560} push={0.07} />
			<Num n="2" at={S10} to={S11} x={W * 0.74} y={H * 0.64} size={v ? 620 : 560} push={0.07} />
			<Num n="1" at={S11} to={BLACK} x={W * 0.5} y={H * 0.5} size={v ? 720 : 640} push={0.1} />
			<Year />
			<Copy text="Thank you for every second of 2026." at={S13 + 6} exitAt={S14 - 6} y={H * (v ? 0.66 : 0.78)} size={56} />
			<Copy text="Happy New Year from AssetLink." at={SIGN} exitAt={DURATION_ES20 + 20} y={H * (v ? 0.62 : 0.66)} size={54} />

			{/* sound: the celesta opens; one small sound per number; silence before midnight */}
			<Sfx name="celesta" at={0} dir="sfx-ly" volume={0.35} />
			<Sfx name="match" at={STRIKE - 3} dir="sfx-es" volume={0.7} />
			<Music src="films/everysecond/countdown.wav" at={2} volume={0.55} fadeIn={6} endAt={BLACK} fadeOut={1} trimBefore={96} />
			{ticks.map((at, i) => (
				<Sfx key={at} name="tick" at={at} dir="sfx-wc" volume={i >= 7 ? 0.62 : 0.48} pitch={i >= 7 ? [0.94, 0.9, 0.86][i - 7] : 1} />
			))}
			<Sfx name="pour_s" at={S3 + 1} dir="sfx-es" volume={0.5} />
			<Sfx name="sparkler" at={S4} dir="sfx-es" volume={0.42} />
			<Sfx name="city_s" at={S6} dir="sfx-es" volume={0.4} />
			<Sfx name="snowwind_s" at={S7} dir="sfx-es" volume={0.45} />
			<Sfx name="breath" at={S8 - 2} dir="sfx-es" volume={0.3} />
			<Sfx name="thud" at={MID} dir="sfx-es" volume={0.8} />
			<Music src="films/everysecond/midnight20.wav" at={MID} volume={0.8} fadeOut={10} />
			<Sfx name="clink" at={MID + 20} dir="sfx-wc" volume={0.45} />
			<Sfx name="cheer" at={MID + 30} dir="sfx-wc" volume={0.16} />
			<Sfx name="fireworks" at={MID + 48} dir="sfx-wc" volume={0.22} />
			<Sfx name="thud" at={S14 - 24} dir="sfx-es" volume={0.3} />
			{IMPACT.map((at, k) => (
				<Sfx key={'imp' + k} name="impact" at={at - 1} dir="sfx-es" volume={[0.5, 0.42, 0.36][k]} pitch={[1.12, 1.06, 1][k]} />
			))}
			<Sfx name="chime" at={LOCKED} dir="sfx-ct" volume={0.4} />
			<Sfx name="tick" at={DURATION_ES20 - 14} dir="sfx-wc" volume={0.3} />
		</FilmShell>
	);
};

void clamp;
