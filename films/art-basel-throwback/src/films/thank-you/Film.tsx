import React from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame} from 'remotion';
import {ease, FilmProps, FilmShell, Grain, Music, prog, Sfx, useLayout} from '../../kit';
import {Kinetic} from '../four-decembers/kinetic';
import {Logo} from '../four-decembers/Logo';
import {Knockout, NIGHT, Pop, Tag, Year} from '../four-decembers/motion';
import {asset} from '../four-decembers/shared';
import {FONTS, GLYPHS, LINING, theme} from '../four-decembers/theme';

/*
 * Edition V thank-you, posted after the 5th Annual Art Basel Evening (Thursday, Dec 3, 2026). Copy is the content
 * plan's Dec 9 recap line: "Five Decembers. Thank you for being in the room. See you at Edition VI." plus the
 * audience line from the Some Assets post copy. Photos are the night's own; none shows another company's logo.
 * 120 BPM (the Some Assets score): a beat is 15 frames, a bar 60.
 *
 *   0-120    The year odometer rolls 2022 to 2026 with the terrace inside the digits; "Five Decembers."; punch through.
 *   120-470  The night's photos land like prints on a pile, one every three beats, over a blurred glow of the top one.
 *            "Thank you / for being in the room."  "Advisors, firm leaders, / investors and friends."
 *   470-600  The pile scatters; the toast lands large. "See you at / Edition VI."
 *   600-780  The ASSETLINK lockup and the edition line.
 */

export const DURATION_TY = 780;
const BEAT = 15;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ty = (name: string) => asset(`ty/${name}.jpg`);

type Print = {name: string; at: number; rot: number; dx: number; dy: number};
const PRINTS: Print[] = [
	{name: 'talk', at: 120, rot: -4, dx: -18, dy: 10},
	{name: 'laugh', at: 165, rot: 3.5, dx: 20, dy: -8},
	{name: 'table', at: 210, rot: -2.5, dx: -10, dy: 14},
	{name: 'friends', at: 255, rot: 5, dx: 16, dy: 0},
	{name: 'group', at: 300, rot: -5, dx: -22, dy: -10},
	{name: 'three', at: 345, rot: 2.5, dx: 12, dy: 12},
	{name: 'pair', at: 390, rot: -3, dx: -14, dy: -6},
	{name: 'trio', at: 435, rot: 4, dx: 18, dy: 8},
];
const SCATTER = 466;
const TOAST = 478;

/** Where the prints sit: a little above centre, leaving the lower band for the type. */
const usePrintBox = () => {
	const L = useLayout();
	const u = L.u;
	const w = L.width - 2 * L.pick({vertical: 70, square: 130}, 110) * u;
	const cy = L.height * L.pick({vertical: 0.4, square: 0.4}, 0.4);
	return {w, cy, mat: 16 * u};
};

/** A photo print: white border, soft shadow, the whole picture (3:2). */
const PrintCard: React.FC<{name: string; w: number; mat: number; dim?: number}> = ({name, w, mat, dim = 0}) => {
	const L = useLayout();
	const h = (w - 2 * mat) * (2 / 3) + 2 * mat;
	return (
		<div style={{width: w, height: h, background: '#FBFAF7', padding: mat, boxSizing: 'border-box', boxShadow: `0 ${28 * L.u}px ${60 * L.u}px rgba(0,0,0,0.45), 0 ${4 * L.u}px ${12 * L.u}px rgba(0,0,0,0.3)`, filter: dim ? `brightness(${(1 - 0.35 * dim).toFixed(3)})` : undefined}}>
			<Img src={ty(name)} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
		</div>
	);
};

