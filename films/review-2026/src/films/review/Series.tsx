import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, FilmProps, FilmShell, Music, prog, Sfx, Show, useLayout} from '../../kit';
import {Ground, Rise} from './liquid';
import {LiquidLogo} from './LiquidLogo';
import {FONTS, GLYPHS, LINING, MARK_GRADIENT, SERIF, theme} from './theme';
import {Caps, DISPLAY, rise, Small, Words} from './ui';
import {World} from './world';

/** 30 fps at 120 BPM: a beat is 15 frames, a bar 60. */
export const BAR = 60;
export const COVER = 2 * BAR;
export const FINDING = 5 * BAR;
export const CLOSE = 2 * BAR;
/** When the chart starts inside a finding. */
export const CHART_AT = 22;
/** The chart hands over to "What it means" here (2.75 bars in), leaving 4.5 s to read it. */
export const TAKE_AT = 165;
/** Charts were timed for a slower build; this plays them a little faster. */
const CHART_SPEED = 1.25;
/** The liquid flood starts this many frames before a scene's downbeat and covers the frame just after it. */
const LEAD = 22;
const FLOOD = 26;

export type ChartProps = {t: number; w: number; u: number; W: World; vertical: boolean};
export type Chart = React.FC<ChartProps>;

export type Finding = {
	headline: string;
	accent?: string[];
	takeaway: string;
	/** The phrase in the takeaway that carries it, highlighted. */
	emph: string;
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


/** Content lifts away as the next scene rises under it (no blur, no fade: everything stays sharp). */
const useLeave = (next: number) => {
	const frame = useCurrentFrame();
	const {height} = useLayout();
	const p = prog(frame, next - LEAD, FLOOD, ease.inOut);
	return {transform: `translateY(${(-p * height * 0.2).toFixed(2)}px)`};
};

/** "What it means": its own moment, large, with the phrase that carries it highlighted. */
const Meaning: React.FC<{f: Finding; t: number; u: number; vertical: boolean}> = ({f, t, u, vertical}) => {
	const W = f.world;
	const k = f.takeaway.indexOf(f.emph);
	const before = k >= 0 ? f.takeaway.slice(0, k) : f.takeaway;
	const after = k >= 0 ? f.takeaway.slice(k + f.emph.length) : '';
	const bar = prog(t, TAKE_AT, 20, ease.out);
	const mark = prog(t, TAKE_AT + 30, 26, ease.inOut);
	const size = (vertical ? 60 : 54) * u;
	return (
		<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 18 * u, ...rise(t, TAKE_AT, 10 * u)}}>
				<div style={{width: 72 * u * bar, height: 7 * u, borderRadius: 3 * u, background: `linear-gradient(90deg, ${MARK_GRADIENT[0]}, ${MARK_GRADIENT[1]})`}} />
				<Caps size={27 * u} color={W.a2}>
					What it means
				</Caps>
			</div>
			<div style={{fontFamily: SERIF, fontWeight: 400, fontSize: size, lineHeight: 1.24, color: W.ink, marginTop: 30 * u, letterSpacing: '-0.005em', ...rise(t, TAKE_AT + 6, 26 * u, 24)}}>
				{before}
				<span
					style={{
						fontWeight: 600,
						color: 'transparent',
						backgroundImage: `linear-gradient(90deg, ${W.a2} 0%, ${W.a2} ${(mark * 100).toFixed(1)}%, ${W.ink} ${(mark * 100 + 0.01).toFixed(2)}%, ${W.ink} 100%)`,
						WebkitBackgroundClip: 'text',
						backgroundClip: 'text',
						WebkitBoxDecorationBreak: 'clone',
						boxDecorationBreak: 'clone',
					}}
				>
					{f.emph}
				</span>
				{after}
			</div>
		</div>
	);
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
	const out = prog(t, TAKE_AT - 12, 18, ease.inOut);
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
					}}
				>
					<Words text={f.headline} t={t} at={0} size={headSize} color={W.ink} accent={W.a2} accentWords={f.accent} u={u} />
					<div style={{flex: 1, position: 'relative', minHeight: 0}}>
						{out < 1 ? (
							<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - out, transform: `translateY(${(-out * 40 * u).toFixed(2)}px)`}}>
								<f.Chart t={ct * CHART_SPEED} w={inner.w} u={u} W={W} vertical={isVertical} />
							</div>
						) : null}
						{t >= TAKE_AT - 2 ? <Meaning f={f} t={t} u={u} vertical={isVertical} /> : null}
					</div>
					<Small size={20 * u} color={W.faint} weight={400} style={{marginTop: 18 * u, ...rise(t, CHART_AT + 20, 8 * u)}}>
						Source: {f.source}
					</Small>
				</div>
			</AbsoluteFill>
			{(f.cues ?? []).map((c, k) => (
				<Sfx key={k} name={c.name} at={start + CHART_AT + Math.round(c.at / CHART_SPEED)} volume={c.volume ?? 0.2} pitch={c.pitch ?? 1} />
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
							<Rise at={start - LEAD} dur={FLOOD}>
								<FindingScene s={s} i={i} />
							</Rise>
						</Show>
					);
				})}
				<Show from={closeAt - LEAD} to={total} z={n + 2}>
					<Rise at={closeAt - LEAD} dur={FLOOD}>
						<Ending s={s} at={closeAt} />
					</Rise>
				</Show>
				{[...s.findings.map((_, i) => COVER + i * FINDING), closeAt].map((at, k) => (
					<Sfx key={`w${k}`} name="whoosh" at={at - LEAD + 2} volume={0.16} pitch={0.9 + k * 0.05} />
				))}
				<Sfx name="swell" at={closeAt + 40} volume={0.22} />
				<Sfx name="chime" at={closeAt + 40} volume={0.26} />
				<Music src={s.music} volume={0.9} fadeOut={24} />
			</FilmShell>
		);
	};
	return SeriesFilm;
};
