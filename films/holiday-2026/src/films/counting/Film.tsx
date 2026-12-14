import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {ease, FilmProps, FilmShell, Music, prog, Sfx, useLayout} from '../../kit';
import {theme, MARK_GRADIENT} from '../checkedtwice/theme';
import {AMBER, cam, Copy, Defs, DUSK, EDGE, expoOut, G1, G2, G3, GLOW, HAIR, LY_FONTS, NIGHT, on2s, Person, rand, serif, SKIN, SLATE, Snow, SNOW, spring, useStage} from '../layers/Film';

/*
 * "Worth Counting", AssetLink's New Year greeting (script v2, 13 Dec 2026): the 30 s sequel to "Christmas Comes in
 * Layers", on the same snowy street. The countdown runs window by window (a cake, party hats, a sparkler, a video
 * call, a chalkboard, mittens), then a child's fingers count 4-3-2-1, every light goes out, and at midnight the
 * windows spell 2027 in the brand gradient. Fireworks made of stacked planes burst over the roofs; the last one's
 * planes fly back together into the AssetLink mark. 24 fps, 4:5 master and 9:16. Drawn in code, flat paper planes.
 */

export const FPS_WC = 24;
export const DURATION_WC = 720;

// Shots and beats (24 fps).
const POPS = [80, 112, 144, 176, 208, 240]; // 10 to 5, one window each
export const CUTS = [264, 288, 310, 330]; // 4, 3, 2, 1 on the child's fingers
const DARK = 360; // every light goes out
const MID = 408; // midnight
const FIRE = 504; // fireworks
const BURSTS = [
	{t: FIRE, x: 0.28, y: 0.2, r: 300},
	{t: FIRE + 8, x: 0.74, y: 0.15, r: 260},
	{t: FIRE + 16, x: 0.52, y: 0.3, r: 280},
	{t: FIRE + 30, x: 0.2, y: 0.36, r: 220},
	{t: FIRE + 38, x: 0.82, y: 0.32, r: 240},
];
const LAST = FIRE + 48; // the "1" of the 3-2-1: the burst made of the mark's own planes
const CONVERGE = 624;
const LOCK = CONVERGE + 14;

