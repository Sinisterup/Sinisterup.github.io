# Media still to add

Every striped "ADD" box on the site is listed here. Put the file in the folder shown, using the exact filename.
The pages show the placeholder until its HTML is swapped (see "Swapping a placeholder" below).

**Video settings:** MP4 (H.264), 1280 × 720, 30 fps, no sound, under 5 MB each.
**Posters:** a JPG frame from the clip, 1280 × 720, under 200 KB.

## Needed first

| File | What it is |
|---|---|
| `assets/Tan_Shang_Ren_Resume.pdf` | Resume. The SAVE FILE menu item and the download button lead to a missing file until this exists. |

## Huntline: `assets/projects/huntline/`

| File | What to capture | Length / size |
|---|---|---|
| `huntline-card.mp4` + `huntline-card.jpg` | Short loop for the Level Select card: wall-run, slide, dash | 8 s |
| `huntline-movement.mp4` + `huntline-movement.jpg` | Movement montage for the top of the page | 15 s |
| `huntline-map-before.jpg` | Old map from above, with the islands and void gaps visible | 1600 × 900 |
| `huntline-map-after.jpg` | New court from the same angle as the before shot | 1600 × 900 |
| `huntline-courtyard-layout.png` | Top-down Courtyard plan with the 3 tiers, plaza, outer band and main routes marked | 2100 × 900 |
| `huntline-thoughts.mp4` + `huntline-thoughts.jpg` | The AI's on-screen thoughts updating during a chase | 10–15 s |
| `huntline-training-chart.png` | ML-Agents reward or fall rate over the 10M steps | 1600 × 900 |
| A link | Gameplay video or build, once one is public | |

## One Run: `assets/projects/one-run/`

| File | What to capture | Length / size |
|---|---|---|
| `one-run-gameplay.mp4` + `one-run-gameplay.jpg` | Playing a hand and scoring | 15 s |
| Text | One design change made after playtesting: what players did, what changed, what happened | 2–3 sentences |

## Bang! Goes the Ants: `assets/projects/bang-goes-the-ants/`

| File | What to capture | Length / size |
|---|---|---|
| `bang-level-layout.png` | Zoomed-out editor view of one level, with bombs, scrap, ants and the way down marked | 2100 × 900 |
| Text | One design change made after testing during the jam | 2–3 sentences |

## Panda Unexpress: `assets/projects/panda-unexpress/`

| File | What to capture | Length / size |
|---|---|---|
| `panda-pour.mp4` + `panda-pour.jpg` | One full pour in the headset: pull, fill, release, seal | 10 s |
| Text | One design change made after testing | 2–3 sentences |
| Text | One result: a playtest number, a player quote, a showcase or a grade | 1–2 sentences |

## Images loaded from other sites

These work now, but break if the original is removed. Saving local copies is safer.

- One Run cover and the three Bang! screenshots load from itch.io.
- Video thumbnails in "Other work" and the Panda trailer image load from YouTube.

## Swapping a placeholder

Replace the whole `<div class="ph">…</div>` with one of these. Paths start with `../assets/` on level pages and `assets/` on `index.html`.

```html
<!-- Clip -->
<video class="clip" muted loop playsinline preload="none" poster="../assets/projects/huntline/huntline-movement.jpg" width="1280" height="720" aria-label="Describe what happens in the clip">
    <source src="../assets/projects/huntline/huntline-movement.mp4" type="video/mp4">
</video>

<!-- Image (use the real width and height) -->
<img src="../assets/projects/huntline/huntline-map-after.jpg" alt="Describe the image" width="1600" height="900" loading="lazy">
```

Inside a `<figure>`, wrap the clip or image in `<div class="frame">…</div>` to get the pixel border.

To shrink a clip:

```
ffmpeg -i input.mp4 -t 15 -an -vf "scale=1280:-2,fps=30" -c:v libx264 -crf 26 -movflags +faststart output.mp4
```
