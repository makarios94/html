import {FilmDef} from '../types';
import {makeSeriesFilm, seriesLength} from '../review/Series';
import {CATCHING} from '../review/series';

/** "2026 in review", part CATCHING: a music-led carousel film. The music is a 120 BPM ElevenLabs track cut to the film's length, so 1 bar = 60 frames. */
export const film: FilmDef = {
	id: 'review-catching',
	name: 'ReviewCatching',
	fps: 30,
	durationInFrames: seriesLength(CATCHING),
	aspects: ['4x5', '9x16'],
	Component: makeSeriesFilm(CATCHING),
	coverFrame: 30,
};
