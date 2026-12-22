import {FilmDef} from '../types';
import {DURATION, FPS, NewYearFilm} from '../greeting/NewYear';

/** A simple New Year greeting: 2026 turns to 2027, "Happy New Year", and the liquid mark as a sign-off (locks at 9 s). */
export const film: FilmDef = {
	id: 'greeting-newyear',
	name: 'GreetingNewYear',
	fps: FPS,
	durationInFrames: DURATION,
	aspects: ['4x5', '9x16'],
	Component: NewYearFilm,
	coverFrame: 150,
};
