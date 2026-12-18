/* Birthday music: local MP3 first, gentle synthesized chime as fallback
 * when the file is missing. Playback only starts from a user gesture. */
window.BD = window.BD || {};

(function () {
  "use strict";

  var audio = null;
  var source = "";
  var available = false;
  var failed = false;
  var playing = false;

  var ctx = null;
  var master = null;
  var loopTimer = null;
  var volume = 0.7;

  var melody = [
    [392.00, 0.5], [392.00, 0.5], [440.00, 1], [392.00, 1], [523.25, 1], [493.88, 2],
    [392.00, 0.5], [392.00, 0.5], [440.00, 1], [392.00, 1], [587.33, 1], [523.25, 2],
    [392.00, 0.5], [392.00, 0.5], [783.99, 1], [659.25, 1], [523.25, 1], [493.88, 1], [440.00, 2],
    [698.46, 0.5], [698.46, 0.5], [659.25, 1], [523.25, 1], [587.33, 1], [523.25, 2]
  ];

  function setIcon(iconName) {
    var use = document.querySelector("#music-toggle use");
    if (use) use.setAttribute("href", "#ic-" + iconName);
  }

  function reflectState() {
    var button = document.getElementById("music-toggle");
    if (!button) return;
    button.classList.toggle("is-playing", playing);
    button.setAttribute("aria-pressed", String(playing));
    button.setAttribute("aria-label", playing ? "Pause birthday music" : "Play birthday music");
    setIcon(playing ? "music" : "music");
  }

  function ensureSynth() {
    if (ctx) return;
    var AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    ctx = new AudioContextClass();
    master = ctx.createGain();
    master.gain.value = volume * 0.55;
    master.connect(ctx.destination);
  }

  function scheduleNote(freq, start, duration) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.5, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  function scheduleLoop() {
    if (!ctx || ctx.state !== "running") return;
    var beat = 0.32;
    var at = ctx.currentTime + 0.06;
    melody.forEach(function (note) {
      scheduleNote(note[0], at, note[1] * beat * 0.92);
      at += note[1] * beat;
    });
    return at - ctx.currentTime + 0.4;
  }

  function stopSynth() {
    if (loopTimer !== null) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
    if (ctx && ctx.state === "running") ctx.suspend();
  }

  async function startSynth() {
    ensureSynth();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch (error) {}
    }
    var loopLength = scheduleLoop();
    if (!loopLength) return false;
    if (loopTimer !== null) clearInterval(loopTimer);
    loopTimer = setInterval(scheduleLoop, Math.ceil(loopLength * 1000));
    return true;
  }

  async function play() {
    if (playing) return true;

    if (audio && available && !failed) {
      try {
        await audio.play();
        playing = true;
        reflectState();
        return true;
      } catch (error) {
        if (error && error.name === "NotAllowedError") return false;
        failed = true;
      }
    }

    if (await startSynth()) {
      playing = true;
      reflectState();
      return true;
    }
    return false;
  }

  function pause() {
    if (audio && !audio.paused) audio.pause();
    stopSynth();
    playing = false;
    reflectState();
  }

  function toggle() {
    if (playing) {
      pause();
      return Promise.resolve(false);
    }
    return play();
  }

  function setVolume(value) {
    volume = Math.min(1, Math.max(0, Number(value) || 0));
    if (audio) audio.volume = volume;
    if (master) master.gain.value = volume * 0.55;
  }

  function init(config) {
    source = (config && config.media && config.media.audio) || "";
    audio = new Audio();
    audio.preload = "none";
    audio.loop = true;
    audio.volume = volume;
    if (source) audio.src = source;

    audio.addEventListener("canplay", function () { available = true; failed = false; });
    audio.addEventListener("loadeddata", function () { available = true; failed = false; });
    audio.addEventListener("error", function () {
      available = false;
      failed = true;
    });
    audio.load();

    var button = document.getElementById("music-toggle");
    var slider = document.getElementById("music-volume");
    if (button) button.addEventListener("click", function () { toggle(); });
    if (slider) {
      slider.value = String(volume);
      slider.addEventListener("input", function () { setVolume(slider.value); });
    }
    reflectState();
  }

  BD.music = {
    init: init,
    play: play,
    pause: pause,
    toggle: toggle,
    setVolume: setVolume,
    isPlaying: function () { return playing; }
  };
})();
