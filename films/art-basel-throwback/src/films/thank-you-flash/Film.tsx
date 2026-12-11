import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ease, FilmProps, FilmShell, Music, prog, useLayout} from '../../kit';
import {Mark} from '../four-decembers/Logo';
import {asset} from '../four-decembers/shared';
import {FONTS, GLYPHS, LINING, MARK_GRADIENT, SERIF, theme} from '../four-decembers/theme';

/*
 * Edition V thank-you, v2 "Flash". A new visual language for the after-event post, deliberately not the promo kit:
 * a camera viewfinder, a flash that develops the first photo, a bento grid that reflows on the beat, depth type set
 * BEHIND the guests (cut out on device) with heads breaking out of the card, a racing film strip, and the six bars of
 * the ASSETLINK mark counting the editions to VI. Score: ElevenLabs melodic afro house, 120 BPM; sound design:
 * ElevenLabs camera, film and party effects. Copy: the content plan's Dec 9 recap line.
 */

export const DURATION_TYF = 780;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ty = (n: string) => asset(`ty/${n}.jpg`);
const cut = (n: string) => asset(`ty/cut_${n}.png`);
const sfx = (n: string) => staticFile(`films/art-basel-throwback/sfx-el/${n}.mp3`);
const INK = '#0B0D26';
const GRAD = `linear-gradient(100deg, ${MARK_GRADIENT[0]}, ${MARK_GRADIENT[1]})`;

// ------------------------------------------------------------------------------------------------- cues (frames)
// Score: ElevenLabs take B, 120 BPM, bars on whole 2 s from 0. Every cue sits on a beat (15 frames).
const FLASH = 60;
const GRID = 150;
const DEPTH = 270;
// The score's drop is at 16 s (frame 480): the film strip races into it and brakes onto the toast.
const STRIP = 450;
const TOAST = 495;
const BARS = 600;

const SoundAt: React.FC<{name: string; at: number; volume?: number}> = ({name, at, volume = 0.5}) => (
	<Sequence from={at} layout="none" name={`sfx ${name}`}>
		<Audio src={sfx(name)} volume={volume} />
	</Sequence>
);

// ------------------------------------------------------------------------------------------------- viewfinder

