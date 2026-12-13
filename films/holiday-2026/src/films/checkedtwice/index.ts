import {FilmDef} from '../types';
import {ASPECTS, DURATION, FPS, ID, NAME} from './config';
import {Film} from './Film';

export const film: FilmDef = {
	id: ID,
	name: NAME,
	fps: FPS,
	durationInFrames: DURATION,
	aspects: [...ASPECTS],
	Component: Film,
	// the tree, its lights and the star, under "We help you check it twice." (the script's static-post frame)
	coverFrame: 840,
};
