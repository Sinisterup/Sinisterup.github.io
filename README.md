# sinisterup.github.io

Portfolio of Tan Shang Ren, Game Designer. Live at https://sinisterup.github.io/

Plain static site on GitHub Pages. No build step and no dependencies.

- `index.html`: first screen (name, menu, game preview and the rival), then Games, About and Contact
- `levels/`: one page per game, all using the same layout: Huntline, One Run, Bang! Goes the Ants, Panda Unexpress
- `archive.html`: 8 smaller projects
- `style.css`, `main.js`: shared by every page
- `assets/projects/<slug>/`: media for each game. Small pictures for the archive are in `assets/projects/archive/`
- `assets/og.png`: preview image for shared links
- `MEDIA_TODO.md`: optional extras, and how to add a clip or image

**Colours:** the tokens are at the top of `style.css`. Orange means selected, clickable or the rival, never decoration. The plan and chart SVGs keep their own colours and sit on light panels.

**Menu:** works with arrow keys and Enter, mouse, or touch. With JavaScript off, every link still works; only the clips, the click-to-load players and the rival are missing.

**The rival:** a small scripted chaser on the first screen, based on the AI in Huntline. Its speed settings and thoughts are in `main.js`; the thought for each menu item is that link's `data-thought` in `index.html`. It doesn't move on touch screens or with reduced motion.

To preview locally, run any static server from this folder, for example `npx serve .`
