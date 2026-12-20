# AI handoff: Jayesh Murmatti portfolio

You're picking up a finished, working portfolio site. Read this whole file before changing anything; it is short.

## 1. What this is

A single-page personal portfolio for **Jayesh Murmatti**, a Mechanical Design & Automation Engineer in Pune, India. The top of the page is a **scroll-scrubbed video**: as the visitor scrolls, a 272-frame image sequence plays forward, and it rewinds when they scroll up. Large headlines fade in and out, timed to the footage. Below the video are normal content sections.

- **Stack:** vanilla HTML, CSS and JS. No framework, bundler, npm install or build step. The interactive CAD viewer uses locally vendored Three.js under `assets/vendor/`.
- **Only external request:** Google Fonts (Inter, JetBrains Mono), with system-font fallbacks, so the site works fully offline.
- **Runs from anywhere:** double-click `index.html`, run any static server, or deploy to any static host. All paths are relative.

## 2. File map

```
index.html                 The page: all CSS in <style>, all page JS in the last <script>. Renders everything from content.js.
assets/js/content.js       ALL visible copy, as window.PORTFOLIO = {...}. Edit text here, never in the HTML.
assets/js/scrub-engine.js  window.ScrubEngine: frame loading and scroll-to-frame playback (reusable, documented at the top).
assets/js/cad-viewer.js    Loads and renders the assembly mesh in the interactive Three.js viewer.
assets/models/             Render-only mesh used by the interactive CAD viewer.
assets/vendor/             Vendored Three.js and OrbitControls, with licenses.
assets/frames/clip-b/      0001–0168.webp + manifest.json  (plays first)
assets/frames/clip-a/      0001–0104.webp + manifest.json  (plays second)
assets/video/              Original MP4s for re-baking frames, plus the work-in-progress case-study demo, played only in its video player.
tools/bake.html            Extracts frames from the MP4s in the browser (needs server.js running).
server.js                  Zero-dependency local server: static files, Range support, and the POST endpoint bake.html writes frames through.
README.md                  Human instructions (run, edit, deploy, swap videos).
```

## 3. How the scroll video works

1. `new ScrubEngine.FrameSequence()` builds 272 frame URLs (clip-b then clip-a) and loads them **coarse to fine**: every 16th frame first, then every 8th, and so on. Scrubbing works almost immediately and the detail fills in.
   - If `window.SCRUB_FRAMES` is an array of 272 URLs, it uses those instead. The single-file standalone build relies on this, embedding every frame as a data: URI.
2. `new ScrubEngine.Scrubber({ sequence, section, targets, onUpdate })` does the playback:
   - It watches a tall section (`.scrub`, `620vh`) whose child (`.stage`) is `position: sticky`. Scroll progress through that section, 0 to 1, maps to frame 0 to 271.
   - The frame index eases toward the scroll position for smooth motion. Easing is skipped when `prefers-reduced-motion` is set.
   - It draws to every canvas in `targets`, handling device pixel ratio and resizes.
   - It cross-dissolves over 8 frames at the clip-b → clip-a seam.
   - `onUpdate({progress, frame, total, time})` fires on every animation frame. `index.html` uses it to fade the chapter text and move the progress bar.
3. **Two canvases on desktop:**
   - `.screen` is the sharp portrait video, a rounded "screen" at `min(80svh, 850px)` tall, right of center.
   - `.ambient` is the same footage at 12% resolution, blurred with CSS, filling the background as a glow.
   - On phones (≤760px) `.screen` fills the viewport and `.ambient` is hidden.

### Footage timeline (frames are 478×850 portrait, 30 fps)

| Progress | Frames | What's on screen |
|---|---|---|
| 0.00–0.38 | 0–104 | Jayesh reclined in an office chair, a book open over his face |
| 0.38–0.50 | 105–134 | Drops the book and spins the chair round to the desk |
| 0.50–0.62 | 135–167 | At the desk, back to camera, big headphones |
| 0.62–1.00 | 168–271 | Camera orbits the workstation: code on one monitor, CAD on the other |

Both source clips are 478×850. The baked frames use maximum WebP quality to preserve the available detail; sharper playback requires higher-resolution source footage.

`content.js → chapters[]` times each headline to these ranges with `from`/`to` progress values. The first chapter must be fully visible at progress 0 and the last at progress 1; `index.html` already handles both.

## 4. Content schema (`assets/js/content.js`)

`name`, `role`, `company`, `location`, `kicker`, `tagline`, `intro`, plus:

