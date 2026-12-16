import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {ease, FilmProps, FilmShell, Grain, Music, prog, Sfx, Show, useLayout} from '../../kit';
import {Logo, Mark} from './Logo';
import {FONTS, GLYPHS, LINING, MARK_GRADIENT, SERIF, theme} from './theme';
import {Arrow, BODY, Caps, DISPLAY, rise, Serif, Small, Words} from './ui';
import {World} from './world';

/** 30 fps at 120 BPM: a beat is 15 frames, a bar 60. */
export const BAR = 60;
export const COVER = 2 * BAR;
export const FINDING = 4 * BAR;
export const CLOSE = 2 * BAR;
/** When the chart starts inside a finding (beat 2). */
export const CHART_AT = 26;
export const TAKE_AT = 2 * BAR;

export type ChartProps = {t: number; w: number; u: number; W: World; vertical: boolean};
export type Chart = React.FC<ChartProps>;

export type Finding = {
	headline: string;
	/** Words in the headline set in the highlight colour. */
	accent?: string[];
	takeaway: string;
	source: string;
	Chart: Chart;
	/** Sound cues inside the chart, in frames after the chart starts. */
	cues?: {name: Parameters<typeof Sfx>[0]['name']; at: number; volume?: number; pitch?: number}[];
};

export type Series = {
	part: 1 | 2 | 3;
	/** "What worked." */
	title: string;
	/** Short label for the top bar: "What worked". */
	label: string;
	world: World;
	findings: Finding[];
	/** Teaser for the next part, or null on the last one. */
	next: string | null;
	music: string;
};

export const seriesLength = (s: Series) => COVER + s.findings.length * FINDING + CLOSE;

const SWIPE = 18;

/** Horizontal carousel move: a panel enters from the right at `from` and leaves to the left at `to`. */
const usePanel = (from: number, to: number | null) => {
	const frame = useCurrentFrame();
	const {width} = useLayout();
	const pin = from <= 0 ? 1 : prog(frame, from - SWIPE + 4, SWIPE, ease.inOut);
	const pout = to === null ? 0 : prog(frame, to - SWIPE + 4, SWIPE, ease.inOut);
	const x = (1 - pin) * width * 0.55 - pout * width * 0.55;
	const opacity = Math.min(pin, 1 - pout);
	return {x, opacity, pin, pout};
};

