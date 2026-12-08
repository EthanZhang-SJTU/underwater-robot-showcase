(function () {
  "use strict";

  function setupHeroMotion() {
    const source = document.getElementById("hero-motion-source");
    const toggle = document.getElementById("hero-motion-toggle");
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

    function showMotion(active) {
      source.media = active ? "all" : "not all";
      toggle.textContent = active ? "显示静帧" : "播放动图";
    }

    showMotion(!preference.matches);
    toggle.hidden = false;
    toggle.addEventListener("click", () => showMotion(source.media !== "all"));
    preference.addEventListener("change", event => showMotion(!event.matches));
  }

  function setupFilms() {
    const links = document.querySelectorAll("a[data-film]");
    const screen = document.getElementById("screen");
    const title = document.getElementById("film-title");
    const note = document.getElementById("film-note");
    if (!screen || !title || !note) return;

    function mark(link) {
      links.forEach(item => {
        if (item === link) item.setAttribute("aria-current", "true");
        else item.removeAttribute("aria-current");
      });
    }

    links.forEach(link => link.addEventListener("click", event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
          event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (screen.currentSrc !== link.href) {
        screen.pause();
        screen.src = link.href;
        if (link.dataset.poster) screen.poster = link.dataset.poster;
        else screen.removeAttribute("poster");
        screen.load();
      }
      title.textContent = link.dataset.title || link.textContent.trim();
      note.textContent = link.dataset.note || "";
      screen.setAttribute("aria-label", title.textContent);
      mark(link);
      screen.controls = true;
      const play = screen.play();
      if (play) play.catch(() => {
        // Keep native controls available if playback needs a fresh user gesture.
      });
    }));
  }

  function setupParts() {
    const buttons = document.querySelectorAll("[data-part]");
    const panels = document.querySelectorAll("[data-panel]");
    const visuals = document.querySelectorAll(".part-visual[data-visual]");
    const toggle = document.getElementById("motion-toggle");
    const track = document.getElementById("track-image");
    let moving = false;

    function setMotion(on) {
      if (!toggle || !track) return;
      moving = on;
      const src = on ? "assets/track-motion.gif" : "assets/track-detail.webp";
      if (track.getAttribute("src") !== src) track.src = src;
      track.alt = on ? "机器人在水底以双侧履带行走的连续画面" : "履带底盘外侧局部";
      const caption = track.closest("figure").querySelector("figcaption span");
      caption.textContent = on ? "水下履带行走实拍" : "履带底盘局部";
      toggle.textContent = on ? "停止履带动图" : "播放履带动图";
      toggle.setAttribute("aria-pressed", String(on));
    }

    function show(button) {
      const part = button.dataset.part;
      if (part !== "track" && moving) setMotion(false);
      buttons.forEach(item => item.setAttribute("aria-expanded", String(item === button)));
      panels.forEach(panel => { panel.hidden = panel.dataset.panel !== part; });
      visuals.forEach(visual => { visual.hidden = visual.dataset.visual !== part; });
    }

    buttons.forEach(button => button.addEventListener("click", () => show(button)));
    const initial = [...buttons].find(button => button.getAttribute("aria-expanded") === "true")
      || [...buttons].find(button => button.dataset.part === "track");
    if (initial) show(initial);
    if (toggle && track) {
      setMotion(false);
      toggle.addEventListener("click", () => setMotion(!moving));
    }
  }

  function init() {
    setupHeroMotion();
    setupFilms();
    setupParts();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
