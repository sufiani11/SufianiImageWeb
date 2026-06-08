# Nostalgic Polaroid Gallery

An interactive, draggable Polaroid photo gallery with three layout modes
(Free-form, Grid, Slideshow), card flipping, and shuffle. Pure static
HTML/CSS/JS — no build step, no server needed.

## Files

```
index.html                  # main gallery page
about.html                  # "About the Photographers" page
gallery.js                  # all interactivity
resources/polaroids/        # the 12 photos (currently placeholders)
README.md                   # this file
```

## Run it locally

Just open `index.html` in a browser — that's it. (Images load fine from the
file system; the only thing that needs internet is the fonts/animation CDN.)

## Host it on GitHub Pages (free)

1. Create a GitHub account and a **new repository** (e.g. `polaroid-gallery`).
   Make it **Public**.
2. On the repo page, click **Add file -> Upload files**.
3. Drag in **everything in this folder**, keeping the structure — that means
   `index.html`, `about.html`, `gallery.js`, and the whole `resources` folder.
   (Tip: drag the `resources` folder itself so the `polaroids` subfolder is
   preserved. If GitHub flattens it, create the path manually: upload into a
   file named `resources/polaroids/yourimage.png`.)
4. Click **Commit changes**.
5. Go to **Settings -> Pages**.
6. Under **Build and deployment -> Source**, choose **Deploy from a branch**.
7. Set branch to **main** and folder to **/ (root)**, then **Save**.
8. Wait ~1 minute, refresh, and GitHub shows your live link:
   `https://YOUR-USERNAME.github.io/polaroid-gallery/`

That URL is your public site. Re-uploading changed files updates it automatically.

## Swapping in your own images

The gallery shows **12 photos**. Replace the placeholder PNGs in
`resources/polaroids/` with your own, **keeping the exact same filenames**:

| Filename            | Caption shown      | Caption editable in |
|---------------------|--------------------|---------------------|
| moriyama_01.png     | Tokyo alleyway     | gallery.js          |
| moriyama_02.png     | Urban energy       | gallery.js          |
| araki_01.png        | Cherry blossoms    | gallery.js          |
| araki_02.png        | Bound flowers      | gallery.js          |
| ninagawa_01.png     | Explosive blossoms | gallery.js          |
| ninagawa_02.png     | Surreal flowers    | gallery.js          |
| sugimoto_01.png     | Timeless sea       | gallery.js          |
| sugimoto_02.png     | Ocean horizon      | gallery.js          |
| arbus_01.png        | Unique soul        | gallery.js          |
| arbus_02.png        | Unconventional beauty | gallery.js       |
| adams_01.png        | Mountain majesty   | gallery.js          |
| adams_02.png        | Forest sanctuary   | gallery.js          |

**Two ways to do it:**

- **Easiest:** rename your photos to the filenames above and overwrite the
  placeholders. No code changes needed.
- **Full control:** open `gallery.js`, find the `polaroidData` list near the
  top, and edit each entry's `image`, `caption`, `photographer`, `style`, and
  `year`. You can also add or remove entries — the gallery adapts to any count.

**Image tips:** any web format works (`.png`, `.jpg`, `.webp`). Each photo is
shown in a ~200px-wide frame and cropped to fill (center-crop), so square or
4:3 images around **600x600** look best. Keep files reasonably small
(under ~500 KB each) so the page loads fast.

If you change the **About** page too, edit the photographer text and the
`<img src="resources/polaroids/...">` references in `about.html`.

## Controls

- **Drag** a card to move it (Free-form / Grid modes)
- **Double-click** a card to flip it and read about the photographer
- **Shuffle** button (or **Spacebar**) to rearrange
- Mode shortcuts: **f** = Free-form, **g** = Grid, **s** = Slideshow,
  **Esc** = flip all back to front
