import {FilmDef} from './types';
import {film as exampleMotion} from './example-motion';
import {film as film_review_worked} from './review-worked';
import {film as film_review_didnt} from './review-didnt';
import {film as film_review_catching} from './review-catching';
// new_project.py adds project films above this line. Keep the example: it is the reference.

export const films: FilmDef[] = [film_review_worked, film_review_didnt, film_review_catching, exampleMotion];
