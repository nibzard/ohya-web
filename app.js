(function () {
  "use strict";

  var root = document.documentElement;
  var live = document.querySelector(".sr-live");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var themeButton = document.querySelector(".theme-btn");
  // On narrow screens the theme switch lives in the menu.
  var themeChoices = Array.from(document.querySelectorAll("[data-set-theme]"));
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var theme = root.getAttribute("data-theme") === "dark" ? "dark" : "light";

  function storedTheme() {
    try {
      return localStorage.getItem("ohya-theme");
    } catch (e) {
      return null;
    }
  }

  function syncThemeColor() {
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      var dark = metas[i].getAttribute("content") === "#0d1117";
      metas[i].setAttribute("media", dark === (theme === "dark") ? "all" : "not all");
    }
  }

  function applyTheme(next, remember) {
    theme = next;
    root.setAttribute("data-theme", theme);
    if (remember) {
      try {
        localStorage.setItem("ohya-theme", theme);
      } catch (e) {}
    }
    syncThemeColor();
    themeButton.setAttribute("aria-label", theme === "dark" ? "Switch to the light theme" : "Switch to the dark theme");
    themeChoices.forEach(function (choice) {
      choice.setAttribute("aria-pressed", String(choice.dataset.setTheme === theme));
    });
  }

  themeButton.addEventListener("click", function () {
    applyTheme(theme === "dark" ? "light" : "dark", true);
  });
  themeChoices.forEach(function (choice) {
    choice.addEventListener("click", function () {
      applyTheme(choice.dataset.setTheme, true);
    });
  });

  function onMediaChange(event) {
    if (!storedTheme()) {
      applyTheme(event.matches ? "dark" : "light", false);
    }
  }

  if (media) {
    if (media.addEventListener) {
      media.addEventListener("change", onMediaChange);
    } else if (media.addListener) {
      media.addListener(onMediaChange);
    }
  }

  syncThemeColor();
  applyTheme(theme, false);

  function legacyCopy(text) {
    var area = document.createElement("textarea");
    var ok = false;
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    document.body.appendChild(area);
    area.select();
    try {
      ok = document.execCommand("copy");
    } catch (e) {}
    document.body.removeChild(area);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return legacyCopy(text) ? Promise.resolve() : Promise.reject(new Error("copy"));
  }

  function feedback(button, ok) {
    var text = button.getAttribute("data-copy-text");
    if (button.copyTimer) {
      clearTimeout(button.copyTimer);
    }
    if (ok) {
      button.setAttribute("data-copied", "");
      if (text) {
        button.textContent = "✓ Copied";
      }
      var icon = button.querySelector("use");
      if (icon) icon.setAttribute("href", "#i-check");
      live.textContent = "Copied " + button.getAttribute("data-copy-say") + " to the clipboard.";
    } else {
      live.textContent = "The copy failed. Select the text and copy it by hand.";
    }
    button.copyTimer = setTimeout(function () {
      button.removeAttribute("data-copied");
      if (icon) icon.setAttribute("href", "#i-copy");
      if (text) {
        button.textContent = text;
      }
    }, 1600);
  }

  function syncCopyButton(button, pane) {
    var text = pane.getAttribute("data-copy-text") || "Copy";
    button.setAttribute("data-copy", pane.getAttribute("data-copy") || pane.querySelector("pre").textContent.trim());
    button.setAttribute("data-copy-text", text);
    button.setAttribute("data-copy-say", pane.getAttribute("data-copy-say") || "the text");
    if (button.copyTimer) {
      clearTimeout(button.copyTimer);
      button.removeAttribute("data-copied");
    }
    button.textContent = text;
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("button[data-copy]");
    if (!button) {
      return;
    }
    copyText(button.getAttribute("data-copy")).then(
      function () {
        feedback(button, true);
      },
      function () {
        feedback(button, false);
      }
    );
  });

  function initTabs(box) {
    var tabs = box.querySelectorAll('[role="tab"]');
    var copyButton = box.querySelector(".btn");

    function paneOf(tab) {
      return document.getElementById(tab.getAttribute("aria-controls"));
    }

    function select(index, moveFocus) {
      var previous = box.querySelector('[aria-selected="true"]');
      var animate = !reduced.matches && box.animate && previous !== tabs[index];
      var from = animate && previous.getBoundingClientRect();
      var height = box.offsetHeight;
      for (var i = 0; i < tabs.length; i++) {
        var on = i === index;
        tabs[i].setAttribute("aria-selected", on ? "true" : "false");
        tabs[i].tabIndex = on ? 0 : -1;
        var panel = paneOf(tabs[i]);
        panel.hidden = !on;
        panel.classList.toggle("selected", Boolean(on && animate));
      }
      var video = box.querySelector("video");
      if (video && video.closest("[hidden]")) video.pause();
      if (animate) {
        var to = tabs[index].getBoundingClientRect();
        tabs[index].style.setProperty("--slide", (from.left - to.left) + "px");
        tabs[index].style.setProperty("--scale", from.width / to.width);
        var nextHeight = box.offsetHeight;
        if (height !== nextHeight) {
          box.animate([{ overflow: "clip", height: height + "px" }, { overflow: "clip", height: nextHeight + "px" }],
            { duration: 220, easing: "ease-out" });
        }
      }
      if (moveFocus) {
        tabs[index].focus();
      }
      if (copyButton) {
        syncCopyButton(copyButton, paneOf(tabs[index]));
      }
    }

    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener("click", function (event) {
        select(Array.prototype.indexOf.call(tabs, event.currentTarget), false);
      });
    }

    box.querySelector('[role="tablist"]').addEventListener("keydown", function (event) {
      var at = Array.prototype.indexOf.call(tabs, event.target);
      var next = at;
      if (event.key === "ArrowRight") {
        next = (at + 1) % tabs.length;
      } else if (event.key === "ArrowLeft") {
        next = (at - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = tabs.length - 1;
      } else {
        return;
      }
      event.preventDefault();
      select(next, true);
    });

    select(0, false);
  }

  var tabBoxes = document.querySelectorAll("[data-tabs]");
  for (var i = 0; i < tabBoxes.length; i++) {
    initTabs(tabBoxes[i]);
  }

  // When the install box is already on screen, point to it instead of scrolling the headline away.
  var setup = document.getElementById("setup");
  document.querySelectorAll('a[href="#setup"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var rect = setup.getBoundingClientRect();
      if (rect.top < 64 || rect.bottom > window.innerHeight) return;
      event.preventDefault();
      var box = setup.querySelector(".cta-box");
      box.classList.remove("flash");
      void box.offsetWidth;
      box.classList.add("flash");
      setup.querySelector(".cta-top .btn").focus({ preventScroll: true });
    });
  });

  var recording = document.getElementById("handoff");
  var chapters = Array.from(document.querySelectorAll(".chapters button"));
  chapters.forEach(function (chapter) {
    chapter.addEventListener("click", function () {
      document.getElementById("qtab-video").click();
      recording.currentTime = Number(chapter.dataset.start);
      recording.play().catch(function (error) {
        if (error.name !== "AbortError") live.textContent = "Select Play or read the excerpts.";
      });
      var rect = recording.getBoundingClientRect();
      if (rect.top < 64 || rect.bottom > window.innerHeight) {
        recording.scrollIntoView({ block: "center" });
      }
    });
  });
  recording.addEventListener("timeupdate", function () {
    var time = recording.currentTime;
    chapters.forEach(function (chapter, index) {
      var next = chapters[index + 1];
      if (time >= Number(chapter.dataset.start) && time < (next ? Number(next.dataset.start) : 36)) {
        chapter.setAttribute("aria-current", "time");
      } else {
        chapter.removeAttribute("aria-current");
      }
    });
  });

  var waitlist = document.getElementById("waitlist");
  var email = waitlist.elements.email;
  var status = waitlist.querySelector('[role="status"]');

  email.addEventListener("input", function () {
    status.textContent = "";
  });

  waitlist.addEventListener("submit", async function (event) {
    event.preventDefault();
    var button = waitlist.querySelector("button");
    if (button.disabled) return;
    button.disabled = true;
    email.readOnly = true;
    status.textContent = "Joining…";
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 12000);
    try {
      var response = await fetch(waitlist.action, {
        method: "POST",
        body: new URLSearchParams({ email: email.value.trim() }),
        signal: controller.signal
      });
      if (response.status === 400) {
        status.textContent = "Check your email address and try again.";
        return;
      }
      if (!response.ok || (await response.json()).joined !== true) throw new Error();
      waitlist.reset();
      status.textContent = "You’re on the waitlist. We’ll email you at launch.";
    } catch (error) {
      status.textContent = "We couldn’t confirm your signup. Try again in a moment.";
    } finally {
      clearTimeout(timer);
      button.disabled = false;
      email.readOnly = false;
    }
  });

  var menu = document.querySelector(".menu-toggle");
  var header = document.querySelector(".site-head");
  var sheet = document.getElementById("site-menu");

  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    header.classList.toggle("menu-open", open);
    document.documentElement.classList.toggle("menu-lock", open);
  }

  function closeMenu() {
    setMenu(false);
  }

  document.addEventListener("click", function (event) {
    if (menu.contains(event.target)) {
      setMenu(menu.getAttribute("aria-expanded") !== "true");
    } else if (!sheet.contains(event.target) || event.target.closest("a")) {
      // Keep the menu open while the reader switches the theme in it.
      closeMenu();
    }
  });

  header.addEventListener("focusout", function (event) {
    if (!header.contains(event.relatedTarget)) closeMenu();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menu.focus();
    }
  });

  // Keep the content visible by default. Only animate on first entry.
  var chat = document.querySelector(".chat");
  var replay = chat.querySelector(".replay");
  replay.hidden = false;
  replay.addEventListener("click", function () {
    chat.classList.remove("entered");
    void chat.offsetWidth;
    chat.classList.add("entered");
    var canvas = chat.querySelector("canvas");
    if (canvas && canvas.motionRestart) canvas.motionRestart();
  });

  // Every route runs from its device to the shared hub.
  var map = document.querySelector(".network-map");
  var devices = map.querySelectorAll(".endpoints button");
  var routes = map.querySelectorAll(".routes path");
  var pulses = Array.from(routes, function (route) {
    var pulse = route.cloneNode();
    pulse.classList.add("pulse");
    route.parentNode.appendChild(pulse);
    return pulse;
  });

  function selectDevice(index) {
    var source = Number(devices[index].dataset.source);
    devices.forEach(function (device, i) {
      device.setAttribute("aria-pressed", String(i === index));
      [routes[i], pulses[i]].forEach(function (path) {
        path.classList.toggle("from", i === source);
        path.classList.toggle("to", i === index);
      });
    });
    map.querySelector(".handoff-result").textContent = devices[index].dataset.result;
  }
  devices.forEach(function (device, index) {
    device.disabled = false;
    device.addEventListener("click", function () {
      map.classList.remove("entered");
      selectDevice(index);
      void map.offsetWidth;
      map.classList.add("entered");
      var braid = map.querySelector("canvas");
      if (braid && braid.motionRestart) braid.motionRestart();
    });
  });
  selectDevice(2);

  if ("IntersectionObserver" in window && !reduced.matches) {
    var entrances = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("entered");
        entrances.unobserve(entry.target);
      });
    }, { threshold: 0.1 });
    document.querySelectorAll(".chat, #ask .tabs-panel, .stages, .output-saving, .network-map")
      .forEach(function (element) { entrances.observe(element); });
  }

  var links = Array.from(header.querySelectorAll("nav a"));
  var sections = links.map(function (link) {
    return document.getElementById(link.hash.slice(1));
  });
  var currentLink = null;
  function updateHeader() {
    var active = sections.findIndex(function (section) {
      var rect = section.getBoundingClientRect();
      return rect.top <= 110 && rect.bottom > 110;
    });
    header.classList.toggle("scrolled", window.scrollY > 40);
    if (links[active] === currentLink) return;
    if (currentLink) currentLink.removeAttribute("aria-current");
    currentLink = links[active];
    if (currentLink) currentLink.setAttribute("aria-current", "location");
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", updateHeader);
  document.addEventListener("toggle", updateHeader, true);
})();
