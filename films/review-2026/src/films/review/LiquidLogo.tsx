import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog, useLayout} from '../../kit';
import {MARK_GRADIENT, theme} from './theme';

/*
 * The ending: the AssetLink mark forms out of liquid. Drops flow in on curves, melt together under a gooey filter,
 * rise into the six bars, a watery turbulence settles out of them and the gradient keeps flowing inside the mark.
 * Geometry is the same stand-in mark as Logo.tsx (swap both for the official SVG when it arrives).
 */
const BARS = [
	[404, 62, 686, 225, 576, 289, 294, 126],
	[232, 162, 515, 325, 404, 389, 121, 226],
	[88, 282, 515, 528, 404, 592, 88, 410],
	[88, 482, 515, 728, 404, 792, 88, 610],
	[720, 282, 720, 410, 576, 493, 465, 429],
	[720, 482, 720, 610, 576, 693, 465, 629],
];
const VB = {x: 68, y: 42, w: 672, h: 770};
const CX = VB.x + VB.w / 2;
const CY = VB.y + VB.h / 2;
const centroid = (b: number[]) => [(b[0] + b[2] + b[4] + b[6]) / 4, (b[1] + b[3] + b[5] + b[7]) / 4];

/** at: the frame the liquid starts to move. It locks about 58 frames later. */
export const LiquidLogo: React.FC<{at: number; dark: boolean; markSize?: number}> = ({at, dark, markSize = 300}) => {
	const frame = useCurrentFrame();
	const {u} = useLayout();
	const t = frame - at;
	const id = `liq${at}`;
	// Gooey blur in viewBox units: high while liquid, then the shape sets.
	const goo = 26 * (1 - prog(t, 34, 30, ease.inOut));
	const turb = 34 * (1 - prog(t, 30, 36, ease.out)) + 2.2 * Math.max(0, Math.sin(t / 7)) * (1 - prog(t, 60, 50, ease.out));
	const set = goo < 0.4;
	const flow = (t * 2.2) % 1344;
	const lock = at + 58;
	const ring = (k: number) => prog(frame, lock + k * 9, 46, ease.out);
	const size = markSize * u;
	const wordAt = lock - 6;
	const word = 'ASSETLINK';

	// Twelve drops: one lead drop per bar plus a smaller one trailing it, so the liquid streams in.
	const drops = BARS.flatMap((b, i) => {
		const [tx, ty] = centroid(b);
		const ang = (i / 6) * Math.PI * 2 + 0.6;
		return [0, 1].map((k) => {
			const sx = CX + Math.cos(ang) * (1000 + k * 140);
			const sy = CY + Math.sin(ang) * (1200 + k * 140);
			const p = prog(t, i * 3 + k * 5, 34, ease.inOut);
			const bend = Math.sin(p * Math.PI) * 220 * (i % 2 ? 1 : -1);
			const x = sx + (tx - sx) * p + Math.cos(ang + Math.PI / 2) * bend;
			const y = sy + (ty - sy) * p + Math.sin(ang + Math.PI / 2) * bend;
			const base = k ? 58 : 96;
			const r = base * (1 - 0.6 * prog(t, 30 + i * 2, 20, ease.in));
			return {x, y, r: p > 0 ? r : 0, o: 1 - prog(t, 40 + i * 2, 16, ease.in)};
		});
	});

	return (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<div style={{position: 'relative', width: size, height: (size * VB.h) / VB.w}}>
				{/* water rings at the lock */}
				{[0, 1].map((k) => (
					<div
						key={k}
						style={{
							position: 'absolute',
							left: '50%',
							top: '50%',
							width: size * (0.9 + 2.2 * ring(k)),
							height: size * (0.9 + 2.2 * ring(k)),
							marginLeft: (-size * (0.9 + 2.2 * ring(k))) / 2,
							marginTop: (-size * (0.9 + 2.2 * ring(k))) / 2,
							borderRadius: '50%',
							border: `${(5 - 3.5 * ring(k)) * u}px solid ${dark ? 'rgba(111,208,255,0.75)' : 'rgba(63,127,249,0.6)'}`,
							opacity: ring(k) > 0 ? (1 - ring(k)) * (k ? 0.6 : 0.95) : 0,
						}}
					/>
				))}
				<svg viewBox={`${VB.x - 400} ${VB.y - 400} ${VB.w + 800} ${VB.h + 800}`} style={{position: 'absolute', left: -size * (400 / VB.w), top: -size * (400 / VB.w), width: size * ((VB.w + 800) / VB.w), height: size * ((VB.w + 800) / VB.w) * ((VB.h + 800) / (VB.w + 800)), overflow: 'visible'}}>
					<defs>
						<linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={88 - flow} y1="0" x2={88 - flow + 1344} y2="0" spreadMethod="reflect">
							<stop offset="0" stopColor={MARK_GRADIENT[0]} />
							<stop offset="0.5" stopColor={MARK_GRADIENT[1]} />
							<stop offset="1" stopColor={MARK_GRADIENT[0]} />
						</linearGradient>
						<filter id={`${id}f`} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
							<feTurbulence type="fractalNoise" baseFrequency="0.009" numOctaves={2} seed={4} result="n" />
							<feOffset in="n" dx={t * 3} dy={t * 1.5} result="no" />
							<feGaussianBlur in="SourceGraphic" stdDeviation={Math.max(0.01, goo)} result="b" />
							<feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g" />
							<feDisplacementMap in="g" in2="no" scale={turb} xChannelSelector="R" yChannelSelector="G" />
						</filter>
					</defs>
					<g filter={set && turb < 0.6 ? undefined : `url(#${id}f)`} fill={`url(#${id}g)`}>
						{drops.map((d, i) => (d.r > 0 && d.o > 0 ? <circle key={i} cx={d.x} cy={d.y} r={d.r} opacity={d.o} /> : null))}
						{BARS.map((b, i) => {
							const [bx, by] = centroid(b);
							const s = prog(t, 22 + i * 3, 26, ease.out);
							if (s <= 0) return null;
							return <polygon key={i} points={b.join(' ')} transform={`translate(${bx} ${by}) scale(${s}) translate(${-bx} ${-by})`} />;
						})}
					</g>
					{/* one sheen passes over the set mark */}
					<g style={{mixBlendMode: 'screen'}} opacity={0.55 * (prog(frame, lock + 4, 10) - prog(frame, lock + 26, 12))}>
						<defs>
							<linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1={-300 + prog(frame, lock + 4, 34, ease.inOut) * 1400} y1="0" x2={-100 + prog(frame, lock + 4, 34, ease.inOut) * 1400} y2="300">
								<stop offset="0" stopColor="#fff" stopOpacity="0" />
								<stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
								<stop offset="1" stopColor="#fff" stopOpacity="0" />
							</linearGradient>
						</defs>
						{BARS.map((b, i) => (
							<polygon key={i} points={b.join(' ')} fill={`url(#${id}s)`} />
						))}
					</g>
				</svg>
			</div>
			<div style={{display: 'flex', marginTop: 70 * u}}>
				{[...word].map((ch, i) => {
					const p = prog(frame, wordAt + i * 2.5, 22, ease.out);
					return (
						<span
							key={i}
							style={{
								fontFamily: theme.fonts.display,
								fontWeight: 300,
								fontSize: 66 * u,
								letterSpacing: '0.26em',
								marginRight: i === word.length - 1 ? '-0.26em' : 0,
								color: dark ? '#FFFFFF' : '#151A38',
								opacity: p,
								filter: `blur(${(1 - p) * 10 * u}px)`,
								transform: `translateY(${(1 - p) * 24 * u}px)`,
								display: 'inline-block',
							}}
						>
							{ch}
						</span>
					);
				})}
			</div>
		</div>
	);
};