- `chapters[] {from, to, eyebrow, title, body}`: the text over the video.
- `stats[] {value, label}`: the four headline numbers.
- `differentiator {eyebrow, title, body, manual[], automated[]}`: the manual vs automated workflow lanes.
- `caseStudy {badge, title, role, oneLiner, problem, solution, howItWorks[], highlights[], stack[], metrics[], status}`: the featured "Mech AI Suite" case study. **See the rules in §6.**
- `projects[] {title, year, summary, tags[], metric, link}`: featured work cards. `link` goes to the full case study on Jayesh's existing site, https://mechatron-team.vercel.app.
- `moreProjects[] {title, note, link}`, `process[] {title, body}`, `experience[] {company, role, when, points[]}`, `education[] {school, detail, when}`, `skills[] {group, items[]}`.
- `about {heading, paragraphs[]}`, `contact {heading, body, email, links[] {label, url}}`.

Section order on the page: video → intro + stats → differentiator → case study → featured work → interactive CAD → process → experience (about + jobs + education) → skills → more projects → contact. Section numbers (01, 02…) are assigned automatically.

The CAD viewer loads its render-only mesh converted from the headphone STL when its section is near the viewport. It uses Three.js with OrbitControls to render and manipulate the mesh. Drag to rotate, right-drag to pan, scroll to zoom, and use Reset view to restore the initial framing. The vendor licenses are in `assets/vendor/licenses/`. Keep source CAD files outside the public site folder; a browser viewer necessarily exposes the rendered mesh to visitors.

The Mech AI Suite demo video is embedded inside its case study with native playback controls, `preload="none"` and no autoplay. It loads only when visitors choose to play it.

## 5. Design system

- **Theme:** dark. Tokens are on `:root` in `index.html`:
  - backgrounds and lines: `--bg #08090b`, `--panel #111317`, `--line rgba(255,255,255,.09)`
  - text: `--fg #f3f1ec`, `--dim #9a978f`
  - accents: `--accent #ff6a2b` (orange), `--cyan #6fd3ff`
- **Type:** Inter for text, JetBrains Mono for small labels, eyebrows and numbers. Big headings are 800 weight with tight negative letter-spacing.
- **Breakpoints:**
  - **≤760px (phones):** full-screen video, text at the bottom over a gradient, horizontal progress bar.
  - **Portrait tablets:** video centered, text underneath.
  - **≤900px:** process, experience and the case-study columns stack.
- **Motion:** sections fade up on scroll (`.reveal` + IntersectionObserver). Everything decorative turns off under `prefers-reduced-motion`.

## 6. Rules — decisions the owner already made (do not undo)

1. **Never make the video full-screen on desktop.** The frames are only 478px wide, so stretching them across a laptop screen is blurry. The owner tried it and rejected it. Keep the sharp portrait screen with the blurred glow behind.
2. **No product-code marquee, and no product model numbers in the copy.** The owner asked for these to be removed. "Five product families" as a count is fine.
3. **The case study wording is fact-checked.** Every number in `caseStudy` was checked against the project's code, logs and test output.
   - Don't round it up, add new numbers, or turn "not yet deployed" into "live" unless the owner confirms it.
   - Keep the AI-assistance disclosure in `caseStudy.role`.
4. **Don't add internal details** to the public site: internal platform or tool names, customer names, project or order IDs, drawing or part numbers, cloud-provider or network details, or quality data about company drawings.
5. **Keep the dark direction** and the overall layout; the owner approved them. Improve within them.

## 7. Common tasks

- **Edit text:** `assets/js/content.js` only.
- **Add a section:** add a `<section class="block" id="…">` with a `.kicker` inside `#content` in `index.html`, then render it from a new `content.js` field in the page script. Follow the existing `el()` helper pattern, and set text with `textContent`, never `innerHTML`.
- **Change scroll length or speed:** `.scrub { height: 620vh }`. About 15–25px of scroll per frame feels right. Inertia is the `smoothing` option of `Scrubber` (default 0.14).
- **Swap videos:** see README → "Swap the videos".
- **Deploy:** see README → "Make it live". Upload this folder as-is; no build step.

## 8. Before publishing

- Replace nothing: there are no placeholders left. Email, LinkedIn and GitHub are real.
- Confirm the employer is comfortable with the Mech AI Suite case study being public.
- Test by scrolling the whole page on a phone and on a laptop. The video should run smoothly both ways.
