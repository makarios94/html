import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, FilmProps, FilmShell, Grain, Music, prog, Sfx, Show, useLayout} from '../../kit';
import {Flood, Ground} from './liquid';
import {LiquidLogo} from './LiquidLogo';
import {FONTS, GLYPHS, LINING, MARK_GRADIENT, SERIF, theme} from './theme';
import {DISPLAY, rise, Serif, Small, Words} from './ui';
import {World} from './world';

/** 30 fps at 120 BPM: a beat is 15 frames, a bar 60. */
export const BAR = 60;
export const COVER = 2 * BAR;
export const FINDING = 4 * BAR;
export const CLOSE = 2 * BAR;
/** When the chart starts inside a finding. */
export const CHART_AT = 22;
export const TAKE_AT = 2 * BAR;
/** The liquid flood starts this many frames before a scene's downbeat and covers the frame just after it. */
const LEAD = 24;
const FLOOD = 28;

export type ChartProps = {t: number; w: number; u: number; W: World; vertical: boolean};
export type Chart = React.FC<ChartProps>;

export type Finding = {
	headline: string;
	accent?: string[];
	takeaway: string;
	source: string;
	Chart: Chart;
	/** This finding's colour world. */
	world: World;
	cues?: {name: Parameters<typeof Sfx>[0]['name']; at: number; volume?: number; pitch?: number}[];
};

export type Series = {
	part: 1 | 2 | 3;
	title: string;
	/** The cover's world. */
	world: World;
	/** The ending's world. */
	end: World;
	findings: Finding[];
	music: string;
};

export const seriesLength = (s: Series) => COVER + s.findings.length * FINDING + CLOSE;

/** Where each flood springs from, so no two transitions look alike. */
const ORIGINS: [number, number][] = [
	[0.95, 1.08],
	[0.02, -0.04],
	[1.06, 0.42],
	[0.12, 1.06],
	[0.55, -0.08],
];

/** Content drifts up and softens as the next flood rises over it. */
const useLeave = (next: number) => {
	const frame = useCurrentFrame();
	const {u} = useLayout();
	const p = prog(frame, next - LEAD, FLOOD, ease.in);
	return {transform: `translateY(${-p * 70 * u}px) scale(${1 - p * 0.04})`, filter: p > 0.01 ? `blur(${p * 8 * u}px)` : undefined, opacity: 1 - p * 0.5};
};

const FindingScene: React.FC<{s: Series; i: number}> = ({s, i}) => {
	const frame = useCurrentFrame();
	const {u, inner, isVertical} = useLayout();
	const f = s.findings[i];
	const W = f.world;
	const start = COVER + i * FINDING;
	const t = frame - start;
	const ct = t - CHART_AT;
	const leave = useLeave(start + FINDING);
	const headSize = (isVertical ? 76 : 78) * u;
	// a slow push the whole time, so no frame is ever still
	const push = 1 + Math.max(0, t) * 0.00012;
	return (
		<AbsoluteFill>
			<Ground W={W} seed={`f${s.part}${i}`} />
			<AbsoluteFill style={leave}>
				<div
					style={{
						position: 'absolute',
						left: inner.x,
						top: inner.y + 10 * u,
						width: inner.w,
						height: inner.h - 10 * u,
						display: 'flex',
						flexDirection: 'column',
						transform: `scale(${push})`,
						transformOrigin: '50% 40%',
					}}
				>
					<Words text={f.headline} t={t} at={0} size={headSize} color={W.ink} accent={W.a2} accentWords={f.accent} u={u} />
					<div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0}}>
						<f.Chart t={ct} w={inner.w} u={u} W={W} vertical={isVertical} />
					</div>
					<Serif size={(isVertical ? 40 : 38) * u} color={W.ink} style={{...rise(t, TAKE_AT, 18 * u, 22), fontStyle: 'italic'}}>
						{f.takeaway}
					</Serif>
					<Small size={19 * u} color={W.faint} weight={400} style={{marginTop: 18 * u, ...rise(t, TAKE_AT + 14, 8 * u)}}>
						{f.source}
					</Small>
				</div>
			</AbsoluteFill>
			{(f.cues ?? []).map((c, k) => (
				<Sfx key={k} name={c.name} at={start + CHART_AT + c.at} volume={c.volume ?? 0.2} pitch={c.pitch ?? 1} />
			))}
		</AbsoluteFill>
	);
};

