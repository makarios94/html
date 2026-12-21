import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {ease, FilmProps, FilmShell, Music, prog, Sfx, useLayout} from '../../kit';
import {LiquidLogo} from './LiquidLogo';
import {FONTS, GLYPHS, SERIF, theme} from './theme';

/*
 * A simple seasonal greeting: one line, one quiet subline, then the liquid AssetLink mark (the ending approved on
 * the 2026 in Review series). One dark ground, a soft breathing glow and a light weather layer (snow or rising
 * sparks). Nothing else on screen.
 */
export const FPS = 30;
export const DURATION = 12 * FPS;

export type GreetingSpec = {
	line: string;
	sub: string;
	weather: 'snow' | 'sparks';
	music: string;
	/** Frame the liquid starts moving; the mark locks 58 frames later, on the music's chord. */
	logoAt: number;
};

const Glow: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height} = useLayout();
	const p = prog(frame, 0, 40, ease.out);
	const breathe = 1 + 0.05 * Math.sin(frame / 26);
	const r = Math.max(width, height) * 0.62 * breathe;
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(${r}px ${r * 0.8}px at 50% 46%, rgba(116,70,255,${0.3 * p}), rgba(34,164,246,${0.08 * p}) 40%, rgba(5,7,26,0) 72%)`,
			}}
		/>
	);
};

/** Soft flakes falling (snow) or small lights drifting up (sparks). Deterministic, slow, never in front of the type. */
const Weather: React.FC<{kind: 'snow' | 'sparks'}> = ({kind}) => {
	const frame = useCurrentFrame();
	const {width, height, u} = useLayout();
	const N = 46;
	const fade = prog(frame, 0, 30, ease.out);
	return (
		<AbsoluteFill>
			{Array.from({length: N}, (_, i) => {
				const depth = 0.35 + 0.65 * ((i * 37) % 100) / 100;
				const r = (kind === 'snow' ? 3 + 6 * depth : 3 + 6 * depth) * u;
				const speed = (kind === 'snow' ? 1.1 : 0.8) * depth * u;
				const span = height + 80 * u;
				const y0 = ((i * 211) % 1000) / 1000 * span;
				const travel = (y0 + frame * speed * 1.6) % span;
				const y = kind === 'snow' ? travel - 40 * u : height + 40 * u - travel;
				const x = ((i * 389) % 1000) / 1000 * width + noise2D('w', i, frame / 140) * 50 * u;
				const twinkle = kind === 'sparks' ? 0.55 + 0.45 * Math.sin(frame / 9 + i) : 1;
				const colour = kind === 'snow' ? '255,255,255' : i % 3 === 0 ? '168,235,255' : '255,226,170';
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x - r,
							top: y - r,
							width: r * 2,
							height: r * 2,
							borderRadius: '50%',
							background: `radial-gradient(circle, rgba(${colour},${(kind === 'snow' ? 0.85 : 1) * depth * twinkle * fade}) 0%, rgba(${colour},0) 70%)`,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

const Line: React.FC<{text: string; at: number; size: number; style: React.CSSProperties; step?: number}> = ({text, at, size, style, step = 1.6}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{display: 'flex', justifyContent: 'center', flexWrap: 'wrap', whiteSpace: 'pre'}}>
			{[...text].map((ch, i) => {
				const p = prog(frame, at + i * step, 24, ease.out);
				return (
					<span
						key={i}
						style={{
							...style,
							fontSize: size,
							display: 'inline-block',
							opacity: p,
							filter: `blur(${(1 - p) * size * 0.12}px)`,
							transform: `translateY(${(1 - p) * size * 0.22}px)`,
						}}
					>
						{ch}
					</span>
				);
			})}
		</div>
	);
};

export const makeGreeting = (g: GreetingSpec): React.FC<FilmProps> => {
	const Greeting: React.FC<FilmProps> = (props) => {
		const frame = useCurrentFrame();
		const {u, isVertical} = useLayout();
		// The greeting sits centred, then eases up to make room for the mark.
		const lift = prog(frame, g.logoAt - 30, 50, ease.inOut);
		const drift = 1 + 0.012 * prog(frame, 0, DURATION, ease.soft);
		const textY = (isVertical ? -40 : -10) * u - lift * (isVertical ? 330 : 300) * u;
		return (
			<FilmShell theme={theme} fonts={FONTS} glyphs={GLYPHS} props={props} background="#05071A">
				<Glow />
				<Weather kind={g.weather} />
				<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
					<div style={{transform: `translateY(${textY}px) scale(${drift})`, textAlign: 'center'}}>
						<Line text={g.line} at={-6} size={(isVertical ? 128 : 122) * u} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: '#FFFFFF', letterSpacing: '-0.01em', lineHeight: 1.1}} />
						<div style={{height: 34 * u}} />
						<Line
							text={g.sub}
							at={26}
							step={0.7}
							size={34 * u}
							style={{fontFamily: theme.fonts.body, fontWeight: 400, color: 'rgba(255,255,255,0.78)', letterSpacing: '0.01em'}}
						/>
					</div>
				</AbsoluteFill>
				<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingTop: (isVertical ? 470 : 400) * u}}>
					<LiquidLogo at={g.logoAt} dark markSize={isVertical ? 200 : 180} />
				</AbsoluteFill>
				<Sfx name="swell" at={g.logoAt + 40} volume={0.16} />
				<Sfx name="chime" at={g.logoAt + 58} volume={0.2} />
				<Music src={g.music} volume={0.9} fadeOut={30} />
			</FilmShell>
		);
	};
	return Greeting;
};
