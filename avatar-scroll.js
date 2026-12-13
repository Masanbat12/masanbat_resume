/*
  AvatarScroll: a reusable, dependency-free scroll-linked pose sequence.

  Markup contract:
    <div data-avatar-scroll>
      ...content with scenes, in order: <section data-scene="welcome">, <section data-scene="thinking">, ...
      <div class="avatar-rail"><div class="avatar-stage">
        <img class="avatar-pose" data-pose="welcome"> <img class="avatar-pose" data-pose="thinking"> ...
      </div></div>
    </div>

  How it works:
  - The rail is position: sticky in CSS, so the browser scrolls natively; nothing is hijacked.
  - On every scroll frame (rAF-throttled) each scene boundary gets a progress value 0..1, measured from
    when the next scene's top crosses 75% of the viewport height until it reaches 40%. It is pure
    position, so scrolling back up reverses the sequence exactly.
  - Within one boundary the outgoing pose fades out over the first 60% and the incoming pose fades in
    over the last 60%. Only the middle 20% shows both, faintly, which keeps the crossfade from ghosting.
  - Only opacity and transform change (uniform scale and translate, so the body is never stretched).
  - Later poses are decoded before they can show, so the swap never flashes an empty frame.
  - Under prefers-reduced-motion the poses still follow the scenes, but as a plain fade with no movement.
  - Below the desktop breakpoint the rail is hidden by CSS and the script does nothing.
*/
(function () {
  "use strict";

  var START = 0.75; // the next scene's top at 75% of the viewport: the transition starts
  var END = 0.4;    // ... at 40%: the new pose is fully in

  // Smoothstep easing on a clamped 0..1 value.
  function ease(t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }

  function AvatarScroll(root) {
    this.root = root;
    this.scenes = Array.prototype.slice.call(root.querySelectorAll("[data-scene]"));
    this.stage = root.querySelector(".avatar-stage");
    this.poses = {};
    var self = this;
    Array.prototype.forEach.call(root.querySelectorAll("[data-pose]"), function (img) { self.poses[img.dataset.pose] = img; });
    this.order = this.scenes.map(function (s) { return s.dataset.scene; }).filter(function (n) { return self.poses[n]; });
    this.reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.desktop = window.matchMedia("(min-width: 1100px)");
    this.ticking = false;
    this.onScroll = this.onScroll.bind(this);
    this.update = this.update.bind(this);
    this.init();
  }

  AvatarScroll.prototype.init = function () {
    var self = this;
    // Decode every pose up front (the first is preloaded in <head>), so no swap shows a half-loaded image.
    this.order.forEach(function (name) {
      var img = self.poses[name];
      if (img.decode) img.decode().catch(function () {});
    });
    window.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("resize", this.onScroll, { passive: true });
    if (this.desktop.addEventListener) {
      this.desktop.addEventListener("change", this.onScroll);
      this.reduce.addEventListener("change", this.onScroll);
    }
    this.update();
  };

  // Batch scroll events into one update per frame.
  AvatarScroll.prototype.onScroll = function () {
    if (this.ticking) return;
    this.ticking = true;
    window.requestAnimationFrame(this.update);
  };

  // Progress of the boundary that leads into scene i (i >= 1), from the scene's top on screen.
  AvatarScroll.prototype.progress = function (i) {
    var vh = window.innerHeight;
    var top = this.scenes[i].getBoundingClientRect().top;
    return (START * vh - top) / ((START - END) * vh);
  };

  AvatarScroll.prototype.update = function () {
    this.ticking = false;
    if (!this.desktop.matches) return;
    var still = this.reduce.matches;
    var n = this.order.length;
    var op = new Array(n), dy = new Array(n), sc = new Array(n);
    var i;
    for (i = 0; i < n; i++) { op[i] = 0; dy[i] = 0; sc[i] = 1; }
    op[0] = 1;
    // Walk the boundaries in order; each hands the stage from pose i-1 to pose i.
    for (i = 1; i < n; i++) {
      var p = Math.min(1, Math.max(0, this.progress(i)));
      if (p <= 0) break;
      var out = ease(p / 0.6), into = ease((p - 0.4) / 0.6);
      op[i - 1] *= 1 - out;
      op[i] = into;
      dy[i - 1] = -10 * out;            // the old pose drifts up a little as it leaves
      sc[i - 1] = 1 - 0.015 * out;
      dy[i] = 14 * (1 - into);          // the new pose settles into place from just below
      sc[i] = 0.985 + 0.015 * into;
      if (p < 1) { for (var k = i + 1; k < n; k++) op[k] = 0; break; }
    }
    var active = 0;
    for (i = 0; i < n; i++) {
      var img = this.poses[this.order[i]];
      img.style.opacity = op[i].toFixed(3);
      img.style.setProperty("--pose-y", still ? "0px" : dy[i].toFixed(1) + "px");
      img.style.setProperty("--pose-s", still ? "1" : sc[i].toFixed(4));
      if (op[i] > op[active]) active = i;
    }
    // The class marks the visible pose: CSS runs the idle breathing on the first pose only while it shows.
    for (i = 0; i < n; i++) this.poses[this.order[i]].classList.toggle("is-on", i === active);
    this.stage.dataset.pose = this.order[active];
  };

  function start() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-avatar-scroll]"), function (el) {
      if (!el.__avatarScroll) el.__avatarScroll = new AvatarScroll(el);
    });
  }
  window.AvatarScroll = AvatarScroll;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
