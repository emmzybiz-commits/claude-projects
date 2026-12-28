# story.json

    {"id": "s01-name", "title": "...", "voice": "am_michael", "speed": 1.15, "time": "day",
     "cast": {"you": {"shirt": "red", "pants": "navy", "skin": 1, "hat": "none", "size": 0.85}},
     "lines": [ {shot}, ... ]}

`time`: day, dusk, night (a shot may override it).
Colours: red blue green yellow orange purple pink teal white black grey brown navy gold.
`skin` 0-3 (dark to light brown). `hat`: none cap top chef scarf spiky crown.

## Shot

| key | values | default |
|---|---|---|
| `say` | the spoken sentence | required |
| `place` | street, square, bakery, school, home, room | street |
| `who` | list of actors (below) | [] |
| `crowd` | `{"n": 10, "do": "idle", "mood": "neutral"}`, placed behind the actors | none |
| `cam` | wide, medium, close, low, top | medium |
| `move` | push, pull, orbit, pan, rise | push |
| `look` | actor id to frame | first actor |
| `fx` | shake, flash, dark (lights drop halfway) | none |
| `hot` | words to colour in the caption | [] |

## Actor

`{"id": "you", "at": [x, y], "face": "cam", "do": "idle", "mood": "happy", "to": [x, y], "hold": "key"}`

- `at`: metres from the place's centre. x is left/right, y is depth (positive is farther). Keep people 1.2 apart.
- `face`: "cam" or another actor's id.
- `do`: idle, talk, walk, run, point, wave, cheer, jump. walk and run go to `to`.
- `mood`: neutral, happy, sad, shock, angry.
- `hold`: key, box, paper, loaf.
