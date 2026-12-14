import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {ease, FilmProps, FilmShell, Music, prog, Sfx, useLayout} from '../../kit';
import {Mark} from '../checkedtwice/Logo';
import {theme} from '../checkedtwice/theme';

/*
 * "Christmas Comes in Layers", AssetLink's Christmas greeting (script v2, 13 Dec 2026). A festive film, not an ad:
 * small moments build up in stacked layers (scarves over sweaters, paper over presents, snow over rooftops, plates
 * over plates), then the camera pulls back to one warm house full of people, whose three floors become the AssetLink
 * mark. 45 s at 24 fps, 4:5 master and 9:16. Every shape is drawn in code as flat paper planes: no stock, no
 * generated frames, no Santa, no red and green. Characters move on 2s; the camera and the snow move on 1s.
 */

export const serif = loadPlayfair('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
loadPlayfair('italic', {weights: ['400'], subsets: ['latin']});
export const LY_FONTS = [serif];

export const FPS_LY = 24;
export const DURATION_LY = 1080;
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const cam = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // bezier .65,0,.35,1 (approx.)
export const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const on2s = (f: number) => Math.floor(f / 2) * 2;
/** The signature move: layers land with a spring, 5-6% overshoot, settled within 10 frames. */
export const spring = (f: number, at: number) => {
	const t = on2s(f) - at;
	if (t <= 0) return 0;
	if (t >= 14) return 1;
	return 1 - Math.exp(-t / 2.6) * Math.cos(t / 2.1);
};
export const rand = (i: number, k: number) => {
	const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
	return x - Math.floor(x);
};

// Palette from the script.
export const NIGHT = '#0E1530';
export const EDGE = '#09090B';
export const AMBER = '#FFC861';
export const GLOW = '#FFE3A3';
export const SNOW = '#F4EFE6';
export const SLATE = '#2A3150';
export const DUSK = '#4B3F7A';
export const G1 = '#7B64F2';
export const G2 = '#4590D2';
export const G3 = '#1FA6DA';
export const SKIN = ['#8D5524', '#C68642', '#E0AC69', '#5C3A21', '#F1C27D', '#A0673A'];
export const HAIR = ['#1E140E', '#2B1D14', '#3B2A1E', '#D9D4CC', '#121212', '#6B4A2F'];

// Shots (24 fps).
const S2 = 72;
const S3 = 192;
const S4 = 312;
const S5 = 456;
const S6 = 600;
const S7 = 672;
const S8 = 840;
const S9 = 960;
const BEAT = (24 * 60) / 84;

/** Design-space size: 1080 wide, height per aspect. */
export const useStage = () => {
	const L = useLayout();
	const H = L.height / L.u;
	return {W: 1080, H, u: L.u, v: L.isVertical};
};

// ------------------------------------------------------------------------------------------------- snow and copy

/** Three depths of slow round flakes, falling all the way through the film. */
export const Snow: React.FC<{dim?: number}> = ({dim = 1}) => {
	const frame = useCurrentFrame();
	const {W, H} = useStage();
	const flakes: React.ReactNode[] = [];
	for (let i = 0; i < 90; i++) {
		const d = i % 3; // 0 far, 1 mid, 2 near
		const r = [2.2, 3.6, 5.6][d];
		const speed = [0.9, 1.5, 2.3][d];
		const x0 = rand(i, 1) * W;
		const y0 = rand(i, 2) * (H + 60);
		const y = ((y0 + frame * speed) % (H + 60)) - 30;
		const x = x0 + Math.sin(frame / (40 + d * 12) + rand(i, 3) * 6.28) * (10 + d * 8);
		flakes.push(<circle key={i} cx={x} cy={y} r={r} fill={SNOW} opacity={[0.35, 0.6, 0.85][d] * dim} />);
	}
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
			{flakes}
		</svg>
	);
};

/** One line of copy: warm-white serif, words rise 6 px and fade over 8 frames, 2 frames apart. */
export const Copy: React.FC<{text: string; at: number; exitAt: number; y?: number; size?: number; italic?: boolean}> = ({text, at, exitAt, y, size = 64, italic = false}) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const {H, v} = useStage();
	if (frame < at - 1 || frame > exitAt + 10) return null;
	const out = prog(frame, exitAt, 8, ease.in);
	const words = text.split(' ');
	const top = (y ?? H * (v ? 0.74 : 0.8)) * L.u;
	return (
		<div style={{position: 'absolute', left: L.width * 0.07, right: L.width * 0.07, top, textAlign: 'center', fontFamily: serif, fontStyle: italic ? 'italic' : 'normal', fontSize: size * L.u, lineHeight: 1.2, color: SNOW, textShadow: `0 ${4 * L.u}px ${24 * L.u}px rgba(9,9,11,0.6)`, opacity: 1 - out}}>
			{words.map((w, i) => {
				const p = prog(frame, at + i * 2, 8, ease.out);
				return (
					<span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: p, transform: `translateY(${((1 - p) * 6 * L.u).toFixed(2)}px)`}}>
						{w + (i < words.length - 1 ? ' ' : '')}
					</span>
				);
			})}
		</div>
	);
};

// ------------------------------------------------------------------------------------------------- people