const Cover: React.FC<{s: Series}> = ({s}) => {
	const frame = useCurrentFrame();
	const {u, inner, isVertical} = useLayout();
	const W = s.world;
	const leave = useLeave(COVER);
	const yearSize = (isVertical ? 340 : 310) * u;
	const underline = prog(frame, 8, 34, ease.draw);
	const flow = frame * 1.4;
	return (
		<AbsoluteFill>
			<Ground W={W} seed={`c${s.part}`} />
			<AbsoluteFill style={leave}>
				<svg width="0" height="0" style={{position: 'absolute'}}>
					<filter id={`cw${s.part}`}>
						<feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={2} seed={7} result="n" />
						<feOffset in="n" dx={frame * 2} dy={0} result="no" />
						<feDisplacementMap in="SourceGraphic" in2="no" scale={2.5 * u} xChannelSelector="R" yChannelSelector="G" />
					</filter>
				</svg>
				<div
					style={{
						position: 'absolute',
						left: inner.x,
						top: inner.y,
						width: inner.w,
						height: inner.h,
						display: 'flex',
						flexDirection: 'column',
						justifyContent: 'center',
						transform: `scale(${1 + frame * 0.0005})`,
						transformOrigin: 'left center',
					}}
				>
					<div
						style={{
							fontFamily: DISPLAY,
							fontWeight: 800,
							fontSize: yearSize,
							lineHeight: 0.9,
							letterSpacing: '-0.045em',
							marginLeft: -0.04 * yearSize,
							backgroundImage: `linear-gradient(100deg, ${MARK_GRADIENT[0]}, ${MARK_GRADIENT[1]}, ${MARK_GRADIENT[0]})`,
							backgroundSize: '200% 100%',
							backgroundPosition: `${-flow}px 0`,
							WebkitBackgroundClip: 'text',
							backgroundClip: 'text',
							color: 'transparent',
							filter: `url(#cw${s.part})`,
							...LINING,
						}}
					>
						2026
					</div>
					<div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 62 * u, color: W.muted, marginTop: 22 * u}}>in review:</div>
					<div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: (isVertical ? 118 : 124) * u, lineHeight: 1.02, letterSpacing: '-0.025em', color: W.ink, marginTop: 6 * u}}>{s.title}</div>
					<div style={{height: 9 * u, width: 260 * u * underline, background: `linear-gradient(90deg, ${MARK_GRADIENT[0]}, ${MARK_GRADIENT[1]})`, borderRadius: 5 * u, marginTop: 30 * u}} />
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** A pool of light in the mark's colours that blooms as the liquid gathers, then breathes. */
const EndGlow: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const {width, height, isVertical} = useLayout();
	const p = prog(frame, at - 20, 60, ease.out);
	const breathe = 1 + 0.04 * Math.sin((frame - at) / 22);
	const cy = isVertical ? 0.45 : 0.47;
	const r = Math.max(width, height) * 0.42 * (0.6 + 0.4 * p) * breathe;
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(${r}px ${r * 0.85}px at 50% ${cy * 100}%, rgba(116,70,255,${0.42 * p}), rgba(34,164,246,${0.12 * p}) 55%, transparent 75%)`,
			}}
		/>
	);
};

const Ending: React.FC<{s: Series; at: number}> = ({s, at}) => {
	const {isVertical} = useLayout();
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: '#05071A'}} />
			<EndGlow at={at} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: isVertical ? 140 : 0}}>
				<LiquidLogo at={at - 18} dark={s.end.dark} markSize={isVertical ? 340 : 320} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const makeSeriesFilm = (s: Series): React.FC<FilmProps> => {
	const SeriesFilm: React.FC<FilmProps> = (props) => {
		const total = seriesLength(s);
		const closeAt = COVER + s.findings.length * FINDING;
		const n = s.findings.length;
		return (
			<FilmShell theme={theme} fonts={FONTS} glyphs={GLYPHS} props={props} background={s.world.base}>
				<Show from={0} to={COVER + 6} tail={10}>
					<Cover s={s} />
				</Show>
				{s.findings.map((_, i) => {
					const start = COVER + i * FINDING;
					return (
						<Show key={i} from={start - LEAD} to={start + FINDING + 6} tail={20} z={i + 1}>
							<Flood at={start - LEAD} dur={FLOOD} origin={ORIGINS[i % ORIGINS.length]} seed={`fl${s.part}${i}`}>
								<FindingScene s={s} i={i} />
							</Flood>
						</Show>
					);
				})}
				<Show from={closeAt - LEAD} to={total} z={n + 2}>
					<Flood at={closeAt - LEAD} dur={FLOOD} origin={ORIGINS[n % ORIGINS.length]} seed={`fle${s.part}`}>
						<Ending s={s} at={closeAt} />
					</Flood>
				</Show>
				{[...s.findings.map((_, i) => COVER + i * FINDING), closeAt].map((at, k) => (
					<Sfx key={`w${k}`} name="whoosh" at={at - LEAD + 2} volume={0.16} pitch={0.9 + k * 0.05} />
				))}
				<Sfx name="swell" at={closeAt + 40} volume={0.22} />
				<Sfx name="chime" at={closeAt + 40} volume={0.26} />
				<Grain opacity={0.035} />
				<Music src={s.music} volume={0.9} fadeOut={24} />
			</FilmShell>
		);
	};
	return SeriesFilm;
};
