import {BLUE, MARK_GRADIENT, NAVY, PURPLE} from './theme';

/**
 * A colour world. Every finding gets its own, and the next one floods in as liquid, so the film flows from colour
 * to colour like a year-end recap instead of paging through cards.
 */
export type World = {
	key: string;
	/** Solid ground colour. */
	base: string;
	/** Two colours for the slow liquid blobs that drift over the ground. */
	blobs: [string, string];
	ink: string;
	muted: string;
	faint: string;
	line: string;
	/** Main data colour (fills). */
	a1: string;
	/** Highlight (the one number that matters). */
	a2: string;
	/** Empty bar tracks and unfilled dots. */
	track: string;
	card: string;
	ghost: string;
	dark: boolean;
};

export const LIGHT: World = {
	key: 'light',
	base: '#FBFBFD',
	blobs: ['rgba(116,70,255,0.16)', 'rgba(34,164,246,0.14)'],
	ink: NAVY,
	muted: 'rgba(21,26,56,0.72)',
	faint: 'rgba(21,26,56,0.52)',
	line: '#CDC9E2',
	a1: PURPLE,
	a2: BLUE,
	track: '#E6E4F3',
	card: '#F2F4FF',
	ghost: 'rgba(91,73,211,0.06)',
	dark: false,
};

export const LAVENDER: World = {
	...LIGHT,
	key: 'lavender',
	base: '#ECEAFF',
	blobs: ['rgba(116,70,255,0.22)', 'rgba(255,255,255,0.9)'],
	track: '#D9D5F5',
};

export const PURPLE_W: World = {
	key: 'purple',
	base: PURPLE,
	blobs: ['rgba(116,70,255,0.9)', 'rgba(34,164,246,0.55)'],
	ink: '#FFFFFF',
	muted: 'rgba(255,255,255,0.82)',
	faint: 'rgba(255,255,255,0.62)',
	line: 'rgba(255,255,255,0.28)',
	a1: '#FFFFFF',
	a2: '#A8EBFF',
	track: 'rgba(255,255,255,0.22)',
	card: 'rgba(255,255,255,0.10)',
	ghost: 'rgba(255,255,255,0.06)',
	dark: true,
};

export const NAVY_W: World = {
	key: 'navy',
	base: '#0E1230',
	blobs: ['rgba(116,70,255,0.42)', 'rgba(34,164,246,0.30)'],
	ink: '#FFFFFF',
	muted: 'rgba(255,255,255,0.76)',
	faint: 'rgba(255,255,255,0.54)',
	line: 'rgba(255,255,255,0.16)',
	a1: '#8A78FF',
	a2: '#5CC4FF',
	track: 'rgba(255,255,255,0.12)',
	card: 'rgba(255,255,255,0.06)',
	ghost: 'rgba(255,255,255,0.035)',
	dark: true,
};

export const NIGHT: World = {
	...NAVY_W,
	key: 'night',
	base: '#14134D',
	blobs: ['rgba(53,51,204,0.95)', 'rgba(116,70,255,0.55)'],
	a1: '#A194FF',
	a2: '#6FD0FF',
};

export const MARK = MARK_GRADIENT;

/* Kept for older imports. */
export const DARK = NAVY_W;