const lerpC = (a: string, b: string, t: number) => {
	const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
	const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
	return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const brandAt = (t: number) => (t < 0.55 ? lerpC(G1, G2, t / 0.55) : lerpC(G2, G3, (t - 0.55) / 0.45));

const NYDefs: React.FC = () => (
	<defs>
		<pattern id="stripes" width="36" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
			<rect width="36" height="36" fill={DUSK} />
			<rect width="18" height="36" fill={AMBER} />
		</pattern>
		<linearGradient id="screen" x1="0" x2="0" y1="0" y2="1">
			<stop offset="0" stopColor="#3B4A7E" />
			<stop offset="1" stopColor={DUSK} />
		</linearGradient>
		<radialGradient id="spark">
			<stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
			<stop offset="0.3" stopColor={GLOW} stopOpacity={0.8} />
			<stop offset="1" stopColor={AMBER} stopOpacity={0} />
		</radialGradient>
		<linearGradient id="facade" gradientUnits="userSpaceOnUse" x1="-560" x2="560" y1="0" y2="0">
			<stop offset="0" stopColor={G1} />
			<stop offset="0.55" stopColor={G2} />
			<stop offset="1" stopColor={G3} />
		</linearGradient>
		<filter id="bloom" x="-50%" y="-50%" width="200%" height="200%">
			<feGaussianBlur stdDeviation="14" />
		</filter>
	</defs>
);

// ------------------------------------------------------------------------------------------------- shot 1: the house

const HouseFront: React.FC = () => {
	const frame = useCurrentFrame();
	const {W, H, v} = useStage();
	if (frame >= POPS[0] - 6) return null;
	const f = on2s(frame);
	const base = H * (v ? 0.7 : 0.8);
	const BW = 560;
	const BH = 600;
	const x0 = W / 2 - BW / 2;
	const y0 = base - BH;
	const win = (c: number, r: number) => ({x: W / 2 + (c === 0 ? -130 : 130) - 75, y: y0 + 30 + r * 200, w: 150, h: 160});
	const clock = win(1, 1);
	const clockC = {x: clock.x + clock.w / 2, y: clock.y + clock.h / 2};
	// Slow push toward the house, then a push-through into the clock window, which becomes the first countdown window.
	const slow = 1 + 0.1 * cam(prog(frame, 0, 72, ease.linear));
	const through = prog(frame, 52, POPS[0] - 6 - 52, ease.in);
	const zoom = slow * (1 + 7 * through * through);
	const fx = W / 2 + (clockC.x - W / 2) * Math.min(1, through * 1.6);
	const fy = H * (v ? 0.5 : 0.52) + (clockC.y - H * (v ? 0.5 : 0.52)) * Math.min(1, through * 1.6);
	// The streamer unrolls across the top-right window.
	const st = prog(frame, 10, 30, ease.out);
	const sw = win(1, 0);
	const flags = 7;
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
			<Defs />
			<NYDefs />
			<g transform={`translate(${W / 2} ${H * (v ? 0.5 : 0.52)}) scale(${zoom.toFixed(4)}) translate(${-fx} ${-fy})`}>
				<rect x={-400} y={base} width={W + 800} height={H} fill="#D9D3C8" />
				<rect x={x0} y={y0} width={BW} height={BH} fill={SLATE} />
				<polygon points={`${x0 - 30},${y0} ${W / 2},${y0 - 240} ${x0 + BW + 30},${y0}`} fill={DUSK} />
				<polygon points={`${x0 - 38},${y0 + 2} ${x0 - 30},${y0 - 22} ${W / 2},${y0 - 270} ${x0 + BW + 30},${y0 - 22} ${x0 + BW + 38},${y0 + 2} ${W / 2},${y0 - 236}`} fill={SNOW} />
				{[0, 1].map((c) =>
					[0, 1, 2].map((r) => {
						if (r === 2 && c === 1) return null;
						const w = win(c, r);
						return (
							<g key={`${c}${r}`}>
								<rect x={w.x - 40} y={w.y - 40} width={w.w + 80} height={w.h + 80} fill="url(#amberGlow)" opacity={0.5} />
								<rect x={w.x} y={w.y} width={w.w} height={w.h} fill={AMBER} />
								<rect x={w.x} y={w.y} width={w.w} height={w.h} fill="url(#room)" opacity={0.35} />
								<rect x={w.x - 8} y={w.y + w.h} width={w.w + 16} height={10} fill="#D9D3C8" />
							</g>
						);
					}),
				)}
				{/* the tree, still in the corner window */}
				{[0, 1, 2].map((k) => {
					const w = win(0, 0);
					const cx = w.x + 50;
					const by = w.y + w.h;
					return <polygon key={k} points={`${cx - 42 + k * 10},${by - 10 - k * 34} ${cx},${by - 60 - k * 34} ${cx + 42 - k * 10},${by - 10 - k * 34}`} fill={['#3E3570', DUSK, '#5A4E8E'][k]} />;
				})}
				{/* party people in the ground window */}
				<g>
					<Person x={win(0, 2).x + 50} y={win(0, 2).y + 140} s={0.7} skin={SKIN[3]} hair={HAIR[0]} top={DUSK} lean={Math.sin(f / 5) * 5} armsUp={0.6 + 0.3 * Math.sin(f / 4)} />
					<Person x={win(0, 2).x + 108} y={win(0, 2).y + 146} s={0.62} skin={SKIN[4]} hair={HAIR[5]} top={SNOW} hairStyle={1} lean={-Math.sin(f / 5) * 5} />
				</g>
				<rect x={W / 2 + 80} y={base - 170} width={90} height={170} fill="#1A1F38" />
				<rect x={W / 2 + 96} y={base - 150} width={58} height={40} fill={AMBER} opacity={0.8} />
				{/* the clock: 11:59 */}
				<circle cx={clockC.x} cy={clockC.y} r={58} fill={SNOW} />
				<circle cx={clockC.x} cy={clockC.y} r={58} fill="none" stroke={SLATE} strokeWidth={6} />
				{Array.from({length: 12}).map((_, k) => (
					<rect key={k} x={clockC.x - 2} y={clockC.y - 52} width={4} height={k % 3 === 0 ? 12 : 7} fill={SLATE} transform={`rotate(${k * 30} ${clockC.x} ${clockC.y})`} />
				))}
				<rect x={clockC.x - 3} y={clockC.y - 30} width={6} height={32} rx={3} fill={SLATE} transform={`rotate(${-0.5} ${clockC.x} ${clockC.y})`} />
				<rect x={clockC.x - 2} y={clockC.y - 46} width={4} height={48} rx={2} fill={SLATE} transform={`rotate(${-6 + frame * 0.02} ${clockC.x} ${clockC.y})`} />
				<circle cx={clockC.x} cy={clockC.y} r={5} fill={AMBER} />
				{/* streamer: bunting unrolling across the window */}
				<path d={`M${sw.x - 10} ${sw.y + 10} Q ${sw.x + sw.w / 2} ${sw.y + 50} ${sw.x - 10 + (sw.w + 20) * st} ${sw.y + 10}`} stroke={SNOW} strokeWidth={3} fill="none" />
				{Array.from({length: flags}).map((_, k) => {
					const t = (k + 0.5) / flags;
					if (t > st) return null;
					const px = sw.x - 10 + (sw.w + 20) * t;
					const py = sw.y + 10 + 40 * 4 * t * (1 - t) * (st > 0 ? 1 : 0) * 0.5;
					return <polygon key={k} points={`${px - 9},${py} ${px + 9},${py} ${px},${py + 20}`} fill={[G1, AMBER, G3, SNOW][k % 4]} />;
				})}
			</g>
		</svg>
	);
};

// ------------------------------------------------------------------------------------------------- shot 2: 10 to 5

const IW = 560;
const IH = 620;
const GAP = 780;

const Num: React.FC<{n: string; size: number; fill: string; x?: number; y?: number; stroke?: string}> = ({n, size, fill, x = 0, y = 0, stroke}) => (
	<text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={serif} fontSize={size} fill={fill} stroke={stroke} strokeWidth={stroke ? 6 : 0} paintOrder="stroke">
		{n}
	</text>
);

/** The figure 8 as one continuous stroke, so the sparkler can draw it. */
const eightPts = (t: number) => {
	const N = 160;
	const pts: [number, number][] = [];
	// an upright lemniscate, started at the top so the stroke reads as a written 8
	for (let i = 0; i <= Math.floor(N * t); i++) {
		const u = (i / N) * Math.PI * 2 + Math.PI / 2;
		pts.push([Math.sin(u) * Math.cos(u) * 230, -Math.cos(u) * 0 - Math.sin(u) * 210 + 0]);
	}
	return pts;
};

