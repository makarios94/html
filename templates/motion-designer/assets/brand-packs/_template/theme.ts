import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {Theme} from '../../kit';

/*
 * TEMPLATE brand pack. Copy this folder to assets/brand-packs/<your-brand>/ and replace every TODO with values
 * copied from the brand's source of truth (design system, brand guide, shipped assets). Name that source here.
 * Source: TODO
 *
 * Faces: TODO. Inter stands in for display and body until the real faces are known. Load only the weights you use.
 */
const body = loadInter('normal', {weights: ['400', '500', '600', '800'], subsets: ['latin', 'latin-ext']}).fontFamily;
const display = body; // TODO: the brand's display face

export const FONTS = [display, body];

/** Special characters each face must draw (currency signs, accents). FontGuard proves them on every frame. */
export const GLYPHS = {[body]: ''};

export const theme: Theme = {
	name: 'TODO brand name',
	colors: {
		// Neutral placeholders: replace with the brand's tokens. Check every text pair with scripts/contrast.py.
		bg: '#FFFFFF',
		surface: '#FFFFFF',
		surface2: '#F4F5F7',
		ink: '#14161A',
		muted: 'rgba(20,22,26,0.66)',
		faint: 'rgba(20,22,26,0.48)',
		line: 'rgba(20,22,26,0.12)',
		brand: '#3355FF', // TODO: the one brand colour
		onBrand: '#FFFFFF',
		accent: '#3355FF', // TODO: a text-safe accent on bg
		onAccent: '#FFFFFF',
		night: '#0E1014',
		nightSurface: '#181B21',
		nightInk: '#F4F5F7',
		nightMuted: 'rgba(244,245,247,0.68)',
		nightLine: 'rgba(244,245,247,0.12)',
		ok: '#1F9D55',
		warn: '#C98A00',
		bad: '#D93A2B',
	},
	fonts: {display, body, mono: body},
	weight: {display: 800, displayStrong: 800, body: 400, bodyStrong: 600},
	tracking: {display: '-0.02em', body: '0em'},
	leading: {display: 1.0, body: 1.3},
	radius: {sm: 12, md: 20, lg: 32, pill: 999},
	shadow: {
		sm: '0 2px 8px rgba(0,0,0,0.08)',
		md: '0 10px 30px rgba(0,0,0,0.12)',
		lg: '0 24px 80px rgba(0,0,0,0.18)',
	},
	// TODO: calm (no overshoot), crisp, or playful (visible spring). See references/motion-language.md.
	personality: 'crisp',
};
