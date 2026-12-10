/**
 * ILoveFinland Studio — Google AI Pro Bridge (v159.0)
 * 100% Zero-Extra-Cost helper connecting Studio with the user's Google AI Pro plan:
 *  - 1-Click Nano Banana Image Prompts (4 Nordic editorial styles, auto aspect ratio)
 *  - 1-Click Veo 9:16 Video Prompts (Reels Studio)
 *  - 1-Click Gemini Pro Deep-Article Prompts (ILoveFinland.net editorial rules)
 *  - Instant Cmd+V / Clipboard Image Paste directly into existing Studio upload inputs
 * Self-contained: touches ZERO existing handlers, DB logic, or backend routes.
 */
(function () {
  "use strict";

  const GEMINI_URL = "https://gemini.google.com/app";

  const STYLES = [
    {
      id: "photo",
      label: "Finland Photo",
      desc: "Authentic, photojournalistic editorial photograph shot in Finland, natural Nordic daylight, crisp 35mm lens look, realistic Finnish architecture and people, zero text, zero watermarks",
    },
    {
      id: "editorial",
      label: "Editorial Graphic",
      desc: "Clean, high-end Nordic magazine editorial illustration (The Economist / Helsingin Sanomat style), modern flat-meets-textured vector aesthetic, deep navy, crisp ice blue, warm amber highlights, zero text, zero labels",
    },
    {
      id: "moody",
      label: "Moody Social",
      desc: "Cinematic Nordic twilight editorial photography in Finland, rich deep navy and soft snow/city lights, intentionally clean dark negative space across the bottom 35% of the frame for bold white headline typography, zero text",
    },
    {
      id: "map",
      label: "Finland Map",
      desc: "Minimalist luxury Nordic editorial map graphic of Finland on a deep midnight-navy background, subtle glowing cyan coastlines and clean geometric accents, modern newsroom infographic background, zero text, zero watermarks",
    },
  ];

  function getSelectedStyle(container) {
    const active = container && container.querySelector(".gpro-chip.active");
    const id = active ? active.dataset.styleId : "photo";
    return STYLES.find((s) => s.id === id) || STYLES[0];
  }

  function getArticleHeadline() {
    const h = document.getElementById("wp-field-headline");
    if (h && h.value && h.value.trim()) return h.value.trim();
    const t = document.querySelector(".wp-headline, h2.detail-title");
    return (t && t.textContent && t.textContent.trim()) || "Everyday life and news in Finland";
  }

  function getCarouselSlideHeadline() {
    const l1 = (document.getElementById("carousel-edit-line1") || {}).value || "";
    const l2 = (document.getElementById("carousel-edit-line2") || {}).value || "";
    const l3 = (document.getElementById("carousel-edit-line3") || {}).value || "";
    const joined = [l1, l2, l3].map((x) => x.trim()).filter(Boolean).join(" ");
    return joined || getArticleHeadline();
  }

  function getReelTitle() {
    const r = document.getElementById("reel-title-input");
    const val = r && r.value ? r.value.trim() : "";
    if (val && val.toLowerCase() !== "untitled reel") return val;
    return getArticleHeadline();
  }

  function buildNanoBananaPrompt(topic, aspectLabel, styleObj) {
    return [
      `Create a ${aspectLabel} image using Nano Banana for an English-language Finnish news & lifestyle magazine (ILoveFinland.net).`,
      `Topic / Headline: "${topic}"`,
      `Visual Style: ${styleObj.desc}.`,
      `Composition: Clean, uncluttered editorial framing suitable for ${aspectLabel}. No text, no letters, no logos, no watermarks anywhere in the image.`,
    ].join("\n");
  }

  function buildVeoPrompt(topic) {
    return [
      `Create a vertical 9:16 cinematic 8-second video clip using Veo for an Instagram Reel about Finland.`,
      `Topic: "${topic}"`,
      `Scene & Mood: Authentic Nordic atmosphere in Finland, smooth slow gimbal camera movement, crisp natural lighting, subtle ambient sound (soft snow/wind/city hum), clean darker area in the lower third for bold white captions. No on-screen text or watermarks.`,
    ].join("\n");
  }

  function buildProArticlePrompt(topic) {
    return [
      `Write a clear, trustworthy English-language news & lifestyle article for ILoveFinland.net (reporting from Finland for international residents and readers).`,
      `Headline / Topic: "${topic}"`,
      `Requirements:`,
      `1. Write 100% in natural, easy-to-read English (explain any Finnish terms briefly in parentheses).`,
      `2. Reporting perspective: We report clearly from Finland ("in Finland", "across Finnish municipalities") — objective, helpful, practical.`,
      `3. Structure: Sharp SEO Headline, 2-sentence Summary Deck, 3–4 clear subheadings (H2), "What This Means For You" practical takeaways, and 3 short FAQ items.`,
      `4. Keep paragraphs concise (2–3 sentences) and strictly factual.`,
    ].join("\n");
  }

  function showToast(msg, isError) {
    if (typeof window.showToast === "function") {
      try {
        window.showToast(msg, isError ? "error" : "success");
        return;
      } catch (_) {}
    }
    let el = document.getElementById("gpro-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "gpro-toast";
      el.className = "gpro-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.toggle("err", !!isError);
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 3200);
  }

  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(okMsg || "Prompt copied! Paste it into Gemini Pro.");
    } catch (_) {
      showToast("Could not copy automatically — please allow clipboard access.", true);
    }
  }

  function dispatchFileToInput(inputId, file) {
    const input = document.getElementById(inputId);
    if (!input) {
      showToast("Upload target not ready — open an article or slide first.", true);
      return false;
    }
    try {
      const dt = new DataTransfer();
      const namedFile = new File(
        [file],
        file.name && file.name !== "image.png"
          ? file.name
          : `nano_banana_${Date.now()}.png`,
        { type: file.type || "image/png" }
      );
      dt.items.add(namedFile);
      input.files = dt.files;
      input.dispatchEvent(new Event("change", { bubbles: true }));
      showToast("✨ Image pasted from clipboard → applying now!");
      return true;
    } catch (err) {
      showToast("Paste failed — try Replace / Upload instead.", true);
      return false;
    }
  }

  async function pasteClipboardImageTo(inputId) {
    if (!navigator.clipboard || !navigator.clipboard.read) {
      showToast("Press Cmd+V (or Ctrl+V) anywhere on this page to paste your copied image!");
      return;
    }
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imgType = item.types.find((t) => t.startsWith("image/"));
        if (imgType) {
          const blob = await item.getType(imgType);
          dispatchFileToInput(inputId, blob);
          return;
        }
      }
      showToast("No image found on clipboard — copy an image from Gemini Pro first!", true);
    } catch (_) {
      showToast("Tip: Press Cmd+V (Mac) or Ctrl+V (Win) right here to paste your image!");
    }
  }

  function isVisible(el) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function detectActiveFileInputId() {
    // 1. Reels Studio media drawer open
    const reelView = document.getElementById("view-reel-studio");
    if (reelView && !reelView.classList.contains("hidden") && isVisible(reelView)) {
      return "reel-media-file-input";
    }
    // 2. Carousel Photo tab visible
    const carouselPane = document.getElementById("d2-pane-photo");
    if (carouselPane && isVisible(carouselPane)) {
      return "input-upload-carousel-photo";
    }
    // 3. Single Post photo button visible
    const singleBtn = document.getElementById("btn-upload-post-photo");
    if (singleBtn && isVisible(singleBtn)) {
      return "input-upload-post-photo";
    }
    // 4. Article Featured Photo visible
    const featWrap = document.getElementById("wp-feat-img-wrap");
    if (featWrap && isVisible(featWrap)) {
      return "input-upload-featured";
    }
    return null;
  }

  function createBridgeCard(cfg) {
    const wrap = document.createElement("div");
    wrap.className = "gpro-bridge-card";
    wrap.id = cfg.id;

    const chipsHtml = cfg.showStyles
      ? `<div class="gpro-chips">${STYLES.map(
          (s, idx) =>
            `<button type="button" class="gpro-chip${idx === 0 ? " active" : ""}" data-style-id="${s.id}">${s.label}</button>`
        ).join("")}</div>`
      : "";

    const extraBtnHtml = cfg.extraBtn
      ? `<button type="button" class="gpro-btn gpro-btn-soft" data-action="extra">${cfg.extraBtn.label}</button>`
      : "";

    wrap.innerHTML = `
      <div class="gpro-head">
        <span class="gpro-title">✨ Google Pro Bridge</span>
        <span class="gpro-badge">\$0 Extra · Your Pro Plan</span>
      </div>
      ${chipsHtml}
      <div class="gpro-actions">
        <button type="button" class="gpro-btn gpro-btn-primary" data-action="copy-primary">${cfg.primaryLabel}</button>
        ${extraBtnHtml}
        <button type="button" class="gpro-btn gpro-btn-paste" data-action="paste" title="Paste image copied from Gemini Pro (or press Cmd+V)">📋 Paste Image</button>
        <a class="gpro-btn gpro-btn-link" href="${GEMINI_URL}" target="_blank" rel="noopener noreferrer">Open Gemini ↗</a>
      </div>
      <div class="gpro-hint">1) Copy prompt → 2) Paste in Gemini Pro → 3) Copy image &amp; press <strong>Cmd+V</strong> here.</div>
    `;

    wrap.addEventListener("click", (e) => {
      const chip = e.target.closest(".gpro-chip");
      if (chip) {
        wrap.querySelectorAll(".gpro-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        return;
      }
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const act = btn.dataset.action;
      if (act === "copy-primary") {
        const styleObj = getSelectedStyle(wrap);
        const prompt = cfg.getPrimaryPrompt(styleObj);
        copyText(prompt, cfg.copyOkMsg);
      } else if (act === "extra" && cfg.extraBtn) {
        const styleObj = getSelectedStyle(wrap);
        copyText(cfg.extraBtn.getPrompt(styleObj), cfg.extraBtn.okMsg);
      } else if (act === "paste") {
        pasteClipboardImageTo(cfg.targetInputId);
      }
    });

    return wrap;
  }

  function mountAllBridges() {
    // 1. Article & Web Featured Image Panel
    const featWrap = document.getElementById("wp-feat-img-wrap");
    if (featWrap && !document.getElementById("gpro-bridge-article")) {
      const card = createBridgeCard({
        id: "gpro-bridge-article",
        showStyles: true,
        primaryLabel: "✨ Copy 16:9 Nano Banana",
        copyOkMsg: "16:9 Nano Banana prompt copied! Paste into Gemini Pro.",
        targetInputId: "input-upload-featured",
        getPrimaryPrompt: (st) =>
          buildNanoBananaPrompt(getArticleHeadline(), "16:9 widescreen WordPress featured image", st),
        extraBtn: {
          label: "📝 Copy Pro Article Prompt",
          okMsg: "ILoveFinland Pro Article prompt copied! Paste into Gemini Pro.",
          getPrompt: () => buildProArticlePrompt(getArticleHeadline()),
        },
      });
      featWrap.appendChild(card);
    }

    // 2. Social Graphics — Single Post Photo & Style
    const singleSwatches = document.querySelector('.pro-bg-swatches[data-brand-target="single"]');
    if (singleSwatches && !document.getElementById("gpro-bridge-single")) {
      const card = createBridgeCard({
        id: "gpro-bridge-single",
        showStyles: true,
        primaryLabel: "✨ Copy 4:5 Nano Banana",
        copyOkMsg: "4:5 Instagram Nano Banana prompt copied! Paste into Gemini Pro.",
        targetInputId: "input-upload-post-photo",
        getPrimaryPrompt: (st) =>
          buildNanoBananaPrompt(getArticleHeadline(), "4:5 vertical (1080×1350) Instagram post background", st),
      });
      singleSwatches.insertAdjacentElement("afterend", card);
    }

    // 3. Social Graphics — 6-Slide Carousel Photo & Style
    const carouselSwatches = document.querySelector('.pro-bg-swatches[data-brand-target="carousel"]');
    if (carouselSwatches && !document.getElementById("gpro-bridge-carousel")) {
      const card = createBridgeCard({
        id: "gpro-bridge-carousel",
        showStyles: true,
        primaryLabel: "✨ Copy 4:5 Slide Prompt",
        copyOkMsg: "4:5 Carousel slide prompt copied! Paste into Gemini Pro.",
        targetInputId: "input-upload-carousel-photo",
        getPrimaryPrompt: (st) =>
          buildNanoBananaPrompt(getCarouselSlideHeadline(), "4:5 vertical (1080×1350) Instagram carousel slide background", st),
      });
      carouselSwatches.insertAdjacentElement("afterend", card);
    }

    // 4. Reels Studio — Media Drawer (Veo 9:16 Video + 9:16 Nano Banana)
    const reelDropzone = document.getElementById("reel-media-dropzone");
    if (reelDropzone && !document.getElementById("gpro-bridge-reel")) {
      const card = createBridgeCard({
        id: "gpro-bridge-reel",
        showStyles: false,
        primaryLabel: "🎬 Copy Veo 9:16 Video",
        copyOkMsg: "Veo 9:16 Reel video prompt copied! Paste into Gemini Pro.",
        targetInputId: "reel-media-file-input",
        getPrimaryPrompt: () => buildVeoPrompt(getReelTitle()),
        extraBtn: {
          label: "✨ Copy 9:16 Photo",
          okMsg: "9:16 vertical Nano Banana prompt copied!",
          getPrompt: () =>
            buildNanoBananaPrompt(getReelTitle(), "9:16 vertical Instagram Reel background", STYLES[2]),
        },
      });
      reelDropzone.insertAdjacentElement("afterend", card);
    }
  }

  // Global Cmd+V / Ctrl+V image paste listener (never interferes with text paste!)
  document.addEventListener("paste", function (e) {
    const cd = e.clipboardData || window.clipboardData;
    if (!cd || !cd.items) return;
    let imageFile = null;
    for (let i = 0; i < cd.items.length; i++) {
      if (cd.items[i].type && cd.items[i].type.startsWith("image/")) {
        imageFile = cd.items[i].getAsFile();
        break;
      }
    }
    if (!imageFile) return; // Plain text paste — do NOT touch!
    const targetInputId = detectActiveFileInputId();
    if (!targetInputId) return;
    e.preventDefault();
    dispatchFileToInput(targetInputId, imageFile);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAllBridges);
  } else {
    mountAllBridges();
  }
})();