const WindowScene: React.FC<{i: number; at: number}> = ({i, at}) => {
	const frame = useCurrentFrame();
	const f = on2s(frame);
	const pop = spring(frame, at);
	const cheer = spring(frame, at + 4);
	const bob = Math.sin(f / 6) * 4;
	const sc = (k: number) => `scale(${(0.2 + 0.8 * k).toFixed(4)})`;
	let content: React.ReactNode = null;
	if (i === 0) {
		// 10 on a cake
		content = (
			<g>
				<Person x={-180} y={70} s={1.25} skin={SKIN[2]} hair={HAIR[2]} top={DUSK} hairStyle={1} armsUp={cheer * 0.9} lean={-4} />
				<Person x={180} y={80} s={1.15} skin={SKIN[0]} hair={HAIR[0]} top={SNOW} armsUp={cheer * 0.9} lean={4} />
				<rect x={-280} y={150} width={560} height={22} fill={SNOW} />
				<rect x={-280} y={172} width={560} height={160} fill="#2F2846" />
				<rect x={-140} y={40} width={280} height={110} rx={8} fill={SNOW} />
				<rect x={-100} y={-20} width={200} height={62} rx={8} fill="#EFE6D6" />
				<path d="M-140 60 Q-120 84 -100 60 Q-80 90 -60 60 Q-40 80 -20 60 Q0 92 20 60 Q40 80 60 60 Q80 88 100 60 Q120 80 140 60 L140 40 L-140 40 Z" fill={AMBER} />
				<g transform={`translate(0 -24) ${sc(pop)} translate(0 -80)`} opacity={pop > 0 ? 1 : 0}>
					<Num n="10" size={200} fill={AMBER} stroke={SNOW} />
					{[-56, 60].map((fx, k) => (
						<ellipse key={k} cx={fx} cy={-108 + Math.sin(f / 2 + k) * 2} rx={10} ry={18 + Math.sin(f / 3 + k) * 3} fill={GLOW} />
					))}
				</g>
			</g>
		);
	} else if (i === 1) {
		// 9 in party-hat stripes
		const hat = (x: number, y: number, r: number) => <polygon points={`${x - 30},${y} ${x + 30},${y} ${x + r},${y - 90}`} fill="url(#stripes)" />;
		content = (
			<g>
				<Person x={-170} y={200} s={1.1} skin={SKIN[5]} hair={HAIR[4]} top={AMBER} hairStyle={2} armsUp={cheer} lean={-6 + bob * 0.5} />
				{hat(-170 + (-6 + bob * 0.5) * 1.2, 200 - 100, -4)}
				<Person x={170} y={210} s={1.1} skin={SKIN[4]} hair={HAIR[3]} top={DUSK} hairStyle={3} armsUp={cheer * 0.7} lean={6} />
				{hat(178, 210 - 100, 6)}
				<g transform={`translate(0 -60) ${sc(pop)}`} opacity={pop > 0 ? 1 : 0}>
					<Num n="9" size={420} fill="url(#stripes)" stroke={SNOW} />
				</g>
			</g>
		);
	} else if (i === 2) {
		// 8 drawn in sparkler light
		const t = prog(frame, at - 4, 11, ease.inOut);
		const pts = eightPts(t);
		const tip = pts[pts.length - 1] ?? [0, 0];
		const d = pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
		const fade = 1 - prog(frame, at + 40, 20, ease.in) * 0.3;
		content = (
			<g>
				<rect x={-280} y={-310} width={560} height={620} fill="#000" opacity={0.45} />
				<Person x={190} y={210} s={1.15} skin={SKIN[1]} hair={HAIR[1]} top={DUSK} armsUp={0.8} lean={-8} />
				<g transform="translate(-20 -40)" opacity={fade}>
					<path d={d} stroke={AMBER} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6} filter="url(#bloom)" />
					<path d={d} stroke={GLOW} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					<path d={d} stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					{t > 0 ? (
						<g transform={`translate(${tip[0]} ${tip[1]})`}>
							<circle r={40} fill="url(#spark)" />
							{Array.from({length: 10}).map((_, k) => {
								const a = (k / 10) * Math.PI * 2 + f * 0.7;
								const l = 20 + rand(k, f) * 30;
								return <line key={k} x1={0} y1={0} x2={Math.cos(a) * l} y2={Math.sin(a) * l} stroke={GLOW} strokeWidth={2.5} />;
							})}
						</g>
					) : null}
				</g>
			</g>
		);
	} else if (i === 3) {
		// 7 on a phone held up to a video call with someone far away
		content = (
			<g>
				<Person x={-90} y={250} s={1.35} skin={SKIN[3]} hair={HAIR[0]} top={AMBER} hairStyle={1} lean={6} />
				<g transform={`translate(70 ${-40 + bob}) rotate(-6)`}>
					<rect x={-120} y={-220} width={240} height={420} rx={30} fill="#10142A" />
					<rect x={-106} y={-200} width={212} height={380} rx={18} fill="url(#screen)" />
					<circle cx={0} cy={-110} r={42} fill={SKIN[4]} />
					<path d="M-42 -118 C-44 -170 44 -170 42 -118 C30 -140 -30 -140 -42 -118 Z" fill={HAIR[5]} />
					<path d="M-70 -30 C-70 -70 70 -70 70 -30 Z" fill="#5A6A9A" />
					<rect x={44} y={110} width={50} height={60} rx={8} fill={SLATE} stroke={SNOW} strokeWidth={2} />
					<g transform={`translate(0 70) ${sc(pop)}`} opacity={pop > 0 ? 1 : 0}>
						<Num n="7" size={200} fill={SNOW} />
					</g>
					<ellipse cx={-110} cy={120} rx={30} ry={20} fill={SKIN[3]} />
				</g>
			</g>
		);
	} else if (i === 4) {
		// 6 chalked on a board
		const wipe = prog(frame, at - 2, 10, ease.inOut);
		content = (
			<g>
				<rect x={-232} y={-252} width={464} height={420} fill="#6B4A2F" />
				<rect x={-218} y={-238} width={436} height={392} fill="#233038" />
				<clipPath id="chalk">
					<rect x={-218} y={-238} width={436} height={392 * wipe} />
				</clipPath>
				<g clipPath="url(#chalk)" opacity={0.92}>
					<Num n="6" size={340} fill={SNOW} y={-40} />
					{Array.from({length: 40}).map((_, k) => (
						<circle key={k} cx={-90 + rand(k, 4) * 180} cy={-180 + rand(k, 5) * 280} r={2} fill="#233038" />
					))}
				</g>
				<rect x={-232} y={168} width={464} height={12} fill="#6B4A2F" />
				<Person x={210} y={240} s={0.85} skin={SKIN[0]} hair={HAIR[4]} top={AMBER} hairStyle={2} armsUp={cheer} />
				<Person x={-200} y={250} s={1.0} skin={SKIN[2]} hair={HAIR[1]} top={SNOW} hairStyle={1} lean={8} />
			</g>
		);
	} else {
		// 5 on a pair of mittens
		const mitten = (x: number, r: number, mark: boolean) => (
			<g transform={`translate(${x} ${-30 + bob}) rotate(${r})`}>
				<path d="M-70 120 L-70 -60 C-70 -150 70 -150 70 -60 L70 120 Z" fill={AMBER} />
				<path d="M-70 120 L-70 -60 C-70 -150 70 -150 70 -60 L70 120 Z" fill="url(#knit)" />
				<ellipse cx={r < 0 ? 78 : -78} cy={10} rx={30} ry={50} fill={AMBER} transform={`rotate(${r < 0 ? 20 : -20} ${r < 0 ? 78 : -78} 10)`} />
				<rect x={-78} y={110} width={156} height={46} rx={14} fill={SNOW} />
				{mark ? (
					<g transform={sc(pop)} opacity={pop > 0 ? 1 : 0}>
						<Num n="5" size={190} fill={SNOW} y={-10} stroke={DUSK} />
					</g>
				) : (
					[0, 1, 2].map((k) => <rect key={k} x={-70} y={-40 + k * 40} width={140} height={10} fill={DUSK} opacity={0.6} />)
				)}
			</g>
		);
		content = (
			<g>
				<circle cx={0} cy={250} r={70} fill={SKIN[1]} />
				<path d="M-70 240 C-72 160 72 160 70 240 C50 200 -50 200 -70 240 Z" fill={HAIR[2]} />
				<rect x={-90} y={286} width={180} height={30} fill={DUSK} />
				{mitten(-120, -10, false)}
				{mitten(120, 10, true)}
			</g>
		);
	}
	return (
		<g>
			<rect x={-IW / 2} y={-IH / 2} width={IW} height={IH} fill={AMBER} />
			<rect x={-IW / 2} y={-IH / 2} width={IW} height={IH} fill="url(#room)" opacity={0.55} />
			<circle cx={0} cy={-IH / 2 + 60} r={260} fill="url(#amberGlow)" />
			<clipPath id={`win${i}`}>
				<rect x={-IW / 2} y={-IH / 2} width={IW} height={IH} />
			</clipPath>
			<g clipPath={`url(#win${i})`}>{content}</g>
			{/* frame and sill */}
			<rect x={-IW / 2 - 22} y={-IH / 2 - 22} width={IW + 44} height={IH + 44} fill="none" stroke="#D9D3C8" strokeWidth={22} />
			<rect x={-IW / 2 - 40} y={IH / 2 + 10} width={IW + 80} height={26} fill="#D9D3C8" />
			<rect x={-IW / 2 - 40} y={IH / 2 + 4} width={IW + 80} height={10} fill={SNOW} />
		</g>
	);
};

