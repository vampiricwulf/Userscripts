// ==UserScript==
// @name         Twitter/X Media Downloader
// @description  Download videos/pictures from X/Twitter with one click | optional ZIP packaging, GIF→GIF/WebP conversion, and download history
// @author       KanashiiWolf
// @namespace    https://wulf.nekoweb.org
// @homepageURL  https://wulf.nekoweb.org
// @homepage     https://wulf.nekoweb.org
// @supportURL   https://greasyfork.org/en/scripts/560318-twitter-x-media-downloader/feedback
// @license      MIT
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MTIiIGhlaWdodD0iNTEyIiB2aWV3Qm94PSIwIDAgNTEyIDUxMiI+CiAgPCEtLSBYIGxvZ28gKHguY29tJ3Mgb3duIGdseXBoKSBvbiBYJ3MgYmxhY2sgYXBwIHRpbGUsIHdpdGggdGhlIHNjcmlwdCdzCiAgICAgICBkb3dubG9hZCBnbHlwaCBhcyBhIGJhZGdlIGluIFggYmx1ZSAtLT4KICA8cmVjdCB3aWR0aD0iNTEyIiBoZWlnaHQ9IjUxMiIgcng9IjExMiIgZmlsbD0iIzAwMDAwMCIvPgogIDxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDk2IDk2KSBzY2FsZSgxMy4zMzMzKSIgZmlsbD0iI2ZmZmZmZiIgZD0iTTE4LjI0NCAyLjI1aDMuMzA4bC03LjIyNyA4LjI2IDguNTAyIDExLjI0SDE2LjE3bC01LjIxNC02LjgxN0w0Ljk5IDIxLjc1SDEuNjhsNy43My04LjgzNUwxLjI1NCAyLjI1SDguMDhsNC43MTMgNi4yMzF6bS0xLjE2MSAxNy41MmgxLjgzM0w3LjA4NCA0LjEyNkg1LjExN3oiLz4KICA8Y2lyY2xlIGN4PSIzOTIiIGN5PSIzOTIiIHI9IjExMiIgZmlsbD0iIzAwMDAwMCIvPgogIDxjaXJjbGUgY3g9IjM5MiIgY3k9IjM5MiIgcj0iOTYiIGZpbGw9IiMxZDliZjAiLz4KICA8cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzMzIgMzMyKSBzY2FsZSg1KSIgZmlsbD0iI2ZmZmZmZiIgZD0iTTEyIDE2bDUuNy01LjctMS40MS0xLjQyTDEzIDEyLjE4VjIuNTloLTJ2OS41OWwtMy4zLTMuMy0xLjQxIDEuNDJMMTIgMTZ6TTIxIDE1bC0uMDIgMy41MWMwIDEuMzgtMS4xMiAyLjQ5LTIuNSAyLjQ5SDUuNUM0LjExIDIxIDMgMTkuODggMyAxOC41VjE1aDJ2My41YzAgLjI4LjIyLjUuNS41aDEyLjk4Yy4yOCAwIC41LS4yMi41LS41TDE5IDE1aDJ6Ii8+Cjwvc3ZnPgo=
// @grant        GM_registerMenuCommand
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_xmlhttpRequest
// @grant        GM_addValueChangeListener
// @grant        GM_openInTab
// @connect      pbs.twimg.com
// @connect      video.twimg.com
// @match        https://x.com/*
// @match        https://twitter.com/*
// @compatible   firefox
// @version      1.4.22
// @require      https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js#sha256=acc7e41455a80765b5fd9c7ee1b8078a6d160bbbca455aeae854de65c947d59e
// @downloadURL  https://update.greasyfork.org/scripts/560318/TwitterX%20Media%20Downloader.user.js
// @updateURL    https://update.greasyfork.org/scripts/560318/TwitterX%20Media%20Downloader.meta.js
// ==/UserScript==

/**
 * Code started from:
 * File: twitter-media-downloader.user.js
 * Project: UserScripts
 * Author: goemon2017,天音,Tiande,molanp,人民的勤务员@ChinaGodMan (china.qinwuyuan@gmail.com)
 * URL: https://github.com/ChinaGodMan/UserScripts
 * License: MIT License
 */

const TMD = (function () {
  // ==========================================
  // Constants & Configuration
  // ==========================================
  const FILENAME_PATTERN = "@{user-id}-{status-id}";
  const INVALID_CHARS = {
    "\\": "＼",
    "/": "／",
    "|": "｜",
    "<": "＜",
    ">": "＞",
    ":": "：",
    "*": "＊",
    "?": "？",
    '"': "＂",
    "\u200b": "",
    "\u200c": "",
    "\u200d": "",
    "\u2060": "",
    "\ufeff": "",
    "🔞": "",
  };
  // X's new web client (Tailwind and Base UI, no data-testid) is matched by
  // the last two: its photo links are a[data-engagement-action="media"] and
  // its videos carry no test id at all
  const MEDIA_SELECTOR = [
    'div[data-testid="tweetPhoto"]',
    'div[data-testid="videoComponent"]',
    'a[href*="/photo/1"]',
    'a[href="/settings/content_you_see"]',
    'a[data-engagement-action="media"]',
    "video",
    'article div[role="link"] img[src*="_video_thumb/"]',
  ].join(",");

  // The sidebar's More menu, recognised by X's own "Settings and privacy" row
  // inside an open dropdown — no other dropdown (tweet caret, share) has one.
  // Its rows are a[role="link"], not menuitems
  // X's new web client (captured 2026-12-19): a Base UI menu whose rows are
  // a[role="menuitem"] in a wrapper each, the last one X's /settings
  const MORE_MENU_SELECTOR = '[role="menu"] [data-testid="Dropdown"] a[data-testid="settings"], '
    + '[role="menu"][data-slot="xds-menu-content"] a[role="menuitem"][href="/settings"]';

  // A profile Media tab's grid cell. The new web client's (2026-12-19) is a
  // div[role="listitem"] in a div[role="list"], holding a div[role="link"]
  // with the post's link and its photo link
  const MEDIA_CELL_SELECTOR = 'li[role="listitem"], div[role="list"] > div[role="listitem"]';

  // X's new web client's modal; its photo viewer is one (see addButtonToViewer)
  const VIEWER_SELECTOR = '[role="dialog"][data-slot="xds-modal-surface"]';

  // X's new web client's video viewer (/status/<id>/mediaviewer): a feed of
  // video cards, each with a rail of engagement controls whose like cell
  // marks it (see addButtonToImmersive)
  const IMMERSIVE_SELECTOR = '[id^="urt:immersive"]';
  const IMMERSIVE_LIKE_SELECTOR = IMMERSIVE_SELECTOR + ' [data-engagement-action="like"]';

  // Everything detect() looks for inside an added DIV, in one query — the
  // subtree is traversed once instead of once per category
  const DETECT_SELECTOR = [
    "article",
    MEDIA_CELL_SELECTOR,
    'div[aria-label="Image"]',
    'div[data-testid="videoPlayer"]',
    'div[data-testid="videoComponent"]',
    MORE_MENU_SELECTOR,
    VIEWER_SELECTOR,
    IMMERSIVE_LIKE_SELECTOR,
  ].join(",");

  // Glyphs for the script's rows in the More menu, one per theme like the
  // download button's (both ship in each row; CSS shows one). Settings is
  // that button's own glyph in each theme — identical to `svg`'s
  // g.download.native / g.download.og, which tests/more-menu.test.js holds
  // together. History is a clock: on X's 24-unit grid at its 2-unit stroke
  // weight for the native theme, an octagon dial with pixel hands for OG
  // (even-odd fill, like the other OG glyphs)
  const MORE_ICONS = {
    settings: {
      native: "M12 16l5.7-5.7-1.41-1.42L13 12.18V2.59h-2v9.59l-3.3-3.3-1.41 1.42L12 16zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z",
      og: "M3 3 H17 L21 7 V21 H3 Z M5 5 V19 H19 V8 L16 5 Z M7 5 V10 H16 V5 H14 V8 H9 V5 Z M7 19 V13 H17 V19 H15 V15 H9 V19 Z",
    },
    history: {
      native: "M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20zM12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16zM11 7h2v4.59l3.2 3.2-1.41 1.41L11 12.41z",
      og: "M2 6 L6 2 H18 L22 6 V18 L18 22 H6 L2 18 Z M5 8 L8 5 H16 L19 8 V16 L16 19 H8 L5 16 Z M11 7 H13 V11 H16 V13 H11 Z",
    },
  };

  const SHARE_DOMAINS = [
    "x.com",
    "twitter.com",
    "fxtwitter.com",
    "fixupx.com",
    "vxtwitter.com",
    "fixvx.com",
  ];

  // DO NOT "update" these to match X's current bundle while keeping the
  // queryId below. Every persisted queryId carries its OWN feature schema —
  // that is why this list works despite containing flags X no longer sends
  // and omitting several it now requires: those belong to a NEWER queryId.
  // Unknown extra flags are ignored; only MISSING required ones error. Change
  // the queryId and this list together, or neither. (X does not retire old
  // queryIds — yt-dlp has shipped the same one for ~2.7 years.)
  const API_FEATURES = {
    articles_preview_enabled: true,
    c9s_tweet_anatomy_moderator_badge_enabled: true,
    communities_web_enable_tweet_community_results_fetch: false,
    creator_subscriptions_quote_tweet_preview_enabled: false,
    creator_subscriptions_tweet_preview_api_enabled: false,
    freedom_of_speech_not_reach_fetch_enabled: true,
    graphql_is_translatable_rweb_tweet_is_translatable_enabled: true,
    longform_notetweets_consumption_enabled: false,
    longform_notetweets_inline_media_enabled: true,
    longform_notetweets_rich_text_read_enabled: false,
    premium_content_api_read_enabled: false,
    profile_label_improvements_pcf_label_in_post_enabled: true,
    responsive_web_edit_tweet_api_enabled: false,
    responsive_web_enhance_cards_enabled: false,
    responsive_web_graphql_exclude_directive_enabled: false,
    responsive_web_graphql_skip_user_profile_image_extensions_enabled: false,
    responsive_web_graphql_timeline_navigation_enabled: false,
    responsive_web_grok_analysis_button_from_backend: false,
    responsive_web_grok_analyze_button_fetch_trends_enabled: false,
    responsive_web_grok_analyze_post_followups_enabled: false,
    responsive_web_grok_image_annotation_enabled: false,
    responsive_web_grok_share_attachment_enabled: false,
    responsive_web_grok_show_grok_translated_post: false,
    responsive_web_jetfuel_frame: false,
    responsive_web_media_download_video_enabled: false,
    responsive_web_twitter_article_tweet_consumption_enabled: true,
    rweb_tipjar_consumption_enabled: true,
    rweb_video_screen_enabled: false,
    standardized_nudges_misinfo: true,
    tweet_awards_web_tipping_enabled: false,
    tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled: true,
    tweetypie_unmention_optimization_enabled: false,
    verified_phone_label_enabled: false,
    view_counts_everywhere_api_enabled: true,
  };

  const API_FEATURES_ENCODED = encodeURIComponent(JSON.stringify(API_FEATURES));

  // X's public web bearer — the same value every maintained client uses
  const BEARER = "Bearer AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA";

  // Plural sibling of TweetResultByRestId: same feature schema, returns an
  // array of identically-shaped results. Used only to pre-warm the cache for
  // batch runs; a failure here just falls back to per-tweet fetches
  const BATCH_QUERY_ID = "Tbh_EBpWw_VUFu5tMYAuNQ";

  const API_VARS = {
    tweetId: "",
    with_rux_injections: false,
    includePromotedContent: true,
    withCommunity: true,
    withQuickPromoteEligibilityTweetFields: true,
    withBirdwatchNotes: true,
    withVoice: true,
    withV2Timeline: true,
  };

  const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

  // Pre-compiled regex patterns (avoid re-creation per call)
  const RE_STATUS_PARAMS = /[/?#]/;
  const RE_MEDIA_INDEX = /\/(?:photo|video)\/(\d+)/;
  const RE_HOSTNAME = /^[a-z0-9.-]+$/i;
  const RE_INVALID_CHARS_PAT = /([\\/|<>*?:"\u200b-\u200d\u2060\ufeff]|🔞)/g;
  const RE_RGB = /\d+/g;
  const RE_FILENAME_INVALID = /[\\/|<>*?:"]/g;
  const RE_FILE_EXT_TAG = /\.?\{file-ext\}/;
  const RE_TEMPLATE_TAG = /\{([^{}:]+)(?::([^{}]+))?\}/g;
  const RE_NEWLINE = /[\r\n]+/g;
  // How long a media transfer may go without receiving a byte, and how long
  // the finished file may take to be handed over once the last byte is in
  const FETCH_IDLE_MS = 60000;
  const FETCH_DONE_MS = 10 * 60000;
  const RE_TCO_URL = /\s*https:\/\/t\.co\/\w+/g;
  const RE_DATE_TOKENS = /(YY(YY)?|MMM?|DD|hh|mm|ss|h2|ap)/g;
  const RE_URL_SPLIT = /[:?]/;
  const RE_FILE_EXT_SUFFIX = /\.[^/.]+$/;
  const RE_DIGITS_ONLY = /^\d+$/;
  const RE_STATUS_PATH = /\/status\/(\d+)/;
  const RE_PERMALINK = /\/status\/\d+\/?$/;
  const RE_VIEWER_PATH = /\/status\/\d+\/(?:photo|video)\/\d+/;

  const WHATS_NEW = [
    "Themes: Settings → Appearance now has a Theme list. Standard (X's own look) stays the default; OG is joined by OG Revamped (dark glass), GitS inspired (blue and green) and ZPWR (pink and cyan neon).",
    "OG theme: the pixel icons are redrawn as outlines.",
    "Themes: hovering a button no longer hides whether it is done or failed, and only OG moves its buttons on hover.",
  ];

  // ==========================================
  // State Variables
  // ==========================================
  let lang, host;
  let historyCache = new Set();
  // Metadata captured at download time, keyed by tweet ID — makes the history
  // viewer/export work without API fetches and survive deleted tweets
  let historyMeta = {};
  // Ids whose snapshot changed here since the last write (the backfill saves
  // every ten): a write from another tab must not take them away
  const unsavedMetaIds = new Set();
  // While "Download All Visible Media" runs, history writes are HELD and go
  // out together every few seconds instead of once per file: each write
  // serialises the whole history, then the whole snapshot store, and makes
  // every other tab rebuild its sets. saveHolds counts the batches running,
  // held* say which store is waiting
  let saveHolds = 0;
  let heldHistory = false;
  let heldMeta = false;
  const SAVE_FLUSH_MS = 10000;
  // The quoted-ID map keeps this many of its newest mappings
  const QUOTED_MAP_MAX = 5000;
  let shareEnabled = false;
  // The drop-to-open button (setting `drop_to_open`, see ensureDropButton):
  // the setting, the one wrapper a page ever makes (kept while off, so
  // turning it on again reuses it), the drawer it is placed against and the
  // observer that keeps its gap in step with that drawer's, whether the
  // stack's changed shape was already reported, whether the window
  // listeners are in, whether a lookup is running, and the timer that puts
  // a message away again
  let dropEnabled = false;
  let dropRef = null;
  let dropAnchor = null;
  let dropGapObserver = null;
  let dropShapeWarned = false;
  let dropWired = false;
  let dropBusy = false;
  let dropTimer = 0;
  // Keyboard shortcuts (setting `keyboard_shortcuts`, off by default): while
  // keysEnabled is on the download buttons carry their chord in their
  // tooltip. keyHintsEnabled (`keyboard_hints`, on by default) is whether the
  // keys are also drawn on them. Both are loaded at startup and kept in step
  // by Settings and by another tab's change
  let keysEnabled = false;
  let keyHintsEnabled = true;
  // Set when the API answers 429 — opportunistic fetches (history previews)
  // stand down until it passes instead of retrying into the same wall
  let apiCooldownUntil = 0;
  // A 429: stand down until X's own reset time, not a guessed interval
  // (clamped: a bad header must not park the viewer for hours). Call it after
  // readRateLimit has read that response's headers
  function noteRateLimited() {
    const now = Date.now();
    apiCooldownUntil = Math.min(
      rateLimit.reset > now ? rateLimit.reset : now + 60000,
      now + 15 * 60000,
    );
  }
  // X reports its budget on every API response. Requests are same-origin, so
  // these headers are readable without any CORS exposure — they let the
  // cooldown end exactly when the window resets instead of on a guess, and
  // let a batch warn before it runs out mid-run
  const rateLimit = { limit: null, remaining: null, reset: 0 };
  const readRateLimit = (headers) => {
    try {
      const num = (name) => {
        const raw = headers.get(name);
        if (raw === null) return null;
        const value = Number(raw);
        return Number.isFinite(value) ? value : null;
      };
      const limit = num("x-rate-limit-limit");
      const remaining = num("x-rate-limit-remaining");
      const reset = num("x-rate-limit-reset");
      if (limit !== null) rateLimit.limit = limit;
      if (remaining !== null) rateLimit.remaining = remaining;
      if (reset !== null) rateLimit.reset = reset * 1000; // seconds → ms
    } catch { /* headers unreadable — callers fall back to defaults */ }
  };
  const rateLimitResetText = () => {
    const ms = rateLimit.reset - Date.now();
    if (!(ms > 0)) return "shortly";
    const minutes = Math.ceil(ms / 60000);
    return minutes > 1 ? `in about ${minutes} minutes` : "in under a minute";
  };
  // Outer→quoted tweet ID mappings learned from API responses. Quoted-video
  // overlay buttons have no DOM-visible status ID, so this map is the only way
  // they can show downloaded state on later renders without an API call
  let quotedIdMap = {};
  // Session cache of TweetResultByRestId responses, keyed by status ID —
  // holds in-flight promises so parallel callers share one request
  const jsonCache = new Map();

  // ==========================================
  // Helper Functions (Private)
  // ==========================================

  // Safely extract tweet ID from URL, handling params like ?newtwitter=true
  const getId = (url) => url.split("/status/").pop().split(RE_STATUS_PARAMS)[0];

  // Extract index from URL, handling params
  const getIndex = (url) => {
    const match = url.match(RE_MEDIA_INDEX);
    return match?.[1] ?? "1";
  };

  // Sanitize string for markdown/filenames
  const cleanText = (str) =>
    str.replace(
      RE_INVALID_CHARS_PAT,
      (c) => INVALID_CHARS[c] || "",
    );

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

  // The value of a date tag ({date-time}, {date-time-local}) for
  // fillTemplate: `date` rendered in the format written on that tag, or the
  // default. The format lands in the file name verbatim, so the characters a
  // file name can't hold are swapped here
  function dateTag(date, local) {
    return (format) => formatDate(
      date,
      format
        ? format.replace(RE_FILENAME_INVALID, (c) => INVALID_CHARS[c] || "")
        : "YYYYMMDD-hhmmss",
      local,
    );
  }

  // Fills a filename template's {tag} / {tag:format} placeholders from
  // `info`. A function value renders itself from the tag's own format, so two
  // date tags in one template each get theirs (the first format used to be
  // applied to all of them). ?? (not ||) so empty-string values — e.g.
  // {full-text} on media-only tweets — are substituted instead of leaving the
  // literal tag in the name
  function fillTemplate(template, info) {
    return template.replace(RE_TEMPLATE_TAG, (match, name, format) => {
      const value = info[name];
      return typeof value === "function" ? value(format) : value ?? match;
    });
  }

  // The settings dialog's preview: `template` filled for a stand-in tweet
  // through the same fillTemplate/dateTag a download uses, so a date format
  // previews exactly as it will be saved, {date-time-local} in the user's
  // own time zone
  function previewFilename(template) {
    const posted = Date.UTC(2023, 11, 31, 23, 59, 59);
    return fillTemplate(template.replace(RE_FILE_EXT_TAG, ""), {
      "user-name": "KanashiiWolf",
      "user-id": "kanashiiwolf",
      "status-id": "1234567890987654321",
      "date-time": dateTag(posted, false),
      "date-time-local": dateTag(posted, true),
      "full-text": "Hello world",
      "file-type": "photo",
      "file-name": "E8x...jpg",
    }) + ".jpg";
  }

  // X's display mode, read off the body background. Lights out is pure
  // black and Dim is X's navy (rgb(21, 32, 43)); the default theme borrows
  // X's own per-mode palette, so the two dark modes have to be told apart.
  // Dim is recognised by its blue cast rather than an exact triple, so a
  // re-tuned navy still takes Dim's softer greys. Returns the flags the
  // theme CSS keys on (body.tmd-dark / body.tmd-dim)
  const themeClasses = (backgroundColor) => {
    const rgb = (backgroundColor || "").match(RE_RGB);
    const dark =
      !!rgb && 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] < 128;
    const dim = dark && rgb[2] - rgb[0] > 10;
    return { dark, dim };
  };
  const updateTheme = () => {
    const { dark, dim } = themeClasses(
      getComputedStyle(document.body).backgroundColor,
    );
    document.body.classList.toggle("tmd-dark", dark);
    document.body.classList.toggle("tmd-dim", dim);
  };

  // Script theme (setting `theme`), as [value, name in Settings]: "native"
  // follows X's own look and is the default; "og" is the original cyberpunk
  // theme; "ogr" is OG redrawn as dark glass with thin cyan lines; "gits" is
  // that in blue and green, after Ghost in the Shell (1995); "zpwr" is pink and
  // cyan neon with a pulsing frame. Both icon sets ship in
  // every button and the whole stylesheet reads body.tmd-og, which every
  // theme but the native one sets (the pixel icons, the monospace capitals);
  // a theme after OG adds a class of its own (tmd-ogr, which GitS inspired also sets beside its
  // tmd-gits; tmd-zpwr) whose rules sit on
  // top of OG's. So this is a class flip — no rescan, no rebuild. A value
  // that is no theme (a newer version's, in another tab) is the native one
  const THEMES = [
    ["native", "Standard (X's own look)"],
    ["og", "OG (neon pixel art)"],
    ["ogr", "OG Revamped (dark glass)"],
    ["gits", "GitS inspired (blue and green)"],
    ["zpwr", "ZPWR (pink and cyan neon)"],
  ];
  const applyTheme = (name) => {
    const theme = THEMES.some(([value]) => value === name) ? name : "native";
    document.body.classList.toggle("tmd-og", theme !== "native");
    document.body.classList.toggle("tmd-ogr", theme === "ogr" || theme === "gits");
    document.body.classList.toggle("tmd-gits", theme === "gits");
    document.body.classList.toggle("tmd-zpwr", theme === "zpwr");
  };

  // DOM element builder (unified from settings/viewHistory/showWhatsNew).
  // Content is assigned via textContent so dynamic values (history IDs, API
  // data) can never inject markup; the few callers that need HTML set
  // innerHTML themselves with script-owned literals.
  const createElement = (parent, tagName, content, className) => {
    const el = document.createElement(tagName);
    if (content !== undefined) {
      if (tagName === "input") {
        if (content === "checkbox") el.type = "checkbox";
        else el.value = content;
      } else if (tagName === "textarea") {
        el.value = content;
      } else {
        el.textContent = content;
      }
    }
    if (className) el.className = className;
    parent.appendChild(el);
    return el;
  };

  // Creates a modal overlay with escape + mousedown/mouseup to close.
  // onClose (optional) fires whenever the overlay is dismissed.
  let activeOverlay = null;
  // True while createModalOverlay hands the focus back to what had it before
  // the modal opened. The keyboard shortcuts' focus listener reads it: a
  // focus handed back is no new pick, so the element keeps what it was,
  // picked with the keyboard or the mouse
  let keyFocusRestoring = false;
  const createModalOverlay = (onClose) => {
    // Dismiss any existing modal before opening a new one
    if (activeOverlay) activeOverlay();
    // Whatever had focus before the modal opened gets it back on close, so
    // keyboard users aren't dumped at the top of the page
    const previousFocus = document.activeElement;
    const overlay = createElement(document.body, "div", "", "tmd-overlay");
    const onEscape = (e) => {
      if (e.key === "Escape") removeOverlay();
    };
    const removeOverlay = () => {
      overlay.remove();
      document.removeEventListener("keydown", onEscape);
      activeOverlay = null;
      if (previousFocus?.isConnected && typeof previousFocus.focus === "function") {
        // Without scrolling: it may be a post scrolled out of sight since
        // (picked with j, then scrolled past with the mouse), and the page
        // stays where the user is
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
    activeOverlay = removeOverlay;
    document.addEventListener("keydown", onEscape);
    let isOverlayClick;
    overlay.onmousedown = (e) => {
      isOverlayClick = e.target === overlay;
    };
    overlay.onmouseup = (e) => {
      if (isOverlayClick && e.target === overlay) removeOverlay();
    };
    return { overlay, removeOverlay };
  };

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

  // Closes X's More menu the way an outside click does: the menu's preceding
  // siblings in its layer are the click-away masks. Escape is the fallback
  // when the clicks don't take. Called BEFORE one of the script's modals
  // opens — the menu's layer traps focus, and the modal's own Escape handler
  // must not be listening yet
  const closeMoreMenu = (menu) => {
    if (!menu) return;
    for (let mask = menu.previousElementSibling; mask; mask = mask.previousElementSibling) {
      mask.click();
    }
    // The new web client's menu has no mask before it: the Escape goes to the
    // menu itself and bubbles to the document from there
    if (menu.isConnected) {
      (menu.dataset?.slot ? menu : document).dispatchEvent(new KeyboardEvent("keydown", {
        key: "Escape", code: "Escape", keyCode: 27, which: 27, bubbles: true,
      }));
    }
  };

  // Checks if a status/media has been downloaded
  const isDownloaded = (statusId, imgUid) => {
    if (imgUid) return historyCache.has(imgUid) || historyCache.has(statusId);
    return historyCache.has(statusId);
  };

  // Records an outer→quoted ID mapping. The write is debounced because
  // scrolling a feed resolves many quote boxes in quick succession, and each
  // write persists the whole map (the cross-tab listener keeps tabs in sync)
  let quotedMapSaveTimer = null;
  const recordQuotedId = (outerId, quotedId) => {
    if (!outerId || !quotedId || outerId === quotedId) return;
    if (quotedIdMap[outerId] === quotedId) return;
    quotedIdMap[outerId] = quotedId;
    clearTimeout(quotedMapSaveTimer);
    quotedMapSaveTimer = setTimeout(() => {
      trimQuotedMap();
      GM_setValue("quoted_id_map", quotedIdMap);
    }, 1000);
  };
  // Every quoted video scrolled past adds a mapping and nothing ever removed
  // one, so the map (written whole, and merged by every other tab) only grew.
  // Keys are status IDs, far too large to be array indices, so an object
  // lists them in insertion order: the first ones are the oldest. A mapping
  // that is dropped costs nothing but being read off the page again
  const trimQuotedMap = () => {
    const keys = Object.keys(quotedIdMap);
    for (let i = 0; i < keys.length - QUOTED_MAP_MAX; i++) delete quotedIdMap[keys[i]];
  };

  // Quote boxes are rendered without a permalink, so the markup alone can't
  // say which tweet is quoted — but the view layer leaves the data that
  // produced the box attached to the element. Walking up from the quote box,
  // the nearest tweet object is the quoted one; reaching the outer tweet
  // first, its own quoted_status_permalink names the target. Read-only, and
  // any structural change just yields null so download-time resolution
  // (which has always worked) takes over
  let fiberReadWarned = false;
  const readQuotedId = (quoteBox, outerStatusId) => {
    try {
      // Firefox shows userscripts a filtered view of DOM nodes that hides
      // properties the page set on them — and the render data lives in one.
      // wrappedJSObject waives that filter FOR READING (Chromium has no
      // wrapper, so the node is used as-is); nothing is written either way
      const el = quoteBox.wrappedJSObject || quoteBox;
      const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$"));
      if (!key) {
        if (!fiberReadWarned) {
          fiberReadWarned = true;
          console.debug(
            "TMD: quoted-tweet IDs unavailable from page data — falling back to download-time resolution",
          );
        }
        return null;
      }
      let node = el[key];
      for (let up = 0; node && up < 20; up++, node = node.return) {
        const tweet = node.memoizedProps?.tweet;
        const id = tweet?.id_str;
        if (typeof id !== "string" || !RE_DIGITS_ONLY.test(id)) continue;
        if (id !== outerStatusId) return id;
        const permalink = tweet.quoted_status_permalink?.expanded;
        const match = typeof permalink === "string" && permalink.match(RE_STATUS_PATH);
        return match ? match[1] : null;
      }
    } catch { /* view internals changed — caller falls back */ }
    return null;
  };

  // X is migrating User objects off `legacy` — timeline payloads already lack
  // it (name/screen_name moved into the user's `core`, avatar into `avatar`)
  // while TweetResultByRestId still returns it. Synthesize the legacy fields
  // the pipeline reads so both shapes work
  const normalizeUser = (userResult) => {
    if (!userResult || userResult.legacy?.screen_name) return;
    const core = userResult.core;
    if (!core?.screen_name) return;
    userResult.legacy = {
      ...userResult.legacy,
      screen_name: core.screen_name,
      name: core.name,
      profile_image_url_https: userResult.avatar?.image_url,
    };
  };
  // Long posts keep only a truncated preview in legacy.full_text — the full
  // text lives in note_tweet. Graft it so filenames, history snapshots,
  // backfill, export, and search all see the whole text. The note's own link
  // entities come along as legacy.note_urls: legacy.entities only covers the
  // preview, so a t.co link past the cut can't be expanded without them
  // (tweetPostText reads both)
  const graftNoteText = (container) => {
    const note = container?.note_tweet?.note_tweet_results?.result;
    const leg = container?.legacy;
    if (typeof note?.text === "string" && note.text && leg) {
      leg.full_text = note.text;
      if (Array.isArray(note.entity_set?.urls)) leg.note_urls = note.entity_set.urls;
    }
  };
  const normalizeTweet = (tweet) => {
    if (!tweet) return tweet;
    normalizeUser(tweet.core?.user_results?.result);
    graftNoteText(tweet);
    const quoted = tweet.quoted_status_result?.result;
    if (quoted) {
      const q = quoted.tweet || quoted;
      normalizeUser(q.core?.user_results?.result);
      graftNoteText(q);
    }
    return tweet;
  };

  // Insert into the bounded session cache
  const cacheJson = (statusId, promise) => {
    jsonCache.set(statusId, promise);
    // Map iterates in insertion order, so evict the oldest
    if (jsonCache.size > 200) {
      jsonCache.delete(jsonCache.keys().next().value);
    }
  };

  // A video's thumbnail inside a quote box (see mediaElements)
  const QUOTED_THUMB_SELECTOR = 'div[role="link"] img[src*="_video_thumb/"]';

  // Whether a div[role="link"] is a quote box: one inside a post's article.
  // X's new web client also wraps each whole post in one, outside its article
  const isQuoteBox = (box) => !!box?.parentElement?.closest("article");

  // The post an element belongs to: its outermost article. X's new web client
  // nests them, a quote's article inside the post's and a repost's post inside
  // the article that carries the "reposted" line. Its posts also take the
  // focus (Tab, j/k) on the element that wraps the article, which no article
  // is around: a div[role="link"] (as captured 2026-10-27) or
  // div[role="article"] (2026-12-19) outside every article that holds one as
  // its own child is that post's wrapper (only those: any other parent of an
  // article, a list or the body, is no post)
  const outerArticle = (el) => {
    let article = el?.closest?.("article") ?? null;
    if (!article && el?.matches?.('div[role="link"], div[role="article"]')) article = el.querySelector(":scope > article");
    for (let up = article?.parentElement?.closest("article"); up; up = up.parentElement?.closest("article")) {
      article = up;
    }
    return article;
  };

  // Finds the status link of an article, preferring the timestamp link so text
  // URLs (e.g. quoted-tweet links in the body) aren't matched. X's new web
  // client has no <time>: there it is the post's own bare permalink outside
  // any quote box (a focal post puts its timestamp below its quote), else the
  // first status link outside a quote box
  const getStatusLink = (article) => {
    const timeEl = article.querySelector('a[href*="/status/"] time');
    if (timeEl) return timeEl.closest("a");
    let first = null;
    for (const link of article.querySelectorAll('a[href*="/status/"]')) {
      const box = link.closest('div[role="link"]');
      if (box && article.contains(box) && box !== article) continue;
      if (RE_PERMALINK.test(link.getAttribute("href") || "")) return link;
      first ??= link;
    }
    return first ?? article.querySelector('a[href*="/status/"]');
  };

  // The post a video-viewer card's rail belongs to (see addButtonToImmersive):
  // the id in its View count link, else in its reply link's in_reply_to
  const immersiveStatusId = (rail) => {
    const link = rail.querySelector('a[href*="/status/"]');
    const id = link ? getId(link.href) : "";
    if (RE_DIGITS_ONLY.test(id)) return id;
    const reply = rail.querySelector('a[href*="in_reply_to="]');
    const m = reply && /[?&]in_reply_to=(\d+)/.exec(reply.getAttribute("href") || "");
    return m ? m[1] : null;
  };

  // The photo links and videos of an article that get an overlay button, in
  // page order. A video is the old client's videoComponent; X's new web
  // client gives its videos no test id, so there it is the element that
  // holds the <video> (and its controls)
  // A quoted video may be drawn as its thumbnail alone (the new client's
  // small quote card, captured 2026-12-19: no <video> and no link of its
  // own): there it is the element that holds the thumbnail
  const mediaElements = (article) => {
    const out = [];
    // (the old client, told by its test ids, is left as it was)
    const thumbs = !article.querySelector("[data-testid]");
    for (const el of article.querySelectorAll('a[href*="/photo/"], div[data-testid="videoComponent"], video, ' + QUOTED_THUMB_SELECTOR)) {
      if (el.tagName === "IMG") {
        const box = thumbs ? el.closest('div[role="link"]') : null;
        if (!isQuoteBox(box) || !article.contains(box) || !el.parentElement) continue;
        if (el.closest('div[data-testid="videoComponent"], a[href*="/photo/"]') || box.querySelector("video")) continue;
        out.push(el.parentElement);
      } else if (el.tagName !== "VIDEO") out.push(el);
      else if (!el.closest('div[data-testid="videoComponent"]') && el.parentElement) out.push(el.parentElement);
    }
    return out;
  };

  // The action bar a post's main button goes in, as { bar, slot } (the button
  // is appended to slot, looked for in bar), or null. X's new web client marks
  // each engagement control with data-engagement-action: the bar is the row
  // the like control sits in, and the slot the group that holds Share, so the
  // button sits beside it. The old client's bar is its last div[role=group]
  // (which in the new client is a video's seek slider, so it is tried last)
  const findActionBar = (article) => {
    const like = article.querySelector('[data-engagement-action="like"]');
    // Should the marks sit in a bar that is a div[role="group"] (the bar of
    // 2026-12-19, were it to carry them, on its cells or on their buttons),
    // that group is the bar and the button ends it
    const likeGroup = like?.closest('div[role="group"]');
    if (likeGroup && article.contains(likeGroup) && !likeGroup.querySelector("video")) {
      return { bar: likeGroup, slot: likeGroup };
    }
    if (like?.parentElement) {
      const bar = like.parentElement;
      const share = bar.querySelector('[data-engagement-action="share"]');
      const slot = share && share.parentElement !== bar && bar.contains(share.parentElement) ? share.parentElement : bar;
      return { bar, slot };
    }
    // The new client as captured 2026-12-19 (no data-testid in the post): the
    // bar is a div[role="group"] again, and so is each video player, which
    // comes first. The bar is the last group that holds no video, sits in no
    // other group (a player's seek slider does) and in no quote box
    if (!article.querySelector("[data-testid]")) {
      let bar = null;
      for (const group of article.querySelectorAll('div[role="group"]')) {
        if (group.querySelector("video") || group.parentElement?.closest('div[role="group"]')) continue;
        if (isQuoteBox(group.closest('div[role="link"]'))) continue;
        bar = group;
      }
      if (bar) return { bar, slot: bar };
    }
    const group = article.querySelector('div[role="group"]:last-of-type');
    return group ? { bar: group, slot: group } : null;
  };

  // Like-on-download. X toggles the control's data-testid between "like" and
  // "unlike", so the state is language-independent. Click ONLY the positive
  // "like" control — it is a toggle, so a blind click on an already-liked
  // tweet would un-like it. Returns "liked" | "already" | "missing"
  const likeTweetInDom = (article) => {
    if (!article) return "missing";
    // X's new web client: the like control is a button whose aria-pressed is
    // the state, inside the bar cell marked data-engagement-action="like"
    const cell = article.querySelector('[data-engagement-action="like"]');
    if (cell) {
      const btn = cell.matches("button") ? cell : cell.querySelector("button");
      const pressed = btn?.getAttribute("aria-pressed");
      if (pressed === "true") return "already";
      if (pressed !== "false") return "missing";
      btn.click();
      return "liked";
    }
    if (article.querySelector('[data-testid="unlike"]')) return "already";
    const likeBtn = article.querySelector('[data-testid="like"]');
    if (!likeBtn) return "missing";
    likeBtn.click();
    return "liked";
  };

  // The article whose action bar belongs to `statusId`: the button's own
  // article when its permalink matches (the common case), else any article on
  // the page that does. A quoted-tweet download therefore resolves to null
  // unless the quoted tweet is on screen as its own article — the OUTER tweet
  // is never liked in its place — and media-tab grid buttons (no article at
  // all) resolve by id alone
  // (X's new web client nests a quote's article in the post's: only whole
  // posts count, as a quote's article has no like control)
  const findArticleFor = (statusId, btn) => {
    const idOf = (article) => {
      const link = getStatusLink(article);
      return link ? getId(link.href) : null;
    };
    const own = btn ? outerArticle(btn) : null;
    if (own && idOf(own) === statusId) return own;
    for (const article of document.querySelectorAll("article")) {
      if (article !== own && !article.parentElement?.closest("article") && idOf(article) === statusId) return article;
    }
    return null;
  };

  // Runs after a SUCCESSFUL download when like_on_download is on. Goes through
  // the page's own control rather than the FavoriteTweet mutation: X's write
  // endpoints are gated on x-client-transaction-id (a 404 without it — see
  // _fetchJsonUncached), and clicking the native button makes X's own code
  // sign the request. Best-effort: a tweet that has scrolled out of the DOM
  // by the time its download lands is simply not liked
  const likeAfterDownload = (statusId, btn) => {
    try {
      likeTweetInDom(findArticleFor(statusId, btn));
    } catch (e) {
      console.warn("TMD: like after download failed:", e);
    }
  };

  // ==========================================
  // GIF Encoder (self-contained GIF89a writer)
  // Verified by roundtrip tests against the omggif decoder.
  // ==========================================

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
  let downloadChain = Promise.resolve();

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
      "TMD: this GIF is longer than 60 seconds, which is too long to convert.\n\n"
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
        // The decoder grows its code size when its table reaches 1<<codeSize;
        // mirror that so emitted codes stay in sync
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

  // LZW minimum code size for a palette (shared by encodeGif and callers that
  // precompute frame LZW data)
  function gifMinCodeSize(palette) {
    let bits = 1;
    while ((1 << bits) < palette.length) bits++;
    return Math.max(2, bits);
  }

  // Extracts each video frame's presentation timestamp (seconds) from an MP4's
  // stts/ctts boxes — exact, deterministic, no playback involved.
  // Returns null when the structure can't be parsed.
  function parseMp4FrameTimes(buffer) {
    try {
      // Copy into a locally-owned buffer first (see extractWebpFramePayload) —
      // GM_xmlhttpRequest buffers can be page-compartment objects in Firefox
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
        if (!hdlr || boxType(hdlr.start + 8) !== "vide") continue; // not the video track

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

        // stts: decode timestamps from run-length (count, delta) entries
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
          if (times.length > 100000) return null; // corrupt/absurd
        }
        if (times.length === 0) return null;

        // ctts: composition (presentation) offsets on top of decode times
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

        // Normalize to start at 0 and convert to seconds
        const t0 = times[0];
        return times.map((v) => (v - t0) / timescale);
      }
      return null;
    } catch {
      return null;
    }
  }

  // ==========================================
  // Image Stitching (combine multi-photo posts)
  // ==========================================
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

  // Which combine direction the dialog should lead with, from the API's
  // original dimensions: tiles sharing a height were cut from a wide image
  // (side by side), tiles sharing a width from a tall one (stacked). Equal on
  // both axes, irregular, or unknown sizes fall back to side by side — the
  // panorama case. "Sharing" tolerates 2%: both sites re-encode uploads, and
  // tiles cut by hand are often a pixel or two off.
  function combineLayoutHint(dims) {
    const equal = (key) => {
      const values = (dims || []).map((d) => d?.[key]);
      if (values.length < 2 || values.some((v) => !(v > 0))) return false;
      const max = Math.max(...values);
      const min = Math.min(...values);
      return (max - min) / max <= 0.02;
    };
    return !equal("height") && equal("width") ? "column" : "row";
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

  // ==========================================
  // Post info inside downloaded files
  // ==========================================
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

  // A tweet's text as the post reads it, for a file's Comments: `full_text`
  // (a long post's is already the whole note, see graftNoteText) with the
  // three HTML entities X escapes (&lt; &gt; &amp;) turned back into
  // characters, the ampersand last so "&amp;lt;" reads as the text "&lt;",
  // then each t.co link written out as the address it stands for and the
  // tweet's own media link taken out together with the whitespace before
  // it. Decoding comes first because X does not escape the addresses, so
  // one that really contains "&amp;" is kept as it is (a t.co link holds
  // no &, < or >, so decoding cannot change one). The links
  // come from `entities.urls`, plus `note_urls` for a long post (the
  // entities cover only its preview); the media link from
  // `extended_entities.media`, else `entities.media`. A link with no
  // expanded address stays as X wrote it. Anything missing or oddly shaped
  // is skipped; no text gives "". The addresses go in as typed (split and
  // join, never a replacement string, where "$&" would mean something).
  function tweetPostText(tweet) {
    const list = (value) => (Array.isArray(value) ? value : []);
    let text = typeof tweet?.full_text === "string" ? tweet.full_text : "";
    text = text.split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&");
    const extended = list(tweet?.extended_entities?.media);
    for (const item of extended.length ? extended : list(tweet?.entities?.media)) {
      const link = item?.url;
      if (typeof link !== "string" || !link) continue;
      let at = text.indexOf(link);
      while (at !== -1) {
        let from = at;
        while (from > 0 && /\s/.test(text[from - 1])) from--;
        text = text.slice(0, from) + text.slice(at + link.length);
        at = text.indexOf(link, from);
      }
    }
    for (const entity of [...list(tweet?.entities?.urls), ...list(tweet?.note_urls)]) {
      const link = entity?.url;
      const target = entity?.expanded_url;
      if (typeof link === "string" && link && typeof target === "string" && target) {
        text = text.split(link).join(target);
      }
    }
    return text.trim();
  }

  // What a tweet puts into the files it saves when `embed_metadata` is on
  // (X only, so it lives outside the helpers shared with Bluesky), composed
  // by fileMetaFields from the user's stored `fields`: the screen name,
  // `downloadId` as the post ID, the tweet's time, its text (tweetPostText)
  // and `alts`, the alt text of each image going into the file, in the order
  // they appear in it ("" for one without). `downloadId` is the id the media
  // actually came from, which is the quoted tweet's when that was chosen.
  // The time is the tweet's own `created_at`; failing that, the time baked
  // into the id (the top bits of a snowflake id count milliseconds since
  // X's own epoch, 2010-11-04). A field that cannot be worked out is "",
  // which tagMediaBlob leaves unwritten.
  function tweetFileMeta(tweet, user, downloadId, fields, alts) {
    const id = String(downloadId || "");
    let ms = Date.parse(tweet?.created_at);
    if (Number.isNaN(ms) && /^\d+$/.test(id)) {
      ms = Number((BigInt(id) >> 22n) + 1288834974657n);
    }
    return fileMetaFields({
      username: user?.screen_name || "",
      postId: id,
      postedMs: Number.isFinite(ms) ? ms : null,
      text: tweetPostText(tweet),
      alts,
    }, fields);
  }

  // The six dropdowns Settings shows under "Write post info into each file":
  // for each item of post info, which Windows property it goes into (Off,
  // Authors, Title, Comments). `fields` is the stored `embed_metadata_fields`
  // (see fileMetaDefaultFields); a row whose value is missing or unknown
  // shows its default, as does every row when `fields` is not an object.
  // `onChange(key, value)` runs when the user picks something. Returns the
  // panel unattached and not hidden, a labelled group with the id
  // "tmd-meta-fields": the caller places it, decides when it shows and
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
    const panel = document.createElement("div");
    panel.className = "tmd-meta-fields";
    panel.id = "tmd-meta-fields";
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", "Which file property each item goes into");
    for (const [key, text] of rows) {
      // The same label + dropdown row as "GIF downloads"
      const label = createElement(panel, "label", text, "tmd-label tmd-label-select");
      const select = createElement(label, "select", "", "tmd-select");
      for (const [value, name] of choices) {
        createElement(select, "option", name).value = value;
      }
      const stored = fields && typeof fields === "object" ? fields[key] : undefined;
      select.value = choices.some(([value]) => value === stored) ? stored : defaults[key];
      select.onchange = () => onChange(key, select.value);
    }
    return panel;
  }

  // What Settings shows under "Download with keyboard shortcuts": a table of
  // the keys (rows: this post, the quoted post; columns: all its media, one
  // item), a line on how to be asked which post, and the "Show the keys on
  // the buttons" box (`keyboard_hints`; `hintsOn` is its stored value, which
  // the caller reads: the box writes it and applies it here, setting
  // keyHintsEnabled and then calling applyShortcutSetting()). An X post holds
  // up to twenty photos and the digits reach the first ten (1 .. 9, then 0),
  // as shortcutButtons numbers them; the rest download by click. Returns
  // the panel unattached and not hidden, a labelled group with the id
  // "tmd-key-panel": the caller places it, decides when it shows and points
  // the checkbox's aria-controls at it. The keys are script-owned literal
  // markup, so they are set as HTML; the keycaps (kbd) are drawn whatever the
  // hints setting is, since they document the keys
  function keyShortcutsPanel(hintsOn) {
    const panel = document.createElement("div");
    panel.className = "tmd-key-panel";
    panel.id = "tmd-key-panel";
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", "Keyboard shortcut options");
    // Each chord is one group the stylesheet keeps on one line: a line may
    // break between groups, never inside one
    const group = (keys) => `<span class="tmd-key-group">${keys}</span>`;
    const table = createElement(panel, "table", "", "tmd-key-table");
    table.innerHTML = "<thead><tr><td></td><th scope=\"col\">All media</th><th scope=\"col\">One item</th></tr></thead>"
      + "<tbody>"
      + `<tr><th scope="row">This post</th><td>${group("<kbd>d</kbd> <kbd>d</kbd>")}</td><td>${group("<kbd>d</kbd> <kbd>1</kbd>…<kbd>0</kbd>")}</td></tr>`
      + `<tr><th scope="row">Quoted post</th><td>${group("<kbd>Shift</kbd>+<kbd>D</kbd> <kbd>d</kbd>")}</td><td>${group("<kbd>Shift</kbd>+<kbd>D</kbd> <kbd>1</kbd>…<kbd>0</kbd>")}</td></tr>`
      + "</tbody>";
    const note = createElement(panel, "p", "", "tmd-key-note");
    note.innerHTML = `To be asked which post when both have media, press ${group("<kbd>d</kbd>")} ${group("<kbd>Shift</kbd>+<kbd>D</kbd>.")}`;
    const hintsLabel = createElement(panel, "label", "Show the keys on the buttons", "tmd-label");
    const hintsInput = createElement(hintsLabel, "input", "checkbox");
    hintsInput.checked = !!hintsOn;
    hintsInput.onchange = () => {
      GM_setValue("keyboard_hints", hintsInput.checked);
      keyHintsEnabled = hintsInput.checked;
      applyShortcutSetting();
    };
    return panel;
  }

  // ==========================================
  // Drop a file to open its post
  // The drop-to-open button (setting `drop_to_open`, off by default): how a
  // file names an X post (its name against the user's file-name template,
  // the post info a download wrote into it, the shape of a status ID in its
  // name), the lookup and the tab opening, then the button itself. The
  // helpers that know nothing of a site (nameStem, readFileMeta,
  // dropOutcome) sit after fileMetaFields. Only X's own files are known
  // here: a file from anywhere else is not found, unless its name or its
  // post info carries something shaped like an X post ID (a status ID),
  // which is then read as an X post.
  // ==========================================

  // The time (ms since the epoch) an X post ID was minted: a snowflake keeps
  // it above its low 22 bits, counted from X's own epoch (2010-11-04), and
  // a 19-digit ID is past 2^53, hence BigInt. NaN for anything but 1 to 20
  // digits, so a caller can compare the result without checking first.
  function snowflakeTime(id) {
    if (typeof id !== "string" || !new RegExp("^\\d{1,20}$").test(id)) return NaN;
    return Number(BigInt(id) >> 22n) + 1288834974657;
  }

  // Whether `str`, the WHOLE string, is an X post ID: 15 to 20 digits with
  // no leading zero whose snowflake time falls between 2011-01-01 and a day
  // past `now` (a clock that runs ahead). The floor is not X's epoch, which
  // no snowflake can fall below: no tweet carries native media from before
  // 2011, and the 15- and 16-digit numbers in Instagram's and Facebook's CDN
  // file names decode to late 2010. `now` has no default; the caller says
  // what time it is.
  function isStatusId(str, now) {
    if (typeof str !== "string" || !new RegExp("^[1-9]\\d{14,19}$").test(str)) return false;
    const time = snowflakeTime(str);
    return time >= 1293840000000 && time <= now + 86400000;
  }

  // The pattern a saved X file name matches, built from the file-name
  // `template` the way a download fills it, or null when the template has no
  // {status-id} (nothing to find). The template goes through
  // generateDownloadTasks' own steps: {file-ext} is stripped and "/"
  // becomes "-", as saveBlob flattens a subfolder. Text between tags is
  // escaped; a tag becomes the shape it produces. {status-id} and {user-id}
  // are named groups `id` and `user` (a repeat is a back-reference);
  // {file-type} and {file-name} also match their own literal text, which is
  // what a ZIP's name keeps (the archive is named from a template that has
  // neither). Dates, names and text are loose, and any other tag stays as
  // typed, which is what fillTemplate leaves. A post with several files
  // gets "-<index>" after the name, so that is optional at the end.
  function xNamePattern(template) {
    const escape = (text) => text.replace(new RegExp("[\\\\^$.*+?()\\[\\]{}|]", "g"), "\\$&");
    const source = template.replace(new RegExp("\\.?\\{file-ext\\}", "g"), "").split("/").join("-");
    const tags = new RegExp("\\{([^{}:]+)(?::([^{}]+))?\\}", "g");
    const seen = new Set();
    const named = (group, shape) => {
      if (seen.has(group)) return `\\k<${group}>`;
      seen.add(group);
      return `(?<${group}>${shape})`;
    };
    let body = "";
    let from = 0;
    let tag;
    while ((tag = tags.exec(source)) !== null) {
      body += escape(source.slice(from, tag.index));
      from = tags.lastIndex;
      switch (tag[1]) {
        case "status-id": body += named("id", "\\d{15,20}"); break;
        case "user-id": body += named("user", "[A-Za-z0-9_]{1,15}"); break;
        case "file-type": body += "(?:photo|video|gif|\\{file-type\\})"; break;
        case "file-name": body += "(?:[A-Za-z0-9_-]+?|\\{file-name\\})"; break;
        case "date-time":
        case "date-time-local": body += tag[2] ? ".+?" : "\\d{8}-\\d{6}"; break;
        case "user-name":
        case "full-text": body += ".*?"; break;
        default: body += escape(tag[0]);
      }
    }
    body += escape(source.slice(from));
    return seen.has("id") ? new RegExp(`^${body}(?:-\\d+)?$`) : null;
  }

  // The post a file NAME says it is from, or null. The name's stem
  // (nameStem) is matched against `template`, the user's saved file-name
  // template or the default; a match only counts when its status-id is a
  // real snowflake (isStatusId), because a loose template such as
  // "{user-name}-{status-id}" would otherwise take any run of digits. The
  // result is {site: "x", id, user, guess: false, how: "name"}, where `user`
  // is the {user-id} screen name, or "" when the template has none. A
  // template that cannot be built or run matches nothing, and says so with
  // a console warning; only the building and the matching are guarded, so a
  // fault in the code that checks the ID is not hidden behind it.
  function postFromName(name, template, now) {
    const stem = nameStem(name);
    let groups;
    try {
      const pattern = xNamePattern(template);
      groups = pattern ? pattern.exec(stem)?.groups : null;
    } catch (error) {
      console.warn("The X file-name template could not be matched against a dropped file:", error);
      return null;
    }
    if (!groups || !isStatusId(groups.id, now)) return null;
    return { site: "x", id: groups.id, user: groups.user || "", guess: false, how: "name" };
  }

  // The post a file name points at by the SHAPE of a status ID alone, for a
  // file that was renamed away from any template, or null: the first run of
  // 15 to 20 digits in the stem, with no digit beside it, that isStatusId
  // accepts. The result is {site: "x", id, user: "", guess: false, how:
  // "shape"}.
  function postFromShapes(name, now) {
    for (const found of nameStem(name).matchAll(new RegExp("(?<!\\d)\\d{15,20}(?!\\d)", "g"))) {
      if (isStatusId(found[0], now)) return { site: "x", id: found[0], user: "", guess: false, how: "shape" };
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
  // item that IS a status ID, whole (isStatusId), is the post, looked for in
  // Title, then Authors, then Comments, so the default layout (the ID alone
  // in Title) wins over a number in the post text. Its author is the first
  // Authors item that is a screen name, else "". The result is {site: "x",
  // id, user, guess: false, how: "meta"}.
  function postFromMeta(fields, now) {
    if (!fields) return null;
    const split = (value, separator) => (typeof value === "string" ? value.slice(0, 4000).split(separator) : [])
      .map((item) => item.trim()).filter(Boolean);
    const titles = split(fields.title, " · ");
    const authors = split(fields.author, "; ");
    const comments = split(fields.comment, new RegExp("\\r?\\n"));
    const id = [...titles, ...authors, ...comments].find((item) => isStatusId(item, now));
    if (!id) return null;
    const screenName = new RegExp("^[A-Za-z0-9_]{1,15}$");
    return { site: "x", id, user: authors.find((item) => screenName.test(item)) || "", guess: false, how: "meta" };
  }

  // The post a dropped file came from, or null: the first of the three
  // readings that finds one — the NAME against the saved file-name template
  // (postFromName), the post info in the file (postFromMeta; nothing when
  // `fields` is null, the file not read), then the shape of a status ID in
  // the name (postFromShapes). An X post opens without its author, so a
  // later reading is never asked for one.
  function resolvePost(name, fields, template, now) {
    return postFromName(name, template, now) || postFromMeta(fields, now) || postFromShapes(name, now);
  }

  // The address of the X post `id` on `origin` (the origin the page is on,
  // x.com or twitter.com): /i/status/<id>, which opens without a username.
  function postUrl(id, origin) {
    return `${origin}/i/status/${id}`;
  }

  // What a dropped file says about its post, as { name, post, reason }:
  // `post` is the Post shape or null, `reason` is "" when a post was found
  // and "none" when nothing was. `template` is the user's saved file-name
  // template. The NAME is tried first, on its own (resolvePost with no
  // fields): a read costs I/O, and an X post opens without its author, so a
  // name that matches leaves nothing for the file to add. The file is read
  // only when the name found nothing (the post info in the file outranks an
  // ID's shape), and the lookup then runs again with what was read.
  async function findPostForFile(file, template, now) {
    const name = file.name;
    let post = resolvePost(name, null, template, now);
    if (!post || post.how !== "name") post = resolvePost(name, await readFileMeta(file), template, now);
    return post ? { name, post, reason: "" } : { name, post: null, reason: "none" };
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
      console.warn("Opening a post in a new tab needs GM_openInTab, which the userscript manager did not provide.");
      return false;
    }
    const one = urls.length === 1;
    try {
      for (const url of urls) GM_openInTab(url, { active: one, insert: one, setParent: true });
    } catch (error) {
      console.warn("The userscript manager did not open the post in a new tab:", error);
      return false;
    }
    return true;
  }

  // The button. It sits in X's floating Grok/Chat stack (mode "slot", from
  // the live captures recorded in Task 5's result in
  // docs/superpowers/plans/2026-10-23-drop-to-open.md, taken with the
  // snippets in tools/recon/): a fixed, 0-height bar holds one absolutely
  // positioned slot per drawer, each lifted by an inline translateY that X
  // animates. The button's wrapper is a child of Grok's slot (Chat's when
  // Grok's drawer is absent), so it rides X's own transform and stacks in
  // X's layer with Grok, one gap above Grok's control. It is never put
  // inside the drawer's row: the row carries React hover, move, wheel, focus
  // and key handlers, and nothing from the slot up does. The gap is the
  // drawer's own margin-bottom (12px until that drawer is first opened in
  // the page load, 20px after), measured.

  // The states the wrapper can be in, as its classes; "idle" is none of them
  const DROP_STATES = ["armed", "over", "reading", "found", "failed"];

  // The button's glyphs: idle (a picture with a magnifier), reading (X's ring
  // spinner, the download button's), found (a check) and failed (a cross),
  // each in a native version (stroked, like X's own icons) and an OG one (the
  // pixel art of the download button; OG's idle is a pixel picture and
  // magnifier). The CSS shows the state's group in the theme's version
  const DROP_SVG = `
            <g class="idle native" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6"/><path d="M4 16.5l4.5-4.5 3 3"/><circle cx="9" cy="8.5" r="1.4"/><circle cx="16.5" cy="14.5" r="3.6"/><path d="M19.2 17.2L21.5 19.5"/></g>
            <g class="reading native" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="8.5" stroke-width="2.5" opacity=".25"/><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" stroke-width="2.5" stroke-linecap="round"/></g>
            <g class="found native" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></g>
            <g class="failed native" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></g>
            <g class="idle og" fill="currentColor"><path d="M2 3H16V11H14V5H4V15H12V17H2Z"/><path d="M5 14H11V12H10V10H8V12H6V13H5Z"/><path d="M6 7H8V9H6Z"/><path fill-rule="evenodd" d="M15 12H20L22 14V19L20 21H15L13 19V14Z M16 14H19L20 15V18L19 19H16L15 18V15Z"/><path d="M21 20L24 23L23 24L20 21Z"/></g>
            <g class="reading og" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M7 3 H17 L21 7 V17 L17 21 H7 L3 17 V7 Z" opacity=".35"/><path d="M12 3 H17 L21 7 V12"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/></path></g>
            <g class="found og"><path d="M2 6 L6 2 H18 L22 6 V18 L18 22 H6 L2 18 Z M4 7 V17 L7 20 H17 L20 17 V7 L17 4 H7 Z M8 8 H10 V11 H8 Z M14 8 H16 V11 H14 Z M7 13 H9 V15 H15 V13 H17 V17 H7 Z" fill="currentColor" fill-rule="evenodd"/></g>
            <g class="failed og"><path d="M2 6 L6 2 H18 L22 6 V15 L19 18 V22 H5 V18 L2 15 Z M4 7 V14 L7 17 V20 H17 V17 L20 14 V7 L17 4 H7 Z M7 8 H10 V11 H7 Z M14 8 H17 V11 H14 Z M11 12 H13 V14 H11 Z M9 17 H11 V20 H9 Z M13 17 H15 V20 H13 Z" fill="currentColor" fill-rule="evenodd"/></g>
        `;

  // Grok's drawer (Chat's when Grok's is absent) and the slot X lifts it
  // with, its grandparent, as { drawer, slot }; null when there is no
  // drawer, or when the grandparent's own inline style is not a slot's
  // (`position: absolute` and a translateY, in every capture). That way,
  // when X adds or drops a wrapper level, the button disappears rather than
  // landing in the drawer's row (whose handlers would see it) or in the bar;
  // the first such miss on a page says so in the console. Inline style only:
  // it reads no layout.
  function findFabStack(doc) {
    const drawer = doc.querySelector('[data-testid="GrokDrawer"]') || doc.querySelector('[data-testid="chat-drawer-root"]');
    if (!drawer) return null;
    const slot = drawer.parentElement?.parentElement;
    if (slot && slot.style.position === "absolute" && slot.style.transform.includes("translateY")) {
      return { drawer, slot };
    }
    if (!dropShapeWarned) {
      dropShapeWarned = true;
      console.warn("TMD: X's Grok/Chat stack changed shape; the drop button is hidden");
    }
    return null;
  }

  // Puts the button where it belongs, or takes it away, after anything on
  // the page changed: init calls it once and at the end of every observer
  // drain, Settings and the cross-tab listener when the setting flips.
  // Off: the wrapper is taken out (the reference kept, so one wrapper is made
  // per page and turning the setting on again reuses it), nothing watches
  // X's drawer, and the button is put back to idle unless a lookup is
  // running (a drag that ends while off never reaches the window listeners,
  // and a lookup may end in found or failed) or it is idle already, so the
  // drains that follow leave the detached wrapper alone.
  // On: nothing to do while the wrapper and its drawer are both in the page,
  // the wrapper still in that drawer's slot, and the drawer Grok's (or the
  // page has no Grok drawer) — a few property reads, plus one query while it
  // is parked in Chat's slot. Otherwise it is placed again. Grok's drawer
  // wins every time: left in Chat's slot once Grok's appears, the button
  // would cover Grok's control. X may append children after the wrapper (a
  // re-created row); the wrapper is absolutely positioned, so it is never
  // moved back to last. With no stack (findFabStack null) it is taken out,
  // which also detaches it from the subtree X discarded.
  function ensureDropButton(doc) {
    if (!dropEnabled) {
      dropRef?.remove();
      dropAnchor = null;
      dropGapObserver?.disconnect();
      if (dropRef && !dropBusy && dropStateOf(dropRef) !== "idle") setDropState(dropRef, "idle", []);
      return;
    }
    // X's new web client: the dock that holds the Grok and Chat launchers
    if (dropRef?.isConnected && dropAnchor?.isConnected && dropRef.parentElement === dropAnchor
      && dropAnchor.matches(DOCK_SELECTOR)) {
      return;
    }
    if (dropRef?.isConnected && dropAnchor?.isConnected
      && dropRef.parentElement === dropAnchor.parentElement?.parentElement
      && (dropAnchor.getAttribute("data-testid") === "GrokDrawer" || !doc.querySelector('[data-testid="GrokDrawer"]'))) {
      return;
    }
    const dock = doc.querySelector(DOCK_SELECTOR);
    if (dock) {
      dropAnchor = dock;
      dropRef ||= createDropButton();
      dropRef.classList.add("tmd-drop-dock");
      if (dropRef.parentElement !== dock) dock.appendChild(dropRef);
      dropGapObserver ||= new MutationObserver(() => syncDropGap());
      dropGapObserver.disconnect();
      dropGapObserver.observe(dock, { attributes: true, attributeFilter: ["data-closed", "data-open", "class", "style"], childList: true, subtree: true });
      syncDropGap();
      return;
    }
    if (dropRef) {
      dropRef.classList.remove("tmd-drop-dock");
      dropRef.style.bottom = "";
      dropRef.style.display = "";
    }
    const stack = findFabStack(doc);
    if (!stack) {
      dropRef?.remove();
      dropAnchor = null;
      dropGapObserver?.disconnect();
      return;
    }
    dropAnchor = stack.drawer;
    dropRef ||= createDropButton();
    if (dropRef.parentElement !== stack.slot) stack.slot.appendChild(dropRef);
    watchDropGap(stack.drawer);
    syncDropGap();
  }

  // The gap between the button and the control below it: the drawer's own
  // computed margin-bottom, written inline on the wrapper (12px when it
  // can't be read). The only layout read in the drop code; it runs when the
  // button is placed, when X changes the drawer's class or style, and when
  // X's margin transition ends — never on a steady-state drain.
  function syncDropGap() {
    if (!(dropEnabled && dropRef?.isConnected && dropAnchor?.isConnected)) return;
    if (dropAnchor.matches(DOCK_SELECTOR)) {
      syncDockSlot();
      return;
    }
    let px = NaN;
    try {
      px = parseFloat(getComputedStyle(dropAnchor).marginBottom);
    } catch { /* unreadable: the fallback below */ }
    dropRef.style.marginBottom = (Number.isFinite(px) && px >= 0 ? px : 12) + "px";
  }

  // X's new web client keeps its Grok and Chat launchers in one dock, a
  // fixed layer inset from the window's edges (a live capture: `body >
  // div[data-slot="xds-dock"]` holding one `[data-slot="xds-dock-window"]`
  // per launcher, 52px squares 12px apart at its bottom right). The wrapper
  // is an absolutely placed child of the dock, so it stacks in X's own layer
  // and takes no part in the dock's layout, and it sits one gap above the
  // topmost window: that distance is measured here, when the button is
  // placed, when the dock changes and when the window is resized, never on a
  // steady-state drain. Every write is made only when the value differs,
  // since the dock's observer sees the wrapper's own style. With no room
  // above the windows (one of them opened tall) the button is hidden.
  const DOCK_SELECTOR = 'div[data-slot="xds-dock"]';
  const DOCK_GAP = 12;
  function syncDockSlot() {
    const dock = dropAnchor;
    const set = (prop, value) => {
      if (dropRef.style[prop] !== value) dropRef.style[prop] = value;
    };
    let top = Infinity, launcher = null;
    for (const win of dock.querySelectorAll('[data-slot="xds-dock-window"]')) {
      const rect = win.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      if (rect.top < top) top = rect.top;
      launcher ||= win.querySelector('[data-slot="xds-dock-launcher"]');
    }
    const box = dock.getBoundingClientRect();
    if (top === Infinity) top = box.bottom + DOCK_GAP;
    // The gap itself is the wrapper's bottom margin, from the stylesheet
    const size = dropRef.firstElementChild?.offsetHeight || 52;
    if (top - DOCK_GAP - size < box.top) {
      set("display", "none");
      return;
    }
    set("display", "");
    set("marginBottom", "");
    set("bottom", Math.round(box.bottom - top) + "px");
    if (launcher) {
      let radius = "";
      try {
        radius = getComputedStyle(launcher).borderTopLeftRadius;
      } catch { /* unreadable: the stylesheet's own */ }
      if (radius && dropRef.style.getPropertyValue("--tmd-dock-radius") !== radius) {
        dropRef.style.setProperty("--tmd-dock-radius", radius);
      }
    }
  }

  // Watches `drawer` (only it) for the changes that can move its margin: X
  // sets the margin through its classes. X also animates the drawer (all
  // properties, 0.2s), so a read at a class change can give the starting
  // value; the transitionend listener (createDropButton) lands the final one.
  function watchDropGap(drawer) {
    dropGapObserver ||= new MutationObserver(() => syncDropGap());
    dropGapObserver.disconnect();
    dropGapObserver.observe(drawer, { attributes: true, attributeFilter: ["class", "style"] });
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
    const msg = wrap.querySelector(".tmd-drop-msg");
    msg.replaceChildren();
    lines.forEach((line, i) => {
      const el = document.createElement("div");
      el.className = `tmd-drop-msg-${i + 1}`;
      el.textContent = line;
      msg.appendChild(el);
    });
    msg.hidden = !lines.length;
    wrap.querySelector(".tmd-drop-live").textContent = lines.join(". ");
  }

  // Builds the wrapper: the button, the visible bubble (hidden from
  // assistive tech, which hears the live region instead) and the live region
  // (always present and never hidden, since a region that appears with its
  // text is not reliably announced). The first call also wires the window
  // listeners, once per page; each reads dropRef when its event fires and
  // does nothing while the setting is off or the button is not in the page.
  function createDropButton() {
    const wrap = document.createElement("div");
    wrap.className = "tmd-drop";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tmd-drop-btn";
    btn.setAttribute("aria-label", "Open the post a file came from");
    btn.title = "Drop a downloaded file here to open its post, or click to pick one";
    btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${DROP_SVG}</svg>`;
    const msg = document.createElement("div");
    msg.className = "tmd-drop-msg";
    msg.setAttribute("aria-hidden", "true");
    msg.hidden = true;
    const live = document.createElement("span");
    live.className = "tmd-drop-live";
    live.setAttribute("role", "status");
    live.setAttribute("aria-live", "polite");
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
      const input = document.createElement("input");
      input.type = "file";
      input.multiple = true;
      input.accept = "image/*,video/*,.zip";
      input.addEventListener("change", () => handleDroppedFiles(Array.from(input.files || []), wrap));
      input.click();
    });

    // The wrapper sits inside X's React tree, so what starts on the button
    // goes no further: React runs the handlers of the slot and its ancestors
    // for a target it does not own (none today), and X has its own document
    // listeners. Stopped, never prevented: presses, clicks, Enter/Space and
    // all four drag events (stopping only drop would leave a counting drop
    // zone above stuck in its dragging state). Never stopped: the ends of a
    // press (mouseup, pointerup, touchend, touchcancel), moves and focus,
    // so a press X started elsewhere still ends. The window capture
    // listeners below have seen all of it already
    const stop = (e) => e.stopPropagation();
    for (const type of ["click", "auxclick", "dblclick", "contextmenu", "mousedown", "pointerdown", "touchstart", "dragenter", "dragover", "dragleave", "drop"]) {
      wrap.addEventListener(type, stop, { passive: true });
    }
    const stopKey = (e) => {
      if (e.key === "Enter" || e.key === " ") e.stopPropagation();
    };
    wrap.addEventListener("keydown", stopKey);
    wrap.addEventListener("keyup", stopKey);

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
      // X's margin transition on the drawer ending (or cut short: by then
      // the computed value is the end one) lands the final gap
      const onGapTransition = (e) => {
        if (e.target !== dropAnchor || e.propertyName !== "margin-bottom" || !ready()) return;
        syncDropGap();
      };
      window.addEventListener("transitionend", onGapTransition, true);
      // The new client's dock: a launcher or a window that finished moving,
      // and a resized window
      const onDockMove = (e) => {
        if (!ready() || !dropAnchor?.matches(DOCK_SELECTOR)) return;
        if (e.type !== "resize" && !(e.target?.nodeType === 1 && dropAnchor.contains(e.target) && !dropRef.contains(e.target))) return;
        syncDropGap();
      };
      window.addEventListener("transitionend", onDockMove, true);
      window.addEventListener("resize", onDockMove, { passive: true });
      window.addEventListener("transitioncancel", onGapTransition, true);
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
      // Without its line breaks, as click() fills it (the Settings textarea keeps them)
      const template = String(await GM_getValue("filename", FILENAME_PATTERN)).replace(RE_NEWLINE, "");
      const now = Date.now();
      const results = [];
      for (const file of files) results.push(await findPostForFile(file, template, now));
      const outcome = dropOutcome(results, (post) => postUrl(post.id, location.origin));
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
      console.warn("TMD: the drop lookup failed", err);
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
  // Setting keyboard_shortcuts (off by default): d d downloads the media of
  // the post X's own j/k navigation selected, d 1 .. d 0 its first ten items
  // one by one, Shift+D d and Shift+D 1 .. 0 the quoted post's. This part
  // finds a post's download buttons and gives each its key: data-tmd-key on
  // the .tmd-down wrapper is the keycap the stylesheet draws from it, and
  // data-tmd-chord goes into the tooltip. These are closure functions, called
  // by the scan (addButtonTo, addButtonToMedia) while keysEnabled is on. They
  // reach the module object's methods only as TMD.<name>, and none needs one:
  // a bare name would be the window's own (window.status is a string).

  // A post's download buttons by what they download, as the .tmd-down
  // wrappers (they hold the attributes and the tooltip): the main button of
  // an article (whole), the overlays of its own media (own) and of a quoted
  // tweet's (quoted). A Media-tab cell has only its one button, as whole.
  // Index i of own or quoted is digit i + 1 and only the first ten count: a
  // post of up to twenty photos (a carousel, every photo link mounted at
  // once) leaves photos 11 .. 20 with no digit, downloaded by click. A
  // photo overlay's digit is the index in its data-img-uid (<id>_<n>), the
  // number its download already uses, so a photo with no overlay (yet) is a
  // null in its place and the others keep theirs. That holds in a quote box
  // too (a div[role="link"] of the post, the test addImageButtons makes),
  // whose photos X lays out in columns, so their page order is not theirs
  // ([1, 3] | [2, 4]). A quoted video's .tmd-quoted wrapper has no index (it
  // downloads the whole quoted tweet) and takes the first digit no photo
  // holds, in page order. The photo viewer's button (.tmd-modal-btn) is
  // neither own nor quoted
  function shortcutButtons(post) {
    const found = { whole: null, own: [], quoted: [] };
    if (!post) return found;
    if (post.tagName !== "ARTICLE") {
      found.whole = post.querySelector(".tmd-down.tmd-media");
      return found;
    }
    found.whole = post.querySelector(".tmd-down.tmd-btn-wrap");
    const own = new Array(10).fill(null);
    const quoted = new Array(10).fill(null);
    const unnumbered = [];
    for (const btn of post.querySelectorAll(".tmd-down.tmd-img:not(.tmd-modal-btn)")) {
      const box = btn.closest('div[role="link"]');
      const inQuote = !!box && post.contains(box);
      if (inQuote && !btn.dataset.imgUid) {
        unnumbered.push(btn);
        continue;
      }
      const slots = inQuote ? quoted : own;
      const n = Number((/_(\d+)$/.exec(btn.dataset.imgUid || "") || [])[1]);
      if (n >= 1 && n <= 10 && !slots[n - 1]) slots[n - 1] = btn;
    }
    for (const btn of unnumbered) {
      const free = quoted.indexOf(null);
      if (free === -1) break;
      quoted[free] = btn;
    }
    const trim = (slots) => {
      let last = slots.length;
      while (last > 0 && !slots[last - 1]) last--;
      return slots.slice(0, last);
    };
    found.own = trim(own);
    found.quoted = trim(quoted);
    return found;
  }

  // Gives a post's buttons their keys: DD / "d d" on the main button (or a
  // Media-tab cell's), D1 .. D9, D0 / "d 1" .. "d 0" on its own media,
  // ⇧D1 .. ⇧D0 / "Shift+D 1" .. "Shift+D 0" on a quoted tweet's. The photo
  // viewer's button is outside every post and gets none
  function labelShortcutButtons(post) {
    const { whole, own, quoted } = shortcutButtons(post);
    const label = (btn, key, chord) => {
      if (!btn) return;
      if (btn.dataset.tmdKey !== key) btn.dataset.tmdKey = key;
      if (btn.dataset.tmdChord !== chord) btn.dataset.tmdChord = chord;
      applyKeyTitle(btn);
    };
    // Digit 1 .. 9 for the first nine, 0 for the tenth
    const digit = (i) => (i + 1) % 10;
    label(whole, "DD", "d d");
    own.forEach((btn, i) => label(btn, `D${digit(i)}`, `d ${digit(i)}`));
    quoted.forEach((btn, i) => label(btn, `⇧D${digit(i)}`, `Shift+D ${digit(i)}`));
    // A post that holds a focus moved with the keyboard shows its overlays
    // (showKeyPick): the ones placed since the focus moved are marked here,
    // as the scan labels each new one
    const focused = post?.ownerDocument.activeElement;
    if (focused && outerPost(focused) === post && keyFocusMarks.get(focused) === true) showKeyPick(post);
  }

  // A button's tooltip: the title its state was last given (status() keeps it
  // in data-tmd-title; an overlay is given none, so "Download media") and,
  // while shortcuts are on and the button has a chord, that chord after it
  function chordTitle(btn) {
    const base = btn.dataset.tmdTitle || "";
    const chord = keysEnabled ? btn.dataset.tmdChord : "";
    if (!chord) return base;
    return `${base || "Download media"} (${chord})`;
  }

  // Puts chordTitle on the button, writing only when it differs, and takes the
  // title off a button that has none to show. While shortcuts are on, a
  // button with a chord has the same title on its inner <button> too: that
  // is the control a keyboard or a screen reader lands on, and a title is
  // read out as the description of the element that carries it alone (the
  // wrapper's is not the button's). Otherwise the inner <button> has no
  // title (nothing else ever gives it one), so with shortcuts off it is as
  // it always was
  function applyKeyTitle(btn) {
    const title = chordTitle(btn);
    if (title) {
      if (btn.title !== title) btn.title = title;
    } else if (btn.hasAttribute("title")) {
      btn.removeAttribute("title");
    }
    const inner = btn.querySelector("button");
    if (!inner) return;
    if (keysEnabled && btn.dataset.tmdChord) {
      if (inner.title !== title) inner.title = title;
    } else if (inner.hasAttribute("title")) {
      inner.removeAttribute("title");
    }
  }

  // The second half of this block is the listener: which post the keys mean
  // (and which focus was moved with the keyboard), the chord, and the switch
  // that puts the window listeners in and out. Nothing here runs while the
  // script loads: init makes the one call, the last thing it does
  // (applyShortcutSetting).

  // What covers X's page while the keys stand down: the photo viewer and the
  // composer (each carries a mask layer and aria-modal) and X's menus (Share,
  // More: a Dropdown). X's new web client mounts its dialogs (the photo viewer
  // among them) and menus in Base UI portals, and only while they are open.
  // None is on the plain timeline. The script's own dialogs are covers too
  // (activeOverlay); the What's New card is not one
  const X_COVER_SELECTOR = '[data-testid="mask"], [aria-modal="true"], [data-testid="Dropdown"], [data-base-ui-portal] [role="dialog"], [data-base-ui-portal] [role="menu"]';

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
  // the post whose overlays showKeyPick revealed
  let keyInputCount = 0;
  let keyPickAt = 0;
  let keyMouseAt = 0;
  let keyPickPost = null;

  // When the last g or a was pressed (performance.now()). X binds g d (display
  // settings) and a d, so a chord that would begin within 1000 ms of one is
  // left to X
  let lastGA = -Infinity;

  // The post a key is about: the article around `el` or, on the Media tab, the
  // grid cell (a listitem that holds the script's button), which has no
  // article. Anything without closest() (null, a text node) is none
  function outerPost(el) {
    if (typeof el?.closest !== "function") return null;
    const article = outerArticle(el);
    if (article) return article;
    const cell = el.closest('li[role="listitem"], div[role="list"] > div[role="listitem"]');
    return cell && cell.querySelector(".tmd-media") ? cell : null;
  }

  // Who a post is, for the second key of a chord: the status id of its own
  // status link (the link the scan keys the post's buttons on, a Media-tab
  // cell's first one) and the data-status-id of its main button, as
  // "<link id>|<button id>". X reuses article nodes while the timeline
  // scrolls: React patches the node to another tweet and the scan, a frame
  // later, replaces the script's buttons, so for that frame the button still
  // names the old tweet while the link names the new, and afterwards both
  // name the new one. Either part differing from the first key's means the
  // node holds another post. A part that is missing is empty
  function postIdentity(post) {
    const link = getStatusLink(post);
    return `${link ? getId(link.href) : ""}|${shortcutButtons(post).whole?.dataset.statusId ?? ""}`;
  }

  // Which focus is a keyboard pick, decided when the focus moves and kept per
  // element: true for a focus moved with the keyboard (Tab, X's j/k), false
  // for one a pointer press moved. It is never decided when a key is
  // pressed: a browser may work :focus-visible out anew at every key (Chrome
  // does, and any key with no Ctrl, Alt or Meta turns a control clicked with
  // the mouse "visible"), so the chord's own first d would make a clicked
  // Like the pick. The window's focusin listener (onShortcutFocus) writes
  // the mark: the mouse's while a pointer press is on, else the keyboard's
  // if the element matches :focus-visible right then. An element with no
  // mark (its focus came before the listeners) is the mouse's. Emptied when
  // the listeners go out (endKeyFocus)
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
  // keyFocusMarks: what X's j/k and Tab leave behind and a mouse click does
  // not), whether a post is in the window, and what is under the pointer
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

  // The post the keys act on: the one picked with the keyboard, that is the
  // post that holds the element in keyboard focus (a focus moved with the
  // keyboard, see keyFocusMarks; X's j/k focus the article), if it is on
  // screen, unless the mouse has been moved over another post since that
  // pick (keyMouseAt after keyPickAt): then, as with no keyboard pick, the
  // one under the pointer; else none. A post that only came under a still
  // pointer, scrolled there by the keyboard, takes nothing from the
  // keyboard's pick. Focus on a quote box or on one of the script's own
  // buttons resolves to the OUTER post. A keyboard post with nothing to
  // download is still the target: the keys then do nothing, they do not
  // fall through to the pointer's post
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

  // Whether something covers the page, so the keys stand down: one of the
  // script's own dialogs, or the site's photo viewer, composer or menu
  function shortcutCovered() {
    return activeOverlay !== null || !!document.querySelector(X_COVER_SELECTOR);
  }

  // Ends the chord in progress, if any: its state, its timer and the light-up
  // on every button
  function disarmShortcut() {
    keyArmed = null;
    keyPost = null;
    keyPostId = null;
    clearTimeout(keyTimer);
    keyTimer = null;
    for (const btn of [...document.getElementsByClassName("tmd-armed")]) {
      btn.classList.remove("tmd-armed");
    }
  }

  // Takes a key for the shortcuts: the page neither acts on it nor sees it
  function takeShortcutKey(ev) {
    ev.preventDefault();
    ev.stopImmediatePropagation();
  }

  // Does what a finished chord says, on `post`'s buttons as they are NOW (the
  // page may have re-rendered the post since the first key, so none is kept
  // from then). Every download is a click on the button's inner <button>,
  // which reaches the handler the scan put on it. The whole-post chords tell
  // click() which post's media to take through data-tmd-source, a one-shot
  // flag it consumes before its first await ("original" for d d, "quoted" for
  // Shift+D; d Shift+D sets none and the click asks). A quoted video's
  // wrapper has no photo index: its click runs against the tweet its
  // data-status-id names, which is the OUTER tweet until the quoted one has
  // been resolved, so there "quoted" picks the quoted media and, once
  // resolved, "original" takes that tweet's own. A Media-tab cell has only
  // its own button. A button that is already downloading is left alone, and
  // the flag never stays behind on a button whose click did not take it
  function runShortcut(action, post) {
    const { whole, own, quoted } = shortcutButtons(post);
    const idle = (btn) => !!btn && !btn.classList.contains("loading");
    const press = (btn, source) => {
      if (source) btn.dataset.tmdSource = source;
      btn.querySelector("button")?.click();
      delete btn.dataset.tmdSource;
    };
    if (action.whole) {
      if (!idle(whole)) return;
      if (action.whole === "ask") {
        press(whole, "");
        return;
      }
      if (action.whole === "quoted" && quoted.length === 0) return;
      press(whole, action.whole === "quoted" ? "quoted" : "original");
      return;
    }
    const btn = (action.quoted ? quoted : own)[action.item - 1];
    if (!idle(btn)) return;
    press(btn, btn.classList.contains("tmd-quoted") ? (btn.dataset.statusId === btn.dataset.ownerStatusId ? "quoted" : "original") : "");
  }

  // The window's keydown listener (capture phase, so it sees a key before the
  // page does). In this order: a key that is no keystroke (a repeat, a
  // composition, a lone modifier) is none of its business; typing in a field
  // or something covering the page ends any chord and takes nothing (the field
  // is looked for on the key's target AND on the first element of its composed
  // path: from inside an open shadow root the window is handed only the shadow
  // host as target, and closest() does not cross the boundary, so either side
  // may be the one that is a typing context); a g or an a is remembered, as X
  // binds sequences on them; then the chord's step. A first d arms only on a
  // post whose buttons the key could use, and not within 1000 ms of a g or an
  // a (otherwise the key goes to the page, and X's own g d and a d still work);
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
    const now = performance.now();
    const letter = shortcutLetter(ev);
    if ((letter === "g" || letter === "a") && !ev.ctrlKey && !ev.altKey && !ev.metaKey) lastGA = now;
    const step = shortcutStep(keyArmed, token, now);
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
      if (now - lastGA <= 1000) return;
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
      for (const btn of [found.whole, ...found.own, ...found.quoted]) btn?.classList.add("tmd-armed");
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

  // The overlays of the post the keys would act on show while the keycaps
  // do. For a post picked with the keyboard that is this class on every
  // overlay in the article, the quoted ones too (never the main button; the
  // stylesheet shows .tmd-keypick while the focus is in the article), never :focus-visible, which a browser may
  // grant a control clicked with the mouse (see keyFocusMarks). Classes
  // already there are not written again
  function showKeyPick(post) {
    if (!post) return;
    keyPickPost = post;
    for (const btn of post.querySelectorAll(".tmd-down.tmd-img")) {
      if (!btn.classList.contains("tmd-keypick")) btn.classList.add("tmd-keypick");
    }
  }

  // Takes the class off every overlay that has it
  function hideKeyPick() {
    keyPickPost = null;
    for (const btn of [...document.getElementsByClassName("tmd-keypick")]) {
      btn.classList.remove("tmd-keypick");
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
  // focus moved to (keyFocusMarks) and shows its post's overlays when that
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
  // too): an element losing the focus takes the post's overlays with it; the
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
  // labelled, those the scan will not visit again included; while off the
  // listeners are out, a chord in progress is dropped and what they knew of
  // the focus is forgotten (endKeyFocus). Either way the buttons' tooltips
  // are rewritten to match, with the chord or without
  function applyShortcutSetting() {
    document.body.classList.toggle("tmd-keys", keysEnabled && keyHintsEnabled);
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
      for (const btn of document.querySelectorAll(".tmd-down")) {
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
    for (const btn of document.querySelectorAll("[data-tmd-chord]")) applyKeyTitle(btn);
  }

  // ==========================================
  // Animated WebP Muxer
  // Wraps single-frame WebP bitstreams (from canvas.toBlob) into a
  // RIFF/VP8X/ANIM/ANMF animation with per-frame millisecond durations.
  // Verified by roundtrip tests against libwebp (sharp).
  // ==========================================

  // Extracts the image bitstream chunks (ALPH + VP8/VP8L, headers included,
  // even-padded) from a single-frame WebP file. Returns Uint8Array or null.
  function extractWebpFramePayload(buffer) {
    try {
      // Copy into a locally-owned buffer first: in Firefox's userscript
      // sandbox, views over page-compartment ArrayBuffers throw "Permission
      // denied" on species lookups (subarray etc.). set() is a plain memcpy —
      // always safe across compartments.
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
        const span = 8 + size + (size & 1); // chunks are even-padded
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

  // Assembles a looping animated WebP. Built from typed-array segments (frame
  // payloads are multi-MB at full resolution — byte-wise array pushes stall
  // the main thread for seconds).
  // frames: [{ data: Uint8Array (from extractWebpFramePayload), durationMs }]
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
    seg(new Uint8Array(4)); // RIFF size — patched at the end
    seg(strBytes("WEBP"));

    // VP8X: animation flag + canvas size
    const vp8x = new Uint8Array(18);
    vp8x.set(strBytes("VP8X"), 0);
    put32(vp8x, 4, 10);
    vp8x[8] = 0x02; // flags: ANIMATION
    put24(vp8x, 12, width - 1);
    put24(vp8x, 15, height - 1);
    seg(vp8x);

    // ANIM: background color (unused, 0) + loop count 0 = forever
    const anim = new Uint8Array(14);
    anim.set(strBytes("ANIM"), 0);
    put32(anim, 4, 6);
    seg(anim);

    for (const frame of frames) {
      const payloadSize = 16 + frame.data.length;
      const head = new Uint8Array(24); // ANMF header + 16-byte frame header
      head.set(strBytes("ANMF"), 0);
      put32(head, 4, payloadSize);
      // frame X/2 (bytes 8..10) and Y/2 (11..13) stay 0
      put24(head, 14, width - 1);
      put24(head, 17, height - 1);
      put24(head, 20, Math.max(0, Math.min(0xffffff, Math.round(frame.durationMs))));
      head[23] = 0x02; // flags: no blend, keep previous (disposal 0)
      seg(head);
      seg(frame.data);
      if (payloadSize & 1) seg(new Uint8Array(1)); // even padding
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

  // ==========================================
  // Core Logic
  // ==========================================
  return {
    /**
     * Helper to create a download button with consistent attributes
     */
    createButton: function (type, statusId, opts = {}) {
      const { imgUid, size = 18 } = opts;
      const cacheKey = `_btnTemplate_${type}`;

      if (!this[cacheKey]) {
        const tpl = document.createElement("div");
        if (type === "share") {
          tpl.innerHTML = `<button><div><span class="copy">📋︎</span><span class="copied">✓</span><svg viewBox="0 0 24 24">${this.svgShare}</svg></div></button>`;
        } else {
          tpl.innerHTML = `<button><div><svg viewBox="0 0 24 24">${this.svg}</svg></div></button>`;
        }
        this[cacheKey] = tpl;
      }
      const btn = this[cacheKey].cloneNode(true);
      const svg = btn.querySelector("svg");
      if (svg) {
        svg.style.width = size + "px";
        svg.style.height = size + "px";
      }

      btn.dataset.statusId = statusId;

      const innerBtn = btn.querySelector("button");
      if (innerBtn) {
        innerBtn.setAttribute(
          "aria-label",
          type === "share" ? "Copy share link" : "Download media",
        );
      }

      if (type === "download") {
        btn.classList.add("tmd-down");
        if (imgUid) {
          btn.classList.add("tmd-img");
          btn.dataset.imgUid = imgUid;
        }
        this.status(btn, "download");
      } else if (type === "share") {
        btn.classList.add("tmd-share");
        btn.classList.add("copy");
      }

      return btn;
    },

    /**
     * Initialize the script, register menu commands, and start the observer.
     */
    init: async function () {
      // Wait 100ms to allow Old Twitter DOM injection to occur (if present)
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Check for #oldtwitter-version to prevent running on incompatible layouts
      if (document.querySelector("#oldtwitter-version")) {
        return; // Old Twitter layout — incompatible, abort silently
      }

      // Fix: Bind 'this' to settings so it functions correctly when called from menu
      GM_registerMenuCommand(
        (this.language[navigator.language] || this.language.en).settings,
        () => this.settings(),
      );
      GM_registerMenuCommand("View History", () => this.viewHistory());
      GM_registerMenuCommand("Export History (JSON)", async () =>
        this.exportHistory(),
      );
      GM_registerMenuCommand("Download All Visible Media", () =>
        this.downloadAllVisible(),
      );
      GM_registerMenuCommand("Copy Diagnostic Report", () =>
        this.copyDiagnostics(),
      );

      lang =
        this.language[document.documentElement.lang] || this.language.en;
      host = location.hostname;

      // Load history from storage into memory cache
      await this.historyLoad();
      shareEnabled = await GM_getValue("enable_share_button", false);
      dropEnabled = await GM_getValue("drop_to_open", false);
      keysEnabled = await GM_getValue("keyboard_shortcuts", false);
      keyHintsEnabled = await GM_getValue("keyboard_hints", true);
      applyTheme(await GM_getValue("theme", "native"));

      const storedMap = await GM_getValue("quoted_id_map", {});
      quotedIdMap =
        storedMap && typeof storedMap === "object" && !Array.isArray(storedMap)
          ? storedMap
          : {};
      trimQuotedMap();

      // A batch's held history writes go out when the page is put away
      // (best effort: the write is asynchronous, and a tab being closed may
      // not wait for it)
      window.addEventListener("pagehide", () => { this.flushSaves(); });

      // Sync history across tabs when another tab writes
      GM_addValueChangeListener("download_history", (_key, oldVal, newVal, remote) => {
        if (!remote) return;
        const remoteSet = new Set(newVal);
        const oldSet = new Set(oldVal);
        // Merge remote additions into local cache
        for (const v of remoteSet) historyCache.add(v);
        // Apply remote deletions (items removed between old and new)
        for (const v of oldSet) {
          if (!remoteSet.has(v)) historyCache.delete(v);
        }
        // Refresh all visible button states
        this.queueRefreshVisibleButtons();
      });

      // Sync quoted-ID mappings across tabs — a mapping learned elsewhere can
      // settle quoted-overlay button states here. Merged (nothing ever deletes
      // entries) so locally-recorded mappings awaiting the debounced persist
      // survive a remote write landing first
      GM_addValueChangeListener("quoted_id_map", (_key, _old, newVal, remote) => {
        if (!remote) return;
        if (newVal && typeof newVal === "object" && !Array.isArray(newVal)) {
          quotedIdMap = { ...quotedIdMap, ...newVal };
        }
        this.queueRefreshVisibleButtons();
      });

      // Sync rich history metadata across tabs
      GM_addValueChangeListener("download_history_meta", (_key, _old, newVal, remote) => {
        if (!remote) return;
        // This tab's unsaved snapshots go back on top: taking the remote
        // object as it is dropped them, and the next write here saved without
        const merged = newVal && typeof newVal === "object" && !Array.isArray(newVal) ? { ...newVal } : {};
        // ...unless the tweet has left the history since (deleted in the
        // other tab, whose history write comes first): no snapshot for those
        for (const id of unsavedMetaIds) {
          if (historyMeta[id] === undefined) continue;
          let held = historyCache.has(id);
          if (!held) {
            for (const key of historyCache) {
              if (key.startsWith(id + "_")) { held = true; break; }
            }
          }
          if (held) merged[id] = historyMeta[id];
          else unsavedMetaIds.delete(id);
        }
        historyMeta = merged;
      });

      // Sync the theme toggle across tabs
      GM_addValueChangeListener("theme", (_key, _old, newVal, remote) => {
        if (remote) applyTheme(newVal);
      });

      // Sync the share-button toggle across tabs
      GM_addValueChangeListener("enable_share_button", (_key, _old, newVal, remote) => {
        if (!remote) return;
        shareEnabled = !!newVal;
        document.querySelectorAll("article").forEach((a) => {
          if (shareEnabled) {
            this.addShareButton(a);
          } else {
            a.querySelector(".tmd-share")?.remove();
          }
        });
      });

      // Sync the drop-to-open toggle across tabs
      GM_addValueChangeListener("drop_to_open", (_key, _old, newVal, remote) => {
        if (!remote) return;
        dropEnabled = !!newVal;
        ensureDropButton(document);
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

      const styleEl = document.createElement("style");
      styleEl.textContent = this.css;
      document.head.appendChild(styleEl);

      // Initial theme check
      updateTheme();

      // Check for version update
      this.checkVersion();

      // Content observer: detect new tweets (batched with rAF)
      let pendingNodes = [];
      let rafScheduled = false;
      let drainTimer = null;
      const processNodes = () => {
        rafScheduled = false;
        clearTimeout(drainTimer);
        drainTimer = null;
        const nodes = pendingNodes;
        pendingNodes = [];
        // Per-drain dedup: many queued nodes resolve to the same article
        const seen = new Set();
        for (const node of nodes) {
          if (node.isConnected) this.detect(node, seen);
        }
        ensureDropButton(document);
      };
      new MutationObserver((ms) => {
        for (const m of ms) {
          for (const node of m.addedNodes) {
            if (node instanceof HTMLElement) pendingNodes.push(node);
          }
        }
        // A removal adds nothing to queue, but X taking away the slot or the
        // row the drop button sits on must still be answered at once, not at
        // the next unrelated addition
        const dropStale = dropEnabled && dropRef && !(dropRef.isConnected && dropAnchor?.isConnected);
        if ((pendingNodes.length > 0 || dropStale) && !rafScheduled) {
          rafScheduled = true;
          requestAnimationFrame(processNodes);
          // rAF never fires while the tab is hidden; a timer backstop keeps
          // the queue drained so it can't grow unboundedly in background tabs
          drainTimer = setTimeout(processNodes, 300);
        }
      }).observe(document.body, {
        childList: true,
        subtree: true,
      });
      // The drop button for a stack that rendered before the observer started
      ensureDropButton(document);

      // Theme observer: detect body style changes only
      new MutationObserver(() => updateTheme()).observe(document.body, {
        attributes: true,
        attributeFilter: ["style"],
      });

      // MANUAL SWEEP: Detect content that loaded during the 100ms delay
      document
        .querySelectorAll("article")
        .forEach((article) => this.scanArticle(article));
      document
        .querySelectorAll('div[aria-label="Image"]')
        .forEach((img) => this.addButtonToExpandedImage(img));
      document
        .querySelectorAll('div[data-testid="videoPlayer"], div[data-testid="videoComponent"]')
        .forEach((vp) => this.addButtonToExpandedImage(vp));
      document
        .querySelectorAll(VIEWER_SELECTOR)
        .forEach((dialog) => this.addButtonToViewer(dialog));
      document
        .querySelectorAll(IMMERSIVE_LIKE_SELECTOR)
        .forEach((like) => this.addButtonToImmersive(like.parentElement));
      const existingMediaTabs = document.querySelectorAll(MEDIA_CELL_SELECTOR);
      if (existingMediaTabs.length > 0) {
        this.addButtonToMedia(existingMediaTabs);
      }

      // Keyboard shortcuts: the setting's first application, with the buttons
      // the sweep just placed (and every other on the page) labelled
      applyShortcutSetting();
    },

    // ==========================================
    // What's New Logic
    // ==========================================
    checkVersion: async function () {
      const lastVersion = await GM_getValue("last_version", "0.0.0");
      if (lastVersion !== GM_info.script.version) {
        // Persist immediately so the modal shows once, not on every page load
        GM_setValue("last_version", GM_info.script.version);
        setTimeout(() => this.showWhatsNew(), 1500);
      }
    },

    showWhatsNew: function () {
      const modal = createElement(document.body, "div", "", "tmd-wn-modal");

      const header = createElement(modal, "div", "", "tmd-wn-header");
      const title = createElement(header, "div", "WHAT'S NEW", "tmd-wn-title");
      createElement(title, "span", `v${GM_info.script.version}`, "tmd-wn-tag");

      const closeBtn = createElement(header, "div", "×", "tmd-wn-close");
      closeBtn.onclick = () => {
        modal.style.transform = "translateX(120%)";
        setTimeout(() => modal.remove(), 500);
      };

      const list = createElement(modal, "ul", "", "tmd-wn-list");
      WHATS_NEW.forEach((item) => {
        createElement(list, "li", item);
      });
    },

    // ==========================================
    // History Management (Refactored)
    // ==========================================

    historyLoad: async function () {
      // 1. Load standard GM storage
      const gm_data = await GM_getValue("download_history", []);

      // 2. Load legacy localStorage (migration path). The generic "history"
      // key can hold arbitrary data written by the site or other extensions —
      // never let it abort init or poison the cache with non-strings.
      let ls_data = [];
      try {
        const parsed = JSON.parse(localStorage.getItem("history") || "[]");
        if (Array.isArray(parsed)) {
          ls_data = parsed.filter((v) => typeof v === "string");
        }
      } catch {
        localStorage.removeItem("history");
      }

      // 3. Merge into Set (Handles deduplication automatically)
      historyCache = new Set(Array.isArray(gm_data) ? gm_data : []);
      ls_data.forEach((v) => historyCache.add(v));

      // 4. Load rich metadata sidecar
      const meta = await GM_getValue("download_history_meta", {});
      historyMeta = meta && typeof meta === "object" && !Array.isArray(meta) ? meta : {};

      // 4. Clean up legacy storage if found
      if (ls_data.length > 0) {
        localStorage.removeItem("history");
        await this.historySave();
      }
    },

    // `now` writes even while a batch holds the saves (an import)
    historyAdd: async function (val, now) {
      const prevSize = historyCache.size;

      // Handle both single string and array of strings
      if (Array.isArray(val)) {
        val.forEach((v) => historyCache.add(v));
      } else {
        historyCache.add(val);
      }

      // Only write to disk if something actually changed
      if (historyCache.size > prevSize) {
        await this.historySave(now);
      }
    },

    // `now` writes even while a batch holds the saves (the flush passes it)
    historySave: async function (now) {
      if (saveHolds > 0 && now !== true) {
        heldHistory = true;
        return;
      }
      // Convert Set back to Array for storage
      await GM_setValue("download_history", Array.from(historyCache));
    },

    // Held saves: holdSaves() when a batch starts, releaseSaves() once its
    // last download has settled, flushSaves() in between and when the page is
    // put away. A write that was not held is not repeated
    holdSaves: function () {
      saveHolds++;
    },

    flushSaves: async function () {
      const history = heldHistory;
      const meta = heldMeta;
      heldHistory = false;
      heldMeta = false;
      if (history) await this.historySave(true);
      if (meta) await this.historyMetaSave(true);
    },

    releaseSaves: async function () {
      saveHolds = Math.max(0, saveHolds - 1);
      if (saveHolds === 0) await this.flushSaves();
    },

    historyMetaSave: async function (now) {
      if (saveHolds > 0 && now !== true) {
        heldMeta = true;
        return;
      }
      // Kept as unsaved until the write is through, so a remote write landing
      // meanwhile still merges them
      const saving = [...unsavedMetaIds];
      await GM_setValue("download_history_meta", historyMeta);
      for (const id of saving) unsavedMetaIds.delete(id);
    },

    // Snapshot of everything the viewer/export need, taken from an API
    // response so they keep working without a fetch (and for deleted tweets).
    // Single source of truth for the shape — download and backfill both use it
    buildHistoryMeta: function (tweet, user) {
      const meta = {
        screen_name: user.screen_name,
        user_name: cleanText(user.name ?? ""),
        tweet_text: cleanText(
          (tweet.full_text ?? "")
            .replace(RE_NEWLINE, " ")
            .replace(RE_TCO_URL, ""),
        ),
        timestamp: Date.now(),
        avatar: user.profile_image_url_https,
        media: (tweet.extended_entities?.media || tweet.media || []).map((m) => ({
          thumb: m.media_url_https,
          type: m.type,
        })),
      };
      const tweetDate = Date.parse(tweet.created_at);
      if (!Number.isNaN(tweetDate)) meta.tweet_date = tweetDate;
      return meta;
    },

    // Removes whole tweets from history: every `{id}` / `{id}_{n}` key plus
    // the meta snapshot, in one write per store no matter how many ids.
    // Callers own the UI side (rows, buttons, selection)
    deleteHistoryEntries: async function (ids) {
      const list = Array.isArray(ids) ? ids : [ids];
      if (!list.length) return;
      const idSet = new Set(list);
      const toRemove = [];
      historyCache.forEach((k) => {
        // Keys are `{id}` or `{id}_{index}` — the base is everything before
        // the first underscore, which is the one encoding used everywhere
        const sep = k.indexOf("_");
        if (idSet.has(sep === -1 ? k : k.slice(0, sep))) toRemove.push(k);
      });
      toRemove.forEach((k) => historyCache.delete(k));
      for (const id of list) {
        delete historyMeta[id];
        unsavedMetaIds.delete(id);
      }
      // At once, batch or not: held, another tab's write would bring the
      // deleted entries back before the flush
      await Promise.all([this.historySave(true), this.historyMetaSave(true)]);
    },

    historyClear: async function () {
      // 1. Clear memory cache
      historyCache.clear();
      historyMeta = {};
      unsavedMetaIds.clear();
      // Nothing is left for a batch's flush to write
      heldHistory = false;
      heldMeta = false;

      // 2. Clear persistent storage
      await GM_setValue("download_history", []);
      await GM_setValue("download_history_meta", {});

      // 3. Visual Feedback: Reset all "Completed" buttons on the page to "Download"
      document.querySelectorAll(".tmd-down.completed").forEach((btn) => {
        this.status(btn, "download", lang.download);
      });
    },

    // ==========================================
    // View History
    // ==========================================
    showHistoryEmpty: function (listContainer, text = "No history found.") {
      listContainer.innerHTML = "";
      createElement(listContainer, "div", text, "tmd-history-empty");
    },

    showPreviewPlaceholder: function (previewContainer) {
      previewContainer.innerHTML = "";
      createElement(
        previewContainer,
        "div",
        "Select a download to view details.",
        "tmd-preview-placeholder",
      );
    },

    viewHistory: async function () {
      const { overlay, removeOverlay } = createModalOverlay();

      const modal = createElement(overlay, "div", "", "tmd-modal");
      createElement(modal, "h3", "Download History");

      const layout = createElement(modal, "div", "", "tmd-history-layout");

      const listCol = createElement(layout, "div", "", "tmd-history-col");
      const searchWrap = createElement(listCol, "div", "", "tmd-history-search-wrap");
      const searchInput = createElement(searchWrap, "input", "", "tmd-history-search");
      searchInput.type = "search";
      searchInput.placeholder = "Search by @handle, name, text, or ID";
      const searchClear = createElement(searchWrap, "button", "×", "tmd-history-search-clear");
      searchClear.type = "button";
      searchClear.title = "Clear search";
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

      // Media-type chips, combined with the text query by applyFilter
      let typeFilter = "all";
      const chipRow = createElement(listCol, "div", "", "tmd-chip-row");
      const chips = [
        ["all", "All"],
        ["photo", "Photos"],
        ["video", "Videos + GIFs"],
      ].map(([value, label]) => {
        const chip = createElement(chipRow, "button", label, "tmd-chip");
        chip.type = "button";
        chip.dataset.value = value;
        if (value === "all") chip.classList.add("active");
        chip.onclick = () => {
          typeFilter = value;
          chips.forEach((c) => c.classList.toggle("active", c.dataset.value === value));
          applyFilter();
        };
        return chip;
      });

      const listContainer = createElement(listCol, "div", "", "tmd-history-list");
      const backfillNote = createElement(listCol, "div", "", "tmd-backfill-note");
      backfillNote.style.display = "none";
      const previewContainer = createElement(
        layout,
        "div",
        "",
        "tmd-preview-pane",
      );
      this.showPreviewPlaceholder(previewContainer);

      const grouped = new Set();
      Array.from(historyCache).reverse().forEach((id) => grouped.add(id.split("_")[0]));
      const allIds = Array.from(grouped);

      // Rows are built in chunks as the list scrolls — building the whole
      // history up front makes the modal open laggy once it grows
      const CHUNK = 60;
      let visibleIds = [];
      let renderedCount = 0;

      // Checked rows, kept in the closure so a search/filter re-render (which
      // rebuilds the row elements) doesn't silently drop the selection
      const selected = new Set();
      const updateSelectionUI = () => {
        deleteSelectedBtn.style.display = selected.size ? "" : "none";
        deleteSelectedBtn.textContent = `Delete Selected (${selected.size})`;
      };
      const onSelectionChange = (realId, checked) => {
        if (checked) selected.add(realId);
        else selected.delete(realId);
        updateSelectionUI();
      };

      const onDeleted = (realId) => {
        if (selected.delete(realId)) updateSelectionUI();
        const gi = allIds.indexOf(realId);
        if (gi !== -1) allIds.splice(gi, 1);
        const vi = visibleIds.indexOf(realId);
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
        slice.forEach((realId) => {
          frag.appendChild(this.createHistoryRow(
            realId,
            modal,
            listContainer,
            previewContainer,
            onDeleted,
            selected,
            onSelectionChange,
          ));
        });
        listContainer.appendChild(frag);
      };

      const resetList = (ids, emptyText) => {
        visibleIds = ids.slice();
        renderedCount = 0;
        if (!visibleIds.length) {
          this.showHistoryEmpty(listContainer, emptyText);
          return;
        }
        listContainer.innerHTML = "";
        renderMore();
      };

      listContainer.addEventListener(
        "scroll",
        () => {
          const nearBottom =
            listContainer.scrollTop + listContainer.clientHeight >=
            listContainer.scrollHeight - 200;
          if (nearBottom) renderMore();
        },
        { passive: true },
      );

      // One pipeline for both filters — historyMeta is read live, so entries
      // filled in later (by the backfill trickle) become matchable at once
      const matchesQuery = (id, q) => {
        if (id.includes(q)) return true;
        const m = historyMeta[id];
        return !!m && (
          (m.screen_name || "").toLowerCase().includes(q) ||
          (m.user_name || "").toLowerCase().includes(q) ||
          (m.tweet_text || "").toLowerCase().includes(q)
        );
      };
      // Entries saved before media snapshots existed have no type data — they
      // can only answer "All" honestly, so that's the only chip they match
      const matchesType = (id) => {
        if (typeFilter === "all") return true;
        const media = historyMeta[id]?.media;
        if (!Array.isArray(media) || !media.length) return false;
        return media.some((m) => (typeFilter === "photo"
          ? m?.type === "photo"
          : m?.type === "video" || m?.type === "animated_gif"));
      };
      const applyFilter = () => {
        const q = searchInput.value.trim().toLowerCase();
        const ids = allIds.filter((id) => matchesType(id) && (!q || matchesQuery(id, q)));
        resetList(ids, allIds.length ? "No matches." : undefined);
      };

      let searchTimer = null;
      searchInput.oninput = () => {
        searchWrap.classList.toggle("has-text", !!searchInput.value);
        clearTimeout(searchTimer);
        searchTimer = setTimeout(applyFilter, 150);
      };

      resetList(allIds);

      const footer = createElement(modal, "div", "", "tmd-footer");

      const leftGroup = createElement(footer, "div", "", "tmd-footer-group");

      const clearBtn = createElement(
        leftGroup,
        "button",
        "Clear History",
        "tmd-btn compact danger",
      );
      clearBtn.onclick = () => {
        if (confirm("Are you sure you want to clear all history?")) {
          this.historyClear();
          // Empty the closure's ID lists too, or a later search would
          // re-render rows for the deleted history
          allIds.length = 0;
          selected.clear();
          updateSelectionUI();
          resetList(allIds);
          this.showPreviewPlaceholder(previewContainer);
        }
      };

      // Bulk delete — one storage write for the whole selection, not one per
      // tweet (each write persists the entire history object)
      const deleteSelectedBtn = createElement(
        leftGroup,
        "button",
        "Delete Selected (0)",
        "tmd-btn compact danger",
      );
      deleteSelectedBtn.style.display = "none";
      deleteSelectedBtn.onclick = async () => {
        const ids = [...selected];
        if (!ids.length) return;
        if (!confirm(`Remove ${ids.length} tweet(s) and all their media from history?`)) return;

        await this.deleteHistoryEntries(ids);

        // One pass over the page's buttons for the whole selection, rather
        // than a document query per deleted id
        this.refreshVisibleButtons();
        ids.forEach((id) => onDeleted(id));
        const idSet = new Set(ids);
        listContainer.querySelectorAll(".tmd-history-row").forEach((r) => {
          if (idSet.has(r.dataset.id)) r.remove();
        });
        updateSelectionUI();
        if (!allIds.length) this.showHistoryEmpty(listContainer);
      };

      const exportBtn = createElement(
        leftGroup,
        "button",
        "Export JSON",
        "tmd-btn compact success",
      );
      exportBtn.onclick = async () => {
        exportBtn.disabled = true;
        exportBtn.textContent = "Exporting...";
        try {
          await this.exportHistory();
        } finally {
          exportBtn.disabled = false;
          exportBtn.textContent = "Export JSON";
        }
      };

      const importBtn = createElement(
        leftGroup,
        "button",
        "Import JSON",
        "tmd-btn compact",
      );
      importBtn.onclick = () => this.importHistory(() => {
        // Rebuild the viewer so imported entries appear
        removeOverlay();
        this.viewHistory();
      });

      const closeBtn = createElement(footer, "button", "Close", "tmd-btn compact");
      closeBtn.onclick = () => removeOverlay();

      // Opt-in: fill in author/text/thumbnails for entries downloaded before
      // snapshots existed. One request per 1.5s, and only while there's budget
      // to spare — the viewer must never be the reason a batch gets throttled
      if (await GM_getValue("backfill_history", false)) {
        const pending = allIds.filter((id) => !historyMeta[id]);
        let remaining = pending.length;
        const showRemaining = () => {
          backfillNote.style.display = remaining > 0 ? "" : "none";
          backfillNote.textContent = `Backfilling details: ${remaining} remaining`;
        };
        showRemaining();
        let unsaved = 0;
        for (const id of pending) {
          // Every dismissal path (Escape, backdrop, Close, a second modal)
          // detaches the overlay before anything else, so this one check
          // covers them all
          if (!overlay.isConnected) break;
          if (Date.now() < apiCooldownUntil) break;
          if (rateLimit.remaining !== null && rateLimit.remaining < 50) break;
          try {
            const json = await this.fetchJson(id);
            const tweet = json.legacy;
            const user = json.core?.user_results?.result?.legacy;
            if (tweet && user) {
              historyMeta[id] = this.buildHistoryMeta(tweet, user);
              unsavedMetaIds.add(id);
              // Persist in batches — one write per tweet is pure overhead
              if (++unsaved >= 10) {
                unsaved = 0;
                await this.historyMetaSave();
              }
            }
          } catch (err) {
            // A throttled response means stop; a deleted tweet just has
            // nothing to give and shouldn't hold up the rest
            if (/HTTP 429/.test(String(err?.message ?? ""))) break;
          }
          remaining--;
          showRemaining();
          await new Promise((r) => setTimeout(r, 1500));
        }
        if (unsaved > 0) await this.historyMetaSave();
        backfillNote.style.display = "none";
      }
    },

    createHistoryRow: function (
      realId,
      modal,
      listContainer,
      previewContainer,
      onDeleted,
      selected,
      onSelectionChange,
    ) {
      const row = document.createElement("div");
      row.className = "tmd-history-row";
      row.dataset.id = realId;

      // Bulk-selection checkbox. It must not open the preview — the row's
      // link handler is a separate affordance right next to it
      const check = createElement(row, "input", "checkbox", "tmd-history-check");
      check.checked = !!selected?.has(realId);
      check.title = "Select for bulk delete";
      check.onclick = (e) => e.stopPropagation();
      check.onchange = () => onSelectionChange?.(realId, check.checked);

      const rowMeta = historyMeta[realId];
      const link = createElement(row, "a", realId, "tmd-history-link");
      if (rowMeta?.screen_name) link.title = `@${rowMeta.screen_name}`;
      link.href = "#";
      link.onclick = async (e) => {
        e.preventDefault();

        // A later row click supersedes this one — its late response must not
        // append a stale card to the other row's preview
        this._previewReq = realId;

        listContainer
          .querySelectorAll(".tmd-history-row")
          .forEach((r) => r.classList.remove("active"));
        row.classList.add("active");

        // Build the card only AFTER the expand finishes: it fades in from
        // opacity 0 anyway, so nothing visible is lost, and the transition
        // stays free of layout work. The promise is stored so a click landing
        // mid-animation waits on the same transition
        if (!modal.classList.contains("tmd-expanded")) {
          this._expandDone = this.animateModal(modal, true);
        }
        await this._expandDone;
        if (this._previewReq !== realId) return;

        previewContainer.innerHTML = "";

        const closePreview = createElement(
          previewContainer,
          "div",
          "×",
          "tmd-preview-close",
        );
        closePreview.onclick = () => {
          this._previewReq = null; // a pending fetch must not render into it
          this._expandDone = this.animateModal(modal, false);
          listContainer
            .querySelectorAll(".tmd-history-row")
            .forEach((r) => r.classList.remove("active"));
          this.showPreviewPlaceholder(previewContainer);
        };

        // Meta-first: render the locally saved card instantly, then hydrate
        // with the full API card when the fetch lands. When the response is
        // already cached the fetch resolves in a microtask — skip the meta
        // card so the pane is built once, not twice back-to-back
        const savedMeta = historyMeta[realId];
        const isCached = jsonCache.has(realId);
        const cooling = !isCached && Date.now() < apiCooldownUntil;

        // Rate limited: show what's stored rather than firing a request that
        // will fail and deepen the limit
        if (cooling) {
          if (savedMeta) {
            this.createMetaPreviewCard(savedMeta, previewContainer);
            this.notePreviewFallback(previewContainer, true);
          } else {
            createElement(
              previewContainer,
              "div",
              `X is rate limiting requests — try again ${rateLimitResetText()}.`,
              "tmd-preview-loading",
            );
          }
          return;
        }

        let loading = null;
        if (savedMeta && !isCached) {
          this.createMetaPreviewCard(savedMeta, previewContainer);
        } else if (!savedMeta && !isCached) {
          loading = createElement(
            previewContainer,
            "div",
            "Loading preview...",
            "tmd-preview-loading",
          );
        }

        try {
          const json = await this.fetchJson(realId);
          const tweet = json.legacy;
          const user = json.core.user_results.result.legacy;
          if (!tweet || !user) throw new Error("Tweet unavailable");
          if (this._previewReq !== realId) return;

          loading?.remove();
          previewContainer.querySelector(".tmd-preview-card")?.remove();
          this.createPreviewCard(tweet, user, previewContainer);
        } catch (err) {
          if (this._previewReq !== realId) return;
          // A throttled request says nothing about the tweet — only an
          // unavailable one means it's gone
          const rateLimited = /HTTP 429/.test(String(err?.message ?? ""));
          if (!rateLimited) console.error(err);

          if (savedMeta) {
            // Build the card if the cached path skipped it, then say why
            if (!previewContainer.querySelector(".tmd-preview-card")) {
              this.createMetaPreviewCard(savedMeta, previewContainer);
            }
            this.notePreviewFallback(previewContainer, rateLimited);
          } else {
            const message = rateLimited
              ? `X is rate limiting requests — try again ${rateLimitResetText()}.`
              : "Error loading preview. Tweet might be deleted or private.";
            if (loading) loading.textContent = message;
            else createElement(previewContainer, "div", message, "tmd-preview-loading");
          }
        }
      };

      const extLink = createElement(row, "a", "↗", "tmd-history-ext");
      extLink.href = `https://x.com/i/web/status/${realId}`;
      extLink.target = "_blank";
      extLink.title = "Open in new tab";

      const delBtn = createElement(row, "button", "DELETE", "tmd-btn-sm");
      delBtn.onclick = async () => {
        if (confirm(`Remove ${realId} and all its media from history?`)) {
          await this.deleteHistoryEntries([realId]);
          row.remove();
          onDeleted?.(realId);
          if (historyCache.size === 0) {
            this.showHistoryEmpty(listContainer);
          }

          document
            .querySelectorAll(`.tmd-down[data-status-id="${realId}"]`)
            .forEach((imgBtn) => {
              this.status(imgBtn, "download", lang.download);
            });
        }
      };

      return row;
    },

    // Expands/collapses the history modal, suppressing the backdrop blur for
    // the duration (see .tmd-animating)
    animateModal: function (modal, expand) {
      modal.classList.add("tmd-animating");
      modal.classList.toggle("tmd-expanded", expand);
      return this.awaitModalExpand(modal).then(() => {
        modal.classList.remove("tmd-animating");
      });
    },

    // Appends the reason a preview is showing the locally saved copy
    notePreviewFallback: function (container, rateLimited) {
      const card = container.querySelector(".tmd-preview-card");
      if (!card || card.querySelector(".tmd-card-offline")) return;
      createElement(
        card,
        "div",
        rateLimited
          ? "Saved copy — X is rate limiting requests right now."
          : "Saved copy — the tweet may be deleted or private.",
        "tmd-card-date tmd-card-offline",
      );
    },

    // Resolves when the modal's expand transition finishes (or after a
    // fallback timeout, in case transitions are disabled or interrupted)
    awaitModalExpand: function (modal) {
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
    },

    // Preview card built from locally saved metadata (no API — rendered
    // instantly before hydration, and kept when the tweet has been deleted)
    createMetaPreviewCard: function (meta, container) {
      const card = createElement(container, "div", "", "tmd-preview-card");

      const header = createElement(card, "div", "", "tmd-card-header");
      if (typeof meta.avatar === "string" && meta.avatar.startsWith("https://")) {
        const avatar = createElement(header, "img", "", "tmd-card-avatar");
        avatar.src = meta.avatar;
      }
      const userInfo = createElement(header, "div", "", "tmd-card-user");
      createElement(userInfo, "div", meta.user_name || "(unknown)", "tmd-card-name");
      createElement(userInfo, "div", `@${meta.screen_name}`, "tmd-card-handle");

      createElement(card, "div", meta.tweet_text || "(no text)", "tmd-card-text");

      // Media thumbnails snapshotted at download time (imported entries are
      // untrusted, hence the https filter before assigning to src)
      if (Array.isArray(meta.media)) {
        const thumbs = meta.media.filter(
          (m) => typeof m?.thumb === "string" && m.thumb.startsWith("https://"),
        );
        if (thumbs.length) {
          const mediaContainer = createElement(card, "div", "", "tmd-card-media");
          // More than four (a post goes to twenty photos) are the "many" grid
          mediaContainer.classList.add(`tmd-media-${thumbs.length > 4 ? "many" : thumbs.length}`);
          thumbs.forEach((m) => {
            const img = createElement(mediaContainer, "img", "", "tmd-card-img");
            img.src = m.thumb;
          });
        }
      }

      createElement(
        card,
        "div",
        meta.tweet_date
          ? new Date(meta.tweet_date).toLocaleString()
          : `Saved ${new Date(meta.timestamp).toLocaleString()}`,
        "tmd-card-date",
      );
    },

    createPreviewCard: function (tweet, user, container) {
      const card = createElement(container, "div", "", "tmd-preview-card");

      const header = createElement(card, "div", "", "tmd-card-header");
      const avatar = createElement(header, "img", "", "tmd-card-avatar");
      avatar.src = user.profile_image_url_https;
      const userInfo = createElement(header, "div", "", "tmd-card-user");
      const nameEl = createElement(userInfo, "div", "", "tmd-card-name");
      nameEl.textContent = user.name;
      const handleEl = createElement(userInfo, "div", "", "tmd-card-handle");
      handleEl.textContent = `@${user.screen_name}`;

      const fullText = tweet.full_text || "";
      const textEl = createElement(card, "div", "", "tmd-card-text");
      textEl.textContent = fullText;

      const media = tweet.extended_entities?.media || tweet.media;
      if (media && media.length) {
        const mediaContainer = createElement(card, "div", "", "tmd-card-media");
        mediaContainer.classList.add(`tmd-media-${media.length > 4 ? "many" : media.length}`);

        media.forEach((m) => {
          const img = createElement(mediaContainer, "img", "", "tmd-card-img");
          img.src = m.media_url_https;
        });
      }

      const date = new Date(tweet.created_at);
      createElement(card, "div", date.toLocaleString(), "tmd-card-date");
    },

    // ==========================================
    // Export
    // ==========================================
    exportHistory: async function () {
      try {
        // Use cache for export
        const historyList = Array.from(historyCache);
        if (!historyList.length) return;

        // Uniqueify tweet IDs (strip _index) to ensure we only fetch each tweet once
        const uniqueTweetIds = Array.from(
          new Set(historyList.map((id) => id.split("_")[0])),
        );

        const jsonContent = [];
        const BATCH_SIZE = 10;
        for (let i = 0; i < uniqueTweetIds.length; i += BATCH_SIZE) {
          const batch = uniqueTweetIds.slice(i, i + BATCH_SIZE);
          const results = await Promise.all(
            batch.map((id) => this.generateLogEntry(id)),
          );
          jsonContent.push(...results.filter((entry) => entry !== null));
        }

        const blob = new Blob([JSON.stringify(jsonContent, null, 4)], {
          type: "application/json;charset=utf-8",
        });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `twitter_download_history_(${uniqueTweetIds.length}).json`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      } catch (error) {
        console.error("Error exporting history:", error);
        alert("An error occurred while exporting JSON history.");
      }
    },

    // Import history from a previously exported JSON file. Accepts the export
    // format (array of {tweet_id, screen_name, ...}) and plain arrays of ID
    // strings. Merges without overwriting existing entries.
    importHistory: function (onDone) {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".json,application/json";
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const data = JSON.parse(reader.result);
            if (!Array.isArray(data)) throw new Error("Expected a JSON array");

            const ids = [];
            let metaAdded = false;
            for (const entry of data) {
              const id = typeof entry === "string" ? entry : entry?.tweet_id;
              if (typeof id !== "string" || !/^\d+(_\d+)?$/.test(id)) continue;
              ids.push(id);
              const base = id.split("_")[0];
              if (entry && typeof entry === "object" && entry.screen_name && !historyMeta[base]) {
                const meta = {
                  screen_name: String(entry.screen_name),
                  user_name: String(entry.user_name ?? ""),
                  tweet_text: String(entry.tweet_text ?? ""),
                  timestamp: Date.now(),
                };
                // Rich-snapshot fields are optional and untrusted — validate
                // shape here; the viewer additionally https-filters thumbs
                if (Number.isFinite(entry.tweet_date)) meta.tweet_date = entry.tweet_date;
                if (typeof entry.avatar === "string" && entry.avatar.startsWith("https://")) {
                  meta.avatar = entry.avatar;
                }
                if (Array.isArray(entry.media)) {
                  const media = entry.media
                    .filter((m) => typeof m?.thumb === "string" && m.thumb.startsWith("https://"))
                    .map((m) => ({ thumb: m.thumb, type: String(m.type ?? "photo") }));
                  if (media.length) meta.media = media;
                }
                historyMeta[base] = meta;
                metaAdded = true;
              }
            }

            const prevSize = historyCache.size;
            await this.historyAdd(ids, true);
            if (metaAdded) await this.historyMetaSave(true);

            // Refresh visible buttons to reflect imported entries
            this.refreshVisibleButtons();

            alert(`TMD: Imported ${historyCache.size - prevSize} new history entries.`);
            if (onDone) onDone();
          } catch (err) {
            console.error("TMD: History import failed", err);
            alert("TMD: Could not import — not a valid history JSON file.");
          }
        };
        reader.readAsText(file);
      };
      input.click();
    },

    generateLogEntry: async function (id) {
      // Ensure we use the base tweet ID even if an individual media ID is passed
      const tweet_id = id.split("_")[0];

      // Metadata snapshotted at download time — no API fetch needed, and it
      // still works for deleted tweets
      const meta = historyMeta[tweet_id];
      if (meta?.screen_name) {
        const entry = {
          screen_name: meta.screen_name,
          user_name: meta.user_name,
          tweet_text: meta.tweet_text,
          tweet_id: tweet_id,
          url: `https://x.com/${meta.screen_name}/status/${tweet_id}`,
        };
        // Carry the rich snapshot so an import restores full previews
        if (meta.tweet_date) entry.tweet_date = meta.tweet_date;
        if (meta.avatar) entry.avatar = meta.avatar;
        if (meta.media) entry.media = meta.media;
        return entry;
      }

      try {
        const json = await this.fetchJson(tweet_id);
        const tweet = json.legacy;
        const user = json.core.user_results.result.legacy;

        // Clean inputs
        const user_name = cleanText(user.name);
        const full_text = cleanText(
          tweet.full_text
            .replace(RE_NEWLINE, " ")
            .replace(RE_TCO_URL, ""),
        );

        return {
          screen_name: user.screen_name,
          user_name: user_name,
          tweet_text: full_text,
          tweet_id: tweet_id,
          url: `https://x.com/${user.screen_name}/status/${tweet_id}`,
        };
      } catch {
        return {
          tweet_id: tweet_id,
          url: `https://x.com/i/web/status/${tweet_id}`,
          error: "Could not fetch details",
        };
      }
    },

    // ==========================================
    // DOM Detection & UI Injection
    // ==========================================
    // Scans one article for download/share button injection. `seen` dedupes
    // within a single observer drain — React churn queues many DIVs under the
    // same article, and each used to trigger a full identical re-scan
    scanArticle: function (article, seen) {
      // A nested article (X's new web client: a quote's, or the post inside
      // a repost's) is scanned as the post it belongs to
      article = outerArticle(article) ?? article;
      if (seen) {
        if (seen.has(article)) return;
        seen.add(article);
      }
      const statusLink = getStatusLink(article);
      if (!statusLink) return;
      this.addButtonTo(article, statusLink);
      this.addShareButton(article, statusLink);
    },

    detect: function (node, seen) {
      const tag = node.tagName;

      if (tag === "ARTICLE") {
        this.scanArticle(node, seen);
        return;
      }

      if (tag === "LI" && node.getAttribute("role") === "listitem") {
        if (!seen?.has(node)) {
          seen?.add(node);
          this.addButtonToMedia([node]);
        }
        return;
      }

      // X's new web client lists its posts in plain <li>s, so one is read
      // like a DIV. It also adds a whole timeline at once (the UL, or the
      // SECTION or MAIN around it) when a page or a tab opens, and those
      // posts are added by no later mutation, so the containers are read too
      const leaf = tag === "A" || tag === "IMG" || tag === "VIDEO" || tag === "BUTTON";
      if (!leaf && tag !== "DIV" && tag !== "LI" && tag !== "UL" && tag !== "SECTION" && tag !== "MAIN") return;

      // Skip our own injected elements — inserting them retriggers the observer
      if (node.closest(".tmd-down, .tmd-share, .tmd-notifier, .tmd-overlay, .tmd-wn-modal, .tmd-more-item, .tmd-drop")) {
        return;
      }

      // A link, a picture or a control that arrives in a post already on the
      // page (the new client fills posts in this way): scan that post again,
      // once per drain
      if (leaf) {
        const post = node.closest("article");
        if (post) this.scanArticle(post, seen);
        return;
      }

      // DIV: one subtree query finds articles, listitems, expanded
      // images/videos and the open More menu. Batch insertions can contain
      // several of each.
      let sawArticle = false;
      let listitems = null;
      node.querySelectorAll(DETECT_SELECTOR).forEach((el) => {
        if (el.tagName === "ARTICLE") {
          sawArticle = true;
          this.scanArticle(el, seen);
        } else if (el.getAttribute("role") === "listitem") {
          if (!seen?.has(el)) {
            seen?.add(el);
            (listitems ??= []).push(el);
          }
        } else if (el.tagName === "A") {
          this.addMoreMenuItems(el);
        } else if (el.matches(VIEWER_SELECTOR)) {
          this.addButtonToViewer(el);
        } else if (el.matches(IMMERSIVE_LIKE_SELECTOR)) {
          this.addButtonToImmersive(el.parentElement, seen);
        } else {
          this.addButtonToExpandedImage(el);
        }
      });

      // A DIV inserted inside an existing article carries no article in its
      // subtree — rescan the ancestor (deduped per drain via `seen`)
      if (!sawArticle) {
        const article = node.closest("article");
        if (article) this.scanArticle(article, seen);
      }

      // The new web client's grid cell is a DIV: X may add the cell itself,
      // or something inside one that is already there
      const cell = node.closest('div[role="list"] > div[role="listitem"]');
      if (cell && !seen?.has(cell)) {
        seen?.add(cell);
        (listitems ??= []).push(cell);
      }

      if (listitems) this.addButtonToMedia(listitems);

      // X's new web client's photo viewer, when media arrives inside it (the
      // query above finds it when it opens)
      const viewer = node.closest(VIEWER_SELECTOR);
      if (viewer && !seen?.has(viewer)) {
        seen?.add(viewer);
        this.addButtonToViewer(viewer);
      }

      // ...and of its video viewer, when a card re-renders inside the feed
      // (the cards are few, and each rail is read once per drain)
      const feed = node.closest(IMMERSIVE_SELECTOR);
      if (feed) {
        feed.querySelectorAll('[data-engagement-action="like"]')
          .forEach((like) => this.addButtonToImmersive(like.parentElement, seen));
      }

      if (node.getAttribute("aria-label") === "Image") {
        this.addButtonToExpandedImage(node);
      }
      // Expanded/modal videos (e.g. carousel video slides)
      if (node.dataset?.testid === "videoPlayer" || node.dataset?.testid === "videoComponent") {
        this.addButtonToExpandedImage(node);
      }
    },

    // Adds the script's entries to the sidebar's More menu, below the
    // separator the menu ends with. X rebuilds the menu on every open, so the
    // rows are cloned from its own "Settings and privacy" row each time: in
    // the native theme they are X's own row, in whatever display mode X is
    // using, and the stylesheet restyles them for OG Theme Mode. Each row
    // carries both themes' glyphs, so the theme switches by a class flip
    // even while the menu is open. A clone carries no React handlers, so its
    // href would be a full page load — it becomes a keyboard-reachable menu
    // item instead. If X changes the row's shape, nothing is added rather
    // than something broken (the userscript menu commands remain)
    addMoreMenuItems: function (settingsLink) {
      const row = settingsLink.parentElement;
      const list = row?.parentElement;
      if (!list || list.querySelector(".tmd-more-item")) return;
      const menu = settingsLink.closest('[role="menu"]');

      const build = (label, icon, action) => {
        const item = row.cloneNode(true);
        const link = item.querySelector("a");
        const fresh = !!link?.matches('[data-slot="xds-menu-item"]');
        const svg = item.querySelector("svg");
        let path = item.querySelector("svg path");
        let text = item.querySelector("span");
        if (fresh && link) {
          // The new web client's row: its label is the element that holds
          // text and nothing else (a span there may wrap the icon), and its
          // glyph may be drawn with something other than a path
          text = [...link.querySelectorAll("*")].find((el) => !el.children.length && !el.closest("svg") && el.textContent.trim()) ?? null;
          if (svg && !path) {
            svg.replaceChildren();
            path = svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"));
          }
        }
        // (a new-client row drawn with no svg at all still gets its label)
        if (!link || !text || (!path && !(fresh && !svg))) return null;
        item.classList.add("tmd-more-item");
        text.classList.add("tmd-more-label");
        link.removeAttribute("href");
        link.removeAttribute("data-testid");
        // (a clone must not repeat the id X's menu knows its row by, nor
        // carry the highlight the row had when it was copied)
        link.removeAttribute("id");
        link.removeAttribute("data-highlighted");
        link.setAttribute("role", "menuitem");
        link.tabIndex = 0;
        if (path) {
          const ogPath = path.cloneNode(false);
          path.setAttribute("class", "native");
          path.setAttribute("d", icon.native);
          ogPath.setAttribute("class", "og");
          ogPath.setAttribute("d", icon.og);
          ogPath.setAttribute("fill-rule", "evenodd");
          path.after(ogPath);
        }
        text.textContent = label;
        const run = (e) => {
          e.preventDefault();
          e.stopPropagation();
          closeMoreMenu(menu);
          action();
        };
        link.addEventListener("click", run);
        link.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") run(e);
        });
        return item;
      };

      const items = [
        build(lang.more_settings, MORE_ICONS.settings, () => this.settings()),
        build(lang.more_history, MORE_ICONS.history, () => this.viewHistory()),
      ];
      if (items.includes(null)) return;
      list.append(...items);
    },

    // X's new web client's photo viewer: a modal whose media pane holds the
    // slides, beside a side panel that holds the post. The pane gets the one
    // button, which reads the post and photo off the URL as the old viewer's
    // does (the slides are found as the parent of the slide that holds the
    // first photo or video outside a post)
    addButtonToViewer: function (dialog) {
      if (!RE_VIEWER_PATH.test(location.pathname)) return;
      const media = [...dialog.querySelectorAll('img[src*="pbs.twimg.com/media/"], video')].find((el) => !el.closest("article"));
      const slide = media?.closest('[tabindex="-1"]');
      const pane = slide && slide !== dialog ? slide.parentElement?.parentElement : null;
      if (!pane || pane === dialog || !dialog.contains(pane)) return;
      this.addButtonToExpandedImage(pane);
    },

    // X's new web client's video viewer: each card's rail of engagement
    // controls (Like, Reply, Repost, View count, Bookmark, Share) ends with
    // the post's download button, which downloads as an action bar's does.
    // A card has no article and no permalink, so its post is the one its View
    // count link names (/status/<id>/analytics), else its reply link's
    // in_reply_to. X may hand a rail to another post, so a button for any
    // other id is replaced
    addButtonToImmersive: function (rail, seen) {
      if (!rail || seen?.has(rail)) return;
      seen?.add(rail);
      const statusId = immersiveStatusId(rail);
      if (!statusId) return;
      let existingBtn = rail.querySelector(".tmd-down.tmd-btn-wrap");
      if (existingBtn && existingBtn.dataset.statusId !== statusId) {
        existingBtn.remove();
        existingBtn = null;
      }
      const isExist = isDownloaded(statusId);
      if (existingBtn) {
        // A failed button stays red until its media is in history, as an
        // action bar's does
        if (!existingBtn.classList.contains("loading")
            && !(existingBtn.classList.contains("failed") && !isExist)) {
          this.status(existingBtn, isExist ? "completed" : "download", isExist ? lang.completed : lang.download);
        }
        return;
      }
      const btn_down = this.createButton("download", statusId, { size: 20 });
      btn_down.classList.add("tmd-btn-wrap", "tmd-immersive");
      rail.appendChild(btn_down);
      this.status(btn_down, isExist ? "completed" : "download", isExist ? lang.completed : lang.download);
      btn_down.querySelector("button").onclick = () => this.click(btn_down, statusId);
    },

    addButtonToExpandedImage: function (container) {
      // Check if button already exists
      if (container.querySelector(".tmd-down.tmd-img")) return;

      // Fix: Prevent running on feed images/videos which are handled by addButtonTo
      if (container.closest('a[href*="/photo/"]')) return;
      if (container.closest("article")) return;

      // Click Handler
      const handleClick = (e, btn) => {
        e.preventDefault();
        e.stopPropagation();
        const url = window.location.href;
        const statusId = getId(url);
        const index = getIndex(url);

        // Update dataset for sync (in case URL changed without DOM rebuild)
        btn.dataset.statusId = statusId;
        btn.dataset.imgUid = `${statusId}_${index}`;

        this.click(btn, statusId, index);
      };

      // Initial Setup
      const url = window.location.href;
      const statusId = url.includes("/status/") ? getId(url) : "unknown";
      const index = getIndex(url);

      // Create Button (Size 24px for expanded modal)
      const imgUid = `${statusId}_${index}`;
      const btn_down = this.createButton("download", statusId, { imgUid, size: 24 });
      btn_down.classList.add("tmd-modal-btn");
      btn_down.onclick = (e) => handleClick(e, btn_down);

      // Check Status
      if (statusId !== "unknown") {
        const isExist = isDownloaded(statusId, imgUid);
        this.status(btn_down, isExist ? "completed" : "download");
      }

      // Modal carousels reuse this container across photos (URL changes, DOM
      // doesn't) — refresh identity and state as the user moves to interact
      btn_down.addEventListener("mouseenter", () => {
        if (btn_down.classList.contains("loading")) return;
        const href = window.location.href;
        const sid = href.includes("/status/") ? getId(href) : "unknown";
        const idx = getIndex(href);
        const uid = `${sid}_${idx}`;
        btn_down.dataset.statusId = sid;
        btn_down.dataset.imgUid = uid;
        if (sid !== "unknown") {
          this.status(btn_down, isDownloaded(sid, uid) ? "completed" : "download");
        }
      });

      container.classList.add("tmd-img-parent");
      container.appendChild(btn_down);
    },

    addButtonTo: function (article, statusLink = getStatusLink(article)) {
      if (!statusLink) return;

      const statusId = getId(statusLink.href);
      const mainBtn = this.addMainButton(article, statusId);
      const allImagesDownloaded = this.addImageButtons(article, statusId);

      if (allImagesDownloaded && mainBtn && !isDownloaded(statusId)) {
        this.status(mainBtn, "completed", lang.completed);
      }

      // Keyboard shortcuts: give the buttons this scan placed (a quoted
      // video's included) their keys
      if (keysEnabled) labelShortcutButtons(article);
    },

    addMainButton: function (article, statusId) {
      if (!article.querySelector(MEDIA_SELECTOR)) return null;

      const actionBar = findActionBar(article);
      if (!actionBar) return null;
      const btn_group = actionBar.bar;

      let existingBtn = btn_group.querySelector(".tmd-down:not(.tmd-img)");

      if (existingBtn && existingBtn.dataset.statusId !== statusId) {
        existingBtn.remove();
        existingBtn = null;
      }

      const isExist = isDownloaded(statusId);

      if (!existingBtn) {
        const btn_down = this.createButton("download", statusId, { size: 18 });
        btn_down.classList.add("tmd-btn-wrap");

        actionBar.slot.appendChild(btn_down);
        this.status(
          btn_down,
          isExist ? "completed" : "download",
          isExist ? lang.completed : lang.download,
        );
        btn_down.querySelector("button").onclick = () => this.click(btn_down, statusId);
        return btn_down;
      } else {
        // A rescan leaves a failed button red, with its reason in the
        // tooltip, until its media is in history (a retry, another tab)
        if (!existingBtn.classList.contains("loading")
            && !(existingBtn.classList.contains("failed") && !isExist)) {
          this.status(
            existingBtn,
            isExist ? "completed" : "download",
            isExist ? lang.completed : lang.download,
          );
        }
        return existingBtn;
      }
    },

    addImageButtons: function (article, statusId) {
      const imgs = mediaElements(article);
      if (imgs.length === 0) return false;

      let allImagesDownloaded = true;
      let mainMediaSeen = 0; // media position within the main tweet only

      imgs.forEach((img) => {
        const quoteBox = img.closest('div[role="link"]');
        const isQuoted = !!(quoteBox && article.contains(quoteBox));
        if (!isQuoted) mainMediaSeen++;

        let urlParts;
        if (img.tagName === "A") {
          // Photo anchors carry their own status ID, so quoted photos resolve
          // to the quoted tweet correctly
          urlParts = img.href.split("/status/");
        } else {
          // Quoted-tweet videos expose no href with their real status ID
          // (quote boxes with videos contain no permalink at all) — give them
          // a button that resolves the quoted tweet through the API instead
          if (isQuoted) {
            this.addQuotedVideoButton(img, statusId);
            // Unverifiable from the DOM — must never count as "downloaded",
            // or media-less tweets quoting a video show a false completed state
            allImagesDownloaded = false;
            return;
          }
          urlParts = [null, statusId + "/video/" + mainMediaSeen];
        }

        if (urlParts.length < 2) {
          allImagesDownloaded = false; // unknown state must not count as done
          return;
        }

        const specificId = urlParts[1].split("/")[0];
        const index = getIndex("https://x.com/status/" + urlParts[1]);
        const imgUid = `${specificId}_${index}`;

        const isExist = isDownloaded(specificId, imgUid);
        if (!isExist) allImagesDownloaded = false;

        const parent = img.parentNode;
        let existingImgBtn = parent.querySelector(".tmd-down.tmd-img");

        if (existingImgBtn && existingImgBtn.dataset.imgUid !== imgUid) {
          existingImgBtn.remove();
          existingImgBtn = null;
        }

        if (!existingImgBtn) {
          const btn_down = this.createButton("download", specificId, { imgUid, size: 24 });

          // The videoComponent itself (not its parent!) gets position:relative
          // so the overlay button has a nearby anchor without disturbing the
          // player's own absolutely-positioned layers
          if (img.tagName === "DIV") {
            img.style.position = "relative";
          }

          parent.classList.add("tmd-img-parent");
          parent.appendChild(btn_down);
          this.status(btn_down, isExist ? "completed" : "download");

          btn_down.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.click(btn_down, specificId, index);
          };
        } else if (!existingImgBtn.classList.contains("loading")
            && !(existingImgBtn.classList.contains("failed") && !isExist)) {
          this.status(existingImgBtn, isExist ? "completed" : "download");
        }
      });

      return allImagesDownloaded;
    },

    // Overlay button for a video inside a quoted tweet. The markup carries no
    // usable status ID for it, so the ID comes from `readQuotedId` (the page's
    // own render data) or a stored mapping; failing both, the click runs the
    // full pipeline against the OUTER tweet and resolveMediaSource resolves
    // the quoted tweet via the API, with click() then storing the real ID on
    // the button (see tmd-quoted).
    addQuotedVideoButton: function (img, outerStatusId) {
      const parent = img.parentNode;
      if (!parent) return;

      let existingBtn = parent.querySelector(".tmd-down.tmd-img");
      // ownerStatusId stays the OUTER id even after dataset.statusId is
      // rewritten to the resolved quoted id — it's the stable recycle check
      if (existingBtn && existingBtn.dataset.ownerStatusId !== outerStatusId) {
        existingBtn.remove();
        existingBtn = null;
      }

      let mappedId = quotedIdMap[outerStatusId];
      if (!mappedId) {
        // X's new web client puts the quoted tweet's permalink in its quote
        // box; the old client's has none, and there the render data names it
        const quoteBox = img.closest('div[role="link"]');
        const quoteLink = quoteBox && getStatusLink(quoteBox);
        const linkedId = quoteLink ? getId(quoteLink.href) : "";
        mappedId = RE_DIGITS_ONLY.test(linkedId) && linkedId !== outerStatusId
          ? linkedId
          : quoteBox && readQuotedId(quoteBox, outerStatusId);
        if (mappedId) recordQuotedId(outerStatusId, mappedId);
      }

      if (existingBtn) {
        // An ID resolved since injection can settle the state now
        if (mappedId && !existingBtn.classList.contains("loading")
            && !(existingBtn.classList.contains("failed") && !isDownloaded(mappedId))) {
          existingBtn.dataset.statusId = mappedId;
          this.status(
            existingBtn,
            isDownloaded(mappedId) ? "completed" : "download",
          );
        }
        return;
      }

      const btn_down = this.createButton("download", outerStatusId, { size: 24 });
      btn_down.classList.add("tmd-img", "tmd-quoted");
      btn_down.dataset.ownerStatusId = outerStatusId;
      if (mappedId) {
        btn_down.dataset.statusId = mappedId;
        if (isDownloaded(mappedId)) this.status(btn_down, "completed");
      }

      img.style.position = "relative";
      parent.classList.add("tmd-img-parent");
      parent.appendChild(btn_down);

      btn_down.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.click(btn_down, btn_down.dataset.statusId || outerStatusId);
      };
    },

    addButtonToMedia: function (listitems) {
      listitems.forEach((li) => {
        // (a listitem inside a post is none of the grid's)
        if (li.tagName === "DIV" && li.closest("article")) return;
        const statusLink = li.querySelector('a[href*="/status/"]');
        if (!statusLink) return;

        const statusId = getId(statusLink.href);
        const isExist = isDownloaded(statusId);

        let existingBtn = li.querySelector(".tmd-down.tmd-media");

        // Cleanup Stale Button
        if (existingBtn && existingBtn.dataset.statusId !== statusId) {
          existingBtn.remove();
          existingBtn = null;
        }

        if (!existingBtn) {
          const btn_down = this.createButton("download", statusId, { size: 18 });
          btn_down.classList.add("tmd-media");

          this.status(
            btn_down,
            isExist ? "completed" : "download",
            isExist ? lang.completed : lang.download,
          );
          // The new web client's cell: the button goes in the cell's
          // div[role="link"], which is positioned (the cell itself may not
          // be), so its click and keys are kept from that link
          const linkBox = li.tagName === "DIV" ? li.querySelector(':scope > div[role="link"]') : null;
          if (linkBox) {
            linkBox.appendChild(btn_down);
            btn_down.onclick = (e) => {
              e.preventDefault();
              e.stopPropagation();
              this.click(btn_down, statusId);
            };
            btn_down.addEventListener("keydown", (e) => {
              if (e.key === "Enter" || e.key === " ") e.stopPropagation();
            });
          } else {
            li.appendChild(btn_down);
            btn_down.onclick = () => this.click(btn_down, statusId);
          }
        } else if (!existingBtn.classList.contains("loading")
            && !(existingBtn.classList.contains("failed") && !isExist)) {
          this.status(
            existingBtn,
            isExist ? "completed" : "download",
            isExist ? lang.completed : lang.download,
          );
        }

        // Keyboard shortcuts: the cell's button reads DD
        if (keysEnabled) labelShortcutButtons(li);
      });
    },

    addShareButton: function (article, statusLink) {
      if (!shareEnabled) return;
      statusLink = statusLink ?? getStatusLink(article);
      if (!statusLink) return;

      const statusId = getId(statusLink.href);

      // Find the header row via the "..." menu (always present)
      // Caret DOM: button → div → div → more-wrapper → inner row (4 levels up)
      const caret = article.querySelector('[data-testid="caret"]');
      let headerRow, insertRef;
      if (caret) {
        headerRow = caret.parentElement?.parentElement?.parentElement?.parentElement;
        if (!headerRow || headerRow === article) return;

        // Insert before grok wrapper if present, otherwise before more wrapper
        const grokBtn = headerRow.querySelector('[aria-label="Grok actions"]');
        if (grokBtn) {
          // Grok is always: button → wrapper → headerRow, so wrapper = parent
          insertRef = grokBtn.parentElement;
        } else {
          // More wrapper is 3 levels up from caret
          insertRef = caret.parentElement?.parentElement?.parentElement;
        }
      } else {
        // X's new web client: the header's More is the post's first menu
        // trigger outside its action bar, its quote boxes and its videos
        // (Repost, Share and a player's Settings are menu triggers too). The
        // button goes in front of it, in the group that holds it
        // (a menu trigger is told by its data-slot or, failing that, its
        // aria-haspopup; the bar by its engagement marks or as findActionBar
        // finds it)
        const players = [...article.querySelectorAll("video")].map((v) => v.parentElement);
        const bar = findActionBar(article)?.bar;
        const more = [...article.querySelectorAll('button[data-slot="xds-menu-trigger"], button[aria-haspopup="menu"]')].find((btn) => {
          if (btn.closest("[data-engagement-action]") || bar?.contains(btn)) return false;
          if (isQuoteBox(btn.closest('div[role="link"]'))) return false;
          return !players.some((player) => player?.contains(btn));
        });
        if (!more?.parentElement) return;
        headerRow = more.parentElement;
        insertRef = more;
      }

      // Check for existing share button in the entire article, handle stale
      let existingBtn = article.querySelector(".tmd-share");
      if (existingBtn && existingBtn.dataset.statusId !== statusId) {
        existingBtn.remove();
        existingBtn = null;
      }
      if (existingBtn) return;

      // Create share link button
      const btn = this.createButton("share", statusId);
      btn.title = lang.share_link;

      headerRow.insertBefore(btn, insertRef);

      // Click handler
      btn.querySelector("button").onclick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await this.copyShareLink(statusLink.href, btn);
      };
    },

    copyShareLink: async function (originalUrl, btn) {
      if (btn.classList.contains("copied")) return;

      const domain = await GM_getValue("share_domain", "x.com");
      let targetDomain = domain;
      if (domain === "custom") {
        targetDomain = (await GM_getValue("share_domain_custom", "")).trim() || "x.com";
      }
      // The hostname setter silently ignores invalid values — validate so a
      // bad custom domain falls back instead of copying the URL unchanged
      if (!RE_HOSTNAME.test(targetDomain)) targetDomain = "x.com";

      // Replace the hostname in the URL
      const url = new URL(originalUrl);
      url.hostname = targetDomain;
      // Ensure protocol is https
      url.protocol = "https:";
      const shareUrl = url.toString();

      // Copy to clipboard
      let copied = true;
      try {
        await navigator.clipboard.writeText(shareUrl);
      } catch {
        // Fallback for insecure contexts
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
        setTimeout(() => { btn.title = lang.share_link; }, 2000);
        return;
      }

      // Visual feedback: swap to copied state for 2 seconds
      btn.classList.remove("copy");
      btn.classList.add("copied");
      btn.title = lang.share_copied;
      setTimeout(() => {
        btn.classList.remove("copied");
        btn.classList.add("copy");
        btn.title = lang.share_link;
      }, 2000);
    },

    // ==========================================
    // User Interactions
    // ==========================================
    // With `keys` (the keyboard_shortcuts setting) the buttons take the keys 1
    // and 2, each shows its key as a keycap (the data-tmd-key attribute the
    // stylesheet draws), focus moves to the first button, and the page gets
    // no keydown or keypress but Escape's while the dialog is open (keyups
    // are not stopped): see trapDialogKeys
    selectTweetDialog: function (originalUser, quotedUser, keys) {
      return new Promise((resolve) => {
        // Dismissal (escape / click outside / cancel) resolves null; the
        // choice buttons resolve first, making the onClose resolve a no-op.
        // Every way out ends in the overlay's close callback, which lets go
        // of the key trap and the focus guard
        let untrap = null;
        let unhold = null;
        const { overlay, removeOverlay } = createModalOverlay(() => {
          if (untrap) untrap();
          if (unhold) unhold();
          resolve(null);
        });
        const close = (value) => {
          resolve(value);
          removeOverlay();
        };
        // What each key presses, built as the controls are: the keycap text
        // a control shows and, for a key that presses it, that key
        const handlers = {};
        const bind = (el, text, key) => {
          if (!keys) return;
          el.setAttribute("data-tmd-key", text);
          if (key) handlers[key] = () => el.click();
        };

        const dialog = createElement(overlay, "div", "", "tmd-modal");
        const title = createElement(dialog, "h3");
        title.textContent = lang.choose;

        const container = document.createElement("div");
        container.style.cssText =
          "display:flex;flex-direction:column;gap:12px;";

        const createBtn = (text, type) => {
          const btn = document.createElement("button");
          btn.textContent = text;
          btn.className = `tmd-btn ${type || ""}`;
          return btn;
        };

        const originalBtn = createBtn(`${lang.original} (by ${originalUser})`);
        originalBtn.onclick = () => close("original");

        const quotedBtn = createBtn(
          `${lang.quote} (by ${quotedUser})`,
          "secondary",
        );
        quotedBtn.onclick = () => close("quoted");

        const cancelBtn = createBtn(`${lang.cancel}`, "text");
        cancelBtn.onclick = () => close(null);

        bind(originalBtn, "1", "1");
        bind(quotedBtn, "2", "2");
        bind(cancelBtn, "Esc");

        container.append(originalBtn, quotedBtn, cancelBtn);
        dialog.appendChild(container);
        // The overlay is already in the page and has taken note of what had
        // the focus, so closing hands it back there. Enter then presses the
        // focused button natively: no handler of its own. Tab stays inside
        // the dialog (holdDialogFocus)
        if (keys) {
          originalBtn.focus();
          untrap = trapDialogKeys(document.defaultView, handlers);
          unhold = holdDialogFocus(overlay, originalBtn);
        }
      });
    },

    // The whole-tweet dialog for a multi-photo tweet, shared by two
    // independent settings. `pick` makes every thumbnail a toggle (all
    // selected to start) so only some photos download; `combine` adds the
    // stitch-into-one-image buttons and a checkbox to reverse the join order
    // (posters upload split images in either order), with `hint`
    // ("row"/"column", from combineLayoutHint) deciding which combine button
    // comes first. With both on, the pick is what gets combined. `thumbs` are
    // the tiles' preview URLs: numbered in join order when combining, ticked
    // when only picking. Resolves { layout: "separate" | "row" | "column",
    // reverse, picked } — `picked` being the selected 0-based indices in
    // tweet order — or null on dismissal. With `keys` (the keyboard_shortcuts
    // setting) the dialog also takes keys, each shown as a keycap (the
    // data-tmd-key attribute the stylesheet draws): 1 to 9 and 0 toggle that
    // photo in tweet order whatever Reverse did (only when picking, since
    // only then are the tiles toggles), A selects or deselects all (picking),
    // R reverses, C combines side by side and V top to bottom (combining; V
    // is bound to its button, not to its place, which follows `hint`), Esc
    // cancels through the overlay's own Escape handling and Enter is the
    // browser's: focus moves to the main button once the dialog is up. A key
    // whose button is disabled does nothing, as a click on one does. While
    // the dialog is open the page gets no keydown or keypress but Escape's
    // (keyups are not stopped; see trapDialogKeys)
    selectImagesDialog: function (thumbs, { pick, combine, hint, keys }) {
      return new Promise((resolve) => {
        // Every way out ends in the overlay's close callback, which lets go
        // of the key trap and the focus guard
        let untrap = null;
        let unhold = null;
        const { overlay, removeOverlay } = createModalOverlay(() => {
          if (untrap) untrap();
          if (unhold) unhold();
          resolve(null);
        });
        // What each key presses, built as the controls are: the keycap text
        // a control shows and, for a key that presses it, that key (a
        // lower-case letter, or a digit as the handlers of trapDialogKeys
        // name it) and what it presses when that is not the control itself
        const handlers = {};
        const bind = (el, text, key, target = el) => {
          if (!keys) return;
          el.setAttribute("data-tmd-key", text);
          if (key) handlers[key] = () => target.click();
        };
        let reverse = false;
        const picked = new Set(thumbs.keys());
        const close = (layout) => {
          resolve(layout
            ? { layout, reverse, picked: tileOrder(thumbs.length, false, [...picked]) }
            : null);
          removeOverlay();
        };

        const dialog = createElement(overlay, "div", "", "tmd-modal tmd-combine-dialog");
        createElement(dialog, "h3", pick ? lang.pick_title : lang.combine_title);

        // Tiles are built once and updated in place: re-creating them on
        // every toggle would drop keyboard focus from the tile just pressed
        const strip = createElement(dialog, "div", "", "tmd-combine-strip");
        // A post goes to twenty photos, which one row shrinks to slivers:
        // more than four are a grid of square tiles, five to a row
        if (thumbs.length > 4) strip.classList.add("grid");
        const tiles = thumbs.map((src, idx) => {
          const tile = createElement(strip, pick ? "button" : "div", "", "tmd-combine-tile");
          const img = createElement(tile, "img");
          img.src = src;
          img.alt = "";
          const badge = createElement(tile, "b");
          if (pick) {
            tile.type = "button";
            tile.classList.add("pick");
            tile.setAttribute("aria-label", `${lang.pick_image} ${idx + 1}`);
            tile.onclick = () => {
              if (!picked.delete(idx)) picked.add(idx);
              sync();
            };
            // The tenth tile is the 0 key; a key is tied to its photo, so it
            // follows the tile through a Reverse
            if (idx < 10) bind(tile, String((idx + 1) % 10), String((idx + 1) % 10));
          }
          return { tile, badge };
        });

        let allBtn = null;
        if (pick) {
          allBtn = createElement(dialog, "button", "", "tmd-combine-all");
          allBtn.type = "button";
          allBtn.onclick = () => {
            if (picked.size === thumbs.length) picked.clear();
            else thumbs.forEach((_, idx) => picked.add(idx));
            sync();
          };
          bind(allBtn, "A", "a");
        }

        if (combine) {
          const reverseLabel = createElement(
            dialog, "label", lang.combine_reverse, "tmd-label tmd-combine-reverse",
          );
          const reverseInput = createElement(reverseLabel, "input", "checkbox");
          reverseInput.onchange = () => {
            reverse = reverseInput.checked;
            // Re-appending moves the existing tiles into the new order
            tileOrder(thumbs.length, reverse).forEach((idx) => strip.appendChild(tiles[idx].tile));
            sync();
          };
          // The keycap sits on the label; R presses the checkbox, so its
          // change handler runs
          bind(reverseLabel, "R", "r", reverseInput);
        }

        const container = document.createElement("div");
        container.style.cssText =
          "display:flex;flex-direction:column;gap:12px;";

        const createBtn = (text, type) => {
          const btn = document.createElement("button");
          btn.textContent = text;
          btn.className = `tmd-btn ${type || ""}`;
          return btn;
        };

        const separateBtn = createBtn("");
        separateBtn.onclick = () => close("separate");
        bind(separateBtn, "Enter");

        const combineBtns = [];
        if (combine) {
          const rowBtn = createBtn(lang.combine_row, "secondary");
          rowBtn.onclick = () => close("row");
          bind(rowBtn, "C", "c");
          const columnBtn = createBtn(lang.combine_column, "secondary");
          columnBtn.onclick = () => close("column");
          bind(columnBtn, "V", "v");
          combineBtns.push(...(hint === "column" ? [columnBtn, rowBtn] : [rowBtn, columnBtn]));
        }

        const cancelBtn = createBtn(lang.cancel, "text");
        cancelBtn.onclick = () => close(null);
        bind(cancelBtn, "Esc");

        container.append(separateBtn, ...combineBtns, cancelBtn);
        dialog.appendChild(container);

        // Reflects the pick in the tiles and buttons. Badges number the join
        // order among the picked tiles when combining (that order is the
        // point of the preview) and are a plain tick when only picking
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
            ? `${lang.pick_download} (${picked.size})`
            : combine ? lang.combine_separate : lang.pick_download_all;
          separateBtn.disabled = picked.size === 0;
          combineBtns.forEach((b) => { b.disabled = picked.size < 2; });
          if (allBtn) allBtn.textContent = all ? lang.pick_none : lang.pick_all;
          // Disabling the focused main button (nothing picked) makes a
          // browser move the focus to <body>, and enabling it again does not
          // bring it back, so with the keys on a later Enter would press
          // nothing: once it is enabled again and the focus has left the
          // dialog, it returns. Focus still inside the dialog is the user's
          // and is left alone. Without scrolling, as at open
          if (keys && !separateBtn.disabled && !overlay.contains(document.activeElement)) separateBtn.focus({ preventScroll: true });
        };
        sync();
        // The overlay is already in the page and has taken note of what had
        // the focus, so closing hands it back there. Tab stays inside the
        // dialog (holdDialogFocus). The focus does not scroll the dialog: on
        // a short window a post of many photos makes it scroll, and a plain
        // focus() would open it scrolled down to this button, past the photos
        if (keys) {
          separateBtn.focus({ preventScroll: true });
          untrap = trapDialogKeys(document.defaultView, handlers);
          unhold = holdDialogFocus(overlay, separateBtn);
        }
      });
    },

    // Resolves which tweet/user to download from (the tweet itself vs its
    // quoted tweet); batchMode suppresses the choice dialog, and onCancel
    // restores the button when that dialog is dismissed. `forced` ("original"
    // or "quoted", from a keyboard chord's one-shot data-tmd-source) answers
    // the question when both have media, ahead of the batch rule and the dialog
    resolveMediaSource: async function (json, statusId, index, btn, batchMode, onCancel, forced) {
      const jsonLeg = json.legacy;
      const hasOriginal =
        jsonLeg?.extended_entities?.media || jsonLeg?.media;
      const quotedResult = json.quoted_status_result?.result;
      const quotedLeg = quotedResult?.legacy;
      const hasQuoted =
        quotedLeg?.extended_entities?.media ||
        quotedLeg?.media;

      // Learn the outer→quoted ID mapping whenever this tweet quotes one with
      // video/GIF media, so quoted-video overlay buttons (which have no
      // DOM-visible status ID) can show downloaded state on future renders
      if (Array.isArray(hasQuoted) && hasQuoted.some((m) => m.type !== "photo")) {
        recordQuotedId(statusId, quotedResult?.rest_id || quotedLeg?.id_str);
      }

      // Long posts' full text is grafted onto legacy.full_text by
      // normalizeTweet (in fetchJson), so every branch below already has it

      let tweet, user;
      let downloadId = statusId;

      if (index) {
        if (hasOriginal) {
          tweet = jsonLeg;
          user = json.core?.user_results?.result?.legacy;
        } else if (hasQuoted) {
          tweet = quotedLeg;
          user = quotedResult.core?.user_results?.result?.legacy;
          downloadId = tweet.id_str;
        } else {
          this.status(btn, "failed", "MEDIA_NOT_FOUND");
          return null;
        }
      } else if (hasOriginal && hasQuoted) {
        let choice;
        if (forced === "original" || forced === "quoted") {
          choice = forced;
        } else if (batchMode) {
          // Batch downloads must not stall on a dialog: quoted-video overlay
          // buttons resolve to the quoted tweet they sit on, everything else
          // to the tweet's own media. A quoted-video button already mapped to
          // the quoted tweet fetches that tweet, whose own media is the video
          // (its quote is another post), as the keyboard's runShortcut tells
          choice = btn.classList.contains("tmd-quoted") && btn.dataset.statusId === btn.dataset.ownerStatusId
            ? "quoted"
            : "original";
        } else {
          const origLegacy = json.core?.user_results?.result?.legacy;
          const quotedLegacy = quotedResult?.core?.user_results?.result?.legacy;
          const originalUser = `${origLegacy?.name} @${origLegacy?.screen_name}`;
          const quotedUser = `${quotedLegacy?.name} @${quotedLegacy?.screen_name}`;

          choice = await this.selectTweetDialog(originalUser, quotedUser, keysEnabled);
          if (!choice) {
            onCancel();
            return null;
          }
        }

        const target = choice === "quoted" ? quotedResult : json;
        tweet = target.legacy;
        user = target.core?.user_results?.result?.legacy;
        downloadId = tweet.id_str;
      } else if (hasQuoted) {
        tweet = quotedLeg;
        user = quotedResult.core?.user_results?.result?.legacy;
        downloadId = tweet.id_str;
      } else {
        tweet = jsonLeg;
        user = json.core?.user_results?.result?.legacy;
      }

      // Tombstoned/withheld/unavailable tweets come back without legacy or
      // core data — fail cleanly instead of throwing and stranding the button
      if (!tweet || !user) {
        this.status(btn, "failed", "Tweet unavailable");
        return null;
      }

      return { tweet, user, downloadId };
    },

    // Builds the file info object for template replacement (fillTemplate)
    buildFileInfo: function (tweet, user, downloadId) {
      return {
        "status-id": downloadId,
        "user-name": cleanText(user.name),
        "user-id": user.screen_name,
        "date-time": dateTag(tweet.created_at, false),
        "date-time-local": dateTag(tweet.created_at, true),
        "full-text": cleanText(
          tweet.full_text
            .replace(RE_NEWLINE, " ")
            .replace(RE_TCO_URL, ""),
        ),
      };
    },

    // Resolves the frame timestamps (seconds) to capture from an MP4:
    // 1) exact container timestamps (stts/ctts) — deterministic, no playback,
    //    immune to dropped frames;
    // 2) fallback: play through once collecting presented mediaTimes;
    // 3) last resort: uniform 15fps grid.
    // Timestamps are coalesced to minSpacingSec (the format's delay floor).
    computeMp4FrameTimes: async function (video, mp4Buffer, duration, minSpacingSec) {
      let frameTimes = parseMp4FrameTimes(mp4Buffer) || [];
      frameTimes = frameTimes.filter(
        (t, i, arr) => t >= 0 && t < duration && (i === 0 || t > arr[i - 1]),
      );

      if (frameTimes.length < 2 && typeof video.requestVideoFrameCallback === "function") {
        this.downloader.setProgress("Reading frames…");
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
          setTimeout(finish, duration * 1000 + 3000); // stall guard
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
    },

    // Converts an animated_gif MP4 (Twitter stores GIFs only as video) into a
    // real GIF with frame-accurate timing: exact source frame timestamps,
    // deterministic seek-capture, and per-frame GIF delays that reproduce the
    // original timing (cumulative rounding keeps total duration exact).
    // Resolves to a Blob, or null on failure.
    convertMp4ToGif: async function (mp4Buffer) {
      const setProgress = (t) => this.downloader.setProgress(t);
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

        // GIF delays are 10ms-granular with a 20ms practical floor — coalesce
        // >50fps sources so per-frame delays stay >=2cs; otherwise the floor
        // stretches every frame and the GIF plays in slow motion
        let frameTimes = await this.computeMp4FrameTimes(video, mp4Buffer, duration, 0.0195);

        // FULL source resolution and EVERY frame — no downscaling, no frame
        // dropping. Silently degrading quality to fit an arbitrary budget is
        // the wrong trade for a tool whose job is faithful output; a 1080x1080
        // clip previously kept only 57 of its ~130 frames, which reads as
        // visibly broken motion. If the capture genuinely cannot fit in memory
        // we stop, say so, and save the original MP4 instead.
        const w = Math.max(1, video.videoWidth || 1);
        const h = Math.max(1, video.videoHeight || 1);

        // Per-frame delays in GIF centiseconds, cumulatively rounded so the
        // total duration matches the source exactly (no drift)
        const delays = [];
        let elapsedCs = 0;
        for (let i = 0; i < frameTimes.length; i++) {
          const end = i + 1 < frameTimes.length ? frameTimes[i + 1] : duration;
          const d = Math.max(2, Math.round(end * 100 - elapsedCs));
          delays.push(d);
          elapsedCs += d;
        }

        // Capture: seek to the midpoint of each frame's display interval —
        // deterministic and robust against timestamp rounding
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        // No-op at 1:1, but correct if a source ever reports odd dimensions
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
        console.error("TMD: GIF conversion failed:", err);
        // Returning null makes the caller save the original MP4. Say so out
        // loud when the cause was memory, otherwise the user just sees an
        // unexpected file type with no explanation
        if (isOutOfMemory(err)) {
          alert(
            "TMD: this GIF is too large to build at full quality — the browser ran out of memory.\n\n"
            + "The original MP4 has been saved instead.",
          );
        }
        return null;
      } finally {
        video.removeAttribute("src");
        URL.revokeObjectURL(blobUrl);
      }
    },

    // Detects whether this browser's canvas can encode WebP (Chromium and
    // Firefox 140+ yes; unsupported browsers silently fall back to PNG)
    _webpEncodeSupport: null,
    canEncodeWebp: function () {
      if (this._webpEncodeSupport === null) {
        const c = document.createElement("canvas");
        c.width = c.height = 1;
        this._webpEncodeSupport = c.toDataURL("image/webp").startsWith("data:image/webp");
      }
      return this._webpEncodeSupport;
    },

    // Converts an animated_gif MP4 into an animated WebP: same frame-accurate
    // timing as the GIF path, but frames are encoded by the browser's native
    // WebP encoder (24-bit color, no palette) and muxed into an ANIM container
    // with millisecond-precision per-frame durations. Resolves to a Blob, or
    // null on failure.
    convertMp4ToWebp: async function (mp4Buffer) {
      const setProgress = (t) => this.downloader.setProgress(t);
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

        // WebP durations are millisecond-granular; 10ms floor covers the
        // Chromium small-duration clamp
        const frameTimes = await this.computeMp4FrameTimes(video, mp4Buffer, duration, 0.0095);

        // Per-frame durations, cumulatively rounded (no drift)
        const delays = [];
        let elapsedMs = 0;
        for (let i = 0; i < frameTimes.length; i++) {
          const end = i + 1 < frameTimes.length ? frameTimes[i + 1] : duration;
          const d = Math.max(10, Math.round(end * 1000 - elapsedMs));
          delays.push(d);
          elapsedMs += d;
        }

        // Capture at the midpoint of each frame's display interval and encode
        // each frame with the native encoder (async — the page stays responsive)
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
          // In Firefox's content-script sandbox this buffer is page-owned —
          // a FileReader's result is, even from one created here, just as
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
        console.error("TMD: WebP conversion failed:", err);
        return null;
      } finally {
        video.removeAttribute("src");
        URL.revokeObjectURL(blobUrl);
      }
    },

    // Converts an animated_gif MP4 to the requested format, falling back
    // WebP → GIF when WebP encoding is unavailable or fails.
    // Resolves to { blob, ext } or null (caller saves the original MP4).
    // Every conversion path funnels through here, and every one is queued: a
    // conversion holds every frame of its video in memory at once, so two
    // running together multiply peak usage. A ZIP batch's worker pool would
    // otherwise start one per worker.
    convertAnimated: function (mp4Buffer, format) {
      return queueConversion(async () => {
        // canEncodeWebp() admits Chromium and Firefox 140+ (canvas WebP encode);
        // browsers without it (e.g. Safari) fall through to GIF
        if (format === "webp" && this.canEncodeWebp()) {
          const blob = await this.convertMp4ToWebp(mp4Buffer);
          if (blob) return { blob, ext: "webp" };
          console.warn("TMD: WebP conversion failed — falling back to GIF");
        } else if (format === "webp") {
          console.warn("TMD: this browser can't encode WebP from canvas — falling back to GIF");
        }
        const blob = await this.convertMp4ToGif(mp4Buffer);
        return blob ? { blob, ext: "gif" } : null;
      });
    },

    // Generates download task list from media array.
    // gifFormat: "mp4" (no conversion) | "gif" | "webp" for animated_gif media
    // `combine` ({ layout: "row"/"column", reverse }) collapses a whole-tweet
    // download into one stitched-image task; null downloads each item as its
    // own file. `picked` (0-based indices from the dialog, or null for all)
    // narrows a whole-tweet download to those items — each keeps its own
    // position in the tweet for its name and history index
    generateDownloadTasks: function (medias, info, template, index, gifFormat, combine, picked) {
      let mediaToDownload = medias;
      let isIndividual = false;

      const parsedIndex = index ? +index : 0;

      if (index) {
        const mediaIndex = parsedIndex - 1;
        if (medias[mediaIndex]) {
          mediaToDownload = [medias[mediaIndex]];
          isIndividual = true;
        } else {
          return null;
        }
      }

      const strippedTemplate = template.replace(RE_FILE_EXT_TAG, "");
      const needsIndex = medias.length > 1 && !template.includes("{file-name}");

      // ZIPs download via anchor click, which can't create subfolders — flatten
      // any template "/" for the archive name.
      const zipName = fillTemplate(strippedTemplate, info).replace(/\//g, "-");

      // Combine mode: one task carrying every (picked) photo, stitched by the
      // downloader once the parts arrive. Named like a single-file tweet (no
      // index suffix); {file-name} takes a "-combined" suffix so it can't
      // collide with a later per-image download of the same tweet. PNG only
      // when every source is PNG, otherwise JPEG. The synthetic `url` is the
      // queue/retry key and is never fetched — `parts` are
      if (combine && !isIndividual) {
        const urls = mediaToDownload.map((media) => media.media_url_https + ":orig");
        // The photos going in, in the tweet's own order; the join order is
        // the dialog's, and the name stays keyed to the first of them either way
        const chosen = tileOrder(urls.length, false, picked);
        if (chosen.length === 0) return null;
        const parts = tileOrder(urls.length, combine.reverse, picked).map((i) => urls[i]);
        const firstUrl = urls[chosen[0]];
        const firstBase = firstUrl.split("/").pop().split(RE_URL_SPLIT).shift();
        const png = chosen.every((i) => /\.png$/i.test(mediaToDownload[i].media_url_https));
        const mediaInfo = {
          ...info,
          "file-type": "photo",
          "file-name": `${firstBase.replace(RE_FILE_EXT_SUFFIX, "")}-combined`,
        };
        const filename = fillTemplate(strippedTemplate + (png ? ".png" : ".jpg"), mediaInfo);
        const task = {
          url: `${firstUrl}#combined`, parts, layout: combine.layout,
          mime: png ? "image/png" : "image/jpeg",
          name: filename, mediaIndex: chosen[0] + 1,
          mediaIndices: chosen.map((i) => i + 1),
        };
        return { tasks: [task], zipName, isIndividual };
      }

      const tasks = mediaToDownload.map((media, i) => {
        if (picked && !isIndividual && !picked.includes(i)) return null;
        const isPhoto = media.type === "photo";
        const wantGif = gifFormat && gifFormat !== "mp4" && media.type === "animated_gif";
        const mp4Variants =
          !isPhoto
            ? (media.video_info?.variants ?? [])
              .filter((n) => n.content_type === "video/mp4")
              .sort((a, b) => b.bitrate - a.bitrate)
            : null;
        if (!isPhoto && mp4Variants.length === 0) return null;
        let url, ext;
        if (isPhoto) {
          url = media.media_url_https + ":orig"; // always original quality
        } else {
          url = mp4Variants[0].url;
          if (wantGif) ext = gifFormat; // converted after download
        }
        const urlBase = url.split("/").pop().split(RE_URL_SPLIT).shift();
        if (!ext) ext = urlBase.split(".").pop();
        const idx = isIndividual ? parsedIndex - 1 : i;
        const mediaInfo = {
          ...info,
          "file-type":
            isPhoto
              ? "photo"
              : media.type === "animated_gif"
                ? "gif"
                : "video",
          "file-name": urlBase.replace(RE_FILE_EXT_SUFFIX, ""),
        };
        const filename = fillTemplate(
          strippedTemplate + (needsIndex ? "-" + idx : "") + "." + ext,
          mediaInfo,
        );
        // mediaIndex (1-based) lets the completion handler record exactly
        // which media items actually downloaded
        return {
          url, name: filename, mediaIndex: idx + 1,
          gif: wantGif, gifFormat,
          animated: media.type === "animated_gif",
        };
      }).filter(Boolean);

      return { tasks, zipName, isIndividual };
    },

    // Creates the completion handler callback for downloads.
    // The returned handler takes the 1-based media indices that actually
    // downloaded, so partial failures never mark unfetched media as done.
    // Takes the media COUNT rather than the array — the handler outlives the
    // download and only ever walks 1..n, so there's no reason to retain it
    createCompletionHandler: function (
      downloadId,
      mediaCount,
      isIndividual,
      index,
      saveHistory,
      meta,
    ) {
      // True when every 1-based media index passes `done`
      const allAccountedFor = (done) => {
        for (let i = 1; i <= mediaCount; i++) {
          if (!done(i)) return false;
        }
        return true;
      };

      return async (succeededIndices) => {
        if (!saveHistory) return;

        const idsToSave = [];

        if (isIndividual) {
          idsToSave.push(`${downloadId}_${index}`);
          // Promote to tweet-level when this download completes the set
          const idxStr = String(index);
          const allDone = allAccountedFor((i) =>
            historyCache.has(`${downloadId}_${i}`) || String(i) === idxStr,
          );
          if (allDone) idsToSave.push(downloadId);
        } else {
          for (const i of succeededIndices) idsToSave.push(`${downloadId}_${i}`);
          // Tweet-level once every media item is accounted for (downloaded now
          // or already in history, e.g. items skipped by skip_downloaded)
          const allDone = allAccountedFor((i) =>
            historyCache.has(`${downloadId}_${i}`) || succeededIndices.includes(i),
          );
          if (allDone) idsToSave.push(downloadId);
        }

        await this.historyAdd(idsToSave); // single storage write

        if (meta && !historyMeta[downloadId]) {
          historyMeta[downloadId] = meta;
          unsavedMetaIds.add(downloadId);
          await this.historyMetaSave();
        }

        const selectors = idsToSave.map((id) =>
          id.includes("_")
            ? `.tmd-down.tmd-img[data-img-uid="${id}"]`
            : `.tmd-down:not(.tmd-img)[data-status-id="${id}"]`
        );
        if (selectors.length) {
          document.querySelectorAll(selectors.join(","))
            .forEach((b) => this.status(b, "completed", lang.completed));
        }
      };
    },

    // Clicks every pending (non-completed) media-grid/overlay button currently
    // on screen. A post's first click may perform a full API fetch, so posts
    // are paced to stay well under the GraphQL rate limit; the other items of
    // a post already clicked hit the cache and only wait for the item before
    // them to finish (a post holds up to 20 photos).
    downloadAllVisible: async function () {
      const includeQuoted = await GM_getValue("batch_include_quoted", false);
      let buttons = [
        ...document.querySelectorAll(
          ".tmd-down.tmd-media:not(.completed):not(.loading), .tmd-down.tmd-img:not(.completed):not(.loading)",
        ),
      ].filter((btn) => btn.isConnected);

      // Quoted-tweet media (overlay buttons on quoted videos, and photo
      // buttons inside quote boxes) is opt-in for batch downloads
      if (!includeQuoted) {
        buttons = buttons.filter(
          (btn) =>
            !btn.classList.contains("tmd-quoted") &&
            !isQuoteBox(btn.closest('div[role="link"]')),
        );
      }

      // Media-tab grids show multi-photo tweets as one cell per photo, and a
      // .tmd-media click downloads the tweet's WHOLE media set — clicking
      // every cell would re-download the set once per photo
      const seenIds = new Set();
      buttons = buttons.filter((btn) => {
        if (!btn.classList.contains("tmd-media")) return true;
        const sid = btn.dataset.statusId;
        if (seenIds.has(sid)) return false;
        seenIds.add(sid);
        return true;
      });

      if (buttons.length === 0) {
        alert("TMD: No pending media buttons on screen.");
        return;
      }
      // X's own budget headers say whether this batch can actually finish. It
      // asks at most once per post, however many of the post's items it takes
      const posts = new Set(buttons.map((btn) => btn.dataset.statusId)).size;
      let warning = "";
      if (Date.now() < apiCooldownUntil) {
        warning = `\n\nX is rate limiting requests right now (resets ${rateLimitResetText()}) — most of these will fail.`;
      } else if (rateLimit.remaining !== null && rateLimit.remaining < posts) {
        warning = `\n\nOnly ${rateLimit.remaining} API request(s) left before the limit resets ${rateLimitResetText()} — later items may fail.`;
      }
      if (!confirm(`Download ${buttons.length} visible item(s)?\nDownloads are paced to avoid API rate limits.${warning}`)) {
        return;
      }

      // One batched call up front instead of one per button — every click
      // below then hits the cache
      const throttled = await this.prewarmTweetCache(
        buttons.map((btn) => btn.dataset.statusId).filter(Boolean),
      );
      // X just refused the lookup: every click below would send its own
      // request into the same limit and fail
      if (throttled === true) {
        alert(`TMD: X is rate limiting requests right now (resets ${rateLimitResetText()}). Nothing was downloaded — try again then.`);
        return;
      }

      // Resolves once `btn` is no longer loading: its download saved or
      // failed, or the button left the page (a recycled button is never
      // updated again), or two minutes passed. click() marks the button
      // loading before its first await, so this is right after btn.click()
      const settled = async (btn) => {
        const deadline = Date.now() + 120000;
        while (btn.isConnected && btn.classList.contains("loading") && Date.now() < deadline) {
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      };

      // Off the page (scrolled away or re-rendered meanwhile), or completed:
      // an earlier click in this batch may have already covered this
      // button's tweet (sibling buttons share a status ID). Checked before a
      // wait, which a skipped button must not cost, and again after it
      const pending = (btn) => btn.isConnected && !btn.classList.contains("completed");

      const clickedPosts = new Set();
      let previous = null;
      // History writes are held while the batch runs and go out together
      // every SAVE_FLUSH_MS, instead of two whole-store writes per file
      this.holdSaves();
      let lastFlush = Date.now();
      try {
        for (const btn of buttons) {
          if (!pending(btn)) continue;
          const sid = btn.dataset.statusId;
          if (Date.now() - lastFlush >= SAVE_FLUSH_MS) {
            lastFlush = Date.now();
            this.flushSaves();
          }
          if (previous) {
            if (clickedPosts.has(sid)) {
            // Another item of a post already clicked: its tweet is in the
            // cache, so there is no request to pace. It still waits for the
            // item clicked before it: separate clicks are not queued behind
            // one another, and saves fired together trip the browser's
            // automatic-multi-download block
              await settled(previous);
            } else {
            // A new post. Jittered, not fixed: a perfectly uniform interval
            // is itself a machine-legible signal, and randomised ranges are
            // what stopped throttling for people running sustained bulk
            // downloads
              await new Promise((resolve) => setTimeout(resolve, 1500 + Math.random() * 2000));
            }
          }
          if (!pending(btn)) continue;
          // Flag consumed by click() — suppresses the this-vs-quoted dialog,
          // which would otherwise stall the whole batch on user input
          btn.dataset.tmdBatch = "1";
          btn.click();
          clickedPosts.add(sid);
          previous = btn;
        }
      } finally {
        // The last item is still downloading: let go of the saves once it
        // has settled (not awaited, the command itself is done)
        (previous ? settled(previous) : Promise.resolve())
          .then(() => this.releaseSaves())
          .catch((e) => console.error("TMD: history save failed", e));
      }
    },

    click: async function (btn, statusId, index) {
      const batchMode = btn.dataset.tmdBatch === "1";
      delete btn.dataset.tmdBatch;
      // Same one-shot treatment: a chord sets the side to take when the tweet
      // and the tweet it quotes both have media, so that question isn't asked.
      // Consumed here, before any await, so it can't steer a later click
      const forced = btn.dataset.tmdSource;
      delete btn.dataset.tmdSource;
      if (btn.classList.contains("loading")) return;
      // A dismissed dialog puts the button back as it was. A completed
      // (green) button is still clickable, and resetting it to "download"
      // showed the tweet as not downloaded until the next history sync
      const wasCompleted = btn.classList.contains("completed");
      const onCancel = () => this.status(
        btn,
        wasCompleted ? "completed" : "download",
        wasCompleted ? lang.completed : lang.download,
      );
      this.status(btn, "loading");

      const [rawTemplate, saveHistory, packaging, skipDownloaded, gifFormatStored, legacyGifAsGif, likeOnDownload, combineImages, pickImages, embedMetadata, metaFields] = await Promise.all([
        GM_getValue("filename", FILENAME_PATTERN),
        GM_getValue("save_history", true),
        GM_getValue("enable_packaging", false),
        GM_getValue("skip_downloaded", false),
        GM_getValue("gif_format", null),
        GM_getValue("gif_as_gif", false), // legacy boolean, pre-format-choice
        GM_getValue("like_on_download", false),
        GM_getValue("combine_images", false),
        GM_getValue("pick_images", false),
        GM_getValue("embed_metadata", false),
        GM_getValue("embed_metadata_fields", null),
      ]);
      const gifFormat = gifFormatStored ?? (legacyGifAsGif ? "gif" : "mp4");
      // String(): this line is outside the try blocks below, and a stored
      // value that is no string would throw here and leave the button loading
      const template = String(rawTemplate ?? FILENAME_PATTERN).replace(RE_NEWLINE, "");
      let json;

      try {
        json = await this.fetchJson(statusId);
      } catch (e) {
        // Distinguish rate limiting from generic failure
        if (/HTTP 429/.test(String(e?.message ?? ""))) {
          return this.status(btn, "failed", `Rate limited — resets ${rateLimitResetText()}`);
        }
        const detail = e?.message?.startsWith("HTTP") ? ` (${e.message})` : "";
        return this.status(btn, "failed", "API Error" + detail);
      }

      // Any unexpected throw past this point must not strand the button in
      // the loading state (which also blocks all future clicks)
      try {
        const source = await this.resolveMediaSource(json, statusId, index, btn, batchMode, onCancel, forced);
        if (!source) return;

        const { tweet, user, downloadId } = source;

        // Quoted-video overlay buttons learn their real (quoted) tweet ID here,
        // so later state syncs and re-clicks use the right key
        if (btn.classList.contains("tmd-quoted") && btn.dataset.statusId !== downloadId) {
          btn.dataset.statusId = downloadId;
        }

        const info = this.buildFileInfo(tweet, user, downloadId);
        const medias = tweet.extended_entities?.media || tweet.media;

        if (!Array.isArray(medias))
          return this.status(btn, "failed", "MEDIA_NOT_FOUND");

        // Optional: one dialog for a multi-photo tweet, serving two settings —
        // pick which photos to download and/or stitch them into one image.
        // Only for the whole-tweet button (never per-image or batch clicks)
        // and only when every item is a photo — a video can't join a canvas
        let combine = null;
        let picked = null;
        if ((combineImages || pickImages) && !index && !batchMode && medias.length > 1
          && medias.every((m) => m.type === "photo")) {
          const thumbs = medias.map((m) => `${m.media_url_https}:small`);
          const choice = await this.selectImagesDialog(thumbs, {
            pick: pickImages,
            combine: combineImages,
            hint: combineLayoutHint(medias.map((m) => m.original_info)),
            keys: keysEnabled,
          });
          if (!choice) {
            onCancel();
            return;
          }
          if (choice.layout !== "separate") combine = choice;
          // null = every photo, so an untouched dialog behaves exactly as
          // a plain whole-tweet download
          if (choice.picked.length < medias.length) picked = choice.picked;
        }

        const result = this.generateDownloadTasks(medias, info, template, index, gifFormat, combine, picked);
        if (!result) return this.status(btn, "failed", "Invalid Media Index");

        let { tasks } = result;
        const { zipName, isIndividual } = result;

        // Optional: don't re-download media already in history (a combine or
        // a narrowed pick was asked for explicitly, so it always runs)
        if (skipDownloaded && !isIndividual && !combine && !picked) {
          tasks = tasks.filter(
            (t) => !isDownloaded(downloadId, `${downloadId}_${t.mediaIndex}`),
          );
          if (tasks.length === 0) {
            return this.status(btn, "completed", lang.completed);
          }
        }

        // Optional: write the post info into each file. The tasks carry it
        // from here on, so a retry (which re-runs these same task objects)
        // tags exactly as the first attempt did. downloadId, not the
        // button's own id: it is the quoted tweet's when that was chosen.
        // Each task has its own meta, since the alt text is the item's own.
        // A combined image lists the alt text of its photos in the order the
        // tiles are joined, which is the dialog's (reversed, picked) order
        // and not mediaIndices' (the tweet's)
        if (embedMetadata) {
          for (const t of tasks) {
            const items = t.parts
              ? tileOrder(medias.length, combine.reverse, picked).map((i) => i + 1)
              : (t.mediaIndices ?? [t.mediaIndex]);
            const alts = items.map((i) => medias[i - 1]?.ext_alt_text || "");
            t.meta = tweetFileMeta(tweet, user, downloadId, metaFields, alts);
          }
        }

        if (tasks.length > 0) {
          // Snapshot metadata now so history works even if the tweet vanishes.
          // Everything here is already in the API response — storing it makes
          // the viewer/export work without another fetch later
          const meta = this.buildHistoryMeta(tweet, user);
          let onComplete = this.createCompletionHandler(
            downloadId,
            medias.length,
            isIndividual,
            index,
            saveHistory,
            meta,
          );
          if (picked) {
            // A narrowed pick can leave the tweet only partly downloaded, but
            // the downloader marks the button completed once its own tasks
            // finish. Put it back unless history now holds the whole tweet
            // (the handler above promotes it when this pick completed the
            // set); a failed state is left alone
            const recordHistory = onComplete;
            const btnRef = new WeakRef(btn);
            onComplete = async (succeededIndices) => {
              await recordHistory(succeededIndices);
              const live = btnRef.deref();
              if (live?.classList.contains("completed") && !historyCache.has(downloadId)) {
                this.status(live, "download", lang.download);
              }
            };
          }
          if (likeOnDownload) {
            // Wrapped here rather than inside the history handler so it still
            // runs with history saving off. Completion only fires once
            // something actually landed, and the downloader's retry reuses
            // this same handler, so a retried success likes too. The button
            // is held weakly to match the retry registry's own WeakRef
            const recordHistory = onComplete;
            const btnRef = new WeakRef(btn);
            onComplete = async (succeededIndices) => {
              await recordHistory(succeededIndices);
              if (succeededIndices?.length) {
                likeAfterDownload(downloadId, btnRef.deref() ?? null);
              }
            };
          }
          // JSZip loads from a CDN via @require — if that was blocked, fall
          // back to individual saves instead of breaking ZIP mode
          const zipOk = typeof JSZip !== "undefined";
          if (packaging && !isIndividual && !zipOk && !this._zipWarned) {
            this._zipWarned = true;
            alert("TMD: ZIP packaging unavailable (JSZip failed to load — CDN blocked?). Files will download individually.");
          }
          this.downloader.add(
            tasks,
            btn,
            packaging && zipOk && !isIndividual,
            zipName,
            onComplete,
          );
        } else {
          this.status(btn, "failed", "MEDIA_NOT_FOUND");
        }
      } catch (e) {
        console.error("TMD: Download failed:", e);
        this.status(btn, "failed", "Download failed");
      }
    },

    // ==========================================
    // Download Module
    // ==========================================
    downloader: (function () {
      const tasks = [];
      let thread = 0,
        failed = 0,
        notifier;
      let activeLabel, queueLabel, failedLabel, progressLabel, idleTimer;
      // Retry design — DEEP retry (re-runs the failed tasks themselves) rather
      // than the simpler "re-click the failed button" approach. Re-clicking is
      // less code and reuses the whole pipeline, but it re-fetches the tweet
      // from the API (rate-limited) and re-downloads the media that already
      // succeeded in a multi-file tweet. Keeping the task + its button + its
      // completion handler costs a small amount of retained state (the task's
      // URL/name strings, not its bytes) and retries exactly what failed.
      let retryEl = null;
      let retrying = false;
      const failedTasks = [];
      const noteFailure = (task, btn, onComplete) => {
        // The owning button can be recycled out of the DOM long before the
        // user hits ↻, so hold it weakly — retry already copes with a missing
        // or detached button
        const entry = { task, btnRef: btn ? new WeakRef(btn) : null, onComplete };
        // One entry per URL: a task that fails, gets retried and fails again
        // must replace its old entry instead of stacking up duplicates
        const idx = failedTasks.findIndex((f) => f.task.url === task.url);
        if (idx === -1) failedTasks.push(entry);
        else failedTasks[idx] = entry;
      };
      const removeTask = (task) => {
        const idx = tasks.findIndex((t) => t.url === task.url);
        if (idx !== -1) tasks.splice(idx, 1);
      };
      const cacheLabels = () => {
        activeLabel = notifier.children[0];
        queueLabel = notifier.children[1];
      };
      // The timeout is IDLE, not total: the watchdog is re-armed whenever
      // bytes arrive, so a big video on a slow link can finish however long
      // it takes, and only a transfer that has gone quiet for a minute fails.
      // (The request's own `timeout` option counts from its start; with it a
      // download slower than size / 60s could never complete.)
      const fetchArrayBuffer = (url, onProgress) => new Promise((resolve, reject) => {
        let request = null;
        let idleTimer = 0;
        const arm = (ms = FETCH_IDLE_MS) => {
          clearTimeout(idleTimer);
          idleTimer = setTimeout(() => {
            reject(new Error("Timeout"));
            try { request?.abort?.(); } catch { /* already settled */ }
          }, ms);
        };
        // Once every byte is in, nothing more is reported until the manager
        // hands the finished file over, which for a big one can take a while:
        // that wait gets the long backstop, not the idle minute
        const onBytes = (e) => arm(e && e.total > 0 && e.loaded >= e.total ? FETCH_DONE_MS : FETCH_IDLE_MS);
        const disarm = () => clearTimeout(idleTimer);
        arm();
        request = GM_xmlhttpRequest({
          method: "GET",
          url,
          responseType: "arraybuffer",
          onprogress: (e) => {
            onBytes(e);
            if (onProgress && e && e.total > 0) onProgress(Math.floor((e.loaded / e.total) * 100));
          },
          onload: (r) => {
            disarm();
            if (r.status < 200 || r.status >= 300) {
              reject(new Error(`HTTP ${r.status}`));
              return;
            }
            // Chromium's arraybuffer path does NOT throw when allocation
            // fails — it hands back null. Without this the save would write a
            // bogus file and still report success
            if (!r.response) {
              reject(new Error("Empty response (file too large for memory?)"));
              return;
            }
            resolve(r.response);
          },
          onerror: () => { disarm(); reject(new Error("Network Error")); },
          onabort: () => { disarm(); reject(new Error("Aborted")); },
          ontimeout: () => { disarm(); reject(new Error("Timeout")); },
        });
      });
      // A combine task's photos, fetched one after another (a pool buys
      // little for 2–4 files and keeps the HUD's "n/N pct%" honest).
      // Resolves to an array of ArrayBuffers in task order
      const fetchParts = async (urls, setProgress) => {
        const buffers = [];
        for (let i = 0; i < urls.length; i++) {
          buffers.push(await fetchArrayBuffer(
            urls[i],
            (pct) => setProgress(`${i + 1}/${urls.length} ${pct}%`),
          ));
        }
        return buffers;
      };
      // Saves a blob to disk via a hidden DOM-attached anchor — the one save
      // mechanism that behaves consistently across browsers and managers.
      // GM_download is avoided entirely: it silently drops saves on Firefox and
      // can wedge/error on canceled Save As dialogs. The anchor must be
      // attached to the DOM (Firefox navigates on a detached anchor) and its
      // click propagation is stopped so X's delegated handlers can't hijack it.
      // Fire-and-forget: the browser performs the save (silently, or via its
      // own Save As dialog if the user configured one), so this always
      // resolves. Subfolder paths in `name` flatten to a hyphen-joined
      // filename — the download attribute can't create folders.
      const saveBlob = (blob, name) => new Promise((resolve) => {
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = name.replace(/\//g, "-");
        a.style.display = "none";
        a.addEventListener("click", (e) => e.stopPropagation());
        document.body.appendChild(a);
        a.click();
        // Keep the anchor attached across a task turn before removing it.
        // Tearing it down synchronously in the click's own task is the shape
        // that needs an artificial gap between saves to paper over — the
        // browser's multi-download limiter is a per-tab COUNT, with no timing
        // component, so the old 400ms pause was not what protected this
        setTimeout(() => {
          a.remove();
          resolve();
        }, 0);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      });
      // The post info `embed_metadata` writes into a file (tagMediaBlob never
      // rejects). A task only has `meta` when the setting was on at click
      // time; without it the very same blob comes straight back, so the
      // setting off changes nothing about what gets saved
      const withMeta = (blob, task) => (task.meta ? tagMediaBlob(blob, task.meta) : blob);
      // Saves one already-fetched task, converting animated GIFs when the
      // user asked for GIF/WebP (shared by the sequential path and retries)
      const saveTask = async (task, buf, setProgress) => {
        if (task.parts) {
          // `buf` is the array of part buffers from fetchParts
          setProgress("Combining…");
          const res = await stitchImages(buf.map((b) => new Blob([b])), task.layout, task.mime);
          if (!res) throw new Error("Combine failed");
          return saveBlob(await withMeta(res.blob, task), task.name);
        }
        if (task.animated && task.gif) {
          setProgress("Converting…");
          const res = await TMD.convertAnimated(buf, task.gifFormat);
          if (res) {
            return saveBlob(await withMeta(res.blob, task), task.name.replace(/\.(gif|webp)$/, `.${res.ext}`));
          }
          // Conversion unavailable — save the original MP4
          return saveBlob(
            await withMeta(new Blob([buf], { type: "video/mp4" }), task),
            task.name.replace(/\.(gif|webp)$/, ".mp4"),
          );
        }
        if (task.animated) {
          // MP4 passthrough
          return saveBlob(await withMeta(new Blob([buf], { type: "video/mp4" }), task), task.name);
        }
        return saveBlob(await withMeta(new Blob([buf]), task), task.name);
      };
      // Saves a list of tasks one at a time (fetch → convert → save, ~400ms
      // apart). Firing several <a download> clicks at once trips the browser's
      // automatic-multi-download block, which silently drops files 2..N while
      // we'd still mark them complete — so a multi-file tweet must serialize.
      // Shared by the standard download path and the retry path; `retry` only
      // changes the failure wording. Every failure is remembered for retry,
      // and whatever landed is reported to onComplete. Called with the
      // downloader object as `this` (for update/status/setProgress).
      const runSequential = async function (taskList, btn, onComplete, retry) {
        const succeededIndices = [];
        let done = 0;
        let bad = 0;
        let lastError = "Download failed";

        // Saves stay strictly sequential (concurrent <a download> clicks trip
        // the browser's multi-download block), but the NEXT file is fetched
        // while the current one is being written — transfer is the slow part,
        // so overlapping it removes most of the wall-clock cost of a batch
        const startFetch = (task) => {
          if (!task) return null;
          const fetched = task.parts
            ? fetchParts(task.parts, (t) => this.setProgress(t))
            : fetchArrayBuffer(
              task.url,
              task.animated ? undefined : (pct) => this.setProgress(`${pct}%`),
            );
          return fetched.catch((err) => ({ __error: err }));
        };
        let inFlight = startFetch(taskList[0]);

        for (let i = 0; i < taskList.length; i++) {
          const task = taskList[i];
          thread++;
          this.update();
          try {
            const buf = await inFlight;
            inFlight = startFetch(taskList[i + 1]); // prefetch while we save
            if (buf?.__error) throw buf.__error;
            await saveTask(task, buf, (t) => this.setProgress(t));
            thread--;
            done++;
            // A combine task stands for every photo it stitched
            succeededIndices.push(...(task.mediaIndices ?? [task.mediaIndex]));
          } catch (err) {
            thread--;
            failed++;
            bad++;
            noteFailure(task, btn, onComplete);
            lastError = err?.message || "Download failed";
            console.error(`${retry ? "Retry" : "Download"} failed for ${task.name}:`, err);
          }
          removeTask(task);
          this.setProgress(null);
          this.update();
          // A short breath between saves. Deliberately small: the browser's
          // automatic-multi-download block counts downloads per tab and has
          // no timing component, so this is not what prevents it — the
          // anchor-lifetime fix in saveBlob is. Kept non-zero only as cheap
          // insurance while the change is verified in real browsers
          if (i < taskList.length - 1) {
            await new Promise((r) => setTimeout(r, 120));
          }
        }

        // The button may have been recycled out of the DOM mid-download
        const live = btn?.isConnected ? btn : null;
        if (live) {
          if (bad === 0) {
            this.status(live, "completed", lang.completed);
          } else {
            this.status(live, "failed", retry
              ? `${bad} still failing`
              : taskList.length > 1 ? `${bad}/${taskList.length} failed` : lastError);
          }
        }
        // History records only what actually landed
        if (done > 0 && onComplete) onComplete(succeededIndices);
      };
      return {
        // Public entry point. Queues the whole operation so clicking several
        // download buttons runs them one after another instead of racing —
        // parallel batches multiply peak memory (each GIF conversion holds
        // every frame of its video) and interleave their HUD progress.
        add: async function (taskList, btn, packaging, zipName, onComplete) {
          // Count them as queued straight away so the HUD is honest while they wait
          tasks.push(...taskList);
          this.update();
          const run = () => this._run(taskList, btn, packaging, zipName, onComplete);
          const started = downloadChain.then(run, run);
          downloadChain = started.then(() => {}, () => {});
          return started;
        },

        _run: async function (taskList, btn, packaging, zipName, onComplete) {
          // succeededIndices: 1-based media indices that actually downloaded —
          // the completion handler records exactly these in history
          const handleComplete = (succeededIndices) => {
            this.status(btn, "completed", lang.completed);
            if (onComplete) onComplete(succeededIndices);
          };

          // Packaging mode (Only if multiple files and enabled)
          if (packaging && taskList.length > 1) {
            const zip = new JSZip();
            const succeededIndices = [];
            let batchFailed = 0;
            // Bounded fan-out. This used to launch every task at once, which
            // on a large ZIP means dozens of simultaneous transfers all held
            // in memory. Measured throughput stays ~80% efficient to about 8
            // workers and buys latency rather than bandwidth past ~12
            const runTask = (task) => {
              thread++;
              this.update();
              return fetchArrayBuffer(task.url, (pct) => this.setProgress(`${pct}%`))
                .then(async (buf) => {
                  if (task.gif) {
                    this.setProgress("Converting…");
                    const res = await TMD.convertAnimated(buf, task.gifFormat);
                    if (res) {
                      zip.file(task.name.replace(/\.(gif|webp)$/, `.${res.ext}`), await withMeta(res.blob, task));
                    } else {
                      // Conversion unavailable — keep the original video.
                      // Untagged, JSZip still gets the fetched buffer itself
                      zip.file(
                        task.name.replace(/\.(gif|webp)$/, ".mp4"),
                        task.meta ? await tagMediaBlob(new Blob([buf]), task.meta) : buf,
                      );
                    }
                  } else {
                    zip.file(task.name, task.meta ? await tagMediaBlob(new Blob([buf]), task.meta) : buf);
                  }
                  succeededIndices.push(task.mediaIndex);
                  removeTask(task);
                })
                .catch((e) => {
                  failed++;
                  batchFailed++;
                  noteFailure(task, btn, onComplete);
                  removeTask(task);
                  console.error(`Download failed for ${task.name}:`, e);
                })
                .finally(() => {
                  thread--;
                  this.update();
                });
            };

            let nextTask = 0;
            const worker = async () => {
              while (nextTask < taskList.length) {
                await runTask(taskList[nextTask++]);
              }
            };
            await Promise.all(
              Array.from({ length: Math.min(6, taskList.length) }, worker),
            );
            this.setProgress(null);

            if (Object.keys(zip.files).length > 0) {
              try {
                const content = await zip.generateAsync({ type: "blob" });
                await saveBlob(content, `${zipName}.zip`);
                if (batchFailed === 0) {
                  handleComplete(succeededIndices);
                } else {
                  // Partial ZIP: surface the failure but still record the
                  // files that were actually delivered
                  this.status(btn, "failed",
                    `${batchFailed}/${taskList.length} failed`);
                  if (onComplete) onComplete(succeededIndices);
                }
              } catch (err) {
                console.error("ZIP save error:", err);
                this.status(btn, "failed", "ZIP Error");
              }
            } else {
              this.status(btn, "failed", "All downloads failed");
            }
          } else {
            // Standard mode — one file at a time (see runSequential). Left
            // deliberately un-awaited: add() returns as soon as the batch is
            // queued, and the button reports the outcome
            runSequential.call(this, taskList, btn, onComplete, false).catch((e) => {
              // Safety net: never leave the button stuck in "loading"
              console.error("TMD: download batch error:", e);
              this.status(btn, "failed", "Download failed");
            });
          }
        },
        // Re-runs every remembered failure sequentially (never as a ZIP — the
        // archive for this batch was already saved, or never built). Tasks are
        // grouped by their owning button so each tweet's completion handler
        // fires once, with only the indices that succeeded this time round.
        retryFailed: async function () {
          if (retrying || !failedTasks.length) return;
          retrying = true;
          const batch = failedTasks.splice(0, failedTasks.length);
          failed = Math.max(0, failed - batch.length);
          this.update();

          const groups = new Map();
          for (const item of batch) {
            const btn = item.btnRef?.deref() ?? null;
            // Group by the owning button so each tweet's completion handler
            // fires once; if the button has been GC'd, its handler (one per
            // download batch) keeps the grouping intact
            const key = btn || item.onComplete || item;
            let group = groups.get(key);
            if (!group) {
              group = { btn, onComplete: item.onComplete, items: [] };
              groups.set(key, group);
            }
            group.items.push(item.task);
          }

          try {
            for (const group of groups.values()) {
              if (group.btn?.isConnected) {
                this.status(group.btn, "loading", "Retrying…");
              }
              tasks.push(...group.items);
              this.update();
              await runSequential.call(
                this, group.items, group.btn, group.onComplete, true,
              );
            }
          } finally {
            retrying = false;
            this.update();
          }
        },
        status: function (btn, css, title) {
          TMD.status(btn, css, title);
        },
        // Byte progress for the file currently downloading (last writer wins
        // when several download concurrently)
        setProgress: function (text) {
          if (!notifier) return;
          if (text) {
            if (!progressLabel) {
              progressLabel = document.createElement("label");
              progressLabel.className = "tmd-progress";
              notifier.appendChild(progressLabel);
            }
            progressLabel.textContent = text;
          } else if (progressLabel) {
            progressLabel.remove();
            progressLabel = null;
          }
        },
        update: function () {
          if (!notifier) {
            notifier = document.createElement("div");
            notifier.className = "tmd-notifier";
            notifier.title = "Twitter Media Downloader";
            notifier.innerHTML = "<label>0</label>|<label>0</label>";
            cacheLabels();
            document.body.appendChild(notifier);
          }
          if (failed > 0 && !failedLabel) {
            notifier.appendChild(document.createTextNode("|"));
            failedLabel = document.createElement("label");
            // The count dismisses; retrying is its own control right next to
            // it — one click must never be ambiguous between the two
            failedLabel.title = "Click to dismiss";
            notifier.appendChild(failedLabel);
            failedLabel.onclick = () => this.clearFailed();
            // Appended AFTER the failed label so it stays :nth-child(3) and
            // keeps its icon (see .tmd-notifier label:nth-child(3):before)
            retryEl = document.createElement("span");
            retryEl.className = "tmd-retry";
            retryEl.textContent = "↻";
            retryEl.title = "Retry failed downloads";
            retryEl.onclick = () => this.retryFailed();
            notifier.appendChild(retryEl);
          }
          if (retryEl) {
            retryEl.style.display = failedTasks.length && !retrying ? "" : "none";
          }
          activeLabel.textContent = thread;
          queueLabel.textContent = Math.max(0, tasks.length - thread);
          if (failedLabel) failedLabel.textContent = failed;
          const active = thread > 0 || tasks.length > 0;
          notifier.classList.toggle("running", active || failed > 0);
          // Auto-clear a lingering failed count a few seconds after everything
          // goes idle, so it doesn't stay pinned or carry into the next batch.
          // Retryable failures are exempt: clearing them would throw away the
          // only handle on what to re-run (the count stays click-to-dismiss)
          clearTimeout(idleTimer);
          if (!active && failed > 0 && !failedTasks.length) {
            idleTimer = setTimeout(() => this.clearFailed(), 6000);
          }
        },
        clearFailed: function () {
          notifier.innerHTML = "<label>0</label>|<label>0</label>";
          cacheLabels();
          failedLabel = null;
          retryEl = null; // wiped along with the innerHTML reset
          progressLabel = null;
          failedTasks.length = 0;
          failed = 0;
          this.update();
        },
      };
    })(),

    // ==========================================
    // Helper Functions
    // ==========================================
    // State classes are mutually exclusive and only ever set here, so a
    // same-state call is skipped — re-scans hit this constantly, and no-op
    // className/title writes still dirty style
    status: function (btn, css, title) {
      if (css && !btn.classList.contains(css)) {
        btn.classList.remove("download", "completed", "loading", "failed");
        btn.classList.add(css);
      }
      // The title is kept on the button and the tooltip composed from it, so
      // the chord of a labelled button (keyboard shortcuts) follows it
      if (title && btn.dataset.tmdTitle !== title) btn.dataset.tmdTitle = title;
      applyKeyTitle(btn);
    },

    // Re-derives every visible button's state from history. Quoted-video
    // overlays still carrying their outer tweet's ID are resolved through
    // quotedIdMap when possible and otherwise left alone — their state is
    // unknowable, and checking the outer ID would show false greens
    refreshVisibleButtons: function () {
      document.querySelectorAll(".tmd-down").forEach((btn) => {
        if (btn.classList.contains("loading")) return;
        let sid = btn.dataset.statusId;
        if (btn.dataset.ownerStatusId && sid === btn.dataset.ownerStatusId) {
          const mapped = quotedIdMap[sid];
          if (!mapped) return;
          sid = btn.dataset.statusId = mapped;
        }
        const exists = isDownloaded(sid, btn.dataset.imgUid);
        this.status(btn, exists ? "completed" : "download");
      });
    },

    // One-paste bug report: everything needed to diagnose an issue, and
    // nothing sensitive (no cookies, no tokens)
    copyDiagnostics: async function () {
      const keys = [
        "filename", "save_history", "enable_packaging", "skip_downloaded",
        "like_on_download", "gif_format", "enable_share_button", "share_domain",
        "batch_include_quoted", "backfill_history", "combine_images", "pick_images",
        "embed_metadata", "embed_metadata_fields", "theme", "drop_to_open",
        "keyboard_shortcuts", "keyboard_hints", "last_version",
      ];
      const values = await Promise.all(keys.map((k) => GM_getValue(k, null)));
      const settings = Object.fromEntries(keys.map((k, i) => [k, values[i]]));
      const report = {
        script: `${GM_info.script.name} v${GM_info.script.version}`,
        manager: `${GM_info.scriptHandler} ${GM_info.version}`,
        browser: navigator.userAgent,
        page: location.pathname,
        settings,
        history: {
          entries: historyCache.size,
          metaEntries: Object.keys(historyMeta).length,
          quotedIdMap: Object.keys(quotedIdMap).length,
        },
        rateLimit: { ...rateLimit, cooldownActive: Date.now() < apiCooldownUntil },
        jsonCacheSize: jsonCache.size,
        jszipLoaded: typeof JSZip !== "undefined",
        buttons: {
          total: document.querySelectorAll(".tmd-down").length,
          completed: document.querySelectorAll(".tmd-down.completed").length,
          failed: document.querySelectorAll(".tmd-down.failed").length,
          quotedOverlays: document.querySelectorAll(".tmd-quoted").length,
        },
        // Why the drop-to-open button may be missing: whether it is on the
        // page, the drawer it is placed against, and whether X's stack had
        // a shape findFabStack does not take
        dropButton: {
          placed: !!dropRef?.isConnected,
          anchor: dropAnchor?.getAttribute("data-testid") || dropAnchor?.getAttribute("data-slot") || null,
          shapeMiss: dropShapeWarned,
        },
        // The keyboard shortcuts: whether the window listener is in, and how
        // many buttons carry a keycap text right now
        keyboard: {
          listening: keyListening,
          labelled: document.querySelectorAll("[data-tmd-key]").length,
        },
      };
      const text = JSON.stringify(report, null, 2);
      try {
        await navigator.clipboard.writeText(text);
        alert("TMD: Diagnostic report copied to clipboard.");
      } catch {
        console.log(text);
        alert("TMD: Clipboard blocked — report printed to the console instead.");
      }
    },

    // Trailing debounce for refreshVisibleButtons — the cross-tab listeners
    // can fire once per downloaded file while another tab runs a batch
    queueRefreshVisibleButtons: function () {
      clearTimeout(this._refreshTimer);
      this._refreshTimer = setTimeout(() => this.refreshVisibleButtons(), 250);
    },

    settings: async function () {
      const { overlay, removeOverlay } = createModalOverlay();

      const modal = createElement(overlay, "div", "", "tmd-modal tmd-settings");
      createElement(modal, "h3", lang.dialog.title);

      // Titled section cards in two columns (one column under 640px), then
      // the full-width file-name section. A single stack of rows had
      // outgrown short viewports
      const columns = createElement(modal, "div", "", "tmd-settings-cols");
      const leftCol = createElement(columns, "div", "", "tmd-settings-col");
      const rightCol = createElement(columns, "div", "", "tmd-settings-col");
      const section = (parent, titleText) => {
        const box = createElement(parent, "div", "", "tmd-option-group tmd-section");
        createElement(box, "h4", titleText, "tmd-section-title");
        return box;
      };
      const downloadsGroup = section(leftCol, "Downloads");
      const historyGroup = section(rightCol, "History");
      const appearanceGroup = section(rightCol, "Appearance");

      const historyLabel = createElement(
        historyGroup,
        "label",
        lang.dialog.save_history,
        "tmd-label",
      );
      const historyInput = createElement(historyLabel, "input", "checkbox");
      historyInput.checked = await GM_getValue("save_history", true);
      historyInput.onchange = () =>
        GM_setValue("save_history", historyInput.checked);

      const clearLink = createElement(
        historyLabel,
        "label",
        lang.dialog.clear_history,
        "tmd-link",
      );
      clearLink.onclick = (e) => {
        e.preventDefault();
        if (confirm(lang.dialog.clear_confirm)) {
          this.historyClear();
        }
      };

      const pkgLabel = createElement(
        downloadsGroup,
        "label",
        lang.enable_packaging,
        "tmd-label",
      );
      const pkgInput = createElement(pkgLabel, "input", "checkbox");
      pkgInput.checked = await GM_getValue("enable_packaging", false);
      pkgInput.onchange = () =>
        GM_setValue("enable_packaging", pkgInput.checked);

      const skipLabel = createElement(
        downloadsGroup,
        "label",
        "Skip already-downloaded media in batch downloads",
        "tmd-label",
      );
      const skipInput = createElement(skipLabel, "input", "checkbox");
      skipInput.checked = await GM_getValue("skip_downloaded", false);
      skipInput.onchange = () =>
        GM_setValue("skip_downloaded", skipInput.checked);

      const backfillLabel = createElement(
        historyGroup,
        "label",
        "Backfill history details (fetches missing author/text/thumbnails while the history viewer is open)",
        "tmd-label",
      );
      const backfillInput = createElement(backfillLabel, "input", "checkbox");
      backfillInput.checked = await GM_getValue("backfill_history", false);
      backfillInput.onchange = () =>
        GM_setValue("backfill_history", backfillInput.checked);

      const quotedLabel = createElement(
        downloadsGroup,
        "label",
        "Include quoted-tweet media in 'Download All Visible Media'",
        "tmd-label",
      );
      const quotedInput = createElement(quotedLabel, "input", "checkbox");
      quotedInput.checked = await GM_getValue("batch_include_quoted", false);
      quotedInput.onchange = () =>
        GM_setValue("batch_include_quoted", quotedInput.checked);

      const likeLabel = createElement(
        downloadsGroup,
        "label",
        "Like the tweet after downloading its media",
        "tmd-label",
      );
      const likeInput = createElement(likeLabel, "input", "checkbox");
      likeInput.checked = await GM_getValue("like_on_download", false);
      likeInput.onchange = () =>
        GM_setValue("like_on_download", likeInput.checked);

      const pickLabel = createElement(
        downloadsGroup,
        "label",
        "Ask which photos to download on a multi-photo tweet",
        "tmd-label",
      );
      const pickInput = createElement(pickLabel, "input", "checkbox");
      pickInput.checked = await GM_getValue("pick_images", false);
      pickInput.onchange = () =>
        GM_setValue("pick_images", pickInput.checked);

      const combineLabel = createElement(
        downloadsGroup,
        "label",
        "Offer to combine a multi-photo tweet into one image (for split panoramas; re-encodes JPEGs)",
        "tmd-label",
      );
      const combineInput = createElement(combineLabel, "input", "checkbox");
      combineInput.checked = await GM_getValue("combine_images", false);
      combineInput.onchange = () =>
        GM_setValue("combine_images", combineInput.checked);

      const metaLabel = createElement(
        downloadsGroup,
        "label",
        "Write post info into each file (shown in Windows file properties; GIFs can't hold it)",
        "tmd-label",
      );
      const metaInput = createElement(metaLabel, "input", "checkbox");
      metaInput.checked = await GM_getValue("embed_metadata", false);

      // Where each item goes (Off / Authors / Title / Comments), shown only
      // while the box above is ticked. A change is merged over the defaults
      // and the map as stored NOW — read again, not kept from when Settings
      // opened, so Settings open in two tabs cannot put back a row the other
      // one changed. A missing key or an older install lands on the default
      // for it, and a stored value that is not a plain object is dropped
      // rather than spread into the map. Changes are saved one at a time, in
      // the order they were made, so two quick ones cannot read the same map
      let metaSaving = Promise.resolve();
      const metaPanel = metaFieldsPanel(await GM_getValue("embed_metadata_fields", null), (key, value) => {
        metaSaving = metaSaving.then(async () => {
          const stored = await GM_getValue("embed_metadata_fields", null);
          const kept = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
          await GM_setValue("embed_metadata_fields", { ...fileMetaDefaultFields(), ...kept, [key]: value });
        }).catch((error) => console.warn("The file info choice was not saved:", error));
      });
      metaPanel.hidden = !metaInput.checked;
      metaInput.setAttribute("aria-controls", metaPanel.id);
      metaInput.setAttribute("aria-expanded", String(metaInput.checked));
      downloadsGroup.appendChild(metaPanel);
      metaInput.onchange = () => {
        GM_setValue("embed_metadata", metaInput.checked);
        metaPanel.hidden = !metaInput.checked;
        metaInput.setAttribute("aria-expanded", String(metaInput.checked));
      };

      const gifLabel = createElement(
        downloadsGroup,
        "label",
        "GIF downloads",
        "tmd-label tmd-label-select", // select may wrap under the text
      );
      const gifSelect = createElement(gifLabel, "select", "", "tmd-select");
      [
        ["mp4", "Original video (MP4)"],
        ["gif", "Convert to GIF"],
        ["webp", "Convert to WebP (smaller, better quality)"],
      ].forEach(([value, text]) => {
        const opt = createElement(gifSelect, "option", text);
        opt.value = value;
      });
      const storedGifFormat = await GM_getValue("gif_format", null);
      const legacyGifToggle = await GM_getValue("gif_as_gif", false);
      gifSelect.value = storedGifFormat ?? (legacyGifToggle ? "gif" : "mp4");
      gifSelect.onchange = () => GM_setValue("gif_format", gifSelect.value);

      // Theme: the native look is the default. Applies live and syncs
      // across tabs
      const themeLabel = createElement(
        appearanceGroup,
        "label",
        "Theme",
        "tmd-label tmd-label-select",
      );
      const themeSelect = createElement(themeLabel, "select", "", "tmd-select");
      for (const [value, text] of THEMES) {
        createElement(themeSelect, "option", text).value = value;
      }
      const storedTheme = await GM_getValue("theme", "native");
      themeSelect.value = THEMES.some(([value]) => value === storedTheme) ? storedTheme : "native";
      themeSelect.onchange = () => {
        GM_setValue("theme", themeSelect.value);
        applyTheme(themeSelect.value);
      };

      // Share Link Button setting (toggle plus its domain picker)
      const shareToggleLabel = createElement(
        appearanceGroup,
        "label",
        lang.enable_share_button,
        "tmd-label",
      );
      const shareToggle = createElement(shareToggleLabel, "input", "checkbox");
      shareToggle.checked = await GM_getValue("enable_share_button", false);

      // Domain options (hidden when share button disabled)
      const shareDomainWrapper = createElement(appearanceGroup, "div");
      shareDomainWrapper.style.display = shareToggle.checked ? "block" : "none";

      const shareLabel = createElement(
        shareDomainWrapper,
        "label",
        lang.share_domain_label,
        "tmd-label",
      );

      const shareSelect = createElement(shareLabel, "select", "", "tmd-select");
      const currentDomain = await GM_getValue("share_domain", "x.com");

      SHARE_DOMAINS.forEach((domain) => {
        const opt = createElement(shareSelect, "option", domain);
        opt.value = domain;
        if (domain === currentDomain) opt.selected = true;
      });
      const customOpt = createElement(shareSelect, "option", "Custom...");
      customOpt.value = "custom";
      if (currentDomain === "custom") customOpt.selected = true;

      const customInput = createElement(
        shareDomainWrapper,
        "input",
        await GM_getValue("share_domain_custom", ""),
        "tmd-custom-domain",
      );
      customInput.placeholder = lang.share_custom_placeholder;
      customInput.style.display = currentDomain === "custom" ? "block" : "none";

      shareToggle.onchange = () => {
        const enabled = shareToggle.checked;
        GM_setValue("enable_share_button", enabled);
        shareEnabled = enabled;
        shareDomainWrapper.style.display = enabled ? "block" : "none";
        // Add or remove share buttons from visible tweets
        document.querySelectorAll("article").forEach((a) => {
          if (enabled) {
            this.addShareButton(a);
          } else {
            const btn = a.querySelector(".tmd-share");
            if (btn) btn.remove();
          }
        });
      };
      shareSelect.onchange = () => {
        const val = shareSelect.value;
        GM_setValue("share_domain", val);
        customInput.style.display = val === "custom" ? "block" : "none";
      };
      customInput.onchange = () => {
        GM_setValue("share_domain_custom", customInput.value.trim());
      };

      // Drop-to-open button: above Grok and Chat, applied live (and synced
      // across tabs); see ensureDropButton
      const dropLabel = createElement(
        appearanceGroup,
        "label",
        "Show a button you can drop a downloaded file on to open its post",
        "tmd-label",
      );
      const dropInput = createElement(dropLabel, "input", "checkbox");
      dropInput.checked = await GM_getValue("drop_to_open", false);
      dropInput.onchange = () => {
        GM_setValue("drop_to_open", dropInput.checked);
        dropEnabled = dropInput.checked;
        ensureDropButton(document);
      };

      // Keyboard shortcuts: right after the drop-to-open row, with the keys
      // table, a note and the hints box under it while it is ticked. Applied
      // live (and synced across tabs); see applyShortcutSetting
      const keysLabel = createElement(
        appearanceGroup,
        "label",
        "Download with keyboard shortcuts",
        "tmd-label tmd-key-row",
      );
      const keysInput = createElement(keysLabel, "input", "checkbox");
      keysInput.checked = await GM_getValue("keyboard_shortcuts", false);
      const keyPanel = keyShortcutsPanel(await GM_getValue("keyboard_hints", true));
      appearanceGroup.appendChild(keyPanel);
      keyPanel.hidden = !keysInput.checked;
      keysInput.setAttribute("aria-controls", keyPanel.id);
      keysInput.setAttribute("aria-expanded", String(keysInput.checked));
      keysInput.onchange = () => {
        GM_setValue("keyboard_shortcuts", keysInput.checked);
        keysEnabled = keysInput.checked;
        keyPanel.hidden = !keysInput.checked;
        keysInput.setAttribute("aria-expanded", String(keysInput.checked));
        applyShortcutSetting();
      };

      const fileGroup = createElement(modal, "div", "", "tmd-option-group tmd-section");
      createElement(fileGroup, "h4", "File names", "tmd-section-title");

      const previewContainer = createElement(
        fileGroup,
        "div",
        "",
        "tmd-preview-box",
      );
      createElement(
        previewContainer,
        "div",
        "Preview:",
        "tmd-preview-label",
      );
      const previewText = createElement(
        previewContainer,
        "div",
        "",
        "tmd-preview-text",
      );

      createElement(fileGroup, "label", lang.dialog.pattern, "tmd-label");
      const fileInput = createElement(
        fileGroup,
        "textarea",
        await GM_getValue("filename", FILENAME_PATTERN),
        "tmd-textarea",
      );
      fileInput.addEventListener("mousedown", (e) => e.stopPropagation()); // Prevent drag/selection issues if parent has listeners

      const updatePreview = () => {
        previewText.textContent = previewFilename(fileInput.value);
      };

      fileInput.addEventListener("input", updatePreview);

      const tagsContainer = createElement(fileGroup, "div", "", "tmd-tags");
      // Script-owned literal markup (createElement itself only sets textContent)
      tagsContainer.innerHTML = `
                <span class="tmd-tag" title="user name">{user-name}</span>
                <span class="tmd-tag" title="The user name after @ sign.">{user-id}</span>
                <span class="tmd-tag" title="example: 1234567890987654321">{status-id}</span>
                <span class="tmd-tag" title="Posted time in UTC.\n\nDefault:\nYYYYMMDD-hhmmss => 20231231-235959\n\nWith your own format:\n{date-time:DD-MMM-YY hh.mm} => 31-DEC-23 23.59\n\nYYYY YY MM MMM DD hh mm ss\nh2 = 12-hour clock, ap = AM/PM">{date-time}</span>
                <span class="tmd-tag" title="Posted time in your own time zone.\n\nTakes a format the same way:\n{date-time-local:YYYY-MM-DD hh.mm}\n\nYYYY YY MM MMM DD hh mm ss\nh2 = 12-hour clock, ap = AM/PM">{date-time-local}</span>
                <span class="tmd-tag" title="Text content in tweet.">{full-text}</span>
                <span class="tmd-tag" title="Type of 'video' or 'photo' or 'gif'.">{file-type}</span>
                <span class="tmd-tag" title="Original filename from URL.">{file-name}</span>`;

      tagsContainer.querySelectorAll(".tmd-tag").forEach((tag) => {
        tag.onclick = () => {
          const s = fileInput.selectionStart,
            e = fileInput.selectionEnd;
          // Use textContent to get the text exactly as it is in the HTML, avoiding CSS transforms (uppercase)
          const text = tag.textContent;
          fileInput.value =
            fileInput.value.substring(0, s) +
            text +
            fileInput.value.substring(e);
          fileInput.selectionStart = fileInput.selectionEnd = s + text.length;
          fileInput.focus();
          updatePreview();
        };
      });

      updatePreview();

      const footer = createElement(modal, "div", "", "tmd-footer");
      const saveBtn = createElement(
        footer,
        "button",
        lang.dialog.save,
        "tmd-btn",
      );
      saveBtn.onclick = async () => {
        await GM_setValue("filename", fileInput.value);
        removeOverlay();
      };
    },

    // Session-cached: a tweet's media entities never change, so one fetch per
    // tweet per session is enough — downloads, batch runs, viewer previews,
    // and export all share it. Failed fetches are evicted so tombstones and
    // rate-limit errors can retry
    fetchJson: function (statusId) {
      const cached = jsonCache.get(statusId);
      if (cached) return cached;
      const p = this._fetchJsonUncached(statusId);
      cacheJson(statusId, p);
      p.catch(() => {
        if (jsonCache.get(statusId) === p) jsonCache.delete(statusId);
      });
      return p;
    },

    // Resolves many tweets in one call and seeds jsonCache, so a batch run
    // costs ~1 request instead of one per item. TweetResultsByRestIds takes
    // the SAME feature set as the singular endpoint and returns an array of
    // identically-shaped results, so nothing downstream changes.
    // Silent on failure — every button still falls back to its own fetch.
    prewarmTweetCache: async function (statusIds) {
      const pending = [...new Set(statusIds)].filter((id) => id && !jsonCache.has(id));
      if (pending.length < 2) return; // nothing to gain over the per-tweet path

      // Bounded per call: URL length matters more than the ID count (an
      // over-long query is rejected outright)
      const CHUNK = 50;
      for (let i = 0; i < pending.length; i += CHUNK) {
        const chunk = pending.slice(i, i + CHUNK);
        try {
          const c = this.getCookie();
          const vars = { ...API_VARS, tweetIds: chunk };
          delete vars.tweetId;
          const url = `https://${host}/i/api/graphql/${BATCH_QUERY_ID}/TweetResultsByRestIds`
            + `?variables=${encodeURIComponent(JSON.stringify(vars))}`
            + `&features=${API_FEATURES_ENCODED}`;
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 20000);
          const r = await fetch(url, {
            signal: controller.signal,
            headers: {
              authorization: BEARER,
              "x-twitter-active-user": "yes",
              "x-twitter-client-language": c.lang,
              "x-csrf-token": c.ct0,
            },
          });
          clearTimeout(timeoutId);
          readRateLimit(r.headers);
          if (!r.ok) {
            // A throttled pre-warm starts the same cooldown a throttled
            // tweet fetch does and tells the batch (true), which stops;
            // any other failure falls back to per-tweet fetches
            if (r.status === 429) {
              noteRateLimited();
              return true;
            }
            return;
          }
          const res = await r.json();
          const results = res?.data?.tweetResult ?? [];
          for (const entry of results) {
            const tweet = entry?.result?.tweet || entry?.result;
            // Key by rest_id — order is NOT guaranteed, and missing or
            // deleted IDs come back as empty objects or are dropped entirely
            if (tweet?.rest_id) {
              cacheJson(tweet.rest_id, Promise.resolve(normalizeTweet(tweet)));
            }
          }
        } catch (e) {
          console.debug("TMD: batch pre-warm skipped", e);
          return;
        }
      }
    },

    _fetchJsonUncached: async function (statusId) {
      if (!this._apiBase) {
        // Paired with API_FEATURES above — see the warning there before
        // touching either
        this._apiBase = `https://${host}/i/api/graphql/2ICDjqPd81tulZcYrtpTuQ/TweetResultByRestId`;
      }
      const vars = { ...API_VARS, tweetId: statusId };
      const c = this.getCookie();
      const h = {
        authorization: BEARER,
        "x-twitter-active-user": "yes",
        "x-twitter-client-language": c.lang,
        "x-csrf-token": c.ct0,
      };
      if (c.ct0?.length === 32) h["x-guest-token"] = c.gt;

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        const url = `${this._apiBase}?variables=${encodeURIComponent(JSON.stringify(vars))}&features=${API_FEATURES_ENCODED}`;
        const r = await fetch(url, { headers: h, signal: controller.signal });
        clearTimeout(timeoutId);
        readRateLimit(r.headers);
        if (!r.ok) {
          if (r.status === 429) noteRateLimited();
          if (r.status === 404) {
            // Named deliberately. X gates some GraphQL endpoints behind an
            // x-client-transaction-id header and signals a MISSING one with
            // 404 — not 401/403 — so a sudden 404 on a call that has always
            // worked means an auth-requirement change, NOT a stale queryId.
            // (If it ever happens: capture the header X's own app generates
            // rather than reimplementing its crypto.)
            throw new Error("HTTP 404 — X changed its API auth requirements");
          }
          throw new Error("HTTP " + r.status);
        }
        const res = await r.json();
        // A soft-blocked account gets "rate limit exceeded" WHILE the headers
        // still report budget remaining. That contradiction is the tell, and
        // retrying into it is the worst response — stand down for the window
        const codes = (res.errors ?? []).map((e) => e?.code);
        if (codes.includes(88) && (rateLimit.remaining ?? 0) > 0) {
          apiCooldownUntil = Date.now() + 15 * 60000;
          throw new Error("Rate limited by X (account-level) — pausing");
        }
        // Deleted tweets return an empty tweetResult object
        const tweetResult = res.data?.tweetResult?.result;
        if (!tweetResult) throw new Error("Tweet unavailable");
        // Normalize here too — when X migrates this endpoint's User objects
        // off legacy (timelines already are), the pipeline keeps working
        return normalizeTweet(tweetResult.tweet || tweetResult);
      } catch (e) {
        console.error("API Error:", e);
        throw e;
      }
    },

    getCookie: (() => {
      let cache = null;
      let cacheTime = 0;
      return function () {
        const now = Date.now();
        if (!cache || now - cacheTime > 5000) {
          cache = Object.fromEntries(
            document.cookie
              .split(";")
              .map((n) => {
                const i = n.indexOf("=");
                return i === -1 ? [n.trim(), ""] : [n.slice(0, i).trim(), n.slice(i + 1).trim()];
              })
              .filter(([k, v]) => k && v),
          );
          cacheTime = now;
        }
        return cache;
      };
    })(),

    // ==========================================
    // Assets & Locales
    // ==========================================
    language: {
      en: {
        download: "Download",
        completed: "Download Completed",
        settings: "Settings",
        dialog: {
          title: "Download Settings",
          save: "Save",
          save_history: "Remember download history",
          clear_history: "(Clear)",
          clear_confirm: "Clear download history?",
          pattern: "File Name Pattern",
        },
        enable_packaging: "Package multiple files into a ZIP",
        original: "This Tweet",
        quote: "Quoted Tweet",
        cancel: "Cancel",
        choose: "Select media to download",
        combine_title: "Combine the images?",
        combine_separate: "Download separately",
        combine_row: "Combine side by side",
        combine_column: "Combine top to bottom",
        combine_reverse: "Reverse the order (last image first)",
        pick_title: "Choose images to download",
        pick_download_all: "Download all",
        pick_download: "Download selected",
        pick_all: "Select all",
        pick_none: "Deselect all",
        pick_image: "Image",
        more_settings: "Download settings",
        more_history: "Download history",
        share_link: "Copy Share Link",
        share_copied: "Link Copied!",
        enable_share_button: "Enable Share Link Button",
        share_domain_label: "Share Link Domain",
        share_custom_placeholder: "Enter custom domain...",
      },
    },

    css: `
            /* ---- Theme tokens -------------------------------------------
               The default ("native") theme takes X's own palette per display
               mode (Light / Dim / Lights out, told apart by updateTheme) so
               nothing the script draws catches the eye; body.tmd-og restores
               the original cyberpunk look ("OG Theme Mode" in Settings).
               Every rule below reads these tokens. The few places whose
               STRUCTURE differs between the two — the action-bar glyph vs the
               boxed pixel icon, the media-overlay pill, the HUD — are scoped
               on body:not(.tmd-og) / body.tmd-og further down. Tokens are
               spelled out per block rather than chained with var(): a custom
               property is substituted on the element it is declared on, so
               a :root alias would freeze to the Light value on body */
            :root {
                /* X Light */
                --tmd-bg: #ffffff;
                --tmd-bg-modal: #ffffff;
                --tmd-text: #0f1419;
                --tmd-text-2: #536471;      /* secondary text; idle glyphs */
                --tmd-border: #eff3f4;      /* X's divider */
                --tmd-border-ctl: #cfd9de;  /* X's input border */
                --tmd-border-w: 0px;        /* modal edge: shadow only, like X */
                --tmd-hover: rgba(15, 20, 25, 0.1);
                --tmd-accent: #1d9bf0;
                --tmd-accent-hover: #1a8cd8;
                --tmd-accent-bg: rgba(29, 155, 240, 0.1);
                --tmd-text-btn: #ffffff;    /* text on an accent/state fill */
                --tmd-btn-bg: #0f1419;      /* primary button: inverted, like X */
                --tmd-btn-bg-hover: #272c30;
                --tmd-btn-fg: #ffffff;
                --tmd-btn-border: transparent;
                --tmd-btn2-fg: #0f1419;     /* secondary (outlined) button */
                --tmd-btn2-border: #cfd9de;
                --tmd-overlay: rgba(91, 112, 131, 0.4);
                --tmd-shadow: rgba(101, 119, 134, 0.2) 0 0 15px, rgba(101, 119, 134, 0.15) 0 0 3px 1px;
                --tmd-surface: transparent;       /* list / card / option fills */
                --tmd-surface-soft: transparent;
                --tmd-input-bg: transparent;
                --tmd-radius: 16px;               /* modal */
                --tmd-radius-card: 12px;          /* settings cards, media grid */
                --tmd-radius-ctl: 4px;            /* inputs */
                --tmd-radius-pill: 9999px;        /* buttons, chips, tags */
                --tmd-font: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                --tmd-case: none;
                --tmd-tracking: normal;
                /* Glow prefixes: box-shadow: var(--tmd-glow) <color>. "0 0 0"
                   collapses to nothing; OG sets real blur radii */
                --tmd-glow-sm: 0 0 0;
                --tmd-glow: 0 0 0;
                --tmd-glow-lg: 0 0 0;
                --tmd-h3-shadow: none;
                --tmd-bullet: "\\2022";           /* list marker in What's New */
                --tmd-row-border: solid;
                --tmd-hud-border: 1px;
                --tmd-hud-active: #1d9bf0;
                --tmd-hud-done: #00ba7c;
                --tmd-hud-fail: #f4212e;

                /* State colours — X's own */
                --tmd-state-down: #536471;
                --tmd-state-done: #00ba7c;        /* repost green */
                --tmd-state-done-hover: #00a86f;
                --tmd-state-load: #1d9bf0;
                --tmd-state-fail: #f4212e;
                --tmd-state-share: #536471;
                --tmd-icon-color: #ffffff;        /* glyph on a state fill */
                --tmd-shadow-color: #000000;
                /* Media overlays: the translucent pill X draws its ALT/GIF
                   badges and lightbox close button with */
                --tmd-media-pill: rgba(15, 20, 25, 0.75);
                --tmd-media-pill-hover: rgba(39, 44, 48, 0.75);
                /* Keyboard shortcuts' keycap (OG draws a hard shadow instead) */
                --tmd-key-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
            }
            body.tmd-dark {
                /* X Lights out */
                --tmd-bg: #000000;
                --tmd-bg-modal: #000000;
                --tmd-text: #e7e9ea;
                --tmd-text-2: #71767b;
                --tmd-border: #2f3336;
                --tmd-border-ctl: #333639;
                --tmd-hover: rgba(231, 233, 234, 0.1);
                --tmd-btn-bg: #eff3f4;
                --tmd-btn-bg-hover: #d7dbdc;
                --tmd-btn-fg: #0f1419;
                --tmd-btn2-fg: #e7e9ea;
                --tmd-btn2-border: #536471;
                --tmd-shadow: rgba(255, 255, 255, 0.2) 0 0 15px, rgba(255, 255, 255, 0.15) 0 0 3px 1px;
                --tmd-state-down: #71767b;
                --tmd-state-share: #71767b;
                --tmd-key-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
            }
            body.tmd-dark.tmd-dim {
                /* X Dim */
                --tmd-bg: #15202b;
                --tmd-bg-modal: #15202b;
                --tmd-text: #f7f9f9;
                --tmd-text-2: #8b98a5;
                --tmd-border: #38444d;
                --tmd-border-ctl: #38444d;
                --tmd-hover: rgba(247, 249, 249, 0.1);
                --tmd-btn2-fg: #f7f9f9;
                --tmd-btn2-border: #536471;
                --tmd-shadow: rgba(136, 153, 166, 0.2) 0 0 15px, rgba(136, 153, 166, 0.15) 0 0 3px 1px;
                --tmd-state-down: #8b98a5;
                --tmd-state-share: #8b98a5;
                --tmd-key-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
            }

            /* OG Theme Mode: the original neon/neubrutalist values */
            body.tmd-og {
                --tmd-bg: #ffffff;
                --tmd-bg-modal: rgba(255, 255, 255, 0.98);
                --tmd-text: #000000;
                --tmd-text-2: #000000;
                --tmd-border: #000000;
                --tmd-border-ctl: #000000;
                --tmd-border-w: 2px;
                --tmd-hover: #ff003c;
                --tmd-accent: #ff003c; /* Cyber Red */
                --tmd-accent-hover: #c4002f;
                --tmd-text-btn: #ffffff;
                --tmd-btn-bg: #ff003c;
                --tmd-btn-bg-hover: #c4002f;
                --tmd-btn-fg: #ffffff;
                --tmd-btn-border: #ff003c;
                --tmd-btn2-fg: #ff003c;
                --tmd-btn2-border: #ff003c;
                --tmd-overlay: rgba(0, 0, 0, 0.4);
                --tmd-shadow: 5px 5px 0px rgba(0,0,0,1);
                --tmd-surface: rgba(0, 0, 0, 0.2);
                --tmd-surface-soft: rgba(0, 0, 0, 0.1);
                --tmd-input-bg: rgba(0, 0, 0, 0.3);
                --tmd-radius: 0px;
                --tmd-radius-card: 0px;
                --tmd-radius-ctl: 0px;
                --tmd-radius-pill: 0px;
                --tmd-font: "Courier New", monospace;
                --tmd-case: uppercase;
                --tmd-tracking: 1px;
                --tmd-glow-sm: 0 0 5px;
                --tmd-glow: 0 0 10px;
                --tmd-glow-lg: 0 0 20px;
                --tmd-h3-shadow: 0 0 5px currentColor;
                --tmd-bullet: ">";
                --tmd-row-border: dashed;
                --tmd-hud-border: 2px;
                --tmd-hud-active: cyan;
                --tmd-hud-done: lime;
                --tmd-hud-fail: red;

                /* State Colors */
                --tmd-state-down: #00f3ff; /* Cyan */
                --tmd-state-done: #39ff14; /* Green */
                --tmd-state-done-hover: #2ecc0f;
                --tmd-state-load: #fdf500; /* Yellow */
                --tmd-state-fail: #ff003c; /* Red */
                --tmd-state-share: #ff6ec7; /* Outrun Pink */
                --tmd-icon-color: #000000; /* Black icons */
                --tmd-shadow-color: #000000;
            }
            body.tmd-og.tmd-dark {
                --tmd-bg: #000000;
                --tmd-bg-modal: rgba(10, 10, 10, 0.95);
                --tmd-text: #00f3ff; /* Cyber Cyan */
                --tmd-text-2: #00f3ff;
                --tmd-border: #00f3ff;
                --tmd-border-ctl: #00f3ff;
                --tmd-hover: rgba(0, 243, 255, 0.2);
                --tmd-accent: #ffee00; /* Cyber Yellow */
                --tmd-accent-hover: #d4c600;
                --tmd-text-btn: #000000;
                --tmd-btn-bg: #ffee00;
                --tmd-btn-bg-hover: #d4c600;
                --tmd-btn-fg: #000000;
                --tmd-btn-border: #ffee00;
                --tmd-btn2-fg: #ffee00;
                --tmd-btn2-border: #ffee00;
                --tmd-shadow: 0 0 15px rgba(0, 243, 255, 0.4);
                --tmd-radius: 2px;
                --tmd-radius-card: 2px;
                --tmd-radius-ctl: 2px;
                --tmd-radius-pill: 2px;
                --tmd-font: "Consolas", "Monaco", monospace;
                --tmd-shadow-color: #ffffff;
            }

            /* Define local scoped variable for the specific state */
            .tmd-down { --btn-color: var(--tmd-state-down); }
            .tmd-down.completed { --btn-color: var(--tmd-state-done); }
            .tmd-down.loading { --btn-color: var(--tmd-state-load); }
            .tmd-down.failed { --btn-color: var(--tmd-state-fail); }

            /* Share button states */
            .tmd-share { --btn-color: var(--tmd-state-share); }
            .tmd-share.copied { --btn-color: var(--tmd-state-done); }

            /* ---- Button skeleton, shared by both themes ------------------
               Every button is div.tmd-down|.tmd-share > button > div > svg.
               Both icon sets ship inside the one svg (g.native / g.og) so the
               theme can switch live without rebuilding a single button */
            .tmd-btn-wrap, .tmd-share { display: flex; align-items: center; }
            .tmd-btn-wrap { margin-left: 4px; }
            .tmd-share { align-self: center; margin-right: 4px; }
            .tmd-down button, .tmd-share button {
                background: none; border: none; padding: 0; cursor: pointer;
                display: flex; align-items: center; justify-content: center;
                color: inherit; font: inherit;
            }
            .tmd-down button > div, .tmd-share button > div {
                display: flex; align-items: center; justify-content: center;
            }
            .tmd-down svg, .tmd-share svg { display: block; fill: currentColor; filter: none !important; }
            .tmd-down svg path, .tmd-down svg rect, .tmd-down svg circle, .tmd-share svg path {
                fill: currentColor !important;
                stroke: none !important;
            }
            /* Loading spinners are stroked, not filled */
            .tmd-down svg g.loading path, .tmd-down svg g.loading circle {
                fill: none !important;
                stroke: currentColor !important;
            }
            .tmd-down g, .tmd-share g { display: none; }
            .tmd-down.download g.download, .tmd-down.completed g.completed,
            .tmd-down.loading g.loading, .tmd-down.failed g.failed,
            .tmd-share.copy g.copy, .tmd-share.copied g.copied { display: unset; }
            body:not(.tmd-og) .tmd-down g.og, body.tmd-og .tmd-down g.native { display: none !important; }
            .tmd-down.loading svg { animation: spin 1s linear infinite; }
            @keyframes spin {0% {transform: rotate(0deg);} 100% {transform: rotate(360deg);}}
            /* OG draws the share button with emoji; native with the svg */
            .tmd-share span {
                display: none;
                font-size: 12px;
                line-height: 1;
                margin: 1px;
                color: var(--tmd-icon-color) !important;
                font-variant-emoji: text;
            }
            body.tmd-og .tmd-share.copy span.copy, body.tmd-og .tmd-share.copied span.copied { display: inline-block; }
            body.tmd-og .tmd-share svg { display: none; }

            /* ---- NATIVE: action bar + header ----------------------------
               X's own button anatomy: an 18.75px glyph in the secondary text
               colour with a 34.75px hover circle that overflows the row by
               8px on each side (margin: -8px keeps the row height X's) */
            body:not(.tmd-og) .tmd-btn-wrap button > div,
            body:not(.tmd-og) .tmd-share button > div {
                width: 34.75px; height: 34.75px; margin: -8px 0;
                border-radius: 9999px;
                color: var(--btn-color);
                transition: background-color 0.2s, color 0.2s;
            }
            body:not(.tmd-og) .tmd-btn-wrap svg,
            body:not(.tmd-og) .tmd-share svg { width: 18.75px !important; height: 18.75px !important; }
            body:not(.tmd-og) .tmd-btn-wrap.download button:hover > div,
            body:not(.tmd-og) .tmd-share.copy button:hover > div {
                background-color: var(--tmd-accent-bg);
                color: var(--tmd-accent);
            }
            body:not(.tmd-og) .tmd-btn-wrap.completed button:hover > div { background-color: rgba(0, 186, 124, 0.1); }
            body:not(.tmd-og) .tmd-btn-wrap.failed button:hover > div { background-color: rgba(244, 33, 46, 0.1); }

            /* X's new web client's video viewer: the button ends the rail of
               engagement controls beside the video, at the size of X's pills
               there (40px, a 20px glyph, the glyph 12px in like theirs). The
               card is dark in every display mode (X scopes it
               data-theme="dark"), so the native idle colour is X's own
               --x-fg-secondary there, which follows that scope */
            .tmd-immersive { margin-left: 0; padding-left: 2px; }
            body:not(.tmd-og) .tmd-immersive button > div { width: 40px; height: 40px; margin: 0; }
            body:not(.tmd-og) .tmd-immersive svg { width: 20px !important; height: 20px !important; }
            body:not(.tmd-og) .tmd-down.tmd-immersive.download { --btn-color: var(--x-fg-secondary, var(--tmd-state-down)); }

            /* ---- NATIVE: overlays on photos, the lightbox and the Media tab */
            body:not(.tmd-og) .tmd-down.tmd-img > button > div,
            body:not(.tmd-og) .tmd-down.tmd-media > button > div {
                border-radius: 9999px;
                background-color: var(--tmd-media-pill);
                backdrop-filter: blur(4px);
                color: var(--tmd-icon-color);
                transition: background-color 0.2s;
            }
            body:not(.tmd-og) .tmd-down.tmd-img > button > div { width: 34px; height: 34px; }
            body:not(.tmd-og) .tmd-down.tmd-media > button > div { width: 28px; height: 28px; }
            body:not(.tmd-og) .tmd-down.tmd-img svg { width: 20px !important; height: 20px !important; }
            body:not(.tmd-og) .tmd-down.tmd-media svg { width: 16px !important; height: 16px !important; }
            body:not(.tmd-og) .tmd-down.tmd-img button:hover > div,
            body:not(.tmd-og) .tmd-down.tmd-media button:hover > div { background-color: var(--tmd-media-pill-hover); }
            body:not(.tmd-og) .tmd-down.tmd-img.completed > button > div,
            body:not(.tmd-og) .tmd-down.tmd-media.completed > button > div { color: var(--tmd-state-done); }
            body:not(.tmd-og) .tmd-down.tmd-img.failed > button > div,
            body:not(.tmd-og) .tmd-down.tmd-media.failed > button > div { color: var(--tmd-state-fail); }

            /* ---- OG: boxed pixel icons with hard shadows ----------------- */
            body.tmd-og .tmd-btn-wrap button > div {
                background-color: var(--btn-color) !important;
                border: 2px solid var(--tmd-text) !important;
                box-shadow: 4px 4px 0px var(--tmd-shadow-color) !important;
                color: var(--tmd-icon-color) !important;
                transition: all 0.1s ease !important;
            }
            body.tmd-og .tmd-btn-wrap button:hover > div {
                transform: translate(2px, 2px) !important;
                box-shadow: 2px 2px 0px var(--tmd-shadow-color) !important;
            }
            body.tmd-og .tmd-share button > div {
                background-color: var(--btn-color) !important;
                border: 1px solid var(--tmd-text) !important;
                box-shadow: 1px 1px 0px var(--tmd-shadow-color) !important;
                color: var(--tmd-icon-color) !important;
                transition: all 0.1s ease !important;
            }
            body.tmd-og .tmd-share button:hover > div {
                transform: translate(1px, 1px) !important;
                box-shadow: none !important;
            }
            body.tmd-og.tmd-dark .tmd-share button > div {
                border-color: var(--btn-color) !important;
            }
            body.tmd-og .tmd-down button > div {
                background-color: var(--btn-color) !important;
                border-radius: 0px !important;
                border: 2px solid var(--tmd-text) !important;
                box-shadow: 4px 4px 0px var(--tmd-shadow-color) !important;
                color: var(--tmd-icon-color) !important;
                opacity: 1 !important;
                transition: all 0.1s ease !important;
            }
            body.tmd-og .tmd-down button:hover > div {
                transform: translate(2px, 2px) !important;
                box-shadow: 2px 2px 0px var(--tmd-shadow-color) !important;
            }
            body.tmd-og .tmd-down svg, body.tmd-og .tmd-btn-wrap svg {
                color: var(--tmd-icon-color) !important;
                fill: var(--tmd-icon-color) !important;
            }
            /* The overlay box is a size down from the action-bar one; its
               shadow needs !important to beat the generic rule above */
            body.tmd-og .tmd-down.tmd-img > button > div {
                border-radius: 0px; margin: 0;
                box-shadow: 3px 3px 0px var(--tmd-shadow-color) !important;
            }
            /* Hover presses the box in and leaves its colour alone: the
               colour is the state (done, failed), which a hover fill hid */
            body.tmd-og .tmd-down.tmd-img button:hover > div {
                transform: translate(1px, 1px) !important;
                box-shadow: 2px 2px 0px var(--tmd-shadow-color) !important;
            }
            body.tmd-og .tmd-down.tmd-img svg { width: 24px; height: 24px; margin: 4px; }

            /* Media overlay buttons.
               NOTE: never give .tmd-img-parent a position — it wraps X's
               videoComponent, whose absolutely-positioned layers must anchor
               to X's own ancestor or the player collapses and videos don't
               render. The overlay button anchors to X's positioned ancestors. */
            .tmd-down.tmd-img {
                position: absolute;
                left: 10px; top: 10px;
                z-index: 999;
                display: none; /* HIDDEN BY DEFAULT */
            }
            .tmd-down.tmd-img.tmd-modal-btn {
                left: 50%;
                transform: translateX(-50%);
            }
            .tmd-img-parent:hover .tmd-down.tmd-img,
            .tmd-img-parent:focus-within .tmd-down.tmd-img {
                display: block; /* SHOW ON HOVER OR KEYBOARD FOCUS */
            }

            /* Profile media grid overlay buttons */
            .tmd-down.tmd-media {
                position: absolute;
                bottom: 4px;
                left: 4px;
                z-index: 1;
                opacity: 0;
                transition: opacity 0.15s ease;
                pointer-events: none;
            }
            .tmd-down.tmd-media.completed {
                opacity: 1;
                pointer-events: auto;
            }
            li[id^="verticalGridItem"]:hover .tmd-down.tmd-media,
            li[id^="verticalGridItem"]:focus-within .tmd-down.tmd-media {
                opacity: 1;
                pointer-events: auto;
            }
            /* The new web client's grid cell (2026-12-19) */
            div[role="list"] > div[role="listitem"]:hover .tmd-down.tmd-media,
            div[role="list"] > div[role="listitem"]:focus-within .tmd-down.tmd-media {
                opacity: 1;
                pointer-events: auto;
            }

            /* ---- Keyboard shortcuts: the key that downloads from a button,
               drawn on it as a keycap. The text is the wrapper's
               data-tmd-key and the keycap its ::after, so status() and the
               one cached button template never touch it. The second content
               declaration gives the keycap an empty text alternative where
               the browser knows the syntax, so it never becomes part of the
               button's name; the first is what the others keep. Pointer
               events go through it to whatever is under. Native: X's surface,
               input border and text per display mode, a 2px bottom edge and
               a soft shadow. Offsets are from the wrapper, whose box is the
               button's (the action-bar one overflows it by 8px each way) */
            body.tmd-keys .tmd-down[data-tmd-key]::after {
                content: attr(data-tmd-key);
                content: attr(data-tmd-key) / "";
                position: absolute; box-sizing: border-box;
                display: flex; align-items: center; justify-content: center;
                min-width: 17px; height: 17px; padding: 0 4px;
                border: 1px solid var(--tmd-border-ctl); border-bottom-width: 2px;
                border-radius: 4px;
                background: var(--tmd-bg); color: var(--tmd-text);
                box-shadow: var(--tmd-key-shadow);
                font: 700 10px/1 var(--tmd-font);
                letter-spacing: .02em; white-space: nowrap;
                pointer-events: none;
            }
            /* The main button's wrapper is the containing block of its keycap,
               while one is drawn (it is not positioned otherwise) */
            body.tmd-keys .tmd-btn-wrap[data-tmd-key] { position: relative; }
            body.tmd-keys .tmd-btn-wrap[data-tmd-key]::after { top: -8px; right: -6px; }
            body.tmd-keys .tmd-down.tmd-img[data-tmd-key]::after { top: -5px; right: -12px; }
            body.tmd-keys .tmd-down.tmd-media[data-tmd-key]::after { top: -6px; right: -12px; }
            /* OG: the boxed pixel look of the buttons — a 2px border in the
               text colour, a hard 2px shadow, square, capitals */
            body.tmd-og.tmd-keys .tmd-down[data-tmd-key]::after {
                border: 2px solid var(--tmd-text); border-radius: 0;
                box-shadow: 2px 2px 0 var(--tmd-shadow-color);
                text-transform: uppercase; letter-spacing: 0;
                height: 18px; font-size: 11px;
            }
            body.tmd-og.tmd-keys .tmd-btn-wrap[data-tmd-key]::after { top: -14px; right: -12px; }
            body.tmd-og.tmd-keys .tmd-down.tmd-img[data-tmd-key]::after { top: -8px; right: -15px; }
            /* A multi-photo quote beside a post's own media is drawn
               condensed (testCondensedMedia): cells 48px wide, which clip.
               There the overlay sits 4px in at half size (see below), and its
               keycap is a smaller one on the top-right corner of that
               half-size button, as a full-size one sits on its button, inside
               the cell in both themes. The native selector ties the OG
               overlay offset above and the OG one outranks it, so this has
               to come after that rule; it sets no colours, so the armed fill
               carries over, and the next rule keeps OG's square corner */
            body.tmd-keys [data-testid="testCondensedMedia"] .tmd-down.tmd-img[data-tmd-key]::after,
            body.tmd-og.tmd-keys [data-testid="testCondensedMedia"] .tmd-down.tmd-img[data-tmd-key]::after {
                top: -3px; right: auto; left: 12px;
                min-width: 11px; height: 11px; padding: 0 2px;
                border-width: 1px; border-radius: 3px;
                font-size: 7px;
            }
            body.tmd-og.tmd-keys [data-testid="testCondensedMedia"] .tmd-down.tmd-img[data-tmd-key]::after {
                border-radius: 0; box-shadow: 1px 1px 0 var(--tmd-shadow-color);
            }
            /* Armed: the first d has been pressed and this post's keycaps
               light up in the accent. It ties the OG rule's specificity, so
               it has to come after both base rules */
            body.tmd-keys .tmd-down.tmd-armed[data-tmd-key]::after {
                background: var(--tmd-accent); color: var(--tmd-text-btn); border-color: var(--tmd-accent);
            }
            /* Forced colours (Windows High Contrast) repaint every keycap, idle
               and armed alike, in the system's colours: the armed one opts out
               and takes the system's own highlight pair. The same selector,
               later in the sheet, so it also wins over the OG keycap */
            @media (forced-colors: active) {
                body.tmd-keys .tmd-down.tmd-armed[data-tmd-key]::after {
                    forced-color-adjust: none; background: Highlight; color: HighlightText; border-color: Highlight;
                }
            }
            /* With the keys shown (shortcuts and hints both on) the overlays
               of the post the keys would act on appear too, so their keys can
               be read: while the post is under the mouse, or holds a focus
               moved with the keyboard. That second one is the script's own
               mark: the keyboard block puts tmd-keypick on the article's
               overlays, since a browser may count a control clicked with the
               mouse as :focus-visible once any key is pressed. :focus-within
               keeps a mark left behind by a focused element that went away
               from showing anything. The rule above that shows an overlay is
               on .tmd-img-parent, which the post's own focus (j/k) never
               reaches; never give that element a position. X's new web
               client wraps each post's article in the element that takes the
               focus and the pointer's padding (a div[role="link"], later a
               div[role="article"]), so that wrapper counts too */
            body.tmd-keys article:hover .tmd-down.tmd-img,
            body.tmd-keys div[role="link"]:hover > article .tmd-down.tmd-img,
            body.tmd-keys div[role="article"]:hover > article .tmd-down.tmd-img,
            body.tmd-keys article:focus-within .tmd-down.tmd-img.tmd-keypick,
            body.tmd-keys div[role="link"]:focus-within > article .tmd-down.tmd-img.tmd-keypick,
            body.tmd-keys div[role="article"]:focus-within > article .tmd-down.tmd-img.tmd-keypick {
                display: block;
            }
            /* In a condensed quote's 48px cells a whole overlay covers most
               of the photo, so there the post's reveal shows only the
               keycap: the button itself still comes with the mouse on that
               photo, or a focus inside it, as it does with the keys off */
            body.tmd-keys [data-testid="testCondensedMedia"] .tmd-img-parent:not(:hover):not(:focus-within) .tmd-down.tmd-img > button {
                visibility: hidden;
            }
            /* And the overlay itself is drawn at half size there, keys or
               not, 4px from the cell's corner instead of 10. The scale shrinks
               only what is drawn, not the wrapper's box, which still covers
               most of the cell: the wrapper lets the pointer through, so a
               click on the photo opens it, and only the half-size button
               takes one (its click still reaches the wrapper's handler) */
            [data-testid="testCondensedMedia"] .tmd-down.tmd-img {
                left: 4px; top: 4px;
                pointer-events: none;
            }
            [data-testid="testCondensedMedia"] .tmd-down.tmd-img > button {
                transform: scale(0.5);
                transform-origin: left top;
                pointer-events: auto;
            }

            /* The same keycap in the two download dialogs (which tweet, and
               the image dialog), where a control's key is its
               data-tmd-key: the buttons' look and tokens, and the two
               content declarations in the same order for the same reason.
               It follows the text by default (the select-all link, Cancel);
               on a full-width button it hangs off the top-right corner (the
               modal's 24px padding has room for it, and the button is its
               containing block); on a tile it sits inside the bottom-right
               corner, which clips. In a strip a tile is as wide as its image,
               so a phone screenshot makes one about 33px wide, where a keycap
               at the top-right would meet the join badge at the top-left (and
               hide its number), so it goes to the bottom edge. In the grid of
               more than four a tile is a square that shrinks with the dialog:
               about 41px on a 320px-wide screen, where the badge and the
               keycap clear each other by under a pixel in OG.
               The Reverse label is a flex row with its checkbox at the far
               end, so the keycap is ordered between the two: 6px after the
               text, with the checkbox keeping the far end (its auto margin) */
            body.tmd-keys .tmd-modal [data-tmd-key]::after {
                content: attr(data-tmd-key);
                content: attr(data-tmd-key) / "";
                display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
                min-width: 17px; height: 17px; margin-left: 6px; padding: 0 4px;
                border: 1px solid var(--tmd-border-ctl); border-bottom-width: 2px;
                border-radius: 4px;
                background: var(--tmd-bg); color: var(--tmd-text);
                box-shadow: var(--tmd-key-shadow);
                font: 700 10px/1 var(--tmd-font);
                letter-spacing: .02em; text-transform: none; white-space: nowrap; vertical-align: 1px;
                pointer-events: none;
            }
            body.tmd-keys .tmd-modal .tmd-btn[data-tmd-key] { position: relative; }
            /* A disabled button is dimmed whole, its keycap with it: at the
               usual 0.4 a keycap on a dark surface is all but gone, so while
               keycaps are drawn the dimming eases to 0.55, still plainly
               disabled */
            body.tmd-keys .tmd-combine-dialog .tmd-btn:disabled[data-tmd-key] { opacity: 0.55; }
            body.tmd-keys .tmd-modal .tmd-btn:not(.text)[data-tmd-key]::after {
                position: absolute; top: -7px; right: -7px; margin: 0;
            }
            body.tmd-keys .tmd-modal .tmd-combine-tile[data-tmd-key]::after {
                position: absolute; top: auto; bottom: 2px; right: 2px; margin: 0;
            }
            body.tmd-keys .tmd-modal .tmd-combine-reverse[data-tmd-key] { gap: 6px; }
            body.tmd-keys .tmd-modal .tmd-combine-reverse[data-tmd-key]::after { order: 1; margin-left: 0; }
            body.tmd-keys .tmd-modal .tmd-combine-reverse[data-tmd-key] input { order: 2; margin-left: auto; }
            /* OG: the boxed pixel look of the buttons' keycaps — a 2px border
               in the text colour, a hard 2px shadow, square, capitals — and
               a corner offset that clears the 2px border */
            body.tmd-og.tmd-keys .tmd-modal [data-tmd-key]::after {
                border: 2px solid var(--tmd-text); border-radius: 0;
                box-shadow: 2px 2px 0 var(--tmd-shadow-color);
                text-transform: uppercase; letter-spacing: 0;
                height: 18px; font-size: 11px;
            }
            body.tmd-og.tmd-keys .tmd-modal .tmd-btn:not(.text)[data-tmd-key]::after { top: -9px; right: -9px; }

            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes modalIn {
                from { opacity: 0; transform: scale(0.95) translateY(8px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
            }

            /* The script's rows in X's More menu are clones of X's own row,
               so the native theme leaves them as X draws them. A clone gets
               no hover state from X; --tmd-hover is X's own fill per display
               mode (and the OG one in OG). Both glyphs ship in each row */
            .tmd-more-item a { cursor: pointer; }
            .tmd-more-item a:hover,
            .tmd-more-item a:focus-visible { background-color: var(--tmd-hover); }
            body:not(.tmd-og) .tmd-more-item path.og, body.tmd-og .tmd-more-item path.native { display: none; }
            /* OG: the boxed pixel glyph of the download button, and the
               modals' monospace caps. The label's colour is inline on X's
               row, hence !important */
            body.tmd-og .tmd-more-item svg {
                box-sizing: border-box; padding: 1px;
                background-color: var(--tmd-state-down);
                border: 2px solid var(--tmd-text);
                box-shadow: 3px 3px 0px var(--tmd-shadow-color);
                color: var(--tmd-icon-color) !important;
                fill: var(--tmd-icon-color) !important;
            }
            body.tmd-og .tmd-more-item .tmd-more-label,
            body.tmd-og .tmd-more-item [dir] {
                color: var(--tmd-text) !important;
                font-family: var(--tmd-font);
                text-transform: var(--tmd-case);
                letter-spacing: var(--tmd-tracking);
            }

            /* Modal & Overlay */
            .tmd-overlay {
                position: fixed; left: 0; top: 0; width: 100%; height: 100%;
                background-color: var(--tmd-overlay); z-index: 2147483647;
                backdrop-filter: blur(4px);
                display: flex; justify-content: center; align-items: center;
                animation: fadeIn 0.15s ease-out;
            }
            .tmd-modal {
                background: var(--tmd-bg-modal);
                color: var(--tmd-text);
                border: var(--tmd-border-w) solid var(--tmd-border);
                border-radius: var(--tmd-radius);
                padding: 24px;
                width: 400px;
                max-width: 90vw;
                /* Never taller than the viewport: the settings form has
                   outgrown short screens, so the modal scrolls inside itself
                   instead. overscroll-behavior keeps the wheel from scrolling
                   the page behind the overlay once the modal hits its end */
                max-height: 90vh; box-sizing: border-box;
                overflow-y: auto; overscroll-behavior: contain;
                box-shadow: var(--tmd-shadow);
                font-family: var(--tmd-font);
                backdrop-filter: blur(12px);
                display: flex; flex-direction: column;
                text-transform: var(--tmd-case);
                letter-spacing: var(--tmd-tracking);
                z-index: 2147483647;
                transition: width 0.3s, max-width 0.3s;
                animation: modalIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
            }
            .tmd-modal.tmd-expanded { width: 900px; max-width: 95vw; }
            /* Settings layout: titled section cards in two columns over a
               full-width file-name section; one column on narrow viewports */
            .tmd-modal.tmd-settings { width: 760px; max-width: 95vw; }
            .tmd-settings-cols {
                display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
                align-items: start; margin-bottom: 12px;
            }
            .tmd-settings-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
            .tmd-settings-col .tmd-section { margin-bottom: 0; }
            .tmd-section-title { margin: 0; font-size: 11px; letter-spacing: 2px; color: var(--tmd-accent); }
            body:not(.tmd-og) .tmd-section-title { font-size: 13px; letter-spacing: 0; color: var(--tmd-text-2); }
            .tmd-section > .tmd-label:last-child { margin-bottom: 0; }
            /* A <select> is a flex item that refuses to shrink below its
               widest option, and the uppercase letter-spaced theme makes that
               wider than a settings column — let it wrap under its label and
               take the full row instead of overflowing into the next card */
            .tmd-label-select { flex-wrap: wrap; gap: 6px 10px; }
            .tmd-label-select .tmd-select { flex: 1 1 auto; min-width: 0; max-width: 100%; }
            /* Where each item of post info goes (Downloads card, under the
               "Write post info…" box): tucked in under that box's text
               behind a rule down its side, rows closer together than the
               card's, and each dropdown as wide as its words rather than the
               rest of the row, so a label and its dropdown share one line
               (the shared wrap above still lets them part when it is narrow,
               and margin-left: auto keeps a dropdown that drops to the next
               line at the right, under the others, rather than at the start).
               [hidden] must win over any display the panel is given */
            .tmd-meta-fields {
                margin: -4px 0 12px 6px; padding-left: 12px;
                border-left: 2px solid var(--tmd-border);
            }
            .tmd-meta-fields[hidden] { display: none; }
            .tmd-meta-fields .tmd-label { margin: 8px 0; }
            .tmd-meta-fields .tmd-label-select .tmd-select { flex: 0 1 auto; margin-left: auto; }
            /* The keyboard shortcuts' options (Appearance card, under the
               "Download with keyboard shortcuts" box): the post-info panel's
               rule down the side around a table of the keys, a note and the
               hints box. It ends the card, so its last row has no bottom
               margin. [hidden] must win over any display the panel is given.
               The keycaps (kbd) document the keys, so they show whatever the
               hints setting is: X's surface, input border and text per
               display mode with a soft shadow, and in OG Theme Mode the
               boxed look of the buttons' keycaps — a 2px border in the text
               colour, a hard shadow, square — with the keys' own case (d is
               not D: the modal's capitals do not reach them). A line breaks
               only between key groups (each chord is one nowrap group, so
               "Shift+D 1…0" is never split), and the row names may wrap;
               where even that leaves the table wider than its card the
               panel scrolls sideways instead of running past it. The panel
               scrolls, so it is a block formatting context and clips at its
               padding box: 4px of padding at its right and bottom, taken
               back by a -4px margin there, give the hints checkbox's focus
               ring room without moving anything (the rule down the side is
               4px longer). The table has no top margin of its own. The row
               above the panel (tmd-key-row) has no bottom margin at any
               time and the panel's 8px top margin is the gap between them,
               so while the panel is hidden that row ends the card 12px
               above its edge, as a last row does in the others */
            .tmd-key-panel {
                margin: 8px -4px -4px 6px; padding: 0 4px 4px 12px;
                border-left: 2px solid var(--tmd-border);
                overflow-x: auto;
            }
            .tmd-key-panel[hidden] { display: none; }
            .tmd-section > .tmd-key-row { margin-bottom: 0; }
            .tmd-key-panel .tmd-label { margin: 8px 0; }
            .tmd-key-panel .tmd-label:last-child { margin-bottom: 0; }
            .tmd-key-table { margin: 0; border-collapse: collapse; font-size: 13px; line-height: 20px; color: var(--tmd-text); }
            .tmd-key-table th, .tmd-key-table td { padding: 2px 0; text-align: left; vertical-align: top; font-weight: 400; }
            .tmd-key-table :is(th, td) + :is(th, td) { padding-left: 8px; }
            .tmd-key-table thead th { font-weight: 700; color: var(--tmd-text-2); }
            .tmd-key-table tbody th { font-weight: 700; }
            .tmd-key-group { white-space: nowrap; }
            .tmd-key-note { margin: 8px 0 0; font-size: 13px; line-height: 18px; color: var(--tmd-text-2); text-wrap: balance; }
            .tmd-key-panel kbd {
                display: inline-block; box-sizing: border-box; padding: 1px 4px;
                border: 1px solid var(--tmd-border-ctl); border-bottom-width: 2px; border-radius: 4px;
                background: var(--tmd-bg); color: var(--tmd-text);
                box-shadow: var(--tmd-key-shadow);
                font: 700 10px/1 var(--tmd-font);
                letter-spacing: .02em; text-transform: none; white-space: nowrap;
            }
            body.tmd-og .tmd-key-panel kbd {
                border: 2px solid var(--tmd-text); border-radius: 0;
                box-shadow: 2px 2px 0 var(--tmd-shadow-color);
                letter-spacing: 0; font-size: 10px; padding: 1px 2px;
                margin-right: 2px; /* the hard shadow's width, so it never covers the + or … beside it */
            }
            /* OG's monospace capitals with their 1px tracking are about a
               third wider than the native text, which would break the table's
               cells inside the card's column: no tracking and a size down
               in the table and the note, and a little less between columns */
            body.tmd-og .tmd-key-table, body.tmd-og .tmd-key-note { font-size: 11px; letter-spacing: 0; }
            body.tmd-og .tmd-key-table :is(th, td) + :is(th, td) { padding-left: 6px; }
            /* The modal narrows with the window (95vw), and the three chord
               groups cannot break, so under 800px the keycaps and the gaps
               between columns tighten, which is what lets the table fit its
               column down to the narrowest two-column modal (the
               single-column layout under 640px is wider again) */
            @media (max-width: 800px) {
                .tmd-key-panel kbd { padding: 1px 2px; }
                .tmd-key-table :is(th, td) + :is(th, td) { padding-left: 6px; }
            }
            /* OG's wider monospace still outgrows its column at the narrowest
               two-column modals (above 640px up to 720px) and on the
               narrowest phones (400px and below): only there do its keycaps
               drop to a 1px border and shadow and its table and note a size,
               so the boxed 2px look holds at every other width. The range
               starts where the single column (max-width: 640px) ends, so a
               fractional width from browser zoom (640.8px) is in one of them */
            @media (640px < width <= 720px), (width <= 400px) {
                body.tmd-og .tmd-key-panel kbd {
                    border-width: 1px; box-shadow: 1px 1px 0 var(--tmd-shadow-color);
                    margin-right: 1px; font-size: 9px;
                }
                body.tmd-og .tmd-key-table, body.tmd-og .tmd-key-note { font-size: 10px; }
            }
            @media (max-width: 640px) {
                .tmd-settings-cols { grid-template-columns: 1fr; }
            }
            /* Re-rendering the backdrop blur over a resizing area every frame
               is the most expensive part of the expand — drop it while the
               width animates (see animateModal) */
            .tmd-modal.tmd-animating { backdrop-filter: none; }
            .tmd-history-layout {
                display: flex; gap: 0; height: 400px; overflow: hidden;
                transition: gap 0.3s;
            }
            .tmd-modal.tmd-expanded .tmd-history-layout { gap: 16px; }

            /* Only the modal's own width animates: the list column holds a
               fixed width so its rows never reflow mid-animation (animating
               flex on a long list re-laid out every row on every frame), and
               the preview takes whatever space appears */
            .tmd-history-col {
                flex: 0 0 auto; width: 352px; max-width: 100%;
                display: flex; flex-direction: column; gap: 6px;
                min-height: 0;
            }
            .tmd-history-search-wrap { position: relative; }
            .tmd-history-search {
                width: 100%; box-sizing: border-box;
                background: var(--tmd-input-bg); color: var(--tmd-text);
                border: 1px solid var(--tmd-border-ctl);
                border-radius: var(--tmd-radius-ctl); padding: 6px 26px 6px 8px;
                font-family: var(--tmd-font); font-size: 12px;
                text-transform: none;
            }
            .tmd-history-search:focus { outline: none; border-color: var(--tmd-accent); box-shadow: var(--tmd-glow-sm) var(--tmd-accent); }
            /* Our own clear button (Firefox renders none natively); hide the
               native one on Chromium so there aren't two */
            .tmd-history-search::-webkit-search-cancel-button { display: none; }
            .tmd-history-search-clear {
                display: none;
                position: absolute; right: 4px; top: 50%;
                transform: translateY(-50%);
                width: 18px; height: 18px; line-height: 1;
                background: transparent; color: var(--tmd-text);
                border: 0; padding: 0; cursor: pointer;
                font-size: 15px; opacity: 0.7;
            }
            .tmd-history-search-wrap.has-text .tmd-history-search-clear { display: block; }
            .tmd-history-search-clear:hover { opacity: 1; color: var(--tmd-accent); }
            .tmd-chip-row { display: flex; gap: 6px; }
            .tmd-chip {
                background: transparent; color: var(--tmd-text);
                border: 1px solid var(--tmd-border-ctl); border-radius: var(--tmd-radius-pill);
                font-family: var(--tmd-font); font-size: 10px;
                padding: 3px 8px; cursor: pointer; opacity: 0.7;
            }
            .tmd-chip:hover { opacity: 1; }
            .tmd-chip.active {
                opacity: 1; background: var(--tmd-accent);
                color: var(--tmd-text-btn); border-color: var(--tmd-accent);
            }
            /* Native chips are X's filter pills: inverted when active */
            body:not(.tmd-og) .tmd-chip { font-size: 13px; font-weight: 700; padding: 4px 12px; opacity: 1; }
            body:not(.tmd-og) .tmd-chip:hover { background: var(--tmd-hover); }
            body:not(.tmd-og) .tmd-chip.active { background: var(--tmd-btn-bg); color: var(--tmd-btn-fg); border-color: var(--tmd-btn-bg); }
            .tmd-backfill-note { font-size: 10px; opacity: 0.7; padding: 2px 2px 0; }
            body:not(.tmd-og) .tmd-backfill-note { font-size: 12px; }
            .tmd-history-check { margin: 0 8px 0 2px; accent-color: var(--tmd-accent); cursor: pointer; }
            .tmd-history-list {
                flex: 1; min-height: 0;
                overflow-y: auto;
                border: 1px solid var(--tmd-border);
                border-radius: var(--tmd-radius-card);
                background: var(--tmd-surface);
                margin-bottom: 0; padding: 4px;
            }
            .tmd-preview-pane {
                flex: 1; min-width: 0; overflow: hidden;
                border: 0; opacity: 0; transition: opacity 0.25s ease;
                contain: layout paint;
                display: flex; justify-content: center; align-items: flex-start;
                background: var(--tmd-surface-soft); position: relative;
                border-radius: var(--tmd-radius-card);
            }
            .tmd-modal.tmd-expanded .tmd-preview-pane {
                opacity: 1;
                border: 1px solid var(--tmd-border);
                padding: 10px; overflow-y: auto;
            }
            .tmd-preview-close {
                position: absolute; top: 10px; right: 10px;
                width: 24px; height: 24px;
                display: flex; align-items: center; justify-content: center;
                cursor: pointer; z-index: 10;
                background: var(--tmd-state-fail);
                color: var(--tmd-icon-color);
                border: 2px solid var(--tmd-text);
                box-shadow: 3px 3px 0px var(--tmd-shadow-color);
                font-size: 16px; font-weight: bold;
                transition: all 0.1s;
                text-transform: none;
            }
            .tmd-preview-close:hover {
                transform: translate(1px, 1px);
                box-shadow: 2px 2px 0px var(--tmd-shadow-color);
            }
            /* Native: X's round close control */
            body:not(.tmd-og) .tmd-preview-close {
                width: 32px; height: 32px; border-radius: 9999px;
                background: var(--tmd-hover); color: var(--tmd-text);
                border: 0; box-shadow: none; font-size: 18px; font-weight: 400;
            }
            body:not(.tmd-og) .tmd-preview-close:hover { transform: none; box-shadow: none; background: var(--tmd-border-ctl); }
            .tmd-preview-placeholder, .tmd-preview-loading { color: var(--tmd-text); opacity: 0.7; font-size: 14px; text-align: center; }

            /* Preview Card */
            .tmd-preview-card {
                background: var(--tmd-surface); border-radius: var(--tmd-radius);
                padding: 12px; width: 100%; box-sizing: border-box;
                font-family: var(--tmd-font);
                text-transform: none; letter-spacing: normal;
            }
            body:not(.tmd-og) .tmd-preview-card { border: 1px solid var(--tmd-border); }
            .tmd-card-header { display: flex; align-items: center; margin-bottom: 10px; }
            .tmd-card-avatar { width: 36px; height: 36px; border-radius: var(--tmd-radius); margin-right: 10px; border: 1px solid var(--tmd-border); }
            body:not(.tmd-og) .tmd-card-avatar { border-radius: 50%; border: 0; }
            .tmd-card-user { display: flex; flex-direction: column; }
            .tmd-card-name { font-weight: bold; font-size: 14px; color: var(--tmd-text); }
            .tmd-card-handle { font-size: 13px; color: var(--tmd-text); opacity: 0.7; }
            .tmd-card-text { font-size: 14px; margin-bottom: 10px; color: var(--tmd-text); white-space: pre-wrap; line-height: 1.4; }

            .tmd-card-media {
                display: grid; gap: 2px; margin-bottom: 10px; border-radius: var(--tmd-radius-card); overflow: hidden;
                width: 100%; border: 1px solid var(--tmd-border);
            }
            /* Grid layouts */
            .tmd-media-1 { grid-template-columns: 1fr; }
            .tmd-media-2 { grid-template-columns: 1fr 1fr; }
            .tmd-media-3 { grid-template-columns: 1fr 1fr; } /* 3rd item often spans or is in row 2 */
            .tmd-media-4 { grid-template-columns: 1fr 1fr; }
            /* More than four (a post goes to twenty photos): five square
               thumbnails to a row, each cropped to fill, as the image
               dialog lays them out, instead of two columns of images up to
               250px tall each */
            .tmd-media-many { grid-template-columns: repeat(5, minmax(0, 1fr)); }
            .tmd-media-many .tmd-card-img { height: auto; max-height: none; aspect-ratio: 1; object-fit: cover; }

            .tmd-card-img {
                width: 100%; height: auto; max-height: 250px;
                object-fit: contain; /* Ensure full image is visible */
                background: #000; /* Letterboxing background */
                display: block; margin: 0 auto;
            }

            .tmd-card-date { font-size: 12px; color: var(--tmd-text); opacity: 0.6; }

            .tmd-modal h3 {
                margin: 0 0 20px 0; text-align: center;
                font-size: 20px; font-weight: 700;
                text-shadow: var(--tmd-h3-shadow);
            }
            body:not(.tmd-og) .tmd-modal h3 { text-align: left; font-weight: 800; }

            /* Buttons */
            .tmd-btn {
                background: var(--tmd-btn-bg); color: var(--tmd-btn-fg);
                border: 1px solid var(--tmd-btn-border); border-radius: var(--tmd-radius-pill);
                padding: 12px 24px; font-size: 15px; font-weight: 700;
                cursor: pointer; transition: 0.2s;
                width: 100%; text-align: center;
                margin-bottom: 8px;
                font-family: var(--tmd-font);
                text-transform: var(--tmd-case);
                letter-spacing: var(--tmd-tracking);
                box-shadow: var(--tmd-glow) var(--tmd-accent);
            }
            .tmd-btn:hover {
                background-color: var(--tmd-btn-bg-hover);
                box-shadow: var(--tmd-glow-lg) var(--tmd-accent);
            }
            .tmd-btn.secondary {
                background: transparent; color: var(--tmd-btn2-fg);
                border: 1px solid var(--tmd-btn2-border);
                box-shadow: none;
            }
            .tmd-btn.secondary:hover {
                background-color: var(--tmd-hover);
                box-shadow: var(--tmd-glow) var(--tmd-accent);
            }
            .tmd-btn.text {
                background: transparent; color: var(--tmd-text);
                font-weight: 400; padding: 8px;
                border: none; box-shadow: none;
                opacity: 0.7;
            }
            .tmd-btn.text:hover {
                opacity: 1; text-decoration: underline;
                background: transparent; box-shadow: none;
            }
            /* A button focused from the keyboard (the download dialogs move
               the focus to their main button while the keyboard shortcuts
               are on) gets a ring in the accent, clear of the button: the
               browser's own dark ring is lost on Light's black pill */
            .tmd-modal .tmd-btn:focus-visible { outline: 2px solid var(--tmd-accent); outline-offset: 2px; }

            /* Settings Styles */
            .tmd-option-group {
                border: 1px solid var(--tmd-border);
                border-radius: var(--tmd-radius-card);
                padding: 12px; margin-bottom: 12px;
                background: var(--tmd-surface);
            }
            .tmd-label {
                display: flex; justify-content: space-between; align-items: center;
                margin: 12px 0; font-size: 14px; font-weight: 600; cursor: pointer; color: var(--tmd-text);
            }
            body:not(.tmd-og) .tmd-label { font-size: 15px; font-weight: 400; gap: 12px; }
            .tmd-label input {
                margin: 0; width: 16px; height: 16px;
                accent-color: var(--tmd-accent);
                cursor: pointer;
            }
            /* Image dialog (pick and/or combine): the tiles in join order.
               Badges number that order when combining, tick when only picking */
            .tmd-combine-strip { display: flex; gap: 6px; justify-content: center; margin: 0 0 12px; }
            .tmd-combine-tile {
                position: relative; height: 72px; flex: 0 1 auto; min-width: 0;
                border: 1px solid var(--tmd-border); background: var(--tmd-surface); overflow: hidden;
                border-radius: var(--tmd-radius-ctl);
            }
            .tmd-combine-tile img { display: block; height: 100%; width: auto; max-width: 100%; object-fit: contain; }
            .tmd-combine-tile b {
                position: absolute; top: 2px; left: 2px; padding: 1px 5px;
                background: var(--tmd-accent); color: var(--tmd-text-btn);
                font-size: 11px; line-height: 16px; font-family: var(--tmd-font);
                border-radius: var(--tmd-radius-ctl);
            }
            .tmd-combine-tile b:empty { display: none; }
            /* Pickable tiles are buttons: accent ring while selected, dimmed when left out */
            .tmd-combine-tile.pick {
                box-sizing: content-box; padding: 0; cursor: pointer;
                border-color: var(--tmd-accent); box-shadow: 0 0 0 1px var(--tmd-accent);
            }
            .tmd-combine-tile.pick.off { border-color: var(--tmd-border); box-shadow: none; }
            .tmd-combine-tile.pick.off img { opacity: 0.3; }
            .tmd-combine-tile.pick:focus-visible { outline: 2px solid var(--tmd-accent); outline-offset: 2px; }
            /* More than four tiles (a post goes to twenty photos) are five
               squares to a row in every mode, each photo cropped to fill:
               one row shrinks them to slivers, and a wrap by each photo's
               shape makes ragged rows and a dialog taller than the screen.
               The square is the image's, in flow (aspect-ratio on a replaced
               element), not the tile's: a pick tile is a <button>, and
               everything else in it is absolutely placed */
            .tmd-combine-strip.grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); }
            .tmd-combine-strip.grid .tmd-combine-tile { width: 100%; height: auto; box-sizing: border-box; }
            .tmd-combine-strip.grid .tmd-combine-tile img {
                display: block; width: 100%; height: auto; max-width: none; aspect-ratio: 1; object-fit: cover;
            }
            .tmd-combine-all {
                display: block; margin: -4px auto 12px; padding: 2px 6px;
                background: none; border: 0; cursor: pointer;
                color: var(--tmd-accent); font-size: 13px; font-family: var(--tmd-font);
            }
            .tmd-combine-all:hover { text-decoration: underline; }
            /* Scoped to this dialog: other modals disable buttons too (the
               history export) and keep their own look */
            .tmd-combine-dialog .tmd-btn:disabled { opacity: 0.4; pointer-events: none; }
            .tmd-combine-reverse { margin: 0 0 12px; }
            .tmd-link {
                color: var(--tmd-accent); font-size: 12px; margin-left: 10px;
                cursor: pointer; text-decoration: none; border-bottom: 1px dotted var(--tmd-accent);
            }
            .tmd-link:hover { color: var(--tmd-text); border-bottom-style: solid; }

            .tmd-textarea {
                width: 100%; min-height: 80px;
                background: var(--tmd-input-bg); color: var(--tmd-text);
                border: 1px solid var(--tmd-border-ctl);
                border-radius: var(--tmd-radius-ctl); padding: 8px;
                font-family: var(--tmd-font); font-size: 12px;
                margin-top: 8px; box-sizing: border-box;
                user-select: text !important;
                -webkit-user-select: text !important;
                cursor: text !important;
            }
            .tmd-textarea:focus { outline: none; border-color: var(--tmd-accent); box-shadow: var(--tmd-glow-sm) var(--tmd-accent); }
            .tmd-select {
                background: var(--tmd-input-bg); color: var(--tmd-text);
                border: 1px solid var(--tmd-border-ctl);
                border-radius: var(--tmd-radius-ctl); padding: 6px 8px;
                font-family: var(--tmd-font); font-size: 12px;
                cursor: pointer;
                accent-color: var(--tmd-accent);
            }
            .tmd-select:focus { outline: none; border-color: var(--tmd-accent); box-shadow: var(--tmd-glow-sm) var(--tmd-accent); }
            .tmd-select option { background: var(--tmd-bg); color: var(--tmd-text); }
            .tmd-custom-domain {
                width: 100%; margin-top: 8px;
                background: var(--tmd-input-bg); color: var(--tmd-text);
                border: 1px solid var(--tmd-border-ctl);
                border-radius: var(--tmd-radius-ctl); padding: 6px 8px;
                font-family: var(--tmd-font); font-size: 12px;
                box-sizing: border-box;
            }
            .tmd-custom-domain:focus { outline: none; border-color: var(--tmd-accent); box-shadow: var(--tmd-glow-sm) var(--tmd-accent); }
            /* Native inputs: X's 15px text, a touch larger than the mono theme's */
            body:not(.tmd-og) .tmd-textarea, body:not(.tmd-og) .tmd-select,
            body:not(.tmd-og) .tmd-custom-domain, body:not(.tmd-og) .tmd-history-search { font-size: 14px; }
            body:not(.tmd-og) .tmd-textarea:focus, body:not(.tmd-og) .tmd-select:focus,
            body:not(.tmd-og) .tmd-custom-domain:focus, body:not(.tmd-og) .tmd-history-search:focus { box-shadow: 0 0 0 1px var(--tmd-accent); }

            .tmd-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
            .tmd-tag {
                background-color: transparent;
                color: var(--tmd-accent);
                border: 1px solid var(--tmd-accent);
                padding: 4px 8px; border-radius: var(--tmd-radius-pill);
                font-size: 11px; font-weight: 700; cursor: pointer;
                transition: 0.2s; font-family: var(--tmd-font);
            }
            .tmd-tag:hover { background-color: var(--tmd-accent); color: var(--tmd-text-btn); box-shadow: var(--tmd-glow-sm) var(--tmd-accent); }
            body:not(.tmd-og) .tmd-tag { color: var(--tmd-text); border-color: var(--tmd-border-ctl); font-size: 12px; padding: 4px 10px; }
            body:not(.tmd-og) .tmd-tag:hover { background-color: var(--tmd-hover); color: var(--tmd-text); box-shadow: none; }

            .tmd-footer { margin-top: 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
            .tmd-footer-group { display: flex; gap: 10px; }

            /* Preview Box (Settings) */
            .tmd-preview-box {
                margin-bottom: 10px; padding: 8px;
                background: var(--tmd-surface);
                border: 1px solid var(--tmd-accent);
                border-radius: var(--tmd-radius-ctl);
                font-size: 12px; font-family: var(--tmd-font);
                word-break: break-all; color: var(--tmd-text);
                box-shadow: inset 0 0 8px rgba(0,0,0,0.2);
            }
            .tmd-preview-box .tmd-preview-label { font-weight: bold; margin-bottom: 4px; color: var(--tmd-accent); }
            body:not(.tmd-og) .tmd-preview-box { border-color: var(--tmd-border); box-shadow: none; font-size: 13px; }
            body:not(.tmd-og) .tmd-preview-box .tmd-preview-label { color: var(--tmd-text-2); }

            /* Button Variants */
            .tmd-btn.compact { width: auto; padding: 8px 16px; font-size: 13px; margin: 0; }
            .tmd-btn.danger {
                background-color: var(--tmd-state-fail); border-color: var(--tmd-state-fail);
                color: var(--tmd-text-btn); box-shadow: var(--tmd-glow) var(--tmd-state-fail);
            }
            .tmd-btn.danger:hover { background-color: #cc0030; box-shadow: var(--tmd-glow-lg) var(--tmd-state-fail); }
            /* The themed looks put dark text on a danger button, which the
               darker hover above would dim: there the hover lightens it */
            body.tmd-og .tmd-btn.danger:hover { background-color: var(--tmd-state-fail); background-image: linear-gradient(rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.22)); }
            .tmd-btn.success {
                background-color: var(--tmd-state-done); border-color: var(--tmd-state-done);
                color: var(--tmd-icon-color); box-shadow: var(--tmd-glow) var(--tmd-state-done);
            }
            .tmd-btn.success:hover { background-color: var(--tmd-state-done-hover); box-shadow: var(--tmd-glow-lg) var(--tmd-state-done); }

            /* Notifier (corner HUD). Icons are masks tinted by the --tmd-hud-*
               tokens, so one data URI serves both themes */
            .tmd-notifier {
                display: none; position: fixed; left: 20px; bottom: 20px;
                color: var(--tmd-text); background: var(--tmd-bg-modal);
                border: var(--tmd-hud-border) solid var(--tmd-border); border-radius: var(--tmd-radius-pill);
                padding: 10px 16px; font-size: 14px; font-weight: 600;
                box-shadow: var(--tmd-shadow);
                backdrop-filter: blur(10px); z-index: 9999;
                font-family: var(--tmd-font);
                text-transform: var(--tmd-case);
            }
            body:not(.tmd-og) .tmd-notifier { padding: 8px 16px; font-weight: 500; }
            .tmd-notifier.running {display: flex; align-items: center; gap: 12px; animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);}
            .tmd-notifier label {display: flex; align-items: center; gap: 6px;}
            .tmd-notifier label:before {
                content: ""; width: 16px; height: 16px; opacity: 0.8;
                -webkit-mask: var(--tmd-hud-icon) center / contain no-repeat;
                mask: var(--tmd-hud-icon) center / contain no-repeat;
            }
            .tmd-notifier label:nth-child(1):before {
                --tmd-hud-icon: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round'><circle cx='12' cy='12' r='8.5' opacity='.3'/><path d='M12 3.5a8.5 8.5 0 0 1 8.5 8.5'/></svg>");
                background-color: var(--tmd-hud-active);
                animation: spin 1s linear infinite;
            }
            .tmd-notifier label:nth-child(2):before {
                --tmd-hud-icon: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round'><path d='M5 13l4 4L19 7'/></svg>");
                background-color: var(--tmd-hud-done);
            }
            .tmd-notifier label:nth-child(3):before {
                --tmd-hud-icon: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round'><path d='M18 6L6 18M6 6l12 12'/></svg>");
                background-color: var(--tmd-hud-fail);
            }
            .tmd-notifier label:nth-child(3) {cursor: pointer;}
            .tmd-notifier label.tmd-progress:before {display: none;}
            .tmd-notifier label.tmd-progress {color: var(--tmd-state-load);}
            .tmd-notifier .tmd-retry {
                cursor: pointer; font-size: 16px; line-height: 1;
                color: var(--tmd-accent); margin-left: -6px;
            }
            .tmd-notifier .tmd-retry:hover { color: var(--tmd-state-done); }
            @keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

            /* Drop-to-open button: div.tmd-drop > button.tmd-drop-btn, then
               the bubble (div.tmd-drop-msg) and the live region
               (span.tmd-drop-live). The wrapper is a child of Grok's slot in
               X's floating stack (Chat's when Grok's drawer is absent). The
               slot's top is the drawer's top, the top of what X shows for
               Grok, and its right edge is the drawer's 20px margin-right past
               the drawer's. Absolute insets place the margin box, so the
               button sits its margin-bottom above that top: syncDropGap
               writes the drawer's own margin-bottom there inline (12px until
               Grok is first opened, 20px after) and the 12px here is the
               fallback, so no other rule may set a margin on .tmd-drop. Only
               the button takes the pointer (the corners outside its radius
               let it through, as X's own control does), and there is no
               z-index: the wrapper stacks in X's own layer with Grok */
            .tmd-drop {
                position: absolute; right: 20px; bottom: 100%;
                margin: 0 0 12px 0;
                pointer-events: none;
            }
            /* X's new web client: in its dock, flush with the launchers'
               right edge, the distance up written inline (syncDockSlot) and
               the gap the wrapper's own bottom margin, at
               the launchers' size and, in the native theme, their corners */
            .tmd-drop.tmd-drop-dock { right: 0; bottom: 0; }
            .tmd-drop-dock .tmd-drop-btn { width: 52px; height: 52px; }
            body:not(.tmd-og) .tmd-drop-dock .tmd-drop-btn { border-radius: var(--tmd-dock-radius, 16px); }
            /* pointer-events must be explicit (the slot and the bar are none);
               block-level, since the wrapper inherits X's line-height and an
               inline-block would grow it; border-box, since the button has no
               X class and its border would make it 57px */
            .tmd-drop-btn {
                pointer-events: auto;
                display: flex; align-items: center; justify-content: center;
                box-sizing: border-box; width: 55px; height: 55px;
                padding: 0; margin: 0;
                border-radius: 16px;
                background: var(--tmd-bg);
                border: 1px solid var(--tmd-border);
                box-shadow: var(--tmd-shadow);
                color: var(--tmd-text);
                cursor: pointer;
                transition: background-color 0.2s, border-color 0.2s, box-shadow 0.2s, color 0.2s;
            }
            .tmd-drop-btn svg { display: block; width: 24px; height: 24px; }
            .tmd-drop g { display: none; }
            .tmd-drop:not(.reading):not(.found):not(.failed) g.idle,
            .tmd-drop.reading g.reading, .tmd-drop.found g.found, .tmd-drop.failed g.failed { display: unset; }
            body:not(.tmd-og) .tmd-drop g.og, body.tmd-og .tmd-drop g.native { display: none !important; }
            .tmd-drop.reading svg { animation: spin 1s linear infinite; }
            /* Native: X's surface, divider and glow, the hover tint laid over the fill */
            body:not(.tmd-og) .tmd-drop-btn:hover { background-image: linear-gradient(var(--tmd-hover), var(--tmd-hover)); }
            body:not(.tmd-og) .tmd-drop.armed .tmd-drop-btn { box-shadow: 0 0 0 3px var(--tmd-accent-bg), var(--tmd-shadow); }
            body:not(.tmd-og) .tmd-drop.over .tmd-drop-btn {
                background: var(--tmd-accent); border-color: var(--tmd-accent); color: var(--tmd-text-btn);
            }
            body:not(.tmd-og) .tmd-drop.found .tmd-drop-btn { color: var(--tmd-state-done); }
            body:not(.tmd-og) .tmd-drop.failed .tmd-drop-btn { color: var(--tmd-state-fail); }
            /* OG: the download button's boxed pixel look */
            body.tmd-og .tmd-drop-btn {
                border-radius: 0;
                background: var(--tmd-state-down);
                border: 2px solid var(--tmd-text);
                box-shadow: 4px 4px 0 var(--tmd-shadow-color);
                color: var(--tmd-icon-color);
                transition: transform 0.1s ease, box-shadow 0.1s ease;
            }
            body.tmd-og .tmd-drop-btn:hover { transform: translate(2px, 2px); box-shadow: 2px 2px 0 var(--tmd-shadow-color); }
            /* The light-up: OG's neon glow in the accent, the hard shadow kept */
            body.tmd-og .tmd-drop.armed .tmd-drop-btn { box-shadow: 4px 4px 0 var(--tmd-shadow-color), var(--tmd-glow) var(--tmd-accent); }
            body.tmd-og .tmd-drop.over .tmd-drop-btn { background: var(--tmd-accent); }
            body.tmd-og .tmd-drop.reading .tmd-drop-btn { background: var(--tmd-state-load); }
            body.tmd-og .tmd-drop.found .tmd-drop-btn { background: var(--tmd-state-done); }
            body.tmd-og .tmd-drop.failed .tmd-drop-btn { background: var(--tmd-state-fail); }
            /* The bubble: 10px to the button's left, bottom-aligned, and the
               pointer goes through it. It wraps as text normally does, not
               as X's slot chain would have it, and a long file name with
               nowhere to break wraps anywhere */
            .tmd-drop-msg {
                position: absolute; right: calc(100% + 10px); bottom: 0;
                width: max-content; max-width: 260px;
                pointer-events: none;
                background: var(--tmd-bg-modal); color: var(--tmd-text);
                border: 1px solid transparent;
                box-shadow: var(--tmd-shadow);
                border-radius: var(--tmd-radius-card);
                padding: 8px 12px;
                font: 600 13px/18px var(--tmd-font);
                text-transform: var(--tmd-case);
                white-space: normal; overflow-wrap: anywhere;
            }
            .tmd-drop-msg[hidden] { display: none; }
            .tmd-drop-msg-2 { font-weight: 400; color: var(--tmd-text-2); }
            body.tmd-og .tmd-drop-msg { border: var(--tmd-border-w) solid var(--tmd-border); }
            .tmd-drop.found .tmd-drop-msg { border-color: var(--tmd-state-done); }
            .tmd-drop.failed .tmd-drop-msg { border-color: var(--tmd-state-fail); }
            /* What assistive tech hears: in the page, out of sight */
            .tmd-drop-live {
                position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
                overflow: hidden; clip-path: inset(50%); white-space: nowrap;
            }

            /* History List Styles */
            .tmd-history-row {
                display: flex; justify-content: space-between; align-items: center;
                padding: 6px; border-bottom: 1px var(--tmd-row-border) var(--tmd-border);
                transition: background 0.2s;
                /* Off-screen rows skip layout/paint — long histories otherwise
                   cost a full-list reflow on every scroll and resize */
                content-visibility: auto;
                contain-intrinsic-size: 0 33px;
            }
            .tmd-history-row:hover:not(.active) { background: rgba(0,0,0,0.08); }
            body:not(.tmd-og) .tmd-history-row:hover:not(.active) { background: var(--tmd-hover); }
            .tmd-history-row.active { background: var(--tmd-hover); border-left: 3px solid var(--tmd-accent); }
            body:not(.tmd-og) .tmd-history-row.active { background: var(--tmd-accent-bg); }
            .tmd-history-row:last-child { border-bottom: none; }
            .tmd-history-link {
                color: var(--tmd-text); text-decoration: none; font-size: 13px;
            }
            .tmd-history-ext {
                margin-left: 8px; margin-right: auto;
                color: var(--tmd-accent); text-decoration: none;
                font-size: 14px; cursor: pointer;
            }
            .tmd-history-link:hover { color: var(--tmd-accent); text-decoration: underline; }
            .tmd-history-empty { padding: 20px; text-align: center; font-style: italic; opacity: 0.7; }

            .tmd-btn-sm {
                background: transparent; color: var(--tmd-state-fail);
                border: 1px solid var(--tmd-state-fail); border-radius: var(--tmd-radius-pill);
                font-size: 10px; padding: 2px 6px; cursor: pointer;
                font-family: var(--tmd-font);
            }
            .tmd-btn-sm:hover { background: var(--tmd-state-fail); color: var(--tmd-text-btn); }
            body:not(.tmd-og) .tmd-btn-sm { font-size: 11px; font-weight: 700; padding: 3px 10px; }

            /* What's New Modal */
            .tmd-wn-modal {
                position: fixed; top: 20px; right: 20px; width: 300px;
                background: var(--tmd-bg-modal); color: var(--tmd-text);
                border: var(--tmd-border-w) solid var(--tmd-border); border-radius: var(--tmd-radius);
                padding: 16px; box-shadow: var(--tmd-shadow);
                font-family: var(--tmd-font); z-index: 2147483647;
                animation: slideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1);
                backdrop-filter: blur(10px);
            }
            @keyframes slideIn { from { transform: translateX(120%); } to { transform: translateX(0); } }

            .tmd-wn-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
            .tmd-wn-title { font-weight: 700; font-size: 16px; display: flex; align-items: center; gap: 8px; text-transform: var(--tmd-case); }
            .tmd-wn-tag { background: var(--tmd-accent); color: var(--tmd-text-btn); font-size: 10px; padding: 2px 6px; border-radius: var(--tmd-radius-pill); }

            .tmd-wn-close {
                cursor: pointer; width: 24px; height: 24px;
                display: flex; align-items: center; justify-content: center;
                border: 1px solid var(--tmd-text); color: var(--tmd-text);
                border-radius: var(--tmd-radius-pill);
                transition: all 0.1s;
            }
            .tmd-wn-close:hover { background: var(--tmd-accent); border-color: var(--tmd-accent); color: var(--tmd-text-btn); }
            body:not(.tmd-og) .tmd-wn-close { border: 0; width: 28px; height: 28px; font-size: 18px; }
            body:not(.tmd-og) .tmd-wn-close:hover { background: var(--tmd-hover); color: var(--tmd-text); }

            .tmd-wn-list { list-style: none; padding: 0; margin: 0; font-size: 13px; line-height: 1.5; opacity: 0.9; }
            .tmd-wn-list li { margin-bottom: 8px; display: flex; gap: 8px; }
            .tmd-wn-list li:before { content: var(--tmd-bullet); color: var(--tmd-accent); font-weight: bold; }
            /* ---- Theme: OG Revamped (body.tmd-og.tmd-ogr) ---------------------
               OG redrawn as dark glass: a black-teal ground, thin cyan lines,
               amber for what needs attention, green for done. It keeps OG's
               pixel icons and monospace capitals and replaces OG's neon
               fills, 2px borders and hard shadows, so every rule here
               outranks the OG rule it answers by its extra class. Dark only:
               one token block serves every display mode (the selector list
               outranks OG's dark block). --tmd-glass backs the in-page
               buttons, which sit on X's own background; --tmd-page-ink is
               text on that background (the More rows), the one value that
               follows the display mode */
            body.tmd-og.tmd-ogr, body.tmd-og.tmd-ogr.tmd-dark {
                --tmd-bg: #061417;
                --tmd-bg-modal: rgba(5, 18, 21, 0.95);
                --tmd-glass: rgba(4, 16, 19, 0.86);
                --tmd-text: #c4eef2;
                --tmd-text-2: #6fa9b0;
                --tmd-border: #23909f;
                --tmd-border-ctl: #1c6f7b;
                --tmd-border-w: 1px;
                --tmd-hover: rgba(79, 214, 230, 0.14);
                --tmd-accent: #ffb000;
                --tmd-accent-hover: #ffc640;
                --tmd-accent-bg: rgba(255, 176, 0, 0.12);
                --tmd-text-btn: #061417;
                --tmd-btn-bg: rgba(255, 176, 0, 0.10);
                --tmd-btn-bg-hover: rgba(255, 176, 0, 0.24);
                --tmd-btn-fg: #ffb000;
                --tmd-btn-border: #ffb000;
                --tmd-btn2-fg: #4fd6e6;
                --tmd-btn2-border: #23909f;
                --tmd-overlay: rgba(1, 8, 10, 0.72);
                --tmd-shadow: 0 0 0 1px rgba(79, 214, 230, 0.10), 0 14px 44px rgba(0, 0, 0, 0.65);
                --tmd-surface: rgba(79, 214, 230, 0.05);
                --tmd-surface-soft: rgba(79, 214, 230, 0.03);
                --tmd-input-bg: rgba(0, 0, 0, 0.35);
                --tmd-radius: 2px;
                --tmd-radius-card: 2px;
                --tmd-radius-ctl: 2px;
                --tmd-radius-pill: 2px;
                --tmd-font: "Share Tech Mono", Consolas, "Lucida Console", Monaco, monospace;
                --tmd-font-head: "Chakra Petch", "Share Tech Mono", Consolas, "Lucida Console", Monaco, monospace;
                --tmd-glow-sm: 0 0 4px;
                --tmd-glow: 0 0 8px;
                --tmd-glow-lg: 0 0 14px;
                --tmd-h3-shadow: none;
                --tmd-row-border: solid;
                --tmd-hud-border: 1px;
                --tmd-hud-active: #4fd6e6;
                --tmd-hud-done: #5dff9b;
                --tmd-hud-fail: #ff5a6a;
                --tmd-state-down: #4fd6e6;
                --tmd-state-done: #5dff9b;
                --tmd-state-done-hover: #8affb6;
                --tmd-state-load: #ffb000;
                --tmd-state-fail: #ff5a6a;
                --tmd-state-share: #8fd3dc;
                --tmd-icon-color: #061417;
                --tmd-shadow-color: rgba(0, 0, 0, 0.6);
                --tmd-page-ink: #0a6573;
            }
            body.tmd-og.tmd-ogr.tmd-dark { --tmd-page-ink: #c4eef2; }
            /* In-page buttons: a glass box whose 1px line and glyph take the
               state's colour; hover adds a tint and a faint glow, no shift */
            body.tmd-og.tmd-ogr .tmd-btn-wrap button > div,
            body.tmd-og.tmd-ogr .tmd-share button > div,
            body.tmd-og.tmd-ogr .tmd-down button > div {
                background-color: var(--tmd-glass) !important;
                border: 1px solid var(--btn-color) !important;
                border-radius: 2px !important;
                box-shadow: none !important;
                color: var(--btn-color) !important;
                transition: background-image 0.15s, box-shadow 0.15s !important;
            }
            body.tmd-og.tmd-ogr .tmd-btn-wrap button:hover > div,
            body.tmd-og.tmd-ogr .tmd-share button:hover > div,
            body.tmd-og.tmd-ogr .tmd-down button:hover > div,
            body.tmd-og.tmd-ogr .tmd-down.tmd-img button:hover > div {
                transform: none !important;
                background-color: var(--tmd-glass) !important;
                background-image: linear-gradient(var(--tmd-hover), var(--tmd-hover)) !important;
                box-shadow: var(--tmd-glow-sm) var(--btn-color) !important;
            }
            body.tmd-og.tmd-ogr .tmd-down svg, body.tmd-og.tmd-ogr .tmd-btn-wrap svg {
                color: var(--btn-color) !important;
                fill: var(--btn-color) !important;
            }
            body.tmd-og.tmd-ogr .tmd-down.tmd-img > button > div { box-shadow: none !important; }
            /* The share-link button: the line glyph, not OG's emoji */
            body.tmd-og.tmd-ogr .tmd-share.copy span.copy, body.tmd-og.tmd-ogr .tmd-share.copied span.copied { display: none; }
            body.tmd-og.tmd-ogr .tmd-share svg { display: block; color: var(--btn-color); fill: var(--btn-color); }
            /* Keycaps: a thin line box */
            body.tmd-og.tmd-ogr.tmd-keys .tmd-down[data-tmd-key]::after,
            body.tmd-og.tmd-ogr.tmd-keys .tmd-modal [data-tmd-key]::after,
            body.tmd-og.tmd-ogr.tmd-keys [data-testid="testCondensedMedia"] .tmd-down.tmd-img[data-tmd-key]::after {
                border: 1px solid var(--tmd-border); border-radius: 2px;
                box-shadow: none;
            }
            body.tmd-og.tmd-ogr .tmd-key-panel kbd { border: 1px solid var(--tmd-border); border-radius: 2px; box-shadow: none; }
            /* The More rows: the glass box around the glyph; the label sits on
               X's own menu, so it takes the page ink */
            body.tmd-og.tmd-ogr .tmd-more-item svg {
                background-color: var(--tmd-glass);
                border: 1px solid var(--tmd-state-down);
                border-radius: 2px;
                box-shadow: none;
                color: var(--tmd-state-down) !important;
                fill: var(--tmd-state-down) !important;
            }
            body.tmd-og.tmd-ogr .tmd-more-item .tmd-more-label,
            body.tmd-og.tmd-ogr .tmd-more-item [dir] { color: var(--tmd-page-ink) !important; }
            /* The drop button: the same glass box; a dragged file lights it in
               the accent */
            body.tmd-og.tmd-ogr .tmd-drop-btn {
                border-radius: 2px;
                background: var(--tmd-glass);
                border: 1px solid var(--tmd-state-down);
                box-shadow: none;
                color: var(--tmd-state-down);
                transition: background-image 0.15s, box-shadow 0.15s, border-color 0.15s, color 0.15s;
            }
            body.tmd-og.tmd-ogr .tmd-drop-btn:hover { transform: none; background-image: linear-gradient(var(--tmd-hover), var(--tmd-hover)); box-shadow: var(--tmd-glow-sm) var(--tmd-state-down); }
            body.tmd-og.tmd-ogr .tmd-drop.armed .tmd-drop-btn { border-color: var(--tmd-accent); color: var(--tmd-accent); box-shadow: var(--tmd-glow) var(--tmd-accent); }
            body.tmd-og.tmd-ogr .tmd-drop.over .tmd-drop-btn {
                background: var(--tmd-glass);
                background-image: linear-gradient(var(--tmd-accent-bg), var(--tmd-accent-bg));
                border-color: var(--tmd-accent); color: var(--tmd-accent);
                box-shadow: var(--tmd-glow-lg) var(--tmd-accent);
            }
            body.tmd-og.tmd-ogr .tmd-drop.reading .tmd-drop-btn { background: var(--tmd-glass); border-color: var(--tmd-state-load); color: var(--tmd-state-load); }
            body.tmd-og.tmd-ogr .tmd-drop.found .tmd-drop-btn { background: var(--tmd-glass); border-color: var(--tmd-state-done); color: var(--tmd-state-done); }
            body.tmd-og.tmd-ogr .tmd-drop.failed .tmd-drop-btn { background: var(--tmd-glass); border-color: var(--tmd-state-fail); color: var(--tmd-state-fail); }
            body.tmd-og.tmd-ogr .tmd-modal h3, body.tmd-og.tmd-ogr .tmd-section-title { font-family: var(--tmd-font-head); }
            /* ---- Theme: GitS inspired (body.tmd-og.tmd-ogr.tmd-gits) -----------
               OG Revamped's glass and thin lines in another palette, after
               the soft blue and green of Ghost in the Shell (1995): cool
               blue-grey for frames, text and idle buttons, phosphor green
               for what is live or done, amber only while loading, red for a
               failure. Tokens only; every rule is OG Revamped's */
            body.tmd-og.tmd-ogr.tmd-gits, body.tmd-og.tmd-ogr.tmd-gits.tmd-dark {
                --tmd-bg: #050b12;
                --tmd-bg-modal: rgba(5, 11, 18, 0.96);
                --tmd-glass: rgba(3, 9, 15, 0.88);
                --tmd-text: #c8dcec;
                --tmd-text-2: #6f8ca6;
                --tmd-border: #2f6f9c;
                --tmd-border-ctl: #24557a;
                --tmd-hover: rgba(90, 170, 230, 0.14);
                --tmd-accent: #5dff9b;
                --tmd-accent-hover: #a5ffc8;
                --tmd-accent-bg: rgba(93, 255, 155, 0.12);
                --tmd-text-btn: #050b12;
                --tmd-btn-bg: rgba(93, 255, 155, 0.10);
                --tmd-btn-bg-hover: rgba(93, 255, 155, 0.24);
                --tmd-btn-fg: #5dff9b;
                --tmd-btn-border: #5dff9b;
                --tmd-btn2-fg: #7fc4f0;
                --tmd-btn2-border: #2f6f9c;
                --tmd-overlay: rgba(1, 5, 10, 0.78);
                --tmd-shadow: 0 0 0 1px rgba(90, 170, 230, 0.10), 0 14px 44px rgba(0, 0, 0, 0.7);
                --tmd-surface: rgba(90, 170, 230, 0.05);
                --tmd-surface-soft: rgba(90, 170, 230, 0.03);
                --tmd-hud-active: #7fc4f0;
                --tmd-hud-done: #5dff9b;
                --tmd-hud-fail: #ff5a4d;
                --tmd-state-down: #7fc4f0;
                --tmd-state-done: #5dff9b;
                --tmd-state-done-hover: #a5ffc8;
                --tmd-state-load: #ffb000;
                --tmd-state-fail: #ff5a4d;
                --tmd-state-share: #6f8ca6;
                --tmd-icon-color: #050b12;
                --tmd-page-ink: #1f5f8a;
            }
            body.tmd-og.tmd-ogr.tmd-gits.tmd-dark { --tmd-page-ink: #c8dcec; }
            /* Only OG presses its buttons in on hover; in the themes on top of
               it nothing moves (the in-page buttons and the drop button say
               so in their own rules) */
            body.tmd-og.tmd-ogr .tmd-preview-close:hover,
            body.tmd-og.tmd-zpwr .tmd-preview-close:hover {
                transform: none;
                box-shadow: 3px 3px 0px var(--tmd-shadow-color);
                background-image: linear-gradient(var(--tmd-hover), var(--tmd-hover));
            }
            /* ---- Theme: ZPWR (body.tmd-og.tmd-zpwr) ---------------------------
               Hot pink and cyan neon on near-black: glossy boxes lit in the
               state's colour, modals with a frame that pulses from cyan to
               pink over scanlines and a faint grid, a shimmering title.
               Like OG Revamped it sits on top of OG (pixel icons,
               monospace capitals), is dark only, and outranks the OG rule
               it answers by its extra class */
            body.tmd-og.tmd-zpwr, body.tmd-og.tmd-zpwr.tmd-dark {
              --tmd-bg: #0d0d1a;
              --tmd-bg-modal: rgba(13, 13, 26, 0.96);
              --tmd-glass: #0a0a14;
              --tmd-text: #e0f0ff;
              --tmd-text-2: #7a8ba8;
              --tmd-border: #05d9e8;
              --tmd-border-ctl: #1a1a3e;
              --tmd-border-w: 1px;
              --tmd-hover: rgba(5, 217, 232, 0.15);
              --tmd-accent: #ff2a6d;
              --tmd-accent-hover: #ff6b9d;
              --tmd-accent-bg: rgba(255, 42, 109, 0.15);
              --tmd-text-btn: #ffffff;
              --tmd-btn-bg: #ff2a6d;
              --tmd-btn-bg-hover: #ff6b9d;
              --tmd-btn-fg: #ffffff;
              --tmd-btn-border: #ff2a6d;
              --tmd-btn2-fg: #05d9e8;
              --tmd-btn2-border: #05d9e8;
              --tmd-overlay: rgba(5, 5, 10, 0.8);
              --tmd-shadow: 0 0 40px rgba(5, 217, 232, 0.4);
              --tmd-surface: rgba(5, 217, 232, 0.04);
              --tmd-surface-soft: rgba(5, 217, 232, 0.02);
              --tmd-input-bg: #05050a;
              --tmd-radius: 2px; --tmd-radius-card: 2px; --tmd-radius-ctl: 2px; --tmd-radius-pill: 2px;
              --tmd-font: "Share Tech Mono", "SF Mono", "Fira Code", Consolas, monospace;
              --tmd-font-head: Orbitron, "Share Tech Mono", Consolas, monospace;
              --tmd-tracking: 1.2px;
              --tmd-glow-sm: 0 0 8px; --tmd-glow: 0 0 15px; --tmd-glow-lg: 0 0 28px;
              --tmd-h3-shadow: none;
              --tmd-bullet: "//";
              --tmd-row-border: solid;
              --tmd-hud-border: 1px;
              --tmd-hud-active: #05d9e8; --tmd-hud-done: #39ff14; --tmd-hud-fail: #ff073a;
              --tmd-state-down: #05d9e8;
              --tmd-state-done: #39ff14;
              --tmd-state-done-hover: #7dff63;
              --tmd-state-load: #ff2a6d;
              --tmd-state-fail: #ff073a;
              --tmd-state-share: #d300c5;
              --tmd-icon-color: #05050a;
              --tmd-shadow-color: rgba(0, 0, 0, 0.6);
              --tmd-page-ink: #0891b2;
            }
            body.tmd-og.tmd-zpwr.tmd-dark { --tmd-page-ink: #e0f0ff; }
            @keyframes tmd-zpwr-frame {
              0%, 100% { box-shadow: 0 0 20px rgba(5, 217, 232, 0.4), 0 0 4px rgba(5, 217, 232, 0.4); border-color: #05d9e8; }
              50% { box-shadow: 0 0 40px rgba(5, 217, 232, 0.4), 0 0 12px rgba(211, 0, 197, 0.3); border-color: #ff2a6d; }
            }
            @keyframes tmd-zpwr-shimmer { 0% { background-position: 0% 0%; } 100% { background-position: 300% 0%; } }
            /* In-page buttons: a dark box with a neon line and glow in the state's colour */
            body.tmd-og.tmd-zpwr .tmd-btn-wrap button > div, body.tmd-og.tmd-zpwr .tmd-share button > div, body.tmd-og.tmd-zpwr .tmd-down button > div {
              background-color: var(--tmd-glass) !important;
              background-image: linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.02) 40%, transparent 60%) !important;
              border: 1px solid var(--btn-color) !important; border-radius: 2px !important;
              box-shadow: 0 0 8px var(--btn-color), inset 0 0 6px rgba(255,255,255,0.05) !important;
              color: var(--btn-color) !important;
            }
            body.tmd-og.tmd-zpwr .tmd-down svg, body.tmd-og.tmd-zpwr .tmd-btn-wrap svg { color: var(--btn-color) !important; fill: var(--btn-color) !important; filter: drop-shadow(0 0 3px var(--btn-color)) !important; }
            body.tmd-og.tmd-zpwr .tmd-share.copy span.copy, body.tmd-og.tmd-zpwr .tmd-share.copied span.copied { display: none; }
            body.tmd-og.tmd-zpwr .tmd-share svg { display: block; color: var(--btn-color); fill: var(--btn-color); }
            body.tmd-og.tmd-zpwr.tmd-keys .tmd-down[data-tmd-key]::after, body.tmd-og.tmd-zpwr.tmd-keys .tmd-modal [data-tmd-key]::after {
              border: 1px solid var(--tmd-accent); border-radius: 2px; box-shadow: 0 0 6px var(--tmd-accent-bg); color: var(--tmd-accent-hover); background: var(--tmd-input-bg);
            }
            body.tmd-og.tmd-zpwr .tmd-key-panel kbd {
              border: 1px solid var(--tmd-accent); border-radius: 2px; box-shadow: 0 0 6px var(--tmd-accent-bg); color: var(--tmd-accent-hover); background: var(--tmd-input-bg);
            }
            body.tmd-og.tmd-zpwr .tmd-drop-btn {
              border-radius: 2px; background: var(--tmd-glass);
              background-image: linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 40%, transparent 60%);
              border: 1px solid var(--tmd-state-down); box-shadow: 0 0 12px var(--tmd-state-down); color: var(--tmd-state-down);
            }
            body.tmd-og.tmd-zpwr .tmd-drop.armed .tmd-drop-btn, body.tmd-og.tmd-zpwr .tmd-drop.over .tmd-drop-btn { background-color: var(--tmd-glass); border-color: var(--tmd-accent); color: var(--tmd-accent); box-shadow: 0 0 22px var(--tmd-accent); }
            body.tmd-og.tmd-zpwr .tmd-drop.over .tmd-drop-btn { background-color: #2a0a1c; }
            body.tmd-og.tmd-zpwr .tmd-drop.reading .tmd-drop-btn { background-color: var(--tmd-glass); border-color: #d300c5; color: #d300c5; box-shadow: 0 0 12px #d300c5; }
            body.tmd-og.tmd-zpwr .tmd-drop.found .tmd-drop-btn { background-color: var(--tmd-glass); border-color: var(--tmd-state-done); color: var(--tmd-state-done); box-shadow: 0 0 12px var(--tmd-state-done); }
            body.tmd-og.tmd-zpwr .tmd-drop.failed .tmd-drop-btn { background-color: var(--tmd-glass); border-color: var(--tmd-state-fail); color: var(--tmd-state-fail); box-shadow: 0 0 12px var(--tmd-state-fail); }
            /* Modals: the glossy card with a pulsing neon frame, scanlines and a grid */
            body.tmd-og.tmd-zpwr .tmd-modal {
              background-color: #0d0d1a;
              background-image:
                repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(5, 217, 232, 0.03) 2px, rgba(5, 217, 232, 0.03) 4px),
                linear-gradient(180deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 30%, transparent 50%),
                radial-gradient(ellipse at 85% 10%, rgba(211, 0, 197, 0.14) 0%, transparent 55%),
                radial-gradient(ellipse at 10% 90%, rgba(255, 42, 109, 0.10) 0%, transparent 50%),
                linear-gradient(rgba(5, 217, 232, 0.05) 1px, transparent 1px),
                linear-gradient(90deg, rgba(5, 217, 232, 0.04) 1px, transparent 1px);
              background-size: auto, auto, auto, auto, 26px 26px, 26px 26px;
              border: 1px solid #05d9e8;
              animation: tmd-zpwr-frame 2.5s ease-in-out infinite !important;
            }
            body.tmd-og.tmd-zpwr .tmd-modal h3 {
              font-family: var(--tmd-font-head); font-weight: 900; letter-spacing: 3px;
              background: linear-gradient(90deg, #05d9e8, #fff, #ff2a6d, #05d9e8); background-size: 300% 100%;
              -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent;
              filter: drop-shadow(0 0 8px rgba(5, 217, 232, 0.4));
              animation: tmd-zpwr-shimmer 6s linear infinite;
            }
            body.tmd-og.tmd-zpwr .tmd-modal h3::before { content: ">_ "; }
            body.tmd-og.tmd-zpwr .tmd-section { border-color: #1a1a3e; background: rgba(5, 5, 10, 0.55); box-shadow: inset 0 1px 0 rgba(5, 217, 232, 0.08); }
            body.tmd-og.tmd-zpwr .tmd-section-title { font-family: var(--tmd-font-head); color: #05d9e8; letter-spacing: 2px; text-shadow: 0 0 8px rgba(5, 217, 232, 0.4); }
            body.tmd-og.tmd-zpwr .tmd-section-title::before { content: "// "; color: #ff2a6d; }
            body.tmd-og.tmd-zpwr .tmd-btn {
              background-image: linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 40%, transparent 60%), linear-gradient(90deg, #ff2a6d, #d300c5);
              border-color: transparent; box-shadow: 0 0 18px rgba(255, 42, 109, 0.5); text-shadow: 0 0 6px rgba(255,255,255,0.5);
            }
            body.tmd-og.tmd-zpwr .tmd-btn.secondary { background: transparent; box-shadow: 0 0 8px rgba(5, 217, 232, 0.15); text-shadow: none; }
            body.tmd-og.tmd-zpwr .tmd-btn.text { background: transparent; box-shadow: none; text-shadow: none; }
            body.tmd-og.tmd-zpwr .tmd-tag { color: #05d9e8; border-color: #05d9e8; box-shadow: 0 0 6px rgba(5, 217, 232, 0.15); }
            body.tmd-og.tmd-zpwr .tmd-textarea, body.tmd-og.tmd-zpwr .tmd-select { border-color: #2a1a4e; color: #39ff14; }
            body.tmd-og.tmd-zpwr .tmd-notifier { box-shadow: 0 0 18px rgba(5, 217, 232, 0.4); background-image: linear-gradient(180deg, rgba(255,255,255,0.1), transparent 60%); }
            /* ZPWR hovers: the box stays dark, its line and glyph go white and
               the glow in the state's colour grows, so the state still shows */
            body.tmd-og.tmd-zpwr .tmd-btn-wrap button:hover > div,
            body.tmd-og.tmd-zpwr .tmd-share button:hover > div,
            body.tmd-og.tmd-zpwr .tmd-down button:hover > div,
            body.tmd-og.tmd-zpwr .tmd-down.tmd-img button:hover > div {
              transform: none !important;
              background-color: var(--tmd-glass) !important;
              background-image: linear-gradient(var(--tmd-hover), var(--tmd-hover)), linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.02) 40%, transparent 60%) !important;
              border-color: #ffffff !important;
              box-shadow: 0 0 14px var(--btn-color), 0 0 4px var(--btn-color) !important;
            }
            body.tmd-og.tmd-zpwr .tmd-down button:hover svg, body.tmd-og.tmd-zpwr .tmd-btn-wrap button:hover svg { color: #ffffff !important; fill: #ffffff !important; }
            body.tmd-og.tmd-zpwr .tmd-share button:hover svg { color: #ffffff; fill: #ffffff; }
            body.tmd-og.tmd-zpwr .tmd-drop-btn:hover { transform: none; border-color: #ffffff; color: #ffffff; box-shadow: 0 0 20px var(--tmd-state-down), 0 0 4px var(--tmd-state-down); }
            body.tmd-og.tmd-zpwr .tmd-btn:hover { background-image: linear-gradient(180deg, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.05) 40%, transparent 60%), linear-gradient(90deg, #ff5c8f, #e83ad9); box-shadow: 0 0 26px rgba(255, 42, 109, 0.75); }
            body.tmd-og.tmd-zpwr .tmd-btn.secondary:hover { background: rgba(5, 217, 232, 0.14); color: #ffffff; box-shadow: 0 0 15px rgba(5, 217, 232, 0.5); }
            body.tmd-og.tmd-zpwr .tmd-btn.text:hover { background: transparent; color: #05d9e8; box-shadow: none; text-shadow: 0 0 8px rgba(5, 217, 232, 0.6); }
            body.tmd-og.tmd-zpwr .tmd-btn.danger { background: #ff073a; color: #ffffff; box-shadow: 0 0 12px rgba(255, 7, 58, 0.5); }
            body.tmd-og.tmd-zpwr .tmd-btn.danger:hover { background: #ff3d63; box-shadow: 0 0 22px rgba(255, 7, 58, 0.8); }
            body.tmd-og.tmd-zpwr .tmd-btn.success { background: #39ff14; color: #05050a; text-shadow: none; box-shadow: 0 0 12px rgba(57, 255, 20, 0.4); }
            body.tmd-og.tmd-zpwr .tmd-btn.success:hover { background: #7dff63; box-shadow: 0 0 22px rgba(57, 255, 20, 0.7); }
            body.tmd-og.tmd-zpwr .tmd-tag:hover { background-color: rgba(5, 217, 232, 0.18); color: #ffffff; border-color: #ffffff; box-shadow: 0 0 12px rgba(5, 217, 232, 0.5); }
            @media (prefers-reduced-motion: reduce) {
              body.tmd-og.tmd-zpwr .tmd-modal, body.tmd-og.tmd-zpwr .tmd-modal h3 { animation: none !important; }
            }
        `,

    // Download button glyphs. Both sets ship in every button and the theme
    // CSS shows one (g.native / g.og), so the theme can switch live.
    // Native: X's own share icon with its arrow turned to point down into
    // the tray (the tray path is X's verbatim, so the two sit as a pair in
    // the action bar), a check or cross in the same stroke weight for the
    // done/failed states, and X's ring spinner while downloading.
    // OG: pixel-art outlines — floppy disk / smiling face / octagon / skull
    svg: `
            <g class="download native"><path d="M12 16l5.7-5.7-1.41-1.42L13 12.18V2.59h-2v9.59l-3.3-3.3-1.41 1.42L12 16zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z"/></g>
            <g class="completed native"><path d="M21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2zM10 13.4L4.8 8.2l1.42-1.42L10 10.56l7.78-7.78 1.42 1.42L10 13.4z"/></g>
            <g class="loading native" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="8.5" stroke-width="2.5" opacity=".25"/><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" stroke-width="2.5" stroke-linecap="round"/></g>
            <g class="failed native"><path d="M21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2zM10.59 8.5L7.05 4.96l1.41-1.42L12 7.09l3.54-3.55 1.41 1.42L13.41 8.5l3.54 3.54-1.41 1.42L12 9.91l-3.54 3.55-1.41-1.42L10.59 8.5z"/></g>
            <g class="download og"><path d="M3 3 H17 L21 7 V21 H3 Z M5 5 V19 H19 V8 L16 5 Z M7 5 V10 H16 V5 H14 V8 H9 V5 Z M7 19 V13 H17 V19 H15 V15 H9 V19 Z" fill="currentColor" fill-rule="evenodd"/></g>
            <g class="completed og"><path d="M2 6 L6 2 H18 L22 6 V18 L18 22 H6 L2 18 Z M4 7 V17 L7 20 H17 L20 17 V7 L17 4 H7 Z M8 8 H10 V11 H8 Z M14 8 H16 V11 H14 Z M7 13 H9 V15 H15 V13 H17 V17 H7 Z" fill="currentColor" fill-rule="evenodd"/></g>
            <g class="loading og" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M7 3 H17 L21 7 V17 L17 21 H7 L3 17 V7 Z" opacity=".35"/><path d="M12 3 H17 L21 7 V12"/></g>
            <g class="failed og"><path d="M2 6 L6 2 H18 L22 6 V15 L19 18 V22 H5 V18 L2 15 Z M4 7 V14 L7 17 V20 H17 V17 L20 14 V7 L17 4 H7 Z M7 8 H10 V11 H7 Z M14 8 H17 V11 H14 Z M11 12 H13 V14 H11 Z M9 17 H11 V20 H9 Z M13 17 H15 V20 H13 Z" fill="currentColor" fill-rule="evenodd"/></g>
        `,
    // Share-link button glyphs (native theme; OG shows the emoji spans
    // instead): X's link icon, and a check once copied
    svgShare: `
            <g class="copy"><path d="M18.36 5.64c-1.95-1.96-5.11-1.96-7.07 0L9.88 7.05 8.46 5.64l1.42-1.42c2.73-2.73 7.16-2.73 9.9 0 2.73 2.74 2.73 7.17 0 9.9l-1.42 1.42-1.41-1.42 1.41-1.41c1.96-1.96 1.96-5.12 0-7.07zm-2.12 3.53l-7.07 7.07-1.41-1.41 7.07-7.07 1.41 1.41zm-12.02.71l1.42-1.42 1.41 1.42-1.41 1.41c-1.96 1.96-1.96 5.12 0 7.07 1.95 1.96 5.11 1.96 7.07 0l1.41-1.41 1.42 1.41-1.42 1.42c-2.73 2.73-7.16 2.73-9.9 0-2.73-2.74-2.73-7.17 0-9.9z"/></g>
            <g class="copied"><path d="M9.5 18.4l-5.4-5.4 1.42-1.42L9.5 15.56 18.48 6.58l1.42 1.42L9.5 18.4z"/></g>
        `,
  };
})();

TMD.init();
