import {FilmDef} from '../types';
import {DURATION_LY, Film, FPS_LY} from './Film';

// 24 fps per the script (characters on 2s, camera and snow on 1s). Cover: the house cross-section at 0:34.
export const film: FilmDef = {id: 'layers', name: 'ChristmasLayers', fps: FPS_LY, durationInFrames: DURATION_LY, aspects: ['4x5', '9x16'], Component: Film, coverFrame: 816};
