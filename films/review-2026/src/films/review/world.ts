import {BLUE, MARK_GRADIENT, NAVY, NIGHT_GRADIENT, PURPLE} from './theme';

/** One "world" per part of the series: light for what worked, navy for what didn't, the night gradient for what's catching on. */
export type World = {
	key: 'light' | 'dark' | 'night';
	/** CSS background for the whole frame. */
	ground: string;
	ink: string;
	muted: string;
	faint: string;
	line: string;
	/** Main data colour (fills). */
	a1: string;
	/** Highlight (the one number that matters, labels). */
	a2: string;
	/** Empty bar tracks and unfilled dots. */
	track: string;
	card: string;
	/** The giant index number behind each finding. */
	ghost: string;
	dark: boolean;
};

export const LIGHT: World = {
	key: 'light',
	ground: 'radial-gradient(120% 80% at 85% 10%, #EEEBFF 0%, #FBFBFD 55%)',
	ink: NAVY,
	muted: 'rgba(21,26,56,0.70)',
	faint: 'rgba(21,26,56,0.50)',
	line: '#CDC9E2',
	a1: PURPLE,
	a2: BLUE,
	track: '#E6E4F3',
	card: '#F2F4FF',
	ghost: 'rgba(91,73,211,0.06)',
	dark: false,
};

export const DARK: World = {
	key: 'dark',
	ground: 'radial-gradient(110% 80% at 20% 0%, #1F2550 0%, #151A38 45%, #0B0D26 100%)',
	ink: '#FFFFFF',
	muted: 'rgba(255,255,255,0.74)',
	faint: 'rgba(255,255,255,0.52)',
	line: 'rgba(255,255,255,0.16)',
	a1: '#8A78FF',
	a2: MARK_GRADIENT[1],
	track: 'rgba(255,255,255,0.10)',
	card: 'rgba(255,255,255,0.06)',
	ghost: 'rgba(255,255,255,0.035)',
	dark: true,
};

export const NIGHT: World = {
	key: 'night',
	ground: NIGHT_GRADIENT.replace('90deg', '160deg'),
	ink: '#FFFFFF',
	muted: 'rgba(255,255,255,0.76)',
	faint: 'rgba(255,255,255,0.55)',
	line: 'rgba(255,255,255,0.18)',
	a1: '#9A8BFF',
	a2: '#5CC4FF',
	track: 'rgba(255,255,255,0.12)',
	card: 'rgba(255,255,255,0.07)',
	ghost: 'rgba(255,255,255,0.04)',
	dark: true,
};