const ShotWindows: React.FC = () => {
	const frame = useCurrentFrame();
	const {W, H, v} = useStage();
	if (frame < POPS[0] - 6 || frame >= CUTS[0]) return null;
	let x = 0;
	for (let i = 1; i < POPS.length; i++) x += GAP * cam(prog(frame, POPS[i] - 18, 14, ease.linear));
	const S = (v ? 1.3 : 1.04) * (1 + 0.03 * prog(frame, POPS[0] - 6, CUTS[0] - POPS[0], ease.linear));
	// arriving from the push-through: start larger and settle
	const arrive = 1 + 0.5 * (1 - expoOut(prog(frame, POPS[0] - 6, 14, ease.linear)));
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
			<Defs />
			<NYDefs />
			<rect x={0} y={0} width={W} height={H} fill={SLATE} />
			{Array.from({length: 40}).map((_, k) => (
				<rect key={k} x={0} y={k * 48 - ((x * S * 0) % 48)} width={W} height={2} fill="#232A47" />
			))}
			<g transform={`translate(${W / 2} ${H * 0.47}) scale(${(S * arrive).toFixed(4)}) translate(${-x} 0)`}>
				{POPS.map((at, i) => (Math.abs(i * GAP - x) < GAP * 1.4 ? <g key={i} transform={`translate(${i * GAP} 0)`}><WindowScene i={i} at={at} /></g> : null))}
			</g>
		</svg>
	);
};