/** The camera's live view before the shot: the terrace, out of focus, racking toward focus. */
const LiveView: React.FC = () => {
	const frame = useCurrentFrame();
	if (frame >= FLASH + 2) return null;
	const focus = interpolate(frame, [0, FLASH - 6], [26, 6], {...clamp, easing: ease.inOut});
	return (
		<AbsoluteFill>
			<Img src={ty('terrace')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${interpolate(frame, [0, FLASH], [1.25, 1.14], clamp).toFixed(4)})`, filter: `blur(${focus.toFixed(1)}px) brightness(0.5) saturate(1.2)`}} />
		</AbsoluteFill>
	);
};

const Viewfinder: React.FC<{until: number}> = ({until}) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const u = L.u;
	if (frame >= until) return null;
	const inset = L.pick({vertical: 110, square: 70}, 80) * u;
	const arm = 70 * u;
	const st = 3 * u;
	const p = frame < 0 ? 0 : 1;
	const out = prog(frame, until - 8, 8, ease.in);
	const blink = Math.floor(frame / 12) % 2 === 0;
	const corner = (pos: React.CSSProperties, bt: string, bl: string) => <div style={{position: 'absolute', width: arm, height: arm, ...pos, borderTop: bt, borderLeft: bl, borderRight: bt === 'none' || bl === 'none' ? undefined : undefined}} />;
	const line = `${st}px solid rgba(255,255,255,0.85)`;
	const label: React.CSSProperties = {position: 'absolute', fontFamily: theme.fonts.body, fontWeight: 600, fontSize: L.pick({vertical: 26, square: 20}, 22) * u, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', ...LINING};
	return (
		<AbsoluteFill style={{opacity: p * (1 - out), pointerEvents: 'none'}}>
			<div style={{position: 'absolute', inset: inset * (1.06 - 0.06 * p)}}>
				{corner({left: 0, top: 0}, line, line)}
				<div style={{position: 'absolute', right: 0, top: 0, width: arm, height: arm, borderTop: line, borderRight: line}} />
				<div style={{position: 'absolute', left: 0, bottom: 0, width: arm, height: arm, borderBottom: line, borderLeft: line}} />
				<div style={{position: 'absolute', right: 0, bottom: 0, width: arm, height: arm, borderBottom: line, borderRight: line}} />
				<div style={{...label, left: arm * 0.4, top: arm * 0.45, display: 'flex', alignItems: 'center', gap: 12 * u}}>
					<span style={{width: 14 * u, height: 14 * u, borderRadius: '50%', background: '#FF3B4E', opacity: blink ? 1 : 0.2}} />
					ASSETLINK · Edition V
				</div>
				<div style={{...label, right: arm * 0.4, bottom: arm * 0.45}}>Dec 3, 2026 · Miami River</div>
				<div style={{position: 'absolute', left: '50%', top: '50%', width: 60 * u, height: 60 * u, transform: 'translate(-50%,-50%)'}}>
					<div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: st, background: 'rgba(255,255,255,0.6)', transform: 'translateX(-50%)'}} />
					<div style={{position: 'absolute', top: '50%', left: 0, right: 0, height: st, background: 'rgba(255,255,255,0.6)', transform: 'translateY(-50%)'}} />
				</div>
			</div>
		</AbsoluteFill>
	);
};

/** A camera flash: a white hit that decays with a warm bloom. */
const Flash: React.FC<{at: number; strength?: number}> = ({at, strength = 1}) => {
	const frame = useCurrentFrame();
	if (frame < at || frame > at + 14) return null;
	const o = interpolate(frame, [at, at + 1, at + 14], [0, 1, 0], {...clamp, easing: ease.out}) * strength;
	return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #FFFFFF 0%, #FFF6E8 55%, #FFE2C4 100%)', opacity: o, pointerEvents: 'none'}} />;
};

/** Warm light leaks drifting across, screen-blended. */
const LightLeak: React.FC<{from: number; to: number; seed?: number}> = ({from, to, seed = 0}) => {
	const frame = useCurrentFrame();
	if (frame < from || frame > to) return null;
	const t = (frame - from) / (to - from);
	const o = Math.sin(Math.PI * t) * 0.55;
	const x = 20 + 60 * t + seed * 10;
	return (
		<AbsoluteFill style={{mixBlendMode: 'screen', opacity: o, pointerEvents: 'none', background: `radial-gradient(ellipse 60% 40% at ${x}% ${30 + seed * 20}%, rgba(255,140,60,0.75) 0%, rgba(255,60,120,0.35) 40%, rgba(0,0,0,0) 75%)`}} />
	);
};

/** Big editorial line: serif italic, words fade up from a soft blur one by one. */
const Editorial: React.FC<{text: string; at: number; exitAt: number; size: number; top: number; align?: 'left' | 'center'; color?: string}> = ({text, at, exitAt, size, top, align = 'left', color = '#FFFFFF'}) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	if (frame < at - 2 || frame > exitAt + 12) return null;
	const out = prog(frame, exitAt, 10, ease.in);
	const words = text.split(' ');
	return (
		<div style={{position: 'absolute', left: L.safe.left, right: L.safe.left, top, textAlign: align, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: size, lineHeight: 0.95, letterSpacing: '-0.02em', color, textShadow: '0 6px 40px rgba(0,0,0,0.45)', opacity: 1 - out, filter: out ? `blur(${(out * 12).toFixed(1)}px)` : undefined}}>
			{words.map((w, i) => {
				const p = prog(frame, at + i * 5, 16, ease.out);
				return (
					<span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: p, transform: `translateY(${((1 - p) * 0.25).toFixed(3)}em)`, filter: p < 1 ? `blur(${((1 - p) * 10).toFixed(1)}px)` : undefined}}>
						{w + (i < words.length - 1 ? ' ' : '')}
					</span>
				);
			})}
		</div>
	);
};

// ------------------------------------------------------------------------------------------------- 1-2. flash reveal

const Reveal: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	if (frame < FLASH || frame >= GRID + 10) return null;
	const dev = prog(frame, FLASH, 22, ease.out);
	const s = interpolate(frame, [FLASH, GRID + 10], [1.12, 1.02], clamp);
	const out = prog(frame, GRID - 4, 12, ease.inOut);
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<Img src={ty('terrace')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s.toFixed(4)})`, filter: `brightness(${(2.4 - 1.5 * dev).toFixed(3)}) contrast(${(0.55 + 0.5 * dev).toFixed(3)}) saturate(${(0.3 + 0.9 * dev).toFixed(3)})`}} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(11,13,38,0.15) 0%, rgba(11,13,38,0) 40%, rgba(11,13,38,0.75) 100%)'}} />
			<Editorial text="Thank you," at={FLASH + 14} exitAt={GRID - 6} size={L.pick({vertical: 190, square: 150}, 170) * L.u} top={L.height * L.pick({vertical: 0.6, square: 0.52}, 0.56)} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------- 3. bento grid

