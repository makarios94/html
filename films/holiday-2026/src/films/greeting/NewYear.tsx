import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, FilmProps, FilmShell, Music, prog, Sfx, useLayout} from '../../kit';
import {noise2D} from '@remotion/noise';
import {Ground, Rise} from './liquid';
import {LiquidLogo} from './LiquidLogo';
import {FONTS, GLYPHS, LINING, MARK_GRADIENT, NAVY, SERIF, theme} from './theme';
import {LIGHT} from './world';

/*
 * The New Year greeting, built on a different idea from the Christmas one: a light ground, the year turning over
 * (the 6 sinks out under a water line and the 7 rises through it), "Happy New Year" under it, and the liquid mark
 * forming small at the foot of the frame as a sign-off.
 */
export const FPS = 30;
export const DURATION = 12 * FPS;
const TURN = 36; // the 6 starts to sink
const TURN_DUR = 30;
const GREET = 72; // "Happy New Year" starts
const LOGO = 212; // liquid starts; locks at 270 (9 s), on the music's last chord

const Letters: React.FC<{text: string; at: number; size: number; style: React.CSSProperties; step?: number}> = ({text, at, size, style, step = 1.6}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{display: 'flex', justifyContent: 'center', whiteSpace: 'pre'}}>
			{[...text].map((ch, i) => {
				const p = prog(frame, at + i * step, 24, ease.out);
				return (
					<span key={i} style={{...style, fontSize: size, display: 'inline-block', opacity: p, filter: `blur(${(1 - p) * size * 0.12}px)`, transform: `translateY(${(1 - p) * size * 0.22}px)`}}>
						{ch}
					</span>
				);
			})}
		</div>
	);
};

const gradientText = (flow: number): React.CSSProperties => ({
	backgroundImage: `linear-gradient(100deg, ${MARK_GRADIENT[0]}, ${MARK_GRADIENT[1]}, ${MARK_GRADIENT[0]})`,
	backgroundSize: '200% 100%',
	backgroundPosition: `${flow % 200}% 0`,
	WebkitBackgroundClip: 'text',
	backgroundClip: 'text',
	color: 'transparent',
});