// ------------------------------------------------------------------------------------------------- shot 3: 4, 3, 2, 1

const Hand: React.FC<{n: number}> = ({n}) => {
	// fingers left to right: index, middle, ring, little; the thumb folds across
	const up = [n >= 1, n >= 2, n >= 3, n >= 4];
	return (
		<g>
			{[0, 1, 2, 3].map((k) => (
				<rect key={k} x={-34 + k * 18} y={up[k] ? -86 - (k === 1 ? 8 : 0) + (k === 3 ? 14 : 0) : -26} width={15} height={up[k] ? 78 - (k === 3 ? 14 : 0) + (k === 1 ? 8 : 0) : 22} rx={7.5} fill={SKIN[4]} />
			))}
			<rect x={-38} y={-24} width={76} height={70} rx={20} fill={SKIN[4]} />
			<rect x={-30} y={4} width={44} height={16} rx={8} fill="#E5B46E" />
		</g>
	);
};

const ShotShoulders: React.FC = () => {
	const frame = useCurrentFrame();
	const {W, H, v} = useStage();
	if (frame < CUTS[0] || frame >= DARK) return null;
	const f = on2s(frame);
	const k = CUTS.filter((c) => frame >= c).length - 1; // 0..3
	const n = 4 - k;
	const since = frame - CUTS[k];
	// hard cuts, each tighter on the raised hand, with a small push inside each shot
	const zooms = [1, 1.45, 2.1, 3.3];
	const z = zooms[k] * (1 + 0.025 * Math.min(1, since / 24)) * (v ? 1.15 : 1);
	const hand = {x: 120, y: -250};
	const focus = [0.15, 0.55, 0.8, 1][k];
	const fx = hand.x * focus;
	const fy = -40 + (hand.y + 40) * focus;
	const bounce = Math.sin(f / 3) * 4;
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
			<Defs />
			<NYDefs />
			<rect x={0} y={0} width={W} height={H} fill={AMBER} />
			<rect x={0} y={0} width={W} height={H} fill="url(#room)" opacity={0.6} />
			<g transform={`translate(${W / 2} ${H * 0.5}) scale(${z.toFixed(4)}) translate(${-fx} ${-fy})`}>
				<circle cx={-200} cy={-420} r={340} fill="url(#amberGlow)" />
				{/* streamers across the ceiling */}
				{[0, 1].map((s) => (
					<g key={s}>
						<path d={`M-700 ${-560 + s * 60} Q 0 ${-420 + s * 60} 700 ${-560 + s * 60}`} stroke={SNOW} strokeWidth={3} fill="none" />
						{Array.from({length: 14}).map((_, q) => {
							const t = q / 13;
							const px = -700 + 1400 * t;
							const py = -560 + s * 60 + 140 * 4 * t * (1 - t) * 0.5 * 2;
							return <polygon key={q} points={`${px - 16},${py} ${px + 16},${py} ${px},${py + 34}`} fill={[G1, AMBER, G3, SNOW][(q + s) % 4]} />;
						})}
					</g>
				))}
				{/* other guests, soft in the background */}
				<g opacity={0.5}>
					<Person x={-380} y={180} s={1.4} skin={SKIN[0]} hair={HAIR[0]} top={DUSK} armsUp={0.4} />
					<Person x={400} y={190} s={1.4} skin={SKIN[2]} hair={HAIR[2]} top={SNOW} hairStyle={1} armsUp={0.3} />
				</g>
				{/* parent, child on the shoulders */}
				<g transform={`translate(0 ${bounce})`}>
					<Person x={0} y={260} s={2.4} skin={SKIN[3]} hair={HAIR[4]} top="#5A6A9A" hairStyle={2} />
					<rect x={-70} y={-20} width={28} height={110} rx={14} fill={SLATE} transform="rotate(-20 -56 -20)" />
					<rect x={42} y={-20} width={28} height={110} rx={14} fill={SLATE} transform="rotate(20 56 -20)" />
					<Person x={0} y={-60} s={1.6} skin={SKIN[4]} hair={HAIR[5]} top={AMBER} hairStyle={0} />
					{/* the raised arm and the counting hand */}
					<line x1={34} y1={-100} x2={hand.x} y2={hand.y + 40} stroke={AMBER} strokeWidth={22} strokeLinecap="round" />
					<g transform={`translate(${hand.x} ${hand.y}) scale(1.25)`}>
						<Hand n={n} />
					</g>
					<line x1={-34} y1={-100} x2={-40} y2={-150} stroke={AMBER} strokeWidth={20} strokeLinecap="round" />
				</g>
			</g>
		</svg>
	);
};

// ------------------------------------------------------------------------------------------------- shots 4-6: the street

const DIGITS: Record<string, string[]> = {
	'2': ['111', '001', '111', '100', '111'],
	'0': ['111', '101', '101', '101', '111'],
	'7': ['111', '001', '010', '010', '010'],
};
const YEAR = ['2', '0', '2', '7'];
const HSW = 260;
const HGAP = 26;
const STREET_W = 4 * HSW + 3 * HGAP;

