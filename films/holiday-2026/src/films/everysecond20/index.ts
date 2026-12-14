import {FilmDef} from '../types';
import {DURATION_ES20, Film, FPS_ES20} from './Film';

// The 20 s cut of Every Second. Cover: 2027 over the fireworks.
export const film: FilmDef = {id: 'everysecond20', name: 'EverySecond20', fps: FPS_ES20, durationInFrames: DURATION_ES20, aspects: ['4x5', '9x16'], Component: Film, coverFrame: 318};
