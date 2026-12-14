import {FilmDef} from './types';
import {film as exampleMotion} from './example-motion';
import {film as film_checkedtwice} from './checkedtwice';
import {film as layers} from './layers';
import {film as counting} from './counting';
import {film as everysecond} from './everysecond';
// new_project.py adds project films above this line. Keep the example: it is the reference.

export const films: FilmDef[] = [layers, counting, everysecond, film_checkedtwice, exampleMotion];
