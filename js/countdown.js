/* Timezone-aware countdown. Everything is derived from the configured
 * calendar date in Asia/Kathmandu — never from the visitor's clock. */
window.BD = window.BD || {};

(function () {
  "use strict";

  function parseCalendarDate(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || "").trim());
    if (!match) return null;
    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);
    var probe = new Date(Date.UTC(year, month - 1, day));
    if (
      probe.getUTCFullYear() !== year ||
      probe.getUTCMonth() !== month - 1 ||
      probe.getUTCDate() !== day
    ) {
      return null;
    }
    return { year: year, month: month, day: day };
  }

  function partsInZone(utcMs, timeZone) {
    var formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    var parts = {};
    formatter.formatToParts(new Date(utcMs)).forEach(function (part) {
      if (part.type !== "literal") parts[part.type] = Number(part.value);
    });
    return parts;
  }

  function offsetAt(utcMs, timeZone) {
    var p = partsInZone(utcMs, timeZone);
    var asIfUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    return asIfUtc - Math.floor(utcMs / 1000) * 1000;
  }

  /* Convert "YYYY-MM-DD 00:00:00 in timeZone" into a real UTC instant.
   * The fixed-point loop lets Intl supply the offset for that exact date,
   * so no hard-coded UTC+05:45 is needed and DST rules are respected. */
  function zonedDateTimeToUtc(date, timeZone) {
    var desired = Date.UTC(date.year, date.month - 1, date.day, 0, 0, 0);
    var guess = desired;
    for (var i = 0; i < 6; i += 1) {
      var next = desired - offsetAt(guess, timeZone);
      if (next === guess) return guess;
      guess = next;
    }
    return guess;
  }

  function getTargetMs(config) {
    var date = parseCalendarDate(config && config.birthdayDate);
    if (!date) return null;
    var zone = (config && config.timeZone) || "Asia/Kathmandu";
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: zone }).format(new Date());
      return zonedDateTimeToUtc(date, zone);
    } catch (error) {
      return null;
    }
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function breakdown(ms) {
    var total = Math.max(0, Math.floor(ms / 1000));
    return {
      days: Math.floor(total / 86400),
      hours: Math.floor((total % 86400) / 3600),
      minutes: Math.floor((total % 3600) / 60),
      seconds: total % 60
    };
  }

  var timer = null;
  var lastRenderedSecond = -1;
  var revealFired = false;
  var visibilityHandler = null;

  function stop() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
    if (visibilityHandler !== null) {
      document.removeEventListener("visibilitychange", visibilityHandler);
      visibilityHandler = null;
    }
  }

  function start(config, handlers) {
    stop();
    revealFired = false;
    lastRenderedSecond = -1;

    var target = getTargetMs(config);
    if (target === null) {
      if (handlers && handlers.onError) handlers.onError("Invalid birthday date or timezone");
      return;
    }

    function tick() {
      var now = Date.now();
      var remaining = target - now;

      if (remaining <= 0) {
        if (!revealFired) {
          revealFired = true;
          stop();
          if (handlers && handlers.onReveal) handlers.onReveal(target);
        }
        return;
      }

      var t = breakdown(remaining);
      var wholeSecond = Math.floor(remaining / 1000);
      if (wholeSecond !== lastRenderedSecond) {
        lastRenderedSecond = wholeSecond;
        if (handlers && handlers.onTick) handlers.onTick(t, target);
      }
    }

    tick();
    if (!revealFired) {
      timer = setInterval(tick, 200);
      visibilityHandler = tick;
      document.addEventListener("visibilitychange", visibilityHandler);
    }
  }

  BD.countdown = {
    start: start,
    stop: stop,
    getTargetMs: getTargetMs,
    breakdown: breakdown,
    pad: pad
  };
})();
