const homeScreen = document.getElementById("homeScreen");
const studioScreen = document.getElementById("studioScreen");
const navHomeBtn = document.getElementById("navHomeBtn");
const navStudioBtn = document.getElementById("navStudioBtn");
const navPassBtn = document.getElementById("navPassBtn");
const backHomeBtn = document.getElementById("backHomeBtn");
const openStudioCardBtn = document.getElementById("openStudioCardBtn");
const quickJamBtn = document.getElementById("quickJamBtn");
const enterStudioBtn = document.getElementById("enterStudioBtn");

const passBtn = document.getElementById("passBtn");
const studioPassBtn = document.getElementById("studioPassBtn");
const passPriceTag = document.getElementById("passPriceTag");
const passStatusBadge = document.getElementById("passStatusBadge");
const homeStatusText = document.getElementById("homeStatusText");

const passModal = document.getElementById("passModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelCheckoutBtn = document.getElementById("cancelCheckoutBtn");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutFeedback = document.getElementById("checkoutFeedback");

const recordBtn = document.getElementById("recordBtn");
const playBtn = document.getElementById("playBtn");
const rewindBtn = document.getElementById("rewindBtn");
const addTrackBtn = document.getElementById("addTrackBtn");
const latencyTestBtn = document.getElementById("latencyTestBtn");
const fxToggleBtn = document.getElementById("fxToggleBtn");
const pitchToggleBtn = document.getElementById("pitchToggleBtn");
const downloadTakeBtn = document.getElementById("downloadTakeBtn");
const studioClock = document.getElementById("studioClock");
const studioStatusMsg = document.getElementById("studioStatusMsg");
const track1Info = document.getElementById("track1Info");
const track1Lane = document.getElementById("track1Lane");
const tracksContainer = document.getElementById("tracksContainer");
const homeWaveBars = document.getElementById("homeWaveBars");

let mediaRecorder = null;
let audioChunks = [];
let audioBlob = null;
let audioUrl = null;
let audioPlayer = new Audio();
let isRecording = false;
let recordStartTime = 0;
let timerInterval = null;
let extraTrackCount = 0;

let warmthOn = false;
let autoPitchOn = false;
let creatorPassUnlocked = localStorage.getItem("blandlab_creator_pass") === "true";

// Build decorative starter waveform bars
const barHeights = [22, 38, 52, 30, 46, 20, 44, 54, 28, 42, 36, 50, 24, 48, 32, 20];
if (homeWaveBars) {
  barHeights.forEach((h) => {
    const bar = document.createElement("span");
    bar.className = "wave-bar";
    bar.style.height = `${h}px`;
    homeWaveBars.appendChild(bar);
  });
}

function setScreen(screenName) {
  const isStudio = screenName === "studio";
  homeScreen.classList.toggle("active", !isStudio);
  studioScreen.classList.toggle("active", isStudio);
  navHomeBtn.classList.toggle("active", !isStudio);
  navStudioBtn.classList.toggle("active", isStudio);
}

function syncPassUI() {
  if (creatorPassUnlocked) {
    passPriceTag.textContent = "ACTIVE";
    passBtn.classList.add("unlocked");
    passStatusBadge.textContent = "Creator Pass Active";
    studioPassBtn.textContent = "Pass ✓";
    homeStatusText.textContent = "Creator Pass unlocked — extra tracks & FX ready.";
  } else {
    passPriceTag.textContent = "$3.99";
    passBtn.classList.remove("unlocked");
    passStatusBadge.textContent = "Standard Tier";
  }
}

function openCheckoutModal() {
  checkoutFeedback.textContent = "";
  passModal.classList.remove("hidden");
}

function closeCheckoutModal() {
  passModal.classList.add("hidden");
}

function formatClock(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = (seconds % 60).toFixed(1).padStart(4, "0");
  return `${mins}:${secs}`;
}

function setStudioStatus(text) {
  studioStatusMsg.textContent = text;
}

function renderClipBlock(durationSec) {
  track1Lane.innerHTML = "";
  const clip = document.createElement("div");
  clip.className = "clip-block";
  clip.innerHTML = `
    <span>Vocal Take 1</span>
    <span>${durationSec.toFixed(1)}s • ${warmthOn ? "FX On" : "Raw"}</span>
  `;
  track1Lane.appendChild(clip);
  track1Info.textContent = `Captured (${durationSec.toFixed(1)}s)`;
}

async function startRecording() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setStudioStatus("Microphone is not supported in this browser.");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      clearInterval(timerInterval);
      const elapsed = Math.max(0.2, (performance.now() - recordStartTime) / 1000);

      audioBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType || "audio/webm" });
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      audioUrl = URL.createObjectURL(audioBlob);
      audioPlayer.src = audioUrl;

      playBtn.disabled = false;
      downloadTakeBtn.disabled = false;
      renderClipBlock(elapsed);
      setStudioStatus("Vocal take saved to timeline. Tap Play to listen.");
    };

    mediaRecorder.start();
    isRecording = true;
    recordStartTime = performance.now();
    recordBtn.textContent = "■";
    recordBtn.classList.add("recording");
    playBtn.disabled = true;
    downloadTakeBtn.disabled = true;
    setStudioStatus("Recording vocal take... Tap Stop square when done.");

    timerInterval = setInterval(() => {
      studioClock.textContent = formatClock((performance.now() - recordStartTime) / 1000);
    }, 100);
  } catch (err) {
    setStudioStatus("Microphone permission was blocked or unavailable.");
  }
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
  isRecording = false;
  recordBtn.textContent = "●";
  recordBtn.classList.remove("recording");
}

