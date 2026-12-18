import {AIUse, Flows, Gap, Hiring, Minority, Pipeline, Private, Share, Stall, Teams} from './charts';
import {Series} from './Series';
import {LAVENDER, LIGHT, NAVY_W, NIGHT, PURPLE_W} from './world';

/*
 * Copy follows the "2026 in Review" content plan (December 2026). Every number is from the named study.
 * House rules: no em dashes, no "not X, it's Y" lines, no firm names beyond the cited research firms.
 */
const JDP = 'J.D. Power, 2026 U.S. Financial Advisor Satisfaction Study';

export const WORKED: Series = {
	part: 1,
	title: 'What worked.',
	world: LIGHT,
	end: NIGHT,
	music: 'films/review-worked/music.wav',
	findings: [
		{
			headline: 'Independence drew the most advisors leaving big firms',
			accent: ['Independence'],
			takeaway: 'When an advisor leaves a big firm, the most common choice is to go independent. Firms recruiting these advisors compete with independence as well as with each other.',
			emph: 'the most common choice is to go independent',
			source: 'Diamond Consultants, Wirehouse Advisor Transition Report, H1 2026',
			Chart: Flows,
			world: PURPLE_W,
			cues: [
				{name: 'tick-soft', at: 0, volume: 0.16},
				{name: 'tick-soft', at: 8, volume: 0.16, pitch: 1.06},
				{name: 'pop-low', at: 16, volume: 0.2},
				{name: 'sparkle', at: 46, volume: 0.1},
			],
		},
		{
			headline: 'AI tools from the firm made advisors happier',
			accent: ['AI'],
			takeaway: 'AI paid off when the firm provided it and it actually helped. Advisors notice which firms give them good tools.',
			emph: 'Advisors notice',
			source: JDP,
			Chart: AIUse,
			world: LAVENDER,
			cues: [
				{name: 'swish', at: 20, volume: 0.1},
				{name: 'swish', at: 32, volume: 0.1, pitch: 1.1},
				{name: 'pop-low', at: 72, volume: 0.18},
				{name: 'pop-low', at: 84, volume: 0.18, pitch: 1.08},
			],
		},
		{
			headline: 'Working in teams made advisors more satisfied',
			accent: ['teams'],
			takeaway: 'More and more, the advisor is a team. Recruiting, selling and buying more often means talking to a team.',
			emph: 'the advisor is a team',
			source: JDP,
			Chart: Teams,
			world: NAVY_W,
			cues: [
				{name: 'tick-soft', at: 6, volume: 0.15},
				{name: 'tick-soft', at: 18, volume: 0.15, pitch: 1.06},
				{name: 'tick-soft', at: 30, volume: 0.15, pitch: 1.12},
				{name: 'card', at: 64, volume: 0.18},
			],
		},
	],
};