const Facade: React.FC<{lightAt: number | null; hugs: number}> = ({lightAt, hugs}) => {
	const frame = useCurrentFrame();
	const f = on2s(frame);
	const lit: React.ReactNode[] = [];
	const dark: React.ReactNode[] = [];
	const glow: React.ReactNode[] = [];
	YEAR.forEach((dg, h) => {
		const hx = -STREET_W / 2 + h * (HSW + HGAP);
		DIGITS[dg].forEach((row, r) => {
			[0, 1, 2].forEach((c) => {
				const x = hx + 34 + c * 70;
				const y = 40 + r * 78;
				const on = row[c] === '1';
				const col = h * 3 + c;
				const at = lightAt === null ? Infinity : lightAt + Math.round(Math.abs(col - 5.5) * 0.45) + (r === 2 ? 0 : 1) * 0;
				if (on && frame >= at) {
					lit.push(<rect key={`${h}${r}${c}`} x={x} y={y} width={52} height={60} fill="url(#facade)" />);
					glow.push(<rect key={`g${h}${r}${c}`} x={x - 10} y={y - 10} width={72} height={80} fill="url(#facade)" />);
					if (hugs > 0) {
						const lean = Math.sin(f / 6 + col) * 2;
						lit.push(
							<g key={`p${h}${r}${c}`} opacity={hugs}>
								<circle cx={x + 20 + lean} cy={y + 44} r={9} fill={NIGHT} opacity={0.7} />
								<circle cx={x + 33 - lean} cy={y + 44} r={9} fill={NIGHT} opacity={0.7} />
								<path d={`M${x + 8} ${y + 60} C${x + 8} ${y + 50} ${x + 44} ${y + 50} ${x + 44} ${y + 60} Z`} fill={NIGHT} opacity={0.7} />
							</g>,
						);
					}
				} else {
					dark.push(<rect key={`d${h}${r}${c}`} x={x} y={y} width={52} height={60} fill="#151A33" />);
				}
			});
		});
	});
	return (
		<g>
			<rect x={-2000} y={470} width={4000} height={1400} fill="#D9D3C8" />
			{YEAR.map((_, h) => {
				const hx = -STREET_W / 2 + h * (HSW + HGAP);
				return (
					<g key={h}>
						<rect x={hx} y={0} width={HSW} height={470} fill={h % 2 ? '#262D4C' : SLATE} />
						<polygon points={`${hx - 14},${0} ${hx + HSW / 2},${-120} ${hx + HSW + 14},0`} fill={h % 2 ? '#3A3163' : DUSK} />
						<polygon points={`${hx - 18},${2} ${hx - 14},${-12} ${hx + HSW / 2},${-136} ${hx + HSW + 14},${-12} ${hx + HSW + 18},${2} ${hx + HSW / 2},${-118}`} fill={SNOW} />
					</g>
				);
			})}
			{dark}
			<g filter="url(#bloom)" opacity={0.85}>
				{glow}
			</g>
			{lit}
		</g>
	);
};

const ShotStreet: React.FC = () => {
	const frame = useCurrentFrame();
	const {W, H, v} = useStage();
	if (frame < DARK || frame >= LOCK + 10) return null;
	const fs = (W * 0.92) / STREET_W;
	const t = frame - MID;
	const kick = t >= 0 ? 1 + 0.04 * Math.exp(-t / 6) * Math.cos(t / 2.6) : 1;
	const drift = 1 + 0.02 * prog(frame, MID, FIRE - MID, ease.linear);
	// shot 6: the camera rises above the roofs
	const rise = cam(prog(frame, FIRE, 40, ease.linear)) * H * (v ? 0.3 : 0.32) + cam(prog(frame, CONVERGE - 30, 40, ease.linear)) * H * 0.25;
	const cy = H * (v ? 0.5 : 0.53) + rise;
	const dim = frame < MID ? 0.12 : 1;
	const hugs = prog(frame, FIRE + 20, 12, ease.out);
	const flash = frame >= MID ? 0.08 * (1 - prog(frame, MID + 1, 6, ease.out)) : 0;
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
			<Defs />
			<NYDefs />
			<g opacity={dim} transform={`translate(${W / 2} ${cy}) scale(${(fs * kick * drift).toFixed(4)}) translate(0 -235)`}>
				<Facade lightAt={MID} hugs={hugs} />
			</g>
			<rect x={0} y={0} width={W} height={H} fill="#FFFFFF" opacity={flash} />
		</svg>
	);
};

// ------------------------------------------------------------------------------------------------- shots 6-7: fireworks and the mark

const BAR = '0,0 52,30 40,37 -12,7'; // one small iso plane, the mark's bar in miniature