/** A faceless paper figure: head, hair, a sweater body, arms. Warmth comes from posture (lean, tilt). */
export const Person: React.FC<{x: number; y: number; s?: number; skin: string; hair: string; top: string; lean?: number; hairStyle?: number; armsUp?: number}> = ({x, y, s = 1, skin, hair, top, lean = 0, hairStyle = 0, armsUp = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${lean}) scale(${s})`}>
		{/* body */}
		<path d="M-30 0 C-30 -46 30 -46 30 0 L30 52 L-30 52 Z" fill={top} />
		{/* arms */}
		<rect x={-40} y={-30 - armsUp * 30} width={14} height={58} rx={7} fill={top} transform={`rotate(${-armsUp * 40} -33 -26)`} />
		<rect x={26} y={-30 - armsUp * 30} width={14} height={58} rx={7} fill={top} transform={`rotate(${armsUp * 40} 33 -26)`} />
		{/* neck and head */}
		<rect x={-7} y={-54} width={14} height={14} fill={skin} />
		<circle cx={0} cy={-72} r={22} fill={skin} />
		{hairStyle === 0 ? <path d="M-22 -74 C-22 -100 22 -100 22 -74 C14 -86 -14 -86 -22 -74 Z" fill={hair} /> : null}
		{hairStyle === 1 ? <path d="M-24 -70 C-28 -104 28 -104 24 -70 L24 -50 C18 -62 18 -84 0 -88 C-18 -84 -18 -62 -24 -50 Z" fill={hair} /> : null}
		{hairStyle === 2 ? <circle cx={0} cy={-84} r={20} fill={hair} /> : null}
		{hairStyle === 3 ? <path d="M-22 -76 C-20 -98 20 -98 22 -76 C10 -82 -10 -82 -22 -76 Z" fill={hair} opacity={0.95} /> : null}
	</g>
);

// ------------------------------------------------------------------------------------------------- shot 1: the window

const Window: React.FC<{x: number; y: number; w: number; glow: number; mullion?: number}> = ({x, y, w, glow, mullion = 1}) => (
	<g>
		<rect x={x - w * 0.9} y={y - w * 0.9} width={w * 2.8} height={w * 2.8} fill="url(#amberGlow)" opacity={0.35 + 0.5 * glow} />
		<rect x={x} y={y} width={w} height={w} fill={AMBER} />
		<rect x={x} y={y} width={w} height={w} fill={GLOW} opacity={glow * 0.6} />
		<g opacity={mullion}>
			<rect x={x + w / 2 - 3} y={y} width={6} height={w} fill={SLATE} opacity={0.55} />
			<rect x={x} y={y + w / 2 - 3} width={w} height={6} fill={SLATE} opacity={0.55} />
		</g>
	</g>
);

export const Defs: React.FC = () => (
	<defs>
		<radialGradient id="amberGlow">
			<stop offset="0" stopColor={AMBER} stopOpacity={0.55} />
			<stop offset="1" stopColor={AMBER} stopOpacity={0} />
		</radialGradient>
		<linearGradient id="brand" x1="0" x2="1" y1="1" y2="0">
			<stop offset="0" stopColor={G1} />
			<stop offset="0.55" stopColor={G2} />
			<stop offset="1" stopColor={G3} />
		</linearGradient>
		<linearGradient id="room" x1="0" x2="0" y1="0" y2="1">
			<stop offset="0" stopColor="#6E5272" />
			<stop offset="1" stopColor="#3D3058" />
		</linearGradient>
		<pattern id="knit" width="12" height="10" patternUnits="userSpaceOnUse">
			<path d="M0 0 L6 6 L12 0" fill="none" stroke="#E0A94A" strokeWidth={2} opacity={0.6} />
		</pattern>
		<pattern id="giftpaper" width="40" height="40" patternUnits="userSpaceOnUse">
			<rect width="40" height="40" fill={DUSK} />
			<path d="M20 8 L30 13 L20 18 L10 13 Z M20 20 L30 25 L20 30 L10 25 Z" fill={SNOW} opacity={0.35} />
		</pattern>
	</defs>
);

const ShotWindow: React.FC = () => {
	const frame = useCurrentFrame();
	const {W, H} = useStage();
	if (frame >= S2 + 12) return null;
	const cy = H * 0.44;
	const w = 200;
	const bob = Math.sin(frame / 14) * 6;
	const land = 46;
	// The one flake: drifts down in a slow sway and lands on the window's top edge.
	const ft = Math.min(1, frame / land);
	const fx = W / 2 + Math.sin(ft * 5) * 40 * (1 - ft) + 30;
	const fy = -20 + (cy - w / 2 + bob + 4 + 20) * ft;
	const bloom = Math.max(0, 1 - Math.abs(frame - land - 3) / 6);
	// Match cut: the amber square becomes the sweater.
	const m = prog(frame, S2, 10, ease.inOut);
	const x = W / 2 - w / 2;
	const y = cy - w / 2 + bob;
	const tw = w + (300 - w) * m;
	const th = w + (230 - w) * m;
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
			<Defs />
			{m <= 0 ? (
				<Window x={x} y={y} w={w} glow={bloom} />
			) : (
				<rect x={W / 2 - tw / 2} y={y + (w - th) / 2 + 40 * m} width={tw} height={th} rx={40 * m} fill={AMBER} />
			)}
			{frame <= land + 2 ? <circle cx={fx} cy={fy} r={7} fill={SNOW} /> : <circle cx={fx} cy={y + 2} r={6} fill={SNOW} opacity={1 - m} />}
		</svg>
	);
};

// ------------------------------------------------------------------------------------------------- shots 2-3: scarf, paper

const ShotFigure: React.FC = () => {
	const frame = useCurrentFrame();
	const {W, H} = useStage();
	if (frame < S2 + 8 || frame >= S3 + 40) return null;
	const cx = W / 2;
	const cy = H * 0.5;
	const pop = spring(frame, S2 + 6);
	const scarf1 = spring(frame, S2 + 28);
	const scarf2 = spring(frame, S2 + 36);
	const hat = spring(frame, S2 + 48);
	const breathe = 1 + Math.sin(on2s(frame) / 10) * 0.008;
	// Shot 3: the camera follows the scarf's tail out to the right; the figure slides away.
	const away = prog(frame, S3, 30, ease.inOut);
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
			<Defs />
			<g transform={`translate(${cx - away * 700} ${cy}) scale(${(2.3 * breathe).toFixed(4)})`}>
				{/* legs and the sweater (it was the window) */}
				<rect x={-26} y={50} width={22} height={60} rx={8} fill={SLATE} opacity={pop} />
				<rect x={4} y={50} width={22} height={60} rx={8} fill={SLATE} opacity={pop} />
				<path d="M-62 60 L-62 -10 C-62 -48 62 -48 62 -10 L62 60 Z" fill={AMBER} />
				<path d="M-62 60 L-62 -10 C-62 -48 62 -48 62 -10 L62 60 Z" fill="url(#knit)" />
				<rect x={-88} y={-30} width={28} height={92} rx={14} fill={AMBER} transform={`rotate(${8 * pop} -74 -30)`} opacity={pop} />
				<rect x={60} y={-30} width={28} height={92} rx={14} fill={AMBER} transform={`rotate(${-8 * pop} 74 -30)`} opacity={pop} />
				<g transform={`translate(0 ${(1 - pop) * 30}) scale(${pop})`}>
					<rect x={-10} y={-62} width={20} height={20} fill={SKIN[1]} />
					<circle cx={0} cy={-90} r={36} fill={SKIN[1]} />
					<path d="M-36 -92 C-36 -136 36 -136 36 -92 C24 -110 -24 -110 -36 -92 Z" fill={HAIR[1]} />
				</g>
				{/* scarf: two stacked layers wrap on, 8 frames apart */}
				<g transform={`scale(${scarf1} 1)`}>
					<rect x={-46} y={-50} width={92} height={22} rx={10} fill={DUSK} />
					<rect x={18} y={-36} width={20} height={70 + 30 * prog(frame, S3, 24, ease.out)} rx={8} fill={DUSK} transform={`rotate(${-8 + Math.sin(on2s(frame) / 5) * 6 * prog(frame, S3 - 10, 10, ease.out)} 28 -36)`} />
				</g>
				<g transform={`scale(${scarf2} 1)`}>
					<rect x={-42} y={-58} width={84} height={14} rx={7} fill={SNOW} />
					<rect x={-42} y={-55} width={84} height={3} fill={DUSK} opacity={0.5} />
				</g>
				{/* hat drops on top, with its small bell */}
				<g transform={`translate(0 ${(1 - hat) * -160})`} opacity={hat > 0 ? 1 : 0}>
					<path d="M-38 -112 C-38 -158 38 -158 38 -112 Z" fill={SLATE} />
					<rect x={-40} y={-118} width={80} height={14} rx={7} fill={SNOW} />
					<circle cx={0} cy={-158} r={11} fill={SNOW} />
					<circle cx={22} cy={-104} r={6} fill={AMBER} />
				</g>
			</g>
		</svg>
	);
};

/** The scarf tail flutters into a sheet of paper that folds over a box in three crisp steps; a ribbon ties on top. */
const ShotPresent: React.FC = () => {
	const frame = useCurrentFrame();
	const {W, H} = useStage();
	if (frame < S3 + 10 || frame >= S4 + 40) return null;
	const cx = W / 2;
	const cy = H * 0.52;
	const s = 1.5;
	// iso box: top, left face, right face
	const iso = (x: number, y: number, z: number) => [(x - y) * 0.866 * s + cx, ((x + y) * 0.5 - z) * s + cy] as const;
	const B = 120;
	const Hh = 110;
	const p = (pts: (readonly [number, number])[]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
	const top = [iso(-B, -B, Hh), iso(B, -B, Hh), iso(B, B, Hh), iso(-B, B, Hh)];
	const left = [iso(-B, B, 0), iso(B, B, 0), iso(B, B, Hh), iso(-B, B, Hh)];
	const right = [iso(B, -B, 0), iso(B, B, 0), iso(B, B, Hh), iso(B, -B, Hh)];
	const boxIn = spring(frame, S3 + 14);
	// Folds: 4 frames each, snap ease.
	const snap = (at: number) => prog(frame, at, 4, ease.out);
	const f1 = snap(S3 + 36);
	const f2 = snap(S3 + 44);
	const f3 = snap(S3 + 52);
	const ribbon = prog(frame, S3 + 64, 10, ease.inOut);
	const bow = spring(frame, S3 + 76);
	// The sheet: the scarf's tail waving into the frame, then laid down over the box.
	const sheet = prog(frame, S3 + 6, 24, ease.out);
	const laid = prog(frame, S3 + 30, 8, ease.inOut);
	// Shot 4 hand-off: the roof grows and the box becomes a house; paper colours give way to house colours.
	const toHouse = prog(frame, S4, 14, ease.inOut);
	const out = prog(frame, S4 + 24, 14, ease.inOut);
	const ridge = iso(0, 0, Hh + 110 * spring(frame, S4 + 2));
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 1 - out}}>
			<Defs />
			{sheet < 1 || laid < 1 ? (
				<path
					d={`M ${-100 + (cx - 200) * 0} ${cy - 200 + 120 * laid} C ${cx - 200} ${cy - 300 + Math.sin(frame / 3) * 40}, ${cx + 200} ${cy - 120 + Math.cos(frame / 3) * 40}, ${-100 + sheet * (W + 200)} ${cy - 160 + 140 * laid} L ${-100 + sheet * (W + 200)} ${cy + 60} C ${cx + 200} ${cy + 40}, ${cx - 200} ${cy + 120}, -100 ${cy + 80} Z`}
					fill="url(#giftpaper)"
					opacity={1 - laid}
				/>
			) : null}
			<g transform={`translate(0 ${(1 - boxIn) * 80})`} opacity={Math.min(1, boxIn * 2)}>
				<polygon points={p(left)} fill={toHouse > 0 ? SLATE : '#DCD3C3'} />
				<polygon points={p(right)} fill={toHouse > 0 ? '#232945' : '#C9BFAF'} />
				<polygon points={p(top)} fill={'#EEE7DA'} opacity={1 - toHouse} />
				{/* the three folds of paper */}
				<polygon points={p(top)} fill="url(#giftpaper)" opacity={f1 * (1 - toHouse)} transform={`translate(0 ${(1 - f1) * -40})`} />
				<polygon points={p(left)} fill="url(#giftpaper)" opacity={f2 * (1 - toHouse)} />
				<polygon points={p(right)} fill="url(#giftpaper)" opacity={f3 * (1 - toHouse)} />
				<polygon points={p(right)} fill="#000" opacity={f3 * 0.18 * (1 - toHouse)} />
				{/* ribbon: across the top and down both faces */}
				<g opacity={1 - toHouse}>
					<line x1={iso(0, -B, Hh)[0]} y1={iso(0, -B, Hh)[1]} x2={iso(0, -B + 2 * B * ribbon, Hh)[0]} y2={iso(0, -B + 2 * B * ribbon, Hh)[1]} stroke={AMBER} strokeWidth={16} />
					<line x1={iso(-B, 0, Hh)[0]} y1={iso(-B, 0, Hh)[1]} x2={iso(-B + 2 * B * ribbon, 0, Hh)[0]} y2={iso(-B + 2 * B * ribbon, 0, Hh)[1]} stroke={AMBER} strokeWidth={16} />
					<line x1={iso(0, B, Hh)[0]} y1={iso(0, B, Hh)[1]} x2={iso(0, B, Hh * (1 - ribbon))[0]} y2={iso(0, B, Hh * (1 - ribbon))[1]} stroke={AMBER} strokeWidth={16} />
					<line x1={iso(B, 0, Hh)[0]} y1={iso(B, 0, Hh)[1]} x2={iso(B, 0, Hh * (1 - ribbon))[0]} y2={iso(B, 0, Hh * (1 - ribbon))[1]} stroke={AMBER} strokeWidth={16} />
					<g transform={`translate(${iso(0, 0, Hh)[0]} ${iso(0, 0, Hh)[1] - 6}) scale(${bow})`}>
						<ellipse cx={-34} cy={-14} rx={36} ry={20} fill={AMBER} transform="rotate(-20 -34 -14)" />
						<ellipse cx={34} cy={-14} rx={36} ry={20} fill={AMBER} transform="rotate(20 34 -14)" />
						<circle r={14} fill={GLOW} />
					</g>
				</g>
				{/* shot 4: the roof grows out of the box */}
				{toHouse > 0 ? (
					<g>
						<polygon points={p([iso(-B, B, Hh), iso(B, B, Hh), [ridge[0] + (iso(B, 0, 0)[0] - iso(0, 0, 0)[0]), ridge[1] + (iso(B, 0, 0)[1] - iso(0, 0, 0)[1])], [ridge[0] + (iso(-B, 0, 0)[0] - iso(0, 0, 0)[0]), ridge[1] + (iso(-B, 0, 0)[1] - iso(0, 0, 0)[1])]])} fill={DUSK} />
						<polygon points={p([iso(B, B, Hh), iso(B, -B, Hh), [ridge[0] + (iso(B, 0, 0)[0] - iso(0, 0, 0)[0]), ridge[1] + (iso(B, 0, 0)[1] - iso(0, 0, 0)[1])]])} fill="#3A3163" />
						{[[-60, 40], [40, 40]].map(([wx, wz], k) => {
							const a = iso(wx, B, wz);
							const b = iso(wx + 40, B, wz + 40);
							return <polygon key={k} points={p([a, iso(wx + 40, B, wz), b, iso(wx, B, wz + 40)])} fill={AMBER} opacity={toHouse} />;
						})}
					</g>
				) : null}
			</g>
		</svg>
	);
};

// ------------------------------------------------------------------------------------------------- shot 4: the street

const STREET = [-2, -1, 0, 1, 2];
const ShotStreet: React.FC = () => {
	const frame = useCurrentFrame();
	const {W, H} = useStage();
	if (frame < S4 + 14 || frame >= S5 + 20) return null;
	// The camera rises and pulls back from the one house to the street, then trucks right.
	const back = cam(prog(frame, S4 + 14, 34, ease.linear));
	const truck = prog(frame, S4 + 40, S5 - S4 - 40, ease.inOut);
	// Push-through: into the centre house's middle window.
	const push = prog(frame, S5 - 6, 22, ease.in);
	const scale = (1.5 - 0.84 * back) * (1 + push * 14);
	// The row runs down to the right in iso; centre it, then truck gently right along the street.
	const cx = W / 2 + 60 - truck * 40;
	const cy = H * 0.56;
	const iso = (x: number, y: number, z: number) => [(x - y) * 0.866, (x + y) * 0.5 - z] as const;
	const p = (pts: (readonly [number, number])[]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
	const B = 120;
	const Hh = 200;
	const houses = STREET.map((k, hi) => {
		const ox = k * 330;
		const P = (x: number, y: number, z: number) => iso(x + ox, y, z);
		const ridgeZ = Hh + 110;
		const front = [P(-B, B, 0), P(B, B, 0), P(B, B, Hh), P(-B, B, Hh)];
		const side = [P(B, -B, 0), P(B, B, 0), P(B, B, Hh), P(B, -B, Hh)];
		const roofF = [P(-B - 10, B + 14, Hh - 6), P(B + 10, B + 14, Hh - 6), P(B + 10, 0, ridgeZ), P(-B - 10, 0, ridgeZ)];
		const gable = [P(B, B, Hh), P(B, -B, Hh), P(B, 0, ridgeZ)];
		// snow builds up on each roof: scale-Y from 0 to 100%, 3 frames apart
		const sn = spring(frame, S4 + 50 + hi * 3);
		const snowRoof = [P(-B - 10, B + 14, Hh - 6 + 12 * (1 - sn)), P(B + 10, B + 14, Hh - 6 + 12 * (1 - sn)), P(B + 10, 0, ridgeZ + 8 * sn), P(-B - 10, 0, ridgeZ + 8 * sn)];
		const wins: React.ReactNode[] = [];
		[[-80, 40], [20, 40], [-80, 120], [20, 120]].forEach(([wx, wz], wi) => {
			const idx = hi * 4 + wi;
			const at = S4 + 56 + ((idx * 7) % 20) * (BEAT / 2);
			const lit = k === 0 && wi === 3 ? 1 : prog(frame, at, 4, ease.out);
			wins.push(<polygon key={wi} points={p([P(wx, B, wz), P(wx + 50, B, wz), P(wx + 50, B, wz + 56), P(wx, B, wz + 56)])} fill={lit > 0.5 ? AMBER : '#1A2040'} opacity={0.6 + 0.4 * lit} />);
		});
		return (
			<g key={k}>
				<polygon points={p(side)} fill="#202642" />
				<polygon points={p(front)} fill={SLATE} />
				{wins}
				<polygon points={p(gable)} fill="#332B5A" />
				<polygon points={p(roofF)} fill={DUSK} />
				<polygon points={p(snowRoof)} fill={SNOW} opacity={sn > 0 ? 1 : 0} />
				<polygon points={p([P(-30, B, 0), P(30, B, 0), P(30, B, 90), P(-30, B, 90)])} fill="#1A1F38" />
			</g>
		);
	});
	const ground = [iso(-900, -300, 0), iso(900, -300, 0), iso(900, 400, 0), iso(-900, 400, 0)];
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
			<Defs />
			<g transform={`translate(${cx} ${cy}) scale(${scale.toFixed(4)}) translate(${-truck * 20} ${push * -88})`}>
				<polygon points={p(ground)} fill="#D9D3C8" opacity={0.92} />
				{houses}
			</g>
			<rect x={0} y={0} width={W} height={H} fill={AMBER} opacity={prog(frame, S5 + 6, 8, ease.in)} />
		</svg>
	);
};

// ------------------------------------------------------------------------------------------------- shots 5-8: the house

const HW = 720; // house section width (units)
const FLOORS = [
	{y: 14, h: 210}, // top
	{y: 238, h: 230}, // middle
	{y: 482, h: 230}, // ground
];

/** Rooms light from dark to warm amber. */
const Room: React.FC<{y: number; h: number; lit: number; children?: React.ReactNode; lamp?: number[]}> = ({y, h, lit, children, lamp = []}) => (
	<g>
		<rect x={16} y={y} width={HW - 32} height={h} fill="#151A33" />
		<rect x={16} y={y} width={HW - 32} height={h} fill="url(#room)" opacity={lit} />
		{lamp.map((lx) => (
			<g key={lx} opacity={lit}>
				<circle cx={lx} cy={y + 46} r={120} fill="url(#amberGlow)" />
				<line x1={lx} y1={y} x2={lx} y2={y + 34} stroke={SLATE} strokeWidth={3} />
				<path d={`M${lx - 18} ${y + 46} L${lx + 18} ${y + 46} L${lx + 10} ${y + 32} L${lx - 10} ${y + 32} Z`} fill={AMBER} />
			</g>
		))}
		<g opacity={0.35 + 0.65 * lit}>{children}</g>
	</g>
);

const House: React.FC<{lit: [number, number, number]; snow: number; detail: number; sep: number; morph: number}> = ({lit, snow, detail, sep, morph}) => {
	const frame = useCurrentFrame();
	const f = on2s(frame);
	// Shot 5 actions in the dining room: plates drop and stack; a dish passes hand to hand; glasses rise.
	const seats = [120, 220, 320, 420];
	const plates = seats.map((sx, i) =>
		[0, 1, 2].map((k) => {
			const at = S5 + 26 + i * 6 + k * 8;
			const p = spring(frame, at);
			return p > 0 ? <ellipse key={`${i}${k}`} cx={sx} cy={386 - k * 6 - (1 - p) * 40} rx={26} ry={6} fill={SNOW} stroke="#C9BFAF" strokeWidth={1.5} /> : null;
		}),
	);
	const dish = prog(frame, S5 + 70, 40, ease.inOut);
	const dishX = 90 + dish * 360;
	const glasses = prog(frame, S5 + 116, 10, ease.out);
	const sway = Math.sin(f / 18) * 2;
	return (
		<g>
			{/* roof */}
			<g transform={`translate(0 ${-sep * 120})`} opacity={detail}>
				<polygon points={`-30,14 ${HW / 2},-200 ${HW + 30},14`} fill={DUSK} />
				<polygon points={`-30,14 ${HW / 2},-200 ${HW + 30},14`} fill="#000" opacity={0.12} />
				<polygon points={`-38,${14 - 4 * snow} -30,${14 - 26 * snow} ${HW / 2},${-200 - 30 * snow} ${HW + 30},${14 - 26 * snow} ${HW + 38},${14 - 4 * snow} ${HW / 2},${-200 + 4}`} fill={SNOW} opacity={snow > 0 ? 1 : 0} />
			</g>
			{/* three floors, each its own layer */}
			{FLOORS.map((fl, i) => {
				const dy = (i - 1) * sep * 70;
				// Shot 8: each floor flattens into a stacked iso plane in the brand gradient.
				const m = morph;
				const cxF = HW / 2;
				const w = HW;
				const hT = fl.h + 28;
				const top = fl.y - 14 + dy;
				const pts = [
					[cxF - (w / 2) * (1 - m * 0.2), top + m * (hT * 0.5)],
					[cxF + (w / 2) * (1 - m * 0.2) * (1 - m * 0.15), top + m * (hT * 0.2)],
					[cxF + (w / 2) * (1 - m * 0.2), top + hT - m * (hT * 0.35)],
					[cxF - (w / 2) * (1 - m * 0.2) * (1 - m * 0.15), top + hT - m * (hT * 0.05)],
				];
				return (
					<g key={i}>
						<polygon points={pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill={m > 0.02 ? 'url(#brand)' : SLATE} opacity={1} />
						{m < 0.6 ? (
							<g transform={`translate(0 ${dy})`} opacity={detail}>
								{i === 0 ? (
									<Room y={fl.y} h={fl.h} lit={lit[0]} lamp={[400]}>
										{/* the tree, in stacked layers, with presents under it */}
										{[0, 1, 2].map((k) => (
											<polygon key={k} points={`${150 - 70 + k * 16},${fl.y + fl.h - 30 - k * 46} 150,${fl.y + fl.h - 100 - k * 46} ${150 + 70 - k * 16},${fl.y + fl.h - 30 - k * 46}`} fill={['#3E3570', DUSK, '#5A4E8E'][k]} />
										))}
										<circle cx={150} cy={fl.y + fl.h - 196} r={8} fill={GLOW} />
										{[0, 1, 2, 3, 4, 5].map((k) => (
											<circle key={k} cx={110 + (k % 3) * 40} cy={fl.y + fl.h - 60 - Math.floor(k / 3) * 46} r={4} fill={AMBER} opacity={0.6 + 0.4 * Math.sin(f / 6 + k)} />
										))}
										<rect x={96} y={fl.y + fl.h - 30} width={40} height={30} fill="url(#giftpaper)" />
										<rect x={140} y={fl.y + fl.h - 24} width={34} height={24} fill={SNOW} />
										<rect x={154} y={fl.y + fl.h - 24} width={6} height={24} fill={AMBER} />
										<rect x={178} y={fl.y + fl.h - 34} width={30} height={34} fill={AMBER} />
										{/* the scarf figure and a child, carrying a present over */}
										<Person x={470} y={fl.y + fl.h - 56} skin={SKIN[1]} hair={HAIR[1]} top={AMBER} lean={-4 + sway * 0.5} />
										<Person x={560} y={fl.y + fl.h - 40} s={0.72} skin={SKIN[4]} hair={HAIR[5]} top={DUSK} hairStyle={2} armsUp={0.5} />
									</Room>
								) : null}
								{i === 1 ? (
									<Room y={fl.y} h={fl.h} lit={lit[1]} lamp={[200, 360]}>
										{/* people seated behind the long table */}
										<Person x={120} y={fl.y + 120} s={0.85} skin={SKIN[0]} hair={HAIR[0]} top={DUSK} lean={sway} />
										<Person x={220} y={fl.y + 118} s={0.85} skin={SKIN[2]} hair={HAIR[2]} top={SNOW} hairStyle={1} lean={-sway} />
										<Person x={320} y={fl.y + 120} s={0.85} skin={SKIN[3]} hair={HAIR[4]} top={AMBER} hairStyle={2} lean={sway * 0.6} />
										<Person x={420} y={fl.y + 118} s={0.85} skin={SKIN[5]} hair={HAIR[1]} top="#5A6A9A" hairStyle={0} lean={-sway} />
										{/* the table */}
										<rect x={60} y={fl.y + 150} width={440} height={16} fill={SNOW} />
										<rect x={70} y={fl.y + 166} width={10} height={64} fill="#2F2846" />
										<rect x={480} y={fl.y + 166} width={10} height={64} fill="#2F2846" />
										{plates}
										{/* a dish passed hand to hand */}
										<g opacity={dish > 0 && dish < 1 ? 1 : 0}>
											<ellipse cx={dishX} cy={fl.y + 128} rx={30} ry={10} fill={AMBER} />
											<rect x={dishX - 40} y={fl.y + 130} width={16} height={8} rx={4} fill={SKIN[2]} />
											<rect x={dishX + 24} y={fl.y + 130} width={16} height={8} rx={4} fill={SKIN[0]} />
										</g>
										{[170, 370].map((gx) => (
											<g key={gx} transform={`translate(${gx} ${fl.y + 140 - glasses * 34})`}>
												<path d="M-8 -22 L8 -22 L5 0 L-5 0 Z" fill={GLOW} opacity={0.85} />
												<rect x={-1} y={0} width={2} height={10} fill={GLOW} />
											</g>
										))}
										{/* the window at the end of the room: a grandparent and a child under one blanket */}
										<rect x={560} y={fl.y + 34} width={110} height={110} fill={NIGHT} />
										{[0, 1, 2, 3, 4, 5].map((k) => (
											<circle key={k} cx={570 + rand(k, 9) * 90} cy={fl.y + 34 + ((rand(k, 8) * 110 + frame * 0.8) % 110)} r={2.5} fill={SNOW} />
										))}
										<rect x={612} y={fl.y + 34} width={6} height={110} fill={SLATE} />
										<rect x={560} y={fl.y + 86} width={110} height={6} fill={SLATE} />
										<rect x={548} y={fl.y + 190} width={150} height={40} fill="#2F2846" />
										<Person x={590} y={fl.y + 150} s={0.82} skin={SKIN[1]} hair={HAIR[3]} top="#5A6A9A" hairStyle={3} lean={6} />
										<Person x={650} y={fl.y + 162} s={0.6} skin={SKIN[1]} hair={HAIR[0]} top={AMBER} hairStyle={2} lean={-10} />
										<path d={`M548 ${fl.y + 160} C580 ${fl.y + 140} 660 ${fl.y + 140} 698 ${fl.y + 164} L698 ${fl.y + 214} L548 ${fl.y + 214} Z`} fill={DUSK} />
										<path d={`M548 ${fl.y + 176} C580 ${fl.y + 158} 660 ${fl.y + 158} 698 ${fl.y + 180}`} stroke={SNOW} strokeWidth={5} fill="none" opacity={0.6} />
									</Room>
								) : null}
								{i === 2 ? (
									<Room y={fl.y} h={fl.h} lit={lit[2]} lamp={[380]}>
										{/* the hall: coats on hooks, boots, the door */}
										<rect x={50} y={fl.y + 40} width={200} height={6} fill="#2F2846" />
										{[[80, AMBER], [140, DUSK], [200, SNOW]].map(([hx, c]) => (
											<path key={hx as number} d={`M${(hx as number) - 22} ${fl.y + 50} L${(hx as number) + 22} ${fl.y + 50} L${(hx as number) + 30} ${fl.y + 150} L${(hx as number) - 30} ${fl.y + 150} Z`} fill={c as string} />
										))}
										{[86, 116, 156, 186].map((bx) => (
											<rect key={bx} x={bx} y={fl.y + 196} width={22} height={34} rx={6} fill="#1A1F38" />
										))}
										<rect x={280} y={fl.y + 60} width={80} height={170} fill="#2F2846" />
										<rect x={296} y={fl.y + 78} width={48} height={50} fill={AMBER} opacity={0.8} />
										{/* arrivals: a hug at the door */}
										<Person x={470} y={fl.y + 174} s={0.95} skin={SKIN[3]} hair={HAIR[0]} top={SNOW} hairStyle={1} lean={10} armsUp={0.25} />
										<Person x={540} y={fl.y + 172} s={0.95} skin={SKIN[2]} hair={HAIR[2]} top={DUSK} lean={-10} armsUp={0.25} />
										<Person x={620} y={fl.y + 190} s={0.62} skin={SKIN[0]} hair={HAIR[4]} top={AMBER} hairStyle={2} />
									</Room>
								) : null}
							</g>
						) : null}
					</g>
				);
			})}
			{/* outer walls */}
			<g opacity={detail}>
				<rect x={0} y={0} width={16} height={726} fill={SLATE} />
				<rect x={HW - 16} y={0} width={16} height={726} fill={SLATE} />
			</g>
		</g>
	);
};

const ShotHouse: React.FC = () => {
	const frame = useCurrentFrame();
	const {W, H, v} = useStage();
	if (frame < S5 + 6 || frame >= S9 + 10) return null;
	// Camera: inside the dining room (pulled back from the window's amber), along the table to the window seat,
	// hold, then the pull-back to the whole house (100% to 30% over 3.5 s, ease-out expo).
	const intro = expoOut(prog(frame, S5 + 6, 26, ease.linear));
	const pan = cam(prog(frame, S5 + 70, S6 - S5 - 50, ease.linear));
	const pull = expoOut(prog(frame, S7, 84, ease.linear));
	const fit = Math.min(W / (HW + 120), (H * (v ? 0.62 : 0.66)) / 960);
	const zIn = 2.9;
	const z = (zIn + (6 - zIn) * (1 - intro)) * (1 - pull) + fit * pull * (zIn / zIn);
	const scale = z;
	// focus point in house units
	const fx0 = 280;
	const fy0 = 360;
	const fx1 = 620;
	const fy1 = 380;
	const fxW = HW / 2;
	const fyW = 300;
	const fx = (fx0 + (fx1 - fx0) * pan) * (1 - pull) + fxW * pull;
	const fy = (fy0 + (fy1 - fy0) * pan) * (1 - pull) + fyW * pull;
	const cy = H * (v ? 0.46 : 0.45);
	// Lighting: the dining room is lit; on the reveal the rooms light top to bottom; snow settles on the roof last.
	const lit: [number, number, number] = [prog(frame, S7 + 30, 10, ease.out), 1, prog(frame, S7 + 46, 10, ease.out)];
	const snow = spring(frame, S7 + 70);
	const sep = prog(frame, S8, 18, ease.inOut);
	const detail = 1 - prog(frame, S8 + 8, 12, ease.inOut);
	const morph = prog(frame, S8 + 12, 20, ease.inOut);
	const toMark = prog(frame, S8 + 40, 14, ease.inOut);
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 1 - toMark}}>
			<Defs />
			<g transform={`translate(${W / 2} ${cy}) scale(${scale.toFixed(4)}) translate(${-fx} ${-fy})`}>
				<House lit={lit} snow={snow} detail={detail} sep={sep} morph={morph} />
			</g>
			<rect x={0} y={0} width={W} height={H} fill={AMBER} opacity={1 - prog(frame, S5 + 6, 10, ease.out)} />
		</svg>
	);
};

// ------------------------------------------------------------------------------------------------- shots 8-9: the mark

const ShotMark: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const {H, v} = useStage();
	if (frame < S8 + 40) return null;
	const p = prog(frame, S8 + 42, 16, ease.inOut);
	const size = (v ? 300 : 260) * L.u;
	const cy = H * (v ? 0.42 : 0.4) * L.u;
	const drift = interpolate(frame, [S8 + 36, DURATION_LY], [1, 1.04], clamp);
	const wm = prog(frame, S8 + 50, 20, ease.out);
	// The single flake that lands on the logo at 0:44 and glints.
	const landAt = 1056;
	const ft = prog(frame, landAt - 40, 40, ease.linear);
	const glint = Math.max(0, 1 - Math.abs(frame - landAt - 4) / 8);
	return (
		<AbsoluteFill style={{transform: `scale(${drift.toFixed(4)})`}}>
			<div style={{position: 'absolute', left: L.width / 2 - size / 2, top: cy - size * 0.57, width: size, height: size * 1.14, opacity: p, transform: `scale(${(0.92 + 0.08 * p).toFixed(4)})`, filter: `drop-shadow(0 0 ${(30 * L.u).toFixed(0)}px rgba(69,144,210,0.45))`}}>
				<Mark />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: cy + size * 0.66, textAlign: 'center', fontFamily: theme.fonts.display, fontWeight: 300, fontSize: (v ? 52 : 46) * L.u, letterSpacing: `${(0.22 + (1 - wm) * 0.4).toFixed(3)}em`, color: SNOW, opacity: wm}}>ASSETLINK</div>
			{frame >= landAt - 40 ? (
				<svg viewBox={`0 0 ${L.width} ${L.height}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
					<circle cx={L.width / 2 + size * 0.18 + Math.sin(ft * 5) * 20 * (1 - ft)} cy={-20 + (cy - size * 0.47 + 20) * ft} r={6 * L.u} fill={SNOW} opacity={frame > landAt + 20 ? 1 - prog(frame, landAt + 20, 10, ease.in) : 1} />
					{glint > 0 ? (
						<g transform={`translate(${L.width / 2 + size * 0.18} ${cy - size * 0.47}) scale(${(glint * 1.4).toFixed(3)})`}>
							<path d={`M0 ${-30 * L.u} L${4 * L.u} ${-4 * L.u} L${30 * L.u} 0 L${4 * L.u} ${4 * L.u} L0 ${30 * L.u} L${-4 * L.u} ${4 * L.u} L${-30 * L.u} 0 L${-4 * L.u} ${-4 * L.u} Z`} fill="#FFFFFF" opacity={glint} />
						</g>
					) : null}
				</svg>
			) : null}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------- film

