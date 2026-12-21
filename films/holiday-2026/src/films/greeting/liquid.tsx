import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {ease, prog, useLayout} from '../../kit';
import {World} from './world';

/** A closed, smooth, wobbling blob outline (Catmull-Rom through N noisy points) as an SVG/CSS path string. */
export const blobPath = (cx: number, cy: number, r: number, frame: number, seed: string, wobble = 0.09, n = 12) => {
	const pts: [number, number][] = [];
	for (let i = 0; i < n; i++) {
		const a = (i / n) * Math.PI * 2;
		const k = 1 + wobble * noise2D(seed, Math.cos(a) * 0.9 + frame * 0.02, Math.sin(a) * 0.9);
		pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
	}
	let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
	for (let i = 0; i < n; i++) {
		const p0 = pts[(i - 1 + n) % n];
		const p1 = pts[i];
		const p2 = pts[(i + 1) % n];
		const p3 = pts[(i + 2) % n];
		const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
		const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
		d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
	}
	return d + ' Z';
};

/** The ground of a world: its base colour with two slow liquid blobs drifting over it. */
export const Ground: React.FC<{W: World; seed: string}> = ({W, seed}) => {
	const frame = useCurrentFrame();
	const {width, height} = useLayout();
	const m = Math.max(width, height);
	const b = (i: number) => {
		const x = (0.5 + 0.38 * noise2D(seed + i, frame * 0.004, 0)) * width;
		const y = (0.5 + 0.4 * noise2D(seed + i, 0, frame * 0.004 + 9)) * height;
		return {x, y};
	};
	const p0 = b(0);
	const p1 = b(1);
	return (
		<AbsoluteFill style={{background: W.base}}>
			<svg width={width} height={height} style={{position: 'absolute', inset: 0, filter: `blur(${m * 0.06}px)`}}>
				<path d={blobPath(p0.x, p0.y, m * 0.36, frame, seed + 'a', 0.22)} fill={W.blobs[0]} />
				<path d={blobPath(p1.x, p1.y, m * 0.28, frame, seed + 'b', 0.25)} fill={W.blobs[1]} />
			</svg>
		</AbsoluteFill>
	);
};

/**
 * A liquid flood: children are revealed through a wobbling blob that grows from `origin` (fractions of the frame)
 * and covers the frame `dur` frames after `at`.
 */
export const Flood: React.FC<{at: number; dur?: number; origin: [number, number]; seed: string; children: React.ReactNode}> = ({at, dur = 28, origin, seed, children}) => {
	const frame = useCurrentFrame();
	const {width, height} = useLayout();
	const p = prog(frame, at, dur, ease.inOut);
	if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
	if (p <= 0) return null;
	const ox = origin[0] * width;
	const oy = origin[1] * height;
	const far = Math.max(...[[0, 0], [width, 0], [0, height], [width, height]].map(([x, y]) => Math.hypot(x - ox, y - oy)));
	const r = far * 1.25 * p;
	return <AbsoluteFill style={{clipPath: `path('${blobPath(ox, oy, r, frame, seed, 0.14 * (1 - p * 0.6))}')`}}>{children}</AbsoluteFill>;
};

/**
 * The transition: the next scene rises like a water line, its top edge a soft meniscus that flattens as it lands,
 * with one thin line of the mark gradient riding the edge. Clean and precise, no wobble.
 */
export const Rise: React.FC<{at: number; dur?: number; children: React.ReactNode}> = ({at, dur = 26, children}) => {
	const frame = useCurrentFrame();
	const {width: W, height: H, u} = useLayout();
	const p = prog(frame, at, dur, ease.inOut);
	if (p <= 0) return null;
	if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
	const y = H * (1 - p);
	const A = H * 0.1 * Math.sin(Math.PI * p);
	const cx = W * 0.44;
	const edge = `M -20 ${y.toFixed(1)} Q ${cx.toFixed(1)} ${(y - 2 * A).toFixed(1)} ${W + 20} ${y.toFixed(1)}`;
	const shape = `${edge} L ${W + 20} ${H + 20} L -20 ${H + 20} Z`;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{clipPath: `path('${shape}')`}}>
				<AbsoluteFill style={{transform: `translateY(${((1 - p) * H * 0.14).toFixed(2)}px)`}}>{children}</AbsoluteFill>
			</AbsoluteFill>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id={`rise${at}`} x1="0" x2="1" y1="0" y2="0">
						<stop offset="0" stopColor="#7446FF" />
						<stop offset="1" stopColor="#22A4F6" />
					</linearGradient>
				</defs>
				<path d={edge} fill="none" stroke={`url(#rise${at})`} strokeWidth={5 * u} opacity={Math.sin(Math.PI * p)} />
			</svg>
		</AbsoluteFill>
	);
};
