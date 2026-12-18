import React from 'react';
import {ease, prog} from '../../kit';
import {LINING, SERIF, theme} from './theme';

export const DISPLAY = theme.fonts.display;
export const BODY = theme.fonts.body;

export const fmt = (v: number, dp = 0) => {
	const s = Math.abs(v).toLocaleString('en-US', {minimumFractionDigits: dp, maximumFractionDigits: dp});
	return (v < 0 ? '\u2212' : '') + s;
};

/** Eased count from 0 (or `from`) to `to`, starting at local time `at`. */
export const count = (t: number, at: number, dur: number, to: number, from = 0) => from + (to - from) * prog(t, at, dur, ease.out);

/** A number in the display face. */
export const Num: React.FC<{children: React.ReactNode; size: number; color: string; weight?: number; style?: React.CSSProperties}> = ({children, size, color, weight = 800, style}) => (
	<span style={{fontFamily: DISPLAY, fontWeight: weight, fontSize: size, color, letterSpacing: '-0.02em', lineHeight: 1, ...LINING, ...style}}>{children}</span>
);

export const Small: React.FC<{children: React.ReactNode; size: number; color: string; weight?: number; style?: React.CSSProperties}> = ({children, size, color, weight = 500, style}) => (
	<div style={{fontFamily: BODY, fontWeight: weight, fontSize: size, color, lineHeight: 1.28, ...style}}>{children}</div>
);

export const Caps: React.FC<{children: React.ReactNode; size: number; color: string; style?: React.CSSProperties}> = ({children, size, color, style}) => (
	<div style={{fontFamily: BODY, fontWeight: 600, fontSize: size, color, letterSpacing: '0.14em', textTransform: 'uppercase', lineHeight: 1.2, ...style}}>{children}</div>
);

/** Rise-in for any block: opacity and a short lift, eased, no overshoot. */
export const rise = (t: number, at: number, dist: number, dur = 16): React.CSSProperties => {
	const p = prog(t, at, dur, ease.out);
	return {opacity: p, transform: `translateY(${((1 - p) * dist).toFixed(2)}px)`};
};

/** Headline: words rise one after another out of a mask. */
export const Words: React.FC<{text: string; t: number; at: number; size: number; color: string; accent?: string; accentWords?: string[]; u: number}> = ({
	text,
	t,
	at,
	size,
	color,
	accent,
	accentWords = [],
	u,
}) => {
	const words = text.split(' ');
	return (
		<div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.022em', color, ...LINING}}>
			{words.map((w, i) => {
				const p = prog(t, at + i * 2, 18, ease.out);
				const hit = accentWords.includes(w.replace(/[.,:]/g, ''));
				return (
					<span key={i} style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: 0.1 * size, marginBottom: -0.1 * size}}>
						<span style={{display: 'inline-block', transform: `translateY(${((1 - p) * 1.15 * size).toFixed(2)}px)`, color: hit && accent ? accent : color}}>
							{w}
							{i < words.length - 1 ? '\u00A0' : ''}
						</span>
					</span>
				);
			})}
			<span style={{display: 'none'}}>{u}</span>
		</div>
	);
};

export const Serif: React.FC<{children: React.ReactNode; size: number; color: string; style?: React.CSSProperties}> = ({children, size, color, style}) => (
	<div style={{fontFamily: SERIF, fontWeight: 400, fontSize: size, color, lineHeight: 1.3, ...style}}>{children}</div>
);

/** A drawn arrow (the loaded font subsets have no arrow glyph). */
export const Arrow: React.FC<{size: number; color: string; weight?: number; style?: React.CSSProperties}> = ({size, color, weight = 0.09, style}) => (
	<svg width={size} height={size * 0.6} viewBox="0 0 100 60" style={{display: 'inline-block', verticalAlign: 'middle', ...style}}>
		<path d="M4 30 H92 M66 6 L92 30 L66 54" fill="none" stroke={color} strokeWidth={weight * 100} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);