type Rect = {x: number; y: number; w: number; h: number};
type Tile = {id: string; photo?: string};
const TILES: Tile[] = [{id: 'talk', photo: 'talk'}, {id: 'smile', photo: 'smile'}, {id: 'friends', photo: 'friends'}, {id: 'table', photo: 'table'}, {id: 'group', photo: 'group'}, {id: 'text'}];
// Each step: the beat it lands on and the tiles' cells in a 0-1 box (x, y, w, h).
const STEPS: {at: number; cells: Record<string, [number, number, number, number]>}[] = [
	{at: GRID, cells: {talk: [0, 0, 1, 1]}},
	{at: GRID + 15, cells: {talk: [0, 0, 1, 0.5], smile: [0, 0.5, 1, 0.5]}},
	{at: GRID + 30, cells: {talk: [0, 0, 1, 0.5], smile: [0, 0.5, 0.5, 0.5], friends: [0.5, 0.5, 0.5, 0.5]}},
	{at: GRID + 45, cells: {talk: [0, 0, 0.5, 0.5], table: [0.5, 0, 0.5, 0.5], smile: [0, 0.5, 0.5, 0.5], friends: [0.5, 0.5, 0.5, 0.5]}},
	{at: GRID + 75, cells: {talk: [0, 0, 0.5, 1 / 3], table: [0.5, 0, 0.5, 1 / 3], text: [0, 1 / 3, 1, 1 / 3], smile: [0, 2 / 3, 1 / 3, 1 / 3], friends: [1 / 3, 2 / 3, 1 / 3, 1 / 3], group: [2 / 3, 2 / 3, 1 / 3, 1 / 3]}},
];

