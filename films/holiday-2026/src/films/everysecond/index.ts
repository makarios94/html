import {FilmDef} from '../types';
import {DURATION_ES, Film, FPS_ES} from './Film';

// Script v3 New Year film, code-built light version. Cover: 2027 over the fireworks.
export const film: FilmDef = {id: 'everysecond', name: 'EverySecond', fps: FPS_ES, durationInFrames: DURATION_ES, aspects: ['4x5', '9x16'], Component: Film, coverFrame: 500};