const Burst: React.FC<{t0: number; x: number; y: number; r: number; seed: number}> = ({t0, x, y, r, seed}) => {
	const frame = useCurrentFrame();
	const t = frame - t0;
	if (t < -12 || t > 70) return null;
	if (t < 0) {
		// the rocket: a short rising streak
		const k = (t + 12) / 12;
		return <line x1={x} y1={y + 260 * (1 - k)} x2={x} y2={y + 260 * (1 - k) + 50} stroke={GLOW} strokeWidth={4} strokeLinecap="round" opacity={0.8} />;
	}
	const N = 14;
	const out = expoOut(Math.min(1, t / 26));
	const fade = 1 - prog(frame, t0 + 34, 30, ease.in);
	const planes = Array.from({length: N}).map((_, i) => {
		const a = (i / N) * Math.PI * 2 + rand(i, seed) * 0.3;
		const d = r * out * (0.75 + 0.25 * rand(i, seed + 1));
		// stacked for the first frames (the layers), then flying apart
		const stackY = (i % 3) * -10 * (1 - Math.min(1, t / 3));
		const px = x + Math.cos(a) * d;
		const py = y + Math.sin(a) * d + 0.05 * t * t * 0.5 + stackY;
		const rot = (a * 180) / Math.PI + t * (rand(i, seed + 2) - 0.5) * 6;
		return <polygon key={i} points={BAR} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(1.1 + 0.4 * rand(i, seed + 3)).toFixed(2)})`} fill={brandAt(i / (N - 1))} />;
	});
	const sparks = Array.from({length: 24}).map((_, i) => {
		const a = rand(i, seed + 5) * Math.PI * 2;
		const d = r * 0.6 * out * (0.4 + rand(i, seed + 6) * 0.6);
		return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d + 0.04 * t * t} r={2.5} fill={i % 3 ? GLOW : SNOW} opacity={(1 - Math.min(1, t / 40)) * (0.5 + 0.5 * Math.sin(t + i))} />;
	});
	return (
		<g opacity={fade}>
			<circle cx={x} cy={y} r={60 + 80 * out} fill="url(#spark)" opacity={Math.max(0, 1 - t / 10) * 0.8} />
			{sparks}
			{planes}
		</g>
	);
};

const Confetti: React.FC = () => {
	const frame = useCurrentFrame();
	const {W, H} = useStage();
	if (frame < FIRE + 4) return null;
	const t = frame - FIRE - 4;
	const fade = 1 - prog(frame, CONVERGE + 10, 30, ease.in);
	return (
		<g opacity={fade}>
			{Array.from({length: 70}).map((_, i) => {
				const x0 = rand(i, 21) * W;
				const y = -40 + (t * (2.2 + rand(i, 22) * 2.4) + rand(i, 23) * H * 0.3);
				const x = x0 + Math.sin(t / 14 + i) * 30;
				const flip = Math.cos(t / (6 + rand(i, 24) * 6) + i);
				const c = [G1, G2, G3, AMBER, SNOW][i % 5];
				return <rect key={i} x={-6} y={-6} width={12} height={12} fill={c} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(t * 3 + i * 40) % 360}) scale(${flip.toFixed(3)} 1)`} />;
			})}
		</g>
	);
};

const Stars: React.FC = () => {
	const frame = useCurrentFrame();
	const {W, H} = useStage();
	const o = prog(frame, FIRE, 30, ease.out);
	if (o <= 0) return null;
	return (
		<g opacity={o}>
			{Array.from({length: 60}).map((_, i) => (
				<circle key={i} cx={rand(i, 31) * W} cy={rand(i, 32) * H * 0.6} r={1.2 + rand(i, 33) * 1.6} fill={SNOW} opacity={0.35 + 0.35 * Math.sin(frame / 9 + i)} />
			))}
		</g>
	);
};

/** The mark's six bars, as rebuilt in checkedtwice/Logo.tsx (stand-in until the official vector arrives). */
const MARK_BARS = [
	[[404, 62], [686, 225], [576, 289], [294, 126]],
	[[232, 162], [515, 325], [404, 389], [121, 226]],
	[[88, 282], [515, 528], [404, 592], [88, 410]],
	[[88, 482], [515, 728], [404, 792], [88, 610]],
	[[720, 282], [720, 410], [576, 493], [465, 429]],
	[[720, 482], [720, 610], [576, 693], [465, 629]],
];
const MC = [404, 427];

const ShotFireworks: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const {W, H, v} = useStage();
	if (frame < FIRE - 14) return null;
	// the last burst is the mark itself, flung apart; at CONVERGE its planes fly back and lock
	const size = (v ? 300 : 260) * 1;
	const lcy = H * (v ? 0.42 : 0.4);
	const sc = size / 672;
	const t = frame - LAST;
	const apart = t < 0 ? 0 : expoOut(Math.min(1, t / 26)) + 0.15 * Math.min(1, Math.max(0, t - 26) / 46);
	const back = cam(prog(frame, CONVERGE, 14, ease.linear));
	const spread = apart * (1 - back);
	const settle = frame >= LOCK ? 1 + 0.05 * Math.exp(-(frame - LOCK) / 3) * Math.sin((frame - LOCK) / 1.6) : 1;
	const drift = 1 + 0.03 * prog(frame, LOCK, DURATION_WC - LOCK, ease.linear);
	const glint = frame >= LOCK ? Math.max(0, 1 - Math.abs(frame - LOCK - 6) / 8) : 0;
	return (
		<svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
			<NYDefs />
			<defs>
				<linearGradient id="ny-mark" gradientUnits="userSpaceOnUse" x1="88" y1="0" x2="720" y2="0">
					<stop offset="0" stopColor={MARK_GRADIENT[0]} />
					<stop offset="1" stopColor={MARK_GRADIENT[1]} />
				</linearGradient>
			</defs>
			<Stars />
			{BURSTS.map((b, i) => (
				<Burst key={i} t0={b.t} x={b.x * W} y={b.y * H} r={b.r} seed={i * 17 + 3} />
			))}
			{t >= -12 && t < 0 ? <line x1={W / 2} y1={lcy + 300 * (-t / 12)} x2={W / 2} y2={lcy + 300 * (-t / 12) + 60} stroke={GLOW} strokeWidth={5} strokeLinecap="round" /> : null}
			{t >= 0 ? (
				<g transform={`translate(${W / 2} ${lcy}) scale(${(sc * settle * drift).toFixed(4)}) translate(${-MC[0]} ${-MC[1]})`}>
					{t < 10 ? <circle cx={MC[0]} cy={MC[1]} r={(120 + 300 * expoOut(t / 10)) / 1} fill="url(#spark)" opacity={1 - t / 10} /> : null}
					{MARK_BARS.map((pts, i) => {
						const cx = pts.reduce((s, p) => s + p[0], 0) / 4;
						const cy = pts.reduce((s, p) => s + p[1], 0) / 4;
						const a = Math.atan2(cy - MC[1], cx - MC[0]) + (rand(i, 41) - 0.5) * 0.6;
						const d = 900 * spread * (0.8 + 0.4 * rand(i, 42));
						const rot = (rand(i, 43) - 0.5) * 240 * spread;
						const fall = 120 * spread * spread;
						return (
							<polygon
								key={i}
								points={pts.map((p) => p.join(',')).join(' ')}
								fill="url(#ny-mark)"
								transform={`translate(${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d + fall).toFixed(1)}) rotate(${rot.toFixed(1)} ${cx} ${cy})`}
							/>
						);
					})}
				</g>
			) : null}
			{glint > 0 ? (
				<g transform={`translate(${W / 2 + size * 0.3} ${lcy - size * 0.48}) scale(${(glint * 1.4).toFixed(3)})`}>
					<path d="M0 -30 L4 -4 L30 0 L4 4 L0 30 L-4 4 L-30 0 L-4 -4 Z" fill="#FFFFFF" opacity={glint} />
				</g>
			) : null}
			<Confetti />
			{void L}
		</svg>
	);
};

