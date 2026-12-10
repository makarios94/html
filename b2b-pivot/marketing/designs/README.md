# Promotional designs

The 10 concepts from `../DESIGN_BRIEF.md`, built as HTML and exported to 26 PNGs in `png/`.

| # | File | PNGs |
| --- | --- | --- |
| 1 | `01-launch.html` | feed, story, LinkedIn, community |
| 2 | `02-speaker.html` | feed, LinkedIn |
| 3 | `03-interview.html` | feed, story |
| 4 | `04-b2c-vs-b2b.html` | feed, LinkedIn |
| 5 | `05-what-you-build.html` | feed, story |
| 6 | `06-curriculum.html` | feed, LinkedIn |
| 7 | `07-glossary.html` | feed carousel, 7 slides |
| 8 | `08-free-live.html` | story, feed |
| 9 | `09-early-bird.html` | story, community |
| 10 | `10-last-call.html` | story |

PNG names: `{concept}-{format}.png`, for example `09-early-bird-story.png`. Sizes: feed 1080 x 1350, story 1080 x 1920, LinkedIn 1200 x 1200, community 1080 x 1080.

## Swap in your photo

1. Put a photo in `img/`, for example `img/ayo.jpg`. Portrait, at least 1000px tall, face in the upper third.
2. In `brand.css`, change `--photo: url(img/ayo-placeholder.svg);` to `--photo: url(img/ayo.jpg);`
3. Re-export (below). The launch and speaker designs pick it up.

## Change text, dates or prices

- Header, dates and the "Reply B2B" button: `common.js` (one place for all designs).
- Colours and fonts: `brand.css`.
- Anything else: the concept's own HTML file.

Preview in a browser by opening the file with a format, for example `09-early-bird.html?f=story`. Carousel slides: `07-glossary.html?slide=3`.

## Export

From the `b2b-pivot` folder:

```
node scripts/export-designs.js          # all 26
node scripts/export-designs.js 02 01    # only concepts 02 and 01
```

The script fails if any text overflows or is clipped, or if any text would be smaller than 11px on a phone screen. Then run `scripts/check-copy.sh marketing/designs/*.html` for the writing rules.

## Design decisions

- **Stories** keep text out of the top 190px and bottom 250px, where Instagram and WhatsApp put their own controls. Their type is scaled up about 17% because a story fills the screen.
- **Carousel has 7 slides** where the brief said 5: a cover, one slide per word, and a closing slide with the class details. A carousel without a cover shows "Pipeline" as its first frame in the feed, which doesn't say what the post is.
- **Speaker card** uses only facts from CLAUDE.md: AssetLink 45%, Scrapays 25%, Top Rated Plus with 100% JSS. Add the Upwork earnings or the Google line once confirmed.
- **Free live** (concept 8) shows no time because the time isn't set yet. Add it to the story sticker or caption, or ask for it to be added to the design.
- **Early bird** (concept 9) shows 10 empty seat boxes. It does not show how many are sold; say that in the caption so the image never goes stale.
- Fonts are bundled in `fonts/` (Inter, SIL Open Font License), so exports look the same on any machine.