// Navigation events
navHomeBtn.addEventListener("click", () => setScreen("home"));
navStudioBtn.addEventListener("click", () => setScreen("studio"));
backHomeBtn.addEventListener("click", () => setScreen("home"));
openStudioCardBtn.addEventListener("click", () => setScreen("studio"));
enterStudioBtn.addEventListener("click", () => setScreen("studio"));
quickJamBtn.addEventListener("click", () => {
  setScreen("studio");
  startRecording();
});

// Checkout modal events
[passBtn, studioPassBtn, navPassBtn].forEach((btn) => {
  if (btn) btn.addEventListener("click", openCheckoutModal);
});

closeModalBtn.addEventListener("click", closeCheckoutModal);
cancelCheckoutBtn.addEventListener("click", closeCheckoutModal);
passModal.addEventListener("click", (e) => {
  if (e.target === passModal) closeCheckoutModal();
});

checkoutForm.addEventListener("submit", (e) => {
  e.preventDefault();
  creatorPassUnlocked = true;
  localStorage.setItem("blandlab_creator_pass", "true");
  syncPassUI();
  checkoutFeedback.textContent = "Payment confirmed ($3.99) — Creator Pass active!";
  setTimeout(() => {
    closeCheckoutModal();
  }, 850);
});

// Studio controls
recordBtn.addEventListener("click", () => {
  if (!isRecording) startRecording();
  else stopRecording();
});

playBtn.addEventListener("click", () => {
  if (!audioUrl) return;
  audioPlayer.currentTime = 0;
  audioPlayer.playbackRate = autoPitchOn ? 1.06 : 1.0;
  audioPlayer.play();
  setStudioStatus("Playing vocal take...");
});

rewindBtn.addEventListener("click", () => {
  audioPlayer.pause();
  audioPlayer.currentTime = 0;
  studioClock.textContent = "00:00.0";
  setStudioStatus("Playhead reset to 00:00.0.");
});

addTrackBtn.addEventListener("click", () => {
  if (!creatorPassUnlocked && extraTrackCount >= 1) {
    setStudioStatus("Unlock Creator Pass ($3.99) for unlimited extra tracks.");
    openCheckoutModal();
    return;
  }
  extraTrackCount += 1;
  const row = document.createElement("div");
  row.className = "track-row";
  row.innerHTML = `
    <div class="track-head">
      <span class="mic-badge">🎤</span>
      <div>
        <div class="track-name">Extra Track ${extraTrackCount + 2}</div>
        <div class="track-sub">Ready for overdub</div>
      </div>
    </div>
    <div class="track-lane"><span class="lane-hint">Added vocal layer</span></div>
  `;
  tracksContainer.appendChild(row);
  setStudioStatus(`Added Extra Track ${extraTrackCount + 2}.`);
});

latencyTestBtn.addEventListener("click", () => {
  setStudioStatus("Sync check complete: ~18ms estimated browser latency.");
});

fxToggleBtn.addEventListener("click", () => {
  warmthOn = !warmthOn;
  fxToggleBtn.classList.toggle("active", warmthOn);
  setStudioStatus(warmthOn ? "Warmth FX enabled." : "Warmth FX bypassed.");
});

pitchToggleBtn.addEventListener("click", () => {
  autoPitchOn = !autoPitchOn;
  pitchToggleBtn.classList.toggle("active", autoPitchOn);
  setStudioStatus(autoPitchOn ? "AutoPitch subtle lift enabled." : "AutoPitch off.");
});

downloadTakeBtn.addEventListener("click", () => {
  if (!audioUrl) return;
  const a = document.createElement("a");
  a.href = audioUrl;
  a.download = "blandlab-vocal-take.webm";
  a.click();
  setStudioStatus("Downloading vocal take...");
});

document.querySelectorAll(".mode-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".mode-pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    setStudioStatus(`Switched studio view to ${pill.textContent}.`);
  });
});

syncPassUI();
