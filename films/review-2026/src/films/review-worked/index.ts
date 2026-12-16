import {FilmDef} from '../types';
import {makeSeriesFilm, seriesLength} from '../review/Series';
import {WORKED} from '../review/series';

/** "2026 in review", part WORKED: a music-led carousel film. The music is a 120 BPM ElevenLabs track cut to the film's length, so 1 bar = 60 frames. */
export const film: FilmDef = {
	id: 'review-worked',
	name: 'ReviewWorked',
	fps: 30,
	durationInFrames: seriesLength(WORKED),
	aspects: ['4x5', '9x16'],
	Component: makeSeriesFilm(WORKED),
	coverFrame: 30,
};