export const DIDNT: Series = {
	part: 2,
	title: "What didn't work.",
	world: NAVY_W,
	end: NIGHT,
	music: 'films/review-didnt/music.wav',
	findings: [
		{
			headline: 'Big employee firms struggled to keep advisors happy',
			accent: ['struggled'],
			takeaway: 'The satisfaction gap and the departures point the same way. Firms that want to keep advisors have to give them reasons to stay.',
			emph: 'reasons to stay',
			source: 'J.D. Power, 2026; Diamond Consultants, H1 2026',
			Chart: Gap,
			world: PURPLE_W,
			cues: [
				{name: 'pop-low', at: 18, volume: 0.2},
				{name: 'pop-low', at: 28, volume: 0.2, pitch: 1.08},
				{name: 'thud', at: 66, volume: 0.16},
			],
		},
		{
			headline: 'The record run in firm deals stalled',
			accent: ['stalled'],
			takeaway: "Deals didn't stop, and they got harder to pay for. Buyers are looking harder at how fast a firm is growing.",
			emph: 'how fast a firm is growing',
			source: 'DeVoe & Company, RIA Deal Book Q3 2026; ECHELON Partners, Q3 2026',
			Chart: Stall,
			world: NIGHT,
			cues: [
				{name: 'tick-soft', at: 4, volume: 0.13},
				{name: 'tick-soft', at: 14, volume: 0.13, pitch: 1.05},
				{name: 'tick-soft', at: 24, volume: 0.13, pitch: 1.1},
				{name: 'tick-soft', at: 34, volume: 0.13, pitch: 1.15},
				{name: 'glitch', at: 58, volume: 0.1},
			],
		},
		{
			headline: "The industry isn't replacing advisors fast enough",
			accent: ['fast', 'enough'],
			takeaway: 'Experienced advisors are leaving faster than new ones are coming through. Competition for established advisors will keep rising.',
			emph: 'will keep rising',
			source: 'Cerulli Associates, 2026',
			Chart: Pipeline,
			world: LAVENDER,
			cues: [
				{name: 'tick-soft', at: 0, volume: 0.15},
				{name: 'tick-soft', at: 14, volume: 0.15, pitch: 1.06},
				{name: 'swish', at: 84, volume: 0.12, pitch: 0.85},
			],
		},
	],
};

export const CATCHING: Series = {
	part: 3,
	title: "What's catching on.",
	world: NIGHT,
	end: NAVY_W,
	music: 'films/review-catching/music.wav',
	findings: [
		{
			headline: 'Firms are using AI to grow, and still plan to hire',
			accent: ['grow,'],
			takeaway: 'AI is being used to take on more clients with the same people, and firms still plan to hire.',
			emph: 'more clients with the same people',
			source: 'Cerulli Associates and Vista Equity Partners, State of Wealth Management AI Adoption, September 2026',
			Chart: Hiring,
			world: LAVENDER,
			cues: [
				{name: 'swish', at: 6, volume: 0.09},
				{name: 'swish', at: 16, volume: 0.09, pitch: 1.06},
				{name: 'swish', at: 26, volume: 0.09, pitch: 1.12},
				{name: 'pop-low', at: 82, volume: 0.18},
			],
		},
		{
			headline: "Private markets are moving into advisors' portfolios",
			accent: ['Private', 'markets'],
			takeaway: "The advisors most active in private markets aren't always where you'd expect. Asset managers need to know which advisors and channels are using these products.",
			emph: "aren't always where you'd expect",
			source: 'Cerulli Associates, 2026',
			Chart: Private,
			world: NAVY_W,
			cues: [
				{name: 'sparkle', at: 38, volume: 0.14},
				{name: 'swish', at: 66, volume: 0.09},
				{name: 'swish', at: 78, volume: 0.09, pitch: 1.1},
			],
		},
		{
			headline: 'More owners are selling a minority stake',
			accent: ['minority'],
			takeaway: 'More owners want outside money while keeping control. Buyers are adjusting what they offer.',
			emph: 'while keeping control',
			source: 'ECHELON Partners, Q3 2026',
			Chart: Minority,
			world: PURPLE_W,
			cues: [
				{name: 'pop-low', at: 10, volume: 0.16},
				{name: 'pop-low', at: 24, volume: 0.18, pitch: 1.1},
				{name: 'sparkle', at: 98, volume: 0.1},
			],
		},
		{
			headline: 'The biggest buyers are taking a bigger share of deals',
			accent: ['bigger', 'share'],
			takeaway: 'A smaller group of large firms is doing more of the buying, and sellers have fewer, bigger buyers to choose from.',
			emph: 'fewer, bigger buyers',
			source: 'DeVoe & Company, Q3 2026',
			Chart: Share,
			world: LIGHT,
			cues: [
				{name: 'tick-soft', at: 0, volume: 0.15},
				{name: 'swish', at: 40, volume: 0.1, pitch: 0.9},
				{name: 'pop-low', at: 84, volume: 0.18},
			],
		},
	],
};
