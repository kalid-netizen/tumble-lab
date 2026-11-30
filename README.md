# Tumble Lab

A read-aloud science game for first graders that you can install on a phone. Six labs: Push & Roll, Sink or Float, Balance It, Ramp Race, Magnet Fishing and Water Music.

It is an installable web app. It gets a home-screen icon, opens full screen without browser bars, and works offline after the first visit.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole game |
| `manifest.webmanifest` | App name, icon and colours used when installed |
| `sw.js` | Saves the game for offline play |
| `icons/` | App icons (made by `tools/make-icons.js`) |
| `tools/serve.js` | Local test server, not needed online |

## Try it on this PC

```
node tools/serve.js
```

Then open http://localhost:5173.

## Put it online

Phones can only install the app from an `https://` address. Upload this folder (you can leave out `tools/`) to any free static host:

- **Netlify Drop**: drag the folder onto https://app.netlify.com/drop.
- **GitHub Pages**: push the folder to a repository, then turn on Pages in the repository settings.

## Install on a phone

- **Android (Chrome)**: open the link, then tap **Install app** (or menu ⋮ → *Add to Home screen*).
- **iPhone / iPad (Safari)**: open the link, tap **Share**, then **Add to Home Screen**.

## App stores (optional)

Once it is online, https://www.pwabuilder.com can package the same address as a Google Play app (and an iOS project, which needs a Mac and an Apple developer account to submit).

## Updating

After you change `index.html` or the icons, change `VERSION` in `sw.js` (for example to `tumble-lab-v2`) so installed copies pick up the update.
