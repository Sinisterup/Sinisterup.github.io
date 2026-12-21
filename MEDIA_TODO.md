# Media still to add

What is still missing from the site, plus a few extras. To add a clip or image, see the last section.

**Video settings:** MP4 (H.264), 1280 × 720, 30 fps, no sound, under 5 MB each.
**Posters:** a JPG frame from the clip, 1280 × 720, under 200 KB.

## Still to write

Both are for `levels/panda-unexpress.html`. Their sections are left out of the page until the text exists.

| What | Detail |
|---|---|
| One design change after testing | What players did in the headset, what you changed, what happened next. 2-3 sentences |
| One result | A playtest number, a player quote, a showcase or a grade. 1-2 sentences |

## Nice to have

| File | What it would add |
|---|---|
| `assets/projects/one-run/one-run-gameplay.mp4` + `.jpg` | 15 s of a fight in the live build. The page has screenshots and the playable game for now |
| `assets/projects/huntline/` | A fresh clip with the debug text in the top-left corner turned off |
| A link | Huntline gameplay video or build, once one is public |

## Images loaded from other sites

These work now, but break if the original is removed. Saving local copies is safer.

- Three Bang! screenshots load from itch.io.
- Video thumbnails in "Other work" and the Panda trailer image load from YouTube.

## Adding a clip or image

Paste one of these where it should go. Paths start with `../assets/` on level pages and `assets/` on `index.html`.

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