const Bento: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const u = L.u;
	if (frame < GRID - 2 || frame >= DEPTH + 6) return null;
	const pad = L.pick({vertical: 70, square: 60}, 64) * u;
	const box: Rect = L.isVertical ? {x: pad, y: L.safe.top - 40 * u, w: L.width - 2 * pad, h: L.height - L.safe.top - L.safe.bottom + 120 * u} : {x: pad, y: pad, w: L.width - 2 * pad, h: L.height - 2 * pad};
	const gap = 14 * u;
	const out = prog(frame, DEPTH - 10, 14, ease.in);
	// Where a tile sits at this frame: eased from its cell in the previous step to its cell in the current one.
	const rectOf = (id: string): {r: Rect; p: number} | null => {
		let cur = -1;
		STEPS.forEach((s, i) => {
			if (frame >= s.at - 1) cur = i;
		});
		if (cur < 0 || !STEPS[cur].cells[id]) return null;
		const c = STEPS[cur].cells[id];
		const prev = cur > 0 ? STEPS[cur - 1].cells[id] : undefined;
		const p = prog(frame, STEPS[cur].at, 12, ease.out);
		const from = prev ?? [c[0] + c[2] / 2, c[1] + c[3] / 2, 0, 0];
		const lerp = (k: number) => from[k] + (c[k] - from[k]) * p;
		return {r: {x: box.x + lerp(0) * box.w, y: box.y + lerp(1) * box.h, w: lerp(2) * box.w, h: lerp(3) * box.h}, p: prev ? 1 : p};
	};
	return (
		<AbsoluteFill style={{background: INK, opacity: 1 - out, transform: `scale(${(1 + 0.08 * out).toFixed(4)})`}}>
			{TILES.map((t) => {
				const at = rectOf(t.id);
				if (!at) return null;
				const {r, p} = at;
				const beatPunch = 1 + 0.025 * Math.max(0, 1 - ((frame - GRID) % 15) / 6);
				return (
					<div key={t.id} style={{position: 'absolute', left: r.x + gap / 2, top: r.y + gap / 2, width: Math.max(0, r.w - gap), height: Math.max(0, r.h - gap), borderRadius: 22 * u, overflow: 'hidden', opacity: p, background: t.photo ? '#000' : GRAD}}>
						{t.photo ? (
							<Img src={ty(t.photo)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${(1.08 * beatPunch).toFixed(4)})`}} />
						) : (
							<div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 30 * u, boxSizing: 'border-box'}}>
								<div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: L.pick({vertical: 84, square: 56}, 68) * u, lineHeight: 1.05, color: '#FFFFFF', textAlign: 'center', opacity: prog(frame, GRID + 84, 14, ease.out), transform: `translateY(${((1 - prog(frame, GRID + 84, 14, ease.out)) * 20 * u).toFixed(1)}px)`}}>for being<br />in the room.</div>
							</div>
						)}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------- 4. depth type

/** A photo card with the guests cut out: the word sits between the photo and the people, heads break the top edge. */
const DepthCard: React.FC<{photo: string; word: string; from: number; to: number; dir: number}> = ({photo, word, from, to, dir}) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const u = L.u;
	if (frame < from - 2 || frame >= to) return null;
	const t = (frame - from) / (to - from);
	const inP = prog(frame, from, 14, ease.out);
	const w = L.width - 2 * L.pick({vertical: 60, square: 120}, 90) * u;
	const h = w * L.pick({vertical: 0.95, square: 2 / 3}, 0.8);
	const cy = L.height * L.pick({vertical: 0.53, square: 0.58}, 0.55);
	const tilt = (1 - inP) * dir * 8;
	const bgS = 1.04 + 0.04 * t;
	const cutS = 1.12 + 0.06 * t;
	const wordX = interpolate(t, [0, 1], [dir * 60, -dir * 60]) * u;
	// Long words shrink so they always span the frame without clipping (serif italic is about 0.5 em a letter).
	const size = Math.min(L.pick({vertical: 300, square: 240}, 270) * u, (L.width * 0.94) / (word.length * 0.5));
	const radius = 26 * u;
	const left = L.width / 2 - w / 2;
	const top = cy - h / 2;
	return (
		<AbsoluteFill style={{transform: `perspective(${2000 * u}px) rotateY(${tilt.toFixed(2)}deg) scale(${(0.9 + 0.1 * inP).toFixed(4)})`, opacity: Math.min(1, inP * 2)}}>
			{/* the card and its photo */}
			<div style={{position: 'absolute', left, top, width: w, height: h, borderRadius: radius, overflow: 'hidden', boxShadow: `0 ${30 * u}px ${70 * u}px rgba(0,0,0,0.55)`}}>
				<Img src={ty(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${bgS.toFixed(4)})`, filter: 'brightness(0.78)'}} />
			</div>
			{/* the word, behind the people */}
			<div style={{position: 'absolute', left: 0, right: 0, top: cy - h / 2 - size * 0.62, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: size, lineHeight: 1, letterSpacing: '-0.03em', color: '#FFFFFF', transform: `translateX(${wordX.toFixed(1)}px)`, opacity: prog(frame, from + 4, 12, ease.out), whiteSpace: 'nowrap'}}>{word}</div>
			{/* the people, a little bigger than their photo, anchored at the card's bottom edge so heads break out of the top */}
			<div style={{position: 'absolute', left, top, width: w, height: h, borderBottomLeftRadius: radius, borderBottomRightRadius: radius, overflow: 'visible', clipPath: `inset(-40% 0 0 0 round 0 0 ${radius}px ${radius}px)`}}>
				<Img src={cut(photo)} style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${cutS.toFixed(4)})`, transformOrigin: '50% 100%', filter: `drop-shadow(0 ${10 * u}px ${24 * u}px rgba(0,0,0,0.5))`}} />
			</div>
		</AbsoluteFill>
	);
};

const DEPTHS = [
	{photo: 'laugh', word: 'Five', from: DEPTH},
	{photo: 'pair', word: 'Decembers.', from: DEPTH + 45},
	{photo: 'three', word: 'One', from: DEPTH + 90},
	{photo: 'trio', word: 'room.', from: DEPTH + 135},
];

// ------------------------------------------------------------------------------------------------- 5. film strip

const STRIP_PHOTOS = ['talk', 'smile', 'friends', 'table', 'group', 'three', 'pair', 'laugh', 'trio', 'toast'];
const FilmStrip: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const u = L.u;
	if (frame < STRIP - 2 || frame >= TOAST + 12) return null;
	const fh = L.pick({vertical: 520, square: 420}, 460) * u;
	const fw = fh * 1.5;
	const gap = 26 * u;
	const step = fw + gap;
	const total = step * (STRIP_PHOTOS.length - 1);
	// Fast at first, braking hard onto the last frame (the toast), centred.
	const p = prog(frame, STRIP, TOAST - STRIP, ease.out);
	const x = L.width / 2 - fw / 2 - p * total;
	const speed = (1 - p) * 1.0;
	const zoom = prog(frame, TOAST - 2, 14, ease.inOut);
	const sp = 26 * u;
	return (
		<AbsoluteFill style={{background: INK, transform: `scale(${(1 + zoom * 1.1).toFixed(4)})`, opacity: 1 - zoom}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: L.height / 2 - fh / 2 - sp * 2.2, height: fh + sp * 4.4, background: '#0A0A0A', transform: 'rotate(-4deg)'}}>
				{/* sprockets */}
				{[0, 1].map((row) => (
					<div key={row} style={{position: 'absolute', left: 0, right: 0, top: row ? undefined : sp * 0.6, bottom: row ? sp * 0.6 : undefined, height: sp, backgroundImage: `repeating-linear-gradient(90deg, rgba(255,255,255,0.85) 0 ${sp * 0.9}px, transparent ${sp * 0.9}px ${sp * 2}px)`, backgroundPositionX: x % (sp * 2), borderRadius: 4 * u}} />
				))}
				{STRIP_PHOTOS.map((n, i) => {
					const fx = x + i * step;
					if (fx > L.width + fw || fx < -fw * 2) return null;
					return (
						<div key={n + i} style={{position: 'absolute', left: fx, top: sp * 2.2, width: fw, height: fh, overflow: 'hidden', borderRadius: 6 * u, filter: speed > 0.15 ? `blur(${(speed * 6 * u).toFixed(1)}px)` : undefined}}>
							<Img src={ty(n)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------- 6. the toast

const Toast: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const u = L.u;
	if (frame < TOAST || frame >= BARS + 8) return null;
	const inP = prog(frame, TOAST, 16, ease.out);
	const t = (frame - TOAST) / (BARS - TOAST);
	const out = prog(frame, BARS - 6, 12, ease.in);
	const size = L.pick({vertical: 300, square: 230}, 260) * u;
	// Vertical: the couple is centred by focus; the cut-out uses the same cover crop so it stays registered.
	const pos = '50% 40%';
	const s = 1.02 + 0.06 * t;
	return (
		<AbsoluteFill style={{opacity: inP * (1 - out)}}>
			<Img src={ty('toast')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${s.toFixed(4)})`, filter: 'brightness(0.72)'}} />

			<Img src={cut('toast')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${(s * 1.0).toFixed(4)})`}} />
			{/* The couple fills the top of the frame, so here the word sits in front, over a soft shade. */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(11,13,38,0) 45%, rgba(11,13,38,0.75) 100%)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: L.height * L.pick({vertical: 0.66, square: 0.74}, 0.7), textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: size, lineHeight: 1, color: '#FFFFFF', letterSpacing: '-0.03em', opacity: prog(frame, TOAST + 8, 14, ease.out), transform: `scale(${(0.92 + 0.08 * prog(frame, TOAST + 8, 20, ease.out)).toFixed(4)})`}}>Cheers.</div>
			<LightLeak from={TOAST} to={BARS} seed={1} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------- 7. six bars, six editions

const BAR_POLYS = [
	'404,62 686,225 576,289 294,126',
	'232,162 515,325 404,389 121,226',
	'88,282 515,528 404,592 88,410',
	'88,482 515,728 404,792 88,610',
	'720,282 720,410 576,493 465,429',
	'720,482 720,610 576,693 465,629',
];
const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

const SixBars: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const u = L.u;
	if (frame < BARS - 4) return null;
	const markW = L.pick({vertical: 380, square: 280}, 320) * u;
	const lit = (i: number) => prog(frame, BARS + 6 + i * 7, 8, ease.out);
	const sixth = prog(frame, BARS + 6 + 5 * 7, 10, ease.out);
	const counter = Math.min(5, Math.floor(Math.max(0, frame - (BARS + 6)) / 7));
	const line = prog(frame, BARS + 52, 16, ease.out);
	const word = prog(frame, BARS + 66, 16, ease.out);
	const big = L.pick({vertical: 104, square: 72}, 88) * u;
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse 70% 50% at 50% 42%, #1B1A5C 0%, ${INK} 70%)`, opacity: prog(frame, BARS - 4, 10, ease.out), alignItems: 'center', justifyContent: 'center'}}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 * u}}>
				<div style={{position: 'relative', width: markW, height: markW * (770 / 672)}}>
					<svg viewBox="68 42 672 770" width="100%" height="100%" style={{overflow: 'visible'}}>
						<defs>
							<linearGradient id="six" gradientUnits="userSpaceOnUse" x1="88" y1="0" x2="720" y2="0">
								<stop offset="0" stopColor={MARK_GRADIENT[0]} />
								<stop offset="1" stopColor={MARK_GRADIENT[1]} />
							</linearGradient>
						</defs>
						{BAR_POLYS.map((pts, i) =>
							i < 5 ? (
								<polygon key={i} points={pts} fill="url(#six)" opacity={lit(i)} transform={`translate(${((1 - lit(i)) * -60).toFixed(1)} ${((1 - lit(i)) * 35).toFixed(1)})`} />
							) : (
								<polygon key={i} points={pts} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={6} strokeDasharray="14 10" opacity={sixth * (0.6 + 0.4 * Math.sin(frame * 0.25))} />
							),
						)}
					</svg>
				</div>
				<div style={{fontFamily: theme.fonts.body, fontWeight: 600, fontSize: L.pick({vertical: 30, square: 24}, 26) * u, letterSpacing: '0.3em', color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', ...LINING}}>Edition {NUMERALS[counter]}</div>
				<div style={{textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: big, lineHeight: 1.05, color: '#FFFFFF', opacity: line, transform: `translateY(${((1 - line) * 20 * u).toFixed(1)}px)`}}>
					See you at<br /><span style={{backgroundImage: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', fontStyle: 'normal', fontFamily: theme.fonts.display, fontWeight: 800}}>Edition VI.</span>
				</div>
				<div style={{fontFamily: theme.fonts.display, fontWeight: 300, fontSize: L.pick({vertical: 40, square: 32}, 36) * u, letterSpacing: '0.24em', color: '#FFFFFF', opacity: word}}>ASSETLINK</div>
			</div>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------- film

export const Film: React.FC<FilmProps> = (props) => {
	return (
		<FilmShell theme={theme} fonts={FONTS} glyphs={GLYPHS} props={props} background={INK}>
			<LiveView />
			<Viewfinder until={FLASH + 4} />
			<Reveal />
			<LightLeak from={FLASH} to={GRID + 10} />
			<Flash at={FLASH} />
			<Bento />
			{DEPTHS.map((d, i) => (
				<DepthCard key={d.photo} photo={d.photo} word={d.word} from={d.from} to={i < 3 ? DEPTHS[i + 1].from + 2 : STRIP + 2} dir={i % 2 ? -1 : 1} />
			))}
			{DEPTHS.map((d) => (
				<Flash key={`f${d.photo}`} at={d.from} strength={0.7} />
			))}
			<FilmStrip />
			<Flash at={TOAST} strength={0.6} />
			<Toast />
			<SixBars />
			{/* sound design */}
			<SoundAt name="flash-charge" at={FLASH - 44} volume={0.55} />
			<SoundAt name="shutter" at={FLASH - 1} volume={0.8} />
			<SoundAt name="party" at={FLASH} volume={0.22} />
			{STEPS.map((s) => (
				<SoundAt key={s.at} name="snap" at={s.at - 1} volume={0.5} />
			))}
			{DEPTHS.map((d) => (
				<SoundAt key={`s${d.photo}`} name="shutter" at={d.from - 1} volume={0.6} />
			))}
			<SoundAt name="film" at={STRIP - 4} volume={0.5} />
			<SoundAt name="clink" at={TOAST + 10} volume={0.7} />
			<Music src="films/art-basel-throwback/music-ty-el.wav" volume={0.85} fadeOut={30} />
		</FilmShell>
	);
};
