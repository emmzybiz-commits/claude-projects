# Claude Projects

**Short videos made with code — no paid AI video generation required.**

Claude Projects is a collection of working tools and experiments for drawing,
animating, narrating and mixing short videos on an ordinary, low-spec laptop.
It was built with [Claude Code](https://claude.com/product/claude-code) from
real creator work in Port Harcourt, Nigeria, and opened up so other small
creators can reuse it.

If you cannot pay for AI video generation, you can still ship a story:
write the lines, generate the narration, time the words, draw the scenes
with code, render the frames, and mix the final video locally.

## What's inside

| Folder | What it does |
|---|---|
| [`ink-cartoons/`](ink-cartoons/) | True-story ink cartoons drawn on an HTML canvas — Michael Malloy, Victor Lustig, and Mike the Headless Chicken. Each story keeps its script, scenes, word timings and sound cues together. |
| [`motion-tests/`](motion-tests/) | Animation experiments: a koi pond, 3D ray-marched characters, and the same characters rendered in the pond style. Good starting points for learning the canvas + timeline approach. |
| [`blocky-3d/`](blocky-3d/) | A blocky 3D story short scripted in Blender — *"In this town, every lie turns off a streetlight."* |
| [`.claude/skills/blocky-story/`](.claude/skills/blocky-story/) | A Claude Code skill that makes a new blocky story short from a `story.json`: voice, storyboard, render, captions and sound. |
| [`.claude/skills/anime-story/`](.claude/skills/anime-story/) | A skill for anime shorts with locked characters: approved sheets and face closeups, a Storyboarder file, then voice, captions and edit around generated shots. |
| [`tools/`](tools/) | Helpers for text-to-speech (Kokoro), transcription and word timings (Whisper), image generation, and studying reference reels. |

## How a story is made

The projects share the same rough pipeline:

1. **Script** — the story lines live in a `story.json` file.
2. **Narration** — lines are voiced with a local text-to-speech model.
3. **Timing** — word-level timings are extracted so scenes and captions can
   follow the voice.
4. **Scenes** — each beat is drawn with code: HTML canvas for the ink
   cartoons and motion tests, Blender's Python API for the blocky 3D short.
5. **Render and mix** — frames are rendered (Playwright/Chromium or Blender)
   and combined with sound using ffmpeg.

Finished videos, audio and pictures are not included in this repository —
the code that makes them is.

## What you need

- Node.js and Playwright: `npm install playwright`, then
  `npx playwright install chromium`
- Python 3 and ffmpeg
- Blender, for `blocky-3d/`
- Kokoro voice models, for narration
- Whisper, for word timings

```bash
git clone https://github.com/emmzybiz-commits/claude-projects.git
cd claude-projects
```

This is working code from real projects, so some scripts expect files that an
earlier step in the pipeline makes. Start with a `motion-tests/` folder to
see the rendering approach on its own, then open a story folder in
`ink-cartoons/` to see how script, timing and scenes fit together.

## Settings

| Variable | Purpose |
|---|---|
| `CHROME_PATH` | Optional path to a Chrome or Chromium program |
| `KOKORO_MODELS` | Folder with the Kokoro models. Default: `~/kokoro/models` |
| `WHISPER_PYTHON` | Python program that has Whisper installed. Default: `python` |

`tools/kie.py` and `tools/openai-image.mjs` are optional helpers that call
paid services. They read your own keys from `.env.kie` and `.env.openai` in
the top folder. Git ignores both files — never commit your keys.

## Notes

- The stories use AI-generated voices. If you publish videos made with these
  tools, label them as AI-generated where the platform requires it.
- The ink cartoons retell true stories; check facts and rights before
  publishing your own versions commercially.

## Contributing

Issues and pull requests are welcome, especially:

- clearer setup instructions or examples that run on low-spec laptops
- new story templates other creators can adapt
- fixes that make a pipeline step easier to run on its own

## Author

Emmanuel Eno Jacob ([@emmzybiz-commits](https://github.com/emmzybiz-commits)),
AI video creator in Port Harcourt, Nigeria.

## Licence

[MIT](LICENSE) — free to use, copy, modify and share, with attribution.