const Year: React.FC<{size: number}> = ({size}) => {
	const frame = useCurrentFrame();
	const {u} = useLayout();
	const p = prog(frame, TURN, TURN_DUR, ease.inOut);
	const enter = prog(frame, -24, 30, ease.out);
	const digit: React.CSSProperties = {fontFamily: theme.fonts.display, fontWeight: 300, fontSize: size, lineHeight: 1, color: NAVY, ...LINING};
	const cellH = size * 1.06;
	// The water line rises through the last cell; the 6 sinks below it and the 7 rises above it.
	const line = cellH * (1 - p);
	const wave = size * 0.06 * Math.sin(Math.PI * p);
	return (
		<div style={{display: 'flex', justifyContent: 'center', opacity: enter, transform: `translateY(${(1 - enter) * 30 * u}px)`}}>
			{['2', '0', '2'].map((d, i) => (
				<span key={i} style={{...digit, display: 'inline-block', width: size * 0.62, textAlign: 'center'}}>
					{d}
				</span>
			))}
			<span style={{position: 'relative', display: 'inline-block', width: size * 0.62, height: cellH, overflow: 'hidden'}}>
				<span style={{...digit, position: 'absolute', inset: 0, textAlign: 'center', transform: `translateY(${p * cellH * 0.35}px)`, opacity: 1 - p * 0.4, clipPath: `inset(0 0 ${cellH - line}px 0)`}}>6</span>
				<span style={{...digit, ...gradientText(frame * 1.2), position: 'absolute', inset: 0, textAlign: 'center', transform: `translateY(${(1 - p) * cellH * 0.22}px)`, clipPath: `inset(${line}px 0 0 0)`}}>7</span>
				{p > 0 && p < 1 && (
					<svg width={size * 0.62} height={cellH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
						<path d={`M ${-20 * u} ${line} Q ${size * 0.31} ${line - 2 * wave} ${size * 0.62 + 20 * u} ${line}`} stroke={`url(#nyline)`} strokeWidth={5 * u} fill="none" strokeLinecap="round" />
						<defs>
							<linearGradient id="nyline" x1="0" x2="1">
								<stop offset="0" stopColor={MARK_GRADIENT[0]} />
								<stop offset="1" stopColor={MARK_GRADIENT[1]} />
							</linearGradient>
						</defs>
					</svg>
				)}
			</span>
		</div>
	);
};

/** One soft ring spreads from the turned digit when the 7 settles. */
const Ripple: React.FC<{size: number}> = ({size}) => {
	const frame = useCurrentFrame();
	const {u} = useLayout();
	const r = prog(frame, TURN + TURN_DUR - 6, 50, ease.out);
	if (r <= 0 || r >= 1) return null;
	const d = size * (0.6 + 2.4 * r);
	return (
		<div style={{position: 'absolute', left: '50%', top: '50%', width: d, height: d * 0.5, marginLeft: -d / 2 + size * 0.93, marginTop: -d * 0.25 + size * 0.5, borderRadius: '50%', border: `${(4 - 3 * r) * u}px solid rgba(63,127,249,${0.5 * (1 - r)})`}} />
	);
};

/** Small slanted bars in the brand gradient, echoing the mark's bars. They drift round the edges of page 1. */
const Shards: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height, u} = useLayout();
	const spots = [
		[0.1, 0.12], [0.86, 0.1], [0.93, 0.34], [0.06, 0.4], [0.16, 0.7], [0.88, 0.66], [0.72, 0.9], [0.28, 0.9], [0.5, 0.06], [0.97, 0.86], [0.03, 0.9], [0.62, 0.2],
	];
	const pop = prog(frame, TURN + TURN_DUR - 8, 40, ease.out);
	return (
		<AbsoluteFill>
			{spots.map(([x, y], i) => {
				const a = prog(frame, 4 + i * 3, 30, ease.out);
				const dx = noise2D('sx', i, frame / 120) * 40 * u;
				const dy = noise2D('sy', i, frame / 120) * 40 * u - frame * 0.25 * u;
				const s = (0.6 + (i % 4) * 0.22) * (1 + 0.12 * Math.sin(Math.PI * pop));
				const w = 110 * u * s;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x * width - w / 2 + dx,
							top: y * height + dy,
							width: w,
							height: w * 0.26,
							borderRadius: w * 0.13,
							background: `linear-gradient(90deg, ${MARK_GRADIENT[0]}, ${MARK_GRADIENT[1]})`,
							opacity: a * (0.16 + (i % 3) * 0.1),
							transform: `rotate(${-30 + (i % 2 ? 60 : 0) + noise2D('r', i, frame / 200) * 10}deg)`,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

/** When the 7 lands, a small burst of brand bars springs out from it and fades. */
const Burst: React.FC<{size: number}> = ({size}) => {
	const frame = useCurrentFrame();
	const {u} = useLayout();
	const t = prog(frame, TURN + TURN_DUR - 6, 34, ease.out);
	if (t <= 0 || t >= 1) return null;
	const cx = size * 0.93;
	const cy = size * 0.5;
	return (
		<div style={{position: 'absolute', left: '50%', top: 0, width: 0, height: 0}}>
			{Array.from({length: 12}, (_, i) => {
				const ang = (i / 12) * Math.PI * 2 + 0.3;
				const d = size * (0.35 + 0.55 * t) * (i % 2 ? 0.8 : 1);
				const w = 34 * u * (1 - 0.5 * t);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: cx + Math.cos(ang) * d - w / 2,
							top: cy + Math.sin(ang) * d * 0.8,
							width: w,
							height: w * 0.3,
							borderRadius: w,
							background: `linear-gradient(90deg, ${MARK_GRADIENT[0]}, ${MARK_GRADIENT[1]})`,
							opacity: 1 - t,
							transform: `rotate(${(ang * 180) / Math.PI}deg)`,
						}}
					/>
				);
			})}
		</div>
	);
};

const Signoff: React.FC<{at: number; size: number}> = ({at, size}) => {
	const lead = 'From all of us at ';
	return (
		<div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline'}}>
			<Letters text={lead} at={at} step={0.7} size={size} style={{fontFamily: theme.fonts.body, fontWeight: 400, color: 'rgba(21,26,56,0.78)'}} />
			<Letters text="AssetLink" at={at + lead.length * 0.7 + 2} step={1.2} size={size * 1.08} style={{fontFamily: theme.fonts.display, fontWeight: 700, ...gradientText(0)}} />
		</div>
	);
};

/** Page 2: gradient threads draw in from the edges and link at the centre, where the liquid mark forms. */
const Threads: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const {width, height, u, isVertical} = useLayout();
	const cx = width / 2;
	const cy = height / 2 - 78 * u - (isVertical ? 70 * u : 0);
	return (
		<svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
			<defs>
				<linearGradient id="thr" x1="0" x2="1" y1="0" y2="1">
					<stop offset="0" stopColor={MARK_GRADIENT[0]} />
					<stop offset="1" stopColor={MARK_GRADIENT[1]} />
				</linearGradient>
			</defs>
			{Array.from({length: 8}, (_, i) => {
				const ang = (i / 8) * Math.PI * 2 + 0.4;
				const R = Math.max(width, height) * 0.75;
				const sx = cx + Math.cos(ang) * R;
				const sy = cy + Math.sin(ang) * R;
				const bend = (i % 2 ? 1 : -1) * 260 * u;
				const mx = (sx + cx) / 2 + Math.cos(ang + Math.PI / 2) * bend;
				const my = (sy + cy) / 2 + Math.sin(ang + Math.PI / 2) * bend;
				const draw = prog(frame, at + i * 2, 36, ease.inOut);
				const retract = prog(frame, at + 22 + i * 2, 30, ease.inOut);
				const L = 1000;
				return (
					<path
						key={i}
						d={`M ${sx} ${sy} Q ${mx} ${my} ${cx} ${cy}`}
						pathLength={L}
						fill="none"
						stroke="url(#thr)"
						strokeWidth={(i % 3 ? 3 : 5) * u}
						strokeLinecap="round"
						strokeDasharray={`${L * (draw - retract)} ${L}`}
						strokeDashoffset={-L * retract}
						opacity={0.85}
					/>
				);
			})}
		</svg>
	);
};

