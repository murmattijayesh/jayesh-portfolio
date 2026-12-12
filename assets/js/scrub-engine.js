/*
 * ScrubEngine — scroll-scrubbed image-sequence playback (the "Apple product page" technique).
 *
 * Why an image sequence instead of <video>.currentTime: phone-recorded MP4s have sparse
 * keyframes, so seeking on every scroll tick stutters. Pre-baked frames (tools/bake.html)
 * drawn to a <canvas> scrub perfectly in both directions.
 *
 * Usage:
 *   const seq = new ScrubEngine.FrameSequence(ScrubEngine.DEFAULT_CLIPS);
 *   seq.load({ onProgress: (p) => ... });            // progressive: coarse frames first
 *   const scrubber = new ScrubEngine.Scrubber({
 *     sequence: seq,
 *     section: document.querySelector(".scrub"),    // tall element; progress 0..1 across it
 *     targets: [{ canvas, fit: "cover" }, { canvas: bgCanvas, fit: "cover", scale: 0.25 }],
 *     onUpdate: ({ progress, frame, time }) => ...   // smoothed values, every animation frame
 *   });
 */
(function () {
  "use strict";

  const scriptUrl = document.currentScript && document.currentScript.src;
  // assets/js/scrub-engine.js -> assets/frames/
  const FRAMES_BASE = scriptUrl ? new URL("../frames/", scriptUrl).href : "/assets/frames/";

  // Story order: clip-b (book on face -> chair spin -> at desk) then clip-a (orbit around the workstation).
  // Counts come from assets/frames/<clip>/manifest.json, written by tools/bake.html.
  const DEFAULT_CLIPS = [
    { name: "clip-b", count: 168, fps: 30 },
    { name: "clip-a", count: 104, fps: 30 },
  ];

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  class FrameSequence {
    constructor(clips = DEFAULT_CLIPS, { base = FRAMES_BASE, ext = "webp", urls = window.SCRUB_FRAMES } = {}) {
      this.urls = [];
      this.seams = []; // global index of the first frame of every clip after the first
      for (const clip of clips) {
        if (this.urls.length) this.seams.push(this.urls.length);
        for (let i = 1; i <= clip.count; i++) {
          this.urls.push(`${base}${clip.name}/${String(i).padStart(4, "0")}.${ext}`);
        }
      }
      // The single-file build (tools/export.py) embeds every frame as a data: URI in window.SCRUB_FRAMES.
      if (Array.isArray(urls) && urls.length === this.urls.length) this.urls = urls.slice();
      this.total = this.urls.length;
      this.frames = new Array(this.total).fill(null);
      this.loaded = 0;
      this.width = 0;
      this.height = 0;
      this.fps = clips[0].fps || 30;
    }

    /** Loads coarse-to-fine (every 16th frame, then 8th, 4th, 2nd, all) so scrubbing works almost immediately. */
    load({ onProgress, onFirstFrame, concurrency = 6 } = {}) {
      if (this._loading) return this._loading;
      const order = [];
      const seen = new Set();
      for (const stride of [16, 8, 4, 2, 1]) {
        for (let i = 0; i < this.total; i += stride) if (!seen.has(i)) { seen.add(i); order.push(i); }
      }
      if (!seen.has(this.total - 1)) order.push(this.total - 1);

      let cursor = 0;
      const next = () => {
        if (cursor >= order.length) return Promise.resolve();
        const i = order[cursor++];
        return this._loadOne(i)
          .then(() => {
            this.loaded++;
            if (i === 0 && onFirstFrame) onFirstFrame();
            if (onProgress) onProgress(this.loaded / this.total);
          })
          .catch(() => { /* a missing frame falls back to its nearest neighbour */ })
          .then(next);
      };
      this._loading = Promise.all(Array.from({ length: concurrency }, next)).then(() => this);
      return this._loading;
    }

    _loadOne(i) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          const done = () => {
            this.frames[i] = img;
            if (!this.width) { this.width = img.naturalWidth; this.height = img.naturalHeight; }
            resolve();
          };
          // decode() off the main thread so the first draw of this frame doesn't jank the scroll.
          // Capped: browsers can defer decode() indefinitely in background tabs, which would stall loading.
          const decoded = img.decode ? img.decode() : Promise.resolve();
          Promise.race([decoded, new Promise((r) => setTimeout(r, 250))]).then(done, done);
        };
        img.onerror = reject;
        img.src = this.urls[i];
      });
    }

    /** Nearest loaded frame to index i (searches outward), or null if nothing is loaded yet. */
    nearest(i) {
      i = clamp(Math.round(i), 0, this.total - 1);
      if (this.frames[i]) return this.frames[i];
      for (let d = 1; d < this.total; d++) {
        const a = this.frames[i - d], b = this.frames[i + d];
        if (a) return a;
        if (b) return b;
      }
      return null;
    }

    get ready() { return this.loaded > 0; }
  }

  function drawImageFit(ctx, img, w, h, fit, focusX = 0.5, focusY = 0.5) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const s = fit === "contain" ? Math.min(w / iw, h / ih) : Math.max(w / iw, h / ih);
    const dw = iw * s, dh = ih * s;
    ctx.drawImage(img, (w - dw) * focusX, (h - dh) * focusY, dw, dh);
  }

  /**
   * Progress (0..1) of the viewport through a tall section whose child is position:sticky.
   * 0 when the section's top hits the viewport top, 1 when its bottom hits the viewport bottom.
   */
  function sectionProgress(section) {
    const r = section.getBoundingClientRect();
    const scrollable = r.height - window.innerHeight;
    return scrollable > 0 ? clamp(-r.top / scrollable, 0, 1) : 0;
  }

  class Scrubber {
    constructor({
      sequence,
      section,
      targets,
      onUpdate,
      smoothing = 0.14,       // 0..1 per frame at 60fps; lower = more inertia. Ignored with reduced motion.
      seamCrossfade = 8,      // frames over which clip seams cross-dissolve; 0 to hard-cut
      maxDpr = 2,
    }) {
      this.seq = sequence;
      this.section = section;
      this.onUpdate = onUpdate;
      this.seamCrossfade = seamCrossfade;
      this.maxDpr = maxDpr;
      this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      this.smoothing = smoothing;
      this.targets = targets.map((t) => ({ fit: "cover", scale: 1, focusX: 0.5, focusY: 0.5, ...t, ctx: t.canvas.getContext("2d", { alpha: false }) }));
      this.target = sectionProgress(section);
      this.current = this.target;
      this.lastDrawn = -1;
      this.lastTs = 0;
      this.dirty = true;

      this._resize = this._resize.bind(this);
      this._tick = this._tick.bind(this);
      this._onScroll = () => { this.target = sectionProgress(this.section); };

      this.ro = new ResizeObserver(this._resize);
      this.targets.forEach((t) => this.ro.observe(t.canvas));
      window.addEventListener("scroll", this._onScroll, { passive: true });
      window.addEventListener("resize", this._onScroll, { passive: true });
      this._resize();
      this.raf = requestAnimationFrame(this._tick);
    }

    _resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
      for (const t of this.targets) {
        const w = Math.max(1, Math.round(t.canvas.clientWidth * dpr * t.scale));
        const h = Math.max(1, Math.round(t.canvas.clientHeight * dpr * t.scale));
        if (t.canvas.width !== w || t.canvas.height !== h) { t.canvas.width = w; t.canvas.height = h; }
      }
      this._onScroll();
      this.dirty = true;
    }

    /** Jump without easing (e.g. after programmatic scroll). */
    snap() { this.current = this.target = sectionProgress(this.section); this.dirty = true; }

    _tick(ts) {
      this.raf = requestAnimationFrame(this._tick);
      const dt = this.lastTs ? Math.min(64, ts - this.lastTs) : 16.7;
      this.lastTs = ts;

      const delta = this.target - this.current;
      if (this.reduced.matches || Math.abs(delta) < 0.00005) {
        this.current = this.target;
      } else {
        // frame-rate independent exponential easing toward the scroll position
        this.current += delta * (1 - Math.pow(1 - this.smoothing, dt / 16.7));
      }

      const frame = this.current * (this.seq.total - 1);
      // Redraw when the visible frame changes, when more frames have streamed in, or after resize.
      const key = Math.round(frame * 4) / 4 + this.seq.loaded * 1e-6;
      if (key !== this.lastDrawn || this.dirty) {
        if (this._draw(frame)) { this.lastDrawn = key; this.dirty = false; }
      }
      if (this.onUpdate) {
        this.onUpdate({ progress: this.current, target: this.target, frame, total: this.seq.total, time: frame / this.seq.fps });
      }
    }

    _draw(frame) {
      const base = this.seq.nearest(frame);
      if (!base) return false;

      // Cross-dissolve across clip seams so the cut from clip-b into clip-a reads as one shot.
      let overlay = null, alpha = 0;
      const W = this.seamCrossfade;
      if (W > 0) {
        for (const s of this.seq.seams) {
          const t = (frame - (s - W / 2)) / W;
          if (t > 0 && t < 1) {
            overlay = this.seq.nearest(Math.max(s, Math.round(frame)));
            alpha = t;
            const before = this.seq.nearest(Math.min(s - 1, Math.round(frame)));
            for (const tg of this.targets) this._paint(tg, before, overlay, alpha);
            return true;
          }
        }
      }
      for (const tg of this.targets) this._paint(tg, base, null, 0);
      return true;
    }

    _paint(tg, img, overlay, alpha) {
      const { ctx, canvas, fit } = tg;
      // focusX/focusY may be numbers or functions of progress, e.g. to keep the subject in a cropped full-bleed frame
      const focusX = typeof tg.focusX === "function" ? tg.focusX(this.current) : tg.focusX;
      const focusY = typeof tg.focusY === "function" ? tg.focusY(this.current) : tg.focusY;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      if (fit === "contain") { ctx.fillStyle = tg.background || "#000"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.globalAlpha = 1;
      drawImageFit(ctx, img, canvas.width, canvas.height, fit, focusX, focusY);
      if (overlay && overlay !== img) {
        ctx.globalAlpha = alpha;
        drawImageFit(ctx, overlay, canvas.width, canvas.height, fit, focusX, focusY);
        ctx.globalAlpha = 1;
      }
    }

    destroy() {
      cancelAnimationFrame(this.raf);
      this.ro.disconnect();
      window.removeEventListener("scroll", this._onScroll);
      window.removeEventListener("resize", this._onScroll);
    }
  }

  /** 0..1 local progress of p within [from, to] — handy for chapter text choreography. */
  function range(p, from, to) { return clamp((p - from) / (to - from), 0, 1); }

  /** Opacity envelope: fades in over the first `edge` of [from,to] and out over the last `edge`. */
  function envelope(p, from, to, edge = 0.25) {
    const t = range(p, from, to);
    if (t <= 0 || t >= 1) return 0;
    return Math.min(1, t / edge, (1 - t) / edge);
  }

  window.ScrubEngine = { FrameSequence, Scrubber, sectionProgress, drawImageFit, range, envelope, clamp, DEFAULT_CLIPS, FRAMES_BASE };
})();