const TopBar: React.FC<{s: Series}> = ({s}) => {
	const frame = useCurrentFrame();
	const index = Math.floor((frame - COVER) / FINDING);
	const {u, inner} = useLayout();
	const W = s.world;
	const n = s.findings.length;
	const show = prog(frame, COVER - 14, 16, ease.out) * (1 - prog(frame, COVER + n * FINDING - 14, 14, ease.in));
	return (
		<div style={{position: 'absolute', left: inner.x, top: inner.y, width: inner.w, opacity: show}}>
			<div style={{display: 'flex', gap: 8 * u}}>
				{s.findings.map((_, i) => {
					const start = COVER + i * FINDING;
					const fill = interpolate(frame, [start - 4, start + FINDING - 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
					return (
						<div key={i} style={{flex: 1, height: 5 * u, borderRadius: 3 * u, background: W.track, overflow: 'hidden'}}>
							<div style={{width: `${fill * 100}%`, height: '100%', background: W.dark ? W.ink : W.a1, opacity: i === index || fill >= 1 ? 1 : 0.6}} />
						</div>
					);
				})}
			</div>
		</div>
	);
};

const FindingPanel: React.FC<{s: Series; i: number}> = ({s, i}) => {
	const frame = useCurrentFrame();
	const {u, inner, isVertical, width, height} = useLayout();
	const W = s.world;
	const f = s.findings[i];
	const start = COVER + i * FINDING;
	const isLast = i === s.findings.length - 1;
	const {x, opacity} = usePanel(start, start + FINDING);
	const t = frame - start;
	const ct = t - CHART_AT;
	const n = s.findings.length;
	const headSize = (isVertical ? 70 : 72) * u;
	const ghostP = prog(t, -10, 60, ease.out);
	const ruleP = prog(t, TAKE_AT - 4, 18, ease.out);
	return (
		<AbsoluteFill style={{opacity}}>
			{/* the giant index number, moving at half speed for depth */}
			<div
				style={{
					position: 'absolute',
					right: -30 * u + x * 0.35 + t * 0.22 * u,
					bottom: (isVertical ? 300 : -40) * u,
					fontFamily: DISPLAY,
					fontWeight: 800,
					fontSize: 560 * u,
					lineHeight: 1,
					color: W.ghost,
					letterSpacing: '-0.04em',
					transform: `translateY(${(1 - ghostP) * 60 * u}px)`,
					...LINING,
				}}
			>
				{String(i + 1).padStart(2, '0')}
			</div>
			<div
				style={{
					position: 'absolute',
					left: inner.x + x,
					top: inner.y + 30 * u,
					transform: `scale(${1 + Math.max(0, t) * 0.00011})`,
					transformOrigin: '50% 40%',
					width: inner.w,
					height: inner.h - 30 * u,
					display: 'flex',
					flexDirection: 'column',
				}}
			>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', ...rise(t, 0, 12 * u)}}>
					<Caps size={22 * u} color={W.dark ? W.a2 : W.a2}>
						2026 in review · {s.label}
					</Caps>
					<Caps size={22 * u} color={W.faint}>
						{String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
					</Caps>
				</div>
				<div style={{marginTop: 26 * u}}>
					<Words text={f.headline} t={t} at={4} size={headSize} color={W.ink} accent={W.a2} accentWords={f.accent} u={u} />
				</div>
				<div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0}}>
					<f.Chart t={ct} w={inner.w} u={u} W={W} vertical={isVertical} />
				</div>
				<div style={{display: 'flex', gap: 22 * u, alignItems: 'stretch'}}>
					<div style={{width: 6 * u, borderRadius: 3 * u, background: W.a1, transform: `scaleY(${ruleP})`, transformOrigin: 'top'}} />
					<div style={{flex: 1}}>
						<Caps size={19 * u} color={W.faint} style={rise(t, TAKE_AT, 10 * u)}>
							What it means
						</Caps>
						<Serif size={(isVertical ? 37 : 36) * u} color={W.ink} style={{marginTop: 8 * u, ...rise(t, TAKE_AT + 4, 14 * u, 20)}}>
							{f.takeaway}
						</Serif>
					</div>
				</div>
				<Small size={19 * u} color={W.faint} weight={400} style={{marginTop: 20 * u, ...rise(t, TAKE_AT + 16, 8 * u)}}>
					Source: {f.source}
				</Small>
			</div>
			{/* the swipe sound for each page turn; the last finding hands over to the close */}
			<Sfx name="swish" at={start - 8} volume={0.22} pitch={1 + i * 0.04} />
			{(f.cues ?? []).map((c, k) => (
				<Sfx key={k} name={c.name} at={start + CHART_AT + c.at} volume={c.volume ?? 0.2} pitch={c.pitch ?? 1} />
			))}
			<span style={{display: 'none'}}>{width + height + (isLast ? 1 : 0)}</span>
		</AbsoluteFill>
	);
};

const Cover: React.FC<{s: Series}> = ({s}) => {
	const frame = useCurrentFrame();
	const {u, inner, isVertical} = useLayout();
	const W = s.world;
	const {x, opacity} = usePanel(0, COVER);
	const push = 1 + frame * 0.0006;
	const yearSize = (isVertical ? 330 : 300) * u;
	const underline = prog(frame, 6, 30, ease.draw);
	return (
		<AbsoluteFill style={{opacity}}>
			<div
				style={{
					position: 'absolute',
					left: inner.x + x,
					top: inner.y,
					width: inner.w,
					height: inner.h,
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'space-between',
				}}
			>
				<div style={{display: 'flex', alignItems: 'center', gap: 16 * u}}>
					<div style={{width: 44 * u, height: 50 * u}}>
						<Mark mono={W.dark ? '#FFFFFF' : undefined} />
					</div>
					<Caps size={24 * u} color={W.muted}>
						Wealth management · Part {s.part} of 3
					</Caps>
				</div>
				<div style={{transform: `scale(${push})`, transformOrigin: 'left center'}}>
					<div
						style={{
							fontFamily: DISPLAY,
							fontWeight: 800,
							fontSize: yearSize,
							lineHeight: 0.9,
							letterSpacing: '-0.045em',
							marginLeft: -0.04 * yearSize,
							backgroundImage: `linear-gradient(90deg, ${MARK_GRADIENT[0]}, ${MARK_GRADIENT[1]})`,
							WebkitBackgroundClip: 'text',
							backgroundClip: 'text',
							color: 'transparent',
							...LINING,
						}}
					>
						2026
					</div>
					<div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 58 * u, color: W.muted, marginTop: 18 * u}}>in review:</div>
					<div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: (isVertical ? 112 : 118) * u, lineHeight: 1.02, letterSpacing: '-0.025em', color: W.ink, marginTop: 6 * u}}>
						{s.title}
					</div>
					<div style={{height: 8 * u, width: 220 * u * underline, background: W.a2, borderRadius: 4 * u, marginTop: 26 * u}} />
				</div>
				<div style={{display: 'flex', flexDirection: 'column', gap: 12 * u}}>
					{s.findings.map((f, i) => (
						<div key={i} style={{display: 'flex', gap: 18 * u, alignItems: 'baseline', ...rise(frame, 40 + i * 8, 12 * u)}}>
							<span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 26 * u, color: W.a2, ...LINING}}>{String(i + 1).padStart(2, '0')}</span>
							<span style={{fontFamily: BODY, fontWeight: 500, fontSize: 27 * u, color: W.muted, lineHeight: 1.25}}>{f.headline}</span>
						</div>
					))}
				</div>
			</div>
			{s.findings.map((_, i) => (
				<Sfx key={i} name="tick-soft" at={40 + i * 8} volume={0.14} pitch={1 + i * 0.06} />
			))}
		</AbsoluteFill>
	);
};

