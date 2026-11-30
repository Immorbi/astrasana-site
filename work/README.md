# work

Sources and tools behind the media on the site. None of it is loaded by the pages.

## blender/
Needs Blender 4.3 (or the `bpy==4.3.0` Python module).

- `Violet-Dropper.blend`: the dropper model for the first screen.
- `vd_render.py`: renders one tilted full turn of the dropper with a transparent background.
  ```
  python vd_render.py -- Violet-Dropper.blend out/f%03d.png 0 90 90 400 24
  ```
  The arguments are: source, output pattern, first frame, last frame, frames per turn, width, samples. The site uses every second frame, 45 in all.
- `vd_pack.py`: packs the frames into `corporate/img/hero-vial-sprite.webp` (9 columns, 280×420 per frame) and tints the clear glass lilac.
- `vd_info.py`, `vd_anim.py`: print what is in the file (objects, materials, animation).
- `Astrasana-Pharmacy.blend`: the pharmacy model.
- `bbake.py`, `relight.py`, `lmden.py`, `lmconv.py`, `bpath.py`: build the pharmacy's baked lightmap and the glTF used by `corporate/pharmacy3d.js`. The 3D route is kept for when the video is not used.

## video/
- `nobelt.py`: paints the metal belt out of the conveyor video on the first screen (hue/saturation mask with contact shadows).

## qa/
Playwright checks. Start the test server from the site folder first; it supports Range requests, which video seeking needs:
```
node work/qa/rangesrv.js . 8798
```
- `qa.js`: scrolls the whole home page (`d` for desktop, `m` for phone). It reports page errors, failed requests and media that did not load, and saves screenshots to `qa/`.
- `qa2.js`: screenshots at given scroll positions.
- `tr.js`: the ways between blocks.
- `hv.js`: the first screen with the droppers.
- `nav.js`: the header spacing.
- `ref.js`: screenshots of a reference site while scrolling.