const Wordmark: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const {H, v} = useStage();
	const wm = prog(frame, LOCK + 2, 18, ease.out);
	if (wm <= 0) return null;
	const size = v ? 300 : 260;
	const cy = H * (v ? 0.42 : 0.4);
	const drift = 1 + 0.03 * prog(frame, LOCK, DURATION_WC - LOCK, ease.linear);
	return (
		<AbsoluteFill style={{transform: `scale(${drift.toFixed(4)})`, transformOrigin: `50% ${(cy / H) * 100}%`}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: (cy + size * 0.66) * L.u, textAlign: 'center', fontFamily: theme.fonts.display, fontWeight: 300, fontSize: (v ? 52 : 46) * L.u, letterSpacing: `${(0.22 + (1 - wm) * 0.4).toFixed(3)}em`, color: SNOW, opacity: wm}}>ASSETLINK</div>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------- film

export const Film: React.FC<FilmProps> = (props) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const {v, H} = useStage();
	const inside = frame >= CUTS[0] && frame < DARK ? 0 : 1;
	const black = frame >= DARK && frame < MID ? 0.9 : 0;
	return (
		<FilmShell theme={theme} fonts={LY_FONTS} props={props} background={EDGE}>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 75% 65% at 50% 45%, ${NIGHT} 0%, #0B1024 60%, ${EDGE} 100%)`}} />
			<AbsoluteFill style={{background: '#020308', opacity: black}} />
			<HouseFront />
			<ShotWindows />
			<ShotShoulders />
			<ShotStreet />
			<ShotFireworks />
			<Wordmark />
			<Snow dim={inside} />
			<AbsoluteFill style={{backgroundImage: `url(${staticFile('films/layers/grain.png')})`, backgroundSize: `${512 * L.u}px`, mixBlendMode: 'soft-light', opacity: 0.35, pointerEvents: 'none'}} />

			<Copy text="December 31" at={14} exitAt={60} size={44} y={H * (v ? 0.76 : 0.86)} />
			<Copy text="Here's to the moments worth counting." at={FIRE + 18} exitAt={CONVERGE - 10} y={H * (v ? 0.5 : 0.47)} size={v ? 60 : 62} italic />
			<Copy text="Happy New Year from AssetLink." at={LOCK + 10} exitAt={DURATION_WC + 20} y={H * (v ? 0.62 : 0.64)} />

			{/* sound: the celesta from Christmas opens it; a muffled party and a clock at 60 BPM; one cheer per window;
			    the chant; 1.5 s of silence; then the midnight hit, the crowd, fireworks, glasses, a last distant cheer */}
			<Sfx name="celesta" at={0} dir="sfx-ly" volume={0.5} />
			<Sfx name="wind" at={0} dir="sfx-ly" volume={0.3} />
			<Sfx name="party" at={0} dir="sfx-wc" volume={0.5} />
			{[16, 48, ...POPS, ...CUTS].map((at, k) => (
				<Sfx key={`t${k}`} name="tick" at={at} dir="sfx-wc" volume={0.55} />
			))}
			{(['woo', 'kid', 'dog', 'laugh', 'kid', 'woo'] as const).map((n, k) => (
				<Sfx key={`c${k}`} name={n} at={POPS[k] + 2} dir="sfx-wc" volume={0.5} pitch={k >= 4 ? 1.08 : 1} />
			))}
			<Sfx name="chant" at={CUTS[0] - 2} dir="sfx-wc" volume={0.8} />
			<Sfx name="cheer" at={MID} dir="sfx-wc" volume={0.7} />
			<Sfx name="wind" at={MID + 40} dir="sfx-ly" volume={0.22} />
			<Sfx name="fireworks" at={FIRE - 2} dir="sfx-wc" volume={0.6} />
			<Sfx name="clink" at={FIRE + 30} dir="sfx-wc" volume={0.5} />
			<Sfx name="chime" at={LOCK} dir="sfx-ct" volume={0.5} />
			<Sfx name="cheer" at={LOCK + 24} dir="sfx-wc" volume={0.18} pitch={0.92} />
			<Music src="films/counting/music.wav" at={MID} volume={0.85} fadeOut={30} />
		</FilmShell>
	);
};