const Close: React.FC<{s: Series; at: number}> = ({s, at}) => {
	const frame = useCurrentFrame();
	const {u, inner, cx, cy, isVertical} = useLayout();
	const W = s.world;
	const {x, opacity} = usePanel(at, null);
	const t = frame - at;
	return (
		<AbsoluteFill style={{opacity}}>
			<div style={{position: 'absolute', left: inner.x + x, top: inner.y, width: inner.w, ...rise(t, 0, 14 * u)}}>
				<Caps size={24 * u} color={W.a2}>
					2026 in review · Part {s.part} of 3
				</Caps>
			</div>
			<div style={{position: 'absolute', left: 0, top: cy - (isVertical ? 140 : 120) * u, width: '100%', display: 'flex', justifyContent: 'center', transform: `translateX(${x}px)`}}>
				<Logo at={at + 2} onBrand={W.dark} size={isVertical ? 120 : 116} />
			</div>
			<div style={{position: 'absolute', left: 0, top: cy + 30 * u, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 * u}}>
				<Serif size={44 * u} color={W.ink} style={rise(t, 34, 12 * u, 20)}>
					Know who, why and when.
				</Serif>
				<Small size={28 * u} color={W.muted} weight={500} style={rise(t, 42, 10 * u)}>
					assetlink.ai
				</Small>
			</div>
			{s.next ? (
				<div style={{position: 'absolute', left: inner.x + x, top: inner.y + inner.h - 150 * u, width: inner.w, ...rise(t, 20, 16 * u, 20)}}>
					<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `${26 * u}px ${30 * u}px`, borderRadius: 18 * u, background: W.card, border: `${1.5 * u}px solid ${W.line}`}}>
						<div>
							<Caps size={19 * u} color={W.faint}>
								Next in the series
							</Caps>
							<div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 40 * u, color: W.ink, marginTop: 6 * u, letterSpacing: '-0.015em'}}>{s.next}</div>
						</div>
						<Arrow size={56 * u} color={W.a2} style={{transform: `translateX(${Math.sin(t / 9) * 6 * u}px)`}} />
					</div>
				</div>
			) : (
				<div style={{position: 'absolute', left: inner.x, top: inner.y + inner.h - 90 * u, width: inner.w, textAlign: 'center', ...rise(t, 20, 12 * u)}}>
					<Small size={26 * u} color={W.muted}>
						Parts 1 and 2: what worked and what didn't.
					</Small>
				</div>
			)}
			<Sfx name="swish" at={at - 8} volume={0.22} pitch={0.92} />
			<Sfx name="chime" at={at + 4} volume={0.28} />
			<span style={{display: 'none'}}>{cx}</span>
		</AbsoluteFill>
	);
};

/** A slow drifting glow that keeps every frame alive. */
const Ambient: React.FC<{W: World}> = ({W}) => {
	const frame = useCurrentFrame();
	const {width, height} = useLayout();
	const a = frame / 240;
	const gx = 0.7 + Math.sin(a) * 0.12;
	const gy = 0.25 + Math.cos(a * 0.8) * 0.08;
	const glow = W.dark ? 'rgba(116,70,255,0.22)' : 'rgba(116,70,255,0.09)';
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(${width * 0.7}px ${height * 0.45}px at ${gx * 100}% ${gy * 100}%, ${glow}, transparent 70%)`,
			}}
		/>
	);
};

export const makeSeriesFilm = (s: Series): React.FC<FilmProps> => {
	const SeriesFilm: React.FC<FilmProps> = (props) => {
		const total = seriesLength(s);
		const closeAt = COVER + s.findings.length * FINDING;
		return (
			<FilmShell theme={theme} fonts={FONTS} glyphs={GLYPHS} props={props} background={s.world.dark ? '#0B0D26' : '#FBFBFD'}>
				<AbsoluteFill style={{background: s.world.ground}} />
				<Ambient W={s.world} />
				<Show from={0} to={COVER + 6} tail={10}>
					<Cover s={s} />
				</Show>
				{s.findings.map((_, i) => {
					const start = COVER + i * FINDING;
					return (
						<Show key={i} from={start - SWIPE} to={start + FINDING + 6} tail={20}>
							<FindingPanel s={s} i={i} />
						</Show>
					);
				})}
				<Show from={closeAt - SWIPE} to={total}>
					<Close s={s} at={closeAt} />
				</Show>
				<Show from={COVER - 20} to={closeAt} tail={0}>
					<TopBar s={s} />
				</Show>
				<Grain opacity={s.world.dark ? 0.05 : 0.03} />
				<Music src={s.music} volume={0.9} fadeOut={24} />
			</FilmShell>
		);
	};
	return SeriesFilm;
};