export const Film: React.FC<FilmProps> = (props) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const {v, H} = useStage();
	const interior = frame >= S5 + 6 && frame < S7 + 40 ? 0.25 : 1;
	return (
		<FilmShell theme={theme} fonts={LY_FONTS} props={props} background={EDGE}>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 75% 65% at 50% 45%, ${NIGHT} 0%, #0B1024 60%, ${EDGE} 100%)`}} />
			<ShotWindow />
			<ShotFigure />
			<ShotPresent />
			<ShotStreet />
			<ShotHouse />
			<ShotMark />
			<Snow dim={interior} />
			{/* paper grain over everything (pre-made texture, soft-light) */}
			<AbsoluteFill style={{backgroundImage: `url(${staticFile('films/layers/grain.png')})`, backgroundSize: `${512 * L.u}px`, mixBlendMode: 'soft-light', opacity: 0.35, pointerEvents: 'none'}} />

			<Copy text="Scarves over sweaters." at={S2 + 52} exitAt={S3 - 6} />
			<Copy text="Paper over presents." at={S3 + 58} exitAt={S4 - 6} />
			<Copy text="Snow over rooftops." at={S4 + 60} exitAt={S5 - 8} />
			<Copy text="Plates over plates." at={S5 + 40} exitAt={S6 - 6} />
			<Copy text="And the best layer of all…" at={S6 + 8} exitAt={S7 + 4} italic />
			<Copy text="…is everyone under one roof." at={S7 + 30} exitAt={S8 - 6} italic />
			<Copy text="Merry Christmas from AssetLink." at={S8 + 56} exitAt={S9 + 2} y={H * (v ? 0.62 : 0.64)} />
			<Copy text="Wishing you a Christmas with every layer full." at={S9 + 14} exitAt={DURATION_LY + 20} y={H * (v ? 0.62 : 0.64)} size={52} italic />

			{/* sound: wind under everything; the celesta note opens it; one sound per layer that lands */}
			<Sfx name="wind" at={0} dir="sfx-ly" volume={0.4} />
			<Sfx name="wind" at={480} dir="sfx-ly" volume={0.3} />
			<Sfx name="celesta" at={46} dir="sfx-ly" volume={0.6} />
			<Sfx name="knit" at={S2 + 28} dir="sfx-ly" volume={0.6} />
			<Sfx name="paper" at={S3 + 34} dir="sfx-ly" volume={0.6} />
			<Sfx name="street" at={S4 + 20} dir="sfx-ly" volume={0.45} />
			{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
				<Sfx key={k} name="glock" at={Math.round(S4 + 56 + k * BEAT)} dir="sfx-ly" volume={0.3} pitch={[1, 1.12, 1.26, 1.33, 1.5, 1.33, 1.26, 1.12][k]} />
			))}
			<Sfx name="dinner" at={S5 + 24} dir="sfx-ly" volume={0.5} />
			<Sfx name="chime" at={S8 + 30} dir="sfx-ct" volume={0.55} />
			<Sfx name="celesta" at={S9 + 30} dir="sfx-ly" volume={0.45} />
			<Music src="films/layers/music.wav" volume={0.8} fadeOut={36} />
			{void L}
		</FilmShell>
	);
};
