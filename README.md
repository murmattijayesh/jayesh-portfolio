# Jayesh Murmatti — portfolio

A one-page portfolio where scrolling drives the video: scroll down and it plays forward, scroll up and it rewinds. Plain HTML, CSS and JavaScript. No install, no build step, no framework.

## See it

Pick one:

- **Double-click `index.html`.** It opens in your browser and works offline. Fonts fall back to system fonts when there's no internet.
- **Run a local server:** `node server.js`, then open http://localhost:5173.

## Change the text

Every word on the site is in **`assets/js/content.js`**: name, role, the lines over the video, stats, projects, case study, experience, skills, contact and links. Edit it and refresh. You never need to touch the HTML to change the words.

## Explore the headphone CAD

The interactive CAD section loads a render-only mesh converted from the headphone STL when it scrolls into view. Drag to rotate, right-drag to pan, scroll to zoom, and choose **Reset view** to restore the initial angle. Source CAD files stay outside the public site; only the web mesh is deployed. Three.js is included locally in `assets/vendor/`, so the viewer works without a build step or external library requests.

The Mech AI Suite case study includes a work-in-progress drawing-generation video. It does not autoplay and is only loaded when a visitor presses play in that section.

## Make it live (free)

The site is a static folder, so any static host works. Upload the whole folder; `server.js` and `tools/` are harmless on a host.

| Host | How |
|---|---|
| **Netlify Drop** (easiest) | Go to https://app.netlify.com/drop and drag this folder onto the page. You get a link in seconds. |
| **Vercel** | `npx vercel` inside this folder, or import the folder from GitHub at vercel.com/new. Framework: "Other". No build command. |
| **GitHub Pages** | Push this folder to a repo, then Settings → Pages → Deploy from branch → `main` / root. |
| **Cloudflare Pages** | Workers & Pages → Create → Pages → upload this folder. |

To use your own domain, add it in the host's dashboard.

The two scroll-scrubbed source clips are 478×850, so the frame sequence now uses maximum WebP quality to avoid adding compression blur. Sharper footage requires higher-resolution source videos.

## Swap the videos

1. Put new clips in `assets/video/` as `clip-a.mp4` and `clip-b.mp4`. clip-b plays first, then clip-a.
2. Run `node server.js`, open http://localhost:5173/tools/bake.html and press **Bake all clips**. Every frame is written to `assets/frames/`.
3. Copy the frame counts from `assets/frames/<clip>/manifest.json` into `DEFAULT_CLIPS` at the top of `assets/js/scrub-engine.js`.
4. Retime the `chapters` in `content.js` so the words land on the right moments.

## Why frames instead of a `<video>` tag?

Phone videos only store a full picture every second or two. Jumping a `<video>` around on every scroll tick makes it stutter, especially backwards. Pre-extracted frames drawn to a `<canvas>` scrub smoothly both ways, which is the same technique Apple's product pages use.

## Giving this to an AI

Hand over the whole folder and point it at **`AI_HANDOFF.md`**. That file explains how everything fits together, the design rules, and what not to change.
