---
name: anime-story
description: Make an anime short (9:16) with consistent characters - script, character sheet and face closeup approval, storyboard (opens in Storyboarder), shots generated scene by scene with an image/video service, then voice, captions and edit. Use when asked for an anime video, episode or scene.
---

# Anime shorts

One video = one folder `anime/<id>/` holding `story.json` (see `reference.md`, `example/story.json`).
Run the steps in order and stop at each **STOP** for the user's answer.

Images and video come from whichever connected service the user picks. **Before every generation, say what it will cost and wait for a yes.** Never retry a paid generation without asking.

## 1. Story - STOP
Five original ideas (title, two-line summary). Original characters and world only, even if the user names a show. Then write `story.json`: one spoken sentence per shot, shots grouped into scenes. Show the script.

## 2. Character lock - STOP
Do this before any shot exists.
1. **Style reference first:** one anime-drawn image of this world. Never use a photograph or photoreal frame as a reference: it pulls the result toward photography.
2. **Character sheet** per character (front, side, back), made with the style reference.
3. **Separate face closeup** per character: faces are too small in a wide sheet to copy from.

Save them as `refs/style.png`, `refs/<id>_sheet.png`, `refs/<id>_face.png`. Get approval. After this they do not change.

## 3. Voice and storyboard - STOP
    python .claude/skills/blocky-story/scripts/narrate.py anime/<id> 1
Then one still per shot as `boards/s001.png`, `s002.png`, ... Make all the stills of one scene in one batch, attaching the style reference plus the sheet and face of everyone in it.
    python .claude/skills/anime-story/scripts/storyboarder.py anime/<id>
This writes `<id>.storyboarder` with timings and lines. Show the stills and wait. Check faces against the closeups first.

## 4. Animate
Several cuts from the same scene go in **one** generation where the model allows it (multi-shot or timeline prompt), instead of rebuilding the face shot by shot. Start from the approved stills. Save each shot as `clips/s001.mp4`, ...; split a multi-cut clip with ffmpeg. Shots with no clip use their still with a slow zoom, so a low-credit video can animate only the key shots.

## 5. Edit
    python .claude/skills/anime-story/scripts/assemble.py anime/<id> [--music track.wav]
Output `anime/<id>/<id>.mp4`. Watch frames from it before handing it over. Use only music the user has rights to, and remind them to label it as AI-generated where required.

Needs: ffmpeg, plus the Kokoro setup in `../blocky-story/SKILL.md`.
