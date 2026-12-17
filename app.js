(function () {
  "use strict";

  var root = document.documentElement;
  var live = document.querySelector(".sr-live");
  var themeButton = document.querySelector(".theme-btn");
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
  }

  themeButton.addEventListener("click", function () {
    applyTheme(theme === "dark" ? "light" : "dark", true);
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
        button.textContent = "Copied";
      }
      live.textContent = "Copied " + button.getAttribute("data-copy-say") + " to the clipboard.";
    } else {
      live.textContent = "The copy failed. Select the text and copy it by hand.";
    }
    button.copyTimer = setTimeout(function () {
      button.removeAttribute("data-copied");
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
      for (var i = 0; i < tabs.length; i++) {
        var on = i === index;
        tabs[i].setAttribute("aria-selected", on ? "true" : "false");
        tabs[i].tabIndex = on ? 0 : -1;
        paneOf(tabs[i]).hidden = !on;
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
})();
