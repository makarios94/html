# Season's greetings: simple versions

The CEO asked for something simpler than the earlier holiday films, so these are plain greetings:
12 seconds each, a calm new ElevenLabs track, no story. The two are built on different ideas so they don't read as one
template:

- **Christmas:** dark navy, soft snow, one line and a subline, then the AssetLink mark forms out of liquid below.
- **New Year (v04), two pages:**
  1. Light ground with slanted brand-gradient bars drifting round the edges. 2026 turns to 2027 through a water
     line, with a small burst of bars as the 7 lands. Then "Happy New Year" and "From all of us at AssetLink", with
     AssetLink in the brand gradient.
  2. A liquid wipe rises into a dark page. Gradient threads draw in from the edges and meet at the centre, the
     drops run along them and form the mark, the threads pull back, and two thin rings keep turning round the logo.

| Film | Line | Subline | Weather | Files |
|---|---|---|---|---|
| Christmas | Merry Christmas | Wishing you a joyful holiday season. | Soft snow | `final/greeting_christmas_{4x5,9x16}_v02.mp4` |
| New Year | 2026 turns to 2027, then Happy New Year | From all of us at AssetLink | Two pages: greeting, then logo page | `final/greeting_new_year_{4x5,9x16}_v04.mp4` |

Covers: `final/greeting_*_cover_{4x5,9x16}.png`.

## Timing

Christmas:

- 0 to 1.5 s: the greeting resolves letter by letter; the subline follows.
- 6 s: the greeting eases up.
- 7 s: the liquid gathers and the mark locks at 9 s, on the music's last chord; ASSETLINK resolves under it.
- 9 to 12 s: hold on the greeting and the mark while the chord rings out.

New Year: 2026 on frame 0; the 6 turns to 7 at 1.2 to 2.2 s; "Happy New Year" at 2.4 s; "From all of us at
AssetLink" at 3.3 s; held to 6.3 s; the logo page rises at 6.3 s; threads at 6.9 s; the mark locks at 9 s on the last
chord and holds with the turning rings to 12 s.

## Sound

Two new ElevenLabs tracks (eleven_music_v2_5, 80 BPM, instrumental), 195 credits each, 390 in total. Mastered to about
-14 LUFS, true peak under -1 dBTP. A soft swell and chime sit under the logo lock.

## Post copy

The videos have no voiceover, so there are no subtitle files: everything is on screen. Each film has a LinkedIn
caption, an Instagram caption and alt text.

### Christmas (`final/greeting_christmas_*_v02.mp4`)

**LinkedIn**

> Merry Christmas from all of us at AssetLink.
>
> Thank you to the advisors, firms and partners we worked with this year. Wishing you and your families a joyful
> holiday season and time to rest with the people who matter most.
>
> #MerryChristmas #HappyHolidays #WealthManagement

**Instagram**

> Merry Christmas from all of us at AssetLink 🎄
> Wishing you a joyful holiday season.
>
> #MerryChristmas #HappyHolidays

**Alt text:** "Merry Christmas" in white on a deep navy background with soft falling snow, then the AssetLink logo
forms out of liquid below it.

### New Year (`final/greeting_new_year_*_v04.mp4`)

**LinkedIn**

> Happy New Year from all of us at AssetLink.
>
> Thank you for a year of good conversations and hard work together. Here's to a healthy, happy and successful 2027.
>
> #HappyNewYear #2027 #WealthManagement

**Instagram**

> 2026 ➜ 2027 ✨
> Happy New Year from all of us at AssetLink.
>
> #HappyNewYear #2027

**Alt text:** "2026" on a soft light background with drifting blue bars; the 6 turns into a blue 7, then "Happy New
Year, from all of us at AssetLink" appears. A dark page rises, glowing threads meet in the centre and the AssetLink
logo forms out of liquid.

## Stand-ins

- Logo: the stand-in mark and wordmark used across these films; swap in the official SVG when it arrives.
- Sublines are mine; change either line in `src/films/greeting-*/index.ts` and re-render.
