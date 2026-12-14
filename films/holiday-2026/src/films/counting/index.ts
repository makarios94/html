import {FilmDef} from '../types';
import {DURATION_WC, Film, FPS_WC} from './Film';

// 24 fps per the script. Cover: 2027 lit in the windows, fireworks over the roofs.
export const film: FilmDef = {id: 'counting', name: 'WorthCounting', fps: FPS_WC, durationInFrames: DURATION_WC, aspects: ['4x5', '9x16'], Component: Film, coverFrame: 540};
