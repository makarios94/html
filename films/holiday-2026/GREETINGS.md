# Season's greetings: simple versions

The CEO asked for something simpler than the earlier holiday films, so these are plain greetings:
12 seconds each, a calm new ElevenLabs track, no story. The two are built on different ideas so they don't read as one
template:

- **Christmas:** dark navy, soft snow, one line and a subline, then the AssetLink mark forms out of liquid below.
- **New Year (v03):** light ground, a big 2026 whose last digit turns to 7 through a water line, "Happy New Year"
  under it, and the mark forming small at the foot of the frame as a sign-off.

| Film | Line | Subline | Weather | Files |
|---|---|---|---|---|
| Christmas | Merry Christmas | Wishing you a peaceful holiday season. | Soft snow | `final/greeting_christmas_{4x5,9x16}_v01.mp4` |
| New Year | 2026 turns to 2027, then Happy New Year | From all of us at AssetLink | Light ground, water-line digit turn | `final/greeting_new_year_{4x5,9x16}_v03.mp4` |

Covers: `final/greeting_*_cover_{4x5,9x16}.png`.

## Timing

Christmas:

- 0 to 1.5 s: the greeting resolves letter by letter; the subline follows.
- 6 s: the greeting eases up.
- 7 s: the liquid gathers and the mark locks at 9 s, on the music's last chord; ASSETLINK resolves under it.
- 9 to 12 s: hold on the greeting and the mark while the chord rings out.

New Year: 2026 on frame 0; the 6 turns to 7 at 1.6 to 2.6 s with a ripple; "Happy New Year" at 3 s and "From all of us at AssetLink" at 4 s; the mark gathers
at 7 s and locks at 9 s on the last chord.

## Sound

Two new ElevenLabs tracks (eleven_music_v2_5, 80 BPM, instrumental), 195 credits each, 390 in total. Mastered to about
-14 LUFS, true peak under -1 dBTP. A soft swell and chime sit under the logo lock.

## Post copy

**Christmas:** Merry Christmas from all of us at AssetLink. Wishing you a peaceful holiday season.
Alt text: "Merry Christmas" in white on a deep navy background with soft falling snow, then the AssetLink logo forms
out of liquid below it.

**New Year:** Happy New Year from all of us at AssetLink. Wishing you a healthy and happy 2027.
Alt text: "2026" on a soft light background; the 6 turns into a blue 7 through a rising water line, "Happy New Year"
appears below, and the AssetLink logo forms out of liquid at the bottom.

## Stand-ins

- Logo: the stand-in mark and wordmark used across these films; swap in the official SVG when it arrives.
- Sublines are mine; change either line in `src/films/greeting-*/index.ts` and re-render.
