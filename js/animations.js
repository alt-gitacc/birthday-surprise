/* Celebration particles, reveal replay, and the vintage video player. */
window.BD = window.BD || {};

(function () {
  "use strict";

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  function spawnConfetti(container) {
    if (!container || reduced) return;
    container.innerHTML = "";
    var colours = ["#E8A7B5", "#A52D48", "#DCD0EB", "#FFF4E5", "#76534B", "#F8DDE3"];
    for (var i = 0; i < 52; i += 1) {
      var piece = document.createElement("i");
      piece.className = "confetti" + (i % 4 === 0 ? " round" : "");
      piece.style.setProperty("--x", random(0, 100).toFixed(1) + "%");
      piece.style.setProperty("--d", random(4.5, 9).toFixed(2) + "s");
      piece.style.setProperty("--delay", random(0, 3).toFixed(2) + "s");
      piece.style.setProperty("--c", colours[i % colours.length]);
      container.appendChild(piece);
    }
  }

  function spawnFloating(container) {
    if (!container || reduced) return;
    container.innerHTML = "";
    var icons = ["ic-heart", "ic-star", "ic-sparkle", "ic-flower"];
    var colours = ["#A52D48", "#E8A7B5", "#DCD0EB", "#76534B"];
    for (var i = 0; i < 16; i += 1) {
      var holder = document.createElement("span");
      holder.className = "floating-icon";
      holder.style.setProperty("--x", random(2, 96).toFixed(1) + "%");
      holder.style.setProperty("--d", random(7, 13).toFixed(2) + "s");
      holder.style.setProperty("--delay", random(0, 4).toFixed(2) + "s");
      holder.style.setProperty("--s", random(13, 26).toFixed(0) + "px");
      holder.style.setProperty("--c", colours[i % colours.length]);
      holder.innerHTML = '<svg><use href="#' + icons[i % icons.length] + '"></use></svg>';
      container.appendChild(holder);
    }
  }

  function restartAnimation(element) {
    if (!element) return;
    element.style.animation = "none";
    void element.offsetWidth;
    element.style.animation = "";
  }

  function replayReveal() {
    var selectors = [".cake-wrap", ".reveal-shout", ".reveal-heading", ".reveal-sub", ".announce-window"];
    selectors.forEach(function (selector) {
      restartAnimation(document.querySelector(selector));
    });
    spawnConfetti(document.getElementById("confetti-layer"));
    spawnFloating(document.getElementById("float-layer"));
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) seconds = 0;
    var minutes = Math.floor(seconds / 60);
    var rest = Math.floor(seconds % 60);
    return minutes + ":" + String(rest).padStart(2, "0");
  }

  function setVideoIcon(button, name) {
    var use = button && button.querySelector("use");
    if (use) use.setAttribute("href", "#ic-" + name);
  }

  function initVideo(config) {
    var video = document.getElementById("birthday-video");
    if (!video) return;

    var placeholder = document.getElementById("video-placeholder");
    var bigPlay = document.getElementById("video-big-play");
    var toggle = document.getElementById("video-toggle");
    var replay = document.getElementById("video-replay");
    var progress = document.getElementById("video-progress");
    var timeLabel = document.getElementById("video-time");
    var controls = [toggle, replay, progress, bigPlay];
    var source = config && config.media && config.media.video;
    var player = video.closest(".player");
    var screen = video.closest(".player-screen");

    video.muted = false;
    video.volume = 1;

    function applyShape() {
      if (!video.videoWidth || !video.videoHeight) return;
      var portrait = video.videoHeight > video.videoWidth;
      if (player) player.classList.toggle("is-portrait", portrait);
      if (screen) {
        screen.classList.toggle("is-portrait", portrait);
        screen.style.aspectRatio = video.videoWidth + " / " + video.videoHeight;
      }
    }

    function missing() {
      if (placeholder) placeholder.hidden = false;
      if (bigPlay) bigPlay.hidden = true;
      controls.forEach(function (element) {
        if (element) element.disabled = true;
      });
      if (timeLabel) {
        timeLabel.textContent = "no video yet";
        timeLabel.classList.add("no-video");
      }
    }

    function ready() {
      if (placeholder) placeholder.hidden = true;
      if (bigPlay) bigPlay.hidden = false;
      controls.forEach(function (element) {
        if (element) element.disabled = false;
      });
    }

    video.addEventListener("error", missing);
    video.addEventListener("stalled", function () {
      if (!video.readyState) missing();
    });
    video.addEventListener("loadedmetadata", applyShape);
    video.addEventListener("loadeddata", function () {
      applyShape();
      ready();
    });
    video.addEventListener("play", function () {
      if (bigPlay) bigPlay.hidden = true;
      setVideoIcon(toggle, "pause");
      if (toggle) toggle.setAttribute("aria-label", "Pause");
    });
    video.addEventListener("pause", function () {
      if (bigPlay && video.currentTime < video.duration - 0.1) bigPlay.hidden = false;
      setVideoIcon(toggle, "play");
      if (toggle) toggle.setAttribute("aria-label", "Play");
    });
    video.addEventListener("ended", function () {
      if (bigPlay) bigPlay.hidden = false;
      setVideoIcon(toggle, "replay");
      if (toggle) toggle.setAttribute("aria-label", "Replay");
    });
    video.addEventListener("timeupdate", function () {
      if (video.duration) {
        var value = (video.currentTime / video.duration) * 100;
        if (progress) progress.value = String(value);
      }
      if (timeLabel) {
        timeLabel.classList.remove("no-video");
        timeLabel.textContent = formatTime(video.currentTime) + " / " + formatTime(video.duration);
      }
    });

    function playVideo() {
      var attempt = video.play();
      if (attempt && typeof attempt.catch === "function") {
        attempt.catch(function () {
          if (bigPlay) bigPlay.hidden = false;
        });
      }
    }

    if (bigPlay) bigPlay.addEventListener("click", playVideo);
    if (toggle) {
      toggle.addEventListener("click", function () {
        if (video.paused) playVideo();
        else video.pause();
      });
    }
    if (replay) {
      replay.addEventListener("click", function () {
        video.currentTime = 0;
        playVideo();
      });
    }
    if (progress) {
      progress.addEventListener("input", function () {
        if (video.duration) video.currentTime = (Number(progress.value) / 100) * video.duration;
      });
    }

    if (source) {
      video.src = source;
      video.load();
    } else {
      missing();
    }
  }

  BD.animations = {
    confetti: spawnConfetti,
    floatingHearts: spawnFloating,
    replay: replayReveal,
    initVideo: initVideo
  };
})();
