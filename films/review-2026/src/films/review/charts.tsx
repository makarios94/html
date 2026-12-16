import React from 'react';
import {ease, prog} from '../../kit';
import {Chart} from './Series';
import {LINING, MARK_GRADIENT} from './theme';
import {Arrow, BODY, Caps, count, DISPLAY, fmt, Num, rise, Small} from './ui';

const gradText = (): React.CSSProperties => ({
	backgroundImage: `linear-gradient(90deg, ${MARK_GRADIENT[0]}, ${MARK_GRADIENT[1]})`,
	WebkitBackgroundClip: 'text',
	backgroundClip: 'text',
	color: 'transparent',
});

const Ring: React.FC<{size: number; stroke: number; value: number; ghost?: number; color: string; ghostColor?: string; track: string}> = ({size, stroke, value, ghost, color, ghostColor, track}) => {
	const r = (size - stroke) / 2;
	const c = 2 * Math.PI * r;
	return (
		<svg width={size} height={size} style={{transform: 'rotate(-90deg)', display: 'block'}}>
			<circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
			{ghost !== undefined ? <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={ghostColor} strokeWidth={stroke} strokeDasharray={`${c * ghost} ${c}`} /> : null}
			<circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * value} ${c}`} />
		</svg>
	);
};

/* ------------------------------------------------------------------ Part 1 */

/** 1,449 left, 932 hired, net -517; then where the leavers went, as 100 dots. */
export const Flows: Chart = ({t, w, u, W}) => {
	const stats = [
		{v: 1449, l: 'experienced advisors left', c: W.ink},
		{v: 932, l: 'hired', c: W.ink},
		{v: -517, l: 'net', c: W.a2},
	];
	const cols = 20;
	const rows = 5;
	const cell = w / cols;
	const d = cell * 0.64;
	return (
		<div style={{width: w}}>
			<Caps size={20 * u} color={W.faint} style={rise(t, 0, 8 * u)}>
				Four largest wirehouses, first half of 2026
			</Caps>
			<div style={{display: 'flex', justifyContent: 'space-between', marginTop: 18 * u}}>
				{stats.map((s, i) => (
					<div key={i} style={{...rise(t, i * 8, 16 * u), flex: i === 0 ? 1.25 : 1}}>
						<Num size={76 * u} color={s.c}>
							{fmt(Math.round(count(t, i * 8, 30, s.v)))}
						</Num>
						<Small size={22 * u} color={W.muted} style={{marginTop: 6 * u}}>
							{s.l}
						</Small>
					</div>
				))}
			</div>
			<Caps size={20 * u} color={W.faint} style={{marginTop: 34 * u, ...rise(t, 40, 8 * u)}}>
				Where the advisors who left went
			</Caps>
			<div style={{position: 'relative', width: w, height: rows * cell, marginTop: 12 * u}}>
				{Array.from({length: 100}).map((_, k) => {
					const col = Math.floor(k / rows);
					const row = k % rows;
					const at = 46 + col * 2.2;
					const p = prog(t, at, 10, ease.out);
					const color = k < 46 ? W.a1 : k < 70 ? W.a2 : W.track;
					return (
						<div
							key={k}
							style={{
								position: 'absolute',
								left: col * cell + (cell - d) / 2,
								top: row * cell + (cell - d) / 2,
								width: d,
								height: d,
								borderRadius: d / 2,
								background: color,
								opacity: p,
								transform: `scale(${0.4 + 0.6 * p})`,
							}}
						/>
					);
				})}
			</div>
			<div style={{display: 'flex', gap: 34 * u, marginTop: 16 * u, flexWrap: 'wrap'}}>
				{[
					{v: 46, l: 'went independent', c: W.a1, at: 66},
					{v: 24, l: 'moved to another of the four', c: W.a2, at: 80},
				].map((g, i) => (
					<div key={i} style={{display: 'flex', alignItems: 'baseline', gap: 10 * u, ...rise(t, g.at, 10 * u)}}>
						<Num size={46 * u} color={g.c}>
							{Math.round(count(t, g.at, 20, g.v))}%
						</Num>
						<Small size={23 * u} color={W.muted}>
							{g.l}
						</Small>
					</div>
				))}
			</div>
		</div>
	);
};

/** Active AI use, then satisfaction with and without effective firm AI, on a labelled 600 to 850 axis. */
export const AIUse: Chart = ({t, w, u, W}) => {
	const rowsA = [
		{l: 'Employee advisors', from: 44, to: 73},
		{l: 'Independent advisors', from: 19, to: 42},
	];
	const rowsB = [
		{l: 'Employee advisors', avg: 632, ai: 781},
		{l: 'Independent advisors', avg: 688, ai: 826},
	];
	const lo = 600;
	const hi = 850;
	const ax = (v: number) => ((v - lo) / (hi - lo)) * w;
	return (
		<div style={{width: w}}>
			<Caps size={20 * u} color={W.faint} style={rise(t, 0, 8 * u)}>
				Advisors actively using AI, a year earlier and now
			</Caps>
			{rowsA.map((r, i) => {
				const at = 6 + i * 12;
				const ghost = prog(t, at, 14, ease.out);
				const grow = prog(t, at + 14, 26, ease.out);
				const now = r.from + (r.to - r.from) * grow;
				return (
					<div key={i} style={{marginTop: 16 * u, ...rise(t, at, 10 * u)}}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
							<Small size={24 * u} color={W.muted}>
								{r.l}
							</Small>
							<span>
								<Num size={26 * u} color={W.faint} weight={700}>
									{r.from}%
								</Num>
								<Arrow size={23 * u} color={W.faint} style={{margin: `0 ${8 * u}px`, verticalAlign: 'baseline'}} />
								<Num size={44 * u} color={W.a1}>
									{Math.round(now)}%
								</Num>
							</span>
						</div>
						<div style={{position: 'relative', height: 20 * u, borderRadius: 10 * u, background: W.track, marginTop: 8 * u, overflow: 'hidden'}}>
							<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${r.from * ghost}%`, background: W.a1, opacity: 0.3}} />
							<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${grow > 0 ? now : 0}%`, background: W.a1, borderRadius: 10 * u}} />
						</div>
					</div>
				);
			})}
			<Caps size={20 * u} color={W.faint} style={{marginTop: 34 * u, ...rise(t, 52, 8 * u)}}>
				Satisfaction, out of 1,000
			</Caps>
			<div style={{display: 'flex', gap: 26 * u, marginTop: 10 * u, ...rise(t, 56, 8 * u)}}>
				<Small size={21 * u} color={W.muted}>
					<span style={{display: 'inline-block', width: 16 * u, height: 16 * u, borderRadius: 8 * u, border: `${3 * u}px solid ${W.faint}`, marginRight: 8 * u, verticalAlign: 'middle', boxSizing: 'border-box'}} />
					Average
				</Small>
				<Small size={21 * u} color={W.muted}>
					<span style={{display: 'inline-block', width: 16 * u, height: 16 * u, borderRadius: 8 * u, background: W.a2, marginRight: 8 * u, verticalAlign: 'middle'}} />
					With effective AI from their firm
				</Small>
			</div>
			{rowsB.map((r, i) => {
				const at = 62 + i * 12;
				const p = prog(t, at, 12, ease.out);
				const line = prog(t, at + 10, 24, ease.inOut);
				const x0 = ax(r.avg);
				const x1 = x0 + (ax(r.ai) - x0) * line;
				return (
					<div key={i} style={{position: 'relative', height: 112 * u, marginTop: 8 * u}}>
						<Small size={21 * u} color={W.muted} style={{position: 'absolute', left: 0, top: 0, opacity: p}}>
							{r.l}
						</Small>
						<div style={{position: 'absolute', left: 0, right: 0, top: 62 * u, height: 2 * u, background: W.line, opacity: p}} />
						<div style={{position: 'absolute', left: x0, top: 63 * u - 2 * u, width: x1 - x0, height: 6 * u, marginTop: -2 * u, background: W.a2, opacity: 0.5}} />
						<div style={{position: 'absolute', left: x0 - 11 * u, top: 52 * u, width: 22 * u, height: 22 * u, borderRadius: 11 * u, border: `${4 * u}px solid ${W.faint}`, background: W.dark ? '#151A38' : '#FBFBFD', boxSizing: 'border-box', opacity: p}} />
						<Num size={26 * u} color={W.faint} weight={700} style={{position: 'absolute', left: x0, top: 82 * u, transform: 'translateX(-50%)', opacity: p}}>
							{r.avg}
						</Num>
						<div style={{position: 'absolute', left: x1 - 13 * u, top: 50 * u, width: 26 * u, height: 26 * u, borderRadius: 13 * u, background: W.a2, opacity: line > 0 ? 1 : 0}} />
						<Num size={38 * u} color={W.a2} style={{position: 'absolute', left: x1, top: 8 * u, transform: 'translateX(-50%)', opacity: prog(t, at + 22, 10)}}>
							{Math.round(count(t, at + 10, 24, r.ai, r.avg))}
						</Num>
					</div>
				);
			})}
			<div style={{position: 'relative', height: 24 * u, ...rise(t, 60, 6 * u)}}>
				{[600, 700, 800].map((v) => (
					<Small key={v} size={18 * u} color={W.faint} style={{position: 'absolute', left: ax(v), transform: v === 600 ? 'none' : 'translateX(-50%)', ...LINING}}>
						{v}
					</Small>
				))}
			</div>
		</div>
	);
};

/** Three rings (40, 35, 49) and the team size where satisfaction peaked. */
export const Teams: Chart = ({t, w, u, W}) => {
	const rings = [
		{v: 40, l: 'of employee advisors', c: W.a1},
		{v: 35, l: 'of independent advisors', c: W.a1},
		{v: 49, l: 'of independent advisors under 50', c: W.a2},
	];
	const size = Math.min(w / 3 - 30 * u, 224 * u);
	return (
		<div style={{width: w}}>
			<Caps size={20 * u} color={W.faint} style={rise(t, 0, 8 * u)}>
				Advisors who work in a team
			</Caps>
			<div style={{display: 'flex', justifyContent: 'space-between', marginTop: 20 * u}}>
				{rings.map((r, i) => {
					const at = 6 + i * 12;
					const p = prog(t, at, 34, ease.out);
					return (
						<div key={i} style={{width: w / 3 - 12 * u, display: 'flex', flexDirection: 'column', alignItems: 'center', ...rise(t, at, 12 * u)}}>
							<div style={{position: 'relative', width: size, height: size}}>
								<Ring size={size} stroke={16 * u} value={(r.v / 100) * p} color={r.c} track={W.track} />
								<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
									<Num size={size * 0.3} color={i === 2 ? W.a2 : W.ink}>
										{Math.round(r.v * p)}%
									</Num>
								</div>
							</div>
							<Small size={21 * u} color={W.muted} style={{textAlign: 'center', marginTop: 12 * u}}>
								{r.l}
							</Small>
						</div>
					);
				})}
			</div>
			<div
				style={{
					marginTop: 34 * u,
					padding: `${24 * u}px ${30 * u}px`,
					borderRadius: 18 * u,
					background: W.card,
					border: `${1.5 * u}px solid ${W.line}`,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					...rise(t, 64, 20 * u, 20),
				}}
			>
				<div>
					<Small size={23 * u} color={W.muted}>
						Satisfaction was highest in teams of
					</Small>
					<Num size={58 * u} color={W.ink} style={{display: 'block', marginTop: 6 * u}}>
						3 to 4 advisors
					</Num>
				</div>
				<div style={{display: 'grid', gridTemplateColumns: `repeat(2, ${30 * u}px)`, gap: 10 * u}}>
					{[0, 1, 2, 3].map((k) => {
						const p = prog(t, 76 + k * 4, 10, ease.out);
						return <div key={k} style={{width: 30 * u, height: 30 * u, borderRadius: 15 * u, background: k < 2 ? W.a1 : W.a2, opacity: p, transform: `scale(${0.5 + 0.5 * p})`}} />;
					})}
				</div>
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ Part 2 */

/** 632 vs 688 on the full 0 to 1,000 scale, the 56-point gap, then the net loss of 517. */
export const Gap: Chart = ({t, w, u, W}) => {
	const X = (v: number) => (v / 1000) * w;
	const line = prog(t, 0, 24, ease.draw);
	const pins = [
		{v: 632, l: 'Employee advisors', c: W.a1, at: 18, side: 'left' as const},
		{v: 688, l: 'Independent advisors', c: W.a2, at: 28, side: 'right' as const},
	];
	const br = prog(t, 46, 16, ease.out);
	return (
		<div style={{width: w}}>
			<Caps size={20 * u} color={W.faint} style={rise(t, 0, 8 * u)}>
				Advisor satisfaction, out of 1,000
			</Caps>
			<div style={{position: 'relative', height: 210 * u, marginTop: 10 * u}}>
				{pins.map((p, i) => {
					const k = prog(t, p.at, 14, ease.out);
					const x = X(p.v);
					return (
						<React.Fragment key={i}>
							<div style={{position: 'absolute', left: x - 1.5 * u, top: 18 * u + (1 - k) * -30 * u, width: 3 * u, height: 112 * u, background: p.c, opacity: k}} />
							<div style={{position: 'absolute', left: x - 12 * u, top: 118 * u, width: 24 * u, height: 24 * u, borderRadius: 12 * u, background: p.c, opacity: k, transform: `scale(${0.4 + 0.6 * k})`}} />
							<div
								style={{
									position: 'absolute',
									top: 0,
									opacity: k,
									...(p.side === 'left' ? {right: w - x + 16 * u, textAlign: 'right'} : {left: x + 16 * u}),
								}}
							>
								<Num size={60 * u} color={p.c}>
									{Math.round(count(t, p.at, 20, p.v, p.v - 40))}
								</Num>
								<Small size={21 * u} color={W.muted} style={{marginTop: 4 * u, whiteSpace: 'nowrap'}}>
									{p.l}
								</Small>
							</div>
						</React.Fragment>
					);
				})}
				<div style={{position: 'absolute', left: 0, top: 129 * u, width: w * line, height: 3 * u, background: W.line}} />
				{[0, 500, 1000].map((v) => (
					<Small key={v} size={18 * u} color={W.faint} style={{position: 'absolute', top: 152 * u, left: X(v), transform: v === 0 ? 'none' : v === 1000 ? 'translateX(-100%)' : 'translateX(-50%)', opacity: line, ...LINING}}>
						{fmt(v)}
					</Small>
				))}
				<div style={{position: 'absolute', left: X(632), top: 178 * u, width: (X(688) - X(632)) * br, height: 10 * u, borderLeft: `${2 * u}px solid ${W.ink}`, borderRight: br > 0.98 ? `${2 * u}px solid ${W.ink}` : 'none', borderBottom: `${2 * u}px solid ${W.ink}`, opacity: br}} />
				<Small size={21 * u} color={W.ink} weight={600} style={{position: 'absolute', left: X(688) + 14 * u, top: 176 * u, opacity: br, whiteSpace: 'nowrap'}}>
					56-point gap
				</Small>
			</div>
			<div style={{height: 1.5 * u, background: W.line, marginTop: 30 * u, opacity: prog(t, 60, 14)}} />
			<div style={{display: 'flex', alignItems: 'center', gap: 28 * u, marginTop: 30 * u, ...rise(t, 66, 16 * u)}}>
				<Num size={118 * u} color={W.a2}>
					{fmt(Math.round(count(t, 66, 34, -517)))}
				</Num>
				<div>
					<Small size={25 * u} color={W.ink} weight={600}>
						advisors, net, at the four largest wirehouses
					</Small>
					<Small size={22 * u} color={W.muted} style={{marginTop: 6 * u}}>
						First half of 2026: 1,449 left, 932 hired.
					</Small>
				</div>
			</div>
		</div>
	);
};

/** Seven record quarters, then the eighth breaks; 93 vs 77 deals; ECHELON's broader count. */
export const Stall: Chart = ({t, w, u, W}) => {
	const gap = 12 * u;
	const slot = Math.min((w - 7 * gap) / 8, 96 * u);
	const rowW = slot * 8 + gap * 7;
	const brk = prog(t, 58, 14, ease.draw);
	const bars = [
		{l: 'Q3 2025', v: 93, c: W.track, num: W.muted, at: 76},
		{l: 'Q3 2026', v: 77, c: W.a2, num: W.a2, at: 86},
	];
	const labelW = 150 * u;
	const barMax = w - labelW - 110 * u;
	return (
		<div style={{width: w}}>
			<Caps size={20 * u} color={W.faint} style={rise(t, 0, 8 * u)}>
				RIA deals, quarter by quarter (DeVoe)
			</Caps>
			<div style={{position: 'relative', width: rowW, marginTop: 58 * u}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 12 * u, ...rise(t, 44, 8 * u)}}>
					<div style={{width: slot * 7 + gap * 6, borderTop: `${2 * u}px solid ${W.faint}`, borderLeft: `${2 * u}px solid ${W.faint}`, borderRight: `${2 * u}px solid ${W.faint}`, height: 12 * u, position: 'relative'}}>
						<Small size={21 * u} color={W.ink} weight={600} style={{position: 'absolute', top: -38 * u, left: 0, whiteSpace: 'nowrap'}}>
							Seven straight record quarters
						</Small>
					</div>
				</div>
				<div style={{display: 'flex', gap, marginTop: 10 * u}}>
					{Array.from({length: 8}).map((_, k) => {
						const last = k === 7;
						const p = prog(t, last ? 50 : 4 + k * 5, 10, ease.out);
						return (
							<div
								key={k}
								style={{
									position: 'relative',
									width: slot,
									height: slot,
									borderRadius: 10 * u,
									background: last ? 'transparent' : W.a1,
									border: last ? `${3 * u}px dashed ${W.a2}` : 'none',
									boxSizing: 'border-box',
									opacity: p,
									transform: `translateY(${(1 - p) * 20 * u}px)`,
								}}
							>
								{last ? (
									<svg width={slot} height={slot} style={{position: 'absolute', left: -3 * u, top: -3 * u}}>
										<line x1={slot * 0.22} y1={slot * 0.78} x2={slot * 0.22 + slot * 0.56 * brk} y2={slot * 0.78 - slot * 0.56 * brk} stroke={W.a2} strokeWidth={5 * u} strokeLinecap="round" />
									</svg>
								) : null}
							</div>
						);
					})}
				</div>
				<Small size={20 * u} color={W.a2} weight={600} style={{position: 'absolute', right: 0, marginTop: 8 * u, opacity: prog(t, 58, 10), whiteSpace: 'nowrap'}}>
					Q3 2026
				</Small>
			</div>
			<div style={{marginTop: 54 * u}}>
				{bars.map((b, i) => {
					const p = prog(t, b.at, 22, ease.out);
					return (
						<div key={i} style={{display: 'flex', alignItems: 'center', marginTop: 12 * u, ...rise(t, b.at, 8 * u)}}>
							<Small size={23 * u} color={W.muted} style={{width: labelW}}>
								{b.l}
							</Small>
							<div style={{width: barMax * (b.v / 93) * p, height: 40 * u, borderRadius: 8 * u, background: b.c}} />
							<Num size={42 * u} color={b.num} style={{marginLeft: 16 * u}}>
								{Math.round(b.v * p)}
							</Num>
						</div>
					);
				})}
				<div style={{display: 'flex', alignItems: 'center', gap: 14 * u, marginTop: 16 * u, marginLeft: labelW, ...rise(t, 104, 10 * u)}}>
					<span style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 30 * u, color: W.dark ? '#0B0D26' : '#fff', background: W.a2, borderRadius: 8 * u, padding: `${4 * u}px ${12 * u}px`, ...LINING}}>{'\u2212'}17%</span>
					<Small size={22 * u} color={W.muted}>
						deals, year on year
					</Small>
				</div>
			</div>
			<Small size={22 * u} color={W.muted} style={{marginTop: 26 * u, ...rise(t, 120, 8 * u)}}>
				ECHELON Partners, which counts deals more broadly, still saw <b style={{color: W.ink}}>125</b>, tied for its second-busiest quarter.
			</Small>
		</div>
	);
};

/** 35% retiring with 40% of assets; 25 trainee dots, 18 fall away. */
export const Pipeline: Chart = ({t, w, u, W}) => {
	const n = 25;
	const cell = w / n;
	const d = cell * 0.66;
	const leave = prog(t, 82, 30, ease.inOut);
	return (
		<div style={{width: w}}>
			<div style={{display: 'flex', gap: 30 * u}}>
				{[
					{v: 35, l: 'of advisors plan to retire within 10 years', at: 0, c: W.ink},
					{v: 40, l: 'of industry assets are managed by them', at: 14, c: W.a2},
				].map((s, i) => (
					<div key={i} style={{flex: 1, ...rise(t, s.at, 14 * u)}}>
						<Num size={100 * u} color={s.c}>
							{Math.round(count(t, s.at, 26, s.v))}%
						</Num>
						<Small size={22 * u} color={W.muted} style={{marginTop: 8 * u}}>
							{s.l}
						</Small>
					</div>
				))}
			</div>
			<Small size={21 * u} color={W.faint} style={{marginTop: 14 * u, ...rise(t, 30, 8 * u)}}>
				More than a quarter of them are unsure about their succession plans.
			</Small>
			<div style={{height: 1.5 * u, background: W.line, marginTop: 30 * u, opacity: prog(t, 40, 14)}} />
			<Caps size={20 * u} color={W.faint} style={{marginTop: 26 * u, ...rise(t, 46, 8 * u)}}>
				Every 25 trainees
			</Caps>
			<div style={{position: 'relative', width: w, height: cell * 2.2, marginTop: 6 * u}}>
				{Array.from({length: n}).map((_, k) => {
					const p = prog(t, 50 + k * 1.2, 10, ease.out);
					const goes = k >= 7;
					const g = goes ? prog(t, 82 + (k - 7) * 1.1, 18, ease.in) : 0;
					return (
						<div
							key={k}
							style={{
								position: 'absolute',
								left: k * cell + (cell - d) / 2,
								top: cell * 0.3 + g * cell * 1.1,
								width: d,
								height: d,
								borderRadius: d / 2,
								boxSizing: 'border-box',
								background: goes ? (g > 0.02 ? 'transparent' : W.a1) : W.a2,
								border: goes && g > 0.02 ? `${2.5 * u}px solid ${W.faint}` : 'none',
								opacity: p * (1 - g * 0.55),
							}}
						/>
					);
				})}
			</div>
			<div style={{display: 'flex', alignItems: 'baseline', gap: 14 * u, marginTop: 8 * u, ...rise(t, 84, 10 * u)}}>
				<Num size={60 * u} color={W.ink}>
					{Math.round(72 * leave)}%
				</Num>
				<Small size={23 * u} color={W.muted}>
					of trainees leave before becoming established advisors
				</Small>
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ Part 3 */

/** Hiring plans as bars, then AI's share of the tech budget from 8% to 15%. */
export const Hiring: Chart = ({t, w, u, W}) => {
	const rows = [
		{l: 'Junior advisors', v: 73},
		{l: 'Client service associates', v: 67},
		{l: 'Senior advisors', v: 56},
	];
	const g1 = prog(t, 62, 18, ease.out);
	const g2 = prog(t, 82, 24, ease.inOut);
	const ring = 170 * u;
	return (
		<div style={{width: w}}>
			<Caps size={20 * u} color={W.faint} style={rise(t, 0, 8 * u)}>
				RIAs planning to hire in the next two years
			</Caps>
			{rows.map((r, i) => {
				const at = 6 + i * 10;
				const p = prog(t, at, 26, ease.out);
				return (
					<div key={i} style={{marginTop: 14 * u, ...rise(t, at, 10 * u)}}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
							<Small size={24 * u} color={W.muted}>
								{r.l}
							</Small>
							<Num size={40 * u} color={W.ink}>
								{Math.round(r.v * p)}%
							</Num>
						</div>
						<div style={{height: 18 * u, borderRadius: 9 * u, background: W.track, marginTop: 6 * u}}>
							<div style={{width: `${r.v * p}%`, height: '100%', borderRadius: 9 * u, background: i === 0 ? W.a2 : W.a1}} />
						</div>
					</div>
				);
			})}
			<div style={{display: 'flex', alignItems: 'center', gap: 30 * u, marginTop: 34 * u, ...rise(t, 58, 14 * u)}}>
				<div style={{position: 'relative', width: ring, height: ring, flexShrink: 0}}>
					<Ring size={ring} stroke={22 * u} value={0.08 * g1 + 0.07 * g2} ghost={0.08 * g1} ghostColor={W.a1} color={W.a2} track={W.track} />
				</div>
				<div>
					<Caps size={20 * u} color={W.faint}>
						AI share of technology budgets
					</Caps>
					<div style={{marginTop: 8 * u}}>
						<Num size={56 * u} color={W.muted} weight={700}>
							8%
						</Num>
						<Arrow size={39 * u} color={W.faint} style={{margin: `0 ${12 * u}px`, verticalAlign: 'baseline'}} />
						<Num size={80 * u} color={W.a2}>
							{Math.round(8 + 7 * g2)}%
						</Num>
					</div>
					<Small size={21 * u} color={W.muted} style={{marginTop: 4 * u}}>
						expected
					</Small>
				</div>
			</div>
		</div>
	);
};

/** The hero of part 3: $2 trillion, then who is putting 10% or more in. */
export const Private: Chart = ({t, w, u, W, vertical}) => {
	const v = count(t, 0, 40, 2);
	const done = t >= 40;
	const rows = [
		{l: 'Wirehouse advisors', v: 33.3, label: 'About 1 in 3', c: W.a2, at: 66},
		{l: 'Independent RIA advisors', v: 6.7, label: '6.7%', c: W.a1, at: 78},
	];
	return (
		<div style={{width: w}}>
			<div style={rise(t, 0, 20 * u, 20)}>
				<div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: (vertical ? 150 : 160) * u, lineHeight: 1, letterSpacing: '-0.035em', ...LINING, ...gradText()}}>
					${done ? '2' : v.toFixed(1)} trillion
				</div>
				<Small size={25 * u} color={W.muted} style={{marginTop: 14 * u}}>
					Cerulli expects advisors to add about this much to private market investments over the next five years.
				</Small>
			</div>
			<div style={{height: 1.5 * u, background: W.line, marginTop: 34 * u, opacity: prog(t, 56, 14)}} />
			<Caps size={20 * u} color={W.faint} style={{marginTop: 26 * u, ...rise(t, 60, 8 * u)}}>
				Advisors putting 10% or more into these products
			</Caps>
			{rows.map((r, i) => {
				const p = prog(t, r.at, 26, ease.out);
				return (
					<div key={i} style={{marginTop: 16 * u, ...rise(t, r.at, 10 * u)}}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
							<Small size={24 * u} color={W.muted}>
								{r.l}
							</Small>
							<Num size={40 * u} color={r.c}>
								{r.label}
							</Num>
						</div>
						<div style={{height: 18 * u, borderRadius: 9 * u, background: W.track, marginTop: 6 * u}}>
							<div style={{width: `${r.v * p}%`, height: '100%', borderRadius: 9 * u, background: r.c}} />
						</div>
					</div>
				);
			})}
		</div>
	);
};

/** $73.9B to $224B in minority stakes, and 7 of 10 private equity deals. */
export const Minority: Chart = ({t, w, u, W}) => {
	const colH = 250 * u;
	const colW = 130 * u;
	const cols = [
		{l: 'Q2 2026', v: 73.9, c: W.a1, at: 4},
		{l: 'Q3 2026', v: 224, c: W.a2, at: 18},
	];
	const gap = 12 * u;
	const tile = (w - 9 * gap) / 10;
	return (
		<div style={{width: w}}>
			<Caps size={20 * u} color={W.faint} style={rise(t, 0, 8 * u)}>
				Assets at RIAs selling minority stakes
			</Caps>
			<div style={{display: 'flex', alignItems: 'flex-end', gap: 30 * u, marginTop: 16 * u}}>
				{cols.map((c, i) => {
					const p = prog(t, c.at, 28, ease.out);
					return (
						<div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: colW}}>
							<Num size={40 * u} color={c.c} style={{opacity: prog(t, c.at + 6, 10)}}>
								${(c.v * p).toFixed(c.v < 100 ? 1 : 0)}B
							</Num>
							<div style={{width: colW, height: colH * (c.v / 224) * p, borderRadius: `${10 * u}px ${10 * u}px 0 0`, background: c.c, marginTop: 10 * u}} />
							<Small size={21 * u} color={W.muted} style={{marginTop: 10 * u}}>
								{c.l}
							</Small>
						</div>
					);
				})}
				<div style={{flex: 1, paddingBottom: 40 * u, ...rise(t, 48, 14 * u)}}>
					<Num size={70 * u} color={W.ink}>
						About 3x
					</Num>
					<Small size={22 * u} color={W.muted} style={{marginTop: 8 * u}}>
						11 minority stakes in the third quarter, with about $224 billion in assets
					</Small>
				</div>
			</div>
			<div style={{height: 1.5 * u, background: W.line, marginTop: 30 * u, opacity: prog(t, 60, 14)}} />
			<Caps size={20 * u} color={W.faint} style={{marginTop: 24 * u, ...rise(t, 64, 8 * u)}}>
				Private equity deals in Q3
			</Caps>
			<div style={{display: 'flex', gap, marginTop: 12 * u}}>
				{Array.from({length: 10}).map((_, k) => {
					const p = prog(t, 68 + k * 3, 10, ease.out);
					const on = k < 7;
					const lit = on ? prog(t, 98 + k * 2, 8, ease.out) : 0;
					return (
						<div
							key={k}
							style={{
								width: tile,
								height: tile,
								borderRadius: 8 * u,
								background: lit > 0 ? W.a2 : W.track,
								opacity: p * (on ? 0.4 + 0.6 * Math.max(lit, 0.6) : 1),
								transform: `scale(${0.6 + 0.4 * p})`,
							}}
						/>
					);
				})}
			</div>
			<div style={{display: 'flex', alignItems: 'baseline', gap: 12 * u, marginTop: 12 * u, ...rise(t, 100, 10 * u)}}>
				<Num size={46 * u} color={W.a2}>
					7 of 10
				</Num>
				<Small size={22 * u} color={W.muted}>
					were minority stakes
				</Small>
			</div>
		</div>
	);
};

/** 129 deals; a 50-cell track fills to 53%. */
export const Share: Chart = ({t, w, u, W}) => {
	const cells = 50;
	const gap = 4 * u;
	const cw = (w - (cells - 1) * gap) / cells;
	const p = prog(t, 40, 44, ease.inOut);
	const lit = 26.5 * p;
	return (
		<div style={{width: w}}>
			<div style={{display: 'flex', alignItems: 'flex-end', gap: 24 * u, ...rise(t, 0, 18 * u)}}>
				<Num size={150 * u} color={W.ink}>
					{Math.round(count(t, 0, 34, 129))}
				</Num>
				<Small size={25 * u} color={W.muted} style={{paddingBottom: 18 * u}}>
					deals by consolidators,
					<br />
					January through September
				</Small>
			</div>
			<Caps size={20 * u} color={W.faint} style={{marginTop: 40 * u, ...rise(t, 34, 8 * u)}}>
				Share of all RIA deals
			</Caps>
			<div style={{display: 'flex', gap, marginTop: 14 * u}}>
				{Array.from({length: cells}).map((_, k) => {
					const a = prog(t, 30 + k * 0.4, 8, ease.out);
					const on = Math.min(1, Math.max(0, lit - k));
					return (
						<div
							key={k}
							style={{
								width: cw,
								height: 96 * u,
								borderRadius: 3 * u,
								background: on > 0 ? `linear-gradient(180deg, ${MARK_GRADIENT[0]}, ${MARK_GRADIENT[1]})` : W.track,
								opacity: a * (on > 0 ? 0.35 + 0.65 * on : 1),
							}}
						/>
					);
				})}
			</div>
			<div style={{display: 'flex', justifyContent: 'space-between', marginTop: 14 * u}}>
				<div style={rise(t, 60, 10 * u)}>
					<Num size={70 * u} color={W.a2}>
						{Math.round(53 * p)}%
					</Num>
					<Small size={22 * u} color={W.muted}>
						consolidators
					</Small>
				</div>
				<div style={{textAlign: 'right', ...rise(t, 84, 10 * u)}}>
					<Num size={44 * u} color={W.faint} weight={700}>
						47%
					</Num>
					<Small size={22 * u} color={W.faint}>
						all other deals
					</Small>
				</div>
			</div>
			<Small size={23 * u} color={W.ink} weight={600} style={{marginTop: 22 * u, ...rise(t, 96, 10 * u)}}>
				Their largest share since 2021.
			</Small>
			<span style={{display: 'none', fontFamily: BODY}} />
		</div>
	);
};
