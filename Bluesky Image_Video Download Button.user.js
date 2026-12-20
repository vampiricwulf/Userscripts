// ==UserScript==
// @name         Bluesky Image/Video Download Button
// @namespace    KanashiiWolf
// @homepageURL  https://wulf.nekoweb.org
// @homepage     https://wulf.nekoweb.org
// @match        https://bsky.app/*
// @compatible   firefox
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @grant        GM_info
// @grant        GM_addStyle
// @grant        GM_addValueChangeListener
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @connect      bsky.social
// @connect      bsky.network
// @connect      bsky.app
// @connect      plc.directory
// @connect      *
// @version      2.6.16
// @author       KanashiiWolf, the-nelsonator, coredumperror
// @description  Adds a download button to Bluesky images and videos.
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MTIiIGhlaWdodD0iNTEyIiB2aWV3Qm94PSIwIDAgNTEyIDUxMiI+CiAgPCEtLSBCbHVlc2t5J3MgYnV0dGVyZmx5ICh0aGUgb2ZmaWNpYWwgbG9nbyBwYXRoLCA1Njh4NTAxKSBvbiB0aGUgYnJhbmQKICAgICAgIGJsdWUgdGlsZSwgd2l0aCB0aGUgc2NyaXB0J3MgZG93bmxvYWQgZ2x5cGggYXMgYSBiYWRnZSAtLT4KICA8cmVjdCB3aWR0aD0iNTEyIiBoZWlnaHQ9IjUxMiIgcng9IjExMiIgZmlsbD0iIzExODVmZSIvPgogIDxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDc2IDk3KSBzY2FsZSgwLjYzNCkiIGZpbGw9IiNmZmZmZmYiIGQ9Ik0xMjMuMTIxIDMzLjY2NEMxODguMjQxIDgyLjU1MyAyNTguMjgxIDE4MS42OCAyODQgMjM0Ljg3M2MyNS43MTktNTMuMTkyIDk1Ljc1OS0xNTIuMzIgMTYwLjg3OS0yMDEuMjFDNDkxLjg2Ni0xLjYxMSA1NjgtMjguOTA2IDU2OCA1Ny45NDdjMCAxNy4zNDYtOS45NDUgMTQ1LjcxMy0xNS43NzggMTY2LjU1NS0yMC4yNzUgNzIuNDUzLTk0LjE1NSA5MC45MzMtMTU5Ljg3NSA3OS43NDhDNTA3LjIyMiAzMjMuOCA1MzYuNDQ0IDM4OC41NiA0NzMuMzMzIDQ1My4zMmMtMTE5Ljg2IDEyMi45OTItMTcyLjI3Mi0zMC44NTktMTg1LjcwMi03MC4yODEtMi40NjItNy4yMjctMy42MTQtMTAuNjA4LTMuNjMxLTcuNzMzLS4wMTctMi44NzUtMS4xNjkuNTA2LTMuNjMxIDcuNzMzLTEzLjQzIDM5LjQyMi02NS44NDIgMTkzLjI3My0xODUuNzAyIDcwLjI4MS02My4xMTEtNjQuNzYtMzMuODktMTI5LjUyIDgwLjk4Ni0xNDkuMDctNjUuNzIgMTEuMTg1LTEzOS42LTcuMjk1LTE1OS44NzUtNzkuNzQ4QzkuOTQ1IDIwMy42NTkgMCA3NS4yOTEgMCA1Ny45NDYgMC0yOC45MDYgNzYuMTM1LTEuNjEyIDEyMy4xMjEgMzMuNjY0WiIvPgogIDxjaXJjbGUgY3g9IjM5MiIgY3k9IjM5MiIgcj0iMTEyIiBmaWxsPSIjMTE4NWZlIi8+CiAgPGNpcmNsZSBjeD0iMzkyIiBjeT0iMzkyIiByPSI5NiIgZmlsbD0iI2ZmZmZmZiIvPgogIDxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDMzMiAzMzIpIHNjYWxlKDUpIiBmaWxsPSIjMTE4NWZlIiBkPSJNMTIgMTZsNS43LTUuNy0xLjQxLTEuNDJMMTMgMTIuMThWMi41OWgtMnY5LjU5bC0zLjMtMy4zLTEuNDEgMS40MkwxMiAxNnpNMjEgMTVsLS4wMiAzLjUxYzAgMS4zOC0xLjEyIDIuNDktMi41IDIuNDlINS41QzQuMTEgMjEgMyAxOS44OCAzIDE4LjVWMTVoMnYzLjVjMCAuMjguMjIuNS41LjVoMTIuOThjLjI4IDAgLjUtLjIyLjUtLjVMMTkgMTVoMnoiLz4KPC9zdmc+Cg==
// @license      MIT
// @require      https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js#sha256=acc7e41455a80765b5fd9c7ee1b8078a6d160bbbca455aeae854de65c947d59e
// @downloadURL  https://update.greasyfork.org/scripts/513021/Bluesky%20ImageVideo%20Download%20Button.user.js
// @updateURL    https://update.greasyfork.org/scripts/513021/Bluesky%20ImageVideo%20Download%20Button.meta.js
// ==/UserScript==

(function () {
  "use strict";

  // ========================================================================
  // 1. CONFIGURATION
  // ========================================================================

  const CONFIG = {
    // Template for naming downloaded files
    defaultTemplate: "@<%username>-bsky-<%post_id>-<%img_num>",

    // Regex to extract the post ID from a standard Bluesky URL
    postUrlRegex: /\/profile\/[^/]+\/post\/[A-Za-z0-9]+/,

    // DOM Selectors used to find specific elements on the page
    selectors: {
      images: 'img[src^="https://cdn.bsky.app/img/feed_thumbnail"], img[src^="https://cdn.bsky.app/img/feed_fullsize"]', // Feed images + expanded lightbox images
      videos: 'video[poster^="https://video.bsky.app/watch"]', // Target feed videos
      settings: 'nav a[href="/settings"]', // The sidebar's Settings item — the script's "Downloads" item goes right after it
      bookmark: '[data-testid="postBookmarkBtn"]', // Target bookmark button to place "Download All" next to

      // Containers that hold a post link (Feed, Thread, Search results)
      // Feed items are div[role="link"] with data-testid="feedItem-by-*" — covered by the role selector.
      // Thread items use data-testid without role="link", so they need a separate selector.
      postItem:
        '[data-testid^="postThreadItem-by-"], div[role="link"]',

      // Container for quoted posts (requires specific handling)
      quotePost: '[aria-label^="Post by"]',
    },
    // SVG paths for UI icons
    iconPath:
      "M925.248 356.928l-258.176-258.176a64 64 0 0 0-45.248-18.752H144a64 64 0 0 0-64 64v736a64 64 0 0 0 64 64h736a64 64 0 0 0 64-64V402.176a64 64 0 0 0-18.752-45.248zM288 144h192V256H288V144z m448 736H288V736h448v144z m144 0H800V704a32 32 0 0 0-32-32H256a32 32 0 0 0-32 32v176H144v-736H224V288a32 32 0 0 0 32 32h256a32 32 0 0 0 32-32V144h77.824l258.176 258.176V880z",
    checkPath: "M433 817L133 517l90-90 210 210L821 249l90 90z", // Simple checkmark for success state

    // MIME type to file extension map
    mimeToExt: {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/gif": "gif",
      "image/webp": "webp",
      "image/svg+xml": "svg",
      "video/mp4": "mp4",
      "video/webm": "webm",
      "video/ogg": "ogv",
    },
  };

  // Pre-computed combined selector for images and videos
  const MEDIA_SELECTOR = `${CONFIG.selectors.images}, ${CONFIG.selectors.videos}`;

  // Shared regex for sanitizing filenames (used in multiple functions)
  const SANITIZE_REGEX = /[/\\?%*:|"<>]/g;

  // The template tags that hold a time (epoch ms) and so accept a date
  // format, and the format's tokens (formatDate) — the X script's set
  const TIME_TAGS = new Set(["post_time", "timestamp"]);
  const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  const RE_DATE_TOKENS = /(YY(YY)?|MMM?|DD|hh|mm|ss|h2|ap)/g;

  // Pre-computed SVG icon markup (avoids string interpolation per button)
  const SVG_ICON = `<svg viewBox="0 0 1024 1024"><path d="${CONFIG.iconPath}"></path></svg>`;
  const SVG_CHECK = `<svg viewBox="0 0 1024 1024"><path d="${CONFIG.checkPath}"></path></svg>`;
  // Glyphs for the sidebar item and its menu, on Bluesky's 24-unit grid at
  // its 2-unit stroke weight. The gear is Bluesky's own Settings icon path
  const NAV_STROKE = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const NAV_ICON = `<svg ${NAV_STROKE}><path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>`;
  const NAV_MENU_ICONS = {
    settings: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.1 2a1 1 0 0 0-.832.445L8.851 4.57 6.6 4.05a1 1 0 0 0-.932.268l-1.35 1.35a1 1 0 0 0-.267.932l.52 2.251-2.126 1.417A1 1 0 0 0 2 11.1v1.8a1 1 0 0 0 .445.832l2.125 1.417-.52 2.251a1 1 0 0 0 .268.932l1.35 1.35a1 1 0 0 0 .932.267l2.251-.52 1.417 2.126A1 1 0 0 0 11.1 22h1.8a1 1 0 0 0 .832-.445l1.417-2.125 2.251.52a1 1 0 0 0 .932-.268l1.35-1.35a1 1 0 0 0 .267-.932l-.52-2.251 2.126-1.417A1 1 0 0 0 22 12.9v-1.8a1 1 0 0 0-.445-.832L19.43 8.851l.52-2.251a1 1 0 0 0-.268-.932l-1.35-1.35a1 1 0 0 0-.932-.267l-2.251.52-1.417-2.126A1 1 0 0 0 12.9 2h-1.8Zm-.968 4.255L11.635 4h.73l1.503 2.255a1 1 0 0 0 1.057.42l2.385-.551.566.566-.55 2.385a1 1 0 0 0 .42 1.057L20 11.635v.73l-2.255 1.503a1 1 0 0 0-.42 1.057l.551 2.385-.566.566-2.385-.55a1 1 0 0 0-1.057.42L12.365 20h-.73l-1.503-2.255a1 1 0 0 0-1.057-.42l-2.385.551-.566-.566.55-2.385a1 1 0 0 0-.42-1.057L4 12.365v-.73l2.255-1.503a1 1 0 0 0 .42-1.057L6.123 6.69l.566-.566 2.385.55a1 1 0 0 0 1.057-.42ZM8 12a4 4 0 1 1 8 0 4 4 0 0 1-8 0Zm4-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/></svg>',
    history: `<svg ${NAV_STROKE}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 3.5"/></svg>`,
  };
  // The drop-to-open button's states, as the wrapper's classes ("idle" is
  // none of them), and its glyphs, drawn in an svg with NAV_STROKE: idle (a
  // picture with a magnifier), reading (a ring spinner), found (a check) and
  // failed (a cross); the CSS shows the state's group. Up here, not with the
  // button's code, because the startup ensureDropButton runs before the
  // rest of the script has
  const DROP_STATES = ["armed", "over", "reading", "found", "failed"];
  const DROP_SVG = '<g class="idle"><path d="M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6"/><path d="M4 16.5l4.5-4.5 3 3"/><circle cx="9" cy="8.5" r="1.4"/><circle cx="16.5" cy="14.5" r="3.6"/><path d="M19.2 17.2L21.5 19.5"/></g>' +
    '<g class="reading"><circle cx="12" cy="12" r="8" opacity=".25"/><path d="M12 4a8 8 0 0 1 8 8"/></g>' +
    '<g class="found"><path d="M5 12.5l4.5 4.5L19 7.5"/></g>' +
    '<g class="failed"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></g>';
  const SVG_FAIL = '<svg viewBox="0 0 1024 1024"><path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm165.4 618.2l-66-.3L512 563.4l-99.3 118.4-66.1.3c-4.4 0-8-3.5-8-8 0-1.9.7-3.7 1.9-5.2l130.1-155L340.5 359a8.32 8.32 0 0 1-1.9-5.2c0-4.4 3.6-8 8-8l66.1.3L512 464.6l99.3-118.4 66-.3c4.4 0 8 3.5 8 8 0 1.9-.7 3.7-1.9 5.2L553.5 514l130 155c1.2 1.5 1.9 3.3 1.9 5.2 0 4.4-3.6 8-8 8z"></path></svg>';

  // In-memory tracking for processed elements (avoids DOM attribute reads/writes)
  const processedMedia = new WeakSet();
  const processedBookmarks = new WeakSet();

  // Per-scan-batch memo of getValidMedia results, keyed by post container.
  // Reset at the start of every observer drain; only used on the injection path
  // (click handlers re-derive from the live DOM).
  let mediaScanCache = new WeakMap();

  // The script's sidebar item once injected (re-checked in case the sidebar
  // re-mounts), and the closer for its menu while that is open
  let navButtonRef = null;
  let navMenuClose = null;

  // The drop-to-open button (setting `drop_to_open`, see ensureDropButton):
  // its wrapper once made (kept while the setting is off, so one is made per
  // page), the sidebar's Settings link it shows while present (only its
  // presence counts: media queries place the button, see ensureDropButton),
  // whether the window listeners are wired, whether a lookup is running, and
  // the timer that puts its message away
  let dropRef = null;
  let dropAnchor = null;
  let dropWired = false;
  let dropBusy = false;
  let dropTimer = 0;

  // In-memory cache for API responses (avoids redundant network requests per session)
  const apiCache = new Map();

  // Buttons whose download failed, in failure order. Retry design — this
  // script re-CLICKS the failed buttons rather than replaying the underlying
  // fetches: a click here is one media item (or one "Download All" post), so
  // re-clicking repeats almost exactly what failed and reuses the whole
  // pipeline for free. Trade-off: re-clicking a "Download All" button also
  // re-fetches that post's items that already succeeded, unless the
  // skip-already-downloaded setting is on. The registry holds element refs
  // (not a `.failed` CSS query) because the red state auto-reverts after 3s.
  // A Set: insertion-ordered like the array it replaces, but membership and
  // removal are O(1) instead of a scan per failure
  const failedButtons = new Set();
  function rememberFailedButton(btn) {
    if (btn) failedButtons.add(btn);
  }

  // Download HUD notifier — shows active/completed/failed counts
  const notifier = (() => {
    let el, activeEl, doneEl, failEl, hideTimer, progressEl;
    let retryEl, failSep, failSpan;
    let active = 0, done = 0, failed = 0;
    let progressText = null;

    // Tears the failure group (count + retry) back out of the HUD
    function dropFailed() {
      failed = 0;
      failEl = null;
      failSpan?.remove();
      failSep?.remove();
      retryEl?.remove();
      failSpan = failSep = retryEl = null;
      render();
    }

    const SVG_SPINNER = '<svg viewBox="0 0 24 24"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round"/></svg>';
    const SVG_OK = '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" stroke="currentColor" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const SVG_X = '<svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" fill="none" stroke-width="2.5" stroke-linecap="round"/></svg>';

    function ensure() {
      if (el) return;
      el = document.createElement("div");
      el.className = "bsky-dl-notifier";
      el.innerHTML = `<span class="bsky-n-active">${SVG_SPINNER}<b>0</b></span>` +
        "<span class=\"bsky-n-sep\">|</span>" +
        `<span class="bsky-n-done">${SVG_OK}<b>0</b></span>`;
      activeEl = el.children[0].querySelector("b");
      doneEl = el.children[2].querySelector("b");
      document.body.appendChild(el);
    }

    function render() {
      ensure();
      activeEl.textContent = active;
      doneEl.textContent = done;
      if (failEl) failEl.textContent = failed;
      if (failed > 0 && !failEl) {
        failSep = document.createElement("span");
        failSep.className = "bsky-n-sep";
        failSep.textContent = "|";
        failSpan = document.createElement("span");
        failSpan.className = "bsky-n-fail";
        failSpan.innerHTML = `${SVG_X}<b>${failed}</b>`;
        failSpan.title = "Click to dismiss";
        failSpan.onclick = () => { failedButtons.clear(); dropFailed(); };
        // The count dismisses; retrying is a separate control beside it — one
        // click must never be ambiguous between the two
        retryEl = document.createElement("span");
        retryEl.className = "bsky-n-retry";
        retryEl.textContent = "↻";
        retryEl.title = "Retry failed downloads";
        retryEl.onclick = () => retryFailedDownloads();
        el.appendChild(failSep);
        el.appendChild(failSpan);
        el.appendChild(retryEl);
        failEl = failSpan.querySelector("b");
      }
      if (retryEl) {
        // A button React recycled out of the DOM can never be re-clicked, so
        // it must not keep the ↻ control alive
        for (const btn of failedButtons) {
          if (!btn.isConnected) failedButtons.delete(btn);
        }
        retryEl.style.display = failedButtons.size ? "" : "none";
      }

      // Segment progress for video downloads (last writer wins if concurrent)
      if (progressText) {
        if (!progressEl) {
          progressEl = document.createElement("span");
          progressEl.className = "bsky-n-prog";
          el.appendChild(progressEl);
        }
        progressEl.textContent = progressText;
      } else if (progressEl) {
        progressEl.remove();
        progressEl = null;
      }

      const isActive = active > 0 || done > 0 || failed > 0;
      el.classList.toggle("visible", isActive);

      clearTimeout(hideTimer);
      if (active === 0 && failed === 0 && done > 0) {
        hideTimer = setTimeout(() => { done = 0; render(); }, 3000);
      }
    }

    return {
      start() { active++; render(); },
      finish() { active = Math.max(0, active - 1); done++; render(); },
      fail() { active = Math.max(0, active - 1); failed++; render(); },
      progress(text) { progressText = text; render(); },
      // Called when a retry run starts: the old failure tally is superseded by
      // whatever the re-clicked buttons report this time round
      resetFailed: dropFailed,
    };
  })();

  // Re-clicks the buttons whose downloads failed, paced so the public API and
  // the browser's multi-download heuristics both stay happy
  let retryRunning = false;
  async function retryFailedDownloads() {
    if (retryRunning || !failedButtons.size) return;
    retryRunning = true;
    // Snapshot then clear: a re-click that fails again re-registers itself
    const batch = [...failedButtons];
    failedButtons.clear();
    notifier.resetFailed();
    try {
      for (const btn of batch) {
        if (!btn.isConnected || btn.classList.contains("loading")) continue;
        btn.click();
        await new Promise((r) => setTimeout(r, 1200));
      }
    } finally {
      retryRunning = false;
    }
  }

  const WHATS_NEW = [
    "Quoted posts: on a post's own page, the button on a quoted post's image or video no longer shows as downloaded because of the post you are viewing.",
    "GIF downloads: a converted GIF now keeps flat colours flat (the dot pattern over them is gone), picks its colours for each frame and stores only what changes between frames, so it looks much closer to the video it is made from and a mostly still GIF is far smaller.",
    "GIF downloads: a GIF longer than 60 seconds is saved as the original MP4, with a notice, instead of being cut to its first minute.",
    "GIF downloads: the file is downloaded once (a failed conversion used to download it again), and a GIF is recognised from the post itself rather than from labels on the page.",
    "Stalled downloads: a download that stops receiving data now fails after a minute in every case, instead of spinning for up to ten.",
  ];

  // Bluesky's API reports its budget on every response (ratelimit-* headers).
  // A 429 sets a cooldown so opportunistic fetches (history previews) stand
  // down until the window resets instead of retrying into the same wall
  let apiCooldownUntil = 0;
  let zipWarned = false; // one-time notice when JSZip failed to load
  // Final fallback when a DID document can't be resolved
  const DEFAULT_PDS = "https://bsky.social";
  const rateLimit = { limit: null, remaining: null, reset: 0 };
  function readRateLimit(headers) {
    try {
      const num = (name) => {
        const raw = headers.get(name);
        if (raw === null) return null;
        const value = Number(raw);
        return Number.isFinite(value) ? value : null;
      };
      const limit = num("ratelimit-limit");
      const remaining = num("ratelimit-remaining");
      const reset = num("ratelimit-reset");
      if (limit !== null) rateLimit.limit = limit;
      if (remaining !== null) rateLimit.remaining = remaining;
      if (reset !== null) rateLimit.reset = reset * 1000; // seconds → ms
    } catch { /* headers unreadable — callers fall back to defaults */ }
  }
  function rateLimitResetText() {
    const ms = rateLimit.reset - Date.now();
    if (!(ms > 0)) return "shortly";
    const minutes = Math.ceil(ms / 60000);
    return minutes > 1 ? `in about ${minutes} minutes` : "in under a minute";
  }

  // History-viewer preview coordination: a later row click supersedes earlier
  // ones, and the card is built only after the expand transition ends (the
  // expand animates the modal's width; the pane fades in from opacity 0, so
  // building during it costs layout work every frame for nothing visible)
  let previewReq = null;
  let expandDone = null;
  function awaitModalExpand(modal) {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        modal.removeEventListener("transitionend", onEnd);
        resolve();
      };
      const onEnd = (ev) => {
        if (ev.target === modal && ev.propertyName === "width") finish();
      };
      modal.addEventListener("transitionend", onEnd);
      setTimeout(finish, 400);
    });
  }

  // ========================================================================
  // 2. STATE & STYLES
  // ========================================================================

  // Retrieve user preferences and history from Tampermonkey storage
  let filenameTemplate = GM_getValue("filename", CONFIG.defaultTemplate);
  let downloadHistory = GM_getValue("dl_history", {});
  let shareEnabled = GM_getValue("enable_share_button", false);
  let dropEnabled = GM_getValue("drop_to_open", false);

  // Download All buttons whose download is being set up or run (dialogs and
  // lookups included), so a second press does not start a second one
  const postDownloadsRunning = new WeakSet();

  // Keyboard shortcuts: keysEnabled mirrors the keyboard_shortcuts setting
  // (off by default); while it is on, the download buttons carry their chord
  // in their tooltip. keyHintsEnabled mirrors keyboard_hints (on by default):
  // whether the keys are also drawn on the buttons. Both are kept in step by
  // Settings and by another tab's change
  let keysEnabled = GM_getValue("keyboard_shortcuts", false);
  let keyHintsEnabled = GM_getValue("keyboard_hints", true);

  // Inject Custom CSS for the buttons and settings UI
  const css = `
        /* Injected controls are real <button>s; neutralize UA button styling
           (kept first so the rules below override per property) */
        .bsky-dl-btn, .bsky-dl-all-btn, .bsky-share-btn {
            appearance: none; border: none; background: none;
            padding: 0; margin: 0; font: inherit; color: inherit;
            text-align: inherit; line-height: inherit;
        }

        /* Single Image Button - Top Left overlay */
        .bsky-dl-btn {
            cursor: pointer; z-index: 999; display: flex; align-items: center; justify-content: center;
            position: absolute; left: 5px; top: 5px;
            background: rgba(0, 0, 0, 0.5); color: white;
            height: 30px; width: 30px; border-radius: 50%;
            transition: background 0.2s, color 0.2s;
        }
        .bsky-dl-btn:hover { background: rgba(0, 0, 0, 0.8); }
        .bsky-dl-btn svg { width: 16px; height: 16px; fill: currentColor; }

        /* Expanded/lightbox images: center the button at the top, like X */
        .bsky-dl-btn.lightbox { left: 50%; top: 10px; transform: translateX(-50%); }

        /* Download All Button - Placed in the post footer actions */
        .bsky-dl-all-btn {
            display: flex; align-items: center; justify-content: center;
            cursor: pointer; padding: 5px; border-radius: 999px;
            transition: background 0.2s, color 0.2s;
            color: rgb(111, 131, 159); /* Matches native Bluesky action icon color */
            margin-right: -4px;
        }
        .bsky-dl-all-btn:hover { background-color: rgba(0, 0, 0, 0.05); }
        .bsky-dl-all-btn svg { width: 18px; height: 18px; fill: currentColor; }

        /* Share Link Button - Placed in the post footer actions */
        .bsky-share-btn {
            display: flex; align-items: center; justify-content: center;
            cursor: pointer; padding: 5px; border-radius: 999px;
            transition: background 0.2s, color 0.2s;
            color: rgb(111, 131, 159);
            margin-right: -4px;
            font-size: 15px; line-height: 1;
            font-variant-emoji: text;
        }
        .bsky-share-btn:hover { background-color: rgba(0, 0, 0, 0.05); }
        .bsky-share-btn .bsky-share-copied { display: none; }
        .bsky-share-btn.copied { color: #4caf50; }
        .bsky-share-btn.copied .bsky-share-copy { display: none; }
        .bsky-share-btn.copied .bsky-share-copied { display: inline; }

        /* Hover-only mode: overlay buttons appear on hover or keyboard focus */
        body.bsky-dl-hover .bsky-dl-btn {
            opacity: 0; pointer-events: none;
            transition: opacity 0.15s, background 0.2s, color 0.2s;
        }
        body.bsky-dl-hover :hover > .bsky-dl-btn,
        body.bsky-dl-hover .bsky-dl-btn:focus-visible {
            opacity: 1; pointer-events: auto;
        }
        /* With the keys shown (shortcuts and hints both on) the buttons of the
           post the keys would act on appear too, so their keys can be read:
           while the post is under the mouse, or holds a focus moved with the
           keyboard. That second one is the script's own mark: the keyboard
           block puts bsky-dl-keypick on the post's buttons, since a browser
           may count a control clicked with the mouse as :focus-visible once
           any key is pressed. :focus-within keeps a mark left behind by a
           focused element that went away from showing anything */
        body.bsky-dl-hover.bsky-dl-keys :is([data-testid*="feedItem-by-"], [data-testid*="postThreadItem-by-"]):hover .bsky-dl-btn,
        body.bsky-dl-hover.bsky-dl-keys :is([data-testid*="feedItem-by-"], [data-testid*="postThreadItem-by-"]):focus-within .bsky-dl-btn.bsky-dl-keypick {
            opacity: 1; pointer-events: auto;
        }

        /* Success State (Green Checkmark) */
        .bsky-dl-btn.downloaded, .bsky-dl-all-btn.downloaded { color: #4caf50; }
        .bsky-dl-btn.downloaded { background: rgba(0, 0, 0, 0.7); }
        .bsky-dl-btn.downloaded svg, .bsky-dl-all-btn.downloaded svg { width: 20px; height: 20px; }

        /* Loading State (Spinning) */
        .bsky-dl-btn.loading, .bsky-dl-all-btn.loading { color: #208bfe; pointer-events: none; }
        .bsky-dl-btn.loading { background: rgba(0, 0, 0, 0.7); }
        .bsky-dl-btn.loading svg, .bsky-dl-all-btn.loading svg { animation: bsky-dl-spin 0.8s linear infinite; }
        @keyframes bsky-dl-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        /* Failed State (Red) */
        .bsky-dl-btn.failed, .bsky-dl-all-btn.failed { color: #f44336; }
        .bsky-dl-btn.failed { background: rgba(0, 0, 0, 0.7); }

        /* Keyboard shortcuts: the key that downloads from a button, drawn on it
           as a keycap in the menu's surface, border and text and a shadow
           token per display mode. The text is the button's data-bsky-dl-key;
           it is the button's ::after, so replacing the button's children (the
           state icons) leaves it be. The second content declaration gives the
           keycap an empty text alternative where the browser knows the syntax,
           so it never becomes part of the button's name; the first is what
           the others keep. Pointer events go through it to whatever is under */
        body.bsky-dl-keys .bsky-dl-btn[data-bsky-dl-key]::after,
        body.bsky-dl-keys .bsky-dl-all-btn[data-bsky-dl-key]::after {
            content: attr(data-bsky-dl-key);
            content: attr(data-bsky-dl-key) / "";
            position: absolute; box-sizing: border-box;
            display: flex; align-items: center; justify-content: center;
            min-width: 17px; height: 17px; padding: 0 4px;
            border: 1px solid var(--bsky-dl-menu-border); border-bottom-width: 2px;
            border-radius: 5px;
            background: var(--bsky-dl-menu-bg); color: var(--bsky-dl-menu-text);
            box-shadow: var(--bsky-dl-key-shadow);
            font: 700 10px/1 InterVariable, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            letter-spacing: .03em; white-space: nowrap;
            pointer-events: none;
        }
        /* Where each sits: an overlay button is 5px inside its photo, which
           clips, so its keycap hangs at most 4px above the button's top edge.
           Download All is the containing block of its keycap while one is
           drawn (it is not positioned otherwise) */
        body.bsky-dl-keys .bsky-dl-btn[data-bsky-dl-key]::after { top: -4px; right: -13px; }
        body.bsky-dl-keys .bsky-dl-all-btn[data-bsky-dl-key] { position: relative; }
        body.bsky-dl-keys .bsky-dl-all-btn[data-bsky-dl-key]::after { top: -7px; right: -10px; }
        /* Armed: the first d has been pressed and this post's keycaps light up.
           One class more than the rules above, so it wins wherever it sits */
        body.bsky-dl-keys .bsky-dl-btn.bsky-dl-armed[data-bsky-dl-key]::after,
        body.bsky-dl-keys .bsky-dl-all-btn.bsky-dl-armed[data-bsky-dl-key]::after {
            background: #208bfe; color: #fff; border-color: #1b74d6;
        }
        /* Forced colours (Windows High Contrast) repaint every keycap, idle
           and armed alike, in the system's colours: the armed ones opt out
           and take the system's own highlight pair. The same selectors, later
           in the sheet, so they win over the rule above */
        @media (forced-colors: active) {
            body.bsky-dl-keys .bsky-dl-btn.bsky-dl-armed[data-bsky-dl-key]::after,
            body.bsky-dl-keys .bsky-dl-all-btn.bsky-dl-armed[data-bsky-dl-key]::after {
                forced-color-adjust: none; background: Highlight; color: HighlightText; border-color: Highlight;
            }
        }

        /* The same keycap in the two download dialogs (which post, and the
           image dialog), where a control's key is its data-bsky-dl-key: the
           buttons' look and tokens, and the two content declarations in the
           same order for the same reason. It follows the text by default
           (the select-all link, the Reverse label, Cancel); on a full-width
           button it hangs off the top-right corner (the modal's 24px padding
           has room for it, and the button is its containing block); on a
           tile it sits inside the bottom-right corner, which clips. In a strip
           a tile is as wide as its image, so a phone screenshot makes one
           about 33px wide, where a keycap at the top-right would meet the join
           badge at the top-left (and hide its number), so it goes to the
           bottom edge. In the grid of more than four a tile is a square that
           shrinks with the dialog: about 41px on a 320px-wide screen, where
           the badge and the keycap still clear each other. The modal paints its own surface (white, or #161e27 in Dim
           and Dark), the keycap the menu's */
        body.bsky-dl-keys .bsky-dl-modal [data-bsky-dl-key]::after {
            content: attr(data-bsky-dl-key);
            content: attr(data-bsky-dl-key) / "";
            display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
            min-width: 17px; height: 17px; margin-left: 6px; padding: 0 4px;
            border: 1px solid var(--bsky-dl-menu-border); border-bottom-width: 2px;
            border-radius: 5px;
            background: var(--bsky-dl-menu-bg); color: var(--bsky-dl-menu-text);
            box-shadow: var(--bsky-dl-key-shadow);
            font: 700 10px/1 InterVariable, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            letter-spacing: .03em; text-transform: none; white-space: nowrap; vertical-align: 1px;
            pointer-events: none;
        }
        body.bsky-dl-keys .bsky-dl-modal .bsky-dl-btn-primary[data-bsky-dl-key] { position: relative; }
        /* A disabled button is dimmed whole, its keycap with it: at the usual
           0.4 a keycap on the dark surface is all but gone, so while keycaps
           are drawn the dimming eases to 0.55, still plainly disabled */
        body.bsky-dl-keys .bsky-dl-combine-dialog .bsky-dl-btn-primary:disabled[data-bsky-dl-key] { opacity: 0.55; }
        body.bsky-dl-keys .bsky-dl-modal .bsky-dl-btn-primary[data-bsky-dl-key]::after {
            position: absolute; top: -7px; right: -7px; margin: 0;
        }
        body.bsky-dl-keys .bsky-dl-modal .bsky-dl-combine-tile[data-bsky-dl-key]::after {
            position: absolute; top: auto; bottom: 2px; right: 2px; margin: 0;
        }

        /* Download HUD Notifier */
        .bsky-dl-notifier {
            display: none; position: fixed; left: 20px; bottom: 20px; z-index: 9999;
            background: rgba(0, 0, 0, 0.85); color: #fff; border-radius: 10px;
            padding: 8px 14px; font-size: 13px; font-weight: 600;
            backdrop-filter: blur(10px); box-shadow: 0 2px 12px rgba(0,0,0,0.3);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .bsky-dl-notifier.visible { display: flex; align-items: center; gap: 10px; animation: bsky-dl-slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .bsky-dl-notifier span { display: flex; align-items: center; gap: 4px; }
        .bsky-dl-notifier span svg { width: 14px; height: 14px; fill: currentColor; }
        .bsky-dl-notifier .bsky-n-active { color: #208bfe; }
        .bsky-dl-notifier .bsky-n-active svg { animation: bsky-dl-spin 0.8s linear infinite; }
        .bsky-dl-notifier .bsky-n-done { color: #4caf50; }
        .bsky-dl-notifier .bsky-n-fail { color: #f44336; cursor: pointer; }
        .bsky-dl-notifier .bsky-n-retry { color: #208bfe; cursor: pointer; font-size: 15px; margin-left: -6px; }
        .bsky-dl-notifier .bsky-n-retry:hover { color: #4caf50; }
        .bsky-dl-notifier .bsky-n-sep { opacity: 0.3; }
        .bsky-dl-notifier .bsky-n-prog { color: #208bfe; opacity: 0.9; }
        body:not(.bsky-dl-dark) .bsky-dl-notifier { background: rgba(255, 255, 255, 0.95); color: #000; border: 1px solid #ddd; }

        /* Sidebar item and its menu, the rule beside the post-info rows in
           Settings and the keyboard shortcuts' keycaps (--bsky-dl-key-shadow
           sits beside the menu's own tokens), in Bluesky's own palette per
           display mode (Light / Dim / Dark): tokens, each block spelling its
           values out. Keyed on the theme class Bluesky itself puts on <html>;
           body.bsky-dl-dark (the script's luminance check) only stands in on
           a page that carries no theme class. The modal paints one dark
           surface (#161e27) in both Dim and Dark, so its rule is one colour
           there: Dark's own border tone would all but vanish on it */
        :root {
            --bsky-dl-nav-text: #000000;    --bsky-dl-nav-hover: #F9FAFB;
            --bsky-dl-menu-bg: #FFFFFF;     --bsky-dl-menu-border: #DCE2EA;
            --bsky-dl-menu-text: #232E3E;   --bsky-dl-menu-icon: #405168;
            --bsky-dl-menu-hover: #F9FAFB;  --bsky-dl-menu-muted: #8798B0;
            --bsky-dl-menu-shadow: 0 10px 15px -3px #0000001a, 0 4px 6px -4px #0000001a;
            --bsky-dl-key-shadow: 0 1px 2px #0000001f;
            --bsky-dl-rule: #DCE2EA;
        }
        html.theme--dim {
            --bsky-dl-nav-text: #FFFFFF;    --bsky-dl-nav-hover: #1C2736;
            --bsky-dl-menu-bg: #1C2736;     --bsky-dl-menu-border: #2C3A4E;
            --bsky-dl-menu-text: #E2E7EE;   --bsky-dl-menu-icon: #ABB8C9;
            --bsky-dl-menu-hover: #222E3F;  --bsky-dl-menu-muted: #586C89;
            --bsky-dl-menu-shadow: 0 10px 15px -3px #00000066, 0 4px 6px -4px #00000066;
            --bsky-dl-key-shadow: 0 1px 2px #00000073;
            --bsky-dl-rule: #2C3A4E;
        }
        html.theme--dark,
        html:not([class*="theme--"]) body.bsky-dl-dark {
            --bsky-dl-nav-text: #FFFFFF;    --bsky-dl-nav-hover: #111822;
            --bsky-dl-menu-bg: #111822;     --bsky-dl-menu-border: #232E3E;
            --bsky-dl-menu-text: #DCE2EA;   --bsky-dl-menu-icon: #A5B2C5;
            --bsky-dl-menu-hover: #19222E;  --bsky-dl-menu-muted: #526580;
            --bsky-dl-menu-shadow: 0 10px 15px -3px #00000066, 0 4px 6px -4px #00000066;
            --bsky-dl-key-shadow: 0 1px 2px #00000099;
            --bsky-dl-rule: #2C3A4E;
        }

        /* Sidebar item: the metrics of Bluesky's own items (12px padding, 8px
           gap, pill hover fill, a 28px glyph in a 24px box, 18.8px label) */
        .bsky-dl-nav-item {
            appearance: none; margin: 0; border: 0; background: none;
            display: flex; flex-direction: row; align-items: center; gap: 8px;
            padding: 12px; border-radius: 999px; cursor: pointer; text-align: left;
            color: var(--bsky-dl-nav-text); letter-spacing: 0; outline-offset: -1px;
            font: 400 18.8px/24px InterVariable, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            transition: background-color 100ms cubic-bezier(0.17, 0.73, 0.14, 1);
        }
        .bsky-dl-nav-item:hover, .bsky-dl-nav-item[aria-expanded="true"] { background-color: var(--bsky-dl-nav-hover); }
        .bsky-dl-nav-icon { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; flex: none; }
        .bsky-dl-nav-icon svg { width: 28px; height: 28px; flex: none; }
        /* The label shows only while Bluesky's own items show theirs: in the
           narrow icon-only sidebar the Settings item has no second child */
        .bsky-dl-nav-label { display: none; }
        a[href="/settings"]:has(> :nth-child(2)) + .bsky-dl-nav-item .bsky-dl-nav-label { display: block; }

        /* Its menu, shaped like Bluesky's own (8px radius, 4px padding, 32px
           rows, semi-bold labels with the glyph on the right). Fixed to the
           viewport: the sidebar scrolls and would clip a child */
        .bsky-dl-nav-menu {
            position: fixed; z-index: 2147483646; box-sizing: border-box; min-width: 200px;
            padding: 4px; border: 1px solid var(--bsky-dl-menu-border); border-radius: 8px;
            background: var(--bsky-dl-menu-bg); box-shadow: var(--bsky-dl-menu-shadow);
            font: 600 13.1px/1.3 InterVariable, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }
        .bsky-dl-nav-menu-label { padding: 8px 10px; color: var(--bsky-dl-menu-muted); }
        .bsky-dl-nav-menu-item {
            appearance: none; margin: 0; border: 0; background: none; font: inherit; outline: 0;
            display: flex; flex-direction: row; align-items: center; gap: 16px;
            width: 100%; box-sizing: border-box; min-height: 32px; padding: 8px 10px;
            border-radius: 4px; cursor: pointer; text-align: left; color: var(--bsky-dl-menu-text);
        }
        .bsky-dl-nav-menu-item span { flex: 1; }
        .bsky-dl-nav-menu-item svg { width: 20px; height: 20px; flex: none; margin-right: -2px; color: var(--bsky-dl-menu-icon); }
        .bsky-dl-nav-menu-item:hover, .bsky-dl-nav-menu-item:focus-visible { background-color: var(--bsky-dl-menu-hover); }

        /* Drop-to-open button: div.bsky-dl-drop holds button.bsky-dl-drop-btn,
           the bubble (div.bsky-dl-drop-msg) and the live region
           (span.bsky-dl-drop-live). Fixed to the viewport, 8px above the slot
           of Bluesky's own scroll-to-top arrow, by Bluesky's own rule for it
           (LoadLatestBtn.tsx): bottom is the arrow's (30px on desktop, 50px
           at tablet widths) + its 42px + 8, left is the arrow's expression
           per breakpoint. Media queries, never a reading of the arrow, so the
           button holds still while the arrow mounts and unmounts. At 1300px
           and wider the slot sits in the nav column, 50px higher than the
           arrow; when it would come within 8px of the sidebar's last item,
           syncDropSlot adds bsky-dl-drop-inline, Bluesky's own inline left
           (the arrow's answer on short windows). Hidden under 800px, where
           there is no sidebar. Only the button takes the pointer: the corners
           of the box around its circle let a drag through */
        .bsky-dl-drop { position: fixed; z-index: 20; left: calc(50vw - 382px); bottom: 80px; pointer-events: none; }
        @media (min-width: 1300px) and (max-height: 699.98px) { .bsky-dl-drop { left: calc(50vw - 282px); } }
        @media (min-width: 1300px) { .bsky-dl-drop.bsky-dl-drop-inline { left: calc(50vw - 282px); } }
        @media (min-width: 1100px) and (max-width: 1299.98px) { .bsky-dl-drop { left: calc(50vw - 387px); bottom: 100px; } }
        @media (min-width: 800px) and (max-width: 1099.98px) { .bsky-dl-drop { left: calc(50vw - 282px); bottom: 100px; } }
        @media (max-width: 799.98px) { .bsky-dl-drop { display: none; } }
        /* Hidden while Bluesky locks page scroll: react-remove-scroll-bar
           marks body with data-scroll-locked while the lightbox, a dialog,
           the composer or the Messages split view is open. The whole app is
           one z-index: 0 stacking context, so a body-level button would
           paint over each of them (and, at 1300px and wider, over the chat
           list on Messages routes) */
        body[data-scroll-locked] .bsky-dl-drop { display: none; }
        /* The arrow's 42px circle in the menu's surface and border, the glyph
           in Bluesky's blue; block-level and border-box, so the wrapper is
           exactly the circle */
        .bsky-dl-drop-btn {
            pointer-events: auto;
            display: flex; align-items: center; justify-content: center;
            box-sizing: border-box; width: 42px; height: 42px;
            padding: 0; margin: 0;
            border-radius: 50%;
            background: var(--bsky-dl-menu-bg);
            border: 1px solid var(--bsky-dl-menu-border);
            color: #208bfe;
            cursor: pointer;
            transition: background-color 0.2s, border-color 0.2s, box-shadow 0.2s, color 0.2s;
        }
        .bsky-dl-drop-btn svg { display: block; width: 20px; height: 20px; flex: none; }
        .bsky-dl-drop-btn:hover { background-color: var(--bsky-dl-menu-hover); }
        .bsky-dl-drop g { display: none; }
        .bsky-dl-drop:not(.reading):not(.found):not(.failed) g.idle,
        .bsky-dl-drop.reading g.reading, .bsky-dl-drop.found g.found, .bsky-dl-drop.failed g.failed { display: unset; }
        .bsky-dl-drop.reading svg { animation: bsky-dl-spin 0.8s linear infinite; }
        .bsky-dl-drop.armed .bsky-dl-drop-btn { box-shadow: 0 0 0 3px #208bfe33; }
        .bsky-dl-drop.over .bsky-dl-drop-btn { background: #208bfe; border-color: #208bfe; color: #fff; }
        .bsky-dl-drop.found .bsky-dl-drop-btn { border-color: #4caf50; color: #4caf50; }
        .bsky-dl-drop.failed .bsky-dl-drop-btn { border-color: #f44336; color: #f44336; }
        /* The bubble: 10px to the button's right, bottom-aligned, shaped like
           the Downloads menu, in its font; the pointer goes through it, and a
           long file name with nowhere to break wraps anywhere */
        .bsky-dl-drop-msg {
            position: absolute; left: calc(100% + 10px); bottom: 0;
            width: max-content; max-width: 260px;
            pointer-events: none;
            background: var(--bsky-dl-menu-bg);
            border: 1px solid var(--bsky-dl-menu-border);
            color: var(--bsky-dl-menu-text);
            box-shadow: var(--bsky-dl-menu-shadow);
            border-radius: 8px; padding: 8px 10px;
            font: 600 12.5px/16px InterVariable, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            overflow-wrap: anywhere;
        }
        .bsky-dl-drop-msg[hidden] { display: none; }
        .bsky-dl-drop-msg-2 { font-weight: 400; color: var(--bsky-dl-menu-icon); }
        .bsky-dl-drop.found .bsky-dl-drop-msg { border-color: #4caf50; }
        .bsky-dl-drop.failed .bsky-dl-drop-msg { border-color: #f44336; }
        /* What assistive tech hears: in the page, out of sight */
        .bsky-dl-drop-live {
            position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
            overflow: hidden; clip-path: inset(50%); white-space: nowrap;
        }

        /* Animations */
        @keyframes bsky-dl-fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes bsky-dl-modalIn {
            from { opacity: 0; transform: scale(0.96) translateY(8px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes bsky-dl-slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

        /* MODAL STYLES */
        .bsky-dl-overlay {
            position: fixed; left: 0; top: 0; width: 100%; height: 100%;
            background-color: rgba(0,0,0,0.5); z-index: 2147483647;
            backdrop-filter: blur(4px);
            display: flex; justify-content: center; align-items: center;
            animation: bsky-dl-fadeIn 0.15s ease-out;
        }
        .bsky-dl-modal {
            background: #fff; color: #000;
            border-radius: 8px; padding: 24px;
            width: 400px; max-width: 90vw;
            /* Never taller than the viewport: the settings form has outgrown
               short screens, so the modal scrolls inside itself instead.
               overscroll-behavior keeps the wheel from scrolling the page
               behind the overlay once the modal hits its end */
            max-height: 90vh; box-sizing: border-box;
            overflow-y: auto; overscroll-behavior: contain;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            display: flex; flex-direction: column;
            transition: width 0.3s, max-width 0.3s;
            animation: bsky-dl-modalIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        body.bsky-dl-dark .bsky-dl-modal { background: #161e27; color: #fff; }
        .bsky-dl-modal.expanded { width: 900px; max-width: 95vw; }

        /* Settings layout: titled section cards in two columns over a
           full-width file-name section; one column on narrow viewports */
        .bsky-dl-modal.settings { width: 760px; max-width: 95vw; }
        .bsky-dl-settings-cols {
            display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
            align-items: start; margin-bottom: 12px;
        }
        .bsky-dl-settings-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
        .bsky-dl-settings-col .bsky-dl-section { margin-bottom: 0; }
        .bsky-dl-section { display: flex; flex-direction: column; gap: 10px; }
        .bsky-dl-section-title {
            margin: 0 0 2px; font-size: 11px; font-weight: 700;
            letter-spacing: 1px; text-transform: uppercase; opacity: 0.6;
        }
        .bsky-dl-section .bsky-dl-label { margin: 0; }
        /* Only the rows holding a <select> may wrap (the dropdown drops under
           its text). A checkbox row must never wrap: with flex-wrap on, a
           long label is one flex item and lands on its own line under the box */
        .bsky-dl-section .bsky-dl-label-select { flex-wrap: wrap; row-gap: 6px; }
        /* A <select> won't shrink below its widest option; keep it inside
           the column rather than overflowing into the neighbouring card */
        .bsky-dl-section .bsky-dl-select { min-width: 0; max-width: 100%; }
        /* Where each item of post info goes (Downloads card, under the "Write
           post info…" box): tucked in under that box's text behind a rule down
           its side, rows closer together than the card's, and each dropdown
           pushed to the right edge so they line up (the shared wrap above
           still lets one drop under its text when it is narrow). [hidden]
           must win over the display the panel is given */
        .bsky-dl-meta-fields {
            display: flex; flex-direction: column; gap: 8px;
            margin: -2px 0 0 6px; padding-left: 12px;
            border-left: 2px solid var(--bsky-dl-rule);
        }
        .bsky-dl-meta-fields[hidden] { display: none; }
        .bsky-dl-meta-fields .bsky-dl-label-select { column-gap: 8px; }
        .bsky-dl-meta-fields .bsky-dl-select { margin-left: auto; }
        /* The keyboard shortcuts' options (Buttons card, under the "Download
           with keyboard shortcuts" box): the post-info panel's rule down the
           side around a table of the keys, a note and the hints box. [hidden]
           must win over the display the panel is given. The keycaps (kbd)
           document the keys, so they show whatever the hints setting is: the
           menu's surface, border and text and the key shadow, per display
           mode. A line breaks only between key groups (each chord is one
           nowrap group, so "Shift+D 1…0" is never split), and the row names
           may wrap; where even that leaves the table wider than its card the
           panel scrolls sideways instead of running past it. Scrolling, it
           clips at its padding box, and the hints checkbox's own 3px bottom
           margin is less than the browser's focus ring reaches: 4px of
           bottom padding, taken back by a -4px bottom margin, give the ring
           room without moving anything (the rule down the side is 4px
           longer) */
        .bsky-dl-key-panel {
            display: flex; flex-direction: column; gap: 8px;
            margin: -2px 0 -4px 6px; padding: 0 0 4px 12px;
            border-left: 2px solid var(--bsky-dl-rule);
            overflow-x: auto;
        }
        .bsky-dl-key-panel[hidden] { display: none; }
        .bsky-dl-key-table { align-self: flex-start; border-collapse: collapse; font-size: 12px; line-height: 18px; }
        .bsky-dl-key-table th, .bsky-dl-key-table td { padding: 2px 0; text-align: left; vertical-align: top; }
        .bsky-dl-key-table :is(th, td) + :is(th, td) { padding-left: 8px; }
        .bsky-dl-key-table thead th { font-weight: 600; opacity: 0.7; }
        .bsky-dl-key-table tbody th { font-weight: 600; }
        .bsky-dl-key-group { white-space: nowrap; }
        .bsky-dl-key-note { margin: 0; font-size: 12px; line-height: 18px; opacity: 0.7; text-wrap: balance; }
        .bsky-dl-key-panel kbd {
            display: inline-block; box-sizing: border-box; padding: 1px 4px;
            border: 1px solid var(--bsky-dl-menu-border); border-bottom-width: 2px; border-radius: 4px;
            background: var(--bsky-dl-menu-bg); color: var(--bsky-dl-menu-text);
            box-shadow: var(--bsky-dl-key-shadow);
            font: 700 10px/1 InterVariable, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            letter-spacing: .03em; white-space: nowrap;
        }
        /* The modal narrows with the window (95vw), and the three chord
           groups cannot break, so under 800px the keycaps and the gaps
           between columns tighten, which is what lets the table fit its
           column down to the narrowest two-column modal (the single-column
           layout under 640px is wider again) */
        @media (max-width: 800px) {
            .bsky-dl-key-panel kbd { padding: 1px 2px; }
            .bsky-dl-key-table :is(th, td) + :is(th, td) { padding-left: 6px; }
        }
        .bsky-dl-section > .bsky-dl-preview-box,
        .bsky-dl-section > .bsky-dl-textarea,
        .bsky-dl-section > .bsky-dl-tags { margin-top: 0; margin-bottom: 0; }
        @media (max-width: 640px) {
            .bsky-dl-settings-cols { grid-template-columns: 1fr; }
        }

        .bsky-dl-modal h3 {
            margin: 0 0 20px 0; text-align: center;
            font-size: 20px; font-weight: 700;
        }

        /* Settings Form Elements */
        .bsky-dl-option-group {
            border: 1px solid rgba(128,128,128,0.2);
            border-radius: 4px;
            padding: 12px; margin-bottom: 12px;
            background: rgba(128,128,128,0.05);
        }
        .bsky-dl-label {
            display: block; margin-bottom: 8px;
            font-size: 14px; font-weight: 600;
            color: inherit;
        }

        .bsky-dl-textarea {
            width: 100%; min-height: 80px;
            background: rgba(255,255,255,0.1); color: inherit;
            border: 1px solid rgba(128,128,128,0.3);
            border-radius: 4px; padding: 8px;
            font-family: monospace; font-size: 12px;
            margin-top: 8px; box-sizing: border-box;
        }
        .bsky-dl-textarea:focus { outline: none; border-color: #208bfe; box-shadow: 0 0 0 2px rgba(32, 139, 254, 0.2); }

        .bsky-dl-select {
            margin-left: 8px; padding: 4px 8px;
            border-radius: 4px; border: 1px solid rgba(128, 128, 128, 0.3);
            background: var(--background, #fff); color: var(--text, #000);
            cursor: pointer; font-size: 13px;
        }
        .bsky-dl-select option {
            background: var(--background, #fff); color: var(--text, #000);
        }

        .bsky-dl-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
        .bsky-dl-tag {
            background-color: transparent;
            color: #208bfe;
            border: 1px solid #208bfe;
            padding: 4px 8px; border-radius: 4px;
            font-size: 11px; font-weight: 700; cursor: pointer;
            transition: 0.2s; font-family: monospace;
        }
        .bsky-dl-tag:hover { background-color: #208bfe; color: white; }

        .bsky-dl-btn-primary {
            background: #208bfe; color: white;
            border: none; border-radius: 4px;
            padding: 12px 24px; font-size: 15px; font-weight: 700;
            cursor: pointer; transition: 0.2s;
            width: 100%; text-align: center;
            margin-top: 10px;
        }
        .bsky-dl-btn-primary:hover { opacity: 0.9; }

        /* Image dialog (pick and/or combine): the tiles in join order.
           Badges number that order when combining, tick when only picking */
        .bsky-dl-combine-strip { display: flex; gap: 6px; justify-content: center; margin: 0 0 12px; }
        .bsky-dl-combine-tile {
            position: relative; height: 72px; flex: 0 1 auto; min-width: 0;
            border: 1px solid rgba(128,128,128,0.3); border-radius: 4px; overflow: hidden;
            background: rgba(128,128,128,0.1);
        }
        .bsky-dl-combine-tile img { display: block; height: 100%; width: auto; max-width: 100%; object-fit: contain; }
        .bsky-dl-combine-tile b {
            position: absolute; top: 2px; left: 2px; padding: 1px 5px;
            background: #208bfe; color: #fff; font-size: 11px; line-height: 16px; border-radius: 3px;
        }
        .bsky-dl-combine-tile b:empty { display: none; }
        /* Pickable tiles are buttons: accent ring while selected, dimmed when left out */
        .bsky-dl-combine-tile.pick {
            box-sizing: content-box; padding: 0; cursor: pointer;
            border-color: #208bfe; box-shadow: 0 0 0 1px #208bfe;
        }
        .bsky-dl-combine-tile.pick.off { border-color: rgba(128,128,128,0.3); box-shadow: none; }
        .bsky-dl-combine-tile.pick.off img { opacity: 0.3; }
        .bsky-dl-combine-tile.pick:focus-visible { outline: 2px solid #208bfe; outline-offset: 2px; }
        /* More than four tiles (galleries go to ten) are five squares to a
           row in every mode, each image cropped to fill: one row shrinks
           them into slivers, too narrow to click when picking and too narrow
           to read as a join preview, and a wrap by each image's shape makes
           ragged rows. The square is the image's, in flow (aspect-ratio on a
           replaced element), not the tile's: a pick tile is a <button>, and
           everything else in it is absolutely placed */
        .bsky-dl-combine-strip.grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); }
        .bsky-dl-combine-strip.grid .bsky-dl-combine-tile { width: 100%; height: auto; box-sizing: border-box; }
        .bsky-dl-combine-strip.grid .bsky-dl-combine-tile img {
            display: block; width: 100%; height: auto; max-width: none; aspect-ratio: 1; object-fit: cover;
        }
        .bsky-dl-combine-all {
            display: block; margin: -4px auto 8px; padding: 2px 6px;
            background: none; border: 0; cursor: pointer;
            color: #208bfe; font-size: 13px;
        }
        .bsky-dl-combine-all:hover { text-decoration: underline; }
        /* Scoped to this dialog, so no other modal's buttons change */
        .bsky-dl-combine-dialog .bsky-dl-btn-primary:disabled { opacity: 0.4; pointer-events: none; }
        .bsky-dl-combine-reverse { margin: 0 0 4px; }

        /* History Layout */
        .bsky-dl-layout { display: flex; gap: 0; height: 400px; overflow: hidden; transition: gap 0.3s; }
        .bsky-dl-modal.expanded .bsky-dl-layout { gap: 16px; }

        /* Only the modal's own width animates: the list column holds a fixed
           width so its rows never reflow mid-animation, and the preview takes
           whatever space appears */
        .bsky-dl-list-col {
            flex: 0 0 auto; width: 352px; max-width: 100%;
            display: flex; flex-direction: column; gap: 6px;
            min-height: 0;
        }
        .bsky-dl-search-wrap { position: relative; }
        .bsky-dl-search {
            width: 100%; box-sizing: border-box;
            background: rgba(128,128,128,0.08); color: inherit;
            border: 1px solid rgba(128,128,128,0.3);
            border-radius: 4px; padding: 6px 26px 6px 8px;
            font-size: 13px;
        }
        .bsky-dl-search:focus { outline: none; border-color: #208bfe; box-shadow: 0 0 0 2px rgba(32, 139, 254, 0.2); }
        /* Our own clear button (Firefox renders none natively); hide the
           native one on Chromium so there aren't two */
        .bsky-dl-search::-webkit-search-cancel-button { display: none; }
        .bsky-dl-search-clear {
            display: none;
            position: absolute; right: 4px; top: 50%;
            transform: translateY(-50%);
            width: 18px; height: 18px; line-height: 1;
            background: transparent; color: inherit;
            border: 0; padding: 0; cursor: pointer;
            font-size: 15px; opacity: 0.6;
        }
        .bsky-dl-search-wrap.has-text .bsky-dl-search-clear { display: block; }
        .bsky-dl-search-clear:hover { opacity: 1; color: #208bfe; }
        .bsky-dl-chip-row { display: flex; gap: 6px; }
        .bsky-dl-chip {
            background: transparent; color: inherit;
            border: 1px solid rgba(128,128,128,0.35); border-radius: 999px;
            font-size: 11px; padding: 3px 10px; cursor: pointer; opacity: 0.75;
        }
        .bsky-dl-chip:hover { opacity: 1; }
        .bsky-dl-chip.active { opacity: 1; background: #208bfe; border-color: #208bfe; color: #fff; }
        .bsky-dl-backfill-note { font-size: 11px; opacity: 0.6; padding: 2px 2px 0; }
        .bsky-dl-row-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
        .bsky-dl-check { accent-color: #208bfe; cursor: pointer; margin: 0; }
        .bsky-dl-list {
            flex: 1; min-height: 0; overflow-y: auto;
            border: 1px solid rgba(128,128,128,0.2);
            border-radius: 4px; padding: 4px;
        }

        .bsky-dl-row {
            display: flex; justify-content: space-between; align-items: center;
            padding: 8px; border-bottom: 1px solid rgba(128,128,128,0.1);
            transition: background 0.2s;
            /* Off-screen rows skip layout/paint — long histories otherwise
               cost a full-list reflow on every scroll and resize */
            content-visibility: auto;
            contain-intrinsic-size: 0 38px;
        }
        .bsky-dl-row:hover:not(.active) { background: rgba(128,128,128,0.06); }
        .bsky-dl-row.active { background: rgba(32, 139, 254, 0.1); border-left: 3px solid #208bfe; }
        .bsky-dl-row:last-child { border-bottom: none; }

        .bsky-dl-link {
            color: inherit; text-decoration: none; font-size: 13px;
            font-family: monospace; cursor: pointer;
        }
        .bsky-dl-link:hover { text-decoration: underline; color: #0085ff; }

        .bsky-dl-row-actions { display: flex; gap: 5px; align-items: center; }
        .bsky-dl-btn-sm {
            background: transparent; color: #e11d48;
            border: 1px solid #e11d48; border-radius: 4px;
            font-size: 10px; padding: 2px 6px; cursor: pointer;
            text-decoration: none;
        }
        .bsky-dl-btn-sm:hover { background: #e11d48; color: white; }
        .bsky-dl-btn-sm.open { color: #208bfe; border-color: #208bfe; }
        .bsky-dl-btn-sm.open:hover { background: #208bfe; color: white; }

        /* Preview Pane */
        .bsky-dl-preview {
            flex: 1; min-width: 0; overflow: hidden;
            border: 0; opacity: 0; transition: opacity 0.25s ease;
            contain: layout paint;
            display: flex; justify-content: center; align-items: flex-start;
            background: rgba(128,128,128,0.05); border-radius: 4px;
            position: relative;
        }
        .bsky-dl-modal.expanded .bsky-dl-preview {
            opacity: 1;
            border: 1px solid rgba(128,128,128,0.2);
            padding: 10px; overflow-y: auto;
        }
        .bsky-dl-close-preview {
            position: absolute; top: 5px; right: 10px;
            font-size: 24px; cursor: pointer; opacity: 0.6; z-index: 10;
        }
        .bsky-dl-close-preview:hover { opacity: 1; color: #e11d48; }

        /* Preview Card */
        .bsky-card { width: 100%; height: 100%; overflow-y: auto; }
        .bsky-card-header { display: flex; align-items: center; margin-bottom: 10px; }
        .bsky-card-avatar { width: 40px; height: 40px; border-radius: 50%; margin-right: 10px; object-fit: cover; }
        .bsky-card-user { display: flex; flex-direction: column; }
        .bsky-card-name { font-weight: bold; font-size: 15px; }
        .bsky-card-handle { font-size: 13px; opacity: 0.7; }
        .bsky-card-text { font-size: 15px; margin-bottom: 10px; white-space: pre-wrap; line-height: 1.4; }

        .bsky-card-media {
            display: grid; gap: 4px; margin-bottom: 10px; border-radius: 8px; overflow: hidden;
            width: 100%;
        }
        .bsky-media-1 { grid-template-columns: 1fr; }
        .bsky-media-2, .bsky-media-3, .bsky-media-4 { grid-template-columns: 1fr 1fr; }
        /* More than four (galleries go to ten): five square thumbnails to a
           row, each cropped to fill, as the image dialog lays them out,
           instead of two columns of images up to 300px tall each */
        .bsky-media-many { grid-template-columns: repeat(5, minmax(0, 1fr)); }
        .bsky-media-many .bsky-card-img { height: auto; max-height: none; aspect-ratio: 1; object-fit: cover; }

        .bsky-card-img {
            width: 100%; height: auto; max-height: 300px;
            object-fit: contain; background: #000;
            display: block; margin: 0 auto;
        }
        .bsky-card-date { font-size: 12px; opacity: 0.6; }
        .bsky-card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; }

        .bsky-dl-modal-footer { margin-top: 15px; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
        .bsky-dl-footer-group { display: flex; gap: 10px; }
        .bsky-dl-modal-close {
            background: transparent; color: inherit; border: 1px solid currentColor; padding: 8px 16px;
            border-radius: 4px; cursor: pointer; font-weight: bold; opacity: 0.7;
        }
        .bsky-dl-modal-close:hover { opacity: 1; }
        .bsky-dl-modal-close.danger { color: #e11d48; border-color: #e11d48; }
        .bsky-dl-modal-close.danger:hover { background: #e11d48; color: white; }

        /* Settings Preview Box */
        .bsky-dl-preview-box {
            margin-bottom: 10px; padding: 8px;
            background: rgba(32, 139, 254, 0.08);
            border: 1px solid rgba(32, 139, 254, 0.25);
            border-radius: 4px;
            font-size: 12px; font-family: monospace;
            word-break: break-all;
        }
        .bsky-dl-preview-box .bsky-dl-preview-label { font-weight: bold; margin-bottom: 4px; opacity: 0.8; }

        /* Secondary button variant */
        .bsky-dl-btn-primary.secondary { background: transparent; color: #208bfe; border: 2px solid #208bfe; }
        .bsky-dl-btn-primary.secondary:hover { background: rgba(32, 139, 254, 0.1); }

        /* Cancel/text button variant */
        .bsky-dl-btn-text {
            background: transparent; color: inherit; border: none;
            padding: 8px; cursor: pointer; font-size: 13px; opacity: 0.7;
        }
        .bsky-dl-btn-text:hover { opacity: 1; text-decoration: underline; }

        /* Video Play Overlay */
        .bsky-card-play {
            position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.6); border-radius: 50%;
            width: 40px; height: 40px;
            display: flex; align-items: center; justify-content: center;
            color: white; pointer-events: none;
        }

        /* What's New Modal */
        .bsky-wn-modal {
            position: fixed; top: 20px; right: 20px; width: 300px;
            background: #fff; color: #000;
            border-radius: 8px; padding: 16px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            z-index: 2147483647; border: 1px solid rgba(128,128,128,0.2);
            animation: slideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        body.bsky-dl-dark .bsky-wn-modal { background: #161e27; color: #fff; border-color: #2e4052; }
        @keyframes slideIn { from { transform: translateX(120%); } to { transform: translateX(0); } }

        .bsky-wn-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
        .bsky-wn-title { font-weight: 700; font-size: 16px; display: flex; align-items: center; gap: 6px; }
        .bsky-wn-tag { background: #208bfe; color: white; font-size: 10px; padding: 2px 6px; border-radius: 4px; }

        .bsky-wn-close { cursor: pointer; font-size: 20px; opacity: 0.5; line-height: 1; }
        .bsky-wn-close:hover { opacity: 1; }

        .bsky-wn-list { list-style: none; padding: 0; margin: 0; font-size: 13px; line-height: 1.5; opacity: 0.9; }
        .bsky-wn-list li { margin-bottom: 8px; display: flex; gap: 8px; }
        .bsky-wn-list li:before { content: "•"; color: #208bfe; font-weight: bold; }
    `;

  // Add styles to the document
  if (typeof GM_addStyle !== "undefined") {
    GM_addStyle(css);
  } else {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
  }

  // Match Bluesky's actual theme (light/dim/dark) instead of the OS theme —
  // luminance check on the body background, like the Twitter script
  function updateTheme() {
    const parts = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
    let isDark;
    if (parts && parts.length >= 3 && (parts.length < 4 || parseFloat(parts[3]) > 0)) {
      isDark = 0.299 * parts[0] + 0.587 * parts[1] + 0.114 * parts[2] < 128;
    } else {
      // Transparent/unreadable background — fall back to the OS preference
      isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    document.body.classList.toggle("bsky-dl-dark", isDark);
  }

  const themeObserver = new MutationObserver(updateTheme);
  themeObserver.observe(document.body, { attributes: true, attributeFilter: ["style", "class"] });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
  updateTheme();

  // Apply hover-only overlay-button mode if enabled
  if (GM_getValue("hover_buttons", false)) {
    document.body.classList.add("bsky-dl-hover");
  }

  // Register Menu Commands
  GM_registerMenuCommand("Settings", openSettings);
  GM_registerMenuCommand("View History", viewHistory);
  GM_registerMenuCommand("Export History (JSON)", exportHistory);
  GM_registerMenuCommand("Download All Visible Media", downloadAllVisible);
  GM_registerMenuCommand("Copy Diagnostic Report", copyDiagnostics);

  // Pick up filename template changes saved in another tab
  GM_addValueChangeListener("filename", (_key, _old, newVal, remote) => {
    if (remote) filenameTemplate = newVal;
  });

  // Refreshes every visible button's downloaded state from downloadHistory
  function refreshAllButtonStates() {
    document.querySelectorAll(".bsky-dl-btn").forEach(btn => {
      if (btn.classList.contains("loading")) return;
      const id = btn.dataset.historyId;
      if (!id) return;
      if (downloadHistory[id]) {
        markButtonAsDownloaded(btn);
      } else {
        revertButton(btn);
      }
    });

    document.querySelectorAll(".bsky-dl-all-btn").forEach(btn => {
      if (btn.classList.contains("loading")) return;
      const post = btn.closest(CONFIG.selectors.postItem);
      if (post) updatePostButtonState(post, btn);
    });
  }

  // Sync history across tabs when another tab writes
  GM_addValueChangeListener("dl_history", (_key, _old, newVal, remote) => {
    if (!remote) return;
    downloadHistory = mergeRemoteHistory(newVal);
    refreshAllButtonStates();
  });

  // Sync the share-button toggle across tabs
  GM_addValueChangeListener("enable_share_button", (_key, _old, newVal, remote) => {
    if (!remote) return;
    shareEnabled = !!newVal;
    applyShareButtonsToggle();
  });

  // Sync the drop-to-open button across tabs
  GM_addValueChangeListener("drop_to_open", (_key, _old, newVal, remote) => {
    if (!remote) return;
    dropEnabled = !!newVal;
    ensureDropButton(document.body);
  });

  // Sync the keyboard shortcuts across tabs
  GM_addValueChangeListener("keyboard_shortcuts", (_key, _old, newVal, remote) => {
    if (!remote) return;
    keysEnabled = !!newVal;
    applyShortcutSetting();
  });

  // ...and whether their keys are drawn on the buttons (on unless stored off)
  GM_addValueChangeListener("keyboard_hints", (_key, _old, newVal, remote) => {
    if (!remote) return;
    keyHintsEnabled = !!(newVal ?? true);
    applyShortcutSetting();
  });

  // Sync hover-only overlay mode across tabs
  GM_addValueChangeListener("hover_buttons", (_key, _old, newVal, remote) => {
    if (remote) document.body.classList.toggle("bsky-dl-hover", !!newVal);
  });

  // Adds/removes share buttons on all visible posts to match shareEnabled
  function applyShareButtonsToggle() {
    if (shareEnabled) {
      document.querySelectorAll(CONFIG.selectors.bookmark).forEach((btn) => injectShareButton(btn));
    } else {
      document.querySelectorAll(".bsky-share-btn").forEach((btn) => btn.remove());
    }
  }

  // One-paste bug report: everything needed to diagnose an issue, and
  // nothing sensitive (no cookies, no tokens)
  async function copyDiagnostics() {
    const settings = {};
    for (const key of [
      "filename", "save_history", "enable_packaging", "skip_downloaded",
      "like_on_download", "gif_video_format", "hover_buttons", "backfill_history",
      "combine_images", "pick_images", "embed_metadata", "embed_metadata_fields", "drop_to_open",
      "keyboard_shortcuts", "keyboard_hints", "last_version",
    ]) {
      settings[key] = GM_getValue(key, null);
    }
    const report = {
      script: `${GM_info.script.name} v${GM_info.script.version}`,
      manager: `${GM_info.scriptHandler} ${GM_info.version}`,
      browser: navigator.userAgent,
      page: location.pathname,
      settings,
      historyEntries: Object.keys(downloadHistory).length,
      rateLimit: { ...rateLimit, cooldownActive: Date.now() < apiCooldownUntil },
      apiCacheSize: apiCache.size,
      jszipLoaded: typeof JSZip !== "undefined",
      buttons: {
        total: document.querySelectorAll(".bsky-dl-btn").length,
        downloaded: document.querySelectorAll(".bsky-dl-btn.downloaded").length,
        failed: document.querySelectorAll(".bsky-dl-btn.failed").length,
        downloadAll: document.querySelectorAll(".bsky-dl-all-btn").length,
      },
      // Why the drop-to-open button may be missing: whether it is on the
      // page, and whether the sidebar guard moved it inline
      dropButton: {
        placed: !!dropRef?.isConnected,
        inline: dropRef?.classList.contains("bsky-dl-drop-inline") || false,
      },
      // The keyboard shortcuts: whether the window listener is in, and how
      // many buttons carry a keycap text right now
      keyboard: {
        listening: keyListening,
        labelled: document.querySelectorAll("[data-bsky-dl-key]").length,
      },
    };
    const text = JSON.stringify(report, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      alert("BSKY-DL: Diagnostic report copied to clipboard.");
    } catch {
      console.log(text);
      alert("BSKY-DL: Clipboard blocked — report printed to the console instead.");
    }
  }

  // Clicks every pending (non-downloaded) media button currently on screen,
  // paced so the public API isn't hammered
  async function downloadAllVisible() {
    const buttons = [...document.querySelectorAll(".bsky-dl-btn:not(.downloaded):not(.loading)")]
      .filter((btn) => btn.isConnected);
    if (buttons.length === 0) {
      alert("BSKY-DL: No pending media buttons on screen.");
      return;
    }
    // The API's own budget headers say whether this batch can actually finish
    let warning = "";
    if (Date.now() < apiCooldownUntil) {
      warning = `\n\nBluesky is rate limiting requests right now (resets ${rateLimitResetText()}) — most of these will fail.`;
    } else if (rateLimit.remaining !== null && rateLimit.remaining < buttons.length) {
      warning = `\n\nOnly ${rateLimit.remaining} API request(s) left before the limit resets ${rateLimitResetText()} — later items may fail.`;
    }
    if (!confirm(`Download ${buttons.length} visible media item(s)?\nDownloads are paced to be gentle on the API.${warning}`)) return;

    // Resolve every post's metadata up front in batches of 25 rather than one
    // request per button. Failures here are silent by design — each button
    // still falls back to its own fetch
    try {
      notifier.start();
      notifier.progress("Preparing…");
      // parsePostPath never throws — it returns these sentinels on failure.
      // Quoted media resolves to its PARENT post here, which is exactly what
      // resolveQuotedPostInfo reads from later, so those benefit too
      const targets = buttons
        .map((btn) => parsePostPath(btn))
        .filter((t) => t.postId !== "00000" && t.username !== "unknown");
      await prewarmPostCache(targets);
    } catch (err) {
      console.debug("BSKY-DL: batch pre-warm skipped", err);
    } finally {
      notifier.progress(null);
    }

    // History writes are held while the batch runs and go out together every
    // HISTORY_FLUSH_MS, instead of one whole-history write per file
    historyHolds++;
    let lastFlush = Date.now();
    try {
      for (const btn of buttons) {
        if (!btn.isConnected) continue; // page scrolled/re-rendered meanwhile
        if (Date.now() - lastFlush >= HISTORY_FLUSH_MS) {
          lastFlush = Date.now();
          flushHistory();
        }
        btn.click();
        // Jittered rather than fixed — a perfectly uniform interval is itself a
        // machine-legible pattern
        await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 700));
      }
    } finally {
      // Clicked downloads wait in queueDownload: let go of the saves once
      // everything queued so far has run (not awaited, the command is done)
      queueDownload(async () => {}).catch(() => {}).then(releaseHistory);
    }
  }

  // ========================================================================
  // 3. OBSERVER LOGIC
  // ========================================================================

  // Helper to process a single media item (image or video)
  const processMediaItem = (item, isVideo) => {
    if (!processedMedia.has(item)) {
      processedMedia.add(item);
      const post = item.closest(CONFIG.selectors.postItem);
      injectDownloadButton(item, isVideo, post);

      // Try to inject "Download All" if we found media but missed the bookmark button
      if (post) {
        const bookmark = post.querySelector(CONFIG.selectors.bookmark);
        if (bookmark) injectDownloadAllButton(bookmark);
      }

      // Keyboard shortcuts: the post's buttons are labelled when the scan
      // ends (processPendingNodes drains the queue), the OUTER post — for a
      // quoted image `post` above is the quote embed
      if (keysEnabled) {
        const outer = outerPost(item);
        if (outer) keyLabelQueue.add(outer);
      }
    }
  };

  // Scan a specific node (and its children) for actionable elements
  const scanNode = (node) => {
    // Skip our own injected UI — this also prevents download buttons from
    // being injected onto thumbnail images inside the history preview modal
    if (node.closest(".bsky-dl-btn, .bsky-dl-all-btn, .bsky-dl-overlay, .bsky-dl-notifier, .bsky-wn-modal, .bsky-dl-nav-item, .bsky-dl-nav-menu, .bsky-dl-drop")) {
      return;
    }

    // A. SIDEBAR: keep the script's "Downloads" item under the Settings item,
    // and the drop-to-open button on the page while the sidebar is
    ensureNavButton(node);
    ensureDropButton(node);

    // B. POST ACTIONS: Check for Bookmark buttons to inject "Download All"
    // and the optional share button next to them
    if (node.matches(CONFIG.selectors.bookmark)) {
      injectDownloadAllButton(node);
      injectShareButton(node);
    } else {
      node
        .querySelectorAll(CONFIG.selectors.bookmark)
        .forEach((btn) => {
          injectDownloadAllButton(btn);
          injectShareButton(btn);
        });
    }

    // C. MEDIA (images + videos in a single query)
    if (node.matches(MEDIA_SELECTOR)) {
      processMediaItem(node, node.tagName === "VIDEO");
    } else {
      node
        .querySelectorAll(MEDIA_SELECTOR)
        .forEach((el) => processMediaItem(el, el.tagName === "VIDEO"));
    }
  };

  // React recycles DOM nodes during virtual scrolling: when a tracked media
  // element's src/poster changes in place, rebuild its button so state from
  // the previous post doesn't leak onto the new one
  const refreshMediaButton = (target) => {
    if (!(target instanceof HTMLElement) || !processedMedia.has(target)) return;
    processedMedia.delete(target);
    const oldBtn = target.parentElement?.parentElement?.querySelector(".bsky-dl-btn");
    if (oldBtn) oldBtn.remove();
    // Runs outside an observer drain — drop any memoized media list for this
    // container so re-injection sees the post's current media
    const post = target.closest(CONFIG.selectors.postItem);
    if (post) mediaScanCache.delete(post);
    if (target.matches(MEDIA_SELECTOR)) {
      processMediaItem(target, target.tagName === "VIDEO");
    }
    // No drain follows an attribute change, so the new button is labelled
    // here, from the OUTER post of the target and never from `post` above:
    // for a quoted image that is the quote embed, which also matches the
    // quote-post selector, so its media would be counted as the post's own
    // (D1 where the quoted image is ⇧D1)
    if (keysEnabled) {
      const outer = outerPost(target);
      if (outer) labelShortcutButtons(outer);
    }
    // The recycled node belongs to a different post now — refresh the
    // post-level "Download All" state too
    if (post) updatePostButtonState(post);
  };

  // Batch observer callback with requestAnimationFrame to reduce layout thrashing
  let pendingNodes = [];
  let rafScheduled = false;
  let drainTimer = null;

  const processPendingNodes = () => {
    rafScheduled = false;
    clearTimeout(drainTimer);
    drainTimer = null;
    const nodes = pendingNodes;
    pendingNodes = [];
    mediaScanCache = new WeakMap();
    for (const node of nodes) {
      if (!node.isConnected) continue;
      scanNode(node);
    }
    // Keyboard shortcuts: every button the scan placed is in, so label the
    // posts it touched (a post that left the page meanwhile is skipped)
    if (keyLabelQueue.size) {
      const posts = [...keyLabelQueue];
      keyLabelQueue.clear();
      if (keysEnabled) {
        for (const post of posts) {
          if (post.isConnected) labelShortcutButtons(post);
        }
      }
    }
  };

  const handleMutations = (mutationList) => {
    for (const mutation of mutationList) {
      if (mutation.type === "attributes") {
        // A video is told apart by its poster. Its src is the player's to
        // set (a stream attached, a blob URL), and rebuilding the button for
        // that orphaned a download in progress on the old one
        if (mutation.attributeName === "src" && mutation.target.tagName === "VIDEO") continue;
        refreshMediaButton(mutation.target);
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node instanceof HTMLElement) {
          pendingNodes.push(node);
        }
      }
    }
    if (pendingNodes.length > 0 && !rafScheduled) {
      rafScheduled = true;
      requestAnimationFrame(processPendingNodes);
      // rAF never fires while the tab is hidden; a timer backstop keeps the
      // queue drained so it can't grow unboundedly in background tabs
      drainTimer = setTimeout(processPendingNodes, 300);
    }
  };

  // Initialize the observer on the entire document body
  new MutationObserver(handleMutations).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["src", "poster"],
  });

  // The sidebar is rendered once at app start and can already be on the page
  // by the time the script runs — the observer only reports what comes after
  ensureNavButton(document.body);
  ensureDropButton(document.body);

  // ========================================================================
  // 4. UI INJECTION & EVENT HANDLING
  // ========================================================================

  // Settings Modal
  function openSettings() {
    closeDownloadDialog();
    const { overlay, removeOverlay } = createModalOverlay();

    const modal = createElement("div", { class: "bsky-dl-modal settings" });
    const title = createElement("h3", {}, {}, "Download Settings");

    // Option Groups using helper
    const historyGroup = createCheckboxOption("Remember download history", "save_history", true);
    const packagingGroup = createCheckboxOption("Package multiple files into a ZIP", "enable_packaging", false);
    const skipGroup = createCheckboxOption(
      "Skip already-downloaded items in \"Download All\"",
      "skip_downloaded",
      false,
    );
    const likeGroup = createCheckboxOption(
      "Like the post after downloading its media",
      "like_on_download",
      false,
    );
    const pickGroup = createCheckboxOption(
      "Ask which images to download on a multi-image post",
      "pick_images",
      false,
    );
    const combineGroup = createCheckboxOption(
      "Offer to combine a multi-image post into one image (for split panoramas; re-encodes JPEGs)",
      "combine_images",
      false,
    );
    // Where each item goes (Off / Authors / Title / Comments), shown only
    // while the "Write post info" box is ticked. A change is merged over the
    // defaults and the map as stored NOW — read again, not kept from when
    // Settings opened, so Settings open in two tabs cannot put back a row
    // the other one changed. A missing key or an older install lands on the
    // default for it, and a stored value that is not a plain object is
    // dropped rather than spread into the map
    const metaPanel = metaFieldsPanel(GM_getValue("embed_metadata_fields", null), (key, value) => {
      const stored = GM_getValue("embed_metadata_fields", null);
      const kept = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
      GM_setValue("embed_metadata_fields", { ...fileMetaDefaultFields(), ...kept, [key]: value });
    });
    const metaGroup = createCheckboxOption(
      "Write post info into each file (shown in Windows file properties; GIFs can't hold it)",
      "embed_metadata",
      false,
      (checked) => {
        metaPanel.hidden = !checked;
        metaInput.setAttribute("aria-expanded", String(checked));
      },
    );
    const metaInput = metaGroup.querySelector("input");
    metaPanel.hidden = !metaInput.checked;
    metaInput.setAttribute("aria-controls", metaPanel.id);
    metaInput.setAttribute("aria-expanded", String(metaInput.checked));
    const backfillGroup = createCheckboxOption(
      "Backfill history details (fetches missing text/avatars/thumbnails while the history viewer is open)",
      "backfill_history",
      false,
    );
    // GIF downloads: Bluesky serves GIFs as MP4 video, so a real GIF/WebP is
    // produced by converting the video client-side (applies only to GIFs)
    const gifLabel = createElement(
      "label",
      { class: "bsky-dl-label bsky-dl-label-select" },
      { display: "flex", alignItems: "center" },
    );
    gifLabel.appendChild(document.createTextNode("GIF downloads: "));
    const gifSelect = createElement("select", { class: "bsky-dl-select" });
    [
      ["mp4", "Original video (MP4)"],
      ["gif", "Convert to GIF"],
      ["webp", "Convert to WebP (smaller)"],
    ].forEach(([value, text]) => {
      gifSelect.appendChild(createElement("option", { value }, {}, text));
    });
    gifSelect.value = GM_getValue("gif_video_format", "mp4");
    gifSelect.onchange = () => GM_setValue("gif_video_format", gifSelect.value);
    gifLabel.appendChild(gifSelect);
    const hoverGroup = createCheckboxOption(
      "Show image buttons only on hover",
      "hover_buttons",
      false,
      (checked) => document.body.classList.toggle("bsky-dl-hover", checked),
    );

    // Share link button: toggle plus its domain picker, one row in "Buttons"
    const shareGroup = createElement("div");
    const shareToggleLabel = createElement(
      "label",
      { class: "bsky-dl-label" },
      { display: "flex", alignItems: "center", cursor: "pointer" },
    );
    const shareToggle = createElement(
      "input",
      { type: "checkbox" },
      { marginRight: "8px" },
    );
    shareToggle.checked = GM_getValue("enable_share_button", false);
    shareToggleLabel.appendChild(shareToggle);
    shareToggleLabel.appendChild(document.createTextNode("Enable share link button"));
    shareGroup.appendChild(shareToggleLabel);

    const shareDomainWrapper = createElement(
      "div",
      {},
      { display: shareToggle.checked ? "block" : "none", marginTop: "8px" },
    );
    const shareDomainLabel = createElement(
      "label",
      { class: "bsky-dl-label bsky-dl-label-select" },
      { display: "flex", alignItems: "center" },
    );
    shareDomainLabel.appendChild(document.createTextNode("Share link domain: "));
    const shareSelect = createElement("select", { class: "bsky-dl-select" });
    ["bsky.app", "fxbsky.app"].forEach((d) => {
      shareSelect.appendChild(createElement("option", { value: d }, {}, d));
    });
    shareSelect.appendChild(createElement("option", { value: "custom" }, {}, "Custom..."));
    const currentShareDomain = GM_getValue("share_domain", "bsky.app");
    shareSelect.value = currentShareDomain;
    shareDomainLabel.appendChild(shareSelect);
    shareDomainWrapper.appendChild(shareDomainLabel);

    const shareCustomInput = createElement(
      "input",
      { type: "text", placeholder: "Enter custom domain..." },
      {
        width: "100%", marginTop: "8px", boxSizing: "border-box",
        padding: "6px 8px",
        display: currentShareDomain === "custom" ? "block" : "none",
      },
    );
    shareCustomInput.value = GM_getValue("share_domain_custom", "");
    shareDomainWrapper.appendChild(shareCustomInput);
    shareGroup.appendChild(shareDomainWrapper);

    shareToggle.onchange = () => {
      shareEnabled = shareToggle.checked;
      GM_setValue("enable_share_button", shareEnabled);
      shareDomainWrapper.style.display = shareEnabled ? "block" : "none";
      applyShareButtonsToggle();
    };
    shareSelect.onchange = () => {
      GM_setValue("share_domain", shareSelect.value);
      shareCustomInput.style.display = shareSelect.value === "custom" ? "block" : "none";
    };
    shareCustomInput.onchange = () => {
      GM_setValue("share_domain_custom", shareCustomInput.value.trim());
    };

    // Drop-to-open button: above the scroll-to-top arrow, applied live (and
    // synced across tabs); see ensureDropButton
    const dropGroup = createCheckboxOption(
      "Show a button you can drop a downloaded file on to open its post",
      "drop_to_open",
      false,
      (checked) => {
        dropEnabled = checked;
        ensureDropButton(document.body);
      },
    );

    // Keyboard shortcuts: right after the drop-to-open row, with the keys
    // table, a note and the hints box under it while it is ticked. Applied
    // live (and synced across tabs); see applyShortcutSetting
    const keyPanel = keyShortcutsPanel();
    const keysGroup = createCheckboxOption(
      "Download with keyboard shortcuts",
      "keyboard_shortcuts",
      false,
      (checked) => {
        keysEnabled = checked;
        keyPanel.hidden = !checked;
        keysInput.setAttribute("aria-expanded", String(checked));
        applyShortcutSetting();
      },
    );
    const keysInput = keysGroup.querySelector("input");
    keyPanel.hidden = !keysInput.checked;
    keysInput.setAttribute("aria-controls", keyPanel.id);
    keysInput.setAttribute("aria-expanded", String(keysInput.checked));

    // Section: file names (full width, below the two columns)
    const fileGroup = createElement("div", { class: "bsky-dl-option-group bsky-dl-section" });
    fileGroup.appendChild(createElement("h4", { class: "bsky-dl-section-title" }, {}, "File names"));

    // Preview Box
    const previewContainer = createElement(
      "div",
      { class: "bsky-dl-preview-box" },
    );
    const previewLabel = createElement(
      "div",
      { class: "bsky-dl-preview-label" },
      {},
      "Preview:",
    );
    const previewText = createElement("div", {}, {}, "");
    previewContainer.appendChild(previewLabel);
    previewContainer.appendChild(previewText);

    const label = createElement(
      "label",
      { class: "bsky-dl-label" },
      {},
      "File Name Pattern",
    );

    const textarea = createElement("textarea", {
      class: "bsky-dl-textarea",
      spellcheck: "false",
    });
    textarea.value = GM_getValue("filename", CONFIG.defaultTemplate);

    const updatePreview = () => {
      previewText.textContent = previewFilename(textarea.value);
    };

    textarea.addEventListener("input", updatePreview);

    // Tags Helper
    const tagsContainer = createElement("div", { class: "bsky-dl-tags" });
    const tags = [
      { tag: "<%uname>", desc: "Short username (e.g. oh8)" },
      { tag: "<%username>", desc: "Full username (e.g. oh8.bsky.social)" },
      { tag: "<%handle>", desc: "Short for .bsky.social, full for custom domains" },
      { tag: "<%display_name>", desc: "Display name (e.g. Oh Eight)" },
      { tag: "<%post_id>", desc: "Post ID (e.g. 3krmccyl4722w)" },
      { tag: "<%post_time>", desc: "Post Timestamp (e.g. 1715347800000)" },
      { tag: "<%post_time:YYYY-MM-DD hh.mm.ss>", desc: "Post date and time in your own time zone. Edit the format after the colon: YYYY YY MM MMM DD hh mm ss, h2 = 12-hour clock, ap = AM/PM" },
      { tag: "<%timestamp>", desc: "Download Timestamp (e.g. 1550557810891)" },
      { tag: "<%timestamp:YYYY-MM-DD hh.mm.ss>", desc: "Download date and time in your own time zone. Edit the format after the colon: YYYY YY MM MMM DD hh mm ss, h2 = 12-hour clock, ap = AM/PM" },
      { tag: "<%img_num>", desc: "Image Number (e.g. 0, 1, 2)" },
      { tag: "<%title>", desc: "Alt Text (from image description)" },
      { tag: "<%width>", desc: "Original width in pixels (e.g. 1920)" },
      { tag: "<%height>", desc: "Original height in pixels (e.g. 1080)" },
      { tag: "<%original_ext>", desc: "Original file format (e.g. png, jpg)" },
    ];

    tags.forEach((t) => {
      const tagEl = createElement(
        "span",
        { class: "bsky-dl-tag", title: t.desc },
        {},
        t.tag,
      );
      tagEl.onclick = () => {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.value =
          textarea.value.substring(0, start) +
          t.tag +
          textarea.value.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + t.tag.length;
        textarea.focus();
        updatePreview();
      };
      tagsContainer.appendChild(tagEl);
    });

    fileGroup.appendChild(previewContainer);
    fileGroup.appendChild(label);
    fileGroup.appendChild(textarea);
    fileGroup.appendChild(tagsContainer);

    // Initialize Preview
    updatePreview();

    const saveBtn = createElement(
      "button",
      { class: "bsky-dl-btn-primary" },
      {},
      "Save",
    );
    saveBtn.onclick = () => {
      GM_setValue("filename", textarea.value);
      filenameTemplate = textarea.value;
      removeOverlay();
    };

    const footer = createElement("div", { class: "bsky-dl-modal-footer" }, { justifyContent: "flex-end" });
    const closeBtn = createElement(
      "button",
      { class: "bsky-dl-modal-close" },
      {},
      "Cancel",
    );
    closeBtn.onclick = () => removeOverlay();

    footer.appendChild(closeBtn);

    // Titled sections in two columns (one column under 640px), then the
    // full-width file-name section. A single stack of bordered rows had
    // outgrown short viewports
    const columns = createElement("div", { class: "bsky-dl-settings-cols" });
    const leftCol = createElement("div", { class: "bsky-dl-settings-col" });
    const rightCol = createElement("div", { class: "bsky-dl-settings-col" });
    leftCol.appendChild(createSettingsSection("Downloads", [
      packagingGroup, skipGroup, gifLabel, likeGroup, pickGroup, combineGroup, metaGroup, metaPanel,
    ]));
    rightCol.appendChild(createSettingsSection("History", [historyGroup, backfillGroup]));
    rightCol.appendChild(createSettingsSection("Buttons", [hoverGroup, shareGroup, dropGroup, keysGroup, keyPanel]));
    columns.appendChild(leftCol);
    columns.appendChild(rightCol);

    modal.appendChild(title);
    modal.appendChild(columns);
    modal.appendChild(fileGroup);
    modal.appendChild(saveBtn);
    modal.appendChild(footer);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
  }

  // Injects the "Download All" button into the post footer
  function injectDownloadAllButton(bookmarkBtn) {
    if (processedBookmarks.has(bookmarkBtn)) return;

    const postContainer = bookmarkBtn.closest(CONFIG.selectors.postItem);
    if (!postContainer) return;

    // Fast path: skip full querySelectorAll + filtering when no media exists
    if (!postContainer.querySelector(MEDIA_SELECTOR)) return;

    const mainMedia = getValidMedia(postContainer);
    const quotedMedia = getQuotedMedia(postContainer);
    if (mainMedia.length === 0 && quotedMedia.length === 0) return;

    const container = bookmarkBtn.parentNode;
    if (!container) return;

    processedBookmarks.add(bookmarkBtn);

    // Create the button element
    const downloadAllBtn = document.createElement("button");
    downloadAllBtn.type = "button";
    downloadAllBtn.className = "bsky-dl-all-btn";
    downloadAllBtn.title = "Download All Media";
    downloadAllBtn.setAttribute("aria-label", "Download all media");
    downloadAllBtn.innerHTML = SVG_ICON;

    // Insert before the bookmark button
    container.insertBefore(downloadAllBtn, bookmarkBtn);

    // Keyboard shortcuts: label this post's buttons when the scan ends
    if (keysEnabled) {
      const outer = outerPost(postContainer);
      if (outer) keyLabelQueue.add(outer);
    }

    // Initial state check (turn green if already downloaded)
    if (mainMedia.length > 0) {
      updatePostButtonState(postContainer, downloadAllBtn, mainMedia);
    }

    // Click Handler for Download All
    downloadAllBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      downloadPostMedia(postContainer, downloadAllBtn, null);
    });
  }

  // Download All's flow for one post, shared by the button's click and the
  // keyboard shortcuts. `which` says whose media to take when the post has its
  // own and a quoted post's: null asks (selectPostDialog), "original" takes the
  // post's own (the quoted post's when it has none), "quoted" the quoted post's
  // (nothing when there is none). A call for a button whose download is still
  // being set up or run returns at once; the guard is taken before the first
  // await and released on every way out.
  async function downloadPostMedia(postContainer, downloadAllBtn, which) {
    if (postDownloadsRunning.has(downloadAllBtn)) return;
    postDownloadsRunning.add(downloadAllBtn);

    try {
      // Re-query at click time (React may reuse DOM nodes)
      const currentMain = getValidMedia(postContainer);
      const currentQuoted = getQuotedMedia(postContainer);
      if (which === "quoted" && currentQuoted.length === 0) return;

      let items;
      let postInfo = null;

      if (currentMain.length > 0 && currentQuoted.length > 0) {
        // Both original and quoted post have media — ask the user, unless the
        // caller already chose
        const quoteContainer = currentQuoted[0].closest(CONFIG.selectors.quotePost);
        let choice = which;
        if (!choice) {
          const mainHandle = parsePostPath(currentMain[0]).handle;
          const ariaLabel = quoteContainer?.getAttribute("aria-label") ?? "";
          const quotedHandle = ariaLabel.replace(/^Post by\s+/i, "") || "quoted post";

          choice = await selectPostDialog(mainHandle, quotedHandle, keysEnabled);
          if (!choice) return;
        }

        if (choice === "quoted") {
          const resolved = await resolveQuotedPostInfo(quoteContainer);
          if (!resolved) return;
          items = currentQuoted;
          postInfo = resolved;
        } else {
          items = currentMain;
        }
      } else if (currentQuoted.length > 0) {
        // Only quoted post has media
        const quoteContainer = currentQuoted[0].closest(CONFIG.selectors.quotePost);
        const resolved = await resolveQuotedPostInfo(quoteContainer);
        if (!resolved) return;
        items = currentQuoted;
        postInfo = resolved;
      } else {
        items = currentMain;
      }

      if (items.length === 0) return;

      // Optional: one dialog for an all-image post, serving two settings —
      // pick which images to download and/or stitch them side by side into
      // one file. It shows the post's own thumbnails
      let combine = null;
      let picked = null;
      const pickImages = GM_getValue("pick_images", false);
      const combineImages = GM_getValue("combine_images", false);
      if ((pickImages || combineImages) && items.length > 1
        && items.every((el) => el.tagName === "IMG")) {
        const choice = await selectImagesDialog(
          items.map((el) => el.currentSrc || el.src),
          { pick: pickImages, combine: combineImages, keys: keysEnabled },
        );
        if (!choice) return;
        if (choice.layout === "row") combine = choice;
        // null = every image, so an untouched dialog behaves exactly as a
        // plain Download All
        if (choice.picked.length < items.length) picked = choice.picked;
      }

      markButtonAsLoading(downloadAllBtn);

      // Queue the download itself, but NOT the dialogs above — a prompt that
      // waits behind someone else's download would look broken
      await queueDownload(async () => {
        if (combine) {
          await downloadAllCombined(items, postContainer, downloadAllBtn, postInfo, combine.reverse, picked);
          return;
        }
        const enablePackaging = GM_getValue("enable_packaging", false);
        const useZip = enablePackaging && (picked ?? items).length > 1;

        if (useZip && typeof JSZip !== "undefined") {
          await downloadAllZip(items, postContainer, downloadAllBtn, postInfo, picked);
        } else {
          if (useZip) {
            console.warn("BSKY-DL: JSZip not loaded, downloading files individually.");
            if (!zipWarned) {
              zipWarned = true;
              alert("BSKY-DL: ZIP packaging unavailable (JSZip failed to load — CDN blocked?). Files will download individually.");
            }
          }
          const anyFailed = await downloadAllSequential(items, postContainer, postInfo, picked);
          downloadAllBtn.classList.remove("loading");
          if (anyFailed) {
            markButtonAsFailed(downloadAllBtn);
          }
        }
      });
    } catch (err) {
      console.error("BSKY-DL: Download All failed.", err);
      markButtonAsFailed(downloadAllBtn);
    } finally {
      postDownloadsRunning.delete(downloadAllBtn);
    }
  }

  // Injects the optional share-link button into the post footer (next to the
  // bookmark button). DOM-presence check instead of a WeakSet so buttons can
  // be removed and re-added when the setting is toggled.
  function injectShareButton(bookmarkBtn) {
    if (!shareEnabled) return;
    const container = bookmarkBtn.parentNode;
    if (!container || container.querySelector(".bsky-share-btn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bsky-share-btn";
    btn.title = "Copy Share Link";
    btn.setAttribute("aria-label", "Copy share link");
    btn.innerHTML = '<span class="bsky-share-copy">📋︎</span><span class="bsky-share-copied">✓</span>';

    container.insertBefore(btn, bookmarkBtn);

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      copyShareLink(bookmarkBtn, btn);
    });
  }

  // Copies the post URL with the configured share domain to the clipboard
  async function copyShareLink(anchorElement, btn) {
    if (btn.classList.contains("copied")) return;

    const link = getPostLink(anchorElement);
    const match = link.match(CONFIG.postUrlRegex);
    if (!match) {
      const oldTitle = btn.title;
      btn.title = "No post link found";
      setTimeout(() => { btn.title = oldTitle; }, 2000);
      return;
    }

    let domain = GM_getValue("share_domain", "bsky.app");
    if (domain === "custom") {
      domain = GM_getValue("share_domain_custom", "").trim() || "bsky.app";
    }
    // Validate so a bad custom domain falls back instead of producing junk
    if (!/^[a-z0-9.-]+$/i.test(domain)) domain = "bsky.app";

    const shareUrl = `https://${domain}${match[0]}`;

    let copied = true;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback for insecure contexts / denied clipboard permission
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      copied = document.execCommand("copy");
      ta.remove();
    }

    if (!copied) {
      btn.title = "Copy failed";
      setTimeout(() => { btn.title = "Copy Share Link"; }, 2000);
      return;
    }

    btn.classList.add("copied");
    btn.title = "Link Copied!";
    setTimeout(() => {
      btn.classList.remove("copied");
      btn.title = "Copy Share Link";
    }, 2000);
  }

  // Expanded-view (lightbox) images use the fullsize CDN URL
  function isLightboxImage(element) {
    return element.tagName === "IMG" &&
      element.src.startsWith("https://cdn.bsky.app/img/feed_fullsize");
  }

  // The lightbox renders in a portal with no post links, so post identity,
  // media index, and history keys can't be derived from it. The feed thumbnail
  // showing the same blob (same /plain/{did}/{cid}) is still in the DOM
  // behind the lightbox — resolve everything through it.
  function findFeedCounterpart(element) {
    const match = element.src.match(/\/plain\/([^/]+\/[^/@]+)/);
    if (!match) return null;
    const key = `/plain/${match[1]}`;
    for (const img of document.querySelectorAll('img[src^="https://cdn.bsky.app/img/feed_thumbnail"]')) {
      if (img.src.includes(key)) return img;
    }
    return null;
  }

  // Injects individual download buttons onto images/videos
  // Elements are pre-validated by the MEDIA_SELECTOR (feed images, lightbox images, videos)
  function injectDownloadButton(element, isVideo = false, postItem = null) {
    // Button attaches to grandparent (the image/video wrapper)
    const downloadBtnParent = element.parentElement?.parentElement;
    if (!downloadBtnParent) return;

    // Avoid injecting on very small thumbnails (likely avatars or quote previews)
    if (downloadBtnParent.parentElement?.style.maxWidth === "100px") return;

    // Avoid injecting on external link embed previews (e.g. URL card thumbnails)
    const externalAnchor = element.closest('a[href^="http"]');
    if (externalAnchor) return;

    // Lightbox images resolve identity through their feed-thumbnail counterpart
    const isLightbox = !isVideo && isLightboxImage(element);
    const resolveEl = isLightbox ? (findFeedCounterpart(element) ?? element) : element;

    // Calculate a unique ID for history tracking
    const postContainer =
      postItem ??
      resolveEl.closest(CONFIG.selectors.postItem) ??
      resolveEl.closest(CONFIG.selectors.quotePost);
    const validMedia = getValidMediaCached(postContainer);
    const index = validMedia.indexOf(resolveEl);
    const safeIndex =
      index >= 0 ? index : isVideo ? 0 : getImageNumberDOM(resolveEl);

    // Media inside a quote embed has no link of its own, and getPostLink then
    // falls back to the page address — on a post's own page that is the ID of
    // the post being VIEWED, so the button was keyed to (and went green with)
    // the wrong post. Its identity comes from the API instead, below
    const quoteEmbed = resolveEl.closest(CONFIG.selectors.quotePost);
    const inQuoteEmbed =
      !!quoteEmbed && !!quoteEmbed.parentElement?.closest(CONFIG.selectors.postItem);
    const uniqueId = inQuoteEmbed ? null : getBlobId(resolveEl, safeIndex);
    const isDownloaded = uniqueId && !!downloadHistory[uniqueId];

    // Create the button
    const downloadBtn = document.createElement("button");
    downloadBtn.type = "button";
    downloadBtn.className = isDownloaded
      ? "bsky-dl-btn downloaded"
      : "bsky-dl-btn";
    if (isLightbox) downloadBtn.classList.add("lightbox");
    downloadBtn.setAttribute("aria-label", isVideo ? "Download video" : "Download image");

    downloadBtn.innerHTML = isDownloaded ? SVG_CHECK : SVG_ICON;
    if (uniqueId) downloadBtn.dataset.historyId = uniqueId;

    // Ensure parent is relative so absolute positioning works
    downloadBtnParent.style.position = "relative";
    downloadBtnParent.appendChild(downloadBtn);

    // Async history check for quoted post media (getBlobId fails since
    // quoted posts no longer have <a> tags in the DOM)
    if (!uniqueId) {
      const quoteContainer = resolveEl.closest(CONFIG.selectors.quotePost);
      if (quoteContainer) {
        resolveQuotedPostInfo(quoteContainer).then(info => {
          if (info) {
            const resolvedId = `${info.postId}_${safeIndex}`;
            downloadBtn.dataset.historyId = resolvedId;
            if (downloadHistory[resolvedId]) {
              markButtonAsDownloaded(downloadBtn);
            }
          }
        }).catch(() => {});
      }
    }

    // Click Handler for Single Download
    // Re-derive values at click time to handle React DOM node reuse
    downloadBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();

      // Mark it immediately so a queued click still looks acknowledged
      markButtonAsLoading(downloadBtn);
      notifier.start();

      // Queued: several quick clicks download one after another rather than
      // racing each other for memory and bandwidth
      queueDownload(async () => {
        try {
          const currentUrl = getMediaUrl(element, isVideo);
          // Lightbox: re-resolve the counterpart fresh (React may have recycled it)
          const currentResolveEl = isLightbox
            ? (findFeedCounterpart(element) ?? element)
            : element;
          const currentContainer =
            currentResolveEl.closest(CONFIG.selectors.postItem) ??
          currentResolveEl.closest(CONFIG.selectors.quotePost);
          const currentMedia = currentContainer ? getValidMedia(currentContainer) : [];
          const currentIndex = currentMedia.indexOf(currentResolveEl);
          const currentSafeIndex =
            currentIndex >= 0 ? currentIndex : isVideo ? 0 : getImageNumberDOM(currentResolveEl);

          const data = await prepareDownloadData(currentResolveEl, isVideo, currentSafeIndex);
          if (!data) {
            markButtonAsFailed(downloadBtn);
            notifier.fail();
            return;
          }
          data.btnElement = downloadBtn;

          // Bluesky "GIFs" are MP4 videos — fetchMediaBlob converts one to a
          // real GIF/WebP if the user picked that format (regular videos are
          // unaffected)
          const blob = await fetchMediaBlob(currentUrl, data, element);
          if (blob) {
            sendFile(data, await withFileMeta(blob, data));
            notifier.finish();
            // Quoted media: the quoted post's own bar isn't on screen, and the
            // parent's must not be liked in its place
            if (currentContainer && !isQuotedMedia(currentResolveEl, currentContainer)) {
              likeAfterDownload(currentContainer);
            }
          } else {
            markButtonAsFailed(downloadBtn);
            notifier.fail();
          }
        } catch (err) {
          console.error("BSKY-DL: Download failed.", err);
          markButtonAsFailed(downloadBtn);
          notifier.fail();
        }
      });
    });

    // Prevent dragging the button; stop propagation so press-tracking
    // ancestors (e.g. the lightbox's "Close image viewer" overlay) don't react
    downloadBtn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
  }

  // ========================================================================
  // 5. DATA PREPARATION & LOGIC
  // ========================================================================

  // Derives the short username and display handle from a full username
  function deriveNames(username) {
    const uname = username.split(".")[0];
    const handle = username.endsWith(".bsky.social") ? uname : username;
    return { username, uname, handle };
  }

  // Parses the post URL from DOM to extract user info and post ID
  function parsePostPath(element) {
    try {
      const postPath = getPostLink(element).split("/");
      const username = postPath[2] ?? "unknown";
      const postId = postPath[4] ?? "00000";
      return { ...deriveNames(username), postId };
    } catch (err) {
      console.error("BSKY-DL: Error parsing URL", err);
      return { username: "unknown", uname: "unknown", handle: "unknown", postId: "00000" };
    }
  }

  // Extracts alt text from the nearest aria-label ancestor
  function getAltText(element) {
    try {
      const ariaElem = element.closest("[aria-label]");
      if (ariaElem) {
        return ariaElem.getAttribute("aria-label").replace(SANITIZE_REGEX, "-");
      }
    } catch { /* alt text is best-effort decoration */ }
    return "";
  }

  // Lets a body reader keep its own transfer alive while bytes keep arriving
  const transferTimers = new WeakMap();
  // How long a GM_xmlhttpRequest transfer may go without receiving a byte,
  // and how long the finished file may take to be handed over once the last
  // byte is in (see gmFetchBlob)
  const FETCH_IDLE_MS = 60000;
  const FETCH_DONE_MS = 10 * 60000;

  // fetch() with an IDLE timeout so a stalled connection can't hang a button
  // forever. Deliberately not AbortSignal.timeout(): that measures wall-clock
  // from the start of the fetch and is never reset by incoming data, so a
  // 30s cap made any download slower than size/30s impossible — a 100MB video
  // at 2MB/s needs 50s and could never finish. The timer below is re-armed on
  // every chunk (see blobWithProgress), so it only fires on a real stall.
  function fetchWithTimeout(url, timeoutMs = 15000) {
    const controller = new AbortController();
    let timer = null;
    const arm = (ms = timeoutMs) => {
      clearTimeout(timer);
      timer = setTimeout(() => controller.abort(new Error("Timed out")), ms);
    };
    const disarm = () => clearTimeout(timer);
    arm();
    return fetch(url, { signal: controller.signal }).then(
      (response) => {
        transferTimers.set(response, { arm, disarm });
        return response;
      },
      (err) => {
        disarm();
        throw err;
      },
    );
  }

  // Shows byte progress in the HUD while a download streams in
  function reportBytePct(pct) {
    notifier.progress(`${pct}%`);
  }

  // DID → PDS host, resolved from the DID document and cached for the session.
  // bsky.social routes from its OWN account table rather than the PLC
  // directory, so for anyone who migrated to a self-hosted PDS it 302s to a
  // stale shard and returns 400 RepoDeactivated — a total failure for those
  // accounts. did:web resolves from the domain's well-known instead.
  const pdsCache = new Map();
  async function resolvePdsHost(did) {
    if (!did) return DEFAULT_PDS;
    const cached = pdsCache.get(did);
    if (cached !== undefined) return cached;

    let failed = false;
    const request = (async () => {
      try {
        const url = did.startsWith("did:web:")
          ? `https://${decodeURIComponent(did.slice(8))}/.well-known/did.json`
          : `https://plc.directory/${encodeURIComponent(did)}`;
        const response = await fetchWithTimeout(url, 10000);
        if (!response.ok) {
          // A 404 is an answer (no such DID document); anything else may pass
          failed = response.status !== 404;
          return DEFAULT_PDS;
        }
        const doc = await response.json();
        // Match on the service TYPE — accounts that also run a labeler have
        // several entries, and picking the wrong one misroutes silently
        const service = (doc?.service ?? []).find(
          (s) => s?.type === "AtprotoPersonalDataServer" || s?.id === "#atproto_pds",
        );
        const endpoint = service?.serviceEndpoint;
        return typeof endpoint === "string" && endpoint.startsWith("https://")
          ? endpoint.replace(/\/+$/, "")
          : DEFAULT_PDS;
      } catch (err) {
        console.debug("BSKY-DL: PDS resolution failed, using the default", err);
        failed = true;
        return DEFAULT_PDS;
      }
    })();

    pdsCache.set(did, request);
    const host = await request;
    // A lookup that failed (a timeout, a server error) is not remembered:
    // caching the default for it sent every later download from a self-hosted
    // account to the wrong server until the page was reloaded
    if (failed) pdsCache.delete(did);
    else pdsCache.set(did, host); // replace the promise with the resolved value
    return host;
  }

  // Constructs the sync.getBlob URL for a DID + CID against the author's own PDS
  async function buildGetBlobUrl(did, cid) {
    const host = await resolvePdsHost(did);
    return `${host}/xrpc/com.atproto.sync.getBlob?did=${encodeURIComponent(did)}&cid=${encodeURIComponent(cid)}`;
  }

  // CORS-exempt blob fetch via GM_xmlhttpRequest, for the image CDN:
  // cdn.bsky.app sends no CORS headers, so plain fetch() can't read it.
  // (getBlob on a PDS does send them and goes through fetchWithTimeout.)
  // The timeout is IDLE, not total, as fetchWithTimeout's is: the request's
  // own `timeout` option counts from its start, so a file slower than
  // size / 60s could never finish. The watchdog is re-armed by every
  // progress event and aborts a transfer that has gone quiet for a minute;
  // once every byte is in, the hand-over of the finished file gets the long
  // backstop, since nothing is reported during it.
  function gmFetchBlob(url, mimeType) {
    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest === "undefined") {
        reject(new Error("GM_xmlhttpRequest unavailable"));
        return;
      }
      let request = null;
      let idleTimer = 0;
      const arm = (ms = FETCH_IDLE_MS) => {
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
          reject(new Error("Timeout"));
          try { request?.abort?.(); } catch { /* already settled */ }
        }, ms);
      };
      const disarm = () => clearTimeout(idleTimer);
      arm();
      request = GM_xmlhttpRequest({
        method: "GET",
        url,
        responseType: "blob",
        onprogress: (e) => arm(e && e.total > 0 && e.loaded >= e.total ? FETCH_DONE_MS : FETCH_IDLE_MS),
        onload: (r) => {
          disarm();
          if (r.status >= 200 && r.status < 300 && r.response) {
            const blob = r.response;
            // Force the expected MIME type so the file extension is right
            // (PDSes may respond with application/octet-stream)
            resolve(mimeType && blob.type !== mimeType ? new Blob([blob], { type: mimeType }) : blob);
          } else {
            reject(new Error(`HTTP ${r.status}`));
          }
        },
        onerror: () => { disarm(); reject(new Error("Network Error")); },
        onabort: () => { disarm(); reject(new Error("Aborted")); },
        ontimeout: () => { disarm(); reject(new Error("Timeout")); },
      });
    });
  }

  // ========================================================================
  // GIF/WebP CONVERSION
  // Bluesky serves "GIFs" as MP4 video (the original .gif is discarded), so a
  // real GIF/WebP must be produced by re-encoding the video client-side.
  // Self-contained GIF89a encoder + animated-WebP muxer + MP4 frame-time parser,
  // verified by roundtrip tests against omggif / libwebp.
  // ========================================================================

  // Nearest-colour search over one palette. The entries are sorted by green,
  // and a search walks outward from the wanted green until the green
  // difference alone exceeds the best distance found, so it looks at a few
  // entries instead of all 256. Returns search(r, g, b) -> palette index
  // (the lower index on a tie, as a full scan would give).
  function gifPaletteSearch(palette) {
    const n = palette.length;
    const order = palette.map((_, i) => i).sort((a, b) => palette[a][1] - palette[b][1] || a - b);
    const pr = new Float64Array(n), pg = new Float64Array(n), pb = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const c = palette[order[i]];
      pr[i] = c[0]; pg[i] = c[1]; pb[i] = c[2];
    }
    // start[g]: the first sorted position whose green is >= g
    const start = new Uint16Array(257);
    for (let g = 0, i = 0; g <= 256; g++) {
      while (i < n && pg[i] < g) i++;
      start[g] = i;
    }
    return (r, g, b) => {
      let up = start[g < 0 ? 0 : g > 255 ? 255 : Math.ceil(g)];
      let down = up - 1;
      let best = -1, bestDist = Infinity;
      while (up < n || down >= 0) {
        if (up < n) {
          const dg = pg[up] - g;
          if (dg * dg > bestDist) up = n;
          else {
            const dr = pr[up] - r, db = pb[up] - b;
            const dist = dr * dr + dg * dg + db * db;
            if (dist < bestDist || (dist === bestDist && order[up] < best)) { bestDist = dist; best = order[up]; }
            up++;
          }
        }
        if (down >= 0) {
          const dg = pg[down] - g;
          if (dg * dg > bestDist) down = -1;
          else {
            const dr = pr[down] - r, db = pb[down] - b;
            const dist = dr * dr + dg * dg + db * db;
            if (dist < bestDist || (dist === bestDist && order[down] < best)) { bestDist = dist; best = order[down]; }
            down--;
          }
        }
      }
      return best;
    };
  }

  // Median cut over weighted colours ([r, g, b, pixels] each): the box whose
  // pixels spread the most (weighted variance along its widest channel) is
  // split at the pixel that halves its weight. Splitting by pixels rather
  // than by distinct colours is what keeps compression noise, thousands of
  // colours a few pixels each, from taking the palette away from the large
  // smooth areas. Returns up to maxColors [r, g, b] means, not rounded.
  function gifMedianCut(colors, maxColors) {
    const measure = (list) => {
      let n = 0, r = 0, g = 0, b = 0;
      for (const c of list) { n += c[3]; r += c[0] * c[3]; g += c[1] * c[3]; b += c[2] * c[3]; }
      const mean = [r / n, g / n, b / n];
      let channel = 0, spread = 0;
      for (let ch = 0; ch < 3; ch++) {
        let v = 0;
        for (const c of list) v += c[3] * (c[ch] - mean[ch]) * (c[ch] - mean[ch]);
        if (v > spread) { spread = v; channel = ch; }
      }
      return { list, n, mean, channel, spread: list.length < 2 ? 0 : spread };
    };
    const boxes = [measure(colors)];
    while (boxes.length < maxColors) {
      let pick = -1, most = 0;
      for (let i = 0; i < boxes.length; i++) {
        if (boxes[i].spread > most) { most = boxes[i].spread; pick = i; }
      }
      if (pick < 0) break; // nothing left to split
      const box = boxes[pick];
      const ch = box.channel;
      box.list.sort((a, b) => a[ch] - b[ch]);
      let cut = 1;
      for (let i = 0, seen = 0; i < box.list.length; i++) {
        seen += box.list[i][3];
        if (seen >= box.n / 2) { cut = Math.min(box.list.length - 1, Math.max(1, i + 1)); break; }
      }
      boxes.splice(pick, 1, measure(box.list.slice(0, cut)), measure(box.list.slice(cut)));
    }
    return boxes.map((box) => box.mean);
  }

  // Moves each palette entry to the mean of the colours nearest to it
  // (k-means), `rounds` times. An entry no colour chose takes the colour the
  // palette shows worst. Returns { palette, error }: the entries, not
  // rounded, and the mean squared error per pixel as measured in the LAST
  // round, before its move (so with rounds = 1 it is the error of the
  // palette handed in).
  function gifRefinePalette(palette, colors, rounds) {
    let current = palette;
    let error = 0;
    for (let round = 0; round < rounds; round++) {
      const search = gifPaletteSearch(current);
      const k = current.length;
      const sums = new Float64Array(k * 4);
      const miss = new Float64Array(colors.length);
      let total = 0, weight = 0;
      for (let i = 0; i < colors.length; i++) {
        const c = colors[i];
        const at = search(c[0], c[1], c[2]);
        const p = current[at];
        const dr = c[0] - p[0], dg = c[1] - p[1], db = c[2] - p[2];
        miss[i] = (dr * dr + dg * dg + db * db) * c[3];
        total += miss[i];
        weight += c[3];
        sums[at * 4] += c[0] * c[3];
        sums[at * 4 + 1] += c[1] * c[3];
        sums[at * 4 + 2] += c[2] * c[3];
        sums[at * 4 + 3] += c[3];
      }
      error = weight ? total / weight : 0;
      let spare = 16; // idle entries re-seeded per round at most
      current = current.map((p, at) => {
        const n = sums[at * 4 + 3];
        if (n) return [sums[at * 4] / n, sums[at * 4 + 1] / n, sums[at * 4 + 2] / n];
        if (spare-- <= 0) return p;
        let worst = -1, most = 0;
        for (let i = 0; i < miss.length; i++) {
          if (miss[i] > most) { most = miss[i]; worst = i; }
        }
        if (worst < 0) return p;
        miss[worst] = 0;
        return [colors[worst][0], colors[worst][1], colors[worst][2]];
      });
    }
    return { palette: current, error };
  }

  // Turns the frames of one animation into GIF frames, each with a palette
  // of its own: quantizer(rgba) -> { palette: [[r, g, b], ...], indices,
  // transparent }, the frames handed over in playing order.
  //
  // Colours. A frame of up to 256 colours keeps every one of them exactly.
  // Any other gets the 255 that fit ITS pixels best, and every pixel the
  // nearest of them, with no dithering: a pattern laid over flat colour is
  // the most visible damage a GIF can take, and it also compresses badly.
  // Each palette starts from the one before it and is only moved to fit the
  // new frame, so a colour that stays on screen keeps its palette entry and
  // still areas don't shimmer from frame to frame; a frame the old palette
  // fits badly (a cut) gets a fresh one.
  //
  // Unchanged pixels. From the second frame on, a pixel whose colour on
  // screen (what the earlier frames left there) is at least as close to the
  // frame's own pixel as the palette's best entry is left as it is: it gets
  // the index `transparent`, one entry added to the palette for it, and
  // the viewer keeps what it shows (the frames are written "do not
  // dispose"). The picture is never further from the video for it, and the
  // long runs of one index are what keeps a GIF of a mostly still scene
  // small. `transparent` is -1 for a frame that hides nothing: the first,
  // and one that needs all 256 entries for its own colours.
  function createGifQuantizer(pixelCount) {
    // colour -> its number + 1 among this frame's distinct colours
    const slot = new Uint32Array(1 << 24);
    const keys = new Uint32Array(pixelCount);
    const counts = new Uint32Array(pixelCount);
    // 6 bits a channel, for building the palette only: each cell keeps the
    // sum of its colours, so a flat colour alone in its cell stays exact
    const CELLS = 1 << 18;
    const cellN = new Float64Array(CELLS);
    const cellR = new Float64Array(CELLS);
    const cellG = new Float64Array(CELLS);
    const cellB = new Float64Array(CELLS);
    // The colour each pixel shows once the frames so far have been drawn
    const shown = new Uint32Array(pixelCount);
    let first = true;
    let previous = null;
    let previousError = 0;
    let freshError = 0;

    return (rgba) => {
      let unique = 0;
      for (let i = 0; i < rgba.length; i += 4) {
        const key = (rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2];
        let id = slot[key];
        if (id === 0) {
          keys[unique] = key;
          counts[unique] = 0;
          id = slot[key] = ++unique;
        }
        counts[id - 1]++;
      }

      let palette;
      const indexOf = new Uint8Array(unique);
      if (unique <= 256) {
        palette = [];
        for (let u = 0; u < unique; u++) {
          palette.push([keys[u] >> 16, (keys[u] >> 8) & 255, keys[u] & 255]);
          indexOf[u] = u;
        }
      } else {
        const used = [];
        for (let u = 0; u < unique; u++) {
          const r = keys[u] >> 16, g = (keys[u] >> 8) & 255, b = keys[u] & 255;
          const cell = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
          if (cellN[cell] === 0) used.push(cell);
          const n = counts[u];
          cellN[cell] += n; cellR[cell] += r * n; cellG[cell] += g * n; cellB[cell] += b * n;
        }
        const colors = used.map((cell) => {
          const n = cellN[cell];
          const c = [cellR[cell] / n, cellG[cell] / n, cellB[cell] / n, n];
          cellN[cell] = cellR[cell] = cellG[cell] = cellB[cell] = 0;
          return c;
        });

        let fitted = null;
        if (previous) {
          fitted = gifRefinePalette(previous, colors, 1);
          // Far worse than it fitted its own frame: the picture changed
          if (fitted.error > previousError * 2 + 4) fitted = null;
          else fitted = gifRefinePalette(fitted.palette, colors, 2);
        }
        // Drifted too far from what a palette built for the frame gives
        if (fitted && fitted.error > freshError * 1.3 + 0.25) fitted = null;
        if (!fitted) {
          // 255, not 256: the last index is kept for the unchanged pixels
          fitted = gifRefinePalette(gifMedianCut(colors, 255), colors, 4);
          freshError = fitted.error;
        }
        previous = fitted.palette;
        previousError = fitted.error;

        palette = previous.map((c) => [Math.round(c[0]), Math.round(c[1]), Math.round(c[2])]);
        const search = gifPaletteSearch(palette);
        for (let u = 0; u < unique; u++) {
          indexOf[u] = search(keys[u] >> 16, (keys[u] >> 8) & 255, keys[u] & 255);
        }
      }

      const entryKey = palette.map((c) => (c[0] << 16) | (c[1] << 8) | c[2]);
      const indices = new Uint8Array(rgba.length >> 2);
      let transparent = -1;
      if (first || palette.length > 255) {
        for (let i = 0, p = 0; i < rgba.length; i += 4, p++) {
          const at = indexOf[slot[(rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2]] - 1];
          indices[p] = at;
          shown[p] = entryKey[at];
        }
      } else {
        transparent = palette.length;
        palette.push([0, 0, 0]);
        for (let i = 0, p = 0; i < rgba.length; i += 4, p++) {
          const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
          const at = indexOf[slot[(r << 16) | (g << 8) | b] - 1];
          const now = entryKey[at];
          const old = shown[p];
          let keep = old === now;
          if (!keep) {
            const or = (old >> 16) - r, og = ((old >> 8) & 255) - g, ob = (old & 255) - b;
            const nr = (now >> 16) - r, ng = ((now >> 8) & 255) - g, nb = (now & 255) - b;
            keep = or * or + og * og + ob * ob <= nr * nr + ng * ng + nb * nb;
          }
          if (keep) indices[p] = transparent;
          else {
            indices[p] = at;
            shown[p] = now;
          }
        }
      }
      first = false;
      for (let u = 0; u < unique; u++) slot[keys[u]] = 0;
      return { palette, indices, transparent };
    };
  }

  // GIFs are produced at FULL source resolution with every frame — quality is
  // never silently reduced to fit a budget. If the capture genuinely runs out
  // of memory the conversion stops, says so, and the original MP4 is saved
  // instead (see isOutOfMemory and the catch in convertMp4ToGif).

  // Serializes work that must never overlap. A conversion holds every frame
  // of its video in encoded form plus the quantizer's tables (about 100 MB at
  // 1080p), so two at once are a fast route to running out of memory — and a
  // ZIP batch's worker pool or a few quick clicks can easily start several.
  // A rejection never breaks the chain.
  const serialize = () => {
    let chain = Promise.resolve();
    return (task) => {
      const started = chain.then(task, task);
      chain = started.then(() => {}, () => {});
      return started;
    };
  };
  // Separate chains: a queued download runs conversions inside itself, so they
  // must not wait on the same lock (that would deadlock)
  const queueConversion = serialize();
  const queueDownload = serialize();

  // True for the errors a failed large allocation actually produces
  function isOutOfMemory(err) {
    return err instanceof RangeError
      || /allocation (failed|size overflow)|out of memory|invalid array length/i.test(err?.message ?? "");
  }

  // A clip longer than this is not converted: the old code silently made a
  // GIF of its first minute. The original MP4 is saved instead, with one
  // notice per page
  const GIF_MAX_SECONDS = 60;
  let gifLongWarned = false;
  function warnLongGif() {
    if (gifLongWarned) return;
    gifLongWarned = true;
    alert(
      "BSKY-DL: this GIF is longer than 60 seconds, which is too long to convert.\n\n"
      + "The original MP4 has been saved instead (as will any other GIF that long).",
    );
  }

  // GIF variable-code-size LZW; returns the raw code stream bytes
  function lzwEncode(indices, minCodeSize) {
    const clearCode = 1 << minCodeSize;
    const eoiCode = clearCode + 1;
    let codeSize = minCodeSize + 1;
    let dict = new Map();
    let nextCode = eoiCode + 1;

    const bytes = [];
    let bitBuf = 0, bitLen = 0;
    const emit = (code) => {
      bitBuf |= code << bitLen;
      bitLen += codeSize;
      while (bitLen >= 8) {
        bytes.push(bitBuf & 0xff);
        bitBuf >>= 8;
        bitLen -= 8;
      }
    };

    emit(clearCode);
    let cur = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const px = indices[i];
      const key = (cur << 8) | px;
      const existing = dict.get(key);
      if (existing !== undefined) {
        cur = existing;
        continue;
      }
      emit(cur);
      if (nextCode < 4096) {
        dict.set(key, nextCode);
        if (nextCode === (1 << codeSize) && codeSize < 12) codeSize++;
        nextCode++;
      } else {
        emit(clearCode);
        dict = new Map();
        codeSize = minCodeSize + 1;
        nextCode = eoiCode + 1;
      }
      cur = px;
    }
    emit(cur);
    emit(eoiCode);
    if (bitLen > 0) bytes.push(bitBuf & 0xff);
    return bytes;
  }

  // LZW minimum code size for a palette
  function gifMinCodeSize(palette) {
    let bits = 1;
    while ((1 << bits) < palette.length) bits++;
    return Math.max(2, bits);
  }

  // Assembles a looping GIF89a file. frames: [{ indices?, lzw?, delayCs,
  // palette?, transparent? }]: a frame with a `palette` of its own carries
  // it as a local color table, and `palette` (the global one) may then be
  // null; a frame with a `transparent` index (0 or more) leaves the pixels
  // of that index as the frames before it drew them. Pass
  // precomputed `lzw` bytes (made with gifMinCodeSize of the frame's
  // palette) to keep long encodes incremental, or `indices` to encode here.
  // Built as Uint8Array segments joined with one sized allocation — byte-wise
  // array pushes stall the main thread for seconds on large GIFs and spike
  // memory ~8x
  function encodeGif(width, height, palette, frames) {
    const segments = [];
    let total = 0;
    const push = (seg) => {
      segments.push(seg);
      total += seg.length;
    };
    const byteStr = (s) => {
      const b = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0xff;
      return b;
    };
    // A colour table padded to a power of two, and the size bits that name it
    const colorTable = (colors) => {
      let bits = 1;
      while ((1 << bits) < colors.length) bits++;
      const bytes = new Uint8Array((1 << bits) * 3);
      for (let i = 0; i < colors.length; i++) {
        bytes[i * 3] = colors[i][0];
        bytes[i * 3 + 1] = colors[i][1];
        bytes[i * 3 + 2] = colors[i][2];
      }
      return { bits, bytes };
    };

    // Header + logical screen descriptor (+ global color table when given)
    const global = palette && palette.length ? colorTable(palette) : null;
    const head = new Uint8Array(13);
    head.set(byteStr("GIF89a"), 0);
    head[6] = width & 255;
    head[7] = (width >> 8) & 255;
    head[8] = height & 255;
    head[9] = (height >> 8) & 255;
    head[10] = global ? 0xf0 | (global.bits - 1) : 0x70; // color res 7
    push(head);
    if (global) push(global.bytes);

    // Netscape extension: loop forever
    push(byteStr("\x21\xFF\x0BNETSCAPE2.0\x03\x01\x00\x00\x00"));

    for (const frame of frames) {
      const local = frame.palette ? colorTable(frame.palette) : null;
      const minCodeSize = gifMinCodeSize(frame.palette || palette);
      // Graphic Control Extension (disposal 1 = leave the frame in place,
      // per-frame delay, the transparent index when the frame has one) +
      // image descriptor (full frame), the frame's own color table when it
      // has one, then the LZW min code size
      const clear = frame.transparent >= 0;
      push(Uint8Array.of(
        0x21, 0xf9, 0x04, clear ? 0x05 : 0x04,
        frame.delayCs & 255, (frame.delayCs >> 8) & 255, clear ? frame.transparent : 0, 0,
        0x2c, 0, 0, 0, 0,
        width & 255, (width >> 8) & 255, height & 255, (height >> 8) & 255,
        local ? 0x80 | (local.bits - 1) : 0,
      ));
      if (local) push(local.bytes);
      push(Uint8Array.of(minCodeSize));

      const raw = frame.lzw || lzwEncode(frame.indices, minCodeSize);
      // One typed copy per frame; the sub-blocks below are zero-copy views
      const data = raw instanceof Uint8Array ? raw : Uint8Array.from(raw);
      for (let p = 0; p < data.length; p += 255) {
        const n = Math.min(255, data.length - p);
        push(Uint8Array.of(n));
        push(data.subarray(p, p + n));
      }
      push(Uint8Array.of(0)); // block terminator
    }
    push(Uint8Array.of(0x3b)); // trailer

    const out = new Uint8Array(total);
    let off = 0;
    for (const seg of segments) {
      out.set(seg, off);
      off += seg.length;
    }
    return out;
  }

  // Extracts each video frame's presentation timestamp (seconds) from an MP4's
  // stts/ctts boxes — exact, deterministic, no playback. Null if unparseable.
  function parseMp4FrameTimes(buffer) {
    try {
      const src = new Uint8Array(buffer);
      const local = new Uint8Array(src.length);
      local.set(src);
      const dv = new DataView(local.buffer);
      const byteLength = local.length;
      const u32 = (o) => dv.getUint32(o);
      const boxType = (o) => String.fromCharCode(
        dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2), dv.getUint8(o + 3),
      );

      function* boxes(start, end) {
        let off = start;
        while (off + 8 <= end) {
          let size = u32(off);
          const type = boxType(off + 4);
          let header = 8;
          if (size === 1) {
            size = Number(dv.getBigUint64(off + 8));
            header = 16;
          } else if (size === 0) {
            size = end - off;
          }
          if (size < header || off + size > end) return;
          yield { type, start: off + header, end: off + size };
          off += size;
        }
      }
      const find = (type, start, end) => {
        for (const b of boxes(start, end)) if (b.type === type) return b;
        return null;
      };

      const moov = find("moov", 0, byteLength);
      if (!moov) return null;

      for (const trak of boxes(moov.start, moov.end)) {
        if (trak.type !== "trak") continue;
        const mdia = find("mdia", trak.start, trak.end);
        if (!mdia) continue;
        const hdlr = find("hdlr", mdia.start, mdia.end);
        if (!hdlr || boxType(hdlr.start + 8) !== "vide") continue;

        const mdhd = find("mdhd", mdia.start, mdia.end);
        if (!mdhd) return null;
        const timescale = dv.getUint8(mdhd.start) === 1
          ? u32(mdhd.start + 20)
          : u32(mdhd.start + 12);
        if (!timescale) return null;

        const minf = find("minf", mdia.start, mdia.end);
        const stbl = minf && find("stbl", minf.start, minf.end);
        const stts = stbl && find("stts", stbl.start, stbl.end);
        if (!stts) return null;

        const times = [];
        const entryCount = u32(stts.start + 4);
        let off = stts.start + 8;
        let t = 0;
        for (let e = 0; e < entryCount && off + 8 <= stts.end; e++) {
          const count = u32(off);
          const delta = u32(off + 4);
          off += 8;
          for (let i = 0; i < count; i++) {
            times.push(t);
            t += delta;
          }
          if (times.length > 100000) return null;
        }
        if (times.length === 0) return null;

        const ctts = stbl && find("ctts", stbl.start, stbl.end);
        if (ctts) {
          const signed = dv.getUint8(ctts.start) === 1;
          const cttsCount = u32(ctts.start + 4);
          let co = ctts.start + 8;
          let sample = 0;
          for (let e = 0; e < cttsCount && co + 8 <= ctts.end; e++) {
            const count = u32(co);
            const offset = signed ? dv.getInt32(co + 4) : u32(co + 4);
            co += 8;
            for (let i = 0; i < count && sample < times.length; i++, sample++) {
              times[sample] += offset;
            }
          }
          times.sort((a, b) => a - b);
        }

        const t0 = times[0];
        return times.map((v) => (v - t0) / timescale);
      }
      return null;
    } catch {
      return null;
    }
  }

  // Extracts the image bitstream chunks (ALPH + VP8/VP8L) from a single-frame WebP
  function extractWebpFramePayload(buffer) {
    try {
      const src = new Uint8Array(buffer);
      const bytes = new Uint8Array(src.length);
      bytes.set(src);
      const dv = new DataView(bytes.buffer);
      const fourcc = (o) => String.fromCharCode(bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3]);
      if (bytes.length < 12 || fourcc(0) !== "RIFF" || fourcc(8) !== "WEBP") return null;

      const parts = [];
      let total = 0;
      let off = 12;
      while (off + 8 <= bytes.length) {
        const type = fourcc(off);
        const size = dv.getUint32(off + 4, true);
        const span = 8 + size + (size & 1);
        if (off + 8 + size > bytes.length) break;
        if (type === "ALPH" || type === "VP8 " || type === "VP8L") {
          const end = Math.min(off + span, bytes.length);
          parts.push(bytes.subarray(off, end));
          total += end - off;
        }
        off += span;
      }
      if (parts.length === 0) return null;
      const out = new Uint8Array(total + (total & 1));
      let p = 0;
      for (const part of parts) {
        out.set(part, p);
        p += part.length;
      }
      return out;
    } catch {
      return null;
    }
  }

  // Assembles a looping animated WebP from single-frame bitstreams
  function encodeAnimatedWebp(width, height, frames) {
    const segments = [];
    let totalSize = 0;
    const seg = (arr) => {
      segments.push(arr);
      totalSize += arr.length;
    };
    const strBytes = (s) => {
      const a = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 0xff;
      return a;
    };
    const put24 = (arr, o, v) => {
      arr[o] = v & 255;
      arr[o + 1] = (v >> 8) & 255;
      arr[o + 2] = (v >> 16) & 255;
    };
    const put32 = (arr, o, v) => {
      put24(arr, o, v);
      arr[o + 3] = (v >> 24) & 255;
    };

    seg(strBytes("RIFF"));
    seg(new Uint8Array(4));
    seg(strBytes("WEBP"));

    const vp8x = new Uint8Array(18);
    vp8x.set(strBytes("VP8X"), 0);
    put32(vp8x, 4, 10);
    vp8x[8] = 0x02;
    put24(vp8x, 12, width - 1);
    put24(vp8x, 15, height - 1);
    seg(vp8x);

    const anim = new Uint8Array(14);
    anim.set(strBytes("ANIM"), 0);
    put32(anim, 4, 6);
    seg(anim);

    for (const frame of frames) {
      const payloadSize = 16 + frame.data.length;
      const head = new Uint8Array(24);
      head.set(strBytes("ANMF"), 0);
      put32(head, 4, payloadSize);
      put24(head, 14, width - 1);
      put24(head, 17, height - 1);
      put24(head, 20, Math.max(0, Math.min(0xffffff, Math.round(frame.durationMs))));
      head[23] = 0x02;
      seg(head);
      seg(frame.data);
      if (payloadSize & 1) seg(new Uint8Array(1));
    }

    const bytes = new Uint8Array(totalSize);
    let off = 0;
    for (const s of segments) {
      bytes.set(s, off);
      off += s.length;
    }
    put32(bytes, 4, totalSize - 8);
    return bytes;
  }

  // Whether this browser's canvas can encode WebP (Chromium + Firefox 140+)
  let webpEncodeSupport = null;
  function canEncodeWebp() {
    if (webpEncodeSupport === null) {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      webpEncodeSupport = c.toDataURL("image/webp").startsWith("data:image/webp");
    }
    return webpEncodeSupport;
  }

  // Resolves the frame timestamps (seconds) to capture from an MP4:
  // container stts/ctts (exact) → requestVideoFrameCallback play-through →
  // uniform 15fps grid. Coalesced to minSpacingSec (the format's delay floor).
  async function computeMp4FrameTimes(video, mp4Buffer, duration, minSpacingSec) {
    let frameTimes = parseMp4FrameTimes(mp4Buffer) || [];
    frameTimes = frameTimes.filter(
      (t, i, arr) => t >= 0 && t < duration && (i === 0 || t > arr[i - 1]),
    );

    if (frameTimes.length < 2 && typeof video.requestVideoFrameCallback === "function") {
      notifier.progress("Reading frames…");
      frameTimes = await new Promise((resolve) => {
        const times = [];
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          video.pause();
          resolve(times);
        };
        const onFrame = (_now, meta) => {
          if (finished) return;
          times.push(meta.mediaTime);
          video.requestVideoFrameCallback(onFrame);
        };
        video.requestVideoFrameCallback(onFrame);
        video.onended = finish;
        video.onerror = finish;
        setTimeout(finish, duration * 1000 + 3000);
        video.currentTime = 0;
        video.play().catch(finish);
      });
      frameTimes = frameTimes.filter(
        (t, i, arr) => t >= 0 && t < duration && (i === 0 || t > arr[i - 1]),
      );
    }
    if (frameTimes.length < 2) {
      const fps = 15;
      const n = Math.max(1, Math.round(duration * fps));
      frameTimes = Array.from({ length: n }, (_, i) => i / fps);
    }

    const coalesced = [];
    for (const t of frameTimes) {
      if (coalesced.length === 0 || t - coalesced[coalesced.length - 1] >= minSpacingSec) {
        coalesced.push(t);
      }
    }
    frameTimes = coalesced;

    // No frame-count cap: every frame the source has is kept, so the GIF
    // reproduces the original motion exactly. Only the format floor above
    // (minSpacingSec) removes frames, and that is a GIF constraint rather
    // than a limit of ours.
    return frameTimes;
  }

  // Converts an MP4 (Bluesky serves GIFs as MP4) into a real GIF with
  // frame-accurate timing. Resolves to a Blob, or null on failure.
  async function convertMp4ToGif(mp4Buffer) {
    const setProgress = (t) => notifier.progress(t);
    const blobUrl = URL.createObjectURL(new Blob([mp4Buffer], { type: "video/mp4" }));
    const video = document.createElement("video");
    video.muted = true;
    video.preload = "auto";
    try {
      video.src = blobUrl;
      await new Promise((resolve, reject) => {
        const to = setTimeout(() => reject(new Error("Metadata timeout")), 10000);
        video.onloadedmetadata = () => { clearTimeout(to); resolve(); };
        video.onerror = () => { clearTimeout(to); reject(new Error("Video decode failed")); };
      });
      const duration = video.duration || 0;
      if (!duration) return null;
      if (duration > GIF_MAX_SECONDS) {
        warnLongGif();
        return null;
      }

      let frameTimes = await computeMp4FrameTimes(video, mp4Buffer, duration, 0.0195);

      // FULL source resolution and EVERY frame — no downscaling, no frame
      // dropping. Silently degrading quality to fit an arbitrary budget is the
      // wrong trade for a tool whose job is faithful output; a 1080x1080 clip
      // previously kept only 57 of its ~130 frames, which reads as visibly
      // broken motion. If the capture genuinely cannot fit in memory we stop
      // and offer the original MP4 instead.
      const w = Math.max(1, video.videoWidth || 1);
      const h = Math.max(1, video.videoHeight || 1);

      const delays = [];
      let elapsedCs = 0;
      for (let i = 0; i < frameTimes.length; i++) {
        const end = i + 1 < frameTimes.length ? frameTimes[i + 1] : duration;
        const d = Math.max(2, Math.round(end * 100 - elapsedCs));
        delays.push(d);
        elapsedCs += d;
      }

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      // Frames are now deliberately downscaled, so ask for a proper filter
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Each frame becomes its GIF form (a palette of its own, the pixels as
      // indices into it, compressed) as soon as it is captured, so the raw
      // frames are never all held at once. See createGifQuantizer for how the
      // colours are chosen.
      const quantize = createGifQuantizer(w * h);
      const frames = [];
      for (let i = 0; i < frameTimes.length; i++) {
        const next = i + 1 < frameTimes.length ? frameTimes[i + 1] : duration;
        const target = Math.min((frameTimes[i] + next) / 2, duration - 0.0001);
        await new Promise((resolve, reject) => {
          const to = setTimeout(() => reject(new Error("Seek timeout")), 8000);
          video.onseeked = () => { clearTimeout(to); resolve(); };
          video.onerror = () => { clearTimeout(to); reject(new Error("Seek failed")); };
          video.currentTime = Math.max(0, target);
        });
        ctx.drawImage(video, 0, 0, w, h);
        // Read by index only: in Firefox's sandbox these are the page's bytes
        const { palette, indices, transparent } = quantize(ctx.getImageData(0, 0, w, h).data);
        frames.push({
          palette,
          transparent,
          lzw: Uint8Array.from(lzwEncode(indices, gifMinCodeSize(palette))),
          delayCs: delays[i],
        });
        setProgress(`GIF ${i + 1}/${frameTimes.length}`);
      }
      return new Blob([encodeGif(w, h, null, frames)], { type: "image/gif" });
    } catch (err) {
      console.error("BSKY-DL: GIF conversion failed:", err);
      // Returning null makes the caller save the original MP4. Say so out loud
      // when the cause was memory, otherwise the user just sees an unexpected
      // file type with no explanation
      if (isOutOfMemory(err)) {
        alert(
          "BSKY-DL: this GIF is too large to build at full quality — the browser ran out of memory.\n\n"
          + "The original MP4 has been saved instead.",
        );
      }
      return null;
    } finally {
      video.removeAttribute("src");
      URL.revokeObjectURL(blobUrl);
      notifier.progress(null);
    }
  }

  // Converts an MP4 into an animated WebP (native per-frame encode + muxer)
  async function convertMp4ToWebp(mp4Buffer) {
    const setProgress = (t) => notifier.progress(t);
    const blobUrl = URL.createObjectURL(new Blob([mp4Buffer], { type: "video/mp4" }));
    const video = document.createElement("video");
    video.muted = true;
    video.preload = "auto";
    try {
      video.src = blobUrl;
      await new Promise((resolve, reject) => {
        const to = setTimeout(() => reject(new Error("Metadata timeout")), 10000);
        video.onloadedmetadata = () => { clearTimeout(to); resolve(); };
        video.onerror = () => { clearTimeout(to); reject(new Error("Video decode failed")); };
      });
      const duration = video.duration || 0;
      if (!duration) return null;
      if (duration > GIF_MAX_SECONDS) {
        warnLongGif();
        return null;
      }

      const frameTimes = await computeMp4FrameTimes(video, mp4Buffer, duration, 0.0095);

      const delays = [];
      let elapsedMs = 0;
      for (let i = 0; i < frameTimes.length; i++) {
        const end = i + 1 < frameTimes.length ? frameTimes[i + 1] : duration;
        const d = Math.max(10, Math.round(end * 1000 - elapsedMs));
        delays.push(d);
        elapsedMs += d;
      }

      const w = Math.max(1, video.videoWidth || 1);
      const h = Math.max(1, video.videoHeight || 1);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");

      const frames = [];
      for (let i = 0; i < frameTimes.length; i++) {
        const next = i + 1 < frameTimes.length ? frameTimes[i + 1] : duration;
        const target = Math.min((frameTimes[i] + next) / 2, duration - 0.0001);
        await new Promise((resolve, reject) => {
          const to = setTimeout(() => reject(new Error("Seek timeout")), 8000);
          video.onseeked = () => { clearTimeout(to); resolve(); };
          video.onerror = () => { clearTimeout(to); reject(new Error("Seek failed")); };
          video.currentTime = Math.max(0, target);
        });
        ctx.drawImage(video, 0, 0, w, h);
        // Quality 1 — the highest the canvas encoder exposes. This was 0.95,
        // an arbitrary reduction applied to every frame
        const frameBlob = await new Promise((resolve) =>
          canvas.toBlob(resolve, "image/webp", 1),
        );
        if (!frameBlob || frameBlob.type !== "image/webp") return null;
        // In Firefox's content-script sandbox this buffer is page-owned — a
        // FileReader's result is, even from one created here, just as
        // frameBlob.arrayBuffer()'s is — and subarray or slice on a view of
        // it throw "Permission denied". It is safe only because
        // extractWebpFramePayload copies it into an array of its own with
        // set() before touching it (parseMp4FrameTimes does the same with
        // the MP4).
        const frameBuf = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(reader.error || new Error("Blob read failed"));
          reader.readAsArrayBuffer(frameBlob);
        });
        const payload = extractWebpFramePayload(frameBuf);
        if (!payload) return null;
        frames.push({ data: payload, durationMs: delays[i] });
        setProgress(`WebP ${i + 1}/${frameTimes.length}`);
      }

      return new Blob([encodeAnimatedWebp(w, h, frames)], { type: "image/webp" });
    } catch (err) {
      console.error("BSKY-DL: WebP conversion failed:", err);
      return null;
    } finally {
      video.removeAttribute("src");
      URL.revokeObjectURL(blobUrl);
      notifier.progress(null);
    }
  }

  // Converts an MP4 to the requested format, WebP → GIF → null fallback
  // Every conversion path funnels through here, and every one is queued: a
  // conversion holds every frame of its video in memory at once, so two
  // running together multiply peak usage. A ZIP batch's worker pool would
  // otherwise start one per worker.
  function convertAnimated(mp4Buffer, format) {
    return queueConversion(async () => {
      if (format === "webp" && canEncodeWebp()) {
        const blob = await convertMp4ToWebp(mp4Buffer);
        if (blob) return blob;
        console.warn("BSKY-DL: WebP conversion failed — falling back to GIF");
      } else if (format === "webp") {
        console.warn("BSKY-DL: this browser can't encode WebP — falling back to GIF");
      }
      return await convertMp4ToGif(mp4Buffer);
    });
  }

  // Whether the post's video is one Bluesky presents as a GIF, from the post
  // data: the video embed's `presentation` is "gif" for those, which is
  // what Bluesky's own app goes by. null when there is no video embed to
  // read (no API data), and the page is asked instead (isGifVideo).
  function apiGifFlag(apiData) {
    const embed = getViewEmbed(apiData);
    if (!embed || !String(embed.$type ?? "").startsWith("app.bsky.embed.video")) return null;
    return embed.presentation === "gif";
  }

  // The page's answer to the same question, for when the post data is
  // missing: Bluesky renders a GIF as a looping video with a "Pause/Play
  // GIF" control and a "GIF" badge; regular videos have neither.
  function isGifVideo(video) {
    if (!video || video.tagName !== "VIDEO") return false;
    const scope = video.closest("figure")?.parentElement || video.parentElement?.parentElement;
    if (!scope) return false;
    // "Pause GIF" / "Play GIF" aria-label (locale-dependent)
    if (scope.querySelector('[aria-label$="GIF"]')) return true;
    // The small "GIF" badge (format name — locale-stable)
    for (const el of scope.querySelectorAll("div")) {
      if (!el.firstElementChild && el.textContent.trim() === "GIF") return true;
    }
    return false;
  }

  // Converts a GIF-video's MP4, already downloaded, to the requested format.
  // Returns a Blob, or null on any failure (the caller then saves the MP4 it
  // has).
  async function convertGifVideo(mp4Blob, format) {
    try {
      return await convertAnimated(await mp4Blob.arrayBuffer(), format);
    } catch (e) {
      console.warn("BSKY-DL: GIF conversion failed.", e);
      return null;
    }
  }

  // One media item's bytes, ready to save: the original from the author's
  // server and, for a video Bluesky presents as a GIF when the user asked
  // for GIFs as GIF or WebP, its conversion. The MP4 is fetched ONCE: a
  // conversion that fails hands back the MP4 it was given (the conversion
  // used to fetch its own copy, and a failure fetched the file again).
  // `element` is the item's <video>/<img>, asked only when the post data
  // could not say whether it is a GIF. null when the fetch failed.
  async function fetchMediaBlob(url, data, element) {
    const blob = await fetchBlueskyBlob(url, data.isVideo, data.blobInfo);
    if (!blob || !data.isVideo) return blob;
    const format = GM_getValue("gif_video_format", "mp4");
    if (format === "mp4" || !(data.isGif ?? isGifVideo(element))) return blob;
    return (await convertGifVideo(blob, format)) ?? blob;
  }

  // Reads a response body chunk by chunk, so the idle timer sees every byte
  // arrive, reporting percentage progress when the total size is known (a
  // response with no Content-Length is read the same way, just without a
  // percentage: it used to fall to blob() under a ten-minute timer, so a
  // stalled one span for ten minutes). Only a response with no readable
  // body falls back to plain blob(). Concurrent downloads share the display
  // (last writer wins), matching the Twitter script.
  async function blobWithProgress(response, onProgress) {
    const timers = transferTimers.get(response);
    const total = parseInt(response.headers.get("content-length"), 10);
    if (!response.body) {
      // Can't observe progress here, so trade the idle timer for a generous
      // absolute backstop: still bounded, but large enough for a real file
      timers?.arm(10 * 60000);
      try {
        return await response.blob();
      } finally {
        timers?.disarm();
      }
    }

    const reader = response.body.getReader();
    const chunks = [];
    let received = 0;
    let lastPct = -1;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        timers?.arm(); // bytes arrived — the connection is alive
        chunks.push(value);
        received += value.length;
        if (!total || !onProgress) continue;
        // Only when the number changes: a big video arrives in thousands of
        // chunks, and each report redraws the HUD
        const pct = Math.min(100, Math.floor((received / total) * 100));
        if (pct !== lastPct) {
          lastPct = pct;
          onProgress(pct);
        }
      }
    } finally {
      timers?.disarm();
    }
    // Preserve the MIME type — getExtensionFromBlob derives the extension from it
    const type = (response.headers.get("content-type") ?? "").split(";")[0].trim();
    return new Blob(chunks, { type });
  }

  // Caps apiCache growth; Map preserves insertion order, so evict oldest first
  function cacheApiResponse(key, value) {
    if (apiCache.size >= 200) {
      apiCache.delete(apiCache.keys().next().value);
    }
    apiCache.set(key, value);
  }

  // Fetches the post thread data from the API (cached per session).
  // The in-flight promise is cached too, so parallel callers (e.g. several
  // quoted-post media entering the viewport at once) share one request.
  function fetchPostThread(username, postId) {
    const cacheKey = `${username}/${postId}`;
    const cached = apiCache.get(cacheKey);
    if (cached !== undefined) return Promise.resolve(cached);

    const request = (async () => {
      try {
        const response = await fetchWithTimeout(buildPostThreadUrl(username, postId));
        // No readRateLimit here on purpose: the public AppView sends no
        // ratelimit-* headers at all (it's CDN-fronted, with no application
        // limiter), so reading them here left the budget permanently null.
        // The real budget is reported on the getBlob response instead
        if (response.ok) {
          const data = await response.json();
          cacheApiResponse(cacheKey, data);
          return data;
        }
        if (response.status === 429) {
          // Stand down until the reset time. The AppView's 429 is CDN-level so
          // it carries Retry-After rather than ratelimit-reset — honour either
          const now = Date.now();
          const retryAfter = Number(response.headers.get("retry-after"));
          const until = Number.isFinite(retryAfter) && retryAfter > 0
            ? now + retryAfter * 1000
            : (rateLimit.reset > now ? rateLimit.reset : now + 60000);
          apiCooldownUntil = Math.min(until, now + 15 * 60000);
        }
      } catch (err) {
        console.warn("BSKY-DL: API fetch failed, using fallbacks.", err);
      }
      apiCache.delete(cacheKey); // failed — allow a later retry
      return null;
    })();
    cacheApiResponse(cacheKey, request);
    return request;
  }

  // Extracts per-item metadata from already-fetched API data
  // Bluesky added `app.bsky.embed.gallery` in June 2026 to carry 5-10 photos
  // (the old `images` embed caps at 4) and dropped the compatibility fallback
  // two weeks later. It renames exactly the fields we read: `items` instead of
  // `images`, and `thumbnail` instead of `thumb` on the view side. Without
  // these helpers every 5+ photo post silently loses alt text, dimensions,
  // blob refs and history thumbnails — downloads still work off URL-parsed
  // IDs, which is why it degrades quietly.
  function unwrapRecordEmbed(recordEmbed) {
    return recordEmbed?.["$type"] === "app.bsky.embed.recordWithMedia"
      ? recordEmbed.media
      : recordEmbed;
  }

  // Media entries of an images-or-gallery embed, record or view side
  function embedItems(embed) {
    return embed?.images ?? embed?.items ?? null;
  }

  // View-side thumbnail URL for one entry (`thumb` on images, `thumbnail` on gallery)
  function itemThumb(item) {
    return item?.thumb ?? item?.thumbnail ?? "";
  }

  // altText is the item's alt with filename-illegal characters replaced (it
  // is read for the file NAME, images only); altRaw is the same alt as
  // written, trimmed, for the file's embedded info — images from their embed
  // item, a video from the video embed's own `alt` — "" when it has none
  function extractMediaMetadata(apiData, isVideo, imageNumber) {
    // Blocked/tombstoned threads return 200 with no thread.post — treat like no data
    const post = apiData?.thread?.post;
    const record = post?.record;
    if (!record) return { postTime: 0, altText: "", altRaw: "", displayName: "", width: 0, height: 0 };

    const postTime = Date.parse(record.createdAt);
    const displayName = (post.author?.displayName ?? "").replace(SANITIZE_REGEX, "-");

    // The RECORD's aspectRatio, not the view's — the view embed's is null in
    // a meaningful share of posts
    const embed = unwrapRecordEmbed(record.embed);

    let altText = "";
    let altRaw = "";
    let width = 0;
    let height = 0;

    if (isVideo) {
      const ratio = embed?.aspectRatio;
      if (ratio) { width = ratio.width; height = ratio.height; }
      if (typeof embed?.alt === "string") altRaw = embed.alt.trim();
    } else {
      const items = embedItems(embed);
      const img = items?.[imageNumber];
      const apiAlt = img?.alt;
      if (typeof apiAlt === "string") {
        altRaw = apiAlt.trim();
        if (altRaw) altText = apiAlt.replace(SANITIZE_REGEX, "-");
      }
      const ratio = img?.aspectRatio;
      if (ratio) { width = ratio.width; height = ratio.height; }
    }

    return { postTime, altText, altRaw, displayName, width, height };
  }

  // The post's text as the post shows it, for a file's Comments: `text` with
  // each link facet written out as the full address it points at (the text
  // shows a shortened "example.com/a…"), trimmed. A facet's range is in
  // UTF-8 BYTES of the text, so the text is cut and rejoined as bytes. Only
  // link facets change anything; mentions and tags already read fine. A range
  // that is out of bounds, empty or inverted, not whole numbers, starts or
  // ends inside a character, or overlaps one that starts earlier is ignored,
  // and so is a link with no address. Anything missing or oddly shaped is
  // skipped; no text gives "". Addresses go in as typed.
  function postText(record) {
    const text = typeof record?.text === "string" ? record.text : "";
    const bytes = new TextEncoder().encode(text);
    const links = [];
    for (const facet of Array.isArray(record?.facets) ? record.facets : []) {
      const start = facet?.index?.byteStart;
      const end = facet?.index?.byteEnd;
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= end || end > bytes.length) continue;
      // A UTF-8 continuation byte (10xxxxxx) means the range cuts a character
      if ((bytes[start] & 0xC0) === 0x80 || (end < bytes.length && (bytes[end] & 0xC0) === 0x80)) continue;
      const features = Array.isArray(facet.features) ? facet.features : [];
      const link = features.find((f) => f?.["$type"] === "app.bsky.richtext.facet#link" && typeof f.uri === "string" && f.uri);
      if (link) links.push({ start, end, uri: link.uri });
    }
    links.sort((a, b) => a.start - b.start || a.end - b.end);
    const decoder = new TextDecoder();
    let out = "";
    let at = 0;
    for (const link of links) {
      if (link.start < at) continue; // overlaps the one before it
      out += decoder.decode(bytes.subarray(at, link.start)) + link.uri;
      at = link.end;
    }
    // Nothing applied: the text itself, not a round trip through bytes
    return (at ? out + decoder.decode(bytes.subarray(at)) : text).trim();
  }

  // Extracts blob DID, CID, and mimeType from the API response for a specific media item.
  // More reliable than parsing CDN/poster URLs, which may change format or encode DIDs.
  // Uses post.embed (view) for video CID, post.record.embed for image CIDs and mimeType.
  function extractBlobInfo(apiData, isVideo, imageNumber) {
    if (!apiData?.thread?.post) return null;
    const post = apiData.thread.post;
    const did = post.author?.did;
    if (!did) return null;

    // Record embed holds blob refs and mimeType for both images and videos
    const recordEmbed = unwrapRecordEmbed(post.record?.embed);

    // Video: CID from view embed (most direct), mimeType from record embed
    if (isVideo) {
      let viewEmbed = post.embed;
      if (viewEmbed?.["$type"] === "app.bsky.embed.recordWithMedia#view") {
        viewEmbed = viewEmbed.media;
      }
      if (viewEmbed?.["$type"] === "app.bsky.embed.video#view" && viewEmbed.cid) {
        const mimeType = recordEmbed?.video?.mimeType ?? "video/mp4";
        return { did, cid: viewEmbed.cid, mimeType };
      }
      return null;
    }

    // Image: CID and mimeType from record embed blob ref (gallery entries put
    // the blob in the same place)
    const items = embedItems(recordEmbed);
    if (items) {
      const imageBlob = items[imageNumber]?.image;
      const cid = imageBlob?.ref?.["$link"];
      if (cid) return { did, cid, mimeType: imageBlob.mimeType ?? "image/jpeg" };
    }

    return null;
  }

  // Extracts the quoted/embedded record from a parent post's API response
  function extractQuotedRecord(apiData) {
    if (!apiData?.thread?.post?.embed) return null;
    const embed = apiData.thread.post.embed;

    // Direct quote: app.bsky.embed.record#view
    if (embed["$type"] === "app.bsky.embed.record#view" && embed.record) {
      return embed.record;
    }

    // Quote with media: app.bsky.embed.recordWithMedia#view
    if (embed["$type"] === "app.bsky.embed.recordWithMedia#view" && embed.record?.record) {
      return embed.record.record;
    }

    return null;
  }

  // Resolves quoted post info via the parent post's API data.
  // Returns { username, uname, handle, postId } or null if resolution fails.
  // Also pre-caches the quoted post's API data from the parent response,
  // so the subsequent fetchPostThread call avoids a second network request.
  async function resolveQuotedPostInfo(quoteContainer) {
    // Find the parent post container (go up past the quote)
    const parentPost = quoteContainer.parentElement?.closest(CONFIG.selectors.postItem);
    if (!parentPost) return null;

    // Find a link in the parent post that is NOT inside the quoted post
    const parentLinks = parentPost.querySelectorAll('a[href*="/post/"]');
    let parentHref = null;
    for (const link of parentLinks) {
      if (!quoteContainer.contains(link)) {
        const match = link.getAttribute("href").match(CONFIG.postUrlRegex);
        if (match) { parentHref = match[0]; break; }
      }
    }
    if (!parentHref) return null;

    const parentPath = parentHref.split("/");
    const parentUsername = parentPath[2];
    const parentPostId = parentPath[4];
    if (!parentUsername || !parentPostId) return null;

    // Fetch parent post API data and extract the quoted record
    const parentApiData = await fetchPostThread(parentUsername, parentPostId);
    const quotedRecord = extractQuotedRecord(parentApiData);
    if (!quotedRecord?.uri) return null;

    // Parse AT URI: at://did:plc:xxx/app.bsky.feed.post/rkey
    const uriParts = quotedRecord.uri.split("/");
    const postId = uriParts[4];
    const username = quotedRecord.author?.handle ?? uriParts[2];
    if (!postId || !username) return null; // malformed AT URI
    const { uname, handle } = deriveNames(username);

    // Pre-cache the quoted post's data from the parent response.
    // The parent's quoted record contains author, record embed (value),
    // and view embed (embeds[0]) — enough for extractBlobInfo/extractMediaMetadata.
    const cacheKey = `${username}/${postId}`;
    if (!apiCache.has(cacheKey) && quotedRecord.author && quotedRecord.value) {
      apiCache.set(cacheKey, {
        thread: {
          post: {
            author: quotedRecord.author,
            embed: quotedRecord.embeds?.[0] ?? null,
            record: quotedRecord.value,
          },
        },
      });
    }

    return { username, uname, handle, postId };
  }

  // Coordinator: assembles download data from sub-helpers
  async function prepareDownloadData(element, isVideo, index) {
    let username, uname, handle, postId;

    // Check if element is inside a quoted post embed
    const quoteContainer = element.closest(CONFIG.selectors.quotePost);
    const isInsideQuote = quoteContainer &&
      quoteContainer.parentElement?.closest(CONFIG.selectors.postItem);

    if (isInsideQuote) {
      const resolved = await resolveQuotedPostInfo(quoteContainer);
      if (resolved) ({ username, uname, handle, postId } = resolved);
    }

    // Fallback to DOM-based resolution
    let resolvedFromDom = false;
    if (!postId) {
      ({ username, uname, handle, postId } = parsePostPath(element));
      resolvedFromDom = true;
    }

    // Quoted media whose identity could not be resolved must not be recorded in
    // history under a DOM-derived ID: on thread pages that ID belongs to the
    // PARENT post, and on feed pages it degrades to the shared "00000" sentinel.
    const idTrusted = !(isInsideQuote && resolvedFromDom) && postId !== "00000";

    const imageNumber = index;
    const domTitle = getAltText(element);
    const apiData = await fetchPostThread(username, postId);
    const { postTime, altText, altRaw, displayName, width, height } =
      extractMediaMetadata(apiData, isVideo, imageNumber);

    return {
      uname,
      username,
      handle,
      displayName,
      postId,
      postTime: postTime || Date.now(),
      // The post's own time and handle, its text (links written out) and the
      // item's own alt text, for the file's embedded info; unlike postTime,
      // "unknown" stays unknown (null) instead of becoming "now"
      postedAt: Number.isFinite(postTime) && postTime > 0 ? postTime : null,
      authorHandle: apiData?.thread?.post?.author?.handle || "",
      postText: postText(apiData?.thread?.post?.record),
      alt: altRaw,
      imageNumber,
      isVideo,
      // Whether Bluesky presents the video as a GIF (null: the data can't say)
      isGif: isVideo ? apiGifFlag(apiData) : false,
      width,
      height,
      title: altText || domTitle || "Image",
      ...extractHistorySnapshot(apiData, isVideo, imageNumber),
      uniqueId: idTrusted ? `${postId}_${imageNumber}` : null,
      blobInfo: extractBlobInfo(apiData, isVideo, imageNumber),
      btnElement: null,
      postContainer: null,
    };
  }

  // Shared eligibility test for media candidates
  function isEligibleMedia(el) {
    // Ignore tiny thumbnails (avatars, quote previews)
    const wrapper = el.parentElement?.parentElement?.parentElement;
    if (wrapper && wrapper.style.maxWidth === "100px") return false;
    // Ignore external link embed previews
    if (el.closest('a[href^="http"]')) return false;
    return true;
  }

  // True when `el` belongs to a quoted post nested inside `postContainer`.
  // A quote embed is a [aria-label^="Post by"] container of its own, but the
  // post container can match that selector too — hence the identity check
  function isQuotedMedia(el, postContainer) {
    const quoteParent = el.closest(CONFIG.selectors.quotePost);
    return !!(
      quoteParent &&
      quoteParent !== postContainer &&
      postContainer.contains(quoteParent)
    );
  }

  // Finds eligible media items in a container: the post's own media
  // (quoted = false) or media belonging to a nested quoted post (quoted = true)
  function collectMedia(postContainer, quoted) {
    if (!postContainer) return [];
    const candidates = postContainer.querySelectorAll(MEDIA_SELECTOR);
    const result = [];

    for (const el of candidates) {
      if (isQuotedMedia(el, postContainer) !== quoted) continue;
      if (!isEligibleMedia(el)) continue;
      result.push(el);
    }

    return result;
  }

  // Like-on-download reads the like button's state off its heart icon. Path
  // prefixes from social-app src/components/icons/Heart2.tsx (outline =
  // Heart2_Stroke2_Corner0_Rounded, filled = Heart2_Filled_...): the button
  // (testID likeBtn) exposes no aria-pressed, and its aria-label is localised
  const LIKE_ICON_PATHS = { filled: "M12.489 21.372", outline: "M16.734 5.091" };

  // Clicks the post's own Like control if the post isn't liked yet. Returns
  // "liked" (clicked), "already", "missing" (no control in this container) or
  // "unknown" (state unreadable — deliberately NOT clicked: the control is a
  // toggle, so a blind click on an already-liked post would un-like it).
  // Icon first, English label ("Like (…)" / "Unlike (…)") as the fallback.
  function likePostInDom(postContainer) {
    const likeBtn = postContainer?.querySelector('[data-testid="likeBtn"]');
    if (!likeBtn) return "missing";
    const label = likeBtn.getAttribute("aria-label") ?? "";
    if (likeBtn.querySelector(`path[d^="${LIKE_ICON_PATHS.filled}"]`) || /^unlike\b/i.test(label)) {
      return "already";
    }
    if (likeBtn.querySelector(`path[d^="${LIKE_ICON_PATHS.outline}"]`) || /^like\b/i.test(label)) {
      likeBtn.click();
      return "liked";
    }
    return "unknown";
  }

  // Runs after a SUCCESSFUL download when the like_on_download setting is on
  // (a failed download shouldn't like). Goes through the page's own control,
  // not the API: a like is an authenticated PDS write, and the page already
  // holds the session — this script never touches tokens. Callers pass the
  // post's own container and skip quoted media, whose post has no action bar
  // on screen; a container without a like button (lightbox, etc.) is a no-op
  function likeAfterDownload(postContainer) {
    if (!GM_getValue("like_on_download", false)) return;
    try {
      if (likePostInDom(postContainer) === "unknown") {
        console.warn("BSKY-DL: like button state not recognised — leaving it alone.");
      }
    } catch (err) {
      console.warn("BSKY-DL: like after download failed.", err);
    }
  }

  function getValidMedia(postContainer) {
    return collectMedia(postContainer, false);
  }

  function getQuotedMedia(postContainer) {
    return collectMedia(postContainer, true);
  }

  // getValidMedia memoized per observer drain (injection path only)
  function getValidMediaCached(postContainer) {
    if (!postContainer) return [];
    let media = mediaScanCache.get(postContainer);
    if (!media) {
      media = getValidMedia(postContainer);
      mediaScanCache.set(postContainer, media);
    }
    return media;
  }

  // Updates the visual state of the "Download All" button.
  // knownPostId skips DOM link derivation — required for quoted-post downloads,
  // whose history keys never match the container's own post link.
  function updatePostButtonState(postContainer, specificBtn = null, precomputedMedia = null, knownPostId = null) {
    if (!postContainer) return;

    const btn = specificBtn || postContainer.querySelector(".bsky-dl-all-btn");
    if (!btn) return;

    const mediaItems = precomputedMedia || getValidMedia(postContainer);
    if (mediaItems.length === 0) return;

    // Extract postId once instead of calling getPostLink per media item
    let postId = knownPostId;
    if (!postId) {
      try {
        const link = getPostLink(mediaItems[0]);
        const pathParts = link.split("/");
        postId = pathParts.length >= 5 ? pathParts[4] : null;
      } catch {
        return;
      }
    }
    if (!postId) return;

    // Check if every item in this post is in our history
    const allDownloaded = mediaItems.every((_, i) => downloadHistory[`${postId}_${i}`]);
    if (allDownloaded) {
      markButtonAsDownloaded(btn);
    } else {
      revertButton(btn);
    }
  }

  // ========================================================================
  // 6. NETWORK & DOWNLOAD
  // ========================================================================

  // NOTE: an HLS-segment fallback used to live here. It was removed
  // deliberately. Bluesky's HLS renditions are MPEG-TS, so concatenated
  // segments are not an MP4 no matter what the file is called — labelled
  // .mp4 they fail to open in browsers, QuickTime, Windows and Premiere
  // ("moov atom not found"), and labelled .ts most people don't know what to
  // do with them. They also cap at 720p (sometimes upscaled) where getBlob
  // returns the 1080p original. The fallback only ever existed because
  // getBlob was being pointed at the wrong host (see resolvePdsHost); with
  // that fixed, the honest outcome for the remaining cases — a deleted or
  // deactivated account whose blobs are gone — is a clear error rather than
  // a file the user cannot use.
  // blobInfo: optional { did, cid, mimeType } from API (preferred over URL parsing)
  async function fetchBlueskyBlob(url, isVideo, blobInfo = null) {
    try {
      return await fetchBlueskyBlobInner(url, isVideo, blobInfo);
    } finally {
      notifier.progress(null); // clear the HUD progress on every exit path
    }
  }

  async function fetchBlueskyBlobInner(url, isVideo, blobInfo) {
    let did, cid;

    if (blobInfo) {
      // Use API-sourced DID/CID (more reliable than URL parsing)
      did = blobInfo.did;
      cid = blobInfo.cid;
    } else {
      // Parse DID/CID from the CDN URL
      // Video poster URLs may have percent-encoded colons (did%3Aplc%3A)
      const urlArray = url.split("/");
      const rawDid = isVideo ? urlArray[4] : urlArray[6];
      const rawCid = isVideo ? urlArray[5] : urlArray[7]?.split("@")[0];
      did = rawDid ? decodeURIComponent(rawDid) : "";
      cid = rawCid ? decodeURIComponent(rawCid) : "";
    }

    try {
      if (!did || !cid) throw new Error("Could not parse DID/CID");

      // Fetch via the AT Protocol sync API — the original file as uploaded,
      // and for video strictly better than the HLS renditions (which cap at
      // 720p and can be upscaled). Every PDS tested sends
      // `access-control-allow-origin: *`, on both the redirect and the
      // response, so plain fetch works here
      const blobUrl = await buildGetBlobUrl(did, cid);
      const response = await fetchWithTimeout(blobUrl, 30000);
      readRateLimit(response.headers); // the budget headers live on THIS response
      if (!response.ok) throw new Error(`API Error: ${response.status}`);
      return await blobWithProgress(response, reportBytePct);
    } catch (err) {
      console.warn(
        "BSKY-DL: original-quality fetch failed, falling back.",
        err,
      );

      try {
        if (isVideo) {
          // No video fallback by design (see the note above section 6): the
          // only alternative source is MPEG-TS that can't be made into a real
          // MP4 here. Failing plainly beats handing over an unusable file
          throw new Error(
            "Video unavailable from the author's server (the account may be deleted or deactivated)",
            { cause: err },
          );
        }

        // Image fallback: CDN fullsize URL (better than DOM's feed_thumbnail).
        // Two things this has to get right:
        //  1. cdn.bsky.app sends NO CORS headers of any kind, so a plain
        //     fetch() can never read the bytes — this whole branch was dead
        //     code. GM_xmlhttpRequest is exempt and does work.
        //  2. Without a format suffix the CDN returns WebP regardless of
        //     Accept, so a JPEG original would save as .webp. Ask for the
        //     original's own format.
        if (!did || !cid) throw new Error("No DID/CID for the CDN fallback", { cause: err });
        const suffix = blobInfo?.mimeType === "image/png" ? "@png" : "@jpeg";
        const fallbackUrl =
          `https://cdn.bsky.app/img/feed_fullsize/plain/${encodeURIComponent(did)}/${encodeURIComponent(cid)}${suffix}`;
        return await gmFetchBlob(fallbackUrl, blobInfo?.mimeType || "image/jpeg");
      } catch (fatalErr) {
        console.error("BSKY-DL: All fetch attempts failed.", fatalErr);
        return null;
      }
    }
  }

  // Builds a media data object for a single item in a batch download
  function buildMediaItemData(base, item, i, apiData) {
    const isVideo = item.tagName === "VIDEO";
    const domTitle = getAltText(item);
    const { postTime, altText, altRaw, displayName, width, height } =
      extractMediaMetadata(apiData, isVideo, i);
    return {
      ...base,
      ...extractHistorySnapshot(apiData, isVideo, i),
      displayName: displayName || base.displayName,
      postTime: postTime || Date.now(),
      // As in prepareDownloadData: the post's own time (null when unknown),
      // the API's handle, the post's text and this item's own alt text
      postedAt: Number.isFinite(postTime) && postTime > 0 ? postTime : null,
      authorHandle: apiData?.thread?.post?.author?.handle || "",
      postText: postText(apiData?.thread?.post?.record),
      alt: altRaw,
      imageNumber: i,
      isVideo,
      isGif: isVideo ? apiGifFlag(apiData) : false,
      width,
      height,
      title: altText || domTitle || "Image",
      // "00000" is the parse-failure sentinel — never record history under it
      uniqueId: base.postId !== "00000" ? `${base.postId}_${i}` : null,
      blobInfo: extractBlobInfo(apiData, isVideo, i),
      btnElement: null,
      postContainer: null,
    };
  }

  // The post's VIEW embed, stepping past a recordWithMedia wrapper (mixed
  // quote+media posts nest the real media one level down)
  function getViewEmbed(apiData) {
    const embed = apiData?.thread?.post?.embed;
    return embed?.["$type"]?.startsWith("app.bsky.embed.recordWithMedia")
      ? embed.media
      : embed;
  }

  // Per-media CDN thumbnail from the VIEW embed (record embeds carry blob
  // refs, not URLs); powers the history viewer's offline cards
  function extractViewThumb(apiData, isVideo, imageNumber) {
    const embed = getViewEmbed(apiData);
    if (isVideo) return embed?.thumbnail || "";
    return itemThumb(embedItems(embed)?.[imageNumber]);
  }

  // Everything the history viewer needs to render a card and search without
  // hitting the API again. One place owns the shape — downloads, batch
  // downloads and the backfill all assemble snapshots through it. Callers that
  // only want the post-level parts can omit isVideo/index
  function extractHistorySnapshot(apiData, isVideo, index) {
    const post = apiData?.thread?.post;
    return {
      // Bounded: search only needs enough text to match on, not the thread
      text: (post?.record?.text || "").slice(0, 300),
      avatar: post?.author?.avatar || "",
      thumb: extractViewThumb(apiData, isVideo, index),
      // Drives the viewer's media-type chips
      mediaType: isVideo ? "video" : "photo",
    };
  }

  // Shared setup for batch downloads: resolves post identity and fetches API data once
  async function prepareBatchBase(mediaItems, postInfo) {
    const { username, uname, handle, postId } = postInfo || parsePostPath(mediaItems[0]);
    const apiData = await fetchPostThread(username, postId);
    const displayName = (apiData?.thread?.post?.author?.displayName ?? "").replace(SANITIZE_REGEX, "-");
    // Post-level snapshot parts only — thumb/type are per media item, and each
    // item's own snapshot supplies them in buildMediaItemData
    const { text, avatar } = extractHistorySnapshot(apiData);
    return { base: { uname, username, handle, displayName, postId, text, avatar }, apiData };
  }

  // Downloads all media items as a ZIP package
  // postInfo: optional { username, uname, handle, postId } override (for quoted posts)
  // picked: optional indices into mediaItems (from the dialog) — only those
  // are packaged. mediaItems stays the whole post either way, since an item's
  // position in it is its history key and file number
  async function downloadAllZip(mediaItems, postContainer, downloadAllBtn, postInfo = null, picked = null) {
    notifier.start();

    const zip = new JSZip();
    let zipName = "bluesky_media";

    const { base, apiData } = await prepareBatchBase(mediaItems, postInfo);
    const skipDownloaded = GM_getValue("skip_downloaded", false);
    const indices = picked ?? mediaItems.map((_, i) => i);

    let failedCount = 0;
    let skippedCount = 0;
    const succeeded = []; // history/UI updated only after the ZIP is actually saved

    const fetchItem = async (item, i) => {
      try {
        const data = buildMediaItemData(base, item, i, apiData);

        if (i === indices[0]) {
          const zipInfo = { ...data, imageNumber: indices.length };
          zipName = convertFilename(zipInfo);
        }

        // A narrowed pick was asked for explicitly, so it always downloads
        if (!picked && skipDownloaded && data.uniqueId && downloadHistory[data.uniqueId]) {
          skippedCount++;
          return;
        }

        const blob = await fetchMediaBlob(getMediaUrl(item, data.isVideo), data, item);
        if (!blob) {
          failedCount++;
          return;
        }

        // Tagged before the extension is read off it (a no-op, the very same
        // Blob, with the setting off)
        const file = await withFileMeta(blob, data);
        const ext = getExtensionFromBlob(file);
        let filename = `${convertFilename(data)}.${ext}`;
        // Templates without a per-item tag produce identical names; suffix the
        // index so entries aren't silently overwritten inside the ZIP
        if (zip.file(filename)) filename = `${convertFilename(data)}-${i}.${ext}`;
        zip.file(filename, file);

        data.btnElement = item.parentElement?.parentElement?.querySelector(".bsky-dl-btn");
        succeeded.push(data);
      } catch (err) {
        failedCount++;
        console.error("BSKY-DL: Error processing item", i, err);
      }
    };

    // Bounded fan-out rather than one transfer per item at once: a large post
    // otherwise holds every file in memory simultaneously, and the PDS budget
    // is 3000 requests / 5 min per host. Throughput stays efficient to ~8
    // workers and buys latency, not bandwidth, beyond that
    let nextItem = 0;
    const zipWorker = async () => {
      while (nextItem < indices.length) {
        const i = indices[nextItem++];
        await fetchItem(mediaItems[i], i);
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(5, indices.length) }, zipWorker),
    );

    let delivered = false;
    if (Object.keys(zip.files).length > 0) {
      try {
        const content = await zip.generateAsync({ type: "blob" });
        fallbackDownload(URL.createObjectURL(content), `${zipName}.zip`);
        delivered = true;
      } catch (err) {
        console.error("BSKY-DL: ZIP Generation failed", err);
      }
    }

    if (delivered) {
      // Record history only for files that made it into the saved ZIP
      succeeded.forEach((data) => {
        updateHistory(data, false);
        if (data.btnElement) markButtonAsDownloaded(data.btnElement);
      });
      saveHistory();
      updatePostButtonState(postContainer, downloadAllBtn, mediaItems, base.postId);
      // postInfo is set only for quoted posts, whose bar isn't on screen
      if (!postInfo) likeAfterDownload(postContainer);
    }

    downloadAllBtn.classList.remove("loading");
    const allSkipped = !delivered && failedCount === 0 && skippedCount === indices.length;
    if (allSkipped) {
      // Everything was already downloaded — nothing to package, not a failure
      updatePostButtonState(postContainer, downloadAllBtn, mediaItems, base.postId);
      notifier.finish();
    } else if (!delivered || failedCount > 0) {
      markButtonAsFailed(downloadAllBtn);
      notifier.fail();
    } else {
      notifier.finish();
    }
  }

  // Downloads all media items sequentially (one at a time)
  // postInfo: optional { username, uname, handle, postId } override (for quoted posts)
  // picked: optional indices into mediaItems (from the dialog) — only those
  // download; mediaItems stays the whole post (see downloadAllZip)
  async function downloadAllSequential(mediaItems, postContainer, postInfo = null, picked = null) {
    if (mediaItems.length === 0) return false;

    const { base, apiData } = await prepareBatchBase(mediaItems, postInfo);
    const skipDownloaded = GM_getValue("skip_downloaded", false);

    let anyFailed = false;
    let anySucceeded = false;
    const itemDataList = mediaItems.map((item, i) => {
      const data = buildMediaItemData(base, item, i, apiData);
      data.btnElement = item.parentElement?.parentElement?.querySelector(".bsky-dl-btn");
      data.postContainer = postContainer;
      // A narrowed pick leaves the rest out and, being explicit, always
      // downloads; otherwise skip-already-downloaded applies
      data.skipped = picked
        ? !picked.includes(i)
        : skipDownloaded && !!(data.uniqueId && downloadHistory[data.uniqueId]);
      if (!data.skipped) {
        markButtonAsLoading(data.btnElement);
        notifier.start();
      }
      return data;
    });

    for (let i = 0; i < itemDataList.length; i++) {
      const data = itemDataList[i];
      const item = mediaItems[i];
      if (data.skipped) continue;

      try {
        const blob = await fetchMediaBlob(getMediaUrl(item, data.isVideo), data, item);
        if (blob) {
          sendFile(data, await withFileMeta(blob, data), false);
          anySucceeded = true;
          notifier.finish();
          continue;
        }
      } catch (err) {
        console.error("BSKY-DL: Error downloading item", i, err);
      }
      anyFailed = true;
      markButtonAsFailed(data.btnElement);
      notifier.fail();
    }

    if (anySucceeded) saveHistory();
    updatePostButtonState(postContainer, null, mediaItems, base.postId);
    // postInfo is set only for quoted posts, whose bar isn't on screen
    if (anySucceeded && !postInfo) likeAfterDownload(postContainer);
    return anyFailed;
  }

  // Downloads every image of a post — or just the `picked` ones (indices into
  // mediaItems, from the dialog) — stitches them side by side (in source
  // order, or last-first when `reverse` is set) and saves that alone. History
  // records each stitched image (that media has been delivered, just not as
  // separate files), so buttons turn green and skip-already-downloaded treats
  // them as done
  // postInfo: optional { username, uname, handle, postId } override (for quoted posts)
  async function downloadAllCombined(mediaItems, postContainer, downloadAllBtn, postInfo, reverse, picked = null) {
    notifier.start();
    let base = null;
    let itemDataList = [];
    let joinOrder = [];
    let result = null;
    try {
      const prepared = await prepareBatchBase(mediaItems, postInfo);
      base = prepared.base;
      // The images going in, in the post's own order; each keeps its position
      // in the post as its history key
      const chosen = tileOrder(mediaItems.length, false, picked);
      itemDataList = chosen.map((i) => {
        const item = mediaItems[i];
        const data = buildMediaItemData(base, item, i, prepared.apiData);
        data.btnElement = item.parentElement?.parentElement?.querySelector(".bsky-dl-btn");
        data.postContainer = postContainer;
        markButtonAsLoading(data.btnElement);
        return data;
      });
      const blobs = [];
      for (let n = 0; n < chosen.length; n++) {
        notifier.progress(`${n + 1}/${chosen.length}`);
        const blob = await fetchBlueskyBlob(
          getMediaUrl(mediaItems[chosen[n]], false), false, itemDataList[n].blobInfo,
        );
        if (!blob) throw new Error(`Image ${chosen[n] + 1} failed to download`);
        blobs.push(blob);
      }
      notifier.progress("Combining…");
      const png = blobs.every((b) => b.type === "image/png");
      // Indices into the picked images, in the order they are joined; the
      // combined file's alt texts follow this same list
      joinOrder = tileOrder(blobs.length, reverse);
      const ordered = joinOrder.map((i) => blobs[i]);
      result = await stitchImages(ordered, "row", png ? "image/png" : "image/jpeg");
    } catch (err) {
      console.error("BSKY-DL: Combine failed", err);
    }

    if (!result) {
      notifier.progress(null);
      downloadAllBtn.classList.remove("loading");
      // Only the Download All button goes red: the HUD's retry re-clicks it
      // (and asks again), whereas red per-image buttons would retry as
      // separate downloads
      itemDataList.forEach((data) => data.btnElement?.classList.remove("loading"));
      markButtonAsFailed(downloadAllBtn);
      notifier.fail();
      return;
    }

    // One file for the whole post: <%img_num> reads "combined" so the name
    // can't collide with a later per-image download, and <%width>/<%height>
    // are the stitched size
    const combined = {
      ...itemDataList[0],
      // The alt text of each picture in the file, in the order they are
      // joined (what stitchImages was handed), not the post's order
      alts: joinOrder.map((i) => itemDataList[i].alt),
      imageNumber: "combined",
      width: result.width,
      height: result.height,
    };
    // One file for the whole post, tagged with the first image's data: the
    // author, post, time and text are the same for every image in it (the
    // alt texts are each picture's own, above). Tagging reads and rewrites
    // the whole stitched image, so the button and the HUD stay busy until it
    // is handed to the browser
    const tagged = await withFileMeta(result.blob, combined);
    notifier.progress(null);
    downloadAllBtn.classList.remove("loading");
    fallbackDownload(
      URL.createObjectURL(tagged),
      `${convertFilename(combined)}.${getExtensionFromBlob(tagged)}`,
    );
    itemDataList.forEach((data) => {
      updateHistory(data, false);
      markMediaDownloaded(data);
    });
    saveHistory();
    updatePostButtonState(postContainer, downloadAllBtn, mediaItems, base.postId);
    // postInfo is set only for quoted posts, whose bar isn't on screen
    if (!postInfo) likeAfterDownload(postContainer);
    notifier.finish();
  }

  // Turns every button for one media item green: its own overlay button plus
  // any twin (the same media can have several — feed thumbnail + lightbox)
  function markMediaDownloaded(data) {
    if (data.btnElement) {
      markButtonAsDownloaded(data.btnElement);
    }
    if (data.uniqueId) {
      document
        .querySelectorAll(`.bsky-dl-btn[data-history-id="${data.uniqueId}"]`)
        .forEach((btn) => markButtonAsDownloaded(btn));
    }
  }

  // Triggers the browser download behavior.
  // persistHistory=false lets batch callers coalesce GM_setValue writes.
  function sendFile(data, blob, persistHistory = true) {
    // Construct filename and trigger download
    const filename = convertFilename(data) + `.${getExtensionFromBlob(blob)}`;
    fallbackDownload(URL.createObjectURL(blob), filename);

    // Update History and UI
    updateHistory(data, persistHistory);
    markMediaDownloaded(data);

    // Update "Download All" status
    const post = data.btnElement
      ? data.btnElement.closest(CONFIG.selectors.postItem)
      : data.postContainer;
    if (post) {
      updatePostButtonState(post);
    }
  }

  // Writes the in-memory history object to GM storage. While "Download All
  // Visible Media" runs the write is HELD (unless `now`) and goes out with
  // the others every few seconds: each write serialises the whole history
  // and makes every other tab re-check every button on its page
  function saveHistory(now) {
    if (historyHolds > 0 && now !== true) {
      historyHeld = true;
      return;
    }
    GM_setValue("dl_history", downloadHistory);
    unsavedHistoryKeys.clear();
  }

  // historyHolds counts the batches running, historyHeld says a write waits
  let historyHolds = 0;
  let historyHeld = false;
  const HISTORY_FLUSH_MS = 10000;
  function flushHistory() {
    if (!historyHeld) return;
    historyHeld = false;
    saveHistory(true);
  }
  function releaseHistory() {
    historyHolds = Math.max(0, historyHolds - 1);
    if (historyHolds === 0) flushHistory();
  }
  // A batch's held write goes out when the page is put away
  window.addEventListener("pagehide", flushHistory);

  // Keys changed here since the last write, each with whether the change was
  // only an EDIT of an entry that already existed: a batch download records
  // its files (additions) and the backfill fills in details (edits) some time
  // before either saves
  const unsavedHistoryKeys = new Map();

  // The history another tab just wrote, with this tab's unsaved entries put
  // back on top — taking the remote object as it is dropped them, and the
  // write that followed then saved a history without them. An edit goes back
  // only while the remote history still has that entry, so a post deleted in
  // the other tab stays deleted
  function mergeRemoteHistory(remote) {
    const merged =
      remote && typeof remote === "object" && !Array.isArray(remote) ? { ...remote } : {};
    for (const [key, edit] of unsavedHistoryKeys) {
      if (downloadHistory[key] === undefined) continue;
      if (edit && merged[key] === undefined) unsavedHistoryKeys.delete(key);
      else merged[key] = downloadHistory[key];
    }
    return merged;
  }

  // Removes whole posts from history: every stored key of each post, then ONE
  // write and ONE pass over the page's buttons — deleting N posts must not
  // cost N storage writes or N DOM scans.
  // `posts` is an iterable of [postId, keys] entries (a Map works too)
  function deleteHistoryPosts(posts) {
    const ids = new Set();
    for (const [postId, keys] of posts) {
      ids.add(postId);
      for (const key of keys || []) delete downloadHistory[key];
    }
    if (!ids.size) return;
    // At once, batch or not: held, another tab's write would bring the
    // deleted entries back before the flush
    saveHistory(true);
    revertButtonsForPosts(ids);
  }

  // Records a download in history. persist=false skips the GM_setValue write
  // so batch downloads can save once at the end instead of once per file.
  function updateHistory(data, persist = true) {
    if (!GM_getValue("save_history", true)) return;

    const uniqueId = data.uniqueId;
    if (!uniqueId) return;

    // Store rich data for the history viewer
    downloadHistory[uniqueId] = {
      username: data.username,
      handle: data.handle,
      postId: data.postId,
      text: data.text || "",
      avatar: data.avatar || "",
      thumb: data.thumb || "",
      // Drives the history viewer's media-type chips (entries saved before
      // this existed have no type and match only the "All" chip)
      mediaType: data.isVideo ? "video" : "photo",
      timestamp: Date.now(),
    };
    unsavedHistoryKeys.set(uniqueId, false);
    if (persist) saveHistory();
  }

  // Visual helper to turn button green
  function markButtonAsDownloaded(btn) {
    if (!btn) return;
    // Succeeded since — the HUD's retry control must not re-run it
    failedButtons.delete(btn);
    btn.classList.remove("loading", "failed");
    if (btn.classList.contains("downloaded")) return;

    btn.classList.add("downloaded");
    btn.innerHTML = SVG_CHECK;
  }

  // Visual helper to reset button to default download state
  function revertButton(btn) {
    if (!btn) return;
    // A button in no state already shows the download glyph: every state that
    // swaps the glyph carries a class. This runs for each button on the page
    // whenever another tab saves, so don't re-parse the same SVG for nothing
    const list = btn.classList;
    if (!list.contains("downloaded") && !list.contains("loading") && !list.contains("failed")) return;
    list.remove("downloaded", "loading", "failed");
    btn.innerHTML = SVG_ICON;
  }

  // Show loading spinner on button
  function markButtonAsLoading(btn) {
    if (!btn) return;
    btn.classList.add("loading");
  }

  // Show red error state, then revert to previous state after a delay.
  // Every failure path funnels through here, so this is also where the HUD's
  // retry control learns what to re-click
  function markButtonAsFailed(btn) {
    if (!btn) return;
    rememberFailedButton(btn);
    const wasDownloaded = btn.classList.contains("downloaded");
    btn.classList.remove("loading", "downloaded");
    btn.classList.add("failed");
    btn.innerHTML = SVG_FAIL;
    setTimeout(() => {
      if (btn.classList.contains("failed")) {
        btn.classList.remove("failed");
        if (wasDownloaded) {
          btn.classList.add("downloaded");
          btn.innerHTML = SVG_CHECK;
        } else {
          btn.innerHTML = SVG_ICON;
        }
      }
    }, 3000);
  }

  // Reverts downloaded buttons for the given posts after history deletion.
  // Takes a set of IDs so a bulk delete scans the DOM once instead of once
  // per post (each scan resolves a post link per button)
  function revertButtonsForPosts(postIds) {
    const ids = postIds instanceof Set ? postIds : new Set(postIds);
    if (!ids.size) return;
    document.querySelectorAll(".bsky-dl-btn.downloaded, .bsky-dl-btn.loading, .bsky-dl-all-btn.downloaded, .bsky-dl-all-btn.loading").forEach((btn) => {
      try {
        const container = btn.closest(CONFIG.selectors.postItem) ||
          btn.closest(CONFIG.selectors.quotePost);
        if (!container) return;

        const link = getPostLink(container);
        const parts = link.split("/");
        if (ids.has(parts[4])) {
          revertButton(btn);
        }
      } catch { /* stale/detached button — nothing to revert */ }
    });
  }

  // ========================================================================
  // 7. UTILITY HELPERS
  // ========================================================================

  // The download dialog that has the keyboard (opened with `keys`, so its
  // key trap is installed), as the function that closes it, or null. Modals
  // here stack, so one opened over such a dialog (Settings, History) would
  // have its fields typed into by the trap: they close it first, as a Cancel
  // would. Only a dialog with keys sets it, so without the setting nothing
  // changes
  let downloadDialogCloser = null;
  function closeDownloadDialog() {
    if (downloadDialogCloser) downloadDialogCloser();
  }

  // True while createModalOverlay hands the focus back to what had it before
  // the modal opened. The keyboard shortcuts' focus listener reads it: a
  // focus handed back is no new pick, so the element keeps what it was,
  // picked with the keyboard or the mouse. Declared here, ahead of every
  // call that can open a modal and of the keyboard block
  let keyFocusRestoring = false;

  // Creates a modal overlay with escape-to-close and click-outside-to-close.
  // onClose (optional) fires whenever the overlay is dismissed, however triggered.
  function createModalOverlay(onClose) {
    // Whatever had focus before the modal opened gets it back on close, so
    // keyboard users aren't dumped at the top of the page
    const previousFocus = document.activeElement;
    const overlay = createElement("div", { class: "bsky-dl-overlay" });
    const onEscape = (e) => {
      if (e.key === "Escape") removeOverlay();
    };
    const removeOverlay = () => {
      overlay.remove();
      document.removeEventListener("keydown", onEscape);
      if (previousFocus?.isConnected && typeof previousFocus.focus === "function") {
        // Without scrolling: it may be a post scrolled out of sight since
        // (picked with the keyboard, then scrolled past with the mouse), and
        // the page stays where the user is
        keyFocusRestoring = true;
        try {
          previousFocus.focus({ preventScroll: true });
        } catch {
          // A page that broke focus() on that element: handing the focus
          // back is a courtesy, and the close (onClose below, which lets a
          // dialog's key trap go) must run all the same
        } finally {
          keyFocusRestoring = false;
        }
      }
      if (onClose) onClose();
    };
    // mousedown/mouseup pair so a drag that ends outside the modal
    // (e.g. selecting text in a textarea) doesn't dismiss it
    let isOverlayClick = false;
    overlay.addEventListener("mousedown", (e) => {
      isOverlayClick = e.target === overlay;
    });
    overlay.addEventListener("mouseup", (e) => {
      if (isOverlayClick && e.target === overlay) removeOverlay();
    });
    document.addEventListener("keydown", onEscape);
    return { overlay, removeOverlay };
  }

  // Keeps the focus inside a dialog that has the keyboard (the keyboard
  // shortcuts setting), as a modal dialog does: a focus that lands outside
  // `overlay` while it is in the page is moved back in. Leaving the last of
  // its controls (a Tab onto whatever follows it) wraps to the first,
  // leaving the first (a Shift+Tab onto the page before it) to the last, and
  // any other focus outside (from a control in the middle, from nowhere, one
  // the page moved) goes to `main`, or to the first control while `main` is
  // disabled. The controls are its enabled buttons and fields in page order,
  // the order a Tab walks them. A focusin listener in the document's capture
  // phase, which the keyboard shortcuts' own focus listener (the window's)
  // has seen first; the returned function removes it. It never stops or
  // prevents the event, and once the overlay has left the page (a close
  // handing the focus back) it does nothing. Nor does it fight a focus trap
  // of the page's own (a dialog of the site's underneath that takes the
  // focus back as soon as it leaves): when the focus it moved in is taken
  // out again within 50 ms, with no move of the user's inside the dialog
  // between, three times running, it is left where it is, so the two never
  // pass the focus back and forth for good. No person moves the focus that
  // fast, and a move of theirs inside the dialog starts the count again
  function holdDialogFocus(overlay, main) {
    let movedAt = -Infinity;
    let rounds = 0;
    let moving = false;
    const onFocus = (ev) => {
      if (!overlay.isConnected) return;
      if (overlay.contains(ev.target)) {
        if (!moving) rounds = 0;
        return;
      }
      rounds = ev.timeStamp - movedAt < 50 ? rounds + 1 : 0;
      if (rounds >= 3) return;
      const controls = [...overlay.querySelectorAll("button, input")].filter((el) => !el.disabled);
      if (!controls.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      let to = main.disabled ? first : main;
      if (ev.relatedTarget === last) to = first;
      else if (ev.relatedTarget === first) to = last;
      movedAt = ev.timeStamp;
      moving = true;
      try {
        to.focus();
      } finally {
        moving = false;
      }
    };
    document.addEventListener("focusin", onFocus, true);
    return () => document.removeEventListener("focusin", onFocus, true);
  }

  // Promise-based dialog for choosing between original and quoted post media.
  // With `keys` (the keyboard_shortcuts setting) the buttons take the keys 1
  // and 2, each shows its key as a keycap (the data-bsky-dl-key attribute the
  // stylesheet draws), focus moves to the first button, and the page gets no
  // keydown or keypress but Escape's while the dialog is open (keyups are
  // not stopped): see trapDialogKeys
  function selectPostDialog(originalLabel, quotedLabel, keys) {
    return new Promise((resolve) => {
      // Dismissal (escape / click outside / cancel) resolves null; the choice
      // buttons resolve first, making removeOverlay's resolve(null) a no-op.
      // Every way out ends in the overlay's close callback, which lets go of
      // the key trap and the focus guard
      let untrap = null;
      let unhold = null;
      const { overlay, removeOverlay } = createModalOverlay(() => {
        if (untrap) untrap();
        if (unhold) unhold();
        if (downloadDialogCloser === removeOverlay) downloadDialogCloser = null;
        resolve(null);
      });
      const choose = (value) => {
        resolve(value);
        removeOverlay();
      };
      // What each key presses, built as the controls are: the keycap text a
      // control shows and, for a key that presses it, that key
      const handlers = {};
      const bind = (el, text, key) => {
        if (!keys) return;
        el.setAttribute("data-bsky-dl-key", text);
        if (key) handlers[key] = () => el.click();
      };

      const modal = createElement("div", { class: "bsky-dl-modal" });

      const title = createElement("h3", {}, {}, "Which post to download?");

      const container = createElement("div", {}, {
        display: "flex", flexDirection: "column", gap: "12px",
      });

      const originalBtn = createElement(
        "button", { class: "bsky-dl-btn-primary" }, {},
        `This post (by ${originalLabel})`,
      );
      originalBtn.onclick = () => choose("original");

      const quotedBtn = createElement(
        "button", { class: "bsky-dl-btn-primary secondary" }, {},
        `Quoted post (by ${quotedLabel})`,
      );
      quotedBtn.onclick = () => choose("quoted");

      const cancelBtn = createElement(
        "button", { class: "bsky-dl-btn-text" }, {},
        "Cancel",
      );
      cancelBtn.onclick = () => removeOverlay();

      bind(originalBtn, "1", "1");
      bind(quotedBtn, "2", "2");
      bind(cancelBtn, "Esc");

      container.append(originalBtn, quotedBtn, cancelBtn);
      modal.append(title, container);
      overlay.appendChild(modal);
      document.body.appendChild(overlay);
      // Focus goes in once the overlay is in the page, and after the overlay
      // took note of what had it, so closing hands it back there. Enter then
      // presses the focused button natively: no handler of its own. Tab
      // stays inside the dialog (holdDialogFocus)
      if (keys) {
        originalBtn.focus();
        untrap = trapDialogKeys(document.defaultView, handlers);
        unhold = holdDialogFocus(overlay, originalBtn);
        downloadDialogCloser = removeOverlay;
      }
    });
  }

  // The Download All dialog for a multi-image post, shared by two independent
  // settings. `pick` makes every thumbnail a toggle (all selected to start) so
  // only some images download; `combine` adds the stitch-side-by-side button
  // (split portrait posts aren't a Bluesky habit, so no stacked option) and a
  // checkbox to reverse the join order — posters upload split images in
  // either order. With both on, the pick is what gets combined. `thumbs` are
  // the tiles' preview URLs: numbered in join order when combining, ticked
  // when only picking. Resolves { layout: "separate" | "row", reverse,
  // picked } — `picked` being the selected 0-based indices in post order —
  // or null on dismissal. With `keys` (the keyboard_shortcuts setting) the
  // dialog also takes keys, each shown as a keycap (the data-bsky-dl-key
  // attribute the stylesheet draws): 1 to 9 and 0 toggle that image in post
  // order whatever Reverse did (only when picking, since only then are the
  // tiles toggles), A selects or deselects all (picking), R reverses and C
  // combines (combining), Esc cancels through the overlay's own Escape
  // handling and Enter is the browser's: focus moves to the main button once
  // the dialog is up. A key whose button is disabled does nothing, as a click
  // on one does. While the dialog is open the page gets no keydown or
  // keypress but Escape's (keyups are not stopped; see trapDialogKeys)
  function selectImagesDialog(thumbs, { pick, combine, keys }) {
    return new Promise((resolve) => {
      // Every way out ends in the overlay's close callback, which lets go of
      // the key trap and the focus guard
      let untrap = null;
      let unhold = null;
      const { overlay, removeOverlay } = createModalOverlay(() => {
        if (untrap) untrap();
        if (unhold) unhold();
        if (downloadDialogCloser === removeOverlay) downloadDialogCloser = null;
        resolve(null);
      });
      // What each key presses, built as the controls are: the keycap text a
      // control shows and, for a key that presses it, that key (a lower-case
      // letter, or a digit as the handlers of trapDialogKeys name it) and what
      // it presses when that is not the control itself
      const handlers = {};
      const bind = (el, text, key, target = el) => {
        if (!keys) return;
        el.setAttribute("data-bsky-dl-key", text);
        if (key) handlers[key] = () => target.click();
      };
      let reverse = false;
      const picked = new Set(thumbs.keys());
      const choose = (layout) => {
        resolve({ layout, reverse, picked: tileOrder(thumbs.length, false, [...picked]) });
        removeOverlay();
      };

      const modal = createElement("div", { class: "bsky-dl-modal bsky-dl-combine-dialog" });
      const title = createElement(
        "h3", {}, {}, pick ? "Choose images to download" : "Combine the images?",
      );

      // Tiles are built once and updated in place: re-creating them on every
      // toggle would drop keyboard focus from the tile just pressed
      const strip = createElement("div", { class: "bsky-dl-combine-strip" });
      // Galleries go to ten images, which one row shrinks to slivers: more
      // than four are a grid of square tiles, five to a row
      if (thumbs.length > 4) strip.classList.add("grid");
      const tiles = thumbs.map((src, idx) => {
        const tile = createElement(pick ? "button" : "div", { class: "bsky-dl-combine-tile" });
        tile.appendChild(createElement("img", { src, alt: "" }));
        const badge = tile.appendChild(createElement("b"));
        if (pick) {
          tile.type = "button";
          tile.classList.add("pick");
          tile.setAttribute("aria-label", `Image ${idx + 1}`);
          tile.onclick = () => {
            if (!picked.delete(idx)) picked.add(idx);
            sync();
          };
          // The tenth tile is the 0 key; a key is tied to its image, so it
          // follows the tile through a Reverse
          if (idx < 10) bind(tile, String((idx + 1) % 10), String((idx + 1) % 10));
        }
        strip.appendChild(tile);
        return { tile, badge };
      });
      modal.append(title, strip);

      let allBtn = null;
      if (pick) {
        allBtn = createElement("button", { type: "button", class: "bsky-dl-combine-all" });
        allBtn.onclick = () => {
          if (picked.size === thumbs.length) picked.clear();
          else thumbs.forEach((_, idx) => picked.add(idx));
          sync();
        };
        bind(allBtn, "A", "a");
        modal.appendChild(allBtn);
      }

      const container = createElement("div", {}, {
        display: "flex", flexDirection: "column", gap: "12px",
      });
      const separateBtn = createElement("button", { class: "bsky-dl-btn-primary" });
      separateBtn.onclick = () => choose("separate");
      bind(separateBtn, "Enter");
      container.appendChild(separateBtn);

      let rowBtn = null;
      if (combine) {
        const reverseLabel = createElement(
          "label", { class: "bsky-dl-label bsky-dl-combine-reverse" },
          { display: "flex", alignItems: "center", cursor: "pointer" },
        );
        const reverseInput = createElement("input", { type: "checkbox" }, { marginRight: "8px" });
        reverseInput.onchange = () => {
          reverse = reverseInput.checked;
          // Re-appending moves the existing tiles into the new order
          tileOrder(thumbs.length, reverse).forEach((idx) => strip.appendChild(tiles[idx].tile));
          sync();
        };
        reverseLabel.append(reverseInput, document.createTextNode("Reverse the order (last image first)"));
        // The keycap sits on the label; R presses the checkbox, so its change
        // handler runs
        bind(reverseLabel, "R", "r", reverseInput);
        modal.appendChild(reverseLabel);

        rowBtn = createElement(
          "button", { class: "bsky-dl-btn-primary secondary" }, {}, "Combine side by side",
        );
        rowBtn.onclick = () => choose("row");
        bind(rowBtn, "C", "c");
        container.appendChild(rowBtn);
      }

      const cancelBtn = createElement("button", { class: "bsky-dl-btn-text" }, {}, "Cancel");
      cancelBtn.onclick = () => removeOverlay();
      bind(cancelBtn, "Esc");
      container.appendChild(cancelBtn);

      // Reflects the pick in the tiles and buttons. Badges number the join
      // order among the picked tiles when combining (that order is the point
      // of the preview) and are a plain tick when only picking
      const sync = () => {
        const order = tileOrder(thumbs.length, reverse, [...picked]);
        tiles.forEach(({ tile, badge }, idx) => {
          const pos = order.indexOf(idx);
          tile.classList.toggle("off", pos === -1);
          if (pick) tile.setAttribute("aria-pressed", String(pos !== -1));
          badge.textContent = pos === -1 ? "" : combine ? String(pos + 1) : "✓";
        });
        const all = picked.size === thumbs.length;
        separateBtn.textContent = !all
          ? `Download selected (${picked.size})`
          : combine ? "Download separately" : "Download all";
        separateBtn.disabled = picked.size === 0;
        if (rowBtn) rowBtn.disabled = picked.size < 2;
        if (allBtn) allBtn.textContent = all ? "Deselect all" : "Select all";
        // Disabling the focused main button (nothing picked) makes a browser
        // move the focus to <body>, and enabling it again does not bring it
        // back, so with the keys on a later Enter would press nothing: once
        // it is enabled again and the focus has left the dialog, it returns.
        // Focus still inside the dialog is the user's and is left alone.
        // Without scrolling, as at open
        if (keys && !separateBtn.disabled && !overlay.contains(document.activeElement)) separateBtn.focus({ preventScroll: true });
      };
      sync();

      modal.appendChild(container);
      overlay.appendChild(modal);
      document.body.appendChild(overlay);
      // Focus goes in once the overlay is in the page, and after the overlay
      // took note of what had it, so closing hands it back there. Tab stays
      // inside the dialog (holdDialogFocus). The focus does not scroll the
      // dialog: on a short window a gallery makes it scroll, and a plain
      // focus() would open it scrolled down to this button, past the images
      if (keys) {
        separateBtn.focus({ preventScroll: true });
        untrap = trapDialogKeys(document.defaultView, handlers);
        unhold = holdDialogFocus(overlay, separateBtn);
        downloadDialogCloser = removeOverlay;
      }
    });
  }

  // Renders a date through a token format: YYYY YY MM MMM DD hh mm ss, plus
  // h2 (12-hour) and ap (AM/PM). `local` reads the user's own time zone
  // instead of UTC, by moving the instant back by its UTC offset so the UTC
  // getters below return local wall-clock fields. The offset is applied to
  // the epoch value: setMinutes() works in local wall time, which crosses a
  // DST switch for any date within the offset's width of one and came out an
  // hour wrong
  function formatDate(input, format, local) {
    let d = new Date(input);
    if (local) d = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth();
    const hours = d.getUTCHours();
    const v = {
      YYYY: year,
      YY: year % 100,
      MM: month + 1,
      MMM: MONTHS[month],
      DD: d.getUTCDate(),
      hh: hours,
      mm: d.getUTCMinutes(),
      ss: d.getUTCSeconds(),
      h2: hours % 12 || 12,
      ap: hours < 12 ? "AM" : "PM",
    };
    return format.replace(RE_DATE_TOKENS, (n) =>
      String(v[n]).padStart(n.length, "0"),
    );
  }

  // Single-pass template tag replacement. A time tag (TIME_TAGS) takes an
  // optional format — <%post_time:YYYY-MM-DD hh.mm> — and becomes a date in
  // the user's own time zone; bare, it stays the epoch number it always was.
  // Anything unrecognised (an unknown tag, a format on a tag that isn't a
  // time) is left as typed
  function replaceTemplate(template, data) {
    return template.replace(/<%(\w+)(?::([^<>]+))?>/g, (match, key, format) => {
      if (!format) return data[key] ?? match;
      return TIME_TAGS.has(key) && Number.isFinite(data[key])
        ? formatDate(data[key], format, true)
        : match;
    });
  }

  // Constructs Bluesky post thread API URL
  function buildPostThreadUrl(username, postId) {
    const atUri = `at://${username}/app.bsky.feed.post/${postId}`;
    return `https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?uri=${encodeURIComponent(atUri)}&depth=0&parentHeight=0`;
  }

  const APPVIEW = "https://public.api.bsky.app/xrpc";
  const BATCH_MAX = 25; // lexicon maxLength for both getPosts and getProfiles

  // handle -> DID, batched 25 per call. getPosts REQUIRES did-based AT-URIs:
  // a handle-based uri returns HTTP 200 with an empty posts array — no error,
  // no warning — so resolving identity first is not optional
  const didCache = new Map();
  async function resolveDids(handles) {
    const unknown = handles.filter((h) => !didCache.has(h));
    for (let i = 0; i < unknown.length; i += BATCH_MAX) {
      const chunk = unknown.slice(i, i + BATCH_MAX);
      const query = chunk.map((h) => `actors=${encodeURIComponent(h)}`).join("&");
      try {
        const resp = await fetchWithTimeout(`${APPVIEW}/app.bsky.actor.getProfiles?${query}`, 15000);
        if (!resp.ok) continue;
        const data = await resp.json();
        for (const profile of data?.profiles ?? []) {
          if (profile?.handle && profile?.did) didCache.set(profile.handle, profile.did);
        }
      } catch (err) {
        console.debug("BSKY-DL: handle resolution failed for a chunk", err);
      }
    }
    return didCache;
  }

  // Seeds apiCache for many posts at once via app.bsky.feed.getPosts, whose
  // postView is byte-identical to the one getPostThread returns — so every
  // existing extractor works unchanged against the seeded entries. Turns one
  // request per post into one per 25.
  async function prewarmPostCache(targets) {
    const pending = targets.filter(
      (t) => t.username && t.postId && !apiCache.has(`${t.username}/${t.postId}`),
    );
    if (pending.length < 2) return; // nothing to gain over the per-post path

    const dids = await resolveDids([...new Set(pending.map((t) => t.username))]);

    // uri -> cache key, because getPosts DEDUPES and silently DROPS
    // unresolvable uris; results must be matched by uri, never by index
    const byUri = new Map();
    for (const t of pending) {
      const did = dids.get(t.username);
      if (did) byUri.set(`at://${did}/app.bsky.feed.post/${t.postId}`, `${t.username}/${t.postId}`);
    }

    const uris = [...byUri.keys()];
    for (let i = 0; i < uris.length; i += BATCH_MAX) {
      const chunk = uris.slice(i, i + BATCH_MAX);
      const query = chunk.map((u) => `uris=${encodeURIComponent(u)}`).join("&");
      try {
        const resp = await fetchWithTimeout(`${APPVIEW}/app.bsky.feed.getPosts?${query}`, 20000);
        if (!resp.ok) continue;
        const data = await resp.json();
        for (const post of data?.posts ?? []) {
          const key = byUri.get(post?.uri);
          if (key) cacheApiResponse(key, { thread: { post } });
        }
      } catch (err) {
        console.debug("BSKY-DL: batch post fetch failed for a chunk", err);
      }
    }
  }

  // Creates a checkbox option group for settings modals
  // One persisted checkbox as a label row. The caller places it inside a
  // titled settings section (the section is the bordered card, not the row)
  function createCheckboxOption(label, key, defaultVal, onChange) {
    const labelEl = createElement(
      "label",
      { class: "bsky-dl-label" },
      { display: "flex", alignItems: "center", cursor: "pointer" },
    );
    const input = createElement(
      "input",
      { type: "checkbox" },
      { marginRight: "8px" },
    );
    input.checked = GM_getValue(key, defaultVal);
    input.onchange = () => {
      GM_setValue(key, input.checked);
      if (onChange) onChange(input.checked);
    };
    labelEl.appendChild(input);
    labelEl.appendChild(document.createTextNode(label));
    return labelEl;
  }

  // A titled card for the settings modal; rows stack inside it
  function createSettingsSection(titleText, rows) {
    const box = createElement("div", { class: "bsky-dl-option-group bsky-dl-section" });
    box.appendChild(createElement("h4", { class: "bsky-dl-section-title" }, {}, titleText));
    rows.forEach((row) => box.appendChild(row));
    return box;
  }

  // Extracts the appropriate media URL from an element
  function getMediaUrl(element, isVideo) {
    return isVideo ? element.poster : element.src;
  }

  // Helper to create elements with attributes and styles
  function createElement(tag, attributes = {}, styles = {}, text = "") {
    const el = document.createElement(tag);
    for (const key in attributes) el.setAttribute(key, attributes[key]);
    Object.assign(el.style, styles);
    if (text) el.textContent = text;
    return el;
  }

  // Clear all history
  function clearHistory() {
    if (
      !confirm(
        "Are you sure you want to clear all download history? This cannot be undone.",
      )
    )
      return false;

    downloadHistory = {};
    GM_setValue("dl_history", {});
    // Nothing is left to save or to put back over another tab's write
    unsavedHistoryKeys.clear();
    historyHeld = false;

    // Reset UI buttons on the page
    document.querySelectorAll(".bsky-dl-btn.downloaded, .bsky-dl-all-btn.downloaded").forEach((btn) => {
      revertButton(btn);
    });

    // Update Modal if open
    const list = document.querySelector(".bsky-dl-list");
    if (list) {
      list.innerHTML =
        '<div style="padding:10px; text-align:center; opacity:0.7">No history found.</div>';
    }

    // Clear Preview
    const preview = document.querySelector(".bsky-dl-preview");
    if (preview) {
      preview.innerHTML = "";
      const placeholder = createElement(
        "div",
        {},
        { opacity: "0.6" },
        "Select an item to view details.",
      );
      preview.appendChild(placeholder);
    }
    return true;
  }

  // Export history as JSON
  function exportHistory() {
    const entries = Object.entries(downloadHistory);

    if (entries.length === 0) {
      alert("No history to export.");
      return;
    }

    const exportData = entries.map(([id, entry]) => {
      if (entry === true) {
        return { id, legacy: true };
      }
      return {
        id,
        ...entry,
        url: `https://bsky.app/profile/${entry.username}/post/${entry.postId}`,
      };
    });

    const blob = new Blob([JSON.stringify(exportData, null, 4)], {
      type: "application/json",
    });
    fallbackDownload(URL.createObjectURL(blob), `bsky_download_history_${Date.now()}.json`);
  }

  // One history entry from an imported one. The file is untrusted, so the
  // snapshot an export carries (text, avatar, thumb, media type — what search,
  // the type chips and the offline preview card read) is kept only in the
  // shape a download stores it: text cut to 300, https image addresses only
  function importedHistoryEntry(id, obj) {
    const str = (v) => (typeof v === "string" ? v : "");
    const https = (v) => (str(v).startsWith("https://") ? v : "");
    const entry = {
      username: obj.username ?? "unknown",
      handle: obj.handle ?? obj.username ?? "unknown",
      postId: obj.postId ?? id.split("_")[0],
      text: str(obj.text).slice(0, 300),
      avatar: https(obj.avatar),
      thumb: https(obj.thumb),
      timestamp: obj.timestamp ?? Date.now(),
    };
    if (obj.mediaType === "video" || obj.mediaType === "photo") {
      entry.mediaType = obj.mediaType;
    }
    return entry;
  }

  // Import history from a previously exported JSON file. Accepts the export
  // format (array of {id, username, handle, postId, timestamp} plus the saved
  // snapshot) and plain arrays of "postId_index" strings. Merges without
  // overwriting existing entries.
  function importHistory(onDone) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!Array.isArray(data)) throw new Error("Expected a JSON array");

          let added = 0;
          for (const entry of data) {
            const id = typeof entry === "string" ? entry : entry?.id;
            if (typeof id !== "string" || !id.includes("_")) continue;
            if (downloadHistory[id]) continue;
            const obj = typeof entry === "object" && entry !== null ? entry : {};
            downloadHistory[id] = importedHistoryEntry(id, obj);
            added++;
          }

          if (added > 0) {
            saveHistory(true);
            refreshAllButtonStates();
          }
          alert(`BSKY-DL: Imported ${added} new history entr${added === 1 ? "y" : "ies"}.`);
          if (onDone) onDone();
        } catch (err) {
          console.error("BSKY-DL: History import failed", err);
          alert("BSKY-DL: Could not import — not a valid history JSON file.");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  // Keeps the script's "Downloads" item in the desktop sidebar. `node` is
  // anything the observer reports; once the item is in place this is one
  // property read per call. The sidebar outlives page navigation, but can
  // re-mount (sign-in, crossing the phone-width breakpoint) — the item is
  // then gone with it and gets injected again. The item makes the sidebar
  // 48px taller, which moves what the drop button's sidebar guard measures:
  // after a re-mount the button can find the new sidebar first (a drain
  // scans what was added in order), so the guard runs again when the item
  // goes in — only then, never on a steady-state scan
  function ensureNavButton(node) {
    if (navButtonRef && !navButtonRef.isConnected) navButtonRef = null;
    if (navButtonRef) return;
    const link = node.matches(CONFIG.selectors.settings)
      ? node
      : node.querySelector(CONFIG.selectors.settings);
    if (!link) return;
    navButtonRef = injectNavButton(link);
    if (dropEnabled && dropRef?.isConnected) syncDropSlot(dropRef);
  }

  // Adds the "Downloads" item right after the sidebar's Settings item, which
  // is the last of Bluesky's own — so it lands above the New post button in
  // both the full and the icon-only sidebar. It opens a menu holding the
  // script's Settings and History, the way X's "More" item does. Phone-width
  // layouts have no sidebar: there the userscript menu commands are the way in
  function injectNavButton(settingsLink) {
    const existing = settingsLink.parentElement.querySelector(".bsky-dl-nav-item");
    if (existing) return existing;
    const btn = createElement("button", {
      class: "bsky-dl-nav-item",
      type: "button",
      title: "Downloads",
      "aria-label": "Downloads",
      "aria-haspopup": "menu",
      "aria-expanded": "false",
    });
    const icon = createElement("span", { class: "bsky-dl-nav-icon" });
    icon.innerHTML = NAV_ICON;
    btn.append(icon, createElement("span", { class: "bsky-dl-nav-label" }, {}, "Downloads"));
    btn.addEventListener("click", () => toggleNavMenu(btn));
    settingsLink.after(btn);
    return btn;
  }

  // Opens the sidebar item's menu, or closes it when it is already open. It
  // closes on a pick, an outside press, Escape, Tab or a window resize;
  // arrow keys move between its two items
  function toggleNavMenu(btn) {
    if (navMenuClose) {
      navMenuClose();
      return;
    }
    const menu = createElement("div", { class: "bsky-dl-nav-menu", role: "menu", "aria-label": "Downloads" });
    menu.appendChild(createElement(
      "div", { class: "bsky-dl-nav-menu-label" }, {}, `Downloads v${GM_info.script.version}`,
    ));
    const addItem = (label, iconSvg, action) => {
      const item = createElement("button", { class: "bsky-dl-nav-menu-item", type: "button", role: "menuitem" });
      item.appendChild(createElement("span", {}, {}, label));
      item.insertAdjacentHTML("beforeend", iconSvg);
      item.addEventListener("click", () => {
        close();
        action();
      });
      menu.appendChild(item);
      return item;
    };
    const items = [
      addItem("Settings", NAV_MENU_ICONS.settings, openSettings),
      addItem("History", NAV_MENU_ICONS.history, viewHistory),
    ];

    const onPress = (e) => {
      if (!menu.contains(e.target) && !btn.contains(e.target)) close();
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        // Captured and stopped: Escape closes this menu and nothing behind it
        e.stopPropagation();
        close(true);
      } else if (e.key === "Tab") {
        close();
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        const at = items.indexOf(document.activeElement);
        items[(at + step + items.length) % items.length].focus();
      }
    };
    const onResize = () => close();
    function close(refocus) {
      menu.remove();
      btn.setAttribute("aria-expanded", "false");
      document.removeEventListener("mousedown", onPress, true);
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("resize", onResize);
      navMenuClose = null;
      if (refocus && btn.isConnected) btn.focus();
    }

    navMenuClose = close;
    btn.setAttribute("aria-expanded", "true");
    document.body.appendChild(menu);
    positionNavMenu(menu, btn);
    document.addEventListener("mousedown", onPress, true);
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", onResize);
    items[0].focus();
  }

  // Places the menu under its sidebar item — above it when there is no room
  // below — and keeps it inside the viewport. 5px is the offset Bluesky's
  // own menus keep from their trigger
  function positionNavMenu(menu, btn) {
    const gap = 5;
    const rect = btn.getBoundingClientRect();
    let top = rect.bottom + gap;
    if (top + menu.offsetHeight > window.innerHeight - gap) {
      top = Math.max(gap, rect.top - menu.offsetHeight - gap);
    }
    const left = Math.max(gap, Math.min(rect.left, window.innerWidth - menu.offsetWidth - gap));
    menu.style.top = `${top}px`;
    menu.style.left = `${left}px`;
  }

  // ========================================================================
  // Drop a file to open its post
  // The drop-to-open button (setting `drop_to_open`, off by default): how a
  // file names a Bluesky post (its name against the user's file-name
  // template, the post info a download wrote into it, the shape of a record
  // key in its name), the two small checks the lookup makes with what only
  // this script has (its own download history and its own API access), the
  // lookup and the tab opening, then the button itself. The helpers that
  // know nothing of a site (nameStem, readFileMeta, dropOutcome) sit after
  // fileMetaFields. Only Bluesky's own files are known here: a file from
  // anywhere else is not found, unless its name or its post info carries
  // something shaped like a Bluesky post ID (a TID from November 2022 on),
  // which is then read as a Bluesky post.
  // ========================================================================

  // The time (ms since the epoch) a Bluesky record key was minted, when the
  // key is a TID: 13 characters of base32-sortable (the alphabet below)
  // holding a 64-bit number. The first character is one of the first
  // sixteen, so it carries 4 bits and the 13 fit in 64 (the spec also keeps
  // the top bit 0, which this does not check). Above the low 10 bits (a
  // clock ID) it counts microseconds. NaN for anything else.
  function tidTime(rkey) {
    if (typeof rkey !== "string" || !new RegExp("^[2-7a-j][2-7a-z]{12}$").test(rkey)) return NaN;
    const alphabet = "234567abcdefghijklmnopqrstuvwxyz";
    let n = 0n;
    for (const char of rkey) n = n * 32n + BigInt(alphabet.indexOf(char));
    return Number(n >> 10n) / 1000;
  }

  // Whether `str`, the WHOLE string, is a Bluesky post ID: a TID whose time
  // (tidTime) falls between `earliestTid` and a day past `now` (a clock that
  // runs ahead). `earliestTid` is the oldest time worth believing: 0 where
  // the string is already known to be an ID, a date in late 2022 (before
  // Bluesky had any posts) where it is only 13 characters found in a file
  // name or in the post info, so that a word that happens to fit the TID
  // alphabet is not taken for a post. `now` has no default; the caller says
  // what time it is.
  function isTid(str, earliestTid, now) {
    const time = tidTime(str);
    return time >= earliestTid && time <= now + 86400000;
  }

  // Whether `str` is a Bluesky handle as the AT Protocol writes them: at
  // most 253 characters in two or more dot-separated labels, each of
  // letters, digits and inner hyphens up to 63 long, the last of letters
  // only (so "social-bsky" is not a last label) and not one of the names
  // that can never be a real account's.
  function isHandle(str) {
    if (typeof str !== "string" || str === "" || str.length > 253) return false;
    const labels = str.split(".");
    if (labels.length < 2) return false;
    const label = new RegExp("^[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?$");
    if (!labels.every((part) => label.test(part))) return false;
    const last = labels[labels.length - 1];
    const reserved = ["alt", "arpa", "example", "internal", "invalid", "local", "localhost", "onion"];
    return new RegExp("^[A-Za-z]{2,63}$").test(last) && !reserved.includes(last.toLowerCase());
  }

  // The first DID in `text`, as "did:plc:..." or "did:web:...", or "". A
  // file name carries one in the form Bluesky's sanitiser leaves
  // ("did-plc-...", every ":" turned into "-"); the colon form is read too.
  // A did:plc: is followed by exactly 24 characters of [a-z2-7] and no
  // further one. A did:web: is followed by a host; its hyphens are ambiguous
  // (they may be the host's own or the file name's), so it takes the
  // longest run of hyphen-joined parts, from the start, that isHandle
  // accepts. A start that yields no DID is skipped and the search goes on.
  function didIn(text) {
    if (typeof text !== "string") return "";
    const starts = new RegExp("did:plc:|did-plc-|did:web:|did-web-", "g");
    const identifier = new RegExp("^[a-z2-7]{24}(?![a-z2-7])");
    const hostRun = new RegExp("^[A-Za-z0-9.-]*");
    let found;
    while ((found = starts.exec(text)) !== null) {
      const rest = text.slice(starts.lastIndex);
      if (found[0] === "did:plc:" || found[0] === "did-plc-") {
        if (identifier.test(rest)) return `did:plc:${rest.slice(0, 24)}`;
      } else {
        const parts = hostRun.exec(rest)[0].split("-");
        for (let count = parts.length; count > 0; count--) {
          const host = parts.slice(0, count).join("-");
          if (isHandle(host)) return `did:web:${host}`;
        }
      }
    }
    return "";
  }

  // The handle written in `text`, or "". Every maximal run of letters,
  // digits, dots and hyphens that holds a dot is split at its hyphens and
  // every contiguous range of the parts, rejoined with "-", is tried: a
  // handle may have hyphens of its own, and the name around it has more
  // ("@oh8.bsky.social-bsky-3krmccyl4722w-0" is the handle
  // "oh8.bsky.social" followed by "-bsky-...", which does not read as a
  // longer one because "social-bsky" is not a last label). The longest
  // range isHandle accepts wins, the first of them on a tie.
  function handleIn(text) {
    if (typeof text !== "string") return "";
    let best = "";
    for (const run of text.match(new RegExp("[A-Za-z0-9.-]+", "g")) || []) {
      if (!run.includes(".")) continue;
      const parts = run.split("-");
      for (let from = 0; from < parts.length; from++) {
        for (let to = from + 1; to <= parts.length; to++) {
          const candidate = parts.slice(from, to).join("-");
          if (candidate.length > best.length && isHandle(candidate)) best = candidate;
        }
      }
    }
    return best;
  }

  // The pattern a saved Bluesky file name matches, built from the file-name
  // `template` the way a download fills it, or null when the template has
  // no <%post_id> (nothing to find). The template is filled by
  // replaceTemplate and then every / \ ? % * : | " < > in the WHOLE name
  // becomes "-" (SANITIZE_REGEX), so the literal text between tags gets the
  // same mapping before it is escaped, and a tag that stays as typed (an
  // unknown one, or a format on a tag that takes none) is sanitised too.
  // <%post_id> is the named group `id`; <%username>, <%handle> and <%uname>
  // are the groups of their names (a DID reads "did-plc-..." here); a repeat
  // is a back-reference. A time tag is digits when bare and loose with a
  // format. <%img_num> is a number or "combined" (a ZIP's is the count). An
  // optional "-<digits>" is allowed at the end.
  function bskyNamePattern(template) {
    const escape = (text) => text.replace(new RegExp("[\\\\^$.*+?()\\[\\]{}|]", "g"), "\\$&");
    const sanitise = (text) => text.replace(new RegExp("[/\\\\?%*:|\"<>]", "g"), "-");
    const tags = new RegExp("<%(\\w+)(?::([^<>]+))?>", "g");
    const seen = new Set();
    const named = (group, shape) => {
      if (seen.has(group)) return `\\k<${group}>`;
      seen.add(group);
      return `(?<${group}>${shape})`;
    };
    let body = "";
    let from = 0;
    let tag;
    while ((tag = tags.exec(template)) !== null) {
      body += escape(sanitise(template.slice(from, tag.index)));
      from = tags.lastIndex;
      const timeTag = tag[1] === "post_time" || tag[1] === "timestamp";
      if (tag[2] && !timeTag) {
        body += escape(sanitise(tag[0]));
        continue;
      }
      switch (tag[1]) {
        case "post_id": body += named("id", "[2-7a-z]{13}"); break;
        case "username": body += named("username", "[A-Za-z0-9.-]+?"); break;
        case "handle": body += named("handle", "[A-Za-z0-9.-]+?"); break;
        case "uname": body += named("uname", "[A-Za-z0-9-]+?"); break;
        case "img_num": body += "(?:\\d+|combined)"; break;
        case "width":
        case "height": body += "\\d+"; break;
        case "post_time":
        case "timestamp": body += tag[2] ? ".+?" : "\\d+"; break;
        case "display_name":
        case "title": body += ".*?"; break;
        case "original_ext": body += "[a-z0-9]*"; break;
        default: body += escape(sanitise(tag[0]));
      }
    }
    body += escape(sanitise(template.slice(from)));
    return seen.has("id") ? new RegExp(`^${body}(?:-\\d+)?$`) : null;
  }

  // The post a file NAME says it is from, or null. The name's stem
  // (nameStem) is matched against `template`, the user's saved file-name
  // template or the default; a match counts only when its post_id is a TID
  // by isTid, of any date (a backdated TID is still a post), so that a
  // 13-letter word such as "holidaysunset" is not taken for one. The result
  // is {site: "bsky", id, user, guess, how: "name"}, where `user` is the
  // handle or DID, or "" when the template names nobody: it comes from
  // <%username> (a DID, or a handle isHandle accepts), else <%handle> (the
  // same; a name with no dot gets ".bsky.social", which is exactly what was
  // dropped from it), else <%uname> (a DID, or the handle's first label
  // only, so the ".bsky.social" added to it is a guess and `guess` is true).
  // A template that cannot be built or run matches nothing, and says so
  // with a console warning; only the building and the matching are guarded,
  // so a fault in the code that works out the author is not hidden behind
  // it.
  function postFromName(name, template, now) {
    const stem = nameStem(name);
    let groups;
    try {
      const pattern = bskyNamePattern(template);
      groups = pattern ? pattern.exec(stem)?.groups : null;
    } catch (error) {
      console.warn("The Bluesky file-name template could not be matched against a dropped file:", error);
      return null;
    }
    if (!groups || !isTid(groups.id, 0, now)) return null;
    let user = "";
    let guess = false;
    if (groups.username !== undefined) {
      user = didIn(groups.username) || (isHandle(groups.username) ? groups.username : "");
    } else if (groups.handle !== undefined) {
      user = didIn(groups.handle) || (isHandle(groups.handle) ? groups.handle : "");
      if (!user && !groups.handle.includes(".")) user = `${groups.handle}.bsky.social`;
    } else if (groups.uname !== undefined) {
      user = didIn(groups.uname);
      if (!user) {
        user = `${groups.uname}.bsky.social`;
        guess = true;
      }
    }
    return { site: "bsky", id: groups.id, user, guess, how: "name" };
  }

  // The post a file name points at by the SHAPE of a record key alone, for
  // a file that was renamed away from any template, or null: the first
  // 13-character TID in the stem with no lowercase letter, digit or dot
  // beside it (which keeps a handle's label from being taken for one) dated
  // no earlier than November 2022 (isTid). Its author is a DID or, failing
  // that, a handle written in the name, else "". The result is {site:
  // "bsky", id, user, guess: false, how: "shape"}.
  function postFromShapes(name, now) {
    const stem = nameStem(name);
    for (const found of stem.matchAll(new RegExp("(?<![a-z0-9.])[2-7a-j][2-7a-z]{12}(?![a-z0-9.])", "g"))) {
      if (isTid(found[0], 1667260800000, now)) {
        return { site: "bsky", id: found[0], user: didIn(stem) || handleIn(stem), guess: false, how: "shape" };
      }
    }
    return null;
  }

  // The post that a file's post info `fields` (as readFileMeta gives them)
  // names, or null when `fields` is null or holds no post ID. The user may
  // have sent any item to any field, so each field is split back into the
  // items fileMetaFields joined: Title on " · ", Authors on "; ", Comments
  // on its line breaks, each item trimmed and empty ones dropped. A field is
  // first cut to the 4,000 characters fileMetaFields caps it at, so a file
  // with a huge field costs no more than one the writer made. The first
  // item that IS a post ID, whole, by isTid (dated no earlier than November
  // 2022, as for an ID found in a name), is the post, looked for in Title,
  // then Authors, then Comments, so the default layout (the ID alone in
  // Title) wins over the post text. Its author is the first item that is a
  // handle (isHandle) or a whole DID, looked for in Authors, then Title,
  // then Comments — Authors first, because that is where the writer puts
  // the username by default. The result is {site: "bsky", id, user, guess:
  // false, how: "meta"}.
  function postFromMeta(fields, now) {
    if (!fields) return null;
    const split = (value, separator) => (typeof value === "string" ? value.slice(0, 4000).split(separator) : [])
      .map((item) => item.trim()).filter(Boolean);
    const titles = split(fields.title, " · ");
    const authors = split(fields.author, "; ");
    const comments = split(fields.comment, new RegExp("\\r?\\n"));
    const id = [...titles, ...authors, ...comments].find((item) => isTid(item, 1667260800000, now));
    if (!id) return null;
    const user = [...authors, ...titles, ...comments].find((item) => isHandle(item) || didIn(item) === item);
    return { site: "bsky", id, user: user || "", guess: false, how: "meta" };
  }

  // The post a dropped file came from, or null: the first of the three
  // readings that finds one — the NAME against the saved file-name template
  // (postFromName), the post info in the file (postFromMeta; nothing when
  // `fields` is null, the file not read), then the shape of a record key in
  // the name (postFromShapes). A post with no author, or a guessed one,
  // takes the author of the first later reading that found the same post
  // (its ID) with an author that is no guess.
  function resolvePost(name, fields, template, now) {
    const posts = [postFromName(name, template, now), postFromMeta(fields, now), postFromShapes(name, now)].filter(Boolean);
    if (!posts.length) return null;
    const post = posts[0];
    if (!post.user || post.guess) {
      const donor = posts.slice(1).find((other) => other.id === post.id && other.user && !other.guess);
      if (donor) return { site: post.site, id: post.id, user: donor.user, guess: false, how: post.how };
    }
    return post;
  }

  // The address of a Bluesky post: its page on bsky.app, by its author's
  // handle or DID `user` and its record key `rkey`.
  function postUrl(user, rkey) {
    return `https://bsky.app/profile/${user}/post/${rkey}`;
  }

  // The author of a post, as a handle or DID, from the download history, or
  // "" when it has none. `rkey` is the post's record key; history entries are
  // keyed `${postId}_${index}`, and the first entry of the post that yields
  // an author wins. An entry's `username` is what the post's URL held when
  // it was saved, so it counts when it is a handle or a DID (a placeholder
  // such as "unknown" or "handle.invalid" is neither); failing that its
  // `handle` does: deriveNames dropped ".bsky.social" from that one and
  // nothing else, so a handle with no dot is exactly `<handle>.bsky.social`.
  // An entry from before the history held details is a bare `true`, and
  // names no one.
  function historyUser(rkey) {
    const prefix = `${rkey}_`;
    for (const key of Object.keys(downloadHistory)) {
      if (!key.startsWith(prefix)) continue;
      const entry = downloadHistory[key];
      if (!entry || typeof entry !== "object") continue;
      const { username, handle } = entry;
      if (typeof username === "string" && username !== "" && (isHandle(username) || didIn(username) === username)) return username;
      if (typeof handle === "string" && handle !== "") {
        if (isHandle(handle)) return handle;
        const built = `${handle}.bsky.social`;
        if (!handle.includes(".") && handle !== "unknown" && isHandle(built)) return built;
      }
    }
    return "";
  }

  // Whether the AT Protocol knows a post by `user` (a handle or DID) with
  // the record key `rkey`: true when the API returns the post, false when it
  // answers without one (a deleted or blocked post, a handle that does not
  // resolve, a request that failed) and null when the question could not be
  // asked, so the caller keeps what it had instead of throwing a possibly
  // right guess away. That is the case during a rate-limit cooldown (nothing
  // is fetched) and when this very request hit the limit (fetchPostThread
  // resolves null after setting the cooldown, which is how the two are told
  // apart from a plain failure). fetchPostThread never rejects, and its
  // session cache answers a question asked twice.
  async function confirmBskyUser(user, rkey) {
    if (Date.now() < apiCooldownUntil) return null;
    const data = await fetchPostThread(user, rkey);
    if (data?.thread?.post) return true;
    if (!data && Date.now() < apiCooldownUntil) return null;
    return false;
  }

  // What a dropped file says about its post, as { name, post, reason }:
  // `post` is the Post shape or null, `reason` is "" when a post was found,
  // "noUser" for a post ID whose author could not be told and "none" for
  // nothing. `template` is the user's saved file-name template. The NAME is
  // tried first, on its own (resolvePost with no fields): a read costs I/O,
  // and a name that already settles the post leaves nothing for one to add.
  // The file is read only when that could change the answer: no post yet, a
  // post that was not matched by name (the post info in the file outranks
  // an ID's shape), or a post whose author is missing or a guess (the post
  // info may name it). The lookup then runs again with what was read. An
  // address needs a handle or DID, so a post still without a real author
  // goes through two more steps, in this order. The download history
  // (historyUser) comes first, because it holds the author the post's own
  // link named when the post was saved (the API's, for a quoted post) and
  // costs nothing; an author found there is no guess. Failing that, a
  // guessed handle (a `<%uname>` loses its domain) is checked with the API
  // (confirmBskyUser): refuted, the post is reported rather than opened as a
  // dead link; confirmed, or not checkable (a cooldown, the rate limit), it
  // is kept as it is. `checked` holds the verdicts of one drop, keyed
  // `${user}/${rkey}`: every file of the drop is handed the same map, so a
  // guess shared by several files of one post is asked about once
  // (fetchPostThread's cache keeps no failed request). No author at all is
  // reported too.
  async function findPostForFile(file, template, now, checked = new Map()) {
    const name = file.name;
    let post = resolvePost(name, null, template, now);
    if (!post || post.how !== "name" || !post.user || post.guess) {
      post = resolvePost(name, await readFileMeta(file), template, now);
    }
    if (!post) return { name, post: null, reason: "none" };
    if (!post.user || post.guess) {
      const known = historyUser(post.id);
      if (known) {
        post = { site: post.site, id: post.id, user: known, guess: false, how: post.how };
      } else {
        if (!post.user) return { name, post: null, reason: "noUser" };
        const key = `${post.user}/${post.id}`;
        if (!checked.has(key)) checked.set(key, await confirmBskyUser(post.user, post.id));
        if (checked.get(key) === false) return { name, post: null, reason: "noUser" };
      }
    }
    return { name, post, reason: "" };
  }

  // Opens each address in a new tab through the userscript manager and says
  // whether it could. One address comes to the front, as a click on a link
  // would; several open in the background, in the order given, so the page
  // the user is on keeps focus and the tabs land in the order of the files
  // rather than each pushing the last one along (`insert`). `setParent`
  // sends focus back to this tab when one of them is closed. It never
  // throws: a manager without GM_openInTab, or one that refuses a tab,
  // gives false (and a console warning), which the caller reports as "tab
  // refused". Tabs opened before a refusal stay open.
  function openPostTabs(urls) {
    if (typeof GM_openInTab !== "function") {
      console.warn("BSKY-DL: Opening a post in a new tab needs GM_openInTab, which the userscript manager did not provide.");
      return false;
    }
    const one = urls.length === 1;
    try {
      for (const url of urls) GM_openInTab(url, { active: one, insert: one, setParent: true });
    } catch (error) {
      console.warn("BSKY-DL: The userscript manager did not open the post in a new tab:", error);
      return false;
    }
    return true;
  }

  // The button. It is fixed to the viewport, in body (outside Bluesky's React
  // root), 8px above the slot of Bluesky's scroll-to-top arrow: the
  // .bsky-dl-drop rules copy the arrow's own rule per breakpoint, so the
  // button never reads the arrow, which unmounts at the top of the feed. It
  // shows while the desktop sidebar's Settings item is on the page; phone
  // layouts, which have no sidebar, get no button (and no menu command).

  // Puts the button on the page, or takes it away, after anything was added
  // to it: scanNode calls it for every node it scans, the startup code once,
  // Settings and the cross-tab listener when the setting flips. Off: the
  // wrapper is taken out (the reference kept, so one wrapper is made per
  // page and turning the setting on again reuses it), and the button is put
  // back to idle unless a lookup is running (a drag that ends while off never
  // reaches the window listeners). On: nothing to do while the wrapper and
  // the Settings link are both in the page — two property reads, no layout.
  // Otherwise the link is looked for in `node`, or in the whole document
  // when the one it had went away (the sidebar re-mounted, or is gone: then
  // so is the button). The guard (syncDropSlot) runs when it is placed
  function ensureDropButton(node) {
    if (!dropEnabled) {
      dropRef?.remove();
      dropAnchor = null;
      if (dropRef && !dropBusy && dropStateOf(dropRef) !== "idle") setDropState(dropRef, "idle", []);
      return;
    }
    if (dropRef?.isConnected && dropAnchor?.isConnected) return;
    const selector = CONFIG.selectors.settings;
    let link;
    if (dropAnchor && !dropAnchor.isConnected) {
      link = document.querySelector(selector);
      if (!link) {
        dropRef?.remove();
        dropAnchor = null;
        return;
      }
    } else {
      link = dropAnchor || (node.matches(selector) ? node : node.querySelector(selector));
      if (!link) return;
    }
    dropAnchor = link;
    dropRef ||= createDropButton();
    if (dropRef.parentElement !== document.body) document.body.appendChild(dropRef);
    syncDropSlot(dropRef);
  }

  // The sidebar guard. At 1300px and wider the slot above the arrow sits in
  // the nav column, 50px higher than the arrow, and Bluesky's own 700px
  // height rule only clears the arrow: when the slot's top (the window's
  // height less 80 + 42) would come within 8px of the bottom of the
  // sidebar's last item (the New post button), the wrapper takes
  // bsky-dl-drop-inline, Bluesky's own inline left. Measured rather than set
  // as a height, since the sidebar's height follows the account's items. It
  // runs when the button is placed and on a window resize, never on a
  // steady-state scan
  function syncDropSlot(wrap) {
    let inline = false;
    if (window.innerWidth >= 1300) {
      const last = document.querySelector('nav[role="navigation"]')?.lastElementChild;
      if (last) inline = window.innerHeight - 80 - 42 < last.getBoundingClientRect().bottom + 8;
    }
    wrap.classList.toggle("bsky-dl-drop-inline", inline);
  }

  // The wrapper's state: one of DROP_STATES, or "idle"
  function dropStateOf(wrap) {
    return DROP_STATES.find((state) => wrap.classList.contains(state)) || "idle";
  }

  // Shows `state` on the wrapper (one class, none for idle) and `lines` in
  // its bubble (a line 1 and an optional line 2; hidden with none), and
  // writes them to the live region, which is what assistive tech announces.
  // Every call cancels the timer that would put a message away, so a stale
  // one never ends a newer message.
  function setDropState(wrap, state, lines) {
    clearTimeout(dropTimer);
    dropTimer = 0;
    wrap.classList.remove(...DROP_STATES);
    if (state !== "idle") wrap.classList.add(state);
    const msg = wrap.querySelector(".bsky-dl-drop-msg");
    msg.replaceChildren(...lines.map((line, i) => createElement("div", { class: `bsky-dl-drop-msg-${i + 1}` }, {}, line)));
    msg.hidden = !lines.length;
    wrap.querySelector(".bsky-dl-drop-live").textContent = lines.join(". ");
  }

  // Builds the wrapper: the button, the visible bubble (hidden from
  // assistive tech, which hears the live region instead) and the live region
  // (always present and never hidden, since a region that appears with its
  // text is not reliably announced). The first call also wires the window
  // listeners, once per page; each reads dropRef when its event fires and
  // does nothing while the setting is off or the button is not in the page.
  function createDropButton() {
    const wrap = createElement("div", { class: "bsky-dl-drop" });
    const btn = createElement("button", {
      class: "bsky-dl-drop-btn",
      type: "button",
      "aria-label": "Open the post a file came from",
      title: "Drop a downloaded file here to open its post, or click to pick one",
    });
    btn.innerHTML = `<svg ${NAV_STROKE}>${DROP_SVG}</svg>`;
    const msg = createElement("div", { class: "bsky-dl-drop-msg", "aria-hidden": "true" });
    msg.hidden = true;
    const live = createElement("span", { class: "bsky-dl-drop-live", role: "status", "aria-live": "polite" });
    wrap.append(btn, msg, live);

    const hasFiles = (e) => Array.from(e.dataTransfer?.types || []).includes("Files");
    // A file over the button: always taken (so the browser never opens the
    // file itself), and shown as "over" unless a lookup is running
    const onOver = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      if (!dropBusy && dropStateOf(wrap) !== "over") setDropState(wrap, "over", ["Drop to open its post"]);
    };
    btn.addEventListener("dragenter", onOver);
    btn.addEventListener("dragover", onOver);
    // Off the button into the page: armed again. A null relatedTarget (Escape,
    // or the window left from the button) is the window listener's, which has
    // already set idle
    btn.addEventListener("dragleave", (e) => {
      const to = e.relatedTarget;
      if (dropStateOf(wrap) === "over" && to?.nodeType && !wrap.contains(to)) setDropState(wrap, "armed", []);
    });
    btn.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleDroppedFiles(Array.from(e.dataTransfer?.files || []), wrap);
    });
    // A click picks the file instead
    btn.addEventListener("click", () => {
      if (dropBusy) return;
      const input = createElement("input", { type: "file", accept: "image/*,video/*,.zip" });
      input.multiple = true;
      input.addEventListener("change", () => handleDroppedFiles(Array.from(input.files || []), wrap));
      input.click();
    });

    // What a drag over the button does goes no further: all four drag
    // events stop here (stopping only drop would leave a counting drop zone
    // on Bluesky's document stuck in its dragging state). Stopped, never
    // prevented, and nothing else: the wrapper is outside Bluesky's React
    // root, and the Downloads menu closes on an outside mousedown that must
    // reach the document. The window capture listeners below have seen it all
    const stop = (e) => e.stopPropagation();
    for (const type of ["dragenter", "dragover", "dragleave", "drop"]) {
      wrap.addEventListener(type, stop, { passive: true });
    }

    if (!dropWired) {
      dropWired = true;
      // The page light-up: a file dragged into the window arms the button
      // (putting any message away); the drag leaving the window (a dragleave
      // with no relatedTarget), a drop anywhere or the drag ending disarms
      // it. Capture phase, and never prevented or stopped: the page gets
      // every one of these as before. A running lookup is never touched
      const ready = () => dropEnabled && dropRef?.isConnected;
      window.addEventListener("dragenter", (e) => {
        if (!ready() || !hasFiles(e)) return;
        const state = dropStateOf(dropRef);
        if (state === "idle" || state === "found" || state === "failed") setDropState(dropRef, "armed", []);
      }, true);
      const disarm = () => {
        if (!ready()) return;
        const state = dropStateOf(dropRef);
        if (state === "armed" || state === "over") setDropState(dropRef, "idle", []);
      };
      window.addEventListener("dragleave", (e) => {
        if (e.relatedTarget === null) disarm();
      }, true);
      window.addEventListener("drop", disarm, true);
      window.addEventListener("dragend", disarm, true);
      // The sidebar guard follows the window's size
      window.addEventListener("resize", () => {
        if (ready()) syncDropSlot(dropRef);
      }, { passive: true });
    }
    return wrap;
  }

  // What a drop (or a pick) on the button does: looks each file up in turn,
  // opens what was found (asking first for more than five posts), and says
  // what came of it for five seconds. One lookup at a time: the busy flag
  // is set before anything is awaited, and whatever goes wrong shows its own
  // message rather than leaving the button "reading".
  async function handleDroppedFiles(files, wrap) {
    if (!files.length || dropBusy) return;
    dropBusy = true;
    let state = "idle";
    let lines = [];
    try {
      setDropState(wrap, "reading", [files.length === 1 ? "Checking the file…" : `Checking ${files.length} files…`]);
      const template = GM_getValue("filename", CONFIG.defaultTemplate);
      const now = Date.now();
      // The API's verdicts on guessed handles, for this drop only
      const checked = new Map();
      const results = [];
      for (const file of files) results.push(await findPostForFile(file, template, now, checked));
      const outcome = dropOutcome(results, (post) => postUrl(post.user, post.id));
      // More than five posts asks first; declined, there is nothing to say
      const declined = outcome.urls.length > 5 && !confirm(`Open ${outcome.urls.length} posts in new tabs?`);
      if (!declined) {
        if (outcome.urls.length && !openPostTabs(outcome.urls)) {
          state = "failed";
          lines = ["Couldn't open a new tab", "Your userscript manager didn't allow it."];
        } else {
          state = outcome.state;
          lines = outcome.lines;
        }
      }
    } catch (err) {
      console.warn("BSKY-DL: the drop lookup failed", err);
      state = "failed";
      lines = ["Couldn't check the file", "Something went wrong; the browser console has the details."];
    } finally {
      dropBusy = false;
    }
    setDropState(wrap, state, lines);
    if (state !== "idle") dropTimer = setTimeout(() => setDropState(wrap, "idle", []), 5000);
  }

  // Download with keyboard shortcuts
  //
  // Setting keyboard_shortcuts (off by default): d d downloads a post's media,
  // d 1 .. d 0 its first ten items one by one, Shift+D d and Shift+D 1 .. 0 the
  // quoted post's, d Shift+D asks which post when both have media. The keys act
  // on the post picked with the keyboard (bluesky-shortcuts' j/k) or, failing
  // that, the one under the mouse. The first half of this block finds a post's
  // buttons and gives each its key: data-bsky-dl-key is the keycap the
  // stylesheet draws, and data-bsky-dl-chord goes into the tooltip. The second
  // half is the listener: which post the keys mean (and which focus was moved
  // with the keyboard), the chord, and the switch that puts the window
  // listeners in and out. Nothing here runs while the script loads except
  // the one call at its very end, applyShortcutSetting(), and nothing before
  // that line may reach these bindings: they are in their temporal dead zone
  // until the script has run down to here.

  // The elements that carry a post's test id: a feed item or a thread item
  const POST_TESTID_SELECTOR = '[data-testid*="feedItem-by-"], [data-testid*="postThreadItem-by-"]';

  // Posts whose buttons have to be (re)labelled. Filled while the observer scans
  // and drained by processPendingNodes once the scan has placed every button,
  // so a post is labelled once per drain however many of its images were found
  const keyLabelQueue = new Set();

  // The whole post an element belongs to, quote embed and all: the element
  // carrying the post's test id when there is one (a feed item, a thread item,
  // the anchor or a reply), else the nearest post item, climbed out of any quote
  // embed (a post item that is itself a quote post) for as long as another post
  // item stands around it. Null for anything outside a post, such as the photo
  // viewer
  function outerPost(el) {
    if (!el || typeof el.closest !== "function") return null;
    const byTestId = el.closest(POST_TESTID_SELECTOR);
    if (byTestId) return byTestId;
    let post = el.closest(CONFIG.selectors.postItem);
    while (post && post.matches(CONFIG.selectors.quotePost)) {
      const around = post.parentElement?.closest(CONFIG.selectors.postItem);
      if (!around) break;
      post = around;
    }
    return post;
  }

  // A post's download buttons by what they download: the Download All button,
  // the buttons of its own media and of a quoted post's, in page order. Index i
  // is digit i + 1 and only the first ten count; an image with no button (yet)
  // is a null in its place so the others keep their digit
  function shortcutButtons(post) {
    const found = { whole: null, own: [], quoted: [] };
    if (!post) return found;
    found.whole = post.querySelector(".bsky-dl-all-btn");
    const buttonOf = (media) => media.parentElement?.parentElement?.querySelector(".bsky-dl-btn") ?? null;
    found.own = getValidMedia(post).slice(0, 10).map(buttonOf);
    found.quoted = getQuotedMedia(post).slice(0, 10).map(buttonOf);
    return found;
  }

  // Gives a post's buttons their keys: DD / "d d" on Download All, D1 .. D9, D0
  // / "d 1" .. "d 0" on its own media, ⇧D1 .. ⇧D0 / "Shift+D 1" .. "Shift+D 0"
  // on a quoted post's. The photo viewer's buttons are outside every post and
  // get none
  function labelShortcutButtons(post) {
    const { whole, own, quoted } = shortcutButtons(post);
    const label = (btn, key, chord) => {
      if (!btn) return;
      btn.setAttribute("data-bsky-dl-key", key);
      btn.setAttribute("data-bsky-dl-chord", chord);
      applyKeyTitle(btn);
    };
    // Digit 1 .. 9 for the first nine, 0 for the tenth
    const digit = (i) => (i + 1) % 10;
    label(whole, "DD", "d d");
    own.forEach((btn, i) => label(btn, `D${digit(i)}`, `d ${digit(i)}`));
    quoted.forEach((btn, i) => label(btn, `⇧D${digit(i)}`, `Shift+D ${digit(i)}`));
    // A post that holds a focus moved with the keyboard shows its buttons in
    // hover-only mode (showKeyPick): the ones placed since the focus moved
    // are marked here, as the scan labels each new button
    const focused = post?.ownerDocument.activeElement;
    if (focused && post.contains(focused) && keyFocusMarks.get(focused) === true) showKeyPick(post);
  }

  // The tooltip: Download All keeps its own words, a media button its
  // aria-label, each followed by the chord while shortcuts are on. Without
  // the chord Download All reads as it always did and a media button has no
  // tooltip, as before
  function applyKeyTitle(btn) {
    const chord = btn.getAttribute("data-bsky-dl-chord");
    const suffix = keysEnabled && chord ? ` (${chord})` : "";
    if (btn.classList.contains("bsky-dl-all-btn")) {
      btn.title = `Download All Media${suffix}`;
    } else if (suffix) {
      btn.title = `${btn.getAttribute("aria-label") || "Download"}${suffix}`;
    } else {
      btn.removeAttribute("title");
    }
  }

  // Where the pointer last was, as { x, y } in viewport pixels: null before it
  // has moved and again once it has left the window
  let pointerPos = null;

  // The chord in progress in shortcutStep's terms: null, or { quoted, at }
  let keyArmed = null;

  // The post the chord's first key was pressed on. The second key acts on it
  // wherever the pointer or the keyboard has moved to since
  let keyPost = null;

  // Who that post was when the first key was pressed (postIdentity)
  let keyPostId = null;

  // The timer that drops a chord nobody finished
  let keyTimer = null;

  // Whether the window listeners are in
  let keyListening = false;

  // Which pick came last, by a running count of input moments: keyPickAt is
  // when the focus last moved into a post with the keyboard, keyMouseAt when
  // the mouse was last moved over a post. A pointer that has not moved, with
  // posts scrolled under it by the keyboard, picks nothing. keyPickPost is
  // the post whose buttons showKeyPick revealed
  let keyInputCount = 0;
  let keyPickAt = 0;
  let keyMouseAt = 0;
  let keyPickPost = null;

  // Which focus is a keyboard pick, decided when the focus moves and kept per
  // element: true for a focus moved with the keyboard (Tab, the extension's
  // j/k), false for one a pointer press moved. It is never decided when a
  // key is pressed: a browser may work :focus-visible out anew at every key
  // (Chrome does, and any key with no Ctrl, Alt or Meta turns a control
  // clicked with the mouse "visible"), so the chord's own first d would make
  // a clicked Like the pick. The window's focusin listener (onShortcutFocus)
  // writes the mark: the mouse's while a pointer press is on, else the
  // keyboard's if the element matches :focus-visible right then. An element
  // with no mark (its focus came before the listeners) is the mouse's.
  // Emptied when the listeners go out (endKeyFocus)
  let keyFocusMarks = new WeakMap();

  // A pointer press is on: from pointerdown to the task after its pointerup
  // or pointercancel, so a focus() made by the click that follows is the
  // mouse's too
  let keyPointerPress = false;
  let keyPressTimer = null;

  // When an Escape was pressed (performance.now()), or null. For a second
  // after it, until the next key or pointer press, a focus move is the page
  // handing the focus back as something closes (the photo viewer), which
  // picks nothing. A second, not this task: a dialog built on a focus scope
  // hands the focus back from a timer of its own, set as it unmounts, after
  // the key has been handled. Any other key ends it before the page sees
  // that key, so a j or a Tab after an Escape is judged as any other
  let keyEscapeAt = null;

  // The element that had the focus when the window lost it. The browser
  // focuses it again when the window comes back (Chrome has it match
  // :focus-visible then if a key was pressed meanwhile), which picks nothing
  let keyRefocus = null;

  // What the lookup of the target asks of the page, kept apart so a test can
  // answer for it: whether an element holds a keyboard focus (its mark, see
  // keyFocusMarks: what the extension's j/k leave behind and a mouse click
  // does not), whether a post is in the window, and what is under the
  // pointer
  const shortcutEnv = {
    isKeyboardFocus(el) {
      return keyFocusMarks.get(el) === true;
    },
    onScreen(el) {
      const rect = el.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
    },
    pointAt() {
      return pointerPos ? document.elementFromPoint(pointerPos.x, pointerPos.y) : null;
    },
  };

  // Who a post is, for the second key of a chord: the path of its own permalink
  // (the link on its date), found as getPostLink's second strategy finds it,
  // passing over the links that belong to a quoted post (they name the QUOTED
  // post). A post with no link of its own, a thread's anchor post, is named by
  // the page's address. Bluesky recycles feed nodes, so the node of the first
  // key can hold another post by the second
  function postIdentity(post) {
    for (const link of post.querySelectorAll('a[href*="/post/"]')) {
      const box = link.closest(CONFIG.selectors.quotePost);
      if (box && box !== post && post.contains(box)) continue;
      const match = link.getAttribute("href").match(CONFIG.postUrlRegex);
      if (match) return match[0];
    }
    return window.location.pathname;
  }

  // The post the keys act on: the one picked with the keyboard, that is the
  // post that holds the element in keyboard focus (a focus moved with the
  // keyboard, see keyFocusMarks; the extension's j/k focus the post they
  // highlight), if it is on screen, unless the mouse has been moved over
  // another post since that pick (keyMouseAt after keyPickAt): then, as with
  // no keyboard pick, the one under the pointer; else none. A post that only
  // came under a still pointer, scrolled there by the keyboard, takes nothing
  // from the keyboard's pick. A post the extension only highlights, as it
  // does after navigating, holds no focus and counts for nothing. Focus on a
  // quote embed or on one of the script's own buttons resolves to the OUTER
  // post. A keyboard post with nothing to download is still the target: the
  // keys then do nothing, they do not fall through to the pointer's post
  function shortcutTarget(doc, env) {
    const focused = doc.activeElement;
    let picked = null;
    if (focused && focused !== doc.body && env.isKeyboardFocus(focused)) {
      const post = outerPost(focused);
      if (post && env.onScreen(post)) picked = post;
    }
    const pointed = outerPost(env.pointAt());
    if (picked && pointed && pointed !== picked && keyMouseAt > keyPickAt) return pointed;
    return picked || pointed;
  }

  // Whether something covers the page, so the keys stand down: the photo
  // viewer, a dialog or the composer (each sets body[data-scroll-locked]),
  // one of the script's own dialogs, or its own Downloads menu (the sidebar
  // item's, which sets neither). The What's New panel is no cover
  function shortcutCovered() {
    return document.body.hasAttribute("data-scroll-locked") || !!document.querySelector(".bsky-dl-overlay") || !!document.querySelector(".bsky-dl-nav-menu");
  }

  // Ends the chord in progress, if any: its state, its timer and the light-up
  // on every button
  function disarmShortcut() {
    keyArmed = null;
    keyPost = null;
    keyPostId = null;
    clearTimeout(keyTimer);
    keyTimer = null;
    for (const btn of [...document.getElementsByClassName("bsky-dl-armed")]) {
      btn.classList.remove("bsky-dl-armed");
    }
  }

  // Takes a key for the shortcuts: the page neither acts on it nor sees it
  function takeShortcutKey(ev) {
    ev.preventDefault();
    ev.stopImmediatePropagation();
  }

  // Does what a finished chord says, on `post`'s buttons as they are NOW (the
  // page may have re-rendered the post since the first key, so none is kept
  // from then). The whole-post chords go through downloadPostMedia with the
  // side chosen, or through Download All's own click, which asks; an item is
  // its button's click. A button that is already downloading is left alone. A
  // post with items but no Download All (it has no bookmark button) has no
  // whole-post chord
  function runShortcut(action, post) {
    const { whole, own, quoted } = shortcutButtons(post);
    const idle = (btn) => !!btn && !btn.classList.contains("loading");
    if (action.whole) {
      if (!idle(whole) || postDownloadsRunning.has(whole)) return;
      if (action.whole === "ask") {
        whole.click();
        return;
      }
      if (action.whole === "quoted" && quoted.length === 0) return;
      const container = whole.closest(CONFIG.selectors.postItem);
      if (container) downloadPostMedia(container, whole, action.whole === "quoted" ? "quoted" : "original");
      return;
    }
    const btn = (action.quoted ? quoted : own)[action.item - 1];
    if (idle(btn)) btn.click();
  }

  // The window's keydown listener (capture phase, so it sees a key before the
  // page does). In this order: a key that is no keystroke (a repeat, a
  // composition, a lone modifier) is none of its business; typing in a field
  // or something covering the page ends any chord and takes nothing (the field
  // is looked for on the key's target AND on the first element of its composed
  // path: from inside an open shadow root the window is handed only the shadow
  // host as target, and closest() does not cross the boundary, so either side
  // may be the one that is a typing context); then the chord's step. A first d
  // arms only on a post whose buttons the key could use (otherwise the key goes
  // to the page, and the page's own d, if it has one, still works there);
  // arming relabels the post's buttons first, since labels are only written
  // when buttons are added and not when media leave, so the keys drawn are the
  // keys that will act, and remembers who the post is. The keys of a chord are
  // taken; the key that cancels one goes on to the page; the last one acts
  // only if the post is still the post that was lit up. Before all that, an
  // Escape is noted and any other key ends the note (keyEscapeAt)
  function onShortcutKey(ev) {
    keyEscapeAt = ev.key === "Escape" ? performance.now() : null;
    const token = shortcutToken(ev);
    if (token === null) return;
    const path = typeof ev.composedPath === "function" ? ev.composedPath() : [];
    if (isTypingTarget(ev.target) || (path.length && isTypingTarget(path[0])) || shortcutCovered()) {
      disarmShortcut();
      return;
    }
    const step = shortcutStep(keyArmed, token, performance.now());
    const action = step.action;
    if (!action) {
      // Not a key of any chord; a chord older than its window (its timer late)
      // ends here too
      if (keyArmed) disarmShortcut();
      return;
    }
    if (action.cancel) {
      disarmShortcut();
      return;
    }
    if (action.arm) {
      disarmShortcut();
      const post = shortcutTarget(document, shortcutEnv);
      if (!post) return;
      const found = shortcutButtons(post);
      const usable = step.armed.quoted ? found.quoted.some(Boolean) : !!found.whole || found.own.some(Boolean);
      if (!usable) return;
      labelShortcutButtons(post);
      takeShortcutKey(ev);
      keyArmed = step.armed;
      keyPost = post;
      keyPostId = postIdentity(post);
      for (const btn of [found.whole, ...found.own, ...found.quoted]) btn?.classList.add("bsky-dl-armed");
      keyTimer = setTimeout(disarmShortcut, 1000);
      return;
    }
    // The chord's last key: whole or item. The post may have left the page, or
    // its node may hold another post by now: either way nothing is downloaded
    takeShortcutKey(ev);
    const post = keyPost;
    const same = !!post && post.isConnected && postIdentity(post) === keyPostId;
    disarmShortcut();
    if (same) runShortcut(action, post);
  }

  // Remembers where the pointer is, for the "post under the mouse" target. A
  // move that changes the position over a post makes that post the pick
  // (keyMouseAt) and puts the keyboard pick's reveal away; one at the same
  // position, as a browser may send when the page scrolls under a still
  // mouse, picks nothing
  function onShortcutPointer(ev) {
    const moved = !pointerPos || pointerPos.x !== ev.clientX || pointerPos.y !== ev.clientY;
    pointerPos = { x: ev.clientX, y: ev.clientY };
    if (!moved) return;
    const post = outerPost(ev.target);
    if (!post) return;
    keyMouseAt = ++keyInputCount;
    if (keyPickPost && keyPickPost !== post) hideKeyPick();
  }

  // Forgets it when the pointer leaves the window (a mouseout with nowhere to
  // go): what is under a point it left is not where it is
  function onShortcutLeave(ev) {
    if (!ev.relatedTarget) pointerPos = null;
  }

  // Hover-only mode shows the buttons of the post the keys would act on. For
  // a post picked with the keyboard that is this class on every overlay
  // button in the post, the quoted post's too (never Download All; the
  // stylesheet shows .bsky-dl-keypick while the focus is in the post), never :focus-visible, which a browser may grant a control
  // clicked with the mouse (see keyFocusMarks). Classes already there are
  // not written again
  function showKeyPick(post) {
    if (!post) return;
    keyPickPost = post;
    for (const btn of post.querySelectorAll(".bsky-dl-btn")) {
      if (!btn.classList.contains("bsky-dl-keypick")) btn.classList.add("bsky-dl-keypick");
    }
  }

  // Takes the class off every button that has it
  function hideKeyPick() {
    keyPickPost = null;
    for (const btn of [...document.getElementsByClassName("bsky-dl-keypick")]) {
      btn.classList.remove("bsky-dl-keypick");
    }
  }

  // Forgets everything the focus listeners know, marks and reveal included:
  // when they go out, a focus they did not see is no pick when they are back
  function endKeyFocus() {
    keyFocusMarks = new WeakMap();
    keyPointerPress = false;
    clearTimeout(keyPressTimer);
    keyPressTimer = null;
    keyEscapeAt = null;
    keyRefocus = null;
    keyPickAt = 0;
    keyMouseAt = 0;
    hideKeyPick();
  }

  // The window's focusin listener (capture phase): marks the element the
  // focus moved to (keyFocusMarks) and shows its post's buttons when that
  // is a keyboard pick. Three moves pick nothing and keep the element's mark
  // (none counts as the mouse's): the script's own dialogs handing the focus
  // back (keyFocusRestoring), the page doing so after an Escape
  // (keyEscapeAt), and the window giving the focus back to the element
  // that had it when it went to the background (keyRefocus), unless a
  // pointer press brings it back. Any other move is the mouse's during a
  // pointer press, else the keyboard's when the element matches
  // :focus-visible right then; the selector is asked of the innermost
  // element (the first of the composed path: from inside an open shadow
  // root the window is handed only the host) and a browser that throws on it
  // gets a plain no. A keyboard move into a post is the latest pick
  // (keyPickAt), ahead of any earlier mouse move over a post
  function onShortcutFocus(ev) {
    const el = ev.target;
    const refocus = keyRefocus;
    keyRefocus = null;
    if (!el || el.nodeType !== 1) return;
    if (!keyFocusRestoring) {
      const escaped = keyEscapeAt !== null && performance.now() - keyEscapeAt <= 1000;
      if (escaped || (el === refocus && !keyPointerPress)) {
        keyFocusMarks.set(el, keyFocusMarks.get(el) === true);
      } else {
        let visible;
        try {
          const path = typeof ev.composedPath === "function" ? ev.composedPath() : [];
          visible = (path[0] || el).matches(":focus-visible");
        } catch {
          visible = false;
        }
        keyFocusMarks.set(el, !keyPointerPress && visible);
        if (!keyPointerPress && visible && outerPost(el)) keyPickAt = ++keyInputCount;
      }
    }
    hideKeyPick();
    if (keyFocusMarks.get(el) === true) showKeyPick(outerPost(el));
  }

  // The window's blur listener (capture phase, so an element's blur reaches it
  // too): an element losing the focus takes the post's buttons with it; the
  // window losing it notes the element that keeps it (keyRefocus) and ends
  // any pointer press, whose pointerup may never come back to this page
  function onShortcutBlur(ev) {
    if (ev.target && ev.target.nodeType === 1) {
      hideKeyPick();
      return;
    }
    const active = document.activeElement;
    keyRefocus = active && active !== document.body ? active : null;
    keyPointerPress = false;
    clearTimeout(keyPressTimer);
    keyPressTimer = null;
  }

  // The window's pointerdown listener: a pointer press is on, and any
  // Escape note ends. One that lands inside the element that already has the
  // focus moves no focus (no focusin follows), so that focus becomes the
  // mouse's here
  function onShortcutPress(ev) {
    keyPointerPress = true;
    keyEscapeAt = null;
    clearTimeout(keyPressTimer);
    keyPressTimer = null;
    const active = document.activeElement;
    let inside;
    try {
      inside = !!active && active !== document.body && active.contains(ev.target);
    } catch {
      inside = false;
    }
    if (inside) {
      keyFocusMarks.set(active, false);
      hideKeyPick();
    }
  }

  // The window's pointerup and pointercancel listener: the press ends in the
  // next task, once the click its pointerup brings has run
  function onShortcutRelease() {
    clearTimeout(keyPressTimer);
    keyPressTimer = setTimeout(() => {
      keyPointerPress = false;
      keyPressTimer = null;
    }, 0);
  }

  // Applies the keyboard_shortcuts and keyboard_hints settings: the keycaps
  // show while both are on (a class on the body); while shortcuts are on the
  // listeners are in (once) and every post on the page has its buttons
  // labelled, those the observer will not scan again included; while off the
  // listeners are out, a chord in progress is dropped and what they knew of
  // the focus is forgotten (endKeyFocus). Either way the buttons' tooltips
  // are rewritten to match, with the chord or without
  function applyShortcutSetting() {
    document.body.classList.toggle("bsky-dl-keys", keysEnabled && keyHintsEnabled);
    if (keysEnabled) {
      if (!keyListening) {
        keyListening = true;
        window.addEventListener("keydown", onShortcutKey, true);
        window.addEventListener("pointermove", onShortcutPointer, { passive: true, capture: true });
        window.addEventListener("mouseout", onShortcutLeave, { passive: true, capture: true });
        window.addEventListener("focusin", onShortcutFocus, { passive: true, capture: true });
        window.addEventListener("blur", onShortcutBlur, { passive: true, capture: true });
        window.addEventListener("pointerdown", onShortcutPress, { passive: true, capture: true });
        window.addEventListener("pointerup", onShortcutRelease, { passive: true, capture: true });
        window.addEventListener("pointercancel", onShortcutRelease, { passive: true, capture: true });
      }
      const posts = new Set();
      for (const btn of document.querySelectorAll(".bsky-dl-btn, .bsky-dl-all-btn")) {
        const post = outerPost(btn);
        if (post) posts.add(post);
      }
      for (const post of posts) labelShortcutButtons(post);
    } else {
      if (keyListening) {
        keyListening = false;
        window.removeEventListener("keydown", onShortcutKey, true);
        window.removeEventListener("pointermove", onShortcutPointer, { capture: true });
        window.removeEventListener("mouseout", onShortcutLeave, { capture: true });
        window.removeEventListener("focusin", onShortcutFocus, { capture: true });
        window.removeEventListener("blur", onShortcutBlur, { capture: true });
        window.removeEventListener("pointerdown", onShortcutPress, { capture: true });
        window.removeEventListener("pointerup", onShortcutRelease, { capture: true });
        window.removeEventListener("pointercancel", onShortcutRelease, { capture: true });
      }
      pointerPos = null;
      endKeyFocus();
      disarmShortcut();
    }
    for (const btn of document.querySelectorAll("[data-bsky-dl-chord]")) applyKeyTitle(btn);
  }

  // View History Modal
  async function viewHistory() {
    closeDownloadDialog();
    const { overlay, removeOverlay } = createModalOverlay();

    const modal = createElement("div", { class: "bsky-dl-modal" });
    const title = createElement(
      "h3",
      {},
      { textAlign: "center", margin: "0 0 15px 0" },
      "Download History",
    );

    const layout = createElement("div", { class: "bsky-dl-layout" });
    const listCol = createElement("div", { class: "bsky-dl-list-col" });
    const searchWrap = createElement("div", { class: "bsky-dl-search-wrap" });
    const searchInput = createElement("input", {
      class: "bsky-dl-search",
      type: "search",
      placeholder: "Search by handle, name, text, or post ID",
    });
    const searchClear = createElement(
      "button",
      { class: "bsky-dl-search-clear", type: "button", title: "Clear search" },
      {},
      "×",
    );
    searchClear.onclick = () => {
      searchInput.value = "";
      searchWrap.classList.remove("has-text");
      applyFilter();
      searchInput.focus();
    };
    // Escape clears a non-empty search instead of closing the modal — the
    // document-level handler would otherwise take the whole viewer with it
    searchInput.onkeydown = (e) => {
      if (e.key !== "Escape" || !searchInput.value) return;
      e.stopPropagation();
      searchInput.value = "";
      searchWrap.classList.remove("has-text");
      applyFilter();
    };
    searchWrap.appendChild(searchInput);
    searchWrap.appendChild(searchClear);

    // Media-type chips, combined with the text query by applyFilter
    let typeFilter = "all";
    const chipRow = createElement("div", { class: "bsky-dl-chip-row" });
    const chips = [
      ["all", "All"],
      ["photo", "Photos"],
      ["video", "Videos + GIFs"],
    ].map(([value, label]) => {
      const chip = createElement(
        "button",
        { class: value === "all" ? "bsky-dl-chip active" : "bsky-dl-chip", type: "button" },
        {},
        label,
      );
      chip.dataset.value = value;
      chip.onclick = () => {
        typeFilter = value;
        chips.forEach((c) => c.classList.toggle("active", c.dataset.value === value));
        applyFilter();
      };
      chipRow.appendChild(chip);
      return chip;
    });

    const list = createElement("div", { class: "bsky-dl-list" });
    const backfillNote = createElement(
      "div",
      { class: "bsky-dl-backfill-note" },
      { display: "none" },
    );
    const preview = createElement("div", { class: "bsky-dl-preview" });
    const previewPlaceholder = createElement(
      "div",
      {},
      { opacity: "0.6" },
      "Select an item to view details.",
    );
    preview.appendChild(previewPlaceholder);

    const groupedHistory = {};
    for (const key in downloadHistory) {
      const entry = downloadHistory[key];
      // Handle legacy boolean entries
      if (entry === true) continue;

      if (!groupedHistory[entry.postId]) {
        groupedHistory[entry.postId] = {
          ...entry,
          // Keep track of all keys associated with this post for deletion
          keys: [],
          thumbs: [],
          // Media types across the whole post, for the type chips
          types: new Set(),
        };
      }
      groupedHistory[entry.postId].keys.push(key);
      if (entry.thumb) groupedHistory[entry.postId].thumbs.push(entry.thumb);
      if (entry.mediaType) groupedHistory[entry.postId].types.add(entry.mediaType);
      // Update to the most recent entry's metadata
      if (entry.timestamp > groupedHistory[entry.postId].timestamp) {
        groupedHistory[entry.postId].timestamp = entry.timestamp;
        groupedHistory[entry.postId].username = entry.username;
        groupedHistory[entry.postId].handle = entry.handle;
        groupedHistory[entry.postId].text = entry.text;
        groupedHistory[entry.postId].avatar = entry.avatar;
      }
    }

    const sortedPostIds = Object.keys(groupedHistory).sort((a, b) => {
      return groupedHistory[b].timestamp - groupedHistory[a].timestamp;
    });

    // Rows are built in chunks as the list scrolls — building the whole
    // history up front makes the modal open laggy once it grows
    const CHUNK = 60;
    const allIds = sortedPostIds;
    let visibleIds = [];
    let renderedCount = 0;

    const showEmpty = (text) => {
      list.innerHTML = "";
      list.appendChild(createElement(
        "div",
        {},
        { padding: "10px", textAlign: "center", opacity: "0.7" },
        text,
      ));
    };

    // Checked rows, kept in the closure so a search/filter re-render (which
    // rebuilds the row elements) doesn't silently drop the selection
    const selected = new Set();
    const updateSelectionUI = () => {
      deleteSelectedBtn.style.display = selected.size ? "" : "none";
      deleteSelectedBtn.textContent = `Delete Selected (${selected.size})`;
    };
    const onSelectionChange = (postId, checked) => {
      if (checked) selected.add(postId);
      else selected.delete(postId);
      updateSelectionUI();
    };

    const onDeleted = (postId) => {
      if (selected.delete(postId)) updateSelectionUI();
      const gi = allIds.indexOf(postId);
      if (gi !== -1) allIds.splice(gi, 1);
      const vi = visibleIds.indexOf(postId);
      if (vi !== -1) {
        visibleIds.splice(vi, 1);
        if (vi < renderedCount) renderedCount--;
      }
    };

    const renderMore = () => {
      const slice = visibleIds.slice(renderedCount, renderedCount + CHUNK);
      if (!slice.length) return;
      renderedCount += slice.length;
      const frag = document.createDocumentFragment();
      slice.forEach((postId) => {
        frag.appendChild(createHistoryRow(
          groupedHistory[postId],
          postId,
          modal,
          list,
          preview,
          previewPlaceholder,
          onDeleted,
          selected,
          onSelectionChange,
        ));
      });
      list.appendChild(frag);
    };

    const resetList = (ids, emptyText = "No history found.") => {
      visibleIds = ids.slice();
      renderedCount = 0;
      if (!visibleIds.length) {
        showEmpty(emptyText);
        return;
      }
      list.innerHTML = "";
      renderMore();
    };

    list.addEventListener(
      "scroll",
      () => {
        const nearBottom =
          list.scrollTop + list.clientHeight >= list.scrollHeight - 200;
        if (nearBottom) renderMore();
      },
      { passive: true },
    );

    // One pipeline for both filters — the grouped entries are read live, so
    // rows filled in later (by the backfill trickle) become matchable at once
    const matchesQuery = (postId, q) => {
      if (postId.toLowerCase().includes(q)) return true;
      const m = groupedHistory[postId];
      return !!m && (
        (m.username || "").toLowerCase().includes(q) ||
        (m.handle || "").toLowerCase().includes(q) ||
        (m.text || "").toLowerCase().includes(q)
      );
    };
    // Entries saved before media types were recorded can only answer "All"
    // honestly, so that's the only chip they match
    const matchesType = (postId) => {
      if (typeFilter === "all") return true;
      return !!groupedHistory[postId]?.types?.has(typeFilter);
    };
    const applyFilter = () => {
      const q = searchInput.value.trim().toLowerCase();
      const ids = allIds.filter(
        (postId) => matchesType(postId) && (!q || matchesQuery(postId, q)),
      );
      resetList(ids, allIds.length ? "No matches." : "No history found.");
    };

    let searchTimer = null;
    searchInput.oninput = () => {
      searchWrap.classList.toggle("has-text", !!searchInput.value);
      clearTimeout(searchTimer);
      searchTimer = setTimeout(applyFilter, 150);
    };

    resetList(allIds);

    const footer = createElement("div", { class: "bsky-dl-modal-footer" });

    const leftGroup = createElement("div", { class: "bsky-dl-footer-group" });

    const clearBtn = createElement(
      "button",
      { class: "bsky-dl-modal-close danger" },
      {},
      "Clear History",
    );
    clearBtn.onclick = () => {
      // Empty the closure's ID lists too, or a later search would re-render
      // rows for the deleted history
      if (clearHistory()) {
        allIds.length = 0;
        selected.clear();
        updateSelectionUI();
        resetList(allIds);
      }
    };

    // Bulk delete — one dl_history write for the whole selection, not one per
    // post (each write persists the entire history object)
    const deleteSelectedBtn = createElement(
      "button",
      { class: "bsky-dl-modal-close danger" },
      { display: "none" },
      "Delete Selected (0)",
    );
    deleteSelectedBtn.onclick = () => {
      const ids = [...selected];
      if (!ids.length) return;
      if (!confirm(`Remove ${ids.length} post(s) and all their media from history?`)) return;

      deleteHistoryPosts(ids.map((postId) => [postId, groupedHistory[postId]?.keys]));

      const idSet = new Set(ids);
      ids.forEach((postId) => onDeleted(postId));
      list.querySelectorAll(".bsky-dl-row").forEach((r) => {
        if (idSet.has(r.dataset.postId)) r.remove();
      });
      selected.clear();
      updateSelectionUI();
      if (!allIds.length) showEmpty("No history found.");
    };

    const exportBtn = createElement(
      "button",
      { class: "bsky-dl-modal-close" },
      {},
      "Export JSON",
    );
    exportBtn.onclick = () => exportHistory();

    const importBtn = createElement(
      "button",
      { class: "bsky-dl-modal-close" },
      {},
      "Import JSON",
    );
    importBtn.onclick = () => importHistory(() => {
      // Rebuild the viewer so imported entries appear
      removeOverlay();
      viewHistory();
    });

    const closeBtn = createElement(
      "button",
      { class: "bsky-dl-modal-close" },
      {},
      "Close",
    );
    closeBtn.onclick = () => removeOverlay();

    leftGroup.appendChild(clearBtn);
    leftGroup.appendChild(deleteSelectedBtn);
    leftGroup.appendChild(exportBtn);
    leftGroup.appendChild(importBtn);
    footer.appendChild(leftGroup);
    footer.appendChild(closeBtn);

    listCol.appendChild(searchWrap);
    listCol.appendChild(chipRow);
    listCol.appendChild(list);
    listCol.appendChild(backfillNote);
    layout.appendChild(listCol);
    layout.appendChild(preview);
    modal.appendChild(title);
    modal.appendChild(layout);
    modal.appendChild(footer);
    overlay.appendChild(modal);

    document.body.appendChild(overlay);

    // Opt-in: fill in author/text/thumbnails for entries downloaded before
    // snapshots existed. One request per 1.5s, and only while there's budget
    // to spare — the viewer must never be the reason a download gets throttled
    if (!GM_getValue("backfill_history", false)) return;
    const pending = allIds.filter((postId) => {
      const e = groupedHistory[postId];
      return e && !(e.text && e.avatar && e.thumbs.length);
    });
    let remaining = pending.length;
    const showRemaining = () => {
      backfillNote.style.display = remaining > 0 ? "" : "none";
      backfillNote.textContent = `Backfilling details: ${remaining} remaining`;
    };
    showRemaining();
    let unsaved = 0;
    try {
      for (const postId of pending) {
        // Every dismissal path (Escape, backdrop click, Close) detaches the
        // overlay before anything else, so this one check covers them all
        if (!overlay.isConnected) break;
        if (Date.now() < apiCooldownUntil) break;
        if (rateLimit.remaining !== null && rateLimit.remaining < 50) break;
        const entry = groupedHistory[postId];
        const json = await fetchPostThread(entry.username, postId);
        const post = json?.thread?.post;
        if (post) {
          const isVideo = !!getViewEmbed(json)?.["$type"]?.includes("video");
          const { text, avatar, mediaType } = extractHistorySnapshot(json, isVideo);
          const filled = { text, avatar, mediaType };
          // Every key of the post shares the same author/text; thumbs are
          // per-media, so each key takes the one matching its index
          entry.keys.forEach((key, i) => {
            const stored = downloadHistory[key];
            if (!stored || stored === true) return;
            const index = Number(key.split("_")[1]);
            if (!unsavedHistoryKeys.has(key)) unsavedHistoryKeys.set(key, true);
            Object.assign(stored, filled, {
              thumb: stored.thumb ||
                extractViewThumb(json, isVideo, Number.isFinite(index) ? index : i),
            });
          });
          // Persist in batches — a write serializes the whole history object
          if (++unsaved >= 10) {
            unsaved = 0;
            saveHistory();
          }
          // Mirror into the viewer's grouped copy so search/preview see it now
          Object.assign(entry, filled);
          entry.thumbs = entry.keys
            .map((k) => downloadHistory[k]?.thumb)
            .filter(Boolean);
          if (entry.mediaType) entry.types.add(entry.mediaType);
        }
        remaining--;
        showRemaining();
        await new Promise((r) => setTimeout(r, 1500));
      }
    } catch (err) {
      console.error("BSKY-DL: history backfill stopped.", err);
    }
    if (unsaved > 0) saveHistory();
    backfillNote.style.display = "none";
  }

  // Preview card built from the locally saved snapshot (no API — rendered
  // instantly before hydration, and kept when the post has been deleted).
  // Thumbs are https-filtered: imported history is untrusted
  function createMetaCard(entry) {
    const card = createElement("div", { class: "bsky-card" });
    const header = createElement("div", { class: "bsky-card-header" });
    if (typeof entry.avatar === "string" && entry.avatar.startsWith("https://")) {
      header.appendChild(createElement("img", { class: "bsky-card-avatar", src: entry.avatar }));
    }
    const user = createElement("div", { class: "bsky-card-user" });
    user.appendChild(createElement("div", { class: "bsky-card-name" }, {}, entry.username || entry.handle || "(unknown)"));
    user.appendChild(createElement("div", { class: "bsky-card-handle" }, {}, `@${entry.handle || entry.username || ""}`));
    header.appendChild(user);
    card.appendChild(header);
    if (entry.text) {
      card.appendChild(createElement("div", { class: "bsky-card-text" }, {}, entry.text));
    }
    const thumbs = (entry.thumbs || []).filter(
      (t) => typeof t === "string" && t.startsWith("https://"),
    );
    if (thumbs.length) {
      const grid = createElement("div", { class: "bsky-card-media" });
      // Same grid-count class the API-hydrated card uses, and every image as
      // it shows them, so the saved copy doesn't lay out differently from
      // the one that replaces it. More than four are the "many" grid
      grid.classList.add(`bsky-media-${thumbs.length > 4 ? "many" : thumbs.length}`);
      thumbs.forEach((t) => {
        grid.appendChild(createElement("img", { class: "bsky-card-img", src: t }));
      });
      card.appendChild(grid);
    }
    card.appendChild(createElement(
      "div",
      { class: "bsky-card-date" },
      {},
      new Date(entry.timestamp).toLocaleString(),
    ));
    return card;
  }

  function createHistoryRow(
    entry,
    postId,
    modal,
    list,
    preview,
    previewPlaceholder,
    onDeleted,
    selected,
    onSelectionChange,
  ) {
    const row = createElement("div", { class: "bsky-dl-row" });
    row.dataset.postId = postId;
    const rowLeft = createElement("div", { class: "bsky-dl-row-left" });

    // Bulk-selection checkbox. It must not open the preview — the ID next to
    // it is a separate affordance
    const check = createElement("input", {
      type: "checkbox",
      class: "bsky-dl-check",
      title: "Select for bulk delete",
    });
    check.checked = !!selected?.has(postId);
    check.onclick = (e) => e.stopPropagation();
    check.onchange = () => onSelectionChange?.(postId, check.checked);

    const idLink = createElement("div", { class: "bsky-dl-link" }, {}, postId);

    idLink.addEventListener("click", async () => {
      previewReq = postId;

      list
        .querySelectorAll(".bsky-dl-row")
        .forEach((r) => r.classList.remove("active"));
      row.classList.add("active");

      // Build the card only after the expand transition ends; a click
      // landing mid-animation waits on the same transition
      if (!modal.classList.contains("expanded")) {
        modal.classList.add("expanded");
        expandDone = awaitModalExpand(modal);
      }
      await expandDone;
      if (previewReq !== postId) return;

      preview.innerHTML = "";

      const closePrev = createElement(
        "div",
        { class: "bsky-dl-close-preview" },
        {},
        "×",
      );
      closePrev.onclick = (e) => {
        e.stopPropagation();
        previewReq = null; // a pending fetch must not render into it
        modal.classList.remove("expanded");
        list
          .querySelectorAll(".bsky-dl-row")
          .forEach((r) => r.classList.remove("active"));
        preview.innerHTML = "";
        preview.appendChild(previewPlaceholder);
      };
      preview.appendChild(closePrev);

      // Meta-first: render the locally saved card instantly, then hydrate
      // with the full API card when the fetch lands. When the response is
      // already cached the fetch resolves in a microtask — skip the meta
      // card so the pane is built once, not twice back-to-back
      const isCached =
        apiCache.get(`${entry.username}/${entry.postId}`) !== undefined;
      const appendNote = (text) => {
        const card = preview.querySelector(".bsky-card");
        const target = card || preview;
        if (target.querySelector?.(".bsky-dl-offline-note")) return;
        target.appendChild(createElement(
          "div",
          { class: "bsky-dl-offline-note bsky-card-date" },
          {},
          text,
        ));
      };
      if (!isCached) {
        preview.appendChild(createMetaCard(entry));
        // Rate limited: show the saved copy rather than firing a request
        // that will fail and deepen the limit
        if (Date.now() < apiCooldownUntil) {
          appendNote(`Saved copy — Bluesky is rate limiting requests (resets ${rateLimitResetText()}).`);
          return;
        }
      }

      try {
        const json = await fetchPostThread(entry.username, entry.postId);
        if (!json) throw new Error("Failed to fetch post");

        const post = json.thread.post;
        const record = post.record;
        const author = post.author;
        if (previewReq !== postId) return;

        preview.querySelector(".bsky-card")?.remove();
        const card = createPreviewCard(author, record, post);
        preview.appendChild(card);
      } catch (e) {
        if (previewReq !== postId) return;
        // Keep (or build, if the cached path skipped it) the saved card;
        // a throttled request says nothing about the post itself
        if (!preview.querySelector(".bsky-card")) {
          preview.appendChild(createMetaCard(entry));
        }
        if (Date.now() < apiCooldownUntil) {
          appendNote(`Saved copy — Bluesky is rate limiting requests (resets ${rateLimitResetText()}).`);
        } else {
          console.error(e);
          appendNote("Saved copy — the post may be deleted or private.");
        }
      }
    });

    const actions = createElement(
      "div",
      { class: "bsky-dl-row-actions" },
    );

    const openBtn = createElement(
      "a",
      {
        href: `https://bsky.app/profile/${entry.username}/post/${entry.postId}`,
        target: "_blank",
        class: "bsky-dl-btn-sm open",
      },
      {},
      "OPEN ↗",
    );
    actions.appendChild(openBtn);

    const delBtn = createElement(
      "div",
      { class: "bsky-dl-btn-sm" },
      {},
      "DELETE",
    );
    delBtn.onclick = () => {
      if (confirm(`Remove post ${postId} and all its media from history?`)) {
        deleteHistoryPosts([[postId, entry.keys]]);
        row.remove();
        onDeleted?.(postId);
      }
    };

    actions.appendChild(delBtn);

    rowLeft.appendChild(check);
    rowLeft.appendChild(idLink);
    row.appendChild(rowLeft);
    row.appendChild(actions);
    return row;
  }

  function createPreviewCard(author, record, post) {
    const card = createElement("div", { class: "bsky-card" });

    const header = createElement("div", { class: "bsky-card-header" });
    const avatar = createElement("img", {
      class: "bsky-card-avatar",
      src: author.avatar || "",
    });
    const user = createElement("div", { class: "bsky-card-user" });
    const name = createElement(
      "div",
      { class: "bsky-card-name" },
      {},
      author.displayName || author.handle,
    );
    const handle = createElement(
      "div",
      { class: "bsky-card-handle" },
      {},
      `@${author.handle}`,
    );

    user.appendChild(name);
    user.appendChild(handle);
    header.appendChild(avatar);
    header.appendChild(user);

    const text = createElement(
      "div",
      { class: "bsky-card-text" },
      {},
      record.text || "",
    );

    const mediaContainer = createElement("div", { class: "bsky-card-media" });

    let images = [];
    let videoThumbnail = null;

    // Helper to extract media from embed
    const extractMedia = (embed) => {
      if (!embed) return;

      const items = embedItems(embed);
      if (items) {
        images = items;
      } else if (embed.thumbnail) {
        videoThumbnail = embed.thumbnail; // External media often has a thumbnail
      }
      if (embed.media) {
        extractMedia(embed.media);
      }
    };

    if (post.embed) {
      extractMedia(post.embed);

      if (
        post.embed["$type"] === "app.bsky.embed.video#view" &&
        post.embed.thumbnail
      ) {
        videoThumbnail = post.embed.thumbnail;
      }
    }

    if (images.length > 0) {
      mediaContainer.classList.add(`bsky-media-${images.length > 4 ? "many" : images.length}`);
      images.forEach((img) => {
        const imgEl = createElement("img", {
          class: "bsky-card-img",
          src: img.fullsize || itemThumb(img),
        });
        mediaContainer.appendChild(imgEl);
      });
    } else if (videoThumbnail) {
      mediaContainer.classList.add("bsky-media-1");
      const imgEl = createElement("img", {
        class: "bsky-card-img",
        src: videoThumbnail,
      });

      const playOverlay = createElement(
        "div",
        { class: "bsky-card-play" },
        {},
        "▶",
      );

      const wrapper = createElement("div", {}, { position: "relative" });
      wrapper.appendChild(imgEl);
      wrapper.appendChild(playOverlay);
      mediaContainer.appendChild(wrapper);
    }

    card.appendChild(header);
    card.appendChild(text);
    if (mediaContainer.hasChildNodes()) card.appendChild(mediaContainer);

    const footerRow = createElement(
      "div",
      { class: "bsky-card-footer" },
      {},
    );
    const date = createElement(
      "div",
      { class: "bsky-card-date" },
      {},
      new Date(record.createdAt).toLocaleString(),
    );

    footerRow.appendChild(date);
    card.appendChild(footerRow);

    return card;
  }
  // Generates the Unique ID for history checking
  function getBlobId(element, index) {
    try {
      const link = getPostLink(element);
      const pathParts = link.split("/");
      // Expecting format: /profile/{user}/post/{id}
      if (pathParts.length >= 5) {
        const postId = pathParts[4];
        return `${postId}_${index}`;
      }
    } catch {
      return null;
    }
    return null;
  }

  // Gets the index of an image within its post (filters out quote post media)
  function getImageNumberDOM(image) {
    try {
      const ancestor =
        image.closest(CONFIG.selectors.postItem) ?? document.body;
      const validMedia = getValidMedia(ancestor);
      const index = validMedia.indexOf(image);
      return index >= 0 ? index : 0;
    } catch {
      return 0;
    }
  }

  // Robust function to find the Link associated with the Post
  // This is critical for determining the Post ID
  function getPostLink(element) {
    // STRATEGY 1: Traverse UP to find a parent anchor with a post URL
    let currentEl = element;
    while (currentEl) {
      // Stop if we hit a thread item wrapper to avoid grabbing wrong parent link
      if (currentEl.dataset?.testid?.startsWith("postThreadItem")) {
        break;
      }
      // Check if current element is an anchor with a post href
      if (currentEl.tagName === "A") {
        const href = currentEl.getAttribute("href");
        const match = href && href.match(CONFIG.postUrlRegex);
        if (match) return match[0];
      }
      // Check direct child anchors by iterating children (avoids selector engine per level)
      for (const child of currentEl.children) {
        if (child.tagName !== "A") continue;
        const href = child.getAttribute("href");
        if (href && href.includes("/post/")) {
          const match = href.match(CONFIG.postUrlRegex);
          if (match) return match[0];
        }
      }
      currentEl = currentEl.parentElement;
    }

    // STRATEGY 2: Fallback - Search DOWN into the container
    // Useful for Expanded Views where the media isn't wrapped in the link anchor
    const container =
      element.closest(CONFIG.selectors.postItem) ||
      element.closest(CONFIG.selectors.quotePost);
    if (container) {
      // Iterate all potential links to avoid grabbing one from a NESTED quote
      const links = container.querySelectorAll('a[href*="/post/"]');
      for (const link of links) {
        const linkQuoteParent = link.closest(CONFIG.selectors.quotePost);

        // Skip links belonging to nested quotes (child of current container)
        if (
          linkQuoteParent &&
          linkQuoteParent !== container &&
          container.contains(linkQuoteParent)
        ) {
          continue;
        }
        const match = link.getAttribute("href").match(CONFIG.postUrlRegex);
        if (match) return match[0];
      }
    }

    return window.location.pathname;
  }

  // Canvas geometry for combining a multi-photo post into one image. "row"
  // scales every image to the tallest one's height and lays them left→right;
  // "column" scales to the widest one's width and stacks them. The whole plan
  // shrinks uniformly when it would exceed the canvas limits (Chromium caps a
  // canvas at 32767px per side and ~268M pixels; 16384 per side keeps Safari
  // happy too and still admits four 4096px X :orig tiles unscaled). Tile
  // edges are rounded cumulatively so neighbours abut exactly — a one-pixel
  // seam down the middle of a panorama is the one visible failure. Returns
  // { width, height, places: [{ x, y, width, height }] }, or null for
  // unusable input.
  function planStitch(dims, layout, maxSide = 16384, maxArea = 268435456) {
    if (!Array.isArray(dims) || dims.length === 0) return null;
    if (layout !== "row" && layout !== "column") return null;
    if (dims.some((d) => !(d?.width > 0) || !(d?.height > 0))) return null;
    const row = layout === "row";
    // The shared edge: tallest height for a row, widest width for a column
    const edge = Math.max(...dims.map((d) => (row ? d.height : d.width)));
    // Each tile's extent along the strip once scaled to that edge
    const spans = dims.map((d) => (row ? d.width * edge / d.height : d.height * edge / d.width));
    const total = spans.reduce((a, b) => a + b, 0);
    const scale = Math.min(1, maxSide / total, maxSide / edge, Math.sqrt(maxArea / (total * edge)));
    const cross = Math.round(edge * scale);
    const places = [];
    let cursor = 0;
    let start = 0;
    for (const span of spans) {
      const end = Math.round((cursor + span) * scale);
      const len = end - start;
      places.push(row
        ? { x: start, y: 0, width: len, height: cross }
        : { x: 0, y: start, width: cross, height: len });
      cursor += span;
      start = end;
    }
    return row
      ? { width: start, height: cross, places }
      : { width: cross, height: start, places };
  }

  // The source indices in the order the tiles will be joined. Posters upload
  // split images in either order — a tall image's bottom tile first is common
  // enough on X — so the dialog previews this order and can reverse it.
  // `picked` (optional array of source indices) narrows the result to the
  // tiles left selected in the dialog; the order still follows the tiles,
  // never the order they were picked in
  function tileOrder(count, reverse, picked) {
    let order = Array.from({ length: count }, (_, i) => i);
    if (picked) order = order.filter((i) => picked.includes(i));
    return reverse ? order.reverse() : order;
  }

  // Combines already-downloaded images into one file: decodes each blob
  // through an object URL into an <img> (same-origin, so the canvas stays
  // untainted — nothing is drawn straight from the CDN), lays them out per
  // planStitch and encodes the canvas. JPEG at quality 0.95 unless the caller
  // asks for PNG; the browser's canvas encoder is the only stitcher a page
  // has, so JPEG sources pick up one generation of loss. JPEG has no alpha,
  // so the canvas is filled white first (transparent PNG tiles would
  // otherwise land on black). Resolves to { blob, width, height }, or null on
  // any failure — never throws.
  async function stitchImages(blobs, layout, mime = "image/jpeg") {
    const urls = [];
    try {
      const images = [];
      for (const blob of blobs) {
        const url = URL.createObjectURL(blob);
        urls.push(url);
        const img = document.createElement("img");
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = () => reject(new Error("Image decode failed"));
          img.src = url;
        });
        images.push(img);
      }
      const plan = planStitch(
        images.map((img) => ({ width: img.naturalWidth, height: img.naturalHeight })),
        layout,
      );
      if (!plan) return null;
      const canvas = document.createElement("canvas");
      canvas.width = plan.width;
      canvas.height = plan.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      if (mime !== "image/png") {
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, plan.width, plan.height);
      }
      plan.places.forEach((p, i) => ctx.drawImage(images[i], p.x, p.y, p.width, p.height));
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, 0.95));
      // Release the backing store now rather than at GC — a 16k-wide canvas
      // is a quarter gigabyte
      canvas.width = canvas.height = 0;
      if (!blob) return null;
      return { blob, width: plan.width, height: plan.height };
    } catch (err) {
      console.error("Combine images failed:", err);
      return null;
    } finally {
      urls.forEach((url) => URL.revokeObjectURL(url));
    }
  }

  // Byte-level primitives the per-format writers share: they put the
  // poster's username, the post ID and the posting time where Windows
  // Explorer shows them as Authors / Title / Comments. `meta` is always
  // { author, title, comment } as strings; an empty one leaves that field
  // alone. Byte-identical in both scripts (tests/file-meta.test.js slices
  // and compares them), so every regex inside is built from a string.

  // CRC-32 (IEEE: reflected, polynomial 0xEDB88320) over the whole of
  // `bytes`, as PNG chunk CRCs use it. The table is built on first use and
  // kept on the function. Returns an unsigned 32-bit number.
  function crc32(bytes) {
    let table = crc32.table;
    if (!table) {
      table = crc32.table = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
        table[n] = c;
      }
    }
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) crc = table[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  // A string as the XP* Exif tags hold it: UTF-16LE code units plus a
  // two-byte NUL. Windows reads them as type BYTE in either TIFF byte order,
  // so this is never swapped for a big-endian ("MM") TIFF.
  function utf16Tag(str) {
    const bytes = new Uint8Array(str.length * 2 + 2);
    for (let i = 0; i < str.length; i++) {
      const unit = str.charCodeAt(i);
      bytes[i * 2] = unit & 0xFF;
      bytes[i * 2 + 1] = unit >>> 8;
    }
    return bytes;
  }

  // A comment as the Exif UserComment tag (0x9286, type UNDEFINED) holds it
  // in Exif's own Unicode form: the 8-byte character code "UNICODE" + NUL,
  // then the text as UTF-16 code units in the TIFF's byte order (low byte
  // first when `little`), with no terminator. This is the whole value, so
  // the tag's count is its length.
  function userCommentBytes(comment, little) {
    const bytes = new Uint8Array(8 + comment.length * 2);
    bytes.set([0x55, 0x4E, 0x49, 0x43, 0x4F, 0x44, 0x45, 0]);
    for (let i = 0; i < comment.length; i++) {
      const unit = comment.charCodeAt(i);
      bytes[8 + i * 2 + (little ? 0 : 1)] = unit & 0xFF;
      bytes[8 + i * 2 + (little ? 1 : 0)] = unit >>> 8;
    }
    return bytes;
  }

  // The IFD0 entries for the fields `meta` sets, ascending by tag: for each
  // field the standard tag Windows ranks first and its XP* fallback —
  // ImageDescription 0x010E + XPTitle 0x9C9B (title), Artist 0x013B +
  // XPAuthor 0x9C9D (author), XPComment 0x9C9C (comment). Artist and
  // ImageDescription are type ASCII holding UTF-8 + NUL, which is what
  // Windows itself writes and reads back. Each is
  // { tag, type, count, bytes }; empty when `meta` sets nothing.
  function tiffMetaEntries(meta) {
    const text = (str) => {
      const utf8 = new TextEncoder().encode(str);
      const bytes = new Uint8Array(utf8.length + 1);
      bytes.set(utf8);
      return bytes;
    };
    const entries = [];
    const add = (tag, type, bytes) => entries.push({ tag, type, count: bytes.length, bytes });
    if (meta.title) add(0x010E, 2, text(meta.title));
    if (meta.author) add(0x013B, 2, text(meta.author));
    if (meta.title) add(0x9C9B, 1, utf16Tag(meta.title));
    if (meta.comment) add(0x9C9C, 1, utf16Tag(meta.comment));
    if (meta.author) add(0x9C9D, 1, utf16Tag(meta.author));
    return entries;
  }

  // Serialises one IFD that will sit at the even TIFF offset `at`: the entry
  // table sorted by tag, the `next` IFD offset, then each value longer than
  // four bytes at an even offset (shorter ones go inline, left-justified).
  // An entry is { tag, raw } — 12 bytes copied verbatim, whose value offset
  // still points into bytes the caller keeps in place — or
  // { tag, type, count, bytes } with `bytes` already in the TIFF's order.
  function tiffIfdBytes(entries, at, next, little) {
    const sorted = entries.slice().sort((a, b) => a.tag - b.tag);
    const table = 2 + sorted.length * 12 + 4;
    let size = table;
    for (const entry of sorted) {
      if (!entry.raw && entry.bytes.length > 4) size += entry.bytes.length + (entry.bytes.length & 1);
    }
    const out = new Uint8Array(size);
    const put = (offset, value, width) => {
      for (let i = 0; i < width; i++) out[offset + (little ? i : width - 1 - i)] = (value >>> (8 * i)) & 0xFF;
    };
    put(0, sorted.length, 2);
    let data = table;
    sorted.forEach((entry, i) => {
      const slot = 2 + i * 12;
      if (entry.raw) {
        out.set(entry.raw, slot);
        return;
      }
      put(slot, entry.tag, 2);
      put(slot + 2, entry.type, 2);
      put(slot + 4, entry.count, 4);
      if (entry.bytes.length > 4) {
        put(slot + 8, at + data, 4);
        out.set(entry.bytes, data);
        data += entry.bytes.length + (entry.bytes.length & 1);
      } else {
        out.set(entry.bytes, slot + 8);
      }
    });
    put(table - 4, next, 4);
    return out;
  }

  // A fresh little-endian TIFF ("II", IFD0 at offset 8, no next IFD) holding
  // only the fields `meta` sets — the body of a new JPEG Exif APP1 or WebP
  // EXIF chunk. With a comment, and unless `withUserComment` is false, IFD0
  // also points (0x8769) at an Exif sub-IFD right after it that holds
  // exactly ExifVersion "0232" and the comment as a UserComment (see
  // userCommentBytes): that is the Exif comment Mac and Linux tools read
  // (XPComment is Windows' own), and Windows ranks it above XPComment. null
  // when `meta` sets nothing.
  function buildTiffMeta(meta, withUserComment = true) {
    const entries = tiffMetaEntries(meta);
    if (!entries.length) return null;
    let exif = null;
    if (withUserComment && meta.comment) {
      // The pointer's value sits in its entry, so IFD0 is as long whatever
      // the value: measured with 0, then given the offset that follows it
      const pointer = { tag: 0x8769, type: 4, count: 1, bytes: new Uint8Array(4) };
      entries.push(pointer);
      const at = 8 + tiffIfdBytes(entries, 8, 0, true).length;
      pointer.bytes = Uint8Array.of(at & 0xFF, (at >>> 8) & 0xFF, (at >>> 16) & 0xFF, at >>> 24);
      const comment = userCommentBytes(meta.comment, true);
      exif = tiffIfdBytes([
        { tag: 0x9000, type: 7, count: 4, bytes: Uint8Array.of(0x30, 0x32, 0x33, 0x32) },
        { tag: 0x9286, type: 7, count: comment.length, bytes: comment },
      ], at, 0, true);
    }
    const ifd = tiffIfdBytes(entries, 8, 0, true);
    const tiff = new Uint8Array(8 + ifd.length + (exif ? exif.length : 0));
    tiff.set([0x49, 0x49, 0x2A, 0, 8, 0, 0, 0]);
    tiff.set(ifd, 8);
    if (exif) tiff.set(exif, 8 + ifd.length);
    return tiff;
  }

  // Writes `meta` into an existing TIFF without moving a single old byte, in
  // the TIFF's own byte order. The old block is kept as it is — sub-IFDs,
  // the IFD1 thumbnail and maker-note offsets all stay valid — and a new IFD0
  // (the old entries minus the tags being set, plus ours) is appended, with
  // the header pointed at it. Ours REPLACE the old tags rather than sitting
  // beside them: a standard tag that is present but empty still wins in
  // Explorer. The comment also goes into the Exif sub-IFD's UserComment
  // (see userCommentBytes, in this TIFF's byte order), which outranks
  // XPComment in Explorer and is the Exif comment Mac and Linux tools read:
  // a copy of the sub-IFD with ours in place of any UserComment it had is
  // appended and the new IFD0 points at that, or, when there is no sub-IFD,
  // a new one of exactly ExifVersion "0232" and the UserComment. With
  // `withUserComment` false (the comment would not fit) an existing
  // UserComment is removed the same way instead, as Windows' own writer
  // does, rather than left to outrank ours. With no comment to write, the
  // sub-IFD stays where it was.
  // null if the header, IFD0, the Exif sub-IFD or any of their out-of-line
  // values falls outside `tiff`, on a field type it does not know, or when
  // `meta` sets nothing.
  function mergeTiffMeta(tiff, meta, withUserComment = true) {
    const ours = tiffMetaEntries(meta);
    if (!ours.length || tiff.length < 8) return null;
    const little = tiff[0] === 0x49 && tiff[1] === 0x49;
    if (!little && !(tiff[0] === 0x4D && tiff[1] === 0x4D)) return null;
    const get = (offset, width) => {
      let value = 0;
      for (let i = 0; i < width; i++) value += tiff[offset + (little ? i : width - 1 - i)] * 2 ** (8 * i);
      return value;
    };
    const long = (value) => {
      const bytes = new Uint8Array(4);
      for (let i = 0; i < 4; i++) bytes[little ? i : 3 - i] = (value >>> (8 * i)) & 0xFF;
      return bytes;
    };
    if (get(2, 2) !== 42) return null;
    // { entries: [{ tag, type, count, value, raw }], next }, or null when the
    // table or an out-of-line value runs past the end
    const readIfd = (at) => {
      if (at < 8 || at + 2 > tiff.length) return null;
      const end = at + 2 + get(at, 2) * 12;
      if (end + 4 > tiff.length) return null;
      const fields = [];
      for (let slot = at + 2; slot < end; slot += 12) {
        const type = get(slot + 2, 2);
        const unit = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8, 4][type];
        if (!unit) return null;
        const count = get(slot + 4, 4);
        const value = get(slot + 8, 4);
        if (unit * count > 4 && value + unit * count > tiff.length) return null;
        fields.push({ tag: get(slot, 2), type, count, value, raw: tiff.slice(slot, slot + 12) });
      }
      return { entries: fields, next: get(end, 4) };
    };
    const ifd0 = readIfd(get(4, 4));
    if (!ifd0) return null;
    const replacing = ours.map((entry) => entry.tag);
    let entries = ifd0.entries.filter((entry) => !replacing.includes(entry.tag));
    const pointer = entries.find((entry) => entry.tag === 0x8769);
    let exif = null;
    if (pointer) {
      if (pointer.count !== 1 || (pointer.type !== 4 && pointer.type !== 13)) return null;
      exif = readIfd(pointer.value);
      if (!exif) return null;
    }
    // The old bytes, then each new IFD at the next even offset
    const parts = [tiff];
    let size = tiff.length;
    const appendIfd = (list, next) => {
      if (size & 1) {
        parts.push(new Uint8Array(1));
        size++;
      }
      const at = size;
      const bytes = tiffIfdBytes(list, at, next, little);
      parts.push(bytes);
      size += bytes.length;
      return at;
    };
    // The sub-IFD's new entries, or null to leave it where it is
    let sub = null;
    if (meta.comment && withUserComment) {
      const comment = userCommentBytes(meta.comment, little);
      const userComment = { tag: 0x9286, type: 7, count: comment.length, bytes: comment };
      sub = exif
        ? exif.entries.filter((entry) => entry.tag !== 0x9286).concat([userComment])
        : [{ tag: 0x9000, type: 7, count: 4, bytes: Uint8Array.of(0x30, 0x32, 0x33, 0x32) }, userComment];
    } else if (meta.comment && exif && exif.entries.some((entry) => entry.tag === 0x9286)) {
      sub = exif.entries.filter((entry) => entry.tag !== 0x9286);
    }
    if (sub) {
      const exifAt = appendIfd(sub, exif ? exif.next : 0);
      entries = entries.filter((entry) => entry !== pointer)
        .concat([{ tag: 0x8769, type: 4, count: 1, bytes: long(exifAt) }]);
    }
    const ifd0At = appendIfd(entries.concat(ours), ifd0.next);
    const out = new Uint8Array(size);
    let offset = 0;
    for (const part of parts) {
      out.set(part, offset);
      offset += part.length;
    }
    out.set(long(ifd0At), 4);
    return out;
  }

  // XMP for the same fields: dc:creator (rdf:Seq), dc:title and
  // exif:UserComment (rdf:Alt, x-default — Explorer ignores a title that has
  // only a specific language). An empty `xml` gets a whole new packet.
  // Otherwise every competing value of a field being set is removed first,
  // in element AND attribute form (Explorer reads both and lets the
  // attribute win): dc:creator for the author, dc:title and dc:description
  // for the title (both feed Title), exif:UserComment for the comment.
  // dc:description goes with dc:title because Windows' own Title writer
  // treats it as part of that field: it deletes it in a PNG and overwrites
  // it with the title in a JPEG. The removal runs over the whole packet, so
  // copies nested inside other structures (an xmpMM:Pantry entry, say) are
  // removed too; Explorer reads none of those. Then one rdf:Description
  // with ours goes before the first </rdf:RDF>. null when there is none, or
  // when `meta` sets nothing.
  function xmpWithMeta(xml, meta) {
    const escape = (str) => str.split("&").join("&amp;").split("<").join("&lt;")
      .split(">").join("&gt;").split("\"").join("&quot;");
    const alt = (str) => `<rdf:Alt><rdf:li xml:lang="x-default">${escape(str)}</rdf:li></rdf:Alt>`;
    const replacing = [];
    let props = "";
    if (meta.author) {
      props += `<dc:creator><rdf:Seq><rdf:li>${escape(meta.author)}</rdf:li></rdf:Seq></dc:creator>`;
      replacing.push("dc:creator");
    }
    if (meta.title) {
      props += `<dc:title>${alt(meta.title)}</dc:title>`;
      replacing.push("dc:title", "dc:description");
    }
    if (meta.comment) {
      props += `<exif:UserComment>${alt(meta.comment)}</exif:UserComment>`;
      replacing.push("exif:UserComment");
    }
    if (!props) return null;
    const description = '<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/"'
      + ` xmlns:exif="http://ns.adobe.com/exif/1.0/">${props}</rdf:Description>`;
    if (!xml) {
      return '<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>'
        + '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
        + `${description}</rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
    }
    let edited = xml;
    for (const name of replacing) {
      edited = edited
        .replace(new RegExp(`<${name}\\b[^>]*?(?:/>|>[\\s\\S]*?</${name}>)`, "g"), "")
        .replace(new RegExp(`\\s${name}\\s*=\\s*(?:"[^"]*"|'[^']*')`, "g"), "");
    }
    // Spliced in, not String.replace: a "$&" in a username must stay literal
    const end = edited.indexOf("</rdf:RDF>");
    if (end === -1) return null;
    return edited.slice(0, end) + description + edited.slice(end);
  }

  // `bytes` (a JPEG) with `meta` written where Explorer, and Mac and Linux
  // photo tools, read it, or null to save the file as it is. The Exif APP1
  // is merged into the existing one — its Orientation and camera tags
  // survive — or, when there is none, a new one goes in after the leading
  // run of APP0 segments (right after SOI if there are none). An Exif block
  // that would outgrow the 64 KB an APP1 segment holds only because of the
  // UserComment is written without it (mergeTiffMeta / buildTiffMeta with
  // withUserComment false); XPComment and the XMP still carry the comment.
  // An XMP APP1 the file already has is edited as well, because its
  // dc:title and dc:creator outrank the Exif values; a file that has none
  // gets a fresh packet in a new XMP APP1 right after the Exif one, since
  // that is where those tools read a title and an author — left out only
  // when the packet would not fit in an APP1. Only the FIRST Exif and the
  // FIRST XMP APP1 are touched (Explorer reads no later ones) and every
  // other byte, the scan included, is copied across unchanged. null when
  // this is not a JPEG, a segment runs past the end or the scan never
  // starts, `meta` sets nothing, the Exif block or the existing XMP packet
  // cannot be used, the Exif block would outgrow its APP1 even without the
  // UserComment, or the edited XMP packet would outgrow its. `bytes` must be
  // a sandbox-native Uint8Array (see readBlobBytes).
  function jpegWithMeta(bytes, meta) {
    if (bytes.length < 4 || bytes[0] !== 0xFF || bytes[1] !== 0xD8) return null;
    // The marker segments before the scan, each { marker, start, end } with
    // `end` past its payload. Fill bytes (extra 0xFF) between them are legal.
    const segments = [];
    let at = 2;
    for (;;) {
      if (at + 4 > bytes.length || bytes[at] !== 0xFF) return null;
      const marker = bytes[at + 1];
      if (marker === 0xFF) {
        at++;
        continue;
      }
      if (marker === 0xDA) break;
      // These carry no length field and have no business before the scan
      if (marker === 0 || marker === 1 || (marker >= 0xD0 && marker <= 0xD9)) return null;
      const end = at + 2 + ((bytes[at + 2] << 8) | bytes[at + 3]);
      if (end < at + 4 || end > bytes.length) return null;
      segments.push({ marker, start: at, end });
      at = end;
    }
    const exifId = [0x45, 0x78, 0x69, 0x66, 0, 0];
    const xmpId = Array.from("http://ns.adobe.com/xap/1.0/\0", (char) => char.charCodeAt(0));
    const find = (id) => segments.find((segment) => segment.marker === 0xE1
      && segment.end - segment.start - 4 >= id.length
      && id.every((value, i) => bytes[segment.start + 4 + i] === value));
    // A whole APP1 segment (the length field counts itself), or null when
    // its payload would not fit in one
    const app1 = (id, body) => {
      const length = 2 + id.length + body.length;
      if (length > 0xFFFF) return null;
      const out = new Uint8Array(2 + length);
      out.set([0xFF, 0xE1, length >> 8, length & 0xFF]);
      out.set(id, 4);
      out.set(body, 4 + id.length);
      return out;
    };
    const exif = find(exifId);
    const xmp = find(xmpId);
    const oldTiff = exif && bytes.slice(exif.start + 4 + exifId.length, exif.end);
    const exifFor = (withUserComment) => {
      const tiff = exif ? mergeTiffMeta(oldTiff, meta, withUserComment) : buildTiffMeta(meta, withUserComment);
      return tiff && app1(exifId, tiff);
    };
    const newExif = exifFor(true) || exifFor(false);
    if (!newExif) return null;
    let newXmp;
    if (!xmp) {
      // xmpWithMeta("", …) is never null here: `meta` sets something, or
      // there would be no Exif
      newXmp = app1(xmpId, new TextEncoder().encode(xmpWithMeta("", meta)));
    } else {
      let xml;
      try {
        // Strict, so a packet in some other encoding is left alone instead of
        // being rewritten with U+FFFD in it
        xml = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true })
          .decode(bytes.subarray(xmp.start + 4 + xmpId.length, xmp.end));
      } catch {
        return null;
      }
      const edited = xmpWithMeta(xml, meta);
      newXmp = edited && app1(xmpId, new TextEncoder().encode(edited));
      if (!newXmp) return null;
    }
    // Where a new Exif goes when there is none to replace
    let after = 2;
    for (const segment of segments) {
      if (segment.marker !== 0xE0) break;
      after = segment.end;
    }
    // The new Exif, followed by the new XMP when the file had none
    let exifPart = newExif;
    if (!xmp && newXmp) {
      exifPart = new Uint8Array(newExif.length + newXmp.length);
      exifPart.set(newExif);
      exifPart.set(newXmp, newExif.length);
    }
    // [from, to, replacement] in file order; at one offset an insertion
    // (from === to) sorts before the replacement that starts there
    const edits = [exif ? [exif.start, exif.end, exifPart] : [after, after, exifPart]];
    if (xmp) edits.push([xmp.start, xmp.end, newXmp]);
    edits.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let size = bytes.length;
    for (const [from, to, part] of edits) size += part.length - (to - from);
    const out = new Uint8Array(size);
    let read = 0;
    let write = 0;
    for (const [from, to, part] of edits) {
      out.set(bytes.subarray(read, from), write);
      write += from - read;
      out.set(part, write);
      write += part.length;
      read = to;
    }
    out.set(bytes.subarray(read), write);
    return out;
  }

  // `bytes` (a PNG) with `meta` written where Explorer reads it, or null to
  // save the file as it is. Explorer takes a PNG's fields from XMP only, and
  // only from the FIRST iTXt chunk keyworded XML:com.adobe.xmp that is stored
  // uncompressed; tEXt, zTXt, eXIf and a zlib-compressed XMP are invisible to
  // it. That chunk is rewritten where it stands — its language tag and
  // translated keyword kept, its packet edited by xmpWithMeta — or, when
  // there is none, a new one goes in just before the first IDAT. Every other
  // chunk, and anything after IEND, is copied across unchanged. null when
  // this is not a PNG, a chunk runs past the end, the first chunk is not
  // IHDR or there is no IEND, a new chunk is needed and there is no IDAT to
  // go before, `meta` sets nothing, or the existing XMP chunk is compressed,
  // cut short, not UTF-8 or has no </rdf:RDF>. `bytes` must be a
  // sandbox-native Uint8Array (see readBlobBytes).
  function pngWithMeta(bytes, meta) {
    const signature = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
    if (!signature.every((value, i) => bytes[i] === value)) return null;
    const be32 = (at) => ((bytes[at] << 24) | (bytes[at + 1] << 16) | (bytes[at + 2] << 8) | bytes[at + 3]) >>> 0;
    // The chunks up to IEND, each { type, start, end } with `end` past the CRC.
    // A header cut short reads as zeros and ends past the file like any overrun.
    const chunks = [];
    let at = 8;
    for (;;) {
      const end = at + 12 + be32(at);
      if (end > bytes.length) return null;
      const type = String.fromCharCode(bytes[at + 4], bytes[at + 5], bytes[at + 6], bytes[at + 7]);
      chunks.push({ type, start: at, end });
      if (type === "IEND") break;
      at = end;
    }
    if (chunks[0].type !== "IHDR") return null;
    // A whole chunk: length, type, data, and a CRC over type + data
    const chunk = (type, data) => {
      const out = new Uint8Array(12 + data.length);
      for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
      out.set(data, 8);
      const crc = crc32(out.subarray(4, 8 + data.length));
      for (let i = 0; i < 4; i++) {
        out[i] = (data.length >>> (24 - 8 * i)) & 0xFF;
        out[8 + data.length + i] = (crc >>> (24 - 8 * i)) & 0xFF;
      }
      return out;
    };
    const keyword = Array.from("XML:com.adobe.xmp\0", (char) => char.charCodeAt(0));
    const old = chunks.find((item) => item.type === "iTXt" && item.end - item.start - 12 >= keyword.length
      && keyword.every((value, i) => bytes[item.start + 8 + i] === value));
    let from;
    let to;
    let data;
    if (old) {
      // keyword NUL, compression flag, method, language NUL, translated keyword NUL, text
      const fields = bytes.subarray(old.start + 8, old.end - 4);
      if (fields[keyword.length] !== 0) return null;
      const languageEnd = fields.indexOf(0, keyword.length + 2);
      const translatedEnd = languageEnd === -1 ? -1 : fields.indexOf(0, languageEnd + 1);
      if (translatedEnd === -1) return null;
      let xml;
      try {
        // Strict, so a packet in some other encoding is left alone instead of
        // being rewritten with U+FFFD in it
        xml = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true })
          .decode(fields.subarray(translatedEnd + 1));
      } catch {
        return null;
      }
      const edited = xmpWithMeta(xml, meta);
      if (edited === null) return null;
      const text = new TextEncoder().encode(edited);
      // Same keyword, language and translated keyword; flag (checked above)
      // and method 0
      data = new Uint8Array(translatedEnd + 1 + text.length);
      data.set(fields.subarray(0, translatedEnd + 1));
      data[keyword.length + 1] = 0;
      data.set(text, translatedEnd + 1);
      from = old.start;
      to = old.end;
    } else {
      const idat = chunks.find((item) => item.type === "IDAT");
      const packet = xmpWithMeta("", meta);
      if (!idat || packet === null) return null;
      // keyword NUL, flag 0, method 0, no language tag, no translated keyword
      const text = new TextEncoder().encode(packet);
      data = new Uint8Array(keyword.length + 4 + text.length);
      data.set(keyword);
      data.set(text, keyword.length + 4);
      from = idat.start;
      to = idat.start;
    }
    const part = chunk("iTXt", data);
    const out = new Uint8Array(bytes.length - (to - from) + part.length);
    out.set(bytes.subarray(0, from));
    out.set(part, from);
    out.set(bytes.subarray(to), from + part.length);
    return out;
  }

  // `bytes` (a WebP, still or animated) with `meta` written where Explorer,
  // and Mac and Linux photo tools, read it, or null to save the file as it
  // is. Explorer takes a WebP's fields from an EXIF chunk that holds a bare
  // TIFF (no Exif\0\0 prefix), and only when the VP8X flags say there is one
  // (0x08). A VP8X file keeps every other flag and chunk; a lone VP8 / VP8L
  // chunk first gets a VP8X of its own, the canvas read from the bitstream
  // header and the alpha flag (0x10) from a VP8L's alpha hint. The EXIF
  // chunk the file has is merged with mergeTiffMeta (a stray Exif\0\0 prefix
  // dropped); without one a new chunk goes right after the last image chunk
  // (VP8 / VP8L / ALPH / ANMF), ahead of any XMP. Either way its Exif
  // sub-IFD carries the comment as a UserComment as well. An XMP chunk the
  // file has is edited by xmpWithMeta; a file that has none gets a fresh
  // packet in a new XMP chunk right after the EXIF one, since that is where
  // those tools read a title and an author. The flags then announce both the
  // EXIF (0x08) and the XMP (0x04) chunk. Every other chunk is copied
  // across unchanged and each one written is padded to an even length. null
  // when this is not a WebP, the RIFF size is not the length - 8 or a chunk
  // runs past the end, the first chunk is neither a 10-byte VP8X nor the
  // only chunk (a VP8 / VP8L with a readable header), there is no image
  // chunk or more than one EXIF or XMP chunk, `meta` sets nothing, the EXIF
  // block cannot be merged, or the XMP packet is not UTF-8 or has no
  // </rdf:RDF>. `bytes` must be a sandbox-native Uint8Array (see
  // readBlobBytes).
  function webpWithMeta(bytes, meta) {
    const fourcc = (at) => String.fromCharCode(bytes[at], bytes[at + 1], bytes[at + 2], bytes[at + 3]);
    const le32 = (at) => (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24)) >>> 0;
    if (bytes.length < 20 || fourcc(0) !== "RIFF" || fourcc(8) !== "WEBP" || le32(4) + 8 !== bytes.length) return null;
    // The chunks, each { type, start, end, size } with `end` past the pad
    // byte. They must fill the file exactly. A header cut short reads as zeros
    // and ends past the file like any overrun.
    const chunks = [];
    for (let at = 12; at < bytes.length;) {
      const size = le32(at + 4);
      const end = at + 8 + size + (size & 1);
      if (end > bytes.length) return null;
      chunks.push({ type: fourcc(at), start: at, end, size });
      at = end;
    }
    // The VP8X chunk, whole and ours to edit, and the chunks that follow it
    let head;
    let rest;
    if (chunks[0].type === "VP8X") {
      if (chunks[0].size !== 10) return null;
      head = bytes.slice(chunks[0].start, chunks[0].end);
      rest = chunks.slice(1);
    } else {
      // A simple file is one VP8 or VP8L chunk, and says how big it is itself
      const only = chunks[0];
      const p = only.start + 8;
      let width;
      let height;
      let flags = 0;
      if (chunks.length !== 1) return null;
      if (only.type === "VP8 " && only.size >= 10 && bytes[p + 3] === 0x9D && bytes[p + 4] === 0x01 && bytes[p + 5] === 0x2A) {
        // Frame tag, start code, then 14 bits each of width and height (the top two bits are a scale)
        width = (bytes[p + 6] | (bytes[p + 7] << 8)) & 0x3FFF;
        height = (bytes[p + 8] | (bytes[p + 9] << 8)) & 0x3FFF;
      } else if (only.type === "VP8L" && only.size >= 5 && bytes[p] === 0x2F && (le32(p + 1) >>> 29) === 0) {
        // Signature, then width - 1 and height - 1 (14 bits each), the alpha hint and a version that must be 0
        const bits = le32(p + 1);
        width = (bits & 0x3FFF) + 1;
        height = ((bits >>> 14) & 0x3FFF) + 1;
        if ((bits >>> 28) & 1) flags = 0x10;
      } else {
        return null;
      }
      if (!width || !height) return null;
      head = new Uint8Array(18);
      head.set(Array.from("VP8X", (char) => char.charCodeAt(0)));
      head[4] = 10;
      head[8] = flags;
      head[12] = (width - 1) & 0xFF;
      head[13] = (width - 1) >> 8;
      head[15] = (height - 1) & 0xFF;
      head[16] = (height - 1) >> 8;
      rest = chunks;
    }
    const exifs = rest.filter((item) => item.type === "EXIF");
    const xmps = rest.filter((item) => item.type === "XMP ");
    if (exifs.length > 1 || xmps.length > 1) return null;
    const exif = exifs[0];
    const xmp = xmps[0];
    let last = -1;
    rest.forEach((item, i) => {
      if (["VP8 ", "VP8L", "ALPH", "ANMF"].includes(item.type)) last = i;
    });
    if (last === -1) return null;
    let tiff;
    if (exif) {
      const exifId = [0x45, 0x78, 0x69, 0x66, 0, 0];
      let old = bytes.slice(exif.start + 8, exif.start + 8 + exif.size);
      if (exifId.every((value, i) => old[i] === value)) old = old.slice(exifId.length);
      tiff = mergeTiffMeta(old, meta);
    } else {
      tiff = buildTiffMeta(meta);
    }
    if (!tiff) return null;
    let xml = "";
    if (xmp) {
      try {
        // Strict, so a packet in some other encoding is left alone instead of
        // being rewritten with U+FFFD in it
        xml = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true })
          .decode(bytes.subarray(xmp.start + 8, xmp.start + 8 + xmp.size));
      } catch {
        return null;
      }
    }
    // The edited packet, or a fresh one when there is none
    const edited = xmpWithMeta(xml, meta);
    if (edited === null) return null;
    const packet = new TextEncoder().encode(edited);
    // A whole chunk: fourcc, little-endian size, data and the pad byte an odd size needs
    const chunk = (type, data) => {
      const out = new Uint8Array(8 + data.length + (data.length & 1));
      for (let i = 0; i < 4; i++) {
        out[i] = type.charCodeAt(i);
        out[4 + i] = (data.length >>> (8 * i)) & 0xFF;
      }
      out.set(data, 8);
      return out;
    };
    head[8] |= 0x0C;
    const parts = [head];
    // The EXIF chunk, followed by the new XMP chunk when the file had none
    const pushExif = () => {
      parts.push(chunk("EXIF", tiff));
      if (!xmp) parts.push(chunk("XMP ", packet));
    };
    rest.forEach((item, i) => {
      if (item === exif) pushExif();
      else if (item === xmp) parts.push(chunk("XMP ", packet));
      else parts.push(bytes.subarray(item.start, item.end));
      if (i === last && !exif) pushExif();
    });
    let size = 12;
    for (const part of parts) size += part.length;
    const out = new Uint8Array(size);
    // RIFF, the size (set below), WEBP
    out.set(bytes.subarray(0, 12));
    let write = 12;
    for (const part of parts) {
      out.set(part, write);
      write += part.length;
    }
    for (let i = 0; i < 4; i++) out[4 + i] = ((size - 8) >>> (8 * i)) & 0xFF;
    return out;
  }

  // The boxes that fill bytes[start, end) of an MP4 (ISO-BMFF) file or of a
  // box's payload, in order, each { type, start, body, end }: `body` is
  // where the payload starts — past the 8-byte header, or past the 16-byte
  // one a size of 1 announces (the real size is the 64-bit number after the
  // type). The type is read byte for byte, so an iTunes item comes out as
  // "\xA9nam". A 32-bit zero in the last four bytes — the terminator
  // QuickTime allows at the end of a udta — is not a box and is left out.
  // null when a box is shorter than its own header or runs past `end`, and
  // on a size of 0: that means "to the end of the file", and a box that
  // reaches the end of its parent that way would swallow anything a writer
  // put after it.
  function mp4Boxes(bytes, start, end) {
    const u32 = (at) => ((bytes[at] << 24) | (bytes[at + 1] << 16) | (bytes[at + 2] << 8) | bytes[at + 3]) >>> 0;
    const boxes = [];
    for (let at = start; at < end;) {
      if (end - at === 4 && u32(at) === 0) break;
      if (end - at < 8) return null;
      let size = u32(at);
      let body = at + 8;
      if (size === 1) {
        if (end - at < 16) return null;
        size = u32(at + 8) * 2 ** 32 + u32(at + 12);
        body = at + 16;
      }
      if (size < body - at || size > end - at) return null;
      boxes.push({
        type: String.fromCharCode(bytes[at + 4], bytes[at + 5], bytes[at + 6], bytes[at + 7]),
        start: at,
        body,
        end: at + size,
      });
      at += size;
    }
    return boxes;
  }

  // `moov` (a whole moov box, header included) rebuilt with `meta` in the
  // iTunes-style list Explorer reads: udta > meta (hdlr mdir) > ilst >
  // \xA9nam (title), \xA9ART (author) and \xA9cmt (comment), each item
  // holding a data box of type 1 (UTF-8), locale 0. The first udta is used,
  // or an empty one is appended at the end of moov. In it, the first meta
  // whose hdlr names mdir is edited — in either form: the ISO one (version
  // and flags before the children) or QuickTime's (children straight after
  // the header) — and moved to the front of the udta, or when there is none
  // a new ISO one (hdlr mdir/appl, then an ilst) goes in there; the udta's
  // other children keep their order. Explorer reads only the first meta in
  // a udta (checked on Windows 11: behind an mdta meta our items show
  // nothing; a non-meta atom ahead of it does no harm). In its first ilst
  // (appended after its other children when it has none) our items replace
  // the first item of each name in place, later items of a name we set are
  // dropped, and the names it lacked are appended; every other item, box and
  // byte is copied across unchanged, and each box on the way down is
  // re-sized with a 32-bit header. Explorer also reads a meta that sits
  // straight in moov, and merges or blanks fields against ours (checked on
  // Windows 11 26200), so each one is looked at where it stands: a meta
  // whose hdlr names mdir gets the same ilst edit (the same values in two
  // mdir lists show once); a meta whose hdlr names mdta (Apple's keys-based
  // list) makes this null when its keys box names a key Explorer reads for
  // a field being set — com.apple.quicktime.author (Authors), .title (Title)
  // or .description (Comments), each of which blanks that field when ours
  // is there too; .artist, .displayname, .comment and the rest it does not
  // read, so they are left alone. Any other meta in moov is copied across.
  // Offsets are NOT touched: when moov sits in front of the media, the
  // caller moves them with mp4ShiftOffsets. null when this is not exactly
  // one moov box; when mp4Boxes refuses the children of moov, of the udta,
  // of a meta opened on the way (every meta in moov, and those in the udta
  // up to its first mdir one) or of an ilst being edited; when an mdta
  // meta's keys box does not parse; or when `meta` sets nothing. `moov`
  // must be a sandbox-native Uint8Array (see readBlobBytes).
  function mp4MoovWithMeta(moov, meta) {
    const fields = [["\xA9nam", meta.title], ["\xA9ART", meta.author], ["\xA9cmt", meta.comment]]
      .filter((field) => field[1]);
    const top = mp4Boxes(moov, 0, moov.length);
    if (!fields.length || !top || top.length !== 1 || top[0].type !== "moov") return null;
    const u32 = (at) => ((moov[at] << 24) | (moov[at + 1] << 16) | (moov[at + 2] << 8) | moov[at + 3]) >>> 0;
    const fourcc = (at) => String.fromCharCode(moov[at], moov[at + 1], moov[at + 2], moov[at + 3]);
    // A box with a 32-bit header around `parts` (byte arrays)
    const box = (type, parts) => {
      let size = 8;
      for (const part of parts) size += part.length;
      const out = new Uint8Array(size);
      for (let i = 0; i < 4; i++) {
        out[i] = (size >>> (24 - 8 * i)) & 0xFF;
        out[4 + i] = type.charCodeAt(i);
      }
      let write = 8;
      for (const part of parts) {
        out.set(part, write);
        write += part.length;
      }
      return out;
    };
    // `parent` rebuilt with the bytes from..to of its payload replaced by `part`
    const splice = (parent, from, to, part) =>
      box(parent.type, [moov.subarray(parent.body, from), part, moov.subarray(to, parent.end)]);
    // Where new children go at the end of a box: past its last child (so
    // ahead of a QuickTime terminator), or at `first` when it has none
    const after = (children, first) => (children.length ? children[children.length - 1].end : first);
    const item = (field) => box(field[0], [box("data", [[0, 0, 0, 1, 0, 0, 0, 0], new TextEncoder().encode(field[1])])]);
    // `ilst` with our items in it, or a new ilst when there is none; null
    // when its items do not parse
    const ilstWith = (ilst) => {
      const items = ilst ? mp4Boxes(moov, ilst.body, ilst.end) : [];
      if (!items) return null;
      const parts = [];
      const written = [];
      for (const child of items) {
        const field = fields.find((candidate) => candidate[0] === child.type);
        if (!field) {
          parts.push(moov.subarray(child.start, child.end));
        } else if (!written.includes(field)) {
          parts.push(item(field));
          written.push(field);
        }
      }
      for (const field of fields) {
        if (!written.includes(field)) parts.push(item(field));
      }
      if (ilst) parts.push(moov.subarray(after(items, ilst.body), ilst.end));
      return box("ilst", parts);
    };
    // A meta box opened: { box, first, inner, handler } — `first` is where
    // its children start, `inner` those children, `handler` its hdlr's
    // handler type ("" without one); null when its children do not parse
    const open = (child) => {
      const first = child.end - child.body >= 8 && fourcc(child.body + 4) === "hdlr" ? child.body : child.body + 4;
      const inner = mp4Boxes(moov, first, child.end);
      if (!inner) return null;
      const hdlr = inner.find((entry) => entry.type === "hdlr");
      return { box: child, first, inner, handler: hdlr && hdlr.end - hdlr.body >= 12 ? fourcc(hdlr.body + 8) : "" };
    };
    // An opened mdir meta rebuilt with our items in its ilst; null when the
    // ilst's items do not parse
    const withItems = (opened) => {
      const ilst = opened.inner.find((entry) => entry.type === "ilst");
      const newIlst = ilstWith(ilst);
      if (!newIlst) return null;
      const at = after(opened.inner, opened.first);
      return ilst ? splice(opened.box, ilst.start, ilst.end, newIlst) : splice(opened.box, at, at, newIlst);
    };
    // Whether an opened mdta meta's keys box names a key Explorer reads for
    // a field being set; null when the keys box does not parse. keys: version
    // and flags, the entry count, then each key's size (its 8-byte head
    // included), namespace and name
    const competes = (opened) => {
      const wanted = [];
      if (meta.author) wanted.push("com.apple.quicktime.author");
      if (meta.title) wanted.push("com.apple.quicktime.title");
      if (meta.comment) wanted.push("com.apple.quicktime.description");
      const keys = opened.inner.find((entry) => entry.type === "keys");
      if (!keys) return false;
      if (keys.end - keys.body < 8) return null;
      let at = keys.body + 8;
      for (let i = u32(keys.body + 4); i > 0; i--) {
        if (keys.end - at < 8 || u32(at) < 8 || u32(at) > keys.end - at) return null;
        // Every name we look for is under 64 bytes
        const size = u32(at);
        if (size - 8 < 64 && wanted.includes(String.fromCharCode(...moov.subarray(at + 8, at + size)))) return true;
        at += size;
      }
      return false;
    };
    const children = mp4Boxes(moov, top[0].body, top[0].end);
    if (!children) return null;
    const udta = children.find((child) => child.type === "udta");
    const inUdta = udta ? mp4Boxes(moov, udta.body, udta.end) : [];
    if (!inUdta) return null;
    // The udta's first meta whose hdlr names mdir, opened
    let target = null;
    for (const child of inUdta) {
      if (child.type !== "meta") continue;
      const opened = open(child);
      if (!opened) return null;
      if (opened.handler === "mdir") {
        target = opened;
        break;
      }
    }
    let newUdta;
    if (target) {
      const newMeta = withItems(target);
      if (!newMeta) return null;
      // To the front, the rest of the udta after it as it was
      newUdta = box("udta", [newMeta, moov.subarray(udta.body, target.box.start), moov.subarray(target.box.end, udta.end)]);
    } else {
      // Version and flags, pre_defined, mdir, appl, eight reserved bytes and an empty name
      const hdlr = box("hdlr", [new Uint8Array(8), Array.from("mdirappl", (char) => char.charCodeAt(0)), new Uint8Array(9)]);
      const newMeta = box("meta", [new Uint8Array(4), hdlr, ilstWith(null)]);
      newUdta = udta ? splice(udta, udta.body, udta.body, newMeta) : box("udta", [newMeta]);
    }
    // moov's children in order: the udta replaced, each meta looked at where
    // it stands, the rest copied; a new udta after the last child; then
    // whatever followed the children (a QuickTime terminator)
    const parts = [];
    for (const child of children) {
      let part = moov.subarray(child.start, child.end);
      if (child === udta) {
        part = newUdta;
      } else if (child.type === "meta") {
        const opened = open(child);
        if (!opened) return null;
        if (opened.handler === "mdir") part = withItems(opened);
        else if (opened.handler === "mdta" && competes(opened) !== false) return null;
        if (!part) return null;
      }
      parts.push(part);
    }
    if (!udta) parts.push(newUdta);
    parts.push(moov.subarray(after(children, top[0].body), top[0].end));
    const out = box("moov", parts);
    return out.length > 0xFFFFFFFF ? null : out;
  }

  // Adds `delta` to every absolute file offset >= `from` inside `box` — a
  // whole moov, moof or mfra box, changed in place — so that they still
  // point at the same media once everything from `from` on has moved by
  // `delta` (a moov in front of it grew or shrank). It walks into the boxes
  // those offsets live in and no others — moov > trak > mdia > minf > stbl,
  // moof > traf, and mfra — so it never goes more than five boxes deep, and
  // moves the entries of stco (32-bit) and co64 (64-bit), a tfhd's
  // base_data_offset (64-bit, there when flag 0x000001 is set) and each tfra
  // entry's moof_offset (32-bit in version 0, 64-bit in version 1; an entry
  // is time, moof_offset, then traf, trun and sample numbers 1-4 bytes wide
  // each, by the tfra's length_size_of_* fields). Offsets below `from` stay
  // as they are. The whole box is checked before a byte changes, so false
  // leaves it as it was. false — do not save the result — when this is not
  // exactly one moov, moof or mfra, mp4Boxes refuses the children of a box
  // it walks, a table runs past its box, a tfra has a version other than 0
  // or 1, an offset would move below 0, past 32 bits in stco or a version-0
  // tfra, or to 2^53 and beyond (or already is there), or the walk meets
  // offsets it does not move: a saio (in stbl and traf), a cmov (QuickTime's
  // compressed moov, its tables inside zlib data) or a meta holding an iloc
  // (HEIF item locations, absolute too). A meta without an iloc — Apple's
  // keys-based one in moov, say — carries no offsets and is passed over.
  // `box` must be a sandbox-native Uint8Array (see readBlobBytes).
  function mp4ShiftOffsets(box, delta, from) {
    const u32 = (at) => ((box[at] << 24) | (box[at + 1] << 16) | (box[at + 2] << 8) | box[at + 3]) >>> 0;
    const fourcc = (at) => String.fromCharCode(box[at], box[at + 1], box[at + 2], box[at + 3]);
    const put32 = (at, value) => {
      for (let i = 0; i < 4; i++) box[at + i] = (value >>> (24 - 8 * i)) & 0xFF;
    };
    // The offset of `width` bytes at `at`: checked, and moved when `write`.
    // false when it cannot move safely
    const shift = (at, width, write) => {
      const high = width === 8 ? u32(at) : 0;
      const low = u32(at + width - 4);
      if (high >= 0x200000) return false;
      const value = high * 2 ** 32 + low;
      if (value < from) return true;
      const moved = value + delta;
      if (moved < 0 || moved > (width === 8 ? Number.MAX_SAFE_INTEGER : 0xFFFFFFFF)) return false;
      if (write) {
        if (width === 8) put32(at, Math.floor(moved / 2 ** 32));
        put32(at + width - 4, moved % 2 ** 32);
      }
      return true;
    };
    // The one child type walked into, by the type of its parent
    const inside = { moov: "trak", trak: "mdia", mdia: "minf", minf: "stbl", moof: "traf" };
    // Every offset in box[start, end), the payload of a `type` box: checked,
    // and moved when `write`
    const walk = (type, start, end, write) => {
      const children = mp4Boxes(box, start, end);
      if (!children) return false;
      for (const child of children) {
        const at = child.body;
        const size = child.end - at;
        let ok = true;
        if (child.type === inside[type]) {
          ok = walk(child.type, at, child.end, write);
        } else if (child.type === "saio" || child.type === "cmov") {
          ok = false;
        } else if (child.type === "meta") {
          // Its children follow version and flags (ISO), or come straight
          // after the header with the hdlr first (QuickTime)
          const inner = mp4Boxes(box, size >= 8 && fourcc(at + 4) === "hdlr" ? at : at + 4, child.end);
          ok = inner !== null && !inner.some((entry) => entry.type === "iloc");
        } else if (child.type === "stco" || child.type === "co64") {
          // Version and flags, the entry count, then the offsets
          const width = child.type === "stco" ? 4 : 8;
          const count = size >= 8 ? u32(at + 4) : 0;
          ok = size >= 8 && 8 + count * width <= size;
          for (let i = 0; ok && i < count; i++) ok = shift(at + 8 + i * width, width, write);
        } else if (child.type === "tfhd") {
          // Version and flags, track_ID, then base_data_offset when flag 0x000001 says so
          ok = size >= 8 && (!(box[at + 3] & 1) || (size >= 16 && shift(at + 8, 8, write)));
        } else if (child.type === "tfra") {
          // Version and flags, track_ID, the length_size_of_* fields, the entry count, then the entries
          const width = box[at] === 1 ? 8 : 4;
          const sizes = u32(at + 8);
          const entry = 2 * width + ((sizes >>> 4) & 3) + ((sizes >>> 2) & 3) + (sizes & 3) + 3;
          const count = u32(at + 12);
          ok = size >= 16 && box[at] <= 1 && 16 + count * entry <= size;
          for (let i = 0; ok && i < count; i++) ok = shift(at + 16 + i * entry + width, width, write);
        }
        if (!ok) return false;
      }
      return true;
    };
    const top = mp4Boxes(box, 0, box.length);
    if (!top || top.length !== 1 || !["moov", "moof", "mfra"].includes(top[0].type)) return false;
    return walk(top[0].type, top[0].body, top[0].end, false) && walk(top[0].type, top[0].body, top[0].end, true);
  }

  // What `head` — the first 16 bytes of a file — says the file is, by its
  // magic bytes alone: "jpeg" (FF D8 FF), "png" (its 8-byte signature),
  // "webp" (RIFF, four bytes, WEBP), "mp4" (ftyp at offset 4: any ISO-BMFF
  // file, AVIF and HEIF included, which mp4BlobWithMeta turns away), "gif"
  // (GIF8), or null. A Blob's type is never the guide: X saves photos
  // untyped, and Bluesky's CDN fallback can label JPEG bytes as WebP.
  function sniffMedia(head) {
    const is = (at, values) => values.every((value, i) => head[at + i] === value);
    const text = (at, chars) => is(at, Array.from(chars, (char) => char.charCodeAt(0)));
    if (is(0, [0xFF, 0xD8, 0xFF])) return "jpeg";
    if (is(0, [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])) return "png";
    if (text(0, "RIFF") && text(8, "WEBP")) return "webp";
    if (text(4, "ftyp")) return "mp4";
    if (text(0, "GIF8")) return "gif";
    return null;
  }

  // The bytes of `blob`, as a Uint8Array of the script's own. In Firefox's
  // extension (content-script) sandbox — the one userscript managers run a
  // script in when they don't run it in the page itself — a FileReader's
  // result is a page-owned ArrayBuffer, even from a FileReader created here
  // (Blob.arrayBuffer()'s is too): subarray or slice on a view of it throws
  // "Permission denied to access property "constructor"", and set() into it
  // throws as well, while reading it by index, and set() from it into an
  // array made here — a plain copy — always work. So the bytes are copied
  // once, here, and the writers (jpegWithMeta, pngWithMeta, webpWithMeta,
  // mp4MoovWithMeta, mp4ShiftOffsets) only ever see the copy. The cost: a
  // still image (64 MiB at most) is held twice while it is read; an MP4 only
  // ever has its moov, the boxes' headers and any later moof / mfra read.
  // Rejects when the read fails.
  function readBlobBytes(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const view = new Uint8Array(reader.result);
        const local = new Uint8Array(view.length);
        local.set(view);
        resolve(local);
      };
      reader.onerror = () => reject(reader.error || new Error("Blob read failed"));
      reader.readAsArrayBuffer(blob);
    });
  }

  // `blob` (an MP4) with `meta` written into its moov by mp4MoovWithMeta, as
  // a new Blob of the same type, or null to save the file as it is. What is
  // read: the first 16 bytes of every top-level box (its header), the moov
  // whole, and — when anything follows the moov — every later moof and mfra.
  // The media itself is never read; it goes into the new Blob as slices of
  // `blob`. When anything follows the moov, all of it moves by the moov's
  // growth, so mp4ShiftOffsets moves the offsets in the rebuilt moov and in
  // every later moof and mfra; a moov at the end needs none of that. null
  // when the top-level boxes do not fill the file exactly (a size of 1 is a
  // 64-bit size, 0 runs to the end of the file) or there are more than
  // 100 000 of them; when the first is not an ftyp with a major brand in its
  // first 16 bytes, there is not exactly one moov, or a sidx comes before
  // the moov (its first_offset counts from its own end, across the moov);
  // when the file is a HEIF / AVIF image — a top-level meta, or an image
  // major brand — since those keep a moov beside a meta whose iloc holds
  // absolute offsets nothing here moves, and a grown moov would corrupt the
  // primary image; and when mp4MoovWithMeta or mp4ShiftOffsets refuses.
  // Rejects when a read fails.
  async function mp4BlobWithMeta(blob, meta) {
    const u32 = (bytes, at) => ((bytes[at] << 24) | (bytes[at + 1] << 16) | (bytes[at + 2] << 8) | bytes[at + 3]) >>> 0;
    const fourcc = (bytes, at) => String.fromCharCode(bytes[at], bytes[at + 1], bytes[at + 2], bytes[at + 3]);
    // The top-level boxes, each { type, start, end, brand }: `brand` is
    // the major brand when the box is an ftyp and its 16 bytes hold one
    const boxes = [];
    for (let at = 0; at < blob.size;) {
      if (boxes.length === 100000) return null;
      const head = await readBlobBytes(blob.slice(at, at + 16));
      if (head.length < 8) return null;
      let size = u32(head, 0);
      let body = 8;
      if (size === 1) {
        if (head.length < 16) return null;
        size = u32(head, 8) * 2 ** 32 + u32(head, 12);
        body = 16;
      } else if (size === 0) {
        size = blob.size - at;
      }
      if (size < body || size > blob.size - at) return null;
      const type = fourcc(head, 4);
      const brand = type === "ftyp" && size >= body + 4 && head.length >= body + 4 ? fourcc(head, body) : "";
      boxes.push({ type, start: at, end: at + size, brand });
      at += size;
    }
    const images = ["mif1", "msf1", "miaf", "avif", "avis", "avio", "heic", "heix", "heim", "heis", "hevc", "hevx", "hevm", "hevs"];
    if (!boxes.length || !boxes[0].brand || images.includes(boxes[0].brand)) return null;
    const moovs = boxes.filter((box) => box.type === "moov");
    if (moovs.length !== 1 || boxes.some((box) => box.type === "meta")) return null;
    const moov = moovs[0];
    if (boxes.some((box) => box.type === "sidx" && box.start < moov.start)) return null;
    const oldMoov = await readBlobBytes(blob.slice(moov.start, moov.end));
    const newMoov = mp4MoovWithMeta(oldMoov, meta);
    if (!newMoov) return null;
    const parts = [blob.slice(0, moov.start), newMoov];
    // Where the next slice of `blob` starts
    let from = moov.end;
    if (moov.end < blob.size) {
      const delta = newMoov.length - oldMoov.length;
      if (!mp4ShiftOffsets(newMoov, delta, moov.start)) return null;
      for (const box of boxes) {
        if (box.start < moov.end || (box.type !== "moof" && box.type !== "mfra")) continue;
        const moved = await readBlobBytes(blob.slice(box.start, box.end));
        if (!mp4ShiftOffsets(moved, delta, moov.start)) return null;
        parts.push(blob.slice(from, box.start), moved);
        from = box.end;
      }
    }
    parts.push(blob.slice(from));
    return new Blob(parts, { type: blob.type });
  }

  // `blob` with `meta` written into it: the one entry point the download
  // paths call. The kind of file comes from its first 16 bytes (sniffMedia):
  // an MP4 goes through mp4BlobWithMeta; a JPEG, PNG or WebP of up to 64 MiB
  // is read whole and goes through its writer, and comes back as a new Blob
  // with the original's type — never a corrected one, since Bluesky names
  // the file from it. Resolves to `blob` itself, the very same object, when
  // `meta` sets nothing, the file is a GIF or not recognised, a still image
  // is over 64 MiB, a writer returns null, or anything throws (a read error,
  // say — warned about in the console once per kind of file, the kinds
  // warned about kept on the function itself). Never rejects: tagging must
  // never fail a download.
  async function tagMediaBlob(blob, meta) {
    let kind = "unrecognised";
    try {
      if (!meta.author && !meta.title && !meta.comment) return blob;
      kind = sniffMedia(await readBlobBytes(blob.slice(0, 16))) || kind;
      if (kind === "mp4") return (await mp4BlobWithMeta(blob, meta)) || blob;
      const writer = { jpeg: jpegWithMeta, png: pngWithMeta, webp: webpWithMeta }[kind];
      if (!writer || blob.size > 64 * 1024 * 1024) return blob;
      const out = writer(await readBlobBytes(blob), meta);
      return out ? new Blob([out], { type: blob.type }) : blob;
    } catch (error) {
      tagMediaBlob.warned = tagMediaBlob.warned || [];
      if (!tagMediaBlob.warned.includes(kind)) {
        tagMediaBlob.warned.push(kind);
        console.warn(`Post info was not written into this ${kind} file:`, error);
      }
      return blob;
    }
  }

  // Which field each item of post info goes into by default when
  // `embed_metadata` is on, keyed as the settings store it (GM key
  // `embed_metadata_fields`): "author", "title", "comment" or "off". A fresh
  // object on every call, so a caller may change it freely.
  function fileMetaDefaultFields() {
    return {
      username: "author",
      postId: "title",
      unixTime: "comment",
      localTime: "comment",
      text: "comment",
      alt: "comment",
    };
  }

  // The `meta` tagMediaBlob writes, composed from a post's `info` —
  // { username, postId, postedMs (null when unknown), text, alts } — and the
  // stored `fields` (see fileMetaDefaultFields; an item missing from it or
  // set to anything unknown, and a `fields` that is not an object at all,
  // fall back to the default). A missing `info` composes as an empty post,
  // and a `postedMs` that is not a time a Date can hold counts as unknown,
  // less one day at each end of the range: the local date and time shift
  // the instant by the zone's UTC offset, and the shifted instant must be
  // a Date too. Callers compose outside tagMediaBlob's own try/catch, so a
  // throw here would fail the download. Every item first loses the
  // characters XML 1.0 forbids, because the fields can travel in an XMP
  // packet (a PNG's, or one a JPEG already has) and a single one leaves the
  // packet unreadable: Explorer then shows nothing from it, the file's own
  // XMP properties included. A vertical tab (Word's and PowerPoint's
  // soft line break) or form feed becomes a line break; the other C0
  // controls but tab, CR and LF, and U+FFFE / U+FFFF, are removed, which
  // also keeps a NUL from cutting an Exif value short. An alt text is
  // trimmed as well. Items go into a field in the order
  // fileMetaDefaultFields lists them, empty ones skipped. Comments takes
  // one item per line, CRLF, which is also what every line break inside an
  // item becomes; Title joins items with " · " and Authors with "; "
  // (Windows lists those as separate authors), and a run of line breaks
  // inside an item becomes one space in both. The Unix time (seconds) and
  // the local date and time (YYYY-MM-DD hh:mm:ss, in the user's own zone)
  // form one item, "unix (local)", when they go into the same field. Each
  // alt text is an item of its own, labelled only in Comments: "Alt text: ",
  // or "Alt text 1: ", "Alt text 2: " ... by position in `alts` when there
  // are several. Each field is capped at 4,000 characters, ending in "…"
  // when cut and never splitting a surrogate pair or a CRLF, so a JPEG's
  // Exif stays well inside the 64 KB of its segment.
  function fileMetaFields(info, fields) {
    info = info || {};
    const defaults = fileMetaDefaultFields();
    const where = {};
    for (const key of Object.keys(defaults)) {
      const value = fields && typeof fields === "object" ? fields[key] : undefined;
      where[key] = ["off", "author", "title", "comment"].includes(value) ? value : defaults[key];
    }
    const parts = { author: [], title: [], comment: [] };
    // eslint-disable-next-line no-control-regex -- taking them out is the point
    const forbidden = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;
    const text = (value) => (typeof value === "string"
      ? value.replace(forbidden, (char) => (char === "\u000B" || char === "\u000C" ? "\n" : ""))
      : "");
    const add = (key, value) => {
      if (value && where[key] !== "off") parts[where[key]].push(value);
    };
    add("username", text(info.username));
    add("postId", text(info.postId));
    if (Number.isFinite(info.postedMs) && Math.abs(info.postedMs) <= 8.64e15 - 864e5) {
      const unix = String(Math.floor(info.postedMs / 1000));
      const local = formatDate(info.postedMs, "YYYY-MM-DD hh:mm:ss", true);
      if (where.unixTime === where.localTime) {
        add("unixTime", `${unix} (${local})`);
      } else {
        add("unixTime", unix);
        add("localTime", local);
      }
    }
    add("text", text(info.text));
    const alts = Array.isArray(info.alts) ? info.alts : [];
    alts.forEach((alt, i) => {
      let label = "";
      if (where.alt === "comment") label = alts.length > 1 ? `Alt text ${i + 1}: ` : "Alt text: ";
      const clean = text(alt).trim();
      if (clean) add("alt", label + clean);
    });
    const cap = (value) => {
      if (value.length <= 4000) return value;
      let cut = value.slice(0, 3999);
      const last = cut.charCodeAt(cut.length - 1);
      if (last >= 0xD800 && last <= 0xDBFF) cut = cut.slice(0, -1);
      if (cut.endsWith("\r")) cut = cut.slice(0, -1);
      return `${cut}…`;
    };
    const oneLine = (list, separator) => cap(list.map((part) => part.replace(/[\r\n]+/g, " ")).join(separator));
    return {
      author: oneLine(parts.author, "; "),
      title: oneLine(parts.title, " · "),
      comment: cap(parts.comment.map((part) => part.replace(/\r\n?|\n/g, "\r\n")).join("\r\n")),
    };
  }

  // Drop a downloaded file to open its post (the opt-in `drop_to_open`
  // button): the helpers that know nothing of a site. nameStem takes a file
  // name back to the name a download gave it, readFileMeta reads back the
  // post info a download wrote into the file (what tagMediaBlob writes), and
  // dropOutcome words what the button says about a drop. They are
  // byte-identical in both scripts, and every pattern in them is built with
  // new RegExp(), because the slicer in tests/drop-to-open.test.js that
  // checks it does not skip regex literals. What a name or the post info
  // says about a post (its template, its post ID, its author, its address)
  // is read in this script's own drop section, beside the button, by code
  // that knows this script's site and no other.

  // A file name without the extension and without what a copy adds, so the
  // rest can be matched against a template. In order, each once if present:
  // a trailing extension of 1 to 5 letters or digits; a browser's or OS's
  // duplicate counter (Chrome " (1)", Firefox "(1)"); Explorer's " - Copy";
  // and the counter again, because Explorer numbers further copies
  // "name - Copy (2)".
  function nameStem(name) {
    const counter = new RegExp(" ?\\(\\d{1,3}\\)$");
    let stem = String(name).replace(new RegExp("\\.[A-Za-z0-9]{1,5}$"), "");
    stem = stem.replace(counter, "");
    stem = stem.replace(new RegExp(" - Copy$"), "");
    return stem.replace(counter, "");
  }

  // The post info in an XMP packet `xml`, as { author, title, comment }
  // (strings, "" for each one that is not there): what xmpWithMeta writes,
  // read back. `author` is every rdf:li in the first dc:creator element,
  // joined with "; " as fileMetaFields joins authors; `title` and `comment`
  // are the rdf:li marked xml:lang="x-default" (else the first one) in the
  // first dc:title and the first exif:UserComment. The text is unescaped in
  // one pass, each reference read once as an XML parser reads it — the
  // numeric ones (&#13; and &#xD; alike) and &lt; &gt; &quot; &apos; &amp;
  // — so "&amp;lt;" is the text "&lt;" and "&#38;lt;" is too, and a number
  // that is no character is left as typed. Line breaks are kept exactly as
  // the packet holds them (an XML parser would turn a CR LF into an LF), so
  // a comment written with CRLFs reads back with them. No scan crosses a
  // "<" (an element's start tag, an rdf:li's attributes, its text), so a
  // crafted packet takes linear time, and an rdf:li that holds markup,
  // which the writer never writes, is skipped.
  function xmpFields(xml) {
    const named = { lt: "<", gt: ">", quot: "\"", apos: "'", amp: "&" };
    const unescape = (text) => text.replace(new RegExp("&(?:#x([0-9A-Fa-f]+)|#([0-9]+)|(lt|gt|quot|apos|amp));", "g"),
      (reference, hex, decimal, name) => {
        if (name) return named[name];
        const code = hex ? parseInt(hex, 16) : Number(decimal);
        return code <= 0x10FFFF ? String.fromCodePoint(code) : reference;
      });
    // What the first `name` element holds, or "" when there is none or it is empty
    const inner = (name) => {
      const open = new RegExp(`<${name}(?=[\\s/>])[^<>]*>`).exec(xml);
      if (!open || open[0].endsWith("/>")) return "";
      const from = open.index + open[0].length;
      const to = xml.indexOf(`</${name}>`, from);
      return to === -1 ? "" : xml.slice(from, to);
    };
    // The rdf:li items in `text`, each { isDefault, text }: whether it is
    // marked x-default, and what it holds, unescaped
    const items = (text) => Array.from(
      text.matchAll(new RegExp("<rdf:li(?=[\\s/>])([^<>]*?)(?:/>|>([^<]*)</rdf:li>)", "g")),
      (found) => ({
        isDefault: new RegExp("\\sxml:lang\\s*=\\s*[\"']x-default[\"']").test(found[1]),
        text: unescape(found[2] || ""),
      }),
    );
    const pick = (list) => {
      const chosen = list.find((item) => item.isDefault) || list[0];
      return chosen ? chosen.text : "";
    };
    return {
      author: items(inner("dc:creator")).map((item) => item.text).join("; "),
      title: pick(items(inner("dc:title"))),
      comment: pick(items(inner("exif:UserComment"))),
    };
  }

  // The post info a file holds — { author, title, comment }, "" for each
  // one that is missing — or null: when the file holds none, when all three
  // come out empty, and when anything throws (a read that fails, say; warned
  // about in the console). Never rejects. Every byte is read through
  // readBlobBytes, since in Firefox's userscript sandbox a dropped File's
  // bytes, like a FileReader's or Blob.arrayBuffer()'s, come back in a
  // buffer whose views cannot be sliced. The kind of file comes from its
  // first 16 bytes (sniffMedia). A JPEG, PNG or WebP of up to 64 MiB, the
  // cap tagMediaBlob tags under, is read whole and its FIRST XMP packet
  // read by xmpFields, decoded as UTF-8 (not strictly: a bad byte becomes
  // U+FFFD): a JPEG's first APP1 whose payload starts with the XMP
  // namespace and a NUL, found walking the segments as jpegWithMeta does up
  // to the scan; a PNG's first uncompressed iTXt keyworded
  // XML:com.adobe.xmp, its text after the language tag and the translated
  // keyword; a WebP's first "XMP " chunk. An MP4 has its top-level box
  // headers read, 16 bytes each, as mp4BlobWithMeta walks them (a size of 1
  // is a 64-bit size, 0 runs to the end of the file, at most 100 000 boxes),
  // up to the first moov, which alone is read whole when it is no bigger
  // than the stills' 64 MiB (a bigger one, such as a size-0 moov running to
  // the end of a big file, gives null); so the media is never read, however
  // big the file. In it the post info is the iTunes-style
  // list mp4MoovWithMeta writes: the first udta's first meta whose hdlr
  // names mdir, else the first such meta straight in moov, and in its ilst
  // the first \xA9ART (author), \xA9nam (title) and \xA9cmt (comment), each
  // the UTF-8 in its data box past the type and locale. A GIF, anything
  // else, and a file whose boxes, chunks or segments run short give null.
  async function readFileMeta(blob) {
    const u32 = (bytes, at) => ((bytes[at] << 24) | (bytes[at + 1] << 16) | (bytes[at + 2] << 8) | bytes[at + 3]) >>> 0;
    const le32 = (bytes, at) => (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24)) >>> 0;
    const fourcc = (bytes, at) => String.fromCharCode(bytes[at], bytes[at + 1], bytes[at + 2], bytes[at + 3]);
    const decode = (bytes) => new TextDecoder("utf-8").decode(bytes);
    const codes = (text) => Array.from(text, (char) => char.charCodeAt(0));
    // The bytes of the first XMP packet in a still image's `bytes`, or null
    const packet = (kind, bytes) => {
      if (kind === "jpeg") {
        const id = codes("http://ns.adobe.com/xap/1.0/\0");
        let at = 2;
        for (;;) {
          if (at + 4 > bytes.length || bytes[at] !== 0xFF) return null;
          const marker = bytes[at + 1];
          if (marker === 0xFF) {
            at++;
            continue;
          }
          // The scan, or a marker with no length field that has no business before it
          if (marker === 0xDA || marker === 0 || marker === 1 || (marker >= 0xD0 && marker <= 0xD9)) return null;
          const end = at + 2 + ((bytes[at + 2] << 8) | bytes[at + 3]);
          if (end < at + 4 || end > bytes.length) return null;
          if (marker === 0xE1 && end - at - 4 >= id.length && id.every((value, i) => bytes[at + 4 + i] === value)) {
            return bytes.subarray(at + 4 + id.length, end);
          }
          at = end;
        }
      }
      if (kind === "png") {
        // keyword NUL, compression flag, method, language NUL, translated keyword NUL, text
        const keyword = codes("XML:com.adobe.xmp\0");
        for (let at = 8; at + 12 <= bytes.length;) {
          const end = at + 12 + u32(bytes, at);
          if (end > bytes.length) return null;
          const type = fourcc(bytes, at + 4);
          const data = bytes.subarray(at + 8, end - 4);
          if (type === "iTXt" && data.length > keyword.length && data[keyword.length] === 0
            && keyword.every((value, i) => data[i] === value)) {
            const languageEnd = data.indexOf(0, keyword.length + 2);
            const translatedEnd = languageEnd === -1 ? -1 : data.indexOf(0, languageEnd + 1);
            return translatedEnd === -1 ? null : data.subarray(translatedEnd + 1);
          }
          if (type === "IEND") return null;
          at = end;
        }
        return null;
      }
      // A WebP: RIFF, its size, WEBP, then the chunks, each padded to an even length
      for (let at = 12; at + 8 <= bytes.length;) {
        const size = le32(bytes, at + 4);
        if (at + 8 + size > bytes.length) return null;
        if (fourcc(bytes, at) === "XMP ") return bytes.subarray(at + 8, at + 8 + size);
        at += 8 + size + (size & 1);
      }
      return null;
    };
    // The first top-level moov of the MP4 `blob`, read whole, or null (also
    // for one over 64 MiB)
    const firstMoov = async () => {
      for (let at = 0, count = 0; at < blob.size; count++) {
        if (count === 100000) return null;
        const head = await readBlobBytes(blob.slice(at, at + 16));
        if (head.length < 8) return null;
        let size = u32(head, 0);
        let body = 8;
        if (size === 1) {
          if (head.length < 16) return null;
          size = u32(head, 8) * 2 ** 32 + u32(head, 12);
          body = 16;
        } else if (size === 0) {
          size = blob.size - at;
        }
        if (size < body || size > blob.size - at) return null;
        if (fourcc(head, 4) === "moov") return size > 64 * 1024 * 1024 ? null : readBlobBytes(blob.slice(at, at + size));
        at += size;
      }
      return null;
    };
    // The post info in a whole moov box, or null when it holds no ilst
    const moovFields = (moov) => {
      const top = mp4Boxes(moov, 0, moov.length);
      const children = top && top.length === 1 ? mp4Boxes(moov, top[0].body, top[0].end) : null;
      if (!children) return null;
      // The children of the first meta in `boxes` whose hdlr names mdir, or
      // null. A meta's children follow its version and flags (ISO), or come
      // straight after the header with the hdlr first (QuickTime)
      const mdir = (boxes) => {
        for (const box of boxes) {
          if (box.type !== "meta") continue;
          const first = box.end - box.body >= 8 && fourcc(moov, box.body + 4) === "hdlr" ? box.body : box.body + 4;
          const inner = mp4Boxes(moov, first, box.end);
          const hdlr = inner && inner.find((entry) => entry.type === "hdlr");
          if (hdlr && hdlr.end - hdlr.body >= 12 && fourcc(moov, hdlr.body + 8) === "mdir") return inner;
        }
        return null;
      };
      const udta = children.find((child) => child.type === "udta");
      const inUdta = udta ? mp4Boxes(moov, udta.body, udta.end) : null;
      const meta = (inUdta && mdir(inUdta)) || mdir(children);
      const ilst = meta && meta.find((entry) => entry.type === "ilst");
      const items = ilst ? mp4Boxes(moov, ilst.body, ilst.end) : null;
      if (!items) return null;
      // The text of the first `name` item: its data box holds a type and a locale, then the UTF-8
      const text = (name) => {
        const item = items.find((entry) => entry.type === name);
        const inside = item ? mp4Boxes(moov, item.body, item.end) : null;
        const data = inside && inside.find((entry) => entry.type === "data");
        return data && data.end - data.body >= 8 ? decode(moov.subarray(data.body + 8, data.end)) : "";
      };
      return { author: text("\xA9ART"), title: text("\xA9nam"), comment: text("\xA9cmt") };
    };
    try {
      const kind = sniffMedia(await readBlobBytes(blob.slice(0, 16)));
      let fields = null;
      if (kind === "mp4") {
        const moov = await firstMoov();
        fields = moov && moovFields(moov);
      } else if ((kind === "jpeg" || kind === "png" || kind === "webp") && blob.size <= 64 * 1024 * 1024) {
        const xmp = packet(kind, await readBlobBytes(blob));
        fields = xmp && xmpFields(decode(xmp));
      }
      return fields && (fields.author || fields.title || fields.comment) ? fields : null;
    } catch (error) {
      console.warn("The post info in a dropped file could not be read:", error);
      return null;
    }
  }

  // What a drop comes to, from `results` — one { name, post, reason } per
  // file, `post` null when none was found and `reason` then saying why
  // ("noUser": an ID but no author; "none" or "": nothing) — as
  // { urls, state, lines }: the addresses to open (`toUrl(post)`, the
  // script's own address for a post, asked once per post), the button's
  // state ("idle" with no files, "found" when there is a post to open,
  // "failed" when there is none) and the message's lines. A post is its site
  // and ID, so one whose author two files write differently is still one
  // post: each opens once, in the order the files came, as the first of its
  // files that names a real author (one that is no guess) has it, else as
  // its first file has it. Found: "Opening the post" or "Opened <n> posts",
  // then the files with no post, the first three by name ("No post found
  // for a.jpg, b.jpg, c.jpg and 2 more"), or, for one post and no misses,
  // who posted it and how it was found, from that same file. Failed: "No
  // post found", then the reason for one file or the count for several.
  function dropOutcome(results, toUrl) {
    const reasons = {
      none: "The name doesn't fit a known pattern and the file holds no post info.",
      noUser: "Found the post ID but couldn't tell who posted it.",
    };
    const hows = {
      name: "matched by file name",
      meta: "from the post info in the file",
      shape: "from the post ID in the name",
    };
    if (!results.length) return { urls: [], state: "idle", lines: [] };
    // One post per site and ID, in the order the files came: the first of
    // its files that names a real author (no guess), else its first
    const byPost = new Map();
    const missed = [];
    for (const result of results) {
      if (!result.post) {
        missed.push(result.name);
        continue;
      }
      const key = `${result.post.site} ${result.post.id}`;
      const seen = byPost.get(key);
      if (!seen || ((!seen.user || seen.guess) && result.post.user && !result.post.guess)) byPost.set(key, result.post);
    }
    const posts = Array.from(byPost.values());
    const urls = posts.map((post) => toUrl(post));
    if (!urls.length) {
      const reason = results.length === 1
        ? reasons[results[0].reason || "none"] || reasons.none
        : `None of the ${results.length} files matched a post.`;
      return { urls, state: "failed", lines: ["No post found", reason] };
    }
    const lines = [urls.length === 1 ? "Opening the post" : `Opened ${urls.length} posts`];
    if (missed.length) {
      const more = missed.length > 3 ? ` and ${missed.length - 3} more` : "";
      lines.push(`No post found for ${missed.slice(0, 3).join(", ")}${more}`);
    } else if (urls.length === 1) {
      const post = posts[0];
      const who = post.user ? `@${post.user}` : `Post ${post.id}`;
      lines.push(`${who} · ${hows[post.how]}`);
    }
    return { urls, state: "found", lines };
  }

  // The Latin letter a key press stands for, lower case, or "" when it
  // stands for none. A plain a-z `key` is that letter, with Shift or Caps
  // Lock folded away. On a layout whose letter keys type something else
  // (Cyrillic, Greek), `key` is a cased letter outside a-z, and the physical
  // `code` ("KeyD") names the letter the shortcut was meant for; a cased
  // letter typed by any other key (AZERTY's "é" is on Digit2) and a digit or
  // symbol are no letter.
  function shortcutLetter(ev) {
    const key = typeof ev.key === "string" ? ev.key : "";
    const code = typeof ev.code === "string" ? ev.code : "";
    if (key.length !== 1) return "";
    if ((key >= "a" && key <= "z") || (key >= "A" && key <= "Z")) return key.toLowerCase();
    if (key.toLowerCase() === key.toUpperCase()) return "";
    const letter = code.length === 4 && code.slice(0, 3) === "Key" ? code.charAt(3) : "";
    return letter >= "A" && letter <= "Z" ? letter.toLowerCase() : "";
  }

  // What a key press is to the chord, as one of: null (a key repeat, a
  // key in the middle of an IME composition, or a modifier pressed on its
  // own: none of these is a keystroke the chord can see, and the last one
  // must not break a chord, since Shift goes down before the D of "d, Shift+D");
  // { other: true } (Ctrl, Alt or Meta held, or any key that is not one of
  // the rest); { esc: true }; { digit: n }, n being 1 to 9 for the keys
  // 1 to 9 and 10 for 0; { d: true, shift } for the letter d, `shift` being
  // the Shift key itself, never Caps Lock. A digit is read off the physical
  // `code`, Digit1 to Digit0 or Numpad1 to Numpad0, because the key on the
  // digit row types a symbol under Shift ("!") and a letter on AZERTY ("&",
  // "é"), and with Num Lock off the numpad types "End" and the like.
  function shortcutToken(ev) {
    const modifiers = ["Shift", "Control", "Alt", "Meta", "CapsLock", "NumLock", "OS", "AltGraph"];
    if (ev.repeat || ev.isComposing || modifiers.indexOf(ev.key) !== -1) return null;
    if (ev.ctrlKey || ev.altKey || ev.metaKey) return { other: true };
    if (ev.key === "Escape") return { esc: true };
    const code = typeof ev.code === "string" ? ev.code : "";
    let digit = "";
    if (code.slice(0, 5) === "Digit") digit = code.slice(5);
    else if (code.slice(0, 6) === "Numpad") digit = code.slice(6);
    if (digit.length === 1 && digit >= "0" && digit <= "9") return { digit: digit === "0" ? 10 : Number(digit) };
    if (shortcutLetter(ev) === "d") return { d: true, shift: ev.shiftKey === true };
    return { other: true };
  }

  // The chord's state machine: from `armed` (null, or { quoted, at }: a first
  // key was pressed `at` ms ago on the clock the caller keeps, `quoted` when
  // it was Shift+D), the `token` of a key press (shortcutToken) and the time
  // `now`, to { armed, action }, the new state and what to do. A chord stays
  // open for 1000 ms, that one included; an older one is dropped before the
  // key is looked at, so the key then begins a chord or does nothing. The
  // first d arms ({ arm: true }), with `quoted` when Shift was held. Then
  // d is the post's own media ({ whole: "own" }), Shift+D asks which post
  // ({ whole: "ask" }), and either one after a Shift+D first is the quoted
  // post's ({ whole: "quoted" }); a digit is that item of the post, of the
  // quoted one after a Shift+D ({ item, quoted }); Escape or any other key
  // cancels ({ cancel: true }). A null token (shortcutToken's) changes
  // nothing. The state it is given is never changed in place.
  function shortcutStep(armed, token, now) {
    const live = armed && now - armed.at <= 1000 ? armed : null;
    if (token === null) return { armed: live, action: null };
    if (!live) {
      if (token.d) return { armed: { quoted: token.shift, at: now }, action: { arm: true } };
      return { armed: null, action: null };
    }
    if (token.d) {
      const whole = live.quoted ? "quoted" : token.shift ? "ask" : "own";
      return { armed: null, action: { whole } };
    }
    if (typeof token.digit === "number") return { armed: null, action: { item: token.digit, quoted: live.quoted } };
    return { armed: null, action: { cancel: true } };
  }

  // Whether keys pressed in `el` are being typed into something: a field, a
  // text area, a menu list, an editable region (any contenteditable but
  // "false") or an element with the textbox role, itself or an ancestor. The
  // shortcuts stand down there. Anything without `closest`, such as null, a
  // document or a window (a synthetic Escape dispatched on the document has
  // the document as its target), is no typing target. The test is a function
  // check, not `instanceof Element`, which fails across a userscript
  // manager's sandbox and a page's own realm.
  function isTypingTarget(el) {
    const typing = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]';
    return typeof el?.closest === "function" && !!el.closest(typing);
  }

  // Gives a dialog the keyboard to itself while it is open: `handlers` maps
  // "1" to "9", "0" and single lower-case letters to functions, and the
  // returned function removes the trap. Both listeners sit on `win` in the
  // capture phase, ahead of the page's own, and stop what they take there
  // (stopImmediatePropagation), so the page never sees the keydown or
  // keypress of a key meant for the dialog (its keyup is not stopped).
  // Escape is left alone, judged before anything else so even a
  // repeating or composing one still closes the dialog. A key that is no
  // keystroke (a repeat, a composition, a lone modifier) and a key with Ctrl,
  // Alt or Meta held are kept from the page but never run a handler, and
  // keep their default action, but for a repeating Enter: one held down
  // since before the dialog opened would press the button the dialog
  // focused, and then the next dialog's (a button acts on the keypress
  // Enter sends, and a keydown whose default is prevented sends none).
  // Ctrl, Alt and Meta are read off the event because every letter but d is
  // { other: true } to the chord. Any other key runs the handler for its
  // digit (0 for the token's 10) or letter if there is one, with its default
  // action prevented, and is otherwise just kept from the page, Tab and
  // Enter included, which then behave as they do in any dialog. A keypress
  // is kept from the page whatever it is.
  function trapDialogKeys(win, handlers) {
    const onKeydown = (ev) => {
      if (ev.key === "Escape") return;
      const token = shortcutToken(ev);
      if (token === null || ev.ctrlKey || ev.altKey || ev.metaKey) {
        if (ev.repeat && ev.key === "Enter") ev.preventDefault();
        ev.stopImmediatePropagation();
        return;
      }
      const handler = typeof token.digit === "number" ? handlers[String(token.digit % 10)] : handlers[shortcutLetter(ev)];
      ev.stopImmediatePropagation();
      if (typeof handler !== "function") return;
      ev.preventDefault();
      handler();
    };
    const onKeypress = (ev) => {
      ev.stopImmediatePropagation();
    };
    win.addEventListener("keydown", onKeydown, true);
    win.addEventListener("keypress", onKeypress, true);
    return () => {
      win.removeEventListener("keydown", onKeydown, true);
      win.removeEventListener("keypress", onKeypress, true);
    };
  }

  // What a downloaded item puts into its file when `embed_metadata` is on
  // (Bluesky only, so it lives outside the helpers shared with X), composed
  // by fileMetaFields from the user's stored `fields` (see
  // fileMetaDefaultFields). `data` is a download-data object: the username
  // is the handle the API gave for the post (the URL can name a DID
  // instead), failing that the URL's username; then the post ID, the post's
  // own `createdAt`, its text (`postText`) and the alt text, of this item
  // (`alt`) or, for a combined image, of each picture in the order they are
  // joined (`alts`). A field that cannot be worked out is "" and
  // tagMediaBlob leaves it unwritten: "handle.invalid" and "unknown" are
  // placeholders, skipped in the handle and in the username alike (a quoted
  // post by an account whose handle does not verify carries "handle.invalid"
  // in both), "00000" is the parse-failure post ID, and `postedAt` is null
  // when the API gave no usable time (the Date.now() that stands in for it
  // in `postTime` must never end up in a file). Resolves to null for an item
  // whose identity could not be trusted (`uniqueId` null, which is how a
  // quoted post that could not be resolved is marked), or when nothing at
  // all comes out, say with every item set to Off.
  function postFileMeta(data, fields) {
    if (data.uniqueId == null) return null;
    const known = (name) => Boolean(name) && name !== "handle.invalid" && name !== "unknown";
    let username = "";
    if (known(data.authorHandle)) username = data.authorHandle;
    else if (known(data.username)) username = data.username;
    const meta = fileMetaFields({
      username,
      postId: data.postId && data.postId !== "00000" ? data.postId : "",
      postedMs: Number.isFinite(data.postedAt) && data.postedAt > 0 ? data.postedAt : null,
      text: data.postText,
      alts: Array.isArray(data.alts) ? data.alts : [data.alt],
    }, fields);
    return meta.author || meta.title || meta.comment ? meta : null;
  }

  // `blob` with the post info written into it, for the download paths to
  // save in its place. The very same Blob, untouched, when the setting is
  // off or there is nothing to write; otherwise whatever tagMediaBlob makes
  // of it (which never rejects). Callers hand it the file as it will be
  // saved: after any GIF conversion and after the MP4 fallback
  async function withFileMeta(blob, data) {
    if (!GM_getValue("embed_metadata", false)) return blob;
    const meta = postFileMeta(data, GM_getValue("embed_metadata_fields", null));
    return meta ? tagMediaBlob(blob, meta) : blob;
  }

  // The six dropdowns Settings shows under "Write post info into each file":
  // for each item of post info, which Windows property it goes into (Off,
  // Authors, Title, Comments). `fields` is the stored `embed_metadata_fields`
  // (see fileMetaDefaultFields); a row whose value is missing or unknown
  // shows its default, as does every row when `fields` is not an object.
  // `onChange(key, value)` runs when the user picks something. Returns the
  // panel unattached and not hidden, a labelled group with the id
  // "bsky-dl-meta-fields": the caller places it, decides when it shows and
  // points the checkbox's aria-controls at it.
  function metaFieldsPanel(fields, onChange) {
    const rows = [
      ["username", "Username"],
      ["postId", "Post ID"],
      ["unixTime", "Unix timestamp"],
      ["localTime", "Local date & time"],
      ["text", "Post text"],
      ["alt", "Alt text"],
    ];
    const choices = [["off", "Off"], ["author", "Authors"], ["title", "Title"], ["comment", "Comments"]];
    const defaults = fileMetaDefaultFields();
    const panel = createElement("div", {
      class: "bsky-dl-meta-fields",
      id: "bsky-dl-meta-fields",
      role: "group",
      "aria-label": "Which file property each item goes into",
    });
    for (const [key, text] of rows) {
      // The same label + dropdown row as "GIF downloads"
      const label = createElement(
        "label",
        { class: "bsky-dl-label bsky-dl-label-select" },
        { display: "flex", alignItems: "center" },
      );
      label.appendChild(document.createTextNode(text));
      const select = createElement("select", { class: "bsky-dl-select" });
      for (const [value, name] of choices) {
        select.appendChild(createElement("option", { value }, {}, name));
      }
      const stored = fields && typeof fields === "object" ? fields[key] : undefined;
      select.value = choices.some(([value]) => value === stored) ? stored : defaults[key];
      select.onchange = () => onChange(key, select.value);
      label.appendChild(select);
      panel.appendChild(label);
    }
    return panel;
  }

  // What Settings shows under "Download with keyboard shortcuts": a table of
  // the keys (rows: this post, the quoted post; columns: all its media, one
  // item), a line on how to be asked which post, and the "Show the keys on
  // the buttons" box (`keyboard_hints`, written and applied here: it sets
  // keyHintsEnabled, then applyShortcutSetting()). Returns the panel
  // unattached and not hidden, a labelled group with the id
  // "bsky-dl-key-panel": the caller places it, decides when it shows and
  // points the checkbox's aria-controls at it. The keys are script-owned
  // literal markup, so they are set as HTML; the keycaps (kbd) are drawn
  // whatever the hints setting is, since they document the keys
  function keyShortcutsPanel() {
    const panel = createElement("div", {
      class: "bsky-dl-key-panel",
      id: "bsky-dl-key-panel",
      role: "group",
      "aria-label": "Keyboard shortcut options",
    });
    // Each chord is one group the stylesheet keeps on one line: a line may
    // break between groups, never inside one
    const group = (keys) => `<span class="bsky-dl-key-group">${keys}</span>`;
    const table = createElement("table", { class: "bsky-dl-key-table" });
    table.innerHTML = "<thead><tr><td></td><th scope=\"col\">All media</th><th scope=\"col\">One item</th></tr></thead>"
      + "<tbody>"
      + `<tr><th scope="row">This post</th><td>${group("<kbd>d</kbd> <kbd>d</kbd>")}</td><td>${group("<kbd>d</kbd> <kbd>1</kbd>…<kbd>0</kbd>")}</td></tr>`
      + `<tr><th scope="row">Quoted post</th><td>${group("<kbd>Shift</kbd>+<kbd>D</kbd> <kbd>d</kbd>")}</td><td>${group("<kbd>Shift</kbd>+<kbd>D</kbd> <kbd>1</kbd>…<kbd>0</kbd>")}</td></tr>`
      + "</tbody>";
    panel.appendChild(table);
    const note = createElement("p", { class: "bsky-dl-key-note" });
    note.innerHTML = `To be asked which post when both have media, press ${group("<kbd>d</kbd>")} ${group("<kbd>Shift</kbd>+<kbd>D</kbd>.")}`;
    panel.appendChild(note);
    panel.appendChild(createCheckboxOption("Show the keys on the buttons", "keyboard_hints", true, (checked) => {
      keyHintsEnabled = checked;
      applyShortcutSetting();
    }));
    return panel;
  }

  // Helper to map MIME types to file extensions
  function getExtensionFromBlob(blob) {
    if (CONFIG.mimeToExt[blob.type]) return CONFIG.mimeToExt[blob.type];
    if (blob.type && blob.type.startsWith("video/")) return "mp4";
    return "jpg";
  }

  // Fallback download method using anchor tag
  function fallbackDownload(blobUrl, filename) {
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
  }

  // Replaces placeholders in the filename template and sanitizes
  function convertFilename(data) {
    const ext = data.blobInfo?.mimeType ? (CONFIG.mimeToExt[data.blobInfo.mimeType] ?? "") : "";
    return replaceTemplate(filenameTemplate, {
      uname: data.uname,
      username: data.username,
      handle: data.handle,
      display_name: data.displayName ?? "",
      post_id: data.postId,
      post_time: data.postTime,
      timestamp: Date.now(),
      img_num: data.imageNumber,
      title: data.title,
      width: data.width ?? 0,
      height: data.height ?? 0,
      original_ext: ext,
    }).replace(SANITIZE_REGEX, "-");
  }

  // The settings dialog's preview: `template` filled for a stand-in post and
  // sanitized like a real file name, so a date format previews exactly as it
  // will be saved, in the user's own time zone (keys match the tag names)
  function previewFilename(template) {
    return replaceTemplate(template, {
      uname: "oh8",
      username: "oh8.bsky.social",
      handle: "oh8",
      display_name: "Oh Eight",
      post_id: "3krmccyl4722w",
      post_time: 1715347800000,
      timestamp: Date.now(),
      img_num: 0,
      title: "A cute cat",
      width: 1920,
      height: 1080,
      original_ext: "png",
    }).replace(SANITIZE_REGEX, "-") + ".jpg";
  }

  // ========================================================================
  // 8. WHAT'S NEW MODAL
  // ========================================================================

  function showWhatsNew() {
    const modal = createElement("div", { class: "bsky-wn-modal" });

    // Header
    const header = createElement("div", { class: "bsky-wn-header" });
    const title = createElement(
      "div",
      { class: "bsky-wn-title" },
      {},
      "What's New",
    );
    const versionTag = createElement(
      "span",
      { class: "bsky-wn-tag" },
      {},
      `v${GM_info.script.version}`,
    );
    title.appendChild(versionTag);

    const closeBtn = createElement("div", { class: "bsky-wn-close" }, {}, "×");
    closeBtn.onclick = () => {
      modal.style.transform = "translateX(120%)";
      setTimeout(() => modal.remove(), 500);
    };

    header.appendChild(title);
    header.appendChild(closeBtn);

    const list = createElement("ul", { class: "bsky-wn-list" });
    WHATS_NEW.forEach((item) => {
      const li = createElement("li", {}, {}, item);
      list.appendChild(li);
    });

    modal.appendChild(header);
    modal.appendChild(list);
    document.body.appendChild(modal);
  }

  function checkVersion() {
    const lastVersion = GM_getValue("last_version", "0.0.0");
    if (lastVersion !== GM_info.script.version) {
      // Persist immediately so the modal shows once, not on every page load
      GM_setValue("last_version", GM_info.script.version);
      // Delay slightly to ensure page is interactive
      setTimeout(showWhatsNew, 1500);
    }
  }

  // Posts already on the page when the script starts (a manager that injects
  // late, a slow @require): the observer only reports what is added after
  // it, so they got no buttons until the page re-rendered them. Down here,
  // not beside the observer, because a scan reaches the keyboard block's
  // bindings, which are only initialised once the script has run this far
  scanNode(document.body);

  // Keyboard shortcuts: the setting's first application, with every binding
  // of the keyboard block initialised (it sits above, this is the script's
  // last statement but one)
  applyShortcutSetting();
  checkVersion();
})();
