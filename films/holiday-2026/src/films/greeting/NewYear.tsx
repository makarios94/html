import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, FilmProps, FilmShell, Music, prog, Sfx, useLayout} from '../../kit';
import {Ground} from './liquid';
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
const TURN = 48; // the 6 starts to sink
const TURN_DUR = 30;
const GREET = 92; // "Happy New Year" starts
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

export const NewYearFilm: React.FC<FilmProps> = (props) => {
	const frame = useCurrentFrame();
	const {u, isVertical} = useLayout();
	const size = (isVertical ? 300 : 280) * u;
	const settle = 1 + 0.015 * prog(frame, 0, DURATION, ease.soft);
	const blockY = (isVertical ? -120 : -90) * u;
	return (
		<FilmShell theme={theme} fonts={FONTS} glyphs={GLYPHS} props={props} background={LIGHT.base}>
			<Ground W={LIGHT} seed="ny" />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
				<div style={{position: 'relative', transform: `translateY(${blockY}px) scale(${settle})`, textAlign: 'center'}}>
					<Ripple size={size} />
					<Year size={size} />
					<div style={{height: 26 * u}} />
					<Letters text="Happy New Year" at={GREET} size={(isVertical ? 96 : 90) * u} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: NAVY, lineHeight: 1.1}} />
					<div style={{height: 30 * u}} />
					<Letters text="From all of us at AssetLink" at={GREET + 34} step={0.7} size={(isVertical ? 38 : 36) * u} style={{fontFamily: theme.fonts.body, fontWeight: 400, color: 'rgba(21,26,56,0.72)', letterSpacing: '0.01em'}} />
				</div>
			</AbsoluteFill>
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: (isVertical ? 330 : 120) * u}}>
				<div style={{transform: 'scale(0.62)', transformOrigin: '50% 100%'}}>
					<LiquidLogo at={LOGO} dark={false} markSize={170} />
				</div>
			</AbsoluteFill>
			<Sfx name="swish" at={TURN + 4} volume={0.12} pitch={0.9} />
			<Sfx name="sparkle" at={TURN + TURN_DUR - 6} volume={0.14} />
			<Sfx name="chime" at={LOGO + 58} volume={0.18} />
			<Music src="films/greeting-newyear/music.wav" volume={0.9} fadeOut={30} />
		</FilmShell>
	);
};
