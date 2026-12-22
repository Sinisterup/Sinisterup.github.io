# Media

Nothing is missing: every image and clip on the site is stored in this repo. This file lists optional extras and how to add one.

**Video settings:** MP4 (H.264), 1280 × 720, 30 fps, no sound, under 5 MB each.
**Posters:** a JPG frame from the clip, 1280 × 720, under 200 KB.

## Optional extras

| Where | What it would add |
|---|---|
| `levels/panda-unexpress.html` | One design change after testing: what players did in the headset, what changed, what happened next |
| `levels/panda-unexpress.html` | One result: a playtest number, a player quote, a showcase or a grade |
| `assets/projects/one-run/one-run-gameplay.mp4` + `.jpg` | 15 s of a fight in the live build |
| `assets/projects/huntline/` | A fresh clip with the debug text in the top-left corner turned off |
| Huntline page, Links | A gameplay video or build, once one is public |

## Adding a clip or image

Paste one of these where it should go. Paths start with `../assets/` on pages in `levels/`, and `assets/` on `index.html` and `archive.html`.

```html
<!-- Clip -->
<video class="clip" muted loop playsinline preload="none" poster="../assets/projects/huntline/huntline-movement.jpg" width="1280" height="720" aria-label="Describe what happens in the clip">
    <source src="../assets/projects/huntline/huntline-movement.mp4" type="video/mp4">
</video>

<!-- Image (use the real width and height) -->
<img src="../assets/projects/huntline/huntline-map-after.jpg" alt="Describe the image" width="1600" height="900" loading="lazy">
```

Inside a `<figure>`, wrap the clip or image in `<div class="frame">…</div>` to get the border. For a plan or chart SVG on a light background, use `<div class="frame frame--plan">`.

To shrink a clip:

```
ffmpeg -i input.mp4 -t 15 -an -vf "scale=1280:-2,fps=30" -c:v libx264 -crf 26 -movflags +faststart output.mp4
```
