# A Little World Made Just For You

An interactive retro Y2K birthday surprise website. Built with plain HTML, CSS and JavaScript — no build step, no backend, no dependencies.

---

## Quick start

Open `index.html` in a browser, or serve the folder locally:

```bash
cd birthday-surprise
python -m http.server 8000
```

Then visit `http://localhost:8000`.

Opening `index.html` directly also works, though a local server is recommended for media playback.

### Checking the surprise before midnight

While `previewEnabled: true` in `data/config.js`, a small **check inside ♥** button appears on the countdown screen. Click it to jump straight into the birthday version and inspect everything.

**Before you send him the link, set `previewEnabled: false`** in `data/config.js`. The button then disappears and he only gets in at midnight.

---

## The one file to edit first

`data/config.js`

```js
boyfriendName: "Biraj",
girlfriendName: "Shikha",
startedTalking: "2022-01-19",
birthdayDate: "2026-12-19",   // FIRST day of the birthday, Nepal calendar date
timeZone: "Asia/Kathmandu",   // keep this
```

The countdown targets **00:00:00 on `birthdayDate` in Asia/Kathmandu** (Nepal Standard Time, UTC+05:45). The offset is calculated with the browser's `Intl` API for that exact date — it is not hard-coded and it does not use the visitor's device timezone.

Examples:

- His birthday: 19 December 2005 → next birthday is `"2026-12-19"` (change the year each year)
- `girlfriendName` signs the letter/final page; `startedTalking` powers the little "since we first talked" stamp on the final page. Correct the date there if needed.
- Birthday on 3 January 2027 → `"2027-01-03"`

At midnight, the page transforms automatically. Refreshing before or after midnight always gives the correct state because the target is an absolute instant. If he opens the link after midnight, the countdown is skipped entirely.

Also in `config.js`: all personal messages and the two media paths.

---

## Replacing the five photographs

1. Your five photos are in the **`YOUR_PHOTOS/`** folder at the project root. The site currently uses `IMG_3235.webp` … `IMG_4114.webp`; if you add different files, update the `src` lines in `data/memories.js`. That is the only folder you need to touch for photos.
2. Edit `data/memories.js` to change `caption`, `date`, `alt` and `tone`.
   - `tone` can be `pink`, `lavender`, `cream` or `red` (it colours the washi tape).
   - If your files have different names, change the `src` paths.
3. `BD_FINAL_PHOTO_INDEX` picks which photo appears on the final page (`0` = first photo).

Photos are shown with `object-fit: contain`, so nothing important gets cropped. Tapping any photo opens a lightbox.

> The included JPGs are labelled placeholders, not real photographs.

---

## Replacing the video

- Your video is `assets/video/20261218_233621.mp4`. To use a different file, change `media.video` in `data/config.js`.
- The player reads your video's real dimensions and matches its exact shape, so a portrait phone recording is not stretched or cropped into a wide frame.
- Video audio has been normalized louder inside the MP4 itself, so it plays normally in every browser. Original backup is outside the project folder.
- If the file is missing, the player shows a friendly placeholder instead of breaking.

---

## Replacing the music

- A 34-second birthday music-box loop is at `assets/audio/birthday-song.mp3`. Replace that file, or change `media.audio` in `data/config.js`.
- The music control stays visible throughout the experience.
- Browsers block autoplay with sound, so the music starts when he taps **OPEN YOUR PRESENT** (or the ♫ button). This is intentional.
- If no MP3 is present, a soft synthesized birthday chime plays instead.

---

## Editing the letter and reasons

- `data/letter.js` — `salutation`, `paragraphs` (array), `closing`, `signature`.
  Add or remove paragraphs freely. They appear line by line when the envelope is opened.
- `data/reasons.js` — each `{ icon, text }` becomes a clickable sticker.
  Available icons: `heart`, `star`, `sparkle`, `bow`, `cherry`, `flower`, `butterfly`.

---

## Colours and fonts

All colours and font stacks are at the top of `css/style.css` in `:root`.
Fonts load from Google Fonts; sensible fallbacks are supplied if offline.

---

## Deploying

### GitHub Pages

1. Create a GitHub repository and push this `birthday-surprise` folder.
2. In the repository: **Settings → Pages → Source → Deploy from a branch → main / root** → Save.
3. Wait a minute, then open the `https://<username>.github.io/<repo>/` link.

If the site lives in a subfolder, all paths here are relative, so no changes are needed.

### Netlify

1. Drag the `birthday-surprise` folder onto [app.netlify.com/drop](https://app.netlify.com/drop), or connect the repo.
2. Build command: **leave empty**. Publish directory: `birthday-surprise` (or `.` if you deployed the folder itself).
3. Deploy, then share the generated URL.

### Testing the midnight reveal

Temporarily set `birthdayDate` in `data/config.js` to yesterday's Nepal date and reload — the birthday version appears immediately. To watch the transition, set it to tomorrow's date and change the browser's clock, or set it to today and wait until 00:00 in Kathmandu.

---

## Accessibility

- Keyboard-accessible buttons, lightbox close via `Esc`, visible focus styles.
- `prefers-reduced-motion` disables confetti and animations.
- Mobile-first layout with no horizontal overflow.

Made with love, just for you ♥