/** After the lock, two thin rings keep turning slowly round the mark so the page never sits still. */
const Orbits: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const {u, isVertical} = useLayout();
	const a = prog(frame, at, 40, ease.out);
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: isVertical ? 140 : 0}}>
			{[0, 1].map((k) => {
				const d = (k ? 720 : 560) * u;
				return (
					<div
						key={k}
						style={{
							position: 'absolute',
							width: d,
							height: d,
							borderRadius: '50%',
							border: `${2 * u}px solid rgba(111,208,255,${0.22 * a})`,
							borderTopColor: `rgba(116,70,255,${0.7 * a})`,
							transform: `rotate(${(frame - at) * (k ? -0.5 : 0.8)}deg)`,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

const PAGE2 = 190;

export const NewYearFilm: React.FC<FilmProps> = (props) => {
	const frame = useCurrentFrame();
	const {u, height, isVertical} = useLayout();
	const size = (isVertical ? 300 : 280) * u;
	const settle = 1 + 0.02 * prog(frame, 0, PAGE2, ease.soft);
	const leave = prog(frame, PAGE2, 26, ease.inOut);
	const blockY = (isVertical ? -40 : -20) * u;
	return (
		<FilmShell theme={theme} fonts={FONTS} glyphs={GLYPHS} props={props} background={LIGHT.base}>
			{frame < PAGE2 + 30 && (
				<AbsoluteFill style={{transform: `translateY(${-leave * 0.16 * height}px)`}}>
					<Ground W={LIGHT} seed="ny" />
					<Shards />
					<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
						<div style={{position: 'relative', transform: `translateY(${blockY}px) scale(${settle})`, textAlign: 'center'}}>
							<Burst size={size} />
							<Year size={size} />
							<div style={{height: 26 * u}} />
							<Letters text="Happy New Year" at={GREET} size={(isVertical ? 104 : 96) * u} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: NAVY, lineHeight: 1.1}} />
							<div style={{height: 34 * u}} />
							<Signoff at={GREET + 26} size={(isVertical ? 44 : 42) * u} />
						</div>
					</AbsoluteFill>
				</AbsoluteFill>
			)}
			<Rise at={PAGE2} dur={26}>
				<AbsoluteFill style={{background: '#05071A'}} />
				<EndGlow at={PAGE2 + 10} />
				<Threads at={LOGO - 6} />
				<Orbits at={LOGO + 58} />
				<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: isVertical ? 140 : 0}}>
					<LiquidLogo at={LOGO} dark markSize={isVertical ? 330 : 300} />
				</AbsoluteFill>
			</Rise>
			<Sfx name="swish" at={TURN + 4} volume={0.12} pitch={0.9} />
			<Sfx name="sparkle" at={TURN + TURN_DUR - 6} volume={0.14} />
			<Sfx name="whoosh" at={PAGE2 + 2} volume={0.16} />
			<Sfx name="swell" at={LOGO + 40} volume={0.18} />
			<Sfx name="chime" at={LOGO + 58} volume={0.2} />
			<Music src="films/greeting-newyear/music.wav" volume={0.9} fadeOut={30} />
		</FilmShell>
	);
};

const EndGlow: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const {width, height, isVertical} = useLayout();
	const p = prog(frame, at - 20, 60, ease.out);
	const breathe = 1 + 0.04 * Math.sin((frame - at) / 22);
	const r = Math.max(width, height) * 0.42 * (0.6 + 0.4 * p) * breathe;
	return <AbsoluteFill style={{background: `radial-gradient(${r}px ${r * 0.85}px at 50% ${isVertical ? 45 : 47}%, rgba(116,70,255,${0.42 * p}), rgba(34,164,246,${0.12 * p}) 55%, transparent 75%)`}} />;
};
