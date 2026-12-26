# tv.dogonloop.com

The website of [Dog on Loop TV](https://github.com/dogonloop/dog-on-loop-tv). Plain HTML, CSS and JavaScript without dependencies. Open `index.html` through any small web server.

- `build.mjs` puts styles and scripts into the pages before they go online (`node build.mjs`, result in `dist/`).
- `stage.js` holds the one TV that stays while you scroll. The table at its top says where it is in each scene.
- Pictures and clips come from jsDelivr, straight from this repository. `media-at.txt` names the commit, and `build.mjs` keeps it up to date: commit and push `media/` first, then build. `tiny.json` holds the small pictures that show until the sharp ones are there.
- `site.js` plays the film: `media/film.mp4`, and `media/film-s.mp4` on phones. jsDelivr takes no file over 20 MB and no project over 50 MB, `build.mjs` warns when it gets close.
- `docs/` is the documentation.
- `install.md` and `llms.txt` are for AI assistants.

The code is under the GPL 3.0. Pictures, films, app logos and characters belong to their owners, see the [credits](https://github.com/dogonloop/dog-on-loop-tv/blob/main/CREDITS.md).
