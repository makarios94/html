# Motion Designer skill (unbranded template)

A Claude Code skill for music-led motion ads rendered in code with Remotion: kinetic type, animated product UI, props
on the beat, a beat-timed score, sound effects, mastered audio, covers and post copy, delivered as MP4s in 9:16, 4:5,
16:9 and 1:1. No brand is built in.

## Install

Copy this folder into a project as `.claude/skills/motion-designer/` (or into `~/.claude/skills/` to use it
everywhere). Claude picks it up from `SKILL.md`.

Needs: Python 3 with `numpy` and `scipy`, Node 18+, ffmpeg, and Chrome or Chromium (Remotion downloads its own unless the
network blocks it; `new_project.py` then falls back to the system Chrome).

## Add your brand

1. Copy `assets/brand-packs/_template/` to `assets/brand-packs/<your-brand>/`.
2. Fill in `theme.ts` (colours, fonts, personality), `Logo.tsx` (official SVG paths) and `BRAND.md` (sources,
   vocabulary, never-say list, truth inventory).
3. Start a film: `python scripts/new_project.py films/<project> --name "<Film>" --brand <your-brand>`.

Without a pack, projects use the starter's neutral example theme.

## Make it yours

- `SKILL.md`, "House rules for words on screen": the default writing rules. Replace them with your house style.
- `assets/remotion-starter/src/films/example-motion`: the reference film (a fictional grocery app called "basket",
  demo data only). Keep it as the example new films are copied from, or swap it for your own.
- `assets/templates/`: brief, copy deck, storyboard and delivery note templates.

## What is inside

| Folder | What |
|---|---|
| `SKILL.md` | The workflow, quality bar, question gates and tool list |
| `references/` | Copywriting, creative direction, motion language, sound, Remotion playbook, brand and truth, delivery QA, resilience |
| `scripts/` | Project scaffolding, beat grid, SFX and temp beds, finishing and mastering, QA, contrast and glyph checks, fallback renderer |
| `assets/remotion-starter/` | The Remotion kit (layout, motion, audio, components) and the example film |
| `assets/brand-packs/_template/` | A blank brand pack |
| `assets/templates/` | Planning and delivery templates |
