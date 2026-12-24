import React from 'react';
import {LogoReveal} from '../../kit';
import {theme} from './theme';

/*
 * TEMPLATE logo. Replace the placeholder square with the official mark: paste the path data from the brand's SVG
 * into Mark (never redraw, retrace or recolour outside the brand's own variants), and set the wordmark text or swap
 * it for the official lockup. If the brand has an approved animated reveal, port its timing frame for frame.
 */
export const Mark: React.FC<{fg?: string; bg?: string}> = ({fg = '#FFFFFF', bg = theme.colors.brand}) => (
	<svg viewBox="0 0 100 100" width="100%" height="100%">
		<rect x="0" y="0" width="100" height="100" rx="22" fill={bg} />
		<rect x="30" y="30" width="40" height="40" rx="8" fill={fg} />
	</svg>
);

export const Logo: React.FC<{at: number; onBrand?: boolean; size?: number}> = ({at, onBrand = false, size = 130}) => (
	<LogoReveal
		at={at}
		mark={<Mark fg={onBrand ? theme.colors.brand : '#FFFFFF'} bg={onBrand ? '#FFFFFF' : theme.colors.brand} />}
		markSize={size * 1.1}
		wordmark="yourbrand"
		size={size}
		weight={theme.weight.display}
		color={onBrand ? '#FFFFFF' : theme.colors.ink}
		style="pop"
		gap={size * 0.24}
	/>
);
