import {FilmDef} from '../types';
import {DURATION, FPS, makeGreeting} from '../greeting/Greeting';

/** A simple New Year greeting: one line, then the liquid AssetLink mark on the music's last chord (9 s). */
export const film: FilmDef = {
	id: 'greeting-newyear',
	name: 'GreetingNewYear',
	fps: FPS,
	durationInFrames: DURATION,
	aspects: ['4x5', '9x16'],
	Component: makeGreeting({
		line: 'Happy New Year',
		sub: 'Wishing you a healthy and happy 2027.',
		weather: 'sparks',
		music: 'films/greeting-newyear/music.wav',
		logoAt: 212,
	}),
	coverFrame: 90,
};
