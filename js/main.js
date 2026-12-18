/* Wires the data files, countdown, reveal, letter, scrapbook and UI. */
(function () {
  "use strict";

  var config = window.BD_CONFIG || {};
  var letter = window.BD_LETTER || {};
  var memories = Array.isArray(window.BD_MEMORIES) ? window.BD_MEMORIES : [];
  var reasons = Array.isArray(window.BD_REASONS) ? window.BD_REASONS : [];

  var revealed = false;
  var previousFocus = null;

  function byId(id) { return document.getElementById(id); }

  function setText(id, value) {
    var element = byId(id);
    if (element && value != null) element.textContent = value;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function placeholderImage(label) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">' +
      '<rect width="640" height="480" fill="#F8DDE3"/>' +
      '<path d="M0 0h640v480H0z" fill="none" stroke="#E8A7B5" stroke-width="24" stroke-dasharray="24 24" opacity="0.35"/>' +
      '<text x="320" y="230" text-anchor="middle" font-family="serif" font-size="120" fill="#A52D48">&#9829;</text>' +
      '<text x="320" y="300" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#76534B">' + escapeHtml(label) + '</text>' +
      '<text x="320" y="340" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#76534B">put your photo here</text>' +
      '</svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function guardImage(image, label) {
    if (!image) return;
    image.addEventListener("error", function () {
      image.onerror = null;
      image.src = placeholderImage(label);
    });
  }

  function applyConfig() {
    var m = config.messages || {};
    document.title = "a little world made just for " + (config.boyfriendName || "you") + " ♥";
    document.querySelectorAll("[data-name]").forEach(function (element) {
      element.textContent = config.boyfriendName || "you";
    });

    setText("home-teaser", m.teaser);
    setText("home-heading", m.heading);
    setText("home-subtitle", m.subtitle);
    setText("home-unlock", m.unlockNote);
    setText("reveal-shout", m.revealShout);
    setText("reveal-heading", m.revealHeading);
    setText("reveal-sub", m.revealSub);
    setText("final-one", m.finalOne);
    setText("final-two", m.finalTwo);
    setText("final-sign", m.finalSign);
    setText("final-signature", m.signature);
    setText("our-start", m.ourStart);
  }

  function buildLetter() {
    setText("letter-salutation", letter.salutation);
    setText("letter-closing", letter.closing);
    setText("letter-signature", letter.signature);

    var container = byId("letter-paragraphs");
    if (!container) return;
    (letter.paragraphs || []).forEach(function (paragraph) {
      var element = document.createElement("p");
      element.textContent = paragraph;
      container.appendChild(element);
    });
  }

  var rotations = [-3, 2.5, -1.5, 3, -2.5, 1.5];

  function buildScrapbook() {
    var grid = byId("scrapbook");
    if (!grid) return;

    memories.forEach(function (memory, index) {
      var card = document.createElement("article");
      card.className = "polaroid tone-" + (memory.tone || "pink");
      card.style.setProperty("--rot", (rotations[index % rotations.length]) + "deg");

      var tape = document.createElement("div");
      tape.className = "tape";
      card.appendChild(tape);

      var button = document.createElement("button");
      button.type = "button";
      button.className = "photo-button";
      button.setAttribute("data-index", String(index));
      button.setAttribute("aria-label", "Enlarge photo " + (index + 1));

      var image = document.createElement("img");
      image.src = memory.src || "";
      image.alt = memory.alt || "A memory of us";
      image.loading = "lazy";
      image.decoding = "async";
      guardImage(image, "photo " + (index + 1));
      button.appendChild(image);
      card.appendChild(button);

      var caption = document.createElement("p");
      caption.className = "polaroid-caption";
      caption.textContent = memory.caption || "";
      card.appendChild(caption);

      if (memory.date) {
        var date = document.createElement("span");
        date.className = "photo-date";
        date.textContent = memory.date;
        card.appendChild(date);
      }
      grid.appendChild(card);
    });

    var finalIndex = window.BD_FINAL_PHOTO_INDEX;
    if (!Number.isInteger(finalIndex) || finalIndex < 0 || finalIndex >= memories.length) {
      finalIndex = memories.length ? memories.length - 1 : 0;
    }
    var finalPhoto = memories[finalIndex] || {};
    var finalImage = byId("final-image");
    if (finalImage) {
      finalImage.src = finalPhoto.src || "";
      finalImage.alt = finalPhoto.alt || "A favourite photo of us";
      finalImage.loading = "lazy";
      guardImage(finalImage, "our favourite");
    }
  }

  function buildReasons() {
    var grid = byId("reasons-grid");
    if (!grid) return;

    reasons.forEach(function (reason, index) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "reason-card";
      card.setAttribute("aria-pressed", "false");
      card.setAttribute("aria-label", "Reason " + (index + 1) + ": reveal by tapping");
      card.innerHTML =
        '<span class="reason-inner">' +
          '<span class="reason-face reason-front">' +
            '<svg><use href="#ic-' + escapeHtml(reason.icon || "heart") + '"></use></svg>' +
            '<span>tap me ♥</span>' +
          '</span>' +
          '<span class="reason-face reason-back">' + escapeHtml(reason.text || "") + '</span>' +
        '</span>';
      card.addEventListener("click", function () {
        var flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", String(flipped));
      });
      grid.appendChild(card);
    });
  }

  function setActiveNav(id) {
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-nav") === id);
    });
  }

  function revealBirthday(instant) {
    if (revealed) return;
    revealed = true;
    window.BD.countdown.stop();

    var finish = function () {
      byId("home").hidden = true;
      ["surprise", "video", "letter", "memories"].forEach(function (id) {
        var section = byId(id);
        if (section) section.hidden = false;
      });
      byId("retro-nav").hidden = false;
      byId("music-dock").hidden = false;
      setActiveNav("surprise");
      window.scrollTo({ top: 0, behavior: "auto" });
      window.BD.animations.replay();

      window.BD.music.play().then(function (started) {
        byId("music-hint").hidden = !!started;
      });
    };

    if (instant) {
      finish();
      return;
    }

    var clock = byId("countdown");
    if (clock) clock.classList.add("is-leaving");
    setTimeout(finish, 520);
  }

  function wireCountdown() {
    var target = window.BD.countdown.getTargetMs(config);

    if (target === null) {
      setText("cd-days", "--");
      setText("cd-hours", "--");
      setText("cd-minutes", "--");
      setText("cd-seconds", "--");
      setText("home-unlock", "Please check the birthday date in data/config.js");
      return;
    }

    if (Date.now() >= target) {
      revealBirthday(true);
      return;
    }

    window.BD.countdown.start(config, {
      onTick: function (time) {
        setText("cd-days", window.BD.countdown.pad(time.days));
        setText("cd-hours", window.BD.countdown.pad(time.hours));
        setText("cd-minutes", window.BD.countdown.pad(time.minutes));
        setText("cd-seconds", window.BD.countdown.pad(time.seconds));
      },
      onReveal: function () { revealBirthday(false); }
    });
  }

  function wireRevealButtons() {
    var preview = byId("preview-btn");
    if (preview && config.previewEnabled) {
      preview.hidden = false;
      preview.addEventListener("click", function () { revealBirthday(true); });
    }

    var excited = byId("excited-btn");
    var excitedMessage = byId("excited-msg");
    if (excited) {
      excited.addEventListener("click", function () {
        excitedMessage.textContent = (config.messages && config.messages.excitedResponse) || "hehe, you'll have to wait a little longer <3";
        excitedMessage.hidden = false;
      });
    }

    var open = byId("open-present");
    if (open) {
      open.addEventListener("click", function () {
        window.BD.music.play().then(function (started) {
          byId("music-hint").hidden = !!started;
        });
        var videoSection = byId("video");
        if (videoSection) videoSection.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    var replay = byId("replay-btn");
    if (replay) {
      replay.addEventListener("click", function () {
        var surprise = byId("surprise");
        if (surprise) surprise.scrollIntoView({ behavior: "smooth", block: "start" });
        window.BD.animations.replay();
      });
    }
  }

  function wireLetter() {
    var envelope = byId("envelope");
    var sheet = byId("letter-sheet");
    var hint = byId("envelope-hint");
    if (!envelope || !sheet) return;

    envelope.addEventListener("click", function () {
      if (envelope.classList.contains("is-open")) return;
      envelope.classList.add("is-open");
      envelope.setAttribute("aria-expanded", "true");
      hint.hidden = true;
      sheet.hidden = false;

      var lines = sheet.querySelectorAll(".letter-salutation, .letter-paragraphs p, .letter-closing, .letter-signature");
      lines.forEach(function (line, index) {
        line.classList.add("reveal-line");
        line.style.setProperty("--delay", (0.2 + index * 0.45).toFixed(2) + "s");
      });

      var stage = envelope.parentNode;
      var sparks = document.createElement("div");
      sparks.className = "letter-sparks";
      stage.appendChild(sparks);
      if (window.BD.animations) window.BD.animations.floatingHearts(sparks);
    });
  }

  function wireLightbox() {
    var lightbox = byId("lightbox");
    var image = byId("lightbox-image");
    var caption = byId("lightbox-caption");
    var close = byId("lightbox-close");
    if (!lightbox || !image || !close) return;

    function open(index) {
      var memory = memories[index] || {};
      previousFocus = document.activeElement;
      image.src = memory.src || "";
      image.alt = memory.alt || "A memory of us";
      guardImage(image, "photo " + (index + 1));
      caption.textContent = [memory.caption, memory.date].filter(Boolean).join("  ·  ");
      lightbox.hidden = false;
      document.body.classList.add("lightbox-open");
      close.focus();
    }

    function closeBox() {
      lightbox.hidden = true;
      document.body.classList.remove("lightbox-open");
      if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
    }

    byId("scrapbook").addEventListener("click", function (event) {
      var button = event.target.closest(".photo-button");
      if (button) open(Number(button.getAttribute("data-index")));
    });

    close.addEventListener("click", closeBox);
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeBox();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !lightbox.hidden) closeBox();
    });
  }

  function wireNavigation() {
    if (!("IntersectionObserver" in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveNav(entry.target.id);
      });
    }, { rootMargin: "-32% 0px -58% 0px", threshold: 0 });

    ["surprise", "video", "letter", "memories"].forEach(function (id) {
      var section = byId(id);
      if (section) observer.observe(section);
    });
  }

  function init() {
    applyConfig();
    buildLetter();
    buildScrapbook();
    buildReasons();
    window.BD.music.init(config);
    window.BD.animations.initVideo(config);
    wireCountdown();
    wireRevealButtons();
    wireLetter();
    wireLightbox();
    wireNavigation();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
