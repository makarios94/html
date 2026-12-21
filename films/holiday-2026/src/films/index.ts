import {FilmDef} from './types';
import {film as exampleMotion} from './example-motion';
import {film as film_checkedtwice} from './checkedtwice';
import {film as layers} from './layers';
import {film as counting} from './counting';
import {film as everysecond} from './everysecond';
import {film as everysecond20} from './everysecond20';
import {film as greetingChristmas} from './greeting-christmas';
import {film as greetingNewYear} from './greeting-newyear';
// new_project.py adds project films above this line. Keep the example: it is the reference.

export const films: FilmDef[] = [greetingChristmas, greetingNewYear, layers, counting, everysecond, everysecond20, film_checkedtwice, exampleMotion];
