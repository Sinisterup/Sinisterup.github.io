# sinisterup.github.io

Portfolio of Tan Shang Ren, Game Developer. Live at https://sinisterup.github.io/

Plain static site on GitHub Pages. No build step and no dependencies.

- `index.html`: title screen, main menu, Level Select, Character (about), Inventory (skills), Save File (resume), Contact
- `levels/`: one page per featured project, all using the same layout
- `style.css`, `main.js`: shared by every page
- `assets/projects/<slug>/`: media for each project
- `MEDIA_TODO.md`: files still to add, with filenames and sizes

The menu works with arrow keys and Enter, mouse, or touch. Everything still works with JavaScript turned off, apart from the silent clips and the click-to-load players.

To preview locally, run any static server from this folder, for example `npx serve .`
