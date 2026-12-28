---
name: blocky-story
description: Make a blocky 3D story short (9:16) from an idea, with code only - story, free Kokoro voice, storyboard approval, Blender render, captions and sound. Use when asked for a blocky, Roblox-style or "in this world" story video.
---

# Blocky story shorts

Everything for one video lives in one folder, `blocky-3d/<id>/` at the repo root, holding `story.json`.
Run the steps in order and stop at each **STOP** for the user's answer.

## Setup (once)

- `pip install bpy kokoro-onnx soundfile numpy pillow` (`bpy` needs the Python version it was built for; 5.3 needs 3.13), plus ffmpeg.
- Kokoro `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the `thewh1teagle/kokoro-onnx` releases, in `~/kokoro/models` or `$KOKORO_MODELS`.
- Linux with no display: `apt-get install libegl1 libegl-mesa0 libgl1-mesa-dri`.

## 1. Ideas - STOP

Offer five original ideas: title with one emoji and a two-line summary each. A world with one strange rule. Never copy another creator's title, story or characters.

## 2. Script - STOP

Write `story.json` (see `reference.md` and `example/story.json` next to this file; is a complete one). Show the lines as plain text and wait for approval.

Writing defaults (from one creator's 16 Shorts plus this format; good defaults, not laws):
- First line puts "you" in the scene; the first frame shows the thing already going wrong.
- One sentence per line, one line per shot, 14 words at most, and something moves in every shot.
- Cut lines that only explain. End when the story ends: no "comment below" question.
- About 45-75 seconds unless the user asks for 2 minutes.
- Keep the channel in one lane across episodes.

## 3. Voice and storyboard - STOP

    python .claude/skills/blocky-story/scripts/build.py <folder> board

First show `faces.png` (a closeup of every character in every mood) and get the faces approved: **STOP**. Then show `board.png` (cast sheet, then one frame per shot). Check it yourself first: faces visible, speaker in frame, nothing clipping, no two shots alike. Fix `story.json` and rerun until the user approves. If a line changed, this re-voices it.

## 4. Render

    python .claude/skills/blocky-story/scripts/build.py <folder> render [--music track.wav]

Output: `<folder>/<id>.mp4`, 1080x1920. Without `--music` a soft synthesized bed is used.
Watch a few frames from the result before handing it over, and remind the user to label it as AI-voiced where the platform requires.

Only use music the user has the right to use.
