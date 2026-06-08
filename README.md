# Spatial Edit Demo

Static demo page for comparing spatial audio editing results. Ground truth and
ours are 4-channel FOA WAV files rendered to front-facing stereo in the browser.
Baselines are regular stereo WAV files.

Expected FOA format: 16-bit PCM WAV, 4 channels, using the same channel order as
the reference site (`W, Y, Z, X`). Convert float or 24-bit files to PCM_16 before
placing them here.

## Run locally

From this directory:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Audio layout

Put audio files under:

```text
assets/audio/<section-id>/sample-01/
assets/audio/<section-id>/sample-02/
assets/audio/<section-id>/sample-03/
```

Each sample folder should contain:

```text
gt_foa.wav
ours_foa.wav
zeta_stereo.wav
audioeditor_stereo.wav
sdedit_stereo.wav
smartdj_stereo.wav
```

Current section ids:

```text
add
remove
extract
angle-change
distance-change
room-change
angle-motion
distance-motion
```

The page currently reserves three visible cases per section. To add more later,
adjust `placeholderSamples()` in `src/demo-data.js` and create matching
`sample-04`, `sample-05`, etc. folders.

## Checks

```bash
node --test tests/*.test.mjs
node --check src/audio-utils.js
node --check src/demo-data.js
node --check src/main.js
```
