# Standalone (open-from-disk) versions

Double-click **`index.html`** in this folder to open a launcher for all
simulations, or open a simulation directly:

* `crossing-of-the-sea/index.html` — The Crossing of the Sea
* `noahs-flood/index.html` — The Flood of Noah
* `people-of-lot/index.html` — The People of Lot: A Quranic Account
* `thamud-and-the-she-camel/index.html` — Thamud and the She-Camel
* `people-of-ad-and-devastating-wind/index.html` — The People of ʿĀd and the Devastating Wind
* `hudaybiyyah-treaty-and-pledge/index.html` — Hudaybiyyah: The Treaty and the Pledge
* `owners-of-two-gardens/index.html` — The Owners of the Two Gardens
* `qarun-and-his-destruction/index.html` — Qarun and the Sinking of His Dwelling
* `ruined-town-and-restoration/index.html` — The Man Who Passed by a Ruined Town
* `night-journey-al-isra/index.html` — The Night Journey (Al-Isra)
* `army-of-the-elephant/index.html` — The Army of the Elephant (Surah Al-Fil)
* `david-and-goliath/index.html` — Talut, Jalut and Dawud (David and Goliath)
* `queen-of-sheba-and-solomon/index.html` — The Queen of Sheba and Prophet Solomon
* `battle-of-badr/index.html` — The Battle of Badr
* `companions-of-the-cave/index.html` — The Companions of the Cave
* `jonah-in-the-darkness/index.html` — Jonah in the Darkness (Yunus and the great fish)
* `battle-of-the-trench/index.html` — The Battle of the Trench
* `josephs-journey/index.html` — Joseph’s Journey (Surah Yusuf)
* `house-of-the-spider/index.html` — The Spider’s House (Surah Al-ʿAnkabut 29:41)
* `makkah-sixth-century/index.html` — Makkah (6th century): a free walk by day and by night
* `madinah-yathrib/index.html` — Madinah (Yathrib): a free walk by day and by night

Each simulation is a single self-contained HTML file (scripts, styles, fonts and
Quran data are inlined), so it works from `file://` without a web server or an
internet connection. A browser with WebGL 2 is required (recent Safari, Chrome,
Edge or Firefox).

## Rebuilding

These files are generated. After changing a project, rebuild from the
`3D Simulations` folder (run `npm install` inside each project once first):

```bash
node standalone/build-standalone.mjs
```

Build just one project:

```bash
node standalone/build-standalone.mjs crossing-of-the-sea
node standalone/build-standalone.mjs noahs-flood
node standalone/build-standalone.mjs people-of-lot
```

The script uses each project's own Vite configuration and does not modify the
projects. Differences from the web builds:

* The production Content-Security-Policy is omitted (it forbids inline scripts,
  which a single-file build needs).
* “Return to website” links point to this folder's launcher (`../index.html`).
* Files are larger than the web builds (fonts are base64-inlined) and are not
  cached separately; use the normal `npm run build` output for the website.
