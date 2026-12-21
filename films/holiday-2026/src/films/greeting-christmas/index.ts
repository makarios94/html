import {FilmDef} from '../types';
import {DURATION, FPS, makeGreeting} from '../greeting/Greeting';

/** A simple Christmas greeting: one line, then the liquid AssetLink mark on the music's last chord (9 s). */
export const film: FilmDef = {
	id: 'greeting-christmas',
	name: 'GreetingChristmas',
	fps: FPS,
	durationInFrames: DURATION,
	aspects: ['4x5', '9x16'],
	Component: makeGreeting({
		line: 'Merry Christmas',
		sub: 'Wishing you a peaceful holiday season.',
		weather: 'snow',
		music: 'films/greeting-christmas/music.wav',
		logoAt: 212,
	}),
	coverFrame: 90,
};
