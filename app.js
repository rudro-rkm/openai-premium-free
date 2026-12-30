/* ══════════════════════════════════════════════════════════════════════════
   OpenAI Premium guide — unlock flow
   Edit the four values below to make this page yours, then save and refresh.
   ══════════════════════════════════════════════════════════════════════════ */
var CONFIG = {
  HANDLE: "rudro_rkm",                    // X account without the @ (letters, numbers, underscores)
  POST_ID: "",                           // Optional: a post ID to always use for the Like step. Blank = use the pasted post.
  OFFER_URL: "https://chatgpt.com/explore/plus?promo_campaign=plus-1-month-free", // Official 30-day Plus trial link opened at the end
  WAIT_MS: 5000                          // How long (ms) the visitor must stay on X before coming back
};

(function () {
  "use strict";

  /* ── Setup ─────────────────────────────────────────────────────────────── */
  var HANDLE = String(CONFIG.HANDLE || "").trim().replace(/^@+/, "").replace(/[^A-Za-z0-9_]/g, "") || "rudro_rkm";
  var HANDLE_AT = "@" + HANDLE;
  var POST_ID = String(CONFIG.POST_ID || "").replace(/\D/g, "");
  var TRIAL_URL = "https://chatgpt.com/explore/plus?promo_campaign=plus-1-month-free";
  var OFFER_URL = String(CONFIG.OFFER_URL || TRIAL_URL);
  var FREE_URL = "https://chatgpt.com/";
  var WAIT_MS = isFinite(+CONFIG.WAIT_MS) ? Math.max(0, +CONFIG.WAIT_MS) : 5000;
  var KEY = "openai_free_guide_v1:" + HANDLE.toLowerCase();
  var PRICING_URL = "https://chatgpt.com/pricing/";
  var HOST = (function () {
    try { return new URL(OFFER_URL, location.href).hostname.replace(/^www\./, ""); }
    catch (e) { return "chatgpt.com"; }
  })();

  var reduceMotion = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function escReg(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  var X_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-7.6 8.7L23 22h-6.8l-5.3-6.9L4.8 22H1.7l8.1-9.3L1 2h7l4.8 6.3zm-1.2 18h1.9L7.4 4H5.4z"/></svg>';
  var HEART_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.5 1.1 4.3 2.4.8-1.3 2.2-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>';
  var ARROW_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  /* ── Keep every handle / host mention in sync with CONFIG ─────────────── */
  function hydrate() {
    [].forEach.call(document.querySelectorAll("[data-handle]"), function (el) { el.textContent = HANDLE_AT; });
    [].forEach.call(document.querySelectorAll("[data-handle-link]"), function (el) {
      el.href = "https://x.com/" + HANDLE;
      el.setAttribute("aria-label", "Open " + HANDLE_AT + " on X");
    });
    [].forEach.call(document.querySelectorAll("[data-offer-host]"), function (el) { el.textContent = HOST; });
    var site = document.querySelector('meta[name="twitter:site"]');
    if (site) site.setAttribute("content", HANDLE_AT);
  }

  /* ── Decorative wave bars in the hero art ─────────────────────────────── */
  (function wave() {
    var el = $("wave");
    if (!el) return;
    var bars = "";
    for (var i = 0; i < 18; i++) {
      bars += '<b style="animation-delay:-' + ((i * 0.31) % 1.2).toFixed(2) + 's;animation-duration:' + (0.85 + (i * 0.11) % 0.55).toFixed(2) + 's"></b>';
    }
    el.innerHTML = bars;
  })();

  /* ── Animated sample chat in the hero art ─────────────────────────────── */
  (function demoChat() {
    var q = $("demoQ"), a = $("demoA"), typing = $("demoTyping");
    if (!q || !a || !typing) return;

    var DEMO = [
      { q: "Explain quantum computing like I'm 12.", a: "Imagine a coin that lands on heads and tails at once — until you check it." },
      { q: "Write a haiku about deadlines.", a: "Dusk hums on the screen / one more tab and one deep breath / done is a door." },
      { q: "Fix an off-by-one bug in Python.", a: "On line 4, change range(n) to range(n + 1). Off-by-one: fixed." },
      { q: "Plan a cheap weekend trip.", a: "Friday train out, Saturday market and a hike, Sunday slow brunch, home by six." }
    ];

    if (reduceMotion) {
      q.textContent = DEMO[0].q;
      a.textContent = DEMO[0].a;
      return;
    }

    var i = 0;
    function next() {
      var item = DEMO[i % DEMO.length];
      q.textContent = item.q;
      a.textContent = "";
      a.hidden = true;
      typing.hidden = false;

      setTimeout(function type() {
        a.hidden = false;
        typing.hidden = true;
        var n = 0;
        (function tick() {
          n++;
          a.textContent = item.a.slice(0, n);
          if (n < item.a.length) setTimeout(tick, 14 + Math.random() * 24);
          else setTimeout(function () { i++; next(); }, 3200);
        })();
      }, 850);
    }
    next();
  })();

  /* ── Post-link validation ─────────────────────────────────────────────── */
  var RE = new RegExp(
    "^(?:https?:\\/\\/)?(?:www\\.|mobile\\.|m\\.)?(?:x|twitter)\\.com\\/(?:" + escReg(HANDLE) + "|i|i\\/web)\\/status(?:es)?\\/(\\d{5,25})(?:[\\/?#].*)?$",
    "i"
  );
  var ANY = /(?:x|twitter)\.com\/[^\s]*\/status(?:es)?\/\d+/i;
  var PROFILE = /^(?:https?:\/\/)?(?:www\.|mobile\.|m\.)?(?:x|twitter)\.com\/(?:[A-Za-z0-9_]{1,15}\/?|[A-Za-z0-9_]{1,15}\/(?:with_replies|media|highlights)\/?)$/i;

  /* ── Saved progress ───────────────────────────────────────────────────── */
  var st = { k: 0, url: "", id: "" };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved) {
      st.k = Math.max(0, Math.min(3, parseInt(saved.k, 10) || 0));
      st.url = String(saved.url || "");
      st.id = String(saved.id || "").replace(/\D/g, "");
    }
  } catch (e) { /* private mode or blocked storage */ }
  if (st.k > 0 && !st.id) st.k = 0;
  if (!st.id) st.url = st.k === 0 ? st.url : "";
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  /* ── Progress tracker ─────────────────────────────────────────────────── */
  function track() {
    [].forEach.call(document.querySelectorAll(".node"), function (n) {
      var i = +n.getAttribute("data-n");
      n.className = "node" + (i < st.k ? " done" : i === st.k ? " cur" : "");
      if (i === st.k) n.setAttribute("aria-current", "step");
      else n.removeAttribute("aria-current");
      n.querySelector("i").textContent = i < st.k ? "✓" : i === 3 ? "★" : String(i + 1);
    });
    $("fill").style.width = (Math.min(st.k, 3) / 3 * 75) + "%";
  }

  /* ── Step markup ──────────────────────────────────────────────────────── */
  function likeUrl() { return "https://x.com/intent/like?tweet_id=" + (POST_ID || st.id); }
  function followUrl() { return "https://x.com/intent/follow?screen_name=" + HANDLE; }

  function markup() {
    if (st.k === 0) {
      return '<div class="step">' +
        '<div class="kicker">Step 1 of 3</div>' +
        '<h2 tabindex="-1">Paste the X post link</h2>' +
        '<p class="hint">Copy the link to any post from <a href="https://x.com/' + HANDLE + '" target="_blank" rel="noopener noreferrer">' + HANDLE_AT + '</a> on X, then paste it below.</p>' +
        '<form id="linkForm" novalidate>' +
          '<div class="field">' +
            '<label class="sr-only" for="url">X post link</label>' +
            '<input id="url" name="url" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="x.com/' + HANDLE + '/status/…" value="' + esc(st.url) + '">' +
            '<button class="btn dark side" id="paste" type="button">Paste</button>' +
          '</div>' +
          '<button class="btn" id="next" type="submit">Continue</button>' +
        '</form>' +
        '<div class="msg" id="msg" role="status" aria-live="polite"></div>' +
      '</div>';
    }

    if (st.k === 1) {
      return '<div class="step">' +
        '<div class="kicker">Step 2 of 3</div>' +
        '<h2 tabindex="-1">Like the post</h2>' +
        '<p class="hint">Tap the button, press Like on X, then come back here.</p>' +
        '<ul class="done-list"><li>Post link added</li></ul>' +
        '<a class="btn" id="act" href="' + likeUrl() + '" target="_blank" rel="noopener noreferrer">' + HEART_ICON + 'Like the post on X</a>' +
        '<div class="msg" id="msg" role="status" aria-live="polite"></div>' +
        '<div class="row2"><button class="link" id="back" type="button">← Back</button></div>' +
      '</div>';
    }

    if (st.k === 2) {
      return '<div class="step">' +
        '<div class="kicker">Step 3 of 3</div>' +
        '<h2 tabindex="-1">Follow ' + HANDLE_AT + '</h2>' +
        '<p class="hint">Tap the button, press Follow on X, then come back here.</p>' +
        '<ul class="done-list"><li>Post link added</li><li>Liked</li></ul>' +
        '<a class="btn" id="act" href="' + followUrl() + '" target="_blank" rel="noopener noreferrer">' + X_ICON + 'Follow ' + HANDLE_AT + ' on X</a>' +
        '<div class="msg" id="msg" role="status" aria-live="polite"></div>' +
        '<div class="row2"><button class="link" id="back" type="button">← Back</button></div>' +
      '</div>';
    }

    return '<div class="step">' +
      '<div class="kicker">Unlocked</div>' +
      '<h2 tabindex="-1">Here is your link</h2>' +
      '<ul class="done-list"><li>Post link added</li><li>Liked on X</li><li>Followed ' + HANDLE_AT + '</li></ul>' +
      '<p class="hint" style="margin-top:13px">How to claim the free month:</p>' +
      '<ol class="how">' +
        '<li><span>Open the <a href="' + esc(OFFER_URL) + '" target="_blank" rel="noopener noreferrer">official trial page</a> and sign in, or create a free OpenAI account.</span></li>' +
        '<li><span>On the Plus plan card, look for <b>Claim free offer</b>. If you only see the regular price, your account isn\'t eligible — don\'t pay.</span></li>' +
        '<li><span>If eligible, confirm checkout shows <b>$0</b> for the first month, add a card, and claim. Cancel at least 24 hours before renewal if you only want the free month.</span></li>' +
      '</ol>' +
      '<a class="btn" id="open" href="' + esc(OFFER_URL) + '" target="_blank" rel="noopener noreferrer">Claim your free month ' + ARROW_ICON + '</a>' +
      '<div class="copyrow"><code>' + esc(OFFER_URL) + '</code><button class="copybtn" id="copy" type="button">Copy</button></div>' +
      '<div class="fine"><b>Good to know:</b> This is a targeted offer — OpenAI decides which accounts and regions qualify, so you may not see “Claim free offer.” A valid card is required. If eligible, the first 30 days cost $0, then it auto-renews at the regular Plus price (US $20/month shown above; local prices and tax vary). Cancel at least 24 hours before renewal to avoid the charge. Not eligible? OpenAI\'s free plan at <a href="' + FREE_URL + '" target="_blank" rel="noopener noreferrer">chatgpt.com</a> is still $0 and needs no card. There is no individual “OpenAI Premium” plan. Offer terms and prices may change. <a href="' + PRICING_URL + '" target="_blank" rel="noopener noreferrer">See OpenAI\'s pricing ↗</a></div>' +
      '<div class="row2"><button class="link" id="reset" type="button">Start over</button><span class="tiny">No login on this page</span></div>' +
    '</div>';
  }

  function msg(text, ok) {
    var m = $("msg");
    if (!m) return;
    m.textContent = text || "";
    m.className = "msg" + (ok ? " ok" : "");
  }

  /* ── Render + scroll/focus handling ───────────────────────────────────── */
  function go(k) {
    st.k = k;
    save();
    render(true);
    if (k === 3) burst();
  }

  function render(moved) {
    track();
    $("stage").innerHTML = markup();
    bind();

    var card = $("card");
    if (moved) {
      var heading = $("stage").querySelector("h2");
      if (heading) {
        try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); }
      }
      if (card && card.getBoundingClientRect().top < 0) {
        card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    }
  }

  /* ── Per-step behaviour ───────────────────────────────────────────────── */
  function bind() {
    if (st.k === 0) {
      var form = $("linkForm"), input = $("url");
      if (!form || !input) return;

      function clearError() {
        input.classList.remove("bad");
        input.removeAttribute("aria-invalid");
        msg("");
      }
      function fail(text) {
        input.classList.add("bad");
        input.setAttribute("aria-invalid", "true");
        msg(text, false);
      }

      input.addEventListener("input", clearError);

      $("paste").addEventListener("click", function () {
        if (!navigator.clipboard || !navigator.clipboard.readText) {
          msg("Clipboard access isn't available here. Paste with long-press or Ctrl/⌘+V.", false);
          return;
        }
        navigator.clipboard.readText().then(function (text) {
          if (text) input.value = text.trim();
          clearError();
          input.focus();
        }, function () {
          msg("Couldn't read the clipboard. Paste with long-press or Ctrl/⌘+V.", false);
        });
      });

      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var v = input.value.replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, "").trim().replace(/^<|>$/g, "").trim();
        st.url = v;

        if (!v) { fail("Paste an X post link first."); input.focus(); return; }

        var m = v.match(RE);
        if (!m) {
          if (PROFILE.test(v)) fail("That's a profile link. Open one of " + HANDLE_AT + "'s posts and copy that link instead.");
          else if (ANY.test(v)) fail("That post isn't from " + HANDLE_AT + ". Paste a link to one of " + HANDLE_AT + "'s posts.");
          else fail("Paste a link to an X post, like x.com/" + HANDLE + "/status/123…");
          input.focus();
          return;
        }

        st.id = m[1];
        msg("");
        go(1);
      });
      return;
    }

    if (st.k === 3) {
      var copyBtn = $("copy");
      if (copyBtn) {
        copyBtn.addEventListener("click", function () {
          var b = copyBtn, timer;
          function done() {
            b.textContent = "Copied ✓";
            clearTimeout(timer);
            timer = setTimeout(function () { b.textContent = "Copy"; }, 1700);
          }
          function legacy() {
            var ta = document.createElement("textarea");
            ta.value = OFFER_URL;
            ta.setAttribute("readonly", "");
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            var ok = false;
            try { ok = document.execCommand("copy"); } catch (e) {}
            ta.remove();
            return ok;
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(OFFER_URL).then(done, function () {
              if (legacy()) done();
              else { b.textContent = "Press Ctrl+C"; clearTimeout(timer); timer = setTimeout(function () { b.textContent = "Copy"; }, 1800); }
            });
          } else if (legacy()) done();
          else { b.textContent = "Press Ctrl+C"; clearTimeout(timer); timer = setTimeout(function () { b.textContent = "Copy"; }, 1800); }
        });
      }

      var reset = $("reset");
      if (reset) reset.addEventListener("click", function () {
        st = { k: 0, url: "", id: "" };
        save();
        go(0);
      });
      return;
    }

    var back = $("back");
    if (back) back.addEventListener("click", function () { go(st.k - 1); });

    armGate(st.k);
  }

  /* Like / Follow: visitor must open X, stay at least WAIT_MS, then return. */
  function armGate(step) {
    var a = $("act");
    if (!a) return;

    var clicked = false, left = false, clickedAt = 0, leftAt = 0, fallbackTimer = 0;

    function markLeft() {
      if (!clicked || left) return;
      left = true;
      leftAt = Date.now();
    }
    function off() {
      clearTimeout(fallbackTimer);
      fallbackTimer = 0;
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("pointerdown", onReturn, true);
      document.removeEventListener("keydown", onReturn, true);
      window.removeEventListener("blur", markLeft);
      window.removeEventListener("focus", onReturn);
      window.removeEventListener("pageshow", onReturn);
    }
    function onReturn() {
      if (!clicked || document.hidden || !left) return;
      if (Date.now() - clickedAt < 400) return;

      var away = Date.now() - leftAt;
      clicked = false;
      left = false;
      off();

      if (away < WAIT_MS) {
        msg(step === 1
          ? "Almost — give X a few more seconds, then tap the button again."
          : "Almost — stay on X a few more seconds, then tap the button again.", false);
        return;
      }
      go(step + 1);
    }
    function onVisibility() {
      if (document.hidden) markLeft();
      else onReturn();
    }

    a.addEventListener("click", function () {
      clicked = true;
      left = false;
      clickedAt = Date.now();
      msg(step === 1
        ? "Opened X. Like the post there, then come back to this tab."
        : "Opened X. Follow " + HANDLE_AT + " there, then come back to this tab.", true);

      document.addEventListener("visibilitychange", onVisibility);
      document.addEventListener("pointerdown", onReturn, true);
      document.addEventListener("keydown", onReturn, true);
      window.addEventListener("blur", markLeft);
      window.addEventListener("focus", onReturn);
      window.addEventListener("pageshow", onReturn);

      // Some browsers open the link without hiding or blurring this tab.
      clearTimeout(fallbackTimer);
      fallbackTimer = setTimeout(function () {
        if (clicked && !left && !document.hidden) markLeft();
      }, 700);
    });
  }

  /* ── Confetti when the link unlocks ───────────────────────────────────── */
  var bursting = false;
  function burst() {
    var canvas = $("fx");
    if (!canvas || bursting || reduceMotion) return;
    bursting = true;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth, H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var colors = ["#b6ffdc", "#5eead4", "#38bdf8", "#818cf8", "#c4b5fd", "#ffffff", "#ffd166"];
    var parts = [];
    var ox = W / 2, oy = H * 0.34;

    for (var i = 0; i < 150; i++) {
      var angle = Math.PI * 2 * Math.random();
      var speed = 4 + Math.random() * 11;
      parts.push({
        x: ox + (Math.random() - 0.5) * 130,
        y: oy + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed * 0.75,
        vy: Math.sin(angle) * speed - 7 - Math.random() * 5,
        size: 4 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        color: colors[i % colors.length],
        round: i % 3 === 0
      });
    }

    var t0 = performance.now();
    (function frame(now) {
      var elapsed = now - t0;
      ctx.clearRect(0, 0, W, H);

      for (var j = 0; j < parts.length; j++) {
        var p = parts[j];
        p.vy += 0.28;
        p.vx *= 0.992;
        p.vy *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - elapsed / 2400);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        }
        ctx.restore();
      }

      if (elapsed < 2400) requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, W, H);
        bursting = false;
      }
    })(t0);
  }

  /* ── Boot ─────────────────────────────────────────────────────────────── */
  hydrate();
  render(false);
})();
