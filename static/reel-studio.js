/* ==============================================================================
   ILOVEFINLAND REEL STUDIO — CONTROLLER & CANVAS TIMELINE ENGINE
   ============================================================================== */

(function () {
  const CANVAS_W = 1080;
  const CANVAS_H = 1920;

  class ReelStudioApp {
    constructor() {
      this.currentProject = null;
      this.undoStack = [];
      this.redoStack = [];
      this.isPlaying = false;
      this.currentTime = 0.0;
      this.selectedTrack = null; // 'media', 'text', 'logo', 'audio'
      this.selectedId = null;
      this.zoomPxPerSec = 40; // Pixels per second on timeline
      this.safeAreaVisible = false;

      this.cachedImages = {};
      this.cachedVideos = {};
      this.logoImg = new Image();
      this.logoImg.src = "/assets/ilf-heart.png";
      this.logoReady = false;
      this.logoImg.onload = () => { this.logoReady = true; };

      this.audioEl = new Audio();
      this.audioEl.loop = false;
      this.animFrameId = null;
      this.lastAnimTimestamp = 0;

      // Drag states
      this.canvasDrag = null; // { startX, startY, origXPct, origYPct, item }
      this.timelineDrag = null; // { mode: 'move'|'trim_left'|'trim_right', startX, origStart, origEnd, item }
      this.isScrubbing = false;

      this.autosaveTimer = null;
    }

    init() {
      this.bindElements();
      this.bindEvents();
      this.loadHubProjects();
    }

    bindElements() {
      this.hubScreen = document.getElementById("reel-hub-screen");
      this.editorScreen = document.getElementById("reel-editor-screen");
      this.cardsGrid = document.getElementById("reel-projects-cards-container");
      this.canvas = document.getElementById("reel-canvas");
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      this.viewport = document.getElementById("reel-canvas-viewport");
      this.safeAreaOverlay = document.getElementById("reel-safe-area-overlay");

      // Controls
      this.titleInput = document.getElementById("reel-title-input");
      this.autosaveBadge = document.getElementById("reel-autosave-status");
      this.timecodeCur = document.getElementById("reel-timecode-cur");
      this.timecodeTotal = document.getElementById("reel-timecode-total");
      this.playBtn = document.getElementById("btn-transport-play");
      this.iconPlay = document.getElementById("icon-play");
      this.iconPause = document.getElementById("icon-pause");

      // Timeline
      this.tracksViewport = document.getElementById("reel-tracks-viewport");
      this.trackHeaders = document.querySelector(".reel-track-headers");
      this.timeRuler = document.getElementById("reel-time-ruler");
      this.playhead = document.getElementById("reel-playhead");
      this.laneMedia = document.getElementById("lane-media");
      this.laneText = document.getElementById("lane-text");
      this.laneLogo = document.getElementById("lane-logo");
      this.laneAudio = document.getElementById("lane-audio");
      this.laneVoiceover = document.getElementById("lane-voiceover");
      this.voiceoverEl = new Audio();

      // Inspector
      this.inspectorHeading = document.getElementById("inspector-heading");
      this.inspectorIcon = document.getElementById("inspector-icon");
      this.inspectorContent = document.getElementById("inspector-content");
    }

    openDrawer(name) {
      const btn = document.querySelector(`.reel-tab-btn[data-drawer="${name}"]`);
      if (btn) btn.click();
    }

    bindEvents() {
      // Synchronize vertical scrolling between track lanes and track headers
      if (this.tracksViewport) {
        this.tracksViewport.addEventListener("scroll", () => {
          if (this.trackHeaders) {
            this.trackHeaders.scrollTop = this.tracksViewport.scrollTop;
          }
        });
      }

      // Track Headers 1-click select & inspector open
      document.getElementById("header-media")?.addEventListener("click", () => {
        this.selectedTrack = "media";
        const clips = this.currentProject?.timeline?.tracks?.media || [];
        this.selectedId = clips[0]?.id || null;
        this.renderTimeline();
        this.renderInspector();
        this.openMobileInspector();
        this.openDrawer("media");
      });
      document.getElementById("header-text")?.addEventListener("click", () => {
        this.selectedTrack = "text";
        const texts = this.currentProject?.timeline?.tracks?.text || [];
        this.selectedId = texts[0]?.id || null;
        this.renderTimeline();
        this.renderInspector();
        this.openMobileInspector();
        this.openDrawer("text");
      });
      document.getElementById("header-logo")?.addEventListener("click", () => {
        this.selectedTrack = "logo";
        this.selectedId = "logo";
        this.renderTimeline();
        this.renderInspector();
        this.openMobileInspector();
        this.openDrawer("logo");
      });
      document.getElementById("header-audio")?.addEventListener("click", () => {
        this.selectedTrack = "music";
        const m = this.getAudioTrack("music");
        this.selectedId = m ? m.id : "music";
        this.renderTimeline();
        this.renderInspector();
        this.openMobileInspector();
        this.openDrawer("audio");
      });
      document.getElementById("header-voiceover")?.addEventListener("click", () => {
        this.selectedTrack = "voiceover";
        const vo = this.getAudioTrack("voiceover");
        this.selectedId = vo ? vo.id : "voiceover";
        this.renderTimeline();
        this.renderInspector();
        this.openMobileInspector();
        this.openDrawer("audio");
      });
      // Hub Actions
      document.getElementById("btn-reel-hub-new")?.addEventListener("click", () => this.createNewProject());
      document.getElementById("btn-reel-hub-import")?.addEventListener("click", () => this.showArticleImportModal());
      document.getElementById("btn-refresh-reel-projects")?.addEventListener("click", () => this.loadHubProjects());
      document.getElementById("btn-close-reel-editor")?.addEventListener("click", () => this.closeEditor());

      // Editor Topbar
      this.titleInput?.addEventListener("input", () => {
        if (this.currentProject) {
          this.currentProject.title = this.titleInput.value.trim() || "Untitled Reel";
          this.scheduleAutosave();
        }
      });
      document.getElementById("btn-reel-undo")?.addEventListener("click", () => this.undo());
      document.getElementById("btn-reel-redo")?.addEventListener("click", () => this.redo());
      document.getElementById("btn-save-reel-manual")?.addEventListener("click", () => this.saveProject(true));
      document.getElementById("btn-toggle-safe-area")?.addEventListener("click", () => this.toggleSafeArea());
      document.getElementById("btn-export-reel-trigger")?.addEventListener("click", () => this.exportMP4());

      // Drawer Tabs
      document.querySelectorAll(".reel-tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".reel-tab-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          const target = btn.dataset.drawer;
          document.querySelectorAll(".drawer-panel").forEach((p) => p.classList.add("hidden"));
          const panel = document.getElementById(`drawer-panel-${target}`);
          if (panel) panel.classList.remove("hidden");
        });
      });

      // Mobile Bottom Sheet Dock Triggers (< 900px)
      document.querySelectorAll(".reel-mobile-dock-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".reel-mobile-dock-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          this.openMobileDrawer(btn.dataset.dock);
        });
      });

      document.getElementById("btn-close-mobile-drawer")?.addEventListener("click", () => this.closeMobileSheets());
      document.getElementById("btn-close-mobile-inspector")?.addEventListener("click", () => this.closeMobileSheets());
      document.getElementById("reel-mobile-backdrop")?.addEventListener("click", () => this.closeMobileSheets());
      this.bindTimelineResizer();

      // Media Uploads & Universal Drop Handling
      const dropzone = document.getElementById("reel-media-dropzone");
      const fileInput = document.getElementById("reel-media-file-input");
      dropzone?.addEventListener("click", () => fileInput?.click());

      // Universal drag & drop upload: allow dropping photos/videos anywhere in the Reel Editor (dropzone, preview, timeline, drawer)
      const uploadTargets = [
        dropzone,
        document.getElementById("drawer-panel-media"),
        document.getElementById("reel-media-pool-items"),
        document.getElementById("reel-preview-canvas"),
        document.querySelector(".reel-center-preview"),
        document.getElementById("reel-tracks-viewport"),
        document.getElementById("lane-media"),
        document.querySelector(".reel-bottom-timeline"),
      ].filter(Boolean);

      uploadTargets.forEach((el) => {
        el.addEventListener("dragover", (e) => {
          if (e.dataTransfer && e.dataTransfer.types && Array.from(e.dataTransfer.types).includes("Files")) {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
            if (dropzone) dropzone.style.borderColor = "#38bdf8";
          }
        });
        el.addEventListener("dragleave", (e) => {
          if (dropzone) dropzone.style.borderColor = "#475569";
        });
        el.addEventListener("drop", async (e) => {
          if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            e.preventDefault();
            e.stopPropagation();
            if (dropzone) dropzone.style.borderColor = "#475569";
            await this.handleMediaFilesUpload(Array.from(e.dataTransfer.files));
          }
        });
      });

      fileInput?.addEventListener("change", async (e) => {
        if (e.target.files) {
          await this.handleMediaFilesUpload(Array.from(e.target.files));
        }
      });
      document.getElementById("btn-add-all-media-timeline")?.addEventListener("click", () => this.addAllMediaToTimeline());

      // Custom ending clip upload listener
      const endingUploadBtn = document.getElementById("btn-upload-custom-ending");
      const endingFileInput = document.getElementById("reel-ending-file-input");
      endingUploadBtn?.addEventListener("click", () => endingFileInput?.click());
      endingFileInput?.addEventListener("change", async (e) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append("file", file);
        try {
          endingUploadBtn.textContent = "Uploading...";
          const res = await fetch("/api/media/upload", { method: "POST", body: formData });
          const data = await res.json();
          if (data && data.url) {
            const custom = JSON.parse(localStorage.getItem("ilf_user_saved_ending_clips") || "[]");
            custom.push({
              id: "custom_ending_" + Date.now(),
              name: file.name.replace(/\.[^/.]+$/, ""),
              desc: "Custom Saved Ending Card",
              filename: file.name,
              url: data.url,
              duration: 3.0,
              type: file.type.startsWith("video") ? "video" : "image",
              badge: "Custom"
            });
            localStorage.setItem("ilf_user_saved_ending_clips", JSON.stringify(custom));
            this.renderEndingClipsSpace();
      this.renderBrollPresets();
            alert("Uploaded and saved new ending clip to your library!");
          }
        } catch (err) {
          alert("Failed to upload ending clip: " + err.message);
        } finally {
          endingUploadBtn.textContent = "+ Upload / Add New";
          endingFileInput.value = "";
        }
      });

      // Text presets & add
      document.getElementById("btn-add-custom-text")?.addEventListener("click", () => this.addTextBox());
      document.querySelectorAll(".btn-preset-text").forEach((btn) => {
        btn.addEventListener("click", () => this.addTextPreset(btn.dataset.preset));
      });

      // Audio & Voiceover
      document.getElementById("reel-music-select")?.addEventListener("change", (e) => this.onMusicSelectChange(e.target.value));
      document.getElementById("slider-music-vol")?.addEventListener("input", (e) => {
        const val = parseInt(e.target.value, 10);
        document.getElementById("val-music-vol").textContent = `${val}%`;
        const music = this.getAudioTrack("music");
        if (music) { music.volume = val / 100.0; this.scheduleAutosave(); }
      });
      document.getElementById("input-music-fadein")?.addEventListener("input", (e) => {
        const music = this.getAudioTrack("music");
        if (music) { music.fade_in = parseFloat(e.target.value) || 0.0; this.scheduleAutosave(); }
      });
      // Transitions wiring
      let currentSelectedTransition = "dissolve";
      document.querySelectorAll(".btn-transition-card").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".btn-transition-card").forEach((b) => {
            b.classList.remove("active");
            b.style.borderColor = "#303B4D";
          });
          btn.classList.add("active");
          btn.style.borderColor = "var(--brand-blue)";
          currentSelectedTransition = btn.dataset.trans;

          // If a media clip is selected in the timeline, apply immediately
          if (this.selectedTrack === "media" && this.selectedId && this.currentProject) {
            const clip = this.currentProject.timeline.tracks.media.find(c => c.id === this.selectedId);
            if (clip) {
              clip.transition_in = currentSelectedTransition;
              this.renderTimeline();
              this.renderInspector();
              this.render();
              this.scheduleAutosave();
            }
          }
        });
      });

      document.getElementById("slider-transition-dur")?.addEventListener("input", (e) => {
        const dur = parseFloat(e.target.value);
        const valEl = document.getElementById("val-transition-dur");
        if (valEl) valEl.textContent = `${dur.toFixed(1)}s`;
        if (this.selectedTrack === "media" && this.selectedId && this.currentProject) {
          const clip = this.currentProject.timeline.tracks.media.find(c => c.id === this.selectedId);
          if (clip) {
            clip.transition_duration = dur;
            this.render();
            this.scheduleAutosave();
          }
        }
      });

      document.getElementById("btn-apply-transition-all")?.addEventListener("click", () => {
        if (!this.currentProject) return;
        const dur = parseFloat(document.getElementById("slider-transition-dur")?.value || "0.5");
        const mediaClips = this.currentProject.timeline.tracks.media || [];
        mediaClips.forEach((c, idx) => {
          if (idx > 0) {
            c.transition_in = currentSelectedTransition;
            c.transition_duration = dur;
          }
        });
        this.pushState();
        this.renderTimeline();
        this.render();
        alert(`Applied '${currentSelectedTransition}' transition (${dur}s) across all clips!`);
      });

      // Visual Effects Wiring (Left Drawer)
      let currentSelectedEffect = "none";
      document.querySelectorAll(".btn-effect-preset").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".btn-effect-preset").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          currentSelectedEffect = btn.dataset.effect || "none";
          if (this.currentProject) {
            const mediaClips = this.currentProject.timeline.tracks.media || [];
            const clip = (this.selectedTrack === "media" && this.selectedId)
              ? mediaClips.find(c => c.id === this.selectedId)
              : mediaClips[0];
            if (clip) {
              clip.filter = currentSelectedEffect;
              this.renderInspector();
              this.render();
              this.scheduleAutosave();
            }
          }
        });
      });

      document.getElementById("btn-apply-effect-all")?.addEventListener("click", () => {
        if (!this.currentProject) return;
        const mediaClips = this.currentProject.timeline.tracks.media || [];
        mediaClips.forEach(c => { c.filter = currentSelectedEffect; });
        this.pushState();
        this.render();
        this.scheduleAutosave();
        alert(`Applied effect '${currentSelectedEffect}' across all clips!`);
      });

      // Microphone Voiceover Recording
      let mediaRecorder = null;
      let recordedChunks = [];
      let recTimerInterval = null;
      let recStartTime = 0;

      document.getElementById("btn-record-voiceover")?.addEventListener("click", async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          recordedChunks = [];
          mediaRecorder = new MediaRecorder(stream);
          mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) recordedChunks.push(e.data);
          };
          mediaRecorder.onstop = async () => {
            clearInterval(recTimerInterval);
            stream.getTracks().forEach(t => t.stop());
            const blob = new Blob(recordedChunks, { type: "audio/webm" });
            const reader = new FileReader();
            reader.onload = async () => {
              try {
                const res = await (await fetch("/api/reel/upload-media", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    data_base64: reader.result,
                    filename: `voiceover_${Date.now()}.webm`,
                    media_type: "audio"
                  })
                })).json();
                if (res.ok && res.url) {
                  this.setAudioTrack("voiceover", res.url, "Recorded Voiceover");
                  this.notify("Voiceover recorded and attached.", "success");
                }
              } catch (err) {
                this.notify(`Failed to save voiceover: ${err.message}`, "error");
              }
            };
            reader.readAsDataURL(blob);
            document.getElementById("voice-recording-status")?.classList.add("hidden");
          };

          mediaRecorder.start();
          recStartTime = Date.now();
          const statusBox = document.getElementById("voice-recording-status");
          const timerEl = document.getElementById("voice-rec-timer");
          if (statusBox) statusBox.classList.remove("hidden");
          recTimerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - recStartTime) / 1000);
            const m = String(Math.floor(elapsed / 60)).padStart(2, "0");
            const s = String(elapsed % 60).padStart(2, "0");
            if (timerEl) timerEl.textContent = `${m}:${s}`;
          }, 500);
        } catch (err) {
          this.notify(`Could not access microphone: ${err.message}`, "error");
        }
      });

      document.getElementById("btn-stop-voiceover")?.addEventListener("click", () => {
        if (mediaRecorder && mediaRecorder.state !== "inactive") {
          mediaRecorder.stop();
        }
      });

      // v142.0 Free AI Studio Voiceover ($0 edge-tts)
      document.getElementById("btn-reel-generate-vo")?.addEventListener("click", async () => {
        if (!this.project) return;
        const btn = document.getElementById("btn-reel-generate-vo");
        const scriptEl = document.getElementById("reel-ai-vo-script");
        const voiceEl = document.getElementById("reel-ai-vo-voice");
        let script = (scriptEl?.value || "").trim();
        if (!script) {
          // Auto-compose from Reel text overlays or project title if script box is blank
          const overlayTexts = (this.project.text_overlays || [])
            .map((o) => String(o.text || "").trim())
            .filter(Boolean);
          script = overlayTexts.join(". ") || String(this.project.title || "").trim();
          if (scriptEl && script) scriptEl.value = script;
        }
        if (!script) {
          this.notify("Type a short narration script first.", "warning");
          return;
        }
        const origText = btn ? btn.textContent : "";
        if (btn) { btn.disabled = true; btn.textContent = "Generating voiceover…"; }
        try {
          const resp = await fetch("/api/reel/generate-voiceover", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              script,
              voice: voiceEl?.value || "en-US-AndrewMultilingualNeural",
            }),
          });
          const res = await resp.json();
          if (!resp.ok || !res.ok || !res.url) {
            throw new Error(res.error || "Voiceover synthesis failed.");
          }
          this.setAudioTrack("voiceover", res.url, res.filename || "AI Studio Voiceover.mp3");

          // v145.0 Smart Audio Ducking: auto-lower background music when narrator voiceover is attached
          if (document.getElementById("chk-reel-music-duck")?.checked && this.project?.audio_tracks?.music) {
            this.project.audio_tracks.music.volume = 0.28;
            const volSlider = document.getElementById("slider-music-vol");
            const volLabel = document.getElementById("val-music-vol");
            if (volSlider) volSlider.value = "28";
            if (volLabel) volLabel.textContent = "28%";
          }

          // v143.0 Auto-Synced Captions (CapCut style, $0) when checkbox is checked
          const autoCap = document.getElementById("chk-reel-auto-captions")?.checked;
          if (autoCap && script) {
            const words = script.split(/\s+/).filter(Boolean);
            const chunks = [];
            for (let i = 0; i < words.length; i += 5) {
              chunks.push(words.slice(i, i + 5).join(" "));
            }
            if (chunks.length > 0) {
              const totalEstSec = Math.max(4, Math.min(this.getTotalDuration() || 15, words.length / 2.4));
              const slotDur = Math.max(1.2, totalEstSec / chunks.length);
              this.project.text_overlays = (this.project.text_overlays || []).filter((o) => !o._auto_caption);
              chunks.forEach((chunk, idx) => {
                this.project.text_overlays.push({
                  id: `cap_${Date.now()}_${idx}`,
                  _auto_caption: true,
                  text: chunk,
                  start_time: Number((idx * slotDur).toFixed(2)),
                  duration: Number(Math.max(1.0, slotDur - 0.08).toFixed(2)),
                  x: 50,
                  y: 78,
                  font_size: 46,
                  color: "#FFFFFF",
                  bg_color: "rgba(6, 25, 66, 0.82)",
                  font_weight: "800",
                });
              });
              if (typeof this.renderTimeline === "function") this.renderTimeline();
              if (typeof this.syncPlayerState === "function") this.syncPlayerState();
            }
          }
          this.notify(autoCap ? "AI Voiceover + synced captions added to timeline." : "AI Voiceover generated and attached.", "success");
        } catch (err) {
          this.notify(`Voiceover error: ${err.message}`, "error");
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = origText || "Generate AI Voiceover"; }
        }
      });

      // v142.0 1-Click Brand BG Slide onto Reel Timeline
      let reelBrandBgIdx = 0;
      const reelBrandStyles = ["nordic-navy", "arctic-blue", "midnight-slate", "breaking-navy"];
      document.getElementById("btn-reel-add-brand-bg")?.addEventListener("click", async () => {
        if (!this.project) return;
        const btn = document.getElementById("btn-reel-add-brand-bg");
        const origText = btn ? btn.textContent : "";
        if (btn) { btn.disabled = true; btn.textContent = "Adding…"; }
        try {
          const styleId = reelBrandStyles[reelBrandBgIdx % reelBrandStyles.length];
          reelBrandBgIdx += 1;
          const resp = await fetch("/api/brand-bg/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ style_id: styleId, topic: this.project.title || "ILoveFinland" }),
          });
          const res = await resp.json();
          if (!resp.ok || !res.url) throw new Error(res.error || "Could not create Brand BG");
          const itemId = `brand_${Date.now()}`;
          const mediaItem = {
            id: itemId,
            type: "image",
            url: res.url,
            filename: `${res.style_name || "Nordic Navy"} BG.jpg`,
            duration: 4.0,
          };
          this.project.media_pool = this.project.media_pool || [];
          this.project.media_pool.push(mediaItem);
          const startTime = this.getTotalDuration();
          this.project.clips = this.project.clips || [];
          this.project.clips.push({
            id: `clip_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            media_id: itemId,
            type: "image",
            url: res.url,
            filename: mediaItem.filename,
            start_time: startTime,
            duration: 4.0,
            trim_start: 0,
            trim_end: 4.0,
            zoom: 1.04,
            pan_x: 0,
            pan_y: 0,
            filter: "none",
            transition_in: "fade",
            transition_duration: 0.4,
          });
          if (typeof this.renderMediaPool === "function") this.renderMediaPool();
          if (typeof this.renderTimeline === "function") this.renderTimeline();
          if (typeof this.syncPlayerState === "function") this.syncPlayerState();
          this.notify(`Added ${res.style_name || "Brand BG"} slide to timeline.`, "success");
        } catch (err) {
          this.notify(`Brand BG error: ${err.message}`, "error");
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = origText || "+ Brand BG"; }
        }
      });

      // v144.0 Export Current Reel Frame as 9:16 Cover JPG
      document.getElementById("btn-reel-export-cover")?.addEventListener("click", () => {
        const canvas = document.getElementById("reel-preview-canvas") || document.querySelector("#reel-editor canvas");
        if (!canvas) {
          this.notify("No preview frame ready to export.", "warning");
          return;
        }
        try {
          const dataUrl = canvas.toDataURL("image/jpeg", 0.94);
          const a = document.createElement("a");
          a.href = dataUrl;
          a.download = `ilovefinland-reel-cover-${Date.now()}.jpg`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          this.notify("Cover frame JPG downloaded.", "success");
        } catch (err) {
          this.notify(`Cover export failed: ${err.message}`, "error");
        }
      });

      // v144.0 IG / TikTok Safe-Zone Overlay Toggle
      document.getElementById("btn-reel-safezone-toggle")?.addEventListener("click", () => {
        const stage = document.getElementById("reel-preview-canvas")?.parentElement || document.querySelector(".reel-canvas-wrap");
        if (!stage) return;
        let guide = document.getElementById("reel-ig-safezone-guide");
        const stateEl = document.getElementById("reel-safezone-state");
        if (!guide) {
          stage.style.position = "relative";
          guide = document.createElement("div");
          guide.id = "reel-ig-safezone-guide";
          guide.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:12;border-radius:12px;overflow:hidden;";
          guide.innerHTML = `
            <div style="position:absolute;right:8px;bottom:18%;width:44px;height:36%;border:1px dashed rgba(248,113,113,0.75);background:rgba(248,113,113,0.08);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:9px;color:#FCA5A5;writing-mode:vertical-rl;">IG/TT Icons</div>
            <div style="position:absolute;left:8px;right:8px;bottom:8px;height:15%;border:1px dashed rgba(56,189,248,0.75);background:rgba(56,189,248,0.08);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:10px;color:#7DD3FC;font-weight:600;">Caption &amp; Audio Bar Area</div>
          `;
          stage.appendChild(guide);
          if (stateEl) { stateEl.textContent = "ON"; stateEl.style.color = "#38BDF8"; }
        } else {
          const isHidden = guide.classList.toggle("hidden");
          if (stateEl) {
            stateEl.textContent = isHidden ? "OFF" : "ON";
            stateEl.style.color = isHidden ? "#94A3B8" : "#38BDF8";
          }
        }
      });

      // v145.0 Top Nordic Progress Bar Overlay Toggle
      document.getElementById("btn-reel-progress-toggle")?.addEventListener("click", () => {
        const stage = document.getElementById("reel-preview-canvas")?.parentElement || document.querySelector(".reel-canvas-wrap");
        if (!stage) return;
        let bar = document.getElementById("reel-top-progress-bar");
        const stateEl = document.getElementById("reel-progress-state");
        if (!bar) {
          stage.style.position = "relative";
          bar = document.createElement("div");
          bar.id = "reel-top-progress-bar";
          bar.style.cssText = "position:absolute;top:0;left:0;right:0;height:4px;background:rgba(255,255,255,0.16);z-index:14;pointer-events:none;border-radius:12px 12px 0 0;overflow:hidden;";
          bar.innerHTML = `<div style="width:45%;height:100%;background:linear-gradient(90deg,#029CD8,#38BDF8);box-shadow:0 0 8px rgba(56,189,248,0.8);"></div>`;
          stage.appendChild(bar);
          if (stateEl) { stateEl.textContent = "ON"; stateEl.style.color = "#38BDF8"; }
        } else {
          const isHidden = bar.classList.toggle("hidden");
          if (stateEl) {
            stateEl.textContent = isHidden ? "OFF" : "ON";
            stateEl.style.color = isHidden ? "#94A3B8" : "#38BDF8";
          }
        }
      });

      // v146.0 Cinematic Letterbox Bars (2.35:1) Toggle & 2s ILoveFinland Brand Outro
      document.getElementById("btn-reel-cinematic-toggle")?.addEventListener("click", () => {
        const stage = document.getElementById("reel-preview-canvas")?.parentElement || document.querySelector(".reel-canvas-wrap");
        if (!stage) return;
        let bars = document.getElementById("reel-cinematic-bars");
        const stateEl = document.getElementById("reel-cinematic-state");
        if (!bars) {
          stage.style.position = "relative";
          bars = document.createElement("div");
          bars.id = "reel-cinematic-bars";
          bars.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:11;display:flex;flex-direction:column;justify-content:space-between;border-radius:12px;overflow:hidden;";
          bars.innerHTML = `<div style="height:11%;background:#000000;"></div><div style="height:11%;background:#000000;"></div>`;
          stage.appendChild(bars);
          if (stateEl) { stateEl.textContent = "ON"; stateEl.style.color = "#38BDF8"; }
        } else {
          const isHidden = bars.classList.toggle("hidden");
          if (stateEl) {
            stateEl.textContent = isHidden ? "OFF" : "ON";
            stateEl.style.color = isHidden ? "#94A3B8" : "#38BDF8";
          }
        }
      });

      document.getElementById("btn-reel-add-outro")?.addEventListener("click", async () => {
        if (!this.project) return;
        const btn = document.getElementById("btn-reel-add-outro");
        const orig = btn ? btn.innerHTML : "";
        if (btn) { btn.disabled = true; btn.textContent = "Appending…"; }
        try {
          const resp = await fetch("/api/brand-bg/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ style_id: "nordic-navy", topic: "ILoveFinland.net" }),
          });
          const res = await resp.json();
          if (!resp.ok || !res.url) throw new Error(res.error || "Could not create outro card.");
          const startTime = this.getTotalDuration();
          const itemId = `outro_${Date.now()}`;
          this.project.media_pool = this.project.media_pool || [];
          this.project.media_pool.push({ id: itemId, type: "image", url: res.url, filename: "ILF Brand Outro.jpg", duration: 2.0 });
          this.project.clips = this.project.clips || [];
          this.project.clips.push({
            id: `clip_outro_${Date.now()}`,
            media_id: itemId,
            type: "image",
            url: res.url,
            filename: "ILF Brand Outro.jpg",
            start_time: startTime,
            duration: 2.0,
            trim_start: 0,
            trim_end: 2.0,
            zoom: 1.03,
            pan_x: 0,
            pan_y: 0,
            filter: "none",
            transition_in: "fade",
            transition_duration: 0.4,
          });
          this.project.text_overlays = this.project.text_overlays || [];
          this.project.text_overlays.push({
            id: `txt_outro_${Date.now()}`,
            text: "ILoveFinland.net",
            start_time: Number((startTime + 0.15).toFixed(2)),
            duration: 1.8,
            x: 50,
            y: 52,
            font_size: 62,
            color: "#FFFFFF",
            bg_color: "transparent",
            font_weight: "800",
          });
          if (typeof this.renderMediaPool === "function") this.renderMediaPool();
          if (typeof this.renderTimeline === "function") this.renderTimeline();
          if (typeof this.syncPlayerState === "function") this.syncPlayerState();
          this.notify("Appended 2s ILoveFinland Brand Outro to timeline.", "success");
        } catch (err) {
          this.notify(`Outro error: ${err.message}`, "error");
        } finally {
          if (btn) { btn.disabled = false; btn.innerHTML = orig; }
        }
      });

      // v144.0 1-Click Auto-Build 15s Narrated Reel ($0)
      document.getElementById("btn-reel-autopilot")?.addEventListener("click", async () => {
        if (!this.project) return;
        const btn = document.getElementById("btn-reel-autopilot");
        const origText = btn ? btn.textContent : "";
        if (btn) { btn.disabled = true; btn.textContent = "Building 15s Reel…"; }
        try {
          // 1. Ensure at least one Brand BG outro slide exists
          if (!this.project.clips || this.project.clips.length < 2) {
            document.getElementById("btn-reel-add-brand-bg")?.click();
            await new Promise((r) => setTimeout(r, 700));
          }
          // 2. Ensure Auto-Captions is checked and trigger free AI Voiceover
          const capChk = document.getElementById("chk-reel-auto-captions");
          if (capChk) capChk.checked = true;
          const scriptEl = document.getElementById("reel-ai-vo-script");
          if (scriptEl && !scriptEl.value.trim()) {
            const titleTxt = String(this.project.title || "Finland News Update").trim();
            scriptEl.value = `${titleTxt}. Here is what you need to know today in Finland. Read the full story now on ILoveFinland dot net.`;
          }
          document.getElementById("btn-reel-generate-vo")?.click();
          this.notify("Auto-building 15s narrated Reel with synced captions…", "info");
        } catch (err) {
          this.notify(`Autopilot error: ${err.message}`, "error");
        } finally {
          setTimeout(() => {
            if (btn) { btn.disabled = false; btn.textContent = origText || "Auto-Build 15s Narrated Reel ($0)"; }
          }, 1500);
        }
      });

      // Logo properties
      document.getElementById("chk-logo-visible")?.addEventListener("change", (e) => {
        if (this.currentProject) {
          this.currentProject.timeline.tracks.logo.visible = e.target.checked;
          this.pushState();
          this.render();
        }
      });
      document.getElementById("slider-logo-size")?.addEventListener("input", (e) => {
        const px = parseInt(e.target.value, 10);
        document.getElementById("val-logo-size").textContent = `${px}px`;
        if (this.currentProject) {
          this.currentProject.timeline.tracks.logo.size_px = px;
          this.render();
          this.scheduleAutosave();
        }
      });
      document.getElementById("slider-logo-opacity")?.addEventListener("input", (e) => {
        const val = parseInt(e.target.value, 10);
        document.getElementById("val-logo-opacity").textContent = `${val}%`;
        if (this.currentProject) {
          this.currentProject.timeline.tracks.logo.opacity = val / 100.0;
          this.render();
          this.scheduleAutosave();
        }
      });
      document.querySelectorAll(".btn-logo-pos").forEach((b) => {
        b.addEventListener("click", () => this.setLogoPositionPreset(b.dataset.pos));
      });

      // Outro properties
      document.getElementById("chk-outro-enabled")?.addEventListener("change", (e) => {
        if (this.currentProject) {
          this.currentProject.timeline.tracks.outro.enabled = e.target.checked;
          this.recalculateTotalDuration();
          this.pushState();
          this.render();
        }
      });
      document.getElementById("slider-outro-dur")?.addEventListener("input", (e) => {
        const dur = parseFloat(e.target.value);
        document.getElementById("val-outro-dur").textContent = `${dur.toFixed(1)}s`;
        if (this.currentProject) {
          this.currentProject.timeline.tracks.outro.duration = dur;
          this.recalculateTotalDuration();
          this.render();
          this.scheduleAutosave();
        }
      });
      ["title", "sub", "web"].forEach((k) => {
        document.getElementById(`input-outro-${k}`)?.addEventListener("input", (e) => {
          if (this.currentProject) {
            const outro = this.currentProject.timeline.tracks.outro;
            if (k === "title") outro.title = e.target.value;
            if (k === "sub") outro.subtitle = e.target.value;
            if (k === "web") outro.website = e.target.value;
            this.render();
            this.scheduleAutosave();
          }
        });
      });

      // AI Assist
      document.querySelectorAll(".btn-ai-suggest").forEach((b) => {
        b.addEventListener("click", () => this.requestAiSuggestions(b.dataset.type));
      });

      // Transport controls
      document.getElementById("btn-transport-play")?.addEventListener("click", () => this.togglePlay());
      document.getElementById("btn-fullscreen-toggle")?.addEventListener("click", () => {
        const vp = document.getElementById("reel-canvas-viewport") || document.getElementById("reel-editor-screen");
        if (!vp) return;
        if (!document.fullscreenElement) {
          if (vp.requestFullscreen) vp.requestFullscreen();
          else if (vp.webkitRequestFullscreen) vp.webkitRequestFullscreen();
        } else {
          if (document.exitFullscreen) document.exitFullscreen();
        }
      });
      document.getElementById("btn-transport-rewind")?.addEventListener("click", () => this.seekTo(0));
      document.getElementById("btn-transport-step-back")?.addEventListener("click", () => this.seekTo(Math.max(0, this.currentTime - 1.0)));
      document.getElementById("btn-transport-step-fwd")?.addEventListener("click", () => this.seekTo(Math.min(this.getTotalDuration(), this.currentTime + 1.0)));

      // Timeline Tools
      document.getElementById("btn-timeline-split")?.addEventListener("click", () => this.splitAtPlayhead());
      document.getElementById("btn-timeline-duplicate")?.addEventListener("click", () => this.duplicateSelected());
      document.getElementById("btn-timeline-delete")?.addEventListener("click", () => this.deleteSelected());
      document.getElementById("btn-timeline-zoom-in")?.addEventListener("click", () => this.adjustZoom(1.25));
      document.getElementById("btn-timeline-zoom-out")?.addEventListener("click", () => this.adjustZoom(0.8));

      // Canvas Direct Manipulation (Mouse & Touch)
      this.bindCanvasInteraction();

      // Timeline Scrubbing & Dragging
      this.bindTimelineInteraction();

      // Canvas Viewport Zoom / Fit
      document.getElementById("select-reel-canvas-zoom")?.addEventListener("change", (e) => {
        const val = e.target.value;
        if (!this.viewport) return;
        if (val === "fit") {
          this.viewport.style.maxHeight = "calc(100% - 46px)";
        } else if (val === "0.85") {
          this.viewport.style.maxHeight = "calc((100% - 46px) * 0.85)";
        } else if (val === "0.70") {
          this.viewport.style.maxHeight = "calc((100% - 46px) * 0.70)";
        } else if (val === "1.0") {
          this.viewport.style.maxHeight = "100%";
        }
      });

      // Keyboard shortcuts modal triggers
      const shortcutsModal = document.getElementById("reel-shortcuts-modal");
      document.getElementById("btn-reel-shortcuts-trigger")?.addEventListener("click", () => {
        shortcutsModal?.classList.remove("hidden");
      });
      document.getElementById("btn-close-shortcuts-modal")?.addEventListener("click", () => {
        shortcutsModal?.classList.add("hidden");
      });
      document.getElementById("btn-close-shortcuts-modal-footer")?.addEventListener("click", () => {
        shortcutsModal?.classList.add("hidden");
      });
      shortcutsModal?.addEventListener("click", (e) => {
        if (e.target === shortcutsModal) shortcutsModal.classList.add("hidden");
      });

      // Keyboard shortcuts
      window.addEventListener("keydown", (e) => {
        if (!this.editorScreen || this.editorScreen.classList.contains("hidden")) return;
        if (e.code === "KeyS" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); this.saveProject(true); return; }
        if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
        if (e.code === "Space") { e.preventDefault(); this.togglePlay(); }
        else if (e.code === "KeyS" && !e.metaKey && !e.ctrlKey) { e.preventDefault(); this.splitAtPlayhead(); }
        else if (e.code === "KeyD") { e.preventDefault(); this.duplicateSelected(); }
        else if (e.code === "Delete" || e.code === "Backspace") { e.preventDefault(); this.deleteSelected(); }
        else if (e.code === "KeyZ" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          if (e.shiftKey) this.redo(); else this.undo();
        }
        else if (e.code === "ArrowLeft") {
          e.preventDefault();
          const step = e.shiftKey ? 1.0 : 0.1;
          this.seekTo(Math.max(0, this.currentTime - step));
        }
        else if (e.code === "ArrowRight") {
          e.preventDefault();
          const step = e.shiftKey ? 1.0 : 0.1;
          this.seekTo(Math.min(this.getTotalDuration(), this.currentTime + step));
        }
        else if (e.code === "Home" || e.code === "Digit0") {
          e.preventDefault();
          this.seekTo(0);
        }
        else if (e.code === "End") {
          e.preventDefault();
          this.seekTo(this.getTotalDuration());
        }
        else if (e.key === "?" || (e.code === "Slash" && e.shiftKey)) {
          e.preventDefault();
          shortcutsModal?.classList.toggle("hidden");
        }
      });

      // Modals
      document.getElementById("btn-close-export-modal")?.addEventListener("click", () => {
        document.getElementById("reel-export-modal")?.classList.add("hidden");
      });
      document.getElementById("btn-cancel-import-article")?.addEventListener("click", () => {
        document.getElementById("reel-import-article-modal")?.classList.add("hidden");
      });
      document.getElementById("btn-confirm-import-article")?.addEventListener("click", () => this.executeArticleImport());
    }

    // =========================================================================
    // PROJECT LIFECYCLE & HUB
    // =========================================================================

    notify(msg, type = "info") {
      if (typeof window.showToast === "function") {
        window.showToast(msg, type);
        return;
      }
      const id = "reel-calm-toast";
      let el = document.getElementById(id);
      if (!el) {
        el = document.createElement("div");
        el.id = id;
        el.style.cssText =
          "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:99999;padding:10px 18px;border-radius:10px;background:rgba(10,25,47,0.96);border:1px solid rgba(56,189,248,0.35);color:#F8FAFC;font-size:0.84rem;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,0.45);transition:opacity 180ms ease;";
        document.body.appendChild(el);
      }
      el.textContent = msg;
      el.style.borderColor = type === "error" ? "rgba(248,113,113,0.45)" : "rgba(56,189,248,0.35)";
      el.style.opacity = "1";
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => { el.style.opacity = "0"; }, 2800);
    }

    async loadHubProjects() {
      if (!this.cardsGrid) this.bindElements();
      if (!this.cardsGrid) return;
      this.cardsGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:#94A3B8;font-size:0.86rem;">Loading Reel projects…</div>`;
      try {
        const res = await (await fetch("/api/reel/projects")).json();
        const projs = res.projects || [];
        if (projs.length === 0) {
          this.cardsGrid.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:44px 20px;background:rgba(10,25,47,0.72);border-radius:14px;border:1px solid rgba(255,255,255,0.08);">
              <img src="/assets/ilf-heart.png" alt="" style="width:36px;height:36px;opacity:0.45;margin-bottom:10px;" />
              <h3 style="font-size:1.05rem;font-weight:700;color:#FFFFFF;margin-bottom:6px;">No Reels Created Yet</h3>
              <p style="font-size:0.85rem;color:#94A3B8;max-width:420px;margin:0 auto 18px;">
                Start a fresh Reel or send any story straight from Article Suggestions.
              </p>
              <button type="button" class="btn btn-primary" onclick="window.ReelStudio.createNewProject()">Create First Reel</button>
            </div>
          `;
          return;
        }

        this.cardsGrid.innerHTML = projs.map((p) => {
          const rawThumb = p.thumbnail_url || (p.timeline?.tracks?.media?.[0]?.url) || "";
          const isImg = rawThumb && !rawThumb.toLowerCase().endsWith(".mp4");
          const dur = (p.duration_sec || 0).toFixed(1);
          const clips = p.clip_count || p.timeline?.tracks?.media?.length || 0;
          const thumbHtml = isImg
            ? `<img src="${rawThumb}" alt="${escapeHtml(p.title)}" class="reel-card-thumb" onerror="this.outerHTML='<div class=\\'article-card-no-img ilf-nordic-fallback\\' style=\\'height:100%;min-height:160px;\\'><img src=\\'/assets/ilf-heart.png\\' alt=\\'\\' class=\\'ilf-fallback-heart\\' /><small>ILoveFinland</small></div>'" />`
            : `<div class="article-card-no-img ilf-nordic-fallback" style="height:100%;min-height:160px;"><img src="/assets/ilf-heart.png" alt="" class="ilf-fallback-heart" /><small>ILoveFinland</small></div>`;
          return `
            <div class="reel-card-item" data-id="${p.id}">
              <div class="reel-card-thumb-wrap">
                ${thumbHtml}
                <span class="reel-card-badge">${p.status === 'exported' ? 'Exported' : 'Draft'}</span>
                <span class="reel-card-dur">${dur}s</span>
              </div>
              <div class="reel-card-body">
                <div class="reel-card-title" title="${escapeHtml(p.title)}">${escapeHtml(p.title)}</div>
                <div class="reel-card-meta">${clips} clips · Updated ${p.updated_at ? p.updated_at.slice(0, 10) : 'Recent'}</div>
                <div class="reel-card-actions">
                  <button type="button" class="btn btn-primary btn-sm btn-open-reel" data-id="${p.id}" style="flex:1;">
                    Edit Reel
                  </button>
                  <button type="button" class="btn btn-ghost btn-sm btn-dup-reel" data-id="${p.id}" title="Duplicate Reel" aria-label="Duplicate Reel" style="display:inline-flex;align-items:center;justify-content:center;color:#94A3B8;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                  </button>
                  <button type="button" class="btn btn-ghost btn-sm btn-del-reel" data-id="${p.id}" style="display:inline-flex;align-items:center;justify-content:center;color:#FCA5A5;" title="Delete Reel" aria-label="Delete Reel">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join("");

        // Bind card clicks
        this.cardsGrid.querySelectorAll(".btn-open-reel").forEach((b) => {
          b.addEventListener("click", (e) => { e.stopPropagation(); this.openProject(parseInt(b.dataset.id, 10)); });
        });
        this.cardsGrid.querySelectorAll(".reel-card-item").forEach((card) => {
          card.addEventListener("click", () => this.openProject(parseInt(card.dataset.id, 10)));
        });
        this.cardsGrid.querySelectorAll(".btn-dup-reel").forEach((b) => {
          b.addEventListener("click", async (e) => {
            e.stopPropagation();
            await fetch("/api/reel/project/duplicate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: parseInt(b.dataset.id, 10) }) });
            this.notify("Reel duplicated.", "success");
            await this.loadHubProjects();
          });
        });
        this.cardsGrid.querySelectorAll(".btn-del-reel").forEach((b) => {
          b.addEventListener("click", async (e) => {
            e.stopPropagation();
            if (confirm("Delete this Reel project?")) {
              await fetch("/api/reel/project/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: parseInt(b.dataset.id, 10) }) });
              this.notify("Reel deleted.", "info");
              await this.loadHubProjects();
            }
          });
        });
      } catch (err) {
        this.cardsGrid.innerHTML = `<div style="grid-column:1/-1;color:#FCA5A5;padding:20px;">Failed to load Reel projects: ${err.message}</div>`;
      }
    }

    async createNewProject(title = "New Blank Reel") {
      const btn = document.getElementById("btn-reel-hub-new");
      const origHtml = btn ? btn.innerHTML : "";
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;"><svg class="ilf-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg><span>Creating Reel…</span></span>`;
      }
      try {
        const response = await fetch("/api/reel/project/new", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title }),
        });
        const res = await response.json();
        if (!response.ok || !res.project) {
          throw new Error(res.error || `Server error (status ${response.status})`);
        }
        await this.openProject(res.project.id);
      } catch (err) {
        this.notify(`Failed to create project: ${err.message}`, "error");
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = origHtml;
        }
      }
    }

    async openProject(id) {
      this.bindElements();
      try {
        const response = await fetch(`/api/reel/project?id=${id}`);
        const res = await response.json();
        if (!response.ok || !res.project) throw new Error(res.error || `Project #${id} not found`);
        this.currentProject = res.project;
        this.undoStack = [];
        this.redoStack = [];
        this.currentTime = 0.0;
        this.selectedTrack = null;
        this.selectedId = null;

        // Switch to editor screen
        if (this.hubScreen) this.hubScreen.classList.add("hidden");
        if (this.editorScreen) this.editorScreen.classList.remove("hidden");
        try {
          history.pushState({ view: "reel-editor", projectId: id }, "", "#reel-editor");
        } catch(e) {}

        // Set title
        if (this.titleInput) this.titleInput.value = this.currentProject.title || "Untitled Reel";

        // Setup audio element
        const music = this.getAudioTrack("music");
        if (music && music.url) {
          this.audioEl.src = music.url;
        }

        // Sync Logo drawer settings with project state
        const logo = this.currentProject.timeline?.tracks?.logo || {};
        const chkLogo = document.getElementById("chk-logo-visible");
        if (chkLogo) chkLogo.checked = Boolean(logo.visible);
        const sliderLogoSize = document.getElementById("slider-logo-size");
        if (sliderLogoSize) sliderLogoSize.value = String(logo.size_px || 76);
        const valLogoSize = document.getElementById("val-logo-size");
        if (valLogoSize) valLogoSize.textContent = `${logo.size_px || 76}px`;

        // Sync Outro drawer settings with project state
        const outro = this.currentProject.timeline?.tracks?.outro || {};
        const chkOutro = document.getElementById("chk-outro-enabled");
        if (chkOutro) chkOutro.checked = Boolean(outro.enabled);
        const sliderOutro = document.getElementById("slider-outro-dur");
        if (sliderOutro) sliderOutro.value = String(outro.duration || 2.8);
        const valOutro = document.getElementById("val-outro-dur");
        if (valOutro) valOutro.textContent = `${(outro.duration || 2.8).toFixed(1)}s`;
        const inOutroTitle = document.getElementById("input-outro-title");
        if (inOutroTitle) inOutroTitle.value = outro.title || "YOUR FINLAND DISCOVERED";
        const inOutroSub = document.getElementById("input-outro-sub");
        if (inOutroSub) inOutroSub.value = outro.subtitle || "FALL IN LOVE WITH FINLAND";
        const inOutroWeb = document.getElementById("input-outro-web");
        if (inOutroWeb) inOutroWeb.value = outro.website || "ilovefinland.net";

        this.renderMediaPoolUI();
        this.renderTimeline();
        this.renderInspector();
        this.seekTo(0);
        this.startRenderLoop();
      } catch (err) {
        alert(`Failed to open project: ${err.message}`);
      }
    }

    closeEditor() {
      this.pause();
      if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
      if (this.editorScreen) this.editorScreen.classList.add("hidden");
      if (this.hubScreen) this.hubScreen.classList.remove("hidden");
      this.loadHubProjects();
      try {
        if (window.location.hash === "#reel-editor") {
          history.replaceState({ view: "reel-studio" }, "", "#reel-studio");
        }
      } catch (e) {}
    }

    async saveProject(showFeedback = false) {
      if (!this.currentProject) return;
      if (this.autosaveBadge) this.autosaveBadge.innerHTML = "<span>⏳</span> <span>Saving…</span>";
      try {
        await fetch("/api/reel/project/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: this.currentProject.id,
            title: this.titleInput?.value.trim() || this.currentProject.title,
            timeline: this.currentProject.timeline,
            status: this.currentProject.status || "draft",
          }),
        });
        if (this.autosaveBadge) this.autosaveBadge.innerHTML = "<span style='color:#10b981;'>✓</span> <span style='color:#10b981;'>Saved</span>";
        if (showFeedback) this.notify("Reel project saved.", "success");
      } catch (err) {
        if (this.autosaveBadge) this.autosaveBadge.innerHTML = "<span style='color:#ef4444;'>✕</span> <span style='color:#ef4444;'>Save Error</span>";
      }
    }

    scheduleAutosave() {
      if (this.autosaveBadge) this.autosaveBadge.innerHTML = "<span>•</span> <span>Unsaved edits</span>";
      clearTimeout(this.autosaveTimer);
      this.autosaveTimer = setTimeout(() => this.saveProject(false), 2000);
    }

    pushState() {
      if (!this.currentProject) return;
      this.undoStack.push(JSON.stringify(this.currentProject.timeline));
      if (this.undoStack.length > 25) this.undoStack.shift();
      this.redoStack = [];
      this.scheduleAutosave();
    }

    undo() {
      if (this.undoStack.length === 0) return;
      this.redoStack.push(JSON.stringify(this.currentProject.timeline));
      const prev = this.undoStack.pop();
      this.currentProject.timeline = JSON.parse(prev);
      this.renderTimeline();
      this.renderInspector();
      this.render();
      this.scheduleAutosave();
    }

    redo() {
      if (this.redoStack.length === 0) return;
      this.undoStack.push(JSON.stringify(this.currentProject.timeline));
      const next = this.redoStack.pop();
      this.currentProject.timeline = JSON.parse(next);
      this.renderTimeline();
      this.renderInspector();
      this.render();
      this.scheduleAutosave();
    }

    // =========================================================================
    // MEDIA & ASSET HANDLING
    // =========================================================================

    async handleMediaFilesUpload(files) {
      if (!this.currentProject) return;
      const pool = this.currentProject.timeline.media_pool || [];
      if (pool.length >= 10) {
        alert("Maximum 10 media files allowed per Reel.");
        return;
      }

      const progressBox = document.getElementById("reel-upload-progress-box");
      const statusText = document.getElementById("reel-upload-status-text");
      const statusPct = document.getElementById("reel-upload-status-pct");
      const progressBar = document.getElementById("reel-upload-progress-bar");

      if (progressBox) progressBox.classList.remove("hidden");

      const totalToUpload = Math.min(files.length, 10 - pool.length);
      let uploadedCount = 0;
      const newlyUploaded = [];

      for (let i = 0; i < files.length; i++) {
        if (pool.length >= 10) break;
        const file = files[i];

        // Format validation
        if (/\.heic$/i.test(file.name)) {
          alert(`"${file.name}" is an Apple HEIC file, which is not supported in web browsers. Please export as JPG or PNG and re-upload.`);
          continue;
        }

        // File size check: up to 200MB
        if (file.size > 200 * 1024 * 1024) {
          alert(`"${file.name}" is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Maximum file size is 200MB.`);
          continue;
        }

        try {
          if (statusText) statusText.textContent = `Uploading ${i + 1} of ${totalToUpload}: ${file.name}...`;
          const pct = Math.round(((i) / totalToUpload) * 100);
          if (statusPct) statusPct.textContent = `${pct}%`;
          if (progressBar) progressBar.style.width = `${pct}%`;

          const isImg = file.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|svg)$/i.test(file.name);
          const localBlobUrl = URL.createObjectURL(file);

          let finalUrl = localBlobUrl;
          let remoteDuration = null;
          try {
            // Fast direct binary streaming upload (supports files up to 200MB without base64 overhead)
            const uploadEndpoint = `/api/reel/upload-raw?filename=${encodeURIComponent(file.name)}&type=${isImg ? "image" : "video"}`;
            const resp = await fetch(uploadEndpoint, {
              method: "POST",
              headers: { "Content-Type": file.type || "application/octet-stream" },
              body: file,
            });
            if (resp.ok) {
              const res = await resp.json();
              if (res.ok && res.url) {
                finalUrl = res.url;
                if (res.duration) remoteDuration = res.duration;
              }
            }
          } catch (netErr) {
            console.warn("Upload streaming failed, falling back to instant local preview:", netErr);
          }

          const item = {
            id: `med_${pool.length + 1}_${Date.now().toString(36)}`,
            filename: file.name,
            url: finalUrl,
            type: isImg ? "image" : "video",
            duration: isImg ? 3.5 : (remoteDuration || 5.0),
          };

          if (isImg) {
            const img = new Image();
            img.onload = () => this.render();
            img.src = finalUrl;
            this.cachedImages[finalUrl] = img;
            this.cachedImages[localBlobUrl] = img;
          }

          pool.push(item);
          newlyUploaded.push(item);
          uploadedCount++;
        } catch (err) {
          alert(`Failed to upload ${file.name}: ${err.message}`);
        }
      }

      if (statusPct) statusPct.textContent = "100%";
      if (progressBar) progressBar.style.width = "100%";
      setTimeout(() => {
        if (progressBox) progressBox.classList.add("hidden");
      }, 700);

      this.currentProject.timeline.media_pool = pool;
      this.renderMediaPoolUI();

      // Auto-add newly uploaded photos/videos to the timeline sequence and jump to preview
      if (newlyUploaded.length > 0) {
        newlyUploaded.forEach((item) => this.addMediaItemToTimeline(item));
      } else {
        this.pushState();
      }
    }

    renderMediaPoolUI() {
      const container = document.getElementById("reel-media-pool-items");
      const countEl = document.getElementById("reel-media-pool-count");
      if (!container || !this.currentProject) return;
      const pool = this.currentProject.timeline.media_pool || [];
      if (countEl) countEl.textContent = pool.length;

      this.renderEndingClipsSpace();
      this.renderBrollPresets();

      container.innerHTML = pool.map((m, idx) => `
        <div class="reel-media-pool-card" data-idx="${idx}" draggable="true" data-id="${m.id}" title="Drag clip to timeline or click '+ Add to Reel'">
          ${m.type === 'video'
            ? `<video src="${m.url}#t=0.5" muted preload="metadata" style="width:100%;height:100%;object-fit:cover;pointer-events:none;"></video>`
            : `<img src="${m.url}" alt="${escapeHtml(m.filename)}" onerror="this.src='/assets/sample-clips/tesla-clean-bg.jpg'" style="width:100%;height:100%;object-fit:cover;pointer-events:none;" />`
          }
          <div class="reel-pool-card-hover">
            <button type="button" class="btn btn-sm btn-primary btn-add-pool-clip" data-idx="${idx}" style="font-size:0.7rem;padding:4px 8px;">
              + Add to Reel
            </button>
            <button type="button" class="btn btn-sm btn-ghost btn-del-pool-clip" data-idx="${idx}" style="color:#ef4444;font-size:0.7rem;padding:2px 6px;">
              ✕ Remove
            </button>
          </div>
          <span style="position:absolute;bottom:4px;left:4px;background:rgba(0,0,0,0.75);color:#fff;font-size:0.65rem;padding:2px 5px;border-radius:3px;">
            ${m.type === 'video' ? '🎬 Video' : '📷 Photo'}
          </span>
        </div>
      `).join("");

      // Click or tap media card to immediately add to timeline and display on preview
      container.querySelectorAll(".reel-media-pool-card").forEach((card) => {
        card.addEventListener("click", (e) => {
          if (e.target.closest(".btn-del-pool-clip")) return;
          const idx = parseInt(card.dataset.idx, 10);
          if (pool[idx]) this.addMediaItemToTimeline(pool[idx]);
        });
      });

      // Drag and drop from media pool
      container.querySelectorAll(".reel-media-pool-card").forEach((card) => {
        card.addEventListener("dragstart", (e) => {
          const idx = parseInt(card.dataset.idx, 10);
          e.dataTransfer.setData("application/json", JSON.stringify({ action: "add_clip", index: idx }));
        });
      });

      // Timeline drop targets
      const mediaLane = document.getElementById("lane-media");
      const tracksViewport = document.getElementById("reel-tracks-viewport");
      [mediaLane, tracksViewport].forEach((target) => {
        if (!target || target._hasReelDrop) return;
        target._hasReelDrop = true;
        target.addEventListener("dragover", (e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        });
        target.addEventListener("drop", (e) => {
          e.preventDefault();
          try {
            const raw = e.dataTransfer.getData("application/json");
            if (!raw) return;
            const data = JSON.parse(raw);
            if (data && data.action === "add_clip" && typeof data.index === "number") {
              const item = this.currentProject.timeline.media_pool[data.index];
              if (item) this.addMediaItemToTimeline(item);
            }
          } catch (_) {}
        });
      });

      container.querySelectorAll(".btn-add-pool-clip").forEach((b) => {
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          this.addMediaItemToTimeline(pool[parseInt(b.dataset.idx, 10)]);
        });
      });
      container.querySelectorAll(".btn-del-pool-clip").forEach((b) => {
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          pool.splice(parseInt(b.dataset.idx, 10), 1);
          this.renderMediaPoolUI();
          this.pushState();
        });
      });
    }

    addAllMediaToTimeline() {
      if (!this.currentProject) return;
      const pool = this.currentProject.timeline.media_pool || [];
      const mediaClips = this.currentProject.timeline.tracks.media;
      let tCursor = mediaClips.length > 0 ? mediaClips[mediaClips.length - 1].end_sec : 0.0;

      for (const m of pool) {
        const dur = m.duration || 3.5;
        mediaClips.push({
          id: `clip_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 4)}`,
          media_id: m.id,
          filename: m.filename,
          url: m.url,
          type: m.type,
          start_sec: round1(tCursor),
          end_sec: round1(tCursor + dur),
          duration: round1(dur),
          src_in: 0.0,
          src_out: round1(dur),
          fit_mode: "cover",
          speed: 1.0,
          volume: 1.0,
          transition_in: mediaClips.length > 0 ? "dissolve" : "none",
          transition_duration: 0.4,
          rotation: 0,
        });
        tCursor += dur;
      }

      this.recalculateTotalDuration();
      this.pushState();
      this.renderTimeline();
      this.render();
    }

    addMediaItemToTimeline(m) {
      if (!this.currentProject || !m) return;
      const mediaClips = this.currentProject.timeline.tracks.media;
      const tCursor = mediaClips.length > 0 ? mediaClips[mediaClips.length - 1].end_sec : 0.0;
      const dur = m.duration || 3.5;

      const newClip = {
        id: `clip_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 4)}`,
        media_id: m.id,
        filename: m.filename,
        url: m.url,
        type: m.type,
        start_sec: round1(tCursor),
        end_sec: round1(tCursor + dur),
        duration: round1(dur),
        src_in: 0.0,
        src_out: round1(dur),
        fit_mode: "cover",
        speed: 1.0,
        volume: 1.0,
        transition_in: mediaClips.length > 0 ? "dissolve" : "none",
        transition_duration: 0.4,
        rotation: 0,
      };
      mediaClips.push(newClip);

      this.selectedTrack = "media";
      this.selectedId = newClip.id;
      this.recalculateTotalDuration();
      // Seek past any transition so the photo is 100% visible immediately on the preview canvas
      const targetSeek = round2(tCursor + Math.min(0.5, dur / 2));
      this.seekTo(targetSeek);
      this.pushState();
      this.renderTimeline();
      this.renderInspector();
      this.render();
      this.scheduleAutosave();
    }

    // ========================================================
    // SAVED ENDING CLIPS LIBRARY (User adds to media track)
    // ========================================================
    getSavedEndingClips() {
      const builtins = [
        {
          id: "ending_brand",
          name: "Your Finland Discovered",
          desc: "Brand Standard • Logo + Subtitle",
          filename: "your_finland_discovered.png",
          url: "/assets/ending_clips/your_finland_discovered.png",
          duration: 3.0,
          type: "image",
          badge: "Brand Standard"
        },
        {
          id: "ending_social",
          name: "Follow @ilovefinland.fi",
          desc: "Social Growth • Instagram & TikTok",
          filename: "follow_ilovefinland.png",
          url: "/assets/ending_clips/follow_ilovefinland.png",
          duration: 3.0,
          type: "image",
          badge: "Social"
        },
        {
          id: "ending_guide",
          name: "Read The Full Guide",
          desc: "Web Traffic • ilovefinland.net",
          filename: "read_the_guide.png",
          url: "/assets/ending_clips/read_the_guide.png",
          duration: 3.0,
          type: "image",
          badge: "Website"
        }
      ];

      try {
        const custom = JSON.parse(localStorage.getItem("ilf_user_saved_ending_clips") || "[]");
        return [...builtins, ...custom];
      } catch (e) {
        return builtins;
      }
    }

    renderEndingClipsSpace() {
      const container = document.getElementById("reel-ending-clips-grid");
      const countEl = document.getElementById("reel-ending-clips-count");
      if (!container) return;

      const clips = this.getSavedEndingClips();
      if (countEl) countEl.textContent = clips.length;

      container.innerHTML = clips.map((c, idx) => `
        <div class="reel-ending-clip-card" data-idx="${idx}" style="background:#0f172a;border:1px solid #334155;border-radius:8px;padding:8px 10px;display:flex;align-items:center;gap:12px;transition:all 0.15s ease;">
          <div style="width:40px;height:68px;border-radius:4px;overflow:hidden;background:#000;flex-shrink:0;box-shadow:0 2px 6px rgba(0,0,0,0.5);">
            <img src="${c.url}" alt="${escapeHtml(c.name)}" style="width:100%;height:100%;object-fit:cover;" />
          </div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;">
              <span style="font-weight:750;font-size:0.78rem;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${escapeHtml(c.name)}
              </span>
              <span style="font-size:0.6rem;background:rgba(56,189,248,0.15);border:1px solid rgba(56,189,248,0.3);color:#38bdf8;padding:1px 4px;border-radius:3px;">
                ${escapeHtml(c.badge || "Ending")}
              </span>
            </div>
            <div style="font-size:0.68rem;color:#94a3b8;margin-bottom:6px;line-height:1.2;">
              ${escapeHtml(c.desc || "Branded Ending Card")}
            </div>
            <button type="button" class="btn btn-sm btn-primary btn-add-ending-to-media" data-idx="${idx}" style="font-size:0.68rem;padding:3px 10px;display:inline-flex;align-items:center;gap:4px;">
              <span>+ Add to End</span>
            </button>
          </div>
        </div>
      `).join("");

      container.querySelectorAll(".btn-add-ending-to-media").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const idx = parseInt(btn.dataset.idx, 10);
          if (clips[idx]) this.addEndingClipToTimeline(clips[idx]);
        });
      });
    }

    addEndingClipToTimeline(endingItem) {
      if (!this.currentProject) return;
      const mediaClips = this.currentProject.timeline.tracks.media || [];
      const lastEnd = mediaClips.length > 0 ? mediaClips[mediaClips.length - 1].end_sec : 0.0;
      const dur = endingItem.duration || 3.0;

      const newClip = {
        id: "media_ending_" + Date.now(),
        filename: endingItem.name || "Ending Clip",
        url: endingItem.url,
        type: "image",
        start_sec: round1(lastEnd),
        end_sec: round1(lastEnd + dur),
        duration: dur,
        fit_mode: "cover",
        filter: "none",
        transition_in: mediaClips.length > 0 ? "fade" : "none",
        transition_duration: 0.5,
        is_ending_clip: true
      };

      mediaClips.push(newClip);
      this.currentProject.timeline.tracks.media = mediaClips;

      // Make sure auto outro is disabled so it doesn't double-render
      if (this.currentProject.timeline.tracks.outro) {
        this.currentProject.timeline.tracks.outro.enabled = false;
      }

      this.recalculateTotalDuration();
      this.pushState();
      this.renderTimeline();
      this.renderInspector();
      this.seekTo(lastEnd);
      this.render();
      this.scheduleAutosave();
    }

    renderBrollPresets() {
      const container = document.getElementById("reel-broll-presets-grid");
      if (!container) return;

      const presets = [
        {
          title: "Lapland Winter Snow",
          url: "/assets/sample-clips/clip-2-winter-lapland.mp4",
          thumb: "/assets/sample-clips/clip-2-winter-thumb.png",
          type: "video",
          duration: 4.0
        },
        {
          title: "Helsinki Green Tram",
          url: "/assets/sample-clips/clip-1-helsinki-tram.mp4",
          thumb: "/assets/sample-clips/clip-1-tram-thumb.jpg",
          type: "video",
          duration: 4.0
        },
        {
          title: "Winter Tyres Reel",
          url: "/assets/sample-clips/winter-tyres-reel-1080x1920.mp4",
          thumb: "/assets/sample-clips/tesla-clean-bg.jpg",
          type: "video",
          duration: 4.5
        },
        {
          title: "Tesla Nordic Drive",
          url: "/assets/sample-clips/tesla-reel.mp4",
          thumb: "/assets/sample-clips/tesla-cover.jpg",
          type: "video",
          duration: 4.0
        }
      ];

      container.innerHTML = presets.map((p, idx) => `
        <div class="reel-broll-card" data-idx="${idx}" title="Click to append '${escapeHtml(p.title)}' to your timeline">
          <img src="${p.thumb}" class="reel-broll-card-bg" alt="${escapeHtml(p.title)}" />
          <div class="reel-broll-card-overlay"></div>
          <div class="reel-broll-card-title">${escapeHtml(p.title)}</div>
          <div class="reel-broll-card-action">+ Add to Reel</div>
        </div>
      `).join("");

      container.querySelectorAll(".reel-broll-card").forEach((card) => {
        card.addEventListener("click", () => {
          const p = presets[parseInt(card.dataset.idx, 10)];
          if (!p || !this.currentProject) return;
          const mediaItem = {
            id: `broll_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 4)}`,
            filename: p.title,
            url: p.url,
            type: p.type,
            duration: p.duration
          };
          if (!this.currentProject.timeline.media_pool) this.currentProject.timeline.media_pool = [];
          this.currentProject.timeline.media_pool.push(mediaItem);
          this.renderMediaPoolUI();
          this.addMediaItemToTimeline(mediaItem);
        });
      });
    }



    // =========================================================================
    // TEXT OVERLAYS & PRESETS
    // =========================================================================

    addTextBox(text = "NEW TEXT OVERLAY", type = "brand_stack", yPct = null, opts = {}) {
      if (!this.currentProject) return;
      const textLayers = this.currentProject.timeline.tracks.text;
      const totalDur = this.getTotalDuration();
      const dur = opts.duration || Math.min(3.5, Math.max(2.0, totalDur - this.currentTime));
      const st = round1(this.currentTime);
      const en = round1(st + Math.max(1.8, dur));

      const isBrand = type === "brand_stack" || opts.isBrandStack;
      const yVal = yPct != null ? yPct : (isBrand ? 68.0 : 50.0);

      const newText = {
        id: `txt_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 4)}`,
        type: isBrand ? "brand_stack" : type,
        badge: opts.badge ?? (isBrand ? "FINLAND" : ""),
        line1: opts.line1 ?? (isBrand ? (text !== "NEW TEXT OVERLAY" ? text : "IS FINLAND") : text),
        line1_color: opts.line1_color || opts.color || "#FFFFFF",
        line2: opts.line2 ?? (isBrand ? (opts.line2 || "RUSSIA'S NEXT") : ""),
        line2_color: opts.line2_color || "#FFFFFF",
        line3: opts.line3 ?? (isBrand ? (opts.line3 || "SABOTAGE TARGET?") : ""),
        line3_color: opts.line3_color || "#38BDF8",
        subtitle: opts.subtitle || "",
        subtitle_color: opts.subtitle_color || "#E2E8F0",
        bg_dim: opts.bg_dim !== false,
        align: opts.align || "left",
        text: text,
        start_sec: st,
        end_sec: en,
        x_pct: 50.0,
        y_pct: yVal,
        font_family: opts.fontFamily || "Inter",
        font_size: opts.fontSize || 34,
        font_weight: opts.fontWeight || "800",
        font_style: "normal",
        text_align: opts.align || "left",
        color: opts.color || "#FFFFFF",
        outline_color: "#0A192F",
        outline_width: opts.outlineWidth || 3,
        bg_color: opts.bgColor || "transparent",
        bg_padding: opts.bgPadding || 10,
        bg_radius: 6,
        shadow: true,
        animation: "fade",
        opacity: 1.0,
        rotation: 0,
      };

      textLayers.push(newText);
      this.selectedTrack = "text";
      this.selectedId = newText.id;
      this.pushState();
      this.renderTimeline();
      this.renderInspector();
      this.render();
    }

    addTextPreset(preset) {
      if (!this.currentProject) return;
      const t = round1(this.currentTime);
      const textLayers = this.currentProject.timeline.tracks.text || [];
      const activeAtT = textLayers.filter((l) => t >= l.start_sec && t <= l.end_sec);
      
      // If there are already 2 or more active texts at current time, insert after them or separate
      let st = t;
      if (activeAtT.length >= 2) {
        st = Math.max(...activeAtT.map(l => l.end_sec));
        if (st >= this.getTotalDuration() - 1.5) st = 0.0;
      }

      if (preset === "headline_sub") {
        this.currentTime = st;
        this.addTextBox("DISCOVER FINLAND'S MAGIC", "title", 48.0, { fontSize: 38, duration: 3.5 });
        this.addTextBox("EXPERIENCE AUTHENTIC NORDIC LIFE", "subtitle", 32.0, { fontSize: 20, color: "#38BDF8", duration: 3.5 });
      } else if (preset === "scenic_callout") {
        this.currentTime = st;
        this.addTextBox("📍 ROVANIEMI, LAPLAND", "callout", 24.0, { fontSize: 22, color: "#38BDF8", duration: 3.0 });
      } else if (preset === "breaking_news") {
        this.currentTime = st;
        this.addTextBox("🚨 BREAKING UPDATE", "title", 48.0, { fontSize: 36, color: "#EF4444", duration: 3.5 });
      }
    }

    // =========================================================================
    // AUDIO ENGINE
    // =========================================================================

    getAudioTrack(type = "music") {
      if (!this.currentProject) return null;
      return (this.currentProject.timeline.tracks.audio || []).find((a) => a.type === type);
    }

    setAudioTrack(type = "voiceover", url, filename = "Audio Track") {
      if (!this.currentProject) return;
      if (!this.currentProject.timeline.tracks.audio) {
        this.currentProject.timeline.tracks.audio = [];
      }
      let aud = this.getAudioTrack(type);
      if (!aud) {
        aud = {
          id: `aud_${type}_${Date.now().toString(36)}`,
          type: type,
          filename: filename,
          url: url,
          start_sec: 0,
          duration: this.getTotalDuration(),
          volume: 1.0,
          fade_in: 0.2,
          fade_out: 0.5
        };
        this.currentProject.timeline.tracks.audio.push(aud);
      } else {
        aud.url = url;
        aud.filename = filename;
      }
      this.pushState();
      this.renderTimeline();
    }

    onMusicSelectChange(val) {
      if (!this.currentProject) return;
      let music = this.getAudioTrack("music");
      if (!music) {
        music = { id: "aud_music_1", type: "music", filename: "Music", url: "", start_sec: 0, duration: this.getTotalDuration(), volume: 0.75, fade_in: 0.5, fade_out: 1.0 };
        this.currentProject.timeline.tracks.audio.push(music);
      }

      if (val === "none") {
        music.url = "";
        this.audioEl.pause();
      } else if (val === "custom") {
        document.getElementById("reel-custom-audio-input")?.click();
      } else {
        music.url = val;
        this.audioEl.src = val;
      }
      this.pushState();
    }

    setLogoPositionPreset(preset) {
      if (!this.currentProject) return;
      const logo = this.currentProject.timeline.tracks.logo;
      if (preset === "top_center") { logo.x_pct = 50.0; logo.y_pct = 18.0; }
      else if (preset === "top_left") { logo.x_pct = 15.0; logo.y_pct = 18.0; }
      else if (preset === "bottom_center") { logo.x_pct = 50.0; logo.y_pct = 82.0; }
      else if (preset === "safe_header") { logo.x_pct = 50.0; logo.y_pct = 22.0; }
      this.pushState();
      this.render();
    }

    // =========================================================================
    // TIMELINE SCRIPTING & VIRTUAL SLICING
    // =========================================================================

    splitAtPlayhead() {
      if (!this.currentProject) return;
      const t = round1(this.currentTime);

      if (this.selectedTrack === "media" && this.selectedId) {
        const clips = this.currentProject.timeline.tracks.media;
        const idx = clips.findIndex((c) => c.id === this.selectedId);
        if (idx !== -1) {
          const c = clips[idx];
          if (t > c.start_sec + 0.3 && t < c.end_sec - 0.3) {
            const firstEnd = t;
            const secondStart = t;
            const secondEnd = c.end_sec;
            const dur1 = round1(firstEnd - c.start_sec);
            const dur2 = round1(secondEnd - secondStart);

            const c1 = { ...c, end_sec: firstEnd, duration: dur1, src_out: round1(c.src_in + dur1) };
            const c2 = {
              ...c,
              id: `clip_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 4)}`,
              start_sec: secondStart,
              end_sec: secondEnd,
              duration: dur2,
              src_in: round1(c.src_in + dur1),
              src_out: c.src_out,
            };

            clips.splice(idx, 1, c1, c2);
            this.selectedId = c2.id;
            this.pushState();
            this.renderTimeline();
            this.render();
          }
        }
      } else if (this.selectedTrack === "text" && this.selectedId) {
        const texts = this.currentProject.timeline.tracks.text;
        const idx = texts.findIndex((x) => x.id === this.selectedId);
        if (idx !== -1) {
          const item = texts[idx];
          if (t > item.start_sec + 0.3 && t < item.end_sec - 0.3) {
            const item1 = { ...item, end_sec: t };
            const item2 = {
              ...item,
              id: `txt_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 4)}`,
              start_sec: t,
            };
            texts.splice(idx, 1, item1, item2);
            this.selectedId = item2.id;
            this.pushState();
            this.renderTimeline();
            this.render();
          }
        }
      }
    }

    duplicateSelected() {
      if (!this.currentProject) return;
      if (this.selectedTrack === "media" && this.selectedId) {
        const clips = this.currentProject.timeline.tracks.media;
        const idx = clips.findIndex((c) => c.id === this.selectedId);
        if (idx !== -1) {
          const c = clips[idx];
          const cloned = {
            ...c,
            id: `clip_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 4)}`,
            start_sec: c.end_sec,
            end_sec: round1(c.end_sec + c.duration),
          };
          // Shift subsequent clips
          for (let i = idx + 1; i < clips.length; i++) {
            clips[i].start_sec = round1(clips[i].start_sec + c.duration);
            clips[i].end_sec = round1(clips[i].end_sec + c.duration);
          }
          clips.splice(idx + 1, 0, cloned);
          this.recalculateTotalDuration();
          this.selectedId = cloned.id;
          this.pushState();
          this.renderTimeline();
          this.render();
        }
      } else if (this.selectedTrack === "text" && this.selectedId) {
        const texts = this.currentProject.timeline.tracks.text;
        const item = texts.find((x) => x.id === this.selectedId);
        if (item) {
          const dur = item.end_sec - item.start_sec;
          const cloned = {
            ...item,
            id: `txt_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 4)}`,
            start_sec: item.end_sec,
            end_sec: round1(item.end_sec + dur),
            y_pct: Math.min(85, item.y_pct + 5),
          };
          texts.push(cloned);
          this.selectedId = cloned.id;
          this.pushState();
          this.renderTimeline();
          this.renderInspector();
          this.render();
        }
      }
    }

    deleteSelected() {
      if (!this.currentProject) return;
      if (this.selectedTrack === "media" && this.selectedId) {
        const clips = this.currentProject.timeline.tracks.media;
        const idx = clips.findIndex((c) => c.id === this.selectedId);
        if (idx !== -1) {
          const deletedDur = clips[idx].duration;
          clips.splice(idx, 1);
          // Shift forward
          for (let i = idx; i < clips.length; i++) {
            clips[i].start_sec = round1(clips[i].start_sec - deletedDur);
            clips[i].end_sec = round1(clips[i].end_sec - deletedDur);
          }
          this.selectedId = null;
          this.recalculateTotalDuration();
          this.pushState();
          this.renderTimeline();
          this.renderInspector();
          this.render();
        }
      } else if (this.selectedTrack === "text" && this.selectedId) {
        const texts = this.currentProject.timeline.tracks.text;
        const idx = texts.findIndex((x) => x.id === this.selectedId);
        if (idx !== -1) {
          texts.splice(idx, 1);
          this.selectedId = null;
          this.pushState();
          this.renderTimeline();
          this.renderInspector();
          this.render();
        }
      }
    }

    recalculateTotalDuration() {
      if (!this.currentProject) return;
      const mediaClips = this.currentProject.timeline.tracks.media;
      let total = 0.0;
      if (mediaClips.length > 0) {
        total = mediaClips[mediaClips.length - 1].end_sec;
      }
      if (this.currentProject.timeline.tracks.outro?.enabled) {
        total += (this.currentProject.timeline.tracks.outro.duration || 2.8);
      }
      this.currentProject.timeline.duration_sec = round1(Math.max(total, 5.0));
      if (this.timecodeTotal) this.timecodeTotal.textContent = formatSec(this.currentProject.timeline.duration_sec);
    }

    getTotalDuration() {
      return this.currentProject?.timeline?.duration_sec || 10.0;
    }

    adjustZoom(factor) {
      this.zoomPxPerSec = Math.max(15, Math.min(120, this.zoomPxPerSec * factor));
      this.renderTimeline();
    }

    // =========================================================================
    // MOBILE BOTTOM SHEET DRAWER & INSPECTOR (< 900px)
    // =========================================================================

    openMobileDrawer(drawerName) {
      if (drawerName === "edit") {
        const mediaClips = this.currentProject?.timeline?.tracks?.media || [];
        if (!this.selectedId && mediaClips.length > 0) {
          this.selectedTrack = "media";
          this.selectedId = mediaClips[0].id;
          this.renderTimeline();
          this.renderInspector();
        }
        this.openMobileInspector();
        return;
      }

      const leftDrawer = document.getElementById("reel-left-drawer");
      const backdrop = document.getElementById("reel-mobile-backdrop");
      const titleEl = document.getElementById("mobile-drawer-title");

      const titles = {
        media: "📁 Media Pool (Photos & Videos)",
        effects: "⭐ Visual Effects & Filters",
        text: "🔤 Add Text Overlays",
        audio: "🎵 Background Music & Audio",
        logo: "❤️ ILoveFinland Logo",
        outro: "🎬 Closing Outro Card",
        ai: "✨ AI Hooks & Captions",
      };

      if (titleEl && titles[drawerName]) titleEl.textContent = titles[drawerName];

      // Switch active tab
      document.querySelectorAll(".reel-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.drawer === drawerName));
      document.querySelectorAll(".drawer-panel").forEach((p) => p.classList.add("hidden"));
      const panel = document.getElementById(`drawer-panel-${drawerName}`);
      if (panel) panel.classList.remove("hidden");

      // Slide up sheet
      leftDrawer?.classList.add("mobile-sheet-open");
      backdrop?.classList.add("active");

      // Close inspector if open
      document.getElementById("reel-inspector-panel")?.classList.remove("mobile-sheet-open");
    }

    closeMobileSheets() {
      document.getElementById("reel-left-drawer")?.classList.remove("mobile-sheet-open");
      document.getElementById("reel-inspector-panel")?.classList.remove("mobile-sheet-open");
      document.getElementById("reel-mobile-backdrop")?.classList.remove("active");
      document.querySelectorAll(".reel-mobile-dock-btn").forEach((b) => b.classList.remove("active"));
    }

    openMobileInspector() {
      if (window.innerWidth <= 580) {
        document.getElementById("reel-left-drawer")?.classList.remove("mobile-sheet-open");
        document.getElementById("reel-inspector-panel")?.classList.add("mobile-sheet-open");
        document.getElementById("reel-mobile-backdrop")?.classList.add("active");
      }
    }

    bindTimelineResizer() {
      const resizer = document.getElementById("reel-timeline-resizer");
      const timeline = document.querySelector(".reel-bottom-timeline");
      if (!resizer || !timeline) return;

      let startY = 0;
      let startH = 0;

      const onMove = (e) => {
        const clientY = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
        if (!clientY) return;
        const delta = startY - clientY;
        const newH = Math.max(180, Math.min(480, startH + delta));
        timeline.style.height = `${newH}px`;
        this.render();
      };

      const onUp = () => {
        resizer.classList.remove("is-resizing");
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("touchmove", onMove);
        window.removeEventListener("touchend", onUp);
      };

      const onDown = (e) => {
        startY = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
        startH = timeline.offsetHeight;
        resizer.classList.add("is-resizing");
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("touchmove", onMove, { passive: false });
        window.addEventListener("touchend", onUp);
      };

      resizer.addEventListener("pointerdown", onDown);
      resizer.addEventListener("touchstart", onDown, { passive: false });
    }

    // =========================================================================
    // DIRECT CANVAS INTERACTION (DRAG & RESIZE TEXT / LOGO)
    // =========================================================================

    bindCanvasInteraction() {
      if (!this.canvas) return;

      const getCanvasPoint = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : (e.changedTouches ? e.changedTouches[0].clientX : e.clientX);
        const clientY = e.touches && e.touches.length > 0 ? e.touches[0].clientY : (e.changedTouches ? e.changedTouches[0].clientY : e.clientY);
        const xCanvas = ((clientX - rect.left) / rect.width) * CANVAS_W;
        const yCanvas = ((clientY - rect.top) / rect.height) * CANVAS_H;
        return { xCanvas, yCanvas, xPct: (xCanvas / CANVAS_W) * 100.0, yPct: (yCanvas / CANVAS_H) * 100.0 };
      };

      const onPointerDown = (e) => {
        if (!this.currentProject) return;
        const { xCanvas, yCanvas, xPct, yPct } = getCanvasPoint(e);
        const t = this.currentTime;

        // Check if currently selected text layer was clicked on its handles
        if (this.selectedTrack === "text" && this.selectedId) {
          const selTxt = (this.currentProject.timeline.tracks.text || []).find((x) => x.id === this.selectedId);
          if (selTxt && selTxt._bounds) {
            const b = selTxt._bounds;
            const dx = xCanvas - b.cx;
            const dy = yCanvas - b.cy;
            const localX = dx * Math.cos(-b.rotRad) - dy * Math.sin(-b.rotRad);
            const localY = dx * Math.sin(-b.rotRad) + dy * Math.cos(-b.rotRad);

            // 1. Check Rotation Handle Knob
            const knobX = b.selX + b.selW / 2;
            const knobY = b.selY - 44;
            if (Math.hypot(localX - knobX, localY - knobY) < 32) {
              this.canvasDrag = {
                mode: "rotate",
                target: selTxt,
                origRot: selTxt.rotation_deg || 0,
                startCanvasX: xCanvas,
                startCanvasY: yCanvas,
                centerX: b.cx,
                centerY: b.cy
              };
              return;
            }

            // 2. Check Corner Resize Handles
            const corners = [
              [b.selX, b.selY],
              [b.selX + b.selW, b.selY],
              [b.selX, b.selY + b.selH],
              [b.selX + b.selW, b.selY + b.selH]
            ];
            for (let c = 0; c < corners.length; c++) {
              if (Math.hypot(localX - corners[c][0], localY - corners[c][1]) < 28) {
                const startDist = Math.hypot(dx, dy);
                this.canvasDrag = {
                  mode: "resize",
                  target: selTxt,
                  origFontSize: selTxt.font_size || 40,
                  startDist: Math.max(20, startDist),
                  centerX: b.cx,
                  centerY: b.cy
                };
                return;
              }
            }

            // 3. Check Inside Bounding Box (Move)
            if (localX >= b.selX - 10 && localX <= b.selX + b.selW + 10 &&
                localY >= b.selY - 10 && localY <= b.selY + b.selH + 10) {
              this.canvasDrag = {
                mode: "move",
                target: selTxt,
                origXPct: selTxt.x_pct,
                origYPct: selTxt.y_pct,
                startXPct: xPct,
                startYPct: yPct
              };
              return;
            }
          }
        }

        // Check if clicking Logo
        const logo = this.currentProject.timeline.tracks.logo;
        if (logo && logo.visible) {
          const logoX = (logo.x_pct / 100.0) * CANVAS_W;
          const logoY = (logo.y_pct / 100.0) * CANVAS_H;
          const logoSize = (logo.size_px || 76) * 2;
          const distLogo = Math.hypot(xCanvas - logoX, yCanvas - logoY);

          if (this.selectedTrack === "logo" && distLogo < (logoSize / 2 + 30)) {
            const cornerDist = Math.hypot(Math.abs(xCanvas - logoX) - logoSize / 2, Math.abs(yCanvas - logoY) - logoSize / 2);
            if (cornerDist < 30) {
              this.canvasDrag = {
                mode: "resize_logo",
                target: logo,
                origSize: logo.size_px || 76,
                startDist: distLogo,
                centerX: logoX,
                centerY: logoY
              };
              return;
            }
          }

          if (distLogo < logoSize / 2 + 10) {
            this.selectedTrack = "logo";
            this.selectedId = "logo";
            this.canvasDrag = {
              mode: "move",
              target: logo,
              origXPct: logo.x_pct,
              origYPct: logo.y_pct,
              startXPct: xPct,
              startYPct: yPct
            };
            this.renderTimeline();
            this.renderInspector();
            this.openMobileInspector();
            this.render();
            return;
          }
        }

        // Check if clicking another visible text layer
        const textLayers = (this.currentProject.timeline.tracks.text || []).filter(
          (txt) => t >= txt.start_sec && t <= txt.end_sec
        );
        for (let i = textLayers.length - 1; i >= 0; i--) {
          const txt = textLayers[i];
          const tx = (txt.x_pct / 100.0) * CANVAS_W;
          const ty = (txt.y_pct / 100.0) * CANVAS_H;
          if (Math.hypot(xCanvas - tx, yCanvas - ty) < 90) {
            this.selectedTrack = "text";
            this.selectedId = txt.id;
            this.canvasDrag = {
              mode: "move",
              target: txt,
              origXPct: txt.x_pct,
              origYPct: txt.y_pct,
              startXPct: xPct,
              startYPct: yPct
            };
            this.renderTimeline();
            this.renderInspector();
            this.openMobileInspector();
            this.render();
            return;
          }
        }

        // Clicked background: deselect
        this.selectedTrack = null;
        this.selectedId = null;
        this.renderTimeline();
        this.renderInspector();
        this.render();
      };

      const onPointerMove = (e) => {
        if (!this.canvasDrag) return;
        if (e.cancelable) e.preventDefault();
        const { xCanvas, yCanvas, xPct, yPct } = getCanvasPoint(e);

        if (this.canvasDrag.mode === "move") {
          const dx = xPct - this.canvasDrag.startXPct;
          const dy = yPct - this.canvasDrag.startYPct;
          let newX = this.canvasDrag.origXPct + dx;
          let newY = this.canvasDrag.origYPct + dy;

          // Alignment Guides Snapping
          if (Math.abs(newX - 50.0) < 2.5) {
            newX = 50.0;
            this.showGuideX = true;
          } else {
            this.showGuideX = false;
          }

          if (Math.abs(newY - 50.0) < 2.0) {
            newY = 50.0;
            this.showGuideY = true;
          } else {
            this.showGuideY = false;
          }

          this.canvasDrag.target.x_pct = Math.max(5, Math.min(95, round1(newX)));
          this.canvasDrag.target.y_pct = Math.max(5, Math.min(95, round1(newY)));
          this.render();
        } else if (this.canvasDrag.mode === "resize") {
          const curDist = Math.hypot(xCanvas - this.canvasDrag.centerX, yCanvas - this.canvasDrag.centerY);
          const ratio = curDist / this.canvasDrag.startDist;
          const newSize = Math.max(16, Math.min(120, Math.round(this.canvasDrag.origFontSize * ratio)));
          this.canvasDrag.target.font_size = newSize;
          const slider = document.getElementById("prop-slider-fontsize");
          if (slider) slider.value = newSize;
          const label = document.getElementById("prop-val-fontsize");
          if (label) label.textContent = `${newSize}px`;
          this.render();
        } else if (this.canvasDrag.mode === "rotate") {
          const dx = xCanvas - this.canvasDrag.centerX;
          const dy = yCanvas - this.canvasDrag.centerY;
          let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
          [-180, -90, 0, 90, 180, 270, 360].forEach((snap) => {
            if (Math.abs(angle - snap) < 4.0) angle = snap;
          });
          const normalized = Math.round(((angle % 360) + 360) % 360);
          const degFinal = normalized > 180 ? normalized - 360 : normalized;
          this.canvasDrag.target.rotation_deg = degFinal;
          const rotSlider = document.getElementById("prop-slider-rotation");
          if (rotSlider) rotSlider.value = degFinal;
          const rotLabel = document.getElementById("prop-val-rotation");
          if (rotLabel) rotLabel.textContent = `${degFinal}°`;
          this.render();
        } else if (this.canvasDrag.mode === "resize_logo") {
          const curDist = Math.hypot(xCanvas - this.canvasDrag.centerX, yCanvas - this.canvasDrag.centerY);
          const ratio = curDist / Math.max(20, this.canvasDrag.startDist);
          const newSize = Math.max(30, Math.min(220, Math.round(this.canvasDrag.origSize * ratio)));
          this.canvasDrag.target.size_px = newSize;
          const slider = document.getElementById("prop-slider-logosize");
          if (slider) slider.value = newSize;
          const label = document.getElementById("prop-val-logosize");
          if (label) label.textContent = `${newSize}px`;
          this.render();
        }
      };

      const onPointerUp = () => {
        if (this.canvasDrag) {
          this.canvasDrag = null;
          this.showGuideX = false;
          this.showGuideY = false;
          this.pushState();
          this.render();
        }
      };

      this.canvas.addEventListener("mousedown", onPointerDown);
      window.addEventListener("mousemove", onPointerMove);
      window.addEventListener("mouseup", onPointerUp);

      this.canvas.addEventListener("touchstart", onPointerDown, { passive: false });
      window.addEventListener("touchmove", onPointerMove, { passive: false });
      window.addEventListener("touchend", onPointerUp);
      window.addEventListener("touchcancel", onPointerUp);
    }

    bindTrimHandle(handleEl, targetType, targetObj, isLeft, blockEl) {
      if (!handleEl || !blockEl) return;

      handleEl.addEventListener("click", (e) => {
        e.stopPropagation();
      });

      const onStart = (e) => {
        e.stopPropagation();
        if (e.cancelable) e.preventDefault();
        const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : (e.changedTouches ? e.changedTouches[0].clientX : e.clientX);
        const startX = clientX;

        const origStart = targetObj.start_sec || 0;
        const origEnd = targetObj.end_sec || (origStart + (targetObj.duration || 5));
        const origDur = targetObj.duration || (origEnd - origStart);

        // Snapshot subsequent clips for media right-edge trim to avoid cumulative drift
        const clips = (targetType === "media" && !isLeft) ? (this.currentProject.timeline.tracks.media || []) : [];
        const idx = clips.indexOf(targetObj);
        const subSnapshots = [];
        if (idx !== -1) {
          for (let i = idx + 1; i < clips.length; i++) {
            subSnapshots.push({ clip: clips[i], origStart: clips[i].start_sec, origEnd: clips[i].end_sec });
          }
        }

        blockEl.classList.add("is-trimming");

        const onMove = (me) => {
          if (me.cancelable) me.preventDefault();
          const curX = me.touches && me.touches.length > 0 ? me.touches[0].clientX : (me.changedTouches ? me.changedTouches[0].clientX : me.clientX);
          const deltaSec = (curX - startX) / this.zoomPxPerSec;

          if (targetType === "media") {
            if (!isLeft) {
              const newDur = Math.max(0.5, Math.min(60.0, round2(origDur + deltaSec)));
              targetObj.duration = newDur;
              targetObj.end_sec = round2(targetObj.start_sec + newDur);
              targetObj.src_out = round2((targetObj.src_in || 0) + newDur);
              blockEl.style.width = `${newDur * this.zoomPxPerSec}px`;

              // Shift subsequent clips visually using fixed snapshot deltas
              const diff = newDur - origDur;
              for (const sub of subSnapshots) {
                sub.clip.start_sec = round2(sub.origStart + diff);
                sub.clip.end_sec = round2(sub.origEnd + diff);
                const nextBlock = this.laneMedia.querySelector(`.reel-clip-block[data-id="${sub.clip.id}"]`);
                if (nextBlock) nextBlock.style.left = `${sub.clip.start_sec * this.zoomPxPerSec}px`;
              }

              // Live update inspector inputs if currently visible
              const durSlider = document.getElementById("prop-slider-photodur");
              if (durSlider) durSlider.value = newDur;
              const durText = document.getElementById("prop-val-photodur");
              if (durText) durText.textContent = `${newDur}s`;

              this.seekTo(targetObj.end_sec);
            } else {
              const newStart = Math.max(0, round2(origStart + deltaSec));
              const newDur = Math.max(0.5, round2(origEnd - newStart));
              targetObj.start_sec = newStart;
              targetObj.duration = newDur;
              blockEl.style.left = `${newStart * this.zoomPxPerSec}px`;
              blockEl.style.width = `${newDur * this.zoomPxPerSec}px`;
              this.seekTo(newStart);
            }
          } else if (targetType === "text" || targetType === "logo") {
            if (targetType === "logo") targetObj.always_on = false;
            if (isLeft) {
              const newStart = Math.max(0, Math.min(origEnd - 0.5, round2(origStart + deltaSec)));
              targetObj.start_sec = newStart;
              blockEl.style.left = `${newStart * this.zoomPxPerSec}px`;
              blockEl.style.width = `${Math.max(10, (origEnd - newStart) * this.zoomPxPerSec)}px`;
              this.seekTo(newStart);
            } else {
              const newEnd = Math.max(origStart + 0.5, round2(origEnd + deltaSec));
              targetObj.end_sec = newEnd;
              blockEl.style.width = `${Math.max(10, (newEnd - origStart) * this.zoomPxPerSec)}px`;
              this.seekTo(newEnd);
            }
          } else if (targetType === "audio" || targetType === "voiceover") {
            if (isLeft) {
              const newStart = Math.max(0, round2(origStart + deltaSec));
              targetObj.start_sec = newStart;
              blockEl.style.left = `${newStart * this.zoomPxPerSec}px`;
              this.seekTo(newStart);
            } else {
              const newDur = Math.max(0.5, round2(origDur + deltaSec));
              targetObj.duration = newDur;
              targetObj.end_sec = round2((targetObj.start_sec || 0) + newDur);
              blockEl.style.width = `${newDur * this.zoomPxPerSec}px`;
              this.seekTo(targetObj.end_sec);
            }
          }
        };

        const onEnd = () => {
          this._lastDragEndTime = Date.now();
          blockEl.classList.remove("is-trimming");
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onEnd);
          window.removeEventListener("touchmove", onMove);
          window.removeEventListener("touchend", onEnd);
          window.removeEventListener("touchcancel", onEnd);
          this.recalculateTotalDuration();
          this.pushState();
          this.renderTimeline();
          this.renderInspector();
          this.render();
          this.scheduleAutosave();
        };

        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onEnd);
        window.addEventListener("touchmove", onMove, { passive: false });
        window.addEventListener("touchend", onEnd);
        window.addEventListener("touchcancel", onEnd);
      };

      handleEl.addEventListener("mousedown", onStart);
      handleEl.addEventListener("touchstart", onStart, { passive: false });
    }

    bindClipMove(blockEl, targetType, targetObj) {
      if (!blockEl) return;

      let isDragging = false;
      let startX = 0;
      let origStart = 0;
      let origEnd = 0;

      const onMouseDown = (e) => {
        if (e.target.classList.contains("reel-trim-handle-left") || e.target.classList.contains("reel-trim-handle-right")) {
          return;
        }
        startX = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
        origStart = targetObj.start_sec || 0;
        origEnd = targetObj.end_sec || (origStart + (targetObj.duration || 5));
        isDragging = false;

        const onMouseMove = (me) => {
          const curX = me.clientX || (me.touches && me.touches[0] ? me.touches[0].clientX : 0);
          const deltaPx = curX - startX;
          if (Math.abs(deltaPx) > 4) {
            isDragging = true;
          }
          if (!isDragging) return;

          const deltaSec = deltaPx / this.zoomPxPerSec;
          const dur = (targetObj.duration) || (origEnd - origStart);
          const newStart = Math.max(0, round2(origStart + deltaSec));

          targetObj.start_sec = newStart;
          if (targetObj.end_sec) {
            targetObj.end_sec = round2(newStart + dur);
          }
          if (targetType === "logo") {
            targetObj.always_on = false;
          }

          blockEl.style.left = `${newStart * this.zoomPxPerSec}px`;
        };

        const onMouseUp = () => {
          window.removeEventListener("mousemove", onMouseMove);
          window.removeEventListener("mouseup", onMouseUp);
          window.removeEventListener("touchmove", onMouseMove);
          window.removeEventListener("touchend", onMouseUp);

          if (isDragging) {
            this._lastDragEndTime = Date.now();
            this.recalculateTotalDuration();
            this.pushState();
            this.renderTimeline();
            this.renderInspector();
            this.render();
            this.scheduleAutosave();
          }
        };

        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("mouseup", onMouseUp);
        window.addEventListener("touchmove", onMouseMove, { passive: false });
        window.addEventListener("touchend", onMouseUp);
      };

      blockEl.addEventListener("mousedown", onMouseDown);
      blockEl.addEventListener("touchstart", onMouseDown, { passive: false });
    }

    // =========================================================================
    // TIMELINE RENDERING & INTERACTION
    // =========================================================================

    createWaveformSVG(widthPx, isVoice) {
      const bars = Math.max(10, Math.floor(widthPx / 4));
      let rects = "";
      const barColor = isVoice ? "#C084FC" : "#00F2FE";
      for (let i = 0; i < bars; i++) {
        const seed = (i * 7 + (isVoice ? 13 : 5)) % 100;
        const h = Math.max(4, Math.round((Math.sin(i * 0.3) * 0.38 + 0.62) * (seed % 16 + 6)));
        const y = Math.round((28 - h) / 2);
        rects += `<rect x="${i * 4}" y="${y}" width="2.5" height="${h}" rx="1" fill="${barColor}" opacity="0.85" />`;
      }
      return `<svg class="reel-audio-waveform-visual" width="${widthPx}" height="28" style="position:absolute;left:0;top:0;pointer-events:none;">${rects}</svg>`;
    }

    renderTimeline() {
      if (!this.currentProject) return;
      const totalDur = this.getTotalDuration();
      const totalWidthPx = Math.max(800, totalDur * this.zoomPxPerSec + 120);

      // Width of timeline tracks viewport
      if (this.timeRuler) this.timeRuler.style.width = `${totalWidthPx}px`;
      if (this.laneMedia) this.laneMedia.style.width = `${totalWidthPx}px`;
      if (this.laneText) this.laneText.style.width = `${totalWidthPx}px`;
      if (this.laneLogo) this.laneLogo.style.width = `${totalWidthPx}px`;
      if (this.laneAudio) this.laneAudio.style.width = `${totalWidthPx}px`;
      if (this.laneVoiceover) this.laneVoiceover.style.width = `${totalWidthPx}px`;

      // 1. Draw Time Ruler Marks
      if (this.timeRuler) {
        this.timeRuler.innerHTML = "";
        const stepSec = this.zoomPxPerSec > 50 ? 1 : 2;
        for (let s = 0; s <= totalDur + 1; s += stepSec) {
          const mark = document.createElement("div");
          mark.style.cssText = `position:absolute;left:${s * this.zoomPxPerSec}px;top:0;bottom:0;display:flex;align-items:center;font-size:0.65rem;font-family:monospace;color:#94a3b8;padding-left:4px;border-left:1px solid #475569;pointer-events:none;`;
          mark.textContent = `${s}s`;
          this.timeRuler.appendChild(mark);
        }
      }

      // 2. Render Media Clips
      if (this.laneMedia) {
        this.laneMedia.innerHTML = "";
        const mediaClips = this.currentProject.timeline.tracks.media || [];
        mediaClips.forEach((c, idx) => {
          const leftPx = c.start_sec * this.zoomPxPerSec;
          const widthPx = c.duration * this.zoomPxPerSec;
          const block = document.createElement("div");
          block.className = `reel-clip-block ${this.selectedId === c.id ? "active" : ""}`;
          block.style.left = `${leftPx}px`;
          block.style.width = `${widthPx}px`;
          block.dataset.id = c.id;

          const transBadge = (idx > 0 && c.transition_in && c.transition_in !== "none")
            ? `<span style="background:rgba(22,139,255,0.3);border:1px solid #168BFF;color:#38bdf8;font-size:0.6rem;padding:1px 4px;border-radius:3px;margin-right:4px;">⚡${c.transition_in}</span>`
            : "";

          const filmstripBg = (c.url)
            ? `<div class="reel-clip-filmstrip" style="background-image:url('${c.url}');"></div>`
            : "";

          block.innerHTML = `
            <div class="reel-trim-handle-left" title="Trim start"></div>
            ${filmstripBg}
            <span class="reel-clip-title" style="position:relative;z-index:2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:0.68rem;display:flex;align-items:center;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,0.9);">
              ${transBadge} <span style="margin-right:3px;">${c.type === 'video' ? '🎬' : '📷'}</span> ${escapeHtml(c.filename)}
            </span>
            <div class="reel-trim-handle-right" title="Trim end / duration"></div>
          `;

          const hLeft = block.querySelector(".reel-trim-handle-left");
          const hRight = block.querySelector(".reel-trim-handle-right");
          this.bindTrimHandle(hLeft, "media", c, true, block);
          this.bindTrimHandle(hRight, "media", c, false, block);

          if (idx > 0) {
            const transBtn = document.createElement("button");
            transBtn.type = "button";
            transBtn.className = `reel-timeline-trans-btn ${this.selectedTrack === 'transition' && this.selectedId === c.id ? 'active' : ''}`;
            transBtn.style.left = `${Math.max(0, leftPx - 11)}px`;
            transBtn.title = `Transition: ${c.transition_in || 'cut'}`;
            transBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="4 4 12 12 4 20 4 4"></polygon><polygon points="20 4 12 12 20 20 20 4"></polygon></svg>`;
            transBtn.addEventListener("click", (e) => {
              e.stopPropagation();
              this.selectedTrack = "transition";
              this.selectedId = c.id;
              this.renderTimeline();
              this.renderInspector();
              this.openMobileInspector();
            });
            this.laneMedia.appendChild(transBtn);
          }

          block.addEventListener("click", (e) => {
            if (Date.now() - (this._lastDragEndTime || 0) < 250) return;
            e.stopPropagation();
            this.selectedTrack = "media";
            this.selectedId = c.id;
            this.seekTo(c.start_sec);
            this.renderTimeline();
            this.renderInspector();
            this.openMobileInspector();
          });
          this.laneMedia.appendChild(block);
        });

        // CapCut-style quick add clip button at the end of the media track
        const lastClip = mediaClips[mediaClips.length - 1];
        const nextStartSec = lastClip ? (lastClip.start_sec + lastClip.duration) : 0;
        const addBtnLeftPx = nextStartSec * this.zoomPxPerSec + 6;

        const addClipBtn = document.createElement("button");
        addClipBtn.type = "button";
        addClipBtn.className = "reel-timeline-add-clip-btn";
        addClipBtn.title = "Add photo or video clip";
        addClipBtn.style.left = `${addBtnLeftPx}px`;
        addClipBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;
        addClipBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.openDrawer("media");
          this.openMobileDrawer("media");
          document.getElementById("reel-media-file-input")?.click();
        });
        this.laneMedia.appendChild(addClipBtn);
      }

      // 3. Render Text Layers (Multi-row dynamic stacking for overlapping text clips)
      if (this.laneText) {
        this.laneText.innerHTML = "";
        const textLayers = this.currentProject.timeline.tracks.text || [];

        // Compute sub-row per clip so overlapping text clips stack cleanly without obscuring each other
        const rowEndTimes = [];
        const clipRows = [];
        textLayers.forEach((txt) => {
          let assignedRow = -1;
          for (let r = 0; r < rowEndTimes.length; r++) {
            if (rowEndTimes[r] <= (txt.start_sec || 0) + 0.05) {
              assignedRow = r;
              rowEndTimes[r] = txt.end_sec || 5.0;
              break;
            }
          }
          if (assignedRow === -1) {
            assignedRow = rowEndTimes.length;
            rowEndTimes.push(txt.end_sec || 5.0);
          }
          clipRows.push(assignedRow);
        });

        const totalRows = Math.max(1, rowEndTimes.length);
        const rowH = 32;
        const totalLaneH = totalRows * rowH + 4;
        this.laneText.style.height = `${totalLaneH}px`;
        const textHeader = document.getElementById("header-text");
        if (textHeader) textHeader.style.height = `${totalLaneH}px`;

        textLayers.forEach((txt, idx) => {
          const rowIdx = clipRows[idx];
          const leftPx = (txt.start_sec || 0) * this.zoomPxPerSec;
          const widthPx = Math.max(28, ((txt.end_sec || 5.0) - (txt.start_sec || 0)) * this.zoomPxPerSec);
          const block = document.createElement("div");
          block.className = `reel-clip-block type-text ${this.selectedId === txt.id ? "active" : ""}`;
          block.style.left = `${leftPx}px`;
          block.style.width = `${widthPx}px`;
          block.style.top = `${rowIdx * rowH + 2}px`;
          block.style.bottom = "auto";
          block.style.height = `${rowH - 4}px`;
          block.dataset.id = txt.id;
          block.innerHTML = `
            <div class="reel-trim-handle-left" title="Trim start"></div>
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:0.68rem;">🔤 ${escapeHtml(txt.text)}</span>
            <div class="reel-trim-handle-right" title="Trim end / stretch duration"></div>
          `;

          const hLeft = block.querySelector(".reel-trim-handle-left");
          const hRight = block.querySelector(".reel-trim-handle-right");
          this.bindTrimHandle(hLeft, "text", txt, true, block);
          this.bindTrimHandle(hRight, "text", txt, false, block);
          this.bindClipMove(block, "text", txt);

          block.addEventListener("click", (e) => {
            e.stopPropagation();
            this.selectedTrack = "text";
            this.selectedId = txt.id;
            this.seekTo(txt.start_sec || 0);
            this.renderTimeline();
            this.renderInspector();
            this.openMobileInspector();
          });
          this.laneText.appendChild(block);
        });
      }

      // 4. Render Logo Track
      if (this.laneLogo) {
        this.laneLogo.innerHTML = "";
        const logo = this.currentProject.timeline.tracks.logo;
        if (logo && logo.visible) {
          const leftPx = (logo.start_sec || 0) * this.zoomPxPerSec;
          const widthPx = ((logo.always_on !== false ? totalDur : (logo.end_sec || totalDur)) - (logo.start_sec || 0)) * this.zoomPxPerSec;
          const block = document.createElement("div");
          block.className = `reel-clip-block type-logo ${this.selectedTrack === "logo" ? "active" : ""}`;
          block.style.left = `${leftPx}px`;
          block.style.width = `${Math.max(28, widthPx)}px`;
          block.innerHTML = `
            <div class="reel-trim-handle-left" title="Trim start"></div>
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:0.68rem;display:flex;align-items:center;gap:4px;">
              💙 ILoveFinland Logo (${Math.round((logo.opacity || 0.95) * 100)}%)
            </span>
            <div class="reel-trim-handle-right" title="Trim end / stretch duration"></div>
          `;

          const hLeft = block.querySelector(".reel-trim-handle-left");
          const hRight = block.querySelector(".reel-trim-handle-right");
          this.bindTrimHandle(hLeft, "logo", logo, true, block);
          this.bindTrimHandle(hRight, "logo", logo, false, block);
          this.bindClipMove(block, "logo", logo);

          block.addEventListener("click", (e) => {
            if (Date.now() - (this._lastDragEndTime || 0) < 250) return;
            e.stopPropagation();
            this.selectedTrack = "logo";
            this.selectedId = "logo";
            this.renderTimeline();
            this.renderInspector();
            this.openMobileInspector();
            this.openDrawer("logo");
          });
          this.laneLogo.appendChild(block);
        } else {
          const emptyPrompt = document.createElement("div");
          emptyPrompt.className = "reel-lane-empty-prompt";
          emptyPrompt.title = "Click to enable ILoveFinland Brand Watermark";
          emptyPrompt.innerHTML = "<span>💙 Click to enable ILoveFinland Logo Watermark</span>";
          emptyPrompt.addEventListener("click", () => {
            if (!this.currentProject.timeline.tracks.logo) {
              this.currentProject.timeline.tracks.logo = {
                visible: true,
                url: "/assets/ilf-heart.png",
                x_pct: 50.0,
                y_pct: 18.0,
                size_px: 76,
                opacity: 0.95,
                always_on: true,
                start_sec: 0.0,
                end_sec: totalDur
              };
            } else {
              this.currentProject.timeline.tracks.logo.visible = true;
            }
            this.selectedTrack = "logo";
            this.selectedId = "logo";
            this.pushState();
            this.renderTimeline();
            this.renderInspector();
            this.render();
            this.openDrawer("logo");
          });
          this.laneLogo.appendChild(emptyPrompt);
        }
      }

      // 5. Render Music Track
      if (this.laneAudio) {
        this.laneAudio.innerHTML = "";
        const music = this.getAudioTrack("music");
        if (music && music.url) {
          const leftPx = (music.start_sec || 0) * this.zoomPxPerSec;
          const widthPx = (music.duration || totalDur) * this.zoomPxPerSec;
          const block = document.createElement("div");
          block.className = `reel-clip-block type-audio ${this.selectedTrack === 'music' ? 'active' : ''}`;
          block.style.left = `${leftPx}px`;
          block.style.width = `${Math.max(28, widthPx)}px`;
          block.innerHTML = `
            <div class="reel-trim-handle-left" title="Trim start"></div>
            ${this.createWaveformSVG(widthPx, false)}
            <span style="position:relative;z-index:2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:0.68rem;display:flex;align-items:center;gap:4px;font-weight:600;text-shadow:0 1px 2px rgba(0,0,0,0.85);">
              🎵 ${escapeHtml(music.filename || 'Background Music')} (Vol: ${Math.round((music.volume || 0.75) * 100)}%)
            </span>
            <div class="reel-trim-handle-right" title="Trim end / stretch duration"></div>
          `;

          const hLeft = block.querySelector(".reel-trim-handle-left");
          const hRight = block.querySelector(".reel-trim-handle-right");
          this.bindTrimHandle(hLeft, "audio", music, true, block);
          this.bindTrimHandle(hRight, "audio", music, false, block);
          this.bindClipMove(block, "audio", music);

          block.addEventListener("click", (e) => {
            if (Date.now() - (this._lastDragEndTime || 0) < 250) return;
            e.stopPropagation();
            this.selectedTrack = "music";
            this.selectedId = music.id;
            this.renderTimeline();
            this.renderInspector();
            this.openMobileInspector();
            this.openDrawer("audio");
          });
          this.laneAudio.appendChild(block);
        } else {
          const emptyPrompt = document.createElement("div");
          emptyPrompt.className = "reel-lane-empty-prompt";
          emptyPrompt.title = "Click to choose or upload background music";
          emptyPrompt.innerHTML = "<span>🎵 Add Background Music (from library or upload)</span>";
          emptyPrompt.addEventListener("click", () => {
            this.selectedTrack = "music";
            this.openDrawer("audio");
          });
          this.laneAudio.appendChild(emptyPrompt);
        }
      }

      // 6. Render Voiceover Track
      if (this.laneVoiceover) {
        this.laneVoiceover.innerHTML = "";
        const vo = this.getAudioTrack("voiceover");
        if (vo && vo.url) {
          const leftPx = (vo.start_sec || 0) * this.zoomPxPerSec;
          const widthPx = (vo.duration || totalDur) * this.zoomPxPerSec;
          const block = document.createElement("div");
          block.className = `reel-clip-block type-voiceover ${this.selectedTrack === 'voiceover' ? 'active' : ''}`;
          block.style.left = `${leftPx}px`;
          block.style.width = `${Math.max(28, widthPx)}px`;
          block.innerHTML = `
            <div class="reel-trim-handle-left" title="Trim start"></div>
            ${this.createWaveformSVG(widthPx, true)}
            <span style="position:relative;z-index:2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:0.68rem;display:flex;align-items:center;gap:4px;font-weight:600;text-shadow:0 1px 2px rgba(0,0,0,0.85);">
              ${escapeHtml(vo.filename || 'Voiceover')} (Vol: ${Math.round((vo.volume || 1.0) * 100)}%)
            </span>
            <div class="reel-trim-handle-right" title="Trim end / stretch duration"></div>
          `;

          const hLeft = block.querySelector(".reel-trim-handle-left");
          const hRight = block.querySelector(".reel-trim-handle-right");
          this.bindTrimHandle(hLeft, "voiceover", vo, true, block);
          this.bindTrimHandle(hRight, "voiceover", vo, false, block);
          this.bindClipMove(block, "voiceover", vo);

          block.addEventListener("click", (e) => {
            if (Date.now() - (this._lastDragEndTime || 0) < 250) return;
            e.stopPropagation();
            this.selectedTrack = "voiceover";
            this.selectedId = vo.id;
            this.renderTimeline();
            this.renderInspector();
            this.openMobileInspector();
            this.openDrawer("audio");
          });
          this.laneVoiceover.appendChild(block);
        } else {
          const emptyPrompt = document.createElement("div");
          emptyPrompt.className = "reel-lane-empty-prompt";
          emptyPrompt.title = "Click to record or upload voiceover";
          emptyPrompt.innerHTML = "<span>Add Voiceover Track (AI Voiceover, Mic, or MP3/WAV)</span>";
          emptyPrompt.addEventListener("click", () => {
            this.selectedTrack = "voiceover";
            this.openDrawer("audio");
            const voBtn = document.getElementById("btn-record-voiceover");
            if (voBtn) {
              voBtn.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          });
          this.laneVoiceover.appendChild(emptyPrompt);
        }
      }

      this.updatePlayheadPosition();
    }

    bindTimelineInteraction() {
      if (!this.tracksViewport) return;

      const getTimeFromEvent = (e) => {
        const rect = this.tracksViewport.getBoundingClientRect();
        const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : (e.changedTouches ? e.changedTouches[0].clientX : e.clientX);
        const scrollLeft = this.tracksViewport.scrollLeft;
        const xPx = clientX - rect.left + scrollLeft;
        return Math.max(0, Math.min(this.getTotalDuration(), xPx / this.zoomPxPerSec));
      };

      const startScrub = (e) => {
        this.isScrubbing = true;
        this.seekTo(getTimeFromEvent(e));
      };

      const moveScrub = (e) => {
        if (this.isScrubbing) {
          if (e.cancelable) e.preventDefault();
          this.seekTo(getTimeFromEvent(e));
        }
      };

      const endScrub = () => {
        this.isScrubbing = false;
      };

      this.timeRuler?.addEventListener("mousedown", startScrub);
      this.playhead?.addEventListener("mousedown", startScrub);
      window.addEventListener("mousemove", moveScrub);
      window.addEventListener("mouseup", endScrub);

      // Mobile Touch Scrubbing
      this.timeRuler?.addEventListener("touchstart", (e) => {
        if (e.cancelable) e.preventDefault();
        startScrub(e);
      }, { passive: false });
      this.playhead?.addEventListener("touchstart", (e) => {
        if (e.cancelable) e.preventDefault();
        startScrub(e);
      }, { passive: false });
      window.addEventListener("touchmove", moveScrub, { passive: false });
      window.addEventListener("touchend", endScrub);
      window.addEventListener("touchcancel", endScrub);
    }

    updatePlayheadPosition() {
      if (!this.playhead) return;
      const xPx = this.currentTime * this.zoomPxPerSec;
      this.playhead.style.left = `${xPx}px`;
      if (this.timecodeCur) this.timecodeCur.textContent = formatSec(this.currentTime);
    }

    seekTo(sec) {
      this.currentTime = Math.max(0, Math.min(this.getTotalDuration(), sec));
      if (this.audioEl && !isNaN(this.audioEl.duration)) {
        this.audioEl.currentTime = this.currentTime;
      }
      if (this.voiceoverEl && !isNaN(this.voiceoverEl.duration)) {
        const vo = this.getAudioTrack("voiceover");
        const voOffset = Math.max(0, this.currentTime - ((vo && vo.start_sec) || 0));
        this.voiceoverEl.currentTime = voOffset;
      }
      this.updatePlayheadPosition();
      this.render();
    }

    togglePlay() {
      if (this.isPlaying) this.pause(); else this.play();
    }

    play() {
      this.isPlaying = true;
      if (this.iconPlay) this.iconPlay.classList.add("hidden");
      if (this.iconPause) this.iconPause.classList.remove("hidden");
      this.lastAnimTimestamp = performance.now();
      if (this.audioEl && this.audioEl.src && this.currentTime < this.getTotalDuration()) {
        this.audioEl.currentTime = this.currentTime;
        this.audioEl.play().catch(() => {});
      }
      const vo = this.getAudioTrack("voiceover");
      if (vo && vo.url) {
        if (!this.voiceoverEl) this.voiceoverEl = new Audio();
        if (this.voiceoverEl.src !== vo.url) this.voiceoverEl.src = vo.url;
        this.voiceoverEl.volume = vo.volume ?? 1.0;
        const voOffset = Math.max(0, this.currentTime - (vo.start_sec || 0));
        if (this.currentTime >= (vo.start_sec || 0) && this.currentTime <= ((vo.start_sec || 0) + (vo.duration || 60))) {
          this.voiceoverEl.currentTime = voOffset;
          this.voiceoverEl.play().catch(() => {});
        }
      }
    }

    pause() {
      this.isPlaying = false;
      if (this.iconPlay) this.iconPlay.classList.remove("hidden");
      if (this.iconPause) this.iconPause.classList.add("hidden");
      if (this.audioEl) this.audioEl.pause();
      if (this.voiceoverEl) this.voiceoverEl.pause();
    }

    startRenderLoop() {
      const loop = (ts) => {
        if (this.isPlaying) {
          const deltaSec = (ts - this.lastAnimTimestamp) / 1000.0;
          this.currentTime += deltaSec;
          if (this.currentTime >= this.getTotalDuration()) {
            this.currentTime = this.getTotalDuration();
            this.pause();
          }
          this.updatePlayheadPosition();
          this.render();
        }
        this.lastAnimTimestamp = ts;
        this.animFrameId = requestAnimationFrame(loop);
      };
      this.lastAnimTimestamp = performance.now();
      this.animFrameId = requestAnimationFrame(loop);
    }

    // =========================================================================
    // CANVAS RENDERING ENGINE (9:16 INTERACTIVE PREVIEW)
    // =========================================================================

    render() {
      if (!this.ctx || !this.currentProject) return;
      const ctx = this.ctx;
      const t = this.currentTime;
      const tracks = this.currentProject.timeline.tracks;
      const mediaClips = tracks.media || [];
      const textLayers = tracks.text || [];
      const logo = tracks.logo || {};
      const outro = tracks.outro || {};
      const totalDur = this.getTotalDuration();

      // Clear Canvas
      ctx.fillStyle = "#0A192F"; // Default deep brand navy
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Check if Outro is currently active
      const isOutroActive = outro.enabled && (t >= totalDur - (outro.duration || 2.8));

      if (isOutroActive) {
        this.renderOutroCard(ctx, outro);
      } else {
        // 1. Render Current Media Clip
        const currentClipIndex = mediaClips.findIndex((c) => t >= c.start_sec && t <= c.end_sec);
        const currentClip = currentClipIndex >= 0 ? mediaClips[currentClipIndex] : (t <= (mediaClips[0]?.end_sec || 0) ? mediaClips[0] : null);
        if (currentClip && currentClip.url) {
          // If in transition during active playback, draw outgoing clip underneath so dissolve blends seamlessly
          if (this.isPlaying && currentClipIndex > 0 && currentClip.transition_in && currentClip.transition_in !== "none") {
            const transDur = currentClip.transition_duration || 0.5;
            if (t < currentClip.start_sec + transDur) {
              const prevClip = mediaClips[currentClipIndex - 1];
              if (prevClip && prevClip.url) {
                this.drawMediaClip(ctx, prevClip, t, false);
              }
            }
          }
          this.drawMediaClip(ctx, currentClip, t, true);
        }

        // 2. Render Text Overlays
        textLayers.forEach((txt) => {
          if (t >= txt.start_sec && t <= txt.end_sec) {
            this.drawTextLayer(ctx, txt, this.selectedId === txt.id);
          }
        });

        // 3. Render Logo
        if (logo.visible) {
          const isLogoTime = logo.always_on || (t >= (logo.start_sec || 0) && t <= (logo.end_sec || totalDur));
          if (isLogoTime) {
            this.drawLogo(ctx, logo, this.selectedId === "logo");
          }
        }

        // 4. Render Alignment & Safe Area Guidelines during drag
        if (this.canvasDrag) {
          ctx.save();
          // Safe Margins (Instagram Reels 9:16 safe area)
          ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 8]);
          ctx.beginPath();
          ctx.moveTo(60, 280); ctx.lineTo(CANVAS_W - 60, 280);
          ctx.moveTo(60, CANVAS_H - 380); ctx.lineTo(CANVAS_W - 60, CANVAS_H - 380);
          ctx.stroke();

          // Magnetic Center Guides
          if (this.showGuideX) {
            ctx.strokeStyle = "#168BFF";
            ctx.lineWidth = 4;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(CANVAS_W / 2, 0);
            ctx.lineTo(CANVAS_W / 2, CANVAS_H);
            ctx.stroke();
          }
          if (this.showGuideY) {
            ctx.strokeStyle = "#168BFF";
            ctx.lineWidth = 4;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(0, CANVAS_H / 2);
            ctx.lineTo(CANVAS_W, CANVAS_H / 2);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }

    getFilterString(name) {
      switch (name) {
        case "nordic_warm": return "sepia(0.25) saturate(1.2) brightness(1.05)";
        case "arctic_vivid": return "contrast(1.15) saturate(1.35) hue-rotate(-5deg)";
        case "mono_bnw": return "grayscale(1) contrast(1.2)";
        case "vintage_film": return "sepia(0.35) contrast(0.95) brightness(1.1)";
        case "high_contrast": return "contrast(1.4) brightness(1.05)";
        default: return "none";
      }
    }

    drawMediaClip(ctx, clip, t, applyTrans = true) {
      const isVideo = clip.type === "video" || /\.(mp4|mov|webm)$/i.test(clip.url);
      const transDur = clip.transition_duration || 0.5;

      const applyTransition = () => {
        // Crucial fix: Only apply transition transparency during active playback!
        // When paused / scrubbing / editing a frame, always display the photo at full visibility!
        if (applyTrans && this.isPlaying && clip.transition_in && clip.transition_in !== "none" && t < clip.start_sec + transDur) {
          const p = Math.min(1.0, Math.max(0.0, (t - clip.start_sec) / transDur));
          if (clip.transition_in === "fade" || clip.transition_in === "fade_black" || clip.transition_in === "dissolve") {
            ctx.globalAlpha = p;
          } else if (clip.transition_in === "slide_left") {
            const slideOffset = (1.0 - p) * CANVAS_W;
            ctx.translate(slideOffset, 0);
          } else if (clip.transition_in === "zoom") {
            const zScale = 0.8 + 0.2 * p;
            ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
            ctx.scale(zScale, zScale);
            ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);
            ctx.globalAlpha = p;
          }
        }
      };

      const fitMode = clip.fit_mode || "cover";

      if (isVideo) {
        let vid = this.cachedImages[clip.url];
        if (!vid || !(vid instanceof HTMLVideoElement)) {
          vid = document.createElement("video");
          vid.src = clip.url;
          vid.muted = true;
          vid.playsInline = true;
          vid.preload = "auto";
          vid.onloadeddata = () => this.render();
          this.cachedImages[clip.url] = vid;
          return;
        }

        if (vid.readyState >= 2) {
          const clipOffset = Math.max(0, (t - clip.start_sec) * (clip.speed || 1.0) + (clip.src_in || 0));
          if (this.isPlaying) {
            if (vid.paused) vid.play().catch(() => {});
          } else {
            if (!vid.paused) vid.pause();
            if (Math.abs(vid.currentTime - clipOffset) > 0.15) {
              vid.currentTime = clipOffset;
            }
          }

          ctx.save();
          applyTransition();
          if (clip.filter && clip.filter !== "none") {
            ctx.filter = this.getFilterString(clip.filter);
          }
          const vW = vid.videoWidth || 1080;
          const vH = vid.videoHeight || 1920;
          const scale = fitMode === "contain" ? Math.min(CANVAS_W / vW, CANVAS_H / vH) : Math.max(CANVAS_W / vW, CANVAS_H / vH);
          const dw = vW * scale;
          const dh = vH * scale;
          const dx = (CANVAS_W - dw) / 2.0;
          const dy = (CANVAS_H - dh) / 2.0;
          ctx.drawImage(vid, dx, dy, dw, dh);
          ctx.restore();
          return;
        }
      }

      let img = this.cachedImages[clip.url];
      if (!img) {
        img = new Image();
        img.src = clip.url;
        img.onload = () => this.render();
        img.onerror = () => {
          console.warn("Failed to load image, using fallback:", clip.url);
          if (clip.url !== "/assets/sample-clips/tesla-clean-bg.jpg") {
            img.src = "/assets/sample-clips/tesla-clean-bg.jpg";
          }
        };
        this.cachedImages[clip.url] = img;
        return;
      }

      if (!img.complete || img.naturalWidth === 0) return;

      ctx.save();
      applyTransition();
      if (clip.filter && clip.filter !== "none") {
        ctx.filter = this.getFilterString(clip.filter);
      }
      const imgW = img.naturalWidth;
      const imgH = img.naturalHeight;
      const scale = fitMode === "contain" ? Math.min(CANVAS_W / imgW, CANVAS_H / imgH) : Math.max(CANVAS_W / imgW, CANVAS_H / imgH);
      const dw = imgW * scale;
      const dh = imgH * scale;
      const dx = (CANVAS_W - dw) / 2.0;
      const dy = (CANVAS_H - dh) / 2.0;

      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    }

    drawTextLayer(ctx, txt, isSelected) {
      if (!txt) return;

      const badgeText = (txt.badge || "").trim();
      const l1Text = (txt.line1 !== undefined ? txt.line1 : (txt.type === "brand_stack" ? "" : (txt.text || ""))).trim();
      const l2Text = (txt.line2 || "").trim();
      const l3Text = (txt.line3 || "").trim();
      const subText = (txt.subtitle || "").trim();
      const isBrandStack = txt.type === "brand_stack" || Boolean(badgeText || l1Text || l2Text || l3Text || subText);

      // If completely empty, render nothing
      if (isBrandStack && !badgeText && !l1Text && !l2Text && !l3Text && !subText) return;
      if (!isBrandStack && !txt.text) return;

      if (isBrandStack) {
        // 1. Contrast gradient scrim (if bg_dim is true)
        if (txt.bg_dim !== false) {
          ctx.save();
          const scrim = ctx.createLinearGradient(0, CANVAS_H * 0.48, 0, CANVAS_H);
          scrim.addColorStop(0, "rgba(10, 25, 47, 0.0)");
          scrim.addColorStop(0.35, "rgba(10, 25, 47, 0.45)");
          scrim.addColorStop(0.70, "rgba(10, 25, 47, 0.78)");
          scrim.addColorStop(1.0, "rgba(10, 25, 47, 0.92)");
          ctx.fillStyle = scrim;
          ctx.fillRect(0, CANVAS_H * 0.45, CANVAS_W, CANVAS_H * 0.55);
          ctx.restore();
        }

        const safeLeft = CANVAS_W * 0.082;
        const safeRight = CANVAS_W - safeLeft;
        const maxW = safeRight - safeLeft;
        const isCenter = (txt.align === "center" || txt.text_align === "center");
        const topRatio = (txt.y_pct || 68.0) / 100.0;
        let yCur = CANVAS_H * topRatio;
        const stackTopY = yCur;

        const headlineFontSize = (txt.font_size || 34) * 2; // 68px on 1080p
        const fontFam = txt.font_family || "Inter";

        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.88)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 4;

        const stackStartX = isCenter ? (CANVAS_W / 2) : safeLeft;

        // 1. Pill Badge
        if (badgeText) {
          ctx.save();
          const badgeFontSize = 28;
          ctx.font = `800 ${badgeFontSize}px "${fontFam}", sans-serif`;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          const bTextW = ctx.measureText(badgeText).width;
          const bPadX = 24;
          const badgeW = bTextW + bPadX * 2;
          const badgeH = badgeFontSize + 20;
          const bx = isCenter ? (CANVAS_W - badgeW) / 2 : safeLeft;
          const by = yCur;

          // Draw blue pill (#003882)
          ctx.shadowBlur = 8;
          ctx.fillStyle = "#003882";
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(bx, by, badgeW, badgeH, 10) : ctx.rect(bx, by, badgeW, badgeH);
          ctx.fill();

          // Badge text (White)
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#FFFFFF";
          ctx.fillText(badgeText, bx + bPadX, by + badgeH / 2);
          ctx.restore();

          yCur += badgeH + 24;
        }

        // Helper to draw bold headline line
        const drawHeadline = (text, col) => {
          if (!text) return;
          ctx.font = `800 ${headlineFontSize}px "${fontFam}", sans-serif`;
          ctx.fillStyle = col || "#FFFFFF";
          ctx.textAlign = isCenter ? "center" : "left";
          ctx.textBaseline = "alphabetic";

          ctx.strokeStyle = "#0A192F";
          ctx.lineWidth = 6;
          ctx.lineJoin = "round";

          const words = text.split(" ");
          let curLine = "";
          const lines = [];
          for (const w of words) {
            const test = curLine ? curLine + " " + w : w;
            if (ctx.measureText(test).width > maxW && curLine) {
              lines.push(curLine);
              curLine = w;
            } else {
              curLine = test;
            }
          }
          if (curLine) lines.push(curLine);

          const hasBgBox = (txt.bg_color && txt.bg_color !== "transparent");
          const padX = (txt.bg_padding || 10) * 2;
          const padY = 8;
          const rad = (txt.bg_radius || 6) * 2;

          lines.forEach((l) => {
            const lw = ctx.measureText(l).width;
            const lx = isCenter ? (CANVAS_W / 2 - lw / 2) : stackStartX;

            if (hasBgBox) {
              ctx.save();
              ctx.fillStyle = txt.bg_color;
              ctx.shadowBlur = 6;
              const boxX = lx - padX / 2;
              const boxY = yCur - 4;
              const boxW = lw + padX;
              const boxH = headlineFontSize + padY * 2;
              ctx.beginPath();
              ctx.roundRect ? ctx.roundRect(boxX, boxY, boxW, boxH, rad) : ctx.rect(boxX, boxY, boxW, boxH);
              ctx.fill();
              ctx.restore();
            }

            const textX = isCenter ? (CANVAS_W / 2) : stackStartX;
            ctx.strokeText(l, textX, yCur + headlineFontSize * 0.85);
            ctx.fillText(l, textX, yCur + headlineFontSize * 0.85);
            yCur += headlineFontSize * 1.18;
          });
        };

        if (l1Text) drawHeadline(l1Text, txt.line1_color || "#FFFFFF");
        if (l2Text) drawHeadline(l2Text, txt.line2_color || "#FFFFFF");
        if (l3Text) drawHeadline(l3Text, txt.line3_color || "#38BDF8");

        // Subtitle
        if (subText) {
          yCur += 12;
          const subFontSize = 30;
          ctx.font = `500 ${subFontSize}px "${fontFam}", sans-serif`;
          ctx.textAlign = isCenter ? "center" : "left";
          ctx.textBaseline = "alphabetic";
          const words = subText.split(" ");
          let curLine = "";
          const lines = [];
          for (const w of words) {
            const test = curLine ? curLine + " " + w : w;
            if (ctx.measureText(test).width > maxW - 40 && curLine) {
              lines.push(curLine);
              curLine = w;
            } else {
              curLine = test;
            }
          }
          if (curLine) lines.push(curLine);

          const subLineH = subFontSize * 1.35;
          const subBoxH = lines.length * subLineH + 28;
          const subBoxW = maxW;
          const subBoxX = safeLeft;
          const subBoxY = yCur;

          ctx.save();
          ctx.fillStyle = "rgba(10, 25, 47, 0.78)";
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(subBoxX, subBoxY, subBoxW, subBoxH, 12) : ctx.rect(subBoxX, subBoxY, subBoxW, subBoxH);
          ctx.fill();
          ctx.restore();

          let sy = subBoxY + subFontSize + 14;
          ctx.fillStyle = txt.subtitle_color || "#E2E8F0";
          lines.forEach((l) => {
            const lx = isCenter ? (CANVAS_W / 2) : (safeLeft + 20);
            ctx.fillText(l, lx, sy);
            sy += subLineH;
          });
          yCur += subBoxH;
        }

        ctx.restore();

        const selW = maxW + 24;
        const selH = Math.max(60, yCur - stackTopY + 24);
        const selX = safeLeft - 12;
        const selY = stackTopY - 12;

        txt._bounds = {
          cx: selX + selW / 2,
          cy: selY + selH / 2,
          rotDeg: 0,
          rotRad: 0,
          selX: -selW / 2,
          selY: -selH / 2,
          selW: selW,
          selH: selH,
          fontSize: txt.font_size || 34
        };

        if (isSelected) {
          ctx.save();
          ctx.strokeStyle = "#168BFF";
          ctx.lineWidth = 4;
          ctx.setLineDash([8, 6]);
          ctx.strokeRect(selX, selY, selW, selH);
          ctx.restore();
        }
        return;
      }

      ctx.save();
      const x = (txt.x_pct / 100.0) * CANVAS_W;
      const y = (txt.y_pct / 100.0) * CANVAS_H;
      const fontSize = (txt.font_size || 40) * 2; // High-res subpixel scale
      const rotDeg = txt.rotation_deg || 0;
      const rotRad = (rotDeg * Math.PI) / 180;

      ctx.translate(x, y);
      if (rotDeg) {
        ctx.rotate(rotRad);
      }

      ctx.font = `${txt.font_style || ''} ${txt.font_weight || '800'} ${fontSize}px "${txt.font_family || 'Inter'}", sans-serif`;
      ctx.textAlign = txt.text_align || "center";
      ctx.textBaseline = "middle";

      // Calculate automatic word wrapping so long titles never spill off screen
      const maxW = Math.min(CANVAS_W * 0.84, 900);
      const rawParagraphs = String(txt.text).split("\n");
      const lines = [];

      for (const para of rawParagraphs) {
        const words = para.split(/\s+/).filter(Boolean);
        if (words.length === 0) {
          lines.push("");
          continue;
        }
        let currentLine = "";
        for (let w = 0; w < words.length; w++) {
          const word = words[w];
          const testLine = currentLine ? currentLine + " " + word : word;
          if (ctx.measureText(testLine).width > maxW && currentLine) {
            lines.push(currentLine);
            currentLine = word;
          } else {
            currentLine = testLine;
          }
        }
        if (currentLine) lines.push(currentLine);
      }
      if (lines.length === 0) lines.push(txt.text);

      const lineHeight = fontSize * 1.25;
      const totalTextH = lines.length * lineHeight;
      const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width));
      const pad = (txt.bg_padding || 12) * 2;

      // Draw Background Box if present
      if (txt.bg_color && txt.bg_color !== "transparent") {
        ctx.save();
        ctx.fillStyle = txt.bg_color;
        let boxX = - maxLineW / 2 - pad;
        if (txt.text_align === "left") boxX = - pad;
        else if (txt.text_align === "right") boxX = - maxLineW - pad;

        const boxY = - totalTextH / 2 - pad / 2;
        const boxW = maxLineW + pad * 2;
        const boxH = totalTextH + pad;
        const rad = (txt.bg_radius || 8) * 2;

        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(boxX, boxY, boxW, boxH, rad) : ctx.rect(boxX, boxY, boxW, boxH);
        ctx.fill();
        ctx.restore();
      }

      // Draw Shadow / Halo
      if (txt.shadow) {
        ctx.shadowColor = "rgba(0,0,0,0.85)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 4;
      }

      // Starting baseline for centered multiline block
      let textOriginX = 0;
      if (txt.text_align === "left") textOriginX = - maxLineW / 2;
      else if (txt.text_align === "right") textOriginX = maxLineW / 2;

      const startY = - (totalTextH / 2) + (lineHeight / 2);

      // Render each line (outline + fill)
      lines.forEach((lineText, idx) => {
        const lineY = startY + (idx * lineHeight);

        if (txt.outline_width && txt.outline_color) {
          ctx.strokeStyle = txt.outline_color;
          ctx.lineWidth = (txt.outline_width || 3) * 2;
          ctx.lineJoin = "round";
          ctx.strokeText(lineText, textOriginX, lineY);
        }

        ctx.fillStyle = txt.color || "#FFFFFF";
        ctx.fillText(lineText, textOriginX, lineY);
      });

      // Bounding box calculations relative to origin (0,0)
      let selX = - maxLineW / 2 - pad - 8;
      if (txt.text_align === "left") selX = - pad - 8;
      else if (txt.text_align === "right") selX = - maxLineW - pad - 8;

      const selY = - totalTextH / 2 - pad / 2 - 8;
      const selW = maxLineW + pad * 2 + 16;
      const selH = totalTextH + pad + 16;

      // Cache unrotated geometry bounds for exact hit-testing
      txt._bounds = {
        cx: x,
        cy: y,
        rotDeg: rotDeg,
        rotRad: rotRad,
        selX: selX,
        selY: selY,
        selW: selW,
        selH: selH,
        fontSize: txt.font_size || 40
      };

      // Selection bounding box & interactive handles on canvas
      if (isSelected) {
        ctx.save();
        ctx.strokeStyle = "#168BFF";
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(selX, selY, selW, selH);

        // 4 Corner resize handles
        ctx.setLineDash([]);
        const hSize = 18;
        const corners = [
          [selX, selY],
          [selX + selW, selY],
          [selX, selY + selH],
          [selX + selW, selY + selH]
        ];
        corners.forEach(([hx, hy]) => {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(hx - hSize / 2, hy - hSize / 2, hSize, hSize);
          ctx.strokeStyle = "#168BFF";
          ctx.lineWidth = 3;
          ctx.strokeRect(hx - hSize / 2, hy - hSize / 2, hSize, hSize);
        });

        // Top rotation handle stem & circular knob
        const rotKnobY = selY - 44;
        ctx.beginPath();
        ctx.strokeStyle = "#168BFF";
        ctx.lineWidth = 3;
        ctx.moveTo(selX + selW / 2, selY);
        ctx.lineTo(selX + selW / 2, rotKnobY);
        ctx.stroke();

        ctx.beginPath();
        ctx.fillStyle = "#168BFF";
        ctx.arc(selX + selW / 2, rotKnobY, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(selX + selW / 2, rotKnobY, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      ctx.restore();
    }

    drawLogo(ctx, logo, isSelected) {
      if (!this.logoReady || !this.logoImg) return;
      ctx.save();
      const x = (logo.x_pct / 100.0) * CANVAS_W;
      const y = (logo.y_pct / 100.0) * CANVAS_H;
      const size = (logo.size_px || 76) * 2;

      ctx.globalAlpha = logo.opacity || 0.95;
      ctx.drawImage(this.logoImg, x - size / 2, y - size / 2, size, size);

      if (isSelected) {
        ctx.save();
        ctx.strokeStyle = "#168BFF";
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(x - size / 2 - 8, y - size / 2 - 8, size + 16, size + 16);

        // 4 Corner resize handles
        ctx.setLineDash([]);
        const hSize = 18;
        const corners = [
          [x - size / 2 - 8, y - size / 2 - 8],
          [x + size / 2 + 8, y - size / 2 - 8],
          [x - size / 2 - 8, y + size / 2 + 8],
          [x + size / 2 + 8, y + size / 2 + 8]
        ];
        corners.forEach(([hx, hy]) => {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(hx - hSize / 2, hy - hSize / 2, hSize, hSize);
          ctx.strokeStyle = "#168BFF";
          ctx.lineWidth = 3;
          ctx.strokeRect(hx - hSize / 2, hy - hSize / 2, hSize, hSize);
        });
        ctx.restore();
      }
      ctx.restore();
    }

    renderOutroCard(ctx, outro) {
      ctx.save();
      ctx.fillStyle = outro.bg_color || "#0A192F";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Outro Logo
      if (this.logoReady && this.logoImg) {
        const logoSize = 160;
        ctx.drawImage(this.logoImg, (CANVAS_W - logoSize) / 2, 600, logoSize, logoSize);
      }

      // Title
      ctx.font = '800 64px "Inter", sans-serif';
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.fillText(outro.title || "YOUR FINLAND DISCOVERED", CANVAS_W / 2, 850);

      // Subtitle
      ctx.font = '700 48px "Inter", sans-serif';
      ctx.fillStyle = "#38BDF8"; // Ice blue
      ctx.fillText(outro.subtitle || "FALL IN LOVE WITH FINLAND", CANVAS_W / 2, 930);

      // Website CTA Pill
      const pillW = 420;
      const pillH = 72;
      const pillX = (CANVAS_W - pillW) / 2;
      const pillY = 1040;
      ctx.fillStyle = "#003882";
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(pillX, pillY, pillW, pillH, 36) : ctx.rect(pillX, pillY, pillW, pillH);
      ctx.fill();

      ctx.font = '800 36px "Inter", sans-serif';
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(outro.website || "ilovefinland.net", CANVAS_W / 2, pillY + 46);

      ctx.restore();
    }

    toggleSafeArea() {
      this.safeAreaVisible = !this.safeAreaVisible;
      if (this.safeAreaOverlay) {
        this.safeAreaOverlay.classList.toggle("active", this.safeAreaVisible);
      }
    }

    // =========================================================================
    // RIGHT INSPECTOR PANEL (DYNAMIC PROPERTIES)
    // =========================================================================

    renderInspector() {
      if (!this.inspectorContent) return;

      if (this.selectedTrack) {
        this.openMobileInspector();
      }

      if (this.selectedTrack === "text" && this.selectedId) {
        const txt = this.currentProject?.timeline?.tracks?.text?.find((x) => x.id === this.selectedId);
        if (!txt) { this.renderEmptyInspector(); return; }

        if (txt.line1 === undefined && txt.text) {
          txt.line1 = txt.text;
        }
        if (txt.badge === undefined) txt.badge = "";
        if (txt.line1 === undefined) txt.line1 = "";
        if (txt.line1_color === undefined) txt.line1_color = txt.color || "#FFFFFF";
        if (txt.line2 === undefined) txt.line2 = "";
        if (txt.line2_color === undefined) txt.line2_color = "#FFFFFF";
        if (txt.line3 === undefined) txt.line3 = "";
        if (txt.line3_color === undefined) txt.line3_color = "#38BDF8";
        if (txt.subtitle === undefined) txt.subtitle = "";
        if (txt.subtitle_color === undefined) txt.subtitle_color = "#E2E8F0";
        if (txt.bg_dim === undefined) txt.bg_dim = true;
        if (txt.align === undefined) txt.align = txt.text_align || "left";

        if (this.inspectorHeading) this.inspectorHeading.textContent = "Brand Text Block";
        if (this.inspectorIcon) this.inspectorIcon.textContent = "🔤";

        this.inspectorContent.innerHTML = `
          <div class="reel-prop-group" style="background:#0F1F38;padding:10px;border-radius:8px;border:1px solid #1E3A66;margin-bottom:12px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
              <label class="reel-prop-label" style="margin:0;font-weight:700;color:#38BDF8;">🏷️ Pill Badge</label>
              <button type="button" id="btn-quick-badge-finland" class="btn btn-sm btn-outline" style="font-size:0.68rem;padding:2px 6px;color:#38bdf8;border-color:#38bdf8;">+ FINLAND</button>
            </div>
            <input type="text" id="prop-text-badge" class="reel-prop-input" value="${escapeHtml(txt.badge || '')}" placeholder="e.g. FINLAND (Leave empty to hide)" style="width:100%;font-weight:700;text-transform:uppercase;" />
          </div>

          <div class="reel-prop-group" style="background:#0B1626;padding:10px;border-radius:8px;border:1px solid #1A2E4C;margin-bottom:10px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <label class="reel-prop-label" style="margin:0;font-weight:700;color:#FFFFFF;">🔤 Line 1</label>
              <input type="color" id="prop-line1-color" value="${txt.line1_color || '#FFFFFF'}" title="Pick Line 1 color" style="width:24px;height:24px;border:none;background:transparent;cursor:pointer;" />
            </div>
            <input type="text" id="prop-text-line1" class="reel-prop-input" value="${escapeHtml(txt.line1 || '')}" placeholder="e.g. IS FINLAND (Leave empty to hide)" style="width:100%;font-weight:700;text-transform:uppercase;" />
          </div>

          <div class="reel-prop-group" style="background:#0B1626;padding:10px;border-radius:8px;border:1px solid #1A2E4C;margin-bottom:10px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <label class="reel-prop-label" style="margin:0;font-weight:700;color:#FFFFFF;">🔤 Line 2</label>
              <input type="color" id="prop-line2-color" value="${txt.line2_color || '#FFFFFF'}" title="Pick Line 2 color" style="width:24px;height:24px;border:none;background:transparent;cursor:pointer;" />
            </div>
            <input type="text" id="prop-text-line2" class="reel-prop-input" value="${escapeHtml(txt.line2 || '')}" placeholder="e.g. RUSSIA'S NEXT (Leave empty to hide)" style="width:100%;font-weight:700;text-transform:uppercase;" />
          </div>

          <div class="reel-prop-group" style="background:#0B1626;padding:10px;border-radius:8px;border:1px solid #1A2E4C;margin-bottom:10px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <label class="reel-prop-label" style="margin:0;font-weight:700;color:#38BDF8;">✨ Line 3 (Highlight)</label>
              <input type="color" id="prop-line3-color" value="${txt.line3_color || '#38BDF8'}" title="Pick Line 3 color" style="width:24px;height:24px;border:none;background:transparent;cursor:pointer;" />
            </div>
            <input type="text" id="prop-text-line3" class="reel-prop-input" value="${escapeHtml(txt.line3 || '')}" placeholder="e.g. SABOTAGE TARGET? (Leave empty to hide)" style="width:100%;font-weight:700;text-transform:uppercase;" />
          </div>

          <div class="reel-prop-group" style="background:#0B1626;padding:10px;border-radius:8px;border:1px solid #1A2E4C;margin-bottom:12px;">
            <label class="reel-prop-label" style="margin-bottom:4px;font-weight:600;color:#CBD5E1;">💬 Subtitle / Footer (Optional)</label>
            <textarea id="prop-text-subtitle" class="reel-prop-textarea" rows="2" placeholder="Optional narrative text or callout">${escapeHtml(txt.subtitle || '')}</textarea>
          </div>

          <div class="reel-prop-group">
            <label class="reel-prop-label" style="display:flex;align-items:center;gap:8px;cursor:pointer;background:#0A192F;padding:8px 12px;border-radius:6px;border:1px solid #1E293B;">
              <input type="checkbox" id="prop-chk-bgdim" ${txt.bg_dim !== false ? 'checked' : ''} />
              <span style="font-weight:600;color:#F1F5F9;font-size:0.8rem;">🌙 Bottom Dim Scrim (High contrast over snow)</span>
            </label>
          </div>

          <div class="reel-prop-group">
            <label class="reel-prop-label">Text Background Highlight Box</label>
            <select id="prop-text-bg-box" class="reel-prop-select">
              <option value="rgba(10, 25, 47, 0.88)" ${(!txt.bg_color || txt.bg_color.includes('10, 25, 47')) ? 'selected' : ''}>Navy Box (#0A192F)</option>
              <option value="rgba(0, 56, 130, 0.90)" ${txt.bg_color && txt.bg_color.includes('0, 56, 130') ? 'selected' : ''}>Nordic Blue Box (#003882)</option>
              <option value="rgba(0, 0, 0, 0.82)" ${txt.bg_color && txt.bg_color.includes('0, 0, 0') ? 'selected' : ''}>Black Box (High Contrast)</option>
              <option value="transparent" ${txt.bg_color === 'transparent' ? 'selected' : ''}>No Box (Transparent / Halo Only)</option>
            </select>
          </div>

          <div class="reel-prop-group">
            <label class="reel-prop-label">Alignment</label>
            <div style="display:flex;gap:4px;">
              <button type="button" class="btn btn-sm btn-outline btn-brand-align" data-align="left" style="flex:1;color:#fff;border-color:#303B4D;${(txt.align === 'left' || txt.text_align === 'left') ? 'background:#003580;border-color:#38BDF8;' : ''}">Left (News)</button>
              <button type="button" class="btn btn-sm btn-outline btn-brand-align" data-align="center" style="flex:1;color:#fff;border-color:#303B4D;${(txt.align === 'center' || txt.text_align === 'center') ? 'background:#003580;border-color:#38BDF8;' : ''}">Center (Poster)</button>
            </div>
          </div>

          <div class="reel-prop-group">
            <label class="reel-prop-label">Screen Position</label>
            <div style="display:flex;gap:4px;">
              <button type="button" class="btn btn-sm btn-outline btn-brand-pos" data-y="68" style="flex:1;font-size:0.72rem;color:#fff;border-color:#303B4D;${(txt.y_pct >= 60) ? 'background:#003580;border-color:#38BDF8;' : ''}">Lower-Third</button>
              <button type="button" class="btn btn-sm btn-outline btn-brand-pos" data-y="45" style="flex:1;font-size:0.72rem;color:#fff;border-color:#303B4D;${(txt.y_pct >= 35 && txt.y_pct < 60) ? 'background:#003580;border-color:#38BDF8;' : ''}">Middle</button>
              <button type="button" class="btn btn-sm btn-outline btn-brand-pos" data-y="22" style="flex:1;font-size:0.72rem;color:#fff;border-color:#303B4D;${(txt.y_pct < 35) ? 'background:#003580;border-color:#38BDF8;' : ''}">Top</button>
            </div>
          </div>

          <div class="reel-prop-group">
            <label class="reel-prop-label">Font Size: <span id="prop-val-fontsize">${txt.font_size || 34}px</span></label>
            <input type="range" id="prop-slider-fontsize" min="20" max="64" value="${txt.font_size || 34}" style="width:100%;" />
          </div>

          <div class="reel-prop-group">
            <label class="reel-prop-label">Timing (Start &amp; End Seconds)</label>
            <div style="display:flex;align-items:center;gap:8px;">
              <input type="number" id="prop-num-text-start" min="0" max="60" step="0.1" value="${(txt.start_sec || 0).toFixed(1)}" class="reel-prop-select" style="flex:1;" />
              <span style="color:#B8C4D4;font-size:0.8rem;">to</span>
              <input type="number" id="prop-num-text-end" min="0.5" max="60" step="0.1" value="${(txt.end_sec || 5).toFixed(1)}" class="reel-prop-select" style="flex:1;" />
            </div>
          </div>

          <div class="reel-prop-group">
            <button type="button" id="btn-prop-del-text" class="btn btn-sm btn-ghost" style="color:#ef4444;width:100%;margin-top:10px;">
              🗑️ Delete Text Block
            </button>
          </div>
        `;

        const syncSummary = () => {
          txt.text = [txt.badge, txt.line1, txt.line2, txt.line3].filter(Boolean).join(" ");
        };

        document.getElementById("btn-quick-badge-finland")?.addEventListener("click", () => {
          txt.badge = "FINLAND";
          const bInput = document.getElementById("prop-text-badge");
          if (bInput) bInput.value = "FINLAND";
          syncSummary();
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-text-badge")?.addEventListener("input", (e) => {
          txt.badge = e.target.value.trim().toUpperCase();
          syncSummary();
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-text-line1")?.addEventListener("input", (e) => {
          txt.line1 = e.target.value;
          syncSummary();
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-line1-color")?.addEventListener("input", (e) => {
          txt.line1_color = e.target.value;
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-text-line2")?.addEventListener("input", (e) => {
          txt.line2 = e.target.value;
          syncSummary();
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-line2-color")?.addEventListener("input", (e) => {
          txt.line2_color = e.target.value;
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-text-line3")?.addEventListener("input", (e) => {
          txt.line3 = e.target.value;
          syncSummary();
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-line3-color")?.addEventListener("input", (e) => {
          txt.line3_color = e.target.value;
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-text-subtitle")?.addEventListener("input", (e) => {
          txt.subtitle = e.target.value;
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-chk-bgdim")?.addEventListener("change", (e) => {
          txt.bg_dim = e.target.checked;
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-text-bg-box")?.addEventListener("change", (e) => {
          txt.bg_color = e.target.value;
          this.render();
          this.scheduleAutosave();
        });
        this.inspectorContent.querySelectorAll(".btn-brand-align").forEach((b) => {
          b.addEventListener("click", () => {
            txt.align = b.dataset.align;
            txt.text_align = b.dataset.align;
            this.renderInspector();
            this.render();
            this.scheduleAutosave();
          });
        });
        this.inspectorContent.querySelectorAll(".btn-brand-pos").forEach((b) => {
          b.addEventListener("click", () => {
            txt.y_pct = parseFloat(b.dataset.y);
            this.renderInspector();
            this.render();
            this.scheduleAutosave();
          });
        });
        document.getElementById("prop-slider-fontsize")?.addEventListener("input", (e) => {
          txt.font_size = parseInt(e.target.value, 10);
          document.getElementById("prop-val-fontsize").textContent = `${txt.font_size}px`;
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-num-text-start")?.addEventListener("change", (e) => {
          txt.start_sec = Math.max(0, parseFloat(e.target.value) || 0);
          this.renderTimeline();
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-num-text-end")?.addEventListener("change", (e) => {
          txt.end_sec = Math.max((txt.start_sec || 0) + 0.5, parseFloat(e.target.value) || 5);
          this.renderTimeline();
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("btn-prop-del-text")?.addEventListener("click", () => this.deleteSelected());
      } else if (this.selectedTrack === "media" && this.selectedId) {
        const c = this.currentProject?.timeline?.tracks?.media?.find((x) => x.id === this.selectedId);
        if (!c) { this.renderEmptyInspector(); return; }

        const isVideo = c.type === "video" || /\.(mp4|mov|webm)$/i.test(c.url || c.filename);

        if (this.inspectorHeading) this.inspectorHeading.textContent = isVideo ? "Video Clip" : "Photo Clip";
        if (this.inspectorIcon) this.inspectorIcon.textContent = isVideo ? "🎬" : "📷";

        const currentEffect = c.filter || "none";

        let mediaSpecificControls = "";
        if (isVideo) {
          mediaSpecificControls = `
            <div class="reel-prop-group">
              <label class="reel-prop-label">Playback Speed</label>
              <div style="display:flex;gap:4px;">
                <button type="button" class="btn btn-sm btn-outline btn-vid-speed" data-speed="0.5" style="flex:1;font-size:0.72rem;color:#B8C4D4;border-color:#303B4D;${c.speed === 0.5 ? 'background:#003580;color:#fff;' : ''}">0.5x</button>
                <button type="button" class="btn btn-sm btn-outline btn-vid-speed" data-speed="1.0" style="flex:1;font-size:0.72rem;color:#B8C4D4;border-color:#303B4D;${(!c.speed || c.speed === 1.0) ? 'background:#003580;color:#fff;' : ''}">1.0x</button>
                <button type="button" class="btn btn-sm btn-outline btn-vid-speed" data-speed="1.25" style="flex:1;font-size:0.72rem;color:#B8C4D4;border-color:#303B4D;${c.speed === 1.25 ? 'background:#003580;color:#fff;' : ''}">1.25x</button>
                <button type="button" class="btn btn-sm btn-outline btn-vid-speed" data-speed="1.5" style="flex:1;font-size:0.72rem;color:#B8C4D4;border-color:#303B4D;${c.speed === 1.5 ? 'background:#003580;color:#fff;' : ''}">1.5x</button>
                <button type="button" class="btn btn-sm btn-outline btn-vid-speed" data-speed="2.0" style="flex:1;font-size:0.72rem;color:#B8C4D4;border-color:#303B4D;${c.speed === 2.0 ? 'background:#003580;color:#fff;' : ''}">2.0x</button>
              </div>
            </div>
            <div class="reel-prop-group">
              <label class="reel-prop-label">Clip Length: <span style="color:#38bdf8;font-family:monospace;">${c.duration.toFixed(1)}s</span></label>
              <p style="font-size:0.72rem;color:#B8C4D4;margin:2px 0 0;">Drag the yellow handles on the timeline clip to trim start or end points.</p>
            </div>
          `;
        } else {
          mediaSpecificControls = `
            <div class="reel-prop-group">
              <label class="reel-prop-label">Photo Duration: <span id="prop-val-clipdur">${c.duration.toFixed(1)}s</span></label>
              <input type="range" id="prop-slider-clipdur" min="1.0" max="15.0" step="0.5" value="${c.duration}" style="width:100%;" />
              <div style="display:flex;gap:4px;margin-top:6px;">
                <button type="button" class="btn btn-sm btn-outline btn-chip-clipdur" data-dur="2.0" style="flex:1;font-size:0.7rem;color:#B8C4D4;border-color:#303B4D;">2s</button>
                <button type="button" class="btn btn-sm btn-outline btn-chip-clipdur" data-dur="3.0" style="flex:1;font-size:0.7rem;color:#B8C4D4;border-color:#303B4D;">3s</button>
                <button type="button" class="btn btn-sm btn-outline btn-chip-clipdur" data-dur="4.0" style="flex:1;font-size:0.7rem;color:#B8C4D4;border-color:#303B4D;">4s</button>
                <button type="button" class="btn btn-sm btn-outline btn-chip-clipdur" data-dur="5.0" style="flex:1;font-size:0.7rem;color:#B8C4D4;border-color:#303B4D;">5s</button>
              </div>
            </div>
          `;
        }

        this.inspectorContent.innerHTML = `
          <div class="reel-prop-group">
            <label class="reel-prop-label">File</label>
            <div style="font-size:0.82rem;font-weight:700;color:#fff;word-break:break-all;">${escapeHtml(c.filename)}</div>
          </div>
          ${mediaSpecificControls}
          <div class="reel-prop-group">
            <label class="reel-prop-label">Fit Mode</label>
            <select id="prop-clip-fit" class="reel-prop-select">
              <option value="cover" ${c.fit_mode === 'cover' ? 'selected' : ''}>Cover (Fill 9:16 Frame)</option>
              <option value="contain" ${c.fit_mode === 'contain' ? 'selected' : ''}>Contain (Letterbox / Background)</option>
            </select>
          </div>
          <div class="reel-prop-group">
            <label class="reel-prop-label">Visual Filter Effect</label>
            <select id="prop-clip-effect" class="reel-prop-select">
              <option value="none" ${currentEffect === 'none' ? 'selected' : ''}>Natural / None</option>
              <option value="nordic_warm" ${currentEffect === 'nordic_warm' ? 'selected' : ''}>Nordic Warm</option>
              <option value="arctic_vivid" ${currentEffect === 'arctic_vivid' ? 'selected' : ''}>Arctic Vivid</option>
              <option value="mono_bnw" ${currentEffect === 'mono_bnw' ? 'selected' : ''}>Monochrome B&amp;W</option>
              <option value="vintage_film" ${currentEffect === 'vintage_film' ? 'selected' : ''}>Vintage Film</option>
              <option value="high_contrast" ${currentEffect === 'high_contrast' ? 'selected' : ''}>High Contrast</option>
            </select>
          </div>
          <div class="reel-prop-group">
            <label class="reel-prop-label">Transition In</label>
            <select id="prop-clip-trans" class="reel-prop-select">
              <option value="none" ${c.transition_in === 'none' ? 'selected' : ''}>None (Cut)</option>
              <option value="dissolve" ${c.transition_in === 'dissolve' ? 'selected' : ''}>Dissolve / Crossfade</option>
              <option value="fade" ${c.transition_in === 'fade' || c.transition_in === 'fade_black' ? 'selected' : ''}>Fade from Black</option>
              <option value="slide_left" ${c.transition_in === 'slide_left' ? 'selected' : ''}>Slide Left</option>
              <option value="zoom" ${c.transition_in === 'zoom' ? 'selected' : ''}>Zoom In</option>
            </select>
          </div>
          <div class="reel-prop-group">
            <label class="reel-prop-label">Transition Duration: <span id="prop-val-transdur">${(c.transition_duration || 0.5).toFixed(1)}s</span></label>
            <input type="range" id="prop-slider-transdur" min="0.1" max="2.0" step="0.1" value="${c.transition_duration || 0.5}" style="width:100%;" />
          </div>
          <div style="display:flex;gap:6px;margin-top:14px;">
            <button type="button" id="btn-prop-split-clip" class="btn btn-sm btn-outline" style="flex:1;color:#fff;border-color:#475569;">
              ✂️ Split
            </button>
            <button type="button" id="btn-prop-dup-clip" class="btn btn-sm btn-outline" style="flex:1;color:#fff;border-color:#475569;">
              📋 Duplicate
            </button>
          </div>
          <button type="button" id="btn-prop-del-clip" class="btn btn-sm btn-ghost" style="color:#ef4444;width:100%;margin-top:10px;">
            🗑️ Delete Clip
          </button>
        `;

        if (isVideo) {
          this.inspectorContent.querySelectorAll(".btn-vid-speed").forEach((btn) => {
            btn.addEventListener("click", () => {
              c.speed = parseFloat(btn.dataset.speed) || 1.0;
              this.renderInspector();
              this.render();
              this.scheduleAutosave();
            });
          });
        } else {
          const setPhotoDur = (newDur) => {
            const diff = newDur - c.duration;
            c.duration = round1(newDur);
            c.end_sec = round1(c.start_sec + newDur);
            const clips = this.currentProject.timeline.tracks.media;
            const idx = clips.indexOf(c);
            for (let i = idx + 1; i < clips.length; i++) {
              clips[i].start_sec = round1(clips[i].start_sec + diff);
              clips[i].end_sec = round1(clips[i].end_sec + diff);
            }
            this.recalculateTotalDuration();
            this.renderTimeline();
            this.renderInspector();
            this.render();
            this.scheduleAutosave();
          };

          document.getElementById("prop-slider-clipdur")?.addEventListener("input", (e) => {
            setPhotoDur(parseFloat(e.target.value));
          });
          this.inspectorContent.querySelectorAll(".btn-chip-clipdur").forEach((btn) => {
            btn.addEventListener("click", () => setPhotoDur(parseFloat(btn.dataset.dur)));
          });
        }

        document.getElementById("prop-clip-fit")?.addEventListener("change", (e) => {
          c.fit_mode = e.target.value;
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-clip-effect")?.addEventListener("change", (e) => {
          c.filter = e.target.value;
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-clip-trans")?.addEventListener("change", (e) => {
          c.transition_in = e.target.value;
          this.renderTimeline();
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-slider-transdur")?.addEventListener("input", (e) => {
          c.transition_duration = parseFloat(e.target.value) || 0.5;
          const valEl = document.getElementById("prop-val-transdur");
          if (valEl) valEl.textContent = `${c.transition_duration.toFixed(1)}s`;
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("btn-prop-split-clip")?.addEventListener("click", () => this.splitAtPlayhead());
        document.getElementById("btn-prop-dup-clip")?.addEventListener("click", () => this.duplicateSelected());
        document.getElementById("btn-prop-del-clip")?.addEventListener("click", () => this.deleteSelected());
      } else if (this.selectedTrack === "logo") {
        const logo = this.currentProject?.timeline?.tracks?.logo;
        if (!logo) { this.renderEmptyInspector(); return; }

        if (this.inspectorHeading) this.inspectorHeading.textContent = "Logo Overlay";
        if (this.inspectorIcon) this.inspectorIcon.textContent = "💙";

        this.inspectorContent.innerHTML = `
          <div class="reel-prop-group">
            <label class="reel-prop-label">Logo Size: <span id="prop-val-logosize">${logo.size_px || 76}px</span></label>
            <input type="range" id="prop-slider-logosize" min="36" max="180" value="${logo.size_px || 76}" style="width:100%;" />
          </div>
          <div class="reel-prop-group">
            <label class="reel-prop-label">Opacity: <span id="prop-val-logoopacity">${Math.round((logo.opacity || 0.95) * 100)}%</span></label>
            <input type="range" id="prop-slider-logoopacity" min="0.1" max="1.0" step="0.05" value="${logo.opacity || 0.95}" style="width:100%;" />
          </div>
          <div class="reel-prop-group">
            <label class="reel-prop-label">Position Presets</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              <button type="button" class="btn btn-sm btn-outline btn-logo-preset" data-preset="top_left" style="color:#fff;border-color:#303B4D;">Top Left</button>
              <button type="button" class="btn btn-sm btn-outline btn-logo-preset" data-preset="top_center" style="color:#fff;border-color:#303B4D;">Top Center</button>
              <button type="button" class="btn btn-sm btn-outline btn-logo-preset" data-preset="safe_header" style="color:#fff;border-color:#303B4D;">Safe Header</button>
              <button type="button" class="btn btn-sm btn-outline btn-logo-preset" data-preset="bottom_center" style="color:#fff;border-color:#303B4D;">Bottom Center</button>
            </div>
          </div>
          <div class="reel-prop-group">
            <label class="reel-prop-label" style="display:flex;align-items:center;gap:8px;cursor:pointer;">
              <input type="checkbox" id="prop-chk-logo-always" ${logo.always_on !== false ? 'checked' : ''} />
              <span>Display throughout entire Reel</span>
            </label>
          </div>
        `;

        document.getElementById("prop-slider-logosize")?.addEventListener("input", (e) => {
          logo.size_px = parseInt(e.target.value, 10);
          document.getElementById("prop-val-logosize").textContent = `${logo.size_px}px`;
          this.render();
          this.scheduleAutosave();
        });
        document.getElementById("prop-slider-logoopacity")?.addEventListener("input", (e) => {
          logo.opacity = parseFloat(e.target.value);
          document.getElementById("prop-val-logoopacity").textContent = `${Math.round(logo.opacity * 100)}%`;
          this.render();
          this.scheduleAutosave();
        });
        this.inspectorContent.querySelectorAll(".btn-logo-preset").forEach((b) => {
          b.addEventListener("click", () => {
            this.setLogoPositionPreset(b.dataset.preset);
          });
        });
        document.getElementById("prop-chk-logo-always")?.addEventListener("change", (e) => {
          logo.always_on = e.target.checked;
          this.renderTimeline();
          this.render();
          this.scheduleAutosave();
        });
      } else if (this.selectedTrack === "voiceover" || this.selectedTrack === "music") {
        const isVoice = this.selectedTrack === "voiceover";
        const aud = this.getAudioTrack(isVoice ? "voiceover" : "music");
        if (!aud) { this.renderEmptyInspector(); return; }

        if (this.inspectorHeading) this.inspectorHeading.textContent = isVoice ? "Voiceover Track" : "Music Track";
        if (this.inspectorIcon) this.inspectorIcon.textContent = isVoice ? "🎙️" : "🎵";

        this.inspectorContent.innerHTML = `
          <div class="reel-prop-group">
            <label class="reel-prop-label">File</label>
            <div style="font-size:0.82rem;font-weight:700;color:#fff;word-break:break-all;">${escapeHtml(aud.filename || 'Audio Track')}</div>
          </div>
          <div class="reel-prop-group">
            <label class="reel-prop-label">Volume: <span id="prop-val-audvolume">${Math.round((aud.volume ?? 1.0) * 100)}%</span></label>
            <input type="range" id="prop-slider-audvolume" min="0" max="1.0" step="0.05" value="${aud.volume ?? 1.0}" style="width:100%;" />
          </div>
          <div class="reel-prop-group">
            <label class="reel-prop-label">Fade In: <span id="prop-val-fadein">${(aud.fade_in || 0.2).toFixed(1)}s</span></label>
            <input type="range" id="prop-slider-fadein" min="0" max="2.0" step="0.1" value="${aud.fade_in || 0.2}" style="width:100%;" />
          </div>
          <div class="reel-prop-group">
            <label class="reel-prop-label">Fade Out: <span id="prop-val-fadeout">${(aud.fade_out || 0.5).toFixed(1)}s</span></label>
            <input type="range" id="prop-slider-fadeout" min="0" max="2.0" step="0.1" value="${aud.fade_out || 0.5}" style="width:100%;" />
          </div>
          <button type="button" id="btn-prop-del-aud" class="btn btn-sm btn-ghost" style="color:#ef4444;width:100%;margin-top:10px;">
            Remove ${isVoice ? 'Voiceover' : 'Music'}
          </button>
        `;

        document.getElementById("prop-slider-audvolume")?.addEventListener("input", (e) => {
          aud.volume = parseFloat(e.target.value);
          document.getElementById("prop-val-audvolume").textContent = `${Math.round(aud.volume * 100)}%`;
          if (isVoice && this.voiceoverEl) this.voiceoverEl.volume = aud.volume;
          if (!isVoice && this.audioEl) this.audioEl.volume = aud.volume;
          this.renderTimeline();
          this.scheduleAutosave();
        });
        document.getElementById("prop-slider-fadein")?.addEventListener("input", (e) => {
          aud.fade_in = parseFloat(e.target.value);
          document.getElementById("prop-val-fadein").textContent = `${aud.fade_in.toFixed(1)}s`;
          this.scheduleAutosave();
        });
        document.getElementById("prop-slider-fadeout")?.addEventListener("input", (e) => {
          aud.fade_out = parseFloat(e.target.value);
          document.getElementById("prop-val-fadeout").textContent = `${aud.fade_out.toFixed(1)}s`;
          this.scheduleAutosave();
        });
        document.getElementById("btn-prop-del-aud")?.addEventListener("click", () => {
          const list = this.currentProject.timeline.tracks.audio || [];
          const idx = list.indexOf(aud);
          if (idx !== -1) list.splice(idx, 1);
          if (isVoice && this.voiceoverEl) this.voiceoverEl.pause();
          if (!isVoice && this.audioEl) this.audioEl.pause();
          this.selectedTrack = null;
          this.selectedId = null;
          this.renderTimeline();
          this.renderInspector();
          this.render();
          this.scheduleAutosave();
        });
      } else if (this.selectedTrack === "transition") {
        const c = this.currentProject?.timeline?.tracks?.media?.find((x) => x.id === this.selectedId) || this.currentProject?.timeline?.tracks?.media?.[1];
        if (!c) { this.renderEmptyInspector(); return; }

        if (this.inspectorHeading) this.inspectorHeading.textContent = "Transition Editor";
        if (this.inspectorIcon) this.inspectorIcon.textContent = "⚡";

        const transType = c.transition_in || "dissolve";
        const transDur = c.transition_duration || 0.5;

        this.inspectorContent.innerHTML = `
          <div class="reel-prop-group">
            <label class="reel-prop-label">Transition Style</label>
            <select id="prop-trans-type" class="reel-prop-select">
              <option value="none" ${transType === 'none' ? 'selected' : ''}>None (Cut)</option>
              <option value="dissolve" ${transType === 'dissolve' ? 'selected' : ''}>Dissolve / Crossfade</option>
              <option value="fade" ${transType === 'fade' || transType === 'fade_black' ? 'selected' : ''}>Fade to Black</option>
              <option value="slide_left" ${transType === 'slide_left' ? 'selected' : ''}>Slide Left</option>
              <option value="zoom" ${transType === 'zoom' ? 'selected' : ''}>Zoom In</option>
            </select>
          </div>
          <div class="reel-prop-group">
            <label class="reel-prop-label">Duration: <span id="prop-val-transdur-direct">${transDur.toFixed(1)}s</span></label>
            <input type="range" id="prop-slider-transdur-direct" min="0.1" max="2.0" step="0.1" value="${transDur}" style="width:100%;" />
            <div style="display:flex;gap:4px;margin-top:6px;">
              <button type="button" class="btn btn-sm btn-outline btn-chip-transdur" data-dur="0.3" style="flex:1;font-size:0.7rem;color:#B8C4D4;border-color:#303B4D;">0.3s</button>
              <button type="button" class="btn btn-sm btn-outline btn-chip-transdur" data-dur="0.5" style="flex:1;font-size:0.7rem;color:#B8C4D4;border-color:#303B4D;">0.5s</button>
              <button type="button" class="btn btn-sm btn-outline btn-chip-transdur" data-dur="0.8" style="flex:1;font-size:0.7rem;color:#B8C4D4;border-color:#303B4D;">0.8s</button>
              <button type="button" class="btn btn-sm btn-outline btn-chip-transdur" data-dur="1.0" style="flex:1;font-size:0.7rem;color:#B8C4D4;border-color:#303B4D;">1.0s</button>
            </div>
          </div>
          <div class="reel-prop-group">
            <label class="reel-prop-label">Live Animated Preview</label>
            <div class="reel-trans-preview-box">
              <div class="reel-trans-preview-card ${transType}">
                <span>SAMPLE FRAME</span>
              </div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px;">
            <button type="button" id="btn-prop-apply-trans-all" class="btn btn-sm btn-primary" style="background:#003580;border:1px solid #168BFF;color:#fff;">
              ⚡ Apply To All Clips
            </button>
            <button type="button" id="btn-prop-remove-trans" class="btn btn-sm btn-outline" style="color:#B8C4D4;border-color:#303B4D;">
              🚫 Remove Transition (Cut)
            </button>
            <button type="button" id="btn-prop-reset-trans" class="btn btn-sm btn-ghost" style="color:#B8C4D4;font-size:0.75rem;">
              ↺ Reset Default (0.5s Dissolve)
            </button>
          </div>
        `;

        const updatePreview = (t) => {
          const card = this.inspectorContent.querySelector(".reel-trans-preview-card");
          if (card) {
            card.className = `reel-trans-preview-card ${t}`;
          }
        };

        document.getElementById("prop-trans-type")?.addEventListener("change", (e) => {
          c.transition_in = e.target.value;
          updatePreview(c.transition_in);
          this.renderTimeline();
          this.render();
          this.scheduleAutosave();
        });

        const setTransDur = (d) => {
          c.transition_duration = d;
          const valEl = document.getElementById("prop-val-transdur-direct");
          if (valEl) valEl.textContent = `${d.toFixed(1)}s`;
          const slider = document.getElementById("prop-slider-transdur-direct");
          if (slider) slider.value = d;
          this.render();
          this.scheduleAutosave();
        };

        document.getElementById("prop-slider-transdur-direct")?.addEventListener("input", (e) => {
          setTransDur(parseFloat(e.target.value) || 0.5);
        });

        this.inspectorContent.querySelectorAll(".btn-chip-transdur").forEach((btn) => {
          btn.addEventListener("click", () => setTransDur(parseFloat(btn.dataset.dur)));
        });

        document.getElementById("btn-prop-apply-trans-all")?.addEventListener("click", () => {
          const mediaClips = this.currentProject.timeline.tracks.media || [];
          mediaClips.forEach((m, idx) => {
            if (idx > 0) {
              m.transition_in = c.transition_in;
              m.transition_duration = c.transition_duration;
            }
          });
          this.pushState();
          this.renderTimeline();
          this.render();
          this.scheduleAutosave();
          alert(`Applied '${c.transition_in}' (${c.transition_duration}s) across all clips!`);
        });

        document.getElementById("btn-prop-remove-trans")?.addEventListener("click", () => {
          c.transition_in = "none";
          this.renderInspector();
          this.renderTimeline();
          this.render();
          this.scheduleAutosave();
        });

        document.getElementById("btn-prop-reset-trans")?.addEventListener("click", () => {
          c.transition_in = "dissolve";
          c.transition_duration = 0.5;
          this.renderInspector();
          this.renderTimeline();
          this.render();
          this.scheduleAutosave();
        });
      } else if (this.selectedTrack === "effect") {
        const c = this.currentProject?.timeline?.tracks?.media?.find((x) => x.id === this.selectedId) || this.currentProject?.timeline?.tracks?.media?.[0];
        if (!c) { this.renderEmptyInspector(); return; }

        if (this.inspectorHeading) this.inspectorHeading.textContent = "Visual Effects";
        if (this.inspectorIcon) this.inspectorIcon.textContent = "✨";

        const currentEffect = c.filter || "none";

        this.inspectorContent.innerHTML = `
          <div class="reel-prop-group">
            <label class="reel-prop-label">Visual Filter Preset</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;">
              <button type="button" class="btn btn-sm btn-outline btn-inspector-fx ${currentEffect === 'none' ? 'active' : ''}" data-fx="none" style="color:#fff;border-color:#303B4D;${currentEffect === 'none' ? 'background:#003580;' : ''}">None (Natural)</button>
              <button type="button" class="btn btn-sm btn-outline btn-inspector-fx ${currentEffect === 'nordic_warm' ? 'active' : ''}" data-fx="nordic_warm" style="color:#fff;border-color:#303B4D;${currentEffect === 'nordic_warm' ? 'background:#003580;' : ''}">Nordic Warm</button>
              <button type="button" class="btn btn-sm btn-outline btn-inspector-fx ${currentEffect === 'arctic_vivid' ? 'active' : ''}" data-fx="arctic_vivid" style="color:#fff;border-color:#303B4D;${currentEffect === 'arctic_vivid' ? 'background:#003580;' : ''}">Arctic Vivid</button>
              <button type="button" class="btn btn-sm btn-outline btn-inspector-fx ${currentEffect === 'mono_bnw' ? 'active' : ''}" data-fx="mono_bnw" style="color:#fff;border-color:#303B4D;${currentEffect === 'mono_bnw' ? 'background:#003580;' : ''}">Monochrome</button>
              <button type="button" class="btn btn-sm btn-outline btn-inspector-fx ${currentEffect === 'vintage_film' ? 'active' : ''}" data-fx="vintage_film" style="color:#fff;border-color:#303B4D;${currentEffect === 'vintage_film' ? 'background:#003580;' : ''}">Vintage Film</button>
              <button type="button" class="btn btn-sm btn-outline btn-inspector-fx ${currentEffect === 'high_contrast' ? 'active' : ''}" data-fx="high_contrast" style="color:#fff;border-color:#303B4D;${currentEffect === 'high_contrast' ? 'background:#003580;' : ''}">High Contrast</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px;">
            <button type="button" id="btn-prop-apply-fx-all" class="btn btn-sm btn-primary" style="background:#003580;border:1px solid #168BFF;color:#fff;">
              ✨ Apply Effect To All Clips
            </button>
            <button type="button" id="btn-prop-reset-fx" class="btn btn-sm btn-outline" style="color:#B8C4D4;border-color:#303B4D;">
              ↺ Reset to Normal
            </button>
          </div>
        `;

        this.inspectorContent.querySelectorAll(".btn-inspector-fx").forEach((btn) => {
          btn.addEventListener("click", () => {
            c.filter = btn.dataset.fx;
            this.renderInspector();
            this.render();
            this.scheduleAutosave();
          });
        });

        document.getElementById("btn-prop-apply-fx-all")?.addEventListener("click", () => {
          const mediaClips = this.currentProject.timeline.tracks.media || [];
          mediaClips.forEach(m => { m.filter = c.filter; });
          this.pushState();
          this.render();
          this.scheduleAutosave();
          alert(`Applied effect '${c.filter}' across all clips!`);
        });

        document.getElementById("btn-prop-reset-fx")?.addEventListener("click", () => {
          c.filter = "none";
          this.renderInspector();
          this.render();
          this.scheduleAutosave();
        });
      } else {
        this.renderEmptyInspector();
      }
    }

    renderEmptyInspector() {
      if (this.inspectorHeading) this.inspectorHeading.textContent = "Project Dashboard";
      if (this.inspectorIcon) this.inspectorIcon.textContent = "⚙️";
      if (!this.inspectorContent || !this.currentProject) return;

      const mediaClips = this.currentProject.timeline?.tracks?.media || [];
      const textClips = this.currentProject.timeline?.tracks?.text || [];
      const totalDur = this.getTotalDuration();

      this.inspectorContent.innerHTML = `
        <div style="background:#0F1F38;padding:12px;border-radius:8px;border:1px solid #1E3A66;margin-bottom:14px;">
          <div style="font-size:0.75rem;text-transform:uppercase;color:#38BDF8;font-weight:800;letter-spacing:0.05em;margin-bottom:6px;">Project Overview</div>
          <div style="font-size:0.92rem;font-weight:700;color:#FFFFFF;margin-bottom:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            ${escapeHtml(this.currentProject.title || 'Untitled Reel')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:0.75rem;">
            <div style="background:rgba(255,255,255,0.05);padding:6px 8px;border-radius:6px;">
              <span style="color:#94a3b8;display:block;">Duration</span>
              <strong style="color:#38bdf8;font-family:monospace;font-size:0.85rem;">${totalDur.toFixed(1)}s</strong>
            </div>
            <div style="background:rgba(255,255,255,0.05);padding:6px 8px;border-radius:6px;">
              <span style="color:#94a3b8;display:block;">Aspect Ratio</span>
              <strong style="color:#fff;">9:16 (1080×1920)</strong>
            </div>
            <div style="background:rgba(255,255,255,0.05);padding:6px 8px;border-radius:6px;">
              <span style="color:#94a3b8;display:block;">Clips</span>
              <strong style="color:#fff;">${mediaClips.length} Media</strong>
            </div>
            <div style="background:rgba(255,255,255,0.05);padding:6px 8px;border-radius:6px;">
              <span style="color:#94a3b8;display:block;">Overlays</span>
              <strong style="color:#fff;">${textClips.length} Text Blocks</strong>
            </div>
          </div>
        </div>

        <div class="reel-prop-group" style="background:#0B1626;padding:10px;border-radius:8px;border:1px solid #1A2E4C;margin-bottom:12px;">
          <label class="reel-prop-label" style="font-weight:700;color:#fff;margin-bottom:6px;">🎛️ Audio Mix & Auto-Ducking</label>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <span style="font-size:0.78rem;color:#cbd5e1;">Duck music for voiceover</span>
            <input type="checkbox" id="prop-proj-ducking" ${this.currentProject.audio_ducking !== false ? 'checked' : ''} style="cursor:pointer;" />
          </div>
          <p style="font-size:0.72rem;color:#94a3b8;margin:0;line-height:1.35;">
            Automatically lowers background music volume by 60% during voiceover narration.
          </p>
        </div>

        <div class="reel-prop-group" style="background:#0B1626;padding:10px;border-radius:8px;border:1px solid #1A2E4C;margin-bottom:12px;">
          <label class="reel-prop-label" style="font-weight:700;color:#fff;margin-bottom:6px;">🖼️ Canvas Background Fill</label>
          <select id="prop-proj-bg-mode" class="reel-prop-input" style="width:100%;cursor:pointer;">
            <option value="blur" ${this.currentProject.bg_mode !== 'black' ? 'selected' : ''}>Blurred Video Ambient Fill</option>
            <option value="black" ${this.currentProject.bg_mode === 'black' ? 'selected' : ''}>Deep Pitch Black</option>
          </select>
        </div>

        <div class="reel-prop-group" style="display:flex;flex-direction:column;gap:8px;margin-top:14px;">
          <button type="button" id="btn-proj-reset-playhead" class="btn btn-sm btn-outline" style="color:#cbd5e1;border-color:#334155;text-align:left;display:flex;align-items:center;gap:6px;">
            <span>⏪</span> <span>Jump Playhead to 0:00 (Start)</span>
          </button>
          <button type="button" id="btn-proj-open-shortcuts" class="btn btn-sm btn-outline" style="color:#38bdf8;border-color:#1e3a66;text-align:left;display:flex;align-items:center;gap:6px;">
            <span>⌨️</span> <span>View Keyboard Shortcuts (Space, S, D, Z)</span>
          </button>
        </div>

        <p style="font-size:0.72rem;color:var(--reel-text-muted);padding-top:10px;border-top:1px solid var(--reel-panel-border);margin-top:12px;">
          💡 Tip: Click any clip, text block, or audio track in the timeline to edit its specific timing and styles.
        </p>
      `;

      // Event listeners for project dashboard
      document.getElementById("prop-proj-ducking")?.addEventListener("change", (e) => {
        this.currentProject.audio_ducking = e.target.checked;
        this.scheduleAutosave();
      });

      document.getElementById("prop-proj-bg-mode")?.addEventListener("change", (e) => {
        this.currentProject.bg_mode = e.target.value;
        this.scheduleAutosave();
        this.render();
      });

      document.getElementById("btn-proj-reset-playhead")?.addEventListener("click", () => {
        this.seekTo(0);
      });

      document.getElementById("btn-proj-open-shortcuts")?.addEventListener("click", () => {
        document.getElementById("reel-shortcuts-modal")?.classList.remove("hidden");
      });
    }

    // =========================================================================
    // EXPORT 1080x1920 MP4
    // =========================================================================

    async exportMP4() {
      if (!this.currentProject) return;
      await this.saveProject();

      const modal = document.getElementById("reel-export-modal");
      const stateRendering = document.getElementById("export-modal-state-rendering");
      const stateSuccess = document.getElementById("export-modal-state-success");
      const dlBtn = document.getElementById("btn-download-exported-reel");

      if (modal) modal.classList.remove("hidden");
      if (stateRendering) stateRendering.classList.remove("hidden");
      if (stateSuccess) stateSuccess.classList.add("hidden");

      try {
        const res = await (await fetch("/api/reel/export", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            project_id: this.currentProject.id,
            timeline: this.currentProject.timeline,
          }),
        })).json();

        if (res.success && res.download_url) {
          if (stateRendering) stateRendering.classList.add("hidden");
          if (stateSuccess) stateSuccess.classList.remove("hidden");
          if (dlBtn) {
            dlBtn.href = res.download_url;
            dlBtn.download = res.filename || `ilovefinland-reel-${this.currentProject.id}.mp4`;
          }
        } else {
          throw new Error(res.error || "Export failed.");
        }
      } catch (err) {
        if (modal) modal.classList.add("hidden");
        alert(`Failed to export Reel MP4: ${err.message}`);
      }
    }

    // =========================================================================
    // ARTICLE TO REEL IMPORT
    // =========================================================================

    async showArticleImportModal() {
      const modal = document.getElementById("reel-import-article-modal");
      const select = document.getElementById("select-import-article-pkg");
      if (!modal || !select) return;

      select.innerHTML = `<option>Loading articles…</option>`;
      modal.classList.remove("hidden");

      try {
        const res = await (await fetch("/api/projects")).json();
        const projs = res.projects || [];
        if (projs.length === 0) {
          select.innerHTML = `<option value="">No article drafts found</option>`;
          return;
        }
        select.innerHTML = projs.map((p) => `
          <option value="${p.id}">#${p.id} — ${escapeHtml(p.title)}</option>
        `).join("");
      } catch (err) {
        select.innerHTML = `<option value="">Failed to load articles</option>`;
      }
    }

    async executeArticleImport() {
      const select = document.getElementById("select-import-article-pkg");
      const pkgId = parseInt(select?.value, 10);
      if (!pkgId) { alert("Please select an article to import."); return; }

      document.getElementById("reel-import-article-modal")?.classList.add("hidden");
      try {
        const res = await (await fetch("/api/reel/project/import-article", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ package_id: pkgId }),
        })).json();

        if (res.project) {
          await this.openProject(res.project.id);
        } else {
          throw new Error(res.error || "Import failed.");
        }
      } catch (err) {
        alert(`Failed to import article: ${err.message}`);
      }
    }

    async importArticleAndOpen(pkgId) {
      if (!pkgId) return;
      try {
        const res = await (await fetch("/api/reel/project/import-article", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ package_id: pkgId }),
        })).json();

        if (res.project) {
          if (window.switchView) window.switchView("reel-studio");
          await this.openProject(res.project.id);
        } else {
          throw new Error(res.error || "Import failed.");
        }
      } catch (err) {
        alert(`Failed to import article into Reel Editor: ${err.message}`);
      }
    }

    // =========================================================================
    // AI ASSIST (OPTIONAL)
    // =========================================================================

    async requestAiSuggestions(type) {
      const resultsContainer = document.getElementById("reel-ai-results");
      if (!resultsContainer || !this.currentProject) return;
      resultsContainer.innerHTML = `<div style="font-size:0.75rem;color:var(--reel-text-muted);">Generating suggestions…</div>`;

      try {
        const res = await (await fetch("/api/reel/ai-assist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type,
            topic: this.currentProject.title,
          }),
        })).json();

        const suggestions = res.suggestions || [];
        resultsContainer.innerHTML = suggestions.map((s) => `
          <div style="background:rgba(15,23,42,0.6);border:1px solid var(--reel-panel-border);border-radius:6px;padding:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div style="font-size:0.75rem;color:#fff;flex:1;">${escapeHtml(s)}</div>
            <button type="button" class="btn btn-sm btn-ghost btn-apply-ai-sug" style="color:#38bdf8;font-size:0.7rem;white-space:nowrap;padding:2px 6px;">
              Apply
            </button>
          </div>
        `).join("");

        resultsContainer.querySelectorAll(".btn-apply-ai-sug").forEach((b, idx) => {
          b.addEventListener("click", () => {
            if (type === "hooks") {
              this.addTextBox(suggestions[idx], "title", 68.0);
            } else {
              this.addTextBox(suggestions[idx], "subtitle", 60.0);
            }
          });
        });
      } catch (err) {
        resultsContainer.innerHTML = `<div style="font-size:0.75rem;color:#ef4444;">Failed to get AI suggestions.</div>`;
      }
    }
  }

  // Helpers
  function round1(num) {
    return Math.round(Number(num) * 10.0) / 10.0;
  }
  function round2(num) {
    return Math.round((Number(num) + Number.EPSILON) * 100.0) / 100.0;
  }
  function formatSec(sec) {
    const s = Math.floor(sec || 0);
    const ms = Math.floor(((sec || 0) % 1) * 10);
    const m = Math.floor(s / 60);
    const remS = s % 60;
    return `${m.toString().padStart(2, "0")}:${remS.toString().padStart(2, "0")}.${ms}`;
  }
  function escapeHtml(str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Export globally and auto-initialize
  window.ReelStudio = new ReelStudioApp();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => window.ReelStudio.init());
    } else {
      window.ReelStudio.init();
    }
  }
})();
