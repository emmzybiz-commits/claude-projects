# Claude Projects

Short videos made with code, built with Claude Code. Most of this draws, animates and mixes the video on an ordinary laptop, with no paid AI video.

| Folder | What it does |
|---|---|
| `ink-cartoons/` | True-story ink cartoons drawn on an HTML canvas: Michael Malloy, Victor Lustig, Mike the Headless Chicken |
| `motion-tests/` | Three animation tests: a koi pond, 3D ray-marched characters, and the same characters in the pond style |
| `blocky-3d/` | A blocky 3D story short, scripted in Blender |
| `tools/` | Helpers for text-to-speech, transcription, image generation and studying reference reels |

## What you need

- Node.js and Playwright: `npm install playwright`, then `npx playwright install chromium`
- Python 3 and ffmpeg
- Blender, for `blocky-3d/`
- Kokoro voice models, for narration
- Whisper, for word timings

## Settings

| Variable | Purpose |
|---|---|
| `CHROME_PATH` | Optional path to a Chrome or Chromium program |
| `KOKORO_MODELS` | Folder with the Kokoro models. Default: `~/kokoro/models` |
| `WHISPER_PYTHON` | Python program that has Whisper installed. Default: `python` |

`tools/kie.py` and `tools/openai-image.mjs` call paid services. They read your own keys from `.env.kie` and `.env.openai` in the top folder. Git ignores both files.

## Notes

- Finished videos, audio and pictures are not included.
- This is working code from real projects, so some scripts expect files that an earlier step makes.
- The stories use AI-generated voices.