/** The pile: each print drops in with a turn and settles; older prints darken under the new one. */
const PrintPile: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const u = L.u;
	const box = usePrintBox();
	const scatter = prog(frame, SCATTER, 16, ease.in);
	if (frame < PRINTS[0].at - 2 || scatter >= 1) return null;
	return (
		<AbsoluteFill>
			{PRINTS.map((p, i) => {
				if (frame < p.at - 1) return null;
				const land = prog(frame, p.at, 14, ease.out);
				const newer = PRINTS.slice(i + 1).reduce((n, q) => n + prog(frame, q.at, 14, ease.out), 0);
				const settle = Math.sin(Math.min(1, (frame - p.at) / 20) * Math.PI) * (1 - land * 0.3) * 1.2;
				const dir = i % 2 ? 1 : -1;
				const sx = scatter * dir * (900 + i * 60) * u;
				const sy = scatter * (i % 3 === 0 ? -1 : 1) * (300 + i * 40) * u;
				const rot = p.rot + (1 - land) * p.rot * 4 + settle * dir + scatter * dir * 30;
				const y = box.cy + p.dy * u - (1 - land) * L.height * 0.75;
				return (
					<div
						key={p.name}
						style={{
							position: 'absolute',
							left: L.width / 2 + p.dx * u - box.w / 2 + sx,
							top: y + sy,
							transform: `translateY(-50%) rotate(${rot.toFixed(2)}deg) scale(${(1.12 - 0.12 * land).toFixed(4)})`,
							opacity: Math.min(1, land * 2),
						}}
					>
						<PrintCard name={p.name} w={box.w} mat={box.mat} dim={Math.min(1, newer)} />
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

/** Behind the pile: a big, soft, dark copy of the top print, cross-fading as each one lands. */
const Glow: React.FC<{items: {name: string; at: number}[]; until: number}> = ({items, until}) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	if (frame >= until) return null;
	return (
		<AbsoluteFill>
			{items.map((p, i) => {
				const o = prog(frame, p.at - 2, 14, ease.inOut);
				// Skip any glow fully covered by the next one, so only one or two images are ever live.
				if (o <= 0 || (items[i + 1] && prog(frame, items[i + 1].at - 2, 14, ease.inOut) >= 1)) return null;
				const s = interpolate(frame, [p.at, p.at + 120], [1.15, 1.25], clamp);
				// Pre-blurred and darkened offline (ty/*_glow.jpg): a live CSS blur on eight full photos breaks Chrome's compositor.
				return <Img key={p.name} src={ty(`${p.name}_glow`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: o, transform: `scale(${s.toFixed(4)})`}} />;
			})}
		</AbsoluteFill>
	);
};

/** The toast, landing large after the pile scatters, with a slow push. */
const Toast: React.FC = () => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const box = usePrintBox();
	if (frame < TOAST - 2 || frame >= 606) return null;
	const land = prog(frame, TOAST, 16, ease.out);
	const push = interpolate(frame, [TOAST, 600], [1, 1.06], clamp);
	const out = prog(frame, 590, 12, ease.in);
	const w = box.w * L.pick({vertical: 1.02, square: 1.08}, 1.05);
	return (
		<div style={{position: 'absolute', left: L.width / 2 - w / 2, top: box.cy, transform: `translateY(-50%) translateY(${((1 - land) * -L.height * 0.7).toFixed(1)}px) rotate(${((1 - land) * -10 + 1.5).toFixed(2)}deg) scale(${(push * (1 - 0.1 * out)).toFixed(4)})`, opacity: Math.min(1, land * 2) * (1 - out)}}>
			<PrintCard name="toast" w={w} mat={box.mat * 1.2} />
		</div>
	);
};

export const Film: React.FC<FilmProps> = (props) => {
	const frame = useCurrentFrame();
	const L = useLayout();
	const u = L.u;
	const yearSize = L.pick({vertical: 330, square: 300}, 320);
	const tagTop = L.safe.top + L.pick({vertical: 10, square: 26}, 0) * u;
	const kSize = L.pick({vertical: 84, square: 64}, 72);
	const rolls = [8, 23, 38, 53];
	const terrace = <Img src={ty('terrace')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${interpolate(frame, [0, 120], [1.05, 1.15], clamp).toFixed(4)})`}} />;
	const endIn = prog(frame, 598, 14, ease.out);
	return (
		<FilmShell theme={theme} fonts={FONTS} glyphs={GLYPHS} props={props} background={NIGHT}>
			{/* 1. Five Decembers: the year rolls to 2026 with the night inside the digits, then the camera goes through. */}
			{frame < 150 ? <AbsoluteFill style={{opacity: 1 - prog(frame, 120, 30, ease.inOut)}}>{terrace}</AbsoluteFill> : null}
			<Knockout at={0} punchAt={104} end={122} footage={terrace} origin="50% 46%">
				<div style={{transform: `translateY(${(-40 * u).toFixed(1)}px)`}}>
					<Year digits={[2, 3, 4, 5, 6]} rolls={rolls} size={yearSize} />
				</div>
			</Knockout>
			<Tag text="Art Basel · Edition V · 2026" at={0} exitAt={108} top={tagTop} />
			<Kinetic seed="five" lines={[{text: 'Five Decembers.', at: 66, mode: 'stamp', key: true}]} exitAt={100} size={kSize * 1.1} top={L.height / 2 + (yearSize * 0.42 + 20) * u} />
			{rolls.map((r) => (
				<Sfx key={r} name="tick" at={r - 2} volume={0.34} />
			))}
			<Sfx name="whoosh" at={100} volume={0.3} />

			{/* 2. The night, print by print. */}
			<Glow items={[...PRINTS, {name: 'toast', at: TOAST}]} until={612} />
			<PrintPile />
			{PRINTS.map((p) => (
				<React.Fragment key={p.name}>
					<Sfx name="swish" at={p.at - 4} volume={0.16} />
					<Sfx name="thud" at={p.at + 8} volume={0.2} />
				</React.Fragment>
			))}
			<Kinetic seed="thanks" lines={[{text: 'Thank you', at: 136, mode: 'stamp', key: true}, {text: 'for being in the room.', at: 158, mode: 'rise'}]} exitAt={238} size={kSize} />
			<Kinetic seed="who" lines={[{text: 'Advisors, firm leaders,', at: 258, mode: 'rise'}, {text: 'investors and friends.', at: 278, mode: 'echo', key: true}]} exitAt={340} size={kSize * 0.8} />

			{/* 3. The toast: see you at Edition VI. */}
			<Toast />
			<Sfx name="whoosh-long" at={SCATTER - 6} volume={0.3} />
			<Sfx name="impact" at={TOAST + 10} volume={0.3} />
			<Kinetic seed="six" lines={[{text: 'See you at', at: 500, mode: 'rise'}, {text: 'Edition VI.', at: 518, mode: 'stamp', key: true}]} exitAt={588} size={kSize * 1.05} />

			{/* 4. The lockup. */}
			{frame >= 596 ? (
				<AbsoluteFill style={{background: NIGHT, opacity: endIn, alignItems: 'center', justifyContent: 'center'}}>
					<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 50% 50%, rgba(116,70,255,0.28) 0%, rgba(11,13,38,0) 70%)'}} />
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 46 * u}}>
						<Logo at={606} onBrand size={L.pick({vertical: 120, square: 100}, 110)} />
						<div style={{fontFamily: theme.fonts.body, fontWeight: 600, fontSize: L.pick({vertical: 30, square: 24}, 26) * u, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.82)', opacity: prog(frame, 640, 16, ease.out), transform: `translateY(${((1 - prog(frame, 640, 16, ease.out)) * 16 * u).toFixed(1)}px)`, ...LINING}}>
							Art Basel Evening · Edition V · Miami
						</div>
					</div>
				</AbsoluteFill>
			) : null}
			<Pop at={122} />
			<Pop at={TOAST + 2} />
			<Grain opacity={0.06} />
			<Music src="films/art-basel-throwback/music-sa-el-ext.wav" volume={0.9} fadeOut={30} />
			{void BEAT}
		</FilmShell>
	);
};
