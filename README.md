# TaraManeho

Learn to ride and pass the LTO exam, one short episode at a time. Two stories, Motor (52 episodes)
and Car (27 episodes), 19 tests, two 40-question mock exams, and a quiet memory engine that brings back what you missed.

It is an installable web app. Android installs it from Chrome with its own icon, full screen, and it works
offline. When you push to GitHub, the phone updates itself. Nothing to reinstall.

## Put it online (once)

1. On github.com create a new repository named `TaraManeho`. **Public**, and leave it empty: no README, no .gitignore.
   (GitHub Pages is free for public repositories. Your learning progress is never uploaded.)
2. In the new repository: **Settings > Pages > Source: GitHub Actions**.
3. In VS Code open this folder, then **Source Control > Publish Branch** (or Sync Changes).
4. Wait about a minute. Your app is at `https://dalelantowork.github.io/TaraManeho/`

## Put it on your phone (once)

Open that address in **Chrome on Android**, tap the three dots, then **Add to Home screen > Install**.

## Or install the APK

`TaraManeho.apk` is the same app as an Android package. It opens the live site, so it updates from GitHub too, and it
carries a built-in copy for when there is no internet. Rebuild it only if the `android` folder changes (`android/build.sh`).
Use **either** the APK **or** the Chrome install: each keeps its own progress. The signing key is **not** in this repository.

## Update it (any time)

Edit in VS Code, then in Source Control type a short message, click **Commit**, then **Sync Changes**.
About a minute later the new version is live. The phone picks it up the next time you open the app with internet.

## Where things are

| I want to change | File |
| --- | --- |
| Episodes, explanations, questions | `data/season-1.js` to `season-7.js`, `season-extra.js`, and for cars `data/car-1.js`, `car-2.js` |
| The Remember tab and license checklist | `data/notes.js` |
| Source links | `data/links.js` |
| Road signs | `data/signs.js` (words), `js/signs.js` (drawings) |
| Pictures | `js/art.js` (small animations: bottom of `css/app.css`) |
| Sounds | `js/sound.js` |
| Colors and layout | `css/app.css` |
| How often questions come back | `GAPS` in `js/memory.js` |
| Saving, and accounts later | `js/store.js`, `docs/ACCOUNTS.md` |

Preview while editing: install the **Live Server** extension (VS Code will suggest it), right-click `index.html`,
**Open with Live Server**.

Rules that protect your progress: never change an episode `id`, and add new quiz lines at the **end** of a quiz.
If an episode has a mistake, the deploy stops and tells you which one, and the phone keeps the last good version.

## Accuracy

Content was checked against public sources in January 2027. This is a study helper, not an LTO product. Fees, fines
and local rules change, so confirm with LTO or your driving school.
